import type { Metadata } from "next";
import { nexMessage, profile, projects, type Project } from "../components/portfolio/data";
import { faqs } from "./faq";

/**
 * Central SEO configuration for https://www.ifrahazmi.co.uk.
 *
 * Everything that search engines read — metadata, robots headers, sitemap
 * entries, JSON-LD and llms.txt — takes its facts from here or from data.ts,
 * so a change to a name, link or project lands everywhere at once.
 */

export const SITE_URL = "https://www.ifrahazmi.co.uk";
export const CANONICAL_HOST = "www.ifrahazmi.co.uk";
export const APEX_HOST = "ifrahazmi.co.uk";
export const SITE_NAME = "Ifrahuddin Azmi";
export const SITE_EMAIL = profile.email;
export const SITE_TWITTER = "@Ifrah_Azmi";
export const SITE_APPLICATION_NAME = `${SITE_NAME} — Portfolio`;
export const SITE_TITLE = "Ifrahuddin Azmi — Automation Test Engineer & Product Builder";
export const SITE_DESCRIPTION =
  "Ifrahuddin Azmi is an Automation Test Engineer in Bengaluru. I build Python test automation for embedded, OT and wireless devices, plus AI products like NexMessage and HikmahSphere.";

export const OG_IMAGE = {
  path: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "Ifrahuddin Azmi — Automation Test Engineer and builder of NexMessage. Portfolio at www.ifrahazmi.co.uk.",
} as const;

export const SITE_KEYWORDS = [
  "Ifrahuddin Azmi",
  "Ifrah Azmi",
  "Automation Test Engineer",
  "Python automation",
  "Robot Framework",
  "embedded testing",
  "OT security",
  "BLE",
  "Wi-Fi",
  "AI test automation",
  "NexMessage",
  "HikmahSphere",
  "portfolio",
] as const;

export const PERSON_ALTERNATE_NAMES = ["Ifrah Azmi"] as const;

/** Real profiles already linked from the site (data.ts). */
export const SOCIAL_PROFILES = [
  { label: "GitHub", url: profile.links.github },
  { label: "LinkedIn", url: profile.links.linkedin },
  { label: "X", url: profile.links.x },
  { label: "Facebook", url: profile.links.facebook },
  { label: "Instagram", url: profile.links.instagram },
  { label: "Personal website", url: profile.links.site },
] as const;

export const KNOWS_ABOUT = [
  "Automation test engineering",
  "Python",
  "Robot Framework",
  "PyTest",
  "Selenium",
  "Squish BDD",
  "Embedded firmware validation",
  "SCPI instrument control",
  "Industrial OT network security",
  "BLE",
  "Wi-Fi",
  "MQTT",
  "Wireshark",
  "Scapy",
  "AI-assisted test automation",
  "Azure AI Foundry",
  "Gemini API",
  "TypeScript",
  "Next.js",
  "Docker",
  "Jenkins",
  "PostgreSQL",
] as const;

/* -------------------------------------------------------------------------- */
/* Robots: public allowlist vs private noindex                                */
/* -------------------------------------------------------------------------- */

export const INDEX_ROBOTS_HEADER =
  "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
export const NOINDEX_ROBOTS_HEADER =
  "noindex, nofollow, noarchive, nosnippet, noimageindex";

/** Same policy as INDEX_ROBOTS_HEADER, rendered as a <meta name="robots"> tag. */
export const PUBLIC_ROBOTS_METADATA: Metadata["robots"] = {
  index: true,
  follow: true,
  "max-image-preview": "large",
  "max-snippet": -1,
  "max-video-preview": -1,
};

export type ChangeFrequency =
  | "always"
  | "hourly"
  | "daily"
  | "weekly"
  | "monthly"
  | "yearly"
  | "never";

export type PublicRoute = {
  path: string;
  lastModified: string;
  changeFrequency: ChangeFrequency;
  priority: number;
};

/**
 * The only public, indexable pages on this site. The portfolio is a
 * single-page site, so `/` is the complete list. Everything else — /api/*,
 * /dev-contact, previews, auth and admin paths — is private and gets
 * noindex, nofollow, noarchive, nosnippet, noimageindex.
 */
export const PUBLIC_ROUTES: readonly PublicRoute[] = [
  {
    path: "/",
    lastModified: "2026-12-27",
    changeFrequency: "monthly",
    priority: 1,
  },
] as const;

export const PUBLIC_PATHS: readonly string[] = PUBLIC_ROUTES.map((route) => route.path);

/** Strips query/hash, adds a leading slash and removes trailing slashes. */
export function normalisePath(pathname: string): string {
  const pathOnly = (pathname || "/").split(/[?#]/)[0] || "/";
  const withLeading = pathOnly.startsWith("/") ? pathOnly : `/${pathOnly}`;
  if (withLeading === "/") return "/";
  return withLeading.replace(/\/+$/, "") || "/";
}

export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.includes(normalisePath(pathname));
}

/** X-Robots-Tag value for any path. Allowlist first: unknown paths are private. */
export function robotsHeaderFor(pathname: string): string {
  return isPublicPath(pathname) ? INDEX_ROBOTS_HEADER : NOINDEX_ROBOTS_HEADER;
}

/**
 * Returns the canonical https://www.ifrahazmi.co.uk URL when a request arrives
 * on the bare apex host or on plain HTTP for the portfolio host. Vercel
 * redirects the bare apex to www, so www is the canonical origin. Localhost
 * and preview hosts are left alone.
 */
export function canonicalRedirectFor(
  host: string | null,
  proto: string | null,
  pathname: string,
  search = "",
): string | null {
  const hostname = (host ?? "").split(":")[0].trim().toLowerCase();
  const isCanonical = hostname === CANONICAL_HOST;
  const isApex = hostname === APEX_HOST;
  if (!isCanonical && !isApex) return null;

  const firstProto = (proto ?? "").split(",")[0].trim().toLowerCase();
  const isHttp = firstProto === "http";
  if (isCanonical && !isHttp) return null;

  const path = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return `${SITE_URL}${path}${search}`;
}

/* -------------------------------------------------------------------------- */
/* Metadata builder                                                           */
/* -------------------------------------------------------------------------- */

export function absoluteUrl(path = "/"): string {
  return new URL(path, `${SITE_URL}/`).toString();
}

export type PageMetadataInput = {
  title: string;
  description: string;
  path?: string;
  type?: "website" | "profile";
  image?: string;
  imageAlt?: string;
  robots?: Metadata["robots"];
};

export function buildMetadata(input: PageMetadataInput): Metadata {
  const url = absoluteUrl(input.path ?? "/");
  const imageUrl = absoluteUrl(input.image ?? OG_IMAGE.path);
  const imageAlt = input.imageAlt ?? OG_IMAGE.alt;

  const metadata: Metadata = {
    title: { absolute: input.title },
    description: input.description,
    alternates: { canonical: url },
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    openGraph: {
      type: input.type ?? "website",
      url,
      siteName: SITE_NAME,
      title: input.title,
      description: input.description,
      images: [
        {
          url: imageUrl,
          width: OG_IMAGE.width,
          height: OG_IMAGE.height,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: SITE_TWITTER,
      creator: SITE_TWITTER,
      title: input.title,
      description: input.description,
      images: [imageUrl],
    },
    robots: input.robots ?? PUBLIC_ROBOTS_METADATA,
  };

  return metadata;
}

/* -------------------------------------------------------------------------- */
/* JSON-LD                                                                    */
/* -------------------------------------------------------------------------- */

export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const PROFILE_PAGE_ID = `${SITE_URL}/#profilepage`;
export const NEXMESSAGE_ID = `${SITE_URL}/#nexmessage`;
export const FAQ_ID = `${SITE_URL}/#faq`;

/** Escapes characters that could break out of a <script> element. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function personSchema(): Record<string, unknown> {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: profile.name,
    alternateName: [...PERSON_ALTERNATE_NAMES],
    jobTitle: profile.role,
    description: `${profile.role} in ${profile.location}. ${profile.summary}`,
    url: absoluteUrl("/"),
    image: absoluteUrl(profile.photo),
    email: `mailto:${profile.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Bengaluru",
      addressRegion: "Karnataka",
      addressCountry: "IN",
    },
    worksFor: {
      "@type": "Organization",
      name: profile.company,
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Visvesvaraya Technological University",
    },
    sameAs: SOCIAL_PROFILES.map((entry) => entry.url),
    knowsAbout: [...KNOWS_ABOUT],
    founder: { "@id": NEXMESSAGE_ID },
  };
}

export function nexMessageOrganizationSchema(): Record<string, unknown> {
  return {
    "@type": "Organization",
    "@id": NEXMESSAGE_ID,
    name: nexMessage.name,
    alternateName: nexMessage.alternateName,
    url: nexMessage.url,
    description: nexMessage.description,
    founder: { "@id": PERSON_ID },
  };
}

const SOFTWARE_CATEGORIES: Record<string, string> = {
  HikmahSphere: "LifestyleApplication",
  NexMessage: "BusinessApplication",
  NexBridge: "BusinessApplication",
  NexModel: "DeveloperApplication",
  "Zell-Fresh": "ShoppingApplication",
  "AI Expense Manager": "FinanceApplication",
  "Sentinel — AI SRE Agent": "DeveloperApplication",
};

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Live app link for a project: the first external link, never a repo. */
export function projectUrl(project: Project): string | undefined {
  return project.links?.find((link) => link.icon === "external")?.href;
}

export function projectSchema(project: Project): Record<string, unknown> {
  const url = projectUrl(project);
  const common = {
    "@id": `${SITE_URL}/#project-${slugify(project.title)}`,
    name: project.title,
    description: project.blurb,
    keywords: project.tags.join(", "),
    author: { "@id": PERSON_ID },
    creator: { "@id": PERSON_ID },
  };

  if (project.kind === "Self-built") {
    return {
      "@type": "SoftwareApplication",
      ...common,
      applicationCategory: SOFTWARE_CATEGORIES[project.title] ?? "WebApplication",
      operatingSystem: "Web",
      featureList: project.points,
      ...(url ? { url } : {}),
    };
  }

  return {
    "@type": "CreativeWork",
    ...common,
    ...(url ? { url } : {}),
  };
}

export function faqPageSchema(): Record<string, unknown> {
  return {
    "@type": "FAQPage",
    "@id": FAQ_ID,
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function websiteSchema(): Record<string, unknown> {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: absoluteUrl("/"),
    name: SITE_APPLICATION_NAME,
    alternateName: SITE_NAME,
    description: SITE_DESCRIPTION,
    inLanguage: "en",
    publisher: { "@id": PERSON_ID },
  };
}

export function profilePageSchema(): Record<string, unknown> {
  return {
    "@type": "ProfilePage",
    "@id": PROFILE_PAGE_ID,
    url: absoluteUrl("/"),
    name: SITE_TITLE,
    description: SITE_DESCRIPTION,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": PERSON_ID },
    mainEntity: { "@id": PERSON_ID },
    inLanguage: "en",
  };
}

export function homeJsonLdGraph(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteSchema(),
      profilePageSchema(),
      personSchema(),
      nexMessageOrganizationSchema(),
      faqPageSchema(),
      ...projects.map(projectSchema),
    ],
  };
}

export function homeJsonLdString(): string {
  return serializeJsonLd(homeJsonLdGraph());
}

/** Ready for any future public inner page. */
export function breadcrumbListSchema(items: { name: string; path: string }[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** `/dev-contact` is private; keep its route metadata out of the index. */
export const PRIVATE_ROBOTS_METADATA = {
  index: false,
  follow: false,
  noarchive: true,
  nosnippet: true,
  noimageindex: true,
} as const;
