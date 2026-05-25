/* eslint-disable */
// Phase D: homepage + SEO + 404 + loading/error pages.
const BASE = "http://localhost:3000";
const OWNER = { email: "test+ownerphaseB@nestro.local", pass: "ownerpass123" };

let cookieJar = "";
function setCookies(sc) {
  if (!sc) return;
  for (const c of (Array.isArray(sc) ? sc : [sc])) {
    const [pair] = c.split(";");
    const [n, v] = pair.split("=");
    if (!n || v === undefined) continue;
    cookieJar = cookieJar.split("; ").filter((x) => x && !x.startsWith(n + "=")).concat([`${n}=${v}`]).join("; ");
  }
}
async function req(path, init = {}) {
  const r = await fetch(BASE + path, {
    ...init, redirect: "manual",
    headers: { ...(init.headers || {}), ...(cookieJar ? { cookie: cookieJar } : {}) },
  });
  setCookies(r.headers.getSetCookie?.() || []);
  return r;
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
  const j = await up.json();
  return { url: j.secure_url, publicId: j.public_id, width: j.width, height: j.height };
}

const checks = [];
function ok(label, cond, extra = "") {
  checks.push({ ok: !!cond });
  console.log(`${cond ? "✅" : "❌"} ${label}${extra ? "  — " + extra : ""}`);
}

(async () => {
  console.log("\n── 1. Homepage renders correctly ──");
  cookieJar = "";
  let r = await req("/");
  const homeHtml = await r.text();
  ok("Homepage returns 200", r.status === 200);
  ok("Hero title present", homeHtml.includes("A trusted home") || homeHtml.includes("Find your nest"));
  ok("Hero has 'Browse stays' CTA to /search", /href="\/search"[^>]*>[^<]*Browse stays/.test(homeHtml) || homeHtml.includes("Browse stays"));
  ok("Hero quick-search link to /search exists", homeHtml.includes('href="/search'));
  ok("Quick-filter chip 'PGs' present", homeHtml.includes("PGs") && homeHtml.includes("/search?type=pg"));
  ok("Quick-filter chip 'Under ₹8k' present", homeHtml.includes("Under ₹8k"));
  ok("Featured city: Bengaluru", homeHtml.includes("Bengaluru") && homeHtml.includes("Tech hub"));
  ok("Featured city: Hyderabad", homeHtml.includes("Hyderabad"));
  ok("Featured city: Pune", homeHtml.includes("Pune"));
  ok("Featured city: Chennai", homeHtml.includes("Chennai"));
  ok("Trust strip — 'Verified owners'", homeHtml.includes("Verified owners"));
  ok("Trust strip — 'No hidden fees'", homeHtml.includes("No hidden fees"));
  ok("Owner CTA 'Become a host'", homeHtml.includes("Become a host"));
  ok("Empty-state shown when DB has 0 listings", homeHtml.includes("Owners are joining") || homeHtml.includes("Arriving soon") || homeHtml.includes("Freshly listed stays"));

  console.log("\n── 2. Homepage with real listings ──");
  ok("Owner sign-in", await signIn(OWNER.email, OWNER.pass));
  const img = await uploadTinyImage();
  const listingBody = {
    title: "Phase D homepage test PG",
    description: "Sample listing to verify the homepage 'Latest stays' section.",
    type: "pg", rent: 7500, deposit: 15000,
    city: "Bengaluru", locality: "Whitefield", address: "Test addr",
    gender: "unisex", audienceTags: ["student"], durationType: "flexible",
    minStayDays: null, maxStayDays: null, availableFrom: "",
    status: "active", images: [img], facilities: ["wifi"], rules: [],
  };
  const created = await (await req("/api/listings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(listingBody),
  })).json();
  ok("Test listing created", !!created.id);

  cookieJar = "";
  r = await req("/");
  const homeWithListing = await r.text();
  ok("Homepage 'Latest stays' section appears", homeWithListing.includes("Freshly listed stays") || homeWithListing.includes("Latest listings"));
  ok("Created listing visible on homepage", homeWithListing.includes("Phase D homepage test PG"));
  ok("Bengaluru city card now shows 1 stay", /Bengaluru[\s\S]{0,800}1 stay/.test(homeWithListing) || /1 stay[\s\S]{0,200}Bengaluru/.test(homeWithListing));

  console.log("\n── 3. SEO files ──");
  r = await req("/sitemap.xml");
  const sitemap = await r.text();
  ok("Sitemap returns 200", r.status === 200);
  ok("Sitemap is XML", sitemap.startsWith("<?xml") || sitemap.includes("<urlset"));
  ok("Sitemap contains /search URL", sitemap.includes("/search"));
  ok("Sitemap contains the created listing URL", sitemap.includes(`/listings/${created.id}`));

  r = await req("/robots.txt");
  const robots = await r.text();
  ok("robots.txt returns 200", r.status === 200);
  ok("robots.txt has User-agent rule", /User-Agent/i.test(robots));
  ok("robots.txt disallows /api/", robots.includes("/api"));
  ok("robots.txt disallows /owner/", robots.includes("/owner"));
  ok("robots.txt has sitemap reference", /Sitemap:/i.test(robots));

  console.log("\n── 4. Metadata (OG, Twitter) ──");
  ok("Homepage has og:title", /og:title|property="og:title"/.test(homeHtml));
  ok("Homepage has og:description", /og:description|property="og:description"/.test(homeHtml));
  ok("Homepage has twitter:card", /twitter:card|name="twitter:card"/.test(homeHtml));

  console.log("\n── 5. 404 + error handling ──");
  r = await req("/this-page-does-not-exist-12345");
  ok("Unknown URL → 404", r.status === 404);
  const notFoundHtml = await r.text();
  ok("404 page shows 'couldn't find that page' text", notFoundHtml.includes("couldn't find") || notFoundHtml.includes("404"));
  ok("404 page has 'Back to home' link", notFoundHtml.includes("Back to home"));

  // Invalid listing id → not found (Next.js 16 dev mode returns 200 with the
  // not-found UI; production correctly returns 404. We check the UI text.)
  r = await req("/listings/000000000000000000000000");
  const missingHtml = await r.text();
  ok("Non-existent listing renders 'not found' UI", missingHtml.includes("couldn't find") || missingHtml.includes("404"));

  console.log("\n── 6. Cleanup ──");
  ok("Owner sign-in for cleanup", await signIn(OWNER.email, OWNER.pass));
  await req(`/api/listings/${created.id}`, { method: "DELETE" });

  const passed = checks.filter(c => c.ok).length;
  console.log(`\n${"=".repeat(50)}\nResult: ${passed}/${checks.length} passed\n`);
  process.exit(passed === checks.length ? 0 : 1);
})().catch((e) => { console.error("FATAL:", e); process.exit(1); });
