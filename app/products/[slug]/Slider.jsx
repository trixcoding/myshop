"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronUp, ChevronDown } from "lucide-react";

export default function Slider({ images = [], product }) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    axis: "y",
    loop: images.length > 1,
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

  if (!images.length) return null;

  return (
    <section
      dir="rtl"
      aria-label="گالری و اطلاعات محصول"
      className="mx-auto mb-10 flex w-full max-w-2xl flex-col gap-6"
    >
      {/* Vertical Image Slider */}
      <div className="relative w-full overflow-hidden rounded-2xl">
        <div ref={emblaRef} className="h-[400px] overflow-hidden sm:h-[500px]">
          <div className="flex h-full flex-col touch-pan-y">
            {images.map((image, index) => (
              <div
                key={image.id}
                className="relative min-h-0 flex-[0_0_100%] w-full pb-3"
              >
                <div className="relative h-full w-full overflow-hidden rounded-2xl bg-[#F3F5F4] shadow-sm">
                  <Image
                    src={image.src}
                    alt={image.alt || `تصویر ${index + 1} محصول`}
                    fill
                    priority={index === 0}
                    sizes="(min-width: 768px) 672px, 100vw"
                    draggable={false}
                    className="select-none object-cover"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Image Controls */}
        {images.length > 1 && (
          <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
            {/* Left: Vertical Pagination */}
            <div className="flex flex-col items-center gap-1.5 rounded-full bg-black/20 px-2 py-2 backdrop-blur-md">
              {images.map((image, index) => (
                <button
                  key={image.id}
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

            {/* Right: Navigation Buttons */}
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

      {/* Product Details */}
      {product && (
        <div className="flex flex-col gap-5 border-t border-black/10 pt-6">
          <div className="flex flex-col gap-2">
            {product.brand && (
              <span className="text-xs font-semibold tracking-wider text-brand-green/80">
                {product.brand}
              </span>
            )}

            <h1 className="text-xl font-bold leading-snug text-[#1A1A1A] sm:text-2xl">
              {product.name}
            </h1>

            {product.description && (
              <p className="mt-1 text-sm leading-7 text-[#555]">
                {product.description}
              </p>
            )}
          </div>

          {/* Price */}
          <div className="flex items-center justify-between rounded-xl bg-[#F8F9F8] px-4 py-3.5">
            <span className="text-sm font-medium text-[#555]">قیمت محصول</span>

            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold tabular-nums text-brand-green">
                {Number(product.price).toLocaleString("fa-IR")}
              </span>
              <span className="text-xs font-medium text-[#777]">تومان</span>
            </div>
          </div>

          {/* Add to Cart */}
          <button
            type="button"
            className="flex h-[52px] w-full items-center justify-center rounded-xl bg-brand-green text-sm font-semibold text-brand-cool-white shadow-sm transition hover:opacity-90 active:scale-[0.99]"
          >
            افزودن به سبد خرید
          </button>
        </div>
      )}
    </section>
  );
}
