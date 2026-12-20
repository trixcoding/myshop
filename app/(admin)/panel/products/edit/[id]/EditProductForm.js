"use client";

import {
  useState,
  useMemo,
  useActionState,
  startTransition,
  useEffect,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Package,
  Palette,
  Ruler,
  Banknote,
  FileText,
  WashingMachine,
  Check,
  AlertCircle,
  Trash2,
  RotateCcw,
  ImageIcon,
  ArrowRight,
} from "lucide-react";

import { updateProductAction } from "./actions";

const sizeProfiles = {
  alpha: ["XS", "S", "M", "L", "XL", "XXL", "XXXL"],
  numeric: ["28", "30", "32", "34", "36", "38", "40", "42"],
  shoe: ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45"],
  free: ["FREE"],
  none: ["ONE_SIZE"],
};

const inputClass =
  "w-full min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-brand-green focus:ring-4 focus:ring-brand-green/10";

function normalizeId(value) {
  return String(value ?? "");
}

function normalizeStock(value) {
  const number = Number(value);
  return Number.isSafeInteger(number) && number >= 0 ? number : 0;
}

function getInitialVariants(product) {
  return (product.variants || [])
    .filter((variant) => variant.is_active)
    .map((variant) => ({
      id: variant.id,
      size: variant.size,
      sku: variant.sku || "",
      stock: normalizeStock(variant.stock),
    }));
}

export default function EditProductForm({
  product,
  brands = [],
  categories = [],
}) {
  const router = useRouter();

  const [categoryId, setCategoryId] = useState(
    normalizeId(product.category_id),
  );

  const [variants, setVariants] = useState(() => getInitialVariants(product));

  // نگهداری اطلاعات سایزهای حذف‌شده هنگام تغییر دسته‌بندی
  const [variantCache, setVariantCache] = useState(() => {
    const cache = {};

    for (const variant of product.variants || []) {
      cache[variant.size] = {
        id: variant.id,
        size: variant.size,
        sku: variant.sku || "",
        stock: normalizeStock(variant.stock),
      };
    }

    return cache;
  });

  const [state, formAction, isPending] = useActionState(updateProductAction, {
    success: false,
    message: "",
  });

  useEffect(() => {
    if (!state.message) return;

    if (state.success) {
      toast.success(state.message, {
        duration: 5000,

        classNames: {
          toast:
            "!bg-brand-green !text-white !border !border-white/10 !rounded-2xl !shadow-2xl !px-4 !py-4 !w-[calc(100vw-32px)] sm:!w-[420px]",

          title: "!text-sm !font-bold !text-white",

          description: "!text-xs !text-white/75",

          actionButton:
            "!bg-white !text-brand-green !font-bold !text-sm !rounded-xl !px-5 !py-3 !min-h-11 !min-w-32 hover:!bg-white/90 active:!scale-95 transition-all",

          closeButton:
            "!bg-white/10 !text-white !border-white/20 hover:!bg-white/20",
        },

        action: {
          label: "مشاهده محصولات",
          onClick: () => router.push("/panel/products"),
        },
      });

      return;
    }

    toast.error(state.message, {
      duration: 5000,

      classNames: {
        toast:
          "!bg-brand-bburgundy !text-white !border !border-white/10 !rounded-2xl !shadow-2xl !px-4 !py-4 !w-[calc(100vw-32px)] sm:!w-[420px]",

        title: "!text-sm !font-bold !text-white",

        description: "!text-xs !text-white/75",

        closeButton:
          "!bg-white/10 !text-white !border-white/20 hover:!bg-white/20",
      },
    });
  }, [state.message, state.success, router]);
  // پیدا کردن دسته‌بندی انتخاب‌شده
  const selectedCategory = useMemo(
    () => categories.find((item) => normalizeId(item.id) === categoryId),
    [categories, categoryId],
  );

  // نوع سایزبندی دسته‌بندی
  const sizeType = selectedCategory?.size_type || "alpha";

  // سایزهای مجاز
  const availableSizes = useMemo(
    () => sizeProfiles[sizeType] || [],
    [sizeType],
  );

  // مجموع موجودی
  const totalStock = variants.reduce(
    (total, variant) => total + (Number(variant.stock) || 0),
    0,
  );

  const hasInvalidStock = variants.some(
    (variant) =>
      !Number.isSafeInteger(variant.stock) ||
      variant.stock < 0 ||
      variant.stock > 2147483647,
  );

  // تغییر دسته‌بندی و سایزبندی
  function handleCategoryChange(value) {
    const nextCategoryId = normalizeId(value);

    const nextCategory = categories.find(
      (item) => normalizeId(item.id) === nextCategoryId,
    );

    if (!nextCategory) return;

    const nextSizes = sizeProfiles[nextCategory.size_type] || [];

    // ذخیره اطلاعات سایزهای فعلی
    const nextCache = { ...variantCache };

    variants.forEach((variant) => {
      nextCache[variant.size] = { ...variant };
    });

    setVariantCache(nextCache);

    // فقط سایزهای قبلی که در دسته‌بندی جدید مجاز هستند باقی می‌مانند
    setVariants((current) =>
      current.filter((variant) => nextSizes.includes(variant.size)),
    );

    setCategoryId(nextCategoryId);
  }
  // انتخاب یا حذف سایز
  function toggleSize(size) {
    const existing = variants.find((variant) => variant.size === size);

    if (existing) {
      setVariantCache((current) => ({
        ...current,
        [size]: { ...existing },
      }));

      setVariants((current) =>
        current.filter((variant) => variant.size !== size),
      );

      return;
    }

    const cachedVariant = variantCache[size];

    setVariants((current) => {
      if (current.some((variant) => variant.size === size)) {
        return current;
      }

      return [
        ...current,
        {
          id: cachedVariant?.id || null,
          size,
          sku: cachedVariant?.sku || "",
          stock: cachedVariant?.stock ?? 0,
        },
      ];
    });
  }

  // ویرایش موجودی و SKU
  function updateVariant(size, field, value) {
    setVariants((current) =>
      current.map((variant) =>
        variant.size === size ? { ...variant, [field]: value } : variant,
      ),
    );
  }

  // ارسال فرم
  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    startTransition(() => {
      formAction(formData);
    });
  }

  // بازنشانی فرم
  function resetForm(event) {
    event.preventDefault();

    event.currentTarget.form?.reset();

    setCategoryId(normalizeId(product.category_id));
    setVariants(getInitialVariants(product));

    const cache = {};

    for (const variant of product.variants || []) {
      cache[variant.size] = {
        id: variant.id,
        size: variant.size,
        sku: variant.sku || "",
        stock: normalizeStock(variant.stock),
      };
    }

    setVariantCache(cache);
  }

  const care = product.care_instructions || {};

  return (
    <form
      onSubmit={handleSubmit}
      dir="rtl"
      className="mx-auto w-full min-w-0 max-w-5xl space-y-5 overflow-x-clip px-3 pb-28 pt-3 text-gray-900 sm:space-y-7 sm:px-5 sm:pb-8 sm:pt-5"
    >
      <input type="hidden" name="productId" value={product.id} />

      <input type="hidden" name="variants" value={JSON.stringify(variants)} />

      {/* Feedback */}

      {state.message && (
        <div
          role="status"
          className={`rounded-xl border p-4 text-sm font-medium leading-7 ${
            state.success
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {state.success ? <Check size={18} /> : <AlertCircle size={18} />}

            <span>{state.message}</span>
          </div>

          {state.productId && (
            <p className="mt-1 text-xs">شناسه محصول: {state.productId}</p>
          )}
        </div>
      )}

      {/* Header */}

      <header className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-brand-green">
            <Package size={16} />
            مدیریت محصولات
          </div>

          <h1 className="text-xl font-black tracking-tight sm:text-2xl">
            ویرایش محصول
          </h1>

          <p className="mt-2 text-xs leading-6 text-gray-500 sm:text-sm">
            اطلاعات محصول {product.name} را ویرایش کنید.
          </p>

          <p className="mt-1 text-xs text-gray-400">شناسه: {product.id}</p>
        </div>

        <button
          type="button"
          onClick={() => router.back()}
          className="flex h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-bold text-gray-600 transition hover:bg-gray-50"
        >
          <ArrowRight size={17} />
          بازگشت
        </button>
      </header>

      {/* 01 Basic Information */}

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
              defaultValue={product.name}
              className={inputClass}
            />
          </Field>

          <Field label="برند" required>
            <select
              name="brandId"
              required
              defaultValue={normalizeId(product.brand_id)}
              className={inputClass}
            >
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
              onChange={(event) => handleCategoryChange(event.target.value)}
              className={inputClass}
            >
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
              defaultValue={product.gender}
              className={inputClass}
            >
              <option value="men">مردانه</option>
              <option value="women">زنانه</option>
              <option value="unisex">یونیسکس</option>
            </select>
          </Field>
        </div>
      </Section>

      {/* 02 Color */}

      <Section
        icon={<Palette size={19} />}
        title="رنگ محصول"
        description="رنگ مشترک تمام سایزهای محصول"
        number="02"
      >
        <Field label="نام رنگ" required>
          <input
            name="color"
            type="text"
            required
            maxLength={50}
            defaultValue={product.variants[0]?.color || ""}
            placeholder="مثلاً مشکی"
            className={inputClass}
          />
        </Field>
      </Section>

      {/* 03 Pricing */}

      <Section
        icon={<Banknote size={19} />}
        title="قیمت‌گذاری"
        description="قیمت برای تمام سایزهای محصول"
        number="03"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="قیمت فروش (تومان)" required>
            <input
              name="price"
              type="number"
              required
              min="1"
              step="1"
              defaultValue={product.price}
              className={inputClass}
            />
          </Field>

          <Field label="قیمت قبل از تخفیف (تومان)">
            <input
              name="compareAtPrice"
              type="number"
              min="1"
              step="1"
              defaultValue={product.compare_at_price ?? ""}
              className={inputClass}
            />
          </Field>
        </div>

        <div className="flex items-start gap-2 rounded-xl bg-brand-warm-cream/60 p-3 text-xs leading-6 text-brand-green">
          <AlertCircle size={16} className="mt-1 shrink-0" />
          قیمت واردشده برای تمام سایزهای محصول اعمال می‌شود.
        </div>
      </Section>

      {/* 04 Sizes */}

      <Section
        icon={<Ruler size={19} />}
        title="سایزبندی و موجودی"
        description="مدیریت سایزها و موجودی انبار"
        number="04"
      >
        <div className="rounded-xl border border-brand-green/15 bg-brand-green/5 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-gray-600">
              نوع سایزبندی دسته‌بندی انتخاب‌شده
            </span>

            <span className="rounded-lg bg-brand-green px-3 py-1.5 text-xs font-bold text-white">
              {sizeType}
            </span>
          </div>

          <p className="mt-2 text-xs text-gray-500">
            با تغییر دسته‌بندی، سایزهای قابل انتخاب به‌صورت خودکار تغییر
            می‌کنند.
          </p>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-gray-600">
            انتخاب سایزهای محصول
          </span>

          <span className="rounded-full bg-brand-green/10 px-3 py-1 text-xs font-bold text-brand-green">
            {variants.length} سایز انتخاب شده
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {availableSizes.map((size) => {
            const active = variants.some((variant) => variant.size === size);

            return (
              <button
                key={size}
                type="button"
                onClick={() => toggleSize(size)}
                aria-pressed={active}
                className={`flex h-12 min-w-12 items-center justify-center gap-1.5 rounded-xl border px-3 text-sm font-bold transition active:scale-95 ${
                  active
                    ? "border-brand-green bg-brand-green text-white"
                    : "border-gray-200 bg-white text-gray-600 hover:border-brand-green hover:text-brand-green"
                }`}
              >
                {active && <Check size={14} />}
                {size}
              </button>
            );
          })}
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
                className="flex h-9 w-9 items-center justify-center rounded-xl text-brand-burgundy transition hover:bg-brand-burgundy/10"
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
                  max="2147483647"
                  step="1"
                  inputMode="numeric"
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
                  className={inputClass}
                />
              </Field>

              <Field label="SKU">
                <input
                  type="text"
                  dir="ltr"
                  maxLength={100}
                  value={variant.sku}
                  onChange={(event) =>
                    updateVariant(variant.size, "sku", event.target.value)
                  }
                  className={inputClass}
                />
              </Field>
            </div>
          </div>
        ))}

        {variants.length === 0 && (
          <p className="rounded-xl bg-brand-warm-cream/60 p-3 text-xs leading-6 text-brand-green">
            حداقل یک سایز انتخاب کنید.
          </p>
        )}

        <div className="flex items-center justify-between gap-3 rounded-2xl bg-brand-green p-4 text-white">
          <div>
            <p className="text-xs text-white/70">مجموع موجودی انبار</p>

            <p className="mt-1 text-sm font-bold">تمام سایزهای انتخاب‌شده</p>
          </div>

          <div className="text-left">
            <strong className="text-2xl font-black tabular-nums">
              {totalStock.toLocaleString("fa-IR")}
            </strong>

            <span className="mr-1 text-xs text-white/70">عدد</span>
          </div>
        </div>
      </Section>

      {/* 05 Images */}

      <Section
        icon={<ImageIcon size={19} />}
        title="تصاویر محصول"
        description="تصاویر فعلی محصول"
        number="05"
      >
        {product.images?.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {product.images.map((image) => (
              <div
                key={image.id}
                className="relative overflow-hidden rounded-xl border border-gray-200 bg-gray-50"
              >
                <img
                  src={image.url}
                  alt={image.alt || product.name}
                  className="aspect-[3/4] w-full object-cover"
                />

                {image.is_primary && (
                  <span className="absolute bottom-2 right-2 rounded-lg bg-brand-green px-2.5 py-1.5 text-[10px] font-bold text-white">
                    تصویر اصلی
                  </span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl bg-gray-50 p-5 text-sm text-gray-500">
            تصویری برای این محصول ثبت نشده است.
          </p>
        )}

        <p className="text-xs leading-6 text-gray-400">
          تصاویر فعلی حفظ می‌شوند. آپلود و حذف تصاویر در این نسخه هنوز به Liara
          Object Storage متصل نشده است.
        </p>
      </Section>

      {/* 06 Description */}

      <Section
        icon={<FileText size={19} />}
        title="توضیحات محصول"
        description="اطلاعات تکمیلی برای مشتریان"
        number="06"
      >
        <Field label="توضیحات">
          <textarea
            name="description"
            rows={5}
            maxLength={5000}
            defaultValue={product.description || ""}
            className={`${inputClass} resize-y`}
          />
        </Field>

        <Field label="جنس و مشخصات">
          <textarea
            name="about"
            rows={4}
            maxLength={5000}
            defaultValue={product.about || ""}
            className={`${inputClass} resize-y`}
          />
        </Field>

        <Field label="قواره لباس">
          <select
            name="fit"
            defaultValue={product.fit || "regular"}
            className={inputClass}
          >
            <option value="oversized">لش (قواره بزرگ و گشاد)</option>
            <option value="regular">استاندارد (قواره معمولی)</option>
            <option value="slim">جذب (قواره اندامی)</option>
            <option value="relaxed">آزاد (راحت و کمی گشاد)</option>
          </select>
        </Field>
      </Section>

      {/* 07 Care Instructions */}

      <Section
        icon={<WashingMachine size={19} />}
        title="شست‌وشو و نگهداری"
        description="راهنمای مراقبت از محصول"
        number="07"
      >
        <Field label="روش شست‌وشو">
          <select
            name="washingMethod"
            defaultValue={care.washingMethod || ""}
            className={inputClass}
          >
            <option value="">انتخاب روش شست‌وشو</option>
            <option value="machine">ماشین لباسشویی</option>
            <option value="hand">شست‌وشو با دست</option>
            <option value="dry-clean">خشکشویی</option>
            <option value="no-wash">عدم شست‌وشو</option>
          </select>
        </Field>

        <Field label="دمای مناسب آب">
          <select
            name="washingTemperature"
            defaultValue={care.washingTemperature || ""}
            className={inputClass}
          >
            <option value="">انتخاب دما</option>
            <option value="cold">آب سرد</option>
            <option value="30">۳۰ درجه</option>
            <option value="40">۴۰ درجه</option>
            <option value="60">۶۰ درجه</option>
          </select>
        </Field>

        <Field label="نحوه خشک‌کردن">
          <select
            name="dryingMethod"
            defaultValue={care.dryingMethod || ""}
            className={inputClass}
          >
            <option value="">انتخاب روش خشک‌کردن</option>
            <option value="shade">خشک‌کردن در سایه</option>
            <option value="flat">سطح صاف</option>
            <option value="hanger">آویزان کردن</option>
            <option value="machine">خشک‌کن</option>
            <option value="none">بدون محدودیت</option>
          </select>
        </Field>

        <Field label="نحوه اتوکشی">
          <select
            name="ironingMethod"
            defaultValue={care.ironingMethod || ""}
            className={inputClass}
          >
            <option value="">انتخاب روش اتوکشی</option>
            <option value="low">حرارت کم</option>
            <option value="medium">حرارت متوسط</option>
            <option value="high">حرارت زیاد</option>
            <option value="inside-out">از پشت لباس</option>
            <option value="no-iron">عدم نیاز به اتوکشی</option>
          </select>
        </Field>

        <Field label="بایدها">
          <textarea
            name="careDos"
            rows={3}
            maxLength={2000}
            defaultValue={care.careDos || ""}
            className={`${inputClass} resize-y`}
          />
        </Field>

        <Field label="نبایدها">
          <textarea
            name="careDonts"
            rows={3}
            maxLength={2000}
            defaultValue={care.careDonts || ""}
            className={`${inputClass} resize-y`}
          />
        </Field>

        <Field label="سایر نکات نگهداری">
          <textarea
            name="careNotes"
            rows={3}
            maxLength={2000}
            defaultValue={care.careNotes || ""}
            className={`${inputClass} resize-y`}
          />
        </Field>
      </Section>

      {/* Footer */}

      <div className="sticky bottom-0 z-20 -mx-4 border-t border-gray-200 bg-white/95 px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-xl sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
        <div className="mx-auto flex max-w-5xl gap-3">
          <button
            type="button"
            onClick={resetForm}
            disabled={isPending}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 sm:flex-none sm:px-6"
          >
            <RotateCcw size={16} />
            بازنشانی
          </button>

          <button
            type="submit"
            disabled={
              isPending ||
              !categoryId ||
              variants.length === 0 ||
              hasInvalidStock
            }
            className="flex h-12 flex-[2] items-center justify-center gap-2 rounded-xl bg-brand-green px-5 text-sm font-bold text-white shadow-lg shadow-brand-green/15 transition hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none sm:flex-none sm:px-10"
          >
            {isPending ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                در حال ذخیره...
              </>
            ) : (
              <>
                <Check size={18} />
                ذخیره تغییرات
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}

function Section({ icon, title, description, number, children }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm shadow-gray-200/30">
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
