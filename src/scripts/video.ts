/* =============================================================
   VIDEO POP-UP
   Any element with data-video-id opens the shared player
   (components/VideoDialog.astro). Uses event delegation, so it
   also works for cards in country guides that start hidden.
   ============================================================= */
const dialog = document.querySelector<HTMLDialogElement>("[data-video-dialog]");
const frame = dialog?.querySelector<HTMLIFrameElement>("[data-video-frame]");
const titleEl = dialog?.querySelector<HTMLElement>("[data-video-title]");

function openVideo(id: string, title: string): void {
  if (!dialog || !frame) return;
  if (titleEl) titleEl.textContent = title;
  frame.title = `Video: ${title}`;
  frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&modestbranding=1`;
  dialog.showModal();
}

document.addEventListener("click", (event) => {
  const trigger = (event.target as Element | null)?.closest<HTMLElement>("[data-video-id]");
  if (!trigger) return;
  event.preventDefault();
  openVideo(trigger.dataset.videoId ?? "", trigger.dataset.videoTitle ?? "Video");
});

// Closing (button, backdrop click or Esc) stops playback by clearing the player
dialog?.querySelector("[data-video-close]")?.addEventListener("click", () => dialog.close());
dialog?.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
dialog?.addEventListener("close", () => {
  if (frame) frame.src = "about:blank";
});
