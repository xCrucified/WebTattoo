import Image from "next/image";
import { cn } from "@/lib/utils";
import React from "react";

interface Props {
  className?: string;
  src: string;
  alt?: string;
  onClick?: () => void;
}

export const CardImage: React.FC<Props> = ({
  className,
  src,
  alt = "Tattoo work",
  onClick,
}) => {
  return (
    <div
      className={cn(
        "relative w-full h-full overflow-hidden cursor-pointer border border-gray-300/15",
        className
      )}
      onClick={onClick}
    >
      <div className="relative w-full h-full">
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-all duration-300 ease-in-out transform 
                     grayscale-100 hover:grayscale-0 hover:scale-105 " 
        />
      </div>
    </div>
  );
};

export default CardImage;