import { forwardRef, useState, type ImgHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export const MediaImage = forwardRef<HTMLImageElement, ImgHTMLAttributes<HTMLImageElement>>(
  ({ className, decoding = "async", onError, onLoad, src, ...rest }, ref) => {
    const [loadedSrc, setLoadedSrc] = useState<string>();
    const isLoaded = loadedSrc === src;

    return (
      <img
        ref={ref}
        src={src}
        decoding={decoding}
        onLoad={(event) => {
          setLoadedSrc(src);
          onLoad?.(event);
        }}
        onError={(event) => {
          setLoadedSrc(src);
          onError?.(event);
        }}
        className={cn(
          "block max-w-full",
          className,
          "transition-opacity duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
          isLoaded ? "opacity-100" : "opacity-0"
        )}
        {...rest}
      />
    );
  }
);

MediaImage.displayName = "MediaImage";
