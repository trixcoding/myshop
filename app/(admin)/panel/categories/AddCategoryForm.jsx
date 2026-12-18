"use client";

import { useRef, useState, useTransition } from "react";
import { AddCategory } from "@/(admin)/actions/category";
import {
  FolderPlus,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";

// ========================================
// Persian Dictionary
// ========================================

const wordMap = {
  "تی شرت": "t-shirt",
  تیشرت: "t-shirt",
  شلوار: "trousers",
  جین: "jeans",
  زنانه: "women",
  مردانه: "men",
  بچگانه: "kids",
  پسرانه: "boys",
  دخترانه: "girls",
  کفش: "shoes",
  کتانی: "sneakers",
  پیراهن: "shirt",
  لباس: "clothing",
  مانتو: "manto",
  هودی: "hoodie",
  سویشرت: "sweatshirt",
  کت: "jacket",
  کاپشن: "jacket",
  دامن: "skirt",
  جوراب: "socks",
  اکسسوری: "accessories",
  کیف: "bags",
  کلاه: "hats",
  عینک: "glasses",
  پالتو: "coat",
  تاپ: "tops",
  بلوز: "blouse",
  شومیز: "shomiz",
  سرهمی: "jumpsuit",
  "لباس زیر": "underwear",
  "لباس خواب": "sleepwear",
  ورزشی: "sportswear",
  رسمی: "formal",
  راحتی: "casual",
  مجلسی: "evening",
  تابستانی: "summer",
  زمستانی: "winter",
  پاییزی: "autumn",
  بهاری: "spring",
  کلاسیک: "classic",
  جدید: "new",
  چرمی: "leather",
  نخی: "cotton",
  بافت: "knitwear",
  بافتنی: "knitwear",
  اسپرت: "sport",
  سایز: "size",
  بزرگ: "plus",
  کوچک: "small",
  بلند: "long",
  کوتاه: "short",
};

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
// Normalize Persian Text
// ========================================

function normalizeText(value) {
  return value
    .normalize("NFC")
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[\u200c\u200e\u200f]/g, " ")
    .replace(/[_]+/g, " ")
    .trim();
}

// ========================================
// Generate Slug
// ========================================

function generateSlug(value) {
  if (!value?.trim()) return "";

  const text = normalizeText(value);

  // Separate Persian and English words
  const words = text.match(/[a-z0-9]+|[\u0600-\u06ff]+/g) || [];

  // Prepare dictionary phrases
  const entries = Object.entries(wordMap)
    .map(([key, translation]) => ({
      words: normalizeText(key).match(/[a-z0-9]+|[\u0600-\u06ff]+/g),
      translation,
    }))
    .filter((item) => item.words?.length)
    .sort((a, b) => b.words.length - a.words.length);

  const result = [];

  for (let i = 0; i < words.length; ) {
    let matched = false;

    // Find the longest matching dictionary phrase
    for (const entry of entries) {
      const candidate = words.slice(i, i + entry.words.length).join(" ");

      if (candidate === entry.words.join(" ")) {
        result.push(entry.translation);
        i += entry.words.length;
        matched = true;
        break;
      }
    }

    if (matched) continue;

    const word = words[i];

    // Keep English words and numbers unchanged
    if (/^[a-z0-9]+$/i.test(word)) {
      result.push(word);
    } else {
      // Transliterate unknown Persian words
      const translated = Array.from(word)
        .map((char) => persianMap[char] ?? "")
        .join("");

      if (translated) {
        result.push(translated);
      }
    }

    i++;
  }

  return result
    .join("-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

// ========================================
// Size Types
// ========================================

const sizeTypes = [
  { value: "alpha", label: "حروفی (S, M, L, XL)" },
  { value: "numeric", label: "عددی (38, 40, 42)" },
  { value: "shoe", label: "سایز کفش" },
  { value: "free", label: "فری‌سایز" },
  { value: "none", label: "بدون سایزبندی" },
];

// ========================================
// Add Category Form
// ========================================

export default function AddCategoryForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState(null);

  const [categoryName, setCategoryName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  const formRef = useRef(null);

  // Category name change
  function handleNameChange(event) {
    const value = event.target.value;

    setCategoryName(value);

    if (!slugManuallyEdited) {
      setSlug(generateSlug(value));
    }
  }

  // Manual slug change
  function handleSlugChange(event) {
    const value = event.target.value;

    // Empty slug: return to automatic mode
    if (!value.trim()) {
      setSlugManuallyEdited(false);
      setSlug(generateSlug(categoryName));
      return;
    }

    setSlugManuallyEdited(true);

    const cleanSlug = value
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "")
      .replace(/-+/g, "-");

    setSlug(cleanSlug);
  }

  // Reset form
  function resetForm() {
    setCategoryName("");
    setSlug("");
    setSlugManuallyEdited(false);
    formRef.current?.reset();
  }

  // Submit
  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const payload = {
      categoryName: formData.get("categoryName"),
      slug: formData
        .get("slug")
        ?.toString()
        .toLowerCase()
        .replace(/^-+|-+$/g, ""),
      sizeType: formData.get("sizeType"),
    };

    setResult(null);

    startTransition(async () => {
      try {
        const response = await AddCategory(payload);

        setResult(response);

        if (response.success) {
          resetForm();
        }
      } catch (error) {
        console.error("AddCategory Error:", error);

        setResult({
          success: false,
          message: "ارتباط با سرور برقرار نشد.",
        });
      }
      router.push("/panel/categories");
    });
  }

  return (
    <section dir="rtl" className="mx-auto w-full max-w-2xl p-4 sm:p-6">
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {/* Header */}
        <div className="flex items-center gap-3 bg-brand-green p-5 text-white sm:p-6">
          <div className="rounded-xl bg-white/10 p-3">
            <FolderPlus size={25} />
          </div>

          <div>
            <h2 className="text-lg font-bold">افزودن دسته‌بندی</h2>

            <p className="mt-1 text-xs text-white/70">
              ایجاد دسته‌بندی جدید برای محصولات فروشگاه
            </p>
          </div>
        </div>

        {/* Form */}
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="space-y-5 p-5 sm:p-6"
        >
          {/* Category Name */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              نام دسته‌بندی
            </label>

            <input
              type="text"
              name="categoryName"
              value={categoryName}
              onChange={handleNameChange}
              required
              maxLength={100}
              placeholder="مثلاً: تیشرت مردانه"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-brand-green focus:bg-white focus:ring-2 focus:ring-brand-green/10"
            />
          </div>

          {/* Slug */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-gray-700">
                آدرس انگلیسی دسته‌بندی (Slug)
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
              placeholder="mens-t-shirt"
              autoComplete="off"
              spellCheck={false}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-left text-sm outline-none transition focus:border-brand-green focus:bg-white focus:ring-2 focus:ring-brand-green/10"
            />

            <p className="text-xs text-gray-400">
              آدرس به‌صورت خودکار از نام دسته‌بندی ساخته می‌شود و قابل ویرایش
              است.
            </p>
          </div>

          {/* Size Type */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              نوع سایزبندی
            </label>

            <select
              name="sizeType"
              required
              defaultValue=""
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
                در حال ثبت دسته‌بندی...
              </>
            ) : (
              <>
                <FolderPlus size={19} />
                ثبت دسته‌بندی
              </>
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
