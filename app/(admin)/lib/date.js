import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import gregorian from "react-date-object/calendars/gregorian";
import gregorian_en from "react-date-object/locales/gregorian_en";

export function getGregorianDate(value) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return date.toISOString().slice(0, 10);
}
export function getDateRange(dateString, period = "day") {
  const date = new Date(`${dateString}T00:00:00.000Z`);

  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid date");
  }

  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();

  let start;
  let end;

  if (period === "year") {
    start = Date.UTC(year, 0, 1);
    end = Date.UTC(year + 1, 0, 1);
  } else if (period === "month") {
    start = Date.UTC(year, month, 1);
    end = Date.UTC(year, month + 1, 1);
  } else {
    start = Date.UTC(year, month, day);
    end = start + 86400000;
  }

  // Iran timezone: UTC +03:30
  const iranOffset = 210 * 60 * 1000;

  return {
    start: new Date(start - iranOffset).toISOString(),
    end: new Date(end - iranOffset).toISOString(),
  };
}
export function convertPersianToGregorian(dateObject) {
  if (!dateObject) return "";

  return dateObject.convert(gregorian, gregorian_en).format("YYYY-MM-DD");
}

export function convertGregorianToPersian(dateString) {
  if (!dateString) return null;

  return {
    calendar: persian,
    locale: persian_fa,
    value: new Date(`${dateString}T12:00:00`),
  };
}
