import Categories from "./Category";
import Header from "./Header";
import { sql } from "@/neon";
async function getCategories() {
  const categories = await sql`SELECT name,slug FROM categories`;
  return categories || null;
}
export default async function HomePage() {
  const categories = await getCategories();
  return (
    <main className="min-h-screen bg-brand-cool-white">
      <Header categories={categories} />

      <Categories />
    </main>
  );
}
