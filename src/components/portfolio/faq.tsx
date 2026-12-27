import React from "react";
import { faqs } from "@/lib/faq";

/**
 * Visible FAQ. Server-rendered from the same list as the FAQPage JSON-LD, so
 * every question and answer matches the structured data word-for-word.
 */
export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-24 py-24">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="font-mono-ui text-xs tracking-[0.28em] text-sky-400/90 uppercase">
            Common questions
          </span>
          <h2
            id="faq-heading"
            className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl md:text-[2.5rem]"
          >
            Answers about my work and products
          </h2>
          <div className="heading-rule mx-auto mt-5 h-px w-24 bg-gradient-to-r from-transparent via-sky-400/70 to-transparent" />
        </div>

        <div className="space-y-4">
          {faqs.map((item) => (
            <article
              key={item.question}
              className="surface rounded-2xl border border-slate-800/70 p-6 sm:p-7"
            >
              <h3 className="font-display text-lg font-semibold text-white">{item.question}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-400">{item.answer}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
