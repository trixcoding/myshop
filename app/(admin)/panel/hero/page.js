"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Upload,
  Film,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

const ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/webm",
];

function isVideoUrl(url = "") {
  return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url);
}

function toBrowserMediaUrl(value = "") {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("/") ||
    /^https?:\/\//i.test(trimmed)
  ) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function withCacheBust(url = "", stamp = "") {
  if (!url || !stamp) return url;
  if (url.startsWith("blob:") || url.startsWith("data:")) return url;
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}v=${stamp}`;
}

async function readApiResponse(res) {
  const rawText = await res.text();
  if (!rawText) return {};
  try {
    return JSON.parse(rawText);
  } catch {
    const statusHint =
      res.status === 413
        ? "حجم ویدیو از محدودیت سرور یا Nginx بیشتر است."
        : res.status === 307 || res.status === 302 || res.status === 401
          ? "درخواست به صفحه ورود یا مسیر دیگری ریدایرکت شد."
          : `پاسخ نامعتبر از سرور دریافت شد (کد ${res.status}).`;
    throw new Error(statusHint);
  }
}

export default function HeroPanelPage() {
  const inputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState("");
  const [currentHero, setCurrentHero] = useState(null);
  const [remotePreviewUrl, setRemotePreviewUrl] = useState("");
  const [cacheStamp, setCacheStamp] = useState("");
  const [mediaError, setMediaError] = useState(false);
  const [loadingCurrent, setLoadingCurrent] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  async function fetchCurrentHero() {
    setLoadingCurrent(true);
    setMediaError(false);
    const stamp = String(Date.now());
    try {
      const res = await fetch(`/panel/hero/api?t=${stamp}`, {
        cache: "no-store",
      });
      const data = await readApiResponse(res);
      if (res.ok) {
        setCurrentHero(data.option || null);
        setRemotePreviewUrl(data.previewUrl || data.option?.hero || "");
        setCacheStamp(stamp);
      } else {
        setStatus({
          type: "error",
          message: data.error || "امکان دریافت اطلاعات هیرو وجود ندارد.",
        });
      }
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error?.message ||
          "ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.",
      });
    } finally {
      setLoadingCurrent(false);
    }
  }

  useEffect(() => {
    fetchCurrentHero();
  }, []);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  function handleFileChange(event) {
    const selected = event.target.files?.[0];
    setStatus({ type: "", message: "" });
    setMediaError(false);

    if (!selected) return;

    if (!ACCEPTED_TYPES.includes(selected.type)) {
      setStatus({
        type: "error",
        message:
          "فرمت انتخاب‌شده مجاز نیست. از فایل‌های تصویری یا ویدیویی استاندارد استفاده کنید.",
      });
      return;
    }

    if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    setFile(selected);
    setLocalPreviewUrl(URL.createObjectURL(selected));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!file) {
      setStatus({
        type: "error",
        message: "لطفاً ابتدا یک تصویر یا ویدیو انتخاب کنید.",
      });
      return;
    }

    setUploading(true);
    setStatus({ type: "", message: "" });
    setMediaError(false);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/panel/hero/api", {
        method: "POST",
        body: formData,
        redirect: "manual",
      });

      if (
        res.type === "opaqueredirect" ||
        (res.status >= 300 && res.status < 400)
      ) {
        throw new Error(
          "درخواست آپلود ریدایرکت شد. دسترسی مسیر /panel/hero/api را بررسی کنید.",
        );
      }

      const data = await readApiResponse(res);
      if (!res.ok) {
        throw new Error(data.error || "انتشار فایل با خطا مواجه شد.");
      }

      const stamp = String(Date.now());
      setCurrentHero(data.option);
      setRemotePreviewUrl(data.previewUrl || data.option?.hero || "");
      setCacheStamp(stamp);
      setFile(null);
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
        setLocalPreviewUrl("");
      }
      if (inputRef.current) inputRef.current.value = "";

      setStatus({
        type: "success",
        message: "فایل هیرو با موفقیت منتشر و جایگزین نسخه قبلی شد.",
      });
    } catch (error) {
      setStatus({
        type: "error",
        message: error?.message || "خطایی در ثبت فایل رخ داد.",
      });
    } finally {
      setUploading(false);
    }
  }

  const rawActiveUrl =
    localPreviewUrl || remotePreviewUrl || currentHero?.hero || "";
  const browserUrl = toBrowserMediaUrl(rawActiveUrl);
  const activeUrl = localPreviewUrl
    ? browserUrl
    : withCacheBust(browserUrl, cacheStamp);
  const activeIsVideo = file
    ? file.type.startsWith("video/")
    : isVideoUrl(currentHero?.hero || activeUrl);

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#FAFBFA] px-4 py-10 text-[#1A1A1A] sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E9ECEA] pb-6">
          <div>
            <p className="text-[11px] font-medium tracking-wider text-[#8B918E]">
              مدیریت محتوای صفحه اصلی
            </p>
            <h1 className="mt-1.5 text-2xl font-medium text-[#1E413C]">
              مدیریت تصویر و ویدیوی هیرو
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={fetchCurrentHero}
              className="inline-flex items-center gap-2 border border-[#E9ECEA] bg-white px-4 py-2.5 text-xs font-medium text-[#1A1A1A] transition hover:border-[#1E413C]"
            >
              <RefreshCw
                size={14}
                className={loadingCurrent ? "animate-spin" : ""}
              />
              <span>بروزرسانی</span>
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-[#1E413C] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#152E2B]"
            >
              <ArrowRight size={14} />
              <span>مشاهده سایت</span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSubmit}
            className="space-y-5 border border-[#E9ECEA] bg-white p-6 lg:col-span-5"
          >
            <div>
              <h2 className="text-sm font-semibold text-[#1E413C]">
                انتخاب و انتشار فایل جدید
              </h2>
              <p className="mt-1 text-xs leading-6 text-[#646362]">
                با انتشار فایل جدید، تصویر یا ویدیوی قبلی هیرو جایگزین می‌شود و
                فقط یک فایل فعال در بخش هیرو باقی می‌ماند.
              </p>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center gap-3 border border-dashed border-[#1E413C]/35 bg-[#F3F5F4]/60 px-4 py-9 text-center transition hover:border-[#1E413C] hover:bg-[#F3F5F4]">
              <div className="flex items-center gap-2 text-[#1E413C]">
                <ImageIcon size={18} />
                <Film size={18} />
              </div>
              <span className="text-xs font-medium text-[#1A1A1A]">
                {file ? file.name : "انتخاب تصویر یا ویدیو"}
              </span>
              <span className="text-[11px] text-[#858A87]">
                تصویر یا ویدیوی کوتاه مناسب نمایش در بنر اصلی
              </span>
              <input
                ref={inputRef}
                type="file"
                accept={ACCEPTED_TYPES.join(",")}
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            {status.message && (
              <div
                className={`flex items-start gap-2.5 border p-3.5 text-xs leading-6 ${
                  status.type === "success"
                    ? "border-[#1E413C]/25 bg-[#F3F5F4] text-[#1E413C]"
                    : "border-[#5B202A]/25 bg-[#5B202A]/[0.04] text-[#5B202A]"
                }`}
              >
                {status.type === "success" ? (
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
                ) : (
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                )}
                <span>{status.message}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={uploading || !file}
              className="flex w-full items-center justify-center gap-2 bg-[#5B202A] px-5 py-3 text-xs font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Upload size={15} />
              <span>
                {uploading ? "در حال انتشار..." : "ذخیره و انتشار هیرو"}
              </span>
            </button>

            {currentHero && (
              <div className="space-y-2 border-t border-[#E9ECEA] pt-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#858A87]">شناسه بخش:</span>
                  <span className="bg-[#F3F5F4] px-2 py-0.5 text-[11px] font-medium text-[#1E413C]">
                    هیرو صفحه اصلی
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="text-[#858A87]">آدرس فایل فعال:</span>
                  <p
                    dir="ltr"
                    className="break-all bg-[#FAFBFA] p-2 text-[11px] text-[#4A4E4C]"
                  >
                    {currentHero.hero}
                  </p>
                </div>
              </div>
            )}
          </form>

          <section className="space-y-3 border border-[#E9ECEA] bg-white p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#1E413C]">
                پیش‌نمایش هیرو
              </h2>
              <span className="text-[11px] text-[#858A87]">
                {localPreviewUrl ? "فایل انتخاب‌شده" : "نسخه منتشرشده"}
              </span>
            </div>

            <div className="relative h-[420px] w-full overflow-hidden rounded-xl bg-[#141A19]">
              {activeUrl && !mediaError ? (
                activeIsVideo ? (
                  <video
                    key={activeUrl}
                    src={activeUrl}
                    autoPlay
                    muted
                    loop
                    playsInline
                    controls
                    onError={() => setMediaError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    key={activeUrl}
                    src={activeUrl}
                    alt="پیش‌نمایش هیرو"
                    onError={() => setMediaError(true)}
                    className="h-full w-full object-cover"
                  />
                )
              ) : (
                <div className="flex h-full items-center justify-center px-4 text-center text-xs text-white/70">
                  {mediaError
                    ? "امکان نمایش فایل فعلی وجود ندارد. لطفاً دوباره تلاش کنید یا فایل جدیدی منتشر نمایید."
                    : "هنوز فایلی برای هیرو منتشر نشده است."}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
