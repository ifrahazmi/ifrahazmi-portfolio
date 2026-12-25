"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { ArrowUpRight, Github, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { projects, type Project, type ProjectVisual } from "./data";
import { FeatureIcon } from "./icons";
import { Reveal, SectionHeading, SpotlightCard } from "./motion";

const kindStyles: Record<string, string> = {
  "Self-built": "border-fuchsia-400/25 bg-fuchsia-400/10 text-fuchsia-300",
  Work: "border-sky-400/25 bg-sky-400/10 text-sky-300",
};

const visualMeta: Record<ProjectVisual, { title: string; chip: string }> = {
  inbox: { title: "NexMessage · Workspace", chip: "SMTP relay" },
  bridge: { title: "NexBridge · AI Agent", chip: "RAG online" },
  router: { title: "NexModel Gateway", chip: "Unified API" },
  terminal: { title: "sentinel — chatops", chip: "Local LLM" },
  wireless: { title: "biosensor — BLE + Wi-Fi", chip: "Automation" },
  telemetry: { title: "CEMS — MQTT dashboard", chip: "TLS / PEM" },
};

function WindowDots() {
  return (
    <span aria-hidden className="flex items-center gap-1">
      <span className="h-1.5 w-1.5 rounded-full bg-rose-400/70" />
      <span className="h-1.5 w-1.5 rounded-full bg-amber-400/70" />
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/70" />
    </span>
  );
}

function VisualBody({ kind }: { kind: ProjectVisual }) {
  if (kind === "inbox") {
    const items = ["Inbox", "Drive", "Calendar", "Agent"];
    const rows = [
      { from: "Security", subject: "New sign-in · passkey verified", time: "09:12" },
      { from: "Resend", subject: "Delivery report · 1,204 sent", time: "08:40" },
      { from: "Calendar", subject: "Team sync · 14:00 IST", time: "Yest." },
    ];
    return (
      <div className="flex h-full gap-3">
        <div className="hidden w-20 shrink-0 flex-col gap-1 sm:flex">
          {items.map((item, index) => (
            <span
              key={item}
              className={cn(
                "rounded-md px-1.5 py-1 text-[0.58rem]",
                index === 0 ? "bg-sky-400/15 text-sky-200" : "text-slate-500",
              )}
            >
              {item}
            </span>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
          {rows.map((row) => (
            <div
              key={row.subject}
              className="flex items-center gap-2 rounded-lg border border-white/5 bg-white/[0.03] px-2 py-1.5"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400/80" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[0.6rem] font-medium text-slate-200">{row.from}</span>
                <span className="block truncate text-[0.55rem] text-slate-500">{row.subject}</span>
              </span>
              <span className="font-mono-ui shrink-0 text-[0.5rem] text-slate-600">{row.time}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === "bridge") {
    return (
      <div className="flex h-full flex-col justify-center gap-2">
        <div className="max-w-[82%] self-start rounded-xl rounded-tl-sm border border-white/10 bg-slate-800/80 px-2.5 py-1.5 text-[0.62rem] text-slate-200">
          Do you deliver to Indiranagar today?
        </div>
        <div className="max-w-[88%] self-end rounded-xl rounded-tr-sm border border-emerald-400/25 bg-emerald-500/15 px-2.5 py-1.5 text-[0.62rem] text-emerald-100">
          Yes — same-day delivery before 6 PM. Shall I book it?
        </div>
        <div className="flex flex-wrap items-center gap-1.5 self-start">
          <span className="rounded-full border border-fuchsia-400/30 bg-fuchsia-400/10 px-2 py-0.5 text-[0.55rem] text-fuchsia-200">
            AI · grounded in price-list.pdf
          </span>
          <span className="font-mono-ui rounded-full border border-white/10 bg-slate-900/60 px-2 py-0.5 text-[0.5rem] text-slate-500">
            human handoff ready
          </span>
        </div>
      </div>
    );
  }

  if (kind === "router") {
    const providers = ["Gemini", "Groq", "Claude", "GPT", "Llama", "DeepSeek"];
    return (
      <div className="grid h-full grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className="grid grid-cols-2 gap-1">
          {providers.map((provider) => (
            <span
              key={provider}
              className="truncate rounded-md border border-white/10 bg-slate-900/70 px-1.5 py-1 text-center text-[0.55rem] text-slate-300"
            >
              {provider}
            </span>
          ))}
        </div>
        <span aria-hidden className="text-sm text-sky-300">
          →
        </span>
        <div className="rounded-lg border border-sky-400/30 bg-sky-400/10 p-2 text-center">
          <p className="text-[0.62rem] font-semibold text-sky-100">One API</p>
          <p className="font-mono-ui mt-0.5 text-[0.5rem] text-sky-300/80">/v1/chat/</p>
          <p className="font-mono-ui mt-1 text-[0.5rem] text-slate-400">retry · cooldown</p>
          <p className="font-mono-ui text-[0.5rem] text-slate-400">failover · logs</p>
        </div>
      </div>
    );
  }

  if (kind === "terminal") {
    return (
      <div className="font-mono-ui flex h-full flex-col justify-center gap-1 text-[0.58rem] leading-relaxed">
        <p className="text-slate-500">$ sentinel --status</p>
        <p className="text-sky-300">
          → /disk <span className="text-slate-300">root 71% · logs 2.1 GB</span>
        </p>
        <p className="text-amber-300">
          ! alert <span className="text-slate-300">high CPU on api-01</span>
        </p>
        <p className="text-fuchsia-300">
          ◆ rca <span className="text-slate-300">runaway worker · availability risk</span>
        </p>
        <p className="text-emerald-300">
          ✓ runbook <span className="text-slate-300">restart service · api-01 healthy</span>
        </p>
      </div>
    );
  }

  if (kind === "wireless") {
    return (
      <div className="flex h-full flex-col justify-center gap-2">
        <svg
          aria-hidden
          viewBox="0 0 240 40"
          preserveAspectRatio="none"
          className="h-9 w-full text-sky-400"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        >
          <polyline points="0,20 12,20 16,8 20,32 24,14 28,26 32,20 44,20 48,10 52,30 56,18 60,22 64,20 76,20 80,6 84,34 88,12 92,28 96,20 108,20 112,14 116,26 120,20 132,20 136,8 140,32 144,16 148,24 152,20 164,20 168,12 172,28 176,20 188,20 192,10 196,30 200,20 212,20 216,16 220,24 224,20 240,20" />
        </svg>
        <div className="font-mono-ui space-y-1 text-[0.56rem]">
          <p>
            <span className="text-sky-300">BLE</span> scan → pair → GATT notify{" "}
            <span className="text-emerald-300">✓</span>
          </p>
          <p>
            <span className="text-indigo-300">Wi-Fi</span> stream · packets · 0 loss{" "}
            <span className="text-emerald-300">✓</span>
          </p>
          <p>
            <span className="text-fuchsia-300">Security</span> deauth · rogue AP · spoof{" "}
            <span className="text-slate-500">suite</span>
          </p>
        </div>
      </div>
    );
  }

  const bars = [38, 56, 44, 72, 52, 88, 64];
  return (
    <div className="flex h-full gap-3">
      <div className="flex min-w-0 flex-1 items-end gap-1.5 rounded-lg border border-white/5 bg-slate-900/50 p-2">
        {bars.map((height, index) => (
          <span
            key={index}
            style={{ height: `${height}%` }}
            className="flex-1 rounded-t bg-gradient-to-t from-sky-500/45 to-sky-300/80"
          />
        ))}
      </div>
      <div className="flex w-24 shrink-0 flex-col justify-center gap-1.5 text-[0.55rem]">
        <span className="rounded border border-emerald-400/25 bg-emerald-400/10 px-1.5 py-1 text-emerald-200">
          TLS/PEM connected
        </span>
        <span className="rounded border border-white/10 bg-slate-900/60 px-1.5 py-1 text-slate-300">
          devices live
        </span>
        <span className="font-mono-ui rounded border border-white/10 bg-slate-900/60 px-1.5 py-1 text-slate-400">
          MQTT · QoS 1
        </span>
      </div>
    </div>
  );
}

function ProjectVisualPanel({ kind }: { kind: ProjectVisual }) {
  const meta = visualMeta[kind];
  return (
    <div className="relative h-full w-full overflow-hidden bg-[radial-gradient(circle_at_15%_15%,rgba(56,189,248,0.2),transparent_55%),radial-gradient(circle_at_85%_85%,rgba(168,85,247,0.18),transparent_55%)] p-4 sm:p-5">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(rgba(148,163,184,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.3) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      <div className="relative flex h-full w-full flex-col overflow-hidden rounded-xl border border-white/10 bg-slate-950/85 shadow-[0_18px_50px_-24px_rgba(56,189,248,0.55)]">
        <div className="flex items-center gap-2 border-b border-white/10 bg-white/[0.03] px-3 py-2">
          <WindowDots />
          <span className="font-mono-ui ml-1 truncate text-[0.6rem] tracking-wide text-slate-400">
            {meta.title}
          </span>
          <span className="font-mono-ui ml-auto shrink-0 rounded-full border border-sky-400/25 bg-sky-400/10 px-2 py-0.5 text-[0.5rem] text-sky-200">
            {meta.chip}
          </span>
        </div>
        <div className="min-h-0 flex-1 p-3">
          <VisualBody kind={kind} />
        </div>
      </div>
    </div>
  );
}

function ProjectCover({ project, featured }: { project: Project; featured?: boolean }) {
  const host = project.links?.[0]?.href.replace(/^https?:\/\//, "").replace(/\/$/, "");

  if (project.image) {
    return (
      <div
        className={cn(
          "relative flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_15%_15%,rgba(56,189,248,0.18),transparent_55%),radial-gradient(circle_at_85%_85%,rgba(168,85,247,0.16),transparent_55%)]",
          featured
            ? "border-b border-white/10 p-5 sm:p-8 lg:border-r lg:border-b-0"
            : "border-b border-white/10 p-3 sm:p-4",
        )}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(rgba(148,163,184,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.3) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="relative w-full overflow-hidden rounded-xl border border-white/10 bg-slate-950/85 shadow-[0_18px_50px_-24px_rgba(56,189,248,0.55)] transition-transform duration-700 ease-out group-hover:-translate-y-0.5">
          <div className="flex items-center gap-2 border-b border-white/10 bg-white/[0.03] px-3 py-2">
            <WindowDots />
            <span className="font-mono-ui ml-1 truncate rounded-md border border-white/5 bg-slate-900/60 px-2 py-0.5 text-[0.55rem] text-slate-400">
              {host ?? project.title}
            </span>
          </div>
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-950">
            <Image
              src={project.image}
              alt=""
              aria-hidden
              fill
              sizes={featured ? "(min-width: 1024px) 560px, 100vw" : "(min-width: 1024px) 520px, 100vw"}
              className="scale-110 object-cover opacity-45 blur-2xl"
            />
            <Image
              src={project.image}
              alt={project.imageAlt ?? project.title}
              fill
              sizes={featured ? "(min-width: 1024px) 560px, 100vw" : "(min-width: 1024px) 520px, 100vw"}
              className="object-contain"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-slate-950/70",
        featured
          ? "min-h-[240px] border-b border-white/10 lg:border-r lg:border-b-0"
          : "aspect-[16/9] border-b border-white/10",
      )}
    >
      {project.visual ? (
        <ProjectVisualPanel kind={project.visual} />
      ) : (
        <div className="grid h-full w-full place-items-center bg-gradient-to-br from-sky-400/15 to-indigo-500/5">
          <FeatureIcon name={project.icon} className="h-10 w-10 text-sky-200/70" />
        </div>
      )}
    </div>
  );
}

export function Projects() {
  // Self-built products first — they carry the most signal about how I work unsupervised.
  const ordered = [...projects].sort((a, b) =>
    a.kind === b.kind ? 0 : a.kind === "Self-built" ? -1 : 1,
  );

  return (
    <section id="projects" className="scroll-mt-24 py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Selected work"
            title="Products I designed, built and shipped"
            description="Seven self-built products — from a self-hosted email suite and AI gateway to a live Islamic platform and an autonomous SRE agent — plus two automation frameworks delivered for clients."
          />
        </Reveal>

        <div className="grid gap-5 lg:grid-cols-2">
          {ordered.map((project, index) => {
            const featured = Boolean(project.featured);
            return (
              <Reveal
                key={project.title}
                from={index % 2 === 0 ? "left" : "right"}
                delay={80}
                className={cn("h-full", featured && "lg:col-span-2")}
              >
                <SpotlightCard
                  className={cn(
                    "group h-full overflow-hidden p-0",
                    project.kind === "Self-built" ? "edge-glow-anim" : "edge-glow",
                  )}
                >
                  <span aria-hidden className="shine-bar" />
                  <div className={cn("flex h-full flex-col", featured && "lg:grid lg:grid-cols-[1.08fr_1fr]")}>
                    <ProjectCover project={project} featured={featured} />

                    <div className={cn("flex flex-1 flex-col", featured ? "p-6 sm:p-8" : "p-6 sm:p-7")}>
                      <div className="flex items-start justify-between gap-4">
                        <span className="tile-float grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-sky-400/25 to-indigo-500/10 text-sky-200 ring-1 ring-white/10">
                          <FeatureIcon name={project.icon} className="h-5 w-5" />
                        </span>
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          {project.status ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[0.6rem] font-medium tracking-[0.12em] text-emerald-300 uppercase">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                              {project.status}
                            </span>
                          ) : null}
                          <span
                            className={cn(
                              "shrink-0 rounded-full border px-2.5 py-1 text-[0.6rem] font-medium tracking-[0.14em] uppercase",
                              kindStyles[project.kind] ?? kindStyles.Work,
                            )}
                          >
                            {project.kind}
                          </span>
                        </div>
                      </div>

                      <h3
                        className={cn(
                          "font-display mt-5 font-semibold text-white",
                          featured ? "text-2xl sm:text-[1.7rem]" : "text-lg",
                        )}
                      >
                        {project.title}
                      </h3>
                      <p className="font-mono-ui mt-1.5 text-[0.66rem] tracking-[0.12em] text-slate-500 uppercase">
                        {project.subtitle}
                      </p>
                      <p
                        className={cn(
                          "mt-4 leading-relaxed text-slate-400",
                          featured ? "text-[0.95rem] sm:text-base" : "text-sm",
                        )}
                      >
                        {project.blurb}
                      </p>

                      <ul className="mt-4 space-y-1.5">
                        {project.points.map((point, pointIndex) => (
                          <li
                            key={point}
                            style={{ "--i": pointIndex } as CSSProperties}
                            className="stagger-li flex gap-2.5 text-[0.82rem] leading-relaxed text-slate-400"
                          >
                            <span className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-sky-400/70" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-5 flex flex-wrap gap-2">
                        {project.tags.map((tag, tagIndex) => (
                          <span
                            key={tag}
                            style={{ "--i": tagIndex + 3 } as CSSProperties}
                            className="stagger-li rounded-full border border-slate-700/60 bg-slate-900/40 px-3 py-1 text-[0.68rem] text-slate-400 transition-colors duration-300 group-hover:border-sky-400/30 group-hover:text-slate-200"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {project.links?.length || project.demo ? (
                        <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
                          {project.links?.map((link, linkIndex) => (
                            <a
                              key={link.href}
                              href={link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-300",
                                linkIndex === 0
                                  ? "border-sky-400/30 bg-sky-400/10 text-sky-200 hover:border-sky-300/50 hover:bg-sky-400/20"
                                  : "border-slate-600/60 bg-slate-900/50 text-slate-300 hover:border-sky-400/40 hover:text-slate-100",
                              )}
                            >
                              {link.icon === "code" ? (
                                <Github className="h-3.5 w-3.5" aria-hidden />
                              ) : null}
                              {link.label}
                              {link.icon === "code" ? null : (
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                              )}
                            </a>
                          ))}
                          {project.demo ? (
                            <button
                              type="button"
                              data-dev-contact={`project: ${project.title}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-fuchsia-400/30 bg-fuchsia-400/10 px-3 py-1.5 text-xs font-medium text-fuchsia-200 transition-colors duration-300 hover:border-fuchsia-300/50 hover:bg-fuchsia-400/20"
                            >
                              <MessageCircle className="h-3.5 w-3.5" aria-hidden />
                              Request a walkthrough
                            </button>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </SpotlightCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
