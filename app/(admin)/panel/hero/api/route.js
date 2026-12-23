import crypto from "crypto";
import path from "path";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  S3Client,
  PutObjectCommand,
  ListObjectsV2Command,
  DeleteObjectsCommand,
} from "@aws-sdk/client-s3";
import { sql } from "@/neon";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const HERO_SLUG = "hero";
const HERO_PREFIX = "hero/";

const s3 = new S3Client({
  region: process.env.LIARA_REGION || "default",
  endpoint: process.env.LIARA_ENDPOINT,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.LIARA_ACCESS_KEY || "",
    secretAccessKey: process.env.LIARA_SECRET_KEY || "",
  },
});

const BUCKET = process.env.LIARA_BUCKET_NAME;

function normalizeHostBase(raw = "") {
  return raw
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");
}

function toHttpsMediaUrl(value = "") {
  const normalized = normalizeHostBase(value);
  return normalized ? `https://${normalized}` : "";
}

const PUBLIC_BASE =
  normalizeHostBase(process.env.LIARA_PUBLIC_URL) || "storage.monowear.ir";

function buildRandomFileKey(filename) {
  const ext = path.extname(filename || "").toLowerCase();
  const base = path
    .basename(filename || "hero", ext)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);
  const rand = crypto.randomBytes(4).toString("hex");
  return `${HERO_PREFIX}${base || "hero"}-${rand}${ext}`;
}

async function ensureOptionsTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS options (
      id SERIAL PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      hero TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
}

async function purgeOtherHeroObjects(keepKey) {
  if (!BUCKET) return;
  try {
    const listed = await s3.send(
      new ListObjectsV2Command({ Bucket: BUCKET, Prefix: HERO_PREFIX }),
    );
    const toDelete = (listed.Contents || [])
      .map((item) => item.Key)
      .filter((key) => key && key !== keepKey && !key.endsWith("/"));

    if (!toDelete.length) return;

    await s3.send(
      new DeleteObjectsCommand({
        Bucket: BUCKET,
        Delete: {
          Objects: toDelete.map((Key) => ({ Key })),
          Quiet: true,
        },
      }),
    );
  } catch (err) {
    console.error("Purge hero objects warning:", err);
  }
}

async function resolveLatestHeroUrl(storedUrl = "") {
  const normalizedStored = normalizeHostBase(storedUrl);
  if (normalizedStored) return toHttpsMediaUrl(normalizedStored);
  if (!BUCKET) return "";

  const listed = await s3.send(
    new ListObjectsV2Command({ Bucket: BUCKET, Prefix: HERO_PREFIX }),
  );
  const latest = (listed.Contents || [])
    .filter((f) => f.Key && !f.Key.endsWith("/") && (f.Size || 0) > 0)
    .sort(
      (a, b) => new Date(b.LastModified || 0) - new Date(a.LastModified || 0),
    )[0];
  return latest?.Key ? toHttpsMediaUrl(`${PUBLIC_BASE}/${latest.Key}`) : "";
}

async function parseJsonSafe(response) {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return {
      __nonJson: true,
      rawSnippet: text.slice(0, 160),
    };
  }
}

export async function GET() {
  try {
    await ensureOptionsTable();

    const [row] = await sql`
      SELECT id, slug, hero, created_at, updated_at
      FROM options
      WHERE slug = ${HERO_SLUG}
      ORDER BY id DESC
      LIMIT 1
    `;

    const normalizedOption = row
      ? { ...row, hero: normalizeHostBase(row.hero) }
      : null;

    const previewUrl = await resolveLatestHeroUrl(normalizedOption?.hero || "");

    return NextResponse.json({
      option: normalizedOption,
      previewUrl,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error?.message || "خطا در خواندن ردیف hero از جدول options" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    if (!BUCKET || !process.env.LIARA_ENDPOINT) {
      return NextResponse.json(
        { error: "تنظیمات Liara Object Storage کامل نیست." },
        { status: 500 },
      );
    }

    const contentType = request.headers.get("content-type") || "";
    if (!contentType.includes("multipart/form-data")) {
      return NextResponse.json(
        { error: "فرمت ارسال فایل معتبر نیست." },
        { status: 400 },
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || typeof file.arrayBuffer !== "function") {
      return NextResponse.json(
        { error: "فایل معتبری ارسال نشده است." },
        { status: 400 },
      );
    }

    const key = buildRandomFileKey(file.name);
    const buffer = Buffer.from(await file.arrayBuffer());

    await s3.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: buffer,
        ContentType: file.type || "application/octet-stream",
      }),
    );

    await purgeOtherHeroObjects(key);

    const heroUrl = `${PUBLIC_BASE}/${key}`;

    await ensureOptionsTable();

    const [existing] = await sql`
      SELECT id
      FROM options
      WHERE slug = ${HERO_SLUG}
      ORDER BY id DESC
      LIMIT 1
    `;

    let saved;
    if (existing) {
      [saved] = await sql`
        UPDATE options
        SET
          hero = ${heroUrl},
          updated_at = NOW()
        WHERE id = ${existing.id}
        RETURNING id, slug, hero, created_at, updated_at
      `;
    } else {
      [saved] = await sql`
        INSERT INTO options (slug, hero)
        VALUES (${HERO_SLUG}, ${heroUrl})
        RETURNING id, slug, hero, created_at, updated_at
      `;
    }

    revalidatePath("/");
    revalidatePath("/panel/hero");

    const normalizedSaved = {
      ...saved,
      hero: normalizeHostBase(saved.hero),
    };

    return NextResponse.json({
      option: normalizedSaved,
      previewUrl: toHttpsMediaUrl(normalizedSaved.hero),
      fileKey: key,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error?.message || "خطا در آپلود یا ذخیره ردیف hero" },
      { status: 500 },
    );
  }
}
