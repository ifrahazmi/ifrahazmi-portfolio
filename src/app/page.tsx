import type { Metadata } from "next";
import Script from "next/script";
import { Vision } from "@/components/portfolio/about";
import { Background } from "@/components/portfolio/background";
import { Contact } from "@/components/portfolio/contact";
import { CursorGlow } from "@/components/portfolio/cursor-glow";
import { Experience } from "@/components/portfolio/experience";
import { Faq } from "@/components/portfolio/faq";
import { Footer } from "@/components/portfolio/footer";
import { Hero } from "@/components/portfolio/hero";
import { Nav } from "@/components/portfolio/nav";
import { Projects } from "@/components/portfolio/projects";
import { Skills } from "@/components/portfolio/skills";
import {
  SITE_DESCRIPTION,
  SITE_TITLE,
  buildMetadata,
  homeJsonLdString,
} from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  path: "/",
  type: "profile",
  image: "/og-image.png",
});

export default function Portfolio() {
  // Trusted static data only; serializeJsonLd escapes "<" so the data cannot
  // close the script element.
  const jsonLd = homeJsonLdString();

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <Background />
      <CursorGlow />
      <Nav />
      <main>
        <Hero />
        <Vision />
        <Experience />
        <Projects />
        <Skills />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <Script src="/embed/dev-contact.js" strategy="afterInteractive" />
    </div>
  );
}
