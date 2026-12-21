/**
 * 天气服务：定位 → 逆地理编码 → 联网天气 API。
 * 纯解析逻辑在 utils/weatherApi.js，本文件只负责 uni API 编排与缓存。
 */
import {
  DEFAULT_CITY,
  buildGeocodeUrl,
  buildReverseGeocodeUrl,
  buildWeatherUrl,
  parseGeocodeResults,
  parseReverseGeocode,
  parseWeatherResponse,
} from '@/utils/weatherApi.js'

const CACHE_KEY = 'dm:weather:cache'
const CITY_KEY = 'dm:weather:city'
const CACHE_TTL = 10 * 60 * 1000

/** 读取 10 分钟内的天气缓存；过期或损坏返回 null */
export function readCachedWeather(now = Date.now()) {
  try {
    const raw = uni.getStorageSync(CACHE_KEY)
    if (!raw || typeof raw !== 'object' || !raw.data) return null
    if (now - Number(raw.savedAt) > CACHE_TTL) return null
    return raw.data
  } catch (error) {
    console.warn('[weather] 读取缓存失败', error)
    return null
  }
}
// **把天气数据存入本地缓存**
export function writeCachedWeather(data, now = Date.now()) {
  try {
    uni.setStorageSync(CACHE_KEY, { savedAt: now, data })
  } catch (error) {
    console.warn('[weather] 写入缓存失败', error)
  }
}

/** 上次成功定位/选择的城市，用于定位失败时兜底 */
export function readSavedCity() {
  try {
    const city = uni.getStorageSync(CITY_KEY)
    return city && typeof city.latitude === 'number' ? city : null
  } catch (error) {
    console.warn('[weather] 读取城市失败', error)
    return null
  }
}

export function saveCity(city) {
  try {
    uni.setStorageSync(CITY_KEY, city)
  } catch (error) {
    console.warn('[weather] 保存城市失败', error)
  }
}

/** 网络错误 → 面向用户的中文提示，避免直接抛出 errMsg 技术信息 */
export function toReadableNetworkError(rawMessage) {
  const message = String(rawMessage ?? '')

  if (/timeout|timed out/i.test(message)) return '网络请求超时，请稍后重试'
  if (/request:fail|network|ERR_|failed to fetch/i.test(message)) return '网络连接失败，请检查网络'
  if (/HTTP 4\d\d/.test(message)) return '天气服务暂时不可用，请稍后重试'
  if (/HTTP 5\d\d/.test(message)) return '天气服务异常，请稍后重试'

  return message || '网络请求失败'
}

function request(options) {
  return new Promise((resolve, reject) => {
    uni.request({
      timeout: 12000,
      ...options,
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data)
        } else {
          reject(new Error(`请求失败（HTTP ${res.statusCode}）`))
        }
      },
      fail: (err) => reject(new Error(toReadableNetworkError(err?.errMsg))),
    })
  })
}

/** 定位：失败时归一为可展示的中文错误 */
export function getLocation() {
  return new Promise((resolve, reject) => {
    uni.getLocation({
      type: 'gcj02',
      geocode: false,
      success: (res) => resolve({ latitude: res.latitude, longitude: res.longitude }),
      fail: (err) => {
        const message = String(err?.errMsg || '')
        const denied = /auth|deny|denied|permission/i.test(message)
        const error = new Error(denied ? '定位权限被拒绝' : '定位失败')
        error.code = denied ? 'LOCATION_DENIED' : 'LOCATION_FAILED'
        reject(error)
      },
    })
  })
}

/** 逆地理编码：失败时返回空串，不阻断天气展示 */
async function resolveCityName({ latitude, longitude }) {
  try {
    const data = await request({ url: buildReverseGeocodeUrl({ latitude, longitude }) })
    return parseReverseGeocode(data)
  } catch (error) {
    console.warn('[weather] 逆地理编码失败', error)
    return ''
  }
}

/** 按经纬度获取天气（含城市名） */
export async function fetchWeatherByCoordinate({ latitude, longitude, name = '' }) {
  const payload = await request({ url: buildWeatherUrl({ latitude, longitude }) })
  const parsed = parseWeatherResponse(payload)
  if (!parsed) throw new Error('天气数据解析失败')

  const city = name || (await resolveCityName({ latitude, longitude })) || '当前位置'
  return { ...parsed, city, latitude, longitude }
}

/** 城市名搜索（定位失败时的手动兜底） */
export async function searchCities(keyword) {
  const text = String(keyword ?? '').trim()
  if (!text) return []

  const data = await request({ url: buildGeocodeUrl(text) })
  return parseGeocodeResults(data)
}

/**
 * 首页/写日记页的统一入口：
 * 优先定位 → 失败则用缓存城市或默认城市，并标记降级原因。
 */
export async function loadWeather({ force = false } = {}) {
  if (!force) {
    const cached = readCachedWeather()
    if (cached) return { ...cached, fromCache: true }
  }

  let city = null
  let degradedReason = ''

  try {
    const coordinate = await getLocation()
    city = { ...coordinate, name: '' }
  } catch (error) {
    degradedReason = error?.code === 'LOCATION_DENIED' ? '定位权限未开启' : '定位失败'
    city = readSavedCity() || { ...DEFAULT_CITY }
  }

  const weather = await fetchWeatherByCoordinate(city)
  saveCity({ name: weather.city, latitude: weather.latitude, longitude: weather.longitude })
  writeCachedWeather(weather)

  return { ...weather, degradedReason, fromCache: false }
}

/** 手动选择城市后直接查询该城市天气 */
export async function loadWeatherByCity(city) {
  const weather = await fetchWeatherByCoordinate(city)
  saveCity({ name: weather.city, latitude: weather.latitude, longitude: weather.longitude })
  writeCachedWeather(weather)
  return { ...weather, degradedReason: '', fromCache: false }
}
