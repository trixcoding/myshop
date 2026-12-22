"use server";

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client({
  region: "default",
  endpoint: process.env.LIARA_ENDPOINT,
  credentials: {
    accessKeyId: process.env.LIARA_ACCESS_KEY,
    secretAccessKey: process.env.LIARA_SECRET_KEY,
  },
});

export async function uploadFile(formData) {
  const file = formData.get("file");
  if (!file || file.size === 0) return { error: "فایلی انتخاب نشده است" };

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // ساخت نام یکتا برای جلوگیری از جایگزین شدن فایل‌های هم‌نام
  const fileName = `/products/${Date.now()}-${file.name}`;

  await s3.send(
    new PutObjectCommand({
      Bucket: process.env.LIARA_BUCKET_NAME,
      Key: fileName,
      Body: buffer,
      ContentType: file.type,
    }),
  );

  // ساخت لینک نهایی فایل (برای باکت‌های عمومی)
  const fileUrl = `${process.env.LIARA_ENDPOINT}/${process.env.LIARA_BUCKET_NAME}/${fileName}`;

  return { success: true, url: fileUrl };
}
