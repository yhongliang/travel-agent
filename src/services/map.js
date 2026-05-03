const API_BASE = '/api'

export async function reverseGeocode(lng, lat) {
  const res = await fetch(`${API_BASE}/tools/geocode/reverse`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lng, lat })
  })
  if (!res.ok) throw new Error('定位失败，请手动输入城市')
  return res.json()
}

export async function searchPlaceTips(keywords, city = '') {
  const params = new URLSearchParams({ keywords, city })
  const res = await fetch(`${API_BASE}/tools/places/search?${params}`)
  if (!res.ok) return []
  return res.json()
}

export async function searchAttractions(city, keywords = '热门景点') {
  const params = new URLSearchParams({ city, keywords })
  const res = await fetch(`${API_BASE}/tools/attractions?${params}`)
  if (!res.ok) return []
  return res.json()
}

export async function getWeather(cityCode) {
  const params = new URLSearchParams({ city: cityCode })
  const res = await fetch(`${API_BASE}/tools/weather?${params}`)
  if (!res.ok) return null
  return res.json()
}
