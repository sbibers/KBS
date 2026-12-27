import { forwardRef, useCallback, useState, type ImgHTMLAttributes, type Ref } from "react";
import { cn } from "@/utils/cn";

const assignRef = <T,>(ref: Ref<T> | undefined, value: T | null) => {
  if (typeof ref === "function") ref(value);
  else if (ref) (ref as { current: T | null }).current = value;
};

export const MediaImage = forwardRef<HTMLImageElement, ImgHTMLAttributes<HTMLImageElement>>(
  ({ className, decoding = "async", onError, onLoad, src, ...rest }, ref) => {
    const [loadedSrc, setLoadedSrc] = useState<string>();
    const isLoaded = loadedSrc === src;

    // A server-rendered image may finish loading before React hydrates and
    // attaches onLoad, so also check the element when it mounts.
    const setElement = useCallback(
      (element: HTMLImageElement | null) => {
        assignRef(ref, element);
        if (element?.complete && element.naturalWidth > 0) setLoadedSrc(src);
      },
      [ref, src]
    );

    return (
      <img
        ref={setElement}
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
