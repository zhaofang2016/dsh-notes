/**
 * 便签插件 Client 侧：主区域整页、左侧导航入口、到期提醒浮层。
 *
 * 浏览器模块由 DSH 的模块表加载，React 来自模块表；这里只用 `React.createElement`，
 * 不依赖任何 Harness Client 包。数据通过 Host 的 `/api/notes/*` 路由读写。
 */
window.__ModuleLoader__.load({
  id: 'dsh-notes',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useMemo, useRef, useState, useSyncExternalStore } = React

    const NS = 'notes'
    const PANEL_ID = 'notes'
    const REMIND_DAYS = 3

    const zh = {
      panel: '便签',
      subtitle: '记录每天要做的工作 · 到期前 3 天每天提醒',
      searchPlaceholder: '搜索便签…',
      clearSearch: '清除搜索',
      reminderSettings: '提醒设置',
      newNote: '新建便签',
      views: '视图',
      viewToday: '今日',
      viewWeek: '本周',
      weekOf: '{start} - {end}',
      weekDay: '{weekday} {date}',
      showWholeWeek: '看整周',
      viewingDay: '当天',
      viewAll: '全部',
      viewDue: '即将到期',
      viewOverdue: '已逾期',
      viewDone: '已完成',
      legendRecorded: '有记录',
      legendDue: '截止日',
      weekdays: ['一', '二', '三', '四', '五', '六', '日'],
      todayTag: '今天',
      prevDay: '前一天',
      nextDay: '后一天',
      openCount: '{open} 项未完成 · {done} 项已完成',
      quickPlaceholder: '记录今天要做的工作…',
      deadlineOptional: '截止日期（可选）',
      recordDateHint: '记录日期自动填入 {date}，可修改',
      add: '添加',
      sectionOpen: '未完成 {count}',
      sectionDone: '已完成 {count}',
      emptyToday: '今天还没有记录，写下第一条吧',
      emptyDate: '{date} 还没有记录',
      emptyView: '这里还没有便签',
      emptySearch: '没有匹配的便签',
      loading: '加载中…',
      loadFailed: '加载失败：{message}',
      retry: '重试',
      recordedAt: '记录于 {date} {time}',
      subtaskProgress: '子任务 {done}/{total}',
      nextStep: '下一步：{text}',
      dueToday: '今天截止',
      dueTomorrow: '明天截止 · {date}',
      dueInDays: '还有 {days} 天 · {date}',
      dueOn: '{date} 截止',
      overdueDays: '已逾期 {days} 天 · {date}',
      doneAt: '已完成 {date} {time}',
      reminding: '提醒中',
      remindDay: '提醒中 · 第 {day} 天',
      remindFrom: '{date} 起提醒',
      remindEnded: '提醒已结束',
      reminderBarTitle: '今日提醒',
      reminderBarSummary: '{count} 条便签需要关注：{detail}',
      reminderDetail: '{today} 条今天截止，{soon} 条 3 天内截止',
      reminderItem: '{title}（{due}）',
      reminderMore: '等 {count} 条',
      dismissToday: '今天不再提醒',
      detailTitle: '便签详情',
      detailEmpty: '选择一条便签查看详情',
      saving: '保存中…',
      saved: '已保存',
      fieldContent: '内容',
      fieldSubtasks: '子任务',
      addSubtask: '添加子任务…',
      subtaskLimit: '子任务已达上限',
      fieldRecordDate: '记录日期',
      recordDateAuto: '自动填入 · 可修改',
      fieldDeadline: '截止日期',
      noDeadline: '未设置',
      quickToday: '今天',
      quickTomorrow: '明天',
      quickPlus3: '+3 天',
      quickPlus7: '+7 天',
      quickClear: '清除',
      fieldRemind: '到期提醒',
      remindLabel: '到期前 3 天，每天提醒',
      remindExplain: '{dates} 各提醒一次；截止当天再提醒一次',
      remindExplainNoDeadline: '设置截止日期后才会提醒',
      remindNext: '下次提醒 {date} {time}',
      markDone: '标记为已完成',
      markOpen: '标为未完成',
      delete: '删除',
      confirmDelete: '确认删除',
      cancel: '取消',
      close: '关闭',
      settingsTitle: '提醒设置',
      settingsTime: '每天提醒时间',
      settingsHint: '到期前 3 天开始，每条便签每天在这个时间提醒一次；截止当天再提醒一次。逾期后不再提醒。',
      settingsInvalid: '请填写有效的时间',
      save: '保存',
      toastTitle: '便签提醒',
      toastHeadline: '{count} 条便签需要关注',
      toastFailed: '操作失败，请重试',
      closeToast: '关闭提醒',
      viewNotes: '查看便签',
      errorAction: '操作失败：{message}',
      syncFailed: '同步失败：{message}',
      errTitleRequired: '内容不能为空',
      errTitleTooLong: '内容最多 200 个字',
      errTooManySubtasks: '子任务最多 50 条',
      report: '报告',
      reportTitle: '工作报告',
      reportWeek: '周报',
      reportMonth: '月报',
      reportYear: '年报',
      reportRange: '统计区间 {start} 至 {end}',
      reportEmpty: '这段时间没有记录。',
      reportCount: '{count} 条记录',
      reportCopy: '复制',
      reportCopied: '已复制',
      reportDownload: '下载 .md',
      reportFailed: '生成报告失败：{message}',
      reportHint: '周报统计周一到周五；月报按自然月；年报按自然年。',
      pin: '置顶',
      unpin: '取消置顶',
      pinnedTitle: '置顶',
      pinnedHint: '一直显示 · 取消置顶后移出',
      pinnedLimit: '最多置顶 5 条',
      errTooManyPinned: '最多只能置顶 5 条',
      weatherTitle: '天气',
      weatherUpdated: '{time} 更新',
      weatherRefresh: '立即刷新',
      weatherLoading: '正在获取天气…',
      weatherNoCity: '还没有设置城市',
      weatherSetCity: '设置城市',
      weatherUnavailable: '天气暂不可用',
      weatherNotFound: '找不到这个城市，换个名字试试',
      weatherStale: '显示的是 {time} 的数据',
      weatherFeels: '体感 {value}°',
      weatherHumidity: '湿度 {value}%',
      weatherWind: '{dir}风 {scale} 级',
      weatherHighLow: '最高 {high}° · 最低 {low}°',
      weatherHour: '{hour} 时',
      wxSunny: '晴',
      wxPartly: '晴转多云',
      wxCloudy: '阴',
      wxFog: '雾',
      wxRain: '雨',
      wxSnow: '雪',
      wxThunder: '雷阵雨',
      wxNight: '晴（夜）',
      wxNightPartly: '多云（夜）',
      windDirs: { N: '北', NNE: '东北偏北', NE: '东北', ENE: '东北偏东', E: '东', ESE: '东南偏东', SE: '东南', SSE: '东南偏南', S: '南', SSW: '西南偏南', SW: '西南', WSW: '西南偏西', W: '西', WNW: '西北偏西', NW: '西北', NNW: '西北偏北' },
      cityTitle: '切换城市',
      cityPlaceholder: '输入城市名搜索',
      cityHint: '输入城市名（中文或英文）搜索，选择后记住；天气每 15 分钟自动更新一次。',
      citySearchFailed: '搜索服务暂不可用，可以直接输入城市名后确定。',
      cityNoResults: '没有找到匹配的城市',
      cityUseLocation: '使用当前位置',
      cityLocating: '正在定位…',
      cityLocationFailed: '无法获取当前位置，请手动输入城市名。',
      cityEmpty: '请输入城市名',
      cityCancel: '取消',
      cityConfirm: '确定',
      prevMonth: '上个月',
      nextMonth: '下个月',
      removeSubtask: '删除子任务',
    }

    const en = {
      panel: 'Notes',
      subtitle: 'Daily work notes · daily reminders during the 3 days before a deadline',
      searchPlaceholder: 'Search notes…',
      clearSearch: 'Clear search',
      reminderSettings: 'Reminder settings',
      newNote: 'New note',
      views: 'Views',
      viewToday: 'Today',
      viewWeek: 'This week',
      weekOf: '{start} - {end}',
      weekDay: '{weekday} {date}',
      showWholeWeek: 'Show whole week',
      viewingDay: 'That day',
      viewAll: 'All',
      viewDue: 'Due soon',
      viewOverdue: 'Overdue',
      viewDone: 'Completed',
      legendRecorded: 'Recorded',
      legendDue: 'Deadline',
      weekdays: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
      todayTag: 'Today',
      prevDay: 'Previous day',
      nextDay: 'Next day',
      openCount: '{open} open · {done} completed',
      quickPlaceholder: 'Write down what to do today…',
      deadlineOptional: 'Deadline (optional)',
      recordDateHint: 'Record date defaults to {date}; you can change it',
      add: 'Add',
      sectionOpen: 'Open {count}',
      sectionDone: 'Completed {count}',
      emptyToday: 'Nothing recorded today yet — write the first note',
      emptyDate: 'Nothing recorded on {date}',
      emptyView: 'No notes here yet',
      emptySearch: 'No matching notes',
      loading: 'Loading…',
      loadFailed: 'Failed to load: {message}',
      retry: 'Retry',
      recordedAt: 'Recorded {date} {time}',
      subtaskProgress: 'Subtasks {done}/{total}',
      nextStep: 'Next: {text}',
      dueToday: 'Due today',
      dueTomorrow: 'Due tomorrow · {date}',
      dueInDays: '{days}d left · {date}',
      dueOn: 'Due {date}',
      overdueDays: '{days}d overdue · {date}',
      doneAt: 'Done {date} {time}',
      reminding: 'Reminding',
      remindDay: 'Reminding · day {day}',
      remindFrom: 'Reminds from {date}',
      remindEnded: 'Reminders ended',
      reminderBarTitle: "Today's reminders",
      reminderBarSummary: '{count} due: {detail}',
      reminderDetail: '{today} due today, {soon} due within 3 days',
      reminderItem: '{title} ({due})',
      reminderMore: '+{count} more',
      dismissToday: 'Dismiss for today',
      detailTitle: 'Note details',
      detailEmpty: 'Select a note to see its details',
      saving: 'Saving…',
      saved: 'Saved',
      fieldContent: 'Content',
      fieldSubtasks: 'Subtasks',
      addSubtask: 'Add subtask…',
      subtaskLimit: 'Subtask limit reached',
      fieldRecordDate: 'Record date',
      recordDateAuto: 'Filled in automatically · editable',
      fieldDeadline: 'Deadline',
      noDeadline: 'Not set',
      quickToday: 'Today',
      quickTomorrow: 'Tomorrow',
      quickPlus3: '+3 days',
      quickPlus7: '+7 days',
      quickClear: 'Clear',
      fieldRemind: 'Deadline reminder',
      remindLabel: 'Daily reminders during the 3 days before the deadline',
      remindExplain: 'One reminder on {dates}, plus one on the deadline day',
      remindExplainNoDeadline: 'Reminders start once a deadline is set',
      remindNext: 'Next reminder {date} {time}',
      markDone: 'Mark as completed',
      markOpen: 'Mark as open',
      delete: 'Delete',
      confirmDelete: 'Confirm delete',
      cancel: 'Cancel',
      close: 'Close',
      settingsTitle: 'Reminder settings',
      settingsTime: 'Daily reminder time',
      settingsHint: 'Starting three days before a deadline, each note reminds once a day at this time, plus once on the deadline day. Nothing is reminded after it is overdue.',
      settingsInvalid: 'Enter a valid time',
      save: 'Save',
      toastTitle: 'Note reminders',
      toastHeadline: '{count} due for a reminder',
      toastFailed: 'Action failed — try again',
      closeToast: 'Close reminders',
      viewNotes: 'View notes',
      errorAction: 'Action failed: {message}',
      syncFailed: 'Sync failed: {message}',
      errTitleRequired: 'Content cannot be empty',
      errTitleTooLong: 'Content is limited to 200 characters',
      errTooManySubtasks: 'A note holds at most 50 subtasks',
      report: 'Report',
      reportTitle: 'Work report',
      reportWeek: 'Weekly',
      reportMonth: 'Monthly',
      reportYear: 'Yearly',
      reportRange: 'Range {start} to {end}',
      reportEmpty: 'No notes in this period.',
      reportCount: '{count} note(s)',
      reportCopy: 'Copy',
      reportCopied: 'Copied',
      reportDownload: 'Download .md',
      reportFailed: 'Could not build the report: {message}',
      reportHint: 'A weekly report covers Monday to Friday; a monthly report covers the calendar month; a yearly report covers the calendar year.',
      pin: 'Pin',
      unpin: 'Unpin',
      pinnedTitle: 'Pinned',
      pinnedHint: 'Always shown · unpinned notes leave this area',
      pinnedLimit: 'At most 5 notes can be pinned',
      errTooManyPinned: 'At most 5 notes can be pinned',
      weatherTitle: 'Weather',
      weatherUpdated: 'Updated {time}',
      weatherRefresh: 'Refresh now',
      weatherLoading: 'Loading weather…',
      weatherNoCity: 'No city set yet',
      weatherSetCity: 'Set city',
      weatherUnavailable: 'Weather is unavailable',
      weatherNotFound: 'City not found — try another name',
      weatherStale: 'Showing data from {time}',
      weatherFeels: 'Feels {value}°',
      weatherHumidity: 'Humidity {value}%',
      weatherWind: '{dir} wind, force {scale}',
      weatherHighLow: 'High {high}° · Low {low}°',
      weatherHour: '{hour}:00',
      wxSunny: 'Sunny',
      wxPartly: 'Partly cloudy',
      wxCloudy: 'Cloudy',
      wxFog: 'Fog',
      wxRain: 'Rain',
      wxSnow: 'Snow',
      wxThunder: 'Thunderstorm',
      wxNight: 'Clear night',
      wxNightPartly: 'Cloudy night',
      windDirs: { N: 'N', NNE: 'NNE', NE: 'NE', ENE: 'ENE', E: 'E', ESE: 'ESE', SE: 'SE', SSE: 'SSE', S: 'S', SSW: 'SSW', SW: 'SW', WSW: 'WSW', W: 'W', WNW: 'WNW', NW: 'NW', NNW: 'NNW' },
      cityTitle: 'Change city',
      cityPlaceholder: 'Type a city name',
      cityHint: 'Search by city name (Chinese or English). The choice is remembered and the weather refreshes every 15 minutes.',
      citySearchFailed: 'Search is unavailable — you can still type a city name and confirm.',
      cityNoResults: 'No matching city',
      cityUseLocation: 'Use my location',
      cityLocating: 'Locating…',
      cityLocationFailed: 'Could not get your location — type a city name instead.',
      cityEmpty: 'Type a city name',
      cityCancel: 'Cancel',
      cityConfirm: 'Confirm',
      prevMonth: 'Previous month',
      nextMonth: 'Next month',
      removeSubtask: 'Remove subtask',
    }
    /* ───────── 日期工具（全部按浏览器本地日期） ───────── */

    const pad = (n) => String(n).padStart(2, '0')
    const toDate = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
    const parseDate = (value) => {
      const [year, month, day] = value.split('-').map(Number)
      return new Date(year, month - 1, day)
    }
    const addDays = (value, days) => {
      const date = parseDate(value)
      date.setDate(date.getDate() + days)
      return toDate(date)
    }
    const daysBetween = (from, to) => {
      const [fy, fm, fd] = from.split('-').map(Number)
      const [ty, tm, td] = to.split('-').map(Number)
      return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / 86400000)
    }
    const locale = () => document.documentElement.lang || 'en'
    const shortDate = (value) => new Intl.DateTimeFormat(locale(), { month: 'numeric', day: 'numeric' }).format(parseDate(value))
    const longDate = (value) => new Intl.DateTimeFormat(locale(), { month: 'long', day: 'numeric', weekday: 'long' }).format(parseDate(value))
    const monthTitle = (year, month) => new Intl.DateTimeFormat(locale(), { year: 'numeric', month: 'long' }).format(new Date(year, month, 1))
    const clockTime = (epoch) => {
      const date = new Date(epoch)
      return `${pad(date.getHours())}:${pad(date.getMinutes())}`
    }

    const MAX_PINNED = 5
    const WEATHER_POLL_MS = 15 * 60 * 1000

    // wttr.in 的天气代码 → 图标和文案类别。
    const WEATHER_KINDS = new Map([
      [113, 'sunny'], [116, 'partly'], [119, 'cloudy'], [122, 'cloudy'],
      [143, 'fog'], [248, 'fog'], [260, 'fog'],
      [176, 'rain'], [263, 'rain'], [266, 'rain'], [293, 'rain'], [296, 'rain'], [299, 'rain'], [302, 'rain'],
      [305, 'rain'], [308, 'rain'], [311, 'rain'], [314, 'rain'], [353, 'rain'], [356, 'rain'], [359, 'rain'],
      [179, 'snow'], [182, 'snow'], [185, 'snow'], [227, 'snow'], [230, 'snow'], [317, 'snow'], [320, 'snow'],
      [323, 'snow'], [326, 'snow'], [329, 'snow'], [332, 'snow'], [335, 'snow'], [338, 'snow'], [350, 'snow'],
      [362, 'snow'], [365, 'snow'], [368, 'snow'], [371, 'snow'], [374, 'snow'], [377, 'snow'],
      [200, 'thunder'], [386, 'thunder'], [389, 'thunder'], [392, 'thunder'], [395, 'thunder'],
    ])
    const WEATHER_TEXT = {
      sunny: 'wxSunny', partly: 'wxPartly', cloudy: 'wxCloudy', fog: 'wxFog', rain: 'wxRain', snow: 'wxSnow',
      thunder: 'wxThunder', night: 'wxNight', nightPartly: 'wxNightPartly',
    }
    function weatherKind(code, isDay) {
      const kind = WEATHER_KINDS.get(code) ?? 'cloudy'
      if (isDay === false && kind === 'sunny') return 'night'
      if (isDay === false && kind === 'partly') return 'nightPartly'
      return kind
    }
    /** 公里/小时 → 蒲福风级。 */
    function windScale(kmh) {
      if (kmh === null) return null
      const limits = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118]
      const index = limits.findIndex((limit) => kmh < limit)
      return index === -1 ? 12 : index
    }
    const degree = (value) => (value === null || value === undefined ? '—' : String(Math.round(value)))

    /** 一周的范围：周一到周日。 */
    const weekRange = (value) => {
      const date = parseDate(value)
      const weekday = date.getDay()
      const monday = addDays(value, weekday === 0 ? -6 : 1 - weekday)
      return { start: monday, end: addDays(monday, 6) }
    }
    const weekdayLabel = (value, translate) => translate('weekdays')[(parseDate(value).getDay() + 6) % 7]

    /** 距截止日的天数；不在提醒窗口内返回 null。 */
    function remindDays(note, today) {
      if (note.done || !note.remind || note.deadline === '') return null
      const days = daysBetween(today, note.deadline)
      return days < 0 || days > REMIND_DAYS ? null : days
    }

    /* ───────── 数据仓库：读写 Host、派生提醒状态、按点重新计算 ───────── */

    /** 调 Host 的接口；失败时抛出带 `reason` 的错误。 */
    async function apiRequest(path, init) {
      const response = await fetch(new URL(path, document.baseURI), { credentials: 'same-origin', ...init })
      if (!response.ok) {
        let message = `HTTP ${response.status}`
        let reason = 'unavailable'
        try {
          const body = await response.json()
          if (body && typeof body.error === 'string') message = body.error
          if (body && typeof body.reason === 'string') reason = body.reason
        } catch {
          // 没有 JSON 错误体时保留状态码。
        }
        const error = new Error(message)
        error.reason = reason
        throw error
      }
      return response.json()
    }
    const apiPost = (body) => ({
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    })

    function createStore() {
      let base = {
        status: 'loading', notes: [], settings: { remindTime: '09:00', dismissedOn: '', city: '', coords: '' }, error: '', syncError: '',
        weather: { status: 'idle', key: '', city: '', data: null, error: '', reason: '' },
      }
      let snapshot = derive(base)
      let toastHidden = false
      let timer = null
      let poll = null
      let weatherPoll = null
      let stopped = false
      const listeners = new Set()
      // 所有请求排成一队，刷新不会盖掉刚保存的内容。
      let queue = Promise.resolve()
      const enqueue = (task) => {
        const run = queue.then(task)
        queue = run.then(() => undefined, () => undefined)
        return run
      }

      function publish() {
        // 新的一天重新允许浮层出现。
        if (toDate(new Date()) !== snapshot.today) toastHidden = false
        const next = derive(base)
        next.toastAt = next.toast && !snapshot.toast ? Date.now() : snapshot.toastAt
        snapshot = next
        for (const listener of [...listeners]) listener()
        if (stopped) return
        if (timer !== null) clearTimeout(timer)
        timer = setTimeout(() => {
          timer = null
          publish()
        }, nextBoundary())
      }

      function derive(state) {
        const now = new Date()
        const today = toDate(now)
        const due = state.notes
          .filter((note) => remindDays(note, today) !== null)
          .sort((left, right) => left.deadline.localeCompare(right.deadline) || left.createdAt - right.createdAt)
        const dismissed = state.settings.dismissedOn === today
        const [hour, minute] = state.settings.remindTime.split(':').map(Number)
        const remindAt = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0, 0)
        const toast = state.status === 'ready' && due.length > 0 && !dismissed && !toastHidden
          && now.getTime() >= remindAt.getTime()
        return { ...state, today, due, dismissed, toast, badge: dismissed ? 0 : due.length }
      }

      function nextBoundary() {
        const now = Date.now()
        const midnight = new Date()
        midnight.setHours(24, 0, 2, 0)
        let target = midnight.getTime()
        if (!snapshot.dismissed) {
          const [hour, minute] = snapshot.settings.remindTime.split(':').map(Number)
          const remindAt = new Date()
          remindAt.setHours(hour, minute, 0, 0)
          if (remindAt.getTime() > now) target = Math.min(target, remindAt.getTime())
        }
        return Math.max(1000, target - now)
      }

      return {
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        getSnapshot: () => snapshot,
        /** 重新读取全部便签和设置。 */
        refresh() {
          return enqueue(async () => {
            try {
              const data = await apiRequest('api/notes/state')
              base = { status: 'ready', notes: data.notes, settings: data.settings, error: '', syncError: '', weather: base.weather }
            } catch (error) {
              const message = String(error && error.message ? error.message : error)
              base = base.status === 'ready'
                ? { ...base, syncError: message }
                : { ...base, status: 'error', error: message }
            }
            publish()
          })
        },
        /** 新建或更新一条便签，返回 Host 保存后的版本。 */
        save(note) {
          return enqueue(async () => {
            const { note: saved } = await apiRequest('api/notes/action', apiPost({ action: 'save', note }))
            const notes = base.notes.some((item) => item.id === saved.id)
              ? base.notes.map((item) => (item.id === saved.id ? saved : item))
              : [saved, ...base.notes]
            base = { ...base, status: 'ready', notes, error: '', syncError: '' }
            publish()
            return saved
          })
        },
        remove(id) {
          return enqueue(async () => {
            await apiRequest('api/notes/action', apiPost({ action: 'delete', id }))
            base = { ...base, notes: base.notes.filter((item) => item.id !== id) }
            publish()
          })
        },
        saveSettings(patch) {
          return enqueue(async () => {
            const { settings } = await apiRequest('api/notes/action', apiPost({ action: 'settings', settings: patch }))
            base = { ...base, settings }
            publish()
            if ('city' in patch || 'coords' in patch) void this.refreshWeather()
            return settings
          })
        },
        /** 取所设城市的实时天气；没有城市时回到未设置状态。 */
        refreshWeather() {
          return enqueue(async () => {
            const city = base.settings.city ?? ''
            const coords = base.settings.coords ?? ''
            const key = coords !== '' ? coords : city
            if (key === '') {
              base = { ...base, weather: { status: 'idle', key: '', city: '', data: null, error: '', reason: '' } }
              publish()
              return
            }
            const keep = base.weather.key === key && base.weather.data !== null
            base = { ...base, weather: { ...base.weather, key, status: keep ? base.weather.status : 'loading' } }
            publish()
            try {
              const data = await apiRequest(`api/notes/weather?city=${encodeURIComponent(city)}&coords=${encodeURIComponent(coords)}&tz=${new Date().getTimezoneOffset()}`)
              base = { ...base, weather: { status: 'ready', key, city, data, error: '', reason: '' } }
            } catch (error) {
              const message = String(error && error.message ? error.message : error)
              const reason = error && typeof error.reason === 'string' ? error.reason : 'unavailable'
              base = {
                ...base,
                weather: keep
                  ? { ...base.weather, status: 'stale', error: message, reason }
                  : { status: 'error', key, city, data: null, error: message, reason },
              }
            }
            publish()
          })
        },
        /** 本次会话内不再弹出浮层（不影响明天）。 */
        hideToast() {
          toastHidden = true
          publish()
        },
        /** 开始加载、跟随页面可见性并定时同步；返回清理函数。 */
        start() {
          stopped = false
          void this.refresh().then(() => this.refreshWeather())
          const onVisible = () => {
            if (document.visibilityState !== 'visible') return
            publish()
            void this.refresh()
            void this.refreshWeather()
          }
          document.addEventListener('visibilitychange', onVisible)
          poll = setInterval(() => {
            if (document.visibilityState === 'visible') void this.refresh()
          }, 60000)
          weatherPoll = setInterval(() => {
            if (document.visibilityState === 'visible') void this.refreshWeather()
          }, WEATHER_POLL_MS)
          publish()
          return () => {
            stopped = true
            if (timer !== null) clearTimeout(timer)
            timer = null
            if (poll !== null) clearInterval(poll)
            poll = null
            if (weatherPoll !== null) clearInterval(weatherPoll)
            weatherPoll = null
            document.removeEventListener('visibilitychange', onVisible)
          }
        },
      }
    }

    /* ───────── 图标 ───────── */

    function Icon({ name, size = 16 }) {
      const common = {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }
      const paths = {
        note: ['M3 2.5h7l3 3v8H3z', 'M10 2.5v3h3'],
        days: ['M2.5 4.5h11v9h-11z', 'M5.5 7h.01M8 7h.01M10.5 7h.01', 'M5.5 10.5h.01M8 10.5h.01'],
        place: ['M8 14s5-4.6 5-8a5 5 0 0 0-10 0c0 3.4 5 8 5 8z', 'M8 7.8a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z'],
        down: ['M4 6l4 4 4-4'],
        refresh: ['M13.5 8a5.5 5.5 0 1 1-1.6-3.9', 'M13.5 2.5v3h-3'],
        report: ['M4 2.5h8v11H4z', 'M6.5 5.5h3M6.5 8h3M6.5 10.5h2'],
        search: ['M7 11.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z', 'M10.5 10.5L14 14'],
        bell: ['M8 2a4 4 0 0 0-4 4v2.6L2.6 11h10.8L12 8.6V6a4 4 0 0 0-4-4z', 'M6.6 12.6a1.5 1.5 0 0 0 2.8 0'],
        plus: ['M8 3v10', 'M3 8h10'],
        calendar: ['M2.5 5.5h11', 'M2.5 3.5h11v10h-11z', 'M5.5 2v3', 'M10.5 2v3'],
        clock: ['M8 13.5a5 5 0 1 0 0-10 5 5 0 0 0 0 10z', 'M8 5.5v3l2 1.2', 'M6 1.8h4'],
        check: ['M3.5 8.5l3 3 6-6.5'],
        close: ['M4 4l8 8', 'M12 4l-8 8'],
        left: ['M10 3.5L5.5 8l4.5 4.5'],
        right: ['M6 3.5L10.5 8 6 12.5'],
        trash: ['M3 4.5h10', 'M6.5 4.5V3h3v1.5', 'M4.5 4.5l.6 8.5h5.8l.6-8.5'],
        list: ['M3 4.5h10', 'M3 8h10', 'M3 11.5h6'],
        alert: ['M8 2.5l6 10.5H2z', 'M8 6.8v3', 'M8 11.4v.2'],
        done: ['M8 13.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11z', 'M5.5 8.2l1.8 1.8 3.4-3.6'],
      }
      return h('svg', common, (paths[name] || []).map((d) => h('path', { key: d, d })))
    }

    function PinIcon({ on = false, size = 14 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('path', { d: 'M6 2.5h4l-.5 4 2 2.5h-7l2-2.5z', ...(on ? { fill: 'currentColor' } : {}) }),
        h('path', { d: 'M8 9v4.5' }),
      )
    }

    /* ───────── 天气图标：矢量形状 + CSS 动画 ───────── */

    const WX_CLOUD = 'M20 44a10 10 0 0 1 1.6-19.9A14 14 0 0 1 48 27.6 8.5 8.5 0 0 1 47 44z'
    const WX_RAYS = ['M32 9v6', 'M32 49v6', 'M9 32h6', 'M49 32h6', 'M15.7 15.7l4.3 4.3', 'M44 44l4.3 4.3', 'M48.3 15.7L44 20', 'M20 44l-4.3 4.3']
    const WX_MOON = 'M40 14a18 18 0 1 0 10 26A15 15 0 0 1 40 14z'

    function wxCloud(key, transform, extra = '') {
      return h('g', { key, className: `cloud ${extra}`.trim(), transform },
        h('path', { d: WX_CLOUD, style: { fill: 'var(--wx-cloud)' } }),
        h('path', { d: WX_CLOUD, fill: 'none', stroke: 'var(--wx-cloud-shade)', strokeWidth: 1, opacity: 0.6 }),
      )
    }
    function wxSun(key, transform) {
      return h('g', { key, transform },
        h('g', { className: 'rays', stroke: 'var(--wx-sun)', strokeWidth: 3, strokeLinecap: 'round' },
          WX_RAYS.map((d) => h('path', { key: d, d }))),
        h('circle', { cx: 32, cy: 32, r: 10, style: { fill: 'var(--wx-sun)' } }),
      )
    }
    function wxMoon(key, transform) {
      return h('path', { key, d: WX_MOON, transform, style: { fill: 'var(--wx-moon)' } })
    }
    const WX_SHAPES = {
      sunny: () => [wxSun('sun')],
      partly: () => [wxSun('sun', 'translate(-9 -9) scale(.8)'), wxCloud('cloud', 'translate(6 8)')],
      cloudy: () => [wxCloud('far', 'translate(8 -6) scale(.8)', 'far'), wxCloud('cloud', 'translate(0 6)')],
      fog: () => [wxCloud('cloud', 'translate(0 6)')],
      rain: () => [wxCloud('cloud', 'translate(0 -4)'),
        h('g', { key: 'drops', stroke: 'var(--wx-rain)', strokeWidth: 3, strokeLinecap: 'round' },
          ['M24 46l-2 6', 'M33 46l-2 6', 'M42 46l-2 6'].map((d, index) => h('path', { key: d, d, className: `drop d${index + 1}` })))],
      snow: () => [wxCloud('cloud', 'translate(0 -4)'),
        h('g', { key: 'flakes', style: { fill: 'var(--wx-snow)' } },
          [24, 33, 42].map((cx, index) => h('circle', { key: cx, cx, cy: 48, r: 2.4, className: `flake f${index + 1}` })))],
      thunder: () => [wxCloud('cloud', 'translate(0 -6)'),
        h('path', { key: 'bolt', className: 'bolt', d: 'M34 38l-8 12h6l-3 9 10-13h-6l4-8z', style: { fill: 'var(--wx-sun)' } })],
      night: () => [wxMoon('moon'),
        h('circle', { key: 's1', className: 'star', cx: 16, cy: 18, r: 1.8, style: { fill: 'var(--wx-moon)' } }),
        h('circle', { key: 's2', className: 'star s2', cx: 50, cy: 14, r: 1.4, style: { fill: 'var(--wx-moon)' } })],
      nightPartly: () => [wxMoon('moon', 'translate(-8 -8) scale(.8)'), wxCloud('cloud', 'translate(6 8)')],
    }

    function WeatherIcon({ kind, size = 56 }) {
      return h('svg', { className: 'dsh-notes-wx', width: size, height: size, viewBox: '0 0 64 64', 'aria-hidden': true },
        (WX_SHAPES[kind] ?? WX_SHAPES.cloudy)())
    }

    /* ───────── 左侧导航入口：图标 + 未处理提醒角标 ───────── */

    function NotesPanelIcon({ size = 18, store }) {
      const snap = useSyncExternalStore(store.subscribe, store.getSnapshot)
      return h('span', { className: 'dsh-notes-entry' },
        h('style', null, ENTRY_CSS),
        h(Icon, { name: 'note', size }),
        snap.badge > 0 ? h('span', { className: 'dsh-notes-badge' }, snap.badge > 99 ? '99+' : String(snap.badge)) : null,
      )
    }

    /* ───────── 到期提醒浮层 ───────── */

    function ReminderToast({ store, t, openPanel }) {
      const snap = useSyncExternalStore(store.subscribe, store.getSnapshot)
      const [failed, setFailed] = useState(false)
      if (!snap.toast) return null
      const dismiss = () => {
        setFailed(false)
        Promise.resolve(store.saveSettings({ dismissedOn: snap.today })).then(() => {}, () => setFailed(true))
      }
      return h('div', { className: 'dsh-notes-toast', role: 'status' },
        h('style', null, TOAST_CSS),
        h('div', { className: 'dsh-notes-toast-head' },
          h(Icon, { name: 'bell', size: 15 }),
          h('span', null, t('toastTitle')),
          h('span', { className: 'dsh-notes-toast-time' }, `${shortDate(snap.today)} ${clockTime(snap.toastAt ?? Date.now())}`),
          h('button', {
            type: 'button', className: 'dsh-notes-toast-close', 'aria-label': t('closeToast'),
            onClick: () => store.hideToast(),
          }, h(Icon, { name: 'close', size: 14 })),
        ),
        h('div', { className: 'dsh-notes-toast-title' }, t('toastHeadline', { count: snap.due.length })),
        h('ul', { className: 'dsh-notes-toast-list' },
          snap.due.slice(0, 5).map((note) => h('li', { key: note.id },
            h('span', { className: 'dsh-notes-toast-text' }, note.title),
            h('span', { className: daysBetween(snap.today, note.deadline) === 0 ? 'dsh-notes-toast-when is-today' : 'dsh-notes-toast-when' },
              dueLabel(note, snap.today, t)),
          )),
          snap.due.length > 5 ? h('li', { className: 'dsh-notes-toast-more' }, `+${snap.due.length - 5}`) : null,
        ),
        failed ? h('div', { className: 'dsh-notes-toast-error', role: 'alert' }, t('toastFailed')) : null,
        h('div', { className: 'dsh-notes-toast-actions' },
          h('button', {
            type: 'button', className: 'dsh-notes-toast-btn is-primary',
            onClick: () => { store.hideToast(); openPanel() },
          }, t('viewNotes')),
          h('button', { type: 'button', className: 'dsh-notes-toast-btn', onClick: dismiss }, t('dismissToday')),
        ),
      )
    }

    /* ───────── 天气卡片、窄屏一行天气、切换城市 ───────── */

    /** 对话框的键盘与焦点：Esc 关闭，Tab 留在框内，关闭后焦点回到打开处。 */
    function useDialog(ref, onClose) {
      const closeRef = useRef(onClose)
      closeRef.current = onClose
      useEffect(() => {
        const previous = document.activeElement
        const input = ref.current?.querySelector('input')
        if (input) input.focus()
        const onKey = (event) => {
          if (event.key === 'Escape') {
            closeRef.current()
            return
          }
          if (event.key !== 'Tab' || ref.current === null) return
          const focusable = ref.current.querySelectorAll('button, input')
          if (focusable.length === 0) return
          const first = focusable[0]
          const last = focusable[focusable.length - 1]
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault()
            last.focus()
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault()
            first.focus()
          }
        }
        document.addEventListener('keydown', onKey)
        return () => {
          document.removeEventListener('keydown', onKey)
          if (previous && typeof previous.focus === 'function') previous.focus()
        }
      }, [])
    }

    function weatherFacts(data, t) {
      const facts = []
      if (data.current.feelsLike !== null) facts.push(t('weatherFeels', { value: degree(data.current.feelsLike) }))
      if (data.current.humidity !== null) facts.push(t('weatherHumidity', { value: Math.round(data.current.humidity) }))
      const scale = windScale(data.current.windKmh)
      if (scale !== null) facts.push(t('weatherWind', { dir: t('windDirs')[data.current.windDir] ?? '', scale }))
      if (data.today.high !== null && data.today.low !== null) {
        facts.push(t('weatherHighLow', { high: degree(data.today.high), low: degree(data.today.low) }))
      }
      return facts
    }

    function weatherCity(weather, settings, t) {
      if (settings.city !== '') return settings.city
      if (weather.data !== null && weather.data.area !== '') return weather.data.area
      return t('weatherTitle')
    }

    function weatherMessage(weather, t) {
      if (weather.status === 'idle') return t('weatherNoCity')
      if (weather.status === 'loading') return t('weatherLoading')
      return weather.reason === 'not-found' ? t('weatherNotFound') : t('weatherUnavailable')
    }

    function WeatherCard({ weather, settings, t, onRefresh, onOpenCity }) {
      const data = weather.data
      const head = h('div', { className: 'dsh-notes-wx-head' },
        h('button', { type: 'button', className: 'dsh-notes-wx-city', title: t('cityTitle'), onClick: onOpenCity },
          h(Icon, { name: 'place', size: 12 }),
          weatherCity(weather, settings, t),
          h(Icon, { name: 'down', size: 10 }),
        ),
        data !== null
          ? h('span', { className: 'dsh-notes-wx-updated' },
            weather.status === 'stale'
              ? t('weatherStale', { time: clockTime(data.fetchedAt) })
              : t('weatherUpdated', { time: clockTime(data.fetchedAt) }))
          : null,
        h('button', {
          type: 'button', className: 'dsh-notes-icon-btn', title: t('weatherRefresh'), 'aria-label': t('weatherRefresh'),
          onClick: onRefresh,
        }, h(Icon, { name: 'refresh', size: 12 })),
      )
      if (data === null) {
        return h('section', { className: 'dsh-notes-wx-card is-empty', 'aria-label': t('weatherTitle') },
          head,
          h('div', { className: 'dsh-notes-wx-note' }, weatherMessage(weather, t)),
          weather.status === 'idle'
            ? h('button', { type: 'button', className: 'dsh-notes-btn', onClick: onOpenCity }, t('weatherSetCity'))
            : null,
        )
      }
      const kind = weatherKind(data.current.code, data.isDay)
      return h('section', { className: `dsh-notes-wx-card is-${kind}`, 'aria-label': t('weatherTitle') },
        head,
        h('div', { className: 'dsh-notes-wx-main' },
          h(WeatherIcon, { kind }),
          h('div', null,
            h('div', { className: 'dsh-notes-wx-temp' }, degree(data.current.temp), h('small', null, '°C')),
            h('div', { className: 'dsh-notes-wx-cond' }, t(WEATHER_TEXT[kind])),
          ),
        ),
        h('div', { className: 'dsh-notes-wx-facts' }, weatherFacts(data, t).map((text, index) => h('span', { key: index }, text))),
        data.hourly.length > 0
          ? h('div', { className: 'dsh-notes-wx-hours' },
            data.hourly.map((slot) => {
              const hour = Number(slot.time.slice(0, 2))
              return h('div', { key: slot.time, className: 'dsh-notes-wx-hour' },
                t('weatherHour', { hour: slot.time.slice(0, 2) }),
                h(WeatherIcon, { kind: weatherKind(slot.code, hour >= 6 && hour < 18), size: 22 }),
                h('b', null, `${degree(slot.temp)}°`),
              )
            }))
          : null,
      )
    }

    function WeatherLine({ weather, settings, t, onOpenCity }) {
      const data = weather.data
      if (data === null) {
        return h('button', { type: 'button', className: 'dsh-notes-wx-line is-empty', onClick: onOpenCity },
          h(Icon, { name: 'place', size: 14 }),
          weatherMessage(weather, t),
        )
      }
      const kind = weatherKind(data.current.code, data.isDay)
      return h('button', { type: 'button', className: `dsh-notes-wx-line is-${kind}`, onClick: onOpenCity },
        h(WeatherIcon, { kind, size: 26 }),
        h('b', null, `${degree(data.current.temp)}°C`),
        h('span', null, t(WEATHER_TEXT[kind])),
        h('span', { className: 'dsh-notes-wx-line-meta' }, t('weatherHighLow', { high: degree(data.today.high), low: degree(data.today.low) })),
        h('span', { className: 'dsh-notes-wx-line-grow' }),
        h('span', { className: 'dsh-notes-wx-line-meta' }, `${weatherCity(weather, settings, t)} · ${clockTime(data.fetchedAt)}`),
      )
    }

    function CityDialog({ settings, t, onSave, onClose }) {
      const [query, setQuery] = useState(settings.city)
      const [results, setResults] = useState([])
      const [selected, setSelected] = useState(null)
      const [searching, setSearching] = useState(false)
      const [failed, setFailed] = useState(false)
      const [locating, setLocating] = useState(false)
      const [error, setError] = useState('')
      const dialogRef = useRef(null)
      useDialog(dialogRef, onClose)

      useEffect(() => {
        const text = query.trim()
        if (text.length < 2 || (selected !== null && selected.name === text)) {
          setResults([])
          setSearching(false)
          setFailed(false)
          return undefined
        }
        let cancelled = false
        setSearching(true)
        const timer = setTimeout(() => {
          apiRequest(`api/notes/cities?q=${encodeURIComponent(text)}`)
            .then((body) => {
              if (cancelled) return
              setResults(Array.isArray(body.results) ? body.results : [])
              setFailed(typeof body.error === 'string')
              setSearching(false)
            })
            .catch(() => {
              if (cancelled) return
              setResults([])
              setFailed(true)
              setSearching(false)
            })
        }, 350)
        return () => {
          cancelled = true
          clearTimeout(timer)
        }
      }, [query, selected])

      const useLocation = () => {
        if (typeof navigator === 'undefined' || !navigator.geolocation) {
          setError(t('cityLocationFailed'))
          return
        }
        setLocating(true)
        setError('')
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setLocating(false)
            onSave({ city: '', coords: `${position.coords.latitude.toFixed(4)},${position.coords.longitude.toFixed(4)}` })
          },
          () => {
            setLocating(false)
            setError(t('cityLocationFailed'))
          },
          { timeout: 10000, maximumAge: 60000 },
        )
      }
      const confirm = () => {
        if (selected !== null) {
          onSave({ city: selected.name, coords: selected.coords })
          return
        }
        const text = query.trim()
        if (text === '') {
          setError(t('cityEmpty'))
          return
        }
        onSave({ city: text, coords: '' })
      }

      return h('div', { className: 'dsh-notes-modal-mask', onClick: onClose },
        h('div', {
          ref: dialogRef, className: 'dsh-notes-modal', role: 'dialog', 'aria-modal': true, 'aria-label': t('cityTitle'),
          onClick: (event) => event.stopPropagation(),
        },
          h('div', { className: 'dsh-notes-modal-head' }, t('cityTitle')),
          h('input', {
            className: 'dsh-notes-input', value: query, placeholder: t('cityPlaceholder'), 'aria-label': t('cityPlaceholder'),
            onChange: (event) => { setQuery(event.target.value); setSelected(null); setError('') },
            onKeyDown: (event) => { if (!composing(event) && event.key === 'Enter') confirm() },
          }),
          results.length > 0
            ? h('div', { className: 'dsh-notes-city-results' },
              results.map((item) => h('button', {
                key: item.coords, type: 'button',
                className: `dsh-notes-city-result${selected !== null && selected.coords === item.coords ? ' is-active' : ''}`,
                onClick: () => { setSelected(item); setQuery(item.name) },
              },
                h('span', null, item.name),
                h('small', null, [item.admin1, item.country].filter((part) => part !== '' && part !== item.name).join(' · ')),
              )))
            : null,
          searching ? h('p', { className: 'dsh-notes-modal-hint' }, t('weatherLoading')) : null,
          !searching && failed ? h('p', { className: 'dsh-notes-modal-hint' }, t('citySearchFailed')) : null,
          !searching && !failed && query.trim().length >= 2 && results.length === 0
            ? h('p', { className: 'dsh-notes-modal-hint' }, t('cityNoResults'))
            : null,
          error ? h('p', { className: 'dsh-notes-modal-error', role: 'alert' }, error) : null,
          h('p', { className: 'dsh-notes-modal-hint' }, t('cityHint')),
          h('div', { className: 'dsh-notes-modal-foot' },
            h('button', { type: 'button', className: 'dsh-notes-btn is-ghost', disabled: locating, onClick: useLocation },
              h(Icon, { name: 'place', size: 14 }), locating ? t('cityLocating') : t('cityUseLocation')),
            h('span', { className: 'dsh-notes-spacer' }),
            h('button', { type: 'button', className: 'dsh-notes-btn', onClick: onClose }, t('cityCancel')),
            h('button', { type: 'button', className: 'dsh-notes-btn is-primary', onClick: confirm }, t('cityConfirm')),
          ),
        ),
      )
    }

    /* ───────── 报告：把一段时间的便签整理成交付用的总结 ───────── */

    const REPORT_PERIODS = ['week', 'month', 'year']

    function ReportDialog({ date, t, onClose }) {
      const [period, setPeriod] = useState('week')
      const [report, setReport] = useState(null)
      const [error, setError] = useState('')
      const [copied, setCopied] = useState(false)
      const dialogRef = useRef(null)
      useDialog(dialogRef, onClose)

      const load = (next) => {
        setPeriod(next)
        setError('')
        setCopied(false)
        apiRequest('api/notes/report?period=' + encodeURIComponent(next) + '&date=' + encodeURIComponent(date))
          .then((body) => setReport(body))
          .catch((failure) => setError(String(failure && failure.message ? failure.message : failure)))
      }
      useEffect(() => { load('week') }, [date])

      const copy = () => {
        if (report === null) return
        const text = report.text
        const done = () => {
          setCopied(true)
          setTimeout(() => setCopied(false), 2000)
        }
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          navigator.clipboard.writeText(text).then(done, () => setError(t('reportFailed', { message: 'copy denied' })))
          return
        }
        done()
      }
      const download = () => {
        if (report === null || typeof document === 'undefined') return
        const blob = new Blob([report.text], { type: 'text/markdown;charset=utf-8' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = report.label + '.md'
        link.click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      }

      return h('div', { className: 'dsh-notes-modal-mask', onClick: onClose },
        h('div', {
          ref: dialogRef, className: 'dsh-notes-modal is-report', role: 'dialog', 'aria-modal': true, 'aria-label': t('reportTitle'),
          onClick: (event) => event.stopPropagation(),
        },
          h('div', { className: 'dsh-notes-modal-head' }, t('reportTitle')),
          h('div', { className: 'dsh-notes-report-tabs' },
            [['week', 'reportWeek'], ['month', 'reportMonth'], ['year', 'reportYear']].map(([id, label]) => h('button', {
              key: id, type: 'button',
              className: 'dsh-notes-chip is-plain' + (period === id ? ' is-active' : ''),
              'aria-pressed': period === id,
              onClick: () => load(id),
            }, t(label))),
          ),
          report !== null
            ? h(React.Fragment, null,
                h('div', { className: 'dsh-notes-report-meta' },
                  h('span', null, t('reportRange', { start: report.start, end: report.end })),
                  h('span', null, t('reportCount', { count: report.count })),
                ),
                h('textarea', { className: 'dsh-notes-report-text', readOnly: true, value: report.text, 'aria-label': t('reportTitle') }),
              )
            : h('div', { className: 'dsh-notes-report-text is-empty' }, t('loading')),
          error ? h('p', { className: 'dsh-notes-modal-error', role: 'alert' }, t('reportFailed', { message: error })) : null,
          h('p', { className: 'dsh-notes-modal-hint' }, t('reportHint')),
          h('div', { className: 'dsh-notes-modal-foot' },
            h('button', { type: 'button', className: 'dsh-notes-btn', onClick: copy, disabled: report === null },
              copied ? t('reportCopied') : t('reportCopy')),
            h('button', { type: 'button', className: 'dsh-notes-btn', onClick: download, disabled: report === null }, t('reportDownload')),
            h('span', { className: 'dsh-notes-spacer' }),
            h('button', { type: 'button', className: 'dsh-notes-btn', onClick: onClose }, t('close')),
          ),
        ),
      )
    }
    /* ───────── 置顶区：常驻中栏顶部 ───────── */

    function PinnedSection({ notes, today, selectedId, pinDisabled, t, onToggle, onTogglePin, onSelect }) {
      if (notes.length === 0) return null
      return h('div', { className: 'dsh-notes-pinned', 'aria-label': t('pinnedTitle') },
        h('div', { className: 'dsh-notes-pinned-head' },
          h(PinIcon, { on: true, size: 12 }),
          `${t('pinnedTitle')} ${notes.length}`,
          h('span', { className: 'dsh-notes-pinned-hint' }, t('pinnedHint')),
        ),
        notes.map((note) => h('div', {
          key: note.id,
          className: `dsh-notes-pin-row${note.done ? ' is-done' : ''}${note.id === selectedId ? ' is-selected' : ''}`,
          onClick: () => onSelect(note.id),
        },
          h('button', {
            type: 'button', className: `dsh-notes-check${note.done ? ' is-on' : ''}`,
            'aria-label': note.done ? t('markOpen') : t('markDone'), 'aria-pressed': note.done,
            onClick: (event) => { event.stopPropagation(); onToggle(note) },
          }, note.done ? h(Icon, { name: 'check', size: 11 }) : null),
          h('span', { className: 'dsh-notes-pin-title' }, note.title),
          h('span', { className: 'dsh-notes-pin-meta' },
            note.deadline !== '' && !note.done
              ? h('span', { className: `dsh-notes-chip is-${dueTone(note, today)}` }, dueLabel(note, today, t))
              : null,
            h('span', null, t('recordedAt', { date: shortDate(note.recordDate), time: clockTime(note.createdAt) })),
          ),
          h('button', {
            type: 'button', className: 'dsh-notes-pin-btn is-on', title: t('unpin'), 'aria-label': t('unpin'),
            onClick: (event) => { event.stopPropagation(); onTogglePin(note) },
          }, h(PinIcon, { on: true })),
        )),
      )
    }

    /* ───────── 便签卡片上的标签 ───────── */

    const MAX_TITLE = 200
    const MAX_SUBTASKS = 50
    /** 中文输入法组字时的回车不算提交。 */
    const composing = (event) => event.nativeEvent?.isComposing === true || event.keyCode === 229
    const list = (items) => new Intl.ListFormat(locale(), { type: 'unit', style: 'short' }).format(items)
    const newSubtaskId = () => `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`

    function dueLabel(note, today, t) {
      const days = daysBetween(today, note.deadline)
      const date = shortDate(note.deadline)
      if (days < 0) return t('overdueDays', { days: -days, date })
      if (days === 0) return t('dueToday')
      if (days === 1) return t('dueTomorrow', { date })
      if (days <= REMIND_DAYS) return t('dueInDays', { days, date })
      return t('dueOn', { date })
    }

    function dueTone(note, today) {
      if (note.done) return 'ok'
      const days = daysBetween(today, note.deadline)
      if (days <= 0) return 'err'
      if (days <= REMIND_DAYS) return 'warn'
      return 'plain'
    }

    function Card({ note, today, selected, pinDisabled, t, onToggle, onTogglePin, onSelect }) {
      const doneCount = note.subtasks.filter((item) => item.done).length
      const next = note.subtasks.find((item) => !item.done)
      const days = note.deadline === '' ? null : daysBetween(today, note.deadline)
      const doneAt = note.doneAt === null ? note.updatedAt : note.doneAt
      let statusChip = null
      if (note.done) {
        statusChip = h('span', { className: 'dsh-notes-chip is-ok' },
          t('doneAt', { date: shortDate(toDate(new Date(doneAt))), time: clockTime(doneAt) }))
      } else if (days !== null) {
        statusChip = h('span', { className: `dsh-notes-chip is-${dueTone(note, today)}` }, dueLabel(note, today, t))
      }
      let remindChip = null
      if (!note.done && days !== null) {
        if (!note.remind || days < 0) {
          remindChip = h('span', { className: 'dsh-notes-chip is-plain' }, t('remindEnded'))
        } else if (days > REMIND_DAYS) {
          remindChip = h('span', { className: 'dsh-notes-meta' },
            h(Icon, { name: 'bell', size: 12 }),
            t('remindFrom', { date: shortDate(addDays(note.deadline, -REMIND_DAYS)) }),
          )
        } else {
          remindChip = h('span', { className: 'dsh-notes-meta' },
            h(Icon, { name: 'bell', size: 12 }),
            days >= 1 ? t('remindDay', { day: REMIND_DAYS - days + 1 }) : t('reminding'),
          )
        }
      }
      return h('div', {
        className: `dsh-notes-card${selected ? ' is-selected' : ''}${note.done ? ' is-done' : ''}`,
        onClick: () => onSelect(note.id),
      },
        h('button', {
          type: 'button', className: `dsh-notes-check${note.done ? ' is-on' : ''}`,
          'aria-label': note.done ? t('markOpen') : t('markDone'),
          'aria-pressed': note.done,
          onClick: (event) => { event.stopPropagation(); onToggle(note) },
        }, note.done ? h(Icon, { name: 'check', size: 11 }) : null),
        h('div', { className: 'dsh-notes-card-body' },
          h('button', {
            type: 'button', className: 'dsh-notes-card-title', 'aria-pressed': selected,
            onClick: (event) => { event.stopPropagation(); onSelect(note.id) },
          }, note.title),
          !note.done && next ? h('div', { className: 'dsh-notes-card-desc' }, t('nextStep', { text: next.text })) : null,
          h('div', { className: 'dsh-notes-card-meta' },
            h('span', { className: 'dsh-notes-meta' },
              h(Icon, { name: 'clock', size: 12 }),
              t('recordedAt', { date: shortDate(note.recordDate), time: clockTime(note.createdAt) }),
            ),
            note.subtasks.length > 0
              ? h('span', { className: 'dsh-notes-chip is-plain' }, t('subtaskProgress', { done: doneCount, total: note.subtasks.length }))
              : null,
            statusChip,
            remindChip,
          ),
        ),
        h('button', {
          type: 'button', className: `dsh-notes-pin-btn${note.pinned ? ' is-on' : ''}`,
          title: note.pinned ? t('unpin') : pinDisabled ? t('pinnedLimit') : t('pin'),
          'aria-label': note.pinned ? t('unpin') : t('pin'), 'aria-pressed': note.pinned,
          disabled: !note.pinned && pinDisabled,
          onClick: (event) => { event.stopPropagation(); onTogglePin(note) },
        }, h(PinIcon, { on: note.pinned })),
      )
    }

    /* ───────── 左栏：月历 + 视图 ───────── */

    function Calendar({ month, today, selectedDate, marks, t, onPick, onMonth }) {
      const first = new Date(month.year, month.month, 1)
      const lead = (first.getDay() + 6) % 7
      const days = new Date(month.year, month.month + 1, 0).getDate()
      const cells = []
      for (let index = 0; index < lead; index++) {
        cells.push({ key: `lead-${index}`, date: toDate(new Date(month.year, month.month, 1 - lead + index)), outside: true })
      }
      for (let day = 1; day <= days; day++) {
        cells.push({ key: `day-${day}`, date: toDate(new Date(month.year, month.month, day)), outside: false })
      }
      while (cells.length % 7 !== 0) {
        const last = cells.length - lead - days + 1
        cells.push({ key: `tail-${last}`, date: toDate(new Date(month.year, month.month + 1, last)), outside: true })
      }
      return h('div', { className: 'dsh-notes-cal' },
        h('div', { className: 'dsh-notes-cal-head' },
          h('span', null, monthTitle(month.year, month.month)),
          h('span', { className: 'dsh-notes-cal-arrows' },
            h('button', { type: 'button', 'aria-label': t('prevMonth'), onClick: () => onMonth(-1) }, h(Icon, { name: 'left', size: 14 })),
            h('button', { type: 'button', 'aria-label': t('nextMonth'), onClick: () => onMonth(1) }, h(Icon, { name: 'right', size: 14 })),
          ),
        ),
        h('div', { className: 'dsh-notes-cal-grid' },
          t('weekdays').map((label) => h('div', { key: label, className: 'dsh-notes-cal-wd' }, label)),
          cells.map((cell) => h('button', {
            key: cell.key, type: 'button',
            className: `dsh-notes-cal-day${cell.outside ? ' is-out' : ''}${cell.date === today ? ' is-today' : ''}${cell.date === selectedDate ? ' is-selected' : ''}`,
            'aria-label': list([
              longDate(cell.date),
              ...(cell.date === today ? [t('todayTag')] : []),
              ...(marks.recorded.has(cell.date) ? [t('legendRecorded')] : []),
              ...(marks.due.has(cell.date) ? [t('legendDue')] : []),
            ]),
            'aria-current': cell.date === today ? 'date' : undefined,
            'aria-pressed': cell.date === selectedDate,
            onClick: () => onPick(cell.date),
          },
            String(Number(cell.date.slice(8, 10))),
            h('span', { className: 'dsh-notes-cal-marks' },
              marks.recorded.has(cell.date) ? h('i', { key: 'r' }) : null,
              marks.due.has(cell.date) ? h('i', { key: 'd', className: 'is-due' }) : null,
            ),
          )),
        ),
        h('div', { className: 'dsh-notes-legend' },
          h('span', null, h('i', null), t('legendRecorded')),
          h('span', null, h('i', { className: 'is-due' }), t('legendDue')),
        ),
      )
    }

    const VIEW_ROWS = [
      ['week', 'days', 'viewWeek', 'is-plain'],
      ['today', 'calendar', 'viewToday', 'is-plain'],
      ['all', 'list', 'viewAll', 'is-plain'],
      ['due', 'clock', 'viewDue', 'is-warn'],
      ['overdue', 'alert', 'viewOverdue', 'is-err'],
      ['done', 'done', 'viewDone', 'is-plain'],
    ]

    function Views({ view, counts, t, onView }) {
      return h('div', { className: 'dsh-notes-views' },
        h('div', { className: 'dsh-notes-views-title' }, t('views')),
        VIEW_ROWS.map(([id, icon, label, tone]) => h('button', {
          key: id, type: 'button', className: `dsh-notes-view${view === id ? ' is-active' : ''}`,
          'aria-current': view === id ? 'true' : undefined,
          onClick: () => onView(id),
        },
          h(Icon, { name: icon, size: 15 }),
          h('span', null, t(label)),
          h('span', { className: `dsh-notes-view-count ${tone === 'is-plain' ? '' : tone}` }, String(counts[id])),
        )),
      )
    }

    /** 窄屏下代替左栏：视图切换和日期切换。 */
    function CompactNav({ view, selectedDate, counts, t, onView, onPick }) {
      return h('div', { className: 'dsh-notes-compact' },
        h('div', { className: 'dsh-notes-compact-views' },
          VIEW_ROWS.map(([id, , label]) => h('button', {
            key: id, type: 'button', className: `dsh-notes-chip is-plain${view === id ? ' is-active' : ''}`,
            'aria-current': view === id ? 'true' : undefined,
            onClick: () => onView(id),
          }, `${t(label)} ${counts[id]}`)),
        ),
        view === 'today'
          ? h('div', { className: 'dsh-notes-compact-date' },
            h('button', { type: 'button', className: 'dsh-notes-icon-btn', 'aria-label': t('prevDay'), onClick: () => onPick(addDays(selectedDate, -1)) },
              h(Icon, { name: 'left', size: 14 })),
            h('span', null, longDate(selectedDate)),
            h('button', { type: 'button', className: 'dsh-notes-icon-btn', 'aria-label': t('nextDay'), onClick: () => onPick(addDays(selectedDate, 1)) },
              h(Icon, { name: 'right', size: 14 })),
          )
          : null,
      )
    }

    /* ───────── 中栏：提醒条、日期标题、快速添加、列表 ───────── */

    function ReminderBar({ snap, t, onDismiss }) {
      if (snap.due.length === 0 || snap.dismissed) return null
      const todayCount = snap.due.filter((note) => note.deadline === snap.today).length
      const shown = snap.due.slice(0, 3)
      const items = shown.map((note) => t('reminderItem', { title: note.title, due: dueLabel(note, snap.today, t) }))
      if (snap.due.length > shown.length) items.push(t('reminderMore', { count: snap.due.length - shown.length }))
      return h('div', { className: 'dsh-notes-remind-bar', role: 'status' },
        h(Icon, { name: 'bell', size: 16 }),
        h('div', { className: 'dsh-notes-remind-text' },
          h('div', null,
            h('b', null, t('reminderBarTitle')),
            t('reminderBarSummary', {
              count: snap.due.length,
              detail: t('reminderDetail', { today: todayCount, soon: snap.due.length - todayCount }),
            }),
          ),
          h('div', { className: 'dsh-notes-remind-items' }, list(items)),
        ),
        h('button', { type: 'button', className: 'dsh-notes-link', onClick: onDismiss }, t('dismissToday')),
      )
    }

    function QuickAdd({ today, t, onAdd, inputRef }) {
      const [title, setTitle] = useState('')
      const [deadline, setDeadline] = useState('')
      const dateRef = useRef(null)
      // 透明的日期框盖在按钮上：部分浏览器点它不出日历，这里在点击时主动打开。
      const openPicker = () => {
        const input = dateRef.current
        if (input === null || typeof input.showPicker !== 'function') return
        try {
          input.showPicker()
        } catch {
          // 浏览器会按默认方式处理这次点击。
        }
      }
      const submit = () => {
        const text = title.trim()
        if (text === '') return
        const due = deadline
        // 保存成功后才清空；失败时保留已输入的内容。
        Promise.resolve(onAdd(text, due)).then((result) => {
          if (result && result.ok === false) return
          setTitle((current) => (current.trim() === text ? '' : current))
          setDeadline((current) => (current === due ? '' : current))
        })
      }
      return h('div', { className: 'dsh-notes-quick' },
        h('input', {
          ref: inputRef, className: 'dsh-notes-quick-input', value: title, maxLength: MAX_TITLE,
          placeholder: t('quickPlaceholder'), 'aria-label': t('quickPlaceholder'),
          onChange: (event) => setTitle(event.target.value),
          onKeyDown: (event) => { if (!composing(event) && event.key === 'Enter') submit() },
        }),
        h('div', { className: 'dsh-notes-quick-row' },
          h('label', { className: 'dsh-notes-quick-date', onClick: openPicker },
            h(Icon, { name: 'calendar', size: 13 }),
            h('span', null, deadline === '' ? t('deadlineOptional') : deadline),
            h('input', {
              ref: dateRef, type: 'date', value: deadline, 'aria-label': t('deadlineOptional'),
              onChange: (event) => setDeadline(event.target.value),
            }),
          ),
          h('span', { className: 'dsh-notes-quick-hint' }, t('recordDateHint', { date: shortDate(today) })),
          h('button', { type: 'button', className: 'dsh-notes-btn is-primary', onClick: submit }, t('add')),
        ),
      )
    }

    function Section({ label, children }) {
      return h('div', { className: 'dsh-notes-section' },
        h('div', { className: 'dsh-notes-section-head' }, label, h('span', { className: 'dsh-notes-section-line' })),
        children,
      )
    }

    /* ───────── 右栏：详情与编辑 ───────── */

    function Detail({ note, today, remindTime, pinDisabled, t, onSave, onDelete, onClose }) {
      const [draft, setDraft] = useState(note)
      const [titleText, setTitleText] = useState(note.title)
      const [titleDirty, setTitleDirty] = useState(false)
      const [newSubtask, setNewSubtask] = useState('')
      const [confirming, setConfirming] = useState(false)
      const [saving, setSaving] = useState(false)
      // latest 是 Host 上最新的版本；local 是最近一次提交的版本；touched 是已提交、还没确认的字段。
      const latest = useRef(note)
      latest.current = note
      const local = useRef(note)
      const touched = useRef(new Set())
      const pending = useRef(0)
      const remindTouched = useRef(false)

      useEffect(() => {
        local.current = note
        touched.current = new Set()
        remindTouched.current = false
        setDraft(note)
        setTitleText(note.title)
        setTitleDirty(false)
        setConfirming(false)
      }, [note.id])

      useEffect(() => {
        // Host 上的这条便签变了（卡片上勾选、Agent 工具等）：没有在途保存时直接采用。
        if (pending.current > 0) return
        local.current = note
        setDraft(note)
        if (!titleDirty) setTitleText(note.title)
      }, [note.updatedAt])

      const commit = (patch) => {
        // 以 Host 版本为底，叠上还没确认的本地修改和这次修改，避免用旧值盖掉别处的改动。
        const base = { ...latest.current }
        for (const field of touched.current) base[field] = local.current[field]
        const next = { ...base, ...patch }
        for (const field of Object.keys(patch)) touched.current.add(field)
        local.current = next
        setDraft(next)
        pending.current += 1
        setSaving(true)
        Promise.resolve(onSave(next)).then(() => {
          pending.current -= 1
          if (pending.current > 0) return
          setSaving(false)
          touched.current.clear()
          // 成功或失败，都回到 Host 的版本：失败时面板和列表保持一致，可以重试。
          local.current = latest.current
          setDraft(latest.current)
        })
      }
      const commitTitle = () => {
        const title = titleText.trim()
        setTitleDirty(false)
        if (title === '') {
          setTitleText(local.current.title)
          return
        }
        if (title !== local.current.title) commit({ title })
      }
      const toggleSubtask = (id) => {
        commit({ subtasks: draft.subtasks.map((item) => (item.id === id ? { ...item, done: !item.done } : item)) })
      }
      const removeSubtask = (id) => {
        commit({ subtasks: draft.subtasks.filter((item) => item.id !== id) })
      }
      const addSubtask = () => {
        const text = newSubtask.trim()
        if (text === '' || draft.subtasks.length >= MAX_SUBTASKS) return
        commit({ subtasks: [...draft.subtasks, { id: newSubtaskId(), text, done: false }] })
        setNewSubtask('')
      }
      const setDeadline = (value) => {
        const patch = { deadline: value }
        // 第一次设置截止日期时默认打开提醒，除非用户已手动关过开关。
        if (value !== '' && local.current.deadline === '' && !draft.remind && !remindTouched.current) patch.remind = true
        commit(patch)
      }

      const doneCount = draft.subtasks.filter((item) => item.done).length
      const full = draft.subtasks.length >= MAX_SUBTASKS
      const days = draft.deadline === '' ? null : daysBetween(today, draft.deadline)
      const remindDates = draft.deadline === ''
        ? ''
        : list([3, 2, 1].map((offset) => shortDate(addDays(draft.deadline, -offset))))
      const inWindow = days !== null && days >= 0 && days <= REMIND_DAYS && draft.remind && !draft.done
      let nextRemind = null
      if (inWindow) {
        const now = new Date()
        const [hour, minute] = remindTime.split(':').map(Number)
        const todayAt = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0, 0)
        if (now.getTime() < todayAt.getTime()) nextRemind = today
        else if (days > 0) nextRemind = addDays(today, 1)
      }

      return h('div', { className: 'dsh-notes-detail' },
        h('div', { className: 'dsh-notes-detail-head' },
          h('span', null, t('detailTitle')),
          h('button', {
            type: 'button', className: `dsh-notes-pin-toggle${draft.pinned ? ' is-on' : ''}`,
            'aria-pressed': draft.pinned, disabled: !draft.pinned && pinDisabled,
            title: !draft.pinned && pinDisabled ? t('pinnedLimit') : undefined,
            onClick: () => commit({ pinned: !draft.pinned }),
          }, h(PinIcon, { on: draft.pinned }), draft.pinned ? t('unpin') : t('pin')),
          h('span', { className: 'dsh-notes-save-state' }, saving ? t('saving') : t('saved')),
          h('button', { type: 'button', className: 'dsh-notes-icon-btn', 'aria-label': t('close'), onClick: onClose },
            h(Icon, { name: 'close', size: 16 })),
        ),
        h('div', { className: 'dsh-notes-field' },
          h('label', { htmlFor: 'dsh-notes-title' }, t('fieldContent')),
          h('input', {
            id: 'dsh-notes-title', className: 'dsh-notes-input', value: titleText, maxLength: MAX_TITLE,
            onChange: (event) => { setTitleText(event.target.value); setTitleDirty(true) },
            onBlur: commitTitle,
            onKeyDown: (event) => { if (!composing(event) && event.key === 'Enter') event.currentTarget.blur() },
          }),
        ),
        h('div', { className: 'dsh-notes-field' },
          h('label', null, t('fieldSubtasks'), h('span', { className: 'dsh-notes-field-note' }, `${doneCount}/${draft.subtasks.length}`)),
          h('div', { className: 'dsh-notes-subtasks' },
            draft.subtasks.map((item) => h('div', { key: item.id, className: `dsh-notes-sub${item.done ? ' is-done' : ''}` },
              h('button', {
                type: 'button', className: `dsh-notes-check is-square${item.done ? ' is-on' : ''}`,
                'aria-label': item.text, 'aria-pressed': item.done,
                onClick: () => toggleSubtask(item.id),
              }, item.done ? h(Icon, { name: 'check', size: 10 }) : null),
              h('span', { className: 'dsh-notes-sub-text' }, item.text),
              h('button', {
                type: 'button', className: 'dsh-notes-icon-btn', 'aria-label': t('removeSubtask'),
                onClick: () => removeSubtask(item.id),
              }, h(Icon, { name: 'close', size: 13 })),
            )),
            h('div', { className: 'dsh-notes-sub is-add' },
              h(Icon, { name: 'plus', size: 14 }),
              h('input', {
                className: 'dsh-notes-sub-input', value: newSubtask, maxLength: MAX_TITLE, disabled: full,
                placeholder: full ? t('subtaskLimit') : t('addSubtask'), 'aria-label': t('addSubtask'),
                onChange: (event) => setNewSubtask(event.target.value),
                onKeyDown: (event) => { if (!composing(event) && event.key === 'Enter') addSubtask() },
                onBlur: addSubtask,
              }),
            ),
          ),
        ),
        h('div', { className: 'dsh-notes-field' },
          h('label', { htmlFor: 'dsh-notes-record' }, t('fieldRecordDate'), h('span', { className: 'dsh-notes-field-note' }, t('recordDateAuto'))),
          h('input', {
            id: 'dsh-notes-record', type: 'date', className: 'dsh-notes-input', value: draft.recordDate,
            onChange: (event) => { if (event.target.value !== '') commit({ recordDate: event.target.value }) },
          }),
        ),
        h('div', { className: 'dsh-notes-field' },
          h('label', { htmlFor: 'dsh-notes-deadline' }, t('fieldDeadline')),
          h('input', {
            id: 'dsh-notes-deadline', type: 'date', className: 'dsh-notes-input', value: draft.deadline,
            onChange: (event) => setDeadline(event.target.value),
          }),
          h('div', { className: 'dsh-notes-quick-chips' },
            [['quickToday', 0], ['quickTomorrow', 1], ['quickPlus3', 3], ['quickPlus7', 7]].map(([label, offset]) => h('button', {
              key: label, type: 'button', className: 'dsh-notes-chip is-plain',
              onClick: () => setDeadline(addDays(today, offset)),
            }, t(label))),
            h('button', { type: 'button', className: 'dsh-notes-chip is-plain', onClick: () => setDeadline('') }, t('quickClear')),
          ),
          days !== null
            ? h('div', { className: `dsh-notes-chip is-${dueTone(draft, today)}` }, dueLabel(draft, today, t))
            : h('div', { className: 'dsh-notes-field-hint' }, t('noDeadline')),
        ),
        h('div', { className: 'dsh-notes-field' },
          h('label', null, t('fieldRemind')),
          h('div', { className: 'dsh-notes-switch-row' },
            h('div', { className: 'dsh-notes-switch-text' },
              t('remindLabel'),
              h('small', null, draft.deadline === '' ? t('remindExplainNoDeadline') : t('remindExplain', { dates: remindDates })),
            ),
            h('button', {
              type: 'button', role: 'switch', 'aria-checked': draft.remind, 'aria-label': t('fieldRemind'),
              className: `dsh-notes-switch${draft.remind ? ' is-on' : ''}`,
              onClick: () => { remindTouched.current = true; commit({ remind: !draft.remind }) },
            }),
          ),
          nextRemind !== null
            ? h('div', { className: 'dsh-notes-next-remind' },
              h(Icon, { name: 'bell', size: 13 }),
              t('remindNext', { date: shortDate(nextRemind), time: remindTime }),
            )
            : null,
        ),
        h('div', { className: `dsh-notes-detail-foot${confirming ? ' is-confirming' : ''}` },
          h('button', {
            type: 'button', className: 'dsh-notes-btn', disabled: saving,
            onClick: () => commit({ done: !draft.done }),
          }, h(Icon, { name: 'check', size: 14 }), draft.done ? t('markOpen') : t('markDone')),
          confirming
            ? h('span', { className: 'dsh-notes-confirm' },
              h('button', { type: 'button', className: 'dsh-notes-btn is-danger', disabled: saving, onClick: () => onDelete(draft.id) }, t('confirmDelete')),
              h('button', { type: 'button', className: 'dsh-notes-btn', onClick: () => setConfirming(false) }, t('cancel')),
            )
            : h('button', { type: 'button', className: 'dsh-notes-btn is-danger', onClick: () => setConfirming(true) },
              h(Icon, { name: 'trash', size: 14 }), t('delete')),
        ),
      )
    }

    /* ───────── 提醒设置 ───────── */

    function SettingsDialog({ settings, t, onSave, onClose }) {
      const [time, setTime] = useState(settings.remindTime)
      const [error, setError] = useState('')
      const dialogRef = useRef(null)
      useDialog(dialogRef, onClose)

      const save = () => {
        if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) {
          setError(t('settingsInvalid'))
          return
        }
        onSave({ remindTime: time })
      }

      return h('div', { className: 'dsh-notes-modal-mask', onClick: onClose },
        h('div', {
          ref: dialogRef, className: 'dsh-notes-modal', role: 'dialog', 'aria-modal': true, 'aria-label': t('settingsTitle'),
          onClick: (event) => event.stopPropagation(),
        },
          h('div', { className: 'dsh-notes-modal-head' }, t('settingsTitle')),
          h('label', { className: 'dsh-notes-field', htmlFor: 'dsh-notes-remind-time' },
            h('span', null, t('settingsTime')),
            h('input', {
              id: 'dsh-notes-remind-time', type: 'time', className: 'dsh-notes-input', value: time,
              onChange: (event) => { setTime(event.target.value); setError('') },
            }),
          ),
          error ? h('p', { className: 'dsh-notes-modal-error', role: 'alert' }, error) : null,
          h('p', { className: 'dsh-notes-modal-hint' }, t('settingsHint')),
          h('div', { className: 'dsh-notes-modal-foot' },
            h('button', { type: 'button', className: 'dsh-notes-btn', onClick: onClose }, t('cancel')),
            h('button', { type: 'button', className: 'dsh-notes-btn is-primary', onClick: save }, t('save')),
          ),
        ),
      )
    }

    /* ───────── 整页 ───────── */

    /** 把 Host 的英文报错换成界面语言；无法识别时原样返回。 */
    function friendlyError(message, t) {
      if (/^title must be at most/.test(message)) return t('errTitleTooLong')
      if (/^title (?:is required|must)/.test(message)) return t('errTitleRequired')
      if (/^subtasks must hold at most/.test(message)) return t('errTooManySubtasks')
      if (/^at most \d+ notes can be pinned/.test(message)) return t('errTooManyPinned')
      return message
    }

    function NotesPage({ store, t }) {
      const snap = useSyncExternalStore(store.subscribe, store.getSnapshot)
      const [view, setView] = useState('week')
      const [dayOnly, setDayOnly] = useState(false)
      const [selectedDate, setSelectedDate] = useState(snap.today)
      const [month, setMonth] = useState(() => {
        const now = parseDate(snap.today)
        return { year: now.getFullYear(), month: now.getMonth() }
      })
      const [selectedId, setSelectedId] = useState(null)
      const [query, setQuery] = useState('')
      const [settingsOpen, setSettingsOpen] = useState(false)
      const [actionError, setActionError] = useState('')
      const [cityOpen, setCityOpen] = useState(false)
      const [reportOpen, setReportOpen] = useState(false)
      const quickRef = useRef(null)

      useEffect(() => {
        setSelectedDate(snap.today)
        setDayOnly(false)
      }, [snap.today])

      /** 执行一次写操作；失败时显示原因，并返回 `{ ok: false }` 而不是抛出。 */
      const run = (task) => {
        setActionError('')
        return Promise.resolve()
          .then(task)
          .then(() => ({ ok: true }), (error) => {
            const message = String(error && error.message ? error.message : error)
            setActionError(friendlyError(message, t))
            return { ok: false, error: message }
          })
      }

      const counts = useMemo(() => {
        const notes = snap.notes
        return {
          today: notes.filter((note) => note.recordDate === snap.today).length,
          week: notes.filter((note) => note.recordDate >= weekRange(snap.today).start
            && note.recordDate <= weekRange(snap.today).end).length,
          all: notes.length,
          due: notes.filter((note) => !note.done && note.deadline !== '' && daysBetween(snap.today, note.deadline) >= 0).length,
          overdue: notes.filter((note) => !note.done && note.deadline !== '' && daysBetween(snap.today, note.deadline) < 0).length,
          done: notes.filter((note) => note.done).length,
        }
      }, [snap.notes, snap.today])

      const marks = useMemo(() => {
        const recorded = new Set()
        const due = new Set()
        for (const note of snap.notes) {
          recorded.add(note.recordDate)
          if (!note.done && note.deadline !== '') due.add(note.deadline)
        }
        return { recorded, due }
      }, [snap.notes])

      const pinnedNotes = useMemo(
        () => snap.notes.filter((note) => note.pinned).sort((left, right) => (right.pinnedAt || 0) - (left.pinnedAt || 0)),
        [snap.notes],
      )
      const pinDisabled = pinnedNotes.length >= MAX_PINNED

      const visible = useMemo(() => {
        const needle = query.trim().toLowerCase()
        const matches = (note) => needle === ''
          || note.title.toLowerCase().includes(needle)
          || note.recordDate.includes(needle)
          || note.deadline.includes(needle)
          || note.subtasks.some((item) => item.text.toLowerCase().includes(needle))
        let list
        if (view === 'week') {
          const range = weekRange(selectedDate)
          list = snap.notes.filter((note) => note.recordDate >= range.start && note.recordDate <= range.end)
          if (dayOnly) list = list.filter((note) => note.recordDate === selectedDate)
        } else if (view === 'today') list = snap.notes.filter((note) => note.recordDate === selectedDate)
        else if (view === 'all') list = snap.notes
        else if (view === 'due') list = snap.notes.filter((note) => !note.done && note.deadline !== '' && daysBetween(snap.today, note.deadline) >= 0)
        else if (view === 'overdue') list = snap.notes.filter((note) => !note.done && note.deadline !== '' && daysBetween(snap.today, note.deadline) < 0)
        else list = snap.notes.filter((note) => note.done)
        return list.filter(matches).sort((left, right) => {
          if (view === 'due' || view === 'overdue') return left.deadline.localeCompare(right.deadline) || left.createdAt - right.createdAt
          if (view === 'done') return (right.doneAt || 0) - (left.doneAt || 0)
          if (left.done !== right.done) return left.done ? 1 : -1
          return right.recordDate.localeCompare(left.recordDate) || right.createdAt - left.createdAt
        })
      }, [snap.notes, snap.today, view, selectedDate, dayOnly, query])

      const open = visible.filter((note) => !note.done)
      const done = visible.filter((note) => note.done)
      // 本周视图按天分组；其它视图保持平铺。
      const weekGroups = view !== 'week' || dayOnly
        ? null
        : [...new Set(visible.map((note) => note.recordDate))].sort().map((date) => {
          const items = visible.filter((note) => note.recordDate === date)
          return {
            date,
            open: items.filter((note) => !note.done),
            done: items.filter((note) => note.done),
          }
        })
      const selected = snap.notes.find((note) => note.id === selectedId) || null
      const searching = query.trim() !== ''

      const pickDate = (date) => {
        setSelectedDate(date)
        setView('week')
        setDayOnly(true)
        const picked = parseDate(date)
        setMonth({ year: picked.getFullYear(), month: picked.getMonth() })
      }
      const showView = (id) => {
        setView(id)
        setDayOnly(false)
        if (id === 'today' || id === 'week') {
          setSelectedDate(snap.today)
          const now = parseDate(snap.today)
          setMonth({ year: now.getFullYear(), month: now.getMonth() })
        }
      }
      const shiftMonth = (delta) => {
        const next = new Date(month.year, month.month + delta, 1)
        setMonth({ year: next.getFullYear(), month: next.getMonth() })
      }
      const togglePin = (note) => run(() => store.save({ id: note.id, pinned: !note.pinned }))
      const addDate = view === 'today' || (view === 'week' && dayOnly) ? selectedDate : snap.today
      const addNote = (title, deadline) => run(async () => {
        const saved = await store.save({ title, deadline, recordDate: addDate })
        setSelectedId(saved.id)
        setView('week')
        setDayOnly(false)
        setSelectedDate(saved.recordDate)
      })
      const startNewNote = () => {
        showView('today')
        setTimeout(() => quickRef.current?.focus(), 0)
      }

      const week = weekRange(selectedDate)
      const weekNotes = snap.notes.filter((note) => note.recordDate >= week.start && note.recordDate <= week.end)
      const headTitle = view === 'week'
        ? (dayOnly
          ? longDate(selectedDate)
          : t('weekOf', { start: shortDate(week.start), end: shortDate(week.end) }))
        : view === 'today'
          ? longDate(selectedDate)
          : t({ today: 'viewToday', all: 'viewAll', due: 'viewDue', overdue: 'viewOverdue', done: 'viewDone' }[view])
      const scoped = view === 'week'
        ? (dayOnly ? snap.notes.filter((note) => note.recordDate === selectedDate) : weekNotes)
        : view === 'today' ? snap.notes.filter((note) => note.recordDate === selectedDate) : visible
      const dayOpen = scoped.filter((note) => !note.done).length
      const dayDone = scoped.filter((note) => note.done).length
      const emptyText = searching
        ? t('emptySearch')
        : view !== 'today' && view !== 'week'
          ? t('emptyView')
          : selectedDate === snap.today ? t('emptyToday') : t('emptyDate', { date: shortDate(selectedDate) })
      const banner = actionError !== '' ? t('errorAction', { message: actionError }) : snap.syncError

      return h('div', {
        className: 'dsh-notes',
        onKeyDown: (event) => {
          if (event.key !== 'Escape' || settingsOpen || selectedId === null) return
          if (event.target && event.target.tagName === 'INPUT') return
          setSelectedId(null)
        },
      },
        h('style', null, PAGE_CSS),
        h('header', { className: 'dsh-notes-topbar' },
          h('h1', null, t('panel')),
          h('span', { className: 'dsh-notes-subtitle' }, t('subtitle')),
          h('span', { className: 'dsh-notes-spacer' }),
          h('label', { className: 'dsh-notes-search' },
            h(Icon, { name: 'search', size: 14 }),
            h('input', {
              type: 'search', value: query, placeholder: t('searchPlaceholder'), 'aria-label': t('searchPlaceholder'),
              onChange: (event) => setQuery(event.target.value),
            }),
            searching
              ? h('button', { type: 'button', className: 'dsh-notes-icon-btn', 'aria-label': t('clearSearch'), onClick: () => setQuery('') },
                h(Icon, { name: 'close', size: 13 }))
              : null,
          ),
          h('button', { type: 'button', className: 'dsh-notes-btn is-ghost', onClick: () => setReportOpen(true) },
            h(Icon, { name: 'report', size: 15 }), h('span', { className: 'dsh-notes-btn-text' }, t('report'))),
          h('button', { type: 'button', className: 'dsh-notes-btn is-ghost', onClick: () => setSettingsOpen(true) },
            h(Icon, { name: 'bell', size: 15 }), h('span', { className: 'dsh-notes-btn-text' }, t('reminderSettings'))),
          h('button', { type: 'button', className: 'dsh-notes-btn is-primary', onClick: startNewNote },
            h(Icon, { name: 'plus', size: 14 }), h('span', { className: 'dsh-notes-btn-text' }, t('newNote'))),
        ),
        // 错误条始终占位，避免出现或消失时让下面的内容换位、丢失输入状态。
        h('div', {
          className: banner ? 'dsh-notes-error' : 'dsh-notes-error is-empty',
          role: banner ? 'alert' : undefined,
        }, banner ? (actionError !== '' ? banner : t('syncFailed', { message: banner })) : null),
        h('div', { className: 'dsh-notes-columns' },
          h('aside', { className: 'dsh-notes-left', 'aria-label': t('views') },
            h(WeatherCard, {
              weather: snap.weather, settings: snap.settings, t,
              onRefresh: () => run(() => store.refreshWeather()),
              onOpenCity: () => setCityOpen(true),
            }),
            h(Calendar, { month, today: snap.today, selectedDate, marks, t, onPick: pickDate, onMonth: shiftMonth }),
            h(Views, { view, counts, t, onView: showView }),
          ),
          h('section', { className: 'dsh-notes-center', 'aria-label': t('panel') },
            h(PinnedSection, {
              notes: pinnedNotes, today: snap.today, selectedId, pinDisabled, t,
              onToggle: (item) => run(() => store.save({ ...item, done: !item.done })),
              onTogglePin: togglePin,
              onSelect: setSelectedId,
            }),
            h('div', { className: 'dsh-notes-center-body' },
              h(WeatherLine, { weather: snap.weather, settings: snap.settings, t, onOpenCity: () => setCityOpen(true) }),
            snap.status === 'loading' ? h('div', { className: 'dsh-notes-empty' }, t('loading')) : null,
            snap.status === 'error'
              ? h('div', { className: 'dsh-notes-empty' },
                t('loadFailed', { message: snap.error }),
                h('button', { type: 'button', className: 'dsh-notes-btn', onClick: () => run(() => store.refresh()) }, t('retry')),
              )
              : null,
            snap.status === 'ready'
              ? h(React.Fragment, null,
                h(CompactNav, { view, selectedDate, counts, t, onView: showView, onPick: pickDate }),
                h(ReminderBar, { snap, t, onDismiss: () => run(() => store.saveSettings({ dismissedOn: snap.today })) }),
                h('div', { className: 'dsh-notes-day-head' },
                  h('h2', null, headTitle),
                  view === 'week' && !dayOnly ? h('span', { className: 'dsh-notes-tag' }, t('viewWeek')) : null,
                  view === 'week' && dayOnly ? h('span', { className: 'dsh-notes-tag' }, t('viewingDay')) : null,
                  view === 'today' && selectedDate === snap.today ? h('span', { className: 'dsh-notes-tag' }, t('todayTag')) : null,
                  view === 'week' && dayOnly
                    ? h('button', { type: 'button', className: 'dsh-notes-link', onClick: () => setDayOnly(false) }, t('showWholeWeek'))
                    : null,
                  view === 'week' || view === 'today'
                    ? h('span', { className: 'dsh-notes-stat' }, t('openCount', { open: dayOpen, done: dayDone }))
                    : null,
                ),
                view === 'week' || view === 'today'
                  ? h(QuickAdd, { today: addDate, t, onAdd: addNote, inputRef: quickRef })
                  : null,
                visible.length === 0
                  ? h('div', { className: 'dsh-notes-empty' },
                    emptyText,
                    searching
                      ? h('button', { type: 'button', className: 'dsh-notes-btn', onClick: () => setQuery('') }, t('clearSearch'))
                      : null,
                  )
                  : null,
                weekGroups === null
                  ? h(React.Fragment, null,
                    open.length > 0
                      ? h(Section, { label: t('sectionOpen', { count: open.length }) },
                        open.map((note) => h(Card, {
                          key: note.id, note, today: snap.today, selected: note.id === selectedId, pinDisabled, t,
                          onToggle: (item) => run(() => store.save({ ...item, done: !item.done })),
                          onTogglePin: togglePin,
                          onSelect: setSelectedId,
                        })),
                      )
                      : null,
                    done.length > 0
                      ? h(Section, { label: t('sectionDone', { count: done.length }) },
                        done.map((note) => h(Card, {
                          key: note.id, note, today: snap.today, selected: note.id === selectedId, pinDisabled, t,
                          onToggle: (item) => run(() => store.save({ ...item, done: !item.done })),
                          onTogglePin: togglePin,
                          onSelect: setSelectedId,
                        })),
                      )
                      : null,
                  )
                  : weekGroups.map((group) => h('div', { key: group.date, className: 'dsh-notes-week-group' },
                    h('div', { className: 'dsh-notes-week-day' },
                      h('span', null, t('weekDay', { weekday: weekdayLabel(group.date, t), date: shortDate(group.date) })),
                      h('span', { className: 'dsh-notes-week-count' }, t('openCount', { open: group.open.length, done: group.done.length })),
                    ),
                    group.open.map((note) => h(Card, {
                      key: note.id, note, today: snap.today, selected: note.id === selectedId, pinDisabled, t,
                      onToggle: (item) => run(() => store.save({ ...item, done: !item.done })),
                      onTogglePin: togglePin,
                      onSelect: setSelectedId,
                    })),
                    group.done.map((note) => h(Card, {
                      key: note.id, note, today: snap.today, selected: note.id === selectedId, pinDisabled, t,
                      onToggle: (item) => run(() => store.save({ ...item, done: !item.done })),
                      onTogglePin: togglePin,
                      onSelect: setSelectedId,
                    })),
                  )),
              )
              : null,
            ),
          ),
          selected ? h('div', { className: 'dsh-notes-backdrop', onClick: () => setSelectedId(null) }) : null,
          h('aside', { className: `dsh-notes-right${selected ? ' is-open' : ''}`, 'aria-label': t('detailTitle') },
            selected
              ? h(Detail, {
                note: selected, today: snap.today, remindTime: snap.settings.remindTime, pinDisabled, t,
                onSave: (note) => run(() => store.save(note)),
                onDelete: (id) => run(async () => {
                  await store.remove(id)
                  setSelectedId(null)
                }),
                onClose: () => setSelectedId(null),
              })
              : h('div', { className: 'dsh-notes-detail-empty' }, t('detailEmpty')),
          ),
        ),
        settingsOpen
          ? h(SettingsDialog, {
            settings: snap.settings, t,
            onClose: () => setSettingsOpen(false),
            onSave: (patch) => {
              run(() => store.saveSettings(patch)).then((result) => { if (result.ok) setSettingsOpen(false) })
            },
          })
          : null,
        reportOpen
          ? h(ReportDialog, {
            date: selectedDate, t,
            onClose: () => setReportOpen(false),
          })
          : null,
        cityOpen
          ? h(CityDialog, {
            settings: snap.settings, t,
            onClose: () => setCityOpen(false),
            onSave: (patch) => {
              run(() => store.saveSettings(patch)).then((result) => { if (result.ok) setCityOpen(false) })
            },
          })
          : null,
      )
    }

    /* ───────── 样式：只用主题变量，跟随浅色/深色 ───────── */

    const PAGE_CSS = `
.dsh-notes{--n-bg:var(--dsw-alias-bg-base,#fff);--n-subtle:color-mix(in srgb,var(--dsw-alias-label-primary,#0f1115) 4%,transparent);--n-hover:var(--dsw-alias-interactive-bg-hover,rgba(38,49,72,.06));--n-active:var(--dsw-alias-interactive-bg-active,rgba(38,49,72,.1));--n-text:var(--dsw-alias-label-primary,#0f1115);--n-text2:var(--dsw-alias-label-secondary,#61666b);--n-text3:var(--dsw-alias-label-secondary,#61666b);--n-line:var(--dsw-alias-border-l2,rgba(0,0,0,.1));--n-line2:var(--dsw-alias-border-l1,rgba(0,0,0,.04));--n-brand:var(--dsw-alias-button-info-fill,#4176e6);--n-brand-soft:var(--dsw-alias-state-business-tertiary,#e4edfd);--n-on-brand:var(--dsw-alias-label-primary-foreground,#fff);--n-ring:var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4176e6));--n-warn:var(--dsw-alias-state-warn-label,#dd8629);--n-warn-soft:var(--dsw-alias-state-warn-tertiary,#fef5e7);--n-err:var(--dsw-alias-state-error-primary,#ec1313);--n-err-soft:color-mix(in srgb,var(--dsw-alias-state-error-primary,#ec1313) 10%,transparent);--n-ok:var(--dsw-alias-state-success-primary,#22c55e);--wx-sun:#f5a623;--wx-cloud:#c9d3e0;--wx-cloud-shade:#aeb9c9;--wx-moon:#f2cf6b;--wx-rain:#4176e6;--wx-snow:#9dbbf5;--n-ok-strong:color-mix(in srgb,var(--dsw-alias-state-success-primary,#22c55e) 78%,#000);--n-ok-soft:var(--dsw-alias-state-success-tertiary,#e6faed);container-type:inline-size;position:relative;display:flex;flex-direction:column;height:100%;min-height:0;min-width:0;background:var(--n-bg);color:var(--n-text);font-size:14px;line-height:20px}
.dsh-notes *{box-sizing:border-box}
.dsh-notes button{font:inherit;color:inherit;cursor:pointer}
.dsh-notes-topbar{display:flex;align-items:center;gap:12px;height:56px;flex:none;padding:0 20px;border-bottom:1px solid var(--n-line2)}
.dsh-notes-topbar h1{margin:0;font-size:18px;line-height:24px;font-weight:600;white-space:nowrap}
.dsh-notes-subtitle{color:var(--n-text3);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsh-notes-spacer{flex:1;min-width:0}
.dsh-notes-search{display:flex;align-items:center;gap:8px;width:220px;height:32px;padding:0 6px 0 10px;border:1px solid var(--n-line);border-radius:8px;background:var(--n-subtle);color:var(--n-text3)}
.dsh-notes-search input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:var(--n-text);font:inherit;font-size:13px}
.dsh-notes-search input::-webkit-search-cancel-button{display:none}
.dsh-notes-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:32px;padding:0 12px;border:1px solid var(--n-line);border-radius:8px;background:var(--n-bg);color:var(--n-text);font-size:13px;font-weight:500;white-space:nowrap}
.dsh-notes-btn:hover{background:var(--n-hover)}
.dsh-notes-btn:disabled{opacity:.6;cursor:default}
.dsh-notes-btn.is-primary{background:var(--n-brand);border-color:transparent;color:var(--n-on-brand)}
.dsh-notes-btn.is-ghost{border-color:transparent;background:transparent;color:var(--n-text2)}
.dsh-notes-btn.is-danger{border-color:transparent;background:transparent;color:var(--n-err)}
.dsh-notes-btn.is-danger:hover{background:var(--n-err-soft)}
.dsh-notes-icon-btn{display:inline-flex;align-items:center;justify-content:center;flex:none;width:24px;height:24px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--n-text3)}
.dsh-notes-icon-btn:hover{background:var(--n-hover);color:var(--n-text)}
.dsh-notes-link{border:0;padding:0;background:transparent;color:var(--n-text2);font-size:12px;white-space:nowrap;text-decoration:underline}
.dsh-notes-error{flex:none;padding:8px 20px;background:var(--n-err-soft);color:var(--n-err);font-size:13px}
.dsh-notes-error.is-empty{display:none}
.dsh-notes-columns{flex:1;min-height:0;display:grid;grid-template-columns:248px minmax(0,1fr) 340px}
.dsh-notes-left{display:flex;flex-direction:column;gap:16px;padding:16px 12px;border-right:1px solid var(--n-line2);overflow:auto}
.dsh-notes-cal-head{display:flex;align-items:center;justify-content:space-between;padding:0 6px;font-weight:600}
.dsh-notes-cal-arrows{display:flex;gap:4px}
.dsh-notes-cal-arrows button{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--n-text3)}
.dsh-notes-cal-arrows button:hover{background:var(--n-hover);color:var(--n-text)}
.dsh-notes-cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:2px 0;margin-top:8px;text-align:center}
.dsh-notes-cal-wd{height:24px;font-size:12px;line-height:24px;color:var(--n-text3)}
.dsh-notes-cal-day{display:flex;flex-direction:column;align-items:center;justify-content:center;height:34px;padding:0;border:0;border-radius:8px;background:transparent;font-size:13px;line-height:16px;color:var(--n-text)}
.dsh-notes-cal-day:hover{background:var(--n-hover)}
.dsh-notes-cal-day.is-out{color:var(--n-text3)}
.dsh-notes-cal-day.is-today{font-weight:700}
.dsh-notes-cal-day.is-selected{background:var(--n-text);color:var(--n-bg);font-weight:600}
.dsh-notes-cal-marks{display:flex;gap:3px;height:4px;margin-top:2px}
.dsh-notes-cal-marks i{width:4px;height:4px;border-radius:50%;background:var(--n-text3)}
.dsh-notes-cal-marks i.is-due{background:var(--dsw-alias-state-warn-primary,#f59e0b)}
.dsh-notes-cal-day.is-selected .dsh-notes-cal-marks i{background:var(--n-bg)}
.dsh-notes-legend{display:flex;gap:14px;padding:8px 6px 0;font-size:12px;color:var(--n-text3)}
.dsh-notes-legend span{display:inline-flex;align-items:center;gap:5px}
.dsh-notes-legend i{width:4px;height:4px;border-radius:50%;background:var(--n-text3)}
.dsh-notes-legend i.is-due{background:var(--dsw-alias-state-warn-primary,#f59e0b)}
.dsh-notes-views{display:flex;flex-direction:column;gap:2px}
.dsh-notes-views-title{padding:0 6px 4px;font-size:12px;color:var(--n-text3)}
.dsh-notes-view{display:flex;align-items:center;gap:10px;height:34px;padding:0 10px;border:0;border-radius:8px;background:transparent;color:var(--n-text2);font-size:13px;text-align:left}
.dsh-notes-view:hover{background:var(--n-hover)}
.dsh-notes-view.is-active{background:var(--n-active);color:var(--n-text);font-weight:500}
.dsh-notes-view-count{margin-left:auto;font-size:12px;color:var(--n-text3)}
.dsh-notes-view-count.is-warn{color:var(--n-warn);font-weight:600}
.dsh-notes-view-count.is-err{color:var(--n-err);font-weight:600}
.dsh-notes-compact{display:none}
.dsh-notes-compact-views{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px}
.dsh-notes-compact-views .dsh-notes-chip{flex:none;height:26px;padding:0 10px}
.dsh-notes-chip.is-active{background:var(--n-active);color:var(--n-text);font-weight:600}
.dsh-notes-compact-date{display:flex;align-items:center;gap:6px;margin-top:8px;font-size:13px}
.dsh-notes-center{min-width:0;display:flex;flex-direction:column}
.dsh-notes-center-body{flex:1;min-height:0;overflow:auto;padding:14px 24px 24px}
.dsh-notes-pinned{flex:none;max-height:38%;overflow:auto;margin:14px 24px 0;border:1px solid var(--n-line);border-radius:12px;background:color-mix(in srgb,var(--n-brand) 5%,var(--n-bg))}
.dsh-notes-pinned-head{display:flex;align-items:center;gap:6px;padding:8px 12px 4px;font-size:12px;font-weight:600;color:var(--n-text2)}
.dsh-notes-pinned-hint{margin-left:auto;font-weight:400}
.dsh-notes-pin-row{display:flex;align-items:center;gap:10px;padding:8px 12px;cursor:pointer}
.dsh-notes-pin-row+.dsh-notes-pin-row{border-top:1px solid var(--n-line2)}
.dsh-notes-pin-row:hover{background:var(--n-hover)}
.dsh-notes-pin-row.is-selected{box-shadow:inset 3px 0 0 var(--n-brand)}
.dsh-notes-pin-title{flex:1;min-width:0;font-size:14px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsh-notes-pin-row.is-done .dsh-notes-pin-title{color:var(--n-text3);text-decoration:line-through}
.dsh-notes-pin-meta{display:flex;align-items:center;gap:10px;font-size:12px;color:var(--n-text3);white-space:nowrap}
.dsh-notes-pin-btn{display:inline-flex;align-items:center;justify-content:center;flex:none;width:26px;height:26px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--n-text3);opacity:0}
.dsh-notes-pin-btn.is-on{color:var(--n-brand);opacity:1}
.dsh-notes-pin-btn:hover{background:var(--n-hover);color:var(--n-text)}
.dsh-notes-pin-btn.is-on:hover{color:var(--n-brand)}
.dsh-notes-pin-btn:disabled{cursor:default;opacity:.35}
.dsh-notes-card:hover .dsh-notes-pin-btn,.dsh-notes-card:focus-within .dsh-notes-pin-btn,.dsh-notes-pin-btn:focus-visible{opacity:1}
.dsh-notes-pin-toggle{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 8px;border:1px solid var(--n-line);border-radius:8px;background:var(--n-bg);color:var(--n-text2);font-size:12px;font-weight:500;white-space:nowrap}
.dsh-notes-pin-toggle:hover{background:var(--n-hover)}
.dsh-notes-pin-toggle.is-on{border-color:transparent;background:var(--n-brand-soft);color:var(--n-text)}
.dsh-notes-pin-toggle:disabled{opacity:.5;cursor:default}
.dsh-notes-wx{overflow:visible}
.dsh-notes-wx .rays{transform-origin:32px 32px;animation:dsh-notes-wx-spin 28s linear infinite}
.dsh-notes-wx .cloud{animation:dsh-notes-wx-drift 5s ease-in-out infinite alternate}
.dsh-notes-wx .cloud.far{animation-duration:7s;animation-direction:alternate-reverse}
.dsh-notes-wx .drop{animation:dsh-notes-wx-fall 1.1s linear infinite}
.dsh-notes-wx .drop.d2{animation-delay:-.4s}
.dsh-notes-wx .drop.d3{animation-delay:-.75s}
.dsh-notes-wx .flake{animation:dsh-notes-wx-fall 2.2s linear infinite}
.dsh-notes-wx .flake.f2{animation-delay:-.8s}
.dsh-notes-wx .flake.f3{animation-delay:-1.5s}
.dsh-notes-wx .bolt{animation:dsh-notes-wx-flash 2.4s ease-in-out infinite}
.dsh-notes-wx .star{animation:dsh-notes-wx-twinkle 2.6s ease-in-out infinite alternate}
.dsh-notes-wx .star.s2{animation-delay:-1.3s}
@keyframes dsh-notes-wx-spin{to{transform:rotate(360deg)}}
@keyframes dsh-notes-wx-drift{from{transform:translateX(-2px)}to{transform:translateX(3px)}}
@keyframes dsh-notes-wx-fall{from{transform:translateY(-3px);opacity:0}30%{opacity:1}to{transform:translateY(9px);opacity:0}}
@keyframes dsh-notes-wx-flash{0%,70%,100%{opacity:1}78%{opacity:.25}86%{opacity:1}92%{opacity:.4}}
@keyframes dsh-notes-wx-twinkle{from{opacity:.35}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.dsh-notes-wx *{animation:none!important}}
.dsh-notes-wx-card{position:relative;flex:none;overflow:hidden;padding:12px 12px 10px;border:1px solid var(--n-line);border-radius:12px;background:linear-gradient(140deg,color-mix(in srgb,var(--wx-sun) 16%,var(--n-bg)) 0%,var(--n-bg) 62%)}
.dsh-notes-wx-card.is-cloudy,.dsh-notes-wx-card.is-fog,.dsh-notes-wx-card.is-nightPartly{background:linear-gradient(140deg,color-mix(in srgb,var(--wx-cloud) 30%,var(--n-bg)) 0%,var(--n-bg) 62%)}
.dsh-notes-wx-card.is-rain,.dsh-notes-wx-card.is-snow,.dsh-notes-wx-card.is-thunder{background:linear-gradient(140deg,color-mix(in srgb,var(--wx-rain) 16%,var(--n-bg)) 0%,var(--n-bg) 62%)}
.dsh-notes-wx-card.is-night,.dsh-notes-wx-card.is-empty{background:linear-gradient(140deg,color-mix(in srgb,var(--wx-moon) 14%,var(--n-bg)) 0%,var(--n-bg) 62%)}
.dsh-notes-wx-head{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--n-text2)}
.dsh-notes-wx-city{display:inline-flex;align-items:center;gap:4px;margin:-2px 0 -2px -6px;padding:2px 6px;border:0;border-radius:6px;background:transparent;color:var(--n-text);font-size:13px;font-weight:600}
.dsh-notes-wx-city:hover{background:var(--n-hover)}
.dsh-notes-wx-updated{margin-left:auto;white-space:nowrap}
.dsh-notes-wx-main{display:flex;align-items:center;gap:10px;margin-top:8px}
.dsh-notes-wx-temp{font-size:34px;line-height:36px;font-weight:600;letter-spacing:-1px}
.dsh-notes-wx-temp small{margin-left:1px;font-size:18px;font-weight:500}
.dsh-notes-wx-cond{font-size:13px;color:var(--n-text2)}
.dsh-notes-wx-facts{display:flex;flex-wrap:wrap;gap:2px 10px;margin-top:8px;font-size:12px;color:var(--n-text2)}
.dsh-notes-wx-hours{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:10px;padding-top:10px;border-top:1px solid var(--n-line2);text-align:center}
.dsh-notes-wx-hour{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px;color:var(--n-text2)}
.dsh-notes-wx-hour b{font-size:13px;font-weight:500;color:var(--n-text)}
.dsh-notes-wx-note{margin:10px 0 8px;font-size:13px;color:var(--n-text2)}
.dsh-notes-wx-line{display:none;align-items:center;gap:8px;width:100%;margin-bottom:10px;padding:8px 10px;border:1px solid var(--n-line);border-radius:10px;background:linear-gradient(140deg,color-mix(in srgb,var(--wx-sun) 14%,var(--n-bg)) 0%,var(--n-bg) 70%);font-size:13px;text-align:left}
.dsh-notes-wx-line.is-empty{background:var(--n-subtle);color:var(--n-text2)}
.dsh-notes-wx-line-meta{font-size:12px;color:var(--n-text2);white-space:nowrap}
.dsh-notes-wx-line-grow{flex:1}
.dsh-notes-report-tabs{display:flex;gap:6px;margin-bottom:10px}
.dsh-notes-report-meta{display:flex;justify-content:space-between;gap:10px;margin-bottom:6px;font-size:12px;color:var(--n-text2)}
.dsh-notes-report-text{width:100%;min-height:220px;padding:10px 12px;border:1px solid var(--n-line);border-radius:10px;background:var(--n-bg);color:var(--n-text);font-family:var(--dsh-font-family-code,monospace);font-size:13px;line-height:20px;resize:vertical;white-space:pre;overflow:auto}
.dsh-notes-report-text.is-empty{display:flex;align-items:center;justify-content:center;color:var(--n-text3);font-family:inherit}
.dsh-notes-modal.is-report{width:520px;max-width:calc(100% - 32px)}
.dsh-notes-city-results{margin-top:8px;border:1px solid var(--n-line);border-radius:10px;overflow:hidden}
.dsh-notes-city-result{display:flex;align-items:center;justify-content:space-between;width:100%;height:38px;padding:0 12px;border:0;background:transparent;font-size:13px;text-align:left}
.dsh-notes-city-result+.dsh-notes-city-result{border-top:1px solid var(--n-line2)}
.dsh-notes-city-result:hover,.dsh-notes-city-result.is-active{background:var(--n-hover)}
.dsh-notes-city-result small{font-size:12px;color:var(--n-text2)}
body[data-ds-dark-theme] .dsh-notes{--wx-cloud:#6f7887;--wx-cloud-shade:#59616e}
.dsh-notes-remind-bar{display:flex;align-items:flex-start;gap:10px;margin-bottom:16px;padding:10px 12px;border-radius:10px;background:var(--n-warn-soft);font-size:13px}
.dsh-notes-remind-bar svg{flex:none;margin-top:2px;color:var(--n-warn)}
.dsh-notes-remind-text{flex:1;min-width:0}
.dsh-notes-remind-text b{margin-right:8px;color:var(--n-warn);font-weight:600}
.dsh-notes-remind-items{margin-top:2px;color:var(--n-text2)}
.dsh-notes-day-head{display:flex;align-items:baseline;gap:10px;margin-bottom:12px}
.dsh-notes-day-head h2{margin:0;font-size:20px;line-height:28px;font-weight:600}
.dsh-notes-tag{padding:0 7px;border-radius:9px;background:var(--n-brand-soft);color:var(--n-text);font-size:12px;line-height:18px;font-weight:500}
.dsh-notes-stat{margin-left:auto;font-size:12px;color:var(--n-text3)}
.dsh-notes-quick{margin-bottom:16px;padding:10px 12px;border:1px solid var(--n-line);border-radius:12px}
.dsh-notes-quick-input{width:100%;height:24px;padding:0;border:0;outline:0;background:transparent;color:var(--n-text);font:inherit}
.dsh-notes-quick-input::placeholder{color:var(--n-text3)}
.dsh-notes-quick-row{display:flex;align-items:center;gap:8px;margin-top:8px}
.dsh-notes-quick-date{position:relative;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border:1px solid var(--n-line);border-radius:8px;color:var(--n-text2);font-size:12px;white-space:nowrap}
.dsh-notes-quick-date input{position:absolute;inset:0;width:100%;height:100%;padding:0;border:0;outline:0;opacity:0;cursor:pointer}
.dsh-notes-quick-hint{min-width:0;font-size:12px;color:var(--n-text3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsh-notes-quick-row .dsh-notes-quick-hint{flex:1;text-align:right}
.dsh-notes-section{margin-bottom:14px}
.dsh-notes-week-group{margin-bottom:16px}
.dsh-notes-week-day{display:flex;align-items:baseline;gap:8px;margin:0 2px 8px;font-size:12px;color:var(--n-text3)}
.dsh-notes-week-day span:first-child{font-weight:600;color:var(--n-text2)}
.dsh-notes-week-count{margin-left:auto}
.dsh-notes-section-head{display:flex;align-items:center;gap:8px;margin:0 2px 8px;font-size:12px;color:var(--n-text3)}
.dsh-notes-section-line{flex:1;height:1px;background:var(--n-line2)}
.dsh-notes-card{display:flex;gap:12px;margin-bottom:10px;padding:11px 14px 10px;border:1px solid var(--n-line);border-radius:12px;background:var(--n-bg);cursor:pointer}
.dsh-notes-card:hover{border-color:var(--n-text3)}
.dsh-notes-card.is-selected{border-color:var(--n-brand);box-shadow:0 0 0 3px var(--n-brand-soft)}
.dsh-notes-card.is-done{background:var(--n-subtle);border-color:var(--n-line2)}
.dsh-notes-check{display:flex;align-items:center;justify-content:center;flex:none;width:18px;height:18px;margin-top:1px;padding:0;border:1.5px solid var(--n-text3);border-radius:50%;background:transparent;color:var(--n-on-brand)}
.dsh-notes-check.is-square{width:16px;height:16px;margin-top:0;border-radius:4px}
.dsh-notes-check.is-on{background:var(--n-ok-strong);border-color:var(--n-ok-strong)}
.dsh-notes-card-body{flex:1;min-width:0}
.dsh-notes-card-title{display:block;width:100%;padding:0;border:0;background:transparent;color:inherit;font-size:14px;font-weight:500;line-height:20px;text-align:left;overflow-wrap:anywhere}
.dsh-notes-card.is-done .dsh-notes-card-title{color:var(--n-text3);text-decoration:line-through}
.dsh-notes-card-desc{margin-top:2px;font-size:13px;color:var(--n-text2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsh-notes-card-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin-top:7px;font-size:12px;color:var(--n-text3)}
.dsh-notes-meta{display:inline-flex;align-items:center;gap:4px;white-space:nowrap}
.dsh-notes-chip{display:inline-flex;align-items:center;gap:4px;height:20px;padding:0 7px;border:0;border-radius:10px;font-size:12px;font-weight:500;line-height:20px;white-space:nowrap}
.dsh-notes-chip.is-plain{background:var(--n-hover);color:var(--n-text2)}
button.dsh-notes-chip.is-plain:hover{background:var(--n-active)}
.dsh-notes-chip.is-warn{background:var(--n-warn-soft);color:var(--n-text)}
.dsh-notes-chip.is-err{background:var(--n-err-soft);color:var(--n-err)}
.dsh-notes-chip.is-ok{background:var(--n-ok-soft);color:var(--n-text)}
.dsh-notes-empty{display:flex;flex-direction:column;align-items:flex-start;gap:10px;padding:28px 4px;color:var(--n-text3);font-size:13px}
.dsh-notes-backdrop{display:none}
.dsh-notes-right{display:flex;flex-direction:column;min-height:0;padding:18px 20px;border-left:1px solid var(--n-line2);overflow:auto}
.dsh-notes-detail{display:flex;flex-direction:column;min-height:100%}
.dsh-notes-detail-empty{color:var(--n-text3);font-size:13px}
.dsh-notes-detail-head{display:flex;align-items:center;gap:8px;margin-bottom:14px;font-weight:600}
.dsh-notes-save-state{margin-left:auto;font-size:12px;font-weight:400;color:var(--n-text3)}
.dsh-notes-field{display:block;margin-bottom:16px}
.dsh-notes-field>label,.dsh-notes-field>span{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;font-size:12px;color:var(--n-text3)}
.dsh-notes-field-note{font-size:11px;color:var(--n-text3)}
.dsh-notes-field-hint{margin-top:8px;font-size:12px;color:var(--n-text3)}
.dsh-notes-input{width:100%;height:36px;padding:0 12px;border:1px solid var(--n-line);border-radius:10px;background:var(--n-bg);color:var(--n-text);font:inherit}
.dsh-notes-input:disabled{opacity:.6}
.dsh-notes-input:focus,.dsh-notes-quick:focus-within,.dsh-notes-search:focus-within,.dsh-notes-quick-date:focus-within{border-color:var(--n-brand);outline:var(--dsw-focus-ring-width,2px) solid var(--n-ring)}
.dsh-notes-subtasks{padding:4px 0;border:1px solid var(--n-line);border-radius:10px}
.dsh-notes-sub{display:flex;align-items:center;gap:10px;height:32px;padding:0 8px 0 12px;font-size:13px}
.dsh-notes-sub.is-done .dsh-notes-sub-text{color:var(--n-text3);text-decoration:line-through}
.dsh-notes-sub-text{flex:1;min-width:0;overflow-wrap:anywhere}
.dsh-notes-sub.is-add{color:var(--n-text3)}
.dsh-notes-sub-input{flex:1;min-width:0;height:24px;border:0;outline:0;background:transparent;color:var(--n-text);font:inherit;font-size:13px}
.dsh-notes-sub-input::placeholder{color:var(--n-text3)}
.dsh-notes-quick-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.dsh-notes-field>.dsh-notes-chip{margin-top:8px}
.dsh-notes-switch-row{display:flex;align-items:center;gap:12px}
.dsh-notes-switch-text{flex:1;font-size:13px}
.dsh-notes-switch-text small{display:block;margin-top:2px;font-size:12px;line-height:18px;color:var(--n-text3)}
.dsh-notes-switch{position:relative;flex:none;width:36px;height:20px;padding:0;border:0;border-radius:10px;background:var(--n-text3)}
.dsh-notes-switch::after{content:'';position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:var(--n-on-brand);transition:transform .15s}
.dsh-notes-switch.is-on{background:var(--n-brand)}
.dsh-notes-switch.is-on::after{transform:translateX(16px)}
.dsh-notes-next-remind{display:flex;align-items:center;gap:6px;margin-top:8px;padding:7px 10px;border-radius:8px;background:var(--n-subtle);font-size:12px;color:var(--n-text2)}
.dsh-notes-detail-foot{display:flex;gap:8px;margin-top:auto;padding-top:12px;border-top:1px solid var(--n-line2)}
.dsh-notes-detail-foot.is-confirming{flex-direction:column}
.dsh-notes-detail-foot>.dsh-notes-btn,.dsh-notes-confirm{flex:1}
.dsh-notes-detail-foot .dsh-notes-btn{width:100%;height:36px;border-radius:10px}
.dsh-notes-confirm{display:flex;gap:8px}
.dsh-notes-modal-mask{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;background:var(--dsw-alias-bg-mask-1,rgba(0,0,0,.24))}
.dsh-notes-modal{width:360px;max-width:calc(100% - 32px);padding:18px 20px;border:1px solid var(--n-line);border-radius:14px;background:var(--n-bg);box-shadow:0 12px 36px rgba(0,0,0,.2)}
.dsh-notes-modal-head{margin-bottom:14px;font-weight:600}
.dsh-notes-modal-hint{margin:0 0 16px;font-size:12px;line-height:18px;color:var(--n-text3)}
.dsh-notes-modal-error{margin:0 0 8px;font-size:12px;color:var(--n-err)}
.dsh-notes-modal-foot{display:flex;justify-content:flex-end;gap:8px}
@container (max-width:1100px){.dsh-notes-columns{grid-template-columns:220px minmax(0,1fr)}.dsh-notes-pinned{margin:12px 14px 0}.dsh-notes-center-body{padding:12px 14px 20px}.dsh-notes-wx-line{display:flex}.dsh-notes-right{position:absolute;top:56px;right:0;bottom:0;z-index:5;width:340px;max-width:100%;background:var(--n-bg);box-shadow:-8px 0 24px rgba(0,0,0,.12);display:none}.dsh-notes-right.is-open{display:flex}.dsh-notes-backdrop{display:block;position:absolute;top:56px;left:0;right:0;bottom:0;z-index:4;background:var(--dsw-alias-bg-mask-1,rgba(0,0,0,.24))}.dsh-notes-subtitle{display:none}}
@container (max-width:760px){.dsh-notes-columns{grid-template-columns:minmax(0,1fr)}.dsh-notes-left{display:none}.dsh-notes-compact{display:block;margin-bottom:12px}.dsh-notes-search{width:140px}.dsh-notes-quick-hint{display:none}.dsh-notes-btn-text{display:none}.dsh-notes-topbar{padding:0 12px;gap:8px}.dsh-notes-center{padding:14px 14px 20px}}
@media (pointer:coarse){.dsh-notes input{font-size:16px}}
`

    const ENTRY_CSS = `
.dsh-notes-entry{position:relative;display:inline-flex;align-items:center;justify-content:center}
.dsh-notes-badge{position:absolute;top:-6px;right:-8px;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:var(--dsw-alias-state-error-primary,#ec1313);color:#fff;font-size:10px;line-height:16px;font-weight:600;text-align:center}
`

    const TOAST_CSS = `
.dsh-notes-toast{position:absolute;top:var(--dsh-frame-overlay-top,20px);right:16px;pointer-events:auto;width:360px;max-width:calc(100% - 32px);padding:14px 16px 12px;border-radius:14px;background:var(--dsw-alias-toast-bg,#353638);color:var(--dsw-alias-toast-label,#fff);box-shadow:0 8px 28px rgba(0,0,0,.28);font-size:14px;line-height:20px}
.dsh-notes-toast *{box-sizing:border-box}
.dsh-notes-toast button{font:inherit;cursor:pointer}
.dsh-notes-toast-head{display:flex;align-items:center;gap:8px;font-size:13px;color:rgba(255,255,255,.7)}
.dsh-notes-toast-head svg{color:var(--dsw-alias-state-warn-primary,#f59e0b)}
.dsh-notes-toast-time{margin-left:auto}
.dsh-notes-toast-close{display:inline-flex;align-items:center;justify-content:center;flex:none;width:22px;height:22px;padding:0;border:0;border-radius:6px;background:transparent;color:rgba(255,255,255,.7)}
.dsh-notes-toast-close:hover{background:rgba(255,255,255,.12);color:#fff}
.dsh-notes-toast-title{margin:6px 0 8px;font-size:15px;font-weight:600}
.dsh-notes-toast-list{margin:0;padding:0;list-style:none}
.dsh-notes-toast-list li{display:flex;align-items:center;gap:8px;font-size:13px;line-height:26px}
.dsh-notes-toast-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsh-notes-toast-when{margin-left:auto;font-size:12px;color:rgba(255,255,255,.65);white-space:nowrap}
.dsh-notes-toast-when.is-today{color:var(--dsw-alias-state-warn-primary,#f59e0b)}
.dsh-notes-toast-more{color:rgba(255,255,255,.6);font-size:12px}
.dsh-notes-toast-error{margin-top:8px;font-size:12px;color:var(--dsw-alias-state-error-secondary,#f25a5a)}
.dsh-notes-toast-actions{display:flex;gap:8px;margin-top:10px}
.dsh-notes-toast-btn{flex:1;height:32px;border:0;border-radius:8px;background:rgba(255,255,255,.12);color:#fff;font-size:13px;font-weight:500}
.dsh-notes-toast-btn.is-primary{background:var(--dsw-alias-toast-action,#7aaaff);color:#0f1115}
`

    /* ───────── 注册 ───────── */

    return {
      inject: ['slots', 'locale', 'layout'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'notes: dictionaries')
        const t = ctx.locale.bind(NS)
        const store = createStore()
        ctx.effect(() => store.start(), 'notes: store')
        const openPanel = () => ctx.layout.selectPanel(PANEL_ID)
        const face = { store, t, openPanel }

        ctx.effect(() => ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main', key: PANEL_ID, locale: NS, inject: () => face,
        }, NotesPage)), 'notes: page')
        ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: PANEL_ID, order: 5, label: () => t('panel'), locale: NS, inject: () => face,
        }, NotesPanelIcon)), 'notes: sidebar entry')
        ctx.effect(() => ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay', id: 'notes.reminder-toast', locale: NS, inject: () => face,
        }, ReminderToast)), 'notes: reminder toast')
      },
    }
  },
})
