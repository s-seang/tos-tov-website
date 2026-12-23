/* =============================================================
   WHAT TOS TOV CAN BOOK FOR AN OPTION
   Hotels (one stay per run of nights in the same place), restaurant
   tables and entrance tickets, worked out from the day-by-day plan.
   Used in the browser to show the choices AND on the server to
   price them, so the traveller is charged exactly what they saw.
   ============================================================= */
import type { TripPool, PoolStop } from "@/lib/trip";
import type { Answers, Option } from "./model";
import { agency } from "@/data/agency";

export interface HotelItem {
  id: string;
  /** A named hotel, or "" when Tos Tov chooses one in `area`. */
  hotel: string;
  area: string;
  /** Where the plan suggests staying (area tip), when no hotel is named. */
  near?: string;
  fromDay: number;
  checkIn?: string;
  checkOut?: string;
  nights: number;
  rooms: number;
  guests: number;
  roomTypes: string[];
  /** US$, the plan's estimate for these nights. */
  usd: number;
}
export interface TableItem {
  id: string;
  name: string;
  area: string;
  day: number;
  date?: string;
  slot: string;
  /** Suggested time, HH:MM. */
  time: string;
  people: number;
  /** US$, the agency's table fee (usually 0). */
  usd: number;
}
export interface TicketItem {
  id: string;
  name: string;
  label: string;
  day: number;
  date?: string;
  people: number;
  /** US$ per person, as published by the official ticket office. */
  unit: number;
  usd: number;
}
export interface Bookables {
  hotels: HotelItem[];
  tables: TableItem[];
  tickets: TicketItem[];
  /** Tickets priced only in local money: bought on the day. */
  payOnDay: { name: string; price: string }[];
}

const SLOT_TIME: Record<string, string> = { "Breakfast or lunch": "09:00", "Café stop": "15:30", Lunch: "12:30", Dinner: "19:00" };
const STAY_WORD: Record<string, string> = { hotel: "hotel", resort: "resort", hostel: "hostel", guesthouse: "guesthouse", other: "hotel" };

export function nextDate(date: string, n = 1): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function bookables(o: Option, a: Answers, pool: TripPool): Bookables {
  const people = a.people;
  const rooms = Math.ceil(people / 2);

  /* ----- Hotels: consecutive nights in the same place = one stay ----- */
  const hotels: HotelItem[] = [];
  o.days.forEach((d) => {
    if (d.n === o.days.length) return;
    const spot = d.stay?.spot;
    const named = spot && (spot.own || spot.explore?.type === "hotel") ? spot.name : "";
    const key = `${named || spot?.name || ""}@${d.base}`;
    const last = hotels[hotels.length - 1];
    const usd = d.cost.stay;
    if (last && `${last.hotel || last.near || ""}@${last.area}` === key && last.fromDay + last.nights === d.n) {
      last.nights += 1;
      last.usd += usd;
      if (d.date) last.checkOut = nextDate(d.date);
      return;
    }
    hotels.push({
      id: `h${d.n}`,
      hotel: named,
      area: d.base,
      near: named ? undefined : spot?.name,
      fromDay: d.n,
      checkIn: d.date,
      checkOut: d.date ? nextDate(d.date) : undefined,
      nights: 1,
      rooms,
      guests: people,
      roomTypes: spot?.explore?.type === "hotel" ? (spot.explore.rooms?.names ?? []) : [],
      usd,
    });
  });

  /* ----- Restaurant tables: only real restaurants and cafés ----- */
  // One table per restaurant (the first meal there): the traveller can add more in their note
  const tables: TableItem[] = [];
  const seen = new Set<string>();
  o.days.forEach((d) =>
    d.eat.forEach((pick, k) => {
      const type = pick.spot.explore?.type;
      if (!pick.spot.own && type !== "restaurant" && type !== "cafe") return;
      if (seen.has(pick.spot.name)) return;
      seen.add(pick.spot.name);
      tables.push({
        id: `t${d.n}-${k}`,
        name: pick.spot.name,
        area: pick.spot.explore?.city ?? d.base,
        day: d.n,
        date: d.date,
        slot: pick.slot,
        time: SLOT_TIME[pick.slot] ?? "19:00",
        people,
        usd: agency.tableFeeUsd,
      });
    }),
  );

  /* ----- Entrance tickets: official prices in US$ (one shared pass counted once) ----- */
  const tickets: TicketItem[] = [];
  const payOnDay: Bookables["payOnDay"] = [];
  const groupFee = new Map<string, PoolStop>();
  for (const s of pool.stops) if (s.feeGroup && s.fee && !groupFee.has(s.feeGroup)) groupFee.set(s.feeGroup, s);
  const done = new Set<string>();
  o.days.forEach((d) =>
    d.items.forEach((it) => {
      if (it.type !== "visit") return;
      const key = it.stop.feeGroup ?? it.stop.id;
      if (done.has(key)) return;
      done.add(key);
      const stop = (it.stop.feeGroup && groupFee.get(it.stop.feeGroup)) || it.stop;
      const fee = stop.fee;
      if (!fee) return;
      if (fee.usd === undefined) payOnDay.push({ name: stop.name, price: fee.price });
      else if (fee.usd > 0)
        tickets.push({ id: `k-${key}`, name: it.stop.feeGroup ? fee.label : stop.name, label: fee.label, day: d.n, date: d.date, people, unit: fee.usd, usd: fee.usd * people });
    }),
  );

  return { hotels, tables, tickets, payOnDay };
}

/** "A hotel in Siem Reap, near Pub Street" for stays where Tos Tov picks the hotel. */
export function hotelName(h: HotelItem, a: Answers): string {
  if (h.hotel) return h.hotel;
  const word = STAY_WORD[a.stay[0] ?? "hotel"] ?? "hotel";
  return `A ${word} in ${h.area}${h.near && h.near !== h.area ? `, around ${h.near}` : ""}`;
}
