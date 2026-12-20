"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useActionState,
  startTransition,
} from "react";

import { createProductAction } from "./add/actions";

import {
  X,
  ImagePlus,
  Trash2,
  Package,
  Palette,
  Ruler,
  Banknote,
  FileText,
  Check,
  AlertCircle,
  RotateCcw,
  Layers3,
  WashingMachine,
  Sparkles,
  RefreshCw,
} from "lucide-react";

// ==========================================
// Constants
// ==========================================

const sizeProfiles = {
  alpha: ["XS", "S", "M", "L", "XL", "XXL", "XXXL"],
  numeric: ["28", "30", "32", "34", "36", "38", "40", "42"],
  shoe: ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45"],
  free: ["FREE"],
  none: ["ONE_SIZE"],
};

const MAX_IMAGES = 8;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];

const inputClass =
  "w-full min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-brand-green focus:ring-4 focus:ring-brand-green/10";

const genderCodes = {
  men: "MEN",
  women: "WOMEN",
  unisex: "UNISEX",
};

// ==========================================
// SKU Generator
// ==========================================

const persianToEnglish = {
  ا: "a",
  آ: "a",
  أ: "a",
  إ: "e",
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
  ع: "a",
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
  ء: "",
  " ": "-",
};

function skuToken(value, fallback = "ITEM") {
  const normalized = String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[آأإ]/g, "ا")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[۰-۹]/g, (char) => "۰۱۲۳۴۵۶۷۸۹".indexOf(char).toString())
    .replace(/[٠-٩]/g, (char) => "٠١٢٣٤٥٦٧٨٩".indexOf(char).toString());

  const result = Array.from(normalized)
    .map((char) => persianToEnglish[char] ?? char)
    .join("")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 20)
    .replace(/-+$/g, "");

  return result || fallback;
}

function generateSku({ brand, category, product, color, gender, size }) {
  return [
    skuToken(brand, "BRAND"),
    skuToken(category, "CATEGORY"),
    skuToken(product, "PRODUCT"),
    skuToken(color, "COLOR"),
    genderCodes[gender] || "UNISEX",
    skuToken(size, "SIZE"),
  ].join("-");
}

// ==========================================
// Main Component
// ==========================================

export default function AddProductForm({ categories = [], brands = [] }) {
  // Main fields
  const [brandId, setBrandId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [productName, setProductName] = useState("");
  const [color, setColor] = useState("");
  const [gender, setGender] = useState("");

  // Variants
  const [variants, setVariants] = useState([]);

  // Images
  const [images, setImages] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);
  const [imageError, setImageError] = useState("");

  // Server Action
  const [state, formAction, isPending] = useActionState(createProductAction, {
    success: false,
    message: "",
  });

  const formRef = useRef(null);

  // Selected entities
  const selectedBrand = brands.find((item) => String(item.id) === brandId);

  const selectedCategory = categories.find(
    (item) => String(item.id) === categoryId,
  );

  const sizeType = selectedCategory?.size_type || "alpha";

  const availableSizes = useMemo(
    () => sizeProfiles[sizeType] || [],
    [sizeType],
  );

  // ==========================================
  // SKU generation
  // ==========================================

  function getGeneratedSku(size) {
    return generateSku({
      brand: selectedBrand?.name,
      category: selectedCategory?.name,
      product: productName,
      color,
      gender,
      size,
    });
  }

  // Update automatic SKUs when product information changes.
  // Manually edited SKUs are preserved.

  useEffect(() => {
    setVariants((current) => {
      let changed = false;

      const updated = current.map((variant) => {
        if (variant.skuEdited) {
          return variant;
        }

        const newSku = getGeneratedSku(variant.size);

        if (newSku === variant.sku) {
          return variant;
        }

        changed = true;

        return {
          ...variant,
          sku: newSku,
        };
      });

      return changed ? updated : current;
    });
  }, [
    brandId,
    categoryId,
    productName,
    color,
    gender,
    selectedBrand?.name,
    selectedCategory?.name,
  ]);

  // ==========================================
  // Stock
  // ==========================================

  const totalStock = variants.reduce(
    (total, variant) => total + (Number(variant.stock) || 0),
    0,
  );

  // ==========================================
  // Successful submission reset
  // ==========================================

  useEffect(() => {
    if (!state.success || !state.productId) return;

    formRef.current?.reset();

    setBrandId("");
    setCategoryId("");
    setProductName("");
    setColor("");
    setGender("");

    setVariants([]);
    setImages([]);
    setImageError("");
  }, [state.success, state.productId]);

  // ==========================================
  // Image previews
  // ==========================================

  useEffect(() => {
    const urls = images.map((file) => URL.createObjectURL(file));

    setPreviewImages(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [images]);

  // ==========================================
  // Variant management
  // ==========================================

  function toggleSize(size) {
    setVariants((current) => {
      const exists = current.some((variant) => variant.size === size);

      if (exists) {
        return current.filter((variant) => variant.size !== size);
      }

      return [
        ...current,
        {
          size,
          stock: 0,
          sku: getGeneratedSku(size),
          skuEdited: false,
        },
      ];
    });
  }

  function updateVariant(size, field, value) {
    setVariants((current) =>
      current.map((variant) => {
        if (variant.size !== size) return variant;

        return {
          ...variant,
          [field]: value,
          ...(field === "sku" ? { skuEdited: true } : {}),
        };
      }),
    );
  }

  function resetSku(size) {
    setVariants((current) =>
      current.map((variant) =>
        variant.size === size
          ? {
              ...variant,
              sku: getGeneratedSku(size),
              skuEdited: false,
            }
          : variant,
      ),
    );
  }

  // ==========================================
  // Image selection
  // ==========================================

  function handleImages(event) {
    const files = Array.from(event.target.files || []);

    setImageError("");

    const validFiles = [];
    let error = "";

    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        error = "فرمت یکی از تصاویر قابل قبول نیست.";
        continue;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        error = "حجم هر تصویر نباید بیشتر از ۵ مگابایت باشد.";
        continue;
      }

      validFiles.push(file);
    }

    setImages((current) => {
      const remaining = MAX_IMAGES - current.length;

      if (validFiles.length > remaining) {
        error = "حداکثر ۸ تصویر می‌توانید انتخاب کنید.";
      }

      return [...current, ...validFiles.slice(0, remaining)];
    });

    if (error) {
      setImageError(error);
    }

    event.target.value = "";
  }

  function removeImage(index) {
    setImages((current) => current.filter((_, i) => i !== index));
  }

  // ==========================================
  // Reset form
  // ==========================================

  function resetForm() {
    formRef.current?.reset();

    setBrandId("");
    setCategoryId("");
    setProductName("");
    setColor("");
    setGender("");

    setVariants([]);
    setImages([]);
    setImageError("");
  }

  // ==========================================
  // Submit
  // ==========================================

  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    startTransition(() => {
      formAction(formData);
    });
  }

  // ==========================================
  // Render
  // ==========================================

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      dir="rtl"
      className="mx-auto w-full min-w-0 max-w-5xl space-y-5 overflow-x-clip px-3 pb-28 pt-3 text-gray-900 sm:space-y-7 sm:px-5 sm:pb-8 sm:pt-5"
    >
      <input
        type="hidden"
        name="variants"
        value={JSON.stringify(
          variants.map(({ size, stock, sku }) => ({
            size,
            stock,
            sku,
          })),
        )}
      />

      <input type="hidden" name="imageCount" value={images.length} />

      {/* ====================================== */}
      {/* Server response */}
      {/* ====================================== */}

      {state.message && (
        <div
          role={state.success ? "status" : "alert"}
          className={`rounded-2xl border p-4 text-sm font-medium leading-7 ${
            state.success
              ? "border-brand-green/20 bg-brand-green/5 text-brand-green"
              : "border-brand-burgundy/20 bg-brand-bburgundy/5 text-brand-burgundy"
          }`}
        >
          <div className="flex items-start gap-2">
            {state.success ? (
              <Check size={19} className="mt-1 shrink-0" />
            ) : (
              <AlertCircle size={19} className="mt-1 shrink-0" />
            )}

            <div className="min-w-0">
              <p>{state.message}</p>

              {state.productId && (
                <p className="mt-1 text-xs opacity-70">
                  شناسه محصول: {state.productId}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ====================================== */}
      {/* Header */}
      {/* ====================================== */}

      <header className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-brand-green">
            <Package size={16} />
            <span>مدیریت محصولات</span>
          </div>

          <h1 className="text-xl font-black tracking-tight sm:text-2xl">
            ثبت محصول جدید
          </h1>

          <p className="mt-2 text-xs leading-6 text-gray-500 sm:text-sm">
            اطلاعات محصول جدید فروشگاه را وارد کنید.
          </p>
        </div>

        <div className="hidden shrink-0 items-center gap-2 rounded-full bg-brand-warm-cream px-4 py-2 text-xs font-bold text-brand-green sm:flex">
          <Layers3 size={15} />
          Product Management
        </div>
      </header>

      {/* ====================================== */}
      {/* 01 - Basic information */}
      {/* ====================================== */}

      <Section
        icon={<Package size={19} />}
        title="اطلاعات اصلی"
        description="مشخصات عمومی محصول"
        number="01"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          <Field label="نام محصول" required>
            <input
              name="name"
              type="text"
              required
              maxLength={200}
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="مثلاً Essentials Hoodie"
              className={inputClass}
            />
          </Field>

          <Field label="برند" required>
            <select
              name="brandId"
              required
              value={brandId}
              onChange={(e) => setBrandId(e.target.value)}
              className={inputClass}
            >
              <option value="" disabled>
                انتخاب برند
              </option>

              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="دسته‌بندی" required>
            <select
              name="categoryId"
              required
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setVariants([]);
              }}
              className={inputClass}
            >
              <option value="">انتخاب دسته‌بندی</option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="جنسیت" required>
            <select
              name="gender"
              required
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className={inputClass}
            >
              <option value="" disabled>
                انتخاب جنسیت
              </option>

              <option value="men">مردانه</option>
              <option value="women">زنانه</option>
              <option value="unisex">یونیسکس</option>
            </select>
          </Field>
        </div>
      </Section>

      {/* ====================================== */}
      {/* 02 - Color */}
      {/* ====================================== */}

      <Section
        icon={<Palette size={19} />}
        title="رنگ محصول"
        description="هر رنگ به‌عنوان یک محصول مستقل ثبت می‌شود."
        number="02"
      >
        <Field label="نام رنگ" required>
          <input
            name="color"
            type="text"
            required
            maxLength={50}
            value={color}
            onChange={(e) => setColor(e.target.value)}
            placeholder="مثلاً Black یا مشکی"
            className={inputClass}
          />
        </Field>
      </Section>

      {/* ====================================== */}
      {/* 03 - Price */}
      {/* ====================================== */}

      <Section
        icon={<Banknote size={19} />}
        title="قیمت‌گذاری"
        description="قیمت برای تمام سایزهای این محصول یکسان است."
        number="03"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          <Field label="قیمت فروش (تومان)" required>
            <input
              name="price"
              type="number"
              required
              min="1"
              step="1"
              placeholder="2500000"
              className={inputClass}
            />
          </Field>

          <Field label="قیمت قبل از تخفیف (تومان)">
            <input
              name="compareAtPrice"
              type="number"
              min="1"
              step="1"
              placeholder="2900000"
              className={inputClass}
            />
          </Field>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl bg-brand-warm-cream/60 p-3 text-xs leading-6 text-brand-green">
          <AlertCircle size={16} className="mt-1 shrink-0" />
          قیمت واردشده برای تمام سایزهای این محصول اعمال خواهد شد.
        </div>
      </Section>

      {/* ====================================== */}
      {/* 04 - Sizes and stock */}
      {/* ====================================== */}

      <Section
        icon={<Ruler size={19} />}
        title="سایزبندی و موجودی"
        description="سایزها بر اساس دسته‌بندی انتخابی نمایش داده می‌شوند."
        number="04"
      >
        {!categoryId ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-4 py-10 text-center">
            <Ruler size={28} className="text-gray-400" />

            <p className="mt-3 text-sm font-bold text-gray-600">
              ابتدا دسته‌بندی محصول را انتخاب کنید.
            </p>

            <p className="mt-2 text-xs text-gray-400">
              سپس می‌توانید سایزهای موجود را مشخص کنید.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-gray-600">
                انتخاب سایزهای موجود
              </span>

              <span className="rounded-full bg-brand-green/10 px-3 py-1 text-xs font-bold text-brand-green">
                {variants.length} سایز انتخاب شده
              </span>
            </div>

            {/* Size selector */}

            <div className="mt-4 flex flex-wrap gap-2">
              {availableSizes.map((size) => {
                const active = variants.some((item) => item.size === size);

                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleSize(size)}
                    aria-pressed={active}
                    className={`flex h-12 min-w-12 items-center justify-center gap-1.5 rounded-xl border px-3 text-sm font-bold transition active:scale-95 ${
                      active
                        ? "border-brand-green bg-brand-green text-white shadow-sm"
                        : "border-gray-200 bg-white text-gray-600 hover:border-brand-green hover:text-brand-green"
                    }`}
                  >
                    {active && <Check size={14} />}
                    {size}
                  </button>
                );
              })}
            </div>

            {/* Variant list */}

            {variants.length > 0 && (
              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">
                    مدیریت موجودی و SKU سایزها
                  </h3>

                  <span className="text-xs text-gray-400">
                    {variants.length} مورد
                  </span>
                </div>

                {variants.map((variant) => (
                  <div
                    key={variant.size}
                    className="rounded-2xl border border-gray-100 bg-gray-50/80 p-3 sm:p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-brand-green px-2 text-xs font-black text-white">
                        {variant.size}
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleSize(variant.size)}
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-brand-burgundy transition hover:bg-brand-burgundy/10"
                        aria-label={`حذف سایز ${variant.size}`}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <Field label="موجودی">
                        <input
                          type="number"
                          min="0"
                          step="1"
                          inputMode="numeric"
                          aria-label={`موجودی ${variant.size}`}
                          value={variant.stock}
                          onChange={(event) =>
                            updateVariant(
                              variant.size,
                              "stock",
                              event.target.value === ""
                                ? ""
                                : Number(event.target.value),
                            )
                          }
                          placeholder="تعداد"
                          className={inputClass}
                        />
                      </Field>

                      <Field label="SKU">
                        <input
                          type="text"
                          maxLength={100}
                          dir="ltr"
                          autoComplete="off"
                          spellCheck={false}
                          aria-label={`SKU ${variant.size}`}
                          value={variant.sku}
                          onChange={(event) =>
                            updateVariant(
                              variant.size,
                              "sku",
                              event.target.value.toUpperCase(),
                            )
                          }
                          placeholder="AUTO SKU"
                          className={`${inputClass} text-xs font-mono tracking-wide`}
                        />
                      </Field>
                    </div>

                    {/* SKU status and reset */}

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-[11px]">
                        {variant.skuEdited ? (
                          <>
                            <AlertCircle
                              size={13}
                              className="text-brand-burgundy"
                            />
                            <span className="text-brand-burgundy">
                              ویرایش دستی SKU
                            </span>
                          </>
                        ) : (
                          <>
                            <Sparkles size={13} className="text-brand-green" />
                            <span className="text-brand-green">
                              تولید خودکار SKU
                            </span>
                          </>
                        )}
                      </div>

                      {variant.skuEdited && (
                        <button
                          type="button"
                          onClick={() => resetSku(variant.size)}
                          className="flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold text-brand-green transition hover:bg-brand-green/10"
                        >
                          <RefreshCw size={13} />
                          بازگشت به خودکار
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {/* Total stock */}

                <div className="flex items-center justify-between gap-3 rounded-2xl bg-brand-green p-4 text-white">
                  <div>
                    <p className="text-xs text-white/70">مجموع موجودی انبار</p>

                    <p className="mt-1 text-sm font-bold">
                      تمام سایزهای انتخاب‌شده
                    </p>
                  </div>

                  <div className="text-left">
                    <strong className="text-2xl font-black tabular-nums">
                      {totalStock.toLocaleString("fa-IR")}
                    </strong>

                    <span className="mr-1 text-xs text-white/70">عدد</span>
                  </div>
                </div>
              </div>
            )}

            {variants.length === 0 && (
              <p className="mt-5 rounded-xl bg-brand-warm-cream/60 p-3 text-xs leading-6 text-brand-green">
                حداقل یک سایز برای محصول انتخاب کنید.
              </p>
            )}
          </>
        )}
      </Section>

      {/* ====================================== */}
      {/* 05 - Images */}
      {/* ====================================== */}

      <Section
        icon={<ImagePlus size={19} />}
        title="تصاویر محصول"
        description="حداکثر ۸ تصویر با حجم حداکثر ۵ مگابایت."
        number="05"
      >
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand-green/30 bg-brand-warm-cream/30 px-4 py-9 text-center transition hover:border-brand-green hover:bg-brand-warm-cream/60">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-green text-white">
            <ImagePlus size={25} />
          </div>

          <span className="mt-4 text-sm font-bold text-gray-800">
            انتخاب تصاویر محصول
          </span>

          <span className="mt-2 text-xs leading-6 text-gray-500">
            تصاویر با فرمت JPG، PNG، WebP یا AVIF
          </span>

          <span className="mt-3 rounded-full bg-brand-green/10 px-4 py-2 text-xs font-bold text-brand-green">
            {images.length} از ۸ تصویر
          </span>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            onChange={handleImages}
            disabled={images.length >= MAX_IMAGES}
            className="hidden"
          />
        </label>

        {imageError && (
          <p className="mt-3 flex items-center gap-2 text-xs leading-6 text-brand-burgundy">
            <AlertCircle size={15} />
            {imageError}
          </p>
        )}

        {previewImages.length > 0 && (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {previewImages.map((url, index) => (
              <div
                key={url}
                className="group relative overflow-hidden rounded-xl border border-gray-200 bg-gray-50"
              >
                <img
                  src={url}
                  alt={`تصویر محصول ${index + 1}`}
                  className="aspect-[3/4] w-full object-cover"
                />

                {index === 0 && (
                  <span className="absolute bottom-2 right-2 rounded-lg bg-brand-green px-2.5 py-1.5 text-[10px] font-bold text-white">
                    تصویر اصلی
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute left-2 top-2 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-burgundy shadow-md transition hover:bg-brand-burgundy hover:text-white"
                  aria-label="حذف تصویر"
                >
                  <X size={17} />
                </button>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* ====================================== */}
      {/* 06 - Description */}
      {/* ====================================== */}

      <Section
        icon={<FileText size={19} />}
        title="توضیحات محصول"
        description="اطلاعات تکمیلی برای مشتریان."
        number="06"
      >
        <div className="space-y-4">
          <Field label="توضیحات">
            <textarea
              name="description"
              rows={5}
              maxLength={5000}
              placeholder="توضیحات کامل محصول..."
              className={`${inputClass} resize-y`}
            />
          </Field>

          <Field label="جنس و مشخصات">
            <textarea
              name="about"
              rows={4}
              maxLength={5000}
              placeholder="جنس پارچه، نوع دوخت و..."
              className={`${inputClass} resize-y`}
            />
          </Field>

          <Field label="قواره لباس">
            <select name="fit" defaultValue="" className={inputClass}>
              <option value="">انتخاب قواره لباس</option>

              <option value="oversized">لش (قواره بزرگ و گشاد)</option>

              <option value="regular">استاندارد (قواره معمولی)</option>

              <option value="slim">جذب (قواره اندامی)</option>

              <option value="relaxed">آزاد (راحت و کمی گشاد)</option>
            </select>
          </Field>

          <p className="text-[11px] leading-5 text-gray-400">
            قواره لباس مشخص می‌کند لباس نسبت به فرم معمول بدن چقدر تنگ یا آزاد
            طراحی شده است.
          </p>
        </div>
      </Section>

      {/* ====================================== */}
      {/* 07 - Care instructions */}
      {/* ====================================== */}

      <Section
        icon={<WashingMachine size={19} />}
        title="شست‌وشو و نگهداری"
        description="راهنمای مراقبت از محصول برای حفظ کیفیت و طول عمر آن."
        number="07"
      >
        <div className="space-y-4">
          <Field label="روش شست‌وشو">
            <select name="washingMethod" defaultValue="" className={inputClass}>
              <option value="">انتخاب روش شست‌وشو</option>

              <option value="machine">شست‌وشو با ماشین لباسشویی</option>

              <option value="hand">شست‌وشو با دست</option>

              <option value="dry-clean">خشکشویی</option>

              <option value="no-wash">عدم شست‌وشو</option>
            </select>
          </Field>

          <Field label="دمای مناسب آب">
            <select
              name="washingTemperature"
              defaultValue=""
              className={inputClass}
            >
              <option value="">انتخاب دما</option>
              <option value="cold">آب سرد (حداکثر ۳۰ درجه)</option>
              <option value="30">۳۰ درجه سانتی‌گراد</option>
              <option value="40">۴۰ درجه سانتی‌گراد</option>
              <option value="60">۶۰ درجه سانتی‌گراد</option>
            </select>
          </Field>

          <Field label="نحوه خشک‌کردن">
            <select name="dryingMethod" defaultValue="" className={inputClass}>
              <option value="">انتخاب روش خشک‌کردن</option>

              <option value="shade">خشک‌کردن در سایه</option>
              <option value="flat">خشک‌کردن روی سطح صاف</option>
              <option value="hanger">آویزان کردن</option>
              <option value="machine">خشک‌کن ماشین لباسشویی</option>
              <option value="none">بدون محدودیت خاص</option>
            </select>
          </Field>

          <Field label="نحوه اتوکشی">
            <select name="ironingMethod" defaultValue="" className={inputClass}>
              <option value="">انتخاب روش اتوکشی</option>

              <option value="low">حرارت کم</option>
              <option value="medium">حرارت متوسط</option>
              <option value="high">حرارت زیاد</option>
              <option value="inside-out">اتو از پشت لباس</option>
              <option value="no-iron">عدم نیاز به اتوکشی</option>
            </select>
          </Field>

          <Field label="بایدها">
            <textarea
              name="careDos"
              rows={3}
              maxLength={2000}
              placeholder={
                "مثلاً:\n- شست‌وشو با آب سرد\n- شست‌وشو با لباس‌های همرنگ"
              }
              className={`${inputClass} resize-y`}
            />
          </Field>

          <Field label="نبایدها">
            <textarea
              name="careDonts"
              rows={3}
              maxLength={2000}
              placeholder={
                "مثلاً:\n- از سفیدکننده استفاده نشود\n- در معرض نور مستقیم خورشید قرار نگیرد"
              }
              className={`${inputClass} resize-y`}
            />
          </Field>

          <Field label="سایر نکات نگهداری">
            <textarea
              name="careNotes"
              rows={3}
              maxLength={2000}
              placeholder="توصیه‌های تکمیلی برای نگهداری محصول..."
              className={`${inputClass} resize-y`}
            />
          </Field>
        </div>
      </Section>

      {/* ====================================== */}
      {/* Footer */}
      {/* ====================================== */}

      <div className="sticky bottom-0 z-20 -mx-4 border-t border-gray-200 bg-white/95 px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-xl sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0 sm:pb-0 sm:backdrop-blur-none">
        <div className="mx-auto flex max-w-5xl gap-3">
          <button
            type="button"
            onClick={resetForm}
            disabled={isPending}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50 sm:flex-none sm:px-6"
          >
            <RotateCcw size={16} />
            پاک کردن
          </button>

          <button
            type="submit"
            disabled={
              isPending ||
              !brandId ||
              !categoryId ||
              !productName.trim() ||
              !color.trim() ||
              !gender ||
              variants.length === 0 ||
              variants.some(
                (item) =>
                  !Number.isSafeInteger(item.stock) ||
                  item.stock < 0 ||
                  !item.sku.trim(),
              )
            }
            className="flex h-12 flex-[2] items-center justify-center gap-2 rounded-xl bg-brand-green px-5 text-sm font-bold text-white shadow-lg shadow-brand-green/15 transition hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none sm:flex-none sm:px-10"
          >
            {isPending ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                در حال ثبت محصول...
              </>
            ) : (
              <>
                <Check size={18} />
                ثبت محصول
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}

// ==========================================
// Section Component
// ==========================================

function Section({ icon, title, description, number, children }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm shadow-gray-200/30 transition-shadow duration-200 hover:shadow-md hover:shadow-gray-200/40">
      <div className="flex min-w-0 items-center gap-3 border-b border-gray-100 px-3.5 py-4 sm:px-6 sm:py-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/10 text-brand-green sm:h-11 sm:w-11">
          {icon}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-black text-gray-900 sm:text-base">
              {title}
            </h2>

            <span className="rounded-md bg-brand-warm-cream px-2 py-0.5 text-[10px] font-bold text-brand-green">
              {number}
            </span>
          </div>

          <p className="mt-1 text-[11px] leading-5 text-gray-400 sm:text-xs">
            {description}
          </p>
        </div>
      </div>

      <div className="min-w-0 space-y-4 p-3.5 sm:space-y-5 sm:p-6">
        {children}
      </div>
    </section>
  );
}

// ==========================================
// Field Component
// ==========================================

function Field({ label, required, children }) {
  return (
    <label className="block min-w-0 space-y-2">
      <span className="flex flex-wrap items-center gap-1 text-xs font-bold text-gray-700 sm:text-sm">
        {label}

        {required && <span className="text-brand-burgundy">*</span>}
      </span>

      {children}
    </label>
  );
}
