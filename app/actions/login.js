"use server";

import { randomInt, randomBytes } from "node:crypto";

import { sql } from "../neon";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { mergeGuestCart } from "@/actions/cart";

const SESSION_DURATION = 30 * 24 * 60 * 60;
const OTP_DURATION = 5 * 60;

// ========================================
// OTP HELPERS
// ========================================

function generateOTP() {
  return randomInt(100000, 1000000).toString();
}

function isValidNumber(number) {
  return /^09\d{9}$/.test(number);
}

// ========================================
// SEND OTP
// ========================================

export async function sendCodeAction(prevState, formData) {
  const number =
    formData.get("number")?.toString().trim().replace(/\s/g, "") ?? "";

  if (!isValidNumber(number)) {
    return {
      success: false,
      error: "شماره موبایل باید با 09 شروع شود و 11 رقم باشد.",
      value: number,
    };
  }

  try {
    // بررسی کد فعال
    const [active] = await sql`
      SELECT
        EXTRACT(
          EPOCH FROM (expires_at - NOW())
        )::INT AS remaining_seconds

      FROM otps

      WHERE number = ${number}
        AND expires_at > NOW()

      ORDER BY expires_at DESC
      LIMIT 1
    `;

    if (active) {
      return {
        success: false,
        error: "کد فعال برای این شماره وجود دارد.",
        value: number,
        remainingSeconds: active.remaining_seconds,
      };
    }

    // تولید OTP
    const otp = generateOTP();

    const expiresAt = new Date(Date.now() + OTP_DURATION * 1000);

    // ذخیره OTP
    await sql`
      INSERT INTO otps (
        number,
        otp,
        expires_at
      )
      VALUES (
        ${number},
        ${otp},
        ${expiresAt}
      )
    `;

    // ارسال SMS
    if (process.env.NODE_ENV !== "production") {
      console.log("Development OTP:", otp);
    }

    // TODO: SMS Provider

    return {
      success: true,
      error: null,
      value: number,
      devOtp: otp,
    };
  } catch (error) {
    console.error("Send OTP Error:", error);

    return {
      success: false,
      error: "خطا در ارسال کد. لطفاً دوباره تلاش کنید.",
      value: number,
    };
  }
}

// ========================================
// VERIFY OTP
// ========================================
export async function verifyCodeAction(prevState, formData) {
  const code = formData.get("code")?.toString().trim() ?? "";

  const number =
    formData.get("number")?.toString().trim().replace(/\s/g, "") ?? "";

  // 1. اعتبارسنجی شماره موبایل
  if (!isValidNumber(number)) {
    return {
      success: false,
      error: "شماره موبایل نامعتبر است.",
    };
  }

  // 2. اعتبارسنجی کد OTP
  if (!/^\d{6}$/.test(code)) {
    return {
      success: false,
      error: "کد تأیید باید ۶ رقم باشد.",
    };
  }

  // 3. تولید Session Token
  const token = randomBytes(32).toString("base64url");

  const expiresAt = new Date(Date.now() + SESSION_DURATION * 1000);

  try {
    // 4. Verify OTP + Delete All OTPs + Upsert User + Create Session
    const result = await sql`
      WITH verified_otp AS (
        SELECT number
        FROM otps
        WHERE number = ${number}
          AND otp = ${code}
          AND expires_at > NOW()
        ORDER BY expires_at DESC
        LIMIT 1
      ),

      deleted_otps AS (
        DELETE FROM otps
        WHERE number = ${number}
          AND EXISTS (
            SELECT 1 FROM verified_otp
          )
        RETURNING id
      ),

      upserted_user AS (
        INSERT INTO users (
          number,
          login_at,
          created_at
        )
        SELECT
          number,
          NOW(),
          NOW()
        FROM verified_otp

        ON CONFLICT (number)

        DO UPDATE SET
          login_at = NOW()

        RETURNING id, created_at
      ),

      created_session AS (
        INSERT INTO sessions (
          user_id,
          token,
          expires_at
        )
        SELECT
          id,
          ${token},
          ${expiresAt}
        FROM upserted_user
        RETURNING user_id
      )

      SELECT
        u.id AS user_id,
        u.created_at

      FROM upserted_user u

      INNER JOIN created_session s
        ON s.user_id = u.id
    `;

    const user = result[0];

    // 5. بررسی اعتبار OTP
    if (!user) {
      return {
        success: false,
        error: "کد اشتباه است یا منقضی شده است.",
      };
    }

    // 6. ایجاد Cookie احراز هویت
    const cookieStore = await cookies();

    cookieStore.set("userSession", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_DURATION,
      expires: expiresAt,
    });

    // 7. ادغام Guest Cart با User Cart
    try {
      await mergeGuestCart();
    } catch (error) {
      console.error("Cart Merge Error:", error);
    }
  } catch (error) {
    console.error("Verify OTP Error:", error);

    return {
      success: false,
      error: "خطا در تأیید کد. لطفاً دوباره تلاش کنید.",
    };
  }

  // 8. Redirect
  redirect("/dashboard");
}

// ========================================
// LOGOUT
// ========================================

export async function logoutAction() {
  const cookieStore = await cookies();

  const token = cookieStore.get("userSession")?.value;

  try {
    if (token) {
      await sql`
        DELETE FROM sessions
        WHERE token = ${token}
      `;
    }
  } catch (error) {
    console.error("Logout Error:", error);
    throw new Error("خطا در خروج از حساب");
  }

  // حذف Session Cookie
  cookieStore.delete("userSession");

  // Guest Cart قبلی حذف نمی‌شود.
  // Guest جدید هنگام اولین درخواست سبد ساخته می‌شود.

  redirect("/");
}
