import { lookup } from "dns/promises";
import { request as httpsRequest } from "https";
import { request as httpRequest } from "http";
import { BlockList, isIP } from "net";
import { Evidence, fail, hashContent, productFacts } from "./productEditorial.domain";

const blocked = new BlockList();
for (const [ip, prefix] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4]] as const) blocked.addSubnet(ip, prefix, "ipv4");
const global6 = new BlockList(); global6.addSubnet("2000::", 3, "ipv6");
const blocked6 = new BlockList(); for (const [ip, prefix] of [["2001::", 23], ["2001:db8::", 32], ["2002::", 16], ["3fff::", 20]] as const) blocked6.addSubnet(ip, prefix, "ipv6");
export function isPublicAddress(address: string) {
  return isIP(address) === 4 ? !blocked.check(address, "ipv4") : isIP(address) === 6 && global6.check(address, "ipv6") && !blocked6.check(address, "ipv6");
}
export function validateSourceUrl(raw: string): URL {
  let url: URL; try { url = new URL(raw); } catch { return fail("Invalid research URL."); }
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || raw.length > 2048 || (url.port && !["80", "443"].includes(url.port))) fail("Research requires a public HTTP/HTTPS URL without credentials or custom ports.");
  const hostname = url.hostname.replace(/^\[|\]$/g, "");
  if (!hostname.includes(".") && !isIP(hostname) || /(?:^|\.)(localhost|local|internal|home|test|invalid)$/.test(hostname) || (isIP(hostname) && !isPublicAddress(hostname))) fail("Private and local research destinations are blocked.");
  return url;
}
export const extractText = (body: string) => body.replace(/<(script|style|noscript|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]*>/g, " ").replace(/&(?:nbsp|amp|lt|gt|quot|#39);/g, " ").replace(/\s+/g, " ").trim().slice(0, 6000);

export async function fetchOfficialSource(raw: string, redirects = 0): Promise<{ url: string; text: string }> {
  if (redirects > 3) fail("Research redirect limit reached.");
  const url = validateSourceUrl(raw), hostname = url.hostname.replace(/^\[|\]$/g, "");
  const records = await new Promise<Array<{ address: string; family: number }>>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Research DNS lookup timed out.")), 5000);
    lookup(hostname, { all: true }).then(resolve, reject).finally(() => clearTimeout(timer));
  });
  if (!records.length || records.some(r => !isPublicAddress(r.address))) fail("Research DNS destination is not public.");
  // Pin the checked address to the connection, retaining original TLS hostname/SNI.
  const target = records[0];
  const result = await new Promise<{ redirect?: string; body?: string }>((resolve, reject) => {
    const req = (url.protocol === "https:" ? httpsRequest : httpRequest)(url, {
      headers: { "User-Agent": "ITMart24-Editorial/1.0", Accept: "text/html,text/plain", "Accept-Encoding": "identity" },
      lookup: (_host: string, _options: any, cb: any) => _options?.all ? cb(null, [target]) : cb(null, target.address, target.family),
    }, res => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode || 0) && res.headers.location) { res.destroy(); resolve({ redirect: new URL(res.headers.location, url).href }); return; }
      if (res.statusCode !== 200 || !/text\/(html|plain)/i.test(String(res.headers["content-type"])) || ![undefined, "identity"].includes(res.headers["content-encoding"])) { res.destroy(); reject(new Error("Official source is unavailable or not readable text.")); return; }
      const chunks: Buffer[] = []; let size = 0;
      res.on("data", chunk => { size += chunk.length; if (size > 250000) { req.destroy(new Error("Research page exceeds size limit.")); } else chunks.push(Buffer.from(chunk)); });
      res.on("end", () => resolve({ body: Buffer.concat(chunks).toString("utf8") })); res.on("error", reject);
    });
    const timer = setTimeout(() => req.destroy(new Error("Research request timed out.")), 10000);
    req.on("close", () => clearTimeout(timer)); req.on("error", reject); req.end();
  });
  if (result.redirect) return fetchOfficialSource(result.redirect, redirects + 1);
  return { url: url.href, text: extractText(result.body || "") };
}
export async function collectEvidence(facts: ReturnType<typeof productFacts>) {
  const evidence: Record<string, Evidence> = {};
  const add = (id: string, title: string, value: unknown) => {
    const excerpt = extractText(typeof value === "string" ? value : JSON.stringify(value));
    if (excerpt) evidence[id] = { title, excerpt, origin: "vendor" };
  };
  add("product-description", "Submitted product description", facts.description);
  add("product-features", "Submitted features", facts.features);
  add("product-pricing", "Submitted plans and pricing", facts.pricing);
  add("product-support", "Submitted support information", facts.supportInfo);
  add("product-platforms", "Submitted platforms and integrations", { platforms: facts.platforms, integrations: facts.integrations });
  const unavailable: string[] = [];
  for (const raw of facts.officialLinks.slice(0, 3)) {
    try {
      const source = await fetchOfficialSource(raw);
      if (source.text.length >= 40) evidence[`official-${hashContent(source.url).slice(0, 16)}`] = { title: "Official product source", url: source.url, excerpt: source.text, origin: "official", fetchedAt: new Date().toISOString() };
      else unavailable.push("An official source contained too little readable information.");
    } catch { unavailable.push("An official source could not be safely retrieved. Review the submitted facts manually."); }
  }
  return { evidence, unavailable: [...new Set(unavailable)] };
}
