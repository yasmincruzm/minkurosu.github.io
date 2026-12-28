const DEFAULT_PALETTE = [
  "#000000", "#808080", "#800000", "#808000", "#008000", "#008080", "#000080", "#800080",
  "#808040", "#004040", "#0080ff", "#004080", "#4000ff", "#804000",
  "#ffffff", "#c0c0c0", "#ff0000", "#ffff00", "#00ff00", "#00ffff", "#0000ff", "#ff00ff",
  "#ffff80", "#00ff80", "#80ffff", "#8080ff", "#ff0080", "#ff8040"
];

const BRUSH_SIZES = [2, 4, 8, 14, 22];

const ICONS = {
  select: `<svg class="drawboxIcon" viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="12" stroke-dasharray="2 2"/></svg>`,
  lasso: `<svg class="drawboxIcon" viewBox="0 0 16 16"><path d="M5 3c4-1 8 1 8 4.5S9 12 5 11 2 7 3 5c.6-1.2 1.2-1.8 2-2z" stroke-dasharray="2 1.5"/><path d="M5 11l-1 3"/></svg>`,
  pencil: `<svg class="drawboxIcon" viewBox="0 0 16 16"><path d="M11 2l3 3-8 8H3v-3l8-8z"/><path d="M9.5 3.5l3 3"/></svg>`,
  brush: `<svg class="drawboxIcon" viewBox="0 0 16 16"><path d="M13 2L7 8"/><path d="M7 8c-2 0-3 1.5-3 3 0 1-1 2-2 2 1.5 1 4 .5 5-1 .5-.8.5-2 0-4z"/></svg>`,
  marker: `<svg class="drawboxIcon" viewBox="0 0 16 16"><path d="M10 2l4 4-7 7H3v-4l7-7z"/><path d="M3 13h4" stroke-width="2"/></svg>`,
  calligraphy: `<svg class="drawboxIcon" viewBox="0 0 16 16"><path d="M12 2L4 10l-1 4 4-1 8-8-3-3z"/><line x1="3" y1="14" x2="6" y2="11"/></svg>`,
  pixel: `<svg class="drawboxIcon" viewBox="0 0 16 16"><rect x="3" y="3" width="4" height="4" fill="currentColor"/><rect x="7" y="7" width="4" height="4" fill="currentColor"/><rect x="11" y="3" width="2" height="2" fill="currentColor"/></svg>`,
  eraser: `<svg class="drawboxIcon" viewBox="0 0 16 16"><path d="M6 13h7"/><path d="M3 10l5-5 5 5-3 3H6l-3-3z"/></svg>`,
  fill: `<svg class="drawboxIcon" viewBox="0 0 16 16"><path d="M3 8l5-5 5 5-5 5-5-5z"/><path d="M13 10c1 1.5 1 3 0 3s-1-1.5 0-3z" fill="currentColor"/></svg>`,
  spray: `<svg class="drawboxIcon" viewBox="0 0 16 16"><rect x="7" y="6" width="5" height="8"/><path d="M8 6V4h3v2"/><circle cx="3" cy="4" r="0.7" fill="currentColor"/><circle cx="5" cy="2" r="0.7" fill="currentColor"/><circle cx="2" cy="7" r="0.7" fill="currentColor"/><circle cx="5" cy="6" r="0.7" fill="currentColor"/></svg>`,
  line: `<svg class="drawboxIcon" viewBox="0 0 16 16"><line x1="2" y1="14" x2="14" y2="2"/></svg>`,
  rect: `<svg class="drawboxIcon" viewBox="0 0 16 16"><rect x="2" y="4" width="12" height="8"/></svg>`,
  circle: `<svg class="drawboxIcon" viewBox="0 0 16 16"><ellipse cx="8" cy="8" rx="6" ry="4.5"/></svg>`,
  eyedropper: `<svg class="drawboxIcon" viewBox="0 0 16 16"><path d="M10 3l3 3-1.5 1.5-3-3L10 3z"/><path d="M8.5 4.5L3 10v3h3l5.5-5.5"/></svg>`,
  undo: `<svg class="drawboxIcon" viewBox="0 0 16 16"><path d="M5 6H11a3 3 0 0 1 0 6H8"/><path d="M7 3L4 6l3 3"/></svg>`,
  redo: `<svg class="drawboxIcon" viewBox="0 0 16 16"><path d="M11 6H5a3 3 0 0 0 0 6h3"/><path d="M9 3l3 3-3 3"/></svg>`,
  clear: `<svg class="drawboxIcon" viewBox="0 0 16 16"><path d="M3 4h10"/><path d="M6 4V2h4v2"/><path d="M4 4l1 10h6l1-10"/></svg>`,
  refresh: `<svg class="drawboxIcon" viewBox="0 0 16 16"><path d="M13 8a5 5 0 1 1-1.5-3.5"/><path d="M13 2v3h-3"/></svg>`,
  save: `<svg class="drawboxIcon" viewBox="0 0 16 16"><path d="M3 2h8l2 2v10H3V2z"/><rect x="5" y="2" width="5" height="4"/><rect x="5" y="9" width="6" height="5"/></svg>`,
  export: `<svg class="drawboxIcon" viewBox="0 0 16 16"><path d="M8 2v8"/><path d="M5 7l3 3 3-3"/><path d="M3 12v2h10v-2"/></svg>`,
  open: `<svg class="drawboxIcon" viewBox="0 0 16 16"><path d="M9 2h5v5M14 2L7 9"/><path d="M12 9v4H3V4h4"/></svg>`,
  eye: `<svg class="drawboxIcon" viewBox="0 0 16 16"><path d="M1.5 8s2.3-4 6.5-4 6.5 4 6.5 4-2.3 4-6.5 4S1.5 8 1.5 8z"/><circle cx="8" cy="8" r="1.8"/></svg>`,
  eyeOff: `<svg class="drawboxIcon" viewBox="0 0 16 16"><path d="M2 2l12 12M6.2 4.3A7 7 0 0 1 8 4c4.2 0 6.5 4 6.5 4a10 10 0 0 1-2 2.4M4.1 5.1A10 10 0 0 0 1.5 8s2.3 4 6.5 4c.8 0 1.6-.2 2.3-.5"/></svg>`,
  search: `<svg class="drawboxIcon" viewBox="0 0 16 16"><circle cx="6.8" cy="6.8" r="4.5"/><path d="M10.2 10.2L14 14"/></svg>`,
  mirror: `<svg class="drawboxIcon" viewBox="0 0 16 16"><line x1="8" y1="2" x2="8" y2="14" stroke-dasharray="2 2"/><path d="M3 5l3 3-3 3V5z"/><path d="M13 5l-3 3 3 3V5z"/></svg>`,
  pan: `<svg class="drawboxIcon" viewBox="0 0 16 16"><path d="M8 2v12M2 8h12M8 2L6 4M8 2l2 2M14 8l-2-2m2 2-2 2M8 14l-2-2m2 2 2-2M2 8l2-2M2 8l2 2"/></svg>`,
  layers: `<svg class="drawboxIcon" viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="3"/><rect x="2" y="7" width="12" height="3"/><rect x="2" y="12" width="12" height="2"/></svg>`,
  zoomIn: `<svg class="drawboxIcon" viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5"/><line x1="10.5" y1="10.5" x2="14" y2="14"/><line x1="5" y1="7" x2="9" y2="7"/><line x1="7" y1="5" x2="7" y2="9"/></svg>`,
  zoomOut: `<svg class="drawboxIcon" viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5"/><line x1="10.5" y1="10.5" x2="14" y2="14"/><line x1="5" y1="7" x2="9" y2="7"/></svg>`,
  palette: `<svg class="drawboxIcon" viewBox="0 0 16 16"><path d="M8 2a6 6 0 1 0 0 12c1.1 0 1.6-.7 1.6-1.4 0-.4-.2-.8-.4-1.1-.2-.3-.3-.6-.1-.9.2-.4.7-.6 1.3-.6H12a2.5 2.5 0 0 0 2-4A6 6 0 0 0 8 2z"/><circle cx="5.2" cy="6.2" r="0.9" fill="currentColor"/><circle cx="8" cy="4.8" r="0.9" fill="currentColor"/><circle cx="10.8" cy="6.2" r="0.9" fill="currentColor"/><circle cx="4.8" cy="9.2" r="0.9" fill="currentColor"/></svg>`
};

const TOOLS = [
  { id: "select", label: "select / crop", icon: ICONS.select },
  { id: "lasso", label: "lasso (free crop)", icon: ICONS.lasso },
  { id: "pencil", label: "pencil", icon: ICONS.pencil },
  { id: "brush", label: "brush", icon: ICONS.brush },
  { id: "marker", label: "marker", icon: ICONS.marker },
  { id: "calligraphy", label: "calligraphy", icon: ICONS.calligraphy },
  { id: "pixel", label: "pixel", icon: ICONS.pixel },
  { id: "eraser", label: "eraser", icon: ICONS.eraser },
  { id: "fill", label: "fill", icon: ICONS.fill },
  { id: "spray", label: "airbrush / spray", icon: ICONS.spray },
  { id: "line", label: "line", icon: ICONS.line },
  { id: "rect", label: "rectangle", icon: ICONS.rect },
  { id: "circle", label: "circle", icon: ICONS.circle },
  { id: "eyedropper", label: "eyedropper", icon: ICONS.eyedropper }
];

function getOrCreateSessionId(storageKey = "drawboard_session_id") {
  let id = sessionStorage.getItem(storageKey);
  if (!id && storageKey === "drawboard_session_id") {
    id = sessionStorage.getItem("drawboxSessionId");
  }
  if (!id) {
    id = "sess_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
  }
  sessionStorage.setItem(storageKey, id);
  return id;
}

function normalizeHex(hex) {
  if (!hex) return null;
  let clean = hex.trim();
  if (!clean.startsWith("#")) clean = "#" + clean;
  if (/^#[0-9a-fA-F]{3}$/.test(clean)) {
    clean = "#" + clean[1] + clean[1] + clean[2] + clean[2] + clean[3] + clean[3];
  }
  return /^#[0-9a-fA-F]{6}$/.test(clean) ? clean.toLowerCase() : null;
}

function hexToRgb(hex) {
  const norm = normalizeHex(hex) || "#000000";
  return {
    r: parseInt(norm.slice(1, 3), 16),
    g: parseInt(norm.slice(3, 5), 16),
    b: parseInt(norm.slice(5, 7), 16)
  };
}

function rgbToHex(r, g, b) {
  const toHex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return "#" + toHex(r) + toHex(g) + toHex(b);
}

function hslToHex(h, s, l) {
  const sn = s / 100;
  const ln = l / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = ln - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

function hexToHsl(hex) {
  const { r, g, b } = hexToRgb(hex);
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  let s = 0;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === rn) h = 60 * (((gn - bn) / d) % 6);
    else if (max === gn) h = 60 * ((bn - rn) / d + 2);
    else h = 60 * ((rn - gn) / d + 4);
  }
  if (h < 0) h += 360;
  return { h, s: s * 100, l: l * 100 };
}

export class DrawboxWidget {
  constructor(options = {}) {
    this.container = typeof options.container === "string"
      ? document.querySelector(options.container)
      : options.container;
    if (!this.container) {
      throw new Error("DrawboxWidget: container element not found.");
    }

    this.db = options.db || null;
    this.auth = options.auth || null;
    this.firebase = options.firebase || null;
    if (this.db && !this.firebase) {
      throw new Error("pass the database helpers when enabling shared layers");
    }
    this.collectionName = options.collectionName || "drawboard_layers";
    this.canvasWidth = options.canvasWidth || 640;
    this.canvasHeight = options.canvasHeight || 420;
    this.adminEmails = Array.isArray(options.adminEmails)
      ? options.adminEmails.map(email => String(email).toLowerCase())
      : null;
    this.title = options.title || "drawbox";

    this.sessionId = options.sessionId || getOrCreateSessionId(options.sessionStorageKey);
    this.currentTool = "pencil";
    this.currentColor = "#000000";
    this.brushSize = 4;
    this.sprayDensity = "medium";
    this.selection = null;
    this.lassoPoints = [];
    this.isMovingSelection = false;
    this.recentColors = JSON.parse(localStorage.getItem("drawboard_recent_colors") || "[]");
    this.layers = [];
    this.layerImageCache = new Map();
    this.defaultBackgroundUrl = options.defaultBackgroundUrl || "";
    this.backgroundImageUrl = this.defaultBackgroundUrl;
    this.bannedSessions = [];
    this.mirrorMode = "none";
    this.zoomLevel = Math.max(0.1, Math.min(12, options.initialZoom ?? 1));
    this.isPanning = false;
    this.panMode = false;
    this.spacePressed = false;
    this.activeTouches = new Map();
    this.lastTwoFingerCenter = null;
    this.lastPinchDistance = 0;
    this.remoteCursorNodes = new Map();
    this.canvasBgMode = localStorage.getItem("drawboard_canvas_bg") || "dark";
    this.undoStack = [];
    this.redoStack = [];
    this.hasSavedOnce = false;
    this.autoSaveTimer = null;
    this.savePromise = null;
    this.saveQueued = false;
    this.hasRemoteLayer = false;
    this.isDrawing = false;
    this.isAdmin = false;
    this.adminDetailId = null;
    this.startPoint = null;
    this.lastPoint = null;

    this.pickerHsl = { h: 0, s: 100, l: 50 };

    this.render();
    this.compositeLayers();
    this.bindEvents();
    this.initAuthListener();
    this.subscribeRealtime();
  }

  render() {
    this.container.innerHTML = `
      <div class="drawboxRoot">
        <div class="drawboxTitleBar">
          <span>${this.title}</span>
          <div class="drawboxTitleActions">
            <button type="button" class="drawboxBtn" data-action="toggleAdminPanel" data-role="adminToggle" title="view drawing layers" aria-label="view drawing layers" aria-expanded="false" hidden>${ICONS.layers}</button>
            <button type="button" class="drawboxBtn drawboxExpandBtn" data-action="toggleFullscreen" title="toggle fullscreen" aria-label="toggle fullscreen">⛶</button>
          </div>
        </div>

        <div class="drawboxMenuBar">
          <div class="drawboxMenuGroup">
            <input type="text" class="drawboxInput" data-role="authorInput" placeholder="nickname" maxlength="24" />
            <button type="button" class="drawboxBtn" data-action="undoStroke" title="undo (ctrl+z)">${ICONS.undo}</button>
            <button type="button" class="drawboxBtn" data-action="redoStroke" title="redo (ctrl+y)">${ICONS.redo}</button>
            <button type="button" class="drawboxBtn" data-action="clearMyLayer" title="clear my layer">${ICONS.clear}</button>
          </div>
          <div class="drawboxMenuGroup">
            <button type="button" class="drawboxBtn" data-action="toggleCanvasBg" title="toggle canvas background (dark / white)">◐</button>
            <button type="button" class="drawboxBtn" data-action="toggleMirror" data-role="mirrorBtn" title="mirror mode">${ICONS.mirror}</button>
            <button type="button" class="drawboxBtn" data-action="togglePan" data-role="panBtn" title="pan canvas">${ICONS.pan}</button>
            <button type="button" class="drawboxBtn" data-action="zoomOut" title="zoom out" aria-label="zoom out">${ICONS.zoomOut}</button>
            <button type="button" class="drawboxBtn" data-action="zoomIn" title="zoom in" aria-label="zoom in">${ICONS.zoomIn}</button>
            <button type="button" class="drawboxBtn" data-action="refreshLayers" title="refresh">${ICONS.refresh}</button>
            <button type="button" class="drawboxBtn" data-action="exportPng" title="export png">${ICONS.export}</button>
            <button type="button" class="drawboxBtn" data-action="saveMyLayer" title="save (ctrl+s)">${ICONS.save}</button>
          </div>
        </div>

        <div class="drawboxWorkspace">
          <div class="drawboxToolBox">
            <div class="drawboxToolGrid" data-role="toolGrid">
              ${TOOLS.map(t => `
                <button type="button" class="drawboxBtn drawboxToolBtn ${t.id === this.currentTool ? "isActive" : ""}"
                  data-tool="${t.id}" title="${t.label}">${t.icon}</button>
              `).join("")}
            </div>
            <div class="drawboxSizeBox" title="brush size">
              <input type="range" class="drawboxSizeSlider" min="1" max="32" value="${this.brushSize}" data-role="brushSizeSlider" />
              <span class="drawboxSizeValue" data-role="brushSizeValue">${this.brushSize}px</span>
            </div>
            <div class="drawboxSizeBox" data-role="sprayOptions" style="display:none;" title="spray density">
              <button type="button" class="drawboxBtn" data-spray="soft" title="soft">·</button>
              <button type="button" class="drawboxBtn isActive" data-spray="medium" title="medium">:</button>
              <button type="button" class="drawboxBtn" data-spray="dense" title="dense">⋮</button>
            </div>
          </div>

          <div class="drawboxCanvasWrap">
            <div class="drawboxCanvasStack" style="width:${this.canvasWidth * this.zoomLevel}px;height:${this.canvasHeight * this.zoomLevel}px;">
              <canvas class="drawboxCanvasLayer" data-role="displayCanvas" width="${this.canvasWidth}" height="${this.canvasHeight}"></canvas>
              <canvas class="drawboxCanvasOverlay" data-role="myCanvas" width="${this.canvasWidth}" height="${this.canvasHeight}"></canvas>
              <canvas class="drawboxCanvasOverlay" data-role="previewCanvas" width="${this.canvasWidth}" height="${this.canvasHeight}" style="pointer-events:none;"></canvas>
              <div class="drawboxCursorsOverlay" data-role="cursorsOverlay"></div>
            </div>
          </div>
        </div>

        <div class="drawboxPaletteBar">
          <div class="drawboxActiveColorBox">
            <div class="drawboxActiveSwatch" data-role="activeSwatch" style="background:${this.currentColor};" title="click to open color picker"></div>
            <button type="button" class="drawboxBtn" data-action="openColorPicker" title="edit colors">${ICONS.palette}</button>
          </div>
          <div class="drawboxSwatchesWrap">
            <div class="drawboxSwatchGrid" data-role="paletteRow">
              ${DEFAULT_PALETTE.map(c => `
                <button type="button" class="drawboxSwatch ${c === this.currentColor ? "isSelected" : ""}"
                  data-color="${c}" style="background:${c};" title="${c}"></button>
              `).join("")}
            </div>
            <div class="drawboxSwatchRow" data-role="recentRow">
              <span class="drawboxRowLabel">recent:</span>
            </div>
          </div>
        </div>

        <div class="drawboxStatusBar">
          <div class="drawboxStatusCell" data-role="coordsText">0, 0 px</div>
          <div class="drawboxStatusCell" data-role="statusText" aria-live="polite">ready</div>
        </div>

        <div class="drawboxAdminPanel" data-role="adminPanel">
          <div class="drawboxAdminHeader">
            <span>drawing layers</span>
            <button type="button" class="drawboxBtn" data-action="refreshLayers">${ICONS.refresh}</button>
          </div>
          <div class="drawboxAdminList" data-role="adminList"></div>
        </div>

        <div class="drawboxColorPickerModal" data-role="colorPickerModal">
          <div class="drawboxPickerHeader">
            <span>edit colors</span>
            <button type="button" class="drawboxBtn" data-action="closeColorPicker">✕</button>
          </div>
          <div class="drawboxPickerBody">
            <div class="drawboxPickerSquareWrap" data-role="pickerSquareWrap">
              <canvas class="drawboxPickerSquareCanvas" data-role="pickerSquare" width="210" height="170"></canvas>
              <div class="drawboxPickerCursor" data-role="pickerCursor"></div>
            </div>
            <div class="drawboxPickerLumWrap" data-role="pickerLumWrap">
              <canvas class="drawboxPickerLumCanvas" data-role="pickerLum" width="20" height="170"></canvas>
              <div class="drawboxPickerLumCursor" data-role="pickerLumCursor"></div>
            </div>
          </div>
          <div class="drawboxPickerHexRow">
            <div class="drawboxPickerPreview" data-role="pickerPreview"></div>
            <input type="text" class="drawboxPickerHexInput" data-role="pickerHexInput" maxlength="7" placeholder="#000000" />
            <button type="button" class="drawboxBtn" data-action="applyPickerColor">OK</button>
          </div>
        </div>
      </div>
    `;

    this.root = this.container.querySelector('.drawboxRoot');
    this.displayCanvas = this.container.querySelector('[data-role="displayCanvas"]');
    this.displayCtx = this.displayCanvas.getContext("2d");
    this.displayCtx.imageSmoothingEnabled = true;
    this.displayCtx.imageSmoothingQuality = "high";
    this.myCanvas = this.container.querySelector('[data-role="myCanvas"]');
    this.myCtx = this.myCanvas.getContext("2d", { willReadFrequently: true });
    this.myCtx.imageSmoothingEnabled = false;
    this.previewCanvas = this.container.querySelector('[data-role="previewCanvas"]');
    this.previewCtx = this.previewCanvas.getContext("2d");

    this.statusEl = this.container.querySelector('[data-role="statusText"]');
    this.coordsEl = this.container.querySelector('[data-role="coordsText"]');
    this.activeSwatch = this.container.querySelector('[data-role="activeSwatch"]');
    this.recentRow = this.container.querySelector('[data-role="recentRow"]');
    this.adminPanel = this.container.querySelector('[data-role="adminPanel"]');
    this.adminList = this.container.querySelector('[data-role="adminList"]');
    this.adminToggleBtn = this.container.querySelector('[data-role="adminToggle"]');
    this.authorInput = this.container.querySelector('[data-role="authorInput"]');

    this.pickerModal = this.container.querySelector('[data-role="colorPickerModal"]');
    this.pickerSquare = this.container.querySelector('[data-role="pickerSquare"]');
    this.pickerSquareCtx = this.pickerSquare.getContext("2d");
    this.pickerCursor = this.container.querySelector('[data-role="pickerCursor"]');
    this.pickerLum = this.container.querySelector('[data-role="pickerLum"]');
    this.pickerLumCtx = this.pickerLum.getContext("2d");
    this.pickerLumCursor = this.container.querySelector('[data-role="pickerLumCursor"]');
    this.pickerPreview = this.container.querySelector('[data-role="pickerPreview"]');
    this.pickerHexInput = this.container.querySelector('[data-role="pickerHexInput"]');
    this.brushSizeSlider = this.container.querySelector('[data-role="brushSizeSlider"]');
    this.brushSizeValue = this.container.querySelector('[data-role="brushSizeValue"]');
    this.sprayOptions = this.container.querySelector('[data-role="sprayOptions"]');
    this.canvasWrap = this.container.querySelector('.drawboxCanvasWrap');
    this.canvasStack = this.container.querySelector('.drawboxCanvasStack');
    this.cursorsOverlay = this.container.querySelector('[data-role="cursorsOverlay"]');
    this.mirrorBtn = this.container.querySelector('[data-role="mirrorBtn"]');
    this.panBtn = this.container.querySelector('[data-role="panBtn"]');

    this.renderRecentColors();
    this.drawPaintColorMatrix();
    this.drawLumBar();
  }

  bindEvents() {
    this.container.addEventListener("click", (e) => {
      const toolBtn = e.target.closest("[data-tool]");
      if (toolBtn) {
        this.selectTool(toolBtn.dataset.tool);
        return;
      }

      const sizeBtn = e.target.closest("[data-size]");
      if (sizeBtn) {
        this.selectBrushSize(Number(sizeBtn.dataset.size));
        return;
      }

      const sprayBtn = e.target.closest("[data-spray]");
      if (sprayBtn) {
        this.sprayDensity = sprayBtn.dataset.spray;
        this.container.querySelectorAll("[data-spray]").forEach(b => b.classList.toggle("isActive", b === sprayBtn));
        return;
      }

      const swatchBtn = e.target.closest("[data-color]");
      if (swatchBtn) {
        this.selectColor(swatchBtn.dataset.color, false);
        return;
      }

      const actionBtn = e.target.closest("[data-action]");
      if (actionBtn) {
        const action = actionBtn.dataset.action;
        if (typeof this[action] === "function") {
          this[action](actionBtn);
        }
      }
    });

    this.activeSwatch.addEventListener("click", () => this.openColorPicker());

    document.addEventListener("pointerdown", (e) => {
      if (!this.pickerModal.classList.contains("isOpen")) return;
      if (
        this.pickerModal.contains(e.target) ||
        this.activeSwatch.contains(e.target) ||
        e.target.closest('[data-action="openColorPicker"]')
      ) {
        return;
      }
      this.closeColorPicker();
    });

    this.myCanvas.addEventListener("pointerdown", (e) => this.handlePointerDown(e));
    window.addEventListener("pointermove", (e) => this.handlePointerMove(e));
    window.addEventListener("pointerup", (e) => this.handlePointerUp(e));
    window.addEventListener("pointercancel", (e) => this.handlePointerUp(e));

    this.canvasWrap.addEventListener("wheel", (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const rect = this.canvasWrap.getBoundingClientRect();
      const nextZoom = this.zoomLevel * Math.exp(-e.deltaY * 0.002);
      this.setZoom(nextZoom, e.clientX - rect.left - this.canvasWrap.clientLeft,
        e.clientY - rect.top - this.canvasWrap.clientTop);
    }, { passive: false });

    window.addEventListener("keydown", (e) => {
      if (e.code === "Space" && document.activeElement !== this.authorInput) {
        e.preventDefault();
        this.spacePressed = true;
        this.myCanvas.style.cursor = "grab";
      }
    });
    window.addEventListener("keyup", (e) => {
      if (e.code === "Space") {
        this.spacePressed = false;
        this.myCanvas.style.cursor = this.panMode ? "grab" : "crosshair";
      }
    });

    this.brushSizeSlider.addEventListener("input", () => {
      this.selectBrushSize(Number(this.brushSizeSlider.value));
    });

    const squareWrap = this.container.querySelector('[data-role="pickerSquareWrap"]');
    const lumWrap = this.container.querySelector('[data-role="pickerLumWrap"]');

    let draggingSquare = false;
    let draggingLum = false;

    const updateSquare = (e) => {
      const rect = this.pickerSquare.getBoundingClientRect();
      const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
      const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
      this.pickerHsl.h = (x / rect.width) * 360;
      this.pickerHsl.s = (1 - y / rect.height) * 100;
      this.drawLumBar();
      this.syncPickerUi();
    };

    const updateLum = (e) => {
      const rect = this.pickerLum.getBoundingClientRect();
      const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
      this.pickerHsl.l = (1 - y / rect.height) * 100;
      this.syncPickerUi();
    };

    squareWrap.addEventListener("pointerdown", (e) => {
      draggingSquare = true;
      squareWrap.setPointerCapture(e.pointerId);
      updateSquare(e);
    });
    squareWrap.addEventListener("pointermove", (e) => { if (draggingSquare) updateSquare(e); });
    squareWrap.addEventListener("pointerup", () => { draggingSquare = false; });

    lumWrap.addEventListener("pointerdown", (e) => {
      draggingLum = true;
      lumWrap.setPointerCapture(e.pointerId);
      updateLum(e);
    });
    lumWrap.addEventListener("pointermove", (e) => { if (draggingLum) updateLum(e); });
    lumWrap.addEventListener("pointerup", () => { draggingLum = false; });

    window.addEventListener("keydown", (e) => {
      if ((e.key === "Delete" || e.key === "Backspace") && this.selection && document.activeElement !== this.authorInput) {
        e.preventDefault();
        this.pushUndoSnapshot();
        if (this.selection.type === "lasso" && this.selection.points?.length > 2) {
          this.myCtx.save();
          this.myCtx.beginPath();
          this.selection.points.forEach((p, idx) => idx === 0 ? this.myCtx.moveTo(p.x, p.y) : this.myCtx.lineTo(p.x, p.y));
          this.myCtx.closePath();
          this.myCtx.clip();
          this.myCtx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
          this.myCtx.restore();
        } else {
          this.myCtx.clearRect(this.selection.x, this.selection.y, this.selection.w, this.selection.h);
        }
        this.selection = null;
        this.previewCtx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
        this.scheduleAutoSave();
        return;
      }
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        this.undoStroke();
      } else if (key === "y" || (key === "z" && e.shiftKey)) {
        e.preventDefault();
        this.redoStroke();
      } else if (key === "s") {
        e.preventDefault();
        this.saveMyLayer();
      }
    });

    this.pickerHexInput.addEventListener("input", () => {
      const hex = normalizeHex(this.pickerHexInput.value);
      if (hex) {
        this.pickerHsl = hexToHsl(hex);
        this.drawLumBar();
        this.syncPickerUi(false);
      }
    });
  }

  initAuthListener() {
    if (!this.auth || !this.firebase?.onAuthStateChanged) return;
    this.firebase.onAuthStateChanged(this.auth, (user) => {
      const email = user?.email?.toLowerCase();
      const allowed = Boolean(email && this.adminEmails?.includes(email));
      this.isAdmin = allowed;
      this.adminPanel.classList.toggle("isVisible", allowed);
      this.adminPanel.classList.toggle("isCollapsed", allowed);
      this.adminToggleBtn.hidden = !allowed;
      this.adminToggleBtn.setAttribute("aria-expanded", "false");
      this.adminToggleBtn.title = "view drawing layers";
      this.adminToggleBtn.setAttribute("aria-label", "view drawing layers");
      if (allowed) {
        this.renderAdminList();
      }
    });
  }

  setStatus(text) {
    if (this.statusEl) this.statusEl.textContent = text;
  }

  selectTool(toolId) {
    this.currentTool = toolId;
    if (toolId !== "select" && toolId !== "lasso" && this.selection) {
      this.selection = null;
      this.previewCtx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
    }
    if (this.sprayOptions) {
      this.sprayOptions.style.display = toolId === "spray" ? "flex" : "none";
    }
    this.container.querySelectorAll("[data-tool]").forEach(btn => {
      btn.classList.toggle("isActive", btn.dataset.tool === toolId);
    });
    const found = TOOLS.find(t => t.id === toolId);
    this.setStatus(`${found ? found.label : toolId}`);
  }

  selectBrushSize(size) {
    this.brushSize = size;
    if (this.brushSizeSlider) this.brushSizeSlider.value = size;
    if (this.brushSizeValue) this.brushSizeValue.textContent = `${size}px`;
  }

  selectColor(hex, addToRecent = true) {
    const norm = normalizeHex(hex);
    if (!norm) return;
    this.currentColor = norm;
    this.activeSwatch.style.background = norm;
    this.container.querySelectorAll("[data-color]").forEach(btn => {
      btn.classList.toggle("isSelected", btn.dataset.color === norm);
    });
    if (addToRecent) {
      this.addRecentColor(norm);
    }
  }

  addRecentColor(hex) {
    const norm = normalizeHex(hex);
    if (!norm) return;
    this.recentColors = [norm, ...this.recentColors.filter(c => c !== norm)].slice(0, 10);
    localStorage.setItem("drawboard_recent_colors", JSON.stringify(this.recentColors));
    this.renderRecentColors();
  }

  renderRecentColors() {
    const label = '<span class="drawboxRowLabel">recent:</span>';
    const swatches = this.recentColors.map(c => `
      <button type="button" class="drawboxSwatch ${c === this.currentColor ? "isSelected" : ""}"
        data-color="${c}" style="background:${c};" title="${c}"></button>
    `).join("");
    this.recentRow.innerHTML = label + (swatches || '<span style="font-size:10px;color:#555;">none yet</span>');
  }

  openColorPicker() {
    this.pickerHsl = hexToHsl(this.currentColor);
    this.drawLumBar();
    this.syncPickerUi();
    const rect = this.activeSwatch.getBoundingClientRect();
    const left = Math.min(window.innerWidth - 270, Math.max(8, rect.left));
    const top = Math.min(window.innerHeight - 280, Math.max(8, rect.top - 270));
    this.pickerModal.style.left = left + "px";
    this.pickerModal.style.top = top + "px";
    this.pickerModal.classList.add("isOpen");
  }

  closeColorPicker() {
    if (this.pickerModal.classList.contains("isOpen")) {
      const hex = normalizeHex(this.pickerHexInput.value) || hslToHex(this.pickerHsl.h, this.pickerHsl.s, this.pickerHsl.l);
      this.selectColor(hex, true);
      this.pickerModal.classList.remove("isOpen");
    }
  }

  applyPickerColor() {
    const hex = normalizeHex(this.pickerHexInput.value) || hslToHex(this.pickerHsl.h, this.pickerHsl.s, this.pickerHsl.l);
    this.selectColor(hex, true);
    this.closeColorPicker();
  }

  drawPaintColorMatrix() {
    const w = this.pickerSquare.width;
    const h = this.pickerSquare.height;
    const hueGrad = this.pickerSquareCtx.createLinearGradient(0, 0, w, 0);
    ["#ff0000", "#ffff00", "#00ff00", "#00ffff", "#0000ff", "#ff00ff", "#ff0000"].forEach((c, i) => {
      hueGrad.addColorStop(i / 6, c);
    });
    this.pickerSquareCtx.fillStyle = hueGrad;
    this.pickerSquareCtx.fillRect(0, 0, w, h);

    const satGrad = this.pickerSquareCtx.createLinearGradient(0, 0, 0, h);
    satGrad.addColorStop(0, "rgba(128,128,128,0)");
    satGrad.addColorStop(1, "rgba(128,128,128,1)");
    this.pickerSquareCtx.fillStyle = satGrad;
    this.pickerSquareCtx.fillRect(0, 0, w, h);
  }

  drawLumBar() {
    const w = this.pickerLum.width;
    const h = this.pickerLum.height;
    const midColor = hslToHex(this.pickerHsl.h, this.pickerHsl.s, 50);
    const grad = this.pickerLumCtx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.5, midColor);
    grad.addColorStop(1, "#000000");
    this.pickerLumCtx.fillStyle = grad;
    this.pickerLumCtx.fillRect(0, 0, w, h);
  }

  syncPickerUi(updateInput = true) {
    const hex = hslToHex(this.pickerHsl.h, this.pickerHsl.s, this.pickerHsl.l);
    this.pickerPreview.style.background = hex;
    if (updateInput) {
      this.pickerHexInput.value = hex;
    }
    this.pickerCursor.style.left = ((this.pickerHsl.h / 360) * 100) + "%";
    this.pickerCursor.style.top = (100 - this.pickerHsl.s) + "%";
    this.pickerLumCursor.style.top = (100 - this.pickerHsl.l) + "%";
  }

  getCanvasPoint(e) {
    const rect = this.myCanvas.getBoundingClientRect();
    const scaleX = this.canvasWidth / rect.width;
    const scaleY = this.canvasHeight / rect.height;
    return {
      x: Math.floor((e.clientX - rect.left) * scaleX),
      y: Math.floor((e.clientY - rect.top) * scaleY)
    };
  }

  pushUndoSnapshot() {
    if (this.undoStack.length >= 25) this.undoStack.shift();
    this.undoStack.push(this.myCtx.getImageData(0, 0, this.canvasWidth, this.canvasHeight));
    this.redoStack = [];
  }

  undoStroke() {
    if (this.undoStack.length === 0) {
      this.setStatus("nothing to undo");
      return;
    }
    this.redoStack.push(this.myCtx.getImageData(0, 0, this.canvasWidth, this.canvasHeight));
    const prev = this.undoStack.pop();
    this.myCtx.putImageData(prev, 0, 0);
    this.setStatus("stroke undone");
    this.scheduleAutoSave();
  }

  redoStroke() {
    if (this.redoStack.length === 0) {
      this.setStatus("nothing to redo");
      return;
    }
    this.undoStack.push(this.myCtx.getImageData(0, 0, this.canvasWidth, this.canvasHeight));
    const next = this.redoStack.pop();
    this.myCtx.putImageData(next, 0, 0);
    this.setStatus("stroke redone");
    this.scheduleAutoSave();
  }

  scheduleAutoSave() {
    this.hasSavedOnce = true;
    clearTimeout(this.autoSaveTimer);
    this.autoSaveTimer = setTimeout(() => {
      this.autoSaveTimer = null;
      this.saveMyLayer(true);
    }, 400);
  }

  clearMyLayer() {
    this.pushUndoSnapshot();
    this.myCtx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
    this.setStatus("your layer was cleared");
    this.scheduleAutoSave();
  }

  handlePointerDown(e) {
    if (e.pointerType === "touch") {
      this.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.activeTouches.size === 2) {
        if (this.isDrawing) this.scheduleAutoSave();
        this.isDrawing = false;
        const pts = Array.from(this.activeTouches.values());
        this.lastTwoFingerCenter = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
        this.lastPinchDistance = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        return;
      }
    }
    if (e.button === 1 || ((this.spacePressed || this.panMode) && e.button === 0)) {
      e.preventDefault();
      this.isPanning = true;
      this.panStart = {
        x: e.clientX,
        y: e.clientY,
        scrollLeft: this.canvasWrap.scrollLeft,
        scrollTop: this.canvasWrap.scrollTop
      };
      this.myCanvas.style.cursor = "grabbing";
      return;
    }
    if (this.bannedSessions.includes(this.sessionId)) {
      this.setStatus("session blocked by admin");
      return;
    }
    if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
    this.myCanvas.setPointerCapture(e.pointerId);
    const pt = this.getCanvasPoint(e);

    if (this.currentTool === "eyedropper") {
      this.pickColorAt(pt.x, pt.y);
      return;
    }

    if (this.currentTool === "lasso") {
      this.selection = null;
      this.isDrawing = true;
      this.lassoPoints = [pt];
      this.previewCtx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
      return;
    }

    if (this.currentTool === "select") {
      if (this.selection && pt.x >= this.selection.x && pt.x <= this.selection.x + this.selection.w && pt.y >= this.selection.y && pt.y <= this.selection.y + this.selection.h) {
        this.isMovingSelection = true;
        this.selectionDragOffset = { x: pt.x - this.selection.x, y: pt.y - this.selection.y };
        this.selectionImageData = this.myCtx.getImageData(this.selection.x, this.selection.y, this.selection.w, this.selection.h);
        this.pushUndoSnapshot();
        this.myCtx.clearRect(this.selection.x, this.selection.y, this.selection.w, this.selection.h);
      } else {
        this.selection = null;
        this.isMovingSelection = false;
        this.isDrawing = true;
        this.startPoint = pt;
        this.lastPoint = pt;
      }
      return;
    }

    this.pushUndoSnapshot();

    if (this.currentTool === "fill") {
      this.floodFill(pt.x, pt.y, this.currentColor);
      this.scheduleAutoSave();
      return;
    }

    this.isDrawing = true;
    this.startPoint = pt;
    this.lastPoint = pt;

    if (this.currentTool === "spray") {
      this.drawSpray(pt.x, pt.y);
    } else if (["pencil", "brush", "marker", "calligraphy", "pixel", "eraser"].includes(this.currentTool)) {
      this.drawStrokeSegment(pt, pt);
    }
  }

  handlePointerMove(e) {
    if (e.pointerType === "touch" && this.activeTouches.has(e.pointerId)) {
      this.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.activeTouches.size === 2 && this.lastTwoFingerCenter && this.lastPinchDistance) {
        const pts = Array.from(this.activeTouches.values());
        const center = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
        const distance = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const previousCenter = this.lastTwoFingerCenter;
        const previousDistance = this.lastPinchDistance;
        const zoomRatio = distance / previousDistance;
        if (Math.abs(zoomRatio - 1) > 0.005) {
          const rect = this.canvasWrap.getBoundingClientRect();
          this.setZoom(
            this.zoomLevel * zoomRatio,
            previousCenter.x - rect.left - this.canvasWrap.clientLeft,
            previousCenter.y - rect.top - this.canvasWrap.clientTop
          );
        }
        this.canvasWrap.scrollLeft -= center.x - this.lastTwoFingerCenter.x;
        this.canvasWrap.scrollTop -= center.y - this.lastTwoFingerCenter.y;
        this.lastTwoFingerCenter = center;
        this.lastPinchDistance = distance;
        return;
      }
    }
    if (this.isPanning) {
      this.canvasWrap.scrollLeft = this.panStart.scrollLeft - (e.clientX - this.panStart.x);
      this.canvasWrap.scrollTop = this.panStart.scrollTop - (e.clientY - this.panStart.y);
      return;
    }
    const pt = this.getCanvasPoint(e);
    if (e.target === this.myCanvas) {
      this.coordsEl.textContent = `${pt.x}, ${pt.y} px`;
      this.broadcastCursor(pt.x, pt.y);
    }
    if (this.isMovingSelection && this.selectionImageData) {
      const nx = pt.x - this.selectionDragOffset.x;
      const ny = pt.y - this.selectionDragOffset.y;
      this.selection.x = nx;
      this.selection.y = ny;
      this.previewCtx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
      this.previewCtx.putImageData(this.selectionImageData, nx, ny);
      this.drawSelectionBox(nx, ny, this.selection.w, this.selection.h);
      return;
    }
    if (!this.isDrawing) return;
    if (this.currentTool === "lasso") {
      const last = this.lassoPoints[this.lassoPoints.length - 1];
      if (!last || Math.abs(pt.x - last.x) + Math.abs(pt.y - last.y) >= 2) {
        this.lassoPoints.push(pt);
        this.previewCtx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
        this.drawLassoPreview(this.lassoPoints);
      }
      return;
    }

    if (this.currentTool === "select") {
      const x = Math.min(this.startPoint.x, pt.x);
      const y = Math.min(this.startPoint.y, pt.y);
      const w = Math.abs(pt.x - this.startPoint.x);
      const h = Math.abs(pt.y - this.startPoint.y);
      this.previewCtx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
      this.drawSelectionBox(x, y, w, h);
      return;
    }

    if (["pencil", "brush", "marker", "calligraphy", "pixel", "eraser"].includes(this.currentTool)) {
      this.drawStrokeWithMirror(this.lastPoint, pt);
      this.lastPoint = pt;
    } else if (this.currentTool === "spray") {
      this.drawSpray(pt.x, pt.y);
      this.lastPoint = pt;
    } else if (["line", "rect", "circle"].includes(this.currentTool)) {
      this.drawShapePreview(this.startPoint, pt);
    }
  }

  handlePointerUp(e) {
    if (e.pointerType === "touch") {
      this.activeTouches.delete(e.pointerId);
      if (this.activeTouches.size < 2) {
        this.lastTwoFingerCenter = null;
        this.lastPinchDistance = 0;
      }
    }
    if (this.isPanning) {
      this.isPanning = false;
      this.myCanvas.style.cursor = this.spacePressed || this.panMode ? "grab" : "crosshair";
      return;
    }
    if (this.isMovingSelection && this.selectionImageData) {
      this.isMovingSelection = false;
      this.myCtx.putImageData(this.selectionImageData, this.selection.x, this.selection.y);
      this.selectionImageData = null;
      this.drawSelectionBox(this.selection.x, this.selection.y, this.selection.w, this.selection.h);
      this.scheduleAutoSave();
      return;
    }
    if (!this.isDrawing) return;
    this.isDrawing = false;
    const pt = this.getCanvasPoint(e);

    if (this.currentTool === "lasso") {
      const last = this.lassoPoints[this.lassoPoints.length - 1];
      if (last && (pt.x !== last.x || pt.y !== last.y)) this.lassoPoints.push(pt);
      if (this.lassoPoints.length > 2) {
        this.selection = { type: "lasso", points: this.lassoPoints };
        this.previewCtx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
        this.drawLassoPreview(this.lassoPoints, true);
        this.setStatus("lasso active (press delete to crop)");
      } else {
        this.selection = null;
        this.previewCtx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
      }
      return;
    }

    if (this.currentTool === "select") {
      const x = Math.min(this.startPoint.x, pt.x);
      const y = Math.min(this.startPoint.y, pt.y);
      const w = Math.abs(pt.x - this.startPoint.x);
      const h = Math.abs(pt.y - this.startPoint.y);
      if (w > 2 && h > 2) {
        this.selection = { x, y, w, h };
        this.drawSelectionBox(x, y, w, h);
        this.setStatus("selection active (drag or press delete to crop)");
      } else {
        this.selection = null;
        this.previewCtx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
      }
      return;
    }

    if (["line", "rect", "circle"].includes(this.currentTool)) {
      this.previewCtx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
      this.drawShapeOnContext(this.myCtx, this.startPoint, pt);
    }
    this.scheduleAutoSave();
  }

  drawSelectionBox(x, y, w, h) {
    this.previewCtx.save();
    this.previewCtx.strokeStyle = "#000000";
    this.previewCtx.setLineDash([4, 4]);
    this.previewCtx.strokeRect(x + 0.5, y + 0.5, w, h);
    this.previewCtx.restore();
  }

  drawLassoPreview(points, closePath = false) {
    if (points.length < 2) return;
    this.previewCtx.save();
    this.previewCtx.strokeStyle = "#000000";
    this.previewCtx.setLineDash([4, 4]);
    this.previewCtx.beginPath();
    points.forEach((p, idx) => idx === 0 ? this.previewCtx.moveTo(p.x, p.y) : this.previewCtx.lineTo(p.x, p.y));
    if (closePath) this.previewCtx.closePath();
    this.previewCtx.stroke();
    this.previewCtx.restore();
  }

  drawStrokeWithMirror(from, to) {
    this.drawStrokeSegment(from, to);
    if (this.mirrorMode === "x" || this.mirrorMode === "xy") {
      this.drawStrokeSegment(
        { x: this.canvasWidth - from.x, y: from.y },
        { x: this.canvasWidth - to.x, y: to.y }
      );
    }
    if (this.mirrorMode === "y" || this.mirrorMode === "xy") {
      this.drawStrokeSegment(
        { x: from.x, y: this.canvasHeight - from.y },
        { x: to.x, y: this.canvasHeight - to.y }
      );
    }
    if (this.mirrorMode === "xy") {
      this.drawStrokeSegment(
        { x: this.canvasWidth - from.x, y: this.canvasHeight - from.y },
        { x: this.canvasWidth - to.x, y: this.canvasHeight - to.y }
      );
    }
  }

  toggleCanvasBg() {
    this.canvasBgMode = this.canvasBgMode === "dark" ? "light" : "dark";
    localStorage.setItem("drawboard_canvas_bg", this.canvasBgMode);
    this.compositeLayers();
    this.setStatus(`canvas background: ${this.canvasBgMode === "dark" ? "dark" : "white"}`);
  }

  async toggleFullscreen() {
    try {
      if (document.fullscreenElement === this.root) {
        await document.exitFullscreen();
      } else if (!document.fullscreenElement) {
        await this.root.requestFullscreen();
      }
    } catch (error) {
      this.setStatus("fullscreen is unavailable in this browser");
    }
  }

  togglePan() {
    this.panMode = !this.panMode;
    this.panBtn?.classList.toggle("isActive", this.panMode);
    this.myCanvas.style.cursor = this.panMode ? "grab" : "crosshair";
    this.setStatus(this.panMode ? "pan mode on: drag the canvas" : "pan mode off");
  }

  toggleAdminPanel() {
    if (!this.isAdmin) return;
    const isOpen = !this.adminPanel.classList.contains("isCollapsed");
    this.adminPanel.classList.toggle("isCollapsed", isOpen);
    this.adminToggleBtn.setAttribute("aria-expanded", String(!isOpen));
    this.adminToggleBtn.title = isOpen ? "view drawing layers" : "hide drawing layers";
    this.adminToggleBtn.setAttribute("aria-label", this.adminToggleBtn.title);
  }

  toggleMirror() {
    const order = ["none", "x", "y", "xy"];
    const next = order[(order.indexOf(this.mirrorMode) + 1) % order.length];
    this.mirrorMode = next;
    if (this.mirrorBtn) this.mirrorBtn.classList.toggle("isActive", next !== "none");
    this.setStatus(`mirror: ${next === "none" ? "off" : next}`);
  }

  zoomIn() {
    this.setZoom(this.zoomLevel * 1.25);
  }

  zoomOut() {
    this.setZoom(this.zoomLevel / 1.25);
  }

  setZoom(value, anchorX = this.canvasWrap.clientWidth / 2, anchorY = this.canvasWrap.clientHeight / 2) {
    if (!this.canvasStack) return;
    const nextZoom = Math.max(0.1, Math.min(12, value));
    if (nextZoom === this.zoomLevel) return;

    const ratio = nextZoom / this.zoomLevel;
    const style = getComputedStyle(this.canvasWrap);
    const paddingLeft = parseFloat(style.paddingLeft) || 0;
    const paddingTop = parseFloat(style.paddingTop) || 0;
    const scrollLeft = paddingLeft + (this.canvasWrap.scrollLeft + anchorX - paddingLeft) * ratio - anchorX;
    const scrollTop = paddingTop + (this.canvasWrap.scrollTop + anchorY - paddingTop) * ratio - anchorY;
    this.zoomLevel = nextZoom;
    this.canvasStack.style.width = `${this.canvasWidth * nextZoom}px`;
    this.canvasStack.style.height = `${this.canvasHeight * nextZoom}px`;
    this.canvasWrap.scrollLeft = scrollLeft;
    this.canvasWrap.scrollTop = scrollTop;
    this.setStatus(`zoom: ${Math.round(this.zoomLevel * 100)}%`);
  }

  exportPng() {
    const out = document.createElement("canvas");
    out.width = this.canvasWidth;
    out.height = this.canvasHeight;
    const ctx = out.getContext("2d");
    ctx.drawImage(this.displayCanvas, 0, 0);
    ctx.drawImage(this.myCanvas, 0, 0);
    const link = document.createElement("a");
    link.download = `drawbox-${Date.now()}.png`;
    link.href = out.toDataURL("image/png");
    link.click();
    this.setStatus("png exported");
  }

  drawStrokeSegment(from, to) {
    const ctx = this.myCtx;
    ctx.save();
    if (this.currentTool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.strokeStyle = "rgba(0,0,0,1)";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = this.brushSize * 1.5;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    } else if (this.currentTool === "pixel") {
      ctx.fillStyle = this.currentColor;
      const s = Math.max(1, this.brushSize);
      const steps = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y), 1);
      for (let i = 0; i <= steps; i++) {
        const x = Math.round(from.x + ((to.x - from.x) * i) / steps - s / 2);
        const y = Math.round(from.y + ((to.y - from.y) * i) / steps - s / 2);
        ctx.fillRect(x, y, s, s);
      }
    } else if (this.currentTool === "marker") {
      ctx.strokeStyle = this.currentColor;
      ctx.globalAlpha = 0.65;
      ctx.lineCap = "square";
      ctx.lineJoin = "miter";
      ctx.lineWidth = this.brushSize * 1.4;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    } else if (this.currentTool === "calligraphy") {
      ctx.strokeStyle = this.currentColor;
      ctx.lineWidth = 2;
      const half = Math.max(2, this.brushSize);
      const steps = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y), 1);
      for (let i = 0; i <= steps; i++) {
        const x = from.x + ((to.x - from.x) * i) / steps;
        const y = from.y + ((to.y - from.y) * i) / steps;
        ctx.beginPath();
        ctx.moveTo(x - half, y + half);
        ctx.lineTo(x + half, y - half);
        ctx.stroke();
      }
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = this.currentColor;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = this.currentTool === "pencil" ? Math.max(1, Math.floor(this.brushSize / 2)) : this.brushSize;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawSpray(x, y) {
    const ctx = this.myCtx;
    const mult = this.sprayDensity === "soft" ? 1.5 : this.sprayDensity === "dense" ? 7 : 4;
    const radius = this.brushSize * (this.sprayDensity === "soft" ? 2.5 : 2);
    const density = Math.max(4, Math.round(this.brushSize * mult));
    ctx.fillStyle = this.currentColor;
    for (let i = 0; i < density; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * radius;
      const px = Math.round(x + Math.cos(angle) * dist);
      const py = Math.round(y + Math.sin(angle) * dist);
      ctx.fillRect(px, py, 1, 1);
    }
  }

  drawShapePreview(from, to) {
    this.previewCtx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
    this.drawShapeOnContext(this.previewCtx, from, to);
  }

  drawShapeOnContext(ctx, from, to) {
    ctx.save();
    ctx.strokeStyle = this.currentColor;
    ctx.lineWidth = this.brushSize;
    ctx.lineCap = "round";
    ctx.beginPath();

    if (this.currentTool === "line") {
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
    } else if (this.currentTool === "rect") {
      ctx.rect(from.x, from.y, to.x - from.x, to.y - from.y);
    } else if (this.currentTool === "circle") {
      const rx = Math.abs(to.x - from.x) / 2;
      const ry = Math.abs(to.y - from.y) / 2;
      const cx = (from.x + to.x) / 2;
      const cy = (from.y + to.y) / 2;
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    }

    ctx.stroke();
    ctx.restore();
  }

  pickColorAt(x, y) {
    if (x < 0 || y < 0 || x >= this.canvasWidth || y >= this.canvasHeight) return;
    const myPixel = this.myCtx.getImageData(x, y, 1, 1).data;
    if (myPixel[3] > 0) {
      this.selectColor(rgbToHex(myPixel[0], myPixel[1], myPixel[2]), true);
      return;
    }
    const bgPixel = this.displayCtx.getImageData(x, y, 1, 1).data;
    this.selectColor(rgbToHex(bgPixel[0], bgPixel[1], bgPixel[2]), true);
  }

  floodFill(startX, startY, fillHex) {
    if (startX < 0 || startY < 0 || startX >= this.canvasWidth || startY >= this.canvasHeight) return;
    const imgData = this.myCtx.getImageData(0, 0, this.canvasWidth, this.canvasHeight);
    const data = imgData.data;
    const w = this.canvasWidth;
    const h = this.canvasHeight;
    const idx = (startY * w + startX) * 4;
    const targetR = data[idx], targetG = data[idx + 1], targetB = data[idx + 2], targetA = data[idx + 3];
    const fill = hexToRgb(fillHex);

    if (targetR === fill.r && targetG === fill.g && targetB === fill.b && targetA === 255) return;

    const stack = [[startX, startY]];
    const visited = new Uint8Array(w * h);

    while (stack.length > 0) {
      const [x, y] = stack.pop();
      if (x < 0 || x >= w || y < 0 || y >= h) continue;
      const pos = y * w + x;
      if (visited[pos]) continue;
      const p = pos * 4;
      if (
        Math.abs(data[p] - targetR) > 12 ||
        Math.abs(data[p + 1] - targetG) > 12 ||
        Math.abs(data[p + 2] - targetB) > 12 ||
        Math.abs(data[p + 3] - targetA) > 12
      ) continue;

      visited[pos] = 1;
      data[p] = fill.r;
      data[p + 1] = fill.g;
      data[p + 2] = fill.b;
      data[p + 3] = 255;

      stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    this.myCtx.putImageData(imgData, 0, 0);
  }

  getTrimmedLayerPayload() {
    const w = this.canvasWidth;
    const h = this.canvasHeight;
    const imgData = this.myCtx.getImageData(0, 0, w, h);
    const data = imgData.data;
    let minX = w, minY = h, maxX = -1, maxY = -1;
    for (let y = 0; y < h; y++) {
      let rowHasPixels = false;
      for (let x = 0, i = (y * w * 4) + 3; x < w; x++, i += 4) {
        if (data[i] === 0) continue;
        rowHasPixels = true;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
      if (rowHasPixels) {
        if (y < minY) minY = y;
        maxY = y;
      }
    }

    if (maxX < minX || maxY < minY) {
      return { x: 0, y: 0, w: 1, h: 1, imageData: "" };
    }

    const cw = maxX - minX + 1;
    const ch = maxY - minY + 1;
    const tmp = document.createElement("canvas");
    tmp.width = cw;
    tmp.height = ch;
    tmp.getContext("2d").putImageData(this.myCtx.getImageData(minX, minY, cw, ch), 0, 0);
    return {
      x: minX,
      y: minY,
      w: cw,
      h: ch,
      imageData: tmp.toDataURL("image/png")
    };
  }

  async saveMyLayer(silent = false) {
    clearTimeout(this.autoSaveTimer);
    this.autoSaveTimer = null;
    if (!this.db) {
      this.setStatus("autosave unavailable: firebase is not configured");
      return;
    }
    this.saveQueued = true;
    if (this.savePromise) return this.savePromise;

    this.savePromise = Promise.resolve().then(async () => {
      try {
        while (this.saveQueued) {
          this.saveQueued = false;
          this.setStatus("saving your layer...");
          const payload = this.getTrimmedLayerPayload();
          const ref = this.firebase.doc(this.db, this.collectionName, this.sessionId);
          if (!payload.imageData) {
            if (this.hasRemoteLayer) {
              await this.firebase.deleteDoc(ref);
              this.hasRemoteLayer = false;
            }
            this.setStatus("empty layer not saved");
            continue;
          }

          const authorName = (this.authorInput.value || "").trim() || "anonymous";
          await this.firebase.setDoc(ref, {
            sessionId: this.sessionId,
            authorName,
            x: payload.x,
            y: payload.y,
            w: payload.w,
            h: payload.h,
            canvasWidth: this.canvasWidth,
            canvasHeight: this.canvasHeight,
            imageData: payload.imageData,
            updatedAt: this.firebase.serverTimestamp(),
            createdAt: Date.now()
          }, { merge: true });
          this.hasRemoteLayer = true;
          this.setStatus("layer saved automatically");
        }
      } catch (err) {
        console.error("[drawbox] layer save failed", err);
        this.saveQueued = false;
        this.setStatus(`save failed: ${err.code || "check connection and firestore rules"}`);
      } finally {
        this.savePromise = null;
      }
    });
    return this.savePromise;
  }

  subscribeRealtime() {
    if (!this.db) return;
    const q = this.firebase.query(
      this.firebase.collection(this.db, this.collectionName),
      this.firebase.orderBy("createdAt", "asc")
    );
    this.firebase.onSnapshot(q, async (snap) => {
      this.layers = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      this.hasRemoteLayer = this.layers.some(layer =>
        (layer.id === this.sessionId || layer.sessionId === this.sessionId) && Boolean(layer.imageData)
      );
      await this.compositeLayers();
      if (this.isAdmin) this.renderAdminList();
      this.setStatus(`${this.layers.length} layer(s) live`);
    }, (err) => {
      console.error("[drawbox] layer sync failed", err);
      this.setStatus(`sync failed: ${err.code || "check firestore rules"}`);
    });

    const cfgRef = this.firebase.doc(this.db, `${this.collectionName}_config`, "settings");
    this.firebase.onSnapshot(cfgRef, async (snap) => {
      const data = snap.exists() ? snap.data() : {};
      this.backgroundImageUrl = data.backgroundImageUrl || this.defaultBackgroundUrl || "";
      this.bannedSessions = Array.isArray(data.bannedSessions) ? data.bannedSessions : [];
      await this.compositeLayers();
    });

    const cursorsRef = this.firebase.collection(this.db, `${this.collectionName}_cursors`);
    this.firebase.onSnapshot(cursorsRef, (snap) => {
      const now = Date.now();
      const list = snap.docs
        .map(d => d.data())
        .filter(c => c.sessionId !== this.sessionId && now - (c.updatedAtMs || 0) < 15000);
      this.renderRemoteCursors(list);
    });
  }

  broadcastCursor(x, y) {
    if (!this.db) return;
    const now = Date.now();
    if (this.lastCursorSent && now - this.lastCursorSent < 250) return;
    this.lastCursorSent = now;
    const authorName = (this.authorInput?.value || "").trim() || "anonymous";
    this.firebase.setDoc(this.firebase.doc(this.db, `${this.collectionName}_cursors`, this.sessionId), {
      sessionId: this.sessionId,
      authorName,
      color: this.currentColor,
      x,
      y,
      updatedAtMs: now
    }).catch(() => {});
  }

  renderRemoteCursors(list) {
    if (!this.cursorsOverlay) return;
    const visible = new Set();
    for (const cursor of list) {
      if (!cursor.sessionId) continue;
      visible.add(cursor.sessionId);
      let node = this.remoteCursorNodes.get(cursor.sessionId);
      if (!node) {
        node = document.createElement("div");
        node.className = "drawboxRemoteCursor";
        node.innerHTML = '<span class="drawboxRemoteCursorDot"></span><span class="drawboxRemoteCursorName"></span>';
        this.remoteCursorNodes.set(cursor.sessionId, node);
        this.cursorsOverlay.appendChild(node);
      }
      node.style.left = `${cursor.x}px`;
      node.style.top = `${cursor.y}px`;
      node.querySelector(".drawboxRemoteCursorDot").style.background = cursor.color || "#ffffff";
      node.querySelector(".drawboxRemoteCursorName").textContent = cursor.authorName || "anonymous";
    }
    for (const [sessionId, node] of this.remoteCursorNodes) {
      if (visible.has(sessionId)) continue;
      node.remove();
      this.remoteCursorNodes.delete(sessionId);
    }
  }

  async refreshLayers() {
    if (!this.db) return;
    this.setStatus("loading layers...");
    try {
      const q = this.firebase.query(
        this.firebase.collection(this.db, this.collectionName),
        this.firebase.orderBy("createdAt", "asc")
      );
      const snap = await this.firebase.getDocs(q);
      this.layers = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      await this.compositeLayers();
      if (this.isAdmin) {
        this.renderAdminList();
      }
      this.setStatus(`${this.layers.length} layer(s) loaded`);
    } catch (err) {
      console.error(err);
      this.setStatus("error loading layers");
    }
  }

  async compositeLayers() {
    this.displayCtx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);

    if (this.canvasStack) {
      this.canvasStack.style.backgroundColor = this.canvasBgMode === "dark" ? "#1e1e1e" : "#ffffff";
      this.canvasStack.style.backgroundImage = this.backgroundImageUrl ? `url("${this.backgroundImageUrl}")` : "none";
      this.canvasStack.style.backgroundSize = "contain";
      this.canvasStack.style.backgroundPosition = "center";
      this.canvasStack.style.backgroundRepeat = "no-repeat";
    }

    const visibleLayers = this.layers.filter(layer =>
      layer.imageData && !layer.hidden && layer.sessionId !== this.sessionId
    );
    const visibleIds = new Set(visibleLayers.map(layer => layer.sessionId || layer.id));
    for (const sessionId of this.layerImageCache.keys()) {
      if (!visibleIds.has(sessionId)) this.layerImageCache.delete(sessionId);
    }
    const loadedLayers = await Promise.all(visibleLayers.map(layer => {
      const sessionId = layer.sessionId || layer.id;
      const cached = this.layerImageCache.get(sessionId);
      if (cached?.source === layer.imageData) return Promise.resolve({ layer, img: cached.image });
      return new Promise(resolve => {
        const img = new Image();
        img.onload = () => {
          this.layerImageCache.set(sessionId, { source: layer.imageData, image: img });
          resolve({ layer, img });
        };
        img.onerror = () => resolve(null);
        img.src = layer.imageData;
      });
    }));
    for (const item of loadedLayers) {
      if (!item) continue;
      const { layer, img } = item;
      const scaleX = this.canvasWidth / (layer.canvasWidth || 4096);
      const scaleY = this.canvasHeight / (layer.canvasHeight || 4096);
      this.displayCtx.drawImage(
        img,
        (layer.x || 0) * scaleX,
        (layer.y || 0) * scaleY,
        (layer.w || layer.canvasWidth || 4096) * scaleX,
        (layer.h || layer.canvasHeight || 4096) * scaleY
      );
    }

    const mine = this.layers.find(l => l.sessionId === this.sessionId);
    if (mine && mine.imageData && this.undoStack.length === 0) {
      const img = new Image();
      img.onload = () => {
        this.myCtx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
        const scaleX = this.canvasWidth / (mine.canvasWidth || 4096);
        const scaleY = this.canvasHeight / (mine.canvasHeight || 4096);
        this.myCtx.drawImage(
          img,
          (mine.x || 0) * scaleX,
          (mine.y || 0) * scaleY,
          (mine.w || mine.canvasWidth || 4096) * scaleX,
          (mine.h || mine.canvasHeight || 4096) * scaleY
        );
      };
      img.src = mine.imageData;
    }
  }

  renderAdminList() {
    if (!this.isAdmin) return;
    const drawableLayers = this.layers.filter(layer => typeof layer.imageData === "string" && layer.imageData.length > 0);
    if (!drawableLayers.some(layer => layer.id === this.adminDetailId)) this.adminDetailId = null;
    if (drawableLayers.length === 0) {
      this.adminList.innerHTML = '<div class="drawboxAdminEmpty">no saved layers yet</div>';
      return;
    }
    this.adminList.innerHTML = drawableLayers.map(layer => `
      <div class="drawboxAdminCard">
        <img class="drawboxAdminThumb" src="${layer.imageData}" alt="${this.escapeHtml(layer.authorName || "anonymous")}'s layer" />
        <div class="drawboxAdminSummary">
          <strong title="${this.escapeHtml(layer.authorName || "anonymous")}">${this.escapeHtml(layer.authorName || "anonymous")}</strong>
          <span>drawing layer</span>
        </div>
        <div class="drawboxAdminActions">
          <button type="button" class="drawboxBtn" data-toggle-hide="${this.escapeHtml(layer.id)}" title="${layer.hidden ? "show layer" : "hide layer"}" aria-label="${layer.hidden ? "show layer" : "hide layer"}">
            ${layer.hidden ? ICONS.eyeOff : ICONS.eye}
          </button>
          <button type="button" class="drawboxBtn" data-show-details="${this.escapeHtml(layer.id)}" title="view person's details" aria-label="view person's details" aria-expanded="${this.adminDetailId === layer.id}">
            ${ICONS.search}
          </button>
        </div>
        ${this.adminDetailId === layer.id ? this.renderAdminDetails(layer) : ""}
      </div>
    `).join("");

    this.adminList.querySelectorAll("[data-toggle-hide]").forEach(btn => {
      btn.addEventListener("click", () => this.toggleHideLayer(btn.dataset.toggleHide));
    });
    this.adminList.querySelectorAll("[data-show-details]").forEach(btn => {
      btn.addEventListener("click", () => {
        this.adminDetailId = this.adminDetailId === btn.dataset.showDetails ? null : btn.dataset.showDetails;
        this.renderAdminList();
      });
    });
    this.adminList.querySelectorAll("[data-delete-layer]").forEach(btn => {
      btn.addEventListener("click", () => this.deleteSessionLayer(btn.dataset.deleteLayer));
    });
    this.adminList.querySelectorAll("[data-ban-layer]").forEach(btn => {
      btn.addEventListener("click", () => this.banSession(btn.dataset.banLayer));
    });
  }

  renderAdminDetails(layer) {
    const savedAt = Number(layer.createdAt);
    const savedLabel = Number.isFinite(savedAt) && savedAt > 0
      ? new Date(savedAt).toLocaleString()
      : "not available";

    return `
      <div class="drawboxAdminDetails">
        <div><span>nickname</span><strong>${this.escapeHtml(layer.authorName || "anonymous")}</strong></div>
        <div><span>session id</span><strong>${this.escapeHtml(layer.sessionId || layer.id)}</strong></div>
        <div><span>saved</span><strong>${this.escapeHtml(savedLabel)}</strong></div>
        <a class="drawboxBtn" href="${layer.imageData}" target="_blank" rel="noopener noreferrer">open layer ${ICONS.open}</a>
        <button type="button" class="drawboxBtn drawboxBtnDanger" data-delete-layer="${this.escapeHtml(layer.id)}">delete layer</button>
        <button type="button" class="drawboxBtn drawboxBtnDanger" data-ban-layer="${this.escapeHtml(layer.id)}">ban session</button>
      </div>
    `;
  }

  escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  async toggleHideLayer(sessionId) {
    if (!this.isAdmin || !this.db) return;
    const layer = this.layers.find(l => l.id === sessionId);
    const nextHidden = !(layer && layer.hidden);
    await this.firebase.setDoc(this.firebase.doc(this.db, this.collectionName, sessionId), { hidden: nextHidden }, { merge: true });
    this.setStatus(nextHidden ? "layer hidden" : "layer visible");
  }

  async banSession(sessionId) {
    if (!this.isAdmin || !this.db) return;
    const updated = Array.from(new Set([...this.bannedSessions, sessionId]));
    await this.firebase.setDoc(this.firebase.doc(this.db, `${this.collectionName}_config`, "settings"), {
      bannedSessions: updated
    }, { merge: true });
    await this.deleteSessionLayer(sessionId);
    this.setStatus(`session ${sessionId} banned`);
  }

  async deleteSessionLayer(sessionId) {
    if (!this.isAdmin || !this.db) return;
    this.setStatus(`deleting layer ${sessionId}...`);
    try {
      await this.firebase.deleteDoc(this.firebase.doc(this.db, this.collectionName, sessionId));
      if (sessionId === this.sessionId) {
        this.myCtx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
      }
      await this.refreshLayers();
      this.setStatus(`layer ${sessionId} deleted`);
    } catch (err) {
      console.error(err);
      this.setStatus("error deleting layer");
    }
  }
}

export function createDrawbox(options) {
  return new DrawboxWidget(options);
}
