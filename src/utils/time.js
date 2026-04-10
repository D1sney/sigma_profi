function getFormatter(timeZone) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });
}

export function getZonedParts(input, timeZone) {
  const date = input instanceof Date ? input : new Date(input);
  const formatter = getFormatter(timeZone);
  const parts = formatter.formatToParts(date);
  const mapped = Object.fromEntries(parts.filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));

  return {
    year: mapped.year,
    month: mapped.month,
    day: mapped.day,
    hour: mapped.hour,
    minute: mapped.minute,
    second: mapped.second
  };
}

export function toIsoDate(parts) {
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function minutesFromHHMM(value) {
  const [hour, minute] = String(value).split(":").map((part) => Number(part));
  return hour * 60 + minute;
}

export function localMinutes(parts) {
  return Number(parts.hour) * 60 + Number(parts.minute);
}

export function addDaysToIsoDate(isoDate, delta) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + delta);
  return date.toISOString().slice(0, 10);
}

export function isWithinWindow(minutes, windowRule) {
  const start = minutesFromHHMM(windowRule.start);
  const end = minutesFromHHMM(windowRule.end);

  if (start <= end) {
    return minutes >= start && minutes <= end;
  }

  return minutes >= start || minutes <= end;
}

export function resolveShiftTiming(sentAt, shiftRule, timeZone) {
  const parts = getZonedParts(sentAt, timeZone);
  const isoDate = toIsoDate(parts);
  const minutes = localMinutes(parts);
  const rolloverBefore = minutesFromHHMM(shiftRule.rolloverBefore || "00:00");
  const shiftDate = minutes < rolloverBefore ? addDaysToIsoDate(isoDate, -1) : isoDate;
  const allowedWindows = Array.isArray(shiftRule.allowedWindows) ? shiftRule.allowedWindows : [];
  const withinAllowedWindow = allowedWindows.length === 0 ? true : allowedWindows.some((windowRule) => isWithinWindow(minutes, windowRule));

  return {
    shiftDate,
    localDate: isoDate,
    localTime: `${parts.hour}:${parts.minute}:${parts.second}`,
    minutes,
    withinAllowedWindow
  };
}
