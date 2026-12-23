/* ============================================================
   ROXZIE DESKTOP SIMULATOR
   100% frontend. No database, no backend, no external APIs.
   Local persistence uses browser localStorage only.
   ============================================================ */

(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const uid = (prefix = "id") =>
    `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

  const STORAGE_KEY = "roxzie.desktop.simulator.v1";

  const APP_DEFS = {
    explorer: { title: "File Explorer", icon: "▤", width: 720, height: 455, desc: "Browse local files" },
    notepad: { title: "Notepad", icon: "▤", width: 620, height: 420, desc: "Write and save text" },
    calculator: { title: "Calculator", icon: "▦", width: 318, height: 430, desc: "Do quick math" },
    settings: { title: "Settings", icon: "⚙", width: 650, height: 470, desc: "Personalize the desktop" },
    paint: { title: "Paint", icon: "🎨", width: 760, height: 500, desc: "Draw with your mouse" },
    recycle: { title: "Recycle Bin", icon: "♲", width: 680, height: 420, desc: "View deleted items" },
  };

  const WALLPAPERS = [
    { id: "bliss", name: "Bliss", filter: "none", tint: "rgba(8,24,48,.08)" },
    { id: "blue", name: "Blue Hour", filter: "saturate(1.25) hue-rotate(12deg) brightness(.88)", tint: "rgba(5,30,78,.24)" },
    { id: "sunset", name: "Sunset", filter: "sepia(.42) saturate(1.45) hue-rotate(-24deg) brightness(.92)", tint: "rgba(94,31,8,.22)" },
    { id: "forest", name: "Forest", filter: "saturate(1.18) hue-rotate(58deg) brightness(.82)", tint: "rgba(5,48,30,.26)" },
    { id: "mono", name: "Monochrome", filter: "grayscale(1) contrast(1.15) brightness(.94)", tint: "rgba(12,16,24,.22)" },
  ];

  const ACCENTS = [
    { value: "#2f72e8", dark: "#174eb5", soft: "rgba(47,114,232,.16)" },
    { value: "#e07038", dark: "#ad4a20", soft: "rgba(224,112,56,.16)" },
    { value: "#3aa66a", dark: "#25784a", soft: "rgba(58,166,106,.16)" },
    { value: "#8e5bd6", dark: "#5f34a3", soft: "rgba(142,91,214,.16)" },
    { value: "#d94865", dark: "#992941", soft: "rgba(217,72,101,.16)" },
  ];

  const DESKTOP_ICONS = [
    { id: "mycomputer", label: "My Computer", icon: "▣", app: "explorer", folder: "root" },
    { id: "documents", label: "Documents", icon: "▤", folder: "documents" },
    { id: "notepad", label: "Notepad", icon: "▤", app: "notepad" },
    { id: "paint", label: "Paint", icon: "🎨", app: "paint" },
    { id: "calculator", label: "Calculator", icon: "▦", app: "calculator" },
    { id: "settings", label: "Settings", icon: "⚙", app: "settings" },
    { id: "recycle", label: "Recycle Bin", icon: "♲", app: "recycle" },
  ];

  const KEY_ROWS = [
    [
      { code: "Escape", label: "Esc", special: true },
      { code: "F1", label: "F1", special: true }, { code: "F2", label: "F2", special: true },
      { code: "F3", label: "F3", special: true }, { code: "F4", label: "F4", special: true },
      { code: "F5", label: "F5", special: true }, { code: "F6", label: "F6", special: true },
      { code: "F7", label: "F7", special: true }, { code: "F8", label: "F8", special: true },
      { code: "F9", label: "F9", special: true }, { code: "F10", label: "F10", special: true },
      { code: "F11", label: "F11", special: true }, { code: "F12", label: "F12", special: true },
      { code: "PrintScreen", label: "PrtSc", special: true },
    ],
    [
      { code: "Backquote", label: "`", shift: "~" },
      { code: "Digit1", label: "1", shift: "!" }, { code: "Digit2", label: "2", shift: "@" },
      { code: "Digit3", label: "3", shift: "#" }, { code: "Digit4", label: "4", shift: "$" },
      { code: "Digit5", label: "5", shift: "%" }, { code: "Digit6", label: "6", shift: "^" },
      { code: "Digit7", label: "7", shift: "&" }, { code: "Digit8", label: "8", shift: "*" },
      { code: "Digit9", label: "9", shift: "(" }, { code: "Digit0", label: "0", shift: ")" },
      { code: "Minus", label: "-", shift: "_" }, { code: "Equal", label: "=", shift: "+" },
      { code: "Backspace", label: "Backspace", wide: "2", special: true },
    ],
    [
      { code: "Tab", label: "Tab", wide: "1.5", special: true },
      { code: "KeyQ", label: "Q" }, { code: "KeyW", label: "W" }, { code: "KeyE", label: "E" },
      { code: "KeyR", label: "R" }, { code: "KeyT", label: "T" }, { code: "KeyY", label: "Y" },
      { code: "KeyU", label: "U" }, { code: "KeyI", label: "I" }, { code: "KeyO", label: "O" },
      { code: "KeyP", label: "P" }, { code: "BracketLeft", label: "[", shift: "{" },
      { code: "BracketRight", label: "]", shift: "}" }, { code: "Backslash", label: "\\", shift: "|" },
    ],
    [
      { code: "CapsLock", label: "Caps", wide: "1.75", special: true },
      { code: "KeyA", label: "A" }, { code: "KeyS", label: "S" }, { code: "KeyD", label: "D" },
      { code: "KeyF", label: "F" }, { code: "KeyG", label: "G" }, { code: "KeyH", label: "H" },
      { code: "KeyJ", label: "J" }, { code: "KeyK", label: "K" }, { code: "KeyL", label: "L" },
      { code: "Semicolon", label: ";", shift: ":" }, { code: "Quote", label: "'", shift: "\"" },
      { code: "Enter", label: "Enter", wide: "2.25", special: true },
    ],
    [
      { code: "ShiftLeft", label: "Shift", wide: "2.25", special: true },
      { code: "KeyZ", label: "Z" }, { code: "KeyX", label: "X" }, { code: "KeyC", label: "C" },
      { code: "KeyV", label: "V" }, { code: "KeyB", label: "B" }, { code: "KeyN", label: "N" },
      { code: "KeyM", label: "M" }, { code: "Comma", label: ",", shift: "<" },
      { code: "Period", label: ".", shift: ">" }, { code: "Slash", label: "/", shift: "?" },
      { code: "ShiftRight", label: "Shift", wide: "2.75", special: true },
    ],
    [
      { code: "ControlLeft", label: "Ctrl", wide: "1.35", special: true },
      { code: "MetaLeft", label: "Win", special: true },
      { code: "AltLeft", label: "Alt", wide: "1.25", special: true },
      { code: "Space", label: "", wide: "6.25", special: true },
      { code: "AltRight", label: "Alt", wide: "1.25", special: true },
      { code: "MetaRight", label: "Win", special: true },
      { code: "ContextMenu", label: "Menu", special: true },
      { code: "ControlRight", label: "Ctrl", wide: "1.35", special: true },
    ],
  ];

  const dom = {};
  const keyElements = new Map();
  const state = {
    view: "setup",
    phase: "lock",
    zoomed: false,
    unlocking: false,
    startOpen: false,
    activeWindowId: null,
    windows: new Map(),
    zIndex: 30,
    data: null,
    settings: null,
    drag: null,
    shiftDown: false,
    ctrlDown: false,
    altDown: false,
    shiftLatch: false,
    cameraToken: 0,
    lastIconDragEnd: 0,
    pointer: { x: window.innerWidth / 2, y: window.innerHeight / 2, nx: 0, ny: 0, down: false, button: 0 },
    cursor: { x: 0, y: 0, targetX: 0, targetY: 0 },
  };

  let persistTimer = null;

  /* ==========================================================
     STORAGE + SMALL HELPERS
     ========================================================== */

  function defaultData() {
    return {
      settings: { wallpaper: "bliss", theme: "light", accent: "#2f72e8", reduced: false },
      files: [
        { id: "documents", name: "Documents", type: "folder", parent: "root", deleted: false },
        { id: "pictures", name: "Pictures", type: "folder", parent: "root", deleted: false },
        { id: "music", name: "Music", type: "folder", parent: "root", deleted: false },
        { id: "downloads", name: "Downloads", type: "folder", parent: "root", deleted: false },
        { id: "welcome", name: "Welcome.txt", type: "txt", parent: "documents", deleted: false,
          content: "Welcome to User Desktop Simulator.\n\nEverything you see runs locally in your browser.\n\nTry:\n  • Double-click desktop icons\n  • Right-click the desktop\n  • Type on the physical keyboard\n  • Press ESC to zoom back out\n\nHave fun exploring!" },
        { id: "notes", name: "Notes.txt", type: "txt", parent: "documents", deleted: false,
          content: "Ideas\n-----\n- Draw something in Paint\n- Change the wallpaper in Settings\n- Calculate the meaning of life (42)\n" },
        { id: "todo", name: "To Do.txt", type: "txt", parent: "documents", deleted: false,
          content: "[ ] Open a window\n[x] Zoom into the monitor\n[ ] Save a file locally\n" },
        { id: "readme", name: "Read Me.txt", type: "txt", parent: "root", deleted: false,
          content: "User Desktop Simulator\nFrontend-only. No database. No backend. No sign-in.\nLocal files are stored in browser localStorage." },
      ],
      iconPositions: {},
    };
  }

  function loadData() {
    const fallback = defaultData();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        settings: { ...fallback.settings, ...(parsed.settings || {}) },
        files: Array.isArray(parsed.files) ? parsed.files : fallback.files,
        iconPositions: parsed.iconPositions && typeof parsed.iconPositions === "object" ? parsed.iconPositions : {},
      };
    } catch (error) {
      console.warn("Roxzie could not load local data. Using defaults.", error);
      return fallback;
    }
  }

  function persist() {
    clearTimeout(persistTimer);
    persistTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
      } catch (error) {
        console.warn("Roxzie could not save local data.", error);
      }
    }, 120);
  }

  function flushPersist() {
    clearTimeout(persistTimer);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
    } catch (error) {
      console.warn("Roxzie could not save local data.", error);
    }
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll("\"", "&quot;")
      .replaceAll("'", "&#039;");
  }

  function isEditable(target) {
    if (!target) return false;
    const tag = target.tagName;
    return tag === "TEXTAREA" || tag === "INPUT" || target.isContentEditable === true;
  }

  function toLocal(clientX, clientY, element) {
    const rect = element.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 0, y: 0 };
    return {
      x: ((clientX - rect.left) / rect.width) * element.offsetWidth,
      y: ((clientY - rect.top) / rect.height) * element.offsetHeight,
    };
  }

  function getFile(id) {
    return state.data.files.find((file) => file.id === id) || null;
  }

  function getPathLabel(id) {
    if (!id || id === "root") return "My Computer";
    const names = [];
    let current = getFile(id);
    let guard = 0;
    while (current && guard < 12) {
      names.unshift(current.name);
      current = current.parent && current.parent !== "root" ? getFile(current.parent) : null;
      guard += 1;
    }
    return names.join(" › ");
  }

  function fileIcon(type) {
    if (type === "folder") return "📁";
    if (type === "png") return "🖼️";
    return "📄";
  }

  function showToast(message) {
    if (!dom.toastStack) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    dom.toastStack.appendChild(toast);
    setTimeout(() => {
      toast.classList.add("leaving");
      setTimeout(() => toast.remove(), 300);
    }, 2400);
  }

  /* ==========================================================
     CAMERA / POINTER / PHYSICAL INPUT FEEDBACK
     ========================================================== */

  function measureScreenBase() {
    const previousTransform = dom.camera.style.transform;
    const previousTransition = dom.camera.style.transition;
    dom.camera.style.transition = "none";
    dom.camera.style.transform = "none";
    const rect = dom.monitorScreen.getBoundingClientRect();
    const width = dom.monitorScreen.offsetWidth || rect.width || 1;
    const height = dom.monitorScreen.offsetHeight || rect.height || 1;
    dom.camera.style.transform = previousTransform;
    dom.camera.style.transition = previousTransition;
    return { cx: rect.left + rect.width / 2, cy: rect.top + rect.height / 2, width, height };
  }

  function updateCameraTransform(animate = true) {
    const base = measureScreenBase();
    if (!animate) dom.camera.style.transition = "none";

    if (state.zoomed) {
      const scale = Math.min((window.innerWidth * 0.96) / base.width, (window.innerHeight * 0.96) / base.height);
      const tx = window.innerWidth / 2 - base.cx;
      const ty = window.innerHeight / 2 - base.cy;
      dom.camera.style.transformOrigin = `${base.cx}px ${base.cy}px`;
      dom.camera.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
    } else {
      dom.camera.style.transformOrigin = "50% 50%";
      dom.camera.style.transform = "none";
    }

    if (!animate) requestAnimationFrame(() => {
      dom.camera.style.transition = "";
    });
  }

  function setHint(html) {
    dom.viewHint.innerHTML = html;
  }

  function zoomIn() {
    if (state.view !== "setup") return;
    const token = ++state.cameraToken;
    state.view = "transition";
    state.zoomed = true;
    updateCameraTransform(true);
    document.body.classList.add("zoomed");
    setHint('<span class="hint-key">CLICK</span> the lock screen to continue <span class="hint-sep">·</span> <span class="hint-key">ESC</span> to zoom out');
    setTimeout(() => {
      if (token !== state.cameraToken) return;
      state.view = "zoomed";
      document.body.classList.add("interactive");
      if (state.phase === "lock") {
        state.cursor.x = state.cursor.targetX = dom.desktop.offsetWidth / 2;
        state.cursor.y = state.cursor.targetY = dom.desktop.offsetHeight / 2;
      }
    }, 960);
  }

  function zoomOut() {
    if (!state.zoomed) return;
    const token = ++state.cameraToken;
    closeMenus();
    state.view = "transition";
    state.zoomed = false;
    document.body.classList.remove("zoomed", "interactive");
    updateCameraTransform(false);
    setHint('<span class="hint-key">CLICK</span> the monitor to zoom in <span class="hint-sep">·</span> <span class="hint-key">ESC</span> to zoom out');
    setTimeout(() => {
      if (token !== state.cameraToken) return;
      state.view = "setup";
    }, 420);
  }

  function unlockDesktop() {
    if (!state.zoomed || state.phase !== "lock" || state.unlocking) return;
    state.unlocking = true;
    dom.lockScreen.classList.add("unlocking");
    setTimeout(() => {
      dom.lockScreen.classList.add("hidden");
      document.body.classList.add("desktop-ready");
      state.phase = "desktop";
      dom.desktop.classList.add("entering");
      setTimeout(() => dom.desktop.classList.remove("entering"), 850);
      setHint('<span class="hint-key">DRAG</span> windows and icons <span class="hint-sep">·</span> <span class="hint-key">ESC</span> to zoom out');
      showToast("Welcome back, User");
      const notepad = findWindowByApp("notepad");
      if (notepad) focusWindow(notepad.id);
    }, 560);
  }

  function relockDesktop() {
    if (state.phase !== "desktop") return;
    closeMenus();
    state.phase = "lock";
    state.unlocking = false;
    document.body.classList.remove("desktop-ready");
    dom.lockScreen.classList.remove("hidden", "unlocking");
    dom.desktop.classList.remove("entering");
    setHint('<span class="hint-key">CLICK</span> the lock screen to continue <span class="hint-sep">·</span> <span class="hint-key">ESC</span> to zoom out');
  }

  function animationLoop() {
    const root = document.documentElement.style;
    const pointer = state.pointer;
    root.setProperty("--parallax-x", `${(pointer.nx * 9).toFixed(2)}px`);
    root.setProperty("--parallax-y", `${(pointer.ny * 7).toFixed(2)}px`);
    root.setProperty("--mouse-rx", `${(6 + pointer.ny * 9).toFixed(2)}deg`);
    root.setProperty("--mouse-ry", `${(pointer.nx * 13).toFixed(2)}deg`);
    root.setProperty("--mouse-rz", `${(pointer.nx * 4).toFixed(2)}deg`);
    root.setProperty("--mouse-tx", `${(pointer.nx * 5).toFixed(2)}px`);
    root.setProperty("--mouse-ty", `${(pointer.ny * 3).toFixed(2)}px`);

    if (state.zoomed) {
      state.cursor.x += (state.cursor.targetX - state.cursor.x) * 0.42;
      state.cursor.y += (state.cursor.targetY - state.cursor.y) * 0.42;
      root.setProperty("--cursor-x", `${state.cursor.x.toFixed(2)}px`);
      root.setProperty("--cursor-y", `${state.cursor.y.toFixed(2)}px`);
    }
    requestAnimationFrame(animationLoop);
  }

  function onPointerMove(event) {
    const pointer = state.pointer;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.nx = (event.clientX / window.innerWidth - 0.5) * 2;
    pointer.ny = (event.clientY / window.innerHeight - 0.5) * 2;

    if (state.zoomed && state.phase === "desktop") {
      const local = toLocal(event.clientX, event.clientY, dom.desktop);
      state.cursor.targetX = clamp(local.x - 2, 0, dom.desktop.offsetWidth - 26);
      state.cursor.targetY = clamp(local.y - 2, 0, dom.desktop.offsetHeight - 30);
    }

    if (!state.drag) return;
    const drag = state.drag;

    if (drag.type === "icon") {
      const local = toLocal(event.clientX, event.clientY, dom.desktopIcons);
      if (!drag.moved && Math.hypot(event.clientX - drag.startClientX, event.clientY - drag.startClientY) > 4) {
        drag.moved = true;
        drag.el.classList.add("dragging");
      }
      if (drag.moved) {
        const x = clamp(drag.originX + local.x - drag.startLocal.x, 2, dom.desktopIcons.offsetWidth - drag.el.offsetWidth - 2);
        const y = clamp(drag.originY + local.y - drag.startLocal.y, 2, dom.desktopIcons.offsetHeight - drag.el.offsetHeight - 2);
        drag.el.style.left = `${x}px`;
        drag.el.style.top = `${y}px`;
        $$(".desktop-icon").forEach((icon) => icon.classList.remove("drop-target"));
        const recycle = $('.desktop-icon[data-id="recycle"]');
        if (recycle && isPointInside(event.clientX, event.clientY, recycle.getBoundingClientRect())) {
          recycle.classList.add("drop-target");
        }
      }
    }

    if (drag.type === "window" || drag.type === "resize") {
      const local = toLocal(event.clientX, event.clientY, dom.windowsLayer);
      const win = state.windows.get(drag.id);
      if (!win) return;
      const el = win.el;
      if (!drag.moved && Math.hypot(event.clientX - drag.startClientX, event.clientY - drag.startClientY) > 3) {
        drag.moved = true;
        el.classList.add("dragging");
        dom.desktopCursor.classList.add("dragging");
      }
      if (!drag.moved) return;
      const dx = local.x - drag.startLocal.x;
      const dy = local.y - drag.startLocal.y;

      if (drag.type === "window") {
        const box = getVisibleLayerBox();
        const minLeft = box.originX - el.offsetWidth + 90;
        const maxLeft = Math.max(box.originX, box.originX + box.width - 90);
        const maxTop = Math.max(box.originY, box.originY + box.height - 34);
        el.style.left = `${clamp(drag.origin.x + dx, minLeft, maxLeft)}px`;
        el.style.top = `${clamp(drag.origin.y + dy, box.originY, maxTop)}px`;
      } else {
        const box = getVisibleLayerBox();
        const left = parseFloat(el.style.left) || 0;
        const top = parseFloat(el.style.top) || 0;
        const minWidth = win.minWidth || 240;
        const minHeight = win.minHeight || 120;
        const maxWidth = Math.max(minWidth, box.originX + box.width - left);
        const maxHeight = Math.max(minHeight, box.originY + box.height - top);
        el.style.width = `${clamp(drag.origin.width + dx, minWidth, maxWidth)}px`;
        el.style.height = `${clamp(drag.origin.height + dy, minHeight, maxHeight)}px`;
        if (win.appId === "paint") resizePaintCanvas(win);
      }
    }
  }

  function onPointerDown(event) {
    state.pointer.down = true;
    state.pointer.button = event.button;
    dom.mouseDevice.classList.add("clicking", "holding");
    if (event.button === 2) dom.mouseDevice.classList.add("right-pressing");
    else dom.mouseDevice.classList.add("pressing");
    dom.desktopCursor.classList.add(event.button === 2 ? "right-clicking" : "clicking");
    clearTimeout(onPointerDown.timer);
    onPointerDown.timer = setTimeout(() => dom.mouseDevice.classList.remove("clicking"), 480);
  }

  function onPointerUp(event) {
    state.pointer.down = false;
    dom.mouseDevice.classList.remove("pressing", "right-pressing", "holding");
    dom.desktopCursor.classList.remove("clicking", "right-clicking");
    if (state.drag && state.drag.pointerId === event.pointerId) endDrag(event);
  }

  function isPointInside(x, y, rect) {
    return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
  }

  function endDrag(event) {
    const drag = state.drag;
    if (!drag) return;
    state.drag = null;
    dom.desktopCursor.classList.remove("dragging");

    if (drag.type === "icon") {
      drag.el.classList.remove("dragging");
      try { drag.el.releasePointerCapture(drag.pointerId); } catch (_) {}
      $$(".desktop-icon").forEach((icon) => icon.classList.remove("drop-target"));
      state.data.iconPositions[drag.id] = { x: parseFloat(drag.el.style.left) || 0, y: parseFloat(drag.el.style.top) || 0 };
      persist();

      if (drag.moved) {
        state.lastIconDragEnd = Date.now();
        const recycle = $('.desktop-icon[data-id="recycle"]');
        if (recycle && isPointInside(event.clientX, event.clientY, recycle.getBoundingClientRect())) {
          recycleDesktopIcon(drag.iconDef);
        }
      }
    }

    if (drag.type === "window" || drag.type === "resize") {
      drag.el.classList.remove("dragging");
      try { drag.target.releasePointerCapture(drag.pointerId); } catch (_) {}
    }
  }

  /* ==========================================================
     PHYSICAL KEYBOARD
     ========================================================== */

  function buildKeyboard() {
    KEY_ROWS.forEach((row) => {
      const rowEl = document.createElement("div");
      rowEl.className = "key-row";
      row.forEach((def) => {
        const key = document.createElement("button");
        key.type = "button";
        key.className = `key${def.special ? " special" : ""}`;
        key.textContent = def.label;
        key.title = def.code;
        key.dataset.code = def.code;
        if (def.shift) key.dataset.shift = def.shift;
        if (def.wide) key.dataset.wide = def.wide;
        key.setAttribute("tabindex", "-1");
        key.addEventListener("mousedown", (event) => event.preventDefault());
        key.addEventListener("click", () => simulatePhysicalKey(def));
        rowEl.appendChild(key);
        keyElements.set(def.code, key);
      });
      dom.keyboardBody.appendChild(rowEl);
    });
  }

  function animateKey(code, down) {
    const key = keyElements.get(code);
    if (!key) return;
    if (down) key.classList.add("pressed");
    else key.classList.remove("pressed");
  }

  function simulatePhysicalKey(def) {
    animateKey(def.code, true);
    setTimeout(() => animateKey(def.code, false), 145);

    const shifted = state.shiftDown || state.shiftLatch;
    const key = shifted && def.shift ? def.shift : def.label;

    if (def.code === "ShiftLeft" || def.code === "ShiftRight") {
      state.shiftLatch = true;
      clearTimeout(simulatePhysicalKey.shiftTimer);
      simulatePhysicalKey.shiftTimer = setTimeout(() => { state.shiftLatch = false; }, 900);
      return;
    }

    if (def.code === "Escape") {
      closeMenus();
      zoomOut();
      return;
    }

    if (!state.zoomed || state.phase !== "desktop") return;

    if (def.code === "F5") {
      refreshFileViews();
      showToast("Views refreshed");
      return;
    }

    const active = getActiveWindow();
    if (active && active.appId === "calculator" && handleCalcKey(active, { key, code: def.code })) return;

    const target = document.activeElement;
    if (!isEditable(target)) {
      if (def.code === "MetaLeft" || def.code === "MetaRight") toggleStart();
      return;
    }

    if (def.code === "Backspace") {
      deleteBackward(target);
    } else if (def.code === "Enter") {
      insertText(target, "\n");
    } else if (def.code === "Tab") {
      insertText(target, "\t");
    } else if (def.code === "Space") {
      insertText(target, " ");
    } else if (key && key.length === 1) {
      insertText(target, key);
    } else {
      return;
    }
    target.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function insertText(input, text) {
    if (typeof input.value !== "string") return;
    const start = typeof input.selectionStart === "number" ? input.selectionStart : input.value.length;
    const end = typeof input.selectionEnd === "number" ? input.selectionEnd : start;
    input.value = input.value.slice(0, start) + text + input.value.slice(end);
    input.selectionStart = input.selectionEnd = start + text.length;
  }

  function deleteBackward(input) {
    if (typeof input.value !== "string") return;
    const start = typeof input.selectionStart === "number" ? input.selectionStart : input.value.length;
    const end = typeof input.selectionEnd === "number" ? input.selectionEnd : start;
    if (start !== end) {
      input.value = input.value.slice(0, start) + input.value.slice(end);
      input.selectionStart = input.selectionEnd = start;
    } else if (start > 0) {
      input.value = input.value.slice(0, start - 1) + input.value.slice(start);
      input.selectionStart = input.selectionEnd = start - 1;
    }
  }

  function onKeyDown(event) {
    animateKey(event.code, true);
    if (event.key === "Shift") state.shiftDown = true;
    if (event.key === "Control") state.ctrlDown = true;
    if (event.key === "Alt") state.altDown = true;

    if (event.key === "Escape") {
      event.preventDefault();
      closeMenus();
      zoomOut();
      return;
    }

    if (!state.zoomed) return;

    if (state.phase === "lock" && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      unlockDesktop();
      return;
    }

    if (state.phase !== "desktop") return;

    const active = getActiveWindow();
    if (active && active.appId === "calculator" && !isEditable(event.target) && handleCalcKey(active, event)) {
      event.preventDefault();
    }
  }

  function onKeyUp(event) {
    animateKey(event.code, false);
    if (event.key === "Shift") state.shiftDown = false;
    if (event.key === "Control") state.ctrlDown = false;
    if (event.key === "Alt") state.altDown = false;
  }

  /* ==========================================================
     MENUS + DIALOGS
     ========================================================== */

  function closeStart() {
    state.startOpen = false;
    document.body.classList.remove("start-open");
    dom.startButton.setAttribute("aria-expanded", "false");
  }

  function toggleStart(force) {
    const open = typeof force === "boolean" ? force : !state.startOpen;
    closeContextMenu();
    state.startOpen = open;
    document.body.classList.toggle("start-open", open);
    dom.startButton.setAttribute("aria-expanded", String(open));
  }

  function closeContextMenu() {
    dom.contextMenu.classList.remove("open");
    dom.contextMenu.innerHTML = "";
  }

  function closeMenus() {
    closeStart();
    closeContextMenu();
  }

  function showContextMenu(items, clientX, clientY) {
    closeContextMenu();
    dom.contextMenu.innerHTML = "";
    items.forEach((item) => {
      if (item.separator) {
        const sep = document.createElement("div");
        sep.className = "context-sep";
        dom.contextMenu.appendChild(sep);
        return;
      }
      const button = document.createElement("button");
      button.type = "button";
      button.className = `context-item${item.danger ? " danger" : ""}`;
      button.innerHTML = `<span>${escapeHtml(item.icon || "•")}</span><span>${escapeHtml(item.label)}</span>`;
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        closeContextMenu();
        if (typeof item.action === "function") item.action();
      });
      dom.contextMenu.appendChild(button);
    });

    const local = toLocal(clientX, clientY, dom.desktopStage);
    dom.contextMenu.classList.add("open");
    requestAnimationFrame(() => {
      const width = dom.contextMenu.offsetWidth || 174;
      const height = dom.contextMenu.offsetHeight || 120;
      dom.contextMenu.style.left = `${clamp(local.x, 4, Math.max(4, dom.desktopStage.offsetWidth - width - 4))}px`;
      dom.contextMenu.style.top = `${clamp(local.y, 4, Math.max(4, dom.desktopStage.offsetHeight - height - 4))}px`;
    });
  }

  function showDesktopContextMenu(clientX, clientY) {
    showContextMenu([
      { label: "Refresh", icon: "↻", action: () => { refreshFileViews(); showToast("Desktop refreshed"); } },
      { label: "New Folder", icon: "📁", action: () => showInputDialog({
        title: "New Folder",
        label: "Folder name",
        value: "New Folder",
        confirmLabel: "Create",
        onConfirm: (name) => {
          if (!name) return showToast("Enter a folder name");
          const file = { id: uid("folder"), name, type: "folder", parent: "root", deleted: false };
          state.data.files.push(file);
          persist();
          refreshFileViews();
          showToast(`Created ${name}`);
        },
      }) },
      { separator: true },
      { label: "Personalize", icon: "🎨", action: () => openWindow("settings") },
      { label: "Files", icon: "▤", action: () => openWindow("explorer", { path: "root" }) },
      { label: "Lock Screen", icon: "⏻", action: relockDesktop },
    ], clientX, clientY);
  }

  function showInputDialog(config) {
    const backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop";
    backdrop.innerHTML = `
      <div class="modal-card" role="dialog" aria-modal="true">
        <div class="modal-title">${escapeHtml(config.title || "Roxzie")}</div>
        <label class="modal-label">${escapeHtml(config.label || "Value")}</label>
        <input class="modal-input" type="text" value="${escapeHtml(config.value || "")}" />
        <div class="modal-actions">
          <button type="button" class="modal-button cancel">Cancel</button>
          <button type="button" class="modal-button confirm">${escapeHtml(config.confirmLabel || "OK")}</button>
        </div>
      </div>`;
    dom.desktop.appendChild(backdrop);

    const input = $(".modal-input", backdrop);
    const close = () => {
      backdrop.classList.add("leaving");
      setTimeout(() => backdrop.remove(), 220);
      state.dialogOpen = false;
    };

    state.dialogOpen = true;
    input.focus();
    input.select();

    backdrop.addEventListener("keydown", (event) => {
      event.stopPropagation();
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "Enter") {
        event.preventDefault();
        const value = input.value.trim();
        close();
        if (typeof config.onConfirm === "function") config.onConfirm(value);
      }
    });

    $(".modal-button.cancel", backdrop).addEventListener("click", close);
    $(".modal-button.confirm", backdrop).addEventListener("click", () => {
      const value = input.value.trim();
      close();
      if (typeof config.onConfirm === "function") config.onConfirm(value);
    });
    backdrop.addEventListener("pointerdown", (event) => {
      if (event.target === backdrop) close();
    });
  }

  /* ==========================================================
     CLOCK + SETTINGS
     ========================================================== */

  function updateClocks() {
    const now = new Date();
    const lockTime = new Intl.DateTimeFormat(undefined, {
      hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
    }).format(now);
    const trayTime = new Intl.DateTimeFormat(undefined, {
      hour: "numeric", minute: "2-digit",
    }).format(now);
    const date = new Intl.DateTimeFormat(undefined, {
      weekday: "long", month: "long", day: "numeric", year: "numeric",
    }).format(now);

    dom.lockClock.textContent = lockTime;
    dom.trayClock.textContent = trayTime;
    dom.lockDate.textContent = date;
    dom.lockClock.classList.add("tick");
    setTimeout(() => dom.lockClock.classList.remove("tick"), 420);
  }

  function applySettings() {
    const settings = state.settings;
    const accent = ACCENTS.find((item) => item.value === settings.accent) || ACCENTS[0];
    document.body.dataset.wallpaper = settings.wallpaper;
    document.body.dataset.theme = settings.theme;
    [document.documentElement, document.body].forEach((element) => {
      element.style.setProperty("--accent", settings.accent);
      element.style.setProperty("--accent-dark", accent.dark);
      element.style.setProperty("--accent-soft", accent.soft);
    });
    document.body.classList.toggle("reduced-motion", Boolean(settings.reduced));
  }

  /* ==========================================================
     DESKTOP ICONS
     ========================================================== */

  function defaultIconPosition(index) {
    return { x: 18 + Math.floor(index / 4) * 104, y: 16 + (index % 4) * 90 };
  }

  function buildDesktopIcons() {
    dom.desktopIcons.innerHTML = "";
    DESKTOP_ICONS.forEach((def, index) => {
      const icon = document.createElement("div");
      icon.className = "desktop-icon";
      icon.dataset.id = def.id;
      if (def.app) icon.dataset.app = def.app;
      if (def.folder) icon.dataset.folder = def.folder;
      icon.innerHTML = `
        <div class="desktop-icon-art">${escapeHtml(def.icon)}</div>
        <div class="desktop-icon-label">${escapeHtml(def.label)}</div>`;

      const saved = state.data.iconPositions[def.id];
      const position = saved || defaultIconPosition(index);
      icon.style.left = `${position.x}px`;
      icon.style.top = `${position.y}px`;

      icon.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return;
        selectDesktopIcon(icon, event.ctrlKey || event.metaKey);
        const local = toLocal(event.clientX, event.clientY, dom.desktopIcons);
        state.drag = {
          type: "icon",
          id: def.id,
          iconDef: def,
          el: icon,
          pointerId: event.pointerId,
          target: icon,
          startClientX: event.clientX,
          startClientY: event.clientY,
          startLocal: local,
          originX: parseFloat(icon.style.left) || 0,
          originY: parseFloat(icon.style.top) || 0,
          moved: false,
        };
        try { icon.setPointerCapture(event.pointerId); } catch (_) {}
      });

      icon.addEventListener("dblclick", (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (Date.now() - state.lastIconDragEnd < 300) return;
        openDesktopIcon(def);
      });

      icon.addEventListener("contextmenu", (event) => {
        event.preventDefault();
        event.stopPropagation();
        selectDesktopIcon(icon, false);
        const items = [
          { label: "Open", icon: "↗", action: () => openDesktopIcon(def) },
        ];
        if (def.id === "recycle") {
          items.push({ label: "Empty Recycle Bin", icon: "♲", danger: true, action: emptyRecycleBin });
        } else {
          items.push({ label: "Properties", icon: "ⓘ", action: () => showToast(`${def.label}: local desktop shortcut`) });
        }
        showContextMenu(items, event.clientX, event.clientY);
      });

      dom.desktopIcons.appendChild(icon);
    });
  }

  function selectDesktopIcon(icon, additive = false) {
    if (!additive) $$(".desktop-icon.selected").forEach((item) => item.classList.remove("selected"));
    if (additive) icon.classList.toggle("selected");
    else icon.classList.add("selected");
  }

  function openDesktopIcon(def) {
    if (def.app) openWindow(def.app, def.app === "explorer" ? { path: def.folder || "root" } : {});
    else if (def.folder) openWindow("explorer", { path: def.folder });
  }

  function recycleDesktopIcon(def) {
    const id = def.folder;
    if (id && getFile(id)) moveToRecycle(id);
    else showToast(`${def.label} is a shortcut and stays on the desktop`);
  }

  /* ==========================================================
     WINDOW MANAGER
     ========================================================== */

  function findWindowByApp(appId) {
    for (const win of state.windows.values()) if (win.appId === appId) return win;
    return null;
  }

  function getActiveWindow() {
    const active = state.windows.get(state.activeWindowId);
    if (active && !active.minimized) return active;
    return getTopWindow();
  }

  function getTopWindow() {
    let top = null;
    state.windows.forEach((win) => {
      if (win.minimized) return;
      if (!top || win.z > top.z) top = win;
    });
    return top;
  }

  function focusWindow(id) {
    const win = state.windows.get(id);
    if (!win) return;
    state.zIndex += 1;
    win.z = state.zIndex;
    win.el.style.zIndex = String(win.z);
    state.windows.forEach((item) => item.el.classList.toggle("active", item.id === id));
    updateTaskbarState();
    state.activeWindowId = id;
  }

  function focusTopWindow() {
    const top = getTopWindow();
    if (top) focusWindow(top.id);
    else state.activeWindowId = null;
    updateTaskbarState();
  }

  function getVisibleLayerBox() {
    const layer = dom.windowsLayer;
    const rect = layer.getBoundingClientRect();
    const scale = rect.width && layer.offsetWidth ? rect.width / layer.offsetWidth : 1;
    const left = Math.max(rect.left, 0);
    const top = Math.max(rect.top, 0);
    const taskbarRect = dom.taskbar.getBoundingClientRect();
    const right = Math.min(rect.right, window.innerWidth);
    const bottom = Math.min(rect.bottom, window.innerHeight, taskbarRect.top);

    if (right <= left || bottom <= top) {
      return { originX: 0, originY: 0, width: layer.offsetWidth || 900, height: layer.offsetHeight || 540 };
    }

    return {
      originX: (left - rect.left) / scale,
      originY: (top - rect.top) / scale,
      width: (right - left) / scale,
      height: (bottom - top) / scale,
    };
  }

  function openWindow(appId, options = {}) {
    const def = APP_DEFS[appId];
    if (!def) return null;
    closeStart();
    closeContextMenu();

    const singleInstance = ["settings", "recycle", "calculator"].includes(appId);
    if (singleInstance) {
      const existing = findWindowByApp(appId);
      if (existing) {
        restoreWindow(existing.id);
        focusWindow(existing.id);
        return existing;
      }
    }

    const id = uid("win");
    const el = document.createElement("section");
    el.className = "app-window";
    el.dataset.app = appId;
    el.dataset.id = id;
    el.setAttribute("aria-label", def.title);
    el.innerHTML = `
      <header class="window-titlebar">
        <span class="window-title-icon">${escapeHtml(def.icon)}</span>
        <span class="window-title-text">${escapeHtml(options.title || def.title)}</span>
        <div class="window-controls">
          <button type="button" class="window-control min" title="Minimize">_</button>
          <button type="button" class="window-control max" title="Maximize">□</button>
          <button type="button" class="window-control close" title="Close">×</button>
        </div>
      </header>
      <div class="window-body"></div>
      <footer class="window-status"><span>${escapeHtml(def.desc)}</span><span>Local</span></footer>
      <div class="resize-handle" title="Resize"></div>`;

    dom.windowsLayer.appendChild(el);

    const box = getVisibleLayerBox();
    const cascade = (state.windows.size % 6) * 16;
    const width = Math.max(240, Math.min(def.width, box.width - 16));
    const height = Math.max(120, Math.min(def.height, box.height - 16));
    el.style.minWidth = `${Math.min(300, width)}px`;
    el.style.minHeight = `${Math.min(190, height)}px`;
    el.style.width = `${width}px`;
    el.style.height = `${height}px`;
    el.style.left = `${box.originX + clamp(14 + cascade, 6, Math.max(6, box.width - width - 6))}px`;
    el.style.top = `${box.originY + clamp(12 + cascade, 6, Math.max(6, box.height - height - 6))}px`;

    const win = {
      id, el,
      appId,
      options,
      appState: {},
      minimized: false,
      maximized: false,
      previousRect: null,
      minWidth: Math.min(300, width),
      minHeight: Math.min(190, height),
      z: 0,
    };
    state.windows.set(id, win);

    el.addEventListener("pointerdown", () => focusWindow(id));
    $(".window-control.min", el).addEventListener("click", (event) => {
      event.stopPropagation();
      minimizeWindow(id);
    });
    $(".window-control.max", el).addEventListener("click", (event) => {
      event.stopPropagation();
      toggleMaximize(id);
    });
    $(".window-control.close", el).addEventListener("click", (event) => {
      event.stopPropagation();
      closeWindow(id);
    });

    const titlebar = $(".window-titlebar", el);
    titlebar.addEventListener("pointerdown", (event) => {
      if (event.target.closest(".window-control") || win.maximized) return;
      focusWindow(id);
      const local = toLocal(event.clientX, event.clientY, dom.windowsLayer);
      state.drag = {
        type: "window",
        id,
        el,
        target: titlebar,
        pointerId: event.pointerId,
        startClientX: event.clientX,
        startClientY: event.clientY,
        startLocal: local,
        origin: { x: parseFloat(el.style.left) || 0, y: parseFloat(el.style.top) || 0 },
        moved: false,
      };
      try { titlebar.setPointerCapture(event.pointerId); } catch (_) {}
      event.preventDefault();
    });

    const handle = $(".resize-handle", el);
    handle.addEventListener("pointerdown", (event) => {
      if (win.maximized) return;
      focusWindow(id);
      const local = toLocal(event.clientX, event.clientY, dom.windowsLayer);
      state.drag = {
        type: "resize",
        id,
        el,
        target: handle,
        pointerId: event.pointerId,
        startClientX: event.clientX,
        startClientY: event.clientY,
        startLocal: local,
        origin: { width: el.offsetWidth, height: el.offsetHeight },
        moved: false,
      };
      try { handle.setPointerCapture(event.pointerId); } catch (_) {}
      event.preventDefault();
    });

    setupApp(win);
    renderTaskbar();
    focusWindow(id);
    return win;
  }

  function minimizeWindow(id) {
    const win = state.windows.get(id);
    if (!win || win.minimized) return;
    win.minimized = true;
    win.el.classList.add("minimized");
    updateTaskbarState();
    if (state.activeWindowId === id) focusTopWindow();
  }

  function restoreWindow(id) {
    const win = state.windows.get(id);
    if (!win) return;
    win.minimized = false;
    win.el.classList.remove("minimized");
    win.el.style.animation = "none";
    void win.el.offsetWidth;
    win.el.style.animation = "";
    focusWindow(id);
  }

  function toggleMaximize(id) {
    const win = state.windows.get(id);
    if (!win) return;
    if (win.minimized) restoreWindow(id);
    if (win.maximized) {
      win.maximized = false;
      win.el.classList.remove("maximized");
      if (win.previousRect) Object.assign(win.el.style, win.previousRect);
      win.previousRect = null;
    } else {
      win.previousRect = {
        left: win.el.style.left,
        top: win.el.style.top,
        width: win.el.style.width,
        height: win.el.style.height,
      };
      win.maximized = true;
      win.el.classList.add("maximized");
    }
    if (win.appId === "paint") requestAnimationFrame(() => resizePaintCanvas(win));
  }

  function closeWindow(id) {
    const win = state.windows.get(id);
    if (!win) return;
    win.el.classList.add("closing");
    setTimeout(() => {
      win.el.remove();
      state.windows.delete(id);
      if (state.activeWindowId === id) state.activeWindowId = null;
      renderTaskbar();
      focusTopWindow();
    }, 240);
  }

  function renderTaskbar() {
    dom.taskbarApps.innerHTML = "";
    state.windows.forEach((win) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "taskbar-app";
      button.dataset.id = win.id;
      button.innerHTML = `<span class="taskbar-app-icon">${escapeHtml(APP_DEFS[win.appId].icon)}</span><span class="taskbar-app-label">${escapeHtml(win.options.title || APP_DEFS[win.appId].title)}</span>`;
      button.addEventListener("click", () => {
        if (win.minimized) {
          restoreWindow(win.id);
        } else if (state.activeWindowId === win.id) {
          minimizeWindow(win.id);
        } else {
          focusWindow(win.id);
        }
      });
      dom.taskbarApps.appendChild(button);
    });
    updateTaskbarState();
  }

  function updateTaskbarState() {
    $$(".taskbar-app", dom.taskbarApps).forEach((button) => {
      const win = state.windows.get(button.dataset.id);
      if (!win) return;
      button.classList.toggle("active", state.activeWindowId === win.id && !win.minimized);
      button.classList.toggle("minimized", win.minimized);
    });
  }

  function setupApp(win) {
    const map = {
      explorer: setupExplorer,
      notepad: setupNotepad,
      calculator: setupCalculator,
      settings: setupSettings,
      paint: setupPaint,
      recycle: setupRecycleBin,
    };
    const setup = map[win.appId];
    if (setup) setup(win, win.options);
  }

  /* ==========================================================
     FILE EXPLORER
     ========================================================== */

  function setupExplorer(win, options = {}) {
    win.appState.path = options.path || "root";
    win.appState.history = [];
    win.appState.selected = null;
    const body = $(".window-body", win.el);
    body.innerHTML = `
      <div class="explorer">
        <aside class="explorer-sidebar">
          <div class="explorer-side-title">Places</div>
          <button type="button" class="explorer-side-item" data-path="root">▣ My Computer</button>
          <button type="button" class="explorer-side-item" data-path="documents">📁 Documents</button>
          <button type="button" class="explorer-side-item" data-path="pictures">📁 Pictures</button>
          <button type="button" class="explorer-side-item" data-path="music">📁 Music</button>
          <button type="button" class="explorer-side-item" data-path="downloads">📁 Downloads</button>
          <div class="explorer-side-title" style="margin-top:12px">Tasks</div>
          <button type="button" class="explorer-side-item" data-action="new-folder">📁 New folder</button>
          <button type="button" class="explorer-side-item" data-action="settings">⚙ Personalize</button>
        </aside>
        <div class="explorer-main">
          <div class="explorer-toolbar">
            <button type="button" class="tool-btn" data-action="back" title="Back">← Back</button>
            <button type="button" class="tool-btn" data-action="up" title="Up">↑ Up</button>
            <button type="button" class="tool-btn" data-action="new-folder" title="New folder">＋ Folder</button>
            <button type="button" class="tool-btn" data-action="delete" title="Recycle selected">♲ Recycle</button>
            <div class="path-bar">My Computer</div>
          </div>
          <div class="item-grid"></div>
        </div>
      </div>`;
    setupExplorerEvents(win);
    renderExplorerItems(win);
  }

  function setupExplorerEvents(win) {
    const el = win.el;
    el.addEventListener("click", (event) => {
      const side = event.target.closest("[data-path]");
      if (side) {
        navigateExplorer(win, side.dataset.path);
        return;
      }
      const actionButton = event.target.closest("[data-action]");
      if (actionButton) {
        handleExplorerAction(win, actionButton.dataset.action);
        return;
      }
      const item = event.target.closest(".file-item");
      if (item) selectFileItem(win, item.dataset.id);
    });

    el.addEventListener("dblclick", (event) => {
      const item = event.target.closest(".file-item");
      if (item) openFileItem(win, item.dataset.id);
    });

    el.addEventListener("contextmenu", (event) => {
      const item = event.target.closest(".file-item");
      if (!item) return;
      event.preventDefault();
      event.stopPropagation();
      selectFileItem(win, item.dataset.id);
      const file = getFile(item.dataset.id);
      if (!file) return;
      showContextMenu([
        { label: "Open", icon: "↗", action: () => openFileItem(win, file.id) },
        { label: "Rename", icon: "✎", action: () => showInputDialog({
          title: "Rename", label: "New name", value: file.name, confirmLabel: "Rename",
          onConfirm: (name) => {
            if (!name) return showToast("Enter a name");
            file.name = name;
            persist();
            refreshFileViews();
            showToast(`Renamed to ${name}`);
          },
        }) },
        { separator: true },
        { label: "Send to Recycle Bin", icon: "♲", danger: true, action: () => moveToRecycle(file.id) },
      ], event.clientX, event.clientY);
    });
  }

  function navigateExplorer(win, pathId, pushHistory = true) {
    if (!state.data.files.some((file) => file.id === pathId) && pathId !== "root") return;
    if (pushHistory && win.appState.path !== pathId) win.appState.history.push(win.appState.path);
    win.appState.path = pathId;
    win.appState.selected = null;
    renderExplorerItems(win);
  }

  function renderExplorerItems(win) {
    const grid = $(".item-grid", win.el);
    if (!grid) return;
    const path = win.appState.path || "root";
    const files = state.data.files.filter((file) => !file.deleted && file.parent === path);
    const pathBar = $(".path-bar", win.el);
    if (pathBar) pathBar.textContent = getPathLabel(path);
    const backButton = $('[data-action="back"]', win.el);
    if (backButton) backButton.disabled = !win.appState.history.length;

    if (!files.length) {
      grid.innerHTML = '<div class="empty-folder">This folder is empty.</div>';
      return;
    }
    grid.innerHTML = files.map((file) => `
      <div class="file-item" data-id="${escapeHtml(file.id)}" data-type="${escapeHtml(file.type)}">
        <div class="file-item-art">${fileIcon(file.type)}</div>
        <div class="file-item-name">${escapeHtml(file.name)}</div>
      </div>`).join("");
  }

  function selectFileItem(win, id) {
    win.appState.selected = id;
    $$(".file-item", win.el).forEach((item) => item.classList.toggle("selected", item.dataset.id === id));
  }

  function handleExplorerAction(win, action) {
    if (action === "back") {
      const previous = win.appState.history.pop();
      navigateExplorer(win, previous || "root", false);
    } else if (action === "up") {
      const current = win.appState.path === "root" ? null : getFile(win.appState.path);
      navigateExplorer(win, current && current.parent ? current.parent : "root");
    } else if (action === "new-folder") {
      showInputDialog({
        title: "New Folder", label: "Folder name", value: "New Folder", confirmLabel: "Create",
        onConfirm: (name) => {
          if (!name) return showToast("Enter a folder name");
          const file = { id: uid("folder"), name, type: "folder", parent: win.appState.path, deleted: false };
          state.data.files.push(file);
          persist();
          refreshFileViews();
          showToast(`Created ${name}`);
        },
      });
    } else if (action === "delete") {
      if (win.appState.selected) moveToRecycle(win.appState.selected);
      else showToast("Select an item first");
    } else if (action === "settings") {
      openWindow("settings");
    }
  }

  function openFileItem(win, id) {
    const file = getFile(id);
    if (!file) return;
    if (file.type === "folder") {
      navigateExplorer(win, file.id);
    } else if (file.type === "txt") {
      openWindow("notepad", { fileId: file.id, title: file.name });
    } else if (file.type === "png") {
      openWindow("paint", { imageId: file.id, title: file.name });
    } else {
      showToast(`No local app is registered for ${file.name}`);
    }
  }

  /* ==========================================================
     RECYCLE BIN
     ========================================================== */

  function setupRecycleBin(win) {
    win.appState.selected = null;
    const body = $(".window-body", win.el);
    body.innerHTML = `
      <div class="explorer">
        <aside class="explorer-sidebar">
          <div class="explorer-side-title">Recycle Bin</div>
          <button type="button" class="explorer-side-item" data-action="restore-all">↺ Restore all</button>
          <button type="button" class="explorer-side-item" data-action="empty" danger>♲ Empty bin</button>
          <div class="explorer-side-title" style="margin-top:12px">Info</div>
          <div style="padding:6px 8px;font-size:10px;color:var(--muted);line-height:1.5">Deleted items stay in browser localStorage until emptied.</div>
        </aside>
        <div class="explorer-main">
          <div class="explorer-toolbar">
            <button type="button" class="tool-btn" data-action="restore">↺ Restore</button>
            <button type="button" class="tool-btn" data-action="delete">× Delete permanently</button>
            <div class="recycle-actions"><button type="button" class="tool-btn" data-action="empty">♲ Empty Recycle Bin</button></div>
            <div class="path-bar">Recycle Bin</div>
          </div>
          <div class="item-grid"></div>
        </div>
      </div>`;

    win.el.addEventListener("click", (event) => {
      const action = event.target.closest("[data-action]");
      if (action) {
        handleRecycleAction(win, action.dataset.action);
        return;
      }
      const item = event.target.closest(".file-item");
      if (item) selectFileItem(win, item.dataset.id);
    });

    win.el.addEventListener("dblclick", (event) => {
      const item = event.target.closest(".file-item");
      if (item) restoreItem(item.dataset.id);
    });

    win.el.addEventListener("contextmenu", (event) => {
      const item = event.target.closest(".file-item");
      if (!item) return;
      event.preventDefault();
      event.stopPropagation();
      selectFileItem(win, item.dataset.id);
      showContextMenu([
        { label: "Restore", icon: "↺", action: () => restoreItem(item.dataset.id) },
        { label: "Delete permanently", icon: "×", danger: true, action: () => deletePermanently(item.dataset.id) },
      ], event.clientX, event.clientY);
    });

    renderRecycleItems(win);
  }

  function renderRecycleItems(win) {
    const grid = $(".item-grid", win.el);
    if (!grid) return;
    const files = state.data.files.filter((file) => file.deleted);
    if (!files.length) {
      grid.innerHTML = '<div class="empty-folder">The Recycle Bin is empty.</div>';
      return;
    }
    grid.innerHTML = files.map((file) => `
      <div class="file-item" data-id="${escapeHtml(file.id)}" data-type="${escapeHtml(file.type)}">
        <div class="file-item-art">${fileIcon(file.type)}</div>
        <div class="file-item-name">${escapeHtml(file.name)}</div>
      </div>`).join("");
  }

  function handleRecycleAction(win, action) {
    if (action === "restore") {
      if (win.appState.selected) restoreItem(win.appState.selected);
      else showToast("Select an item first");
    } else if (action === "restore-all") {
      state.data.files.forEach((file) => { if (file.deleted) file.deleted = false; });
      persist();
      refreshFileViews();
      showToast("All items restored");
    } else if (action === "delete") {
      if (win.appState.selected) deletePermanently(win.appState.selected);
      else showToast("Select an item first");
    } else if (action === "empty") {
      emptyRecycleBin();
    }
  }

  function moveToRecycle(id) {
    const file = getFile(id);
    if (!file) return;
    file.deleted = true;
    file.deletedAt = Date.now();
    persist();
    refreshFileViews();
    showToast(`${file.name} moved to Recycle Bin`);
  }

  function restoreItem(id) {
    const file = getFile(id);
    if (!file) return;
    file.deleted = false;
    delete file.deletedAt;
    persist();
    refreshFileViews();
    showToast(`${file.name} restored`);
  }

  function deletePermanently(id) {
    const file = getFile(id);
    if (!file) return;
    state.data.files = state.data.files.filter((item) => item.id !== id);
    persist();
    refreshFileViews();
    showToast(`${file.name} permanently deleted`);
  }

  function emptyRecycleBin() {
    const count = state.data.files.filter((file) => file.deleted).length;
    if (!count) return showToast("Recycle Bin is already empty");
    state.data.files = state.data.files.filter((file) => !file.deleted);
    persist();
    refreshFileViews();
    showToast(`Removed ${count} item${count === 1 ? "" : "s"}`);
  }

  function refreshFileViews() {
    state.windows.forEach((win) => {
      if (win.appId === "explorer") renderExplorerItems(win);
      if (win.appId === "recycle") renderRecycleItems(win);
    });
  }

  /* ==========================================================
     NOTEPAD
     ========================================================== */

  function setupNotepad(win, options = {}) {
    const file = options.fileId ? getFile(options.fileId) : null;
    win.appState.fileId = file ? file.id : null;
    win.appState.dirty = false;
    const body = $(".window-body", win.el);
    body.innerHTML = `
      <div class="notepad">
        <div class="notepad-toolbar">
          <button type="button" class="tool-btn" data-action="new">＋ New</button>
          <button type="button" class="tool-btn" data-action="save">💾 Save</button>
          <button type="button" class="tool-btn" data-action="save-as">Save As…</button>
          <div class="notepad-title"></div>
        </div>
        <textarea spellcheck="false" aria-label="Notepad text"></textarea>
      </div>`;

    const textarea = $("textarea", win.el);
    textarea.value = file && typeof file.content === "string" ? file.content : "";
    const title = $(".notepad-title", win.el);
    title.textContent = file ? file.name : "Untitled.txt";
    $(".window-status", win.el).firstElementChild.textContent = file ? `Editing ${file.name}` : "New document";

    textarea.addEventListener("input", () => {
      win.appState.dirty = true;
      $(".window-status", win.el).lastElementChild.textContent = "Unsaved changes";
    });

    win.el.addEventListener("click", (event) => {
      const action = event.target.closest("[data-action]");
      if (!action) return;
      if (action.dataset.action === "new") {
        win.appState.fileId = null;
        textarea.value = "";
        title.textContent = "Untitled.txt";
        win.appState.dirty = false;
        $(".window-status", win.el).lastElementChild.textContent = "New document";
        textarea.focus();
      } else if (action.dataset.action === "save") {
        saveNotepad(win, false);
      } else if (action.dataset.action === "save-as") {
        saveNotepad(win, true);
      }
    });

    setTimeout(() => textarea.focus(), 60);
  }

  function saveNotepad(win, saveAs) {
    const textarea = $("textarea", win.el);
    if (!textarea) return;
    let file = win.appState.fileId ? getFile(win.appState.fileId) : null;

    const commit = (name) => {
      if (!name) return showToast("Enter a file name");
      const finalName = name.toLowerCase().endsWith(".txt") ? name : `${name}.txt`;
      if (!file || saveAs) {
        const existing = state.data.files.find((item) => item.parent === "documents" && item.name.toLowerCase() === finalName.toLowerCase() && !item.deleted);
        if (existing && existing.type === "txt") file = existing;
        else {
          file = { id: uid("txt"), name: finalName, type: "txt", parent: "documents", deleted: false, content: "" };
          state.data.files.push(file);
        }
        win.appState.fileId = file.id;
        $(".window-title-text", win.el).textContent = finalName;
        $(".notepad-title", win.el).textContent = finalName;
      }
      file.content = textarea.value;
      file.modified = Date.now();
      win.appState.dirty = false;
      persist();
      refreshFileViews();
      $(".window-status", win.el).firstElementChild.textContent = `Editing ${file.name}`;
      $(".window-status", win.el).lastElementChild.textContent = "Saved locally";
      showToast(`${file.name} saved`);
    };

    if (!file || saveAs) {
      showInputDialog({
        title: saveAs ? "Save As" : "Save File",
        label: "File name",
        value: file ? file.name : "Untitled.txt",
        confirmLabel: "Save",
        onConfirm: commit,
      });
    } else {
      commit(file.name);
    }
  }

  /* ==========================================================
     CALCULATOR
     ========================================================== */

  function setupCalculator(win) {
    win.appState.calc = { display: "0", expression: "", accumulator: null, operator: null, waiting: false };
    const keys = [
      ["c", "C", "clear"], ["±", "±", ""], ["%", "%", ""], ["/", "÷", "op"],
      ["7", "7", ""], ["8", "8", ""], ["9", "9", ""], ["*", "×", "op"],
      ["4", "4", ""], ["5", "5", ""], ["6", "6", ""], ["-", "−", "op"],
      ["1", "1", ""], ["2", "2", ""], ["3", "3", ""], ["+", "+", "op"],
      ["0", "0", ""], [".", ".", ""], ["back", "⌫", ""], ["=", "=", "equals"],
    ];
    const body = $(".window-body", win.el);
    body.innerHTML = `
      <div class="calculator">
        <div class="calc-display"><div class="calc-expression"></div><div class="calc-value">0</div></div>
        <div class="calc-keys">
          ${keys.map(([key, label, kind]) => `<button type="button" class="calc-key ${kind}" data-key="${escapeHtml(key)}">${escapeHtml(label)}</button>`).join("")}
        </div>
      </div>`;

    win.el.addEventListener("click", (event) => {
      const button = event.target.closest(".calc-key");
      if (!button) return;
      button.classList.add("pressed");
      setTimeout(() => button.classList.remove("pressed"), 110);
      handleCalcKey(win, { key: button.dataset.key, code: "" });
    });

    renderCalc(win);
  }

  function handleCalcKey(win, eventLike) {
    const raw = eventLike.key;
    const code = eventLike.code || "";
    let key = null;
    const digitMatch = code.match(/^(?:Digit|Numpad)([0-9])$/);
    if (digitMatch && /^[0-9]$/.test(raw)) key = digitMatch[1];
    else if (/^[0-9]$/.test(raw)) key = raw;
    else if (raw === "." || raw === ",") key = ".";
    else if (["+", "-", "*", "/", "%", "±"].includes(raw)) key = raw;
    else if (raw === "=" || raw === "Enter") key = "=";
    else if (raw === "Backspace") key = "back";
    else if (raw === "Delete" || raw === "c" || raw === "C") key = "c";
    else if (raw === "Escape") key = "c";

    if (!key) return false;
    calcInput(win, key);
    return true;
  }

  function calcCompute(a, b, operator) {
    if (operator === "+") return a + b;
    if (operator === "-") return a - b;
    if (operator === "*") return a * b;
    if (operator === "/" && b === 0) return NaN;
    if (operator === "/") return a / b;
    return b;
  }

  function formatCalcNumber(value) {
    if (!Number.isFinite(value)) return "Error";
    const rounded = Math.round((value + Number.EPSILON) * 1e10) / 1e10;
    return String(rounded);
  }

  function calcInput(win, key) {
    const calc = win.appState.calc;
    if (!calc) return;
    const value = parseFloat(calc.display);

    if (/^[0-9]$/.test(key)) {
      if (calc.waiting || calc.display === "0" || calc.display === "Error") {
        calc.display = key;
        calc.waiting = false;
      } else {
        calc.display += key;
      }
    } else if (key === ".") {
      if (calc.waiting || calc.display === "Error") {
        calc.display = "0.";
        calc.waiting = false;
      } else if (!calc.display.includes(".")) {
        calc.display += ".";
      }
    } else if (["+", "-", "*", "/"].includes(key)) {
      if (calc.operator && !calc.waiting && Number.isFinite(value)) {
        calc.display = formatCalcNumber(calcCompute(calc.accumulator, value, calc.operator));
      }
      calc.accumulator = parseFloat(calc.display);
      calc.operator = key;
      calc.waiting = true;
      calc.expression = `${formatCalcNumber(calc.accumulator)} ${key}`;
    } else if (key === "=") {
      if (calc.operator && calc.accumulator !== null) {
        const current = parseFloat(calc.display);
        calc.expression = `${formatCalcNumber(calc.accumulator)} ${calc.operator} ${formatCalcNumber(current)} =`;
        calc.display = formatCalcNumber(calcCompute(calc.accumulator, current, calc.operator));
        calc.accumulator = null;
        calc.operator = null;
        calc.waiting = true;
      }
    } else if (key === "c") {
      calc.display = "0";
      calc.expression = "";
      calc.accumulator = null;
      calc.operator = null;
      calc.waiting = false;
    } else if (key === "back") {
      calc.display = calc.display.length > 1 ? calc.display.slice(0, -1) : "0";
    } else if (key === "±") {
      if (calc.display !== "0" && calc.display !== "Error") {
        calc.display = calc.display.startsWith("-") ? calc.display.slice(1) : `-${calc.display}`;
      }
    } else if (key === "%") {
      if (Number.isFinite(value)) calc.display = formatCalcNumber(value / 100);
    }

    renderCalc(win);
  }

  function renderCalc(win) {
    const calc = win.appState.calc;
    if (!calc) return;
    const display = $(".calc-value", win.el);
    const expression = $(".calc-expression", win.el);
    if (display) display.textContent = calc.display;
    if (expression) expression.textContent = calc.expression;
  }

  /* ==========================================================
     SETTINGS
     ========================================================== */

  function setupSettings(win) {
    const body = $(".window-body", win.el);
    body.innerHTML = `
      <div class="settings">
        <aside class="settings-side">
          <div class="settings-side-title">Personalization</div>
          <button type="button" class="explorer-side-item" data-scroll="wallpapers">🖼 Wallpapers</button>
          <button type="button" class="explorer-side-item" data-scroll="appearance">🎨 Appearance</button>
          <button type="button" class="explorer-side-item" data-action="reset">↺ Reset</button>
        </aside>
        <main class="settings-main">
          <section class="settings-section" id="wallpaperSection">
            <h3>Wallpaper</h3>
            <div class="wallpaper-grid">
              ${WALLPAPERS.map((wallpaper) => `
                <button type="button" class="wallpaper-choice" data-wallpaper="${escapeHtml(wallpaper.id)}"
                  style="--preview-filter:${wallpaper.filter};--preview-tint:${wallpaper.tint}">
                  <span class="wallpaper-preview"></span>
                  <span>${escapeHtml(wallpaper.name)}</span>
                </button>`).join("")}
            </div>
          </section>
          <section class="settings-section" id="appearanceSection">
            <h3>Appearance</h3>
            <div class="setting-row">
              <span>Color theme</span>
              <select data-setting="theme">
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </div>
            <div class="setting-row">
              <span>Accent color</span>
              <div class="swatch-row">
                ${ACCENTS.map((accent) => `<button type="button" class="swatch" data-accent="${escapeHtml(accent.value)}" style="background:${accent.value}" title="${accent.value}"></button>`).join("")}
              </div>
            </div>
            <div class="setting-row">
              <span>Reduce motion</span>
              <input type="checkbox" data-setting="reduced" />
            </div>
          </section>
          <div class="settings-note">
            Settings are saved only in this browser using localStorage. Wallpapers are generated from the bundled local photograph with CSS color treatments.
          </div>
        </main>
      </div>`;

    win.el.addEventListener("click", (event) => {
      const wallpaper = event.target.closest(".wallpaper-choice");
      if (wallpaper) {
        state.settings.wallpaper = wallpaper.dataset.wallpaper;
        applySettings();
        persist();
        updateSettingsUI(win);
        showToast("Wallpaper updated");
        return;
      }
      const swatch = event.target.closest(".swatch");
      if (swatch) {
        state.settings.accent = swatch.dataset.accent;
        applySettings();
        persist();
        updateSettingsUI(win);
        showToast("Accent updated");
        return;
      }
      const scroll = event.target.closest("[data-scroll]");
      if (scroll) {
        const target = scroll.dataset.scroll === "wallpapers" ? $("#wallpaperSection", win.el) : $("#appearanceSection", win.el);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      const action = event.target.closest('[data-action="reset"]');
      if (action) {
        state.data.settings = defaultData().settings;
        state.settings = state.data.settings;
        applySettings();
        persist();
        updateSettingsUI(win);
        showToast("Settings reset");
      }
    });

    win.el.addEventListener("change", (event) => {
      const target = event.target;
      if (target.dataset.setting === "theme") {
        state.settings.theme = target.value;
      } else if (target.dataset.setting === "reduced") {
        state.settings.reduced = target.checked;
      } else {
        return;
      }
      applySettings();
      persist();
      updateSettingsUI(win);
    });

    updateSettingsUI(win);
  }

  function updateSettingsUI(win) {
    $$(".wallpaper-choice", win.el).forEach((button) => {
      button.classList.toggle("active", button.dataset.wallpaper === state.settings.wallpaper);
    });
    $$(".swatch", win.el).forEach((button) => {
      button.classList.toggle("active", button.dataset.accent === state.settings.accent);
    });
    const theme = $('[data-setting="theme"]', win.el);
    if (theme) theme.value = state.settings.theme;
    const reduced = $('[data-setting="reduced"]', win.el);
    if (reduced) reduced.checked = Boolean(state.settings.reduced);
  }

  /* ==========================================================
     PAINT
     ========================================================== */

  function setupPaint(win, options = {}) {
    const colors = ["#17263a", "#ffffff", "#e0524b", "#f2a93b", "#2f72e8", "#3aa66a", "#8e5bd6", "#ff6fa5"];
    const body = $(".window-body", win.el);
    body.innerHTML = `
      <div class="paint">
        <div class="paint-toolbar">
          <div class="paint-colors">
            ${colors.map((color) => `<button type="button" class="color-dot" data-color="${color}" style="background:${color}" title="${color}"></button>`).join("")}
          </div>
          <label class="paint-brush">Size <input type="range" min="1" max="24" value="4" /></label>
          <button type="button" class="tool-btn" data-action="undo">↶ Undo</button>
          <button type="button" class="tool-btn" data-action="clear">Clear</button>
          <button type="button" class="tool-btn" data-action="save">💾 Save</button>
        </div>
        <div class="canvas-wrap"><canvas width="900" height="520"></canvas></div>
      </div>`;

    const canvas = $("canvas", win.el);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    win.appState.paint = { ctx, canvas, color: colors[0], size: 4, drawing: false, last: null, undo: [] };

    $$(".color-dot", win.el).forEach((dot, index) => {
      dot.classList.toggle("active", index === 0);
      dot.addEventListener("click", () => {
        win.appState.paint.color = dot.dataset.color;
        $$(".color-dot", win.el).forEach((item) => item.classList.remove("active"));
        dot.classList.add("active");
      });
    });

    $(".paint-brush input", win.el).addEventListener("input", (event) => {
      win.appState.paint.size = Number(event.target.value) || 4;
    });

    win.el.addEventListener("click", (event) => {
      const action = event.target.closest("[data-action]");
      if (!action) return;
      if (action.dataset.action === "undo") undoPaint(win);
      if (action.dataset.action === "clear") clearPaint(win);
      if (action.dataset.action === "save") savePaint(win);
    });

    canvas.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      const paint = win.appState.paint;
      pushPaintUndo(win);
      paint.drawing = true;
      paint.last = canvasPoint(canvas, event);
      drawPaintDot(paint, paint.last);
      try { canvas.setPointerCapture(event.pointerId); } catch (_) {}
      event.preventDefault();
    });

    canvas.addEventListener("pointermove", (event) => {
      const paint = win.appState.paint;
      if (!paint.drawing) return;
      const point = canvasPoint(canvas, event);
      paint.ctx.strokeStyle = paint.color;
      paint.ctx.lineWidth = paint.size;
      paint.ctx.beginPath();
      paint.ctx.moveTo(paint.last.x, paint.last.y);
      paint.ctx.lineTo(point.x, point.y);
      paint.ctx.stroke();
      paint.last = point;
      event.preventDefault();
    });

    const stopDrawing = (event) => {
      const paint = win.appState.paint;
      if (!paint || !paint.drawing) return;
      paint.drawing = false;
      paint.last = null;
      try { canvas.releasePointerCapture(event.pointerId); } catch (_) {}
    };
    canvas.addEventListener("pointerup", stopDrawing);
    canvas.addEventListener("pointercancel", stopDrawing);

    if (options.imageId) {
      const imageFile = getFile(options.imageId);
      if (imageFile && typeof imageFile.content === "string" && imageFile.content.startsWith("data:image")) {
        const image = new Image();
        image.onload = () => {
          ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
          showToast(`${imageFile.name} loaded in Paint`);
        };
        image.src = imageFile.content;
      }
    }
  }

  function canvasPoint(canvas, event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function drawPaintDot(paint, point) {
    paint.ctx.fillStyle = paint.color;
    paint.ctx.beginPath();
    paint.ctx.arc(point.x, point.y, Math.max(0.6, paint.size / 2), 0, Math.PI * 2);
    paint.ctx.fill();
  }

  function pushPaintUndo(win) {
    const paint = win.appState.paint;
    if (!paint) return;
    try {
      paint.undo.push(paint.ctx.getImageData(0, 0, paint.canvas.width, paint.canvas.height));
      if (paint.undo.length > 8) paint.undo.shift();
    } catch (_) {}
  }

  function undoPaint(win) {
    const paint = win.appState.paint;
    if (!paint || !paint.undo.length) return showToast("Nothing to undo");
    const image = paint.undo.pop();
    try {
      paint.ctx.putImageData(image, 0, 0);
      showToast("Undid last stroke");
    } catch (_) {
      showToast("Undo unavailable");
    }
  }

  function clearPaint(win) {
    const paint = win.appState.paint;
    if (!paint) return;
    pushPaintUndo(win);
    paint.ctx.fillStyle = "#ffffff";
    paint.ctx.fillRect(0, 0, paint.canvas.width, paint.canvas.height);
    showToast("Canvas cleared");
  }

  function savePaint(win) {
    const paint = win.appState.paint;
    if (!paint) return;
    const dataUrl = paint.canvas.toDataURL("image/png");
    showInputDialog({
      title: "Save Picture",
      label: "Image name",
      value: win.appState.imageName || "Drawing.png",
      confirmLabel: "Save",
      onConfirm: (name) => {
        if (!name) return showToast("Enter an image name");
        const finalName = name.toLowerCase().endsWith(".png") ? name : `${name}.png`;
        const existing = state.data.files.find((file) => file.parent === "pictures" && file.name.toLowerCase() === finalName.toLowerCase() && !file.deleted);
        if (existing && existing.type === "png") {
          existing.content = dataUrl;
          existing.modified = Date.now();
        } else {
          state.data.files.push({ id: uid("png"), name: finalName, type: "png", parent: "pictures", deleted: false, content: dataUrl, modified: Date.now() });
        }
        win.appState.imageName = finalName;
        $(".window-title-text", win.el).textContent = finalName;
        persist();
        refreshFileViews();
        showToast(`${finalName} saved to Pictures`);
      },
    });
  }

  function resizePaintCanvas() {
    // The Paint canvas uses a fixed high-resolution backing store and scales via CSS,
    // so window resizes do not erase drawings. This hook remains for future extensions.
  }

  /* ==========================================================
     START MENU + GLOBAL EVENT WIRING
     ========================================================== */

  function buildStartMenu() {
    dom.startAppList.innerHTML = "";
    Object.entries(APP_DEFS).forEach(([appId, def]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "start-app-item";
      button.dataset.app = appId;
      button.innerHTML = `
        <span class="start-app-icon">${escapeHtml(def.icon)}</span>
        <span class="start-app-copy"><strong>${escapeHtml(def.title)}</strong><small>${escapeHtml(def.desc)}</small></span>`;
      button.addEventListener("click", () => openWindow(appId));
      dom.startAppList.appendChild(button);
    });
  }

  function bindEvents() {
    dom.monitor.addEventListener("click", () => zoomIn());
    dom.zoomOverlay.addEventListener("click", (event) => {
      event.stopPropagation();
      zoomIn();
    });
    dom.lockScreen.addEventListener("click", unlockDesktop);

    dom.startButton.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleStart();
    });

    $(".start-side", dom.startMenu).addEventListener("click", (event) => {
      const action = event.target.closest("[data-action]");
      if (!action) return;
      closeStart();
      if (action.dataset.action === "settings") openWindow("settings");
      if (action.dataset.action === "explorer") openWindow("explorer", { path: "root" });
      if (action.dataset.action === "lock") relockDesktop();
    });

    document.addEventListener("click", (event) => {
      if (state.startOpen && !event.target.closest("#startMenu") && !event.target.closest("#startButton")) closeStart();
      if (!event.target.closest("#contextMenu")) closeContextMenu();
    });

    dom.desktopStage.addEventListener("pointerdown", (event) => {
      if (event.target === dom.desktopStage || event.target === dom.desktopIcons || event.target === dom.windowsLayer) {
        $$(".desktop-icon.selected").forEach((icon) => icon.classList.remove("selected"));
        closeContextMenu();
      }
    });

    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("pointerup", onPointerUp);
    document.addEventListener("pointercancel", onPointerUp);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);

    document.addEventListener("contextmenu", (event) => {
      if (!state.zoomed || state.phase !== "desktop") return;
      if (!dom.screenContent.contains(event.target)) return;
      if (isEditable(event.target)) return;
      event.preventDefault();
      if (event.target.closest("#contextMenu")) return;
      showDesktopContextMenu(event.clientX, event.clientY);
    });

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => updateCameraTransform(false), 120);
    });
    window.addEventListener("beforeunload", flushPersist);
  }

  function cacheDom() {
    dom.world = $("#world");
    dom.camera = $("#camera");
    dom.scene = $("#scene");
    dom.monitor = $("#monitor");
    dom.monitorScreen = $("#monitorScreen");
    dom.screenContent = $("#screenContent");
    dom.zoomOverlay = $("#zoomOverlay");
    dom.lockScreen = $("#lockScreen");
    dom.lockClock = $("#lockClock");
    dom.lockDate = $("#lockDate");
    dom.desktop = $("#desktop");
    dom.desktopStage = $(".desktop-stage");
    dom.desktopIcons = $("#desktopIcons");
    dom.windowsLayer = $("#windowsLayer");
    dom.taskbar = $("#taskbar");
    dom.taskbarApps = $("#taskbarApps");
    dom.trayClock = $("#trayClock");
    dom.startButton = $("#startButton");
    dom.startMenu = $("#startMenu");
    dom.startAppList = $("#startAppList");
    dom.contextMenu = $("#contextMenu");
    dom.toastStack = $("#toastStack");
    dom.desktopCursor = $("#desktopCursor");
    dom.viewHint = $("#viewHint");
    dom.keyboardBody = $("#keyboardBody");
    dom.mouseDevice = $("#mouseDevice");
  }

  function init() {
    cacheDom();
    state.data = loadData();
    state.settings = state.data.settings;
    applySettings();
    buildKeyboard();
    buildStartMenu();
    buildDesktopIcons();
    renderTaskbar();
    updateClocks();
    setInterval(updateClocks, 1000);
    bindEvents();
    updateCameraTransform(false);
    animationLoop();
  }

  init();
})();
