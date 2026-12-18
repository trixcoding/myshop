import AddProductForm from "@/(admin)/panel/products/AddProductForm";

import { getCategories } from "@/(admin)/actions/category";
import { getBrands } from "@/(admin)/actions/brand";

export default async function Page() {
  const brands = await getBrands();
  const categories = await getCategories();

  return <AddProductForm brands={brands} categories={categories} />;
}
