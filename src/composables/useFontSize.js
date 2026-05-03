import { ref } from 'vue'

const FONT_CONFIG = {
  small: { label: '小', size: '14px' },
  normal: { label: '标准', size: '16px' },
  large: { label: '大', size: '18px' }
}

const KEYS = Object.keys(FONT_CONFIG)

function loadFontSize() {
  try {
    return localStorage.getItem('travel_font_size') || 'normal'
  } catch {
    return 'normal'
  }
}

const currentSize = ref(loadFontSize())

// 初始化应用
applyFontSize(currentSize.value)

function applyFontSize(key) {
  const config = FONT_CONFIG[key] || FONT_CONFIG.normal
  document.documentElement.style.fontSize = config.size
}

export function useFontSize() {
  function setFontSize(key) {
    if (!FONT_CONFIG[key]) return
    currentSize.value = key
    try {
      localStorage.setItem('travel_font_size', key)
    } catch {}
    applyFontSize(key)
  }

  function cycleFontSize() {
    const idx = KEYS.indexOf(currentSize.value)
    const next = KEYS[(idx + 1) % KEYS.length]
    setFontSize(next)
  }

  return {
    currentSize,
    fontConfig: FONT_CONFIG,
    setFontSize,
    cycleFontSize
  }
}
