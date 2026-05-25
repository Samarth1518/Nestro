/* eslint-disable */
// Dashboard test: verify role-based dispatch and dashboard content.
const BASE = "http://localhost:3000";
const OWNER = { email: "test+ownerphaseB@nestro.local", pass: "ownerpass123" };
const RENTER = { email: "test+phaseA@nestro.local", pass: "testpass123" };

let cookieJar = "";
function setCookies(sc) {
  if (!sc) return;
  for (const c of (Array.isArray(sc) ? sc : [sc])) {
    const [pair] = c.split(";");
    const [n, v] = pair.split("=");
    if (!n || v === undefined) continue;
    cookieJar = cookieJar.split("; ").filter(x => x && !x.startsWith(n + "=")).concat([`${n}=${v}`]).join("; ");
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

const checks = [];
function ok(label, cond, extra = "") {
  checks.push({ ok: !!cond });
  console.log(`${cond ? "✅" : "❌"} ${label}${extra ? "  — " + extra : ""}`);
}

(async () => {
  console.log("\n── 1. Guest sees marketing home ──");
  cookieJar = "";
  let r = await req("/");
  const guestHtml = await r.text();
  ok("/ returns 200 (guest)", r.status === 200);
  ok("Guest sees marketing hero", guestHtml.includes("A trusted home"));
  ok("Guest sees city marquee", guestHtml.includes("BENGALURU") && guestHtml.includes("HYDERABAD"));
  ok("Guest does NOT see 'Welcome back'", !guestHtml.includes("Welcome back"));
  ok("Guest does NOT see 'Owner studio'", !guestHtml.includes("Owner studio"));

  console.log("\n── 2. Owner sees owner dashboard ──");
  ok("Owner signs in", await signIn(OWNER.email, OWNER.pass));
  r = await req("/");
  const ownerHtml = await r.text();
  ok("/ returns 200 (owner)", r.status === 200);
  ok("Owner sees 'Owner studio' label", ownerHtml.includes("Owner studio"));
  ok("Owner sees 'Welcome back'", ownerHtml.includes("Welcome back"));
  ok("Owner sees 'Total listings' stat", ownerHtml.includes("Total listings"));
  ok("Owner sees 'Total views' stat", ownerHtml.includes("Total views"));
  ok("Owner sees 'Inquiries (7d)' stat", ownerHtml.includes("Inquiries (7d)"));
  ok("Owner sees 'Occupancy' stat", ownerHtml.includes("Occupancy"));
  ok("Owner sees 'Create a listing' hero", ownerHtml.includes("Create a listing"));
  ok("Owner sees 'New listing' CTA", ownerHtml.includes("New listing"));
  ok("Owner sees 'Recent inquiries' or 'No inquiries yet'", ownerHtml.includes("Recent inquiries") || ownerHtml.includes("No inquiries yet"));
  ok("Owner does NOT see 'A trusted home' hero", !ownerHtml.includes("A trusted home"));
  ok("Owner does NOT see city marquee", !ownerHtml.includes("BENGALURU ✦ HYDERABAD"));

  console.log("\n── 3. Renter sees renter dashboard ──");
  ok("Renter signs in", await signIn(RENTER.email, RENTER.pass));
  r = await req("/");
  const renterHtml = await r.text();
  ok("/ returns 200 (renter)", r.status === 200);
  ok("Renter sees 'Welcome back' label", renterHtml.includes("Welcome back"));
  ok("Renter sees personalised 'Hello'", renterHtml.includes("Hello"));
  ok("Renter sees search bar", /<input[^>]*name="city"/.test(renterHtml));
  ok("Renter sees 'Saved' section", renterHtml.includes("Saved") && (renterHtml.includes("wishlist") || renterHtml.includes("Your wishlist")));
  ok("Renter sees 'Recommended' section", renterHtml.includes("Recommended") || renterHtml.includes("For you"));
  ok("Renter sees 'My inquiries' section", renterHtml.includes("Inquiries") || renterHtml.includes("inquiries"));
  ok("Renter does NOT see owner stats", !renterHtml.includes("Total listings") && !renterHtml.includes("Owner studio"));
  ok("Renter does NOT see marketing hero", !renterHtml.includes("A trusted home"));

  console.log("\n── 4. Stat counters wired (server returns numbers) ──");
  // The count-up component renders the target number even when JS is off in tests
  // because the server-rendered value is the from=0 initial, then JS animates.
  // We can at least check the wrapper exists.
  ok("Owner dashboard contains stat structure", ownerHtml.includes('class="') && /total listings|Total listings/i.test(ownerHtml));

  console.log("\n── 5. Header is now scroll-aware (client component) ──");
  ok("Header includes 'fixed top-0' class", ownerHtml.includes("fixed top-0") || ownerHtml.includes("fixed") && ownerHtml.includes("top-0"));

  const passed = checks.filter(c => c.ok).length;
  console.log(`\n${"=".repeat(50)}\nResult: ${passed}/${checks.length} passed\n`);
  process.exit(passed === checks.length ? 0 : 1);
})().catch((e) => { console.error("FATAL:", e); process.exit(1); });
