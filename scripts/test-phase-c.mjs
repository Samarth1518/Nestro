/* eslint-disable */
// Phase C end-to-end verification: search, wishlist, inquiry, RSC pages.
const BASE = "http://localhost:3000";
const OWNER = { email: "test+ownerphaseB@nestro.local", pass: "ownerpass123" };
const RENTER = { email: "test+phaseA@nestro.local", pass: "testpass123" };

let cookieJar = "";

function setCookies(setCookieHeaders) {
  if (!setCookieHeaders) return;
  const headers = Array.isArray(setCookieHeaders) ? setCookieHeaders : [setCookieHeaders];
  for (const c of headers) {
    const [pair] = c.split(";");
    const [name, value] = pair.split("=");
    if (!name || value === undefined) continue;
    cookieJar = cookieJar.split("; ").filter((x) => x && !x.startsWith(name + "="))
      .concat([`${name}=${value}`]).join("; ");
  }
}

async function req(path, init = {}) {
  const res = await fetch(BASE + path, {
    ...init, redirect: "manual",
    headers: { ...(init.headers || {}), ...(cookieJar ? { cookie: cookieJar } : {}) },
  });
  setCookies(res.headers.getSetCookie?.() || []);
  return res;
}

const checks = [];
function ok(label, cond, extra = "") {
  checks.push({ label, ok: !!cond });
  console.log(`${cond ? "✅" : "❌"} ${label}${extra ? "  — " + extra : ""}`);
}

async function signIn(email, password) {
  cookieJar = "";
  const { csrfToken } = await (await req("/api/auth/csrf")).json();
  const r = await req("/api/auth/callback/credentials", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ csrfToken, email, password, redirect: "false" }),
  });
  return r.status === 302;
}

async function uploadTinyImage() {
  const sig = await (await req("/api/uploads/sign", { method: "POST" })).json();
  const form = new FormData();
  form.append("file", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=");
  form.append("api_key", sig.apiKey);
  form.append("timestamp", String(sig.timestamp));
  form.append("signature", sig.signature);
  form.append("upload_preset", sig.uploadPreset);
  form.append("folder", sig.folder);
  const up = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, { method: "POST", body: form });
  if (!up.ok) throw new Error("Cloudinary upload failed: " + (await up.text()).slice(0, 200));
  const j = await up.json();
  return { url: j.secure_url, publicId: j.public_id, width: j.width, height: j.height };
}

function listing(overrides) {
  return {
    title: "Default test stay",
    description: "A nice quiet test listing for phase C verification.",
    type: "pg",
    rent: 8000,
    deposit: 16000,
    city: "Bengaluru",
    locality: "Whitefield",
    address: "Test address",
    gender: "unisex",
    audienceTags: ["student"],
    durationType: "flexible",
    minStayDays: null,
    maxStayDays: null,
    availableFrom: "",
    status: "active",
    images: [],
    facilities: ["wifi"],
    rules: [],
    ...overrides,
  };
}

(async () => {
  console.log("\n── 1. Create 3 distinct listings as owner ──");
  ok("Owner signs in", await signIn(OWNER.email, OWNER.pass));
  const img1 = await uploadTinyImage();
  const img2 = await uploadTinyImage();
  const img3 = await uploadTinyImage();

  async function createListing(body) {
    const r = await req("/api/listings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return (await r.json()).id;
  }

  const lA = await createListing(listing({
    title: "Cheap PG near Electronic City",
    type: "pg", rent: 6000, city: "Bengaluru", locality: "Electronic City",
    gender: "boys", audienceTags: ["student", "intern"], durationType: "long",
    facilities: ["wifi", "food"], images: [img1],
  }));
  const lB = await createListing(listing({
    title: "Premium private room Indiranagar",
    type: "private_room", rent: 18000, city: "Bengaluru", locality: "Indiranagar",
    gender: "unisex", audienceTags: ["professional"], durationType: "long",
    facilities: ["wifi", "ac", "furnished"], images: [img2],
  }));
  const lC = await createListing(listing({
    title: "Internship temp stay Hyderabad",
    type: "temporary_stay", rent: 9000, city: "Hyderabad", locality: "HITEC City",
    gender: "girls", audienceTags: ["intern"], durationType: "short",
    facilities: ["wifi", "food", "laundry"], images: [img3],
  }));
  ok("Three listings created", !!lA && !!lB && !!lC);

  console.log("\n── 2. Search API (public) ──");
  cookieJar = "";
  let r, j;
  r = await req("/api/listings");                  j = await r.json();
  ok("Default search has 3+ results", j.listings?.length >= 3, `total=${j.total}`);

  r = await req("/api/listings?city=Bengaluru");   j = await r.json();
  ok("Filter by city=Bengaluru → 2 results", j.total === 2, `total=${j.total}`);

  r = await req("/api/listings?city=Hyderabad");   j = await r.json();
  ok("Filter by city=Hyderabad → 1 result", j.total === 1);

  r = await req("/api/listings?type=pg");           j = await r.json();
  ok("Filter by type=pg → 1 result", j.total === 1);

  r = await req("/api/listings?gender=girls");      j = await r.json();
  ok("Filter by gender=girls → 1 result", j.total === 1);

  r = await req("/api/listings?rentMax=7000");      j = await r.json();
  ok("Filter rentMax=7000 → 1 result (only the 6000 one)", j.total === 1);

  r = await req("/api/listings?facilities=wifi,food");  j = await r.json();
  ok("Filter facilities=wifi+food (AND) → 2 results", j.total === 2, `total=${j.total}`);

  r = await req("/api/listings?audienceTags=intern"); j = await r.json();
  ok("Filter audienceTags=intern → 2 results", j.total === 2);

  r = await req("/api/listings?sort=price_asc");     j = await r.json();
  ok("Sort price_asc → first is cheapest (6000)", j.listings[0]?.rent === 6000);

  r = await req("/api/listings?sort=price_desc");    j = await r.json();
  ok("Sort price_desc → first is most expensive (18000)", j.listings[0]?.rent === 18000);

  r = await req("/api/listings?perPage=2&page=1");   j = await r.json();
  ok("Pagination perPage=2 → 2 results page 1", j.listings.length === 2 && j.totalPages === 2);

  r = await req("/api/listings?perPage=2&page=2");   j = await r.json();
  ok("Pagination perPage=2 → 1 result page 2", j.listings.length === 1);

  r = await req("/api/listings?q=Electronic");      j = await r.json();
  ok("Text search 'Electronic' → 1 result", j.total === 1);

  console.log("\n── 3. RSC search page renders ──");
  r = await req("/search");
  const html = await r.text();
  ok("/search returns 200", r.status === 200);
  ok("/search shows listings count text", /active listing/.test(html));
  ok("/search includes a listing title", html.includes("Electronic City") || html.includes("Indiranagar"));
  ok("/search shows filter sections", html.includes("Property type") && html.includes("Stay duration"));

  r = await req("/search?city=Bengaluru&type=pg");
  const filteredHtml = await r.text();
  ok("/search?city=Bengaluru&type=pg renders", r.status === 200);
  ok("/search filtered HTML contains the Electronic City PG", filteredHtml.includes("Electronic City"));
  ok("/search filtered HTML does not contain the Indiranagar private room", !filteredHtml.includes("Premium private room Indiranagar"));

  console.log("\n── 4. Wishlist (renter) ──");
  ok("Renter signs in", await signIn(RENTER.email, RENTER.pass));

  // Save A
  r = await req("/api/wishlist", { method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({ listingId: lA })});
  j = await r.json();
  ok("Save listing A → saved=true", r.status === 200 && j.saved === true);

  // Save again (toggle off)
  r = await req("/api/wishlist", { method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({ listingId: lA })});
  j = await r.json();
  ok("Save same listing again → toggles off saved=false", j.saved === false);

  // Save A and B
  r = await req("/api/wishlist", { method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({ listingId: lA })});
  await r.json();
  r = await req("/api/wishlist", { method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({ listingId: lB })});
  await r.json();

  r = await req("/api/wishlist"); j = await r.json();
  ok("GET wishlist returns 2 items", j.items?.length === 2);

  // Invalid listing id
  r = await req("/api/wishlist", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({ listingId: "not-an-id" }) });
  ok("Bad listingId rejected", r.status === 400);

  // Non-existent listing
  r = await req("/api/wishlist", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({ listingId: "6a13196513d44c993f1d2300" }) });
  ok("Non-existent listingId → 404", r.status === 404);

  // RSC wishlist page
  r = await req("/wishlist"); const wishHtml = await r.text();
  ok("/wishlist returns 200", r.status === 200);
  ok("/wishlist shows saved count text", wishHtml.includes("2 saved listings") || wishHtml.includes("saved listing"));
  ok("/wishlist contains saved listing title (Electronic City)", wishHtml.includes("Electronic City"));

  console.log("\n── 5. Inquiry (renter sends, owner manages) ──");
  r = await req("/api/inquiries", {
    method: "POST", headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ listingId: lA, message: "Hi, when is this available for a viewing?", preferredContact: "email" })
  });
  j = await r.json();
  ok("Renter sends inquiry → 201", r.status === 201, `inquiryId=${j.id}`);
  const inquiryId = j.id;

  // Short message rejected
  r = await req("/api/inquiries", {
    method: "POST", headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ listingId: lA, message: "hi", preferredContact: "email" })
  });
  ok("Short message rejected", r.status === 400);

  // Inquire on non-existent listing
  r = await req("/api/inquiries", {
    method: "POST", headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ listingId: "6a13196513d44c993f1d2399", message: "Long enough message for validation here", preferredContact: "email" })
  });
  ok("Inquiry on non-existent listing → 404", r.status === 404);

  // Owner can't inquire on own listing
  ok("Switch to owner", await signIn(OWNER.email, OWNER.pass));
  r = await req("/api/inquiries", {
    method: "POST", headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ listingId: lA, message: "Long enough message for validation here", preferredContact: "email" })
  });
  ok("Owner inquiring on own listing → 400", r.status === 400);

  // Owner inbox
  r = await req("/api/owner/inquiries"); j = await r.json();
  ok("Owner inbox has 1 inquiry", j.inquiries?.length === 1);
  ok("Inquiry has populated listing", !!j.inquiries[0].listing?.title);
  ok("Inquiry has populated renter", !!j.inquiries[0].renter?.email);

  // PATCH status as owner
  r = await req(`/api/inquiries/${inquiryId}`, { method: "PATCH", headers: {"Content-Type":"application/json"}, body: JSON.stringify({ status: "replied" }) });
  ok("Owner PATCH → replied", r.status === 200);

  r = await req("/api/owner/inquiries?status=replied"); j = await r.json();
  ok("Filter by status=replied returns 1", j.inquiries.length === 1);

  // Cross-owner can't PATCH
  ok("Switch to other owner", await signIn("test+otherowner@nestro.local", "otherpass123"));
  r = await req(`/api/inquiries/${inquiryId}`, { method: "PATCH", headers: {"Content-Type":"application/json"}, body: JSON.stringify({ status: "closed" }) });
  ok("Other owner PATCH → 403", r.status === 403);

  // Renter can't view inbox
  ok("Switch to renter", await signIn(RENTER.email, RENTER.pass));
  r = await req("/api/owner/inquiries");
  ok("Renter GET /api/owner/inquiries → 403", r.status === 403);

  console.log("\n── 6. RSC inquiries page renders ──");
  ok("Owner signs in for page test", await signIn(OWNER.email, OWNER.pass));
  r = await req("/owner/inquiries"); const inqHtml = await r.text();
  ok("/owner/inquiries returns 200", r.status === 200);
  ok("/owner/inquiries shows inquiry message", inqHtml.includes("when is this available"));
  ok("/owner/inquiries shows tab labels", inqHtml.includes("New") && inqHtml.includes("Replied"));

  console.log("\n── 7. Listing detail integrates save + inquiry ──");
  cookieJar = "";
  r = await req(`/listings/${lA}`); const detailGuest = await r.text();
  ok("Guest /listings/[id] returns 200", r.status === 200);
  ok("Guest detail has 'Send inquiry' CTA", detailGuest.includes("Send inquiry"));
  ok("Guest detail has Save button", detailGuest.includes("Save"));

  ok("Renter signs in for detail page test", await signIn(RENTER.email, RENTER.pass));
  r = await req(`/listings/${lA}`); const detailRenter = await r.text();
  ok("Detail page shows 'Saved' since we already saved it", detailRenter.includes("Saved"));

  ok("Owner signs in for own listing test", await signIn(OWNER.email, OWNER.pass));
  r = await req(`/listings/${lA}`); const detailOwner = await r.text();
  ok("Owner viewing own listing shows 'Edit this listing'", detailOwner.includes("Edit this listing"));
  ok("Owner viewing own listing does NOT show 'Send inquiry'", !detailOwner.includes("Send inquiry"));

  console.log("\n── 8. Cleanup ──");
  for (const id of [lA, lB, lC]) {
    r = await req(`/api/listings/${id}`, { method: "DELETE" });
    if (r.status !== 200) console.log("  (could not delete " + id + ")");
  }
  // Delete the inquiry to keep DB clean. (Listings delete doesn't cascade — inquiry still references the now-deleted listing.)
  // Just leave it; verifying inquiry references work even when listing is gone is fine.

  const passed = checks.filter((c) => c.ok).length;
  const failed = checks.length - passed;
  console.log(`\n${"=".repeat(50)}\nResult: ${passed}/${checks.length} passed${failed ? ` — ${failed} FAILED` : ""}\n`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error("FATAL:", e); process.exit(1); });
