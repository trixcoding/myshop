import Link from "next/link";
import {
  Phone,
  Send,
  MessageCircle,
  ArrowLeft,
  Headphones,
  ShieldCheck,
  Globe2,
  Truck,
  Gem,
  PackageCheck,
  BadgeCheck,
  HeartHandshake,
  ScanSearch,
  Eye,
} from "lucide-react";

const phone = "09130504267";
const phoneLink = "tel:+989130504267";

const contacts = [
  {
    id: "telegram",
    title: "تلگرام",
    value: phone,
    href: "https://t.me/+989130504267",
    icon: Send,
    color: "#229ED9",
    bg: "bg-[#229ED9]/10",
  },
  {
    id: "bale",
    title: "پیام‌رسان بله",
    value: phone,
    href: "https://ble.ir/09130504267",
    icon: MessageCircle,
    color: "#1E413C",
    bg: "bg-[#1E413C]/10",
  },
];
const benefits = [
  {
    id: 1,
    title: "انتخاب مستقیم و دقیق",
    description:
      "از میان صدها مدل، فقط گزینه‌هایی انتخاب می‌شوند که از نظر جنس پارچه، فرم و هماهنگی با ترندها در سطح انتظار ما باشند.",
    icon: Globe2,
  },
  {
    id: 2,
    title: "کیفیت در تراز جهانی",
    description:
      "پیش از ثبت سفارش نهایی، دوخت و متریال هر آیتم با معیارهای برندهای مطرح سنجیده می‌شود.",
    icon: ScanSearch,
  },
  {
    id: 3,
    title: "فیلتر پیش از عرضه",
    description:
      "هیچ آیتمی بدون عبور از بررسی‌های مرحله‌به‌مرحله وارد monowear نمی‌شود؛ اصالت و سلامت کار پیش از ارسال تضمین می‌شود.",
    icon: ShieldCheck,
  },
  {
    id: 4,
    title: "ارسال منظم و بی‌نقص",
    description:
      "سفارش‌ها با بسته‌بندی متناسب با پوشاک، کاملاً سالم و با زمان‌بندی مشخص به سراسر کشور ارسال می‌شوند.",
    icon: Truck,
  },
  {
    id: 5,
    title: "کالکشن محدود و ماندگار",
    description:
      "به‌جای شلوغی و تکرار، تمرکز روی آیتم‌هایی است که در کمد شما جایگاه ثابت و همیشگی پیدا می‌کنند.",
    icon: Gem,
  },
  {
    id: 6,
    title: "جزئیات دقیق، بدون فیلتر",
    description:
      "رنگ، بافت پارچه و جزئیات هر مدل بدون اغراق نمایش داده می‌شوند تا عیناً همان چیزی را که می‌بینید تحویل بگیرید.",
    icon: Eye,
  },
];

function MonowearLogo({ className = "h-5 sm:h-6" }) {
  return (
    <svg
      viewBox="0 0 434 68"
      className={`${className} w-auto select-none`}
      fill="none"
      role="img"
      aria-label="MONOWEAR"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M12 52V16L27 38L42 16V52"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="74"
        cy="34"
        r="17.5"
        stroke="currentColor"
        strokeWidth="6.5"
      />
      <path
        d="M109 52V16L137 52V16"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="171"
        cy="34"
        r="17.5"
        stroke="currentColor"
        strokeWidth="6.5"
      />
      <path
        d="M205 16L216 52L229 28L242 52L253 16"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M295 16H271V52H295M271 34H290"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M313 52L330 16L347 52M320 39H340"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M365 52V16H382C389 16 394 20.5 394 26.5C394 32.5 389 37 382 37H365M380 37L395 52"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ContactPage() {
  return (
    <main dir="rtl" className="min-h-screen bg-[#FAFBFA] text-[#1A1A1A]">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-7 sm:py-16 lg:px-10">
        {/* HERO */}
        <section className="mx-auto max-w-2xl text-center">
          <div className="mb-6 flex justify-center text-[#1E413C]">
            <MonowearLogo className="h-5 sm:h-6" />
          </div>

          <p className="mt-5 text-sm leading-8 text-[#646362]">
            تیم پشتیبانی{" "}
            <span className="font-semibold text-brand-green">ما</span> از طریق
            راه‌های زیر به‌صورت مستقیم در تمامی مراحل خرید در کنار شماست؛ با{" "}
            <span className="font-medium text-[#1E413C]">
              بررسی تخصصی کیفیت
            </span>
            .
          </p>

          <p className="mt-2 text-xs leading-7 text-[#7A7F7C]">
            انتخابی مطمئن و شفاف، از لحظه بررسی تا تحویل نهایی.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-4 text-[11px] font-medium text-[#646362]">
            <span className="flex items-center gap-1.5 text-[#1E413C]">
              <ShieldCheck size={14} className="text-brand-burgundy" />
              بررسی تخصصی کیفیت
            </span>

            <span className="flex items-center gap-1.5 text-[#1E413C]">
              <BadgeCheck size={14} className="text-brand-burgundy" />
              واردات مستقیم
            </span>

            <span className="flex items-center gap-1.5 text-[#1E413C]">
              <HeartHandshake size={14} className="text-brand-burgundy" />
              همراهی در مسیر خرید و تحویل مطمئن
            </span>
          </div>
        </section>

        {/* CONTACT METHODS */}
        <section className="mx-auto mt-14 max-w-3xl">
          <div className="grid gap-4 sm:grid-cols-2">
            {contacts.map((contact) => {
              const Icon = contact.icon;

              return (
                <Link
                  key={contact.id}
                  href={contact.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block border border-[#E9ECEA] bg-white p-6 transition duration-300 hover:border-[#1E413C]/40 hover:shadow-lg hover:shadow-black/[0.03]"
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`flex size-11 shrink-0 items-center justify-center ${contact.bg}`}
                      style={{ color: contact.color }}
                    >
                      <Icon size={20} strokeWidth={1.7} />
                    </div>

                    <h3 className="text-base font-medium text-[#1A1A1A]">
                      {contact.title}
                    </h3>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E9ECEA] pt-4">
                    <span
                      dir="ltr"
                      className="font-mono text-sm font-semibold tracking-wider text-[#1A1A1A]"
                    >
                      {contact.value}
                    </span>

                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E413C] transition-all group-hover:gap-2.5">
                      ارسال پیام
                      <ArrowLeft size={14} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* DIRECT PHONE */}
          <Link
            href={phoneLink}
            className="group mt-4 block border border-[#E9ECEA] bg-white p-6 transition duration-300 hover:border-brand-burgundy/40 hover:shadow-lg hover:shadow-black/[0.03]"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="flex size-11 shrink-0 items-center justify-center bg-brand-burgundy/10 text-brand-burgundy">
                  <Phone size={20} strokeWidth={1.7} />
                </div>

                <h3 className="text-base font-medium text-[#1A1A1A]">
                  تماس مستقیم با پشتیبانی
                </h3>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E9ECEA] bg-[#F3F5F4] px-3 py-1 text-[11px] text-[#646362]">
                <span className="size-1.5 rounded-full bg-brand-burgundy" />
                <span>شنبه تا چهارشنبه</span>
                <span className="text-[#C4C7CE]">•</span>
                <span className="tabular-nums text-[#1A1A1A]">
                  ۰۹:۰۰ الی ۲۱:۰۰
                </span>
              </span>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#E9ECEA] pt-4">
              <span
                dir="ltr"
                className="font-mono text-sm font-semibold tracking-wider text-[#1A1A1A]"
              >
                {phone}
              </span>

              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-burgundy transition-all group-hover:gap-2.5">
                برقراری تماس
                <ArrowLeft size={14} />
              </span>
            </div>
          </Link>
        </section>

        {/* BRAND STORY & SOURCING PROCESS */}
        <section className="mx-auto mt-20 max-w-3xl border-y border-[#E9ECEA] py-16 text-center">
          <h2 className="mt-4 flex flex-wrap items-center justify-center gap-2.5 text-2xl font-medium leading-relaxed text-[#1A1A1A] sm:text-3xl">
            <span
              className="h-px w-6 bg-brand-burgundy/50 sm:w-8"
              aria-hidden="true"
            />
            <span>انتخاب از میان شناخته شده ترین ها</span>
            <span
              className="h-px w-6 bg-brand-burgundy/50 sm:w-8"
              aria-hidden="true"
            />
          </h2>

          <p className="mt-6 text-sm leading-8 text-[#646362]">
            در{" "}
            <span dir="ltr" className="font-semibold text-[#1E413C]">
              MONOWEAR
            </span>{" "}
            هر محصول پیش از آن‌که وارد فروشگاه شود، یک مسیر تخصصی را طی می‌کند.
            تیم ما بهترین پوشاک را در چین به‌صورت مستقیم آنالیز و انتخاب می‌کند
            و از نظر جنس پارچه، دوخت، فینیشینگ و قواره، دقیقاً بر اساس استاندارد
            برندهای مطرح جهانی بررسی می‌کند و سپس وارد کشور می‌شود.
          </p>

          <p className="mt-4 text-sm leading-8 text-[#646362]">
            هدف ما عرضه انبوه و تکراری نیست؛ بلکه ساختن یک انتخاب مطمئن، خاص و
            ماندگار است—جایی که کیفیت را نه فقط در عکس، بلکه از اولین لحظه لمس
            پارچه احساس کنید.
          </p>
        </section>

        {/* BENEFITS */}
        <section className="mt-20">
          <div className="mb-10 text-center">
            <h2 className="mt-3 flex flex-wrap items-center justify-center gap-2.5 text-xl font-medium tracking-tight text-[#1A1A1A] sm:text-2xl">
              <span
                className="h-px w-6 bg-brand-burgundy/50 sm:w-8"
                aria-hidden="true"
              />
              <span>استانداردهایی فراتر از معمول, به سبک</span>
              <MonowearLogo className="h-4 text-[#1E413C] sm:h-5" />
              <span
                className="h-px w-6 bg-brand-burgundy/50 sm:w-8"
                aria-hidden="true"
              />
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div
                  key={benefit.id}
                  className="group border border-[#E9ECEA] bg-white p-6 transition duration-300 hover:border-[#1E413C]/30"
                >
                  <div className="flex size-11 items-center justify-center bg-[#F3F5F4] text-[#1E413C] transition group-hover:bg-[#1E413C] group-hover:text-white">
                    <Icon size={20} strokeWidth={1.6} />
                  </div>

                  <h3 className="mt-5 text-sm font-semibold text-[#1A1A1A]">
                    {benefit.title}
                  </h3>

                  <p className="mt-2 text-xs leading-7 text-[#646362]">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* TRUST CTA */}
        <section className="mt-16 border border-[#E9ECEA] bg-white px-6 py-12 text-center sm:px-10">
          <div className="mx-auto flex size-12 items-center justify-center bg-[#F3F5F4] text-[#1E413C]">
            <PackageCheck size={22} strokeWidth={1.6} />
          </div>

          <h2 className="mt-5 flex flex-wrap items-center justify-center gap-2.5 text-lg font-medium text-[#1A1A1A] sm:text-xl">
            <span
              className="h-px w-6 bg-brand-burgundy/50 sm:w-8"
              aria-hidden="true"
            />
            <span>اعتماد شما، ارزشمندترین سرمایه ماست.</span>
            <span
              className="h-px w-6 bg-brand-burgundy/50 sm:w-8"
              aria-hidden="true"
            />
          </h2>

          <p className="mx-auto mt-3 max-w-lg text-xs leading-8 text-[#646362]">
            از لحظه انتخاب مدل در چین تا رسیدن سفارش به دست شما، کیفیت و رضایت
            شما اولویت اصلی{" "}
            <span dir="ltr" className="font-semibold text-[#1E413C]">
              MONOWEAR
            </span>{" "}
            است.
          </p>

          <Link
            href="/products"
            className="mt-7 inline-flex items-center gap-2 bg-[#1E413C] px-7 py-3 text-xs font-medium text-white transition hover:bg-[#152E2B]"
          >
            مشاهده کالکشن محصولات
            <ArrowLeft size={15} />
          </Link>
        </section>
      </div>
    </main>
  );
}
