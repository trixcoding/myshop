import { notFound } from "next/navigation";
import { getCategoryById } from "@/(admin)/actions/category";
import EditCategoryForm from "./EditCategoryForm";

export default async function EditCategoryPage({ params }) {
  const { id } = await params;
  const category = await getCategoryById(id);

  if (!category) {
    notFound();
  }

  return (
    <main dir="rtl" className="min-h-screen bg-[#F3F5F4] py-6">
      <EditCategoryForm category={category} />
    </main>
  );
}
