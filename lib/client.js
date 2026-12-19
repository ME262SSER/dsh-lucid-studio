// Copyright (c) 2026 me262 (ME262SSER) — MIT License
// Context status dock & 4-view monitor dashboard UI/UX adapted from
// hongyanmo/agy-beautify (Copyright (c) 2026 Kaora (hongyanmo), MIT License).

window.__ModuleLoader__.load({
  id: "dsh-lucid-studio",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;

    const React = require("react");
    const { createElement: h, useEffect, useRef, useState } = React;

    const PLUGIN_ID = "dsh-lucid-studio";
    const API_BASE = "/dsh-lucid-studio/api";
    const STYLE_ID = "dsh-vt-style";
    const ROOT_ID = "dsh-vt-root";
    const MEDIA_ID = "dsh-vt-media";
    const SCRIM_ID = "dsh-vt-scrim";
    const LG_SVG_ID = "dsh-vt-lg-svg";
    const LG_SIDEBAR_FILTER_ID = "dsh-vt-lg-sidebar";
    const LG_COMPOSER_FILTER_ID = "dsh-vt-lg-composer";
    const SVG_NS = "http://www.w3.org/2000/svg";

    const DEFAULT_CONFIG = Object.freeze({
      enabled: true,
      mediaPath: "",
      dimOpacity: 0.18,
      cardOpacity: 0.20,
      bubbleOpacity: 0.24,
      sidebarOpacity: 0.20,
      composerOpacity: 0.22,
      blurPx: 8,
      borderRadiusPx: 20,
      pauseOnModal: false,
      playbackRate: 1.0,
      videoPaused: false,
      muted: true,
      volume: 0.30,
      brightness: 1.00,
      contrast: 1.00,
      saturate: 1.00,
      posX: 50,
      posY: 50,
      mediaScale: 1.00,
      rotateOnStartup: false,
      rotateIntervalMin: 0,
      rotateOrder: "sequential",
      liquidGlass: true,
      refractionStrength: 14,
      specularIntensity: 0.72,
      dockEnabled: true,
      dockCollapsed: false,
      autoCompactEnabled: false,
      autoCompactThreshold: 80,
      monitorEnabled: true,
      monitorCurrency: "cny",
    });

    const MONITOR_PANEL_ID = "dsh-vt-monitor";
    const CNY_PER_USD = 7.25;
    const POPOVER_ID = "dsh-vt-studio-pop";
    const DOCK_COLLAPSED_STORAGE_KEY = "dsh-vt-dock-collapsed";

    function readLocalDockCollapsed() {
      try {
        const v = typeof localStorage !== "undefined" ? localStorage.getItem(DOCK_COLLAPSED_STORAGE_KEY) : null;
        if (v === "1") return true;
        if (v === "0") return false;
      } catch {
        // Ignore storage access errors
      }
      return null;
    }

    function writeLocalDockCollapsed(val) {
      try {
        if (typeof localStorage !== "undefined") {
          localStorage.setItem(DOCK_COLLAPSED_STORAGE_KEY, val ? "1" : "0");
        }
      } catch {
        // Ignore storage access errors
      }
    }

    const EMPTY_MEDIA = Object.freeze({
      exists: false,
      isSupported: false,
      mediaType: "none",
      mimeType: "",
      fileName: "",
      sizeBytes: 0,
      mtimeMs: 0,
      mediaUrl: "",
      fallbackUrl: "",
    });

    function isZhLocale() {
      const lang = (document.documentElement?.lang || navigator.language || "zh-CN").toLowerCase();
      return lang.startsWith("zh");
    }

    const TEXT = {
      zh: {
        tabLabel: "动态背景",
        title: "DSH Lucid Studio",
        subtitle: "极简全画布直出风格，支持壁纸库画廊切换、画面调色构图、日夜双模与设置后方实时预览。",
        enabled: "启用动态背景",
        enabledHint: "关闭后立即恢复 DeepSeek Harness 原生默认界面，不卸载插件。",
        mediaStatus: "当前生效",
        noMedia: "尚未配置本地视频或图片",
        missingMedia: "媒体文件不存在或格式不受支持",
        videoBadge: "视频",
        imageBadge: "图片",
        localPathLabel: "本地媒体路径（高级直连，不复制到库）",
        localPathPlaceholder: "粘贴本地 .mp4 / .webm / .mov / .png / .jpg 文件绝对路径...",
        applyPath: "应用路径",
        importFile: "选择或拖拽视频 / 图片导入（可多选）",
        importing: "正在导入...",
        importingProgress: "正在导入 ({done}/{total})...",
        dropHint: "支持 .mp4 / .webm / .mov / .m4v 视频及 .png / .jpg / .webp / .gif / .avif 图片，导入后永久保存在壁纸库",
        libraryTitle: "我的壁纸库",
        libraryEmpty: "库内暂无壁纸，请从上方拖入或点击导入文件",
        libraryActive: "使用中",
        libraryDeleteTitle: "从壁纸库删除此副本",
        nextBtn: "切换下一张",
        randomBtn: "随机换一张",
        transcodeBtn: "转为轻量 1080p 30FPS",
        transcoding: "转码中...",
        transcodeUnavailable: "检测到系统未安装 ffmpeg，仅启用直接播放模式；可直接导入已压缩视频。",
        playbackSection: "视频播放与声音",
        videoPaused: "定格画面（暂停背景视频）",
        videoPausedHint: "开启后停留在当前画面，适合降低功耗或把视频当静态画面使用。",
        playbackRate: "播放倍速",
        muted: "背景视频静音",
        mutedHint: "仅当视频文件本身包含音轨时有效（经压缩移除音轨的视频仍为无声）。",
        volume: "背景音量",
        framingSection: "画面调色与构图",
        brightness: "画面亮度",
        contrast: "画面对比度",
        saturate: "画面饱和度",
        posX: "水平焦点 X",
        posY: "垂直焦点 Y",
        mediaScale: "画面缩放",
        rotationSection: "自动轮播（需壁纸库内至少 2 张）",
        rotateOnStartup: "每次启动软件自动切换壁纸",
        rotateOnStartupHint: "下次启动 DeepSeek Harness 时自动切换到库中的下一张壁纸。",
        rotateInterval: "定时自动轮播间隔",
        rotateOff: "关闭",
        rotateMinSuffix: " 分钟",
        rotateOrder: "轮播顺序",
        rotateSequential: "顺序循环",
        rotateRandom: "随机切换",
        rotateNeedTwo: "提示：当前壁纸库内不足 2 个文件，导入更多视频或图片后轮播即可生效。",
        appearanceSection: "界面透明与毛玻璃",
        dimOpacity: "画布压暗 / 柔光遮罩",
        cardOpacity: "AI 回复与步骤卡片透明度",
        bubbleOpacity: "用户消息气泡透明度",
        sidebarOpacity: "左侧导航栏磨砂透明度",
        composerOpacity: "底部输入框磨砂透明度",
        blurPx: "静态磨砂模糊强度",
        borderRadiusPx: "浮动卡片圆角",
        liquidGlassSection: "液态玻璃质感（Liquid Glass）",
        liquidGlass: "开启液态玻璃效果",
        liquidGlassHint: "启用晶透水滴质感：自然原色通透、窄边纯净透镜微折射、45° 方向性高光棱边、鼠标追光及液态玻璃按钮。",
        refractionStrength: "边缘折射弯曲强度",
        specularIntensity: "镜面高光与棱边亮度",
        pauseOnModal: "打开弹窗时暂停背景视频",
        pauseOnModalHint: "默认关闭，以便在设置界面后方实时预览动态效果。",
        resetBtn: "恢复默认外观与画面参数",
        resetDone: "已恢复默认外观与画面参数",
        savedDone: "设置已保存",
        applyFailed: "应用失败：",
        monitorNav: "监控台",
        monitorSection: "监控台与状态卡",
        dockEnabled: "显示左下角状态卡",
        dockEnabledHint: "在左侧栏底部账号上方显示上下文占比、一键压缩、输出速率与 DeepSeek 实时余额。",
        monitorEnabled: "显示左侧「监控台」入口",
        monitorEnabledHint: "在左侧导航栏加入 Token 与费用监控台，查看 14 天趋势、热力图、调用明细与工具耗时。",
        autoCompactEnabled: "自动压缩上下文",
        autoCompactEnabledHint: "当活跃会话上下文达到设定阈值后，自动等待回复空闲并静默执行 /compact。",
        autoCompactThreshold: "自动压缩阈值",
        monitorCurrency: "监控台默认货币",
        currencyCny: "人民币 ¥",
        currencyUsd: "美元 $",
        openMonitorBtn: "打开全屏监控台",
      },
      en: {
        tabLabel: "Dynamic Background",
        title: "DSH Lucid Studio",
        subtitle: "Minimalist full-canvas theme with visual gallery switcher, framing & color controls, and live preview.",
        enabled: "Enable Dynamic Background",
        enabledHint: "Disable to restore native DeepSeek Harness styling immediately without uninstalling.",
        mediaStatus: "Active Media",
        noMedia: "No local video or image configured yet",
        missingMedia: "Media file not found or unsupported format",
        videoBadge: "Video",
        imageBadge: "Image",
        localPathLabel: "Local Media Path (Direct link, without copying)",
        localPathPlaceholder: "Paste absolute path to .mp4 / .webm / .mov / .png / .jpg...",
        applyPath: "Apply Path",
        importFile: "Drop or Choose Videos / Images (Multi-select)",
        importing: "Importing...",
        importingProgress: "Importing ({done}/{total})...",
        dropHint: "Supports .mp4 / .webm / .mov / .m4v and .png / .jpg / .webp / .gif / .avif stored in your library.",
        libraryTitle: "Wallpaper Library",
        libraryEmpty: "Library is empty. Drop or choose files above to build your gallery.",
        libraryActive: "Active",
        libraryDeleteTitle: "Delete from wallpaper library",
        nextBtn: "Next Wallpaper",
        randomBtn: "Random Wallpaper",
        transcodeBtn: "Optimize 1080p 30FPS",
        transcoding: "Transcoding...",
        transcodeUnavailable: "System ffmpeg not found on PATH; direct playback is active.",
        playbackSection: "Video Playback & Audio",
        videoPaused: "Freeze Frame (Pause Video)",
        videoPausedHint: "Keep the background paused on the current frame.",
        playbackRate: "Playback Speed",
        muted: "Mute Video Audio",
        mutedHint: "Applies only to videos containing an audio track (audio-stripped encodes stay silent).",
        volume: "Audio Volume",
        framingSection: "Color Grading & Framing",
        brightness: "Brightness",
        contrast: "Contrast",
        saturate: "Saturation",
        posX: "Horizontal Focus X",
        posY: "Vertical Focus Y",
        mediaScale: "Zoom Scale",
        rotationSection: "Auto Rotation (Requires 2+ Library Items)",
        rotateOnStartup: "Rotate Wallpaper on App Startup",
        rotateOnStartupHint: "Automatically switch to another library wallpaper each time DSH launches.",
        rotateInterval: "Timed Rotation Interval",
        rotateOff: "Off",
        rotateMinSuffix: " min",
        rotateOrder: "Rotation Order",
        rotateSequential: "Sequential",
        rotateRandom: "Random",
        rotateNeedTwo: "Tip: Add at least 2 wallpapers to your library for auto-rotation to take effect.",
        appearanceSection: "Glass & Surface Opacity",
        dimOpacity: "Canvas Scrim Opacity",
        cardOpacity: "AI Reply & Step Card Opacity",
        bubbleOpacity: "User Bubble Opacity",
        sidebarOpacity: "Sidebar Frosted Opacity",
        composerOpacity: "Composer Frosted Opacity",
        blurPx: "Static Frosted Blur Radius",
        borderRadiusPx: "Card Corner Radius",
        liquidGlassSection: "Liquid Glass Optics",
        liquidGlass: "Enable Liquid Glass",
        liquidGlassHint: "Enable iOS-style Liquid Glass optics: natural color clarity, pure narrow-bezel lens refraction, 45° specular rims, pointer glint, and glass controls.",
        refractionStrength: "Edge Refraction Strength",
        specularIntensity: "Specular Highlight Intensity",
        pauseOnModal: "Pause Video While Modals Are Open",
        pauseOnModalHint: "Off by default so you can preview changes live behind Settings.",
        resetBtn: "Reset Appearance & Media Defaults",
        resetDone: "Appearance & media defaults restored",
        savedDone: "Settings saved",
        applyFailed: "Action failed: ",
        monitorNav: "Monitor",
        monitorSection: "Monitor & Status Dock",
        dockEnabled: "Show Bottom-Left Status Dock",
        dockEnabledHint: "Show context occupancy, one-click /compact, decode speed, and DeepSeek balance above Account.",
        monitorEnabled: "Show Monitor Entry in Sidebar",
        monitorEnabledHint: "Add Token & Cost Monitor to sidebar navigation for 14-day trends, heatmap, logs, and tool timings.",
        autoCompactEnabled: "Auto-Compact Context",
        autoCompactEnabledHint: "Silently trigger /compact once idle after the active session hits the threshold.",
        autoCompactThreshold: "Auto-Compact Threshold",
        monitorCurrency: "Monitor Default Currency",
        currencyCny: "CNY ¥",
        currencyUsd: "USD $",
        openMonitorBtn: "Open Full-Screen Monitor",
      },
    };

    function t(key) {
      const dict = isZhLocale() ? TEXT.zh : TEXT.en;
      return dict[key] || TEXT.en[key] || key;
    }

    function formatBytes(bytes) {
      const n = Number(bytes) || 0;
      if (n <= 0) return "0 B";
      if (n < 1024) return n + " B";
      if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
      return (n / (1024 * 1024)).toFixed(2) + " MB";
    }

    const initialLocalFold = readLocalDockCollapsed();
    const store = {
      config: { ...DEFAULT_CONFIG, ...(initialLocalFold !== null ? { dockCollapsed: initialLocalFold } : {}) },
      media: { ...EMPTY_MEDIA },
      library: [],
      ffmpegAvailable: false,
      loaded: false,
      busy: false,
      notice: "",
      error: "",
      telemetry: null,
      telemetryError: "",
      telemetryErrorCode: 0,
      activeSessionId: "",
      liveSession: null,
      accountBalance: null,
      compactState: { running: false, message: "", isError: false },
      activePanelId: null,
      listeners: new Set(),
    };

    function emitStore() {
      for (const listener of store.listeners) {
        try {
          listener();
        } catch {
          // Ignore listener error
        }
      }
    }

    function subscribeStore(listener) {
      store.listeners.add(listener);
      return () => store.listeners.delete(listener);
    }

    const THEME_CSS = `
/* ===== dsh-lucid-studio core layout & light/dark contrast rules ===== */
html[data-dsh-lucid-studio="on"],
html[data-dsh-lucid-studio="on"][data-windows-titlebar] {
  --dsw-alias-bg-base: transparent !important;
  --dsw-mask-blur: none !important;
  --dsw-menu-backdrop-filter: none !important;
  background: transparent !important;
  background-color: transparent !important;
}

html[data-dsh-lucid-studio="on"] body[data-ds-dark-theme] {
  --dsh-vt-scrim-bg: rgba(8, 12, 18, var(--dsh-vt-dim, 0.18));
  --dsh-vt-card-bg: rgba(20, 26, 34, var(--dsh-vt-card-alpha, 0.20));
  --dsh-vt-card-border: 1px solid rgba(255, 255, 255, 0.08);
  --dsh-vt-card-shadow: 0 6px 24px rgba(0, 0, 0, 0.14);
  --dsh-vt-bubble-bg: rgba(28, 38, 52, var(--dsh-vt-bubble-alpha, 0.24));
  --dsh-vt-bubble-border: 1px solid rgba(255, 255, 255, 0.11);
  --dsh-vt-sidebar-bg: rgba(20, 26, 34, var(--dsh-vt-sidebar-alpha, 0.20));
  --dsh-vt-sidebar-border: rgba(255, 255, 255, 0.09);
  --dsh-vt-sidebar-shadow: 0 4px 10px rgba(0, 0, 0, 0.16), 0 1px 3px rgba(0, 0, 0, 0.12);
  --dsh-vt-composer-bg: rgba(22, 28, 36, var(--dsh-vt-composer-alpha, 0.22));
  --dsh-vt-composer-border: 1px solid rgba(255, 255, 255, 0.12);
  --dsh-vt-lg-sidebar-fill: rgba(16, 22, 30, calc(var(--dsh-vt-sidebar-alpha, 0.20) * 0.56));
  --dsh-vt-lg-composer-fill: rgba(16, 22, 30, calc(var(--dsh-vt-composer-alpha, 0.22) * 0.56));
  --dsh-vt-lg-bevel-dark: rgba(0, 0, 0, 0.24);
  --dsh-vt-lg-rim-side: rgba(255, 255, 255, 0.05);
  --dsh-vt-lg-btn-bg: linear-gradient(155deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.06) 55%, rgba(255, 255, 255, 0.09) 100%);
  --dsh-vt-lg-btn-hover: linear-gradient(155deg, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.11) 60%, rgba(255, 255, 255, 0.15) 100%);
  --dsh-vt-lg-btn-border: rgba(255, 255, 255, 0.24);
  --dsh-vt-lg-btn-hi: rgba(255, 255, 255, 0.42);
  --dsh-vt-dock-bg: rgba(20, 22, 28, 0.96);
  --dsh-vt-term-bg: #11151d;
  --dsh-vt-code-bg: #141821;
  --dsh-vt-code-banner: #1b212d;
  --dsw-alias-bg-mask-1: rgba(0, 0, 0, 0.24);
  --dsw-menu-backdrop-filter: none !important;
  --dsw-menu-surface-fill: rgba(24, 27, 34, 0.96);
  --dsw-specific-menu: rgba(24, 27, 34, 0.96);
  --dsw-alias-menu-group-header-fill: rgba(24, 27, 34, 0.96);
}

html[data-dsh-lucid-studio="on"] body:not([data-ds-dark-theme]) {
  --dsh-vt-scrim-bg: rgba(244, 247, 252, var(--dsh-vt-light-dim, 0.15));
  --dsh-vt-card-bg: rgba(255, 255, 255, var(--dsh-vt-light-card, 0.28));
  --dsh-vt-card-border: 1px solid rgba(15, 23, 42, 0.07);
  --dsh-vt-card-shadow: 0 4px 18px rgba(15, 23, 42, 0.06);
  --dsh-vt-bubble-bg: rgba(255, 255, 255, var(--dsh-vt-light-bubble, 0.34));
  --dsh-vt-bubble-border: 1px solid rgba(15, 23, 42, 0.09);
  --dsh-vt-sidebar-bg: rgba(252, 253, 255, var(--dsh-vt-light-sidebar, 0.28));
  --dsh-vt-sidebar-border: rgba(15, 23, 42, 0.07);
  --dsh-vt-sidebar-shadow: 0 4px 10px rgba(15, 23, 42, 0.08), 0 1px 3px rgba(15, 23, 42, 0.05);
  --dsh-vt-composer-bg: rgba(255, 255, 255, var(--dsh-vt-light-composer, 0.32));
  --dsh-vt-composer-border: 1px solid rgba(15, 23, 42, 0.10);
  --dsh-vt-lg-sidebar-fill: rgba(255, 255, 255, calc(var(--dsh-vt-light-sidebar, 0.28) * 0.72));
  --dsh-vt-lg-composer-fill: rgba(255, 255, 255, calc(var(--dsh-vt-light-composer, 0.32) * 0.72));
  --dsh-vt-lg-bevel-dark: rgba(15, 23, 42, 0.08);
  --dsh-vt-lg-rim-side: rgba(15, 23, 42, 0.08);
  --dsh-vt-lg-btn-bg: linear-gradient(155deg, rgba(255, 255, 255, 0.76) 0%, rgba(255, 255, 255, 0.46) 60%, rgba(255, 255, 255, 0.58) 100%);
  --dsh-vt-lg-btn-hover: linear-gradient(155deg, rgba(255, 255, 255, 0.90) 0%, rgba(255, 255, 255, 0.62) 60%, rgba(255, 255, 255, 0.74) 100%);
  --dsh-vt-lg-btn-border: rgba(255, 255, 255, 0.72);
  --dsh-vt-lg-btn-hi: rgba(255, 255, 255, 0.92);
  --dsh-vt-dock-bg: rgba(250, 251, 253, 0.97);
  --dsh-vt-term-bg: #f8fafc;
  --dsh-vt-code-bg: #f6f8fa;
  --dsh-vt-code-banner: #eef2f6;
  --dsw-alias-bg-mask-1: rgba(0, 0, 0, 0.22);
  --dsw-menu-backdrop-filter: none !important;
  --dsw-menu-surface-fill: rgba(255, 255, 255, 0.97);
  --dsw-specific-menu: rgba(255, 255, 255, 0.97);
  --dsw-alias-menu-group-header-fill: rgba(255, 255, 255, 0.97);
}

/* Background media mount */
#${ROOT_ID} {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  display: none;
}

html[data-dsh-lucid-studio="on"] #${ROOT_ID} {
  display: block;
}

#${ROOT_ID} #${MEDIA_ID} {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: var(--dsh-vt-pos-x, 50%) var(--dsh-vt-pos-y, 50%);
  filter: var(--dsh-vt-media-filter, none);
  display: block;
  transform: translateZ(0) scale(var(--dsh-vt-scale, 1));
  transform-origin: var(--dsh-vt-pos-x, 50%) var(--dsh-vt-pos-y, 50%);
}

#${ROOT_ID} #${SCRIM_ID} {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: var(--dsh-vt-scrim-bg, rgba(8, 12, 18, 0.30));
  transition: background-color 160ms ease;
}

/* Transparent root & frame shells */
html[data-dsh-lucid-studio="on"] body,
html[data-dsh-lucid-studio="on"] #root,
html[data-dsh-lucid-studio="on"] #app {
  background: transparent !important;
  background-color: transparent !important;
}

/* Windows native titleBarOverlay probe (preload-app.cjs):
   Make the top-right caption buttons (— ❐ ✕) backdrop 100% transparent
   and match their glyph brightness to the soft secondary top-bar controls */
html[data-dsh-lucid-studio="on"] body > span[style*="--dsw-specific-sidebar-fill"] {
  --dsw-specific-sidebar-fill: transparent !important;
  background-color: transparent !important;
  color: var(--dsw-alias-label-secondary) !important;
}

html[data-dsh-lucid-studio="on"] [class*="_frame"] {
  position: relative;
  z-index: 1;
  --dsw-specific-sidebar-fill: transparent !important;
  --dsw-alias-bg-base: transparent !important;
  background: transparent !important;
  background-color: transparent !important;
}

html[data-dsh-lucid-studio="on"] [class*="_frame"]::before,
html[data-dsh-lucid-studio="on"] [class*="_centerCol"] {
  background: transparent !important;
  background-color: transparent !important;
}

/* Main chat canvas stays clean full-bleed (no big backdrop box) */
html[data-dsh-lucid-studio="on"] [data-phase],
html[data-dsh-lucid-studio="on"] [data-phase] > [class*="_header"],
html[data-dsh-lucid-studio="on"] [data-chat-flow] {
  background: transparent !important;
  background-color: transparent !important;
}

html[data-dsh-lucid-studio="on"] [data-phase] > [class*="_header"] {
  border-bottom-color: transparent !important;
  box-shadow: none !important;
}

/* Left sidebar: 4-sided floating rounded frosted card on ::before leaf pseudo-element
   so _sidebarCol never becomes a containing block for position:fixed Windows titlebar
   controls (.toggle at left:12px and .collapsed .newSession at left:48px) */
html[data-dsh-lucid-studio="on"] [class*="_frame"]:not([data-sidebar-drawer]) > [class*="_sidebarCol"] {
  position: relative;
}

html[data-dsh-lucid-studio="on"] [class*="_sidebarCol"] {
  background: transparent !important;
  background-color: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  border-right: none !important;
}

html[data-dsh-lucid-studio="on"] [class*="_sidebarCol"]::before {
  content: "";
  position: absolute;
  inset: 6px 10px 12px 8px;
  z-index: 0;
  pointer-events: none;
  border-radius: var(--dsh-vt-radius, 20px);
  background: var(--dsh-vt-sidebar-bg);
  border: 1px solid var(--dsh-vt-sidebar-border);
  box-shadow: var(--dsh-vt-sidebar-shadow);
  backdrop-filter: blur(var(--dsh-vt-blur, 8px)) saturate(118%);
  -webkit-backdrop-filter: blur(var(--dsh-vt-blur, 8px)) saturate(118%);
}

html[data-dsh-lucid-studio="on"]:not([data-windows-titlebar]) [data-sidebar-collapsed] > [class*="_sidebarCol"]::before {
  inset: 6px 4px 12px 4px;
}

html[data-dsh-lucid-studio="on"][data-windows-titlebar] [data-sidebar-collapsed] > [class*="_sidebarCol"]::before {
  display: none;
}

html[data-dsh-lucid-studio="on"] [class*="_sidebarCol"] > div:not([data-slot]),
html[data-dsh-lucid-studio="on"] [class*="_sidebarCol"] > [data-slot="sidebar"] > div {
  position: relative;
  z-index: 1;
  --dsw-specific-sidebar-fill: transparent !important;
  background: transparent !important;
  background-color: transparent !important;
}

html[data-dsh-lucid-studio="on"] [class*="_frame"]:not([data-sidebar-collapsed]) > [class*="_sidebarCol"] > div:not([data-slot]),
html[data-dsh-lucid-studio="on"] [class*="_frame"]:not([data-sidebar-collapsed]) > [class*="_sidebarCol"] > [data-slot="sidebar"] > div {
  padding: 12px 16px 18px 14px !important;
}

/* Bottom composer bar: static frosted glass */
html[data-dsh-lucid-studio="on"] [class*="_composerSeat"] [class*="_card"] {
  --dsw-specific-input-major: transparent !important;
  background: var(--dsh-vt-composer-bg) !important;
  backdrop-filter: blur(var(--dsh-vt-blur, 8px)) saturate(120%) !important;
  -webkit-backdrop-filter: blur(var(--dsh-vt-blur, 8px)) saturate(120%) !important;
  border: var(--dsh-vt-composer-border) !important;
  border-radius: var(--dsh-vt-radius, 20px) !important;
  box-shadow: var(--dsh-vt-card-shadow) !important;
}

/* Hide 0.3.0-rc.3 no-workspace dashed trigger border overlay */
html[data-dsh-lucid-studio="on"] [class*="_composerSeat"] [class*="_cardWorkspaceTrigger"]::after {
  content: none !important;
  border: none !important;
  display: none !important;
}

/* Floating translucent cards inside scrolling chat flow (NO backdrop-filter -> zero flicker) */
html[data-dsh-lucid-studio="on"] [data-chat-flow] [class*="_userRow"] [class*="_bubble"],
html[data-dsh-lucid-studio="on"] [data-chat-flow] [class*="_userRow"] [data-time-hover-root] > div:first-of-type {
  --dsw-specific-bubble: transparent !important;
  background: var(--dsh-vt-bubble-bg) !important;
  border: var(--dsh-vt-bubble-border) !important;
  box-shadow: var(--dsh-vt-card-shadow) !important;
  border-radius: var(--dsh-vt-radius, 18px) !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

html[data-dsh-lucid-studio="on"] [data-chat-flow] [data-chat-flow-kind="assistant-step"]:not([data-chat-group-part="reasoning"]):not([data-turn-process-hidden]) > [class*="_root"] {
  background: var(--dsh-vt-card-bg) !important;
  border: var(--dsh-vt-card-border) !important;
  box-shadow: var(--dsh-vt-card-shadow) !important;
  border-radius: var(--dsh-vt-radius, 18px) !important;
  padding: 14px 18px !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

html[data-dsh-lucid-studio="on"] [data-chat-flow] [data-chat-flow-kind="turn-process"],
html[data-dsh-lucid-studio="on"] [data-chat-flow] [data-turn-process-member]:not([data-turn-process-hidden]):not([data-chat-flow-kind="assistant-step"]) {
  --dsw-alias-turn-trigger-bg: var(--dsh-vt-card-bg) !important;
  background: var(--dsh-vt-card-bg) !important;
  border: var(--dsh-vt-card-border) !important;
  box-shadow: var(--dsh-vt-card-shadow) !important;
  border-radius: calc(var(--dsh-vt-radius, 18px) - 4px) !important;
  padding: 8px 12px !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

/* Liquid Glass (iOS 26 / macOS Tahoe optics): natural color clarity, directional 45° masked
   specular rim, pure narrow-bezel lens refraction, pointer glint, and unified glass controls */
html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_sidebarCol"]::before {
  background-color: var(--dsh-vt-lg-sidebar-fill);
  background-image:
    radial-gradient(
      300px circle at var(--dsh-vt-mx, -300px) var(--dsh-vt-my, -300px),
      rgba(255, 255, 255, calc(var(--dsh-vt-lg-sheen, 0.14) * var(--dsh-vt-lg-hover, 0))),
      transparent 65%
    ),
    linear-gradient(
      152deg,
      rgba(255, 255, 255, var(--dsh-vt-lg-sheen, 0.14)) 0%,
      rgba(255, 255, 255, calc(var(--dsh-vt-lg-sheen, 0.14) * 0.24)) 24%,
      transparent 54%,
      rgba(255, 255, 255, calc(var(--dsh-vt-lg-sheen, 0.14) * 0.20)) 100%
    );
  border: none;
  box-shadow:
    inset 0 1.5px 1px -0.5px rgba(255, 255, 255, var(--dsh-vt-lg-bevel-top, 0.48)),
    inset 0 12px 24px -14px rgba(255, 255, 255, var(--dsh-vt-lg-glow, 0.18)),
    inset 0 -10px 20px -12px var(--dsh-vt-lg-bevel-dark, rgba(0, 0, 0, 0.24)),
    inset 0 -1px 1px 0 rgba(255, 255, 255, calc(var(--dsh-vt-lg-bevel-top, 0.48) * 0.34)),
    var(--dsh-vt-sidebar-shadow);
  backdrop-filter: blur(var(--dsh-vt-lg-blur, 2.4px)) saturate(105%) brightness(1.03);
  -webkit-backdrop-filter: blur(var(--dsh-vt-lg-blur, 2.4px)) saturate(105%) brightness(1.03);
}

html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"][data-dsh-liquid-refract="on"] [class*="_sidebarCol"]::before {
  backdrop-filter: blur(var(--dsh-vt-lg-blur, 2.4px)) url(#${LG_SIDEBAR_FILTER_ID}) saturate(105%) brightness(1.03);
  -webkit-backdrop-filter: blur(var(--dsh-vt-lg-blur, 2.4px)) url(#${LG_SIDEBAR_FILTER_ID}) saturate(105%) brightness(1.03);
}

html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_sidebarCol"]::after {
  content: "";
  position: absolute;
  inset: 6px 10px 12px 8px;
  z-index: 2;
  pointer-events: none;
  border-radius: var(--dsh-vt-radius, 20px);
  padding: 1.25px;
  background:
    radial-gradient(
      220px circle at var(--dsh-vt-mx, -220px) var(--dsh-vt-my, -220px),
      rgba(255, 255, 255, calc(var(--dsh-vt-lg-hi, 0.62) * var(--dsh-vt-lg-hover, 0))),
      transparent 72%
    ),
    linear-gradient(
      135deg,
      rgba(255, 255, 255, var(--dsh-vt-lg-rim-hi, 0.78)) 0%,
      rgba(255, 255, 255, var(--dsh-vt-lg-rim-mid, 0.24)) 18%,
      var(--dsh-vt-lg-rim-side, rgba(255, 255, 255, 0.05)) 48%,
      var(--dsh-vt-lg-rim-side, rgba(255, 255, 255, 0.05)) 68%,
      rgba(255, 255, 255, var(--dsh-vt-lg-rim-bot, 0.38)) 100%
    );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
}

html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"]:not([data-windows-titlebar]) [data-sidebar-collapsed] > [class*="_sidebarCol"]::after {
  inset: 6px 4px 12px 4px;
}

html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"][data-windows-titlebar] [data-sidebar-collapsed] > [class*="_sidebarCol"]::after {
  display: none;
}

html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_composerSeat"] [class*="_card"] {
  position: relative;
  background-color: var(--dsh-vt-lg-composer-fill) !important;
  background-image:
    radial-gradient(
      300px circle at var(--dsh-vt-mx, -300px) var(--dsh-vt-my, -300px),
      rgba(255, 255, 255, calc(var(--dsh-vt-lg-sheen, 0.14) * var(--dsh-vt-lg-hover, 0))),
      transparent 65%
    ),
    linear-gradient(
      152deg,
      rgba(255, 255, 255, var(--dsh-vt-lg-sheen, 0.14)) 0%,
      rgba(255, 255, 255, calc(var(--dsh-vt-lg-sheen, 0.14) * 0.24)) 24%,
      transparent 54%,
      rgba(255, 255, 255, calc(var(--dsh-vt-lg-sheen, 0.14) * 0.20)) 100%
    ) !important;
  border: none !important;
  box-shadow:
    inset 0 1.5px 1px -0.5px rgba(255, 255, 255, var(--dsh-vt-lg-bevel-top, 0.48)),
    inset 0 12px 24px -14px rgba(255, 255, 255, var(--dsh-vt-lg-glow, 0.18)),
    inset 0 -10px 20px -12px var(--dsh-vt-lg-bevel-dark, rgba(0, 0, 0, 0.24)),
    inset 0 -1px 1px 0 rgba(255, 255, 255, calc(var(--dsh-vt-lg-bevel-top, 0.48) * 0.34)),
    0 10px 30px rgba(0, 0, 0, 0.18) !important;
  backdrop-filter: blur(var(--dsh-vt-lg-blur, 2.4px)) saturate(105%) brightness(1.03) !important;
  -webkit-backdrop-filter: blur(var(--dsh-vt-lg-blur, 2.4px)) saturate(105%) brightness(1.03) !important;
}

html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"][data-dsh-liquid-refract="on"] [class*="_composerSeat"] [class*="_card"] {
  backdrop-filter: blur(var(--dsh-vt-lg-blur, 2.4px)) url(#${LG_COMPOSER_FILTER_ID}) saturate(105%) brightness(1.03) !important;
  -webkit-backdrop-filter: blur(var(--dsh-vt-lg-blur, 2.4px)) url(#${LG_COMPOSER_FILTER_ID}) saturate(105%) brightness(1.03) !important;
}

html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_composerSeat"] [class*="_card"]::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  border-radius: inherit;
  padding: 1.25px;
  background:
    radial-gradient(
      220px circle at var(--dsh-vt-mx, -220px) var(--dsh-vt-my, -220px),
      rgba(255, 255, 255, calc(var(--dsh-vt-lg-hi, 0.62) * var(--dsh-vt-lg-hover, 0))),
      transparent 72%
    ),
    linear-gradient(
      135deg,
      rgba(255, 255, 255, var(--dsh-vt-lg-rim-hi, 0.78)) 0%,
      rgba(255, 255, 255, var(--dsh-vt-lg-rim-mid, 0.24)) 18%,
      var(--dsh-vt-lg-rim-side, rgba(255, 255, 255, 0.05)) 48%,
      var(--dsh-vt-lg-rim-side, rgba(255, 255, 255, 0.05)) 68%,
      rgba(255, 255, 255, var(--dsh-vt-lg-rim-bot, 0.38)) 100%
    );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
}

/* Unified Liquid Glass controls inside sidebar & composer (exact button selectors to prevent nesting) */
html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_frame"]:not([data-sidebar-collapsed]) [class*="_sidebarCol"] button[class$="_newSession"],
html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_frame"]:not([data-sidebar-collapsed]) [class*="_sidebarCol"] button[class*="_newSession "] {
  background: var(--dsh-vt-lg-btn-bg) !important;
  border: 1px solid var(--dsh-vt-lg-btn-border) !important;
  border-radius: calc(var(--dsh-vt-radius, 20px) - 6px) !important;
  box-shadow:
    inset 0 1px 0.5px 0 var(--dsh-vt-lg-btn-hi),
    inset 0 -1px 0 0 var(--dsh-vt-lg-bevel-dark),
    0 2px 8px rgba(0, 0, 0, 0.10) !important;
}

html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_composerSeat"] [class*="_card"] button[class$="_add"],
html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_composerSeat"] [class*="_card"] button[class*="_add "],
html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_composerSeat"] [class*="_card"] button[class$="_roundButton"],
html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_composerSeat"] [class*="_card"] button[class*="_roundButton "] {
  background: var(--dsh-vt-lg-btn-bg) !important;
  border: 1px solid var(--dsh-vt-lg-btn-border) !important;
  box-shadow:
    inset 0 1px 0.5px 0 var(--dsh-vt-lg-btn-hi),
    0 2px 6px rgba(0, 0, 0, 0.10) !important;
}

html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_composerSeat"] [class*="_card"] button[class$="_primary"],
html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_composerSeat"] [class*="_card"] button[class*="_primary "] {
  background: linear-gradient(145deg, rgba(84, 146, 255, 0.94) 0%, rgba(37, 99, 235, 0.82) 100%) !important;
  border: 1px solid rgba(255, 255, 255, 0.38) !important;
  box-shadow:
    inset 0 1.5px 1px 0 rgba(255, 255, 255, 0.55),
    0 2px 10px rgba(37, 99, 235, 0.28) !important;
}

@media (hover: hover) {
  html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_frame"]:not([data-sidebar-collapsed]) [class*="_sidebarCol"] button[class$="_newSession"]:not(:disabled):hover,
  html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_frame"]:not([data-sidebar-collapsed]) [class*="_sidebarCol"] button[class*="_newSession "]:not(:disabled):hover {
    background: var(--dsh-vt-lg-btn-hover) !important;
    box-shadow:
      inset 0 1.5px 1px 0 var(--dsh-vt-lg-btn-hi),
      0 4px 12px rgba(0, 0, 0, 0.14) !important;
  }

  html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_composerSeat"] [class*="_card"] button[class$="_add"]:not(:disabled):hover,
  html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_composerSeat"] [class*="_card"] button[class*="_add "]:not(:disabled):hover,
  html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_composerSeat"] [class*="_card"] button[class$="_roundButton"]:not(:disabled):hover,
  html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_composerSeat"] [class*="_card"] button[class*="_roundButton "]:not(:disabled):hover {
    background: var(--dsh-vt-lg-btn-hover) !important;
  }

  html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_composerSeat"] [class*="_card"] button[class$="_primary"]:not(:disabled):hover,
  html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_composerSeat"] [class*="_card"] button[class*="_primary "]:not(:disabled):hover {
    background: linear-gradient(145deg, rgba(102, 160, 255, 0.98) 0%, rgba(48, 114, 246, 0.90) 100%) !important;
  }
}

html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [data-chat-flow] [class*="_userRow"] [class*="_bubble"],
html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [data-chat-flow] [class*="_userRow"] [data-time-hover-root] > div:first-of-type,
html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [data-chat-flow] [data-chat-flow-kind="assistant-step"]:not([data-chat-group-part="reasoning"]):not([data-turn-process-hidden]) > [class*="_root"],
html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [data-chat-flow] [data-chat-flow-kind="turn-process"],
html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [data-chat-flow] [data-turn-process-member]:not([data-turn-process-hidden]):not([data-chat-flow-kind="assistant-step"]) {
  border: 1px solid rgba(255, 255, 255, calc(var(--dsh-vt-lg-rim-mid, 0.24) * 0.95)) !important;
  background-image: linear-gradient(
    148deg,
    rgba(255, 255, 255, calc(var(--dsh-vt-lg-sheen, 0.14) * 0.78)) 0%,
    rgba(255, 255, 255, calc(var(--dsh-vt-lg-sheen, 0.14) * 0.16)) 34%,
    transparent 62%,
    rgba(255, 255, 255, calc(var(--dsh-vt-lg-sheen, 0.14) * 0.22)) 100%
  ) !important;
  box-shadow:
    inset 0 1.5px 1px -0.5px rgba(255, 255, 255, calc(var(--dsh-vt-lg-bevel-top, 0.48) * 0.85)),
    inset 1px 0 0 0 rgba(255, 255, 255, calc(var(--dsh-vt-lg-rim-mid, 0.24) * 0.85)),
    inset 0 10px 20px -14px rgba(255, 255, 255, calc(var(--dsh-vt-lg-glow, 0.18) * 0.85)),
    inset 0 -1px 0 0 rgba(255, 255, 255, 0.10),
    var(--dsh-vt-card-shadow) !important;
}

html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_sidebarCol"] button:not([data-sidebar-toggle]),
html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_sidebarCol"] [role="button"],
html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_composerSeat"] [class*="_card"] button {
  transition: background-color 160ms ease, box-shadow 160ms ease, transform 140ms ease;
}

@media (hover: hover) {
  html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_sidebarCol"] button:not([data-sidebar-toggle]):not([class$="_newSession"]):not([class*="_newSession "]):not([class^="dsh-vt-"]):not(:disabled):hover,
  html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_sidebarCol"] [role="button"]:not([class$="_newSession"]):not([class*="_newSession "]):not([class^="dsh-vt-"]):hover,
  html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_composerSeat"] [class*="_card"] button:not([class$="_add"]):not([class*="_add "]):not([class$="_roundButton"]):not([class*="_roundButton "]):not([class$="_primary"]):not([class*="_primary "]):not(:disabled):hover {
    background-color: rgba(255, 255, 255, calc(var(--dsh-vt-lg-sheen, 0.14) * 0.75)) !important;
    box-shadow:
      inset 0 1px 0 0 rgba(255, 255, 255, calc(var(--dsh-vt-lg-bevel-top, 0.48) * 0.60)),
      0 2px 10px rgba(0, 0, 0, 0.08);
  }
}

html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_sidebarCol"] button:not([data-sidebar-toggle]):not(:disabled):active,
html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_sidebarCol"] [role="button"]:active,
html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_composerSeat"] [class*="_card"] button:not(:disabled):active {
  transform: scale(0.985);
}

/* Anti-flicker solid opaque quarantines */
html[data-dsh-lucid-studio="on"] [data-dockkit-host] {
  background: var(--dsh-vt-dock-bg) !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

html[data-dsh-lucid-studio="on"] [data-chat-flow] pre {
  --dsw-alias-markdown-code-block: var(--dsh-vt-code-bg) !important;
  background: var(--dsh-vt-code-bg) !important;
  backdrop-filter: none !important;
}

html[data-dsh-lucid-studio="on"] [data-chat-flow] [data-code-block-banner] {
  --dsw-alias-markdown-code-block-banner: var(--dsh-vt-code-banner) !important;
  background: var(--dsh-vt-code-banner) !important;
  backdrop-filter: none !important;
}

html[data-dsh-lucid-studio="on"] .xterm,
html[data-dsh-lucid-studio="on"] .xterm-viewport,
html[data-dsh-lucid-studio="on"] [class*="terminal"] {
  background-color: var(--dsh-vt-term-bg) !important;
  backdrop-filter: none !important;
}

html[data-dsh-lucid-studio="on"] [class*="PluginManagerPage"],
html[data-dsh-lucid-studio="on"] [class*="TaskManagerPage"] {
  background: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

/* Non-chat global panels (Plugins / Scheduled Tasks): unified Liquid Glass */
html[data-dsh-lucid-studio="on"] [class*="_mainPanel"][data-global-panel]:not(:has(.dsh-vt-mon)) {
  position: relative;
  margin: 6px 10px 12px 0;
  border-radius: var(--dsh-vt-radius, 20px);
  clip-path: inset(0 round var(--dsh-vt-radius, 20px));
  background: var(--dsh-vt-sidebar-bg) !important;
  border: 1px solid var(--dsh-vt-sidebar-border) !important;
  box-shadow: var(--dsh-vt-sidebar-shadow) !important;
  backdrop-filter: blur(var(--dsh-vt-blur, 8px)) saturate(118%) !important;
  -webkit-backdrop-filter: blur(var(--dsh-vt-blur, 8px)) saturate(118%) !important;
  overflow: hidden;
}

html[data-dsh-lucid-studio="on"] body[data-ds-dark-theme] [class*="_mainPanel"][data-global-panel]:not(:has(.dsh-vt-mon)) {
  --dsw-alias-bg-base: transparent;
  --dsw-specific-sidebar-fill: transparent;
  --dsw-alias-bg-layer-1: rgba(255, 255, 255, 0.045);
  --dsw-alias-bg-layer-2: rgba(255, 255, 255, 0.055);
  --dsw-alias-bg-layer-3: rgba(255, 255, 255, 0.09);
  --dsw-alias-settings-card-fill: rgba(255, 255, 255, 0.045);
}

html[data-dsh-lucid-studio="on"] body:not([data-ds-dark-theme]) [class*="_mainPanel"][data-global-panel]:not(:has(.dsh-vt-mon)) {
  --dsw-alias-bg-base: transparent;
  --dsw-specific-sidebar-fill: transparent;
  --dsw-alias-bg-layer-1: rgba(255, 255, 255, 0.42);
  --dsw-alias-bg-layer-2: rgba(255, 255, 255, 0.48);
  --dsw-alias-bg-layer-3: rgba(255, 255, 255, 0.62);
  --dsw-alias-settings-card-fill: rgba(255, 255, 255, 0.42);
}

html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_mainPanel"][data-global-panel]:not(:has(.dsh-vt-mon)) {
  background-color: var(--dsh-vt-lg-sidebar-fill) !important;
  background-image:
    radial-gradient(
      320px circle at var(--dsh-vt-mx, -320px) var(--dsh-vt-my, -320px),
      rgba(255, 255, 255, calc(var(--dsh-vt-lg-sheen, 0.14) * var(--dsh-vt-lg-hover, 0))),
      transparent 65%
    ),
    linear-gradient(
      152deg,
      rgba(255, 255, 255, var(--dsh-vt-lg-sheen, 0.14)) 0%,
      rgba(255, 255, 255, calc(var(--dsh-vt-lg-sheen, 0.14) * 0.24)) 24%,
      transparent 54%,
      rgba(255, 255, 255, calc(var(--dsh-vt-lg-sheen, 0.14) * 0.20)) 100%
    ) !important;
  border: none !important;
  box-shadow:
    inset 0 1.5px 1px -0.5px rgba(255, 255, 255, var(--dsh-vt-lg-bevel-top, 0.48)),
    inset 0 12px 24px -14px rgba(255, 255, 255, var(--dsh-vt-lg-glow, 0.18)),
    inset 0 -10px 20px -12px var(--dsh-vt-lg-bevel-dark, rgba(0, 0, 0, 0.24)),
    inset 0 -1px 1px 0 rgba(255, 255, 255, calc(var(--dsh-vt-lg-bevel-top, 0.48) * 0.34)),
    var(--dsh-vt-sidebar-shadow) !important;
  backdrop-filter: blur(var(--dsh-vt-lg-blur, 2.4px)) saturate(105%) brightness(1.03) !important;
  -webkit-backdrop-filter: blur(var(--dsh-vt-lg-blur, 2.4px)) saturate(105%) brightness(1.03) !important;
}

html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [class*="_mainPanel"][data-global-panel]:not(:has(.dsh-vt-mon))::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 45;
  pointer-events: none;
  border-radius: inherit;
  padding: 1.25px;
  background:
    radial-gradient(
      240px circle at var(--dsh-vt-mx, -240px) var(--dsh-vt-my, -240px),
      rgba(255, 255, 255, calc(var(--dsh-vt-lg-hi, 0.62) * var(--dsh-vt-lg-hover, 0))),
      transparent 72%
    ),
    linear-gradient(
      135deg,
      rgba(255, 255, 255, var(--dsh-vt-lg-rim-hi, 0.78)) 0%,
      rgba(255, 255, 255, var(--dsh-vt-lg-rim-mid, 0.24)) 18%,
      var(--dsh-vt-lg-rim-side, rgba(255, 255, 255, 0.05)) 48%,
      var(--dsh-vt-lg-rim-side, rgba(255, 255, 255, 0.05)) 68%,
      rgba(255, 255, 255, var(--dsh-vt-lg-rim-bot, 0.38)) 100%
    );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
}

/* Native Settings modal: unified translucent Liquid Glass */
html[data-dsh-lucid-studio="on"] [data-shortcut-modal="settings"] {
  background-color: var(--dsh-vt-sidebar-bg) !important;
  border-radius: var(--dsh-vt-radius, 20px) !important;
  border: 1px solid var(--dsh-vt-sidebar-border) !important;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.36) !important;
  backdrop-filter: blur(calc(var(--dsh-vt-blur, 8px) + 4px)) saturate(120%) !important;
  -webkit-backdrop-filter: blur(calc(var(--dsh-vt-blur, 8px) + 4px)) saturate(120%) !important;
}

html[data-dsh-lucid-studio="on"] body[data-ds-dark-theme] [data-shortcut-modal="settings"] {
  --dsw-alias-bg-layer-2: transparent;
  --dsw-alias-bg-layer-1: rgba(255, 255, 255, 0.045);
  --dsw-alias-bg-layer-3: rgba(255, 255, 255, 0.09);
  --dsw-alias-settings-card-fill: rgba(255, 255, 255, 0.045);
  --dsw-specific-sidebar-nav-item-active: rgba(255, 255, 255, 0.12);
}

html[data-dsh-lucid-studio="on"] body:not([data-ds-dark-theme]) [data-shortcut-modal="settings"] {
  --dsw-alias-bg-layer-2: transparent;
  --dsw-alias-bg-layer-1: rgba(255, 255, 255, 0.42);
  --dsw-alias-bg-layer-3: rgba(255, 255, 255, 0.62);
  --dsw-alias-settings-card-fill: rgba(255, 255, 255, 0.42);
  --dsw-specific-sidebar-nav-item-active: rgba(15, 23, 42, 0.08);
}

html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [data-shortcut-modal="settings"] {
  background-color: var(--dsh-vt-lg-sidebar-fill) !important;
  background-image:
    radial-gradient(
      300px circle at var(--dsh-vt-mx, -300px) var(--dsh-vt-my, -300px),
      rgba(255, 255, 255, calc(var(--dsh-vt-lg-sheen, 0.14) * var(--dsh-vt-lg-hover, 0))),
      transparent 65%
    ),
    linear-gradient(
      152deg,
      rgba(255, 255, 255, var(--dsh-vt-lg-sheen, 0.14)) 0%,
      rgba(255, 255, 255, calc(var(--dsh-vt-lg-sheen, 0.14) * 0.24)) 24%,
      transparent 54%,
      rgba(255, 255, 255, calc(var(--dsh-vt-lg-sheen, 0.14) * 0.20)) 100%
    ) !important;
  border: none !important;
  box-shadow:
    inset 0 1.5px 1px -0.5px rgba(255, 255, 255, var(--dsh-vt-lg-bevel-top, 0.48)),
    inset 0 12px 24px -14px rgba(255, 255, 255, var(--dsh-vt-lg-glow, 0.18)),
    inset 0 -10px 20px -12px var(--dsh-vt-lg-bevel-dark, rgba(0, 0, 0, 0.24)),
    inset 0 -1px 1px 0 rgba(255, 255, 255, calc(var(--dsh-vt-lg-bevel-top, 0.48) * 0.34)),
    0 24px 64px rgba(0, 0, 0, 0.36) !important;
  backdrop-filter: blur(calc(var(--dsh-vt-lg-blur, 2.4px) + 4px)) saturate(108%) brightness(1.03) !important;
  -webkit-backdrop-filter: blur(calc(var(--dsh-vt-lg-blur, 2.4px) + 4px)) saturate(108%) brightness(1.03) !important;
}

html[data-dsh-lucid-studio="on"][data-dsh-liquid-glass="on"] [data-shortcut-modal="settings"]::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 60;
  pointer-events: none;
  border-radius: inherit;
  padding: 1.25px;
  background:
    radial-gradient(
      220px circle at var(--dsh-vt-mx, -220px) var(--dsh-vt-my, -220px),
      rgba(255, 255, 255, calc(var(--dsh-vt-lg-hi, 0.62) * var(--dsh-vt-lg-hover, 0))),
      transparent 72%
    ),
    linear-gradient(
      135deg,
      rgba(255, 255, 255, var(--dsh-vt-lg-rim-hi, 0.78)) 0%,
      rgba(255, 255, 255, var(--dsh-vt-lg-rim-mid, 0.24)) 18%,
      var(--dsh-vt-lg-rim-side, rgba(255, 255, 255, 0.05)) 48%,
      var(--dsh-vt-lg-rim-side, rgba(255, 255, 255, 0.05)) 68%,
      rgba(255, 255, 255, var(--dsh-vt-lg-rim-bot, 0.38)) 100%
    );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
}

/* Translucent live preview when dragging any slider inside Settings */
html[data-dsh-vt-previewing="on"] [class*="_overlay"]:has([data-shortcut-modal="settings"]) > [class*="_mask"] {
  background: transparent !important;
  opacity: 0.15 !important;
  transition: opacity 120ms ease !important;
}

html[data-dsh-vt-previewing="on"] [data-shortcut-modal="settings"] {
  opacity: 0.28 !important;
  transition: opacity 120ms ease !important;
}

html[data-dsh-lucid-studio="on"] [role="dialog"]:not([data-shortcut-modal="settings"]),
html[data-dsh-lucid-studio="on"] [aria-modal="true"]:not([data-shortcut-modal="settings"]) {
  --dsw-mask-blur: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

/* ===== Native Settings Tab UI styles ===== */
.dsh-vt-settings {
  display: flex;
  flex-direction: column;
  gap: 14px;
  color: var(--dsw-alias-text-1, inherit);
  font-size: 13px;
  line-height: 1.5;
  padding-bottom: 16px;
}

.dsh-vt-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dsh-vt-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.dsh-vt-sub {
  margin: 0;
  font-size: 12px;
  opacity: 0.72;
}

.dsh-vt-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.045);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

body:not([data-ds-dark-theme]) .dsh-vt-card {
  background: rgba(255, 255, 255, 0.42);
  border: 1px solid rgba(15, 23, 42, 0.10);
}

.dsh-vt-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.dsh-vt-row-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
}

.dsh-vt-label {
  font-weight: 500;
  font-size: 13px;
}

.dsh-vt-hint {
  font-size: 12px;
  opacity: 0.68;
  word-break: break-all;
}

.dsh-vt-switch {
  position: relative;
  width: 38px;
  height: 22px;
  border-radius: 999px;
  border: none;
  cursor: pointer;
  padding: 2px;
  transition: background-color 150ms ease;
  background: rgba(128, 128, 128, 0.35);
  flex-shrink: 0;
}

.dsh-vt-switch[data-checked="true"] {
  background: #2563eb;
}

.dsh-vt-switch-thumb {
  display: block;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #ffffff;
  transition: transform 150ms ease;
  transform: translateX(0);
}

.dsh-vt-switch[data-checked="true"] .dsh-vt-switch-thumb {
  transform: translateX(16px);
}

.dsh-vt-input-group {
  display: flex;
  gap: 8px;
  align-items: center;
}

.dsh-vt-input {
  flex: 1;
  min-width: 0;
  height: 34px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-1, rgba(128, 128, 128, 0.25));
  background: var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, 0.06));
  color: inherit;
  font-size: 12px;
  outline: none;
}

.dsh-vt-input:focus {
  border-color: #3b82f6;
}

.dsh-vt-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.dsh-vt-btn {
  height: 32px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-1, rgba(128, 128, 128, 0.25));
  background: var(--dsw-alias-bg-layer-3, rgba(128, 128, 128, 0.12));
  color: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}

.dsh-vt-btn:hover:not(:disabled) {
  filter: brightness(1.08);
}

.dsh-vt-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.dsh-vt-btn-primary {
  background: #2563eb;
  border-color: #2563eb;
  color: #ffffff;
}

.dsh-vt-slider-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.dsh-vt-slider-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
}

.dsh-vt-slider-val {
  font-variant-numeric: tabular-nums;
  opacity: 0.78;
}

.dsh-vt-range {
  width: 100%;
  accent-color: #2563eb;
  cursor: pointer;
}

.dsh-vt-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 500;
  background: rgba(37, 99, 235, 0.16);
  color: #60a5fa;
}

.dsh-vt-badge[data-state="warn"] {
  background: rgba(245, 158, 11, 0.16);
  color: #f59e0b;
}

.dsh-vt-msg {
  font-size: 12px;
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(16, 185, 129, 0.12);
  color: #10b981;
}

.dsh-vt-msg[data-kind="error"] {
  background: rgba(239, 68, 68, 0.12);
  color: #ef4444;
}

.dsh-vt-section-title {
  font-size: 12px;
  font-weight: 600;
  opacity: 0.78;
  letter-spacing: 0.02em;
}

.dsh-vt-dropzone {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 14px 12px;
  border-radius: 10px;
  border: 1.5px dashed var(--dsw-alias-border-1, rgba(128, 128, 128, 0.32));
  background: rgba(128, 128, 128, 0.04);
  text-align: center;
  cursor: pointer;
  transition: border-color 140ms ease, background-color 140ms ease;
}

.dsh-vt-dropzone:hover,
.dsh-vt-dropzone[data-dragging="true"] {
  border-color: #3b82f6;
  background: rgba(59, 130, 246, 0.09);
}

.dsh-vt-gallery {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.dsh-vt-thumb-card {
  position: relative;
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid var(--dsw-alias-border-1, rgba(128, 128, 128, 0.22));
  background: var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, 0.08));
  cursor: pointer;
  transition: border-color 140ms ease, box-shadow 140ms ease;
}

.dsh-vt-thumb-card:hover {
  border-color: rgba(59, 130, 246, 0.55);
}

.dsh-vt-thumb-card[data-active="true"] {
  border-color: #3b82f6;
  box-shadow: 0 0 0 1px #3b82f6;
}

.dsh-vt-thumb-media {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: rgba(0, 0, 0, 0.25);
  overflow: hidden;
}

.dsh-vt-thumb-media video,
.dsh-vt-thumb-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.dsh-vt-thumb-badge {
  position: absolute;
  top: 6px;
  left: 6px;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 600;
  background: rgba(15, 23, 42, 0.74);
  color: #f8fafc;
}

.dsh-vt-thumb-badge[data-active="true"] {
  background: #2563eb;
  color: #ffffff;
}

.dsh-vt-thumb-del {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 22px;
  height: 22px;
  border-radius: 999px;
  border: none;
  background: rgba(15, 23, 42, 0.72);
  color: #f8fafc;
  font-size: 13px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 120ms ease, background-color 120ms ease;
}

.dsh-vt-thumb-card:hover .dsh-vt-thumb-del,
.dsh-vt-thumb-del:focus-visible {
  opacity: 1;
}

.dsh-vt-thumb-del:hover {
  background: #dc2626;
}

.dsh-vt-thumb-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 6px 8px;
  font-size: 11px;
}

.dsh-vt-thumb-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
}

.dsh-vt-thumb-size {
  flex-shrink: 0;
  opacity: 0.65;
  font-variant-numeric: tabular-nums;
}

.dsh-vt-pill-group {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.dsh-vt-pill {
  height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-1, rgba(128, 128, 128, 0.25));
  background: var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, 0.06));
  color: inherit;
  font-size: 12px;
  cursor: pointer;
}

.dsh-vt-pill[data-active="true"] {
  background: #2563eb;
  border-color: #2563eb;
  color: #ffffff;
}

/* ===== Parity Dock Status Card (sidebar.footer.action) — Monochrome Liquid Glass ===== */
.dsh-vt-dock-wrap {
  --dsh-dk-text: rgba(248, 250, 252, 0.94);
  --dsh-dk-sub: rgba(226, 232, 240, 0.72);
  --dsh-dk-muted: rgba(203, 213, 225, 0.54);
  --dsh-dk-track: rgba(255, 255, 255, 0.12);
  --dsh-dk-div: rgba(255, 255, 255, 0.09);
  --dsh-dk-ring: rgba(255, 255, 255, 0.88);
  --dsh-dk-ring-track: rgba(255, 255, 255, 0.18);
  --dsh-dk-silver-bar: linear-gradient(90deg, rgba(255, 255, 255, 0.42), rgba(255, 255, 255, 0.90));
  --dsh-dk-bg: radial-gradient(200px circle at var(--dk-mx, -200px) var(--dk-my, -200px), rgba(255, 255, 255, calc(0.11 * var(--dk-hv, 0))), transparent 65%), linear-gradient(152deg, rgba(255, 255, 255, 0.09) 0%, rgba(255, 255, 255, 0.025) 48%, rgba(255, 255, 255, 0.05) 100%);
  --dsh-dk-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28), inset 0 -1px 0 rgba(255, 255, 255, 0.06);
  --dsh-dk-rim: radial-gradient(160px circle at var(--dk-mx, -160px) var(--dk-my, -160px), rgba(255, 255, 255, calc(0.72 * var(--dk-hv, 0))), transparent 72%), linear-gradient(135deg, rgba(255, 255, 255, 0.52) 0%, rgba(255, 255, 255, 0.16) 22%, rgba(255, 255, 255, 0.05) 50%, rgba(255, 255, 255, 0.05) 70%, rgba(255, 255, 255, 0.26) 100%);
  --dsh-dk-pill-bd: rgba(255, 255, 255, 0.16);
  --dsh-dk-pill-bg: rgba(255, 255, 255, 0.06);
  --dsh-dk-pill-hover-bd: rgba(255, 255, 255, 0.34);
  --dsh-dk-pill-hover-bg: rgba(255, 255, 255, 0.12);
  --dsh-dk-cmp-bd: rgba(255, 255, 255, 0.20);
  --dsh-dk-cmp-bg: linear-gradient(155deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.06));
  --dsh-dk-cmp-hi: rgba(255, 255, 255, 0.30);
  --dsh-dk-auto-bd: rgba(255, 255, 255, 0.14);
  --dsh-dk-auto-bg: rgba(255, 255, 255, 0.05);
  --dsh-dk-auto-on-bd: rgba(255, 255, 255, 0.36);
  --dsh-dk-auto-on-bg: rgba(255, 255, 255, 0.22);
  --dsh-dk-auto-on-hi: rgba(255, 255, 255, 0.32);
  --dsh-dk-marker-bg: rgba(255, 255, 255, 0.92);
  --dsh-dk-marker-bd: rgba(255, 255, 255, 0.45);
  position: relative;
  z-index: 2;
  width: 100%;
  padding: 4px 2px 6px;
  box-sizing: border-box;
}

body:not([data-ds-dark-theme]) .dsh-vt-dock-wrap {
  --dsh-dk-text: #0f172a;
  --dsh-dk-sub: rgba(15, 23, 42, 0.70);
  --dsh-dk-muted: rgba(15, 23, 42, 0.48);
  --dsh-dk-track: rgba(15, 23, 42, 0.10);
  --dsh-dk-div: rgba(15, 23, 42, 0.08);
  --dsh-dk-ring: rgba(15, 23, 42, 0.78);
  --dsh-dk-ring-track: rgba(15, 23, 42, 0.15);
  --dsh-dk-silver-bar: linear-gradient(90deg, rgba(15, 23, 42, 0.36), rgba(15, 23, 42, 0.74));
  --dsh-dk-bg: radial-gradient(200px circle at var(--dk-mx, -200px) var(--dk-my, -200px), rgba(255, 255, 255, calc(0.42 * var(--dk-hv, 0))), transparent 65%), linear-gradient(152deg, rgba(255, 255, 255, 0.62) 0%, rgba(255, 255, 255, 0.34) 55%, rgba(255, 255, 255, 0.46) 100%);
  --dsh-dk-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.92), inset 0 -1px 0 rgba(15, 23, 42, 0.05);
  --dsh-dk-rim: radial-gradient(160px circle at var(--dk-mx, -160px) var(--dk-my, -160px), rgba(255, 255, 255, calc(0.92 * var(--dk-hv, 0))), transparent 72%), linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(15, 23, 42, 0.08) 28%, rgba(15, 23, 42, 0.06) 62%, rgba(255, 255, 255, 0.72) 100%);
  --dsh-dk-pill-bd: rgba(15, 23, 42, 0.12);
  --dsh-dk-pill-bg: rgba(255, 255, 255, 0.45);
  --dsh-dk-pill-hover-bd: rgba(15, 23, 42, 0.26);
  --dsh-dk-pill-hover-bg: rgba(255, 255, 255, 0.72);
  --dsh-dk-cmp-bd: rgba(15, 23, 42, 0.14);
  --dsh-dk-cmp-bg: linear-gradient(155deg, rgba(255, 255, 255, 0.82), rgba(241, 245, 249, 0.58));
  --dsh-dk-cmp-hi: rgba(255, 255, 255, 0.92);
  --dsh-dk-auto-bd: rgba(15, 23, 42, 0.10);
  --dsh-dk-auto-bg: rgba(255, 255, 255, 0.40);
  --dsh-dk-auto-on-bd: rgba(15, 23, 42, 0.24);
  --dsh-dk-auto-on-bg: rgba(15, 23, 42, 0.12);
  --dsh-dk-auto-on-hi: rgba(255, 255, 255, 0.80);
  --dsh-dk-marker-bg: #ffffff;
  --dsh-dk-marker-bd: rgba(15, 23, 42, 0.28);
}

.dsh-vt-dock {
  position: relative;
  width: 100%;
  min-width: 0;
  overflow: hidden;
  box-sizing: border-box;
  border-radius: 14px;
  padding: 8px 10px 7px;
  border: none;
  background: var(--dsh-dk-bg);
  box-shadow: var(--dsh-dk-shadow);
  color: var(--dsh-dk-text);
  font-size: 11px;
  user-select: none;
  display: flex;
  flex-direction: column;
  gap: 0;
}

.dsh-vt-dock.is-collapsed {
  border-radius: 999px;
  padding: 3.5px 7px;
}

.dsh-vt-dock::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  border-radius: inherit;
  padding: 1.1px;
  background: var(--dsh-dk-rim);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
}

.dsh-vt-dock > * {
  position: relative;
  z-index: 1;
}

.dsh-vt-dk-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.dsh-vt-dk-left {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  font-weight: 600;
  font-size: 11px;
}

.dsh-vt-dk-right {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.dsh-vt-dk-ring-btn {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 1.5px 5px 1.5px 4px;
  border-radius: 999px;
  border: 1px solid var(--dsh-dk-pill-bd);
  background: var(--dsh-dk-pill-bg);
  color: var(--dsh-dk-text);
  cursor: pointer;
  transition: border-color 140ms ease, background-color 140ms ease;
}

.dsh-vt-dk-ring-btn:hover {
  border-color: var(--dsh-dk-pill-hover-bd);
  background: var(--dsh-dk-pill-hover-bg);
}

.dsh-vt-dk-pct {
  color: var(--dsh-dk-text);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.dsh-vt-dk-pct.is-warn { color: #f5b971; }
.dsh-vt-dk-pct.is-crit { color: #f87171; }
body:not([data-ds-dark-theme]) .dsh-vt-dk-pct.is-warn { color: #b45309; }
body:not([data-ds-dark-theme]) .dsh-vt-dk-pct.is-crit { color: #dc2626; }

.dsh-vt-dk-muted {
  font-size: 10px;
  font-weight: 500;
  color: var(--dsh-dk-muted);
  font-variant-numeric: tabular-nums;
}

.dsh-vt-dk-fold {
  border: 0;
  background: transparent;
  color: var(--dsh-dk-muted);
  width: 22px;
  height: 22px;
  border-radius: 6px;
  padding: 0;
  display: grid;
  place-items: center;
  cursor: pointer;
  font-size: 11.5px;
  line-height: 1;
  flex-shrink: 0;
  transition: background-color 140ms ease, color 140ms ease;
}

.dsh-vt-dk-fold:hover {
  background: rgba(255, 255, 255, 0.12);
  color: var(--dsh-dk-text);
}

body:not([data-ds-dark-theme]) .dsh-vt-dk-fold:hover {
  background: rgba(15, 23, 42, 0.08);
}

.dsh-vt-dk-meter {
  position: relative;
  padding: 6px 0 4px;
}

.dsh-vt-dk-track {
  position: relative;
  width: 100%;
  height: 3.5px;
  border-radius: 999px;
  background: var(--dsh-dk-track);
  overflow: hidden;
}

.dsh-vt-dk-fill {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  border-radius: 999px;
  transition: width 180ms ease;
}

.dsh-vt-dk-marker {
  position: absolute;
  top: 50%;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  transform: translate(-50%, -42%);
  background: var(--dsh-dk-marker-bg);
  border: 1px solid var(--dsh-dk-marker-bd);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
  pointer-events: none;
}

.dsh-vt-dk-rng {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: ew-resize;
}

.dsh-vt-dk-acts {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 5px;
}

.dsh-vt-dk-cmp {
  flex: 1;
  min-width: 0;
  height: 24px;
  padding: 0 9px;
  border-radius: 999px;
  border: 1px solid var(--dsh-dk-cmp-bd);
  background: var(--dsh-dk-cmp-bg);
  box-shadow: inset 0 1px 0 var(--dsh-dk-cmp-hi);
  color: var(--dsh-dk-text);
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: filter 140ms ease, transform 120ms ease;
}

.dsh-vt-dk-cmp:hover:not(:disabled) { filter: brightness(1.10); }
.dsh-vt-dk-cmp:active:not(:disabled) { transform: scale(0.98); }
.dsh-vt-dk-cmp:disabled { opacity: 0.55; cursor: not-allowed; }

.dsh-vt-dk-auto {
  flex-shrink: 0;
  height: 24px;
  padding: 0 9px;
  border-radius: 999px;
  border: 1px solid var(--dsh-dk-auto-bd);
  background: var(--dsh-dk-auto-bg);
  color: var(--dsh-dk-muted);
  font-size: 10px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 140ms ease, color 140ms ease, transform 120ms ease;
}

.dsh-vt-dk-auto:hover {
  background: rgba(255, 255, 255, 0.14);
  color: var(--dsh-dk-text);
}

body:not([data-ds-dark-theme]) .dsh-vt-dk-auto:hover {
  background: rgba(15, 23, 42, 0.08);
}

.dsh-vt-dk-auto:active { transform: scale(0.98); }

.dsh-vt-dk-auto[data-on="true"] {
  border-color: var(--dsh-dk-auto-on-bd);
  background: var(--dsh-dk-auto-on-bg);
  box-shadow: inset 0 1px 0 var(--dsh-dk-auto-on-hi);
  color: var(--dsh-dk-text);
}

.dsh-vt-dk-spd {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 6px;
  margin-top: 6px;
  padding: 1px 2px;
  background: transparent;
  border: none;
}

.dsh-vt-dk-spd-lbl {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  font-weight: 500;
  color: var(--dsh-dk-muted);
}

.dsh-vt-dk-spd-val {
  font-size: 11.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--dsh-dk-text);
}

.dsh-vt-dk-spd-unit {
  font-size: 9.5px;
  font-weight: 500;
  color: var(--dsh-dk-muted);
  margin-left: 2px;
}

.dsh-vt-dk-div {
  height: 1px;
  background: var(--dsh-dk-div);
  margin: 6px 0 5px;
}

.dsh-vt-dk-bal-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 6px;
  margin-top: 3px;
  font-size: 10.5px;
  color: var(--dsh-dk-sub);
}

.dsh-vt-dk-bal-val {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--dsh-dk-text);
}

.dsh-vt-dk-open-mon {
  border: 1px solid var(--dsh-dk-auto-bd);
  background: var(--dsh-dk-pill-bg);
  color: var(--dsh-dk-sub);
  font-size: 9.5px;
  font-weight: 600;
  padding: 1.5px 7px;
  border-radius: 999px;
  cursor: pointer;
  transition: border-color 140ms ease, background-color 140ms ease, color 140ms ease;
}

.dsh-vt-dk-open-mon:hover {
  border-color: var(--dsh-dk-pill-hover-bd);
  background: var(--dsh-dk-pill-hover-bg);
  color: var(--dsh-dk-text);
}

.dsh-vt-dk-note {
  margin-top: 5px;
  font-size: 10px;
  padding: 3px 7px;
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.08);
  color: var(--dsh-dk-sub);
}

.dsh-vt-dk-note[data-err="true"] {
  background: rgba(248, 113, 113, 0.16);
  color: #fca5a5;
}

body:not([data-ds-dark-theme]) .dsh-vt-dk-note[data-err="true"] {
  color: #b91c1c;
}

.dsh-vt-dk-pill-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  font-size: 10.5px;
  white-space: nowrap;
}

.dsh-vt-dk-pill-main {
  flex: 1;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 0;
  background: transparent;
  color: var(--dsh-dk-text);
  cursor: pointer;
  padding: 1px 2px;
  font-size: 10.5px;
  overflow: hidden;
  text-overflow: ellipsis;
  font-variant-numeric: tabular-nums;
}

.dsh-vt-dk-pill-spd { font-weight: 600; color: var(--dsh-dk-sub); }
.dsh-vt-dk-sep { opacity: 0.30; }

/* ===== Quick Studio Popover (from Dock gauge trigger) ===== */
.dsh-vt-pop {
  position: fixed;
  z-index: 2147483646;
  width: 308px;
  max-height: calc(100vh - 28px);
  overflow-y: auto;
  padding: 12px;
  box-sizing: border-box;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.20);
  background: linear-gradient(152deg, rgba(20, 26, 36, 0.62), rgba(14, 19, 28, 0.52));
  color: rgba(248, 250, 252, 0.94);
  backdrop-filter: blur(20px) saturate(115%);
  -webkit-backdrop-filter: blur(20px) saturate(115%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 18px 48px rgba(0, 0, 0, 0.42);
  font-family: system-ui, -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif;
  font-size: 12px;
}

body:not([data-ds-dark-theme]) .dsh-vt-pop {
  border-color: rgba(255, 255, 255, 0.85);
  background: linear-gradient(152deg, rgba(255, 255, 255, 0.78), rgba(244, 247, 255, 0.68));
  color: #0f172a;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 18px 48px rgba(0, 0, 0, 0.14);
}

.dsh-vt-pop * { box-sizing: border-box; }
.dsh-vt-pop-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.dsh-vt-pop-title { font-weight: 700; font-size: 13px; display: flex; align-items: center; gap: 6px; }
.dsh-vt-pop-x { border: 0; background: transparent; color: rgba(203, 213, 225, 0.62); cursor: pointer; font-size: 14px; padding: 2px 6px; border-radius: 6px; }
.dsh-vt-pop-x:hover { background: rgba(255, 255, 255, 0.08); color: #f8fafc; }
body:not([data-ds-dark-theme]) .dsh-vt-pop-x { color: rgba(15, 23, 42, 0.52); }
body:not([data-ds-dark-theme]) .dsh-vt-pop-x:hover { background: rgba(15, 23, 42, 0.06); color: #0f172a; }
.dsh-vt-pop-card { margin-top: 9px; padding: 9px 10px; border-radius: 11px; background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.16); }
body:not([data-ds-dark-theme]) .dsh-vt-pop-card { background: rgba(15, 23, 42, 0.04); border-color: rgba(15, 23, 42, 0.11); }
.dsh-vt-pop-lbl { font-size: 10.5px; color: rgba(203, 213, 225, 0.62); margin-bottom: 5px; display: flex; justify-content: space-between; gap: 6px; }
body:not([data-ds-dark-theme]) .dsh-vt-pop-lbl { color: rgba(15, 23, 42, 0.52); }
.dsh-vt-pop-wp { font-weight: 600; font-size: 11.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dsh-vt-pop-btns { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; margin-top: 7px; }
.dsh-vt-pop-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 7px; }
.dsh-vt-pop-btn {
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.05);
  color: inherit;
  border-radius: 8px;
  padding: 5px 4px;
  font-size: 11px;
  cursor: pointer;
  text-align: center;
  white-space: nowrap;
  transition: background-color 140ms ease, border-color 140ms ease;
}
.dsh-vt-pop-btn:hover { background: rgba(255, 255, 255, 0.11); }
.dsh-vt-pop-btn[data-on="true"] { background: rgba(255, 255, 255, 0.18); border-color: rgba(255, 255, 255, 0.32); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28); font-weight: 600; }
body:not([data-ds-dark-theme]) .dsh-vt-pop-btn { border-color: rgba(15, 23, 42, 0.11); background: rgba(15, 23, 42, 0.04); }
body:not([data-ds-dark-theme]) .dsh-vt-pop-btn:hover { background: rgba(15, 23, 42, 0.07); }
body:not([data-ds-dark-theme]) .dsh-vt-pop-btn[data-on="true"] { background: rgba(15, 23, 42, 0.09); border-color: rgba(15, 23, 42, 0.20); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85); }
.dsh-vt-pop-stat { padding: 6px 8px; border-radius: 8px; background: rgba(255, 255, 255, 0.05); }
body:not([data-ds-dark-theme]) .dsh-vt-pop-stat { background: rgba(15, 23, 42, 0.04); }
.dsh-vt-pop-sk { font-size: 10px; opacity: 0.65; }
.dsh-vt-pop-sv { font-size: 12px; font-weight: 700; margin-top: 2px; font-variant-numeric: tabular-nums; }
.dsh-vt-pop-sl { margin-top: 7px; }
.dsh-vt-pop-sl input[type="range"] { width: 100%; accent-color: #e2e8f0; cursor: pointer; }
body:not([data-ds-dark-theme]) .dsh-vt-pop-sl input[type="range"] { accent-color: #334155; }
.dsh-vt-pop-full {
  width: 100%;
  margin-top: 8px;
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: linear-gradient(155deg, rgba(255, 255, 255, 0.18), rgba(255, 255, 255, 0.07));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.30);
  color: inherit;
  font-weight: 600;
  font-size: 11.5px;
  cursor: pointer;
  transition: filter 140ms ease, transform 120ms ease;
}
.dsh-vt-pop-full:hover { filter: brightness(1.08); }
.dsh-vt-pop-full:active { transform: scale(0.985); }
body:not([data-ds-dark-theme]) .dsh-vt-pop-full {
  border-color: rgba(15, 23, 42, 0.14);
  background: linear-gradient(155deg, rgba(255, 255, 255, 0.82), rgba(241, 245, 249, 0.62));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.94);
}

/* ===== Sidebar Monitor Nav Cost Badge ===== */
.dsh-vt-mon-badge {
  display: inline-flex;
  align-items: center;
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  background: rgba(255, 255, 255, 0.10);
  color: rgba(241, 245, 249, 0.84);
  border: 1px solid rgba(255, 255, 255, 0.14);
}

body:not([data-ds-dark-theme]) .dsh-vt-mon-badge {
  background: rgba(15, 23, 42, 0.07);
  color: rgba(15, 23, 42, 0.74);
  border-color: rgba(15, 23, 42, 0.10);
}

/* ===== Full-Screen Token & Cost Monitor Dashboard (main slot) — Monochrome Liquid Glass ===== */
.dsh-vt-mon {
  --mon-shell-bg: rgba(10, 14, 20, 0.22);
  --mon-card-bg: linear-gradient(152deg, rgba(255, 255, 255, 0.085) 0%, rgba(255, 255, 255, 0.025) 48%, rgba(255, 255, 255, 0.045) 100%);
  --mon-rim-grad: linear-gradient(135deg, rgba(255, 255, 255, 0.48) 0%, rgba(255, 255, 255, 0.14) 22%, rgba(255, 255, 255, 0.05) 52%, rgba(255, 255, 255, 0.05) 70%, rgba(255, 255, 255, 0.22) 100%);
  --mon-silver-bar: linear-gradient(90deg, rgba(255, 255, 255, 0.38), rgba(255, 255, 255, 0.88));
  --mon-bar-grad: linear-gradient(180deg, rgba(255, 255, 255, 0.86) 0%, rgba(226, 232, 240, 0.46) 55%, rgba(203, 213, 225, 0.18) 100%);
  --mon-bar-hi: rgba(255, 255, 255, 0.65);
  --mon-sub-bg: rgba(255, 255, 255, 0.045);
  --mon-track: rgba(255, 255, 255, 0.09);
  --mon-border: rgba(255, 255, 255, 0.14);
  --mon-inner-top: rgba(255, 255, 255, 0.26);
  --mon-inner-bot: rgba(255, 255, 255, 0.06);
  --mon-active-bg: rgba(255, 255, 255, 0.20);
  --mon-active-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.30);
  --mon-tag-bg: rgba(255, 255, 255, 0.10);
  --mon-tag-fg: rgba(241, 245, 249, 0.82);
  --mon-tag-bd: rgba(255, 255, 255, 0.14);
  --mon-text: rgba(248, 250, 252, 0.94);
  --mon-sub: rgba(226, 232, 240, 0.74);
  --mon-muted: rgba(203, 213, 225, 0.54);
  --mon-hc-0: rgba(255, 255, 255, 0.05);
  --mon-hc-1: rgba(255, 255, 255, 0.16);
  --mon-hc-2: rgba(255, 255, 255, 0.34);
  --mon-hc-3: rgba(255, 255, 255, 0.58);
  --mon-hc-4: rgba(255, 255, 255, 0.88);
  --mon-sel-bd: #ffffff;
  --mon-sel-ring: rgba(255, 255, 255, 0.65);
  --mon-fast: #9bbca9;
  --mon-slow: #f5b971;
  width: 100%;
  height: 100%;
  overflow-y: auto;
  box-sizing: border-box;
  padding: 24px 28px 40px;
  color: var(--mon-text);
  background: var(--mon-shell-bg);
  backdrop-filter: blur(8px) saturate(108%);
  -webkit-backdrop-filter: blur(8px) saturate(108%);
  font-family: system-ui, -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif;
}

body:not([data-ds-dark-theme]) .dsh-vt-mon {
  --mon-shell-bg: rgba(244, 247, 252, 0.34);
  --mon-card-bg: linear-gradient(152deg, rgba(255, 255, 255, 0.68) 0%, rgba(255, 255, 255, 0.42) 55%, rgba(255, 255, 255, 0.54) 100%);
  --mon-rim-grad: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(15, 23, 42, 0.09) 28%, rgba(15, 23, 42, 0.06) 62%, rgba(255, 255, 255, 0.72) 100%);
  --mon-silver-bar: linear-gradient(90deg, rgba(15, 23, 42, 0.34), rgba(15, 23, 42, 0.74));
  --mon-bar-grad: linear-gradient(180deg, rgba(15, 23, 42, 0.72) 0%, rgba(15, 23, 42, 0.40) 55%, rgba(15, 23, 42, 0.16) 100%);
  --mon-bar-hi: rgba(255, 255, 255, 0.40);
  --mon-sub-bg: rgba(255, 255, 255, 0.36);
  --mon-track: rgba(15, 23, 42, 0.08);
  --mon-border: rgba(15, 23, 42, 0.10);
  --mon-inner-top: rgba(255, 255, 255, 0.94);
  --mon-inner-bot: rgba(15, 23, 42, 0.05);
  --mon-active-bg: #ffffff;
  --mon-active-shadow: 0 1px 4px rgba(15, 23, 42, 0.10);
  --mon-tag-bg: rgba(15, 23, 42, 0.06);
  --mon-tag-fg: rgba(15, 23, 42, 0.72);
  --mon-tag-bd: rgba(15, 23, 42, 0.10);
  --mon-text: #0f172a;
  --mon-sub: rgba(15, 23, 42, 0.70);
  --mon-muted: rgba(15, 23, 42, 0.48);
  --mon-hc-0: rgba(15, 23, 42, 0.05);
  --mon-hc-1: rgba(15, 23, 42, 0.16);
  --mon-hc-2: rgba(15, 23, 42, 0.34);
  --mon-hc-3: rgba(15, 23, 42, 0.56);
  --mon-hc-4: rgba(15, 23, 42, 0.82);
  --mon-sel-bd: #0f172a;
  --mon-sel-ring: rgba(15, 23, 42, 0.45);
  --mon-fast: #2f6f52;
  --mon-slow: #b45309;
}

.dsh-vt-mon * { box-sizing: border-box; }
.dsh-vt-mon-in { max-width: 1280px; margin: 0 auto; }

.dsh-vt-mon-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 18px;
}

.dsh-vt-mon-brand { display: flex; align-items: center; gap: 12px; }
.dsh-vt-mon-logo {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  color: var(--mon-text);
  font-size: 16px;
  font-weight: 700;
  background: linear-gradient(155deg, rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0.07));
  border: 1px solid rgba(255, 255, 255, 0.22);
  box-shadow: inset 0 1px 0 var(--mon-inner-top);
}
body:not([data-ds-dark-theme]) .dsh-vt-mon-logo {
  background: linear-gradient(155deg, rgba(255, 255, 255, 0.90), rgba(241, 245, 249, 0.68));
  border-color: rgba(15, 23, 42, 0.12);
}
.dsh-vt-mon-brand h1 { margin: 0; font-size: 19px; font-weight: 700; letter-spacing: -0.02em; }
.dsh-vt-mon-sub { font-size: 11.5px; color: var(--mon-muted); margin-top: 2px; }

.dsh-vt-mon-tabs {
  display: inline-flex;
  gap: 4px;
  padding: 3.5px;
  border-radius: 13px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid var(--mon-border);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12);
}
body:not([data-ds-dark-theme]) .dsh-vt-mon-tabs {
  background: rgba(15, 23, 42, 0.05);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.72);
}

.dsh-vt-mon-tabs button {
  border: 0;
  background: transparent;
  color: var(--mon-sub);
  padding: 6px 14px;
  border-radius: 9px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 140ms ease;
}
.dsh-vt-mon-tabs button:hover { color: var(--mon-text); }
.dsh-vt-mon-tabs button[data-on="true"] {
  background: var(--mon-active-bg);
  color: var(--mon-text);
  box-shadow: var(--mon-active-shadow);
}

.dsh-vt-mon-cnt {
  font-size: 10.5px;
  padding: 0 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
  font-weight: 600;
  color: var(--mon-sub);
}
body:not([data-ds-dark-theme]) .dsh-vt-mon-cnt {
  background: rgba(15, 23, 42, 0.08);
}

.dsh-vt-mon-acts { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.dsh-vt-mon-seg {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid var(--mon-border);
}
body:not([data-ds-dark-theme]) .dsh-vt-mon-seg { background: rgba(15, 23, 42, 0.05); }
.dsh-vt-mon-seg button {
  border: 0;
  background: transparent;
  color: var(--mon-sub);
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 140ms ease;
}
.dsh-vt-mon-seg button:hover { color: var(--mon-text); }
.dsh-vt-mon-seg button[data-on="true"] {
  background: var(--mon-active-bg);
  color: var(--mon-text);
  box-shadow: var(--mon-active-shadow);
}

.dsh-vt-mon-btn {
  border: 1px solid var(--mon-border);
  background: rgba(255, 255, 255, 0.07);
  color: var(--mon-text);
  border-radius: 10px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.20);
  transition: border-color 140ms ease, background-color 140ms ease;
}
.dsh-vt-mon-btn:hover {
  border-color: rgba(255, 255, 255, 0.32);
  background: rgba(255, 255, 255, 0.13);
}
body:not([data-ds-dark-theme]) .dsh-vt-mon-btn {
  background: rgba(255, 255, 255, 0.62);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.90);
}
body:not([data-ds-dark-theme]) .dsh-vt-mon-btn:hover {
  border-color: rgba(15, 23, 42, 0.24);
  background: rgba(255, 255, 255, 0.82);
}

.dsh-vt-mon-kpis {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 14px;
}
@media (max-width: 1220px) { .dsh-vt-mon-kpis { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 720px) { .dsh-vt-mon-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); } }

.dsh-vt-mon-card,
.dsh-vt-mon-scard,
.dsh-vt-mon-logcard {
  position: relative;
  background: var(--mon-card-bg);
  border: none;
  box-shadow: inset 0 1px 0 var(--mon-inner-top), inset 0 -1px 0 var(--mon-inner-bot);
}

.dsh-vt-mon-card::before,
.dsh-vt-mon-scard::before,
.dsh-vt-mon-logcard::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  border-radius: inherit;
  padding: 1.1px;
  background: var(--mon-rim-grad);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
}

.dsh-vt-mon-card > *,
.dsh-vt-mon-scard > *,
.dsh-vt-mon-logcard > * {
  position: relative;
  z-index: 1;
}

.dsh-vt-mon-card {
  border-radius: 17px;
  padding: 15px 17px;
}

.dsh-vt-mon-kpi {
  padding: 13px 15px;
}

.dsh-vt-mon-logcard {
  border-radius: 16px;
  overflow: hidden;
}

.dsh-vt-mon-klbl {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--mon-muted);
  gap: 4px;
}
.dsh-vt-mon-kval {
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.03em;
  margin: 7px 0 4px;
  line-height: 1.1;
  white-space: nowrap;
  color: var(--mon-text);
  font-variant-numeric: tabular-nums;
}
.dsh-vt-mon-ksub {
  font-size: 11px;
  color: var(--mon-sub);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dsh-vt-mon-tag {
  font-size: 10px;
  padding: 1.5px 6px;
  border-radius: 999px;
  font-weight: 600;
  white-space: nowrap;
  background: var(--mon-tag-bg);
  color: var(--mon-tag-fg);
  border: 1px solid var(--mon-tag-bd);
}

.dsh-vt-grad-blue,
.dsh-vt-grad-cost,
.dsh-vt-grad-save {
  color: var(--mon-text);
}

.dsh-vt-mon-g2w { display: grid; grid-template-columns: 1.32fr 1fr; gap: 14px; margin-bottom: 14px; }
.dsh-vt-mon-g2e { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 14px; }
.dsh-vt-mon-g3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
@media (max-width: 1020px) { .dsh-vt-mon-g2w, .dsh-vt-mon-g2e, .dsh-vt-mon-g3 { grid-template-columns: 1fr; } }

.dsh-vt-mon-chd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 13px;
}
.dsh-vt-mon-chd h2 { margin: 0; font-size: 13.5px; font-weight: 700; color: var(--mon-text); }
.dsh-vt-mon-meta { font-size: 11px; color: var(--mon-muted); }

.dsh-vt-mon-bars {
  display: flex;
  align-items: flex-end;
  gap: 7px;
  height: 190px;
  padding: 18px 4px 2px;
}
.dsh-vt-mon-bcol {
  flex: 1;
  min-width: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
}
.dsh-vt-mon-bval {
  font-size: 9.5px;
  font-weight: 600;
  color: var(--mon-sub);
  margin-bottom: 4px;
  white-space: nowrap;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  font-variant-numeric: tabular-nums;
}
.dsh-vt-mon-bar {
  width: 100%;
  max-width: 32px;
  min-height: 4px;
  border-radius: 7px 7px 3px 3px;
  background: var(--mon-bar-grad);
  box-shadow: inset 0 1px 0 var(--mon-bar-hi);
  transition: transform 140ms ease, filter 140ms ease;
}
.dsh-vt-mon-bcol:hover .dsh-vt-mon-bar { transform: scaleY(1.03); filter: brightness(1.12); }
.dsh-vt-mon-blbl { font-size: 10px; color: var(--mon-muted); margin-top: 6px; white-space: nowrap; }

.dsh-vt-mon-donut { display: flex; align-items: center; gap: 14px; }
@media (max-width: 560px) { .dsh-vt-mon-donut { flex-direction: column; align-items: flex-start; } }
.dsh-vt-mon-leg { flex: 1; min-width: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
.dsh-vt-mon-li {
  padding: 9px 10px;
  border-radius: 11px;
  background: var(--mon-sub-bg);
  border: 1px solid rgba(255, 255, 255, 0.08);
  min-width: 0;
}
body:not([data-ds-dark-theme]) .dsh-vt-mon-li { border-color: rgba(15, 23, 42, 0.07); }
.dsh-vt-mon-lt { display: flex; align-items: center; justify-content: space-between; font-size: 10.5px; color: var(--mon-sub); gap: 4px; white-space: nowrap; }
.dsh-vt-mon-lt > span:first-child { display: inline-flex; align-items: center; gap: 5px; font-weight: 600; min-width: 0; white-space: nowrap; }
.dsh-vt-mon-lv { font-size: 14px; font-weight: 700; margin-top: 4px; display: flex; align-items: baseline; justify-content: space-between; gap: 4px; }
.dsh-vt-mon-lextra { font-size: 10.5px; font-weight: 600; color: var(--mon-sub); }
.dsh-vt-mon-dot { width: 7.5px; height: 7.5px; border-radius: 50%; display: inline-block; flex-shrink: 0; }

/* Calendar-aligned 20-week monochrome glass heatmap */
.dsh-vt-mon-hbody { display: flex; gap: 9px; align-items: flex-start; }
.dsh-vt-mon-hdays {
  display: grid;
  grid-template-rows: repeat(7, 16px);
  gap: 5px;
  padding-top: 21px;
  font-size: 10px;
  color: var(--mon-muted);
  flex-shrink: 0;
}
.dsh-vt-mon-hdays span { line-height: 16px; }
.dsh-vt-mon-hwrap { flex: 1; min-width: 0; overflow-x: auto; padding-bottom: 2px; }
.dsh-vt-mon-hmonths {
  display: grid;
  gap: 5px;
  height: 16px;
  margin-bottom: 5px;
  font-size: 10px;
  color: var(--mon-muted);
}
.dsh-vt-mon-hmonths span { white-space: nowrap; overflow: visible; line-height: 16px; }
.dsh-vt-mon-hcols { display: grid; gap: 5px; }
.dsh-vt-mon-hcol { display: grid; grid-template-rows: repeat(7, 16px); gap: 5px; }
.dsh-vt-mon-hc {
  width: 100%;
  min-width: 13px;
  height: 16px;
  border-radius: 4px;
  border: 1px solid transparent;
  cursor: pointer;
  padding: 0;
  background: var(--mon-hc-0);
  transition: transform 100ms ease, border-color 100ms ease;
}
.dsh-vt-mon-hc.is-empty { background: transparent; cursor: default; pointer-events: none; }
.dsh-vt-mon-hc[data-lvl="1"] { background: var(--mon-hc-1); }
.dsh-vt-mon-hc[data-lvl="2"] { background: var(--mon-hc-2); }
.dsh-vt-mon-hc[data-lvl="3"] { background: var(--mon-hc-3); }
.dsh-vt-mon-hc[data-lvl="4"] { background: var(--mon-hc-4); }
.dsh-vt-mon-hc:hover:not(.is-empty) { transform: scale(1.16); border-color: var(--mon-sel-bd); }
.dsh-vt-mon-hc[data-sel="true"] { border-color: var(--mon-sel-bd); box-shadow: 0 0 0 1px var(--mon-sel-ring); }

.dsh-vt-mon-hfoot {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 11.5px;
  color: var(--mon-sub);
}
body:not([data-ds-dark-theme]) .dsh-vt-mon-hfoot { border-top-color: rgba(15, 23, 42, 0.07); }
.dsh-vt-mon-hfoot b { color: var(--mon-text); }
.dsh-vt-mon-hscale { display: inline-flex; align-items: center; gap: 4px; font-size: 10.5px; color: var(--mon-muted); }
.dsh-vt-mon-hscale i { display: inline-block; width: 10px; height: 10px; border-radius: 3px; }

.dsh-vt-mon-mrow { margin-bottom: 11px; }
.dsh-vt-mon-mrow:last-child { margin-bottom: 0; }
.dsh-vt-mon-mhd { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; font-size: 12px; font-weight: 600; }
.dsh-vt-mon-mname { display: inline-flex; align-items: center; gap: 7px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-vt-mon-mnums { display: inline-flex; align-items: baseline; gap: 7px; flex-shrink: 0; font-variant-numeric: tabular-nums; }
.dsh-vt-mon-musd { font-weight: 700; color: var(--mon-text); }
.dsh-vt-mon-mtok { font-size: 11px; font-weight: 500; color: var(--mon-muted); }
.dsh-vt-mon-mtrack { height: 4px; border-radius: 999px; background: var(--mon-track); overflow: hidden; margin: 5px 0 3px; }
.dsh-vt-mon-mfill { height: 100%; border-radius: 999px; background: var(--mon-silver-bar); }
.dsh-vt-mon-msub { display: flex; justify-content: space-between; font-size: 10px; color: var(--mon-muted); }

.dsh-vt-mon-tblwrap { width: 100%; overflow-x: auto; }
.dsh-vt-mon-tbl { width: 100%; border-collapse: collapse; font-size: 12px; font-variant-numeric: tabular-nums; }
.dsh-vt-mon-tbl th, .dsh-vt-mon-tbl td {
  text-align: left;
  padding: 10px 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.065);
  white-space: nowrap;
}
body:not([data-ds-dark-theme]) .dsh-vt-mon-tbl th,
body:not([data-ds-dark-theme]) .dsh-vt-mon-tbl td { border-bottom-color: rgba(15, 23, 42, 0.065); }
.dsh-vt-mon-tbl thead th {
  color: var(--mon-muted);
  font-weight: 600;
  font-size: 11px;
  background: rgba(255, 255, 255, 0.04);
  border-bottom: 1px solid rgba(255, 255, 255, 0.09);
}
body:not([data-ds-dark-theme]) .dsh-vt-mon-tbl thead th {
  background: rgba(15, 23, 42, 0.03);
  border-bottom-color: rgba(15, 23, 42, 0.09);
}
.dsh-vt-mon-tbl tbody tr:last-child td { border-bottom: 0; }
.dsh-vt-mon-tbl tbody tr:hover { background: rgba(255, 255, 255, 0.045); }
body:not([data-ds-dark-theme]) .dsh-vt-mon-tbl tbody tr:hover { background: rgba(15, 23, 42, 0.04); }
.dsh-vt-mon-tbl td.num, .dsh-vt-mon-tbl th.num { text-align: right; font-variant-numeric: tabular-nums; }
.dsh-vt-mon-tbl td.is-cost { color: var(--mon-text); font-weight: 700; font-family: ui-monospace, "Cascadia Code", Consolas, monospace; }
.dsh-vt-mon-tbl td.is-fast { color: var(--mon-fast); font-weight: 600; }
.dsh-vt-mon-tbl td.is-slow { color: var(--mon-slow); font-weight: 600; }

.dsh-vt-mon-filters { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 12px; }
.dsh-vt-mon-inp, .dsh-vt-mon-sel {
  height: 30px;
  padding: 0 10px;
  border-radius: 9px;
  border: 1px solid var(--mon-border);
  background: var(--mon-sub-bg);
  color: var(--mon-text);
  font-size: 12px;
  outline: none;
}
.dsh-vt-mon-inp:focus, .dsh-vt-mon-sel:focus { border-color: rgba(255, 255, 255, 0.36); }
.dsh-vt-mon-sgrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
@media (max-width: 900px) { .dsh-vt-mon-sgrid { grid-template-columns: 1fr; } }
.dsh-vt-mon-scard {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 13px 15px;
  border-radius: 16px;
}
.dsh-vt-mon-alert {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 14px;
  border-radius: 12px;
  margin-bottom: 14px;
  background: rgba(245, 185, 113, 0.14);
  border: 1px solid rgba(245, 185, 113, 0.36);
  color: #fde68a;
  font-size: 12px;
  line-height: 1.5;
}
body:not([data-ds-dark-theme]) .dsh-vt-mon-alert {
  background: rgba(245, 158, 11, 0.12);
  border-color: rgba(180, 83, 9, 0.30);
  color: #92400e;
}
`;

    function applyCssVariables(cfg) {
      const rootStyle = document.documentElement.style;
      rootStyle.setProperty("--dsh-vt-dim", String(cfg.dimOpacity));
      rootStyle.setProperty("--dsh-vt-card-alpha", String(cfg.cardOpacity));
      rootStyle.setProperty("--dsh-vt-bubble-alpha", String(cfg.bubbleOpacity));
      rootStyle.setProperty("--dsh-vt-sidebar-alpha", String(cfg.sidebarOpacity));
      rootStyle.setProperty("--dsh-vt-composer-alpha", String(cfg.composerOpacity));
      rootStyle.setProperty("--dsh-vt-blur", cfg.blurPx + "px");
      rootStyle.setProperty("--dsh-vt-radius", cfg.borderRadiusPx + "px");

      // Media framing & color filters
      const posX = Number.isFinite(Number(cfg.posX)) ? Number(cfg.posX) : 50;
      const posY = Number.isFinite(Number(cfg.posY)) ? Number(cfg.posY) : 50;
      const scale = Number.isFinite(Number(cfg.mediaScale)) ? Number(cfg.mediaScale) : 1;
      const br = Number.isFinite(Number(cfg.brightness)) ? Number(cfg.brightness) : 1;
      const ct = Number.isFinite(Number(cfg.contrast)) ? Number(cfg.contrast) : 1;
      const sat = Number.isFinite(Number(cfg.saturate)) ? Number(cfg.saturate) : 1;
      const filterStr = (br === 1 && ct === 1 && sat === 1)
        ? "none"
        : ("brightness(" + br + ") contrast(" + ct + ") saturate(" + sat + ")");

      rootStyle.setProperty("--dsh-vt-pos-x", posX + "%");
      rootStyle.setProperty("--dsh-vt-pos-y", posY + "%");
      rootStyle.setProperty("--dsh-vt-scale", String(scale));
      rootStyle.setProperty("--dsh-vt-media-filter", filterStr);

      // Liquid Glass crystal blur & directional specular intensities
      const rawBlur = Number(cfg.blurPx) || 0;
      const lgBlur = rawBlur <= 0 ? 0 : Math.min(5, Math.max(0.5, rawBlur * 0.30));
      rootStyle.setProperty("--dsh-vt-lg-blur", lgBlur.toFixed(1) + "px");

      const spec = cfg.liquidGlass
        ? Math.min(1, Math.max(0, Number.isFinite(Number(cfg.specularIntensity)) ? Number(cfg.specularIntensity) : 0.72))
        : 0;
      rootStyle.setProperty("--dsh-vt-lg-sheen", (spec * 0.20).toFixed(3));
      rootStyle.setProperty("--dsh-vt-lg-hi", (spec * 0.86).toFixed(3));
      rootStyle.setProperty("--dsh-vt-lg-rim-hi", (spec * 0.96).toFixed(3));
      rootStyle.setProperty("--dsh-vt-lg-rim-mid", (spec * 0.34).toFixed(3));
      rootStyle.setProperty("--dsh-vt-lg-rim-bot", (spec * 0.52).toFixed(3));
      rootStyle.setProperty("--dsh-vt-lg-bevel-top", (spec * 0.66).toFixed(3));
      rootStyle.setProperty("--dsh-vt-lg-glow", (spec * 0.26).toFixed(3));

      // Light-mode balanced opacity offsets so dark ink remains readable on bright glass
      rootStyle.setProperty("--dsh-vt-light-dim", Math.min(0.85, cfg.dimOpacity * 0.82).toFixed(2));
      rootStyle.setProperty("--dsh-vt-light-card", Math.min(0.92, cfg.cardOpacity + 0.08).toFixed(2));
      rootStyle.setProperty("--dsh-vt-light-bubble", Math.min(0.94, cfg.bubbleOpacity + 0.10).toFixed(2));
      rootStyle.setProperty("--dsh-vt-light-sidebar", Math.min(0.94, cfg.sidebarOpacity + 0.08).toFixed(2));
      rootStyle.setProperty("--dsh-vt-light-composer", Math.min(0.95, cfg.composerOpacity + 0.10).toFixed(2));
    }

    function clearCssVariables() {
      const vars = [
        "--dsh-vt-dim",
        "--dsh-vt-card-alpha",
        "--dsh-vt-bubble-alpha",
        "--dsh-vt-sidebar-alpha",
        "--dsh-vt-composer-alpha",
        "--dsh-vt-blur",
        "--dsh-vt-radius",
        "--dsh-vt-pos-x",
        "--dsh-vt-pos-y",
        "--dsh-vt-scale",
        "--dsh-vt-media-filter",
        "--dsh-vt-lg-blur",
        "--dsh-vt-lg-sheen",
        "--dsh-vt-lg-hi",
        "--dsh-vt-lg-rim-hi",
        "--dsh-vt-lg-rim-mid",
        "--dsh-vt-lg-rim-bot",
        "--dsh-vt-lg-bevel-top",
        "--dsh-vt-lg-glow",
        "--dsh-vt-light-dim",
        "--dsh-vt-light-card",
        "--dsh-vt-light-bubble",
        "--dsh-vt-light-sidebar",
        "--dsh-vt-light-composer",
      ];
      for (const v of vars) {
        document.documentElement.style.removeProperty(v);
      }
    }

    const lgPanelState = {
      sidebarKey: "",
      composerKey: "",
      sidebarEl: null,
      composerEl: null,
      observer: null,
      rafId: null,
      probeTimer: null,
      probeCount: 0,
      activeHoverEl: null,
      pointerRafId: null,
      pendingPointer: null,
      onPointerMove: null,
      onPointerLeave: null,
    };

    function createSvgEl(tag) {
      return typeof document.createElementNS === "function"
        ? document.createElementNS(SVG_NS, tag)
        : document.createElement(tag);
    }

    function buildDisplacementMapUri(width, height, radiusPx) {
      const w = Math.max(40, Math.round(Number(width) || 280));
      const h = Math.max(36, Math.round(Number(height) || 120));
      const maxDim = Math.max(w, h);
      const scale = maxDim > 640 ? 640 / maxDim : 1;
      const cw = Math.max(24, Math.round(w * scale));
      const ch = Math.max(24, Math.round(h * scale));
      const r = Math.max(4, Math.min((Number(radiusPx) || 20) * scale, cw * 0.46, ch * 0.46));
      const bezel = Math.max(6, Math.min(14 * scale, Math.min(cw, ch) * 0.14));

      try {
        const canvas = document.createElement("canvas");
        canvas.width = cw;
        canvas.height = ch;
        const ctx2d = canvas.getContext && canvas.getContext("2d");
        if (ctx2d && typeof canvas.toDataURL === "function") {
          const imgData = ctx2d.createImageData(cw, ch);
          const data = imgData.data;
          const hx = cw * 0.5;
          const hy = ch * 0.5;
          const ix = hx - r;
          const iy = hy - r;

          for (let y = 0; y < ch; y++) {
            const py = (y + 0.5) - hy;
            const ay = Math.abs(py) - iy;
            const oy = ay > 0 ? ay : 0;
            const sy = py < 0 ? -1 : 1;

            for (let x = 0; x < cw; x++) {
              const px = (x + 0.5) - hx;
              const ax = Math.abs(px) - ix;
              const ox = ax > 0 ? ax : 0;
              const sx = px < 0 ? -1 : 1;

              const dist = Math.hypot(ox, oy) + Math.min(Math.max(ax, ay), 0) - r;
              const idx = (y * cw + x) * 4;

              if (dist < -bezel) {
                data[idx] = 128;
                data[idx + 1] = 128;
                data[idx + 2] = 128;
                data[idx + 3] = 255;
                continue;
              }

              let nx = 0;
              let ny = 0;
              if (ox > 0 || oy > 0) {
                const len = Math.hypot(ox, oy) || 1;
                nx = (sx * ox) / len;
                ny = (sy * oy) / len;
              } else if (ax > ay) {
                nx = sx;
              } else {
                ny = sy;
              }

              const t = Math.min(1, Math.max(0, (dist + bezel) / bezel));
              const m = Math.pow(Math.sin(t * Math.PI * 0.5), 1.85);
              data[idx] = Math.round(128 - 126 * nx * m);
              data[idx + 1] = Math.round(128 - 126 * ny * m);
              data[idx + 2] = 128;
              data[idx + 3] = 255;
            }
          }
          ctx2d.putImageData(imgData, 0, 0);
          return canvas.toDataURL("image/png");
        }
      } catch {
        // Fallback below for environments without 2D canvas
      }

      const fallbackSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + cw + '" height="' + ch + '" viewBox="0 0 ' + cw + ' ' + ch + '"><rect width="100%" height="100%" rx="' + Math.round(r) + '" fill="#808080"/></svg>';
      return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(fallbackSvg);
    }

    function ensureLiquidGlassFilterNode(defs, id, imgId, dispId, scaleVal) {
      const effectiveScale = (scaleVal * 0.85).toFixed(2);

      let filter = document.getElementById(id);
      if (!filter) {
        filter = createSvgEl("filter");
        filter.id = id;
        filter.setAttribute("x", "0%");
        filter.setAttribute("y", "0%");
        filter.setAttribute("width", "100%");
        filter.setAttribute("height", "100%");
        filter.setAttribute("color-interpolation-filters", "sRGB");

        const feImg = createSvgEl("feImage");
        feImg.id = imgId;
        feImg.setAttribute("x", "0%");
        feImg.setAttribute("y", "0%");
        feImg.setAttribute("width", "100%");
        feImg.setAttribute("height", "100%");
        feImg.setAttribute("preserveAspectRatio", "none");
        feImg.setAttribute("result", "map");

        const feDisp = createSvgEl("feDisplacementMap");
        feDisp.id = dispId;
        feDisp.setAttribute("in", "SourceGraphic");
        feDisp.setAttribute("in2", "map");
        feDisp.setAttribute("scale", effectiveScale);
        feDisp.setAttribute("xChannelSelector", "R");
        feDisp.setAttribute("yChannelSelector", "G");
        feDisp.setAttribute("result", "disp");

        const feComp = createSvgEl("feComposite");
        feComp.setAttribute("in", "disp");
        feComp.setAttribute("in2", "SourceGraphic");
        feComp.setAttribute("operator", "in");

        filter.appendChild(feImg);
        filter.appendChild(feDisp);
        filter.appendChild(feComp);
        defs.appendChild(filter);
      }

      const disp = document.getElementById(dispId);
      if (disp) disp.setAttribute("scale", effectiveScale);
    }

    function ensureLiquidGlassSvg(scaleVal) {
      let svg = document.getElementById(LG_SVG_ID);
      if (!svg && document.body) {
        svg = createSvgEl("svg");
        svg.id = LG_SVG_ID;
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("width", "0");
        svg.setAttribute("height", "0");
        svg.style.cssText = "position:fixed;width:0;height:0;pointer-events:none;overflow:hidden;";
        const defs = createSvgEl("defs");
        svg.appendChild(defs);
        document.body.prepend(svg);
      }
      if (!svg) return null;
      const defs = svg.firstChild || svg;
      ensureLiquidGlassFilterNode(defs, LG_SIDEBAR_FILTER_ID, LG_SIDEBAR_FILTER_ID + "-img", LG_SIDEBAR_FILTER_ID + "-disp", scaleVal);
      ensureLiquidGlassFilterNode(defs, LG_COMPOSER_FILTER_ID, LG_COMPOSER_FILTER_ID + "-img", LG_COMPOSER_FILTER_ID + "-disp", scaleVal);
      return svg;
    }

    function updateDisplacementTarget(slotName, filterId, el, padW, padH, radiusPx) {
      const w = Math.max(40, Math.round((el?.clientWidth || 280) - padW));
      const h = Math.max(36, Math.round((el?.clientHeight || 160) - padH));
      const quantW = Math.round(w / 4) * 4;
      const quantH = Math.round(h / 4) * 4;
      const nextKey = quantW + "x" + quantH + "@" + radiusPx;
      if (lgPanelState[slotName] === nextKey) return;
      lgPanelState[slotName] = nextKey;

      const feImg = document.getElementById(filterId + "-img");
      if (!feImg) return;
      const uri = buildDisplacementMapUri(w, h, radiusPx);
      feImg.setAttribute("href", uri);
      if (typeof feImg.setAttributeNS === "function") {
        feImg.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", uri);
      }
    }

    function clearPointerVarsOnElement(el) {
      if (!el || !el.style || typeof el.style.removeProperty !== "function") return;
      el.style.removeProperty("--dsh-vt-mx");
      el.style.removeProperty("--dsh-vt-my");
      el.style.removeProperty("--dsh-vt-lg-hover");
    }

    function attachLiquidPointerListeners() {
      if (lgPanelState.onPointerMove) return;

      const flushPointer = () => {
        lgPanelState.pointerRafId = null;
        const pt = lgPanelState.pendingPointer;
        lgPanelState.pendingPointer = null;
        if (!pt) return;

        let panel = pt.target && typeof pt.target.closest === "function"
          ? pt.target.closest('[class*="_sidebarCol"], [class*="_composerSeat"] [class*="_card"], [data-shortcut-modal="settings"], [class*="_mainPanel"][data-global-panel]:not(:has(.dsh-vt-mon))')
          : null;

        if (
          panel &&
          typeof panel.closest === "function" &&
          panel.closest('[data-sidebar-collapsed]') &&
          typeof document.documentElement?.hasAttribute === "function" &&
          document.documentElement.hasAttribute("data-windows-titlebar")
        ) {
          panel = null;
        }

        if (lgPanelState.activeHoverEl && lgPanelState.activeHoverEl !== panel) {
          if (lgPanelState.activeHoverEl.style) {
            lgPanelState.activeHoverEl.style.setProperty("--dsh-vt-lg-hover", "0");
          }
        }

        if (panel && typeof panel.getBoundingClientRect === "function" && panel.style) {
          const rect = panel.getBoundingClientRect();
          const isSidebar = typeof panel.matches === "function" && panel.matches('[class*="_sidebarCol"]');
          const isComposer = typeof panel.matches === "function" && panel.matches('[class*="_composerSeat"] [class*="_card"]');
          const ox = isSidebar ? 8 : 0;
          const oy = isSidebar ? 6 : 0;
          panel.style.setProperty("--dsh-vt-mx", (pt.x - rect.left - ox).toFixed(1) + "px");
          panel.style.setProperty("--dsh-vt-my", (pt.y - rect.top - oy).toFixed(1) + "px");
          panel.style.setProperty("--dsh-vt-lg-hover", "1");

          if ((isSidebar || isComposer) && panel !== lgPanelState.composerEl && panel !== lgPanelState.sidebarEl) {
            syncLiquidGlassFilters();
          }
        }

        lgPanelState.activeHoverEl = panel;
      };

      lgPanelState.onPointerMove = (e) => {
        lgPanelState.pendingPointer = {
          x: Number(e.clientX) || 0,
          y: Number(e.clientY) || 0,
          target: e.target || null,
        };
        if (lgPanelState.pointerRafId) return;
        const schedule = typeof requestAnimationFrame === "function" ? requestAnimationFrame : (fn) => setTimeout(fn, 16);
        lgPanelState.pointerRafId = schedule(flushPointer);
      };

      lgPanelState.onPointerLeave = () => {
        lgPanelState.pendingPointer = null;
        if (lgPanelState.activeHoverEl && lgPanelState.activeHoverEl.style) {
          lgPanelState.activeHoverEl.style.setProperty("--dsh-vt-lg-hover", "0");
        }
        lgPanelState.activeHoverEl = null;
      };

      if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
        window.addEventListener("pointermove", lgPanelState.onPointerMove, { passive: true });
      }
      if (document.documentElement && typeof document.documentElement.addEventListener === "function") {
        document.documentElement.addEventListener("pointerleave", lgPanelState.onPointerLeave, { passive: true });
      }
    }

    function syncLiquidGlassFilters() {
      const cfg = store.config;
      const enabled = Boolean(cfg.enabled && cfg.liquidGlass && store.media.exists && store.media.isSupported);
      const scaleVal = enabled ? Math.min(40, Math.max(0, Number(cfg.refractionStrength) || 0)) : 0;
      if (!enabled) return;

      attachLiquidPointerListeners();
      ensureLiquidGlassSvg(scaleVal);
      if (scaleVal <= 0) return;

      const sbEl = typeof document.querySelector === "function" ? document.querySelector('[class*="_sidebarCol"]') : null;
      const compEl = typeof document.querySelector === "function" ? document.querySelector('[class*="_composerSeat"] [class*="_card"]') : null;

      if (typeof ResizeObserver === "function") {
        if (!lgPanelState.observer) {
          lgPanelState.observer = new ResizeObserver(() => {
            if (lgPanelState.rafId) return;
            const schedule = typeof requestAnimationFrame === "function" ? requestAnimationFrame : (fn) => setTimeout(fn, 16);
            lgPanelState.rafId = schedule(() => {
              lgPanelState.rafId = null;
              syncLiquidGlassFilters();
            });
          });
        }
        if (sbEl && lgPanelState.sidebarEl !== sbEl) {
          lgPanelState.sidebarEl = sbEl;
          lgPanelState.observer.observe(sbEl);
        }
        if (compEl && lgPanelState.composerEl !== compEl) {
          lgPanelState.composerEl = compEl;
          lgPanelState.observer.observe(compEl);
        }
      }

      updateDisplacementTarget("sidebarKey", LG_SIDEBAR_FILTER_ID, sbEl, 18, 18, cfg.borderRadiusPx);
      updateDisplacementTarget("composerKey", LG_COMPOSER_FILTER_ID, compEl, 0, 0, cfg.borderRadiusPx);

      if ((!sbEl || !compEl) && lgPanelState.probeCount < 16 && !lgPanelState.probeTimer) {
        lgPanelState.probeCount++;
        lgPanelState.probeTimer = setTimeout(() => {
          lgPanelState.probeTimer = null;
          syncLiquidGlassFilters();
        }, 250);
      }
    }

    function cleanupLiquidGlass() {
      if (lgPanelState.probeTimer) {
        clearTimeout(lgPanelState.probeTimer);
        lgPanelState.probeTimer = null;
      }
      if (lgPanelState.rafId) {
        if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(lgPanelState.rafId);
        else clearTimeout(lgPanelState.rafId);
      }
      lgPanelState.rafId = null;
      if (lgPanelState.pointerRafId) {
        if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(lgPanelState.pointerRafId);
        else clearTimeout(lgPanelState.pointerRafId);
      }
      lgPanelState.pointerRafId = null;
      lgPanelState.pendingPointer = null;

      if (lgPanelState.onPointerMove && typeof window !== "undefined" && typeof window.removeEventListener === "function") {
        window.removeEventListener("pointermove", lgPanelState.onPointerMove);
      }
      if (lgPanelState.onPointerLeave && document.documentElement && typeof document.documentElement.removeEventListener === "function") {
        document.documentElement.removeEventListener("pointerleave", lgPanelState.onPointerLeave);
      }
      lgPanelState.onPointerMove = null;
      lgPanelState.onPointerLeave = null;

      clearPointerVarsOnElement(lgPanelState.activeHoverEl);
      clearPointerVarsOnElement(lgPanelState.sidebarEl);
      clearPointerVarsOnElement(lgPanelState.composerEl);
      lgPanelState.activeHoverEl = null;

      if (lgPanelState.observer) {
        lgPanelState.observer.disconnect();
        lgPanelState.observer = null;
      }
      lgPanelState.sidebarEl = null;
      lgPanelState.composerEl = null;
      lgPanelState.sidebarKey = "";
      lgPanelState.composerKey = "";
      lgPanelState.probeCount = 0;
      const svg = document.getElementById(LG_SVG_ID);
      if (svg) svg.remove();
    }

    function ensureStyleTag() {
      let el = document.getElementById(STYLE_ID);
      if (!el) {
        el = document.createElement("style");
        el.id = STYLE_ID;
        el.textContent = THEME_CSS;
        (document.head || document.documentElement).appendChild(el);
      } else if (el.textContent !== THEME_CSS) {
        el.textContent = THEME_CSS;
      }
      return el;
    }

    function ensureBackgroundRoot() {
      let root = document.getElementById(ROOT_ID);
      if (!root && document.body) {
        root = document.createElement("div");
        root.id = ROOT_ID;
        const scrim = document.createElement("div");
        scrim.id = SCRIM_ID;
        root.appendChild(scrim);
        document.body.prepend(root);
      }
      return root;
    }

    let currentRenderedType = "";
    let currentRenderedPrimary = "";
    let currentRenderedFallback = "";

    function hasOpenModal() {
      return Boolean(document.body && document.body.querySelector('[role="dialog"], [aria-modal="true"], [data-shortcut-modal]'));
    }

    function syncVideoProperties(mediaEl) {
      if (!mediaEl || mediaEl.tagName !== "VIDEO") return;
      const rate = Number(store.config.playbackRate);
      if (Number.isFinite(rate) && rate >= 0.25 && rate <= 2.0) {
        if (mediaEl.playbackRate !== rate) mediaEl.playbackRate = rate;
      }
      const nextMuted = Boolean(store.config.muted);
      if (mediaEl.muted !== nextMuted) mediaEl.muted = nextMuted;
      if (mediaEl.defaultMuted !== nextMuted) mediaEl.defaultMuted = nextMuted;
      const vol = Math.min(1, Math.max(0, Number(store.config.volume) || 0));
      if (mediaEl.volume !== vol) mediaEl.volume = vol;
    }

    function syncPlaybackState() {
      const mediaEl = document.getElementById(MEDIA_ID);
      if (!mediaEl || mediaEl.tagName !== "VIDEO") return;
      syncVideoProperties(mediaEl);
      const shouldPause =
        !store.config.enabled ||
        Boolean(store.config.videoPaused) ||
        document.hidden ||
        (Boolean(store.config.pauseOnModal) && hasOpenModal());
      if (shouldPause) {
        if (!mediaEl.paused) mediaEl.pause();
      } else if (mediaEl.paused) {
        mediaEl.play().catch(() => {
          if (!mediaEl.muted) {
            mediaEl.muted = true;
            mediaEl.play().catch(() => {});
          }
        });
      }
    }

    function syncBackgroundDom() {
      ensureStyleTag();
      const cfg = store.config;
      const media = store.media;
      applyCssVariables(cfg);

      const primaryUrl = media.mediaUrl || media.fallbackUrl || "";
      const fallbackUrl = media.fallbackUrl || "";
      const active = Boolean(cfg.enabled && media.exists && media.isSupported && primaryUrl);
      const liquidActive = Boolean(active && cfg.liquidGlass);
      const refractActive = Boolean(liquidActive && Number(cfg.refractionStrength) > 0);
      document.documentElement.setAttribute("data-dsh-lucid-studio", active ? "on" : "off");
      document.documentElement.setAttribute("data-dsh-liquid-glass", liquidActive ? "on" : "off");
      document.documentElement.setAttribute("data-dsh-liquid-refract", refractActive ? "on" : "off");
      if (document.body) {
        document.body.style.setProperty("--dsh-vt-active", active ? "1" : "0");
      }
      if (liquidActive) {
        syncLiquidGlassFilters();
      } else {
        cleanupLiquidGlass();
      }

      const root = ensureBackgroundRoot();
      if (!root) return;

      if (!active) {
        const existingMedia = document.getElementById(MEDIA_ID);
        if (existingMedia) {
          if (existingMedia.tagName === "VIDEO") existingMedia.pause();
          existingMedia.remove();
        }
        currentRenderedType = "";
        currentRenderedPrimary = "";
        currentRenderedFallback = "";
        return;
      }

      if (
        media.mediaType === currentRenderedType &&
        primaryUrl === currentRenderedPrimary &&
        fallbackUrl === currentRenderedFallback &&
        document.getElementById(MEDIA_ID)
      ) {
        syncPlaybackState();
        return;
      }

      const oldMedia = document.getElementById(MEDIA_ID);
      if (oldMedia) {
        if (oldMedia.tagName === "VIDEO") oldMedia.pause();
        oldMedia.remove();
      }

      const scrim = document.getElementById(SCRIM_ID);
      let el;
      let triedFallback = false;

      if (media.mediaType === "video") {
        el = document.createElement("video");
        el.autoplay = true;
        el.muted = Boolean(cfg.muted);
        el.loop = true;
        el.playsInline = true;
        el.preload = "auto";
        el.disablePictureInPicture = true;
        el.defaultMuted = Boolean(cfg.muted);
        el.playbackRate = Number(cfg.playbackRate) || 1;
        el.volume = Math.min(1, Math.max(0, Number(cfg.volume) || 0));
        el.addEventListener("loadedmetadata", () => syncPlaybackState());
      } else {
        el = document.createElement("img");
        el.alt = "";
        el.decoding = "async";
      }

      el.id = MEDIA_ID;
      el.addEventListener("error", () => {
        if (!triedFallback && fallbackUrl && el.getAttribute("src") !== fallbackUrl) {
          triedFallback = true;
          el.src = fallbackUrl;
          if (el.tagName === "VIDEO") {
            el.load();
            syncPlaybackState();
          }
        }
      });

      el.src = primaryUrl;
      currentRenderedType = media.mediaType;
      currentRenderedPrimary = primaryUrl;
      currentRenderedFallback = fallbackUrl;

      if (scrim && scrim.parentNode === root) {
        root.insertBefore(el, scrim);
      } else {
        root.appendChild(el);
      }
      syncPlaybackState();
    }

    async function apiFetch(endpoint, options = {}) {
      const res = await fetch(API_BASE + endpoint, {
        credentials: "same-origin",
        ...options,
      });
      const json = await res.json().catch(() => ({ ok: false, error: "HTTP " + res.status }));
      if (!res.ok || !json.ok) {
        const err = new Error(json.error || "HTTP " + res.status);
        err.status = res.status;
        throw err;
      }
      return json;
    }

    let rotateTimer = null;
    let rotateSignature = "";

    function stopRotationTimer() {
      if (rotateTimer) {
        clearInterval(rotateTimer);
        rotateTimer = null;
      }
      rotateSignature = "";
    }

    function syncRotationTimer() {
      const intervalMin = Number(store.config.rotateIntervalMin) || 0;
      const eligible = Boolean(store.config.enabled && intervalMin > 0 && store.library.length >= 2);
      if (!eligible) {
        stopRotationTimer();
        return;
      }
      const nextSig = intervalMin + "|" + store.config.rotateOrder;
      if (rotateTimer && rotateSignature === nextSig) return;
      stopRotationTimer();
      rotateSignature = nextSig;
      rotateTimer = setInterval(() => {
        if (document.hidden || !store.config.enabled || store.library.length < 2) return;
        void apiFetch("/library/next", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ random: store.config.rotateOrder === "random" }),
        })
          .then((data) => applyServerPayload(data))
          .catch(() => {});
      }, intervalMin * 60 * 1000);
    }

    function applyServerPayload(payload) {
      if (!payload) return;
      if (payload.config) {
        const merged = { ...DEFAULT_CONFIG, ...store.config, ...payload.config };
        if (Object.prototype.hasOwnProperty.call(payload.config, "dockCollapsed")) {
          writeLocalDockCollapsed(Boolean(merged.dockCollapsed));
        } else {
          const localFold = readLocalDockCollapsed();
          if (localFold !== null) merged.dockCollapsed = localFold;
        }
        store.config = merged;
      }
      if (payload.media) store.media = { ...EMPTY_MEDIA, ...payload.media };
      if (Array.isArray(payload.library)) store.library = payload.library;
      if (typeof payload.ffmpegAvailable === "boolean") store.ffmpegAvailable = payload.ffmpegAvailable;
      store.loaded = true;
      syncBackgroundDom();
      syncRotationTimer();
      emitStore();
    }

    function setDockCollapsed(nextVal) {
      const collapsed = Boolean(nextVal);
      writeLocalDockCollapsed(collapsed);
      previewAndSavePartial({ dockCollapsed: collapsed }, true);
    }

    async function loadConfig() {
      try {
        const data = await apiFetch("/config");
        store.error = "";
        applyServerPayload(data);
        return true;
      } catch (err) {
        store.error = t("applyFailed") + (err?.message || "network error");
        emitStore();
        return false;
      }
    }

    let saveTimer = null;

    function previewAndSavePartial(patch, immediate = false) {
      store.config = { ...store.config, ...patch };
      store.notice = "";
      store.error = "";
      syncBackgroundDom();
      emitStore();

      if (saveTimer) {
        clearTimeout(saveTimer);
        saveTimer = null;
      }

      const persist = async () => {
        try {
          const data = await apiFetch("/config", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(patch),
          });
          applyServerPayload(data);
        } catch (err) {
          store.error = t("applyFailed") + (err?.message || "save failed");
          emitStore();
        }
      };

      if (immediate) {
        void persist();
      } else {
        saveTimer = setTimeout(() => {
          saveTimer = null;
          void persist();
        }, 150);
      }
    }

    function VideoThemeSettingsIcon(props) {
      const size = (props && props.size) || 18;
      return h(
        "svg",
        {
          viewBox: "0 0 24 24",
          width: size,
          height: size,
          fill: "none",
          stroke: "currentColor",
          strokeWidth: 1.8,
          strokeLinecap: "round",
          strokeLinejoin: "round",
          className: props && props.className ? props.className : undefined,
        },
        h("rect", { x: 3, y: 4, width: 18, height: 14, rx: 3 }),
        h("path", { d: "M10 8.5L15 11L10 13.5V8.5Z", fill: "currentColor", stroke: "none" }),
        h("path", { d: "M8 21H16" })
      );
    }

    function ToggleRow({ label, hint, checked, onToggle }) {
      return h(
        "div",
        { className: "dsh-vt-row" },
        h(
          "div",
          { className: "dsh-vt-row-meta" },
          h("span", { className: "dsh-vt-label" }, label),
          hint ? h("span", { className: "dsh-vt-hint" }, hint) : null
        ),
        h(
          "button",
          {
            type: "button",
            role: "switch",
            "aria-checked": String(Boolean(checked)),
            "data-checked": String(Boolean(checked)),
            className: "dsh-vt-switch",
            onClick: () => onToggle(!checked),
          },
          h("span", { className: "dsh-vt-switch-thumb" })
        )
      );
    }

    let previewingCount = 0;

    function setSettingsPreviewing(active) {
      previewingCount = Math.max(0, previewingCount + (active ? 1 : -1));
      if (!document.documentElement) return;
      if (previewingCount > 0) {
        document.documentElement.setAttribute("data-dsh-vt-previewing", "on");
      } else {
        document.documentElement.removeAttribute("data-dsh-vt-previewing");
      }
    }

    function SliderControl({ label, value, min, max, step, unit, onChange }) {
      const activeRef = useRef(false);
      const endPreviewRef = useRef(null);

      const endPreview = () => {
        if (!activeRef.current) return;
        activeRef.current = false;
        if (typeof window !== "undefined" && typeof window.removeEventListener === "function" && endPreviewRef.current) {
          window.removeEventListener("pointerup", endPreviewRef.current);
          window.removeEventListener("pointercancel", endPreviewRef.current);
        }
        setSettingsPreviewing(false);
      };
      endPreviewRef.current = endPreview;

      const startPreview = () => {
        if (activeRef.current) return;
        activeRef.current = true;
        setSettingsPreviewing(true);
        if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
          window.addEventListener("pointerup", endPreview);
          window.addEventListener("pointercancel", endPreview);
        }
      };

      useEffect(() => () => endPreview(), []);

      const displayVal = step < 1
        ? Number(value).toFixed(2) + (unit || "")
        : Math.round(Number(value)) + (unit || "");
      return h(
        "div",
        { className: "dsh-vt-slider-block" },
        h(
          "div",
          { className: "dsh-vt-slider-head" },
          h("span", { className: "dsh-vt-label" }, label),
          h("span", { className: "dsh-vt-slider-val" }, displayVal)
        ),
        h("input", {
          type: "range",
          className: "dsh-vt-range",
          min,
          max,
          step,
          value,
          onPointerDown: startPreview,
          onPointerUp: endPreview,
          onPointerCancel: endPreview,
          onBlur: endPreview,
          onChange: (e) => onChange(Number(e.target.value)),
        })
      );
    }

    function LibraryThumbCard({ item, disabled, onSelect, onDelete }) {
      const [useFallback, setUseFallback] = useState(false);
      const baseSrc = useFallback ? (item.fallbackPreviewUrl || "") : (item.previewUrl || item.fallbackPreviewUrl || "");
      const mediaNode = item.mediaType === "video"
        ? h("video", {
            src: baseSrc ? baseSrc + "#t=0.1" : "",
            muted: true,
            playsInline: true,
            preload: "metadata",
            onError: () => { if (!useFallback) setUseFallback(true); },
          })
        : h("img", {
            src: baseSrc,
            alt: item.fileName,
            loading: "lazy",
            onError: () => { if (!useFallback) setUseFallback(true); },
          });

      return h(
        "div",
        {
          className: "dsh-vt-thumb-card",
          "data-active": String(Boolean(item.active)),
          role: "button",
          tabIndex: 0,
          onClick: () => { if (!disabled) onSelect(item.fileName); },
          onKeyDown: (e) => {
            if ((e.key === "Enter" || e.key === " ") && !disabled) {
              e.preventDefault();
              onSelect(item.fileName);
            }
          },
        },
        h(
          "div",
          { className: "dsh-vt-thumb-media" },
          mediaNode,
          h(
            "span",
            {
              className: "dsh-vt-thumb-badge",
              "data-active": String(Boolean(item.active)),
            },
            item.active
              ? t("libraryActive")
              : (item.mediaType === "video" ? t("videoBadge") : t("imageBadge"))
          ),
          h(
            "button",
            {
              type: "button",
              className: "dsh-vt-thumb-del",
              title: t("libraryDeleteTitle"),
              "aria-label": t("libraryDeleteTitle"),
              disabled,
              onClick: (e) => {
                e.stopPropagation();
                if (!disabled) onDelete(item.fileName);
              },
            },
            "×"
          )
        ),
        h(
          "div",
          { className: "dsh-vt-thumb-meta" },
          h("span", { className: "dsh-vt-thumb-name", title: item.fileName }, item.fileName),
          h("span", { className: "dsh-vt-thumb-size" }, formatBytes(item.sizeBytes))
        )
      );
    }

    function VideoThemeSettingsSection() {
      const [, setTick] = useState(0);
      const [pathInput, setPathInput] = useState(store.config.mediaPath || "");
      const lastSyncedPathRef = useRef(store.config.mediaPath || "");
      const [uploading, setUploading] = useState(false);
      const [uploadProgress, setUploadProgress] = useState(null);
      const [dragActive, setDragActive] = useState(false);
      const [libraryBusy, setLibraryBusy] = useState(false);
      const [transcoding, setTranscoding] = useState(false);
      const fileRef = useRef(null);

      useEffect(() => {
        const unsubscribe = subscribeStore(() => {
          setTick((n) => n + 1);
          const nextMediaPath = store.config.mediaPath || "";
          if (nextMediaPath !== lastSyncedPathRef.current) {
            lastSyncedPathRef.current = nextMediaPath;
            setPathInput(nextMediaPath);
          }
        });
        if (!store.loaded) {
          void loadConfig();
        }
        return unsubscribe;
      }, []);

      const cfg = store.config;
      const media = store.media;
      const library = store.library || [];
      const mediaValid = Boolean(media.exists && media.isSupported);

      async function handleApplyPath() {
        store.notice = "";
        store.error = "";
        try {
          const data = await apiFetch("/config", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mediaPath: pathInput.trim(), enabled: true }),
          });
          store.notice = t("savedDone");
          applyServerPayload(data);
        } catch (err) {
          store.error = t("applyFailed") + (err?.message || "invalid path");
          emitStore();
        }
      }

      async function uploadFiles(fileList) {
        const files = Array.from(fileList || []).filter(Boolean);
        if (files.length === 0) return;
        setUploading(true);
        setUploadProgress({ done: 0, total: files.length });
        store.notice = "";
        store.error = "";
        emitStore();
        try {
          let lastData = null;
          for (let i = 0; i < files.length; i++) {
            const file = files[i];
            setUploadProgress({ done: i + 1, total: files.length });
            const headers = {
              "Content-Type": file.type || "application/octet-stream",
              "X-File-Name": encodeURIComponent(file.name),
            };
            if (i < files.length - 1) {
              headers["X-No-Activate"] = "1";
            }
            lastData = await apiFetch("/upload", {
              method: "POST",
              headers,
              body: file,
            });
          }
          store.notice = t("savedDone");
          if (lastData) applyServerPayload(lastData);
        } catch (err) {
          store.error = t("applyFailed") + (err?.message || "upload error");
          emitStore();
        } finally {
          setUploading(false);
          setUploadProgress(null);
        }
      }

      function handleFileInput(e) {
        const list = e.target.files ? Array.from(e.target.files) : [];
        e.target.value = "";
        if (list.length > 0) void uploadFiles(list);
      }

      async function handleSelectLibraryItem(fileName) {
        setLibraryBusy(true);
        store.notice = "";
        store.error = "";
        emitStore();
        try {
          const data = await apiFetch("/library/select", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fileName }),
          });
          store.notice = t("savedDone");
          applyServerPayload(data);
        } catch (err) {
          store.error = t("applyFailed") + (err?.message || "select failed");
          emitStore();
        } finally {
          setLibraryBusy(false);
        }
      }

      async function handleDeleteLibraryItem(fileName) {
        setLibraryBusy(true);
        store.notice = "";
        store.error = "";
        emitStore();
        try {
          const data = await apiFetch("/library/delete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fileName }),
          });
          store.notice = t("savedDone");
          applyServerPayload(data);
        } catch (err) {
          store.error = t("applyFailed") + (err?.message || "delete failed");
          emitStore();
        } finally {
          setLibraryBusy(false);
        }
      }

      async function handleNextLibraryItem(random) {
        setLibraryBusy(true);
        store.notice = "";
        store.error = "";
        emitStore();
        try {
          const data = await apiFetch("/library/next", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ random: Boolean(random) }),
          });
          applyServerPayload(data);
        } catch (err) {
          store.error = t("applyFailed") + (err?.message || "switch failed");
          emitStore();
        } finally {
          setLibraryBusy(false);
        }
      }

      async function handleTranscode() {
        setTranscoding(true);
        store.notice = "";
        store.error = "";
        emitStore();
        try {
          const data = await apiFetch("/transcode", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mediaPath: cfg.mediaPath }),
          });
          store.notice = t("savedDone");
          applyServerPayload(data);
        } catch (err) {
          store.error = t("applyFailed") + (err?.message || "transcode error");
          emitStore();
        } finally {
          setTranscoding(false);
        }
      }

      async function handleReset() {
        store.notice = "";
        store.error = "";
        try {
          const data = await apiFetch("/reset", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ keepMedia: true }),
          });
          store.notice = t("resetDone");
          applyServerPayload(data);
        } catch (err) {
          store.error = t("applyFailed") + (err?.message || "reset error");
          emitStore();
        }
      }

      const statusText = mediaValid
        ? (media.fileName + " · " + (media.mediaType === "video" ? t("videoBadge") : t("imageBadge")) + " · " + formatBytes(media.sizeBytes))
        : (cfg.mediaPath ? t("missingMedia") : t("noMedia"));

      const uploadLabel = uploadProgress && uploadProgress.total > 1
        ? t("importingProgress").replace("{done}", String(uploadProgress.done)).replace("{total}", String(uploadProgress.total))
        : (uploading ? t("importing") : t("importFile"));

      const intervalOptions = [0, 5, 15, 30, 60];

      return h(
        "div",
        { className: "dsh-vt-settings" },
        h(
          "div",
          { className: "dsh-vt-header" },
          h("h3", { className: "dsh-vt-title" }, t("title")),
          h("p", { className: "dsh-vt-sub" }, t("subtitle"))
        ),

        store.error ? h("div", { className: "dsh-vt-msg", "data-kind": "error" }, store.error) : null,
        !store.error && store.notice ? h("div", { className: "dsh-vt-msg" }, store.notice) : null,

        h(
          "div",
          { className: "dsh-vt-card" },
          h(ToggleRow, {
            label: t("enabled"),
            hint: t("enabledHint"),
            checked: cfg.enabled,
            onToggle: (next) => previewAndSavePartial({ enabled: next }, true),
          }),
          h(
            "div",
            { className: "dsh-vt-row" },
            h(
              "div",
              { className: "dsh-vt-row-meta" },
              h("span", { className: "dsh-vt-label" }, t("mediaStatus")),
              h("span", { className: "dsh-vt-hint" }, statusText)
            ),
            h(
              "span",
              {
                className: "dsh-vt-badge",
                "data-state": mediaValid ? "ok" : "warn",
              },
              mediaValid ? (media.mediaType === "video" ? t("videoBadge") : t("imageBadge")) : "!"
            )
          ),
          h("input", {
            ref: fileRef,
            type: "file",
            multiple: true,
            accept: ".mp4,.webm,.mov,.m4v,.png,.jpg,.jpeg,.webp,.gif,.avif",
            style: { display: "none" },
            onChange: handleFileInput,
          }),
          h(
            "div",
            {
              className: "dsh-vt-dropzone",
              "data-dragging": String(dragActive),
              onClick: () => { if (!uploading && fileRef.current) fileRef.current.click(); },
              onDragOver: (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!dragActive) setDragActive(true);
              },
              onDragLeave: (e) => {
                e.preventDefault();
                e.stopPropagation();
                setDragActive(false);
              },
              onDrop: (e) => {
                e.preventDefault();
                e.stopPropagation();
                setDragActive(false);
                if (!uploading && e.dataTransfer?.files?.length) {
                  void uploadFiles(e.dataTransfer.files);
                }
              },
            },
            h("span", { className: "dsh-vt-label" }, uploadLabel),
            h("span", { className: "dsh-vt-hint" }, t("dropHint"))
          ),
          h(
            "div",
            { className: "dsh-vt-row" },
            h("span", { className: "dsh-vt-section-title" }, t("libraryTitle") + " (" + library.length + ")"),
            library.length > 1
              ? h(
                  "div",
                  { className: "dsh-vt-actions" },
                  h(
                    "button",
                    {
                      type: "button",
                      className: "dsh-vt-btn",
                      disabled: libraryBusy,
                      onClick: () => void handleNextLibraryItem(false),
                    },
                    t("nextBtn")
                  ),
                  h(
                    "button",
                    {
                      type: "button",
                      className: "dsh-vt-btn",
                      disabled: libraryBusy,
                      onClick: () => void handleNextLibraryItem(true),
                    },
                    t("randomBtn")
                  )
                )
              : null
          ),
          library.length > 0
            ? h(
                "div",
                { className: "dsh-vt-gallery" },
                library.map((item) =>
                  h(LibraryThumbCard, {
                    key: item.fileName,
                    item,
                    disabled: libraryBusy || uploading,
                    onSelect: (name) => void handleSelectLibraryItem(name),
                    onDelete: (name) => void handleDeleteLibraryItem(name),
                  })
                )
              )
            : h("span", { className: "dsh-vt-hint" }, t("libraryEmpty")),
          h(
            "div",
            { className: "dsh-vt-slider-block" },
            h("span", { className: "dsh-vt-label" }, t("localPathLabel")),
            h(
              "div",
              { className: "dsh-vt-input-group" },
              h("input", {
                type: "text",
                className: "dsh-vt-input",
                value: pathInput,
                placeholder: t("localPathPlaceholder"),
                onChange: (e) => setPathInput(e.target.value),
                onKeyDown: (e) => {
                  if (e.key === "Enter") void handleApplyPath();
                },
              }),
              h(
                "button",
                {
                  type: "button",
                  className: "dsh-vt-btn dsh-vt-btn-primary",
                  onClick: () => void handleApplyPath(),
                },
                t("applyPath")
              )
            )
          ),
          store.ffmpegAvailable && mediaValid && media.mediaType === "video"
            ? h(
                "div",
                { className: "dsh-vt-actions" },
                h(
                  "button",
                  {
                    type: "button",
                    className: "dsh-vt-btn",
                    disabled: transcoding,
                    onClick: () => void handleTranscode(),
                  },
                  transcoding ? t("transcoding") : t("transcodeBtn")
                )
              )
            : null,
          !store.ffmpegAvailable
            ? h("span", { className: "dsh-vt-hint" }, t("transcodeUnavailable"))
            : null
        ),

        h(
          "div",
          { className: "dsh-vt-card" },
          h("span", { className: "dsh-vt-section-title" }, t("playbackSection")),
          h(ToggleRow, {
            label: t("videoPaused"),
            hint: t("videoPausedHint"),
            checked: cfg.videoPaused,
            onToggle: (next) => previewAndSavePartial({ videoPaused: next }, true),
          }),
          h(SliderControl, {
            label: t("playbackRate"),
            value: cfg.playbackRate,
            min: 0.25,
            max: 2.00,
            step: 0.05,
            unit: "x",
            onChange: (v) => previewAndSavePartial({ playbackRate: v }),
          }),
          h(ToggleRow, {
            label: t("muted"),
            hint: t("mutedHint"),
            checked: cfg.muted,
            onToggle: (next) => previewAndSavePartial({ muted: next }, true),
          }),
          !cfg.muted
            ? h(SliderControl, {
                label: t("volume"),
                value: cfg.volume,
                min: 0.00,
                max: 1.00,
                step: 0.01,
                onChange: (v) => previewAndSavePartial({ volume: v }),
              })
            : null
        ),

        h(
          "div",
          { className: "dsh-vt-card" },
          h("span", { className: "dsh-vt-section-title" }, t("framingSection")),
          h(SliderControl, {
            label: t("brightness"),
            value: cfg.brightness,
            min: 0.30,
            max: 1.80,
            step: 0.02,
            onChange: (v) => previewAndSavePartial({ brightness: v }),
          }),
          h(SliderControl, {
            label: t("contrast"),
            value: cfg.contrast,
            min: 0.50,
            max: 1.80,
            step: 0.02,
            onChange: (v) => previewAndSavePartial({ contrast: v }),
          }),
          h(SliderControl, {
            label: t("saturate"),
            value: cfg.saturate,
            min: 0.00,
            max: 2.00,
            step: 0.02,
            onChange: (v) => previewAndSavePartial({ saturate: v }),
          }),
          h(SliderControl, {
            label: t("posX"),
            value: cfg.posX,
            min: 0,
            max: 100,
            step: 1,
            unit: "%",
            onChange: (v) => previewAndSavePartial({ posX: v }),
          }),
          h(SliderControl, {
            label: t("posY"),
            value: cfg.posY,
            min: 0,
            max: 100,
            step: 1,
            unit: "%",
            onChange: (v) => previewAndSavePartial({ posY: v }),
          }),
          h(SliderControl, {
            label: t("mediaScale"),
            value: cfg.mediaScale,
            min: 1.00,
            max: 2.00,
            step: 0.02,
            unit: "x",
            onChange: (v) => previewAndSavePartial({ mediaScale: v }),
          })
        ),

        h(
          "div",
          { className: "dsh-vt-card" },
          h("span", { className: "dsh-vt-section-title" }, t("rotationSection")),
          h(ToggleRow, {
            label: t("rotateOnStartup"),
            hint: t("rotateOnStartupHint"),
            checked: cfg.rotateOnStartup,
            onToggle: (next) => previewAndSavePartial({ rotateOnStartup: next }, true),
          }),
          h(
            "div",
            { className: "dsh-vt-slider-block" },
            h("span", { className: "dsh-vt-label" }, t("rotateInterval")),
            h(
              "div",
              { className: "dsh-vt-pill-group" },
              intervalOptions.map((mins) =>
                h(
                  "button",
                  {
                    key: String(mins),
                    type: "button",
                    className: "dsh-vt-pill",
                    "data-active": String(Number(cfg.rotateIntervalMin) === mins),
                    onClick: () => previewAndSavePartial({ rotateIntervalMin: mins }, true),
                  },
                  mins === 0 ? t("rotateOff") : (mins + t("rotateMinSuffix"))
                )
              )
            )
          ),
          h(
            "div",
            { className: "dsh-vt-slider-block" },
            h("span", { className: "dsh-vt-label" }, t("rotateOrder")),
            h(
              "div",
              { className: "dsh-vt-pill-group" },
              h(
                "button",
                {
                  type: "button",
                  className: "dsh-vt-pill",
                  "data-active": String(cfg.rotateOrder !== "random"),
                  onClick: () => previewAndSavePartial({ rotateOrder: "sequential" }, true),
                },
                t("rotateSequential")
              ),
              h(
                "button",
                {
                  type: "button",
                  className: "dsh-vt-pill",
                  "data-active": String(cfg.rotateOrder === "random"),
                  onClick: () => previewAndSavePartial({ rotateOrder: "random" }, true),
                },
                t("rotateRandom")
              )
            )
          ),
          library.length < 2
            ? h("span", { className: "dsh-vt-hint" }, t("rotateNeedTwo"))
            : null
        ),

        h(
          "div",
          { className: "dsh-vt-card" },
          h("span", { className: "dsh-vt-section-title" }, t("appearanceSection")),
          h(SliderControl, {
            label: t("dimOpacity"),
            value: cfg.dimOpacity,
            min: 0.00,
            max: 0.85,
            step: 0.01,
            onChange: (v) => previewAndSavePartial({ dimOpacity: v }),
          }),
          h(SliderControl, {
            label: t("cardOpacity"),
            value: cfg.cardOpacity,
            min: 0.04,
            max: 0.90,
            step: 0.01,
            onChange: (v) => previewAndSavePartial({ cardOpacity: v }),
          }),
          h(SliderControl, {
            label: t("bubbleOpacity"),
            value: cfg.bubbleOpacity,
            min: 0.04,
            max: 0.92,
            step: 0.01,
            onChange: (v) => previewAndSavePartial({ bubbleOpacity: v }),
          }),
          h(SliderControl, {
            label: t("sidebarOpacity"),
            value: cfg.sidebarOpacity,
            min: 0.04,
            max: 0.92,
            step: 0.01,
            onChange: (v) => previewAndSavePartial({ sidebarOpacity: v }),
          }),
          h(SliderControl, {
            label: t("composerOpacity"),
            value: cfg.composerOpacity,
            min: 0.04,
            max: 0.92,
            step: 0.01,
            onChange: (v) => previewAndSavePartial({ composerOpacity: v }),
          }),
          h(SliderControl, {
            label: t("blurPx"),
            value: cfg.blurPx,
            min: 0,
            max: 32,
            step: 1,
            unit: " px",
            onChange: (v) => previewAndSavePartial({ blurPx: v }),
          }),
          h(SliderControl, {
            label: t("borderRadiusPx"),
            value: cfg.borderRadiusPx,
            min: 8,
            max: 28,
            step: 1,
            unit: " px",
            onChange: (v) => previewAndSavePartial({ borderRadiusPx: v }),
          })
        ),

        h(
          "div",
          { className: "dsh-vt-card" },
          h("span", { className: "dsh-vt-section-title" }, t("liquidGlassSection")),
          h(ToggleRow, {
            label: t("liquidGlass"),
            hint: t("liquidGlassHint"),
            checked: cfg.liquidGlass,
            onToggle: (next) => previewAndSavePartial({ liquidGlass: next }, true),
          }),
          cfg.liquidGlass
            ? h(SliderControl, {
                label: t("refractionStrength"),
                value: cfg.refractionStrength,
                min: 0,
                max: 40,
                step: 1,
                unit: " px",
                onChange: (v) => previewAndSavePartial({ refractionStrength: v }),
              })
            : null,
          cfg.liquidGlass
            ? h(SliderControl, {
                label: t("specularIntensity"),
                value: cfg.specularIntensity,
                min: 0.00,
                max: 1.00,
                step: 0.01,
                onChange: (v) => previewAndSavePartial({ specularIntensity: v }),
              })
            : null
        ),

        h(
          "div",
          { className: "dsh-vt-card" },
          h("span", { className: "dsh-vt-section-title" }, t("monitorSection")),
          h(ToggleRow, {
            label: t("dockEnabled"),
            hint: t("dockEnabledHint"),
            checked: cfg.dockEnabled,
            onToggle: (next) => previewAndSavePartial({ dockEnabled: next }, true),
          }),
          h(ToggleRow, {
            label: t("monitorEnabled"),
            hint: t("monitorEnabledHint"),
            checked: cfg.monitorEnabled,
            onToggle: (next) => previewAndSavePartial({ monitorEnabled: next }, true),
          }),
          h(ToggleRow, {
            label: t("autoCompactEnabled"),
            hint: t("autoCompactEnabledHint"),
            checked: cfg.autoCompactEnabled,
            onToggle: (next) => previewAndSavePartial({ autoCompactEnabled: next }, true),
          }),
          cfg.autoCompactEnabled
            ? h(SliderControl, {
                label: t("autoCompactThreshold"),
                value: cfg.autoCompactThreshold,
                min: 40,
                max: 95,
                step: 1,
                unit: "%",
                onChange: (v) => previewAndSavePartial({ autoCompactThreshold: v }),
              })
            : null,
          h(
            "div",
            { className: "dsh-vt-row" },
            h("span", { className: "dsh-vt-label" }, t("monitorCurrency")),
            h(
              "div",
              { className: "dsh-vt-pill-group" },
              h(
                "button",
                {
                  type: "button",
                  className: "dsh-vt-pill",
                  "data-active": String(cfg.monitorCurrency !== "usd"),
                  onClick: () => previewAndSavePartial({ monitorCurrency: "cny" }, true),
                },
                t("currencyCny")
              ),
              h(
                "button",
                {
                  type: "button",
                  className: "dsh-vt-pill",
                  "data-active": String(cfg.monitorCurrency === "usd"),
                  onClick: () => previewAndSavePartial({ monitorCurrency: "usd" }, true),
                },
                t("currencyUsd")
              )
            )
          ),
          h(
            "div",
            { className: "dsh-vt-actions" },
            h(
              "button",
              {
                type: "button",
                className: "dsh-vt-btn dsh-vt-btn-primary",
                onClick: () => openMonitorPanel(),
              },
              t("openMonitorBtn")
            )
          )
        ),

        h(
          "div",
          { className: "dsh-vt-card" },
          h(ToggleRow, {
            label: t("pauseOnModal"),
            hint: t("pauseOnModalHint"),
            checked: cfg.pauseOnModal,
            onToggle: (next) => previewAndSavePartial({ pauseOnModal: next }, true),
          }),
          h(
            "div",
            { className: "dsh-vt-actions" },
            h(
              "button",
              {
                type: "button",
                className: "dsh-vt-btn",
                onClick: () => void handleReset(),
              },
              t("resetBtn")
            )
          )
        )
      );
    }

    /* ===== Parity Runtime Bridges: Telemetry, Live Session, Auto-Compact & Balance ===== */
    const runtime = {
      selectPanel: null,
      sessions: null,
      accountUi: null,
      telemetryTimer: null,
      sessionTimer: null,
      accountTimer: null,
      compactNoticeTimer: null,
      lastAutoCompactAtBySession: new Map(),
      autoCompactPendingSession: "",
      unsubLayout: null,
    };

    function usePluginStore() {
      const [, forceTick] = useState(0);
      useEffect(() => subscribeStore(() => forceTick((n) => n + 1)), []);
      return store;
    }

    function fmtTokens(n) {
      const v = Math.max(0, Number(n) || 0);
      if (v >= 1e9) return (v / 1e9).toFixed(2) + "B";
      if (v >= 1e6) return (v / 1e6).toFixed(2) + "M";
      if (v >= 1e3) return (v / 1e3).toFixed(v >= 1e4 ? 0 : 1) + "K";
      return String(Math.round(v));
    }

    function fmtDurSec(sec) {
      const s = Math.max(0, Math.round(Number(sec) || 0));
      if (s <= 0) return "0s";
      const hVal = Math.floor(s / 3600);
      const mVal = Math.floor((s % 3600) / 60);
      const rVal = s % 60;
      if (hVal > 0) return hVal + "h " + String(mVal).padStart(2, "0") + "m";
      if (mVal > 0) return mVal + "m " + String(rVal).padStart(2, "0") + "s";
      return rVal + "s";
    }

    function fmtRelTime(ms) {
      const diff = Math.max(0, Date.now() - (Number(ms) || 0));
      const min = Math.floor(diff / 60000);
      if (min < 2) return "刚刚";
      if (min < 60) return min + " 分钟前";
      const hr = Math.floor(min / 60);
      if (hr < 24) return hr + " 小时前";
      const day = Math.floor(hr / 24);
      if (day < 30) return day + " 天前";
      try {
        return new Date(ms).toISOString().slice(0, 10);
      } catch {
        return "";
      }
    }

    function fmtMoneyVal(cnyVal, usdVal, currency) {
      const cur = currency === "usd" ? "usd" : "cny";
      if (cur === "usd") {
        const u = Number(usdVal);
        const val = Number.isFinite(u) ? u : (Number(cnyVal) || 0) / CNY_PER_USD;
        return "$" + (val >= 100 ? val.toFixed(0) : val.toFixed(2));
      }
      const c = Number(cnyVal);
      const val = Number.isFinite(c) ? c : (Number(usdVal) || 0) * CNY_PER_USD;
      return "¥" + (val >= 100 ? val.toFixed(0) : val.toFixed(2));
    }

    function fmtAltMoney(cnyVal, usdVal, currency) {
      return "≈ " + fmtMoneyVal(cnyVal, usdVal, currency === "usd" ? "cny" : "usd");
    }

    function openMonitorPanel() {
      if (typeof runtime.selectPanel === "function") {
        runtime.selectPanel(MONITOR_PANEL_ID);
      }
    }

    function closeMonitorPanel() {
      if (typeof runtime.selectPanel === "function") {
        runtime.selectPanel(null);
      }
    }

    function openVideoThemeSettings() {
      closeStudioPopover();
      const clickOurTab = () => {
        if (typeof document.querySelectorAll !== "function") return false;
        const label = t("tabLabel");
        const dialogs = document.querySelectorAll('[role="dialog"]');
        for (const dlg of dialogs) {
          const btns = dlg.querySelectorAll ? dlg.querySelectorAll("button") : [];
          for (const btn of btns) {
            if (String(btn.textContent || "").trim() === label) {
              btn.click();
              return true;
            }
          }
        }
        return false;
      };
      if (clickOurTab()) return;
      const trigger = typeof document.querySelector === "function"
        ? document.querySelector('[data-slot="sidebar.settings"] button')
        : null;
      if (trigger && typeof trigger.click === "function") trigger.click();
      let tries = 0;
      const poll = () => {
        if (clickOurTab()) return;
        if (++tries < 15) setTimeout(poll, 80);
      };
      setTimeout(poll, 80);
    }

    function modelAccentColor(modelName) {
      const n = String(modelName || "").toLowerCase();
      if (n.includes("v4-pro") || n.includes("pro")) return "#b8b2cc";
      if (n.includes("v4-flash")) return "#93b7be";
      if (n.includes("flash")) return "#9bbca9";
      if (n.includes("reasoner") || n.includes("r1")) return "#d4be98";
      return "#cbd5e1";
    }

    let studioPopoverEl = null;
    let studioPopoverAnchor = null;
    let studioPopoverKeyHandler = null;
    let studioPopoverOutsideHandler = null;

    function closeStudioPopover() {
      if (studioPopoverOutsideHandler && typeof document.removeEventListener === "function") {
        document.removeEventListener("pointerdown", studioPopoverOutsideHandler, true);
      }
      if (studioPopoverKeyHandler && typeof document.removeEventListener === "function") {
        document.removeEventListener("keydown", studioPopoverKeyHandler, true);
      }
      studioPopoverOutsideHandler = null;
      studioPopoverKeyHandler = null;
      studioPopoverAnchor = null;
      if (studioPopoverEl) {
        studioPopoverEl.remove();
        studioPopoverEl = null;
      }
    }

    function positionStudioPopover() {
      if (!studioPopoverEl || !studioPopoverAnchor || typeof studioPopoverAnchor.getBoundingClientRect !== "function") return;
      const dr = studioPopoverAnchor.getBoundingClientRect();
      const pw = studioPopoverEl.offsetWidth || 308;
      const ph = studioPopoverEl.offsetHeight || 360;
      const vw = typeof window !== "undefined" ? (window.innerWidth || 1280) : 1280;
      const vh = typeof window !== "undefined" ? (window.innerHeight || 800) : 800;
      const left = Math.min(vw - pw - 12, Math.max(10, dr.right + 10));
      const top = Math.min(vh - ph - 12, Math.max(12, dr.bottom - ph));
      studioPopoverEl.style.left = left + "px";
      studioPopoverEl.style.top = top + "px";
    }

    function MonitorGaugeLogo({ size = 20 }) {
      return h(
        "svg",
        {
          width: size,
          height: size,
          viewBox: "0 0 24 24",
          fill: "none",
          stroke: "currentColor",
          strokeWidth: 2,
          strokeLinecap: "round",
          strokeLinejoin: "round",
          "aria-hidden": "true",
          style: { flexShrink: 0, display: "block" },
        },
        h("path", { d: "M6 19a8.5 8.5 0 1 1 12 0" }),
        h("path", { d: "M12 13l4.6-4.4" }),
        h("circle", { cx: 12, cy: 13, r: 1.5, fill: "currentColor", stroke: "none" })
      );
    }

    function createMonitorGaugeSvgDom(size = 15) {
      const svg = createSvgEl("svg");
      svg.setAttribute("width", String(size));
      svg.setAttribute("height", String(size));
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "2");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
      svg.setAttribute("aria-hidden", "true");
      if (svg.style) {
        svg.style.flexShrink = "0";
        svg.style.display = "block";
      }
      const arc = createSvgEl("path");
      arc.setAttribute("d", "M6 19a8.5 8.5 0 1 1 12 0");
      svg.appendChild(arc);
      const needle = createSvgEl("path");
      needle.setAttribute("d", "M12 13l4.6-4.4");
      svg.appendChild(needle);
      const hub = createSvgEl("circle");
      hub.setAttribute("cx", "12");
      hub.setAttribute("cy", "13");
      hub.setAttribute("r", "1.5");
      hub.setAttribute("fill", "currentColor");
      hub.setAttribute("stroke", "none");
      svg.appendChild(hub);
      return svg;
    }

    function makePopEl(tag, className, text) {
      const el = document.createElement(tag);
      if (className) el.className = className;
      if (text !== undefined && text !== null) el.textContent = String(text);
      return el;
    }

    function renderStudioPopover() {
      if (!studioPopoverEl) return;
      const cfg = store.config;
      const media = store.media;
      const cur = cfg.monitorCurrency === "usd" ? "usd" : "cny";
      const todayTotals = store.telemetry?.totals?.today || { tokens: 0, requests: 0, cached: 0, uncached: 0, costCny: 0, costUsd: 0 };
      const inTot = (Number(todayTotals.cached) || 0) + (Number(todayTotals.uncached) || 0);
      const hitPct = inTot > 0 ? Math.round((todayTotals.cached / inTot) * 100) : 0;

      while (studioPopoverEl.firstChild) {
        studioPopoverEl.removeChild(studioPopoverEl.firstChild);
      }

      // Header
      const hd = makePopEl("div", "dsh-vt-pop-row");
      const title = makePopEl("div", "dsh-vt-pop-title");
      title.appendChild(createMonitorGaugeSvgDom(15));
      title.appendChild(makePopEl("span", "", "Lucid Studio · 快捷控制台"));
      const closeBtn = makePopEl("button", "dsh-vt-pop-x", "✕");
      closeBtn.type = "button";
      closeBtn.onclick = () => closeStudioPopover();
      hd.appendChild(title);
      hd.appendChild(closeBtn);
      studioPopoverEl.appendChild(hd);

      // Card 1: Wallpaper Switcher
      const c1 = makePopEl("div", "dsh-vt-pop-card");
      const c1Lbl = makePopEl("div", "dsh-vt-pop-lbl");
      c1Lbl.appendChild(makePopEl("span", "", "当前壁纸 (" + store.library.length + ")"));
      c1Lbl.appendChild(makePopEl("span", "", media.mediaType === "video" ? "视频" : (media.mediaType === "image" ? "图片" : "无")));
      c1.appendChild(c1Lbl);
      const wpName = makePopEl("div", "dsh-vt-pop-wp", media.fileName || "未选择壁纸");
      wpName.title = media.fileName || "未选择壁纸";
      c1.appendChild(wpName);

      const btns = makePopEl("div", "dsh-vt-pop-btns");
      const mkActionBtn = (label, active, onClick) => {
        const btn = makePopEl("button", "dsh-vt-pop-btn", label);
        btn.type = "button";
        if (active) btn.setAttribute("data-on", "true");
        btn.onclick = onClick;
        return btn;
      };
      btns.appendChild(mkActionBtn("下一张", false, () => {
        void apiFetch("/library/next", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ random: false }),
        }).then((d) => { applyServerPayload(d); renderStudioPopover(); }).catch(() => {});
      }));
      btns.appendChild(mkActionBtn("随机", false, () => {
        void apiFetch("/library/next", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ random: true }),
        }).then((d) => { applyServerPayload(d); renderStudioPopover(); }).catch(() => {});
      }));
      btns.appendChild(mkActionBtn(cfg.videoPaused ? "继续" : "定格", Boolean(cfg.videoPaused), () => {
        previewAndSavePartial({ videoPaused: !cfg.videoPaused }, true);
        renderStudioPopover();
      }));
      btns.appendChild(mkActionBtn(cfg.muted ? "静音" : "有声", !cfg.muted, () => {
        previewAndSavePartial({ muted: !cfg.muted }, true);
        renderStudioPopover();
      }));
      c1.appendChild(btns);
      studioPopoverEl.appendChild(c1);

      // Card 2: Quick toggles & sliders
      const c2 = makePopEl("div", "dsh-vt-pop-card");
      const c2Lbl = makePopEl("div", "dsh-vt-pop-lbl");
      c2Lbl.appendChild(makePopEl("span", "", "快捷开关与质感"));
      c2.appendChild(c2Lbl);
      const g2 = makePopEl("div", "dsh-vt-pop-grid2");
      g2.appendChild(mkActionBtn("动态背景：" + (cfg.enabled ? "开" : "关"), Boolean(cfg.enabled), () => {
        previewAndSavePartial({ enabled: !cfg.enabled }, true);
        renderStudioPopover();
      }));
      g2.appendChild(mkActionBtn("液态玻璃：" + (cfg.liquidGlass ? "开" : "关"), Boolean(cfg.liquidGlass), () => {
        previewAndSavePartial({ liquidGlass: !cfg.liquidGlass }, true);
        renderStudioPopover();
      }));
      c2.appendChild(g2);

      const mkSlider = (label, key, min, max, step, val, fmt) => {
        const wrap = makePopEl("div", "dsh-vt-pop-sl");
        const lRow = makePopEl("div", "dsh-vt-pop-lbl");
        lRow.appendChild(makePopEl("span", "", label));
        const valSpan = makePopEl("span", "", fmt(val));
        lRow.appendChild(valSpan);
        const inp = document.createElement("input");
        inp.type = "range";
        inp.min = String(min);
        inp.max = String(max);
        inp.step = String(step);
        inp.value = String(val);
        inp.oninput = () => {
          const v = Number(inp.value);
          valSpan.textContent = fmt(v);
          store.config = { ...store.config, [key]: v };
          syncBackgroundDom();
        };
        inp.onchange = () => previewAndSavePartial({ [key]: Number(inp.value) }, true);
        wrap.appendChild(lRow);
        wrap.appendChild(inp);
        return wrap;
      };
      c2.appendChild(mkSlider("毛玻璃模糊", "blurPx", 0, 32, 1, cfg.blurPx ?? 8, (v) => Math.round(v) + " px"));
      c2.appendChild(mkSlider("画布压暗遮罩", "dimOpacity", 0, 0.85, 0.01, cfg.dimOpacity ?? 0.18, (v) => Math.round(v * 100) + "%"));
      studioPopoverEl.appendChild(c2);

      // Card 3: Today usage summary
      const c3 = makePopEl("div", "dsh-vt-pop-card");
      const c3Lbl = makePopEl("div", "dsh-vt-pop-lbl");
      c3Lbl.appendChild(makePopEl("span", "", "今日用量概览"));
      c3.appendChild(c3Lbl);
      const sg = makePopEl("div", "dsh-vt-pop-grid2");
      const st1 = makePopEl("div", "dsh-vt-pop-stat");
      st1.appendChild(makePopEl("div", "dsh-vt-pop-sk", "今日 Token / 请求"));
      st1.appendChild(makePopEl("div", "dsh-vt-pop-sv", fmtTokens(todayTotals.tokens) + " · " + (todayTotals.requests || 0) + "次"));
      const st2 = makePopEl("div", "dsh-vt-pop-stat");
      st2.appendChild(makePopEl("div", "dsh-vt-pop-sk", "缓存命中 / 预估费用"));
      st2.appendChild(makePopEl("div", "dsh-vt-pop-sv", hitPct + "% · " + fmtMoneyVal(todayTotals.costCny, todayTotals.costUsd, cur)));
      sg.appendChild(st1);
      sg.appendChild(st2);
      c3.appendChild(sg);
      studioPopoverEl.appendChild(c3);

      const openMonBtn = makePopEl("button", "dsh-vt-pop-full", "📈 打开全屏「监控台」");
      openMonBtn.type = "button";
      openMonBtn.onclick = () => {
        closeStudioPopover();
        openMonitorPanel();
      };
      studioPopoverEl.appendChild(openMonBtn);

      const openSetBtn = makePopEl("button", "dsh-vt-pop-full", "⚙ 打开完整「动态背景」设置");
      openSetBtn.type = "button";
      openSetBtn.onclick = () => {
        closeStudioPopover();
        openVideoThemeSettings();
      };
      studioPopoverEl.appendChild(openSetBtn);

      positionStudioPopover();
    }

    function toggleStudioPopover(anchorEl) {
      if (studioPopoverEl) {
        closeStudioPopover();
        return;
      }
      if (!document.body) return;
      studioPopoverAnchor = anchorEl || null;
      studioPopoverEl = makePopEl("div", "dsh-vt-pop");
      studioPopoverEl.id = POPOVER_ID;
      document.body.appendChild(studioPopoverEl);
      renderStudioPopover();

      studioPopoverOutsideHandler = (ev) => {
        if (!studioPopoverEl) return;
        const target = ev && ev.target;
        if (target && typeof studioPopoverEl.contains === "function" && studioPopoverEl.contains(target)) return;
        if (target && studioPopoverAnchor && typeof studioPopoverAnchor.contains === "function" && studioPopoverAnchor.contains(target)) return;
        closeStudioPopover();
      };
      studioPopoverKeyHandler = (ev) => {
        if (ev && ev.key === "Escape") closeStudioPopover();
      };
      if (typeof document.addEventListener === "function") {
        document.addEventListener("pointerdown", studioPopoverOutsideHandler, true);
        document.addEventListener("keydown", studioPopoverKeyHandler, true);
      }
    }

    function setCompactNotice(message, isError = false, autoClearMs = 4500) {
      if (runtime.compactNoticeTimer) {
        clearTimeout(runtime.compactNoticeTimer);
        runtime.compactNoticeTimer = null;
      }
      store.compactState = { running: false, message, isError };
      emitStore();
      if (autoClearMs > 0 && message) {
        runtime.compactNoticeTimer = setTimeout(() => {
          runtime.compactNoticeTimer = null;
          if (!store.compactState.running) {
            store.compactState = { running: false, message: "", isError: false };
            emitStore();
          }
        }, autoClearMs);
      }
    }

    async function loadTelemetry(force = false) {
      try {
        const data = await apiFetch("/telemetry" + (force ? "?force=1" : ""));
        if (data && data.dashboard) {
          store.telemetryError = "";
          store.telemetryErrorCode = 0;
          store.telemetry = data.dashboard;
          if (!store.activeSessionId && data.dashboard.conversations && data.dashboard.conversations.length > 0) {
            const first = data.dashboard.conversations[0];
            store.activeSessionId = first.id || "";
          }
          emitStore();
        }
      } catch (err) {
        const nextErr = String(err?.message || "network error");
        const nextCode = Number(err?.status) || 0;
        if (store.telemetryError !== nextErr || store.telemetryErrorCode !== nextCode) {
          store.telemetryError = nextErr;
          store.telemetryErrorCode = nextCode;
          emitStore();
        }
      }
    }

    function parseAccountBalanceSnapshot(accUi) {
      if (!accUi || typeof accUi.getSnapshot !== "function") return null;
      try {
        const snap = accUi.getSnapshot();
        const bal = snap?.details?.balance;
        if (!bal) return { status: snap?.view?.status === "credential-stored" ? "loading" : "signed-out", toppedUp: [], bonus: [], totalCny: 0, totalUsd: 0 };
        if (bal.status !== "ready") return { status: bal.status || "unavailable", toppedUp: [], bonus: [], totalCny: 0, totalUsd: 0 };

        const toList = (arr) => (Array.isArray(arr) ? arr : []).map((w) => ({
          currency: String(w.currency || "CNY").toUpperCase(),
          balance: Number(w.balance) || 0,
        }));
        const toppedUp = toList(bal.value);
        const bonus = toList(bal.bonusWallets).filter((w) => w.balance > 0);
        let totalCny = 0;
        let totalUsd = 0;
        for (const w of toppedUp.concat(bonus)) {
          if (w.currency === "USD") {
            totalUsd += w.balance;
            totalCny += w.balance * CNY_PER_USD;
          } else {
            totalCny += w.balance;
            totalUsd += w.balance / CNY_PER_USD;
          }
        }
        return { status: "ready", toppedUp, bonus, totalCny, totalUsd };
      } catch {
        return null;
      }
    }

    function pollAccountBalance() {
      if (!runtime.accountUi) return;
      const next = parseAccountBalanceSnapshot(runtime.accountUi);
      if (next) {
        const prev = store.accountBalance;
        if (!prev || JSON.stringify(prev) !== JSON.stringify(next)) {
          store.accountBalance = next;
          emitStore();
        }
      }
    }

    async function triggerCompact(targetSessionId, { auto = false } = {}) {
      const sid = targetSessionId || store.activeSessionId;
      if (!sid) {
        if (!auto) setCompactNotice("当前无活跃会话", true);
        return false;
      }
      if (store.compactState.running) return false;
      const binding = runtime.sessions && typeof runtime.sessions.binding === "function"
        ? runtime.sessions.binding(sid)
        : null;
      const sess = binding?.session;
      if (!sess || typeof sess.command !== "function") {
        if (!auto) setCompactNotice("无法连接会话 /compact", true);
        return false;
      }
      store.compactState = { running: true, message: auto ? "自动压缩中..." : "正在压缩...", isError: false };
      emitStore();
      try {
        const res = await sess.command("/compact");
        if (res && res.ok === false) {
          setCompactNotice(auto ? "自动压缩失败" : "压缩失败，请稍后重试", true);
          return false;
        }
        runtime.lastAutoCompactAtBySession.set(sid, Date.now());
        if (runtime.autoCompactPendingSession === sid) runtime.autoCompactPendingSession = "";
        setCompactNotice(auto ? "已自动压缩上下文" : "已完成上下文压缩", false);
        void loadTelemetry(true);
        return true;
      } catch (err) {
        setCompactNotice(auto ? "自动压缩失败" : ("压缩失败: " + (err?.message || "error")), true);
        return false;
      }
    }

    function pollActiveSession() {
      let sid = "";
      let liveCtxTokens = null;
      let liveCtxWindow = null;
      let liveSpeed = null;
      let isRunning = false;

      if (runtime.sessions) {
        try {
          const snap = typeof runtime.sessions.getSnapshot === "function" ? runtime.sessions.getSnapshot() : null;
          if (snap && snap.byId) {
            const list = Object.values(snap.byId).filter((s) => s && s.id);
            const active = list.find((s) => (s.retainedBy?.mainView ?? 0) > 0);
            if (active && active.id) {
              sid = String(active.id);
            } else if (store.activeSessionId && snap.byId[store.activeSessionId]) {
              sid = String(store.activeSessionId);
            } else if (list.length > 0) {
              const latest = list.reduce((best, cur) => ((Number(cur.updatedAt) || 0) > (Number(best.updatedAt) || 0) ? cur : best), list[0]);
              if (latest && latest.id) sid = String(latest.id);
            }
          }
        } catch {
          // Ignore snapshot errors
        }
      }

      if (!sid && store.telemetry?.conversations?.length > 0) {
        sid = store.telemetry.conversations[0].id || "";
      }

      if (sid && runtime.sessions && typeof runtime.sessions.binding === "function") {
        try {
          const sess = runtime.sessions.binding(sid)?.session;
          const sSnap = sess && typeof sess.getSnapshot === "function" ? sess.getSnapshot() : null;
          if (sSnap) {
            isRunning = Boolean(sSnap.running || sSnap.isRunning || sSnap.activeTurn !== undefined && sSnap.activeTurn !== null || sSnap.openStep !== undefined && sSnap.openStep !== null);
            const rows = sSnap.projections || sSnap.rows || {};
            const cp = rows.contextPressure?.val || rows.contextPressure || null;
            const st = rows.sessionStats?.val || rows.sessionStats || null;
            if (cp) {
              liveCtxTokens = Number(cp.pressureTokens ?? cp.surfaceTokens ?? 0) || 0;
              liveCtxWindow = Number(cp.contextWindow ?? 0) || 0;
            }
            if (st && Number(st.decodeMs) > 0 && Number(st.decodeTokens) > 0) {
              liveSpeed = Number((Number(st.decodeTokens) / (Number(st.decodeMs) / 1000)).toFixed(1));
            }
          }
        } catch {
          // Ignore binding snapshot errors
        }
      }

      const fallback = sid && store.telemetry?.sessionsById ? store.telemetry.sessionsById[sid] : null;
      const contextTokens = liveCtxTokens !== null ? liveCtxTokens : (Number(fallback?.contextTokens) || 0);
      const contextWindow = liveCtxWindow !== null ? liveCtxWindow : (Number(fallback?.contextWindow) || 0);
      const contextPct = contextWindow > 0 ? Math.min(100, Math.round((contextTokens / contextWindow) * 100)) : 0;
      const speed = liveSpeed !== null ? liveSpeed : (fallback?.lastSpeed ?? fallback?.avgSpeed ?? null);

      const nextLive = { sessionId: sid, contextTokens, contextWindow, contextPct, speed, isRunning };
      const prev = store.liveSession;
      if (store.activeSessionId !== sid || !prev || JSON.stringify(prev) !== JSON.stringify(nextLive)) {
        store.activeSessionId = sid;
        store.liveSession = nextLive;
        emitStore();
      }

      // Auto-compact engine (waits for idle + 60s cooldown)
      const cfg = store.config;
      if (cfg.autoCompactEnabled && sid && contextPct >= cfg.autoCompactThreshold) {
        const lastAt = runtime.lastAutoCompactAtBySession.get(sid) || 0;
        if (Date.now() - lastAt >= 60_000 && !store.compactState.running) {
          if (isRunning) {
            runtime.autoCompactPendingSession = sid;
          } else {
            void triggerCompact(sid, { auto: true });
          }
        }
      } else if (runtime.autoCompactPendingSession === sid && !isRunning && cfg.autoCompactEnabled && sid) {
        const lastAt = runtime.lastAutoCompactAtBySession.get(sid) || 0;
        if (Date.now() - lastAt >= 60_000 && !store.compactState.running) {
          runtime.autoCompactPendingSession = "";
          void triggerCompact(sid, { auto: true });
        }
      }
    }

    function MiniRingSvg({ pct, size = 14 }) {
      const p = Math.max(0, Math.min(100, Number(pct) || 0));
      const r = 6.5;
      const c = 2 * Math.PI * r;
      const col = p >= 90 ? "#f87171" : (p >= 70 ? "#f5b971" : "var(--dsh-dk-ring, rgba(255,255,255,0.88))");
      return h(
        "svg",
        { width: size, height: size, viewBox: "0 0 18 18", style: { flexShrink: 0 } },
        h("circle", { cx: 9, cy: 9, r, fill: "none", stroke: "var(--dsh-dk-ring-track, rgba(255,255,255,0.18))", strokeWidth: 2.2 }),
        h("circle", {
          cx: 9,
          cy: 9,
          r,
          fill: "none",
          stroke: col,
          strokeWidth: 2.2,
          strokeLinecap: "round",
          strokeDasharray: c.toFixed(2),
          strokeDashoffset: (c * (1 - p / 100)).toFixed(2),
          transform: "rotate(-90 9 9)",
        })
      );
    }

    function BigRingSvg({ pct, usedLabel }) {
      const p = Math.max(0, Math.min(100, Number(pct) || 0));
      const r = 22;
      const c = 2 * Math.PI * r;
      const col = p >= 90 ? "#f87171" : (p >= 70 ? "#f5b971" : "var(--mon-text, rgba(248,250,252,0.94))");
      return h(
        "svg",
        { width: 56, height: 56, viewBox: "0 0 56 56", style: { flexShrink: 0 } },
        h("circle", { cx: 28, cy: 28, r, fill: "none", stroke: "var(--mon-track, rgba(255,255,255,0.09))", strokeWidth: 4.8 }),
        h("circle", {
          cx: 28,
          cy: 28,
          r,
          fill: "none",
          stroke: col,
          strokeWidth: 4.8,
          strokeLinecap: "round",
          strokeDasharray: c.toFixed(2),
          strokeDashoffset: (c * (1 - p / 100)).toFixed(2),
          transform: "rotate(-90 28 28)",
        }),
        h("text", { x: 28, y: 27, textAnchor: "middle", fill: "var(--mon-text, currentColor)", fontSize: 11.5, fontWeight: 800 }, Math.round(p) + "%"),
        h("text", { x: 28, y: 38, textAnchor: "middle", fill: "var(--mon-muted, currentColor)", fontSize: 8.5, fontWeight: 600 }, usedLabel || "0")
      );
    }

    function DonutSvg({ segments, centerTop, centerSub }) {
      const r = 46;
      const c = 2 * Math.PI * r;
      const total = segments.reduce((acc, s) => acc + Math.max(0, Number(s.value) || 0), 0);
      const nonZero = segments.filter((s) => (Number(s.value) || 0) > 0);
      const gap = nonZero.length > 1 ? 2.2 : 0;
      let offset = 0;
      const arcs = total > 0 ? nonZero.map((s, idx) => {
        const len = (s.value / total) * c;
        const dash = Math.max(2, len - gap);
        const node = h("circle", {
          key: idx,
          cx: 64,
          cy: 64,
          r,
          fill: "none",
          stroke: s.color,
          strokeWidth: 14,
          strokeLinecap: "butt",
          strokeDasharray: dash.toFixed(2) + " " + (c - dash).toFixed(2),
          strokeDashoffset: (-offset).toFixed(2),
          transform: "rotate(-90 64 64)",
        });
        offset += len;
        return node;
      }) : [];
      return h(
        "svg",
        { width: 118, height: 118, viewBox: "0 0 128 128", style: { flexShrink: 0 } },
        h("circle", { cx: 64, cy: 64, r, fill: "none", stroke: "var(--mon-track, rgba(148,163,184,0.2))", strokeWidth: 14 }),
        ...arcs,
        h("text", { x: 64, y: 61, textAnchor: "middle", fill: "var(--mon-text, currentColor)", fontSize: 15, fontWeight: 800 }, centerTop),
        h("text", { x: 64, y: 77, textAnchor: "middle", fill: "var(--mon-muted, currentColor)", fontSize: 10, fontWeight: 600 }, centerSub)
      );
    }

    function DockBoltSvg() {
      return h(
        "svg",
        {
          width: 11,
          height: 11,
          viewBox: "0 0 24 24",
          fill: "none",
          stroke: "currentColor",
          strokeWidth: 2,
          strokeLinecap: "round",
          strokeLinejoin: "round",
          style: { flexShrink: 0, opacity: 0.78 },
        },
        h("path", { d: "M13 2L3 14h9l-1 8 10-12h-9l1-8z" })
      );
    }

    function DockFooterWidget(props) {
      const snap = usePluginStore();
      const [dragThresh, setDragThresh] = useState(null);
      const dockRef = useRef(null);
      if (!props?.wide || !snap.config.dockEnabled) return null;

      const cfg = snap.config;
      const cur = cfg.monitorCurrency === "usd" ? "usd" : "cny";
      const live = snap.liveSession || { contextTokens: 0, contextWindow: 0, contextPct: 0, speed: null };
      const pct = Math.max(0, Math.min(100, Number(live.contextPct) || 0));
      const thresh = dragThresh !== null ? dragThresh : (Number(cfg.autoCompactThreshold) || 80);
      const speedText = live.speed !== null && live.speed !== undefined ? String(live.speed) : "—";
      const hasSpeed = live.speed !== null && live.speed !== undefined;

      const bal = snap.accountBalance;
      const todayTotals = snap.telemetry?.totals?.today || { costCny: 0, costUsd: 0, tokens: 0 };

      const formatWallets = (list) => {
        if (!Array.isArray(list) || list.length === 0) return "";
        return list.map((w) => (w.currency === "USD" ? "$" : "¥") + w.balance.toFixed(2)).join(" / ");
      };

      const onDockPointerMove = (ev) => {
        const el = dockRef.current;
        if (!el || !el.style || typeof el.getBoundingClientRect !== "function") return;
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--dk-mx", (ev.clientX - rect.left).toFixed(1) + "px");
        el.style.setProperty("--dk-my", (ev.clientY - rect.top).toFixed(1) + "px");
        el.style.setProperty("--dk-hv", "1");
      };

      const onDockPointerLeave = () => {
        const el = dockRef.current;
        if (!el || !el.style) return;
        el.style.setProperty("--dk-hv", "0");
      };

      const ringTrigger = h(
        "button",
        {
          type: "button",
          className: "dsh-vt-dk-ring-btn",
          title: "点击打开动态背景快捷控制台",
          onClick: (ev) => {
            if (ev && typeof ev.stopPropagation === "function") ev.stopPropagation();
            toggleStudioPopover(dockRef.current);
          },
        },
        h(MonitorGaugeLogo, { size: 12 }),
        h(MiniRingSvg, { pct, size: 12 })
      );

      if (cfg.dockCollapsed) {
        const balShort = bal && bal.status === "ready" ? (formatWallets(bal.toppedUp) || "") : "";
        return h(
          "div",
          { className: "dsh-vt-dock-wrap" },
          h(
            "div",
            {
              ref: dockRef,
              className: "dsh-vt-dock is-collapsed",
              onPointerMove: onDockPointerMove,
              onPointerLeave: onDockPointerLeave,
            },
            h(
              "div",
              { className: "dsh-vt-dk-pill-row" },
              ringTrigger,
              h(
                "button",
                {
                  type: "button",
                  className: "dsh-vt-dk-pill-main",
                  title: "点击展开完整上下文/速率/余额卡片",
                  onClick: () => setDockCollapsed(false),
                },
                h("span", null, h("b", null, pct + "%"), " ", h("span", { className: "dsh-vt-dk-muted" }, fmtTokens(live.contextTokens))),
                hasSpeed ? h("span", { className: "dsh-vt-dk-sep" }, "·") : null,
                hasSpeed ? h("span", { className: "dsh-vt-dk-pill-spd" }, speedText + " t/s") : null,
                balShort ? h("span", { className: "dsh-vt-dk-sep" }, "·") : null,
                balShort ? h("span", { className: "dsh-vt-dk-muted" }, balShort) : null
              ),
              h(
                "button",
                {
                  type: "button",
                  className: "dsh-vt-dk-fold",
                  title: "展开状态卡",
                  onClick: () => setDockCollapsed(false),
                },
                "▴"
              )
            )
          )
        );
      }

      const pctCls = "dsh-vt-dk-pct" + (pct >= 90 ? " is-crit" : (pct >= 70 ? " is-warn" : ""));
      const fillBg = pct > thresh
        ? (pct >= 90 ? "#f87171" : "#f5b971")
        : "var(--dsh-dk-silver-bar)";

      return h(
        "div",
        { className: "dsh-vt-dock-wrap" },
        h(
          "div",
          {
            ref: dockRef,
            className: "dsh-vt-dock",
            onPointerMove: onDockPointerMove,
            onPointerLeave: onDockPointerLeave,
          },
          // Row 1: Header + [gauge ring] Studio Trigger + Pct + Token + Fold
          h(
            "div",
            { className: "dsh-vt-dk-hd" },
            h(
              "div",
              { className: "dsh-vt-dk-left" },
              ringTrigger,
              h("span", null, "上下文"),
              h("span", { className: pctCls }, pct + "%")
            ),
            h(
              "div",
              { className: "dsh-vt-dk-right" },
              h("span", { className: "dsh-vt-dk-muted" }, fmtTokens(live.contextTokens)),
              h(
                "button",
                {
                  type: "button",
                  className: "dsh-vt-dk-fold",
                  title: "收起为单行胶囊",
                  onClick: () => setDockCollapsed(true),
                },
                "▾"
              )
            )
          ),
          // Row 2: Monochrome Silver Progress Bar with Draggable White Threshold Dot
          h(
            "div",
            { className: "dsh-vt-dk-meter", title: "拖动圆点调整自动压缩阈值 (40%–95%)" },
            h("div", { className: "dsh-vt-dk-track" }, h("div", { className: "dsh-vt-dk-fill", style: { width: pct + "%", background: fillBg } })),
            h("div", { className: "dsh-vt-dk-marker", style: { left: thresh + "%" } }),
            h("input", {
              type: "range",
              className: "dsh-vt-dk-rng",
              min: 40,
              max: 95,
              step: 1,
              value: thresh,
              onInput: (ev) => {
                const v = Math.max(40, Math.min(95, Math.round(Number(ev.target.value))));
                setDragThresh(v);
              },
              onChange: (ev) => {
                const v = Math.max(40, Math.min(95, Math.round(Number(ev.target.value))));
                setDragThresh(null);
                previewAndSavePartial({ autoCompactThreshold: v }, true);
              },
            })
          ),
          // Row 3: Monochrome Glass Pill Actions
          h(
            "div",
            { className: "dsh-vt-dk-acts" },
            h(
              "button",
              {
                type: "button",
                className: "dsh-vt-dk-cmp",
                disabled: snap.compactState.running,
                onClick: () => void triggerCompact(snap.activeSessionId, { auto: false }),
              },
              snap.compactState.running ? "压缩中..." : "立即压缩"
            ),
            h(
              "button",
              {
                type: "button",
                className: "dsh-vt-dk-auto",
                "data-on": String(Boolean(cfg.autoCompactEnabled)),
                onClick: () => previewAndSavePartial({ autoCompactEnabled: !cfg.autoCompactEnabled }, true),
              },
              cfg.autoCompactEnabled ? ("自动 " + thresh + "%") : "自动: 关"
            )
          ),
          snap.compactState.message
            ? h("div", { className: "dsh-vt-dk-note", "data-err": String(Boolean(snap.compactState.isError)) }, snap.compactState.message)
            : null,
          // Row 4: Borderless Inline Speed Row
          h(
            "div",
            { className: "dsh-vt-dk-spd" },
            h("span", { className: "dsh-vt-dk-spd-lbl" }, h(DockBoltSvg), "输出速率"),
            h(
              "span",
              { className: "dsh-vt-dk-spd-val" },
              speedText,
              h("span", { className: "dsh-vt-dk-spd-unit" }, "tok/s")
            )
          ),
          h("div", { className: "dsh-vt-dk-div" }),
          // Row 5: DeepSeek Balance & Today Spend
          h(
            "div",
            { className: "dsh-vt-dk-hd" },
            h("span", { style: { fontSize: 10, fontWeight: 500, color: "var(--dsh-dk-muted)" } }, "↺ DeepSeek 余额"),
            h(
              "button",
              {
                type: "button",
                className: "dsh-vt-dk-open-mon",
                onClick: () => openMonitorPanel(),
              },
              "监控台 ↗"
            )
          ),
          bal && bal.status === "ready"
            ? h(
                React.Fragment,
                null,
                h(
                  "div",
                  { className: "dsh-vt-dk-bal-row" },
                  h("span", null, "充值余额"),
                  h("span", { className: "dsh-vt-dk-bal-val" }, formatWallets(bal.toppedUp) || "¥0.00")
                ),
                bal.bonus && bal.bonus.length > 0
                  ? h(
                      "div",
                      { className: "dsh-vt-dk-bal-row" },
                      h("span", null, "赠金余额"),
                      h("span", { className: "dsh-vt-dk-bal-val" }, formatWallets(bal.bonus))
                    )
                  : null
              )
            : h(
                "div",
                { className: "dsh-vt-dk-bal-row" },
                h("span", { className: "dsh-vt-dk-muted" }, bal?.status === "signed-out" ? "登录 DeepSeek 后查看" : "请在账号页查看余额")
              ),
          h(
            "div",
            { className: "dsh-vt-dk-bal-row" },
            h("span", null, "今日消耗 · " + fmtTokens(todayTotals.tokens)),
            h("span", { className: "dsh-vt-dk-bal-val" }, fmtMoneyVal(todayTotals.costCny, todayTotals.costUsd, cur))
          ),
          !snap.telemetry && (snap.telemetryErrorCode === 404 || /404/.test(snap.telemetryError || ""))
            ? h("div", { style: { marginTop: 4, fontSize: 10, color: "#f5b971", opacity: 0.92, lineHeight: 1.35 } }, "后台主进程需「应用 → 退出」重启后更新统计")
            : null
        )
      );
    }

    function MonitorNavIcon(props) {
      const snap = usePluginStore();
      if (!snap.config.monitorEnabled) return null;
      const size = (props && props.size) || 18;
      return h(
        "svg",
        {
          viewBox: "0 0 24 24",
          width: size,
          height: size,
          fill: "none",
          stroke: "currentColor",
          strokeWidth: 1.8,
          strokeLinecap: "round",
          strokeLinejoin: "round",
        },
        h("path", { d: "M4 19V5" }),
        h("path", { d: "M4 19H20" }),
        h("rect", { x: 7, y: 12, width: 3, height: 5, rx: 1, fill: "currentColor", stroke: "none" }),
        h("rect", { x: 12, y: 8, width: 3, height: 9, rx: 1, fill: "currentColor", stroke: "none" }),
        h("rect", { x: 17, y: 5, width: 3, height: 12, rx: 1, fill: "currentColor", stroke: "none" })
      );
    }

    function MonitorNavCostBadge() {
      const snap = usePluginStore();
      if (!snap.config.monitorEnabled) return null;
      const all = snap.telemetry?.totals?.all;
      if (!all || !(all.costCny > 0)) return null;
      return h(
        "span",
        { className: "dsh-vt-mon-badge" },
        fmtMoneyVal(all.costCny, all.costUsd, snap.config.monitorCurrency)
      );
    }

    function MonitorDashboardPage() {
      const snap = usePluginStore();
      const [tab, setTab] = useState("overview");
      const [period, setPeriod] = useState("all");
      const [chartMode, setChartMode] = useState("cost");
      const [donutMode, setDonutMode] = useState("tokens");
      const [heatMode, setHeatMode] = useState("cost");
      const [selectedDay, setSelectedDay] = useState("");
      const [logSearch, setLogSearch] = useState("");
      const [logModel, setLogModel] = useState("all");
      const [logSort, setLogSort] = useState("time");
      const [logLimit, setLogLimit] = useState(50);
      const [sessSearch, setSessSearch] = useState("");
      const [sessWs, setSessWs] = useState("all");
      const [sessSort, setSessSort] = useState("cost");
      const [refreshing, setRefreshing] = useState(false);

      useEffect(() => {
        if (!snap.telemetry) void loadTelemetry(true);
      }, []);

      const cur = snap.config.monitorCurrency === "usd" ? "usd" : "cny";
      const dash = snap.telemetry || {
        updatedAt: 0,
        totals: {},
        daily14: [],
        heatmap: [],
        byWorkspace: [],
        conversations: [],
        recentRequests: [],
      };

      const emptyB = {
        tokens: 0, requests: 0, cached: 0, uncached: 0, output: 0, think: 0, reply: 0,
        costCny: 0, savedCny: 0, inputCny: 0, cachedCny: 0, outputCny: 0,
        costUsd: 0, savedUsd: 0, inputUsd: 0, cachedUsd: 0, outputUsd: 0,
        avgSpeed: null, avgTtft: null, p95Ttft: null, toolCalls: 0, turns: 0, sessions: 0,
        timings: { waitSec: 0, thinkSec: 0, replySec: 0, toolSec: 0, totalSec: 0 },
        byModel: [], topTools: [],
      };
      const b = dash.totals?.[period] || dash.totals?.all || emptyB;
      const inputTotal = (b.cached || 0) + (b.uncached || 0);
      const cacheHitPct = inputTotal > 0 ? ((b.cached / inputTotal) * 100).toFixed(1) : "0.0";
      const periodLabel = { all: "全部累计", month: "近 30 天", week: "近 7 天", today: "今日" }[period] || "全部累计";
      const avgCostPerConvCny = b.sessions > 0 ? b.costCny / b.sessions : 0;
      const avgCostPerConvUsd = b.sessions > 0 ? b.costUsd / b.sessions : 0;
      const timings = b.timings || emptyB.timings;
      const allModels = Array.isArray(b.byModel) ? b.byModel : [];
      const topTools = Array.isArray(b.topTools) ? b.topTools : [];
      const daily14 = Array.isArray(dash.daily14) ? dash.daily14 : [];
      const heatmap = Array.isArray(dash.heatmap) ? dash.heatmap : [];
      const allConvs = Array.isArray(dash.conversations) ? dash.conversations : [];
      const allReqLogs = Array.isArray(dash.recentRequests) ? dash.recentRequests : [];
      const byWorkspace = Array.isArray(dash.byWorkspace) ? dash.byWorkspace : [];

      const handleRefresh = async () => {
        setRefreshing(true);
        try {
          await loadTelemetry(true);
        } finally {
          setRefreshing(false);
        }
      };

      const renderOverview = () => {
        const maxBar = Math.max(1e-6, ...daily14.map((d) => (chartMode === "tokens" ? d.tokens : (cur === "usd" ? d.costUsd : d.costCny))));
        const maxHeat = Math.max(1e-6, ...heatmap.map((d) => (heatMode === "tokens" ? d.tokens : (cur === "usd" ? d.costUsd : d.costCny))));
        const defaultDay = [...heatmap].reverse().find((d) => d.tokens > 0) || heatmap[heatmap.length - 1] || null;
        const activeDay = heatmap.find((d) => d.dateKey === selectedDay) || defaultDay;
        const maxModelCost = Math.max(1e-6, ...allModels.map((m) => m.costCny || 0));

        // Calendar-aligned week columns (Monday = row 0 .. Sunday = row 6)
        const getDowMon = (dk) => {
          const dt = new Date(dk + "T12:00:00");
          const g = dt.getDay();
          return Number.isFinite(g) ? ((g + 6) % 7) : 0;
        };
        const padLead = heatmap.length > 0 ? getDowMon(heatmap[0].dateKey) : 0;
        const heatCells = Array.from({ length: padLead }, () => null).concat(heatmap);
        const weeks = [];
        for (let i = 0; i < heatCells.length; i += 7) weeks.push(heatCells.slice(i, i + 7));
        const monthMarks = [];
        let lastMo = "";
        weeks.forEach((wk) => {
          const firstReal = wk.find(Boolean);
          const mo = firstReal ? (String(firstReal.dateKey || "").slice(5, 7) + "月") : "";
          if (mo && mo !== lastMo) {
            lastMo = mo;
            monthMarks.push(mo);
          } else {
            monthMarks.push("");
          }
        });

        const periodReqLogs = (() => {
          if (period === "all") return allReqLogs;
          const nowMs = Date.now();
          const dNow = new Date(nowMs);
          const todayKeyStr = dNow.getFullYear() + "-" + String(dNow.getMonth() + 1).padStart(2, "0") + "-" + String(dNow.getDate()).padStart(2, "0");
          if (period === "today") return allReqLogs.filter((r) => r.dateKey === todayKeyStr);
          const cutoff = period === "week" ? (nowMs - 7 * 86400000) : (nowMs - 30 * 86400000);
          return allReqLogs.filter((r) => (r.atMs || 0) >= cutoff);
        })();

        const donutSegments = donutMode === "time"
          ? [
              { label: "工具执行", value: timings.toolSec, color: "#d4be98", text: fmtDurSec(timings.toolSec) },
              { label: "模型等待", value: timings.waitSec, color: "#93b7be", text: fmtDurSec(timings.waitSec) },
              { label: "模型回复", value: timings.replySec, color: "#9bbca9", text: fmtDurSec(timings.replySec) },
              { label: "深度思考", value: timings.thinkSec, color: "#b8b2cc", text: fmtDurSec(timings.thinkSec) },
            ]
          : [
              { label: "缓存读取", value: b.cached, color: "#93b7be", text: fmtTokens(b.cached), extra: fmtMoneyVal(b.cachedCny, b.cachedUsd, cur) },
              { label: "未缓存输入", value: b.uncached, color: "#b8c4d4", text: fmtTokens(b.uncached), extra: fmtMoneyVal(b.inputCny, b.inputUsd, cur) },
              { label: "深度思考", value: b.think, color: "#b8b2cc", text: fmtTokens(b.think), extra: "含于输出" },
              { label: "回复输出", value: b.reply, color: "#9bbca9", text: fmtTokens(b.reply), extra: fmtMoneyVal(b.outputCny, b.outputUsd, cur) },
            ];
        const donutTotal = donutSegments.reduce((acc, s) => acc + Math.max(0, Number(s.value) || 0), 0);

        return h(
          React.Fragment,
          null,
          // 6 Monochrome Liquid Glass KPI Cards
          h(
            "div",
            { className: "dsh-vt-mon-kpis" },
            h(
              "div",
              { className: "dsh-vt-mon-card dsh-vt-mon-kpi" },
              h("div", { className: "dsh-vt-mon-klbl" }, h("span", null, "总 Token"), h("span", { className: "dsh-vt-mon-tag" }, periodLabel)),
              h("div", { className: "dsh-vt-mon-kval dsh-vt-grad-blue" }, fmtTokens(b.tokens)),
              h("div", { className: "dsh-vt-mon-ksub" }, "输入 " + fmtTokens(b.uncached) + " · 缓存 " + fmtTokens(b.cached))
            ),
            h(
              "div",
              { className: "dsh-vt-mon-card dsh-vt-mon-kpi" },
              h("div", { className: "dsh-vt-mon-klbl" }, h("span", null, cur === "usd" ? "美元估算" : "人民币估算"), h("span", { className: "dsh-vt-mon-tag" }, fmtAltMoney(b.costCny, b.costUsd, cur))),
              h("div", { className: "dsh-vt-mon-kval dsh-vt-grad-cost" }, fmtMoneyVal(b.costCny, b.costUsd, cur)),
              h("div", { className: "dsh-vt-mon-ksub" }, "入 " + fmtMoneyVal(b.inputCny, b.inputUsd, cur) + " · 缓 " + fmtMoneyVal(b.cachedCny, b.cachedUsd, cur) + " · 出 " + fmtMoneyVal(b.outputCny, b.outputUsd, cur))
            ),
            h(
              "div",
              { className: "dsh-vt-mon-card dsh-vt-mon-kpi" },
              h("div", { className: "dsh-vt-mon-klbl" }, h("span", null, "缓存节省"), h("span", { className: "dsh-vt-mon-tag" }, "命中 " + cacheHitPct + "%")),
              h("div", { className: "dsh-vt-mon-kval dsh-vt-grad-save" }, fmtMoneyVal(b.savedCny, b.savedUsd, cur)),
              h("div", { className: "dsh-vt-mon-ksub" }, "相比无缓存省下 " + fmtAltMoney(b.savedCny, b.savedUsd, cur).replace(/^≈\s*/, ""))
            ),
            h(
              "div",
              { className: "dsh-vt-mon-card dsh-vt-mon-kpi" },
              h("div", { className: "dsh-vt-mon-klbl" }, h("span", null, "工具调用"), h("span", { className: "dsh-vt-mon-tag" }, fmtDurSec(timings.toolSec))),
              h("div", { className: "dsh-vt-mon-kval" }, Number(b.toolCalls || 0).toLocaleString("en-US")),
              h("div", { className: "dsh-vt-mon-ksub" }, "模型调用 " + Number(b.requests || 0).toLocaleString("en-US") + " 次")
            ),
            h(
              "div",
              { className: "dsh-vt-mon-card dsh-vt-mon-kpi" },
              h("div", { className: "dsh-vt-mon-klbl" }, h("span", null, "活跃时长"), h("span", { className: "dsh-vt-mon-tag" }, b.avgSpeed ? (b.avgSpeed + " t/s") : "—")),
              h("div", { className: "dsh-vt-mon-kval" }, fmtDurSec(timings.totalSec)),
              h("div", { className: "dsh-vt-mon-ksub" }, "模型 " + fmtDurSec(timings.waitSec + timings.thinkSec + timings.replySec) + " · 工具 " + fmtDurSec(timings.toolSec))
            ),
            h(
              "div",
              { className: "dsh-vt-mon-card dsh-vt-mon-kpi" },
              h("div", { className: "dsh-vt-mon-klbl" }, h("span", null, "会话数"), h("span", { className: "dsh-vt-mon-tag" }, Number(b.turns || 0) + " 轮")),
              h("div", { className: "dsh-vt-mon-kval" }, String(b.sessions || 0)),
              h("div", { className: "dsh-vt-mon-ksub" }, "均价 " + fmtMoneyVal(avgCostPerConvCny, avgCostPerConvUsd, cur) + " / 会话")
            )
          ),
          // Row 2: 14-day Trend + Morandi Donut Breakdown
          h(
            "div",
            { className: "dsh-vt-mon-g2w" },
            h(
              "div",
              { className: "dsh-vt-mon-card" },
              h(
                "div",
                { className: "dsh-vt-mon-chd" },
                h("h2", null, "近 14 天趋势（" + (chartMode === "tokens" ? "Token" : (cur === "usd" ? "美元" : "人民币")) + "）"),
                h(
                  "div",
                  { className: "dsh-vt-mon-seg" },
                  h("button", { type: "button", "data-on": String(chartMode === "cost"), onClick: () => setChartMode("cost") }, cur === "usd" ? "$ 美元" : "¥ 人民币"),
                  h("button", { type: "button", "data-on": String(chartMode === "tokens"), onClick: () => setChartMode("tokens") }, "Token")
                )
              ),
              h(
                "div",
                { className: "dsh-vt-mon-bars" },
                ...daily14.map((d) => {
                  const val = chartMode === "tokens" ? d.tokens : (cur === "usd" ? d.costUsd : d.costCny);
                  const barH = val > 0 ? Math.max(8, Math.round((val / maxBar) * 136)) : 4;
                  const lbl = val > 0 ? (chartMode === "tokens" ? fmtTokens(val) : fmtMoneyVal(d.costCny, d.costUsd, cur)) : "";
                  const tip = d.dateKey + "\n费用：" + fmtMoneyVal(d.costCny, d.costUsd, cur) + " (" + fmtAltMoney(d.costCny, d.costUsd, cur) + ")\nToken：" + fmtTokens(d.tokens) + "\n调用：" + (d.requests || 0) + " 次";
                  return h(
                    "div",
                    { key: d.dateKey, className: "dsh-vt-mon-bcol", title: tip },
                    h("span", { className: "dsh-vt-mon-bval" }, lbl),
                    h("div", { className: "dsh-vt-mon-bar", style: { height: barH + "px", opacity: val > 0 ? 1 : 0.25 } }),
                    h("span", { className: "dsh-vt-mon-blbl" }, String(d.dateKey || d.label || "").slice(5))
                  );
                })
              )
            ),
            h(
              "div",
              { className: "dsh-vt-mon-card" },
              h(
                "div",
                { className: "dsh-vt-mon-chd" },
                h("h2", null, (donutMode === "time" ? "耗时分布" : "Token 构成") + "（" + periodLabel + "）"),
                h(
                  "div",
                  { className: "dsh-vt-mon-seg" },
                  h("button", { type: "button", "data-on": String(donutMode === "tokens"), onClick: () => setDonutMode("tokens") }, "Token"),
                  h("button", { type: "button", "data-on": String(donutMode === "time"), onClick: () => setDonutMode("time") }, "耗时")
                )
              ),
              h(
                "div",
                { className: "dsh-vt-mon-donut" },
                h(DonutSvg, {
                  segments: donutSegments,
                  centerTop: donutMode === "time" ? fmtDurSec(donutTotal) : fmtTokens(donutTotal),
                  centerSub: donutMode === "time" ? "活跃时长" : "总 Token",
                }),
                h(
                  "div",
                  { className: "dsh-vt-mon-leg" },
                  ...donutSegments.map((s) => {
                    const pctStr = donutTotal > 0 ? ((s.value / donutTotal) * 100).toFixed(1) + "%" : "0.0%";
                    return h(
                      "div",
                      { key: s.label, className: "dsh-vt-mon-li" },
                      h(
                        "div",
                        { className: "dsh-vt-mon-lt" },
                        h("span", null, h("i", { className: "dsh-vt-mon-dot", style: { background: s.color } }), s.label),
                        h("span", null, pctStr)
                      ),
                      h(
                        "div",
                        { className: "dsh-vt-mon-lv" },
                        h("span", null, s.text),
                        s.extra ? h("span", { className: "dsh-vt-mon-lextra" }, s.extra) : null
                      )
                    );
                  })
                )
              )
            )
          ),
          // Row 3: Calendar-aligned 20-Week Heatmap + Model Cost Ranking & Balance
          h(
            "div",
            { className: "dsh-vt-mon-g2e" },
            h(
              "div",
              { className: "dsh-vt-mon-card" },
              h(
                "div",
                { className: "dsh-vt-mon-chd" },
                h("h2", null, "近 20 周活跃度"),
                h(
                  "div",
                  { className: "dsh-vt-mon-seg" },
                  h("button", { type: "button", "data-on": String(heatMode === "cost"), onClick: () => setHeatMode("cost") }, cur === "usd" ? "$ 美元" : "¥ 人民币"),
                  h("button", { type: "button", "data-on": String(heatMode === "tokens"), onClick: () => setHeatMode("tokens") }, "Token")
                )
              ),
              h(
                "div",
                { className: "dsh-vt-mon-hbody" },
                h(
                  "div",
                  { className: "dsh-vt-mon-hdays" },
                  h("span", null, "一"),
                  h("span", null, ""),
                  h("span", null, "三"),
                  h("span", null, ""),
                  h("span", null, "五"),
                  h("span", null, ""),
                  h("span", null, "日")
                ),
                h(
                  "div",
                  { className: "dsh-vt-mon-hwrap" },
                  h(
                    "div",
                    { className: "dsh-vt-mon-hmonths", style: { gridTemplateColumns: "repeat(" + Math.max(1, weeks.length) + ", minmax(13px, 1fr))" } },
                    ...monthMarks.map((m, idx) => h("span", { key: idx }, m))
                  ),
                  h(
                    "div",
                    { className: "dsh-vt-mon-hcols", style: { gridTemplateColumns: "repeat(" + Math.max(1, weeks.length) + ", minmax(13px, 1fr))" } },
                    ...weeks.map((wk, wIdx) => h(
                      "div",
                      { key: wIdx, className: "dsh-vt-mon-hcol" },
                      ...wk.map((d, dIdx) => {
                        if (!d) return h("div", { key: "e-" + wIdx + "-" + dIdx, className: "dsh-vt-mon-hc is-empty" });
                        const val = heatMode === "tokens" ? d.tokens : (cur === "usd" ? d.costUsd : d.costCny);
                        const ratio = maxHeat > 0 ? val / maxHeat : 0;
                        const lvl = val <= 0 ? 0 : (ratio <= 0.25 ? 1 : (ratio <= 0.50 ? 2 : (ratio <= 0.78 ? 3 : 4)));
                        return h("button", {
                          key: d.dateKey,
                          type: "button",
                          className: "dsh-vt-mon-hc",
                          "data-lvl": String(lvl),
                          "data-sel": String(Boolean(activeDay && activeDay.dateKey === d.dateKey)),
                          title: d.dateKey + " · " + fmtMoneyVal(d.costCny, d.costUsd, cur) + " · " + fmtTokens(d.tokens) + " · " + d.requests + " 次调用",
                          onClick: () => setSelectedDay(d.dateKey),
                        });
                      })
                    ))
                  )
                )
              ),
              h(
                "div",
                { className: "dsh-vt-mon-hfoot" },
                activeDay
                  ? h(
                      "span",
                      null,
                      h("b", null, activeDay.dateKey),
                      " · " + (cur === "usd" ? "美元 " : "人民币 "),
                      h("b", null, fmtMoneyVal(activeDay.costCny, activeDay.costUsd, cur)),
                      " · Token ",
                      h("b", null, fmtTokens(activeDay.tokens)),
                      " · " + activeDay.requests + " 次调用 · " + activeDay.sessions + " 个会话"
                    )
                  : h("span", null, "点击格子查看当日统计"),
                h(
                  "span",
                  { className: "dsh-vt-mon-hscale" },
                  "少",
                  h("i", { style: { background: "var(--mon-hc-0)" } }),
                  h("i", { style: { background: "var(--mon-hc-1)" } }),
                  h("i", { style: { background: "var(--mon-hc-2)" } }),
                  h("i", { style: { background: "var(--mon-hc-3)" } }),
                  h("i", { style: { background: "var(--mon-hc-4)" } }),
                  "多"
                )
              )
            ),
            h(
              "div",
              { className: "dsh-vt-mon-card" },
              h(
                "div",
                { className: "dsh-vt-mon-chd" },
                h("h2", null, "模型费用排行"),
                h("span", { className: "dsh-vt-mon-meta" }, "合计 " + fmtMoneyVal(b.costCny, b.costUsd, cur))
              ),
              allModels.length === 0
                ? h("div", { style: { fontSize: 12, color: "var(--mon-muted)", padding: "18px 0", textAlign: "center" } }, "暂无模型调用记录")
                : allModels.slice(0, 5).map((m) => {
                    const share = b.costCny > 0 ? Math.round((m.costCny / b.costCny) * 100) : 0;
                    const barW = Math.max(4, Math.round((m.costCny / maxModelCost) * 100));
                    return h(
                      "div",
                      { key: m.model, className: "dsh-vt-mon-mrow" },
                      h(
                        "div",
                        { className: "dsh-vt-mon-mhd" },
                        h("span", { className: "dsh-vt-mon-mname" }, h("i", { className: "dsh-vt-mon-dot", style: { background: modelAccentColor(m.model) } }), m.model),
                        h("span", { className: "dsh-vt-mon-mnums" }, h("span", { className: "dsh-vt-mon-musd" }, fmtMoneyVal(m.costCny, m.costUsd, cur)), h("span", { className: "dsh-vt-mon-mtok" }, fmtTokens(m.tokens) + " · " + share + "%"))
                      ),
                      h("div", { className: "dsh-vt-mon-mtrack" }, h("div", { className: "dsh-vt-mon-mfill", style: { width: barW + "%" } })),
                      h(
                        "div",
                        { className: "dsh-vt-mon-msub" },
                        h("span", null, m.requests + " 次 · " + (m.avgSpeed ? ("⚡ " + m.avgSpeed + " t/s") : "速度待采样") + (m.avgTtft ? (" · 首字 " + m.avgTtft + "s") : "") + " · 省 " + fmtMoneyVal(m.savedCny, m.savedUsd, cur)),
                        h("span", null, m.rateLabel || "")
                      )
                    );
                  }),
              h("div", { className: "dsh-vt-dk-div", style: { margin: "12px 0 8px" } }),
              h(
                "div",
                { className: "dsh-vt-dk-bal-row", style: { color: "var(--mon-sub)" } },
                h("span", { style: { fontWeight: 700, color: "var(--mon-text)" } }, "DeepSeek 实时余额"),
                snap.accountBalance && snap.accountBalance.status === "ready"
                  ? h("span", { style: { fontWeight: 700, color: "var(--mon-text)", fontVariantNumeric: "tabular-nums" } }, fmtMoneyVal(snap.accountBalance.totalCny, snap.accountBalance.totalUsd, cur) + " (" + fmtAltMoney(snap.accountBalance.totalCny, snap.accountBalance.totalUsd, cur) + ")")
                  : h("span", { style: { color: "var(--mon-muted)" } }, "请在设置 → 账号与余额查看")
              )
            )
          ),
          // Row 4: Recent Call Logs Preview Card
          h(
            "div",
            { className: "dsh-vt-mon-logcard" },
            h(
              "div",
              { className: "dsh-vt-mon-chd", style: { padding: "14px 16px 10px", marginBottom: 0 } },
              h("h2", null, "最近调用明细（时间 · 速度 · 首字）"),
              h(
                "div",
                { style: { display: "flex", alignItems: "center", gap: 10 } },
                h("span", { className: "dsh-vt-mon-meta" }, "平均首字 " + (b.avgTtft != null ? ("≈" + b.avgTtft + "s") : "—") + " · 均速 " + (b.avgSpeed != null ? ("≈" + Math.round(b.avgSpeed) + " tok/s") : "—")),
                h("button", { type: "button", className: "dsh-vt-mon-btn", style: { padding: "4px 10px", fontSize: 11 }, onClick: () => setTab("logs") }, "查看全部明细 →")
              )
            ),
            h(
              "div",
              { className: "dsh-vt-mon-tblwrap" },
              h(
                "table",
                { className: "dsh-vt-mon-tbl" },
                h(
                  "thead",
                  null,
                  h(
                    "tr",
                    null,
                    h("th", null, "时间"),
                    h("th", null, "会话"),
                    h("th", null, "模型"),
                    h("th", { className: "num" }, "成本"),
                    h("th", { className: "num" }, "新增输入"),
                    h("th", { className: "num" }, "输出"),
                    h("th", { className: "num" }, "缓存命中"),
                    h("th", { className: "num" }, "速度"),
                    h("th", { className: "num" }, "首字")
                  )
                ),
                h(
                  "tbody",
                  null,
                  periodReqLogs.length === 0
                    ? h("tr", null, h("td", { colSpan: 9, style: { textAlign: "center", color: "var(--mon-muted)", padding: "22px 12px" } }, "该时段暂无模型调用记录"))
                    : periodReqLogs.slice(0, 6).map((r) => {
                        const ttftCls = typeof r.ttftSec === "number" ? (r.ttftSec <= 3 ? "num is-fast" : (r.ttftSec >= 20 ? "num is-slow" : "num")) : "num";
                        return h(
                          "tr",
                          { key: r.id },
                          h("td", { style: { color: "var(--mon-sub)" } }, fmtRelTime(r.atMs)),
                          h("td", { style: { maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis" } }, r.sessionTitle),
                          h("td", null, r.model),
                          h("td", { className: "num is-cost" }, fmtMoneyVal(r.costCny, r.costUsd, cur)),
                          h("td", { className: "num" }, fmtTokens(r.uncached)),
                          h("td", { className: "num" }, fmtTokens(r.output)),
                          h("td", { className: "num" }, fmtTokens(r.cached)),
                          h("td", { className: "num" }, r.speed !== null && r.speed !== undefined ? ("≈" + Math.round(r.speed) + " tok/s") : "—"),
                          h("td", { className: ttftCls }, r.ttftSec !== null && r.ttftSec !== undefined ? ("≈" + r.ttftSec + "s") : "—")
                        );
                      })
                )
              )
            )
          )
        );
      };

      const renderLogs = () => {
        const models = [...new Set(allReqLogs.map((r) => r.model).filter(Boolean))];
        const q = logSearch.trim().toLowerCase();
        const filtered = allReqLogs.filter((r) => {
          if (logModel !== "all" && r.model !== logModel) return false;
          if (q && !(String(r.sessionTitle || "").toLowerCase().includes(q) || String(r.model || "").toLowerCase().includes(q))) return false;
          return true;
        });
        filtered.sort((a, z) => {
          if (logSort === "cost") return (z.costCny || 0) - (a.costCny || 0);
          if (logSort === "ttft") return (z.ttftSec || 0) - (a.ttftSec || 0);
          if (logSort === "speed") return (z.speed || 0) - (a.speed || 0);
          return (z.atMs || 0) - (a.atMs || 0);
        });
        const visible = filtered.slice(0, logLimit);

        return h(
          "div",
          { className: "dsh-vt-mon-card" },
          h(
            "div",
            { className: "dsh-vt-mon-filters" },
            h("input", {
              type: "text",
              className: "dsh-vt-mon-inp",
              placeholder: "搜索会话标题或模型...",
              value: logSearch,
              onChange: (ev) => setLogSearch(ev.target.value),
            }),
            h(
              "select",
              { className: "dsh-vt-mon-sel", value: logModel, onChange: (ev) => setLogModel(ev.target.value) },
              h("option", { value: "all" }, "全部模型"),
              ...models.map((m) => h("option", { key: m, value: m }, m))
            ),
            h(
              "select",
              { className: "dsh-vt-mon-sel", value: logSort, onChange: (ev) => setLogSort(ev.target.value) },
              h("option", { value: "time" }, "按时间"),
              h("option", { value: "cost" }, "按费用"),
              h("option", { value: "ttft" }, "按首字延迟"),
              h("option", { value: "speed" }, "按输出速率")
            ),
            h("span", { style: { fontSize: 11.5, opacity: 0.7 } }, "共 " + filtered.length + " 条")
          ),
          h(
            "div",
            { className: "dsh-vt-mon-tblwrap" },
            h(
              "table",
              { className: "dsh-vt-mon-tbl" },
              h(
                "thead",
                null,
                h(
                  "tr",
                  null,
                  h("th", null, "时间"),
                  h("th", null, "会话"),
                  h("th", null, "模型"),
                  h("th", { className: "num" }, "输入/缓存"),
                  h("th", { className: "num" }, "输出"),
                  h("th", { className: "num" }, "首字"),
                  h("th", { className: "num" }, "速率"),
                  h("th", { className: "num" }, "费用")
                )
              ),
              h(
                "tbody",
                null,
                ...visible.map((r) => h(
                  "tr",
                  { key: r.id },
                  h("td", null, fmtRelTime(r.atMs)),
                  h("td", { style: { maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis" } }, r.sessionTitle),
                  h("td", null, r.model),
                  h("td", { className: "num" }, fmtTokens(r.uncached) + " / " + fmtTokens(r.cached)),
                  h("td", { className: "num" }, fmtTokens(r.output)),
                  h("td", { className: "num" }, r.ttftSec !== null ? (r.ttftSec + "s") : "—"),
                  h("td", { className: "num" }, r.speed !== null ? (r.speed + " t/s") : "—"),
                  h("td", { className: "num is-cost" }, fmtMoneyVal(r.costCny, r.costUsd, cur))
                ))
              )
            )
          ),
          filtered.length > visible.length
            ? h(
                "div",
                { style: { marginTop: 12, textAlign: "center" } },
                h("button", { type: "button", className: "dsh-vt-mon-btn", onClick: () => setLogLimit((n) => n + 50) }, "加载更多 (+50)")
              )
            : null
        );
      };

      const renderInsights = () => {
        const maxToolCalls = Math.max(1, ...topTools.map((x) => x.calls || 0));
        const maxWsCost = Math.max(1e-6, ...byWorkspace.map((x) => x.costCny || 0));
        return h(
          "div",
          { className: "dsh-vt-mon-g3" },
          h(
            "div",
            { className: "dsh-vt-mon-card" },
            h("div", { className: "dsh-vt-mon-chd" }, h("h2", null, "高频工具排行"), h("span", { style: { fontSize: 11, opacity: 0.7 } }, b.toolCalls + " 次")),
            topTools.length === 0
              ? h("div", { style: { fontSize: 12, opacity: 0.65 } }, "暂无工具调用记录")
              : topTools.slice(0, 12).map((tl) => h(
                  "div",
                  { key: tl.name, className: "dsh-vt-mon-mrow" },
                  h(
                    "div",
                    { className: "dsh-vt-mon-mhd" },
                    h("span", null, tl.name),
                    h("span", null, tl.calls + " 次 · " + fmtDurSec(tl.totalSec))
                  ),
                  h("div", { className: "dsh-vt-mon-mtrack" }, h("div", { className: "dsh-vt-mon-mfill", style: { width: Math.max(4, Math.round((tl.calls / maxToolCalls) * 100)) + "%" } })),
                  h("div", { className: "dsh-vt-mon-msub" }, h("span", null, "均耗 " + tl.avgSec + "s"), tl.errors > 0 ? h("span", { style: { color: "#f87171" } }, "错误 " + tl.errors) : h("span", null, "正常"))
                ))
          ),
          h(
            "div",
            { className: "dsh-vt-mon-card" },
            h("div", { className: "dsh-vt-mon-chd" }, h("h2", null, "耗时结构分布"), h("span", { style: { fontSize: 11, opacity: 0.7 } }, fmtDurSec(timings.totalSec))),
            ...[
              { lbl: "首字等待 (TTFT)", sec: timings.waitSec, col: "#93b7be" },
              { lbl: "深度思考", sec: timings.thinkSec, col: "#b8b2cc" },
              { lbl: "回复生成", sec: timings.replySec, col: "#9bbca9" },
              { lbl: "工具执行", sec: timings.toolSec, col: "#d4be98" },
            ].map((row) => {
              const pctW = timings.totalSec > 0 ? Math.max(2, Math.round((row.sec / timings.totalSec) * 100)) : 0;
              return h(
                "div",
                { key: row.lbl, className: "dsh-vt-mon-mrow" },
                h("div", { className: "dsh-vt-mon-mhd" }, h("span", null, row.lbl), h("span", null, fmtDurSec(row.sec) + " (" + pctW + "%)")),
                h("div", { className: "dsh-vt-mon-mtrack" }, h("div", { className: "dsh-vt-mon-mfill", style: { width: pctW + "%", background: row.col } }))
              );
            }),
            h("div", { className: "dsh-vt-dk-div", style: { margin: "12px 0" } }),
            h("div", { className: "dsh-vt-dk-bal-row", style: { color: "var(--mon-sub)" } }, h("span", null, "平均首字延迟 (TTFT)"), h("b", { style: { color: "var(--mon-text)" } }, b.avgTtft ? b.avgTtft + "s" : "—")),
            h("div", { className: "dsh-vt-dk-bal-row", style: { marginTop: 4, color: "var(--mon-sub)" } }, h("span", null, "P95 首字延迟"), h("b", { style: { color: "var(--mon-text)" } }, b.p95Ttft ? b.p95Ttft + "s" : "—")),
            h("div", { className: "dsh-vt-dk-bal-row", style: { marginTop: 4, color: "var(--mon-sub)" } }, h("span", null, "平均解码速率"), h("b", { style: { color: "var(--mon-text)" } }, b.avgSpeed ? b.avgSpeed + " tok/s" : "—"))
          ),
          h(
            "div",
            { className: "dsh-vt-mon-card" },
            h("div", { className: "dsh-vt-mon-chd" }, h("h2", null, "工作区用量排行"), h("span", { style: { fontSize: 11, color: "var(--mon-muted)" } }, byWorkspace.length + " 个")),
            byWorkspace.map((w) => h(
              "div",
              { key: w.cwd || w.name, className: "dsh-vt-mon-mrow" },
              h("div", { className: "dsh-vt-mon-mhd" }, h("span", null, w.name), h("span", { style: { color: "var(--mon-text)" } }, fmtMoneyVal(w.costCny, w.costUsd, cur))),
              h("div", { className: "dsh-vt-mon-mtrack" }, h("div", { className: "dsh-vt-mon-mfill", style: { width: Math.max(4, Math.round((w.costCny / maxWsCost) * 100)) + "%" } })),
              h("div", { className: "dsh-vt-mon-msub" }, h("span", null, w.sessions + " 个会话"), h("span", null, fmtTokens(w.tokens)))
            ))
          )
        );
      };

      const renderSessions = () => {
        const wsList = [...new Set(allConvs.map((c) => c.workspaceName).filter(Boolean))];
        const q = sessSearch.trim().toLowerCase();
        const filtered = allConvs.filter((c) => {
          if (sessWs !== "all" && c.workspaceName !== sessWs) return false;
          if (q && !(String(c.title || "").toLowerCase().includes(q) || String(c.workspaceName || "").toLowerCase().includes(q))) return false;
          return true;
        });
        filtered.sort((a, z) => {
          if (sessSort === "tokens") return (z.tokens || 0) - (a.tokens || 0);
          if (sessSort === "recent") return (z.updatedAt || 0) - (a.updatedAt || 0);
          if (sessSort === "context") return (z.contextPct || 0) - (a.contextPct || 0);
          return (z.costCny || 0) - (a.costCny || 0);
        });

        return h(
          "div",
          { className: "dsh-vt-mon-card" },
          h(
            "div",
            { className: "dsh-vt-mon-filters" },
            h("input", {
              type: "text",
              className: "dsh-vt-mon-inp",
              placeholder: "搜索会话标题或工作区...",
              value: sessSearch,
              onChange: (ev) => setSessSearch(ev.target.value),
            }),
            h(
              "select",
              { className: "dsh-vt-mon-sel", value: sessWs, onChange: (ev) => setSessWs(ev.target.value) },
              h("option", { value: "all" }, "全部工作区"),
              ...wsList.map((w) => h("option", { key: w, value: w }, w))
            ),
            h(
              "select",
              { className: "dsh-vt-mon-sel", value: sessSort, onChange: (ev) => setSessSort(ev.target.value) },
              h("option", { value: "cost" }, "按费用"),
              h("option", { value: "tokens" }, "按 Token"),
              h("option", { value: "recent" }, "按最近活跃"),
              h("option", { value: "context" }, "按上下文占比")
            )
          ),
          h(
            "div",
            { className: "dsh-vt-mon-sgrid" },
            ...filtered.map((c) => h(
              "div",
              { key: c.id, className: "dsh-vt-mon-scard" },
              h(BigRingSvg, { pct: c.contextPct, usedLabel: fmtTokens(c.contextTokens) }),
              h(
                "div",
                { style: { flex: 1, minWidth: 0 } },
                h("div", { style: { fontSize: 13, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, c.title),
                h("div", { style: { fontSize: 11, opacity: 0.72, marginTop: 3 } }, c.workspaceName + " · " + c.turns + " 轮 · " + c.steps + " 步 · " + fmtRelTime(c.updatedAt)),
                h(
                  "div",
                  { style: { display: "flex", gap: 10, fontSize: 11.5, marginTop: 5, fontVariantNumeric: "tabular-nums" } },
                  h("span", { style: { color: "var(--mon-text)", fontWeight: 700 } }, fmtMoneyVal(c.costCny, c.costUsd, cur)),
                  h("span", { style: { color: "var(--mon-sub)" } }, fmtTokens(c.tokens)),
                  c.avgSpeed ? h("span", { style: { color: "var(--mon-sub)" } }, "⚡ " + c.avgSpeed + " t/s") : null
                )
              )
            ))
          )
        );
      };

      return h(
        "div",
        { className: "dsh-vt-mon" },
        h(
          "div",
          { className: "dsh-vt-mon-in" },
          h(
            "div",
            { className: "dsh-vt-mon-top" },
            h(
              "div",
              { className: "dsh-vt-mon-brand" },
              h("div", { className: "dsh-vt-mon-logo" }, h(MonitorGaugeLogo, { size: 20 })),
              h(
                "div",
                null,
                h("h1", null, "Token 与费用监控台"),
                h("div", { className: "dsh-vt-mon-sub" }, allConvs.length + " 个本地会话 · " + periodLabel)
              )
            ),
            h(
              "div",
              { className: "dsh-vt-mon-tabs" },
              h("button", { type: "button", "data-on": String(tab === "overview"), onClick: () => setTab("overview") }, "总览"),
              h("button", { type: "button", "data-on": String(tab === "logs"), onClick: () => setTab("logs") }, "调用明细", h("span", { className: "dsh-vt-mon-cnt" }, String(allReqLogs.length))),
              h("button", { type: "button", "data-on": String(tab === "insights"), onClick: () => setTab("insights") }, "工具与耗时"),
              h("button", { type: "button", "data-on": String(tab === "sessions"), onClick: () => setTab("sessions") }, "全部会话", h("span", { className: "dsh-vt-mon-cnt" }, String(allConvs.length)))
            ),
            h(
              "div",
              { className: "dsh-vt-mon-acts" },
              h(
                "div",
                { className: "dsh-vt-mon-seg" },
                h("button", { type: "button", "data-on": String(cur === "cny"), onClick: () => previewAndSavePartial({ monitorCurrency: "cny" }, true) }, "¥"),
                h("button", { type: "button", "data-on": String(cur === "usd"), onClick: () => previewAndSavePartial({ monitorCurrency: "usd" }, true) }, "$")
              ),
              h(
                "div",
                { className: "dsh-vt-mon-seg" },
                h("button", { type: "button", "data-on": String(period === "today"), onClick: () => setPeriod("today") }, "今日"),
                h("button", { type: "button", "data-on": String(period === "week"), onClick: () => setPeriod("week") }, "近 7 天"),
                h("button", { type: "button", "data-on": String(period === "month"), onClick: () => setPeriod("month") }, "近 30 天"),
                h("button", { type: "button", "data-on": String(period === "all"), onClick: () => setPeriod("all") }, "全部")
              ),
              h("button", { type: "button", className: "dsh-vt-mon-btn", onClick: () => void handleRefresh() }, refreshing ? "刷新中..." : "↻ 刷新"),
              h("button", { type: "button", className: "dsh-vt-mon-btn", onClick: () => closeMonitorPanel() }, "✕ 返回对话")
            )
          ),
          snap.telemetryError
            ? h(
                "div",
                { className: "dsh-vt-mon-alert", role: "alert" },
                h(
                  "span",
                  null,
                  (snap.telemetryErrorCode === 404 || /404/.test(snap.telemetryError))
                    ? "监控台后台接口未就绪 (HTTP 404)：当前 DeepSeek Harness 主进程仍运行旧版插件。请点击左上角「应用 → 退出」（或右键系统托盘图标彻底退出）后重新打开软件，本地会话与费用统计即可自动显示。"
                    : ("本地统计加载失败：" + snap.telemetryError)
                ),
                h(
                  "button",
                  { type: "button", className: "dsh-vt-mon-btn", style: { flexShrink: 0 }, onClick: () => void handleRefresh() },
                  refreshing ? "检测中..." : "↻ 重新检测"
                )
              )
            : null,
          tab === "overview" ? renderOverview()
            : tab === "logs" ? renderLogs()
            : tab === "insights" ? renderInsights()
            : renderSessions()
        )
      );
    }

    function apply(ctx) {
      ensureStyleTag();
      ensureBackgroundRoot();

      const onVisibility = () => {
        syncPlaybackState();
        syncRotationTimer();
        if (!document.hidden && (store.config.dockEnabled || store.config.monitorEnabled)) {
          void loadTelemetry(false);
          pollActiveSession();
          pollAccountBalance();
        }
      };
      document.addEventListener("visibilitychange", onVisibility);

      let bodyObserver = null;
      if (document.body && typeof MutationObserver === "function") {
        bodyObserver = new MutationObserver(() => {
          ensureBackgroundRoot();
          syncPlaybackState();
        });
        bodyObserver.observe(document.body, { childList: true, subtree: false });
      }

      let disposed = false;
      void loadConfig().then((ok) => {
        if (!ok && !disposed) {
          setTimeout(() => {
            if (!disposed) void loadConfig();
          }, 800);
        }
      });
      void loadTelemetry(false);

      runtime.telemetryTimer = setInterval(() => {
        if (!document.hidden && (store.config.dockEnabled || store.config.monitorEnabled)) {
          void loadTelemetry(false);
        }
      }, 8000);

      runtime.sessionTimer = setInterval(() => {
        if (!document.hidden && (store.config.dockEnabled || store.config.monitorEnabled || store.config.autoCompactEnabled)) {
          pollActiveSession();
        }
      }, 2500);

      runtime.accountTimer = setInterval(() => {
        if (!document.hidden && (store.config.dockEnabled || store.config.monitorEnabled)) {
          pollAccountBalance();
        }
      }, 10000);

      ctx.effect(() => () => {
        disposed = true;
        if (saveTimer) {
          clearTimeout(saveTimer);
          saveTimer = null;
        }
        if (runtime.telemetryTimer) { clearInterval(runtime.telemetryTimer); runtime.telemetryTimer = null; }
        if (runtime.sessionTimer) { clearInterval(runtime.sessionTimer); runtime.sessionTimer = null; }
        if (runtime.accountTimer) { clearInterval(runtime.accountTimer); runtime.accountTimer = null; }
        if (runtime.compactNoticeTimer) { clearTimeout(runtime.compactNoticeTimer); runtime.compactNoticeTimer = null; }
        if (typeof runtime.unsubLayout === "function") {
          try { runtime.unsubLayout(); } catch {}
          runtime.unsubLayout = null;
        }
        runtime.selectPanel = null;
        runtime.sessions = null;
        runtime.accountUi = null;
        stopRotationTimer();
        closeStudioPopover();
        cleanupLiquidGlass();
        document.removeEventListener("visibilitychange", onVisibility);
        if (bodyObserver) bodyObserver.disconnect();
        previewingCount = 0;
        document.documentElement.removeAttribute("data-dsh-vt-previewing");
        document.documentElement.removeAttribute("data-dsh-lucid-studio");
        document.documentElement.removeAttribute("data-dsh-liquid-glass");
        document.documentElement.removeAttribute("data-dsh-liquid-refract");
        clearCssVariables();
        if (document.body) {
          document.body.style.removeProperty("--dsh-vt-active");
        }
        const root = document.getElementById(ROOT_ID);
        if (root) root.remove();
        const styleEl = document.getElementById(STYLE_ID);
        if (styleEl) styleEl.remove();
      });

      ctx.inject(["layout"], (layoutCtx) => {
        if (layoutCtx?.layout && typeof layoutCtx.layout.selectPanel === "function") {
          runtime.selectPanel = (panelId) => layoutCtx.layout.selectPanel(panelId);
        }
        if (layoutCtx?.layout?.panelInfo && typeof layoutCtx.layout.panelInfo.subscribe === "function") {
          try {
            const curInfo = layoutCtx.layout.panelInfo.getSnapshot?.();
            if (curInfo) store.activePanelId = curInfo.activePanelId ?? null;
            runtime.unsubLayout = layoutCtx.layout.panelInfo.subscribe(() => {
              const info = layoutCtx.layout.panelInfo.getSnapshot?.();
              if (info && store.activePanelId !== (info.activePanelId ?? null)) {
                store.activePanelId = info.activePanelId ?? null;
                emitStore();
              }
            });
          } catch {
            // Optional subscription
          }
        }
      });

      ctx.inject(["accountUi"], (accCtx) => {
        if (accCtx?.accountUi) {
          runtime.accountUi = accCtx.accountUi;
          pollAccountBalance();
        }
      });

      ctx.inject(["sessions"], (sessCtx) => {
        if (sessCtx?.sessions) {
          runtime.sessions = sessCtx.sessions;
          pollActiveSession();
        }
      });

      ctx.inject(["slots"], (slotCtx) => {
        slotCtx.slots.inject("settings.section", () =>
          slotCtx.slots.register(
            {
              name: "settings.section",
              id: "video-theme",
              order: 55,
              label: () => t("tabLabel"),
            },
            VideoThemeSettingsSection
          )
        );

        slotCtx.slots.inject("settings.section.icon", () =>
          slotCtx.slots.register(
            {
              name: "settings.section.icon",
              id: "video-theme",
              order: 55,
            },
            VideoThemeSettingsIcon
          )
        );

        slotCtx.slots.inject("sidebar.footer.action", () =>
          slotCtx.slots.register(
            {
              name: "sidebar.footer.action",
              id: "dsh-vt-dock",
              order: 10,
            },
            DockFooterWidget
          )
        );

        slotCtx.slots.inject("sidebar.panellist", () =>
          slotCtx.slots.register(
            {
              name: "sidebar.panellist",
              id: MONITOR_PANEL_ID,
              order: 25,
              label: () => t("monitorNav"),
            },
            MonitorNavIcon
          )
        );

        slotCtx.slots.inject("sidebar.panellist.trailing", () =>
          slotCtx.slots.register(
            {
              name: "sidebar.panellist.trailing",
              id: MONITOR_PANEL_ID,
            },
            MonitorNavCostBadge
          )
        );

        slotCtx.slots.inject("main", () =>
          slotCtx.slots.register(
            {
              name: "main",
              key: MONITOR_PANEL_ID,
            },
            MonitorDashboardPage
          )
        );
      });
    }

    exports.name = PLUGIN_ID;
    exports.apply = apply;
    return module.exports;
  },
});
