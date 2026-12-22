// app/(shop)/test/page.js
import Image from "next/image";
import { ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3";

export const dynamic = "force-dynamic";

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

  return (
    <div className="p-6 space-y-6" dir="ltr">
      <h1 className="text-xl font-bold">Files in Bucket ({files.length})</h1>

      {files.length === 0 ? (
        <p className="text-gray-500">باکت خالی است.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {files.map((file) => {
            const imageUrl = `${endpoint}/${bucket}/${file.Key}`;

            return (
              <div
                key={file.Key}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white"
              >
                <div className="relative aspect-[3/4] w-full bg-gray-100">
                  <Image
                    src={imageUrl}
                    alt={file.Key}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover"
                  />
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
    </div>
  );
}
