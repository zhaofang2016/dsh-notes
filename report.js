/**
 * 报告：把一段时间里的便签整理成可以直接交付的总结。
 *
 * 周报按周一到周五（ISO 周里的工作日），月报按自然月，年报按自然年。
 * 纯函数，不依赖运行环境：Host 的报告接口和 Agent 工具都调用它。
 */

/** 支持的周期。 */
export const REPORT_PERIODS = ['week', 'month', 'year']

const pad = (value) => String(value).padStart(2, '0')

/** 本地日期 → `YYYY-MM-DD`。 */
export function toDate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** `YYYY-MM-DD` → 本地日期。 */
export function parseDate(value) {
  const [year, month, day] = String(value).split('-').map(Number)
  return new Date(year, month - 1, day)
}

function addDays(date, days) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  next.setDate(next.getDate() + days)
  return next
}

/**
 * 算出某个周期覆盖的日期区间。
 * @param period - `week`、`month` 或 `year`。
 * @param date - 区间以哪一天为准（`YYYY-MM-DD`）。
 * @returns 起止日期（`YYYY-MM-DD`）和标题用的 `20261130-20261204` 形式。
 */
export function dateRange(period, date) {
  const anchor = parseDate(date)
  if (Number.isNaN(anchor.getTime())) throw new Error('report date is invalid')
  let start
  let end
  if (period === 'week') {
    // 周一到周五：周日归到上一周的周一。
    const weekday = anchor.getDay()
    const monday = addDays(anchor, weekday === 0 ? -6 : 1 - weekday)
    start = monday
    end = addDays(monday, 4)
  } else if (period === 'month') {
    start = new Date(anchor.getFullYear(), anchor.getMonth(), 1)
    end = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0)
  } else if (period === 'year') {
    start = new Date(anchor.getFullYear(), 0, 1)
    end = new Date(anchor.getFullYear(), 11, 31)
  } else {
    throw new Error(`unknown report period: ${String(period)}`)
  }
  const startText = toDate(start)
  const endText = toDate(end)
  const compact = (value) => value.replace(/-/g, '')
  return { start: startText, end: endText, label: `${compact(startText)}-${compact(endText)}` }
}

function noteLine(note, index) {
  const done = note.done === true
  const marked = done && !note.title.includes('完成') ? '（已完成）' : ''
  return `${index + 1}、${note.title}${marked}`
}

function subtaskLines(note) {
  if (!Array.isArray(note.subtasks)) return []
  return note.subtasks.map((item) => {
    const marked = item.done === true && !item.text.includes('完成') ? '（已完成）' : ''
    return `   - ${item.text}${marked}`
  })
}

/**
 * 生成一份报告。
 * @param notes - 全部便签；只取记录日期落在周期内的。
 * @param period - `week`、`month` 或 `year`。
 * @param date - 周期基准日（`YYYY-MM-DD`）。
 * @returns 报告文本、周期区间和便签条数。
 */
export function buildReport(notes, period, date) {
  const range = dateRange(period, date)
  const selected = notes
    .filter((note) => note.recordDate >= range.start && note.recordDate <= range.end)
    .sort((left, right) => left.recordDate.localeCompare(right.recordDate)
      || (left.createdAt ?? 0) - (right.createdAt ?? 0))
  const lines = []
  selected.forEach((note, index) => {
    lines.push(noteLine(note, index))
    lines.push(...subtaskLines(note))
  })
  const text = lines.length === 0
    ? `${range.label}\n（这段时间没有记录）`
    : `${range.label}\n${lines.join('\n')}`
  return { text, ...range, count: selected.length, notes: selected }
}
