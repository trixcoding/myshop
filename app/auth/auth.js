"use server";
import "server-only";

import { cookies } from "next/headers";
import { sql } from "@/neon";
import { revalidatePath } from "next/cache";
export async function getCurrent() {
  const cookieStore = await cookies();

  const token = cookieStore.get("userSession")?.value;

  if (!token) return null;

  const result = await sql`
    SELECT
      u.*,
      u.birth::text AS birth,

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

export async function getAddresses(userId) {
  const address = await sql`SELECT * FROM addresses WHERE user_id = ${userId}`;
  return address ?? null;
}
export async function deleteAddresses(formData) {
  const user = await getCurrent();

  if (!user) {
    return { error: "لطفاً وارد حساب شوید." };
  }

  const addressId = formData.get("addressId");

  if (!user.id) {
    return { error: "شناسه کاربر معتبر نیست." };
  }

  const result = await sql`
    DELETE FROM addresses
    WHERE user_id = ${user.id} AND id = ${addressId}
    RETURNING id
  `;

  if (result.length === 0) {
    return { error: "آدرس پیدا نشد." };
  }

  revalidatePath("/dashboard");

  return { success: true };
}

export async function addAddresses(prevState, formData) {
  try {
    const user = await getCurrent();

    if (!user) {
      return {
        success: false,
        message: "لطفاً وارد حساب کاربری شوید.",
      };
    }

    const province = formData.get("province")?.trim();
    const city = formData.get("city")?.trim();
    const address = formData.get("address")?.trim();
    const plaque = formData.get("plaque")?.trim();
    const postalCode = formData.get("postalCode")?.trim();

    // Validation
    if (!province || !city || !address || !plaque || !postalCode) {
      return {
        success: false,
        message: "تمام فیلدها الزامی هستند.",
      };
    }

    if (!/^\d{10}$/.test(postalCode)) {
      return {
        success: false,
        message: "کد پستی باید دقیقاً ۱۰ رقم باشد.",
      };
    }

    const result = await sql`
      INSERT INTO addresses (
        user_id,
        province,
        city,
        address,
        plaque,
        postal_code
      )
      VALUES (
        ${user.id},
        ${province},
        ${city},
        ${address},
        ${plaque},
        ${postalCode}
      )
      RETURNING id
    `;

    if (result.length === 0) {
      return {
        success: false,
        message: "ثبت آدرس انجام نشد.",
      };
    }

    revalidatePath("/dashboard");

    return {
      success: true,
      message: "آدرس با موفقیت ثبت شد.",
    };
  } catch (error) {
    console.error("Add address error:", error);

    return {
      success: false,
      message: "خطا در ثبت آدرس. دوباره تلاش کنید.",
    };
  }
}
export async function setFullName(formData) {
  // 1. Authentication
  const user = await getCurrent();

  if (!user) {
    throw new Error("ابتدا وارد حساب کاربری شوید.");
  }

  // 2. Get FormData
  const firstName = formData.get("userFirst")?.trim();
  const lastName = formData.get("userLast")?.trim();
  const sex = formData.get("gender");
  const birthDate = formData.get("birthDate")?.trim();
  console.log("Received birthDate:", birthDate);
  // 3. Name Validation
  if (!firstName || !lastName) {
    throw new Error("نام و نام خانوادگی الزامی هستند.");
  }

  if (firstName.length > 50 || lastName.length > 50) {
    throw new Error("نام و نام خانوادگی نباید بیشتر از ۵۰ کاراکتر باشند.");
  }

  // 4. Gender Validation
  if (!["male", "female"].includes(sex)) {
    throw new Error("جنسیت انتخاب‌شده معتبر نیست.");
  }

  // 5. Birth Date Validation
  if (typeof birthDate !== "string" || !birthDate) {
    throw new Error("تاریخ تولد الزامی است.");
  }

  const birthDateRegex = /^(\d{4})-(\d{2})-(\d{2})$/;

  const match = birthDate.match(birthDateRegex);

  if (!match) {
    throw new Error("فرمت تاریخ تولد معتبر نیست.");
  }

  const [, year, month, day] = match;

  const parsedDate = new Date(
    Date.UTC(Number(year), Number(month) - 1, Number(day)),
  );

  const isValidDate =
    parsedDate.getUTCFullYear() === Number(year) &&
    parsedDate.getUTCMonth() === Number(month) - 1 &&
    parsedDate.getUTCDate() === Number(day);

  if (
    !isValidDate ||
    parsedDate > new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z")
  ) {
    throw new Error("تاریخ تولد معتبر نیست.");
  }

  // 6. Combine Names
  const fullName = `${firstName} ${lastName}`;

  // 7. Update Database
  const result = await sql`
    UPDATE users
    SET
      name = ${fullName},
      sex = ${sex},
      birth = ${birthDate}::date
    WHERE id = ${user.id}
    RETURNING id, name, sex, birth
  `;

  if (result.length === 0) {
    throw new Error("کاربر موردنظر پیدا نشد.");
  }

  // 8. Revalidate
  revalidatePath("/dashboard");

  return {
    success: true,
    message: "اطلاعات شخصی با موفقیت ثبت شد.",
  };
}
