"use client";
import { cn } from "@/lib/utils";
import React from "react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n/provider";

interface Props {
  className?: string;
}

export const PrivacyPolicy: React.FC<Props> = ({ className }) => {
  const { t, href } = useI18n();
  const [isSmall, setIsSmall] = React.useState(false);

  React.useEffect(() => {
    const checkSize = () => setIsSmall(window.innerWidth < 920);
    checkSize();
    window.addEventListener("resize", checkSize);
    return () => window.removeEventListener("resize", checkSize);
  }, []);

  return (
    <div className={cn(className, "flex mt-25 gap-5 w-full h-full")}>
      <Link
        href={href("/")}
        aria-label={t.privacy.back}
        className="absolute left-[4%] flex h-10 w-10 items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
      >
        <ArrowLeft className="h-6 w-6" />
      </Link>
      <div
        className={cn(
          "flex flex-col gap-10 mx-auto w-[70%] text-pretty ",
          !isSmall && "text-center",
        )}
      >
        <div className={isSmall ? "flex items-center gap-4 justify-start" : `flex gap-4 justify-center items-center space-x-2 mt-40`}>
          <div
            className="
              w-3 h-3 rounded-full bg-white animate-glow
              shadow-[0_0_10px_rgba(255,255,255,0.9)]
              "
          />
          <h1 className={`${!isSmall && "text-5xl"} text-4xl font-light`}>
            {t.privacy.title}
          </h1>
        </div>

        {!isSmall && <hr className="w-full border-white/30" />}

        <div className="flex gap-5">
          {isSmall && <div className="w-px bg-white/30 self-stretch" />}

          <div
            className={cn(
              "text-pretty text-gray-400 space-y-2 ",
              isSmall && "text-lg",
            )}
          >
            {t.privacy.paragraphs.map((paragraph, index) => (
              <p className="shimmer-text" key={index}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;