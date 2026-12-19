"use client";

import React, { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { openSchedule } from "@/lib/schedule";
import { Image_Modal } from "../modal/image_modal";
import { GalleryImage, GlowButton, Reveal, Section } from "../ui/section-kit";

// Alternating heights give the masonry look from the template.
const aspects = ["aspect-[4/5]", "aspect-square", "aspect-[4/5]"];

export function Gallery({ images }: { images: GalleryImage[] }) {
  const [selected, setSelected] = useState<GalleryImage | null>(null);
  const shown = images.slice(0, 9);

  return (
    <Section id="gallery" className="pt-8 md:pt-12 xl:pt-16">
      {shown.length === 0 ? (
        <p className="py-20 text-center text-lg font-light text-white/50">New works are coming soon.</p>
      ) : (
        <div className="columns-1 gap-3 sm:columns-3 [&>*]:mb-3">
          {shown.map((img, index) => (
            <Reveal
              key={img.id}
              delay={(index % 3) * 0.08}
              // Tablets and phones show only the first 3 photos.
              className={cn("break-inside-avoid", index >= 3 && "hidden lg:block")}
            >
              <button
                type="button"
                onClick={() => setSelected(img)}
                className={cn(
                  "group relative block w-full overflow-hidden rounded-[20px] bg-[#0d0d0d] text-left",
                  aspects[index % aspects.length],
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.imageUrl}
                  alt={`Tattoo work ${index + 1}`}
                  loading="lazy"
                  className="h-full w-full object-cover grayscale transition duration-500 group-hover:scale-105 group-hover:grayscale-0"
                />
                <span
                  className="
                    absolute inset-x-3 bottom-3 flex items-center justify-center gap-2
                    rounded-full border border-white/25 bg-white/10 py-2.5
                    text-sm font-light text-white backdrop-blur-md
                    transition group-hover:bg-white/20
                  "
                >
                  View work <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      )}

      <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
        <GlowButton onClick={openSchedule}>Book a Free Consultation</GlowButton>
        <GlowButton href="#about">Meet the artist</GlowButton>
      </div>

      {selected && <Image_Modal image={selected} onClose={() => setSelected(null)} />}
    </Section>
  );
}

export default Gallery;
