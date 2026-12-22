"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { updateCategory } from "@/(admin)/actions/category";
import {
  Pencil,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  ImagePlus,
  X,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import Image from "next/image";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

const sizeTypes = [
  { value: "alpha", label: "حروفی (S, M, L, XL)" },
  { value: "numeric", label: "عددی (38, 40, 42)" },
  { value: "shoe", label: "سایز کفش" },
  { value: "free", label: "فری‌سایز" },
  { value: "none", label: "بدون سایزبندی" },
];

export default function EditCategoryForm({ category }) {
  console.log("CATEGORY_DATA:", category);

  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState(null);

  const [categoryName, setCategoryName] = useState(category.name || "");
  const [slug, setSlug] = useState(category.slug || "");
  const [sizeType, setSizeType] = useState(category.size_type || "");

  // Image states
  const [newImageFile, setNewImageFile] = useState(null);
  const [newImagePreview, setNewImagePreview] = useState("");
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [imageError, setImageError] = useState("");

  useEffect(() => {
    if (!newImageFile) {
      setNewImagePreview("");
      return;
    }

    const url = URL.createObjectURL(newImageFile);
    setNewImagePreview(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [newImageFile]);

  function handleSlugChange(event) {
    const cleanSlug = event.target.value
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "")
      .replace(/-+/g, "-");
    setSlug(cleanSlug);
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0];
    setImageError("");

    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageError("فرمت تصویر معتبر نیست. (JPG, PNG, WebP, AVIF)");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setImageError("حجم تصویر نباید بیشتر از ۵ مگابایت باشد.");
      event.target.value = "";
      return;
    }

    setNewImageFile(file);
    setRemoveExistingImage(false);
    event.target.value = "";
  }

  function handleRemoveImage() {
    if (newImageFile) {
      setNewImageFile(null);
    } else if (category.imageUrl) {
      setRemoveExistingImage(true);
    }
    setImageError("");
  }

  function handleRestoreExistingImage() {
    setRemoveExistingImage(false);
    setNewImageFile(null);
    setImageError("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData();
    formData.set("id", String(category.id));
    formData.set("categoryName", categoryName.trim());
    formData.set("slug", slug.toLowerCase().replace(/^-+|-+$/g, ""));
    formData.set("sizeType", sizeType);
    formData.set("removeImage", String(removeExistingImage));

    if (newImageFile) {
      formData.set("image", newImageFile);
    }

    setResult(null);

    startTransition(async () => {
      try {
        const response = await updateCategory(formData);
        setResult(response);

        if (response.success) {
          router.push("/panel/categories");
          router.refresh();
        }
      } catch (error) {
        console.error("UpdateCategory Error:", error);
        setResult({
          success: false,
          message: "ارتباط با سرور برقرار نشد.",
        });
      }
    });
  }

  // تصویری که در حال حاضر باید نمایش داده شود
  const currentPreview =
    newImagePreview || (!removeExistingImage ? category.imageUrl : "");

  return (
    <section dir="rtl" className="mx-auto w-full max-w-2xl p-4 sm:p-6">
      <div className="mb-4">
        <Link
          href="/panel/categories"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 transition hover:text-brand-green"
        >
          <ArrowRight size={17} />
          بازگشت به لیست دسته‌بندی‌ها
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {/* Header */}
        <div className="flex items-center gap-3 bg-brand-green p-5 text-white sm:p-6">
          <div className="rounded-xl bg-white/10 p-3">
            <Pencil size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold">ویرایش دسته‌بندی</h2>
            <p className="mt-1 text-xs text-white/70">
              تغییر مشخصات و تصویر دسته‌بندی «{category.name}»
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
          {/* Category Name */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              نام دسته‌بندی
            </label>

            <input
              type="text"
              name="categoryName"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              required
              maxLength={100}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand-green focus:bg-white focus:ring-2 focus:ring-brand-green/10"
            />
          </div>

          {/* Slug */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              آدرس انگلیسی دسته‌بندی (Slug)
            </label>

            <input
              type="text"
              name="slug"
              value={slug}
              onChange={handleSlugChange}
              required
              maxLength={150}
              dir="ltr"
              autoComplete="off"
              spellCheck={false}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-left text-sm outline-none transition focus:border-brand-green focus:bg-white focus:ring-2 focus:ring-brand-green/10"
            />
          </div>

          {/* Size Type */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              نوع سایزبندی
            </label>

            <select
              name="sizeType"
              value={sizeType}
              onChange={(e) => setSizeType(e.target.value)}
              required
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand-green focus:bg-white focus:ring-2 focus:ring-brand-green/10"
            >
              <option value="" disabled>
                نوع سایزبندی را انتخاب کنید
              </option>
              {sizeTypes.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          {/* Category Image */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-gray-700">
                تصویر دسته‌بندی
              </label>

              {removeExistingImage && category.imageUrl && !newImageFile && (
                <button
                  type="button"
                  onClick={handleRestoreExistingImage}
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand-green hover:underline"
                >
                  <RotateCcw size={13} />
                  بازگردانی عکس قبلی
                </button>
              )}
            </div>

            {currentPreview ? (
              <div className="space-y-3">
                <div className="relative h-52 w-full overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                  <Image
                    src={currentPreview}
                    alt={category.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 672px"
                    unoptimized={Boolean(newImagePreview)}
                    className="object-contain"
                  />

                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    aria-label="حذف تصویر"
                    className="absolute left-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-brand-burgundy shadow-md transition hover:bg-brand-burgundy hover:text-white"
                  >
                    <X size={17} />
                  </button>
                </div>

                {/* دکمه جایگزینی عکس */}
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-xs font-bold text-gray-700 transition hover:border-brand-green hover:text-brand-green">
                  <ImagePlus size={16} />
                  جایگزینی با تصویر جدید
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-brand-green/30 bg-gray-50 px-4 py-7 text-center transition hover:border-brand-green hover:bg-brand-warm-cream/40">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-green/10 text-brand-green">
                  <ImagePlus size={22} />
                </div>

                <span className="mt-3 text-sm font-semibold text-gray-700">
                  انتخاب تصویر جدید
                </span>

                <span className="mt-1 text-xs text-gray-400">
                  JPG, PNG, WebP یا AVIF (حداکثر ۵ مگابایت)
                </span>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}

            {imageError && (
              <p className="flex items-center gap-1.5 text-xs text-red-600">
                <AlertCircle size={14} />
                {imageError}
              </p>
            )}
          </div>

          {/* Result */}
          {result && (
            <div
              role="status"
              aria-live="polite"
              className={`flex items-center gap-2 rounded-xl p-3 text-sm ${
                result.success
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {result.success ? (
                <CheckCircle2 size={19} />
              ) : (
                <AlertCircle size={19} />
              )}
              {result.message}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isPending}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-green px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#152E2B] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? (
              <>
                <LoaderCircle size={19} className="animate-spin" />
                در حال ذخیره تغییرات...
              </>
            ) : (
              <>
                <CheckCircle2 size={19} />
                ذخیره تغییرات
              </>
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
