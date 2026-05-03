// 本地存储工具
const STORAGE_PREFIX = 'travel_'

export function saveHistory(item) {
  const history = getHistoryList()
  const exists = history.findIndex(h => h.destination === item.destination && h.origin === item.origin)
  if (exists > -1) {
    history.splice(exists, 1)
  }
  history.unshift({ ...item, id: Date.now(), createdAt: new Date().toISOString() })
  if (history.length > 20) history.pop()
  localStorage.setItem(`${STORAGE_PREFIX}history`, JSON.stringify(history))
}

export function getHistoryList() {
  try {
    return JSON.parse(localStorage.getItem(`${STORAGE_PREFIX}history`) || '[]')
  } catch {
    return []
  }
}

export function clearHistory() {
  localStorage.removeItem(`${STORAGE_PREFIX}history`)
}

// 收藏
export function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(`${STORAGE_PREFIX}favorites`) || '[]')
  } catch {
    return []
  }
}

export function saveFavorites(list) {
  localStorage.setItem(`${STORAGE_PREFIX}favorites`, JSON.stringify(list))
}
