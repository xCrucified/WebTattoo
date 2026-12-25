"use client";

import React from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { fill } from "@/lib/i18n/config";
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
  panel,
} from "../ui/section-kit";

// SAMPLE CONTENT: the reviews in lib/i18n/dictionaries/*.ts are placeholders
// written to show the layout. Replace them with real client reviews (with the
// clients' permission). Every sample is shown with 5 stars.
const SAMPLE_RATING = 5;

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function Rating({ value }: { value: number }) {
  const { t } = useI18n();

  return (
    <div className="flex items-center gap-3">
      <span className="text-lg font-light text-white/80">{value.toFixed(1)}</span>
      <div className="flex gap-1" role="img" aria-label={fill(t.testimonials.ratingLabel, { n: value })}>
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
  const { t: { testimonials, common } } = useI18n();

  return (
    <Section id="testimonials">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal className="order-2 lg:order-1">
          <SectionImage src={image?.imageUrl} alt={testimonials.imageAlt} className="aspect-[4/3] w-full lg:aspect-square" />
        </Reveal>

        <Reveal delay={0.1} className="order-1 flex flex-col gap-6 lg:order-2">
          <SectionBadge>{testimonials.badge}</SectionBadge>
          <SectionTitle>
            {testimonials.titleTop}
            <br />
            {testimonials.titleBottom}
          </SectionTitle>
          <SectionLead>{testimonials.lead}</SectionLead>
          <div className="flex flex-col gap-3 sm:flex-row">
            <GlowButton onClick={openSchedule}>{common.bookSession}</GlowButton>
            <GlowButton href="#services">{testimonials.seeServices}</GlowButton>
          </div>
        </Reveal>
      </div>

      <div className="mt-12 grid gap-5 md:mt-16 md:grid-cols-2 xl:grid-cols-3">
        {testimonials.items.map((review, index) => (
          <Reveal
            key={index}
            delay={(index % 3) * 0.08}
            // Tablets and phones show only the first 3 reviews.
            className={cn("h-full", index >= 3 && "hidden lg:block", index === 2 && "md:col-span-2 lg:col-span-1")}
          >
            <figure className={cn(panel, "flex h-full flex-col gap-5 rounded-[20px] p-6 sm:p-8")}>
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/10 text-lg font-light text-white">
                  {initials(review.name)}
                </span>
                <figcaption className="flex flex-col">
                  <span className="text-2xl font-light text-white">{review.name}</span>
                  <span className="text-sm font-light text-white/50">{review.work}</span>
                </figcaption>
              </div>
              <Divider />
              <blockquote className="flex-1 text-base font-light leading-relaxed text-white/75 sm:text-lg">
                &ldquo;{review.text}&rdquo;
              </blockquote>
              <Rating value={SAMPLE_RATING} />
            </figure>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

export default Testimonials;
