
"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import useEmblaCarousel from "embla-carousel-react";

import {
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from "lucide-react";

import {
  TransformWrapper,
  TransformComponent,
} from "react-zoom-pan-pinch";

// ========================================
// PRODUCT LIGHTBOX
// ========================================

function ProductLightbox({
  images,
  open,
  initialIndex,
  onClose,
}) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [scale, setScale] = useState(1);

  const nextImage = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % images.length);
    setScale(1);
  }, [images.length]);

  const prevImage = useCallback(() => {
    setActiveIndex(
      (prev) => (prev - 1 + images.length) % images.length,
    );
    setScale(1);
  }, [images.length]);

  // Reset index when modal opens
  useEffect(() => {
    if (open) {
      setActiveIndex(initialIndex);
      setScale(1);
    }
  }, [open, initialIndex]);

  // Keyboard + Body Scroll
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();

      if (e.key === "ArrowRight") prevImage();

      if (e.key === "ArrowLeft") nextImage();
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose, nextImage, prevImage]);

  // Swipe Navigation
  const touchStart = (e) => {
    const touch = e.touches[0];

    e.currentTarget.dataset.touchX = touch.clientX;
    e.currentTarget.dataset.touchY = touch.clientY;
  };

  const touchEnd = (e) => {
    // هنگام Zoom، جابه‌جایی تصویر ممنوع است
    if (scale > 1.05) return;

    const startX = Number(e.currentTarget.dataset.touchX);
    const startY = Number(e.currentTarget.dataset.touchY);

    const endX = e.changedTouches[0].clientX;
    const endY = e.changedTouches[0].clientY;

    const diffX = endX - startX;
    const diffY = endY - startY;

    // فقط Swipe افقی
    if (
      Math.abs(diffX) > 65 &&
      Math.abs(diffX) > Math.abs(diffY) * 1.3
    ) {
      if (diffX > 0) prevImage();
      else nextImage();
    }
  };

  if (!open || !images.length) return null;

  return (
    <div
      dir="ltr"
      role="dialog"
      aria-modal="true"
      aria-label="گالری تصاویر محصول"
      className="fixed inset-0 z-[100] flex flex-col bg-[#101010]"
      onClick={onClose}
    >
      {/* Header */}
      <header
        className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4 sm:px-7"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="text-xs font-semibold tracking-[0.3em] text-white/80">
          M BRAND
        </span>

        <span className="text-xs tabular-nums text-white/60">
          {activeIndex + 1} / {images.length}
        </span>

        <button
          type="button"
          onClick={onClose}
          aria-label="بستن گالری"
          className="flex size-10 items-center justify-center rounded-full text-white transition hover:bg-white/10 active:scale-90"
        >
          <X size={23} />
        </button>
      </header>

      {/* Main Gallery */}
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={touchStart}
        onTouchEnd={touchEnd}
      >
        {/* Previous */}
        {images.length > 1 && (
          <button
            type="button"
            onClick={prevImage}
            aria-label="تصویر قبلی"
            className="absolute left-2 z-20 flex size-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition hover:bg-white/20 sm:left-6 sm:size-12"
          >
            <ChevronLeft size={24} />
          </button>
        )}

        {/* Zoomable Image */}
        <TransformWrapper
          key={activeIndex}
          initialScale={1}
          minScale={1}
          maxScale={4}
          centerOnInit
          doubleClick={{
            mode: "toggle",
            step: 2,
          }}
          wheel={{
            step: 0.15,
          }}
          pinch={{
            step: 5,
          }}
          panning={{
            disabled: false,
          }}
          onTransformed={(_, state) => {
            setScale(state.scale);
          }}
        >
          {({ zoomIn, zoomOut, resetTransform }) => (
            <>
              <TransformComponent
                wrapperClass="!h-full !w-full"
                contentClass="!h-full !w-full flex items-center justify-center"
              >
                <div className="relative h-[72vh] w-[88vw] max-w-5xl">
                  <Image
                    src={images[activeIndex].url}
                    alt={
                      images[activeIndex].alt ||
                      `تصویر ${activeIndex + 1} محصول`
                    }
                    fill
                    priority
                    sizes="100vw"
                    draggable={false}
                    className="select-none object-contain"
                  />
                </div>
              </TransformComponent>

              {/* Zoom Controls */}
              <div
                className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/10 bg-[#252525]/90 p-1.5 shadow-xl backdrop-blur-md"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => zoomOut()}
                  aria-label="کوچک‌نمایی"
                  className="flex size-10 items-center justify-center rounded-full text-white transition hover:bg-white/10"
                >
                  <ZoomOut size={19} />
                </button>

                <button
                  type="button"
                  onClick={() => resetTransform()}
                  aria-label="بازنشانی زوم"
                  className="flex size-10 items-center justify-center rounded-full text-white transition hover:bg-white/10"
                >
                  <RotateCcw size={17} />
                </button>

                <button
                  type="button"
                  onClick={() => zoomIn()}
                  aria-label="بزرگ‌نمایی"
                  className="flex size-10 items-center justify-center rounded-full text-white transition hover:bg-white/10"
                >
                  <ZoomIn size={19} />
                </button>
              </div>
            </>
          )}
        </TransformWrapper>

        {/* Next */}
        {images.length > 1 && (
          <button
            type="button"
            onClick={nextImage}
            aria-label="تصویر بعدی"
            className="absolute right-2 z-20 flex size-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition hover:bg-white/20 sm:right-6 sm:size-12"
          >
            <ChevronRight size={24} />
          </button>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div
          className="flex shrink-0 items-center justify-center gap-2 overflow-x-auto border-t border-white/10 px-4 py-4"
          onClick={(e) => e.stopPropagation()}
        >
          {images.map((image, index) => (
            <button
              key={image.id ?? `${image.url}-${index}`}
              type="button"
              onClick={() => {
                setActiveIndex(index);
                setScale(1);
              }}
              aria-label={`نمایش تصویر ${index + 1}`}
              aria-current={activeIndex === index}
              className={`relative size-14 shrink-0 overflow-hidden rounded-lg border transition sm:size-16 ${
                activeIndex === index
                  ? "border-white opacity-100"
                  : "border-white/10 opacity-50 hover:opacity-100"
              }`}
            >
              <Image
                src={image.url}
                alt={image.alt || `تصویر ${index + 1}`}
                fill
                sizes="64px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ========================================
// MAIN PRODUCT SLIDER
// ========================================

export default function Slider({ images = [] }) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  // Valid Images
  const validImages = useMemo(() => {
    return images.filter(
      (image) =>
        typeof image?.url === "string" &&
        image.url.trim().length > 0,
    );
  }, [images]);

  // Embla
  const [emblaRef, emblaApi] = useEmblaCarousel({
    axis: "y",
    loop: validImages.length > 1,
    direction: "rtl",
    align: "start",
  });

  // Sync Selected Index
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

  // Open Lightbox
  const openLightbox = (index) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  // Empty State
  if (!validImages.length) {
    return (
      <div className="flex aspect-[4/5] w-full items-center justify-center rounded-2xl bg-[#F3F5F4] text-sm text-gray-400">
        <div className="flex flex-col items-center gap-2">
          <span className="text-4xl font-light text-brand-green">
            M.
          </span>

          <span>
            تصویری برای این محصول ثبت نشده است.
          </span>
        </div>
      </div>
    );
  }

  return (
    <>
      <section
        dir="rtl"
        aria-label="گالری تصاویر محصول"
        className="mx-auto w-full max-w-2xl"
      >
        <div className="relative w-full overflow-hidden rounded-2xl">
          {/* Vertical Image Slider */}
          <div
            ref={emblaRef}
            className="h-[400px] overflow-hidden sm:h-[500px]"
          >
            <div className="flex h-full flex-col touch-pan-y">
              {validImages.map((image, index) => (
                <div
                  key={image.id ?? `${image.url}-${index}`}
                  className="relative min-h-0 w-full flex-[0_0_100%] pb-3"
                >
                  <button
                    type="button"
                    onClick={() => openLightbox(index)}
                    aria-label={`بزرگ‌نمایی تصویر ${index + 1}`}
                    className="group relative block h-full w-full cursor-zoom-in overflow-hidden rounded-2xl bg-[#F3F5F4] text-left shadow-sm"
                  >
                    <Image
                      src={image.url}
                      alt={
                        image.alt ||
                        `تصویر ${index + 1} محصول`
                      }
                      fill
                      sizes="(min-width: 768px) 672px, 100vw"
                      draggable={false}
                      priority={index === 0}
                      className="select-none object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                    />

                    {/* Zoom Hint */}
                    <span className="absolute bottom-4 left-4 flex size-9 items-center justify-center rounded-full bg-white/85 text-[#1A1A1A] opacity-0 shadow-sm backdrop-blur-md transition group-hover:opacity-100">
                      <ZoomIn size={17} />
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Image Controls */}
          {validImages.length > 1 && (
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between pointer-events-none">
              {/* Pagination */}
              <div className="pointer-events-auto flex flex-col items-center gap-1.5 rounded-full bg-black/20 px-2 py-2 backdrop-blur-md">
                {validImages.map((image, index) => (
                  <button
                    key={image.id ?? `${image.url}-${index}`}
                    type="button"
                    onClick={() => emblaApi?.scrollTo(index)}
                    aria-label={`نمایش تصویر ${index + 1}`}
                    aria-current={
                      selectedIndex === index ? "true" : undefined
                    }
                    className={`w-1.5 rounded-full transition-all duration-300 ${
                      selectedIndex === index
                        ? "h-2.5 bg-white"
                        : "h-1.5 bg-white/50 hover:bg-white/80"
                    }`}
                  />
                ))}
              </div>

              {/* Navigation */}
              <div className="pointer-events-auto flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => emblaApi?.scrollPrev()}
                  aria-label="تصویر قبلی"
                  className="flex size-8 items-center justify-center rounded-full bg-white/85 text-[#1A1A1A] shadow-sm backdrop-blur-md transition hover:bg-white active:scale-90"
                >
                  <ChevronUp size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => emblaApi?.scrollNext()}
                  aria-label="تصویر بعدی"
                  className="flex size-8 items-center justify-center rounded-full bg-white/85 text-[#1A1A1A] shadow-sm backdrop-blur-md transition hover:bg-white active:scale-90"
                >
                  <ChevronDown size={15} />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Fullscreen Lightbox */}
      <ProductLightbox
        images={validImages}
        open={lightboxOpen}
        initialIndex={lightboxIndex}
        onClose={() => setLightboxOpen(false)}
      />
    </>
  );
}
