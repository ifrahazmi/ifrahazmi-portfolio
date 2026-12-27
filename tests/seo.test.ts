import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Faq } from "../src/components/portfolio/faq";
import { faqs } from "../src/lib/faq";
import {
  INDEX_ROBOTS_HEADER,
  NOINDEX_ROBOTS_HEADER,
  OG_IMAGE,
  PUBLIC_ROUTES,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
  breadcrumbListSchema,
  buildMetadata,
  canonicalRedirectFor,
  homeJsonLdGraph,
  homeJsonLdString,
  isPublicPath,
  robotsHeaderFor,
  serializeJsonLd,
} from "../src/lib/seo";

const ROOT = process.cwd();
const publicFile = (name: string) => join(ROOT, "public", name);
const readPublic = (name: string) => readFileSync(publicFile(name), "utf8");

type JsonObject = Record<string, unknown>;

function pngSize(buffer: Buffer): { width: number; height: number } {
  assert.equal(buffer.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", "PNG signature");
  assert.equal(buffer.subarray(12, 16).toString("ascii"), "IHDR");
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

function collectKeys(value: unknown, keys: string[] = []): string[] {
  if (Array.isArray(value)) {
    for (const entry of value) collectKeys(entry, keys);
  } else if (value && typeof value === "object") {
    for (const [key, entry] of Object.entries(value as JsonObject)) {
      keys.push(key);
      collectKeys(entry, keys);
    }
  }
  return keys;
}

function nodeByType(nodes: JsonObject[], type: string): JsonObject | undefined {
  return nodes.find((node) => node["@type"] === type);
}

function parseRobots(text: string) {
  const groups: { agents: string[]; allow: string[]; disallow: string[] }[] = [];
  let current: { agents: string[]; allow: string[]; disallow: string[] } | null = null;
  let lastWasAgent = false;

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    if (!line) continue;
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();

    if (key === "user-agent") {
      if (!current || !lastWasAgent) {
        current = { agents: [], allow: [], disallow: [] };
        groups.push(current);
      }
      current.agents.push(value);
      lastWasAgent = true;
    } else if (key === "allow" && current) {
      current.allow.push(value);
      lastWasAgent = false;
    } else if (key === "disallow" && current) {
      current.disallow.push(value);
      lastWasAgent = false;
    } else {
      lastWasAgent = false;
    }
  }
  return groups;
}

test("X-Robots-Tag allowlist: public pages index, every private route is noindex", () => {
  assert.equal(
    INDEX_ROBOTS_HEADER,
    "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  );
  assert.equal(NOINDEX_ROBOTS_HEADER, "noindex, nofollow, noarchive, nosnippet, noimageindex");

  assert.equal(isPublicPath("/"), true);
  assert.equal(robotsHeaderFor("/"), INDEX_ROBOTS_HEADER);
  assert.equal(robotsHeaderFor("/?utm_source=test"), INDEX_ROBOTS_HEADER);
  assert.equal(robotsHeaderFor("/#projects"), INDEX_ROBOTS_HEADER);

  const privatePaths = [
    "/dev-contact",
    "/dev-contact?embed=1",
    "/api/contact",
    "/api/dev-contact",
    "/api/health",
    "/admin",
    "/admin/users",
    "/auth/login",
    "/preview",
    "/draft/post",
    "/private",
    "/index",
  ];
  for (const path of privatePaths) {
    assert.equal(isPublicPath(path), false, `${path} is private`);
    assert.equal(robotsHeaderFor(path), NOINDEX_ROBOTS_HEADER, `${path} is noindex`);
  }
});

test("apex and HTTP requests redirect to https://www.ifrahazmi.co.uk", () => {
  assert.equal(canonicalRedirectFor("ifrahazmi.co.uk", "https", "/", ""), `${SITE_URL}/`);
  assert.equal(
    canonicalRedirectFor("ifrahazmi.co.uk", "https", "/projects", "?a=1"),
    `${SITE_URL}/projects?a=1`,
  );
  assert.equal(canonicalRedirectFor("www.ifrahazmi.co.uk", "http", "/", ""), `${SITE_URL}/`);
  assert.equal(canonicalRedirectFor("www.ifrahazmi.co.uk", "https", "/", ""), null);
  assert.equal(canonicalRedirectFor("localhost:3000", "http", "/", ""), null);
  assert.equal(canonicalRedirectFor("ifrahazmi.vercel.app", "https", "/", ""), null);
});

test("robots.txt allows public pages and assets, blocks private routes, and lists the sitemap", () => {
  const text = readPublic("robots.txt");
  assert.match(text, /^Sitemap: https:\/\/www\.ifrahazmi\.co\.uk\/sitemap\.xml$/m);

  const groups = parseRobots(text);
  const wildcard = groups.find((group) => group.agents.includes("*"));
  assert.ok(wildcard, "robots has a wildcard group");
  assert.ok(wildcard.allow.includes("/"));
  assert.ok(wildcard.allow.includes("/_next/static/"));
  for (const asset of [
    "/llms.txt",
    "/sitemap.xml",
    "/projects/",
    "/profile.jpg",
    "/og-image.png",
    "/favicon.ico",
    "/icon-192.png",
    "/apple-touch-icon.png",
  ]) {
    assert.ok(wildcard.allow.includes(asset), `robots allows ${asset}`);
  }
  assert.ok(wildcard.disallow.includes("/api/"));
  assert.ok(wildcard.disallow.includes("/dev-contact"));
  assert.ok(!wildcard.disallow.includes("/"), "robots must not block the public site");

  for (const bot of ["OAI-SearchBot", "Claude-SearchBot", "PerplexityBot"]) {
    const group = groups.find((entry) => entry.agents.includes(bot));
    assert.ok(group, `robots has a group for ${bot}`);
    assert.ok(group.allow.includes("/"), `${bot} may crawl public pages`);
    assert.ok(group.disallow.includes("/api/"), `${bot} must not crawl the API`);
    assert.ok(group.disallow.includes("/dev-contact"), `${bot} must not crawl /dev-contact`);
  }
});

test("sitemap.xml lists every public route with a valid canonical URL", () => {
  const xml = readPublic("sitemap.xml");
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);

  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const expected = PUBLIC_ROUTES.map((route) => absoluteUrl(route.path));
  assert.deepEqual(new Set(locs), new Set(expected));
  assert.equal(locs.length, expected.length);

  for (const loc of locs) {
    assert.ok(loc.startsWith(`${SITE_URL}/`), `${loc} uses the canonical origin`);
    assert.doesNotThrow(() => new URL(loc), `${loc} is a valid URL`);
  }
  assert.ok(!xml.includes("/dev-contact"));
  assert.ok(!xml.includes("/api/"));

  const lastmods = [...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((match) => match[1]);
  assert.equal(lastmods.length, locs.length);
  for (const value of lastmods) assert.ok(!Number.isNaN(Date.parse(value)), `valid lastmod: ${value}`);

  const freqs = [...xml.matchAll(/<changefreq>([^<]+)<\/changefreq>/g)].map((match) => match[1]);
  for (const value of freqs) {
    assert.ok(
      ["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"].includes(value),
      `valid changefreq: ${value}`,
    );
  }

  const priorities = [...xml.matchAll(/<priority>([^<]+)<\/priority>/g)].map((match) =>
    Number(match[1]),
  );
  for (const value of priorities) assert.ok(value >= 0 && value <= 1, `valid priority: ${value}`);
});

test("home metadata sets canonical, Open Graph, Twitter and authors", () => {
  const metadata = buildMetadata({
    title: "Example title",
    description: "Example description",
    path: "/",
    type: "profile",
  });

  assert.deepEqual(metadata.alternates, { canonical: `${SITE_URL}/` });
  assert.deepEqual(metadata.authors, [{ name: SITE_NAME, url: SITE_URL }]);
  assert.equal(metadata.creator, SITE_NAME);
  assert.equal(metadata.publisher, SITE_NAME);

  const og = metadata.openGraph as Record<string, unknown>;
  assert.equal(og.type, "profile");
  assert.equal(og.url, `${SITE_URL}/`);
  const images = og.images as Record<string, unknown>[];
  assert.equal(images[0].url, `${SITE_URL}/og-image.png`);
  assert.equal(images[0].width, OG_IMAGE.width);
  assert.equal(images[0].height, OG_IMAGE.height);

  const twitter = metadata.twitter as Record<string, unknown>;
  assert.equal(twitter.card, "summary_large_image");
  assert.deepEqual(twitter.images, [`${SITE_URL}/og-image.png`]);

  const robots = metadata.robots as Record<string, unknown>;
  assert.equal(robots.index, true);
  assert.equal(robots.follow, true);
  assert.equal(robots["max-image-preview"], "large");
  assert.equal(robots["max-snippet"], -1);
  assert.equal(robots["max-video-preview"], -1);
});

test("JSON-LD graph has Person, ProfilePage, WebSite, NexMessage and project schemas", () => {
  const graph = homeJsonLdGraph();
  assert.equal(graph["@context"], "https://schema.org");
  const nodes = graph["@graph"] as JsonObject[];

  const person = nodeByType(nodes, "Person");
  assert.ok(person, "Person node exists");
  assert.equal(person.name, SITE_NAME);
  assert.equal(person.url, `${SITE_URL}/`);
  assert.equal(person.jobTitle, "Automation Test Engineer");
  assert.equal(person.image, `${SITE_URL}/profile.jpg`);
  assert.ok((person.sameAs as string[]).includes("https://github.com/ifrahazmi"));
  assert.ok(
    (person.sameAs as string[]).includes("https://www.linkedin.com/in/ifrahuddin-azmi-8869787a/"),
  );
  assert.ok((person.sameAs as string[]).includes("https://x.com/Ifrah_Azmi"));
  assert.ok((person.knowsAbout as string[]).includes("Python"));
  assert.ok((person.knowsAbout as string[]).includes("Robot Framework"));

  const nexOrg = nodeByType(nodes, "Organization");
  assert.ok(nexOrg, "NexMessage organization node exists");
  assert.equal(nexOrg.name, "NexMessage");
  assert.equal(nexOrg.url, "https://nexmail.ifrahazmi.co.uk");
  assert.deepEqual(person.founder, { "@id": nexOrg["@id"] });
  assert.deepEqual(nexOrg.founder, { "@id": person["@id"] });

  const profilePage = nodeByType(nodes, "ProfilePage");
  assert.ok(profilePage, "ProfilePage node exists");
  assert.equal(profilePage.url, `${SITE_URL}/`);
  assert.deepEqual(profilePage.mainEntity, { "@id": person["@id"] });

  const website = nodeByType(nodes, "WebSite");
  assert.ok(website, "WebSite node exists");
  assert.equal(website.url, `${SITE_URL}/`);
  assert.deepEqual(website.publisher, { "@id": person["@id"] });

  const apps = nodes.filter((node) => node["@type"] === "SoftwareApplication");
  assert.equal(apps.length, 7, "all seven self-built products are SoftwareApplication nodes");
  for (const app of apps) {
    assert.deepEqual(app.creator, { "@id": person["@id"] });
    assert.deepEqual(app.author, { "@id": person["@id"] });
  }

  const nexApp = apps.find((app) => app.name === "NexMessage");
  assert.equal(nexApp?.url, "https://nexmail.ifrahazmi.co.uk");

  const liveUrls = apps.map((app) => app.url).filter(Boolean);
  for (const url of [
    "https://nexmail.ifrahazmi.co.uk",
    "https://hikmahsphere.site",
    "https://zell-fresh.vercel.app",
    "https://app.hikmahsphere.site",
  ]) {
    assert.ok(liveUrls.includes(url), `schema links ${url}`);
  }

  const works = nodes.filter((node) => node["@type"] === "CreativeWork");
  assert.equal(works.length, 2, "client work is described as CreativeWork");
});

test("JSON-LD has zero fake rating or review markup", () => {
  const keys = collectKeys(homeJsonLdGraph()).map((key) => key.toLowerCase());
  for (const banned of ["aggregaterating", "ratingvalue", "ratingcount", "review", "reviews"]) {
    assert.ok(!keys.includes(banned), `no ${banned} key`);
  }
});

test("JSON-LD serialization escapes < and round-trips", () => {
  const hostile = { name: "</script><script>alert('x')</script>", note: "a & b > c" };
  const serialized = serializeJsonLd(hostile);
  assert.ok(!serialized.includes("<"));
  assert.ok(!serialized.includes(">"));
  assert.ok(serialized.includes("\\u003c"));
  assert.deepEqual(JSON.parse(serialized), hostile);

  const html = homeJsonLdString();
  assert.ok(!html.includes("<"));
  assert.deepEqual(JSON.parse(html), JSON.parse(JSON.stringify(homeJsonLdGraph())));
});

test("FAQPage JSON-LD matches the visible FAQ word-for-word", () => {
  const nodes = homeJsonLdGraph()["@graph"] as JsonObject[];
  const faqPage = nodeByType(nodes, "FAQPage");
  assert.ok(faqPage, "FAQPage node exists");
  const questions = faqPage.mainEntity as JsonObject[];
  assert.equal(questions.length, faqs.length);

  const html = renderToStaticMarkup(React.createElement(Faq));
  const visible = html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&");

  faqs.forEach((item, index) => {
    assert.equal(questions[index].name, item.question);
    assert.equal((questions[index].acceptedAnswer as JsonObject).text, item.answer);
    assert.ok(visible.includes(item.question), `visible question: ${item.question}`);
    assert.ok(visible.includes(item.answer), `visible answer for: ${item.question}`);
  });
});

test("BreadcrumbList helper builds valid positions and absolute URLs", () => {
  const schema = breadcrumbListSchema([
    { name: "Home", path: "/" },
    { name: "Projects", path: "/projects" },
  ]);
  assert.equal(schema["@type"], "BreadcrumbList");
  const items = schema.itemListElement as JsonObject[];
  assert.deepEqual(
    items.map((item) => item.position),
    [1, 2],
  );
  assert.equal(items[1].item, `${SITE_URL}/projects`);
});

test("og-image.png is a 1200x630 PNG and icons/manifest exist", () => {
  assert.deepEqual(pngSize(readFileSync(publicFile("og-image.png"))), { width: 1200, height: 630 });
  assert.deepEqual(pngSize(readFileSync(publicFile("icon-192.png"))), { width: 192, height: 192 });
  assert.deepEqual(pngSize(readFileSync(publicFile("icon-512.png"))), { width: 512, height: 512 });
  assert.deepEqual(pngSize(readFileSync(publicFile("apple-touch-icon.png"))), {
    width: 180,
    height: 180,
  });

  const favicon = join(ROOT, "src", "app", "favicon.ico");
  assert.ok(existsSync(favicon), "favicon.ico exists");
  assert.ok(statSync(favicon).size > 0, "favicon.ico is not empty");

  const manifest = JSON.parse(readPublic("site.webmanifest")) as {
    start_url: string;
    icons: { src: string }[];
  };
  assert.equal(manifest.start_url, "/");
  for (const icon of manifest.icons) {
    assert.ok(existsSync(join(ROOT, "public", icon.src)), `manifest icon ${icon.src} exists`);
  }
});

test("llms.txt is non-empty and covers bio, flagship projects and contact", () => {
  const text = readPublic("llms.txt").trim();
  assert.ok(text.length > 500, "llms.txt has real content");
  for (const needle of [
    SITE_NAME,
    SITE_URL,
    "https://nexmail.ifrahazmi.co.uk",
    "NexMessage",
    "HikmahSphere",
    "ifrahazmi@live.com",
    "github.com/ifrahazmi",
  ]) {
    assert.ok(text.includes(needle), `llms.txt includes ${needle}`);
  }
});
