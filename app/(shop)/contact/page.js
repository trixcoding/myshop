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
} from "lucide-react";

const phone = "09130504267";
const phoneLink = "tel:+989130504267";

const contacts = [
  {
    id: "telegram",
    title: "تلگرام",
    subtitle: "پاسخگویی سریع، مشاوره سایز و پیگیری سفارش در تلگرام",
    value: phone,
    href: "https://t.me/+989130504267",
    icon: Send,
    color: "#229ED9",
    bg: "bg-[#229ED9]/10",
  },
  {
    id: "bale",
    title: "پیام‌رسان بله",
    subtitle: "ارتباط آسان و مستقیم با تیم پشتیبانی در بله",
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
    title: "آنالیز و انتخاب مستقیم در چین",
    description:
      "تیم متخصص ما در میان صدها مدل، بهترین پوشاک را از نظر پارچه، قواره و ترند در چین آنالیز و انتخاب می‌کند.",
    icon: Globe2,
  },
  {
    id: 2,
    title: "کنترل کیفیت با استاندارد جهانی",
    description:
      "تمام آیتم‌ها پیش از واردات، بر اساس معیار دوخت، فینیشینگ و متریال برندهای مطرح جهانی بررسی می‌شوند.",
    icon: ScanSearch,
  },
  {
    id: 3,
    title: "ضمانت کیفیت و اصالت انتخاب",
    description:
      "هر لباسی که در MONOWEAR می‌بینید، نتیجه فیلتر دقیق تیم کنترل کیفیت ما پیش از رسیدن به دست شماست.",
    icon: ShieldCheck,
  },
  {
    id: 4,
    title: "پشتیبانی و مشاوره استایل",
    description:
      "قبل از خرید برای انتخاب دقیق سایز و قواره، و بعد از خرید تا لحظه تحویل، در کنار شما هستیم.",
    icon: Headphones,
  },
  {
    id: 5,
    title: "ارسال منظم و مطمئن",
    description:
      "بسته‌بندی دقیق و ارسال سریع سفارش‌ها به سراسر کشور متناسب با مقصد شما.",
    icon: Truck,
  },
  {
    id: 6,
    title: "کالکشن محدود و متمایز",
    description:
      "به‌جای تنوع انبوه و بی‌کیفیت، فقط مدل‌هایی وارد می‌شوند که ارزش ماندن در کمد شما را داشته باشند.",
    icon: Gem,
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
      <circle cx="415" cy="48" r="5" className="fill-brand-burgundy" />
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

          <p
            dir="ltr"
            className="mb-4 text-[10px] font-medium tracking-[0.38em] text-[#8B918E]"
          >
            CONTACT & PHILOSOPHY
          </p>

          <h1 className="text-3xl font-medium tracking-tight text-[#1A1A1A] sm:text-4xl">
            ارتباط با پشتیبانی
          </h1>

          <p className="mt-5 text-sm leading-8 text-[#646362]">
            برای دریافت مشاوره تخصصی درباره سایز و قواره، پیگیری سفارش یا طرح
            هرگونه سؤال، تیم پشتیبانی{" "}
            <span dir="ltr" className="font-semibold text-[#1E413C]">
              MONOWEAR
            </span>{" "}
            از طریق راه‌های زیر مستقیم در کنار شماست.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-4 text-[11px] font-medium text-[#646362]">
            <span className="flex items-center gap-1.5">
              <BadgeCheck size={14} className="text-[#1E413C]" />
              انتخاب و واردات مستقیم
            </span>

            <span className="h-1 w-1 rounded-full bg-[#D0D5D2]" />

            <span className="flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-[#1E413C]" />
              بررسی تخصصی کیفیت
            </span>

            <span className="h-1 w-1 rounded-full bg-[#D0D5D2]" />

            <span className="flex items-center gap-1.5">
              <HeartHandshake size={14} className="text-[#1E413C]" />
              همراهی تا تحویل
            </span>
          </div>
        </section>

        {/* CONTACT METHODS */}
        <section className="mx-auto mt-14 max-w-3xl">
          <div className="mb-5 flex items-end justify-between border-b border-[#E9ECEA] pb-3">
            <div>
              <h2 className="text-base font-medium text-[#1A1A1A]">
                راه‌های ارتباطی
              </h2>
              <p className="mt-1 text-xs text-[#858A87]">
                سریع‌ترین مسیر برای گفتگو با تیم ما را انتخاب کنید.
              </p>
            </div>
            <span
              dir="ltr"
              className="hidden text-[9px] tracking-[0.25em] text-[#999E9B] sm:inline"
            >
              DIRECT SUPPORT
            </span>
          </div>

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
                  <div className="flex items-start justify-between">
                    <div
                      className={`flex size-11 items-center justify-center ${contact.bg}`}
                      style={{ color: contact.color }}
                    >
                      <Icon size={20} strokeWidth={1.7} />
                    </div>

                    <span
                      dir="ltr"
                      className="text-[9px] font-medium tracking-[0.25em] text-[#999E9B]"
                    >
                      MONOWEAR
                    </span>
                  </div>

                  <h3 className="mt-5 text-base font-medium text-[#1A1A1A]">
                    {contact.title}
                  </h3>

                  <p className="mt-2 text-xs leading-6 text-[#646362]">
                    {contact.subtitle}
                  </p>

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
            className="group mt-4 block border border-[#1E413C] bg-[#1E413C] p-6 text-white transition duration-300 hover:bg-[#152E2B] sm:p-8"
          >
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <div className="flex size-11 items-center justify-center border border-white/20 bg-white/10">
                  <Phone size={20} strokeWidth={1.7} />
                </div>

                <h3 className="mt-5 text-base font-medium">
                  تماس مستقیم با MONOWEAR
                </h3>

                <p className="mt-2 text-xs leading-6 text-white/70">
                  اگر ترجیح می‌دهید مستقیم صحبت کنید، با شماره زیر در تماس
                  باشید.
                </p>

                <p
                  dir="ltr"
                  className="mt-4 inline-block font-mono text-xl font-semibold tracking-[0.12em] text-brand-warm-cream sm:text-2xl"
                >
                  {phone}
                </p>
              </div>

              <span className="inline-flex items-center justify-center gap-2 bg-brand-warm-cream px-6 py-3 text-xs font-semibold text-[#1E413C] transition group-hover:bg-white">
                برقراری تماس
                <Phone size={15} />
              </span>
            </div>
          </Link>
        </section>

        {/* BRAND STORY & SOURCING PROCESS */}
        <section className="mx-auto mt-20 max-w-3xl border-y border-[#E9ECEA] py-16 text-center">
          <span
            dir="ltr"
            className="text-[10px] font-medium tracking-[0.38em] text-[#1E413C]"
          >
            OUR PROCESS & PHILOSOPHY
          </span>

          <h2 className="mt-4 text-2xl font-medium leading-relaxed text-[#1A1A1A] sm:text-3xl">
            انتخاب از میان بهترین‌ها؛
            <span className="text-[#1E413C]"> با معیار برندهای جهانی.</span>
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

          {/* 3-Step Sourcing Strip */}
          <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[#E9ECEA] pt-8 sm:grid-cols-3">
            <div>
              <span
                dir="ltr"
                className="text-[10px] tracking-[0.25em] text-brand-burgundy"
              >
                STEP 01
              </span>
              <p className="mt-1 text-xs font-semibold text-[#1A1A1A]">
                آنالیز و انتخاب در چین
              </p>
            </div>
            <div>
              <span
                dir="ltr"
                className="text-[10px] tracking-[0.25em] text-brand-burgundy"
              >
                STEP 02
              </span>
              <p className="mt-1 text-xs font-semibold text-[#1A1A1A]">
                چک تخصصی طبق معیار برندها
              </p>
            </div>
            <div>
              <span
                dir="ltr"
                className="text-[10px] tracking-[0.25em] text-brand-burgundy"
              >
                STEP 03
              </span>
              <p className="mt-1 text-xs font-semibold text-[#1A1A1A]">
                واردات مستقیم و تحویل مطمئن
              </p>
            </div>
          </div>
        </section>

        {/* BENEFITS */}
        <section className="mt-20">
          <div className="mb-10 text-center">
            <span
              dir="ltr"
              className="text-[10px] font-medium tracking-[0.35em] text-[#1E413C]"
            >
              WHY MONOWEAR
            </span>

            <h2 className="mt-3 text-xl font-medium text-[#1A1A1A] sm:text-2xl">
              تعهداتی فراتر از یک خرید
            </h2>

            <p className="mt-2.5 text-xs leading-7 text-[#858A87]">
              استانداردهایی که هر انتخاب در MONOWEAR بر پایه آن‌ها شکل می‌گیرد.
            </p>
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

          <h2 className="mt-5 text-lg font-medium text-[#1A1A1A] sm:text-xl">
            اعتماد شما، ارزشمندترین سرمایه ماست.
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

        {/* FOOTER */}
        <footer className="mt-16 flex flex-col items-center text-center">
          <MonowearLogo className="h-4 text-[#1E413C]/70" />
          <p
            dir="ltr"
            className="mt-3 text-[9px] tracking-[0.35em] text-[#8B918E]"
          >
            BEYOND THE ORDINARY · EST. 2026
          </p>
        </footer>
      </div>
    </main>
  );
}
