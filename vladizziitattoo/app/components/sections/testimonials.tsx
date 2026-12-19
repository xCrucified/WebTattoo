"use client";

import React from "react";
import { Star } from "lucide-react";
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
  panel,
} from "../ui/section-kit";

interface Testimonial {
  name: string;
  /** Tattoo style and placement, shown under the name */
  work: string;
  /** 1–5 */
  rating: number;
  text: string;
}

// SAMPLE CONTENT: these reviews are placeholders written to show the layout.
// Replace them with real client reviews (with the clients' permission)
// before publishing. Invented reviews must not go live.
const testimonials: Testimonial[] = [
  {
    name: "Client name",
    work: "Fine line · Forearm",
    rating: 5,
    text: "Vlada turned a rough idea into a design that felt completely mine. The lines are incredibly clean and it healed perfectly.",
  },
  {
    name: "Client name",
    work: "Cover-up · Shoulder",
    rating: 5,
    text: "I was nervous about covering an old tattoo, but she planned every detail with me. Now I can't even see what was there before.",
  },
  {
    name: "Client name",
    work: "Neotribal · Back",
    rating: 5,
    text: "Calm, sterile studio and a really patient artist. Long session, but she made sure I was comfortable the whole time.",
  },
  {
    name: "Client name",
    work: "Lettering · Collarbone",
    rating: 5,
    text: "We tried a few fonts and placements before the final version. The aftercare advice was clear and the result is perfect.",
  },
  {
    name: "Client name",
    work: "Japanese style · Calf",
    rating: 5,
    text: "Amazing attention to detail and shading. You can tell she really cares about every piece she does.",
  },
  {
    name: "Client name",
    work: "Minimalist · Wrist",
    rating: 5,
    text: "My first tattoo and the experience was great from consultation to healing. Already planning the next one.",
  },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function Rating({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-lg font-light text-white/80">{value.toFixed(1)}</span>
      <div className="flex gap-1" aria-label={`${value} out of 5 stars`}>
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            aria-hidden="true"
            className={cn("h-4 w-4", i < value ? "fill-yellow-400 text-yellow-400" : "fill-white/10 text-white/10")}
          />
        ))}
      </div>
    </div>
  );
}

export function Testimonials({ image }: { image?: GalleryImage }) {
  return (
    <Section id="testimonials">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal className="order-2 lg:order-1">
          <SectionImage src={image?.imageUrl} alt="Tattoo session" className="aspect-[4/3] w-full lg:aspect-square" />
        </Reveal>

        <Reveal delay={0.1} className="order-1 flex flex-col gap-6 lg:order-2">
          <SectionBadge>Reviews</SectionBadge>
          <SectionTitle>
            Client
            <br />
            Reviews
          </SectionTitle>
          <SectionLead>Real stories from people who trusted me with their skin and their ideas.</SectionLead>
          <div className="flex flex-col gap-3 sm:flex-row">
            <GlowButton onClick={openSchedule}>Book a Session</GlowButton>
            <GlowButton href="#services">See Services</GlowButton>
          </div>
        </Reveal>
      </div>

      <div className="mt-12 grid gap-5 md:mt-16 md:grid-cols-2 xl:grid-cols-3">
        {testimonials.map((t, index) => (
          <Reveal
            key={index}
            delay={(index % 3) * 0.08}
            // Tablets and phones show only the first 3 reviews.
            className={cn("h-full", index >= 3 && "hidden lg:block", index === 2 && "md:col-span-2 lg:col-span-1")}
          >
            <figure className={cn(panel, "flex h-full flex-col gap-5 rounded-[20px] p-6 sm:p-8")}>
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/10 text-lg font-light text-white">
                  {initials(t.name)}
                </span>
                <figcaption className="flex flex-col">
                  <span className="text-2xl font-light text-white">{t.name}</span>
                  <span className="text-sm font-light text-white/50">{t.work}</span>
                </figcaption>
              </div>
              <Divider />
              <blockquote className="flex-1 text-base font-light leading-relaxed text-white/75 sm:text-lg">
                &ldquo;{t.text}&rdquo;
              </blockquote>
              <Rating value={t.rating} />
            </figure>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

export default Testimonials;
