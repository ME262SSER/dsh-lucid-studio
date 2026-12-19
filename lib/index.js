import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { collectTelemetry } from './telemetry.js'

const execFileAsync = promisify(execFile)

export const name = 'dsh-lucid-studio'

export const DEFAULTS = Object.freeze({
  enabled: true,
  mediaPath: '',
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
  rotateOrder: 'sequential',
  liquidGlass: true,
  refractionStrength: 14,
  specularIntensity: 0.72,
  dockEnabled: true,
  dockCollapsed: false,
  autoCompactEnabled: false,
  autoCompactThreshold: 80,
  monitorEnabled: true,
  monitorCurrency: 'cny',
})

const VIDEO_MIME = Object.freeze({
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.m4v': 'video/x-m4v',
})

const IMAGE_MIME = Object.freeze({
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
})

const MAX_JSON_BYTES = 1024 * 1024
const MAX_UPLOAD_BYTES = 512 * 1024 * 1024

let SchemaLib = null
try {
  const mod = await import('@deepseek-ai/schemastery')
  const candidate = mod?.default ?? mod?.Schema ?? mod
  if (candidate && typeof candidate.object === 'function') {
    SchemaLib = candidate
  }
} catch {
  // Optional outside DSH runtime (e.g. standalone smoke test)
}

function buildConfigSchema(S) {
  if (!S) return undefined
  const num = (def, min, max, step, desc) => {
    let field = S.number().default(def)
    if (typeof field.min === 'function') field = field.min(min)
    if (typeof field.max === 'function') field = field.max(max)
    if (typeof field.step === 'function') field = field.step(step)
    if (typeof field.description === 'function') field = field.description(desc)
    return typeof field.volatile === 'function' ? field.volatile() : field
  }
  const bool = (def, desc) => {
    let field = S.boolean().default(def)
    if (typeof field.description === 'function') field = field.description(desc)
    return typeof field.volatile === 'function' ? field.volatile() : field
  }
  let media = S.string().default(DEFAULTS.mediaPath)
  if (typeof media.description === 'function') {
    media = media.description('Absolute path to a local video (.mp4/.webm/.mov/.m4v) or image file')
  }
  if (typeof media.volatile === 'function') media = media.volatile()

  let rotateOrderField = typeof S.union === 'function'
    ? S.union(['sequential', 'random']).default(DEFAULTS.rotateOrder)
    : S.string().default(DEFAULTS.rotateOrder)
  if (typeof rotateOrderField.description === 'function') {
    rotateOrderField = rotateOrderField.description('Wallpaper rotation order (sequential or random)')
  }
  if (typeof rotateOrderField.volatile === 'function') rotateOrderField = rotateOrderField.volatile()

  return S.object({
    enabled: bool(DEFAULTS.enabled, 'Enable dynamic video/image background theme'),
    mediaPath: media,
    dimOpacity: num(DEFAULTS.dimOpacity, 0.00, 0.85, 0.01, 'Background canvas dim scrim opacity'),
    cardOpacity: num(DEFAULTS.cardOpacity, 0.04, 0.90, 0.01, 'AI reply & process card opacity'),
    bubbleOpacity: num(DEFAULTS.bubbleOpacity, 0.04, 0.92, 0.01, 'User message bubble opacity'),
    sidebarOpacity: num(DEFAULTS.sidebarOpacity, 0.04, 0.92, 0.01, 'Left sidebar frosted glass opacity'),
    composerOpacity: num(DEFAULTS.composerOpacity, 0.04, 0.92, 0.01, 'Bottom composer frosted glass opacity'),
    blurPx: num(DEFAULTS.blurPx, 0, 32, 1, 'Static frosted glass blur radius in pixels'),
    borderRadiusPx: num(DEFAULTS.borderRadiusPx, 8, 28, 1, 'Floating card corner radius in pixels'),
    pauseOnModal: bool(DEFAULTS.pauseOnModal, 'Pause background playback when modal dialogs open'),
    playbackRate: num(DEFAULTS.playbackRate, 0.25, 2.00, 0.01, 'Background video playback rate'),
    videoPaused: bool(DEFAULTS.videoPaused, 'Freeze/pause background video playback'),
    muted: bool(DEFAULTS.muted, 'Mute background video audio'),
    volume: num(DEFAULTS.volume, 0.00, 1.00, 0.01, 'Background video volume when unmuted'),
    brightness: num(DEFAULTS.brightness, 0.30, 1.80, 0.01, 'Background media brightness filter'),
    contrast: num(DEFAULTS.contrast, 0.50, 1.80, 0.01, 'Background media contrast filter'),
    saturate: num(DEFAULTS.saturate, 0.00, 2.00, 0.01, 'Background media saturation filter'),
    posX: num(DEFAULTS.posX, 0, 100, 1, 'Background horizontal focal point (%)'),
    posY: num(DEFAULTS.posY, 0, 100, 1, 'Background vertical focal point (%)'),
    mediaScale: num(DEFAULTS.mediaScale, 1.00, 2.00, 0.01, 'Background media zoom scale'),
    rotateOnStartup: bool(DEFAULTS.rotateOnStartup, 'Automatically rotate wallpaper on startup'),
    rotateIntervalMin: num(DEFAULTS.rotateIntervalMin, 0, 240, 1, 'Timed wallpaper rotation interval in minutes (0 = off)'),
    rotateOrder: rotateOrderField,
    liquidGlass: bool(DEFAULTS.liquidGlass, 'Enable Liquid Glass SVG edge refraction and specular highlights'),
    refractionStrength: num(DEFAULTS.refractionStrength, 0, 40, 1, 'Liquid Glass edge refraction displacement scale'),
    specularIntensity: num(DEFAULTS.specularIntensity, 0.00, 1.00, 0.01, 'Liquid Glass specular bevel & hover sheen intensity'),
    dockEnabled: bool(DEFAULTS.dockEnabled, 'Show bottom-left context & balance dock widget'),
    dockCollapsed: bool(DEFAULTS.dockCollapsed, 'Collapse dock widget into a compact pill'),
    autoCompactEnabled: bool(DEFAULTS.autoCompactEnabled, 'Automatically run /compact when context threshold is reached'),
    autoCompactThreshold: num(DEFAULTS.autoCompactThreshold, 40, 95, 1, 'Auto-compact context threshold percentage (40-95)'),
    monitorEnabled: bool(DEFAULTS.monitorEnabled, 'Show Token & Cost Monitor entry in the left sidebar'),
    monitorCurrency: (() => {
      let f = typeof S.union === 'function'
        ? S.union(['cny', 'usd']).default(DEFAULTS.monitorCurrency)
        : S.string().default(DEFAULTS.monitorCurrency)
      if (typeof f.description === 'function') {
        f = f.description('Default currency for Monitor Dashboard (cny or usd)')
      }
      return typeof f.volatile === 'function' ? f.volatile() : f
    })(),
  })
}

export const Config = buildConfigSchema(SchemaLib)

function resolveStoragePaths() {
  const dshHome = process.env.DSH_HOME && process.env.DSH_HOME.trim()
    ? path.resolve(process.env.DSH_HOME.trim())
    : path.join(os.homedir(), '.dsh')
  const dataDir = path.join(dshHome, name)
  return {
    dshHome,
    dataDir,
    settingsFile: path.join(dataDir, 'settings.json'),
    mediaDir: path.join(dataDir, 'media'),
  }
}

function clampFloat(val, min, max, fallback) {
  const n = Number(val)
  if (!Number.isFinite(n)) return fallback
  const clamped = Math.min(max, Math.max(min, n))
  return Math.round(clamped * 100) / 100
}

function clampInt(val, min, max, fallback) {
  const n = Math.round(Number(val))
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, n))
}

function normalizeMediaPathInput(raw) {
  if (typeof raw !== 'string') return ''
  let text = raw.trim()
  if (!text) return ''
  if ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith("'") && text.endsWith("'"))) {
    text = text.slice(1, -1).trim()
  }
  if (text.startsWith('file://')) {
    try {
      text = fileURLToPath(text)
    } catch {
      // Keep raw string if invalid file URL
    }
  }
  return text
}

function unwrapVolatile(val) {
  return val && typeof val === 'object' && typeof val.get === 'function' ? val.get() : val
}

function sanitizeConfig(raw, fallback = DEFAULTS) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const base = fallback && typeof fallback === 'object' ? fallback : DEFAULTS

  const srcEnabled = unwrapVolatile(src.enabled)
  const baseEnabled = unwrapVolatile(base.enabled)
  const srcMediaPath = unwrapVolatile(src.mediaPath)
  const baseMediaPath = unwrapVolatile(base.mediaPath)
  const srcPauseOnModal = unwrapVolatile(src.pauseOnModal)
  const basePauseOnModal = unwrapVolatile(base.pauseOnModal)
  const srcVideoPaused = unwrapVolatile(src.videoPaused)
  const baseVideoPaused = unwrapVolatile(base.videoPaused)
  const srcMuted = unwrapVolatile(src.muted)
  const baseMuted = unwrapVolatile(base.muted)
  const srcRotateOnStartup = unwrapVolatile(src.rotateOnStartup)
  const baseRotateOnStartup = unwrapVolatile(base.rotateOnStartup)
  const srcRotateOrder = unwrapVolatile(src.rotateOrder)
  const baseRotateOrder = unwrapVolatile(base.rotateOrder)
  const srcLiquidGlass = unwrapVolatile(src.liquidGlass)
  const baseLiquidGlass = unwrapVolatile(base.liquidGlass)
  const srcDockEnabled = unwrapVolatile(src.dockEnabled)
  const baseDockEnabled = unwrapVolatile(base.dockEnabled)
  const srcDockCollapsed = unwrapVolatile(src.dockCollapsed)
  const baseDockCollapsed = unwrapVolatile(base.dockCollapsed)
  const srcAutoCompactEnabled = unwrapVolatile(src.autoCompactEnabled)
  const baseAutoCompactEnabled = unwrapVolatile(base.autoCompactEnabled)
  const srcMonitorEnabled = unwrapVolatile(src.monitorEnabled)
  const baseMonitorEnabled = unwrapVolatile(base.monitorEnabled)
  const srcMonitorCurrency = unwrapVolatile(src.monitorCurrency)
  const baseMonitorCurrency = unwrapVolatile(base.monitorCurrency)

  return {
    enabled: typeof srcEnabled === 'boolean' ? srcEnabled : Boolean(baseEnabled),
    mediaPath: typeof srcMediaPath === 'string'
      ? normalizeMediaPathInput(srcMediaPath)
      : normalizeMediaPathInput(baseMediaPath ?? ''),
    dimOpacity: clampFloat(unwrapVolatile(src.dimOpacity), 0.00, 0.85, unwrapVolatile(base.dimOpacity) ?? DEFAULTS.dimOpacity),
    cardOpacity: clampFloat(unwrapVolatile(src.cardOpacity), 0.04, 0.90, unwrapVolatile(base.cardOpacity) ?? DEFAULTS.cardOpacity),
    bubbleOpacity: clampFloat(unwrapVolatile(src.bubbleOpacity), 0.04, 0.92, unwrapVolatile(base.bubbleOpacity) ?? DEFAULTS.bubbleOpacity),
    sidebarOpacity: clampFloat(unwrapVolatile(src.sidebarOpacity), 0.04, 0.92, unwrapVolatile(base.sidebarOpacity) ?? DEFAULTS.sidebarOpacity),
    composerOpacity: clampFloat(unwrapVolatile(src.composerOpacity), 0.04, 0.92, unwrapVolatile(base.composerOpacity) ?? DEFAULTS.composerOpacity),
    blurPx: clampInt(unwrapVolatile(src.blurPx), 0, 32, unwrapVolatile(base.blurPx) ?? DEFAULTS.blurPx),
    borderRadiusPx: clampInt(unwrapVolatile(src.borderRadiusPx), 8, 28, unwrapVolatile(base.borderRadiusPx) ?? DEFAULTS.borderRadiusPx),
    pauseOnModal: typeof srcPauseOnModal === 'boolean' ? srcPauseOnModal : Boolean(basePauseOnModal),
    playbackRate: clampFloat(unwrapVolatile(src.playbackRate), 0.25, 2.00, unwrapVolatile(base.playbackRate) ?? DEFAULTS.playbackRate),
    videoPaused: typeof srcVideoPaused === 'boolean' ? srcVideoPaused : Boolean(baseVideoPaused),
    muted: typeof srcMuted === 'boolean' ? srcMuted : Boolean(baseMuted ?? DEFAULTS.muted),
    volume: clampFloat(unwrapVolatile(src.volume), 0.00, 1.00, unwrapVolatile(base.volume) ?? DEFAULTS.volume),
    brightness: clampFloat(unwrapVolatile(src.brightness), 0.30, 1.80, unwrapVolatile(base.brightness) ?? DEFAULTS.brightness),
    contrast: clampFloat(unwrapVolatile(src.contrast), 0.50, 1.80, unwrapVolatile(base.contrast) ?? DEFAULTS.contrast),
    saturate: clampFloat(unwrapVolatile(src.saturate), 0.00, 2.00, unwrapVolatile(base.saturate) ?? DEFAULTS.saturate),
    posX: clampInt(unwrapVolatile(src.posX), 0, 100, unwrapVolatile(base.posX) ?? DEFAULTS.posX),
    posY: clampInt(unwrapVolatile(src.posY), 0, 100, unwrapVolatile(base.posY) ?? DEFAULTS.posY),
    mediaScale: clampFloat(unwrapVolatile(src.mediaScale), 1.00, 2.00, unwrapVolatile(base.mediaScale) ?? DEFAULTS.mediaScale),
    rotateOnStartup: typeof srcRotateOnStartup === 'boolean' ? srcRotateOnStartup : Boolean(baseRotateOnStartup),
    rotateIntervalMin: clampInt(unwrapVolatile(src.rotateIntervalMin), 0, 240, unwrapVolatile(base.rotateIntervalMin) ?? DEFAULTS.rotateIntervalMin),
    rotateOrder: srcRotateOrder === 'random' || srcRotateOrder === 'sequential'
      ? srcRotateOrder
      : (baseRotateOrder === 'random' ? 'random' : 'sequential'),
    liquidGlass: typeof srcLiquidGlass === 'boolean' ? srcLiquidGlass : Boolean(baseLiquidGlass ?? DEFAULTS.liquidGlass),
    refractionStrength: clampInt(unwrapVolatile(src.refractionStrength), 0, 40, unwrapVolatile(base.refractionStrength) ?? DEFAULTS.refractionStrength),
    specularIntensity: clampFloat(unwrapVolatile(src.specularIntensity), 0.00, 1.00, unwrapVolatile(base.specularIntensity) ?? DEFAULTS.specularIntensity),
    dockEnabled: typeof srcDockEnabled === 'boolean' ? srcDockEnabled : Boolean(baseDockEnabled ?? DEFAULTS.dockEnabled),
    dockCollapsed: typeof srcDockCollapsed === 'boolean' ? srcDockCollapsed : Boolean(baseDockCollapsed ?? DEFAULTS.dockCollapsed),
    autoCompactEnabled: typeof srcAutoCompactEnabled === 'boolean' ? srcAutoCompactEnabled : Boolean(baseAutoCompactEnabled ?? DEFAULTS.autoCompactEnabled),
    autoCompactThreshold: clampInt(unwrapVolatile(src.autoCompactThreshold), 40, 95, unwrapVolatile(base.autoCompactThreshold) ?? DEFAULTS.autoCompactThreshold),
    monitorEnabled: typeof srcMonitorEnabled === 'boolean' ? srcMonitorEnabled : Boolean(baseMonitorEnabled ?? DEFAULTS.monitorEnabled),
    monitorCurrency: srcMonitorCurrency === 'usd' || srcMonitorCurrency === 'cny'
      ? srcMonitorCurrency
      : (baseMonitorCurrency === 'usd' ? 'usd' : 'cny'),
  }
}

function detectMediaKind(ext) {
  const lower = String(ext || '').toLowerCase()
  if (VIDEO_MIME[lower]) return { mediaType: 'video', mimeType: VIDEO_MIME[lower] }
  if (IMAGE_MIME[lower]) return { mediaType: 'image', mimeType: IMAGE_MIME[lower] }
  return null
}

async function probeMedia(filePath) {
  const normalized = normalizeMediaPathInput(filePath)
  if (!normalized) {
    return {
      exists: false,
      isSupported: false,
      mediaType: 'none',
      mimeType: '',
      fileName: '',
      sizeBytes: 0,
      mtimeMs: 0,
    }
  }
  const ext = path.extname(normalized).toLowerCase()
  const kind = detectMediaKind(ext)
  const fileName = path.basename(normalized)
  try {
    const stat = await fs.promises.stat(normalized)
    if (!stat.isFile()) {
      return {
        exists: false,
        isSupported: Boolean(kind),
        mediaType: kind ? kind.mediaType : 'none',
        mimeType: kind ? kind.mimeType : '',
        fileName,
        sizeBytes: 0,
        mtimeMs: 0,
      }
    }
    return {
      exists: true,
      isSupported: Boolean(kind),
      mediaType: kind ? kind.mediaType : 'none',
      mimeType: kind ? kind.mimeType : 'application/octet-stream',
      fileName,
      sizeBytes: stat.size,
      mtimeMs: Math.round(stat.mtimeMs),
    }
  } catch {
    return {
      exists: false,
      isSupported: Boolean(kind),
      mediaType: kind ? kind.mediaType : 'none',
      mimeType: kind ? kind.mimeType : '',
      fileName,
      sizeBytes: 0,
      mtimeMs: 0,
    }
  }
}

async function detectFfmpeg() {
  try {
    await execFileAsync('ffmpeg', ['-version'], { timeout: 3000, windowsHide: true })
    return true
  } catch {
    return false
  }
}

function sendJson(res, statusCode, payload) {
  const body = Buffer.from(JSON.stringify(payload), 'utf8')
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': String(body.length),
    'Cache-Control': 'no-store',
  })
  res.end(body)
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    let done = false
    req.on('data', (chunk) => {
      if (done) return
      total += chunk.length
      if (total > MAX_JSON_BYTES) {
        done = true
        reject(Object.assign(new Error('Request body too large'), { statusCode: 413 }))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (done) return
      done = true
      if (chunks.length === 0) {
        resolve({})
        return
      }
      try {
        const text = Buffer.concat(chunks).toString('utf8').trim()
        resolve(text ? JSON.parse(text) : {})
      } catch {
        reject(Object.assign(new Error('Invalid JSON payload'), { statusCode: 400 }))
      }
    })
    req.on('error', (err) => {
      if (!done) {
        done = true
        reject(err)
      }
    })
  })
}

function sanitizeUploadFileName(rawName) {
  let decoded = ''
  try {
    decoded = decodeURIComponent(String(rawName || ''))
  } catch {
    decoded = String(rawName || '')
  }
  const base = path.basename(decoded).replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').trim()
  return base || `wallpaper-${Date.now()}.mp4`
}

function parseByteRange(rangeHeader, totalSize) {
  if (!rangeHeader || typeof rangeHeader !== 'string') return null
  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim())
  if (!match) return { invalid: true }
  const [, rawStart, rawEnd] = match
  if (rawStart === '' && rawEnd === '') return { invalid: true }

  let start
  let end
  if (rawStart === '') {
    const suffix = Number(rawEnd)
    if (!Number.isFinite(suffix) || suffix <= 0) return { invalid: true }
    start = Math.max(0, totalSize - suffix)
    end = totalSize - 1
  } else {
    start = Number(rawStart)
    end = rawEnd === '' ? totalSize - 1 : Math.min(totalSize - 1, Number(rawEnd))
  }

  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= totalSize || start > end) {
    return { invalid: true }
  }
  return { start, end }
}

function pathsEqual(a, b) {
  if (!a || !b) return false
  const na = path.resolve(a)
  const nb = path.resolve(b)
  return process.platform === 'win32' ? na.toLowerCase() === nb.toLowerCase() : na === nb
}

function resolveSafeLibraryFile(mediaDir, rawFileName) {
  if (typeof rawFileName !== 'string' || !rawFileName || rawFileName.includes('\0')) return null
  if (rawFileName.includes('/') || rawFileName.includes('\\') || rawFileName.includes('..')) return null
  if (path.basename(rawFileName) !== rawFileName) return null
  const baseDir = path.resolve(mediaDir)
  const resolved = path.resolve(baseDir, rawFileName)
  if (path.dirname(resolved) !== baseDir) return null
  return resolved
}

async function listLibrary(mediaDir, activeMediaPath, mediaPort) {
  let entries = []
  try {
    entries = await fs.promises.readdir(mediaDir, { withFileTypes: true })
  } catch (err) {
    if (err?.code === 'ENOENT') return []
    throw err
  }
  const items = []
  for (const entry of entries) {
    if (!entry.isFile()) continue
    const kind = detectMediaKind(path.extname(entry.name))
    if (!kind) continue
    const filePath = path.join(mediaDir, entry.name)
    try {
      const stat = await fs.promises.stat(filePath)
      if (!stat.isFile()) continue
      const mtimeMs = Math.round(stat.mtimeMs)
      const encoded = encodeURIComponent(entry.name)
      items.push({
        fileName: entry.name,
        filePath,
        mediaType: kind.mediaType,
        mimeType: kind.mimeType,
        sizeBytes: stat.size,
        mtimeMs,
        active: pathsEqual(filePath, activeMediaPath),
        previewUrl: mediaPort ? `http://127.0.0.1:${mediaPort}/media?file=${encoded}&t=${mtimeMs}` : '',
        fallbackPreviewUrl: `/dsh-lucid-studio/media?file=${encoded}&t=${mtimeMs}`,
      })
    } catch {
      // Skip unreadable entry
    }
  }
  items.sort((a, b) => b.mtimeMs - a.mtimeMs || a.fileName.localeCompare(b.fileName))
  return items
}

function pickNextLibraryItem(items, currentPath, random) {
  if (!Array.isArray(items) || items.length === 0) return null
  if (items.length === 1) return items[0]
  const currentIdx = items.findIndex((item) => pathsEqual(item.filePath, currentPath))
  if (random) {
    const pool = currentIdx >= 0 ? items.filter((_, idx) => idx !== currentIdx) : items
    return pool[Math.floor(Math.random() * pool.length)]
  }
  return items[(currentIdx + 1) % items.length]
}

function resolveRequestedMediaPath(req, paths, state) {
  try {
    const parsed = new URL(req.url || '/', 'http://127.0.0.1')
    if (!parsed.searchParams.has('file')) {
      return { filePath: state.mediaPath }
    }
    const rawFile = parsed.searchParams.get('file') || ''
    const resolved = resolveSafeLibraryFile(paths.mediaDir, rawFile)
    if (!resolved) return { invalid: true }
    return { filePath: resolved }
  } catch {
    return { invalid: true }
  }
}

async function serveMediaFile(req, res, targetFilePath, includeCors) {
  const corsHeaders = includeCors
    ? {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
        'Access-Control-Allow-Headers': 'Range, Content-Type',
        'Access-Control-Expose-Headers': 'Content-Range, Content-Length, Accept-Ranges',
      }
    : {}

  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders)
    res.end()
    return
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { ...corsHeaders, Allow: 'GET, HEAD, OPTIONS' })
    res.end()
    return
  }

  const info = await probeMedia(targetFilePath)
  if (!info.exists || !info.isSupported) {
    res.writeHead(404, { ...corsHeaders, 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end('Wallpaper media not found or unsupported format')
    return
  }

  const totalSize = info.sizeBytes
  const baseHeaders = {
    ...corsHeaders,
    'Content-Type': info.mimeType,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-store',
  }

  if (totalSize === 0) {
    res.writeHead(200, { ...baseHeaders, 'Content-Length': '0' })
    res.end()
    return
  }

  const rangeHeader = req.headers.range
  const parsedRange = parseByteRange(rangeHeader, totalSize)
  if (parsedRange?.invalid) {
    res.writeHead(416, {
      ...baseHeaders,
      'Content-Range': `bytes */${totalSize}`,
      'Content-Length': '0',
    })
    res.end()
    return
  }

  if (parsedRange) {
    const { start, end } = parsedRange
    const chunkLength = end - start + 1
    res.writeHead(206, {
      ...baseHeaders,
      'Content-Range': `bytes ${start}-${end}/${totalSize}`,
      'Content-Length': String(chunkLength),
    })
    if (req.method === 'HEAD') {
      res.end()
      return
    }
    const stream = fs.createReadStream(targetFilePath, { start, end })
    res.on('close', () => stream.destroy())
    stream.on('error', () => {
      if (!res.headersSent) res.writeHead(500, corsHeaders)
      res.destroy()
    })
    stream.pipe(res)
    return
  }

  res.writeHead(200, {
    ...baseHeaders,
    'Content-Length': String(totalSize),
  })
  if (req.method === 'HEAD') {
    res.end()
    return
  }
  const stream = fs.createReadStream(targetFilePath)
  res.on('close', () => stream.destroy())
  stream.on('error', () => {
    if (!res.headersSent) res.writeHead(500, corsHeaders)
    res.destroy()
  })
  stream.pipe(res)
}

export function apply(ctx, config = {}) {
  const paths = resolveStoragePaths()
  const baseConfig = sanitizeConfig(config, DEFAULTS)

  let persisted = {}
  try {
    if (fs.existsSync(paths.settingsFile)) {
      const parsed = JSON.parse(fs.readFileSync(paths.settingsFile, 'utf8'))
      if (parsed && typeof parsed === 'object') {
        persisted = parsed
      }
    }
  } catch {
    persisted = {}
  }

  let state = sanitizeConfig({ ...baseConfig, ...persisted }, baseConfig)
  let mediaPort = 0
  let ffmpegAvailable = false
  let ffmpegChecked = false

  const ffmpegProbePromise = detectFfmpeg().then((ok) => {
    ffmpegAvailable = ok
    ffmpegChecked = true
    return ok
  })

  async function ensureFfmpegStatus() {
    if (ffmpegChecked) return ffmpegAvailable
    return ffmpegProbePromise
  }

  async function saveSettings(nextState) {
    await fs.promises.mkdir(paths.dataDir, { recursive: true })
    await fs.promises.writeFile(paths.settingsFile, `${JSON.stringify(nextState, null, 2)}\n`, 'utf8')
  }

  const startupReady = (async () => {
    if (!state.enabled || !state.rotateOnStartup) return
    const items = await listLibrary(paths.mediaDir, state.mediaPath, 0)
    if (items.length < 2) return
    const picked = pickNextLibraryItem(items, state.mediaPath, state.rotateOrder === 'random')
    if (picked && !pathsEqual(picked.filePath, state.mediaPath)) {
      state = sanitizeConfig({ ...state, mediaPath: picked.filePath }, state)
      await saveSettings(state)
    }
  })().catch(() => {})

  async function buildStatusPayload() {
    await startupReady
    const [media, hasFfmpeg, library] = await Promise.all([
      probeMedia(state.mediaPath),
      ensureFfmpegStatus(),
      listLibrary(paths.mediaDir, state.mediaPath, mediaPort),
    ])
    const cacheBust = media.exists ? `?t=${media.mtimeMs}` : ''
    const mediaUrl = mediaPort && media.exists && media.isSupported
      ? `http://127.0.0.1:${mediaPort}/media${cacheBust}`
      : ''
    const fallbackUrl = media.exists && media.isSupported
      ? `/dsh-lucid-studio/media${cacheBust}`
      : ''
    return {
      ok: true,
      config: { ...state },
      media: {
        ...media,
        mediaUrl,
        fallbackUrl,
      },
      library,
      ffmpegAvailable: hasFfmpeg,
    }
  }

  // Dedicated loopback HTTP media server for lossless 206 byte-range seeking
  const mediaServer = http.createServer((req, res) => {
    const pathname = (req.url || '/').split('?')[0]
    if (pathname === '/media' || pathname === '/') {
      const resolved = resolveRequestedMediaPath(req, paths, state)
      if (resolved.invalid) {
        res.writeHead(400, { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'text/plain; charset=utf-8' })
        res.end('Invalid media file name')
        return
      }
      void serveMediaFile(req, res, resolved.filePath, true)
      return
    }
    res.writeHead(404, { 'Access-Control-Allow-Origin': '*' })
    res.end('Not found')
  })

  mediaServer.listen(0, '127.0.0.1', () => {
    const addr = mediaServer.address()
    if (addr && typeof addr === 'object') {
      mediaPort = addr.port
    }
  })

  ctx.effect(() => () => {
    try {
      mediaServer.close()
    } catch {
      // Ignore already-closed server
    }
  })

  async function handleUpload(req, res) {
    const rawHeaderName = req.headers['x-file-name'] || 'wallpaper.mp4'
    const safeName = sanitizeUploadFileName(rawHeaderName)
    const ext = path.extname(safeName).toLowerCase()
    const kind = detectMediaKind(ext)
    if (!kind) {
      sendJson(res, 400, {
        ok: false,
        error: `Unsupported media format "${ext || '(none)'}". Supported: .mp4, .webm, .mov, .m4v, .png, .jpg, .webp, .gif, .avif`,
      })
      return
    }

    await fs.promises.mkdir(paths.mediaDir, { recursive: true })
    const targetPath = path.join(paths.mediaDir, safeName)
    const tempPath = `${targetPath}.part-${Date.now()}`

    try {
      await new Promise((resolve, reject) => {
        const writeStream = fs.createWriteStream(tempPath)
        let received = 0
        let settled = false

        const fail = (err) => {
          if (settled) return
          settled = true
          req.destroy()
          writeStream.destroy()
          reject(err)
        }

        req.on('data', (chunk) => {
          received += chunk.length
          if (received > MAX_UPLOAD_BYTES) {
            fail(Object.assign(new Error('File exceeds 512 MB upload limit'), { statusCode: 413 }))
            return
          }
          if (!writeStream.write(chunk)) {
            req.pause()
          }
        })

        writeStream.on('drain', () => req.resume())
        writeStream.on('error', fail)
        req.on('error', fail)
        req.on('end', () => {
          if (settled) return
          if (received === 0) {
            fail(Object.assign(new Error('Empty upload payload'), { statusCode: 400 }))
            return
          }
          writeStream.end(() => {
            if (!settled) {
              settled = true
              resolve()
            }
          })
        })
      })

      await fs.promises.rename(tempPath, targetPath)
      if (req.headers['x-no-activate'] !== '1') {
        state = sanitizeConfig({ ...state, mediaPath: targetPath, enabled: true }, state)
        await saveSettings(state)
      }
      sendJson(res, 200, await buildStatusPayload())
    } catch (err) {
      await fs.promises.rm(tempPath, { force: true }).catch(() => {})
      const status = Number(err?.statusCode) || 500
      sendJson(res, status, { ok: false, error: err?.message || 'Upload failed' })
    }
  }

  async function handleTranscode(req, res) {
    const hasFfmpeg = await ensureFfmpegStatus()
    if (!hasFfmpeg) {
      sendJson(res, 400, {
        ok: false,
        error: 'System ffmpeg not found on PATH',
      })
      return
    }

    let body = {}
    try {
      body = await readJsonBody(req)
    } catch (err) {
      sendJson(res, err.statusCode || 400, { ok: false, error: err.message })
      return
    }

    const srcPath = normalizeMediaPathInput(body.mediaPath || state.mediaPath)
    const info = await probeMedia(srcPath)
    if (!info.exists || info.mediaType !== 'video') {
      sendJson(res, 400, { ok: false, error: 'Selected media is missing or not a video file' })
      return
    }

    await fs.promises.mkdir(paths.mediaDir, { recursive: true })
    const parsed = path.parse(srcPath)
    const cleanBase = parsed.name.replace(/-1080p30$/i, '').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-|-$/g, '') || 'wallpaper'
    const outPath = path.join(paths.mediaDir, `${cleanBase}-1080p30.mp4`)

    try {
      await execFileAsync('ffmpeg', [
        '-y',
        '-i', srcPath,
        '-vf', 'scale=1920:-2:flags=lanczos,fps=30',
        '-c:v', 'libx264',
        '-preset', 'medium',
        '-crf', '22',
        '-pix_fmt', 'yuv420p',
        '-movflags', '+faststart',
        '-an',
        outPath,
      ], { timeout: 180000, windowsHide: true })

      state = sanitizeConfig({ ...state, mediaPath: outPath, enabled: true }, state)
      await saveSettings(state)
      sendJson(res, 200, await buildStatusPayload())
    } catch (err) {
      sendJson(res, 500, { ok: false, error: err?.message || 'ffmpeg transcode failed' })
    }
  }

  function extractSubPath(req) {
    const rawUrl = req.url || '/'
    const qIdx = rawUrl.indexOf('?')
    const pathname = qIdx >= 0 ? rawUrl.slice(0, qIdx) : rawUrl
    const prefix = `/${name}`
    if (pathname === prefix) return '/'
    if (pathname.startsWith(`${prefix}/`)) return pathname.slice(prefix.length)
    return pathname || '/'
  }

  async function handleWebRequest(req, res) {
    const subPath = extractSubPath(req)
    try {
      if (subPath === '/api/config' && req.method === 'GET') {
        sendJson(res, 200, await buildStatusPayload())
        return
      }
      if (subPath === '/api/config' && req.method === 'POST') {
        const patch = await readJsonBody(req)
        state = sanitizeConfig({ ...state, ...patch }, state)
        await saveSettings(state)
        sendJson(res, 200, await buildStatusPayload())
        return
      }
      if (subPath === '/api/reset' && req.method === 'POST') {
        const body = await readJsonBody(req)
        const keepPrefs = {
          dockEnabled: state.dockEnabled,
          dockCollapsed: state.dockCollapsed,
          autoCompactEnabled: state.autoCompactEnabled,
          autoCompactThreshold: state.autoCompactThreshold,
          monitorEnabled: state.monitorEnabled,
          monitorCurrency: state.monitorCurrency,
        }
        const resetTarget = body?.keepMedia
          ? { ...DEFAULTS, ...keepPrefs, mediaPath: state.mediaPath }
          : { ...DEFAULTS, ...baseConfig, ...keepPrefs }
        state = sanitizeConfig(resetTarget, DEFAULTS)
        await saveSettings(state)
        sendJson(res, 200, await buildStatusPayload())
        return
      }
      if (subPath === '/api/telemetry' && req.method === 'GET') {
        const rawUrl = req.url || '/'
        const qIdx = rawUrl.indexOf('?')
        const params = new URLSearchParams(qIdx >= 0 ? rawUrl.slice(qIdx + 1) : '')
        const force = params.get('force') === '1' || params.get('force') === 'true'
        const dashboard = collectTelemetry(paths.dshHome, { force })
        sendJson(res, 200, { ok: true, dashboard })
        return
      }
      if (subPath === '/api/upload' && req.method === 'POST') {
        await handleUpload(req, res)
        return
      }
      if (subPath === '/api/transcode' && req.method === 'POST') {
        await handleTranscode(req, res)
        return
      }
      if (subPath === '/api/library' && req.method === 'GET') {
        const payload = await buildStatusPayload()
        sendJson(res, 200, { ...payload, items: payload.library })
        return
      }
      if (subPath === '/api/library/select' && req.method === 'POST') {
        const body = await readJsonBody(req)
        const resolved = resolveSafeLibraryFile(paths.mediaDir, body?.fileName)
        if (!resolved) {
          sendJson(res, 400, { ok: false, error: 'Invalid library file name' })
          return
        }
        const info = await probeMedia(resolved)
        if (!info.exists || !info.isSupported) {
          sendJson(res, 404, { ok: false, error: 'Library media file not found or unsupported' })
          return
        }
        state = sanitizeConfig({ ...state, mediaPath: resolved, enabled: true }, state)
        await saveSettings(state)
        sendJson(res, 200, await buildStatusPayload())
        return
      }
      if (subPath === '/api/library/delete' && req.method === 'POST') {
        const body = await readJsonBody(req)
        const resolved = resolveSafeLibraryFile(paths.mediaDir, body?.fileName)
        if (!resolved) {
          sendJson(res, 400, { ok: false, error: 'Invalid library file name' })
          return
        }
        try {
          await fs.promises.unlink(resolved)
        } catch (err) {
          if (err?.code === 'ENOENT') {
            sendJson(res, 404, { ok: false, error: 'Library media file not found' })
            return
          }
          throw err
        }
        if (pathsEqual(state.mediaPath, resolved)) {
          const remaining = await listLibrary(paths.mediaDir, '', mediaPort)
          state = sanitizeConfig({ ...state, mediaPath: remaining[0]?.filePath || '' }, state)
          await saveSettings(state)
        }
        sendJson(res, 200, await buildStatusPayload())
        return
      }
      if (subPath === '/api/library/next' && req.method === 'POST') {
        const body = await readJsonBody(req)
        await startupReady
        const items = await listLibrary(paths.mediaDir, state.mediaPath, mediaPort)
        if (items.length > 0) {
          const useRandom = typeof body?.random === 'boolean'
            ? body.random
            : state.rotateOrder === 'random'
          const picked = pickNextLibraryItem(items, state.mediaPath, useRandom)
          if (picked) {
            state = sanitizeConfig({ ...state, mediaPath: picked.filePath, enabled: true }, state)
            await saveSettings(state)
          }
        }
        sendJson(res, 200, await buildStatusPayload())
        return
      }
      if (subPath === '/media') {
        const resolved = resolveRequestedMediaPath(req, paths, state)
        if (resolved.invalid) {
          res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' })
          res.end('Invalid media file name')
          return
        }
        await serveMediaFile(req, res, resolved.filePath, false)
        return
      }
      sendJson(res, 404, { ok: false, error: 'Route not found' })
    } catch (err) {
      const status = Number(err?.statusCode) || 500
      if (!res.headersSent) {
        sendJson(res, status, { ok: false, error: err?.message || 'Internal error' })
      }
    }
  }

  ctx.inject(['webServer'], (webCtx) => {
    webCtx.effect(() => webCtx.webServer.register({
      kind: 'prefix',
      path: `/${name}`,
      handler: handleWebRequest,
    }))
  })

  if (typeof ctx.inject === 'function') {
    try {
      ctx.inject(['settings'], (settingsCtx) => {
        if (typeof settingsCtx?.settings?.configure === 'function' && ctx.fiber) {
          settingsCtx.effect(() => settingsCtx.settings.configure({ auto: false }, ctx.fiber))
        }
      })
    } catch {
      // Optional outside DSH runtime
    }
  }
}
