/**
 * 天气数据：向 wttr.in 取实时天气并整理成页面需要的形状；城市搜索走 Open-Meteo 的地理编码。
 *
 * 只用 Node 内置能力和全局 `fetch`，不依赖任何 DSH 包。wttr.in 不需要密钥，
 * 请求里只带城市名或经纬度。成功的结果在内存里缓存 10 分钟，失败时退回旧缓存。
 */

const WEATHER_TTL_MS = 10 * 60 * 1000
const WEATHER_TIMEOUT_MS = 12_000
const SEARCH_TIMEOUT_MS = 8_000
const MAX_QUERY = 60

// Open-Meteo 用 WMO 代码，页面按 wttr.in 的代码选图标和文案；这里把 WMO 映射过去。
const WMO_TO_WTTR = new Map([
  [0, 113], [1, 113], [2, 116], [3, 119],
  [45, 248], [48, 248],
  [51, 176], [53, 176], [55, 176], [56, 176], [57, 176],
  [61, 176], [63, 353], [65, 356], [66, 176], [67, 176],
  [71, 179], [73, 179], [75, 179], [77, 179],
  [80, 353], [81, 353], [82, 356], [85, 365], [86, 365],
  [95, 386], [96, 389], [99, 389],
])
const COMPASS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']

/** 角度 → 十六方位。 */
export function degreesToCompass(degrees) {
  if (degrees === null || !Number.isFinite(degrees)) return ''
  const index = Math.round((((degrees % 360) + 360) % 360) / 22.5) % 16
  return COMPASS[index]
}

/** 天气服务失败；`reason` 区分没设城市、找不到城市、服务不可用。 */
export class WeatherError extends Error {
  constructor(reason, message) {
    super(message)
    this.reason = reason
  }
}

/** 清理城市名：去掉控制字符和首尾空白，并限制长度。 */
export function normalizeCity(value) {
  if (typeof value !== 'string') return ''
  const city = value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim()
  return city.length > MAX_QUERY ? city.slice(0, MAX_QUERY) : city
}

/** 校验并规范化 `纬度,经度`；不合法时返回空串。 */
export function normalizeCoords(value) {
  if (typeof value !== 'string' || value.trim() === '') return ''
  const match = /^(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/.exec(value.trim())
  if (match === null) return ''
  const latitude = Number(match[1])
  const longitude = Number(match[2])
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)
    || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return ''
  return `${latitude.toFixed(4)},${longitude.toFixed(4)}`
}

function number(value) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

/** wttr.in 的文字字段是 `[{ value }]`；经纬度等是普通字符串。两种都取出文字。 */
function text(field) {
  return Array.isArray(field) ? field[0]?.value : field
}

function pad(value) {
  return String(value).padStart(2, '0')
}

/** `06:37 AM` 形式的时刻换成当天分钟数。 */
function clockMinutes(value) {
  if (typeof value !== 'string') return null
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(value.trim())
  if (match === null) return null
  const hours = Number(match[1]) % 12 + (match[3].toUpperCase() === 'PM' ? 12 : 0)
  return hours * 60 + Number(match[2])
}

/** wttr.in 的逐时 `time`（`0`、`300` … `2100`）换成当天分钟数。 */
function slotMinutes(value) {
  const parsed = number(value)
  return parsed === null ? null : Math.round(parsed / 100) * 60
}

/**
 * 把 wttr.in 的 `format=j1` 回答整理成页面需要的形状。
 * @param raw - wttr.in 的 JSON 回答。
 * @param tzOffsetMinutes - 浏览器时区相对 UTC 的分钟数（`Date.getTimezoneOffset()`），用来推算当地当前时间。
 * @param now - 当前时刻，测试时可替换。
 * @returns 当前实况、当天最高最低、昼夜和接下来 4 个时段的预报。
 */
export function parseWeather(raw, tzOffsetMinutes, now = new Date()) {
  const current = Array.isArray(raw?.current_condition) ? raw.current_condition[0] : undefined
  const days = Array.isArray(raw?.weather) ? raw.weather : []
  const area = Array.isArray(raw?.nearest_area) ? raw.nearest_area[0] : undefined
  if (current === undefined || days.length === 0) {
    throw new WeatherError('unavailable', 'wttr.in answered without current weather')
  }
  // 当地当前时间：浏览器时区与经度推算的时区相差不大时用浏览器时区，否则用经度。
  const longitude = number(text(area?.longitude)) ?? 0
  const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes()
  const longitudeOffset = Math.round(longitude / 15) * 60
  const browserOffset = Number.isFinite(tzOffsetMinutes) ? -tzOffsetMinutes : null
  const offset = browserOffset !== null && Math.abs(browserOffset - longitudeOffset) <= 90
    ? browserOffset
    : longitudeOffset
  const localMinutes = (((utcMinutes + offset) % 1440) + 1440) % 1440

  const today = days[0]
  const astronomy = Array.isArray(today.astronomy) ? today.astronomy[0] : undefined
  const sunrise = clockMinutes(astronomy?.sunrise)
  const sunset = clockMinutes(astronomy?.sunset)
  const isDay = sunrise !== null && sunset !== null
    ? localMinutes >= sunrise && localMinutes < sunset
    : localMinutes >= 360 && localMinutes < 1080

  const upcoming = []
  days.forEach((day, dayIndex) => {
    for (const slot of Array.isArray(day.hourly) ? day.hourly : []) {
      const minutes = slotMinutes(slot.time)
      const temp = number(slot.tempC)
      const code = number(slot.weatherCode)
      if (minutes === null || temp === null || code === null) continue
      if (dayIndex * 1440 + minutes <= localMinutes) continue
      upcoming.push({ minutes: dayIndex * 1440 + minutes, temp, code })
    }
  })

  return {
    area: String(text(area?.region) ?? text(area?.areaName) ?? ''),
    fetchedAt: now.getTime(),
    isDay,
    current: {
      temp: number(current.temp_C),
      feelsLike: number(current.FeelsLikeC),
      humidity: number(current.humidity),
      code: number(current.weatherCode),
      windDir: String(current.winddir16Point ?? ''),
      windKmh: number(current.windspeedKmph),
    },
    today: { high: number(today.maxtempC), low: number(today.mintempC) },
    hourly: upcoming.slice(0, 4).map((slot) => ({
      time: `${pad(Math.floor((slot.minutes % 1440) / 60))}:00`,
      temp: slot.temp,
      code: slot.code,
    })),
  }
}

/**
 * 把 Open-Meteo 的预报回答整理成页面需要的形状。
 * @param raw - Open-Meteo 的 JSON 回答。
 * @param city - 用户设置的城市名，作为展示名。
 * @param now - 当前时刻。
 * @returns 与 wttr.in 路径同样的形状。
 */
export function parseOpenMeteo(raw, city, now = new Date()) {
  const current = isObject(raw?.current) ? raw.current : undefined
  const daily = isObject(raw?.daily) ? raw.daily : undefined
  const hourly = isObject(raw?.hourly) ? raw.hourly : undefined
  if (current === undefined || daily === undefined) {
    throw new WeatherError('unavailable', 'open-meteo answered without current weather')
  }
  const currentTime = typeof current.time === 'string' ? current.time : ''
  const localMinutes = currentTime.length >= 16
    ? Number(currentTime.slice(11, 13)) * 60 + Number(currentTime.slice(14, 16))
    : now.getHours() * 60 + now.getMinutes()
  const times = Array.isArray(hourly?.time) ? hourly.time : []
  const temps = Array.isArray(hourly?.temperature_2m) ? hourly.temperature_2m : []
  const codes = Array.isArray(hourly?.weather_code) ? hourly.weather_code : []
  const upcoming = []
  for (let index = 0; index < times.length; index++) {
    const time = String(times[index])
    const minutes = time.length >= 16 ? Number(time.slice(11, 13)) * 60 + Number(time.slice(14, 16)) : null
    const temp = number(temps[index])
    const code = number(codes[index])
    if (minutes === null || temp === null || code === null) continue
    if (time.slice(0, 10) === currentTime.slice(0, 10) && minutes <= localMinutes) continue
    upcoming.push({ time: `${time.slice(11, 16)}`, temp, code: WMO_TO_WTTR.get(code) ?? 119 })
  }
  const highs = Array.isArray(daily.temperature_2m_max) ? daily.temperature_2m_max : []
  const lows = Array.isArray(daily.temperature_2m_min) ? daily.temperature_2m_min : []
  return {
    area: city,
    fetchedAt: now.getTime(),
    isDay: current.is_day !== 0,
    current: {
      temp: number(current.temperature_2m),
      feelsLike: number(current.apparent_temperature),
      humidity: number(current.relative_humidity_2m),
      code: WMO_TO_WTTR.get(number(current.weather_code) ?? -1) ?? 119,
      windDir: degreesToCompass(number(current.wind_direction_10m)),
      windKmh: number(current.wind_speed_10m),
    },
    today: { high: number(highs[0]), low: number(lows[0]) },
    hourly: upcoming.slice(0, 4),
  }
}

function isObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * 创建天气服务。
 * @param fetchImpl - 发起请求的函数，默认用全局 `fetch`。
 * @returns `get`（取天气，带缓存）和 `search`（按名字搜城市）。
 */
export function createWeatherService(fetchImpl = globalThis.fetch) {
  const cache = new Map()
  const inflight = new Map()
  // 城市 → 经纬度的缓存：城市搜索和天气备选共用。
  const geoCache = new Map()

  async function read(url, timeout) {
    let response
    try {
      response = await fetchImpl(url, {
        headers: { accept: 'application/json', 'accept-language': 'zh-CN,zh;q=0.9' },
        signal: AbortSignal.timeout(timeout),
      })
    } catch (error) {
      throw new WeatherError('unavailable', `weather request failed: ${error && error.message ? error.message : error}`)
    }
    const text = await response.text()
    if (!response.ok || !text.trimStart().startsWith('{')) {
      const missing = /location not found|unknown location/i.test(text)
      throw new WeatherError(missing ? 'not-found' : 'unavailable',
        missing ? 'location not found' : `weather service answered ${response.status}`)
    }
    try {
      return JSON.parse(text)
    } catch {
      throw new WeatherError('unavailable', 'weather service answered with malformed JSON')
    }
  }

  /** 把城市名解析成经纬度；结果缓存十分钟。 */
  async function geocode(name) {
    const key = name.trim().toLowerCase()
    if (key === '') return ''
    const cached = geoCache.get(key)
    if (cached !== undefined && Date.now() - cached.at < WEATHER_TTL_MS) return cached.coords
    const raw = await read(
      'https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(name) + '&count=1&language=zh&format=json',
      SEARCH_TIMEOUT_MS,
    )
    const first = Array.isArray(raw.results) ? raw.results[0] : undefined
    if (first === undefined) return ''
    const coords = normalizeCoords(String(first.latitude) + ',' + String(first.longitude))
    if (coords !== '') geoCache.set(key, { at: Date.now(), coords })
    return coords
  }

  /** 用 Open-Meteo 的预报接口取天气，作为 wttr.in 不可用时的备选。 */
  async function openMeteo(coords, city) {
    const [latitude, longitude] = coords.split(',')
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + encodeURIComponent(latitude)
      + '&longitude=' + encodeURIComponent(longitude)
      + '&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,is_day'
      + '&hourly=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=2'
    const raw = await read(url, WEATHER_TIMEOUT_MS)
    return parseOpenMeteo(raw, city)
  }
  return {
    /**
     * 取一个城市的实时天气。10 分钟内直接用缓存。
     * @param request - 城市名、经纬度（优先）和浏览器时区偏移。
     * @returns 整理后的天气；`cached` 表示来自缓存，`stale` 表示取新数据失败后退回的旧缓存。
     */
    async get({ city, coords, tzOffsetMinutes }) {
      const label = normalizeCity(city)
      const query = normalizeCoords(coords) !== '' ? normalizeCoords(coords) : label
      if (query === '') throw new WeatherError('no-city', 'no city configured')
      const key = query.toLowerCase()
      const cached = cache.get(key)
      if (cached !== undefined && Date.now() - cached.fetchedAt < WEATHER_TTL_MS) {
        return { ...cached.data, city: label, cached: true }
      }
      // 经纬度只含数字、符号和一个逗号，逗号保持原样；城市名整体编码。
      const location = query === label ? encodeURIComponent(query) : query
      let pending = inflight.get(key)
      if (pending === undefined) {
        pending = read(`https://wttr.in/${location}?format=j1`, WEATHER_TIMEOUT_MS)
          .then((raw) => {
            const data = parseWeather(raw, tzOffsetMinutes)
            cache.set(key, { fetchedAt: data.fetchedAt, data })
            return data
          })
          .finally(() => { inflight.delete(key) })
        inflight.set(key, pending)
      }
      try {
        const data = await pending
        return { ...data, city: label, cached: false }
      } catch (error) {
        // wttr.in 不可用时改用 Open-Meteo：城市名先解析成经纬度。
        try {
          const point = normalizeCoords(coords) !== '' ? normalizeCoords(coords) : await geocode(label)
          if (point === '') throw error
          const data = await openMeteo(point, label)
          cache.set(key, { fetchedAt: data.fetchedAt, data })
          return { ...data, city: label, cached: false, source: 'open-meteo' }
        } catch {
          if (cached === undefined) throw error
          return { ...cached.data, city: label, cached: true, stale: true, error: error && error.message ? error.message : String(error) }
        }
      }
    },

    /**
     * 按名字搜索城市。
     * @param query - 城市名，中英文均可，至少 2 个字。
     * @returns 候选城市，带展示名和经纬度。
     */
    async search(query) {
      const name = normalizeCity(query)
      if (name.length < 2) return []
      const raw = await read(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=5&language=zh&format=json`,
        SEARCH_TIMEOUT_MS,
      )
      return (Array.isArray(raw.results) ? raw.results : []).flatMap((item) => {
        const coords = normalizeCoords(`${item.latitude},${item.longitude}`)
        return coords === '' ? [] : [{
          name: String(item.name ?? ''),
          admin1: String(item.admin1 ?? ''),
          country: String(item.country ?? ''),
          coords,
        }]
      })
    },
  }
}
