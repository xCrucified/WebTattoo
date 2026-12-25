"use client";

import React from "react";
import {
  Brush,
  CircleDot,
  Feather,
  Flower2,
  Layers,
  type LucideIcon,
  PenTool,
  Repeat,
  Shapes,
  Sparkles,
  Sun,
  Type,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/provider";
import { openSchedule } from "@/lib/schedule";
import {
  Divider,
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

// Icons for the texts in the dictionary, in the same order.
const cardIcons: LucideIcon[] = [PenTool, Repeat, Feather, Zap];
const styleIconsA: LucideIcon[] = [Type, Shapes, Sparkles, Sun, CircleDot, Feather];
const styleIconsB: LucideIcon[] = [Brush, Layers, Flower2, Repeat, Zap, PenTool];

const withIcons = (labels: string[], icons: LucideIcon[]) =>
  labels.map((label, i) => ({ label, icon: icons[i % icons.length] }));

function Marquee({
  items,
  reverse = false,
}: {
  items: { icon: LucideIcon; label: string }[];
  reverse?: boolean;
}) {
  // Rendered twice so the loop is seamless.
  const loop = [...items, ...items];
  return (
    <div className="marquee-mask overflow-hidden">
      <div className={cn("flex w-max gap-3", reverse ? "animate-marquee-reverse" : "animate-marquee")}>
        {loop.map(({ icon: Icon, label }, i) => (
          <span
            key={`${label}-${i}`}
            aria-hidden={i >= items.length}
            className="inline-flex items-center gap-2 rounded-full bg-[#0d0d0d] px-5 py-3 text-sm font-light text-white/65 sm:text-base"
          >
            <Icon className="h-4 w-4" />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Services({ image }: { image?: GalleryImage }) {
  const { t } = useI18n();

  return (
    <Section id="services">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal className="flex flex-col gap-6">
          <SectionBadge>{t.services.badge}</SectionBadge>
          <SectionTitle>{t.services.title}</SectionTitle>
          <SectionLead>{t.services.lead}</SectionLead>
          <TagList items={t.services.highlights} />
          <Divider />
          <div className="flex flex-col gap-3 sm:flex-row">
            <GlowButton onClick={openSchedule}>{t.common.bookSession}</GlowButton>
            <GlowButton href="#gallery">{t.common.seeWorks}</GlowButton>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <SectionImage src={image?.imageUrl} alt={t.common.tattooAlt} className="aspect-[4/3] w-full" />
        </Reveal>
      </div>

      <div className="mt-12 grid gap-5 md:mt-16 md:grid-cols-2">
        {t.services.cards.map(({ title, text }, index) => {
          const Icon = cardIcons[index % cardIcons.length];
          return (
            <Reveal key={title} delay={(index % 2) * 0.08} className="h-full">
              <div className={cn(panel, "flex h-full flex-col gap-4 rounded-[20px] p-6 sm:p-8")}>
                <div className="flex items-center gap-3">
                  <Icon className="h-6 w-6 text-white" />
                  <h3 className="text-xl font-normal text-white sm:text-2xl">{title}</h3>
                </div>
                <Divider />
                <p className="text-base font-light leading-relaxed text-white/60">{text}</p>
              </div>
            </Reveal>
          );
        })}
      </div>

      <div className="mt-12 flex flex-col gap-3 md:mt-16">
        <Marquee items={withIcons(t.services.stylesA, styleIconsA)} />
        <Marquee items={withIcons(t.services.stylesB, styleIconsB)} reverse />
      </div>
    </Section>
  );
}

export default Services;
