import Slider from "./Slider";
import Accordion from "./Accordion";
import {
  ShoppingBag,
  Truck,
  ShieldCheck,
  RotateCcw,
  Ruler,
} from "lucide-react";

const sizes = ["M", "L", "XL", "XXL"];

export default async function ProductPage({ params }) {
  const { slug } = await params;

  const images = [
    { id: 1, src: "/1.jpg", alt: "Black Hoodie" },
    { id: 2, src: "/2.jpg", alt: "White Hoodie" },
    { id: 3, src: "/3.jpg", alt: "Oversize Hoodie" },
    { id: 4, src: "/4.jpg", alt: "Oversize Puffer" },
    { id: 5, src: "/hero.jpg", alt: "Oversize Puffer" },
  ];

  return (
    <main
      className="min-h-screen bg-white px-4 py-8 sm:px-6 lg:py-12"
      dir="rtl"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Product Images - Slider Unchanged */}
        <section className="min-w-0">
          <Slider images={images} />
        </section>

        {/* Product Information */}
        <section className="flex min-w-0 flex-col pt-2 lg:sticky lg:top-10">
          {/* Brand */}
          <div className="mb-5 flex items-center gap-3">
            <span className="text-xs font-bold tracking-[0.3em] text-brand-green">
              M BRAND
            </span>
            <span className="h-px w-8 bg-brand-green/30" />
            <span className="text-[11px] tracking-wide text-gray-400">
              CONTEMPORARY FASHION
            </span>
          </div>

          {/* Product Title */}
          <div>
            <h1 className="text-2xl font-bold leading-relaxed tracking-tight text-[#1A1A1A] sm:text-3xl">
              Oversize Black Hoodie
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-8 text-[#777]">
              هودی اورسایز مشکی؛ ترکیبی از طراحی مینیمال، فرم آزاد و پارچه
              باکیفیت برای استایلی متمایز و روزمره.
            </p>
          </div>

          {/* Product Price */}
          <div className="mt-7 flex items-center justify-between border-y border-[#E9ECEA] py-5">
            <div>
              <span className="block text-xs text-gray-400">قیمت محصول</span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold tabular-nums text-brand-green">
                  ۲,۵۰۰,۰۰۰
                </span>
                <span className="text-xs text-gray-500">تومان</span>
              </div>
            </div>

            <span className="rounded-full bg-[#F3F5F4] px-3 py-2 text-[11px] font-medium text-brand-green">
              انتخابی برای استایل روزمره
            </span>
          </div>

          {/* Size Selection */}
          <div className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#1A1A1A]">انتخاب سایز</h2>

              <button
                type="button"
                className="flex items-center gap-1.5 text-xs text-brand-green transition hover:opacity-70"
              >
                <Ruler size={14} />
                راهنمای سایزبندی
              </button>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {sizes.map((size) => (
                <label key={size} className="cursor-pointer">
                  <input
                    type="radio"
                    name="product-size"
                    value={size}
                    className="peer sr-only"
                  />

                  <span className="flex h-12 min-w-12 items-center justify-center rounded-lg border border-[#E1E4E2] px-3 text-sm font-medium text-[#555] transition-all hover:border-brand-green peer-checked:border-brand-green peer-checked:bg-brand-green peer-checked:text-white">
                    {size}
                  </span>
                </label>
              ))}
            </div>

            <p className="mt-3 text-[11px] leading-6 text-gray-400">
              برای ثبت سفارش، سایز موردنظر خود را انتخاب کنید.
            </p>
          </div>

          {/* Add to Cart */}
          <button
            type="button"
            className="group mt-8 flex h-14 w-full items-center justify-center gap-3 rounded-lg bg-brand-green text-sm font-semibold text-white transition-all duration-300 hover:bg-[#152E2B] active:scale-[0.99]"
          >
            <ShoppingBag
              size={18}
              strokeWidth={1.8}
              className="transition-transform group-hover:-translate-x-1"
            />
            افزودن به سبد خرید
          </button>

          {/* Purchase Benefits */}
          <div className="mt-5 grid grid-cols-3 divide-x divide-x-reverse divide-[#E9ECEA] rounded-xl bg-[#F8F9F8] px-2 py-5">
            <div className="flex flex-col items-center gap-2 px-1 text-center">
              <Truck size={19} className="text-brand-green" />
              <span className="text-[10px] leading-5 text-[#666] sm:text-xs">
                ارسال به سراسر کشور
              </span>
            </div>

            <div className="flex flex-col items-center gap-2 px-1 text-center">
              <ShieldCheck size={19} className="text-brand-green" />
              <span className="text-[10px] leading-5 text-[#666] sm:text-xs">
                تضمین کیفیت محصول
              </span>
            </div>

            <div className="flex flex-col items-center gap-2 px-1 text-center">
              <RotateCcw size={19} className="text-brand-green" />
              <span className="text-[10px] leading-5 text-[#666] sm:text-xs">
                پشتیبانی سفارش
              </span>
            </div>
          </div>

          {/* Product Information Accordions */}
          <div className="mt-9 border-t border-[#E9ECEA]">
            <Accordion title="جزئیات و مشخصات محصول">
              <ul className="space-y-3 text-sm leading-7 text-[#666]">
                <li>
                  <span className="font-semibold text-[#333]">جنس پارچه:</span>{" "}
                  دورس سه‌نخ پنبه سوپر، ضخیم و مناسب فصول سرد.
                </li>

                <li>
                  <span className="font-semibold text-[#333]">فرم لباس:</span>{" "}
                  اورسایز با سرشانه افتاده (Drop Shoulder).
                </li>

                <li>
                  <span className="font-semibold text-[#333]">
                    جزئیات دوخت:
                  </span>{" "}
                  کشباف ضخیم در قسمت سرآستین و پایین لباس.
                </li>

                <li>
                  <span className="font-semibold text-[#333]">نحوه شستشو:</span>{" "}
                  شستشو با آب سرد، حداکثر ۳۰ درجه و به‌صورت پشت‌ورو.
                </li>
              </ul>
            </Accordion>

            <Accordion title="راهنمای انتخاب سایز">
              <p className="text-sm leading-8 text-[#666]">
                برای انتخاب سایز مناسب، اندازه‌های درج‌شده در جدول سایزبندی را
                با یکی از لباس‌های مشابه خود مقایسه کنید. در مدل‌های اورسایز،
                فرم آزاد لباس بخشی از طراحی محصول است.
              </p>
            </Accordion>

            <Accordion title="نحوه شستشو و نگهداری">
              <ul className="space-y-2 text-sm leading-7 text-[#666]">
                <li>از آب با دمای بالاتر از ۳۰ درجه استفاده نکنید.</li>
                <li>از مواد سفیدکننده استفاده نکنید.</li>
                <li>لباس را پشت‌ورو شستشو دهید.</li>
                <li>از خشک‌کن با حرارت بالا خودداری کنید.</li>
              </ul>
            </Accordion>
          </div>

          {/* Brand Footer */}
          <div className="mt-7 border-t border-[#E9ECEA] pt-5 text-center">
            <span className="text-[10px] font-semibold tracking-[0.35em] text-brand-green/70">
              M BRAND
            </span>
            <p className="mt-2 text-[11px] text-gray-400">
              BEYOND THE ORDINARY.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
