"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, LoaderCircle } from "lucide-react";
import { deleteCategories } from "@/(admin)/actions/category";

export default function DeleteCategoryButton({ id }) {
  const router = useRouter();

  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function handleDelete() {
    const confirmed = window.confirm(
      "آیا از حذف این دسته‌بندی اطمینان دارید؟"
    );

    if (!confirmed) return;

    setError("");

    startTransition(async () => {
      try {
        const response = await deleteCategories(String(id));

        if (!response.success) {
          setError(response.message);
          return;
        }

        router.refresh();
      } catch (error) {
        console.error("Delete Category Error:", error);
        setError("ارتباط با سرور برقرار نشد.");
      }
    });
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleDelete}
        disabled={isPending}
        title="حذف دسته‌بندی"
        aria-label="حذف دسته‌بندی"
        className="rounded-lg border border-red-100 p-2 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? (
          <LoaderCircle size={16} className="animate-spin" />
        ) : (
          <Trash2 size={16} />
        )}
      </button>

      {error && (
        <p
          role="alert"
          className="absolute left-0 top-full z-10 mt-2 w-52 rounded-lg border border-red-100 bg-white p-2 text-xs text-red-600 shadow-lg"
        >
          {error}
        </p>
      )}
    </div>
  );
}