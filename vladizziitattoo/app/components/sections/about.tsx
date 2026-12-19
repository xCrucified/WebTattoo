"use client";

import React from "react";
import { ArrowDown } from "lucide-react";
import CyclingGallery from "../ui/carouselCard";
import {
  Divider,
  GalleryImage,
  Reveal,
  Section,
  SectionImage,
  SectionLead,
  SectionTitle,
  TagList,
} from "../ui/section-kit";

const aboutText =
  "Hi, I'm Vlada! I craft custom, meaningful tattoos with strict attention to detail. Working in a sterile, welcoming environment, I provide a personalized experience from initial design to complete aftercare. Let's bring your vision to life.";

const skills = [
  "Tattoo Design",
  "Color Tattooing",
  "Lettering",
  "Cover-ups",
  "Geometric Tattoos",
  "Neotribal Tattoos",
  "Japanese Style",
  "Minimalist Tattoos",
  "Dotwork",
  "Surrealism",
];

const workflow = [
  ["Tattoo Artist", "Tatooruffka Studio", "Currently"],
  ["Cover-ups", "Reworking old tattoos", "On Request"],
  ["Flash Designs", "Ready-to-ink Concepts", "Available"],
];

const PROFILE_PHOTO = "/main_img/photo_5355173969113325595_x.jpg";

export function About({ images }: { images: GalleryImage[] }) {
  return (
    <Section id="about">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal className="flex flex-col gap-6">
          <SectionTitle>Meet Vlada</SectionTitle>
          <SectionLead className="text-base md:text-lg">{aboutText}</SectionLead>
          <Divider />
          <TagList items={skills} />
          <Divider />
          <div className="flex flex-col">
            {workflow.map(([role, place, when]) => (
              <div
                key={role}
                className="grid grid-cols-[1fr_1.3fr_auto] items-center gap-3 border-b border-white/5 py-4 text-sm font-light text-white/65 last:border-b-0 sm:text-base"
              >
                <span className="text-white/85">{role}</span>
                <span>{place}</span>
                <span className="text-right">{when}</span>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <SectionImage
            src={PROFILE_PHOTO}
            alt="Vlada, tattoo artist"
            className="mx-auto aspect-[4/5] w-full max-w-md lg:max-w-none"
          />
        </Reveal>
      </div>

      {/* Recent works */}
      <div className="mt-16 flex flex-col gap-8 md:mt-24">
        <div className="flex items-center gap-3 border-b border-white/10 pb-5">
          <h3 className="text-2xl font-light text-white md:text-3xl">Recent Works</h3>
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/40">
            <ArrowDown className="h-4 w-4" />
          </span>
        </div>
        <CyclingGallery images={images} />
      </div>
    </Section>
  );
}

export default About;
