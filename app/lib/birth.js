import DateObject from "react-date-object";
import gregorian from "react-date-object/calendars/gregorian";
import persian from "react-date-object/calendars/persian";

function getTehranToday() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );

  const todayGregorian = new DateObject({
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
    calendar: gregorian,
  });

  // ساخت کپی قبل از convert تا todayGregorian تغییر نکند
  const todayPersian = new DateObject(todayGregorian).convert(persian);

  return { todayGregorian, todayPersian };
}

function toISO(date) {
  return [
    String(date.year).padStart(4, "0"),
    String(date.month.number).padStart(2, "0"),
    String(date.day).padStart(2, "0"),
  ].join("-");
}

function differenceInDays(startISO, endISO) {
  const [sy, sm, sd] = startISO.split("-").map(Number);
  const [ey, em, ed] = endISO.split("-").map(Number);

  return Math.round(
    (Date.UTC(ey, em - 1, ed) - Date.UTC(sy, sm - 1, sd)) / 86400000,
  );
}

function getPersianBirthdayInGregorian(persianYear, month, day) {
  const birthday = new DateObject({
    year: persianYear,
    month,
    day,
    calendar: persian,
  });

  // بررسی معتبر بودن روز در آن سال (مثلاً ۳۰ اسفند در سال غیرکبیسه)
  if (
    birthday.year !== persianYear ||
    birthday.month.number !== month ||
    birthday.day !== day
  ) {
    return null;
  }

  return birthday.convert(gregorian);
}

function normalizeBirthDate(value) {
  if (!value) return null;

  if (typeof value === "string") {
    // تبدیل اسلش به خط تیره و گرفتن ۱۰ کاراکتر اول (YYYY-MM-DD)
    return value.trim().slice(0, 10).replace(/\//g, "-");
  }

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return [
      value.getUTCFullYear(),
      String(value.getUTCMonth() + 1).padStart(2, "0"),
      String(value.getUTCDate()).padStart(2, "0"),
    ].join("-");
  }

  return null;
}

export function getDaysUntilBirthday(birthDate) {
  try {
    const birthISO = normalizeBirthDate(birthDate);
    if (!birthISO) return null;

    const match = birthISO.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return null;

    const [, year, month, day] = match.map(Number);

    // اگر سال کوچک‌تر از ۱۵۰۰ بود، یعنی تاریخ ورودی از قبل شمسی است
    const isInputPersian = year < 1500;

    const birthObj = new DateObject({
      year,
      month,
      day,
      calendar: isInputPersian ? persian : gregorian,
    });

    if (
      birthObj.year !== year ||
      birthObj.month.number !== month ||
      birthObj.day !== day
    ) {
      return null;
    }

    const birthPersian = isInputPersian
      ? birthObj
      : new DateObject(birthObj).convert(persian);

    const { todayGregorian, todayPersian } = getTehranToday();
    const todayISO = toISO(todayGregorian);

    // محاسبه تولد در سال جاری شمسی
    let targetYear = todayPersian.year;
    let nextBirthday = getPersianBirthdayInGregorian(
      targetYear,
      birthPersian.month.number,
      birthPersian.day,
    );

    // مدیریت ۳۰ اسفند در سال غیرکبیسه
    if (
      !nextBirthday &&
      birthPersian.month.number === 12 &&
      birthPersian.day === 30
    ) {
      nextBirthday = getPersianBirthdayInGregorian(targetYear, 12, 29);
    }

    if (!nextBirthday) return null;

    let nextBirthdayISO = toISO(nextBirthday);

    // اگر تاریخ تولد امسال گذشته است، برو به سال بعد شمسی
    if (nextBirthdayISO < todayISO) {
      targetYear += 1;
      nextBirthday = getPersianBirthdayInGregorian(
        targetYear,
        birthPersian.month.number,
        birthPersian.day,
      );

      if (
        !nextBirthday &&
        birthPersian.month.number === 12 &&
        birthPersian.day === 30
      ) {
        nextBirthday = getPersianBirthdayInGregorian(targetYear, 12, 29);
      }

      if (!nextBirthday) return null;
      nextBirthdayISO = toISO(nextBirthday);
    }
    console.log({
      birthISO,
      birthPersian: `${birthPersian.year}/${birthPersian.month.number}/${birthPersian.day}`,
      todayISO,
      todayPersian: `${todayPersian.year}/${todayPersian.month.number}/${todayPersian.day}`,
      nextBirthdayISO,
      targetYear,
      days: differenceInDays(todayISO, nextBirthdayISO),
    });
    return differenceInDays(todayISO, nextBirthdayISO);
  } catch (error) {
    console.error("Birthday calculation error:", error);
    return null;
  }
}
