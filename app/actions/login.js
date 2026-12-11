"use server";

import { randomInt, randomBytes } from "node:crypto";
import { sql } from "../neon";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

const SESSION_DURATION = 30 * 24 * 60 * 60; // 30 days
const OTP_DURATION = 5 * 60; // 5 minutes

// Generate 6-digit OTP
function generateOTP() {
  return randomInt(100000, 1000000).toString();
}

// Validate Iranian mobile number
function isValidNumber(number) {
  return /^09\d{9}$/.test(number);
}

// ------------------------------------
// SEND OTP
// ------------------------------------

export async function sendCodeAction(prevState, formData) {
  const number =
    formData.get("number")?.toString().trim().replace(/\s/g, "") ?? "";

  // 1. Validate number
  if (!isValidNumber(number)) {
    return {
      success: false,
      error: "شماره موبایل باید با 09 شروع شود و 11 رقم باشد.",
      value: number,
    };
  }

  try {
    // 2. Check active OTP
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

    // 3. Generate OTP
    const otp = generateOTP();

    const expiresAt = new Date(Date.now() + OTP_DURATION * 1000);

    // 4. Save OTP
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

    // 5. Send SMS
    if (process.env.NODE_ENV !== "production") {
      console.log("Development OTP:", otp);
    }

    // TODO: Integrate SMS provider here

    return {
      success: true,
      error: null,
      value: number,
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

// ------------------------------------
// VERIFY OTP
// ------------------------------------

export async function verifyCodeAction(prevState, formData) {
  const code = formData.get("code")?.toString().trim() ?? "";

  const number =
    formData.get("number")?.toString().trim().replace(/\s/g, "") ?? "";

  // 1. Validate inputs
  if (!isValidNumber(number)) {
    return {
      success: false,
      error: "شماره موبایل نامعتبر است.",
    };
  }

  if (!/^\d{6}$/.test(code)) {
    return {
      success: false,
      error: "کد تأیید باید ۶ رقم باشد.",
    };
  }

  // 2. Generate session token
  const token = randomBytes(32).toString("base64url");

  const expiresAt = new Date(Date.now() + SESSION_DURATION * 1000);

  try {
    // 3. Verify OTP + Upsert User + Create Session
    const result = await sql`
      WITH verified_otp AS (
        DELETE FROM otps
        WHERE id = (
          SELECT id
          FROM otps
          WHERE number = ${number}
            AND otp = ${code}
            AND expires_at > NOW()
          ORDER BY expires_at DESC
          LIMIT 1
          FOR UPDATE
        )
        RETURNING number
      ),

      upserted_user AS (
        INSERT INTO users (
          number,
          login_at
        )
        SELECT
          number,
          NOW()
        FROM verified_otp

        ON CONFLICT (number)
        DO UPDATE SET
          login_at = NOW()

        RETURNING id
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

      SELECT u.id AS user_id
      FROM upserted_user u
      INNER JOIN created_session s
        ON s.user_id = u.id
    `;

    // 4. Check verification result
    const user = result[0];

    if (!user) {
      return {
        success: false,
        error: "کد اشتباه است یا منقضی شده است.",
      };
    }

    // 5. Set session cookie
    const cookieStore = await cookies();

    cookieStore.set("userSession", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_DURATION,
      expires: expiresAt,
    });
  } catch (error) {
    console.error("Verify OTP Error:", error);

    return {
      success: false,
      error: "خطا در تأیید کد. لطفاً دوباره تلاش کنید.",
    };
  }

  // 6. Redirect
  redirect("/dashboard");
}
