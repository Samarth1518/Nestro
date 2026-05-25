/* eslint-disable */
// Phase B deep verification — APIs + RSC pages + permission checks + edge cases.
const BASE = "http://localhost:3000";
const EMAIL = "test+ownerphaseB@nestro.local";
const PASS = "ownerpass123";
const RENTER_EMAIL = "test+phasea@nestro.local";
const RENTER_PASS = "testpass123";

let cookieJar = "";

function setCookies(setCookieHeaders) {
  if (!setCookieHeaders) return;
  const headers = Array.isArray(setCookieHeaders) ? setCookieHeaders : [setCookieHeaders];
  for (const c of headers) {
    const [pair] = c.split(";");
    const [name, value] = pair.split("=");
    if (!name || value === undefined) continue;
    cookieJar = cookieJar
      .split("; ").filter((x) => x && !x.startsWith(name + "="))
      .concat([`${name}=${value}`]).join("; ");
  }
}

async function req(path, init = {}) {
  const res = await fetch(BASE + path, {
    ...init,
    redirect: "manual",
    headers: { ...(init.headers || {}), ...(cookieJar ? { cookie: cookieJar } : {}) },
  });
  const sc = res.headers.getSetCookie?.() || [];
  setCookies(sc);
  return res;
}

const checks = [];
function ok(label, cond, extra = "") {
  checks.push({ label, ok: !!cond, extra });
  console.log(`${cond ? "✅" : "❌"} ${label}${extra ? "  — " + extra : ""}`);
}

async function isRedirected(res) {
  // Next.js 16 RSC may signal a redirect via the streamed payload instead of
  // a 3xx status. Treat either as "redirected".
  if (res.status === 307 || res.status === 308 || res.status === 302) return true;
  if (res.status !== 200) return false;
  const body = await res.text();
  return /NEXT_REDIRECT/.test(body);
}

async function isNotFound(res) {
  if (res.status === 404) return true;
  if (res.status !== 200) return false;
  const body = await res.text();
  return /couldn't find|NEXT_NOT_FOUND/.test(body);
}

async function signIn(email, password) {
  cookieJar = "";
  const { csrfToken } = await (await req("/api/auth/csrf")).json();
  const body = new URLSearchParams({ csrfToken, email, password, redirect: "false" });
  const r = await req("/api/auth/callback/credentials", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  return r.status === 302;
}

async function ensureUser(email, password, role, name) {
  const r = await fetch(BASE + "/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, role, name }),
  });
  return r.status === 201 || r.status === 409;
}

const TINY_PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

(async () => {
  console.log("\n── 0. Setup users ──");
  ok("Owner user exists",   await ensureUser(EMAIL, PASS, "owner", "Phase B Owner"));
  ok("Renter user exists",  await ensureUser(RENTER_EMAIL, RENTER_PASS, "renter", "Phase A Renter"));

  console.log("\n── 1. Unauthenticated guards ──");
  let r;
  r = await req("/owner");                          ok("GET /owner → redirect", r.status === 307);
  r = await req("/owner/listings/new");             ok("GET /owner/listings/new → redirect", r.status === 307);
  r = await req("/api/owner/listings");             ok("GET /api/owner/listings → 401", r.status === 401);
  r = await req("/api/uploads/sign", { method: "POST" });
                                                    ok("POST /api/uploads/sign → 401", r.status === 401);
  r = await req("/api/listings", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
                                                    ok("POST /api/listings → 401", r.status === 401);

  console.log("\n── 2. Renter cannot use owner-only routes ──");
  ok("Renter signs in", await signIn(RENTER_EMAIL, RENTER_PASS));
  r = await req("/owner");
  // RSC redirects unauthorized roles to /account
  ok("Renter GET /owner → redirect (server-side role check)", await isRedirected(r));
  r = await req("/api/uploads/sign", { method: "POST" });
  ok("Renter POST /api/uploads/sign → 403", r.status === 403);
  r = await req("/api/listings", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
  ok("Renter POST /api/listings → 403", r.status === 403);

  console.log("\n── 3. Owner sign-in + create listing ──");
  ok("Owner signs in", await signIn(EMAIL, PASS));
  const session = await (await req("/api/auth/session")).json();
  ok("Session has owner role", session?.user?.role === "owner");

  // Upload
  const sig = await (await req("/api/uploads/sign", { method: "POST" })).json();
  ok("Got Cloudinary signature", !!sig.signature && sig.cloudName === "dadgerdue");

  const form = new FormData();
  form.append("file", TINY_PNG);
  form.append("api_key", sig.apiKey);
  form.append("timestamp", String(sig.timestamp));
  form.append("signature", sig.signature);
  form.append("upload_preset", sig.uploadPreset);
  form.append("folder", sig.folder);
  const upRes = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, {
    method: "POST", body: form,
  });
  const upJson = await upRes.json();
  ok("Cloudinary upload succeeded", upRes.ok && !!upJson.secure_url);

  const listingBody = {
    title: "Bright PG near Whitefield (deep test)",
    description: "Quiet, study-friendly stay close to Whitefield Metro and tech parks.",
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
    images: [{
      url: upJson.secure_url,
      publicId: upJson.public_id,
      width: upJson.width,
      height: upJson.height,
    }],
    facilities: ["wifi", "food", "furnished", "power_backup"],
    rules: ["non_smoker", "quiet_hours"],
  };
  const create = await (await req("/api/listings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(listingBody),
  })).json();
  ok("Create listing returns id", !!create.id, "id=" + create.id);
  const listingId = create.id;

  console.log("\n── 4. RSC pages render with auth ──");
  r = await req("/owner");
  const ownerHtml = await r.text();
  ok("/owner returns 200 (logged in)", r.status === 200);
  ok("/owner shows the listing title", ownerHtml.includes("Bright PG near Whitefield"));
  ok("/owner shows rent ₹", ownerHtml.includes("7,500") || ownerHtml.includes("₹7"));
  ok("/owner shows Active badge", ownerHtml.includes("Active"));
  ok("/owner has 'New listing' CTA", ownerHtml.includes("New listing"));

  r = await req("/owner/listings/new");
  const newHtml = await r.text();
  ok("/owner/listings/new returns 200", r.status === 200);
  ok("/owner/listings/new shows form sections", newHtml.includes("Basics") && newHtml.includes("Pricing") && newHtml.includes("Photos"));

  r = await req(`/owner/listings/${listingId}/edit`);
  const editHtml = await r.text();
  ok("/owner/listings/[id]/edit returns 200", r.status === 200);
  ok("/owner/listings/[id]/edit shows listing title", editHtml.includes("Bright PG near Whitefield"));
  ok("/owner/listings/[id]/edit has Delete button", editHtml.includes("Delete"));

  r = await req(`/listings/${listingId}`);
  const detailHtml = await r.text();
  ok("/listings/[id] returns 200", r.status === 200);
  ok("/listings/[id] shows title", detailHtml.includes("Bright PG near Whitefield"));
  ok("/listings/[id] shows description excerpt", detailHtml.includes("Whitefield Metro"));
  ok("/listings/[id] shows facility chip 'WiFi'", detailHtml.includes("WiFi"));
  ok("/listings/[id] shows house rule 'Non-smokers only'", detailHtml.includes("Non-smokers only"));
  ok("/listings/[id] shows 'Edit this listing' for owner", detailHtml.includes("Edit this listing"));
  ok("/listings/[id] embeds Cloudinary image URL", detailHtml.includes("res.cloudinary.com"));

  console.log("\n── 5. Cross-owner authorization ──");
  // Another owner can't edit/delete this listing
  await ensureUser("test+otherowner@nestro.local", "otherpass123", "owner", "Other Owner");
  await signIn("test+otherowner@nestro.local", "otherpass123");
  r = await req(`/api/listings/${listingId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rent: 1 }),
  });
  ok("Other owner PATCH → 403", r.status === 403);
  r = await req(`/api/listings/${listingId}`, { method: "DELETE" });
  ok("Other owner DELETE → 403", r.status === 403);
  r = await req(`/owner/listings/${listingId}/edit`);
  ok("Other owner edit page redirects away", await isRedirected(r));

  console.log("\n── 6. Owner edits, then deletes ──");
  await signIn(EMAIL, PASS);
  r = await req(`/api/listings/${listingId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rent: 8000, facilities: ["wifi", "ac"] }),
  });
  ok("PATCH succeeds", r.status === 200);
  const after = await (await req(`/api/listings/${listingId}`)).json();
  ok("PATCH rent persisted", after.listing.rent === 8000);
  ok("PATCH facilities persisted (no 'food' anymore)", !after.listing.facilities.includes("food"));

  // View count: hit detail page once as the renter, count should be at least 1
  await signIn(RENTER_EMAIL, RENTER_PASS);
  await req(`/listings/${listingId}`); // trigger view increment
  // Allow async update to land
  await new Promise(res => setTimeout(res, 500));
  await signIn(EMAIL, PASS);
  const refreshed = await (await req(`/api/listings/${listingId}`)).json();
  ok("View count incremented after renter visit", refreshed.listing.viewCount >= 1, `viewCount=${refreshed.listing.viewCount}`);

  r = await req(`/api/listings/${listingId}`, { method: "DELETE" });
  ok("DELETE listing", r.status === 200);
  r = await req(`/api/listings/${listingId}`);
  ok("Detail API → 404 after delete", r.status === 404);
  r = await req(`/listings/${listingId}`);
  ok("Public page → 404 after delete", await isNotFound(r));

  console.log("\n── 7. Validation edge cases ──");
  r = await req("/api/listings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...listingBody, images: [] }),
  });
  ok("Empty images rejected", r.status === 400);

  r = await req("/api/listings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...listingBody, type: "yacht" }),
  });
  ok("Invalid enum rejected", r.status === 400);

  r = await req("/api/listings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...listingBody, rent: -100 }),
  });
  ok("Negative rent rejected", r.status === 400);

  r = await req("/api/listings/not-an-objectid");
  ok("Invalid id → 400", r.status === 400);

  // Summary
  const passed = checks.filter((c) => c.ok).length;
  const failed = checks.length - passed;
  console.log(`\n${"=".repeat(48)}\nResult: ${passed}/${checks.length} passed${failed ? ` — ${failed} FAILED` : ""}\n`);
  process.exit(failed ? 1 : 0);
})().catch((e) => {
  console.error("FATAL:", e);
  process.exit(1);
});
