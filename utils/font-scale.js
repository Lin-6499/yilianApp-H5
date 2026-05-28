const FONT_SCALE_KEY = 'fontScale'

const FONT_SCALE_OPTIONS = [
  { label: '标准', value: 1, tip: '适合大多数用户' },
  { label: '偏大', value: 1.12, tip: '看字更轻松' },
  { label: '大号', value: 1.24, tip: '适合老年用户' },
  { label: '超大', value: 1.36, tip: '最大字体显示' }
]

const normalizeFontScale = (value) => {
  const numericValue = Number(value)
  if (!Number.isFinite(numericValue) || numericValue <= 0) {
    return 1
  }

  return Math.max(0.9, Math.min(1.4, Number(numericValue.toFixed(2))))
}

const getStoredFontScale = () => normalizeFontScale(uni.getStorageSync(FONT_SCALE_KEY) || 1)

const applyAppFontScale = (value = getStoredFontScale()) => {
  const scale = normalizeFontScale(value)

  try {
    uni.setStorageSync(FONT_SCALE_KEY, scale)
  } catch (error) {
    console.warn('Failed to persist font scale', error)
  }

  if (typeof getApp === 'function') {
    try {
      const app = getApp()
      app.globalData = {
        ...(app.globalData || {}),
        fontScale: scale
      }
    } catch (error) {
      console.warn('Failed to sync font scale to app globalData', error)
    }
  }

  if (typeof document !== 'undefined' && document.documentElement && document.documentElement.style) {
    document.documentElement.style.setProperty('--app-scale', String(scale))
  }

  return scale
}

const getFontScaleLabel = (value = getStoredFontScale()) => {
  const matched = FONT_SCALE_OPTIONS.find((item) => item.value === normalizeFontScale(value))
  return matched ? matched.label : '自定义'
}

export {
  FONT_SCALE_KEY,
  FONT_SCALE_OPTIONS,
  applyAppFontScale,
  getFontScaleLabel,
  getStoredFontScale,
  normalizeFontScale
}