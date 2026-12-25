"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { DayPicker } from "react-day-picker";
import { enGB, pl, uk } from "react-day-picker/locale";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { createBooking, getBookedDates } from "@/app/actions/booking";
import { LOCALE_INFO, fill, type Locale } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/provider";
import {
  BOOKING_WINDOW_DAYS,
  LIMITS,
  SIZES,
  TIME_SLOTS,
  fromDateKey,
  toDateKey,
  type TattooSize,
  type TimeSlot,
} from "@/lib/booking";

type Step = 0 | 1 | 2 | 3; // date, time, details, done

/** Month and weekday names for the calendar. */
const CALENDAR_LOCALES = { pl, en: enGB, uk };

const fieldClass =
  "w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-base font-light text-white " +
  "placeholder:text-white/35 outline-none transition focus:border-white/40 focus:bg-white/[0.07]";

function Chip({
  selected,
  onClick,
  children,
  className,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "rounded-2xl border px-4 py-3.5 text-base font-light transition active:scale-[0.98]",
        selected
          ? "border-white bg-white text-black"
          : "border-white/10 bg-white/[0.04] text-white/80 hover:border-white/30 hover:text-white",
        className,
      )}
    >
      {children}
    </button>
  );
}

function formatLongDate(key: string, locale: Locale) {
  const text = fromDateKey(key).toLocaleDateString(LOCALE_INFO[locale].dateLocale, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Only rendered after a click in the browser, so document.body is available.
export function BookingModal({ onClose }: { onClose: () => void }) {
  const { locale, t: dictionary, href } = useI18n();
  const t = dictionary.booking;
  const [step, setStep] = useState<Step>(0);
  const [date, setDate] = useState<Date | undefined>();
  const [timeSlot, setTimeSlot] = useState<TimeSlot | null>(null);
  const [size, setSize] = useState<TattooSize | null>(null);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [idea, setIdea] = useState("");
  const [placement, setPlacement] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [bookedDates, setBookedDates] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Days with a confirmed session can't be picked.
  useEffect(() => {
    getBookedDates()
      .then(setBookedDates)
      .catch(() => setBookedDates([]));
  }, []);

  // Escape closes; lock page scroll while open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  // Start each step at the top.
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [step]);

  const { firstDay, lastDay } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const first = new Date(today);
    first.setDate(first.getDate() + 1);
    const last = new Date(today);
    last.setDate(last.getDate() + BOOKING_WINDOW_DAYS);
    return { firstDay: first, lastDay: last };
  }, []);

  const booked = useMemo(() => bookedDates.map(fromDateKey), [bookedDates]);
  const dateKey = date ? toDateKey(date) : null;
  const dateText = dateKey ? formatLongDate(dateKey, locale) : "";
  const [thanksBefore, thanksAfter] = fill(t.thanks, { name: name.trim().split(" ")[0] }).split("{contact}");
  const [noticeBefore, noticeAfter] = t.privacyNotice.split("{link}");

  const detailsValid = name.trim().length >= 2 && contact.trim().length >= 3 && idea.trim().length >= 5;
  const canContinue = (step === 0 && !!date) || (step === 1 && !!timeSlot) || (step === 2 && detailsValid);

  async function submit() {
    if (!dateKey || !timeSlot) return;
    setSending(true);
    setError(null);
    try {
      const result = await createBooking({
        date: dateKey,
        timeSlot,
        name,
        contact,
        idea,
        placement,
        size: size ?? undefined,
        website,
      });
      if (result.ok) {
        setStep(3);
      } else {
        setError(t.errors[result.code]);
      }
    } catch {
      setError(t.errors.network);
    } finally {
      setSending(false);
    }
  }

  function next() {
    setError(null);
    if (step === 2) {
      void submit();
    } else if (canContinue) {
      setStep((s) => (s + 1) as Step);
    }
  }

  function back() {
    setError(null);
    setStep((s) => Math.max(0, s - 1) as Step);
  }

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Sheet (phone) / dialog (tablet and up) */}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
        initial={{ y: "100%", opacity: 0.6 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: "100%", opacity: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 34 }}
        className="
          relative flex max-h-[92dvh] w-full flex-col overflow-hidden
          rounded-t-[28px] border border-white/10 bg-[#0d0d0d] text-white
          shadow-[0_-20px_60px_rgba(0,0,0,0.6)]
          sm:max-h-[min(88dvh,760px)] sm:max-w-lg sm:rounded-[28px]
        "
      >
        {/* Grab handle (phone) */}
        <div aria-hidden="true" className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-white/20 sm:hidden" />

        {/* Header */}
        <div className="flex items-center gap-3 px-5 pb-4 pt-3 sm:px-7 sm:pt-6">
          {step > 0 && step < 3 ? (
            <button
              type="button"
              onClick={back}
              aria-label={t.back}
              className="-ml-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white/80 transition hover:bg-white/5 hover:text-white"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          ) : null}
          <div className="min-w-0 flex-1">
            {step < 3 && <p className="text-sm font-light text-white/50">{fill(t.stepOf, { n: step + 1 })}</p>}
            <h2 id="booking-title" className="truncate text-2xl font-light">
              {t.steps[step]}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={dictionary.common.close}
            className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white/80 transition hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Progress */}
        {step < 3 && (
          <div className="flex gap-1.5 px-5 pb-4 sm:px-7">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={cn("h-1 flex-1 rounded-full transition-colors", i <= step ? "bg-white" : "bg-white/15")}
              />
            ))}
          </div>
        )}

        {/* Body */}
        <div ref={bodyRef} className="flex-1 overflow-y-auto overscroll-contain px-5 pb-4 sm:px-7">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.18 }}
            >
              {step === 0 && (
                <div className="flex flex-col gap-3">
                  <DayPicker
                    mode="single"
                    locale={CALENDAR_LOCALES[locale]}
                    selected={date}
                    onSelect={setDate}
                    weekStartsOn={1}
                    showOutsideDays={false}
                    startMonth={firstDay}
                    endMonth={lastDay}
                    disabled={[{ before: firstDay }, { after: lastDay }, ...booked]}
                    components={{
                      Chevron: ({ orientation }) =>
                        orientation === "left" ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />,
                    }}
                    classNames={{
                      root: "w-full",
                      months: "relative w-full",
                      month: "w-full",
                      month_caption: "flex h-11 items-center justify-center",
                      caption_label: "text-lg font-light capitalize",
                      nav: "absolute inset-x-0 top-0 flex h-11 items-center justify-between",
                      button_previous:
                        "flex h-11 w-11 items-center justify-center rounded-full text-white transition hover:bg-white/10 disabled:opacity-25",
                      button_next:
                        "flex h-11 w-11 items-center justify-center rounded-full text-white transition hover:bg-white/10 disabled:opacity-25",
                      month_grid: "mt-3 w-full border-collapse",
                      weekdays: "",
                      weekday: "pb-2 text-center text-xs font-light uppercase tracking-wide text-white/40",
                      week: "",
                      day: "p-0.5 text-center",
                      day_button:
                        "mx-auto flex aspect-square w-full max-w-12 items-center justify-center rounded-full text-base font-light transition " +
                        "hover:bg-white/10 disabled:cursor-not-allowed disabled:hover:bg-transparent",
                      selected: "[&>button]:bg-white [&>button]:text-black [&>button]:hover:bg-white",
                      today: "[&>button]:ring-1 [&>button]:ring-white/30",
                      disabled: "[&>button]:text-white/20",
                      outside: "invisible",
                      hidden: "invisible",
                    }}
                  />
                  <p className="text-center text-sm font-light text-white/45">
                    {dateText || t.dateHint}
                  </p>
                </div>
              )}

              {step === 1 && (
                <div className="flex flex-col gap-4">
                  <p className="font-light text-white/60">
                    {fill(t.timeQuestion, { date: dateText })}
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {TIME_SLOTS.map((slot) => (
                      <Chip
                        key={slot.value}
                        selected={timeSlot === slot.value}
                        onClick={() => setTimeSlot(slot.value)}
                        className="py-5"
                      >
                        {t.slots[slot.value]}
                      </Chip>
                    ))}
                  </div>
                  <p className="text-sm font-light text-white/45">{t.timeHint}</p>
                </div>
              )}

              {step === 2 && (
                <form
                  className="flex flex-col gap-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (detailsValid && !sending) void submit();
                  }}
                >
                  <label className="flex flex-col gap-2">
                    <span className="text-sm font-light text-white/60">{t.name}</span>
                    <input
                      className={fieldClass}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={LIMITS.name}
                      autoComplete="name"
                      enterKeyHint="next"
                      placeholder={t.namePlaceholder}
                      required
                    />
                  </label>
                  <label className="flex flex-col gap-2">
                    <span className="text-sm font-light text-white/60">{t.contact}</span>
                    <input
                      className={fieldClass}
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      maxLength={LIMITS.contact}
                      autoComplete="tel"
                      enterKeyHint="next"
                      placeholder={t.contactPlaceholder}
                      required
                    />
                  </label>
                  <label className="flex flex-col gap-2">
                    <span className="text-sm font-light text-white/60">{t.idea}</span>
                    <textarea
                      className={cn(fieldClass, "min-h-28 resize-none")}
                      value={idea}
                      onChange={(e) => setIdea(e.target.value)}
                      maxLength={LIMITS.idea}
                      placeholder={t.ideaPlaceholder}
                      required
                    />
                  </label>
                  <label className="flex flex-col gap-2">
                    <span className="text-sm font-light text-white/60">{t.placement}</span>
                    <input
                      className={fieldClass}
                      value={placement}
                      onChange={(e) => setPlacement(e.target.value)}
                      maxLength={LIMITS.placement}
                      enterKeyHint="done"
                      placeholder={t.placementPlaceholder}
                    />
                  </label>
                  <div className="flex flex-col gap-2">
                    <span className="text-sm font-light text-white/60">{t.size}</span>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {SIZES.map((s) => (
                        <Chip
                          key={s.value}
                          selected={size === s.value}
                          onClick={() => setSize(size === s.value ? null : s.value)}
                          className="px-2 py-3 text-sm"
                        >
                          {t.sizes[s.value]}
                        </Chip>
                      ))}
                    </div>
                  </div>
                  {/* Honeypot: hidden from people, bots fill it in */}
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="absolute -left-[9999px] h-0 w-0 opacity-0"
                    name="website"
                  />
                  <button type="submit" hidden />
                </form>
              )}

              {step === 3 && (
                <div className="flex flex-col items-center gap-5 py-6 text-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-black">
                    <Check className="h-8 w-8" />
                  </span>
                  <p className="max-w-sm text-lg font-light text-white/80">
                    {thanksBefore}
                    <span className="text-white">{contact.trim()}</span>
                    {thanksAfter}
                  </p>
                  <div className="w-full rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left text-sm font-light text-white/70">
                    <p>
                      <span className="text-white/45">{t.summaryDate}</span>
                      {dateText}
                    </p>
                    <p>
                      <span className="text-white/45">{t.summaryTime}</span>
                      {timeSlot && t.slots[timeSlot]}
                    </p>
                    {size && (
                      <p>
                        <span className="text-white/45">{t.summarySize}</span>
                        {t.sizes[size]}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer: always visible, thumb-reachable */}
        <div className="border-t border-white/10 bg-[#0d0d0d] px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:px-7 sm:pb-6">
          {error && (
            <p role="alert" className="mb-3 rounded-xl bg-red-500/10 px-4 py-2.5 text-sm font-light text-red-300">
              {error}
            </p>
          )}
          {step < 3 ? (
            <button
              type="button"
              onClick={next}
              disabled={!canContinue || sending}
              className="
                flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-white text-base font-normal text-black
                transition active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-white/15 disabled:text-white/40
              "
            >
              {sending && <Loader2 className="h-5 w-5 animate-spin" />}
              {step === 2 ? (sending ? t.sending : t.send) : t.continue}
            </button>
          ) : null}
          {step === 2 && (
            <p className="mt-3 text-center text-xs font-light text-white/45">
              {noticeBefore}
              <a href={href("/privacy-policy")} target="_blank" className="underline underline-offset-2 hover:text-white">
                {t.privacyLink}
              </a>
              {noticeAfter}
            </p>
          )}
          {step < 3 ? null : (
            <button
              type="button"
              onClick={onClose}
              className="flex h-14 w-full items-center justify-center rounded-2xl bg-white text-base font-normal text-black transition active:scale-[0.99]"
            >
              {t.done}
            </button>
          )}
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}

export default BookingModal;
