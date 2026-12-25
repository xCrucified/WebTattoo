"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/provider";
import { openSchedule } from "@/lib/schedule";
import {
  GalleryImage,
  GlowButton,
  Reveal,
  Section,
  SectionBadge,
  SectionImage,
  SectionLead,
  SectionTitle,
  TagList,
  panel,
} from "../ui/section-kit";

function FaqItem({
  q,
  a,
  open,
  onToggle,
  id,
}: {
  q: string;
  a: string;
  open: boolean;
  onToggle: () => void;
  id: string;
}) {
  return (
    <div className={cn(panel, "rounded-[15px]")}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={id}
        className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-6"
      >
        <span className="text-base font-light text-white sm:text-lg">{q}</span>
        <Plus
          aria-hidden="true"
          className={cn("h-5 w-5 shrink-0 text-white/80 transition-transform duration-300", open && "rotate-45")}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <p className="px-5 pb-5 text-sm font-light leading-relaxed text-white/60 sm:px-6 sm:text-base">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Answers({ image }: { image?: GalleryImage }) {
  const { t } = useI18n();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <Section id="answers">
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal className="flex flex-col gap-6 lg:sticky lg:top-28 lg:self-start">
          <SectionBadge>{t.answers.badge}</SectionBadge>
          <SectionTitle>{t.answers.title}</SectionTitle>
          <SectionLead>{t.answers.lead}</SectionLead>
          <SectionImage src={image?.imageUrl} alt={t.answers.imageAlt} className="hidden aspect-[4/3] w-full lg:block" />
          <TagList items={t.answers.topics} />
          <GlowButton onClick={openSchedule} className="w-full sm:w-fit">
            {t.common.bookConsultation}
          </GlowButton>
        </Reveal>

        <div className="flex flex-col gap-3">
          {t.answers.items.map((item, index) => (
            <FaqItem
              key={item.q}
              id={`faq-answer-${index}`}
              q={item.q}
              a={item.a}
              open={openIndex === index}
              onToggle={() => setOpenIndex(openIndex === index ? null : index)}
            />
          ))}
        </div>
      </div>
    </Section>
  );
}

export default Answers;
