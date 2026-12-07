"use strict";

/* Ughost Linux Pumkin Night — responsive theme, screenshots, and background. */

const versionLabels = { education: "Education", base: "Base" };
let currentVersion = "base";
let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (typeof text === "string") node.textContent = text;
  return node;
}

/* --------------------------------------------------------------------------
   Applications
   -------------------------------------------------------------------------- */

const apps = [
  {
    name: "Ughost Control Center",
    icon: "fa-solid fa-sliders",
    category: "Ughost",
    description: "Central configuration for theme, desktop, taskbar, screen size, binding keys, autostart, and app language.",
    version: "both",
  },
  {
    name: "Ughost Search Apps",
    icon: "fa-solid fa-magnifying-glass",
    category: "Ughost",
    description: "Quickly search installed applications, view the app list, and open apps without manually finding them.",
    version: "both",
  },
  {
    name: "Ughost Task Manager",
    icon: "fa-solid fa-chart-line",
    category: "Ughost",
    description: "Monitor resource usage and background applications, then end tasks when needed.",
    version: "both",
  },
  {
    name: "Ughost Disk Manager",
    icon: "fa-solid fa-hard-drive",
    category: "Ughost",
    description: "Manage storage, mounting, temporary and permanent automount entries, and disk layout.",
    version: "both",
  },
  {
    name: "Ughost Software Center",
    icon: "fa-solid fa-download",
    category: "Ughost",
    description: "Install, remove, and manage Flatpak store applications and Devuan repository packages.",
    version: "both",
  },
  {
    name: "Ughost Menu",
    icon: "fa-solid fa-bars",
    category: "Ughost",
    description: "Application menu and quick access for the Ughost Linux desktop.",
    version: "both",
  },
  {
    name: "Brave Browser",
    icon: "fa-brands fa-brave",
    category: "Web",
    description: "Private web browser included in Base and Education.",
    version: "both",
  },
  {
    name: "Blender",
    icon: "fa-solid fa-cube",
    category: "Creative",
    description: "3D modeling, animation, rendering, sculpting, texture painting, and compositing.",
    version: "education",
  },
  {
    name: "GIMP",
    icon: "fa-solid fa-paintbrush",
    category: "Creative",
    description: "Raster image editing, photo retouching, painting, and image composition.",
    version: "education",
  },
  {
    name: "Krita",
    icon: "fa-solid fa-pen-nib",
    category: "Creative",
    description: "Digital painting, illustration, concept art, comics, and texture creation.",
    version: "education",
  },
  {
    name: "Kdenlive",
    icon: "fa-solid fa-video",
    category: "Media",
    description: "Non-linear video editing, timelines, effects, transitions, project bins, and rendering.",
    version: "education",
  },
  {
    name: "Wine Launch Manager",
    icon: "fa-solid fa-wine-glass",
    category: "Compatibility",
    description: "Manage Wine prefixes, Proton-GE, Proton-CachyOS, launch options, and Windows application runtimes.",
    version: "education",
  },
  {
    name: "Geany",
    icon: "fa-solid fa-code",
    category: "Development",
    description: "Lightweight source editor, symbols, projects, build commands, and development tools.",
    version: "education",
  },
  {
    name: "OpenCode",
    icon: "fa-solid fa-terminal",
    category: "Development",
    description: "AI coding assistant and command interface for projects and development workflows.",
    version: "education",
  },
  {
    name: "ONLYOFFICE",
    icon: "fa-solid fa-file-word",
    category: "Office",
    description: "Documents, spreadsheets, presentations, PDFs, templates, collaboration-ready office files, and editing.",
    version: "education",
  },
  {
    name: "PCManFM",
    icon: "fa-solid fa-folder-open",
    category: "File",
    description: "Lightweight file manager for browsing folders, files, mounts, and basic file operations.",
    version: "both",
  },
  {
    name: "Terminal",
    icon: "fa-solid fa-terminal",
    category: "System",
    description: "Shell commands, configuration, troubleshooting, package work, and administration.",
    version: "education",
  },
];

function appMatchesVersion(app) {
  return app.version === "both" || app.version === currentVersion;
}

function renderApps() {
  const appsGrid = $("#apps-grid");
  if (!appsGrid) return;
  const visible = apps.filter(appMatchesVersion);
  const fragment = document.createDocumentFragment();

  visible.forEach((app, index) => {
    const card = element("article", "app-card");
    card.style.setProperty("--delay", `${Math.min(index, 8) * 35}ms`);

    const header = element("div", "app-card-header");
    const icon = element("i", `app-icon ${app.icon}`);
    icon.setAttribute("aria-hidden", "true");
    header.append(icon, element("h3", "", app.name));

    const category = element("p", "app-category", app.category);
    const description = element("p", "", app.description);
    const applies = element("p", "app-version", app.version === "both" ? "Edition: Education + Base" : `Edition: ${versionLabels[app.version]}`);
    card.append(header, category, description, applies);
    fragment.append(card);
  });

  appsGrid.replaceChildren(fragment);
  appsGrid.setAttribute("aria-busy", "false");
  const appsCount = $("#apps-count");
  if (appsCount) appsCount.textContent = `${visible.length} applications · ${versionLabels[currentVersion]}`;
  const appsEmpty = $("#apps-empty");
  if (appsEmpty) appsEmpty.hidden = visible.length !== 0;
}

const screenshotIconAppNames = [
  "Brave Browser",
  "Blender",
  "GIMP",
  "Krita",
  "Wine Launch Manager",
  "Kdenlive",
  "Geany",
  "OpenCode",
  "ONLYOFFICE",
  "PCManFM",
  "Terminal",
];

function renderDecorativeIcons() {
  const cloud = $("#app-icon-cloud");
  if (!cloud) return;
  const fragment = document.createDocumentFragment();
  screenshotIconAppNames.forEach((name) => {
    const app = apps.find((item) => item.name === name);
    if (!app || app.name.startsWith("Ughost")) return;
    const icon = element("i", app.icon);
    icon.setAttribute("aria-hidden", "true");
    icon.title = app.name; /* Decorative only; title is not exposed because parent is aria-hidden. */
    fragment.append(icon);
  });
  cloud.replaceChildren(fragment);
}

/* --------------------------------------------------------------------------
   Screenshots grouped by application
   -------------------------------------------------------------------------- */

const screenshots = [];

function addScreenshot(file, name, version = "both", group = name, slideTitle = name) {
  screenshots.push({ file, name, version, group, slideTitle });
}

function addScreenshotSeries(prefix, count, name, version = "both", padded = true, start = 0, group = name, slideTitle = name) {
  for (let i = start; i < start + count; i += 1) {
    const suffix = padded ? String(i).padStart(2, "0") : String(i);
    addScreenshot(`${prefix}${suffix}.png`, name, version, group, slideTitle);
  }
}

/* Core Ughost + shared desktop screenshots. */
addScreenshot("desktop.png", "Ughost Linux", "both");
addScreenshot("Ughost_Menu_00.png", "Ughost Tools", "both", "Ughost Tools", "Ughost Menu");
addScreenshot("Ughost_Search_0.png", "Ughost Tools", "both", "Ughost Tools", "Ughost Search Apps");
addScreenshotSeries("Control_Center_", 11, "Ughost Tools", "both", true, 0, "Ughost Tools", "Ughost Control Center");
addScreenshotSeries("Ughost_Task_Manager_", 8, "Ughost Tools", "both", true, 0, "Ughost Tools", "Ughost Task Manager");
addScreenshot("Ughsot_Disk_Manager.png", "Ughost Tools", "both", "Ughost Tools", "Ughost Disk Manager"); /* Source filename contains an original typo. */
addScreenshot("Ughsot_Disk_Manager_01.png", "Ughost Tools", "both", "Ughost Tools", "Ughost Disk Manager");
addScreenshotSeries("Software_Center_", 7, "Ughost Tools", "both", false, 0, "Ughost Tools", "Ughost Software Center");
addScreenshot("terminal.png", "Terminal", "education");
addScreenshot("PcmanFM.png", "PCManFM", "both");

/* Education app screenshots recovered from the supplied Ughost test set. */
const creativeDevelopmentGroup = "Creative & Development Tools";
addScreenshot("Ughost_Test_Apps_00.png", "Blender", "education", creativeDevelopmentGroup, "Blender");
addScreenshot("Ughost_Test_Apps_01.png", "GIMP", "education", creativeDevelopmentGroup, "GIMP");
addScreenshot("Ughost_Test_Apps_02.png", "Krita", "education", creativeDevelopmentGroup, "Krita");
addScreenshot("Ughost_Test_Apps_03.png", "Wine Launch Manager", "education", creativeDevelopmentGroup, "Wine Launch Manager");
addScreenshot("Ughost_Test_Apps_04.png", "Kdenlive", "education", creativeDevelopmentGroup, "Kdenlive");
addScreenshot("Ughost_Test_Apps_05.png", "Geany", "education", creativeDevelopmentGroup, "Geany");
addScreenshot("Ughost_Test_Apps_06.png", "OpenCode", "education");
addScreenshot("Ughost_Test_Apps_07.png", "ONLYOFFICE", "education");
addScreenshot("Ughost_Test_Apps_08.png", "ONLYOFFICE", "education");
addScreenshot("Ughost_Test_Apps_09.png", "ONLYOFFICE", "education");
addScreenshot("Ughost_Test_Apps_10.png", "ONLYOFFICE", "education");
addScreenshot("Ughost_Test_Apps_11.png", "Brave Browser", "both");

function screenshotSrc(file) {
  return `screenshots/${encodeURIComponent(file)}`;
}

function versionScreenshots() {
  return screenshots.filter((item) => item.version === currentVersion || item.version === "both");
}

function createScreenshotCard(appName, items, index) {
  const first = items[0];
  const card = element("article", "shot-card");
  card.style.setProperty("--delay", `${Math.min(index, 8) * 35}ms`);

  const button = element("button", "shot-open");
  button.type = "button";
  button.setAttribute("aria-label", `Open screenshots for ${appName}`);

  const img = document.createElement("img");
  img.src = screenshotSrc(first.file);
  img.alt = first.slideTitle || appName;
  img.width = 1280;
  img.height = 800;
  img.loading = "lazy";
  img.decoding = "async";
  button.append(img);

  const sources = items.map((item) => ({
    src: screenshotSrc(item.file),
    title: item.slideTitle || item.name || appName,
  }));
  button.addEventListener("click", () => openLightbox(sources, 0, appName));

  const meta = element("div", "shot-meta");
  meta.append(element("h3", "", appName));
  if (items.length > 1) meta.append(element("p", "screenshot-total", `${items.length} screenshots`));
  card.append(button, meta);
  return card;
}

function renderScreenshots() {
  const screenshotGrid = $("#screenshot-grid");
  if (!screenshotGrid) return;

  const groups = new Map();
  versionScreenshots().forEach((item) => {
    const groupName = item.group || item.name;
    if (!groups.has(groupName)) groups.set(groupName, []);
    groups.get(groupName).push(item);
  });

  const fragment = document.createDocumentFragment();
  Array.from(groups.entries()).forEach(([name, items], index) => fragment.append(createScreenshotCard(name, items, index)));
  screenshotGrid.replaceChildren(fragment);
  screenshotGrid.setAttribute("aria-busy", "false");

  const screenshotCount = $("#screenshot-count");
  if (screenshotCount) screenshotCount.textContent = `${groups.size} applications · ${versionScreenshots().length} screenshots · ${versionLabels[currentVersion]}`;
  const screenshotsEmpty = $("#screenshots-empty");
  if (screenshotsEmpty) screenshotsEmpty.hidden = groups.size !== 0;
}

/* --------------------------------------------------------------------------
   Smooth screenshot lightbox
   -------------------------------------------------------------------------- */

const lightbox = $("#lightbox");
const lightboxImage = $("#lightbox-img");
const lightboxTitle = $("#lightbox-title");
const lightboxClose = $("#lightbox-close");
const lightboxPrev = $("#lightbox-prev");
const lightboxNext = $("#lightbox-next");

let lightboxImages = [];
let lightboxIndex = 0;
let lightboxAppName = "";
let lastFocused = null;

function showLightboxSlide(direction = 0) {
  if (!lightboxImage || lightboxImages.length === 0) return;

  if (direction) {
    lightboxIndex = (lightboxIndex + direction + lightboxImages.length) % lightboxImages.length;
  } else {
    lightboxIndex = Math.max(0, Math.min(lightboxIndex, lightboxImages.length - 1));
  }

  const animationClass = direction > 0 ? "slide-next" : direction < 0 ? "slide-prev" : "";
  lightboxImage.classList.remove("slide-next", "slide-prev");
  if (animationClass && !reducedMotion) {
    void lightboxImage.offsetWidth;
    lightboxImage.classList.add(animationClass);
  }

  const slide = lightboxImages[lightboxIndex];
  const src = typeof slide === "string" ? slide : slide.src;
  const slideTitle = typeof slide === "string" ? lightboxAppName : slide.title || lightboxAppName;
  lightboxImage.src = src;
  lightboxImage.alt = slideTitle;
  if (lightboxTitle) lightboxTitle.textContent = slideTitle;

  const hasMultiple = lightboxImages.length > 1;
  if (lightboxPrev) lightboxPrev.hidden = !hasMultiple;
  if (lightboxNext) lightboxNext.hidden = !hasMultiple;
}

function openLightbox(images, startIndex = 0, title = "Screenshot") {
  if (!lightbox || images.length === 0) return;
  lastFocused = document.activeElement;
  lightboxImages = images;
  lightboxIndex = startIndex;
  lightboxAppName = title;
  showLightboxSlide(0);

  if (typeof lightbox.showModal === "function") lightbox.showModal();
  else lightbox.setAttribute("open", "");
  if (lightboxClose) lightboxClose.focus();
}

function closeLightbox() {
  if (!lightbox) return;
  if (typeof lightbox.close === "function") lightbox.close();
  else lightbox.removeAttribute("open");
  if (lightboxImage) lightboxImage.removeAttribute("src");
  lightboxImages = [];
  if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
}

if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
if (lightboxPrev) lightboxPrev.addEventListener("click", () => showLightboxSlide(-1));
if (lightboxNext) lightboxNext.addEventListener("click", () => showLightboxSlide(1));
if (lightbox) {
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  lightbox.addEventListener("close", () => {
    if (lightboxImage) lightboxImage.removeAttribute("src");
    lightboxImages = [];
  });
}
document.addEventListener("keydown", (event) => {
  if (!lightbox || !lightbox.open) return;
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    showLightboxSlide(-1);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    showLightboxSlide(1);
  } else if (event.key === "Escape") {
    closeLightbox();
  }
});
lightboxImage?.addEventListener("animationend", () => {
  lightboxImage.classList.remove("slide-next", "slide-prev");
});

/* --------------------------------------------------------------------------
   Version selection
   -------------------------------------------------------------------------- */

function updateVersionButtons() {
  $$("[data-version-filter]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.versionFilter === currentVersion));
  });
  $$("[data-version-card]").forEach((card) => {
    card.dataset.active = String(card.dataset.versionCard === currentVersion);
  });
}

function setVersion(version, anchor) {
  if (!Object.prototype.hasOwnProperty.call(versionLabels, version)) return;
  if (version === currentVersion) return;

  /* Remember where the clicked control sits in the viewport. */
  const anchorTop = anchor ? anchor.getBoundingClientRect().top : null;

  currentVersion = version;
  updateVersionButtons();
  renderApps();
  renderScreenshots();

  /* Applications (above) and Screenshots change height at the same time, so
     keep the clicked switch exactly where it was. Smooth scrolling is turned
     off for this one correction, otherwise the page visibly "slides"/jumps. */
  if (anchor && anchorTop !== null) {
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(window.scrollX, window.scrollY + anchor.getBoundingClientRect().top - anchorTop);
    root.style.scrollBehavior = previous;
  }
}

$$("[data-version-filter]").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    setVersion(button.dataset.versionFilter || "base", button);
  });
});
$$("[data-version-select]").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    /* No scroll anchor here: after switching version, jump to Screenshots. */
    setVersion(button.dataset.versionSelect || "base");
    const target = document.getElementById("screenshots");
    if (target) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      if (history.replaceState) history.replaceState(null, "", "#screenshots");
    }
  });
});

/* --------------------------------------------------------------------------
   Dark / light mode
   -------------------------------------------------------------------------- */

const themeToggle = $("#theme-toggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');
/* Theme state is stored in localStorage when available. */

function safeStorageGet(key) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}
function safeStorageSet(key, value) {
  try { window.localStorage.setItem(key, value); } catch { /* file:// / private mode */ }
}

function setTheme(theme, persist = true) {
  const nextTheme = theme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = nextTheme;
  const light = nextTheme === "light";

  if (themeToggle) {
    const icon = themeToggle.querySelector("i");
    const label = light ? "Activate dark mode" : "Activate light mode";
    if (icon) icon.className = light ? "fa-solid fa-moon" : "fa-solid fa-sun";
    themeToggle.setAttribute("aria-label", label);
    themeToggle.setAttribute("title", label);
    themeToggle.setAttribute("aria-pressed", String(light));
  }
  if (themeMeta) themeMeta.setAttribute("content", light ? "#d5d2d8" : "#0f0f11");
  if (persist) safeStorageSet("ughost-theme", nextTheme);
}

function initTheme() {
  const saved = safeStorageGet("ughost-theme");
  /* Ughost defaults to dark; light is an explicit user choice. */
  setTheme(saved === "light" || saved === "dark" ? saved : "dark", false);
}

/* Pumpkin pop-up: a dark or light pumpkin pops in, grows until it fills the
   screen, the theme swaps while it covers everything, then it fades away. */
const PUMPKIN_SVG = `
<svg class="theme-pumpkin-art" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" focusable="false">
  <ellipse cx="28" cy="57" rx="21" ry="29" fill="var(--p-ridge)"/>
  <ellipse cx="72" cy="57" rx="21" ry="29" fill="var(--p-ridge)"/>
  <ellipse cx="38" cy="56" rx="21" ry="32" fill="var(--p-body)"/>
  <ellipse cx="62" cy="56" rx="21" ry="32" fill="var(--p-body)"/>
  <ellipse cx="50" cy="56" rx="17" ry="33" fill="var(--p-light)"/>
  <path d="M46 26 Q47 15 55 11 L60 15 Q54 18 54 27 Z" fill="var(--p-stem)"/>
  <polygon points="33,50 45,50 39,39" fill="var(--p-face)"/>
  <polygon points="55,50 67,50 61,39" fill="var(--p-face)"/>
  <polygon points="50,54 45,62 55,62" fill="var(--p-face)"/>
  <polygon points="32,66 38,64 42,71 47,65 53,65 58,71 62,64 68,66 62,76 50,80 38,76" fill="var(--p-face)"/>
</svg>`;

let themeSwitching = false;

async function playPumpkinTransition(nextTheme) {
  const overlay = document.createElement("div");
  overlay.className = `theme-pumpkin is-${nextTheme}`;
  overlay.setAttribute("aria-hidden", "true");
  overlay.innerHTML = `<div class="theme-pumpkin-fill"></div>${PUMPKIN_SVG}`;
  document.body.append(overlay);

  const fill = overlay.querySelector(".theme-pumpkin-fill");
  const pumpkin = overlay.querySelector(".theme-pumpkin-art");
  /* The pumpkin body is roughly 84 x 66 units inside a 100-unit box;
     scale it until that ellipse covers the whole viewport, corners included. */
  const cover = Math.hypot(window.innerWidth / 2 / 42, window.innerHeight / 2 / 33) * 1.1;

  try {
    await pumpkin.animate([
      { transform: "scale(0) rotate(-14deg)" },
      { transform: "scale(1.15) rotate(7deg)", offset: 0.6 },
      { transform: "scale(1) rotate(0deg)" },
    ], { duration: 520, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" }).finished;

    fill.animate([{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }], { duration: 780, fill: "forwards" });
    await pumpkin.animate([
      { transform: "scale(1) rotate(0deg)" },
      { transform: "scale(0.9) rotate(0deg)", offset: 0.12 },
      { transform: `scale(${cover}) rotate(0deg)` },
    ], { duration: 780, easing: "cubic-bezier(.5,0,.9,.5)", fill: "forwards" }).finished;

    setTheme(nextTheme);
    await overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: "ease-out", fill: "forwards" }).finished;
  } finally {
    setTheme(nextTheme); /* Always end in the requested theme, even if animation is interrupted. */
    overlay.remove();
  }
}

function toggleTheme() {
  if (themeSwitching) return;
  const nextTheme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  if (reducedMotion || typeof Element.prototype.animate !== "function") {
    setTheme(nextTheme);
    return;
  }
  themeSwitching = true;
  playPumpkinTransition(nextTheme).catch(() => {}).finally(() => { themeSwitching = false; });
}

if (themeToggle) themeToggle.addEventListener("click", toggleTheme);

/* --------------------------------------------------------------------------
   Responsive mobile navigation
   -------------------------------------------------------------------------- */

const siteHeader = $("#site-header");
const menuToggle = $("#menu-toggle");
const navLinks = $("#nav-links");

function menuIsOpen() { return menuToggle?.getAttribute("aria-expanded") === "true"; }
function closeMenu() {
  if (!menuToggle || !navLinks) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open menu");
  navLinks.classList.remove("open");
  document.body.classList.remove("nav-open");
}
function openMenu() {
  if (!menuToggle || !navLinks) return;
  menuToggle.setAttribute("aria-expanded", "true");
  menuToggle.setAttribute("aria-label", "Close menu");
  navLinks.classList.add("open");
  document.body.classList.add("nav-open");
}
if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => (menuIsOpen() ? closeMenu() : openMenu()));
  $$("a", navLinks).forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("click", (event) => {
    if (menuIsOpen() && siteHeader && !siteHeader.contains(event.target)) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuIsOpen()) {
      closeMenu();
      menuToggle.focus();
    }
  });
}
window.addEventListener("resize", () => { if (window.innerWidth > 820) closeMenu(); }, { passive: true });

/* --------------------------------------------------------------------------
   Reveal on scroll
   -------------------------------------------------------------------------- */

let revealObserver = null;
function observeReveal(node) {
  if (reducedMotion || !revealObserver) node.classList.add("is-visible");
  else revealObserver.observe(node);
}
function initReveal() {
  if (reducedMotion || !("IntersectionObserver" in window)) {
    $$(".reveal").forEach((node) => node.classList.add("is-visible"));
    return;
  }
  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
  $$(".reveal").forEach((node) => observeReveal(node));
}

const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
if (typeof motionQuery.addEventListener === "function") {
  motionQuery.addEventListener("change", (event) => {
    reducedMotion = event.matches;
    if (reducedMotion) {
      stopAnimation();
      renderParticles(0, false);
      $$(".reveal").forEach((node) => node.classList.add("is-visible"));
    } else {
      resizeCanvas();
      startAnimation();
    }
  });
}

/* --------------------------------------------------------------------------
   Adaptive animated background
   -------------------------------------------------------------------------- */

const canvas = $("#night-canvas");
const ctx = canvas ? canvas.getContext("2d", { alpha: true }) : null;
let particles = [];
let canvasWidth = 0;
let canvasHeight = 0;
let canvasDpr = 1;
let animationFrame = null;
let lastFrameTime = 0;
let lastRenderTime = 0;

function viewportWidth() { return Math.max(320, window.innerWidth || document.documentElement.clientWidth || 320); }
function viewportHeight() { return Math.max(480, window.innerHeight || document.documentElement.clientHeight || 480); }
function isPhone() { return viewportWidth() < 640 || (window.matchMedia("(pointer: coarse)").matches && viewportWidth() < 900); }

function particleCount() {
  const phone = isPhone();
  const hardwareConcurrency = navigator.hardwareConcurrency || 4;
  const deviceMemory = navigator.deviceMemory || 4;
  let count = phone ? 18 : viewportWidth() < 980 ? 28 : 36;
  if (hardwareConcurrency <= 2 || deviceMemory <= 2) count *= 0.55;
  if (reducedMotion) count = Math.min(count, 12);
  return Math.max(8, Math.round(count));
}

function makeParticle(index, width, height) {
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    size: 1 + Math.random() * 2.4,
    speed: 5 + Math.random() * 12,
    drift: -8 + Math.random() * 16,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.1 + Math.random() * 0.18,
    kind: index % 7 === 0 ? "spark" : "ember",
  };
}

function resizeCanvas() {
  if (!canvas || !ctx) return;
  canvasWidth = viewportWidth();
  canvasHeight = viewportHeight();
  canvasDpr = Math.min(window.devicePixelRatio || 1, isPhone() ? 1.5 : 2);
  canvas.width = Math.max(1, Math.floor(canvasWidth * canvasDpr));
  canvas.height = Math.max(1, Math.floor(canvasHeight * canvasDpr));
  canvas.style.width = `${canvasWidth}px`;
  canvas.style.height = `${canvasHeight}px`;
  ctx.setTransform(canvasDpr, 0, 0, canvasDpr, 0, 0);
  particles = Array.from({ length: particleCount() }, (_, index) => makeParticle(index, canvasWidth, canvasHeight));
  if (reducedMotion) renderParticles(0, false);
}

function cssVariable(name, fallback) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function renderParticles(time = 0, advance = true, dt = 0) {
  if (!ctx || canvasWidth === 0 || canvasHeight === 0) return;
  const accent = cssVariable("--accent", "#d58a45");
  const accent2 = cssVariable("--accent-2", "#c9a46d");
  const light = document.documentElement.dataset.theme === "light";
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  for (const particle of particles) {
    if (advance) {
      particle.y -= particle.speed * dt;
      particle.x += Math.sin(time / 900 + particle.phase) * particle.drift * dt;
      if (particle.y < -32) { particle.y = canvasHeight + 24; particle.x = Math.random() * canvasWidth; }
      if (particle.x < -32) particle.x = canvasWidth + 24;
      if (particle.x > canvasWidth + 32) particle.x = -24;
    }
    const pulse = 0.82 + Math.sin(time / 1200 + particle.phase) * 0.18;
    ctx.globalAlpha = Math.max(0.03, particle.alpha * pulse * (light ? 0.72 : 1));
    ctx.fillStyle = particle.kind === "spark" ? accent2 : accent;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.kind === "spark" ? particle.size * 0.7 : particle.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function tick(now) {
  animationFrame = null;
  if (document.hidden || reducedMotion) return;
  const dt = lastFrameTime ? Math.min((now - lastFrameTime) / 1000, 0.05) : 0.016;
  lastFrameTime = now;
  const frameInterval = isPhone() ? 33 : 16;
  if (now - lastRenderTime >= frameInterval) {
    renderParticles(now, true, dt);
    lastRenderTime = now;
  }
  animationFrame = window.requestAnimationFrame(tick);
}

function startAnimation() {
  if (!canvas || reducedMotion || document.hidden || animationFrame !== null) return;
  lastFrameTime = 0;
  animationFrame = window.requestAnimationFrame(tick);
}
function stopAnimation() {
  if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
  animationFrame = null;
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopAnimation();
  else if (!reducedMotion) startAnimation();
  else renderParticles(0, false);
});
window.addEventListener("resize", resizeCanvas, { passive: true });
window.addEventListener("orientationchange", resizeCanvas, { passive: true });

/* --------------------------------------------------------------------------
   Initialization
   -------------------------------------------------------------------------- */

initTheme();
initReveal();
renderApps();
renderDecorativeIcons();
renderScreenshots();
updateVersionButtons();
resizeCanvas();
if (!reducedMotion) startAnimation();
