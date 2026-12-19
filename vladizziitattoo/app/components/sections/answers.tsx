"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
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

// General tattoo guidance. Review the studio-policy answers (booking,
// deposit, touch-ups, age) and adjust them to how Vlada actually works.
const faqs: { q: string; a: string }[] = [
  {
    q: "How do I book a session?",
    a: "Press “Schedule” or any “Book” button and pick a free date. After that we talk through your idea, size and placement, and I prepare the design before your session.",
  },
  {
    q: "How much does a tattoo cost?",
    a: "Every piece is priced individually. The price depends on size, level of detail, placement and how many hours it takes. You get a clear quote after the consultation, before anything is booked.",
  },
  {
    q: "Do I need to leave a deposit?",
    a: "A deposit secures your date and the time spent on your design. It is deducted from the final price of the tattoo.",
  },
  {
    q: "How should I prepare for my session?",
    a: "Sleep well, eat a proper meal and drink plenty of water beforehand. Avoid alcohol for at least 24 hours, keep the skin moisturised in the days before and avoid sunburn on the area. Wear comfortable clothes that give easy access to the placement.",
  },
  {
    q: "Does getting a tattoo hurt?",
    a: "It depends on the placement and your pain tolerance. Areas with thin skin or close to the bone (ribs, feet, spine) are usually more sensitive, fleshy areas like the forearm or thigh are easier. We can take breaks whenever you need.",
  },
  {
    q: "How do I take care of a new tattoo?",
    a: "Keep it clean, wash gently with mild soap and apply a thin layer of aftercare cream. Don't scratch or pick at it, and avoid swimming, saunas, tanning and direct sun until it has healed. You get detailed aftercare instructions after the session.",
  },
  {
    q: "How long does healing take?",
    a: "The surface usually heals in about 2–3 weeks. Full healing of the deeper skin layers takes around 1–2 months, so protect it from the sun during that time to keep the lines sharp.",
  },
  {
    q: "Can you cover up or rework an old tattoo?",
    a: "Yes, cover-ups and reworks are available on request. Send a photo of the current tattoo so we can see what's possible. A cover-up is usually a bit larger and darker than the original.",
  },
  {
    q: "Can I bring my own design or reference?",
    a: "Absolutely. References help a lot. I'll use them as inspiration and draw a custom version that fits your body, rather than copying another artist's work.",
  },
  {
    q: "Do you offer touch-ups?",
    a: "Once your tattoo has fully healed, we check it together and do a touch-up if any area needs it.",
  },
  {
    q: "Is there an age requirement?",
    a: "You need to be at least 18 years old and bring a valid photo ID to your session.",
  },
];

const topics = ["Booking", "Pricing", "Preparation", "Aftercare", "Cover-ups"];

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
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <Section id="answers">
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal className="flex flex-col gap-6 lg:sticky lg:top-28 lg:self-start">
          <SectionBadge>FAQ&apos;s</SectionBadge>
          <SectionTitle>Answers</SectionTitle>
          <SectionLead>Everything you want to know before your tattoo: booking, pain, preparation and aftercare.</SectionLead>
          <SectionImage src={image?.imageUrl} alt="Healed tattoo" className="hidden aspect-[4/3] w-full lg:block" />
          <TagList items={topics} />
          <GlowButton onClick={openSchedule} className="w-full sm:w-fit">
            Book a Free Consultation
          </GlowButton>
        </Reveal>

        <div className="flex flex-col gap-3">
          {faqs.map((item, index) => (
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
