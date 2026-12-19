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

const highlights = ["Custom Design", "Cover-ups", "Fine Line", "Lettering", "Flash"];

const services: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: PenTool,
    title: "Custom Tattoo Design",
    text: "A one-of-a-kind design drawn from your idea, story and references, sized and shaped to fit your body and placement.",
  },
  {
    icon: Repeat,
    title: "Cover-ups & Reworks",
    text: "Reworking or covering an old tattoo with a new design that hides what you don't love and keeps what you do. On request.",
  },
  {
    icon: Feather,
    title: "Fine Line & Minimalism",
    text: "Clean, delicate linework and small pieces where every line matters: perfect for first tattoos and subtle placements.",
  },
  {
    icon: Zap,
    title: "Flash Designs",
    text: "Ready-to-ink concepts you can claim as they are. A faster way to get a unique piece without a long design phase.",
  },
];

// Styles shown in the moving tag rows.
const stylesRowA: { icon: LucideIcon; label: string }[] = [
  { icon: Type, label: "Lettering" },
  { icon: Shapes, label: "Geometric" },
  { icon: Sparkles, label: "Neotribal" },
  { icon: Sun, label: "Japanese Style" },
  { icon: CircleDot, label: "Dotwork" },
  { icon: Feather, label: "Fine Line" },
];
const stylesRowB: { icon: LucideIcon; label: string }[] = [
  { icon: Brush, label: "Color Tattooing" },
  { icon: Layers, label: "Surrealism" },
  { icon: Flower2, label: "Minimalist" },
  { icon: Repeat, label: "Cover-ups" },
  { icon: Zap, label: "Flash Designs" },
  { icon: PenTool, label: "Custom Design" },
];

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
  return (
    <Section id="services">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal className="flex flex-col gap-6">
          <SectionBadge>Tattoo services</SectionBadge>
          <SectionTitle>Services</SectionTitle>
          <SectionLead>
            From the first sketch to full healing: custom tattoos designed around your story, your body and your
            style.
          </SectionLead>
          <TagList items={highlights} />
          <Divider />
          <div className="flex flex-col gap-3 sm:flex-row">
            <GlowButton onClick={openSchedule}>Book a Session</GlowButton>
            <GlowButton href="#gallery">See Works</GlowButton>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <SectionImage src={image?.imageUrl} alt="Tattoo by Vlada" className="aspect-[4/3] w-full" />
        </Reveal>
      </div>

      <div className="mt-12 grid gap-5 md:mt-16 md:grid-cols-2">
        {services.map(({ icon: Icon, title, text }, index) => (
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
        ))}
      </div>

      <div className="mt-12 flex flex-col gap-3 md:mt-16">
        <Marquee items={stylesRowA} />
        <Marquee items={stylesRowB} reverse />
      </div>
    </Section>
  );
}

export default Services;
