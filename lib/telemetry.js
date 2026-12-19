import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'

export const CNY_PER_USD = 7.25

const DEFAULT_RATE = Object.freeze({
  inCny: 2.0,
  cacheCny: 0.2,
  outCny: 3.0,
  label: '¥2/¥0.2/¥3 per 1M',
})

const MODEL_RATES = Object.freeze([
  {
    match: /reasoner|deepseek-r1|\br1\b/i,
    inCny: 4.0,
    cacheCny: 1.0,
    outCny: 16.0,
    label: '¥4/¥1/¥16 per 1M',
  },
  {
    match: /flash/i,
    inCny: 2.0,
    cacheCny: 0.2,
    outCny: 3.0,
    label: '¥2/¥0.2/¥3 per 1M',
  },
  {
    match: /deepseek-chat|deepseek-v3|v3/i,
    inCny: 2.0,
    cacheCny: 0.2,
    outCny: 3.0,
    label: '¥2/¥0.2/¥3 per 1M',
  },
])

export function getModelRate(modelName) {
  const name = String(modelName || '')
  for (const r of MODEL_RATES) {
    if (r.match.test(name)) return r
  }
  return DEFAULT_RATE
}

export function estimateModelCostCny(modelName, uncachedTokens, cacheReadTokens, outputTokens) {
  const rate = getModelRate(modelName)
  const uncached = Math.max(0, Number(uncachedTokens) || 0)
  const cached = Math.max(0, Number(cacheReadTokens) || 0)
  const output = Math.max(0, Number(outputTokens) || 0)
  const inputCny = (uncached / 1e6) * rate.inCny
  const cachedCny = (cached / 1e6) * rate.cacheCny
  const outputCny = (output / 1e6) * rate.outCny
  const costCny = inputCny + cachedCny + outputCny
  const savedCny = (cached / 1e6) * Math.max(0, rate.inCny - rate.cacheCny)
  return {
    rateLabel: rate.label,
    inputCny,
    cachedCny,
    outputCny,
    costCny,
    savedCny,
    inputUsd: inputCny / CNY_PER_USD,
    cachedUsd: cachedCny / CNY_PER_USD,
    outputUsd: outputCny / CNY_PER_USD,
    costUsd: costCny / CNY_PER_USD,
    savedUsd: savedCny / CNY_PER_USD,
  }
}

function toLocalDateKey(ms) {
  const d = new Date(Number(ms) || Date.now())
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function parseSessionVersion(fileName) {
  if (fileName === 'session.jsonl.zstd') return 1
  const m = /^session\.v(\d+)\.jsonl\.zstd$/i.exec(fileName)
  return m ? Number(m[1]) : -1
}

function workspaceDisplayName(cwd) {
  const s = String(cwd || '').trim()
  if (!s) return '默认工作区'
  const norm = s.replace(/[\\/]+$/, '')
  const parts = norm.split(/[\\/]/).filter(Boolean)
  return parts[parts.length - 1] || norm
}

function percentile(values, p) {
  if (!values.length) return null
  const sorted = [...values].sort((a, b) => a - b)
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1))
  return sorted[idx]
}

function readProjcacheMap(dshHome) {
  const map = new Map()
  const projDir = path.join(dshHome, 'storages', 'session_projcache', 'sessions')
  let entries = []
  try {
    entries = fs.readdirSync(projDir, { withFileTypes: true })
  } catch {
    return map
  }
  for (const e of entries) {
    if (!e.isFile() || !e.name.endsWith('.json')) continue
    const sessionId = e.name.slice(0, -5)
    try {
      const full = path.join(projDir, e.name)
      const stat = fs.statSync(full)
      const raw = JSON.parse(fs.readFileSync(full, 'utf8'))
      const rec = raw?.record || {}
      const rows = rec.rows || {}
      map.set(sessionId, {
        sessionId,
        mtimeMs: stat.mtimeMs || 0,
        cwd: String(rec.identity?.cwd || ''),
        createdAt: Number(rec.identity?.createdAt) || 0,
        title: String(rows.title?.val || ''),
        tokenUsage: rows.tokenUsage?.val || null,
        sessionStats: rows.sessionStats?.val || null,
        contextPressure: rows.contextPressure?.val || null,
        modelSelection: rows.modelSelection?.val || null,
      })
    } catch {
      // Skip unreadable cache entry
    }
  }
  return map
}

function discoverSessionFiles(dshHome) {
  const out = []
  const sessionsRoot = path.join(dshHome, 'sessions')
  let wsEntries = []
  try {
    wsEntries = fs.readdirSync(sessionsRoot, { withFileTypes: true })
  } catch {
    return out
  }
  for (const ws of wsEntries) {
    if (!ws.isDirectory()) continue
    const wsDir = path.join(sessionsRoot, ws.name)
    let sessEntries = []
    try {
      sessEntries = fs.readdirSync(wsDir, { withFileTypes: true })
    } catch {
      continue
    }
    for (const s of sessEntries) {
      if (!s.isDirectory()) continue
      const sDir = path.join(wsDir, s.name)
      let files = []
      try {
        files = fs.readdirSync(sDir, { withFileTypes: true })
      } catch {
        continue
      }
      let bestFile = null
      let bestVer = -1
      for (const f of files) {
        if (!f.isFile()) continue
        const ver = parseSessionVersion(f.name)
        if (ver > bestVer) {
          bestVer = ver
          bestFile = path.join(sDir, f.name)
        }
      }
      if (bestFile) {
        out.push({ sessionId: s.name, filePath: bestFile })
      }
    }
  }
  return out
}

function splitUsageTokens(usage) {
  if (!usage || typeof usage !== 'object') return { uncached: 0, cached: 0, output: 0 }
  const inputTokens = Math.max(0, Number(usage.inputTokens ?? usage.uncachedInputTokens ?? 0) || 0)
  const cached = Math.max(0, Number(usage.cacheReadTokens ?? 0) || 0)
  const output = Math.max(0, Number(usage.outputTokens ?? 0) || 0)
  const totalTokens = Number(usage.totalTokens)
  let uncached = inputTokens
  if (usage.uncachedInputTokens !== undefined) {
    uncached = Math.max(0, Number(usage.uncachedInputTokens) || 0)
  } else if (Number.isFinite(totalTokens) && totalTokens > 0) {
    if (Math.abs(totalTokens - (inputTokens + output)) <= 2 && inputTokens >= cached) {
      uncached = Math.max(0, inputTokens - cached)
    } else {
      uncached = inputTokens
    }
  }
  return { uncached, cached, output }
}

function extractStreamTiming(event, stepStartMs) {
  const stream = Array.isArray(event?.data?.message?.stream)
    ? event.data.message.stream
    : (Array.isArray(event?.data?.stream) ? event.data.stream : [])
  let firstChunkMs = 0
  let lastChunkMs = Number(event?.time) || 0
  for (const item of stream) {
    const t = Number(item?.time ?? item?.time0) || 0
    if (!t) continue
    if (!firstChunkMs || t < firstChunkMs) firstChunkMs = t
    if (item?.type === 'reasoning-chunks' || item?.type === 'text-chunks' || item?.type === 'tool-call-chunks') {
      const dt = Array.isArray(item.dt) ? item.dt : []
      let endT = t
      for (const delta of dt) endT += Number(delta) || 0
      if (endT > lastChunkMs) lastChunkMs = endT
    } else if (t > lastChunkMs) {
      lastChunkMs = t
    }
  }
  const ttftMs = stepStartMs > 0 && firstChunkMs >= stepStartMs
    ? firstChunkMs - stepStartMs
    : 0
  const decodeMs = firstChunkMs > 0 && lastChunkMs > firstChunkMs
    ? lastChunkMs - firstChunkMs
    : 0
  return { ttftMs, decodeMs }
}

function extractReasoningShare(content) {
  if (!Array.isArray(content)) return 0
  let thinkLen = 0
  let replyLen = 0
  for (const block of content) {
    if (!block || typeof block !== 'object') continue
    if (block.type === 'reasoning' || block.type === 'thinking') {
      thinkLen += String(block.text || block.reasoning || '').length
    } else if (block.type === 'text') {
      replyLen += String(block.text || '').length
    } else if (block.type === 'tool-call') {
      replyLen += String(block.arguments || '').length
    }
  }
  const total = thinkLen + replyLen
  if (total <= 0) return 0
  return Math.min(1, Math.max(0, thinkLen / total))
}

function parseSessionZstd(filePath, fallbackSessionId) {
  if (typeof zlib.zstdDecompressSync !== 'function') return null
  const buf = fs.readFileSync(filePath)
  const raw = zlib.zstdDecompressSync(buf).toString('utf8')
  const lines = raw.split('\n')

  let sessionId = fallbackSessionId
  let cwd = ''
  let createdAt = 0
  let updatedAt = 0
  let title = ''
  let turns = 0
  let steps = 0

  const stepStarts = new Map()
  const openTools = new Map()
  const requests = []
  const tools = []

  for (const line of lines) {
    if (!line || !line.trim()) continue
    let ev
    try {
      ev = JSON.parse(line)
    } catch {
      continue
    }
    const t = Number(ev?.time) || 0
    if (t > updatedAt) updatedAt = t

    const type = ev?.type
    if (type === 'session') {
      if (ev.id) sessionId = String(ev.id)
      if (ev.cwd) cwd = String(ev.cwd)
      if (ev.createdAt) createdAt = Number(ev.createdAt) || 0
    } else if (type === 'session/title') {
      const nextTitle = ev.data?.title || ev.title
      if (typeof nextTitle === 'string' && nextTitle.trim()) {
        title = nextTitle.trim()
      }
    } else if (type === 'turn/start') {
      turns += 1
    } else if (type === 'step/start') {
      steps += 1
      const key = `${ev.data?.turn ?? 0}:${ev.data?.step ?? 0}`
      if (t) stepStarts.set(key, t)
    } else if (type === 'tool/call') {
      const callId = ev.data?.callId || ev.data?.id
      const toolName = String(ev.data?.name || 'tool')
      if (callId) {
        openTools.set(String(callId), { name: toolName, startMs: t })
      } else {
        tools.push({ name: toolName, durMs: 0, isError: false, atMs: t })
      }
    } else if (type === 'tool/result') {
      const callId = ev.data?.callId || ev.data?.message?.toolCallId || ev.data?.message?.source?.callId
      const isError = Boolean(ev.data?.isError || ev.data?.message?.isError)
      if (callId && openTools.has(String(callId))) {
        const opened = openTools.get(String(callId))
        openTools.delete(String(callId))
        const durMs = opened.startMs > 0 && t >= opened.startMs ? t - opened.startMs : 0
        tools.push({ name: opened.name, durMs, isError, atMs: t })
      } else {
        tools.push({ name: String(ev.data?.name || 'tool'), durMs: 0, isError, atMs: t })
      }
    } else if (type === 'assistant/message') {
      const data = ev.data || {}
      const msg = data.message || {}
      const model = String(msg.source?.model || data.model || 'deepseek-chat')
      const key = `${data.turn ?? 0}:${data.step ?? 0}`
      const stepStartMs = stepStarts.get(key) || 0

      let usage = data.usage || msg.usage || null
      if (!usage) {
        const stream = Array.isArray(data.stream) ? data.stream : (Array.isArray(msg.stream) ? msg.stream : [])
        for (const ch of stream) {
          if (ch?.chunk?.type === 'usage' && ch.chunk.usage) {
            usage = ch.chunk.usage
          }
        }
      }
      const { uncached, cached, output } = splitUsageTokens(usage)
      const cost = estimateModelCostCny(model, uncached, cached, output)
      const thinkShare = extractReasoningShare(msg.content)
      const think = Math.round(output * thinkShare)
      const reply = Math.max(0, output - think)
      const { ttftMs, decodeMs } = extractStreamTiming(ev, stepStartMs)
      const speed = decodeMs >= 100 && output > 0
        ? Number((output / (decodeMs / 1000)).toFixed(1))
        : null
      const atMs = t || stepStartMs || Date.now()
      const totalTokens = uncached + cached + output

      requests.push({
        id: String(msg.id || `${sessionId}:${ev.seq ?? requests.length}`),
        sessionId,
        atMs,
        dateKey: toLocalDateKey(atMs),
        model,
        uncached,
        cached,
        output,
        think,
        reply,
        totalTokens,
        ttftSec: ttftMs > 0 ? Number((ttftMs / 1000).toFixed(2)) : null,
        decodeSec: decodeMs > 0 ? Number((decodeMs / 1000).toFixed(2)) : null,
        waitMs: ttftMs,
        decodeMs,
        thinkMs: Math.round(decodeMs * thinkShare),
        replyMs: Math.max(0, decodeMs - Math.round(decodeMs * thinkShare)),
        speed,
        costCny: cost.costCny,
        savedCny: cost.savedCny,
        inputCny: cost.inputCny,
        cachedCny: cost.cachedCny,
        outputCny: cost.outputCny,
        costUsd: cost.costUsd,
        savedUsd: cost.savedUsd,
        inputUsd: cost.inputUsd,
        cachedUsd: cost.cachedUsd,
        outputUsd: cost.outputUsd,
        rateLabel: cost.rateLabel,
      })
    }
  }

  for (const [, opened] of openTools) {
    tools.push({ name: opened.name, durMs: 0, isError: false, atMs: opened.startMs })
  }

  return {
    sessionId,
    cwd,
    createdAt,
    updatedAt,
    title,
    turns,
    steps,
    requests,
    tools,
  }
}

function createEmptyBucket() {
  return {
    tokens: 0,
    requests: 0,
    cached: 0,
    uncached: 0,
    output: 0,
    think: 0,
    reply: 0,
    costCny: 0,
    savedCny: 0,
    inputCny: 0,
    cachedCny: 0,
    outputCny: 0,
    costUsd: 0,
    savedUsd: 0,
    inputUsd: 0,
    cachedUsd: 0,
    outputUsd: 0,
    decodeTokens: 0,
    decodeMs: 0,
    ttftSamples: [],
    waitMs: 0,
    thinkMs: 0,
    replyMs: 0,
    toolMs: 0,
    toolCalls: 0,
    turns: 0,
    sessionIds: new Set(),
    models: new Map(),
    tools: new Map(),
  }
}

function finalizeBucket(bucket) {
  const byModel = [...bucket.models.values()]
    .map((m) => ({
      model: m.model,
      rateLabel: m.rateLabel,
      requests: m.requests,
      tokens: m.tokens,
      cached: m.cached,
      uncached: m.uncached,
      output: m.output,
      costCny: m.costCny,
      savedCny: m.savedCny,
      costUsd: m.costUsd,
      savedUsd: m.savedUsd,
      avgSpeed: m.decodeMs > 0 && m.decodeTokens > 0 ? Number((m.decodeTokens / (m.decodeMs / 1000)).toFixed(1)) : null,
      avgTtft: m.ttftCount > 0 ? Number((m.ttftSumSec / m.ttftCount).toFixed(2)) : null,
    }))
    .sort((a, b) => b.costCny - a.costCny)

  const topTools = [...bucket.tools.values()]
    .map((tl) => ({
      name: tl.name,
      calls: tl.calls,
      errors: tl.errors,
      totalSec: Number((tl.durMs / 1000).toFixed(2)),
      avgSec: tl.calls > 0 ? Number((tl.durMs / 1000 / tl.calls).toFixed(2)) : 0,
    }))
    .sort((a, b) => b.calls - a.calls || b.totalSec - a.totalSec)

  const waitSec = Number((bucket.waitMs / 1000).toFixed(1))
  const thinkSec = Number((bucket.thinkMs / 1000).toFixed(1))
  const replySec = Number((bucket.replyMs / 1000).toFixed(1))
  const toolSec = Number((bucket.toolMs / 1000).toFixed(1))
  const totalSec = Number((waitSec + thinkSec + replySec + toolSec).toFixed(1))

  return {
    tokens: bucket.tokens,
    requests: bucket.requests,
    cached: bucket.cached,
    uncached: bucket.uncached,
    output: bucket.output,
    think: bucket.think,
    reply: bucket.reply,
    costCny: bucket.costCny,
    savedCny: bucket.savedCny,
    inputCny: bucket.inputCny,
    cachedCny: bucket.cachedCny,
    outputCny: bucket.outputCny,
    costUsd: bucket.costUsd,
    savedUsd: bucket.savedUsd,
    inputUsd: bucket.inputUsd,
    cachedUsd: bucket.cachedUsd,
    outputUsd: bucket.outputUsd,
    avgSpeed: bucket.decodeMs > 0 && bucket.decodeTokens > 0
      ? Number((bucket.decodeTokens / (bucket.decodeMs / 1000)).toFixed(1))
      : null,
    avgTtft: bucket.ttftSamples.length
      ? Number((bucket.ttftSamples.reduce((a, b) => a + b, 0) / bucket.ttftSamples.length).toFixed(2))
      : null,
    p95Ttft: bucket.ttftSamples.length ? Number(percentile(bucket.ttftSamples, 95).toFixed(2)) : null,
    toolCalls: bucket.toolCalls,
    turns: bucket.turns,
    sessions: bucket.sessionIds.size,
    timings: { waitSec, thinkSec, replySec, toolSec, totalSec },
    byModel,
    topTools,
  }
}

const fileParseCache = new Map()
const dashboardCache = new Map()
const THROTTLE_MS = 2500

export function collectTelemetry(dshHome, { force = false } = {}) {
  const key = path.resolve(String(dshHome || ''))
  const cached = dashboardCache.get(key)
  if (!force && cached && (Date.now() - cached.at) < THROTTLE_MS) {
    return cached.payload
  }

  const nowMs = Date.now()
  const todayKey = toLocalDateKey(nowMs)
  const weekCutoff = nowMs - 7 * 86400_000
  const monthCutoff = nowMs - 30 * 86400_000

  const projMap = readProjcacheMap(key)
  const sessionFiles = discoverSessionFiles(key)

  const buckets = {
    today: createEmptyBucket(),
    week: createEmptyBucket(),
    month: createEmptyBucket(),
    all: createEmptyBucket(),
  }

  const dayMap = new Map()
  const daySessions = new Map()
  const wsMap = new Map()
  const conversations = []
  const allRecentRequests = []
  const sessionsById = {}

  const addRequestToBucket = (b, r) => {
    b.tokens += r.totalTokens
    b.requests += 1
    b.cached += r.cached
    b.uncached += r.uncached
    b.output += r.output
    b.think += r.think
    b.reply += r.reply
    b.costCny += r.costCny
    b.savedCny += r.savedCny
    b.inputCny += r.inputCny
    b.cachedCny += r.cachedCny
    b.outputCny += r.outputCny
    b.costUsd += r.costUsd
    b.savedUsd += r.savedUsd
    b.inputUsd += r.inputUsd
    b.cachedUsd += r.cachedUsd
    b.outputUsd += r.outputUsd
    b.waitMs += r.waitMs || 0
    b.thinkMs += r.thinkMs || 0
    b.replyMs += r.replyMs || 0
    if (r.decodeMs > 0 && r.output > 0) {
      b.decodeMs += r.decodeMs
      b.decodeTokens += r.output
    }
    if (typeof r.ttftSec === 'number' && r.ttftSec > 0) {
      b.ttftSamples.push(r.ttftSec)
    }
    b.sessionIds.add(r.sessionId)

    let m = b.models.get(r.model)
    if (!m) {
      m = {
        model: r.model,
        rateLabel: r.rateLabel,
        requests: 0,
        tokens: 0,
        cached: 0,
        uncached: 0,
        output: 0,
        costCny: 0,
        savedCny: 0,
        costUsd: 0,
        savedUsd: 0,
        decodeTokens: 0,
        decodeMs: 0,
        ttftSumSec: 0,
        ttftCount: 0,
      }
      b.models.set(r.model, m)
    }
    m.requests += 1
    m.tokens += r.totalTokens
    m.cached += r.cached
    m.uncached += r.uncached
    m.output += r.output
    m.costCny += r.costCny
    m.savedCny += r.savedCny
    m.costUsd += r.costUsd
    m.savedUsd += r.savedUsd
    if (r.decodeMs > 0 && r.output > 0) {
      m.decodeMs += r.decodeMs
      m.decodeTokens += r.output
    }
    if (typeof r.ttftSec === 'number' && r.ttftSec > 0) {
      m.ttftSumSec += r.ttftSec
      m.ttftCount += 1
    }
  }

  const addToolToBucket = (b, tl) => {
    b.toolCalls += 1
    b.toolMs += tl.durMs || 0
    let agg = b.tools.get(tl.name)
    if (!agg) {
      agg = { name: tl.name, calls: 0, errors: 0, durMs: 0 }
      b.tools.set(tl.name, agg)
    }
    agg.calls += 1
    if (tl.isError) agg.errors += 1
    agg.durMs += tl.durMs || 0
  }

  const seenSessionIds = new Set()

  for (const item of sessionFiles) {
    let stat
    try {
      stat = fs.statSync(item.filePath)
    } catch {
      continue
    }
    let parsed
    const hit = fileParseCache.get(item.filePath)
    if (hit && hit.mtimeMs === stat.mtimeMs && hit.size === stat.size) {
      parsed = hit.parsed
    } else {
      try {
        parsed = parseSessionZstd(item.filePath, item.sessionId)
        if (parsed) {
          fileParseCache.set(item.filePath, {
            mtimeMs: stat.mtimeMs,
            size: stat.size,
            parsed,
          })
        }
      } catch {
        parsed = null
      }
    }

    const proj = projMap.get(item.sessionId) || (parsed ? projMap.get(parsed.sessionId) : null)
    const sid = parsed?.sessionId || item.sessionId
    seenSessionIds.add(sid)

    const cwd = proj?.cwd || parsed?.cwd || ''
    const wsName = workspaceDisplayName(cwd)
    const title = proj?.title || parsed?.title || sid.slice(0, 12)
    const createdAt = proj?.createdAt || parsed?.createdAt || stat.mtimeMs || 0
    const updatedAt = Math.max(parsed?.updatedAt || 0, proj?.mtimeMs || 0, stat.mtimeMs || 0)
    const turns = Math.max(parsed?.turns || 0, Number(proj?.sessionStats?.turns) || 0)
    const steps = Math.max(parsed?.steps || 0, Number(proj?.sessionStats?.steps) || 0)

    const modelName = proj?.modelSelection?.lastUsed?.model
      || parsed?.requests?.[parsed.requests.length - 1]?.model
      || 'deepseek-chat'

    const contextTokens = Number(proj?.contextPressure?.pressureTokens ?? proj?.contextPressure?.surfaceTokens ?? 0) || 0
    const contextWindow = Number(proj?.contextPressure?.contextWindow ?? 0) || 0
    const contextPct = contextWindow > 0 ? Math.min(100, Math.round((contextTokens / contextWindow) * 100)) : 0

    let sessTokens = 0
    let sessCached = 0
    let sessUncached = 0
    let sessOutput = 0
    let sessCostCny = 0
    let sessSavedCny = 0
    let sessCostUsd = 0
    let sessSavedUsd = 0
    let sessDecodeMs = 0
    let sessDecodeTok = 0
    let lastSpeed = null

    const reqs = parsed?.requests || []
    for (const r of reqs) {
      sessTokens += r.totalTokens
      sessCached += r.cached
      sessUncached += r.uncached
      sessOutput += r.output
      sessCostCny += r.costCny
      sessSavedCny += r.savedCny
      sessCostUsd += r.costUsd
      sessSavedUsd += r.savedUsd
      if (r.decodeMs > 0 && r.output > 0) {
        sessDecodeMs += r.decodeMs
        sessDecodeTok += r.output
      }
      if (r.speed !== null) lastSpeed = r.speed

      addRequestToBucket(buckets.all, r)
      if (r.dateKey === todayKey) addRequestToBucket(buckets.today, r)
      if (r.atMs >= weekCutoff) addRequestToBucket(buckets.week, r)
      if (r.atMs >= monthCutoff) addRequestToBucket(buckets.month, r)

      let d = dayMap.get(r.dateKey)
      if (!d) {
        d = { dateKey: r.dateKey, costCny: 0, costUsd: 0, tokens: 0, requests: 0 }
        dayMap.set(r.dateKey, d)
      }
      d.costCny += r.costCny
      d.costUsd += r.costUsd
      d.tokens += r.totalTokens
      d.requests += 1

      let ds = daySessions.get(r.dateKey)
      if (!ds) {
        ds = new Set()
        daySessions.set(r.dateKey, ds)
      }
      ds.add(sid)

      allRecentRequests.push({
        id: r.id,
        sessionId: sid,
        sessionTitle: title,
        atMs: r.atMs,
        dateKey: r.dateKey,
        model: r.model,
        uncached: r.uncached,
        cached: r.cached,
        output: r.output,
        think: r.think,
        reply: r.reply,
        totalTokens: r.totalTokens,
        ttftSec: r.ttftSec,
        decodeSec: r.decodeSec,
        speed: r.speed,
        costCny: r.costCny,
        costUsd: r.costUsd,
        savedCny: r.savedCny,
        savedUsd: r.savedUsd,
      })
    }

    // Fallback to projcache totals if zstd was unavailable or empty
    if (reqs.length === 0 && proj?.tokenUsage?.totals) {
      const t = proj.tokenUsage.totals
      const uncached = Math.max(0, Number(t.uncachedInputTokens) || 0)
      const cached = Math.max(0, Number(t.cacheReadTokens) || 0)
      const output = Math.max(0, Number(t.outputTokens) || 0)
      const cost = estimateModelCostCny(modelName, uncached, cached, output)
      const totalTokens = uncached + cached + output
      const dk = toLocalDateKey(updatedAt || nowMs)
      const synthReq = {
        id: `${sid}:proj`,
        sessionId: sid,
        atMs: updatedAt || nowMs,
        dateKey: dk,
        model: modelName,
        uncached,
        cached,
        output,
        think: 0,
        reply: output,
        totalTokens,
        ttftSec: null,
        decodeSec: null,
        waitMs: Number(proj.sessionStats?.ttftMs) || 0,
        decodeMs: Number(proj.sessionStats?.decodeMs) || 0,
        thinkMs: 0,
        replyMs: Number(proj.sessionStats?.decodeMs) || 0,
        speed: null,
        costCny: cost.costCny,
        savedCny: cost.savedCny,
        inputCny: cost.inputCny,
        cachedCny: cost.cachedCny,
        outputCny: cost.outputCny,
        costUsd: cost.costUsd,
        savedUsd: cost.savedUsd,
        inputUsd: cost.inputUsd,
        cachedUsd: cost.cachedUsd,
        outputUsd: cost.outputUsd,
        rateLabel: cost.rateLabel,
      }
      sessTokens = totalTokens
      sessCached = cached
      sessUncached = uncached
      sessOutput = output
      sessCostCny = cost.costCny
      sessSavedCny = cost.savedCny
      sessCostUsd = cost.costUsd
      sessSavedUsd = cost.savedUsd
      if (totalTokens > 0) {
        addRequestToBucket(buckets.all, synthReq)
        if (dk === todayKey) addRequestToBucket(buckets.today, synthReq)
        if (synthReq.atMs >= weekCutoff) addRequestToBucket(buckets.week, synthReq)
        if (synthReq.atMs >= monthCutoff) addRequestToBucket(buckets.month, synthReq)
      }
    }

    const tls = parsed?.tools || []
    for (const tl of tls) {
      addToolToBucket(buckets.all, tl)
      const dk = tl.atMs ? toLocalDateKey(tl.atMs) : ''
      if (dk === todayKey) addToolToBucket(buckets.today, tl)
      if ((tl.atMs || 0) >= weekCutoff) addToolToBucket(buckets.week, tl)
      if ((tl.atMs || 0) >= monthCutoff) addToolToBucket(buckets.month, tl)
    }

    if (turns > 0) {
      buckets.all.turns += turns
      if (updatedAt >= monthCutoff) buckets.month.turns += turns
      if (updatedAt >= weekCutoff) buckets.week.turns += turns
      if (toLocalDateKey(updatedAt) === todayKey) buckets.today.turns += turns
    }

    const projStatsSpeed = Number(proj?.sessionStats?.decodeMs) > 0 && Number(proj?.sessionStats?.decodeTokens) > 0
      ? Number((Number(proj.sessionStats.decodeTokens) / (Number(proj.sessionStats.decodeMs) / 1000)).toFixed(1))
      : null
    const avgSpeed = sessDecodeMs > 0 && sessDecodeTok > 0
      ? Number((sessDecodeTok / (sessDecodeMs / 1000)).toFixed(1))
      : projStatsSpeed

    const wsKey = cwd || 'default'
    let wsAgg = wsMap.get(wsKey)
    if (!wsAgg) {
      wsAgg = { cwd: cwd || '', name: wsName, sessions: 0, tokens: 0, costCny: 0, costUsd: 0 }
      wsMap.set(wsKey, wsAgg)
    }
    wsAgg.sessions += 1
    wsAgg.tokens += sessTokens
    wsAgg.costCny += sessCostCny
    wsAgg.costUsd += sessCostUsd

    conversations.push({
      id: sid,
      title,
      cwd,
      workspaceName: wsName,
      updatedAt,
      createdAt,
      turns,
      steps,
      tokens: sessTokens,
      cached: sessCached,
      uncached: sessUncached,
      output: sessOutput,
      costCny: sessCostCny,
      costUsd: sessCostUsd,
      savedCny: sessSavedCny,
      savedUsd: sessSavedUsd,
      contextTokens,
      contextWindow,
      contextPct,
      avgSpeed,
      lastSpeed: lastSpeed ?? avgSpeed,
      model: modelName,
    })

    sessionsById[sid] = {
      title,
      contextTokens,
      contextWindow,
      contextPct,
      avgSpeed,
      lastSpeed: lastSpeed ?? avgSpeed,
      totalTokens: sessTokens,
      costCny: sessCostCny,
      costUsd: sessCostUsd,
      updatedAt,
    }
  }

  // Include projcache-only sessions not yet backed by a discovered zstd file
  for (const [sid, proj] of projMap) {
    if (seenSessionIds.has(sid)) continue
    const contextTokens = Number(proj.contextPressure?.pressureTokens ?? proj.contextPressure?.surfaceTokens ?? 0) || 0
    const contextWindow = Number(proj.contextPressure?.contextWindow ?? 0) || 0
    const contextPct = contextWindow > 0 ? Math.min(100, Math.round((contextTokens / contextWindow) * 100)) : 0
    const avgSpeed = Number(proj.sessionStats?.decodeMs) > 0 && Number(proj.sessionStats?.decodeTokens) > 0
      ? Number((Number(proj.sessionStats.decodeTokens) / (Number(proj.sessionStats.decodeMs) / 1000)).toFixed(1))
      : null
    sessionsById[sid] = {
      title: proj.title || sid.slice(0, 12),
      contextTokens,
      contextWindow,
      contextPct,
      avgSpeed,
      lastSpeed: avgSpeed,
      totalTokens: 0,
      costCny: 0,
      costUsd: 0,
      updatedAt: proj.mtimeMs || proj.createdAt || 0,
    }
  }

  // Build daily14 (last 14 local calendar days)
  const daily14 = []
  for (let i = 13; i >= 0; i--) {
    const d = new Date(nowMs)
    d.setHours(12, 0, 0, 0)
    d.setDate(d.getDate() - i)
    const dk = toLocalDateKey(d.getTime())
    const entry = dayMap.get(dk)
    daily14.push({
      dateKey: dk,
      label: dk.slice(5).replace('-', ' '),
      costCny: entry?.costCny || 0,
      costUsd: entry?.costUsd || 0,
      tokens: entry?.tokens || 0,
      requests: entry?.requests || 0,
    })
  }

  // Build heatmap (last 140 days = 20 weeks)
  const heatmap = []
  for (let i = 139; i >= 0; i--) {
    const d = new Date(nowMs)
    d.setHours(12, 0, 0, 0)
    d.setDate(d.getDate() - i)
    const dk = toLocalDateKey(d.getTime())
    const entry = dayMap.get(dk)
    heatmap.push({
      dateKey: dk,
      costCny: entry?.costCny || 0,
      costUsd: entry?.costUsd || 0,
      tokens: entry?.tokens || 0,
      requests: entry?.requests || 0,
      sessions: daySessions.get(dk)?.size || 0,
    })
  }

  const byWorkspace = [...wsMap.values()].sort((a, b) => b.costCny - a.costCny || b.tokens - a.tokens)
  conversations.sort((a, b) => b.costCny - a.costCny || b.updatedAt - a.updatedAt)
  allRecentRequests.sort((a, b) => b.atMs - a.atMs)
  const recentRequests = allRecentRequests.slice(0, 300)

  const payload = {
    updatedAt: nowMs,
    cnyPerUsd: CNY_PER_USD,
    totals: {
      today: finalizeBucket(buckets.today),
      week: finalizeBucket(buckets.week),
      month: finalizeBucket(buckets.month),
      all: finalizeBucket(buckets.all),
    },
    daily14,
    heatmap,
    byWorkspace,
    conversations,
    recentRequests,
    sessionsById,
  }

  dashboardCache.set(key, { at: nowMs, payload })
  return payload
}
