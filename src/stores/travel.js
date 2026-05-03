import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useTravelStore = defineStore('travel', () => {
  // 用户输入
  const origin = ref('')
  const originCity = ref('')
  const destination = ref('')
  const days = ref(3)
  const budget = ref('comfort') // economy | comfort | luxury
  const preference = ref('') // family | couple | solo | senior

  // AI 生成结果
  const plans = ref([])
  const isGenerating = ref(false)
  const generateError = ref('')

  // 当前选中的方案
  const currentPlanIndex = ref(0)

  // 天气数据
  const weatherData = ref(null)

  // 收藏列表
  const favorites = ref(loadFavorites())

  const budgetLabel = computed(() => {
    const map = { economy: '经济实惠', comfort: '舒适品质', luxury: '轻奢享受' }
    return map[budget.value] || '舒适品质'
  })

  const budgetRange = computed(() => {
    const map = { economy: '人均 ¥1500-2500', comfort: '人均 ¥3000-5000', luxury: '人均 ¥6000+' }
    return map[budget.value] || '人均 ¥3000-5000'
  })

  const preferenceLabel = computed(() => {
    const map = { family: '亲子出游', couple: '情侣出行', solo: '独自旅行', senior: '老年休闲' }
    return map[preference.value] || ''
  })

  function setOrigin(city, fullAddress = '') {
    originCity.value = city
    origin.value = fullAddress || city
  }

  function setDestination(value) {
    destination.value = value
  }

  function setDays(value) {
    days.value = value
  }

  function setBudget(value) {
    budget.value = value
  }

  function setPreference(value) {
    preference.value = preference.value === value ? '' : value
  }

  function setPlans(data) {
    plans.value = data
  }

  function setWeather(data) {
    weatherData.value = data
  }

  function toggleFavorite(plan) {
    const index = favorites.value.findIndex(f => f.title === plan.title)
    if (index > -1) {
      favorites.value.splice(index, 1)
    } else {
      favorites.value.push({ ...plan, savedAt: Date.now() })
    }
    saveFavorites(favorites.value)
  }

  function isFavorite(plan) {
    return favorites.value.some(f => f.title === plan.title)
  }

  function loadFavorites() {
    try {
      return JSON.parse(localStorage.getItem('travel_favorites') || '[]')
    } catch {
      return []
    }
  }

  function saveFavorites(list) {
    localStorage.setItem('travel_favorites', JSON.stringify(list))
  }

  function resetInput() {
    plans.value = []
    currentPlanIndex.value = 0
    generateError.value = ''
  }

  return {
    origin, originCity, destination, days, budget, preference,
    plans, isGenerating, generateError, currentPlanIndex, weatherData, favorites,
    budgetLabel, budgetRange, preferenceLabel,
    setOrigin, setDestination, setDays, setBudget, setPreference,
    setPlans, setWeather, toggleFavorite, isFavorite, resetInput
  }
})
