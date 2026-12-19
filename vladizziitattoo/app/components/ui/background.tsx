import { cn } from "@/lib/utils";
import { forwardRef } from "react";

// Background video hosted on Vercel Blob (uploaded from public/bg3.mp4).
// Override with NEXT_PUBLIC_BACKGROUND_VIDEO_URL if you upload a different one.
export const BACKGROUND_VIDEO_URL =
  process.env.NEXT_PUBLIC_BACKGROUND_VIDEO_URL ??
  "https://orsccugvza8su6ik.public.blob.vercel-storage.com/backgrounds/bg3.mp4";

interface Props {
  className?: string;
}

export const Background = forwardRef<HTMLVideoElement, Props>(({ className }, ref) => {
  return (
    <video
      ref={ref}
      className={cn("absolute top-0 left-0 w-full h-full object-cover opacity-35", className)}
      autoPlay
      loop
      muted
      playsInline
    >
      <source src={BACKGROUND_VIDEO_URL} type="video/mp4" />
    </video>
  );
});

Background.displayName = "Background";

export default Background;