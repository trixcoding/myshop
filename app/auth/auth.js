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
  revalidatePath("/dashboard/profile");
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
    revalidatePath("/dashboard/profile");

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
export async function setFullName(prevState, formData) {
  try {
    // 1. Authentication
    const user = await getCurrent();

    if (!user) {
      return {
        status: "error",
        message: "ابتدا وارد حساب کاربری شوید.",
      };
    }

    // 2. Get FormData
    const firstName = formData.get("userFirst")?.trim();
    const lastName = formData.get("userLast")?.trim();
    const sex = formData.get("gender");
    const birthDate = formData.get("birthDate")?.trim();

    // 3. Name Validation
    if (!firstName || !lastName) {
      return {
        status: "error",
        message: "نام و نام خانوادگی الزامی هستند.",
      };
    }

    if (
      typeof firstName !== "string" ||
      typeof lastName !== "string" ||
      firstName.length > 50 ||
      lastName.length > 50
    ) {
      return {
        status: "error",
        message: "نام و نام خانوادگی باید حداکثر ۵۰ کاراکتر باشند.",
      };
    }

    // 4. Gender Validation
    if (!["male", "female"].includes(sex)) {
      return {
        status: "error",
        message: "جنسیت انتخاب‌شده معتبر نیست.",
      };
    }

    // 5. Birth Date Validation
    if (typeof birthDate !== "string" || !birthDate) {
      return {
        status: "error",
        message: "تاریخ تولد الزامی است.",
      };
    }

    const match = birthDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (!match) {
      return {
        status: "error",
        message: "فرمت تاریخ تولد معتبر نیست.",
      };
    }

    const [, year, month, day] = match;

    const parsedDate = new Date(
      Date.UTC(Number(year), Number(month) - 1, Number(day)),
    );

    const isValidDate =
      parsedDate.getUTCFullYear() === Number(year) &&
      parsedDate.getUTCMonth() === Number(month) - 1 &&
      parsedDate.getUTCDate() === Number(day);

    const today = new Date();
    const todayUTC = Date.UTC(
      today.getUTCFullYear(),
      today.getUTCMonth(),
      today.getUTCDate(),
    );

    if (!isValidDate || parsedDate.getTime() > todayUTC) {
      return {
        status: "error",
        message: "تاریخ تولد معتبر نیست.",
      };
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
      return {
        status: "error",
        message: "کاربر موردنظر پیدا نشد.",
      };
    }

    // 8. Revalidate
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/profile");
    return {
      status: "success",
      message: "اطلاعات شخصی با موفقیت ثبت شد.",
    };
  } catch (error) {
    console.error("setFullName error:", error);

    return {
      status: "error",
      message: "خطایی هنگام ثبت اطلاعات رخ داد. لطفاً دوباره تلاش کنید.",
    };
  }
}
