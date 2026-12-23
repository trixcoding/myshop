import { Suspense } from "react";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

import { sql } from "@/neon";

import Slider from "./Slider";
import Accordion from "./Accordion";
import ProductPurchase from "./ProductPurchase";
import ShareProduct from "./ShareProduct";

import {
  Truck,
  ShieldCheck,
  RotateCcw,
  ChevronLeft,
  Droplets,
  Thermometer,
  Wind,
  Sparkles,
  CheckCircle2,
  Ban,
  Info,
} from "lucide-react";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://monowear.ir";

const formatPrice = (price) =>
  new Intl.NumberFormat("fa-IR").format(Number(price || 0));

const GENDER_LABELS = {
  men: "مردانه",
  women: "زنانه",
  unisex: "یونیسکس",
};

const FIT_LABELS = {
  oversize: "اورسایز",
  oversized: "اورسایز",
  boxy: "باکسی",
  baggy: "بگی",
  relaxed: "راحت",
  loose: "آزاد",
  regular: "معمولی",
  slim: "جذب",
  "slim fit": "جذب",
  skinny: "اسکینی",
  straight: "راسته",
  wide: "واید",
  "wide leg": "واید",
  cropped: "کراپ",
  crop: "کراپ",
  bootcut: "بوت‌کات",
  flare: "دمپا گشاد",
  mom: "مام‌فیت",
  "mom fit": "مام‌فیت",
  boyfriend: "بوی‌فرند",
  tailored: "فیت رسمی",
};

const CARE_META = {
  washingmethod: {
    label: "روش شستشو",
    icon: Droplets,
    order: 1,
    type: "grid",
  },
  washingtemperature: {
    label: "دمای آب",
    icon: Thermometer,
    order: 2,
    type: "grid",
  },
  dryingmethod: {
    label: "روش خشک‌کردن",
    icon: Wind,
    order: 3,
    type: "grid",
  },
  ironingmethod: {
    label: "روش اتوکشی",
    icon: Sparkles,
    order: 4,
    type: "grid",
  },
  caredos: {
    label: "توصیه‌های نگهداری",
    icon: CheckCircle2,
    order: 5,
    type: "note",
    tone: "text-[#1E413C] bg-[#F3F5F4]/80 border-[#E3EAE7]",
  },
  caredonts: {
    label: "موارد منع نگهداری",
    icon: Ban,
    order: 6,
    type: "note",
    tone: "text-[#5B202A] bg-[#5B202A]/[0.03] border-[#5B202A]/15",
  },
  carenotes: {
    label: "توضیحات تکمیلی",
    icon: Info,
    order: 7,
    type: "note",
    tone: "text-[#4A4E4C] bg-[#FAFBFA] border-[#E9ECEA]",
  },
  wash: { label: "شستشو", icon: Droplets, order: 1, type: "grid" },
  washing: { label: "شستشو", icon: Droplets, order: 1, type: "grid" },
  temperature: { label: "دمای آب", icon: Thermometer, order: 2, type: "grid" },
  temp: { label: "دمای آب", icon: Thermometer, order: 2, type: "grid" },
  dry: { label: "خشک‌کردن", icon: Wind, order: 3, type: "grid" },
  drying: { label: "خشک‌کردن", icon: Wind, order: 3, type: "grid" },
  iron: { label: "اتوکشی", icon: Sparkles, order: 4, type: "grid" },
  ironing: { label: "اتوکشی", icon: Sparkles, order: 4, type: "grid" },
  bleach: {
    label: "سفیدکننده",
    icon: Ban,
    order: 6,
    type: "note",
    tone: "text-[#5B202A] bg-[#5B202A]/[0.03] border-[#5B202A]/15",
  },
  bleaching: {
    label: "سفیدکننده",
    icon: Ban,
    order: 6,
    type: "note",
    tone: "text-[#5B202A] bg-[#5B202A]/[0.03] border-[#5B202A]/15",
  },
  notes: {
    label: "توضیحات تکمیلی",
    icon: Info,
    order: 7,
    type: "note",
    tone: "text-[#4A4E4C] bg-[#FAFBFA] border-[#E9ECEA]",
  },
  note: {
    label: "توضیحات",
    icon: Info,
    order: 7,
    type: "note",
    tone: "text-[#4A4E4C] bg-[#FAFBFA] border-[#E9ECEA]",
  },
};

const CARE_VALUE_LABELS = {
  "no-wash": "شسته نشود",
  no_wash: "شسته نشود",
  "no wash": "شسته نشود",
  machine: "با ماشین لباسشویی",
  hand: "با دست",
  "dry-clean": "فقط خشکشویی",
  dry_clean: "فقط خشکشویی",
  "dry clean": "فقط خشکشویی",
  "machine wash cold": "ماشین لباسشویی (آب سرد)",
  "machine wash warm": "ماشین لباسشویی (آب ولرم)",
  "hand wash": "شستشو با دست",
  "hand wash only": "فقط با دست شسته شود",

  cold: "سرد (حداکثر ۳۰°)",
  warm: "ولرم (۴۰°)",
  hot: "داغ",
  30: "۳۰ درجه سانتی‌گراد",
  40: "۴۰ درجه سانتی‌گراد",

  tumble: "خشک‌کن ماشین",
  "tumble-dry": "خشک‌کن ماشین",
  "tumble dry low": "خشک‌کن با دمای پایین",
  "do not tumble dry": "از خشک‌کن استفاده نشود",
  flat: "روی سطح صاف خشک شود",
  "dry flat": "روی سطح صاف خشک شود",
  hang: "آویزان در هوای آزاد",
  "hang dry": "آویزان در هوای آزاد",
  "line dry": "روی بند خشک شود",
  shade: "در سایه خشک شود",

  low: "دمای پایین",
  medium: "دمای متوسط",
  high: "دمای بالا",
  none: "اتو نشود",
  "no-iron": "اتو نشود",
  "do not iron": "اتو نشود",
  "no iron": "اتو نشود",
  "iron low": "اتوکشی با دمای پایین",
  "low iron": "اتوکشی با دمای پایین",
  steam: "اتوی بخار",

  "do not bleach": "از سفیدکننده استفاده نشود",
  "no bleach": "از سفیدکننده استفاده نشود",
  "dry clean only": "فقط خشکشویی شود",
  "do not dry clean": "خشکشویی نشود",
};

function translateCareValue(value) {
  if (value === null || value === undefined || value === "") return "";
  if (typeof value === "boolean") return value ? "بله" : "خیر";
  const str = String(value).trim();
  const normalized = str.toLowerCase().replace(/\s+/g, " ");
  return CARE_VALUE_LABELS[normalized] || str;
}

function getPersianFit(fit) {
  if (!fit) return "";
  const normalized = String(fit).trim().toLowerCase().replace(/[-_]+/g, " ");
  return FIT_LABELS[normalized] || fit;
}

function parseCareInstructions(raw) {
  if (!raw) return { gridItems: [], noteItems: [] };

  let data = raw;
  if (typeof raw === "string") {
    try {
      data = JSON.parse(raw);
    } catch {
      const value = translateCareValue(raw);
      return {
        gridItems: [],
        noteItems: value
          ? [
              {
                key: "note",
                label: "توضیحات نگهداری",
                value,
                icon: Info,
                order: 7,
                tone: "text-[#4A4E4C] bg-[#FAFBFA] border-[#E9ECEA]",
              },
            ]
          : [],
      };
    }
  }

  let entries = [];

  if (Array.isArray(data)) {
    entries = data
      .filter(Boolean)
      .map((item, idx) => {
        if (typeof item === "string") {
          return {
            key: `item-${idx}`,
            label: null,
            value: translateCareValue(item),
            icon: CheckCircle2,
            order: 5,
            type: "note",
            tone: "text-[#1E413C] bg-[#F3F5F4]/80 border-[#E3EAE7]",
          };
        }
        if (typeof item === "object") {
          const rawKey = String(
            item.label || item.title || item.key || "",
          ).toLowerCase();
          const meta = CARE_META[rawKey] || {
            label: item.label || item.title || item.key || null,
            icon: Info,
            order: 7,
            type: "note",
            tone: "text-[#4A4E4C] bg-[#FAFBFA] border-[#E9ECEA]",
          };
          const value = translateCareValue(
            item.value || item.text || item.description || "",
          );
          return value ? { key: `${rawKey}-${idx}`, ...meta, value } : null;
        }
        return null;
      })
      .filter(Boolean);
  } else if (typeof data === "object") {
    entries = Object.entries(data)
      .map(([rawKey, val]) => {
        const value = translateCareValue(val);
        if (!value) return null;
        const meta = CARE_META[rawKey.toLowerCase()] || {
          label: rawKey,
          icon: Info,
          order: 8,
          type: "note",
          tone: "text-[#4A4E4C] bg-[#FAFBFA] border-[#E9ECEA]",
        };
        return { key: rawKey, ...meta, value };
      })
      .filter(Boolean)
      .sort((a, b) => a.order - b.order);
  }

  return {
    gridItems: entries.filter((e) => e.type === "grid"),
    noteItems: entries.filter((e) => e.type === "note"),
  };
}

// ==========================================
// Dynamic SEO & Social Media Metadata
// ==========================================

export async function generateMetadata({ params }) {
  const { slug } = await params;

  const [product] = await sql`
    SELECT
      p.id,
      p.slug,
      p.name,
      p.description,
      p.about,
      p.price,
      b.name AS brand_name,
      c.name AS category_name,
      (
        SELECT pi.url
        FROM product_images pi
        WHERE pi.product_id = p.id
          AND pi.url IS NOT NULL
          AND TRIM(pi.url) <> ''
        ORDER BY pi.is_primary DESC, pi.position ASC, pi.id ASC
        LIMIT 1
      ) AS image_url
    FROM products p
    LEFT JOIN brands b ON b.id = p.brand_id
    LEFT JOIN categories c ON c.id = p.category_id
    WHERE p.slug = ${slug}
      AND p.is_active = TRUE
    LIMIT 1
  `;

  if (!product) {
    return {
      title: "محصول یافت نشد | MONOWEAR",
      robots: { index: false, follow: false },
    };
  }

  const productUrl = `${SITE_URL}/products/${product.slug}`;
  const formattedPrice = `${formatPrice(product.price)} تومان`;

  const title = `${product.name} | ${product.brand_name || "MONOWEAR"}`;
  const rawDescription =
    product.description ||
    product.about ||
    `خرید آنلاین ${product.name}${product.category_name ? ` در دسته‌بندی ${product.category_name}` : ""} با قیمت ${formattedPrice} از فروشگاه MONOWEAR.`;
  const description =
    rawDescription.length > 160
      ? `${rawDescription.slice(0, 157)}...`
      : rawDescription;

  const images = product.image_url
    ? [
        {
          url: product.image_url,
          width: 800,
          height: 1067,
          alt: product.name,
        },
      ]
    : [];

  return {
    title,
    description,
    keywords: [
      product.name,
      product.brand_name,
      product.category_name,
      "MONOWEAR",
      "خرید اینترنتی لباس",
    ].filter(Boolean),
    alternates: {
      canonical: productUrl,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      type: "website",
      locale: "fa_IR",
      url: productUrl,
      siteName: "MONOWEAR",
      title,
      description: `${description} | قیمت: ${formattedPrice}`,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: `${description} | قیمت: ${formattedPrice}`,
      images: product.image_url ? [product.image_url] : [],
    },
  };
}

// ==========================================
// Product Detail Page
// ==========================================

export default async function ProductPage({ params }) {
  const { slug } = await params;

  const [product] = await sql`
    SELECT
      p.id,
      p.slug,
      p.name,
      p.brand_id,
      p.category_id,
      p.gender,
      p.description,
      p.about,
      p.fit,
      p.price,
      p.compare_at_price,
      p.care_instructions,
      b.name AS brand_name,
      c.name AS category_name,
      c.slug AS category_slug
    FROM products p
    LEFT JOIN brands b
      ON b.id = p.brand_id
    LEFT JOIN categories c
      ON c.id = p.category_id
    WHERE p.slug = ${slug}
      AND p.is_active = TRUE
    LIMIT 1
  `;

  if (!product) {
    notFound();
  }

  const [images, variants] = await Promise.all([
    sql`
      SELECT
        id,
        url,
        alt,
        position,
        is_primary
      FROM product_images
      WHERE product_id = ${product.id}
        AND url IS NOT NULL
        AND TRIM(url) <> ''
      ORDER BY
        is_primary DESC,
        position ASC,
        id ASC
    `,
    sql`
      SELECT
        id,
        sku,
        size,
        color,
        stock
      FROM product_variants
      WHERE product_id = ${product.id}
        AND is_active = TRUE
      ORDER BY id ASC
    `,
  ]);

  const sliderImages = images.map((image) => ({
    id: image.id,
    url: image.url,
    alt: image.alt || product.name,
  }));

  const genderLabel = product.gender ? GENDER_LABELS[product.gender] : null;
  const productUrl = `${SITE_URL}/products/${product.slug}`;
  const { gridItems: careGrid, noteItems: careNotes } = parseCareInstructions(
    product.care_instructions,
  );
  const hasCareSection = careGrid.length > 0 || careNotes.length > 0;

  const hasDiscount =
    product.compare_at_price &&
    Number(product.compare_at_price) > Number(product.price);
  const discountPercent = hasDiscount
    ? Math.round(
        ((Number(product.compare_at_price) - Number(product.price)) /
          Number(product.compare_at_price)) *
          100,
      )
    : 0;

  return (
    <main
      className="min-h-screen scroll-smooth bg-[#FAFBFA] text-[#1A1A1A]"
      dir="rtl"
    >
      <div className="mx-auto max-w-[1440px] px-3.5 pb-14 pt-4 sm:px-7 sm:pb-20 sm:pt-10 lg:px-12">
        {/* Breadcrumb */}
        <nav
          aria-label="مسیر صفحه"
          className="mb-4 flex flex-wrap items-center gap-1.5 border-b border-[#E9ECEA] pb-3 text-[11px] text-[#858A87] sm:mb-8 sm:gap-2 sm:pb-4"
        >
          <Link href="/" className="transition hover:text-[#1E413C]">
            خانه
          </Link>
          <ChevronLeft size={12} />
          <Link href="/products" className="transition hover:text-[#1E413C]">
            محصولات
          </Link>

          {product.category_slug && product.category_name && (
            <>
              <ChevronLeft size={12} />
              <Link
                href={`/products?category=${product.category_slug}`}
                className="transition hover:text-[#1E413C]"
              >
                {product.category_name}
              </Link>
            </>
          )}

          {genderLabel && (
            <>
              <ChevronLeft size={12} />
              <Link
                href={`/products?gender=${product.gender}`}
                className="transition hover:text-[#1E413C]"
              >
                {genderLabel}
              </Link>
            </>
          )}

          <ChevronLeft size={12} />
          <span className="truncate font-medium text-[#1E413C]">
            {product.name}
          </span>
        </nav>

        {/* Main Product Section */}
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-4 sm:gap-8 lg:grid-cols-2 lg:gap-16">
          {/* Product Images */}
          <section className="min-w-0 scroll-mt-20 touch-pan-y">
            <Slider images={sliderImages} />
          </section>

          {/* Product Information */}
          <section className="flex min-w-0 flex-col bg-white p-3.5 sm:p-7 lg:sticky lg:top-10 lg:bg-transparent lg:p-0">
            {/* Brand & Minimal Tags */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-5 sm:gap-3">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <Link
                  href={`/products?query=${encodeURIComponent(product.brand_name || "")}`}
                  className="text-xs font-bold tracking-[0.24em] text-[#1E413C] transition hover:opacity-75 sm:tracking-[0.28em]"
                >
                  {product.brand_name || "MONOWEAR"}
                </Link>

                <span className="h-px w-6 bg-[#1E413C]/25 sm:w-8" />

                <span className="text-[10px] tracking-[0.2em] text-[#8B918E]">
                  COLLECTION
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                {product.category_name && product.category_slug && (
                  <Link
                    href={`/products?category=${product.category_slug}`}
                    className="border border-[#E9ECEA] bg-white px-2 py-0.5 text-[10px] font-medium text-[#555] transition hover:border-[#1E413C] hover:text-[#1E413C] sm:px-2.5 sm:py-1"
                  >
                    {product.category_name}
                  </Link>
                )}

                {genderLabel && (
                  <Link
                    href={`/products?gender=${product.gender}`}
                    className="bg-[#1E413C] px-2 py-0.5 text-[10px] font-medium text-white transition hover:bg-[#152E2B] sm:px-2.5 sm:py-1"
                  >
                    {genderLabel}
                  </Link>
                )}
              </div>
            </div>

            {/* Product Title & Summary */}
            <div>
              <h1 className="text-xl font-medium leading-snug tracking-tight text-[#1A1A1A] sm:text-3xl sm:leading-relaxed">
                {product.name}
              </h1>

              {product.description && (
                <p className="mt-2 max-w-lg text-[13px] leading-6 text-[#646362] sm:mt-3 sm:text-sm sm:leading-8">
                  {product.description}
                </p>
              )}
            </div>

            {/* Price Block */}
            <div className="mt-4 border-y border-[#E9ECEA] py-3.5 sm:mt-7 sm:py-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2.5 sm:gap-3">
                <div className="flex flex-wrap items-baseline gap-2.5 sm:gap-3">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-xl font-bold tabular-nums tracking-tight text-[#1E413C] sm:text-3xl">
                      {formatPrice(product.price)}
                    </span>
                    <span className="text-xs font-medium text-[#858A87]">
                      تومان
                    </span>
                  </div>

                  {hasDiscount && (
                    <span className="text-xs tabular-nums text-[#999E9B] line-through sm:text-sm">
                      {formatPrice(product.compare_at_price)} تومان
                    </span>
                  )}
                </div>

                {hasDiscount && discountPercent > 0 && (
                  <span className="bg-brand-burgundy px-2 py-0.5 text-[11px] font-medium tabular-nums text-white sm:px-2.5 sm:py-1">
                    {new Intl.NumberFormat("fa-IR").format(discountPercent)}٪
                    تخفیف
                  </span>
                )}
              </div>
            </div>

            {/* Purchase Section */}
            <div className="mt-3 sm:mt-4">
              <ProductPurchase productId={product.id} variants={variants} />
            </div>

            {/* Share Section */}
            <div className="mt-2 sm:mt-3">
              <ShareProduct
                title={product.name}
                description={product.description}
                url={productUrl}
                price={product.price}
              />
            </div>

            {/* Service Promises */}
            <div className="mt-4 grid grid-cols-3 divide-x divide-x-reverse divide-[#E9ECEA] border border-[#E9ECEA] bg-white px-1.5 py-3 sm:mt-6 sm:px-2 sm:py-5">
              <div className="flex flex-col items-center gap-1.5 px-1 text-center sm:gap-2">
                <Truck size={17} strokeWidth={1.6} className="text-[#1E413C]" />
                <span className="text-[10px] leading-4 text-[#646362] sm:text-xs sm:leading-5">
                  ارسال به سراسر کشور
                </span>
              </div>

              <div className="flex flex-col items-center gap-1.5 px-1 text-center sm:gap-2">
                <ShieldCheck
                  size={17}
                  strokeWidth={1.6}
                  className="text-[#1E413C]"
                />
                <span className="text-[10px] leading-4 text-[#646362] sm:text-xs sm:leading-5">
                  تضمین کیفیت محصول
                </span>
              </div>

              <div className="flex flex-col items-center gap-1.5 px-1 text-center sm:gap-2">
                <RotateCcw
                  size={17}
                  strokeWidth={1.6}
                  className="text-[#1E413C]"
                />
                <span className="text-[10px] leading-4 text-[#646362] sm:text-xs sm:leading-5">
                  پشتیبانی سفارش
                </span>
              </div>
            </div>

            {/* Product Information Accordions */}
            <div className="mt-5 border-t border-[#E9ECEA] sm:mt-9">
              {product.about && (
                <Accordion title="جزئیات و مشخصات محصول">
                  <p className="whitespace-pre-line text-sm leading-8 text-[#646362]">
                    {product.about}
                  </p>
                </Accordion>
              )}

              {product.fit && (
                <Accordion title="فرم و قواره لباس">
                  <div className="inline-flex items-center gap-2 border border-[#E9ECEA] bg-white px-3.5 py-2 text-xs text-[#1A1A1A]">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-burgundy" />
                    <span className="text-[#858A87]">قواره:</span>
                    <span className="font-semibold">
                      {getPersianFit(product.fit)}
                    </span>
                  </div>
                </Accordion>
              )}

              {hasCareSection && (
                <Accordion title="راهنمای شستشو و نگهداری">
                  <div className="space-y-4 pt-1">
                    {careGrid.length > 0 && (
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {careGrid.map((item) => {
                          const Icon = item.icon;
                          return (
                            <div
                              key={item.key}
                              className="flex items-start gap-3 border border-[#E9ECEA] bg-white p-3.5 transition hover:border-[#1E413C]/30"
                            >
                              <div className="flex size-9 shrink-0 items-center justify-center bg-[#F3F5F4] text-[#1E413C]">
                                <Icon size={17} strokeWidth={1.7} />
                              </div>
                              <div className="min-w-0">
                                <p className="text-[11px] font-medium text-[#858A87]">
                                  {item.label}
                                </p>
                                <p className="mt-0.5 text-xs font-semibold leading-5 text-[#1A1A1A]">
                                  {item.value}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {careNotes.length > 0 && (
                      <div className="space-y-2.5">
                        {careNotes.map((item) => {
                          const Icon = item.icon;
                          return (
                            <div
                              key={item.key}
                              className={`flex items-start gap-3 border p-3.5 ${item.tone}`}
                            >
                              <Icon
                                size={17}
                                strokeWidth={1.8}
                                className="mt-0.5 shrink-0"
                              />
                              <div className="min-w-0 text-xs leading-6">
                                {item.label && (
                                  <span className="ml-1.5 font-bold">
                                    {item.label}:
                                  </span>
                                )}
                                <span className="opacity-90">{item.value}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </Accordion>
              )}

              <Accordion title="راهنمای انتخاب سایز">
                <p className="text-sm leading-8 text-[#646362]">
                  برای انتخاب سایز مناسب، اندازه‌های درج‌شده در جدول سایزبندی را
                  با یکی از لباس‌های مشابه خود مقایسه کنید.
                </p>
              </Accordion>
            </div>

            {/* Minimal Brand Signature */}
            <div className="mt-5 border-t border-[#E9ECEA] pt-4 text-center sm:mt-8 sm:pt-6">
              <span className="text-[10px] font-semibold tracking-[0.4em] text-[#1E413C]/70">
                MONOWEAR
              </span>
              <p className="mt-1.5 text-[9px] tracking-[0.25em] text-[#8B918E] sm:mt-2">
                BEYOND THE ORDINARY
              </p>
            </div>
          </section>
        </div>

        {/* Related Products */}
        {product.category_id && (
          <Suspense fallback={<RelatedProductsSkeleton />}>
            <RelatedProducts
              categoryId={product.category_id}
              categorySlug={product.category_slug}
              currentProductId={product.id}
            />
          </Suspense>
        )}
      </div>
    </main>
  );
}

// ==========================================
// Async Server Component: Related Products
// ==========================================

async function RelatedProducts({ categoryId, categorySlug, currentProductId }) {
  const related = await sql`
    SELECT
      p.id,
      p.slug,
      p.name,
      p.price,
      p.fit,
      b.name AS brand_name,
      (
        SELECT json_build_object(
          'url', pi.url,
          'alt', pi.alt
        )
        FROM product_images pi
        WHERE pi.product_id = p.id
          AND pi.is_primary = TRUE
        LIMIT 1
      ) AS image
    FROM products p
    LEFT JOIN brands b
      ON b.id = p.brand_id
    WHERE p.category_id = ${categoryId}
      AND p.id <> ${currentProductId}
      AND p.is_active = TRUE
    ORDER BY p.created_at DESC
    LIMIT 4
  `;

  if (!related.length) return null;

  return (
    <section className="mx-auto mt-10 max-w-7xl border-t border-[#E9ECEA] pt-8 sm:mt-20 sm:pt-12">
      <div className="mb-5 flex items-end justify-between gap-3 sm:mb-7">
        <div>
          <p className="mb-1 text-[9px] tracking-[0.25em] text-[#8B918E] sm:mb-1.5">
            RELATED ITEMS
          </p>
          <h2 className="text-lg font-medium text-[#1A1A1A] sm:text-2xl">
            محصولات مرتبط
          </h2>
        </div>

        {categorySlug && (
          <Link
            href={`/products?category=${categorySlug}`}
            className="border-b border-[#1E413C]/40 pb-1 text-xs text-[#1E413C] transition hover:border-[#1E413C]"
          >
            مشاهده همه ←
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-4 lg:gap-x-6">
        {related.map((item) => (
          <Link
            key={item.id}
            href={`/products/${item.slug}`}
            className="group min-w-0 outline-none"
          >
            <div className="relative aspect-[3/4] overflow-hidden bg-[#F0F2F0]">
              {item.image?.url ? (
                <Image
                  src={item.image.url}
                  alt={item.image.alt || item.name}
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-[#A0A5A2]">
                  <span className="text-3xl font-light">M.</span>
                  <span className="text-[9px] tracking-widest">NO IMAGE</span>
                </div>
              )}

              {item.fit && (
                <span className="absolute right-2.5 top-2.5 bg-brand-burgundy px-2.5 py-1 text-[9px] font-medium tracking-wide text-white">
                  {getPersianFit(item.fit)}
                </span>
              )}
            </div>

            <div className="pt-3">
              <p className="mb-1 text-left text-[9px] font-medium tracking-[0.16em] text-[#999E9B]">
                {item.brand_name}
              </p>

              <h3 className="truncate text-xs font-medium text-[#202421] sm:text-[13px]">
                {item.name}
              </h3>

              <div className="mt-2 flex items-center justify-between border-t border-[#E9ECEA] pt-2">
                <p className="text-xs font-semibold text-[#1E413C]">
                  {formatPrice(item.price)}
                  <span className="mr-1 text-[9px] font-normal text-[#858A87]">
                    تومان
                  </span>
                </p>

                <span
                  aria-hidden="true"
                  className="text-sm text-[#A1A6A3] transition-transform duration-300 group-hover:-translate-x-1 group-hover:text-[#1E413C]"
                >
                  ←
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function RelatedProductsSkeleton() {
  return (
    <section className="mx-auto mt-10 max-w-7xl border-t border-[#E9ECEA] pt-8 sm:mt-20 sm:pt-12">
      <div className="mb-5 h-7 w-40 animate-pulse bg-[#EAECEB] sm:mb-7" />
      <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-4 lg:gap-x-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="space-y-3">
            <div className="aspect-[3/4] w-full animate-pulse bg-[#EAECEB]" />
            <div className="h-3 w-16 animate-pulse bg-[#EAECEB]" />
            <div className="h-4 w-3/4 animate-pulse bg-[#EAECEB]" />
            <div className="h-4 w-1/2 animate-pulse bg-[#EAECEB]" />
          </div>
        ))}
      </div>
    </section>
  );
}
