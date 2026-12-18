"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import {
  FolderPlus,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { addBrand } from "@/(admin)/actions/brand";

// ========================================
// Persian Character Mapping
// ========================================

const persianMap = {
  ا: "a",
  آ: "a",
  ب: "b",
  پ: "p",
  ت: "t",
  ث: "s",
  ج: "j",
  چ: "ch",
  ح: "h",
  خ: "kh",
  د: "d",
  ذ: "z",
  ر: "r",
  ز: "z",
  ژ: "zh",
  س: "s",
  ش: "sh",
  ص: "s",
  ض: "z",
  ط: "t",
  ظ: "z",
  ع: "",
  غ: "gh",
  ف: "f",
  ق: "gh",
  ک: "k",
  گ: "g",
  ل: "l",
  م: "m",
  ن: "n",
  و: "v",
  ه: "h",
  ی: "y",
  ئ: "y",
  ؤ: "v",
  ة: "h",
  ء: "",
};

// ========================================
// Normalize
// ========================================

function normalizeText(value) {
  return value
    .normalize("NFC")
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[\u200c\u200e\u200f]/g, " ")
    .trim();
}

// ========================================
// Generate Slug
// ========================================

function generateSlug(value) {
  if (!value?.trim()) return "";

  const words = normalizeText(value).match(/[a-z0-9]+|[\u0600-\u06ff]+/g) || [];

  return words
    .map((word) => {
      if (/^[a-z0-9]+$/i.test(word)) {
        return word;
      }

      return Array.from(word)
        .map((char) => persianMap[char] ?? "")
        .join("");
    })
    .filter(Boolean)
    .join("-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

// ========================================
// Add Brand Form
// ========================================

export default function AddBrandForm() {
  const router = useRouter();

  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  const [result, setResult] = useState(null);

  const formRef = useRef(null);

  // Name Change
  function handleNameChange(event) {
    const value = event.target.value;

    setName(value);

    if (!slugManuallyEdited) {
      setSlug(generateSlug(value));
    }
  }

  // Slug Change
  function handleSlugChange(event) {
    const value = event.target.value;

    if (!value.trim()) {
      setSlugManuallyEdited(false);
      setSlug(generateSlug(name));
      return;
    }

    setSlugManuallyEdited(true);

    setSlug(
      value
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, "")
        .replace(/-+/g, "-"),
    );
  }

  // Reset
  function resetForm() {
    setName("");
    setSlug("");
    setSlugManuallyEdited(false);
    formRef.current?.reset();
  }

  // Submit
  function handleSubmit(event) {
    event.preventDefault();

    const payload = {
      name: name.trim(),
      slug: slug
        .trim()
        .toLowerCase()
        .replace(/^-+|-+$/g, ""),
    };

    setResult(null);

    startTransition(async () => {
      try {
        const response = await addBrand(payload);

        setResult(response);

        if (response.success) {
          resetForm();
          router.refresh();
        }
      } catch (error) {
        console.error("Add Brand Error:", error);

        setResult({
          success: false,
          message: "ارتباط با سرور برقرار نشد.",
        });
      }
    });
  }

  return (
    <section dir="rtl" className="w-full">
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {/* Header */}
        <div className="flex items-center gap-3 bg-brand-green p-5 text-white sm:p-6">
          <div className="rounded-xl bg-white/10 p-3">
            <FolderPlus size={25} />
          </div>

          <div>
            <h2 className="text-lg font-bold">افزودن برند</h2>

            <p className="mt-1 text-xs text-white/70">
              ایجاد برند جدید برای محصولات فروشگاه
            </p>
          </div>
        </div>

        {/* Form */}
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="space-y-5 p-5 sm:p-6"
        >
          {/* Name */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              نام برند
            </label>

            <input
              type="text"
              name="name"
              value={name}
              onChange={handleNameChange}
              required
              maxLength={100}
              placeholder="مثلاً: Nike یا نایک"
              autoComplete="off"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand-green focus:bg-white focus:ring-2 focus:ring-brand-green/10"
            />
          </div>

          {/* Slug */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-gray-700">
                آدرس انگلیسی برند (Slug)
              </label>

              <span className="text-xs text-gray-400">
                {slugManuallyEdited ? "ویرایش دستی" : "تولید خودکار"}
              </span>
            </div>

            <input
              type="text"
              name="slug"
              value={slug}
              onChange={handleSlugChange}
              required
              maxLength={150}
              dir="ltr"
              placeholder="nike"
              autoComplete="off"
              spellCheck={false}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-left text-sm outline-none transition focus:border-brand-green focus:bg-white focus:ring-2 focus:ring-brand-green/10"
            />

            <p className="text-xs text-gray-400">
              Slug به‌صورت خودکار ساخته می‌شود و قابل ویرایش است.
            </p>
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
                در حال ثبت برند...
              </>
            ) : (
              <>
                <FolderPlus size={19} />
                ثبت برند
              </>
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
