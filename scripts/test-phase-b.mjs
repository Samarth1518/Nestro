/* eslint-disable */
// Phase B end-to-end verification — register owner, sign in, upload image,
// create/read/update/delete listing. Run with: node --env-file=.env.local scripts/test-phase-b.mjs
const BASE = "http://localhost:3000";
const EMAIL = "test+ownerphaseB@nestro.local";
const PASS = "ownerpass123";

let cookieJar = "";

function setCookies(setCookieHeaders) {
  if (!setCookieHeaders) return;
  const headers = Array.isArray(setCookieHeaders)
    ? setCookieHeaders
    : [setCookieHeaders];
  for (const c of headers) {
    const [pair] = c.split(";");
    const [name, value] = pair.split("=");
    if (!name || value === undefined) continue;
    cookieJar = cookieJar
      .split("; ")
      .filter((x) => x && !x.startsWith(name + "="))
      .concat([`${name}=${value}`])
      .join("; ");
  }
}

async function req(path, init = {}, expectRedirect = false) {
  const res = await fetch(BASE + path, {
    ...init,
    redirect: "manual",
    headers: {
      ...(init.headers || {}),
      ...(cookieJar ? { cookie: cookieJar } : {}),
    },
  });
  const sc = res.headers.getSetCookie?.() || res.headers.raw?.()["set-cookie"];
  setCookies(sc);
  return res;
}

function log(label, ok, extra = "") {
  console.log(`${ok ? "✅" : "❌"} ${label}${extra ? "  " + extra : ""}`);
  if (!ok) process.exitCode = 1;
}

// 1x1 transparent PNG as base64 data URI — Cloudinary accepts data URIs in `file`.
const TINY_PNG_DATA_URI =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

(async () => {
  // --- 1. Register owner (idempotent) ---
  let r = await req("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Phase B Owner", email: EMAIL, password: PASS, role: "owner" }),
  });
  if (r.status === 201) log("Register owner", true, "(new)");
  else if (r.status === 409) log("Register owner", true, "(already exists)");
  else { log("Register owner", false, "HTTP " + r.status); return; }

  // --- 2. Get CSRF + sign in via credentials ---
  cookieJar = ""; // fresh session
  const csrfRes = await req("/api/auth/csrf");
  const { csrfToken } = await csrfRes.json();
  const signinBody = new URLSearchParams({
    csrfToken,
    email: EMAIL,
    password: PASS,
    redirect: "false",
  });
  r = await req("/api/auth/callback/credentials", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: signinBody,
  });
  log("Credential sign-in", r.status === 302, "HTTP " + r.status);

  const sess = await (await req("/api/auth/session")).json();
  log("Session populated", sess?.user?.role === "owner", "role=" + sess?.user?.role);

  // --- 3. Upload signature ---
  r = await req("/api/uploads/sign", { method: "POST" });
  const sig = await r.json();
  log("Get upload signature", r.status === 200 && !!sig.signature);

  // --- 4. Upload tiny PNG to Cloudinary ---
  const cloudUrl = `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`;
  const form = new FormData();
  form.append("file", TINY_PNG_DATA_URI);
  form.append("api_key", sig.apiKey);
  form.append("timestamp", String(sig.timestamp));
  form.append("signature", sig.signature);
  form.append("upload_preset", sig.uploadPreset);
  form.append("folder", sig.folder);
  const upRes = await fetch(cloudUrl, { method: "POST", body: form });
  const upJson = await upRes.json();
  log("Cloudinary upload", upRes.ok && !!upJson.secure_url, "publicId=" + upJson.public_id);
  const image = {
    url: upJson.secure_url,
    publicId: upJson.public_id,
    width: upJson.width,
    height: upJson.height,
  };

  // --- 5. Create listing ---
  const listingBody = {
    title: "Bright PG near Whitefield (Phase B test)",
    description:
      "Quiet, study-friendly stay close to Whitefield Metro and tech parks. WiFi included.",
    type: "pg",
    rent: 7500,
    deposit: 15000,
    city: "Bengaluru",
    locality: "Whitefield",
    address: "ITPL Main Rd, near Phoenix Marketcity",
    gender: "boys",
    audienceTags: ["student", "intern"],
    durationType: "flexible",
    minStayDays: 30,
    maxStayDays: null,
    availableFrom: "",
    status: "active",
    images: [image],
    facilities: ["wifi", "food", "furnished", "power_backup"],
    rules: ["non_smoker", "quiet_hours"],
  };
  r = await req("/api/listings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(listingBody),
  });
  const create = await r.json();
  log("Create listing", r.status === 201, "id=" + create.id);
  const listingId = create.id;

  // --- 6. Owner's listings ---
  r = await req("/api/owner/listings");
  const owner = await r.json();
  log("List owner's listings", r.status === 200 && owner.listings?.length >= 1, `count=${owner.listings?.length}`);

  // --- 7. Public GET ---
  r = await req(`/api/listings/${listingId}`);
  const detail = await r.json();
  log("Public GET listing", r.status === 200 && detail.listing?.title?.includes("Whitefield"));

  // --- 8. Reject create listing without auth ---
  const savedCookies = cookieJar;
  cookieJar = "";
  r = await req("/api/listings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(listingBody),
  });
  log("Unauthenticated create rejected", r.status === 401);
  cookieJar = savedCookies;

  // --- 9. Edit listing (PATCH) ---
  r = await req(`/api/listings/${listingId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rent: 8000, status: "occupied" }),
  });
  log("PATCH listing", r.status === 200);

  r = await req(`/api/listings/${listingId}`);
  const after = await r.json();
  log("PATCH applied", after.listing.rent === 8000 && after.listing.status === "occupied", `rent=${after.listing.rent} status=${after.listing.status}`);

  // --- 10. Bad input ---
  r = await req("/api/listings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "x" }),
  });
  log("Validation rejects bad input", r.status === 400);

  // --- 11. DELETE listing (also cleans up Cloudinary image) ---
  r = await req(`/api/listings/${listingId}`, { method: "DELETE" });
  log("DELETE listing", r.status === 200);

  r = await req(`/api/listings/${listingId}`);
  log("Deleted listing is gone", r.status === 404);

  console.log("\nDone. (Phase B owner account left for browser testing: " + EMAIL + " / " + PASS + ")");
})().catch((e) => {
  console.error("FATAL:", e);
  process.exit(1);
});
