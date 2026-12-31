const base = process.env.PREVIEW_URL || "https://hostdebitmedia-preview.hdmd.workers.dev";
const failures = [];

async function checkPage(path, expected, forbidden = []) {
  const response = await fetch(new URL(path, base));
  const html = await response.text();
  const missing = expected.filter(value => !html.toLowerCase().includes(value.toLowerCase()));
  const presentForbidden = forbidden.filter(value => html.toLowerCase().includes(value.toLowerCase()));
  const result = { path, status: response.status, missing, forbidden: presentForbidden };
  console.log(JSON.stringify(result));
  if (response.status !== 200 || missing.length || presentForbidden.length) failures.push(result);
  return html;
}

await checkPage("/contact/", ["mailto:contact@hostdebitmedia.com", "Editorial corrections"]);
const newsletter = await checkPage("/newsletter/", ["Subscriptions are not open", "No subscription form is active"]);
const privacy = await checkPage("/newsletter/privacy/", ["not currently open", "does not collect email addresses for newsletter subscriptions"], ["Resend", "24 hours", "you subscribe to our newsletter"]);
await checkPage("/advertise/", ["Not open yet", "not currently available"]);
const search = await checkPage("/search/", ["site-search", "searchItems", "Search guides and resources"]);
if (!/addEventListener\(["']input["']/.test(search)) failures.push({path:"/search/",error:"Client-side search input handler not found"});
if (/<form\b/i.test(newsletter)) failures.push({path:"/newsletter/",error:"Newsletter form must remain disabled until a provider and consent flow are ready"});

for (const path of ["/admin/","/login/"]) {
  const response = await fetch(new URL(path, base), { redirect: "manual" });
  const result = { path, expected: 404, actual: response.status };
  console.log(JSON.stringify(result));
  if (response.status !== 404) failures.push(result);
}

for (const path of ["/api/contact","/api/newsletter/subscribe","/api/newsletter/confirm","/api/partnerships"]) {
  for (const method of ["GET","POST"]) {
    const response = await fetch(new URL(path, base), {
      method,
      headers: method === "POST" ? { "Content-Type": "application/json" } : undefined,
      body: method === "POST" ? JSON.stringify({ test: true }) : undefined
    });
    const type = response.headers.get("content-type") || "";
    const body = await response.json().catch(() => null);
    const result = { path, method, status: response.status, contentType: type, json: body };
    console.log(JSON.stringify(result));
    if (response.status !== 410 || !type.includes("application/json") || !body?.error) failures.push(result);
  }
}

console.log(JSON.stringify({ publicFunctionalityChecks: 5, retiredApiChecks: 8, failures: failures.length, details: failures }));
if (failures.length) process.exitCode = 1;
