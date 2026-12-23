/* =============================================================
   OPEN NOW? (from published opening hours, in the place's
   own time zone). This is not live data: it only compares the
   visitor's clock with the hours the place publishes, and the
   page says so. Returns null when it can't tell.
   ============================================================= */
import type { OpeningHours } from "@/data/explore";

export interface OpenStatus {
  open: boolean;
  /** e.g. "until 5:00 PM" or "opens 8:00 AM". */
  detail: string;
}

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const pretty = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  if (h === 24 || (h === 0 && m === 0)) return "midnight";
  const suffix = h < 12 ? "AM" : "PM";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${suffix}`;
};

export function openStatus(hours: OpeningHours | undefined, now = new Date()): OpenStatus | null {
  if (!hours?.periods?.length) return null;

  /* Local date, weekday and time at the place */
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: hours.timeZone,
      weekday: "short",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  const today = `${parts.year}-${parts.month}-${parts.day}`;
  if (hours.validUntil && today > hours.validUntil) return null; // seasonal hours have run out

  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday);
  const minute = Number(parts.hour) * 60 + Number(parts.minute);
  const yesterday = (day + 6) % 7;

  for (const period of hours.periods) {
    const open = toMinutes(period.open);
    const close = toMinutes(period.close);
    const overnight = close <= open && !(open === 0 && close === 0);
    if (period.open === "00:00" && period.close === "24:00") return { open: true, detail: "24 hours" };

    // Opened today
    if (period.days.includes(day) && minute >= open && (overnight || minute < close)) {
      return { open: true, detail: `until ${pretty(period.close)}` };
    }
    // Opened yesterday, still open after midnight
    if (overnight && period.days.includes(yesterday) && minute < close) {
      return { open: true, detail: `until ${pretty(period.close)}` };
    }
  }

  /* Closed: find the next opening today */
  const later = hours.periods
    .filter((p) => p.days.includes(day) && toMinutes(p.open) > minute)
    .sort((a, b) => toMinutes(a.open) - toMinutes(b.open))[0];
  if (later) return { open: false, detail: `opens ${pretty(later.open)}` };
  const tomorrow = hours.periods
    .filter((p) => p.days.includes((day + 1) % 7))
    .sort((a, b) => toMinutes(a.open) - toMinutes(b.open))[0];
  return { open: false, detail: tomorrow ? `opens ${pretty(tomorrow.open)} tomorrow` : "opens another day" };
}
