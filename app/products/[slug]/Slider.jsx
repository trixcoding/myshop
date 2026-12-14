"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronUp, ChevronDown } from "lucide-react";

export default function Slider({ images = [] }) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  // فقط تصاویر دارای URL معتبر
  const validImages = useMemo(() => {
    return images.filter(
      (image) => typeof image?.url === "string" && image.url.trim().length > 0,
    );
  }, [images]);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    axis: "y",
    loop: validImages.length > 1,
    direction: "rtl",
    align: "start",
  });

  const onSelect = useCallback(() => {
    if (!emblaApi) return;

    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;

    onSelect();

    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);

    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  // اگر تصویری وجود نداشت
  if (!validImages.length) {
    return (
      <div className="flex aspect-[4/5] w-full items-center justify-center rounded-2xl bg-[#F3F5F4] text-sm text-gray-400">
        <div className="flex flex-col items-center gap-2">
          <span className="text-4xl font-light text-brand-green">M.</span>

          <span>تصویری برای این محصول ثبت نشده است.</span>
        </div>
      </div>
    );
  }

  return (
    <section
      dir="rtl"
      aria-label="گالری تصاویر محصول"
      className="mx-auto w-full max-w-2xl"
    >
      <div className="relative w-full overflow-hidden rounded-2xl">
        {/* Vertical Image Slider */}
        <div ref={emblaRef} className="h-[400px] overflow-hidden sm:h-[500px]">
          <div className="flex h-full flex-col touch-pan-y">
            {validImages.map((image, index) => (
              <div
                key={image.id ?? `${image.url}-${index}`}
                className="relative min-h-0 w-full flex-[0_0_100%] pb-3"
              >
                <div className="relative h-full w-full overflow-hidden rounded-2xl bg-[#F3F5F4] shadow-sm">
                  <Image
                    src={image.url}
                    alt={image.alt || `تصویر ${index + 1} محصول`}
                    fill
                    sizes="(min-width: 768px) 672px, 100vw"
                    draggable={false}
                    priority={index === 0}
                    className="select-none object-cover"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Image Controls */}
        {validImages.length > 1 && (
          <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
            {/* Pagination */}
            <div className="flex flex-col items-center gap-1.5 rounded-full bg-black/20 px-2 py-2 backdrop-blur-md">
              {validImages.map((image, index) => (
                <button
                  key={image.id ?? `${image.url}-${index}`}
                  type="button"
                  onClick={() => emblaApi?.scrollTo(index)}
                  aria-label={`نمایش تصویر ${index + 1}`}
                  aria-current={selectedIndex === index ? "true" : undefined}
                  className={`w-1.5 rounded-full transition-all duration-300 ${
                    selectedIndex === index
                      ? "h-2.5 bg-white"
                      : "h-1.5 bg-white/50 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>

            {/* Navigation */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => emblaApi?.scrollPrev()}
                aria-label="تصویر قبلی"
                className="flex size-8 items-center justify-center rounded-full bg-white/85 text-[#1A1A1A] shadow-sm backdrop-blur-md transition hover:bg-white active:scale-90"
              >
                <ChevronUp size={15} strokeWidth={2} />
              </button>

              <button
                type="button"
                onClick={() => emblaApi?.scrollNext()}
                aria-label="تصویر بعدی"
                className="flex size-8 items-center justify-center rounded-full bg-white/85 text-[#1A1A1A] shadow-sm backdrop-blur-md transition hover:bg-white active:scale-90"
              >
                <ChevronDown size={15} strokeWidth={2} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
