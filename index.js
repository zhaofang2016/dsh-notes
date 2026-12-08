/**
 * 便签（Notes）插件 Host 侧。
 *
 * - 数据保存在 DSH 的 KV 存储里（json 后端，`notes` 单元），跨浏览器、跨重启持久化。
 * - 页面通过 Connection 的精确 Fetch 路由读写：`GET /api/notes/state`、`POST /api/notes/action`。
 * - 天气由 `weather.js` 向 wttr.in 取，经 `GET /api/notes/weather` 给页面。
 * - Agent 通过 `notes` 工具调用同一套操作。
 *
 * 本地 bundle 没有构建步骤，所以这里只依赖 Node 内置模块和运行时已挂载的服务，
 * 不 import 任何 `@deepseek-ai/*` 包。
 */
import { randomBytes } from 'node:crypto'
import { WeatherError, createWeatherService, normalizeCity, normalizeCoords } from './weather.js'
import { REPORT_PERIODS, buildReport } from './report.js'

export const inject = ['storage', 'tools']

const DEFAULT_SETTINGS = Object.freeze({ remindTime: '09:00', dismissedOn: '', city: '', coords: '' })
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^(?:[01]\d|2[0-3]):[0-5]\d$/
const ID_RE = /^[A-Za-z0-9_-]{1,64}$/
const MAX_TITLE = 200
const MAX_SUBTASKS = 50
const MAX_PINNED = 5

/** 输入不合法；消息会原样返回给调用方。 */
export class InputError extends Error {}

function isObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function requiredText(value, field, max) {
  if (typeof value !== 'string') throw new InputError(`${field} must be a string`)
  const text = value.trim()
  if (text.length === 0) throw new InputError(`${field} must not be empty`)
  if (text.length > max) throw new InputError(`${field} must be at most ${max} characters`)
  return text
}

function isRealDate(value) {
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

function dateValue(value, field) {
  if (typeof value !== 'string' || !DATE_RE.test(value) || !isRealDate(value)) {
    throw new InputError(`${field} must be a real date in YYYY-MM-DD form`)
  }
  return value
}

function booleanValue(value, field) {
  if (typeof value !== 'boolean') throw new InputError(`${field} must be a boolean`)
  return value
}

function newId() {
  return `n${Date.now().toString(36)}${randomBytes(4).toString('hex')}`
}

function todayLocal() {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

function subtaskList(value) {
  if (!Array.isArray(value)) throw new InputError('subtasks must be an array')
  if (value.length > MAX_SUBTASKS) throw new InputError(`subtasks must hold at most ${MAX_SUBTASKS} items`)
  return value.map((item) => {
    if (!isObject(item)) throw new InputError('each subtask must be an object')
    return {
      id: typeof item.id === 'string' && ID_RE.test(item.id) ? item.id : newId(),
      text: requiredText(item.text, 'subtask text', MAX_TITLE),
      done: item.done === undefined ? false : booleanValue(item.done, 'subtask done'),
    }
  })
}

function clone(note) {
  return { ...note, subtasks: note.subtasks.map((item) => ({ ...item })) }
}

/**
 * 由输入和上一版便签得到完整便签。输入里省略的字段沿用上一版；新建时省略的字段取默认值。
 * @param input - 调用方给出的完整或部分便签。
 * @param base - 上一版便签，或带 `isNew` 的新建骨架。
 * @returns 完整便签。
 */
export function buildNote(input, base) {
  if (!isObject(input)) throw new InputError('note must be an object')
  const now = Date.now()
  if (input.title === undefined && typeof base.title !== 'string') throw new InputError('title is required')
  const title = input.title === undefined ? base.title : requiredText(input.title, 'title', MAX_TITLE)
  const recordDate = input.recordDate === undefined ? base.recordDate : dateValue(input.recordDate, 'recordDate')
  const deadline = input.deadline === undefined
    ? base.deadline
    : input.deadline === '' || input.deadline === null ? '' : dateValue(input.deadline, 'deadline')
  const remind = input.remind === undefined
    ? (base.isNew === true ? deadline !== '' : base.remind)
    : booleanValue(input.remind, 'remind')
  const done = input.done === undefined ? base.done : booleanValue(input.done, 'done')
  const pinned = input.pinned === undefined ? base.pinned === true : booleanValue(input.pinned, 'pinned')
  const subtasks = input.subtasks === undefined ? base.subtasks : subtaskList(input.subtasks)
  return {
    id: base.id,
    title,
    subtasks: subtasks.map((item) => ({ ...item })),
    recordDate,
    createdAt: base.createdAt,
    updatedAt: now,
    deadline,
    remind,
    done,
    doneAt: done ? (base.done ? base.doneAt ?? now : now) : null,
    pinned,
    pinnedAt: pinned ? (base.pinned === true ? base.pinnedAt ?? now : now) : null,
  }
}

/** 校验并补全一条读自存储的便签。 */
function storedNote(value) {
  if (!isObject(value)) throw new InputError('stored note must be an object')
  const now = Date.now()
  if (typeof value.id !== 'string' || !ID_RE.test(value.id)) throw new InputError('stored note id is invalid')
  return buildNote(value, {
    id: value.id,
    recordDate: todayLocal(),
    createdAt: typeof value.createdAt === 'number' ? value.createdAt : now,
    deadline: '',
    remind: false,
    done: false,
    doneAt: typeof value.doneAt === 'number' ? value.doneAt : null,
    pinned: false,
    pinnedAt: typeof value.pinnedAt === 'number' ? value.pinnedAt : null,
    subtasks: [],
  })
}

/** 校验并补全设置。 */
export function normalizeSettings(value) {
  if (!isObject(value)) throw new InputError('settings must be an object')
  const remindTime = value.remindTime === undefined ? DEFAULT_SETTINGS.remindTime : value.remindTime
  if (typeof remindTime !== 'string' || !TIME_RE.test(remindTime)) {
    throw new InputError('remindTime must be a HH:mm time')
  }
  const dismissedOn = value.dismissedOn === undefined || value.dismissedOn === '' || value.dismissedOn === null
    ? ''
    : dateValue(value.dismissedOn, 'dismissedOn')
  return { remindTime, dismissedOn, city: normalizeCity(value.city), coords: normalizeCoords(value.coords) }
}

/**
 * 打开便签存储并返回读写操作。所有写操作排成一队，先落盘再改内存。
 * @param storage - `ctx.storage` 存储中枢。
 * @returns 列表、保存、删除、设置读写和关闭操作。
 */
export async function createStore(storage) {
  const backend = storage.backend.get('json')
  if (backend.kv === undefined) throw new Error('notes: storage backend "json" serves no kv facet')
  const unit = await backend.kv.open({ name: 'notes', version: 1, tables: ['notes'], hasGlobal: true, layout: 'single' })
  const notes = new Map()
  let settings = { ...DEFAULT_SETTINGS }
  const snapshot = await unit.loadAll()
  for (const [id, value] of Object.entries(snapshot.tables.notes ?? {})) {
    try {
      const note = storedNote(value)
      notes.set(id, note)
    } catch {
      // 无效的旧记录不进入内存；原样留在存储里，直到被覆盖。
    }
  }
  if (isObject(snapshot.global)) {
    try {
      settings = normalizeSettings(snapshot.global)
    } catch {
      settings = { ...DEFAULT_SETTINGS }
    }
  }

  let chain = Promise.resolve()
  const enqueue = (task) => {
    const run = chain.then(task)
    chain = run.then(() => undefined, () => undefined)
    return run
  }

  return {
    list() {
      return [...notes.values()]
        .map(clone)
        .sort((left, right) => right.recordDate.localeCompare(left.recordDate) || right.createdAt - left.createdAt)
    },
    settings() {
      return { ...settings }
    },
    /** 新建或更新一条便签；`input.id` 指向不存在的便签时按新建处理。 */
    save(input) {
      return enqueue(async () => {
        const id = isObject(input) && typeof input.id === 'string' ? input.id : ''
        const current = notes.get(id)
        const now = Date.now()
        const base = current
          ? { ...current, subtasks: current.subtasks.map((item) => ({ ...item })) }
          : {
            id: newId(),
            isNew: true,
            recordDate: todayLocal(),
            createdAt: now,
            deadline: '',
            remind: false,
            done: false,
            doneAt: null,
            pinned: false,
            pinnedAt: null,
            subtasks: [],
          }
        const next = buildNote(input, base)
        if (next.pinned && base.pinned !== true) {
          const pinnedCount = [...notes.values()].filter((note) => note.pinned && note.id !== next.id).length
          if (pinnedCount >= MAX_PINNED) throw new InputError(`at most ${MAX_PINNED} notes can be pinned`)
        }
        await unit.putRecord('notes', next.id, next)
        notes.set(next.id, next)
        return clone(next)
      })
    },
    /** 删除一条便签；不存在时返回 false。 */
    remove(id) {
      return enqueue(async () => {
        if (typeof id !== 'string' || !notes.has(id)) return false
        await unit.deleteRecord('notes', id)
        notes.delete(id)
        return true
      })
    },
    /** 合并并保存设置。 */
    saveSettings(patch) {
      return enqueue(async () => {
        if (!isObject(patch)) throw new InputError('settings must be an object')
        const next = normalizeSettings({ ...settings, ...patch })
        await unit.setGlobal(next)
        settings = next
        return { ...next }
      })
    },
    async close() {
      await chain
      await unit.close()
    },
  }
}

function json(value, status = 200) {
  return Response.json(value, { status, headers: { 'cache-control': 'no-store' } })
}

async function readJson(request) {
  try {
    return await request.json()
  } catch {
    throw new InputError('request body must be JSON')
  }
}

function registerRoutes(ctx, store, weather) {
  const disposeState = ctx.connection.fetch.register({
    path: '/api/notes/state',
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: () => Promise.resolve(json({ notes: store.list(), settings: store.settings() })),
  })
  const disposeAction = ctx.connection.fetch.register({
    path: '/api/notes/action',
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: async (request) => {
      try {
        const body = await readJson(request)
        if (!isObject(body)) throw new InputError('request body must be an object')
        if (body.action === 'save') return json({ note: await store.save(body.note) })
        if (body.action === 'delete') return json({ deleted: await store.remove(body.id) })
        if (body.action === 'settings') return json({ settings: await store.saveSettings(body.settings) })
        throw new InputError('unknown action')
      } catch (error) {
        if (error instanceof InputError) return json({ error: error.message }, 400)
        throw error
      }
    },
  })
  const disposeWeather = ctx.connection.fetch.register({
    path: '/api/notes/weather',
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: async (request) => {
      const query = new URL(request.url).searchParams
      const tz = Number(query.get('tz'))
      try {
        return json(await weather.get({
          city: query.get('city') ?? '',
          coords: query.get('coords') ?? '',
          tzOffsetMinutes: Number.isFinite(tz) ? tz : Number.NaN,
        }))
      } catch (error) {
        if (error instanceof WeatherError) {
          const status = error.reason === 'no-city' ? 400 : error.reason === 'not-found' ? 404 : 502
          return json({ error: error.message, reason: error.reason }, status)
        }
        throw error
      }
    },
  })
  // 报告：把一段时间里的便签整理成可以直接交付的总结。
  const disposeReport = ctx.connection.fetch.register({
    path: '/api/notes/report',
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: (request) => {
      const query = new URL(request.url).searchParams
      const period = query.get('period') ?? 'week'
      if (!REPORT_PERIODS.includes(period)) return json({ error: 'unknown report period' }, 400)
      const date = query.get('date') ?? todayLocal()
      try {
        const report = buildReport(store.list(), period, date)
        return json({ period, ...report })
      } catch (error) {
        return json({ error: error && error.message ? error.message : String(error) }, 400)
      }
    },
  })
  const disposeCities = ctx.connection.fetch.register({
    path: '/api/notes/cities',
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: async (request) => {
      const query = new URL(request.url).searchParams.get('q') ?? ''
      try {
        return json({ results: await weather.search(query) })
      } catch (error) {
        // 搜索服务不可用时，页面仍然可以直接输入城市名。
        return json({ results: [], error: error instanceof WeatherError ? error.message : String(error) })
      }
    },
  })
  return async () => {
    await disposeCities()
    await disposeReport()
    await disposeWeather()
    await disposeAction()
    await disposeState()
  }
}

function daysUntil(today, deadline) {
  const [year, month, day] = deadline.split('-').map(Number)
  const [ty, tm, td] = today.split('-').map(Number)
  return Math.round((Date.UTC(year, month - 1, day) - Date.UTC(ty, tm - 1, td)) / 86400000)
}

function describeNote(note, today) {
  const parts = [`[${note.id}] ${note.title}`, `recorded ${note.recordDate}`]
  if (note.deadline !== '') {
    const days = daysUntil(today, note.deadline)
    const when = days < 0 ? `${-days} day(s) overdue` : days === 0 ? 'due today' : `due in ${days} day(s)`
    parts.push(`deadline ${note.deadline} (${when})`)
  }
  if (note.subtasks.length > 0) {
    const done = note.subtasks.filter((item) => item.done).length
    parts.push(`subtasks ${done}/${note.subtasks.length}`)
  }
  if (note.done) parts.push('completed')
  if (note.pinned) parts.push('pinned')
  return `- ${parts.join(' · ')}`
}

const TOOL_ACTIONS = ['list', 'add', 'update', 'complete', 'reopen', 'pin', 'unpin', 'report', 'delete']

/**
 * 生成 `notes` 工具定义；执行时直接调用传入的存储操作。
 * @param store - 便签存储。
 * @returns 可注册的工具定义。
 */
export function createTool(store) {
  return {
    name: 'notes',
    description:
      "Record and manage the user's daily work notes: list them, add one, change one, mark one completed, reopen it, pin or unpin it, or delete it. "
      + 'Each note carries the date it was recorded for and may carry a deadline and a checklist of subtasks. '
      + 'A pinned note stays shown at the top of the notes page until it is unpinned. '
      + 'Use it when the user asks to write down, check, or update their work notes or to-dos.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        action: {
          type: 'string',
          enum: TOOL_ACTIONS,
          description: 'list | add | update | complete | reopen | pin | unpin | report | delete.',
        },
        id: { type: 'string', description: 'Note id from a list call. Required for update, complete, reopen, pin, unpin, and delete.' },
        title: { type: 'string', description: 'Note text. Required for add; replaces the text on update.' },
        subtasks: {
          type: 'array',
          items: { type: 'string' },
          description: 'Subtask texts. On update this replaces the whole checklist, with every subtask unchecked.',
        },
        deadline: { type: 'string', description: 'Deadline as YYYY-MM-DD. An empty string clears it.' },
        recordDate: { type: 'string', description: 'Date the note is recorded for, as YYYY-MM-DD. Defaults to today.' },
        remind: { type: 'boolean', description: 'Whether to remind daily during the three days before the deadline.' },
        includeDone: { type: 'boolean', description: 'For list: include completed notes. Defaults to false.' },
      period: {
        type: 'string',
        enum: ['week', 'month', 'year'],
        description: 'For report: week (Monday to Friday), month, or year. Defaults to week.',
      },
      date: { type: 'string', description: 'For report: the anchor date as YYYY-MM-DD. Defaults to today.' },
      },
      required: ['action'],
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: { text: { type: 'string' }, count: { type: 'integer' } },
        required: ['text', 'count'],
      },
      render: (_args, value) => [{ type: 'text', text: value.text }],
    },
    async execute(args) {
      if (!isObject(args) || !TOOL_ACTIONS.includes(args.action)) {
        throw new Error(`action must be one of: ${TOOL_ACTIONS.join(', ')}`)
      }
      const today = todayLocal()
      const needId = () => {
        if (typeof args.id !== 'string' || args.id === '') throw new Error(`${args.action} requires the note id`)
        return args.id
      }
      const count = (list) => list.length
      if (args.action === 'list') {
        const all = store.list()
        const open = all.filter((note) => !note.done)
        const shown = args.includeDone === true ? all : open
        const header = args.includeDone === true
          ? `Notes: ${open.length} open, ${all.length - open.length} completed.`
          : `Open notes: ${open.length}.`
        const body = shown.length === 0 ? 'None.' : shown.map((note) => describeNote(note, today)).join('\n')
        return { text: `${header}\n${body}`, count: count(shown) }
      }
      if (args.action === 'add') {
        const note = await store.save({
          title: args.title,
          ...args.subtasks === undefined ? {} : { subtasks: args.subtasks.map((text) => ({ text, done: false })) },
          ...args.deadline === undefined ? {} : { deadline: args.deadline },
          ...args.recordDate === undefined ? {} : { recordDate: args.recordDate },
          ...args.remind === undefined ? {} : { remind: args.remind },
        })
        return { text: `Added note ${describeNote(note, today)}`, count: 1 }
      }
      if (args.action === 'update') {
        const id = needId()
        if (store.list().every((note) => note.id !== id)) throw new Error(`no note with id ${id}`)
        const note = await store.save({
          id,
          ...args.title === undefined ? {} : { title: args.title },
          ...args.subtasks === undefined ? {} : { subtasks: args.subtasks.map((text) => ({ text, done: false })) },
          ...args.deadline === undefined ? {} : { deadline: args.deadline },
          ...args.recordDate === undefined ? {} : { recordDate: args.recordDate },
          ...args.remind === undefined ? {} : { remind: args.remind },
        })
        return { text: `Updated note ${describeNote(note, today)}`, count: 1 }
      }
      if (args.action === 'complete' || args.action === 'reopen') {
        const id = needId()
        if (store.list().every((note) => note.id !== id)) throw new Error(`no note with id ${id}`)
        const note = await store.save({ id, done: args.action === 'complete' })
        return { text: `${args.action === 'complete' ? 'Completed' : 'Reopened'} note ${describeNote(note, today)}`, count: 1 }
      }
      if (args.action === 'pin' || args.action === 'unpin') {
        const id = needId()
        if (store.list().every((note) => note.id !== id)) throw new Error(`no note with id ${id}`)
        const note = await store.save({ id, pinned: args.action === 'pin' })
        return { text: `${args.action === 'pin' ? 'Pinned' : 'Unpinned'} note ${describeNote(note, today)}`, count: 1 }
      }
      if (args.action === 'report') {
        const period = args.period === undefined ? 'week' : args.period
        if (!REPORT_PERIODS.includes(period)) throw new Error('period must be one of: ' + REPORT_PERIODS.join(', '))
        const report = buildReport(store.list(), period, args.date === undefined ? today : args.date)
        return { text: report.text, count: report.count }
      }
      const deleted = await store.remove(needId())
      if (!deleted) throw new Error(`no note with id ${args.id}`)
      return { text: `Deleted note ${args.id}.`, count: 1 }
    },
  }
}

/**
 * 挂载便签存储、页面路由和 Agent 工具。
 * @param ctx - 插件上下文，提供 `storage` 与 `tools`。
 */
export async function apply(ctx) {
  const store = await createStore(ctx.storage)
  const weather = createWeatherService()
  ctx.effect(() => () => store.close(), 'notes: storage')
  ctx.effect(() => ctx.tools.register(createTool(store)), 'notes: tool')
  ctx.inject(['connection'], (scoped) => registerRoutes(scoped, store, weather))
}
