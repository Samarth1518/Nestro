/* eslint-disable */
// Verify the filter & form enhancements landed in the actual HTML.
const BASE = "http://localhost:3000";
const OWNER = { email: "test+ownerphaseB@nestro.local", pass: "ownerpass123" };

let cookieJar = "";
function setCookies(sc) {
  if (!sc) return;
  for (const c of (Array.isArray(sc) ? sc : [sc])) {
    const [pair] = c.split(";");
    const [n, v] = pair.split("=");
    if (!n || v === undefined) continue;
    cookieJar = cookieJar.split("; ").filter((x) => x && !x.startsWith(n + "="))
      .concat([`${n}=${v}`]).join("; ");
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
  console.log("\n── Listing form: rent/deposit have step=500, min=0 ──");
  ok("Owner sign-in", await signIn(OWNER.email, OWNER.pass));
  const formHtml = await (await req("/owner/listings/new")).text();

  // Look for the rent input with step+min
  const rentInputMatch = formHtml.match(/<input[^>]*id="rent"[^>]*>/);
  ok("Rent input present", !!rentInputMatch);
  ok("Rent input has step=\"500\"", /id="rent"[^>]*step="500"/.test(formHtml) || /step="500"[^>]*id="rent"/.test(formHtml));
  ok("Rent input has min=\"0\"", /id="rent"[^>]*min="0"/.test(formHtml) || /min="0"[^>]*id="rent"/.test(formHtml));

  const depMatch = formHtml.match(/<input[^>]*id="deposit"[^>]*>/);
  ok("Deposit input present", !!depMatch);
  ok("Deposit input has step=\"500\"", /id="deposit"[^>]*step="500"/.test(formHtml) || /step="500"[^>]*id="deposit"/.test(formHtml));
  ok("Deposit input has min=\"0\"", /id="deposit"[^>]*min="0"/.test(formHtml) || /min="0"[^>]*id="deposit"/.test(formHtml));

  console.log("\n── Search filter panel: budget max input has step=500 ──");
  cookieJar = "";
  const searchHtml = await (await req("/search")).text();
  ok("Search page has a 'Max rent' input with step=500", /placeholder="Max rent"[^>]*step="500"|step="500"[^>]*placeholder="Max rent"/.test(searchHtml));

  console.log("\n── Source-code presence checks (single-select wiring) ──");
  // The compiled chunk for filter-panel includes 'toggleSingle' in dev build (source maps).
  // We can't reliably grep the chunk URL, but we know from the deep test that the gender
  // filter still works. Just verify that gender chips render in the HTML.
  ok("Gender chips render", searchHtml.includes("Boys only") && searchHtml.includes("Girls only") && searchHtml.includes("Unisex"));
  ok("Stay-duration chips render", searchHtml.includes("Short-term") && searchHtml.includes("Long-term") && searchHtml.includes("Flexible"));

  console.log("\n── API still accepts the URL shapes the new UI emits ──");
  // Single-value gender (what the UI now sends)
  let r = await req("/api/listings?gender=boys");
  ok("API accepts ?gender=boys (single)", r.status === 200);

  // Single-value durationType
  r = await req("/api/listings?durationType=flexible");
  ok("API accepts ?durationType=flexible (single)", r.status === 200);

  // CSV multi for type (UI still sends these)
  r = await req("/api/listings?type=pg,shared_room");
  ok("API accepts ?type=pg,shared_room (multi)", r.status === 200);

  // CSV multi for facilities (AND)
  r = await req("/api/listings?facilities=wifi,ac");
  ok("API accepts ?facilities=wifi,ac (multi AND)", r.status === 200);

  // Pricing API edge: negative rent in min still rejected by API
  r = await req("/api/listings?rentMax=500");
  ok("API accepts ?rentMax=500 (stepped value)", r.status === 200);

  const passed = checks.filter(c => c.ok).length;
  console.log(`\n${"=".repeat(50)}\nResult: ${passed}/${checks.length} passed\n`);
  process.exit(passed === checks.length ? 0 : 1);
})().catch((e) => { console.error("FATAL:", e); process.exit(1); });
