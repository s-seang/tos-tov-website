/* =============================================================
   TRIP PLANNER — MAIN
   Questionnaire
   - all seven questions open in one column; the list on the left
     follows the scroll and shows each answer; one-answer questions
     glide on to the next; "Show my trip plans" checks every
     question and points to any that still need an answer
   Results
   - 3–4 plan cards + comparison; pick one to see it day by day
   - "Change this place" on every place, restaurant and stay
     opens the chooser: ranked alternatives, a search that
     understands plain wishes, or your own place
   - every change rebuilds the days, times, map and budget
   - "Choose this plan" → "Finalize my trip" → print / PDF
   Answers and edits are kept for the visit (sessionStorage); the
   chosen plan is remembered (localStorage).
   Logic: model.ts · alternatives: search.ts · HTML: view.ts
   ============================================================= */
import type { PoolSpot, PoolStop, TripPool } from "@/lib/trip";
import type { Interest } from "@/data/trips";
import { buildOption, makeOptions, type Answers, type NoteKey, type Option, type OptionPlan } from "./model";
import { parseQuery, rankSpots, rankStops, type Ranked } from "./search";
import { initBooking } from "./book";
import { fillFromGoogle } from "./gplaces";
import {
  cardLeads,
  chooserHead,
  chooserSpots,
  chooserStops,
  INTEREST_LABELS,
  renderBudget,
  renderCompare,
  renderHero,
  renderMap,
  renderOptions,
  renderPlan,
  renderSaved,
  type ChooserState,
  type SavedTrip,
} from "./view";

const root = document.querySelector<HTMLElement>("[data-planner]");
const poolEl = document.querySelector<HTMLScriptElement>("[data-trip-pool]");

if (root && poolEl) {
  const host: HTMLElement = root;
  const pool: TripPool = JSON.parse(poolEl.textContent ?? "{}");
  // v3: answers from before the questionnaire redesign are dropped,
  // so everyone answers the questions again (saved trips are kept)
  const SESSION_KEY = `tostov-plan-v3-${pool.slug}`;
  const CHOSEN_KEY = `tostov-plan-chosen-v3-${pool.slug}`;
  sessionStorage.removeItem(`tostov-plan-v2-${pool.slug}`);
  localStorage.removeItem(`tostov-plan-chosen-${pool.slug}`);
  const SAVED_KEY = "tostov-saved-trips";
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = <T extends Element = HTMLElement>(sel: string) => host.querySelector<T>(sel)!;

  /* ---------- Elements ---------- */
  const shell = $("[data-quiz-shell]");
  const form = $<HTMLFormElement>("[data-quiz]");
  const steps = [...form.querySelectorAll<HTMLFieldSetElement>("[data-step]")];
  const countEl = $("[data-quiz-count]");
  const navItems = [...host.querySelectorAll<HTMLButtonElement>("[data-nav-step]")];
  const chipCount = $("[data-chip-count]");
  const errorEl = $("[data-quiz-error]");
  const peopleRow = $("[data-people-row]");
  const daysOut = $("[data-days-out]");

  const results = $("[data-results]");
  const titleEl = $("[data-results-title]");
  const summaryEl = $("[data-summary]");
  const optionsEl = $("[data-options]");
  const compareEl = $("[data-compare]");
  const heroEl = $("[data-hero]");
  const planEl = $("[data-plan]");
  const routeLayer = $<SVGGElement>("[data-route-layer]");
  const budgetEl = $("[data-budget]");

  const chooser = $<HTMLDialogElement>("[data-chooser]");
  const chHead = $("[data-ch-head]");
  const chResults = $("[data-ch-results]");

  /* ---------- State ---------- */
  /** The question in view (drives the orange bar in the left list). */
  let step = 0;
  let answers: Answers | null = null;
  let options: Option[] = [];
  let active = 0;
  let chosen: string | null = localStorage.getItem(CHOSEN_KEY);
  let final = false;
  /** One plan open on its own (the cards and everything else hidden). */
  let focused = false;

  /* =============================================================
     QUESTIONNAIRE
     ============================================================= */
  const checked = (name: string) => [...form.querySelectorAll<HTMLInputElement>(`input[name="${name}"]:checked`)].map((i) => i.value);
  const input = (name: string) => form.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;

  function clampNumber(el: HTMLInputElement): number {
    const min = Number(el.min);
    const max = Number(el.max);
    const v = Math.min(max, Math.max(min, Math.round(Number(el.value) || min)));
    el.value = String(v);
    return v;
  }

  function syncDays(): void {
    const v = clampNumber(input("days"));
    daysOut.textContent = String(v);
    form.querySelectorAll<HTMLButtonElement>("[data-days-preset]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.daysPreset) === v)));
  }

  const LABELS: Record<string, string> = {
    solo: "Solo",
    couple: "Couple",
    family: "Family",
    friends: "Friends",
    cities: "Cities",
    regions: "Countryside",
    famous: "Famous sights",
    hidden: "Hidden gems",
    mix: "A mix",
    economy: "Economy",
    moderate: "Moderate",
    luxury: "Luxury",
    hotel: "Hotels",
    resort: "Resorts",
    hostel: "Hostels",
    guesthouse: "Guesthouses",
    other: "Other",
    custom: "My own budget",
    relaxed: "Relaxed",
    balanced: "Balanced",
    packed: "Packed",
  };
  const label = (v: string) => LABELS[v] ?? INTEREST_LABELS[v as Interest] ?? v;
  const list = (vals: string[]) => vals.map(label).join(", ");

  /* ----- "Other": its text box opens when chosen ----- */
  const OTHER_VALUE: Record<NoteKey, string> = { party: "other", interests: "other", places: "other", budget: "custom", stay: "other" };
  const note = (key: NoteKey) => form.querySelector<HTMLInputElement>(`[name="note-${key}"]`)!;
  const otherChosen = (key: NoteKey) => checked(key).includes(OTHER_VALUE[key]);
  function syncOther(): void {
    (Object.keys(OTHER_VALUE) as NoteKey[]).forEach((key) => {
      const box = form.querySelector<HTMLElement>(`[data-other="${key}"]`);
      if (!box) return;
      const show = otherChosen(key);
      if (show && box.hidden) {
        box.hidden = false;
        window.setTimeout(() => note(key).focus({ preventScroll: true }), 50);
      } else if (!show) box.hidden = true;
    });
  }
  /** "Other" chosen but nothing written: the message to show. */
  function otherProblem(key: NoteKey): string {
    if (!otherChosen(key)) return "";
    if (key === "budget") {
      const v = Number(note("budget").value);
      return v >= 10 ? "" : "Enter your budget per person per day (at least US$10).";
    }
    return note(key).value.trim() ? "" : "Tell us a little about “Other”, or untick it.";
  }
  const withNote = (key: NoteKey, text: string) => {
    if (!otherChosen(key)) return text;
    const extra = key === "budget" ? `US$${note("budget").value || "?"} / day` : note(key).value.trim();
    return text.replace(/Other|My own budget|Something else/, `Other: ${extra || "…"}`);
  };

  /** Answer text for the side list (empty = not answered yet). */
  function stepValue(i: number): string {
    switch (steps[i].dataset.step) {
      case "days": {
        const start = input("start").value;
        return `${input("days").value} days${start ? ` from ${new Date(`${start}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}` : ""}`;
      }
      case "party": {
        const p = checked("party")[0];
        return p ? withNote("party", p === "family" || p === "friends" || p === "other" ? `${label(p)} · ${input("people").value}` : label(p)) : "";
      }
      case "interests":
        return withNote("interests", list(checked("interests")));
      case "places":
        return withNote("places", list(checked("places")));
      case "budget":
        return withNote("budget", list(checked("budget")));
      case "stay":
        return withNote("stay", list(checked("stay")));
      case "pace":
        return list(checked("pace"));
    }
    return "";
  }

  /** Left list: answers under answered questions, orange bar on the one in view; footer count. */
  function updateSide(): void {
    steps.forEach((_, i) => {
      const done = !checkStep(i, true);
      const navValue = host.querySelector(`[data-nav-value="${i}"]`);
      if (navValue) navValue.textContent = done ? stepValue(i) : "";
      navItems[i]?.classList.toggle("is-done", done);
      if (i === step) navItems[i]?.setAttribute("aria-current", "step");
      else navItems[i]?.removeAttribute("aria-current");
    });
    const answered = steps.filter((_, i) => !checkStep(i, true)).length;
    countEl.innerHTML = `<strong>${answered}</strong> of ${steps.length} answered`;
    chipCount.textContent = `${checked("interests").length} selected`;
  }

  /** Scroll to a question (all questions are always open). */
  function goTo(i: number, focus = true): void {
    const s = steps[Math.max(0, Math.min(steps.length - 1, i))];
    s.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    if (focus) s.querySelector<HTMLInputElement>("input:not([type=hidden])")?.focus({ preventScroll: true });
  }

  /** The question in the middle of the screen gets the orange bar on the left. */
  const spy = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const i = steps.indexOf(e.target as HTMLFieldSetElement);
        if (i >= 0 && i !== step) {
          step = i;
          updateSide();
        }
      }
    },
    { rootMargin: "-35% 0px -60% 0px" },
  );
  steps.forEach((s) => spy.observe(s));

  /** Each question shows its own message under the title when it's missing. */
  const stepErrors = steps.map((s) => {
    const p = document.createElement("p");
    p.className = "q__error";
    const hint = s.querySelector(".q__hint");
    if (hint) hint.after(p);
    else s.querySelector("[data-q-body]")!.prepend(p);
    return p;
  });
  function clearErrors(): void {
    stepErrors.forEach((p, i) => {
      if (p.textContent && !checkStep(i, true)) {
        p.textContent = "";
        steps[i].classList.remove("has-error");
      }
    });
    errorEl.textContent = missingText(stepErrors.flatMap((p, i) => (p.textContent ? [i] : [])));
  }
  function missingText(missing: number[]): string {
    if (!missing.length) return "";
    const nums = missing.map((i) => String(i + 1).padStart(2, "0")).join(", ");
    return missing.length === 1 ? `Question ${nums} still needs an answer.` : `Questions ${nums} still need an answer.`;
  }

  /** Returns an error message, or "" when the step is answered. */
  function checkStep(i: number, quiet = false): string {
    switch (steps[i].dataset.step) {
      case "days":
        if (!quiet) syncDays();
        return "";
      case "party":
        if (!checked("party").length) return "Choose who's travelling.";
        if (!quiet) clampNumber(input("people"));
        return otherProblem("party");
      case "interests":
        return checked("interests").length ? otherProblem("interests") : "Pick at least one interest.";
      case "places":
        return checked("places").length ? otherProblem("places") : "Pick at least one kind of place.";
      case "budget":
        return checked("budget").length ? otherProblem("budget") : "Choose a budget.";
      case "stay":
        return checked("stay").length ? otherProblem("stay") : "Pick at least one kind of accommodation.";
      case "pace":
        return checked("pace").length ? "" : "Choose a travel pace.";
    }
    return "";
  }

  function readAnswers(): Answers {
    const party = checked("party")[0] as Answers["party"];
    const people = party === "solo" ? 1 : party === "couple" ? 2 : clampNumber(input("people"));
    const notes: Answers["notes"] = {};
    (["party", "interests", "places", "stay"] as NoteKey[]).forEach((k) => {
      if (otherChosen(k) && note(k).value.trim()) notes[k] = note(k).value.trim().slice(0, 140);
    });
    return {
      days: clampNumber(input("days")),
      start: input("start").value || undefined,
      party,
      people,
      notes,
      customBudget: checked("budget")[0] === "custom" ? Math.round(Number(note("budget").value)) : undefined,
      interests: checked("interests").filter((v) => v !== "other") as Interest[],
      places: checked("places") as Answers["places"],
      budget: checked("budget")[0] as Answers["budget"],
      stay: checked("stay") as Answers["stay"],
      pace: checked("pace")[0] as Answers["pace"],
    };
  }

  function fillForm(a: Answers): void {
    input("days").value = String(a.days);
    input("start").value = a.start ?? "";
    input("people").value = String(Math.max(2, a.people));
    const set = (name: string, values: string[]) =>
      form.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`).forEach((i) => (i.checked = values.includes(i.value)));
    set("party", [a.party]);
    set("interests", [...a.interests, ...(a.notes?.interests ? ["other"] : [])]);
    (["party", "interests", "places", "stay"] as NoteKey[]).forEach((k) => (note(k).value = a.notes?.[k] ?? ""));
    note("budget").value = a.customBudget ? String(a.customBudget) : "";
    set("places", a.places);
    set("budget", [a.budget]);
    set("stay", a.stay);
    set("pace", [a.pace]);
    syncDays();
    updatePeopleRow();
    syncOther();
    updateSide();
  }

  function updatePeopleRow(): void {
    const party = checked("party")[0];
    peopleRow.hidden = party !== "family" && party !== "friends" && party !== "other";
  }

  form.addEventListener("input", (e) => {
    const t = e.target as HTMLInputElement;
    if (t.name === "days") syncDays();
    if (t.name === "party") updatePeopleRow();
    syncOther();
    updateSide();
    clearErrors();
  });
  form.addEventListener("change", (e) => {
    updateSide();
    clearErrors();
    // One-answer questions: glide down to the next question still to answer
    // (not for family / friends / other / own budget: they type something first)
    const t = e.target as HTMLInputElement;
    if (t.type !== "radio") return;
    if (t.name === "party" && (t.value === "family" || t.value === "friends" || t.value === "other")) return;
    if (t.value === "custom") return;
    const from = steps.findIndex((s) => s.contains(t));
    const next = steps.findIndex((_, k) => k > from && checkStep(k, true));
    if (next < 0) return;
    window.setTimeout(() => goTo(next, false), 320);
  });

  form.addEventListener("click", (e) => {
    const t = e.target as Element;
    // − / + buttons
    const by = t.closest<HTMLButtonElement>("[data-step-by]");
    if (by) {
      const el = input(by.dataset.target ?? "");
      el.value = String(Number(el.value) + Number(by.dataset.stepBy));
      clampNumber(el);
      if (el.name === "days") syncDays();
      updateSide();
      return;
    }
    // Quick picks for the number of days
    const preset = t.closest<HTMLButtonElement>("[data-days-preset]");
    if (preset) {
      input("days").value = preset.dataset.daysPreset ?? "5";
      syncDays();
      updateSide();
    }
  });

  // The question list on the left scrolls to that question
  navItems.forEach((nav, i) => nav.addEventListener("click", () => goTo(i)));

  // "Show my trip plans": every question must be answered
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    syncDays();
    clampNumber(input("people"));
    const missing: number[] = [];
    steps.forEach((s, i) => {
      const problem = checkStep(i);
      stepErrors[i].textContent = problem;
      s.classList.toggle("has-error", Boolean(problem));
      if (problem) missing.push(i);
    });
    if (missing.length) {
      errorEl.textContent = missingText(missing);
      goTo(missing[0]);
      return;
    }
    errorEl.textContent = "";
    answers = readAnswers();
    options = makeOptions(answers, pool);
    final = false;
    focused = false;
    active = Math.max(0, options.findIndex((o) => o.key === chosen));
    save();
    showResults(true);
  });

  /* =============================================================
     RESULTS
     ============================================================= */
  function stayWords(a: Answers): string {
    return a.stay.map((s) => label(s).toLowerCase()).join(" or ");
  }

  function renderSummary(a: Answers): void {
    const chip = (stepName: string, text: string) => {
      const i = steps.findIndex((s) => s.dataset.step === stepName);
      return `<li><button type="button" data-goto="${i}" aria-label="Change: ${text}">${text}</button></li>`;
    };
    summaryEl.innerHTML = [
      chip("days", `${a.days} day${a.days === 1 ? "" : "s"}${a.start ? ` · from ${a.start}` : ""}`),
      chip("party", `${a.party === "other" ? `Other: ${a.notes?.party ?? ""}` : label(a.party)}${a.people > 2 || a.party === "other" ? ` · ${a.people} people` : ""}`),
      chip("interests", [...a.interests.map(label), ...(a.notes?.interests ? [`Other: ${a.notes.interests}`] : [])].join(", ")),
      chip("places", a.places.map((p) => (p === "other" ? `Other: ${a.notes?.places ?? ""}` : label(p))).join(", ")),
      chip("budget", a.budget === "custom" ? `US$${a.customBudget} / day` : label(a.budget)),
      chip("stay", a.stay.map((p) => (p === "other" ? `Other: ${a.notes?.stay ?? ""}` : label(p))).join(", ")),
      chip("pace", `${label(a.pace)} pace`),
    ].join("");
  }

  function render(): void {
    if (!answers || !options.length) return;
    const option = options[active];
    const open = focused || final;
    results.classList.toggle("is-final", final);
    results.classList.toggle("is-focus", open);
    host.classList.toggle("is-focus", open);
    titleEl.textContent = options.length > 1 ? `${options.length} plans for ${pool.name}` : `Your trip to ${pool.name}`;
    optionsEl.innerHTML = renderOptions(options, pool, chosen, answers.people);
    compareEl.innerHTML = renderCompare(options, pool, answers.people);
    const saved = Boolean(option.savedId && loadSaved().some((t) => t.id === option.savedId));
    heroEl.innerHTML = open ? renderHero(option, pool, answers, chosen === option.key, final, active, options.length, saved, cardLeads(options, pool)[active]) : "";
    planEl.innerHTML = open ? renderPlan(option, pool, answers, stayWords(answers)) : "";
    renderSavedList();
    routeLayer.innerHTML = open ? renderMap(option, pool, active) : "";
    budgetEl.innerHTML = open ? renderBudget(option, answers.people) : "";
    if (open) {
      booking?.update();
      fillFromGoogle(planEl);
    }
  }

  /* ---------- Opening a plan: a zoom like the world map ----------
     The card's photo grows into the plan's header while everything
     else fades away (View Transitions; a plain swap where unsupported). */
  type Transition = { finished: Promise<void> };
  const startTransition = (document as Document & { startViewTransition?: (cb: () => void) => Transition }).startViewTransition?.bind(document);

  function transition(kind: "open" | "close" | "swap", change: () => void, before?: () => void): void {
    if (reduceMotion || !startTransition) {
      change();
      return;
    }
    const html = document.documentElement;
    html.dataset.planVt = kind;
    before?.();
    startTransition(change).finished.finally(() => {
      delete html.dataset.planVt;
      host.querySelectorAll<HTMLElement>("[style*='view-transition-name']").forEach((el) => el.style.removeProperty("view-transition-name"));
    });
  }
  const nameCard = (i: number) => {
    const card = optionsEl.querySelector<HTMLElement>(`[data-option="${i}"]`);
    card?.querySelector<HTMLElement>(".opt__media")?.style.setProperty("view-transition-name", "plan-media");
    card?.querySelector<HTMLElement>(".opt__title")?.style.setProperty("view-transition-name", "plan-title");
    return card;
  };
  const toTop = () => {
    const y = results.getBoundingClientRect().top + window.scrollY - 16;
    window.scrollTo({ top: y, behavior: "instant" });
  };

  function openPlan(i: number): void {
    transition(
      "open",
      () => {
        active = i;
        focused = true;
        save();
        render();
        toTop();
        heroEl.querySelector<HTMLElement>("#plan-title")?.focus({ preventScroll: true });
      },
      () => nameCard(i),
    );
  }

  function closePlan(): void {
    transition("close", () => {
      focused = false;
      final = false;
      save();
      render();
      const card = nameCard(active);
      card?.scrollIntoView({ block: "center", behavior: "instant" });
      card?.focus({ preventScroll: true });
    });
  }

  function switchPlan(i: number): void {
    const before = active;
    transition("swap", () => {
      active = (i + options.length) % options.length;
      save();
      render();
      heroEl.querySelector<HTMLButtonElement>(`[data-switch="${active}"]`)?.focus({ preventScroll: true });
      // The details (description, route, stats, buttons) follow the photo and title in
      heroEl.querySelector(".phero")?.classList.add("is-swapped");
      // The highlight starts where the old plan was and slides to the new one
      const sw = heroEl.querySelector<HTMLElement>(".phero__switch");
      if (sw && before !== active) {
        sw.style.setProperty("--i", String(before));
        void sw.offsetWidth; // apply the start position first
        requestAnimationFrame(() => sw.style.setProperty("--i", String(active)));
      }
    });
  }

  function showResults(scroll: boolean): void {
    if (!answers) return;
    shell.hidden = true;
    results.hidden = false;
    renderSummary(answers);
    render();
    (heroEl.querySelector<HTMLElement>("#plan-title") ?? titleEl).focus({ preventScroll: true });
    if (scroll) results.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  function editAt(i: number): void {
    results.hidden = true;
    shell.hidden = false;
    updateSide();
    goTo(i, false);
  }

  /** Rebuild the active plan after a change; days, times, map and budget follow. */
  function update(change: (plan: OptionPlan) => OptionPlan): void {
    if (!answers) return;
    const o = options[active];
    const plan = change({ key: o.key, title: o.title, blurb: o.blurb, stopIds: [...o.stopIds], custom: [...o.custom], eatSwap: { ...o.eatSwap }, staySwap: { ...o.staySwap }, savedId: o.savedId });
    options[active] = buildOption(plan, answers, pool);
    save();
    render();
  }

  host.querySelector("[data-edit]")?.addEventListener("click", () => editAt(0));
  summaryEl.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>("[data-goto]");
    if (b) editAt(Number(b.dataset.goto));
  });

  // Plan cards: open one on its own
  optionsEl.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>("[data-option]");
    if (b) openPlan(Number(b.dataset.option));
  });
  // Escape closes the open plan (not while a dialog is open)
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !(focused || final) || results.hidden || chooser.open) return;
    if (e.target instanceof Element && e.target.closest("input, textarea, select")) return;
    closePlan();
  });

  const onAction = (e: Event) => {
    const t = e.target as Element;
    const sw = t.closest<HTMLButtonElement>("[data-switch]");
    if (sw) {
      if (Number(sw.dataset.switch) !== active) switchPlan(Number(sw.dataset.switch));
      return;
    }
    if (t.closest("[data-back]")) {
      closePlan();
      return;
    }
    const remove = t.closest<HTMLButtonElement>("[data-remove]");
    if (remove) {
      update((p) => ({ ...p, stopIds: p.stopIds.filter((id) => id !== remove.dataset.remove) }));
      planEl.focus({ preventScroll: true });
      return;
    }
    const change = t.closest<HTMLButtonElement>("[data-change]");
    if (change) {
      openChooser(change);
      return;
    }
    if (t.closest("[data-choose]")) {
      chosen = options[active].key;
      localStorage.setItem(CHOSEN_KEY, chosen);
      save();
      render();
      heroEl.querySelector<HTMLButtonElement>("[data-finalize]")?.focus();
      return;
    }
    if (t.closest("[data-finalize]")) {
      final = true;
      save();
      render();
      heroEl.querySelector<HTMLElement>("#plan-title")?.focus({ preventScroll: true });
      toTop();
      return;
    }
    if (t.closest("[data-unfinal]")) {
      closePlan();
      return;
    }
    if (t.closest("[data-print]")) window.print();
    if (t.closest("[data-save]")) saveActive();
  };
  heroEl.addEventListener("click", onAction);
  planEl.addEventListener("click", onAction);

  // Light up a place on the map when its card is hovered or focused
  const light = (id: string | null) => {
    host.querySelectorAll(".is-lit").forEach((el) => el.classList.remove("is-lit"));
    if (!id) return;
    host.querySelector(`[data-pin="${CSS.escape(id)}"]`)?.classList.add("is-lit");
    host.querySelector(`.stop[data-stop="${CSS.escape(id)}"]`)?.classList.add("is-lit");
  };
  for (const type of ["mouseover", "focusin"] as const) {
    host.addEventListener(type, (e) => {
      const el = (e.target as Element).closest<HTMLElement | SVGElement>("[data-stop], [data-pin]");
      light(el ? (el.dataset.stop ?? el.dataset.pin ?? null) : null);
    });
  }

  /* =============================================================
     CHANGE THIS PLACE (chooser dialog)
     ============================================================= */
  let ch: ChooserState | null = null;
  let chTrigger: HTMLElement | null = null;
  let chKey = "";
  let lastSpots: Ranked<PoolSpot>[] = [];

  function openChooser(btn: HTMLElement): void {
    if (!answers) return;
    const o = options[active];
    const kind = btn.dataset.change as ChooserState["kind"];
    const dayN = Number(btn.dataset.day ?? 0);
    const day = dayN ? o.days[dayN - 1] : undefined;
    chTrigger = btn;
    if (kind === "stop") {
      const stop = btn.dataset.id ? ([...pool.stops, ...o.custom].find((s) => s.id === btn.dataset.id) ?? null) : null;
      ch = { kind, stop, spot: null, base: stop?.base ?? day?.base ?? pool.arrival.name, dayN };
    } else {
      chKey = btn.dataset.key ?? "";
      const pick = kind === "eat" ? day?.eat.find((p) => p.key === chKey) : day?.stay?.key === chKey ? day.stay : undefined;
      ch = { kind, stop: null, spot: pick?.spot ?? null, base: day?.base ?? pool.arrival.name, dayN };
    }
    chHead.innerHTML = chooserHead(ch);
    runSearch("");
    chooser.showModal();
    chHead.querySelector<HTMLInputElement>("#ch-q")?.focus();
  }

  function runSearch(text: string): void {
    if (!ch || !answers) return;
    const q = parseQuery(text);
    const o = options[active];
    if (ch.kind === "stop") chResults.innerHTML = chooserStops(rankStops(pool, answers, o.stopIds, ch.stop, q), ch, text.trim());
    else {
      lastSpots = rankSpots(pool, ch.kind, ch.base, ch.spot, q);
      chResults.innerHTML = chooserSpots(lastSpots, ch, text.trim());
    }
  }

  let typing = 0;
  chHead.addEventListener("input", (e) => {
    const t = e.target as HTMLInputElement;
    if (t.id !== "ch-q") return;
    window.clearTimeout(typing);
    typing = window.setTimeout(() => runSearch(t.value), 160);
  });
  chHead.addEventListener("submit", (e) => {
    e.preventDefault();
    runSearch(chHead.querySelector<HTMLInputElement>("#ch-q")?.value ?? "");
    chResults.querySelector<HTMLElement>(".alt__pick")?.focus();
  });
  chHead.addEventListener("click", (e) => {
    const t = e.target as Element;
    const sugg = t.closest<HTMLButtonElement>("[data-sugg]");
    if (sugg) {
      const field = chHead.querySelector<HTMLInputElement>("#ch-q")!;
      field.value = sugg.dataset.sugg ?? "";
      runSearch(field.value);
    }
    if (t.closest("[data-keep]")) closeChooser();
  });

  /** Close, then point at what changed (or back to the button that opened it). */
  function closeChooser(changedId?: string): void {
    chooser.close();
    const target = changedId ? planEl.querySelector<HTMLElement>(`.stop[data-stop="${CSS.escape(changedId)}"]`) : null;
    if (target) {
      target.classList.add("is-new");
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      target.querySelector<HTMLElement>("[data-change]")?.focus({ preventScroll: true });
    } else if (chTrigger?.isConnected) chTrigger.focus();
    else planEl.focus({ preventScroll: true });
  }

  function pickStop(id: string, custom?: PoolStop): void {
    if (!ch) return;
    const old = ch.stop;
    update((p) => {
      const ids = old ? p.stopIds.map((s) => (s === old.id ? id : s)) : [...p.stopIds, id];
      return { ...p, stopIds: [...new Set(ids)], custom: custom ? [...p.custom, custom] : p.custom };
    });
    closeChooser(id);
  }

  function pickSpot(spot: PoolSpot): void {
    if (!ch) return;
    const kind = ch.kind;
    const key = chKey;
    update((p) => (kind === "eat" ? { ...p, eatSwap: { ...p.eatSwap, [key]: spot } } : { ...p, staySwap: { ...p.staySwap, [key]: spot } }));
    closeChooser();
  }

  chResults.addEventListener("click", (e) => {
    const t = e.target as Element;
    const stop = t.closest<HTMLButtonElement>("[data-pick]");
    if (stop) return pickStop(stop.dataset.pick ?? "");
    const spot = t.closest<HTMLButtonElement>("[data-pick-spot]");
    if (spot) {
      const r = lastSpots[Number(spot.dataset.pickSpot)];
      if (r) pickSpot(r.item);
    }
  });

  // "Use my own": kept with a map link; no checked details
  chResults.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!ch) return;
    const name = (chResults.querySelector<HTMLInputElement>("#ch-own")?.value ?? "").trim().slice(0, 80);
    if (!name) return;
    if (ch.kind === "stop") {
      const near = ch.stop ?? pool.stops.find((s) => s.base === ch!.base);
      const at = near?.at ?? pool.arrival.at;
      const xy = near?.xy ?? pool.arrival.xy;
      const own: PoolStop = {
        id: `own-${Date.now().toString(36)}`,
        name,
        area: ch.base,
        base: ch.base,
        spots: [ch.base],
        at,
        xy,
        kind: "gem",
        setting: near?.setting ?? "city",
        interests: [],
        hours: 2,
        boat: false,
        summary: "",
        image: "",
        imageAlt: "",
        custom: true,
      };
      pickStop(own.id, own);
    } else {
      pickSpot({ kind: ch.kind, name, area: ch.base, detail: "Your own choice.", own: true });
    }
  });

  chooser.querySelector("[data-ch-close]")?.addEventListener("click", () => closeChooser());
  chooser.addEventListener("click", (e) => {
    if (e.target === chooser) closeChooser();
  });

  /* =============================================================
     YOUR SAVED TRIPS (this browser only)
     ============================================================= */
  const savedEl = $("[data-saved]");
  const savedList = $("[data-saved-list]");
  const planOf = ({ key, title, blurb, stopIds, custom, eatSwap, staySwap, savedId }: Option): OptionPlan => ({ key, title, blurb, stopIds, custom, eatSwap, staySwap, savedId });

  function loadSaved(): SavedTrip[] {
    try {
      const list = JSON.parse(localStorage.getItem(SAVED_KEY) ?? "[]");
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }
  function writeSaved(list: SavedTrip[]): void {
    localStorage.setItem(SAVED_KEY, JSON.stringify(list.slice(0, 30)));
  }
  function renderSavedList(): void {
    const list = loadSaved();
    savedEl.hidden = !list.length;
    const openId = answers ? options[active]?.savedId : undefined;
    savedList.innerHTML = renderSaved(list, pool.slug, openId);
  }

  /** Save the plan on screen (again = update it). */
  function saveActive(): void {
    if (!answers) return;
    const o = options[active];
    const list = loadSaved();
    const id = o.savedId && list.some((t) => t.id === o.savedId) ? o.savedId : `trip-${Date.now().toString(36)}`;
    const first = o.stopIds.map((sid) => [...pool.stops, ...o.custom].find((s) => s.id === sid)).find((s) => s?.image);
    const trip: SavedTrip = {
      id,
      slug: pool.slug,
      country: pool.name,
      name: `${o.title} · ${o.days.length} days`,
      savedAt: new Date().toISOString(),
      days: o.days.length,
      total: Math.round(o.total),
      people: answers.people,
      image: first?.image ?? "",
      answers,
      plan: { ...planOf(o), savedId: id },
    };
    writeSaved([trip, ...list.filter((t) => t.id !== id)]);
    options[active] = { ...o, savedId: id };
    save();
    render();
    planEl.querySelector<HTMLButtonElement>("[data-save]")?.focus();
  }

  /** Open a saved trip: it comes first, with fresh alternatives after it. */
  function openSaved(id: string): boolean {
    const trip = loadSaved().find((t) => t.id === id && t.slug === pool.slug);
    if (!trip) return false;
    answers = trip.answers;
    fillForm(answers);
    const mine = buildOption(trip.plan, answers, pool);
    options = [mine, ...makeOptions(answers, pool).filter((o) => o.key !== mine.key)].slice(0, 4);
    active = 0;
    chosen = mine.key;
    final = true;
    focused = true;
    save();
    showResults(true);
    return true;
  }

  savedList.addEventListener("click", (e) => {
    const t = e.target as Element;
    const open = t.closest<HTMLButtonElement>("[data-open-saved]");
    if (open) openSaved(open.dataset.openSaved ?? "");
    const del = t.closest<HTMLButtonElement>("[data-delete-saved]");
    if (del) {
      writeSaved(loadSaved().filter((s) => s.id !== del.dataset.deleteSaved));
      if (answers) render();
      else renderSavedList();
    }
  });

  /* =============================================================
     ASK AGAIN: refine these plans / start a new plan
     ============================================================= */
  const refine = $<HTMLDetailsElement>("[data-refine]");
  const refineDaysOut = $("[data-refine-days-out]");
  const refineText = $<HTMLTextAreaElement>("[data-refine-text]");
  const refineStatus = $("[data-refine-status]");
  let refineDays = 5;

  refine.addEventListener("toggle", () => {
    if (!refine.open || !answers) return;
    refineDays = answers.days;
    refineDaysOut.textContent = String(refineDays);
    refineStatus.textContent = "";
  });
  refine.addEventListener("click", (e) => {
    const t = e.target as Element;
    const chip = t.closest<HTMLButtonElement>("[data-tweak]");
    if (chip) {
      const on = chip.getAttribute("aria-pressed") !== "true";
      chip.setAttribute("aria-pressed", String(on));
      // Opposites switch each other off
      const opposite: Record<string, string> = { relax: "packed", packed: "relax", hidden: "famous", famous: "hidden" };
      if (on && opposite[chip.dataset.tweak!]) refine.querySelector(`[data-tweak="${opposite[chip.dataset.tweak!]}"]`)?.setAttribute("aria-pressed", "false");
    }
    const d = t.closest<HTMLButtonElement>("[data-refine-days]");
    if (d) {
      refineDays = Math.min(21, Math.max(1, refineDays + Number(d.dataset.refineDays)));
      refineDaysOut.textContent = String(refineDays);
    }
    if (t.closest("[data-refine-go]")) replan();
  });

  /** Apply the follow-up answers to the preferences, then plan again. */
  function replan(): void {
    if (!answers) return;
    const on = (k: string) => refine.querySelector(`[data-tweak="${k}"]`)?.getAttribute("aria-pressed") === "true";
    const a: Answers = { ...answers, days: refineDays, interests: [...answers.interests], places: [...answers.places], notes: { ...answers.notes } };
    const done: string[] = [];
    const addInterest = (i: Interest) => !a.interests.includes(i) && a.interests.push(i);
    if (on("lessTravel")) (a.lessTravel = true), done.push("less travel");
    if (on("cheaper")) {
      if (a.budget === "custom") a.customBudget = Math.max(10, Math.round((a.customBudget ?? 50) * 0.75));
      else a.budget = a.budget === "luxury" ? "moderate" : "economy";
      done.push("cheaper");
    }
    const paces = ["relaxed", "balanced", "packed"] as const;
    if (on("relax")) (a.pace = paces[Math.max(0, paces.indexOf(a.pace) - 1)]), addInterest("relaxation"), done.push("more relaxing");
    if (on("packed")) (a.pace = paces[Math.min(2, paces.indexOf(a.pace) + 1)]), done.push("fuller days");
    if (on("hidden")) (a.places = [...a.places.filter((p) => p !== "famous"), "hidden"]), done.push("hidden gems");
    if (on("famous")) (a.places = [...a.places.filter((p) => p !== "hidden"), "famous"]), done.push("famous sights");
    if (on("nature")) addInterest("nature"), done.push("nature");
    if (on("beaches")) addInterest("beaches"), done.push("beaches");
    if (on("food")) addInterest("food"), done.push("food");
    if (on("culture")) addInterest("culture"), addInterest("history"), done.push("culture");
    const extra = refineText.value.trim().slice(0, 200);
    if (extra) {
      a.notes = { ...a.notes, interests: [a.notes?.interests, extra].filter(Boolean).join(" · ") };
      done.push(`“${extra}”`);
    }
    if (refineDays !== answers.days) done.push(`${refineDays} days`);
    a.places = [...new Set(a.places)];

    answers = a;
    fillForm(a);
    options = makeOptions(a, pool);
    active = 0;
    final = false;
    focused = false;
    save();
    renderSummary(a);
    render();
    refine.querySelectorAll("[data-tweak]").forEach((c) => c.setAttribute("aria-pressed", "false"));
    refineText.value = "";
    refineStatus.textContent = done.length ? `New plans with ${done.join(", ")}.` : "Plans refreshed.";
    optionsEl.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  // Start over: a clean questionnaire (saved trips stay)
  $("[data-restart]").addEventListener("click", () => {
    if (!window.confirm("Start a new plan? Your current plans will be cleared. Saved trips stay saved.")) return;
    sessionStorage.removeItem(SESSION_KEY);
    form.reset();
    answers = null;
    options = [];
    final = false;
    focused = false;
    stepErrors.forEach((p, i) => {
      p.textContent = "";
      steps[i].classList.remove("has-error");
    });
    errorEl.textContent = "";
    syncDays();
    updatePeopleRow();
    syncOther();
    refine.open = false;
    results.hidden = true;
    shell.hidden = false;
    renderSavedList();
    updateSide();
    goTo(0);
  });

  /* =============================================================
     BOOK THIS TRIP: flights, travellers, payment (scripts/plan/book.ts)
     ============================================================= */
  const booking = initBooking(host, pool.slug, () => (answers && options[active] ? { pool, answers, option: options[active] } : null));

  /* =============================================================
     KEEP ANSWERS FOR THE VISIT
     ============================================================= */
  function save(): void {
    if (!answers) return;
    const plans: OptionPlan[] = options.map(planOf);
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ answers, active, final, focused, plans }));
  }

  function restore(): boolean {
    try {
      const data = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? "null");
      if (!data?.answers || !Array.isArray(data.plans)) return false;
      answers = data.answers as Answers;
      fillForm(answers);
      options = (data.plans as OptionPlan[]).map((p) => buildOption(p, answers!, pool));
      active = Math.min(data.active ?? 0, options.length - 1);
      final = Boolean(data.final);
      focused = Boolean(data.focused);
      return options.length > 0;
    } catch {
      return false;
    }
  }

  syncDays();
  renderSavedList();
  const savedParam = new URLSearchParams(location.search).get("saved");
  if (savedParam && openSaved(savedParam)) history.replaceState(null, "", location.pathname);
  else if (restore()) showResults(false);
  else updateSide();
  // Back from the reservation page ("Change flights on my plan"): the plan is
  // drawn by script, so jump to its Flights block once it is there
  if (location.hash === "#book") requestAnimationFrame(() => host.querySelector("#book")?.scrollIntoView({ block: "start" }));
}
