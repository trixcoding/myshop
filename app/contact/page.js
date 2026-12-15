import Link from "next/link";

import {
  Phone,
  Send,
  MessageCircle,
  ArrowLeft,
  Headphones,
  ShieldCheck,
  Clock3,
  Globe2,
  Truck,
  Gem,
  PackageCheck,
  BadgeCheck,
  Sparkles,
  HeartHandshake,
} from "lucide-react";

const phone = "09121111111";
const phoneLink = "tel:+989121111111";

const contacts = [
  {
    id: "telegram",
    title: "تلگرام",
    subtitle: "ارتباط مستقیم با پشتیبانی در تلگرام",
    value: phone,
    href: "https://t.me/+989121111111",
    icon: Send,
    color: "#229ED9",
    bg: "bg-[#229ED9]/10",
  },
  {
    id: "bale",
    title: "پیام‌رسان بله",
    subtitle: "ارتباط آسان از طریق پیام‌رسان بله",
    value: phone,
    href: "https://ble.ir/09121111111",
    icon: MessageCircle,
    color: "#238B69",
    bg: "bg-[#238B69]/10",
  },
];

const benefits = [
  {
    id: 1,
    title: "واردات مستقیم پوشاک",
    description:
      "تمرکز ما بر ارائه پوشاک وارداتی منتخب و دسترسی به سبک‌ها و مدل‌های خاص است.",
    icon: Globe2,
  },
  {
    id: 2,
    title: "ضمانت اصالت کالا",
    description:
      "اصالت و وارداتی بودن محصولات، بخشی از تعهد ما در ارائه هر کالا به مشتریان است.",
    icon: ShieldCheck,
  },
  {
    id: 3,
    title: "پشتیبانی ۲۴ ساعته",
    description:
      "امکان ثبت درخواست و ارتباط با مجموعه در تمام ساعات شبانه‌روز.",
    icon: Headphones,
  },
  {
    id: 4,
    title: "ارسال سریع سفارش",
    description:
      "هدف ما رساندن سفارش‌ها در کمتر از یک هفته، متناسب با مقصد و شرایط سفارش است.",
    icon: Truck,
  },
  {
    id: 5,
    title: "انتخاب محصولات خاص",
    description:
      "انتخاب محصولاتی با طراحی متمایز، کیفیت مطلوب و توجه به جزئیات.",
    icon: Gem,
  },
  {
    id: 6,
    title: "همراهی تا تحویل سفارش",
    description:
      "تعهد ما با ثبت سفارش تمام نمی‌شود؛ پیگیری و پاسخگویی بخشی از تجربه خرید شماست.",
    icon: PackageCheck,
  },
];

export default function ContactPage() {
  return (
    <main dir="rtl" className="min-h-screen bg-[var(--brand-cool-white)]">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        {/* HERO */}
        <section className="mx-auto max-w-2xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-green/15 bg-white px-4 py-2 text-[11px] font-semibold text-brand-green">
            <Headphones size={15} />
            همراه شما در M BRAND
          </div>

          <h1 className="text-3xl font-black tracking-tight text-[var(--brand-black)] sm:text-4xl">
            ارتباط با ما
          </h1>

          <p className="mt-5 text-sm leading-8 text-gray-500 sm:text-base">
            تجربه خریدی متفاوت، با اطمینان از اصالت کالا و همراهی همیشگی ما.
            برای دریافت راهنمایی، پیگیری سفارش یا پاسخ به سؤالات خود، از راه‌های
            ارتباطی زیر با ما در تماس باشید.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 text-[10px] font-semibold text-gray-500">
            <span className="flex items-center gap-1.5">
              <BadgeCheck size={14} className="text-brand-green" />
              اصالت کالا
            </span>

            <span className="h-1 w-1 rounded-full bg-gray-300" />

            <span className="flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-brand-green" />
              خرید مطمئن
            </span>

            <span className="h-1 w-1 rounded-full bg-gray-300" />

            <span className="flex items-center gap-1.5">
              <HeartHandshake size={14} className="text-brand-green" />
              پشتیبانی مشتریان
            </span>
          </div>
        </section>

        {/* CONTACT METHODS */}
        <section className="mx-auto mt-14 max-w-3xl">
          <div className="mb-5">
            <h2 className="text-base font-bold text-[var(--brand-black)]">
              راه‌های ارتباطی
            </h2>

            <p className="mt-2 text-xs text-gray-500">
              راه ارتباطی موردنظر خود را انتخاب کنید.
            </p>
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
                  className="group block rounded-2xl border border-[#E9ECEA] bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-brand-green/30 hover:shadow-xl hover:shadow-black/5 focus-visible:outline-2 focus-visible:outline-brand-green"
                >
                  <div className="flex items-start justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${contact.bg}`}
                      style={{ color: contact.color }}
                    >
                      <Icon size={23} />
                    </div>

                    <span className="text-[10px] font-semibold tracking-widest text-gray-400">
                      M BRAND
                    </span>
                  </div>

                  <h3 className="mt-5 text-base font-bold text-[var(--brand-black)]">
                    {contact.title}
                  </h3>

                  <p className="mt-2 text-xs leading-6 text-gray-500">
                    {contact.subtitle}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E9ECEA] pt-4">
                    <span
                      dir="ltr"
                      className="text-sm font-semibold text-[var(--brand-black)]"
                    >
                      {contact.value}
                    </span>

                    <span className="flex items-center gap-1 text-xs font-bold text-brand-green transition-all group-hover:gap-2">
                      ارتباط با ما
                      <ArrowLeft size={14} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* PHONE */}
          <Link
            href={phoneLink}
            className="group mt-4 block rounded-2xl border border-brand-green/20 bg-brand-green p-5 text-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-green/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green sm:p-7"
          >
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                  <Phone size={23} />
                </div>

                <h3 className="mt-5 text-base font-bold">
                  تماس مستقیم با M BRAND
                </h3>

                <p className="mt-2 text-xs leading-6 text-white/65">
                  برای ارتباط مستقیم و دریافت راهنمایی با ما تماس بگیرید.
                </p>

                <p dir="ltr" className="mt-4 text-xl font-bold tracking-wider">
                  {phone}
                </p>
              </div>

              <span className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-bold text-brand-green transition group-hover:bg-gray-100">
                تماس با ما
                <Phone size={16} />
              </span>
            </div>
          </Link>
        </section>

        {/* BRAND STORY */}
        <section className="mt-20">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-[10px] font-bold tracking-[0.35em] text-brand-green">
              OUR PHILOSOPHY
            </span>

            <h2 className="mt-4 text-2xl font-black leading-relaxed text-[var(--brand-black)] sm:text-3xl">
              ما فقط لباس انتخاب نمی‌کنیم؛
              <span className="text-brand-green">
                {" "}
                نگاه متفاوتی به انتخاب داریم.
              </span>
            </h2>

            <p className="mt-5 text-sm leading-8 text-gray-500">
              M BRAND با تمرکز بر عرضه پوشاک وارداتی و محصولات منتخب شکل گرفته
              است. باور ما این است که خرید لباس فقط تهیه یک محصول نیست؛ بلکه
              انتخاب کیفیت، اصالت و سبکی است که شخصیت شما را منعکس می‌کند.
            </p>

            <p className="mt-3 text-sm leading-8 text-gray-500">
              به همین دلیل، در کنار انتخاب محصولات، به اصالت کالا، تجربه خرید
              آسان، ارسال سفارش و پشتیبانی مشتریان اهمیت می‌دهیم. هدف ما ایجاد
              رابطه‌ای ماندگار بر پایه اعتماد است؛ رابطه‌ای که بعد از دریافت
              سفارش نیز ادامه پیدا می‌کند.
            </p>
          </div>

          {/* Brand Signature */}
          <div className="mt-9 flex justify-center">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-brand-green/30" />
              <span className="text-xs font-bold tracking-[0.4em] text-brand-green">
                M BRAND
              </span>
              <span className="h-px w-10 bg-brand-green/30" />
            </div>
          </div>
        </section>

        {/* BENEFITS */}
        <section className="mt-20">
          <div className="mb-8 text-center">
            <span className="text-[10px] font-bold tracking-[0.3em] text-brand-green">
              WHY M BRAND
            </span>

            <h2 className="mt-3 text-xl font-black text-[var(--brand-black)] sm:text-2xl">
              تعهداتی فراتر از یک خرید
            </h2>

            <p className="mt-3 text-xs leading-7 text-gray-500">
              آنچه تجربه خرید از M BRAND را شکل می‌دهد.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div
                  key={benefit.id}
                  className="group rounded-2xl border border-[#E9ECEA] bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-brand-green/25 hover:shadow-lg hover:shadow-black/5"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-green/10 text-brand-green transition group-hover:bg-brand-green group-hover:text-white">
                    <Icon size={21} strokeWidth={1.7} />
                  </div>

                  <h3 className="mt-5 text-sm font-bold text-[var(--brand-black)]">
                    {benefit.title}
                  </h3>

                  <p className="mt-2 text-xs leading-7 text-gray-500">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* TRUST MESSAGE */}
        <section className="mt-16 overflow-hidden rounded-2xl border border-brand-green/15 bg-white p-6 text-center sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-green/10 text-brand-green">
            <Sparkles size={22} />
          </div>

          <h2 className="mt-5 text-lg font-black text-[var(--brand-black)] sm:text-xl">
            اعتماد شما، ارزشمندترین سرمایه ماست.
          </h2>

          <p className="mx-auto mt-3 max-w-lg text-xs leading-8 text-gray-500">
            از اولین انتخاب تا لحظه دریافت سفارش، تلاش می‌کنیم تجربه‌ای شایسته
            اعتماد شما رقم بزنیم. از اینکه M BRAND را برای انتخاب خود همراهی
            می‌کنید، سپاسگزاریم.
          </p>

          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-green px-6 py-3 text-xs font-bold text-white transition hover:bg-brand-green/90"
          >
            مشاهده محصولات
            <ArrowLeft size={15} />
          </Link>
        </section>

        {/* FOOTER */}
        <footer className="mt-14 text-center">
          <span className="text-sm font-black tracking-[0.4em] text-brand-green">
            M BRAND
          </span>

          <p className="mt-3 text-[10px] text-gray-400">
            اصالت در انتخاب، اعتماد در همراهی
          </p>
        </footer>
      </div>
    </main>
  );
}
