/* =============================================================
   DATE FIELDS (every page)
   Every <input type="date"> on the site can be typed or picked:
   - Typing works as the browser offers it (keyboard users and Tab
     are untouched: the calendar does not pop up on its own).
   - Clicking or tapping anywhere in the field opens the calendar,
     not only the small calendar icon.
   One listener on the page, so fields added later (the trip planner
   and booking steps draw theirs with JavaScript) work too.
   ============================================================= */
document.addEventListener("click", (event) => {
  const field = (event.target as Element | null)?.closest?.<HTMLInputElement>('input[type="date"]');
  if (!field || field.disabled || field.readOnly) return;
  try {
    field.showPicker(); // supported by current Chrome, Edge, Safari and Firefox
  } catch {
    /* older browsers: the field still works by typing and by its own icon */
  }
});

export {}; // a module: its names stay private to this file
