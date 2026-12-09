import "server-only";

import { cookies } from "next/headers";
import { sql } from "@/app/neon";
import revalidatePath from "next/cache";
export async function getCurrent() {
  const cookieStore = await cookies();

  const token = cookieStore.get("userSession")?.value;

  if (!token) return null;

  const result = await sql`
    SELECT
      u.*,
      s.id AS session_id,
      s.expires_at AS session_expires_at,
      s.created_at AS session_created_at

    FROM sessions s

    INNER JOIN users u
      ON u.id = s.user_id

    WHERE s.token = ${token}
      AND s.expires_at > NOW()

    LIMIT 1
  `;

  return result[0] ?? null;
}

export async function getَAddresses(userId) {
  const address = await sql`SELECT * FROM addresses WHERE user_id = ${userId}`;
  return address[0] ?? null;
}
export async function deleteAddresses(formData) {
  "use server";
  const user = await getCurrent();

  if (!user) {
    return { error: "لطفاً وارد حساب شوید." };
  }

  const userId = formData.get("userId");

  if (!userId) {
    return { error: "شناسه کاربر معتبر نیست." };
  }

  const result = await sql`
    DELETE FROM addresses
    WHERE user_id = ${user.id}
    RETURNING id
  `;

  if (result.length === 0) {
    return { error: "آدرس پیدا نشد." };
  }

  revalidatePath("/dashboard");

  return { success: true };
}
