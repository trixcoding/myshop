// app/(shop)/test/page.js
import Image from "next/image";
import { ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3";

export const dynamic = "force-dynamic";

const FALLBACK_HERO_KEY = "hero/heroo-b8769c64.mp4";
const VIDEO_EXT_REGEX = /\.(mp4|webm|ogg|mov)(\?.*)?$/i;

export default async function TestStoragePage() {
  const endpoint = process.env.LIARA_ENDPOINT;
  const bucket = process.env.LIARA_BUCKET_NAME;

  const s3 = new S3Client({
    region: "default",
    endpoint,
    credentials: {
      accessKeyId: process.env.LIARA_ACCESS_KEY,
      secretAccessKey: process.env.LIARA_SECRET_KEY,
    },
  });

  const data = await s3.send(
    new ListObjectsV2Command({
      Bucket: bucket,
      // Prefix: "products/",
    }),
  );

  // فیلتر کردن پوشه‌های خالی و فایل‌هایی که تصویر هستند
  const files = (data.Contents || []).filter(
    (file) => file.Key && !file.Key.endsWith("/") && file.Size > 0,
  );

  const heroVideoFile =
    files.find(
      (file) => file.Key.startsWith("hero/") && VIDEO_EXT_REGEX.test(file.Key),
    ) || files.find((file) => VIDEO_EXT_REGEX.test(file.Key));

  const videoUrl = `${endpoint}/${bucket}/${heroVideoFile?.Key || FALLBACK_HERO_KEY}`;

  return (
    <div className="space-y-6 p-6" dir="ltr">
      <h1 className="text-xl font-bold">Files in Bucket ({files.length})</h1>

      {files.length === 0 ? (
        <p className="text-gray-500">باکت خالی است.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {files.map((file) => {
            const fileUrl = `${endpoint}/${bucket}/${file.Key}`;
            const isVideo = VIDEO_EXT_REGEX.test(file.Key);

            return (
              <div
                key={file.Key}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white"
              >
                <div className="relative aspect-[3/4] w-full bg-gray-100">
                  {isVideo ? (
                    <video
                      src={fileUrl}
                      controls
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Image
                      src={fileUrl}
                      alt={file.Key}
                      fill
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-cover"
                    />
                  )}
                </div>

                <div className="p-3 text-xs">
                  <p className="truncate font-mono font-bold" title={file.Key}>
                    {file.Key}
                  </p>
                  <p className="mt-1 text-gray-500">
                    {(file.Size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <video
        src={videoUrl}
        controls
        playsInline
        preload="metadata"
        className="max-h-[480px] w-full rounded-xl bg-black"
      />
    </div>
  );
}
