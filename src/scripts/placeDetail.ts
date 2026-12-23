/* =============================================================
   PLACE DETAIL PAGE (components/explore/PlaceDetail.astro)
   - Gallery: thumbnails, arrows and ←/→ keys switch items.
     A video only loads when its play button is pressed
     (YouTube player with play/pause); switching away stops it.
   - "Open now / Closed now" from the published hours in the
     place's own time zone (lib/openStatus.ts).
   ============================================================= */
import { openStatus } from "@/lib/openStatus";
import type { OpeningHours } from "@/data/explore";

const detail = document.querySelector<HTMLElement>("[data-place-detail]");

if (detail) {
  /* ---------- Gallery ---------- */
  const gallery = detail.querySelector<HTMLElement>("[data-gallery]");
  if (gallery) {
    const items = [...gallery.querySelectorAll<HTMLElement>("[data-gallery-item]")];
    const thumbs = [...gallery.querySelectorAll<HTMLButtonElement>("[data-gallery-thumb]")];
    let current = 0;

    const stopVideo = (item: HTMLElement) => {
      const frame = item.querySelector("iframe");
      if (!frame) return;
      frame.remove();
      item.classList.remove("is-playing");
      item.querySelector<HTMLElement>("[data-gallery-play]")!.hidden = false;
    };

    const show = (index: number) => {
      const next = (index + items.length) % items.length;
      stopVideo(items[current]);
      items.forEach((item, i) => (item.hidden = i !== next));
      thumbs.forEach((t, i) => t.setAttribute("aria-pressed", String(i === next)));
      thumbs[next]?.scrollIntoView({ block: "nearest", inline: "nearest" });
      current = next;
    };

    thumbs.forEach((thumb, i) => thumb.addEventListener("click", () => show(i)));
    gallery.querySelector("[data-gallery-prev]")?.addEventListener("click", () => show(current - 1));
    gallery.querySelector("[data-gallery-next]")?.addEventListener("click", () => show(current + 1));
    gallery.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") show(current - 1);
      if (event.key === "ArrowRight") show(current + 1);
    });

    // Load the YouTube player only when asked
    gallery.querySelectorAll<HTMLButtonElement>("[data-gallery-play]").forEach((button) => {
      button.addEventListener("click", () => {
        const item = button.closest<HTMLElement>("[data-gallery-item]")!;
        const id = item.dataset.video;
        const frame = document.createElement("iframe");
        frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
        frame.title = button.getAttribute("aria-label")?.replace("Play video: ", "") ?? "Video";
        frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        frame.allowFullscreen = true;
        button.hidden = true;
        item.classList.add("is-playing");
        item.prepend(frame);
        frame.focus();
      });
    });
  }

  /* ---------- Open now? ---------- */
  const badge = detail.querySelector<HTMLElement>("[data-open-status]");
  if (badge && detail.dataset.hours) {
    const status = openStatus(JSON.parse(detail.dataset.hours) as OpeningHours);
    if (status) {
      badge.textContent = `${status.open ? "Open now" : "Closed now"} · ${status.detail}`;
      badge.classList.add(status.open ? "is-open" : "is-closed");
      badge.title = "Based on the published opening hours, in local time. Not live information.";
      badge.hidden = false;
    }
  }
}
