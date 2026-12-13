import Image from "next/image";
import Link from "next/link";

const categories = [
  {
    id: 1,
    title: "کتونی و کفش",
    subtitle: "FOOTWEAR",
    image: "/1.jpg",
    slug: "shoes",
  },
  {
    id: 2,
    title: "شلوار",
    subtitle: "TROUSERS",
    image: "/2.jpg",
    slug: "trousers",
  },
  {
    id: 3,
    title: "شلوارک",
    subtitle: "SHORTS",
    image: "/3.jpg",
    slug: "shorts",
  },
  {
    id: 4,
    title: "اکسسوری",
    subtitle: "ACCESSORIES",
    image: "/4.jpg",
    slug: "accessories",
  },
  {
    id: 5,
    title: "دورس و هودی",
    subtitle: "HOODIES",
    image: "/1.jpg",
    slug: "hoodies",
  },
  {
    id: 6,
    title: "کاپشن",
    subtitle: "JACKETS",
    image: "/2.jpg",
    slug: "jackets",
  },
  {
    id: 7,
    title: "بافت",
    subtitle: "KNITWEAR",
    image: "/3.jpg",
    slug: "knitwear",
  },
  {
    id: 8,
    title: "تیشرت",
    subtitle: "T-SHIRTS",
    image: "/4.jpg",
    slug: "t-shirts",
  },
];

export default function Categories() {
  return (
    <section
      dir="rtl"
      className="z-0 bg-[#f7f7f5] px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-8 flex items-end justify-between sm:mb-12">
          <div>
            <span className="mb-3 block text-[10px] font-medium tracking-[0.3em] text-neutral-500 sm:text-xs">
              EXPLORE THE COLLECTION
            </span>

            <h2 className="text-2xl font-medium tracking-tight text-neutral-900 sm:text-3xl lg:text-4xl">
              دسته‌بندی محصولات
            </h2>
          </div>

          <Link
            href="/products"
            className="hidden items-center gap-2 border-b border-neutral-400 pb-1 text-xs text-neutral-600 transition hover:border-black hover:text-black sm:flex"
          >
            مشاهده همه محصولات
            <span dir="ltr">←</span>
          </Link>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className="group relative block overflow-hidden bg-neutral-200"
            >
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image
                  src={category.image}
                  alt={category.title}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />

                {/* Image Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/5 transition-colors duration-500 group-hover:from-black/75" />

                {/* Category Number */}
                <span
                  dir="ltr"
                  className="absolute left-4 top-4 text-[10px] tracking-[0.2em] text-white/75 sm:left-5 sm:top-5"
                >
                  0{index + 1}
                </span>

                {/* Category Content */}
                <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-6">
                  <span
                    dir="ltr"
                    className="mb-2 block text-[9px] tracking-[0.25em] text-white/65 sm:text-[10px]"
                  >
                    {category.subtitle}
                  </span>

                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-medium sm:text-lg lg:text-xl">
                      {category.title}
                    </h3>

                    <span
                      dir="ltr"
                      className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/50 text-sm transition-all duration-300 group-hover:border-white group-hover:bg-white group-hover:text-black sm:size-9"
                    >
                      ↗
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Mobile View All */}
        <Link
          href="/products"
          className="mt-7 flex w-full items-center justify-center gap-2 border border-neutral-300 py-3 text-xs text-neutral-700 transition hover:border-black hover:text-black sm:hidden"
        >
          مشاهده همه محصولات
          <span dir="ltr">←</span>
        </Link>
      </div>
    </section>
  );
}
