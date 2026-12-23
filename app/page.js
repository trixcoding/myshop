import { Suspense } from "react";
import Categories from "./Category";
import Header from "./Header";
import { sql } from "@/neon";

export const dynamic = "force-dynamic";

async function getCategories() {
  try {
    const rows = await sql`SELECT name, slug FROM categories ORDER BY name ASC`;
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

async function getHeroOption() {
  try {
    const [row] = await sql`
      SELECT hero
      FROM options
      WHERE slug = 'hero'
      ORDER BY id DESC
      LIMIT 1
    `;
    return row || null;
  } catch {
    return null;
  }
}

function CategoriesSkeleton() {
  return (
    <section
      dir="rtl"
      aria-label="در حال بارگذاری دسته‌بندی‌ها"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-7 sm:py-16 lg:px-12"
    >
      <div className="mb-7 flex items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="h-2.5 w-24 animate-pulse bg-[#EAECEB]" />
          <div className="h-7 w-40 animate-pulse bg-[#EAECEB]" />
        </div>
        <div className="h-4 w-20 animate-pulse bg-[#EAECEB]" />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden border border-[#E9ECEA] bg-white"
          >
            <div className="aspect-[3/4] w-full animate-pulse bg-[#F3F5F4]" />
            <div className="space-y-2 p-3.5">
              <div className="h-3.5 w-2/3 animate-pulse bg-[#EAECEB]" />
              <div className="h-2.5 w-1/3 animate-pulse bg-[#EAECEB]" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default async function HomePage() {
  const [categories, heroRow] = await Promise.all([
    getCategories(),
    getHeroOption(),
  ]);

  return (
    <>
      <Header categories={categories} heroUrl={heroRow?.hero || ""} />
      <Suspense fallback={<CategoriesSkeleton />}>
        <Categories categories={categories} />
      </Suspense>
    </>
  );
}
