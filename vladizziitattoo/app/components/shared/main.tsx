"use client";

import { cn } from "@/lib/utils";
import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { motion } from "framer-motion";

import { useI18n } from "@/lib/i18n/provider";
import { openSchedule } from "@/lib/schedule";
import Background from "../ui/background";
import { GalleryImage, GlowButton } from "../ui/section-kit";
import Gallery from "../sections/gallery";
import About from "../sections/about";
import Services from "../sections/services";
import Testimonials from "../sections/testimonials";
import Answers from "../sections/answers";

interface Props {
  className?: string;
  images?: GalleryImage[];
}

export const Main: React.FC<Props> = ({ className, images = [] }) => {
  const { t } = useI18n();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Parallax: the hero video moves at half the scroll speed.
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.style.transform = `translateY(${window.scrollY * 0.5}px)`;
        }
        ticking = false;
      });
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Section photos come from the gallery; the first 9 are in the Gallery grid.
  const pick = (index: number) => images[index] ?? images[index % Math.max(images.length, 1)];

  return (
    <main className={cn(className, "relative w-full min-h-screen overflow-hidden bg-black text-white")}>
      <div className="relative z-10 flex w-full flex-col items-center">
        {/* Home / hero */}
        <div
          id="home"
          className="scroll-mt-24 relative flex h-dvh min-h-[600px] w-full flex-col items-center justify-center overflow-hidden px-4 sm:px-6"
        >
          <Background ref={videoRef} />

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.33, ease: "easeInOut" }}
            className="relative z-10 flex w-full max-w-3xl flex-col items-center gap-5 self-center text-center lg:max-w-5xl"
          >
            <div className="inline-flex items-center gap-3 rounded-full border border-white/20 bg-linear-to-r from-neutral-900 to-black px-5 py-3 text-white sm:py-4">
              <div className="h-2 w-2 rounded-full bg-white animate-glow" />
              <p className="text-sm font-light tracking-wide sm:text-lg lg:text-xl">{t.hero.badge}</p>
            </div>

            <div className="flex flex-col gap-6">
              <h1 className="text-balance text-[42px] font-extralight leading-tight sm:text-6xl md:text-7xl lg:text-[84px]">
                {t.hero.title}
              </h1>
              <p className="text-base font-light text-gray-300 opacity-80 sm:text-lg md:text-xl">
                {t.hero.subtitle}
              </p>
            </div>

            <div className="mt-6 flex w-full flex-col items-center justify-center gap-4 sm:mt-8 sm:flex-row">
              <GlowButton onClick={openSchedule} className="w-full max-w-60 sm:w-auto">
                {t.common.bookSession}
              </GlowButton>
              <GlowButton href="#gallery" className="w-full max-w-60 sm:w-auto">
                {t.common.seeWorks}
              </GlowButton>
            </div>

            <div className="mt-8 flex w-full items-center justify-center gap-3 text-sm font-light text-gray-200 opacity-80 sm:mt-10 sm:text-lg">
              <p className="sm:w-40">{t.hero.scrollLeft}</p>
              <hr className="hidden w-24 opacity-40 sm:block lg:w-40" />
              <Image
                src="/main_img/mouse.svg"
                loading="eager"
                alt=""
                width={25}
                height={25}
                className="translate-y-1 animate-bounce"
              />
              <hr className="hidden w-24 opacity-40 sm:block lg:w-40" />
              <p className="sm:w-40">{t.hero.scrollRight}</p>
            </div>
          </motion.div>
          <div className="pointer-events-none absolute bottom-0 left-0 z-20 h-84 w-full bg-linear-to-b from-transparent to-black" />
        </div>

        <Gallery images={images} />
        <About images={images} />
        <Services image={pick(9)} />
        <Testimonials image={pick(10)} />
        <Answers image={pick(4)} />
      </div>
    </main>
  );
};

export default Main;
