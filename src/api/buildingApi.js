import { buildings, getBuildingById } from '../data/buildings'

/**
 * 数据接口层（已对接 Django + MySQL 后端）
 * ---------------------------------------------------------
 * 优先请求 /api/...（由 vite.config.js 代理到本地 Django http://127.0.0.1:8000）。
 * 若 Django 后端尚未启动，自动降级为本地 buildings.js / localStorage，
 * 保证纯前端预览时也不会白屏报错。
 */

const COMMENT_STORAGE_KEY = 'ancient_arch_comments_v1'
const FAVORITE_STORAGE_KEY = 'ancient_arch_favorites_v1'
const STAMP_STORAGE_KEY = 'ancient_arch_stamps_v1'
const VISITOR_KEY_STORAGE = 'ancient_arch_visitor_key_v1'

function getVisitorKey() {
  let key = localStorage.getItem(VISITOR_KEY_STORAGE)
  if (!key) {
    key = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
    localStorage.setItem(VISITOR_KEY_STORAGE, key)
  }
  return key
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  })
  if (response.status === 404) {
    return { notFound: true, data: null }
  }
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  return { notFound: false, data: await response.json() }
}

/** 若数据库记录暂未填写 cover，则自动补全对应的本地实景封面图 */
function enrichBuilding(item) {
  if (!item) return item
  if (item.cover) return item
  const localMatch = getBuildingById(item.id)
  return localMatch?.cover ? { ...item, cover: localMatch.cover } : item
}

/** 汇总本地缓存兜底生成首页实时概览（Django 离线时使用） */
function buildLocalSiteOverview() {
  const localStamps = readLocalStamps()
  const localFavorites = getFavoriteIds()
  let commentsMap = {}
  try {
    const raw = localStorage.getItem(COMMENT_STORAGE_KEY)
    commentsMap = raw ? JSON.parse(raw) : {}
  } catch {
    commentsMap = {}
  }

  const stampCountsByBuilding = {}
  localStamps.forEach((item) => {
    stampCountsByBuilding[item.buildingId] =
      (stampCountsByBuilding[item.buildingId] || 0) + 1
  })

  const favoriteCountsByBuilding = {}
  localFavorites.forEach((id) => {
    favoriteCountsByBuilding[id] = (favoriteCountsByBuilding[id] || 0) + 1
  })

  const commentCountsByBuilding = {}
  const recentComments = []
  Object.entries(commentsMap).forEach(([buildingId, list]) => {
    if (!Array.isArray(list)) return
    commentCountsByBuilding[buildingId] = list.length
    const match = getBuildingById(buildingId)
    list.forEach((note) => {
      recentComments.push({
        id: note.id || `${buildingId}-${Math.random()}`,
        buildingId,
        buildingName: match?.name || buildingId,
        buildingRegion: match?.region || '',
        author: note.author || '匿名访客',
        content: note.content || '',
        createdAt: note.createdAt || ''
      })
    })
  })
  recentComments.sort((a, b) => String(b.id).localeCompare(String(a.id)))

  const popularBuildings = buildings
    .map((item, idx) => {
      const stampCount = stampCountsByBuilding[item.id] || 0
      const favoriteCount = favoriteCountsByBuilding[item.id] || 0
      const commentCount = commentCountsByBuilding[item.id] || 0
      return {
        id: item.id,
        name: item.name,
        region: item.region,
        dynasty: item.dynasty,
        category: item.category,
        cover: item.cover,
        stampCount,
        favoriteCount,
        commentCount,
        heatScore: stampCount * 3 + favoriteCount * 2 + commentCount,
        sortOrder: idx
      }
    })
    .sort((a, b) => b.heatScore - a.heatScore || a.sortOrder - b.sortOrder)

  return {
    source: 'local',
    stats: {
      buildingCount: buildings.length,
      commentCount: recentComments.length,
      favoriteCount: localFavorites.length,
      totalStampsClaimed: localStamps.length,
      visitorStampCount: localStamps.length,
      visitorFavoriteCount: localFavorites.length
    },
    stampCountsByBuilding,
    favoriteCountsByBuilding,
    commentCountsByBuilding,
    recentComments: recentComments.slice(0, 6),
    popularBuildings
  }
}

/** 获取首页实时数据库概览（全站统计、印章热度、最新游历札记、热门古建榜） */
export async function fetchSiteOverview() {
  try {
    const visitorKey = getVisitorKey()
    const { data } = await requestJson(
      `/api/overview/?visitorKey=${encodeURIComponent(visitorKey)}`
    )
    if (data && data.stats) {
      return {
        ...data,
        popularBuildings: Array.isArray(data.popularBuildings)
          ? data.popularBuildings.map(enrichBuilding)
          : []
      }
    }
  } catch {
    // 后端未启动时自动降级为本地缓存汇总
  }
  return buildLocalSiteOverview()
}

/** 获取全部古建筑列表 */
export async function fetchBuildings() {
  try {
    const { data } = await requestJson('/api/buildings/')
    if (Array.isArray(data) && data.length > 0) {
      return data.map(enrichBuilding)
    }
  } catch {
    // 后端未启动时降级使用本地数据
  }
  return [...buildings]
}

/** 按 id 获取单个古建筑详情 */
export async function fetchBuildingById(id) {
  try {
    const res = await requestJson(`/api/buildings/${encodeURIComponent(id)}/`)
    if (res.notFound) return null
    if (res.data) return enrichBuilding(res.data)
  } catch {
    // 后端未启动时降级使用本地数据
  }
  return getBuildingById(id) || null
}

/** 获取某个建筑的游览留言列表 */
export async function fetchCommentsByBuildingId(buildingId) {
  try {
    const { data } = await requestJson(
      `/api/buildings/${encodeURIComponent(buildingId)}/comments/`
    )
    if (Array.isArray(data)) return data
  } catch {
    // 降级读取本地浏览器缓存
  }

  try {
    const raw = localStorage.getItem(COMMENT_STORAGE_KEY)
    const all = raw ? JSON.parse(raw) : {}
    return all[buildingId] || []
  } catch {
    return []
  }
}

/** 提交一条新的游览留言 */
export async function createComment(buildingId, { author, content }) {
  try {
    const { data } = await requestJson(
      `/api/buildings/${encodeURIComponent(buildingId)}/comments/`,
      {
        method: 'POST',
        body: JSON.stringify({
          author: author.trim() || '匿名访客',
          content: content.trim()
        })
      }
    )
    if (data) return data
  } catch {
    // 降级写入本地浏览器缓存
  }

  const raw = localStorage.getItem(COMMENT_STORAGE_KEY)
  const all = raw ? JSON.parse(raw) : {}
  const list = all[buildingId] || []
  const newItem = {
    id: Date.now().toString(),
    author: author.trim() || '匿名访客',
    content: content.trim(),
    createdAt: new Date().toLocaleString('zh-CN', { hour12: false })
  }
  all[buildingId] = [newItem, ...list]
  localStorage.setItem(COMMENT_STORAGE_KEY, JSON.stringify(all))
  return newItem
}

/** 从后端（或本地兜底）获取当前访客收藏的建筑 id 列表 */
export async function fetchFavoriteIds() {
  try {
    const visitorKey = getVisitorKey()
    const { data } = await requestJson(
      `/api/favorites/?visitorKey=${encodeURIComponent(visitorKey)}`
    )
    if (Array.isArray(data)) {
      localStorage.setItem(FAVORITE_STORAGE_KEY, JSON.stringify(data))
      return data
    }
  } catch {
    // 降级读取本地
  }
  return getFavoriteIds()
}

/** 切换收藏状态（优先写入 Django + MySQL） */
export async function toggleFavorite(buildingId) {
  try {
    const visitorKey = getVisitorKey()
    const { data } = await requestJson('/api/favorites/toggle/', {
      method: 'POST',
      body: JSON.stringify({ visitorKey, buildingId })
    })
    if (Array.isArray(data?.favoriteIds)) {
      localStorage.setItem(FAVORITE_STORAGE_KEY, JSON.stringify(data.favoriteIds))
      return data.favoriteIds
    }
  } catch {
    // 降级写入本地
  }
  return toggleFavoriteId(buildingId)
}

/** 同步读取本地收藏缓存 */
export function getFavoriteIds() {
  try {
    const raw = localStorage.getItem(FAVORITE_STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

/** 同步切换本地收藏缓存 */
export function toggleFavoriteId(buildingId) {
  const current = new Set(getFavoriteIds())
  if (current.has(buildingId)) {
    current.delete(buildingId)
  } else {
    current.add(buildingId)
  }
  const updated = Array.from(current)
  localStorage.setItem(FAVORITE_STORAGE_KEY, JSON.stringify(updated))
  return updated
}

/** 读取本地印章兜底缓存 */
function readLocalStamps() {
  try {
    const raw = localStorage.getItem(STAMP_STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

/** 获取当前访客已集齐的朱砂印章列表（优先从 Django + MySQL 读取） */
export async function fetchStamps() {
  try {
    const visitorKey = getVisitorKey()
    const { data } = await requestJson(
      `/api/stamps/?visitorKey=${encodeURIComponent(visitorKey)}`
    )
    if (Array.isArray(data)) {
      localStorage.setItem(STAMP_STORAGE_KEY, JSON.stringify(data))
      return { stamps: data, source: 'mysql' }
    }
  } catch {
    // 后端未启动或未执行新迁移时自动降级本地
  }
  return { stamps: readLocalStamps(), source: 'local' }
}

/** 通关答题后向 Django + MySQL 提交朱砂盖章记录 */
export async function claimStamp({
  buildingId,
  buildingName,
  sealTitle,
  score,
  totalQuestions
}) {
  try {
    const visitorKey = getVisitorKey()
    const { data } = await requestJson('/api/stamps/claim/', {
      method: 'POST',
      body: JSON.stringify({
        visitorKey,
        buildingId,
        sealTitle,
        score,
        totalQuestions
      })
    })
    if (data?.stamp && Array.isArray(data?.stamps)) {
      localStorage.setItem(STAMP_STORAGE_KEY, JSON.stringify(data.stamps))
      return {
        stamp: data.stamp,
        stamps: data.stamps,
        persistedToDb: true
      }
    }
  } catch {
    // 降级写入本地缓存，保证交互不断链
  }

  const existing = readLocalStamps().filter((s) => s.buildingId !== buildingId)
  const localStamp = {
    id: Date.now().toString(),
    buildingId,
    buildingName: buildingName || buildingId,
    sealTitle,
    score,
    totalQuestions,
    earnedAt: new Date().toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    })
  }
  const updated = [localStamp, ...existing]
  localStorage.setItem(STAMP_STORAGE_KEY, JSON.stringify(updated))
  return {
    stamp: localStamp,
    stamps: updated,
    persistedToDb: false
  }
}
