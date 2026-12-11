import DateObject from "react-date-object";

import gregorian from "react-date-object/calendars/gregorian";
import persian from "react-date-object/calendars/persian";

// Current date in Tehran timezone
function getToday() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );

  return new DateObject(`${values.year}-${values.month}-${values.day}`).convert(
    persian,
  );
}

// Calculate days between two Gregorian dates
function getDaysDifference(start, end) {
  const startDate = new Date(`${start}T00:00:00Z`);
  const endDate = new Date(`${end}T00:00:00Z`);

  return Math.round((endDate.getTime() - startDate.getTime()) / 86400000);
}

// Get birthday in a specific Persian year
function getBirthday(year, month, day) {
  const date = new DateObject({
    date: `${year}/${month}/${day}`,
    calendar: persian,
  });

  // Handle Esfand 30 in non-leap years
  if (date.year !== year || date.month.number !== month || date.day !== day) {
    return new DateObject({
      date: `${year}/12/29`,
      calendar: persian,
    }).convert(gregorian);
  }

  return date.convert(gregorian);
}

// Convert date to YYYY-MM-DD
function toISO(date) {
  return [
    String(date.year).padStart(4, "0"),
    String(date.month.number).padStart(2, "0"),
    String(date.day).padStart(2, "0"),
  ].join("-");
}

// Main function
export function getDaysUntilBirthday(birthDate) {
  if (!birthDate) return null;

  const birth = new DateObject(String(birthDate).slice(0, 10)).convert(persian);

  const today = getToday();

  const month = birth.month.number;
  const day = birth.day;
  const year = today.year;

  let nextBirthday = getBirthday(year, month, day);

  let nextBirthdayISO = toISO(nextBirthday);

  const todayISO = toISO(today.convert(gregorian));

  if (nextBirthdayISO < todayISO) {
    nextBirthday = getBirthday(year + 1, month, day);
    nextBirthdayISO = toISO(nextBirthday);
  }

  return getDaysDifference(todayISO, nextBirthdayISO);
}
