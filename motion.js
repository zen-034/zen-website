(function () {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const wideScreen = window.matchMedia("(min-width: 1320px)");

  const MAGNET_SELECTOR = ".btn-lg, .header-cta";
  const SECTION_IDS = ["services", "team", "work", "process", "pricing", "contact"];

  const MAGNET_PULL = 0.28;
  const TIMECODE_FPS = 25;
  const SCROLL_IDLE_MS = 120;

  const view = { y: window.scrollY, h: window.innerHeight };

  let frameQueued = false;
  let measureQueued = false;
  let mutationTimer = 0;
  let scrollIdleTimer = 0;

  function motionAllowed() {
    return !reducedMotion.matches;
  }

  function layoutTop(node) {
    let top = 0;
    let el = node;
    while (el) {
      top += el.offsetTop;
      el = el.offsetParent;
    }
    return top;
  }

  function make(tag, className, parent) {
    const node = document.createElement(tag);
    node.className = className;
    if (parent) parent.appendChild(node);
    return node;
  }

  /* ------------------------------------------------------------------
     Reveal safety net
     ------------------------------------------------------------------ */
  function revealInView() {
    const limit = window.innerHeight;
    document.querySelectorAll(".reveal:not(.is-visible)").forEach((node) => {
      if (!node.getClientRects().length) return;
      if (node.getBoundingClientRect().top < limit) node.classList.add("is-visible");
    });
  }

  function onScrollIdle() {
    clearTimeout(scrollIdleTimer);
    scrollIdleTimer = setTimeout(revealInView, SCROLL_IDLE_MS);
  }

  /* ------------------------------------------------------------------
     Hero: scroll-out and live timecode
     ------------------------------------------------------------------ */
  const hero = { root: null, inner: null, height: 0, last: -1, timecode: null, visible: true, start: 0, timer: 0 };

  function setupHero() {
    hero.root = document.querySelector(".hero");
    hero.inner = hero.root && hero.root.querySelector(".hero-inner");
    hero.timecode = document.querySelector("[data-timecode]");
    if (hero.root && "IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        hero.visible = entries[0].isIntersecting;
        syncTimecode();
      }).observe(hero.root);
    }
    hero.start = performance.now();
    syncTimecode();
  }

  function measureHero() {
    hero.height = hero.root ? hero.root.offsetHeight : 0;
    hero.last = -1;
  }

  function updateHero() {
    if (!hero.inner || !hero.height) return;
    const progress = motionAllowed() ? Math.min(1, Math.max(0, view.y / hero.height)) : 0;
    const rounded = Math.round(progress * 1000) / 1000;
    if (rounded === hero.last) return;
    hero.last = rounded;
    if (!rounded) {
      hero.inner.style.transform = "";
      hero.inner.style.opacity = "";
      return;
    }
    hero.inner.style.transform = `translate3d(0, ${(rounded * hero.height * 0.22).toFixed(1)}px, 0) scale(${(1 - rounded * 0.05).toFixed(4)})`;
    hero.inner.style.opacity = String(Math.max(0, 1 - rounded * 1.15).toFixed(3));
  }

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function writeTimecode() {
    if (!hero.timecode) return;
    const frames = Math.floor(((performance.now() - hero.start) / 1000) * TIMECODE_FPS);
    const ff = frames % TIMECODE_FPS;
    const total = Math.floor(frames / TIMECODE_FPS) + 12;
    hero.timecode.textContent = `${pad(Math.floor(total / 3600))}:${pad(Math.floor(total / 60) % 60)}:${pad(total % 60)}:${pad(ff)}`;
  }

  function syncTimecode() {
    clearInterval(hero.timer);
    hero.timer = 0;
    writeTimecode();
    if (!hero.timecode || !hero.visible || document.hidden || !motionAllowed()) return;
    hero.timer = setInterval(writeTimecode, 1000 / TIMECODE_FPS);
  }

  /* ------------------------------------------------------------------
     Team tabs indicator
     ------------------------------------------------------------------ */
  const tabs = { root: null, indicator: null };

  function setupTabs() {
    tabs.root = document.getElementById("team-tabs");
    if (!tabs.root) return;
    tabs.indicator = make("span", "tabs-indicator", tabs.root);
    tabs.indicator.setAttribute("aria-hidden", "true");
    tabs.root.classList.add("has-indicator");
    new MutationObserver(placeIndicator).observe(tabs.root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["aria-selected"]
    });
    placeIndicator();
  }

  function placeIndicator() {
    if (!tabs.root || !tabs.indicator) return;
    if (!tabs.indicator.isConnected) tabs.root.appendChild(tabs.indicator);
    const active = tabs.root.querySelector('.tab[aria-selected="true"]');
    if (!active) {
      tabs.indicator.style.width = "0";
      return;
    }
    tabs.indicator.style.width = `${active.offsetWidth}px`;
    tabs.indicator.style.transform = `translate3d(${active.offsetLeft}px, 0, 0)`;
  }

  /* ------------------------------------------------------------------
     Process timeline scrub
     ------------------------------------------------------------------ */
  const process = { list: null, steps: [], top: 0, height: 0, last: -1 };

  function setupProcess() {
    process.list = document.getElementById("process-list");
    if (process.list) process.list.classList.add("is-scrubbed");
  }

  function measureProcess() {
    if (!process.list) return;
    process.steps = Array.from(process.list.querySelectorAll(".step"));
    process.top = layoutTop(process.list);
    process.height = process.list.offsetHeight;
    process.last = -1;
  }

  function updateProcess() {
    if (!process.list) return;
    let progress = 1;
    if (motionAllowed()) {
      const start = process.top - view.h * 0.85;
      const end = process.top + process.height - view.h * 0.45;
      progress = end > start ? (view.y - start) / (end - start) : 1;
      progress = Math.min(1, Math.max(0, progress));
    }
    const rounded = Math.round(progress * 500) / 500;
    if (rounded === process.last) return;
    process.last = rounded;
    process.list.style.setProperty("--line", rounded.toFixed(3));
    const count = process.steps.length;
    process.steps.forEach((step, i) => {
      const threshold = count > 1 ? i / (count - 1) : 0;
      step.classList.toggle("is-passed", rounded >= threshold - 0.001 && rounded > 0);
    });
  }

  /* ------------------------------------------------------------------
     Magnetic buttons
     ------------------------------------------------------------------ */
  function setupMagnets() {
    document.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse" || !finePointer.matches || !motionAllowed()) return;
        const target = e.target instanceof Element ? e.target.closest(MAGNET_SELECTOR) : null;
        if (!target) return;
        const rect = target.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * MAGNET_PULL;
        const dy = (e.clientY - rect.top - rect.height / 2) * MAGNET_PULL * 1.3;
        target.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
      },
      { passive: true }
    );
    document.addEventListener(
      "pointerout",
      (e) => {
        const target = e.target instanceof Element ? e.target.closest(MAGNET_SELECTOR) : null;
        if (!target || (e.relatedTarget instanceof Node && target.contains(e.relatedTarget))) return;
        target.style.translate = "";
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------
     Section scrubber rail
     ------------------------------------------------------------------ */
  const rail = { root: null, pointer: null, fill: null, label: null, dots: [], sections: [], tops: [], active: -1, shown: false };

  function buildRail() {
    rail.sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean);
    if (!rail.sections.length) return;
    const root = make("div", "section-rail", document.body);
    root.setAttribute("aria-hidden", "true");
    const track = make("span", "rail-track", root);
    rail.fill = make("span", "rail-fill", track);
    rail.dots = rail.sections.map(() => make("span", "rail-dot", root));
    rail.pointer = make("span", "rail-pointer", root);
    rail.label = make("span", "rail-label", root);
    rail.root = root;
  }

  function measureRail() {
    rail.tops = rail.sections.map((section) => layoutTop(section));
    rail.active = -1;
  }

  function updateRail() {
    if (!rail.root || !wideScreen.matches) return;
    const probe = view.y + view.h * 0.4;
    let active = -1;
    rail.tops.forEach((top, i) => {
      if (top <= probe) active = i;
    });
    const scrollMax = document.documentElement.scrollHeight - view.h;
    if (rail.tops.length && view.y >= scrollMax - 4) active = rail.tops.length - 1;

    const show = active >= 0;
    if (show !== rail.shown) {
      rail.shown = show;
      rail.root.classList.toggle("is-visible", show);
    }

    const progress = scrollMax > 0 ? Math.min(1, Math.max(0, view.y / scrollMax)) : 0;
    rail.fill.style.transform = `scale3d(1, ${progress.toFixed(4)}, 1)`;

    if (active === rail.active || active < 0) return;
    rail.active = active;
    rail.dots.forEach((dot, i) => dot.classList.toggle("is-active", i === active));
    rail.pointer.style.transform = `translate3d(0, ${rail.dots[active].offsetTop - 5}px, 0)`;
    rail.label.textContent = `SC ${pad(active + 1)}`;
  }

  /* ------------------------------------------------------------------
     Frame loop
     ------------------------------------------------------------------ */
  function tick() {
    frameQueued = false;
    view.y = window.scrollY;
    view.h = window.innerHeight;
    updateHero();
    updateProcess();
    updateRail();
  }

  function requestFrame() {
    if (frameQueued) return;
    frameQueued = true;
    requestAnimationFrame(tick);
  }

  function measureAll() {
    measureQueued = false;
    view.y = window.scrollY;
    view.h = window.innerHeight;
    measureHero();
    measureProcess();
    measureRail();
    placeIndicator();
    revealInView();
    requestFrame();
  }

  function queueMeasure() {
    if (measureQueued) return;
    measureQueued = true;
    requestAnimationFrame(measureAll);
  }

  function queueMeasureLater() {
    clearTimeout(mutationTimer);
    mutationTimer = setTimeout(queueMeasure, 150);
  }

  function applyMotionPreference() {
    if (!motionAllowed()) {
      document.querySelectorAll(MAGNET_SELECTOR).forEach((node) => {
        node.style.translate = "";
      });
    }
    syncTimecode();
    queueMeasure();
  }

  function listen(query, handler) {
    if (query.addEventListener) query.addEventListener("change", handler);
    else if (query.addListener) query.addListener(handler);
  }

  function init() {
    if (!("IntersectionObserver" in window) || !document.body) return;
    setupHero();
    setupTabs();
    setupProcess();
    setupMagnets();
    buildRail();

    window.addEventListener(
      "scroll",
      () => {
        requestFrame();
        onScrollIdle();
      },
      { passive: true }
    );
    window.addEventListener("resize", queueMeasure, { passive: true });
    window.addEventListener("load", queueMeasure);
    window.addEventListener("hashchange", queueMeasure);
    window.addEventListener("scrollend", revealInView);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(queueMeasure);
    if ("ResizeObserver" in window) new ResizeObserver(queueMeasure).observe(document.body);
    new MutationObserver(queueMeasureLater).observe(document.querySelector("main") || document.body, {
      childList: true,
      subtree: true
    });
    document.addEventListener("visibilitychange", syncTimecode);

    listen(reducedMotion, applyMotionPreference);
    listen(wideScreen, queueMeasure);
    measureAll();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
