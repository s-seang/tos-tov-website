/* =============================================================
   BOOKING DIALOG
   Opens when a "Book a room" / "Book a table" button is clicked,
   fills in the listing name, and shows a confirmation on submit.
   TODO: send the form data to your booking API in handleSubmit().
   ============================================================= */
import type { BookingKind } from "@/types";

/* ---------- Grab the elements we need ---------- */
const dialog = document.querySelector<HTMLDialogElement>("[data-booking-dialog]");
const form = document.querySelector<HTMLFormElement>("[data-booking-form]");
const done = document.querySelector<HTMLElement>("[data-booking-done]");
const nameEl = document.querySelector<HTMLElement>("[data-booking-name]");
const kindEl = document.querySelector<HTMLElement>("[data-booking-kind]");
const summaryEl = document.querySelector<HTMLElement>("[data-booking-summary]");

/* Text shown above the listing name, per booking type */
const kindLabels: Record<BookingKind, string> = {
  stay: "Book a room",
  eat: "Book a table",
};

/* ---------- Open the dialog for one listing ---------- */
function openBooking(listingName: string, kind: BookingKind): void {
  if (!dialog || !form || !done) return;

  if (nameEl) nameEl.textContent = listingName;
  if (kindEl) kindEl.textContent = kindLabels[kind];

  // Always start on the form step
  form.hidden = false;
  done.hidden = true;

  dialog.showModal();
}

/* ---------- Submit → show confirmation ---------- */
function handleSubmit(event: SubmitEvent): void {
  event.preventDefault();
  if (!form || !done) return;

  const data = new FormData(form);
  const date = new Date(String(data.get("date"))).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
  });
  const people = Number(data.get("people"));

  // TODO: POST `data` to your booking API here.

  if (summaryEl) {
    summaryEl.textContent = `${nameEl?.textContent}, ${date}, for ${people} ${people === 1 ? "person" : "people"}.`;
  }
  form.hidden = true;
  done.hidden = false;
  form.reset();
}

/* ---------- Wire up the buttons ---------- */
document.querySelectorAll<HTMLButtonElement>("[data-book-name]").forEach((button) => {
  button.addEventListener("click", () => {
    const kind = (button.dataset.bookKind as BookingKind | undefined) ?? "stay";
    openBooking(button.dataset.bookName ?? "", kind);
  });
});

form?.addEventListener("submit", handleSubmit);

dialog?.querySelectorAll("[data-booking-close]").forEach((button) => {
  button.addEventListener("click", () => dialog.close());
});

// Click on the dark backdrop closes the dialog
dialog?.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
