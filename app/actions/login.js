"use server";
import { randomInt } from "node:crypto";
import { sql } from "../neon";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
export async function generateOTP() {
  return randomInt(100000, 1000000).toString();
}
export async function sendCodeAction(prevState, formData) {
  const number = formData.get("number")?.trim().replace(/\s/g, "");

  if (!/^09\d{9}$/.test(number)) {
    return {
      success: false,
      error: "شماره موبایل باید با 09 شروع شود و 11 رقم باشد",
      value: number,
    };
  }
  try {
    const [active] = await sql`
  SELECT
    number,
    expires_at,
    EXTRACT(EPOCH FROM (expires_at - NOW()))::INT AS remaining_seconds
  FROM otps
  WHERE number = ${number}
    AND expires_at > NOW()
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
    const otp = await generateOTP();

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    await sql`
  INSERT INTO otps (number, otp, expires_at)
  VALUES (${number}, ${otp}, ${expiresAt})
`;
    // Send SMS
    console.log(`Sending OTP ${otp} to ${number}`);
    return {
      success: true,
      error: null,
      value: number,
    };
  } catch (error) {
    console.error(error);

    return {
      success: false,
      error: "خطا در ارسال کد",
      value: number,
    };
  }
}

const SESSION_DURATION = 30 * 24 * 60 * 60; // 30 days

export async function verifyCodeAction(prevState, formData) {
  const code = formData.get("code")?.toString().trim();
  const number = formData.get("number")?.toString().trim();

  // 1. Validate inputs
  if (!/^09\d{9}$/.test(number || "")) {
    return {
      success: false,
      error: "شماره موبایل نامعتبر است.",
    };
  }

  if (!/^\d{6}$/.test(code || "")) {
    return {
      success: false,
      error: "کد تأیید باید ۶ رقم باشد.",
    };
  }

  // 2. Generate session
  const token = randomBytes(32).toString("base64url");

  // Exactly 30 days from now
  const expiresAt = new Date(Date.now() + SESSION_DURATION * 1000);

  // 3. Verify OTP + Upsert user + Create session
  const result = await sql`
    WITH verified_otp AS (
      DELETE FROM otps
      WHERE id = (
        SELECT id
        FROM otps
        WHERE number = ${number}
          AND otp = ${code}
          AND expires_at > NOW()
        LIMIT 1
        FOR UPDATE
      )
      RETURNING number
    ),

    upserted_user AS (
      INSERT INTO users (number, login_at)
      SELECT number, NOW()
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

  // Neon tagged SQL returns an array of rows.
  const user = result[0];

  if (!user) {
    return {
      success: false,
      error: "کد اشتباه است یا منقضی شده است.",
    };
  }

  // 4. Set cookie (30 days)
  const cookieStore = await cookies();

  cookieStore.set("userSession", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION,
    expires: expiresAt,
  });

  // 5. Redirect
  redirect("/dashboard");
}
