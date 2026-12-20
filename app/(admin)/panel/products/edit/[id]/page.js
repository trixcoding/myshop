import { notFound } from "next/navigation";

import { getProductFilterOptions } from "@/(admin)/actions/products";

import { getProductForEdit } from "./actions";

import EditProductForm from "./EditProductForm";

export default async function EditProductPage({ params }) {
  const { id } = await params;

  if (!/^[1-9]\d*$/.test(id)) {
    notFound();
  }

  const [product, options] = await Promise.all([
    getProductForEdit(id),
    getProductFilterOptions(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <main dir="rtl" className="min-h-screen bg-[#F3F5F4] py-5 sm:py-8">
      <EditProductForm
        product={product}
        brands={options.brands}
        categories={options.categories}
      />
    </main>
  );
}
