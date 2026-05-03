<template>
  <div class="page home-page">
    <!-- 顶部标题 -->
    <header class="home-header">
      <div class="home-header__icon">✈️</div>
      <h1 class="home-header__title">旅行规划助手</h1>
      <p class="home-header__desc">输入目的地，AI 为你定制专属旅行攻略</p>
    </header>

    <!-- 输入区域 -->
    <div class="card home-form">
      <!-- 当前位置 -->
      <div class="form-item">
        <label class="form-item__label">
          <span class="form-item__icon">📍</span> 我的位置
        </label>
        <div class="location-row">
          <input
            class="input location-input"
            v-model="store.originCity"
            placeholder="点击定位或手动输入"
            @focus="showLocationSearch = true"
          />
          <button class="btn btn--primary location-btn" @click="handleLocate">
            定位
          </button>
        </div>
      </div>

      <!-- 目的地 -->
      <div class="form-item">
        <label class="form-item__label">
          <span class="form-item__icon">🎯</span> 想去哪里
        </label>
        <input
          class="input"
          v-model="store.destination"
          placeholder="输入目的地城市，如：杭州、成都"
          @input="handleDestinationInput"
        />
        <!-- 搜索联想 -->
        <div class="search-tips" v-if="showSearchTips && searchTips.length">
          <div
            class="search-tip-item"
            v-for="(tip, idx) in searchTips"
            :key="idx"
            @click="selectTip(tip)"
          >
            <span>{{ tip.name }}</span>
            <span class="search-tip-item__addr">{{ tip.address }}</span>
          </div>
        </div>
      </div>

      <!-- 热门目的地 -->
      <div class="form-item">
        <div class="hot-tags">
          <span class="hot-tags__label">🔥 热门推荐</span>
          <span
            class="tag"
            :class="{ 'tag--active': store.destination === city }"
            v-for="city in hotCities"
            :key="city"
            @click="store.setDestination(city)"
          >{{ city }}</span>
        </div>
      </div>

      <!-- 出行天数 -->
      <div class="form-item">
        <label class="form-item__label">
          <span class="form-item__icon">📅</span> 出行天数
        </label>
        <div class="days-selector">
          <button
            v-for="d in [1, 2, 3, 4, 5, 6, 7]"
            :key="d"
            class="day-btn"
            :class="{ 'day-btn--active': store.days === d }"
            @click="store.setDays(d)"
          >
            {{ d }}天
          </button>
        </div>
      </div>

      <!-- 预算档位 -->
      <div class="form-item">
        <label class="form-item__label">
          <span class="form-item__icon">💰</span> 预算档位
        </label>
        <div class="budget-selector">
          <button
            v-for="b in budgetOptions"
            :key="b.value"
            class="budget-btn"
            :class="{ 'budget-btn--active': store.budget === b.value }"
            @click="store.setBudget(b.value)"
          >
            <span class="budget-btn__icon">{{ b.icon }}</span>
            <span class="budget-btn__label">{{ b.label }}</span>
            <span class="budget-btn__desc">{{ b.desc }}</span>
          </button>
        </div>
      </div>

      <!-- 出行偏好 -->
      <div class="form-item">
        <label class="form-item__label">
          <span class="form-item__icon">❤️</span> 出行偏好 <span class="form-item__optional">(可选)</span>
        </label>
        <div class="preference-tags">
          <span
            class="tag"
            :class="{ 'tag--active': store.preference === p.value }"
            v-for="p in preferences"
            :key="p.value"
            @click="store.setPreference(p.value)"
          >
            {{ p.icon }} {{ p.label }}
          </span>
        </div>
      </div>

      <!-- 生成按钮 -->
      <button
        class="btn btn--primary btn--block btn--lg generate-btn"
        :disabled="!canGenerate || store.isGenerating"
        @click="handleGenerate"
      >
        <template v-if="store.isGenerating">
          <span class="generate-btn__spinner"></span>
          AI 正在规划中...
        </template>
        <template v-else>
          🪄 生成攻略
        </template>
      </button>
    </div>

    <!-- 加载层 -->
    <LoadingOverlay
      v-if="store.isGenerating"
      message="AI 正在为你定制旅行方案..."
      :steps="loadingSteps"
      :currentStep="loadingCurrentStep"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useTravelStore } from '@/stores/travel.js'
import { searchPlaceTips, reverseGeocode } from '@/services/map.js'
import { generateTravelPlans } from '@/services/ai.js'
import LoadingOverlay from '@/components/LoadingOverlay.vue'

const router = useRouter()
const store = useTravelStore()

const hotCities = ['杭州', '成都', '西安', '厦门', '大理', '重庆', '三亚', '青岛']
const showLocationSearch = ref(false)
const showSearchTips = ref(false)
const searchTips = ref([])

const budgetOptions = [
  { value: 'economy', icon: '💡', label: '经济实惠', desc: '人均¥1500-2500' },
  { value: 'comfort', icon: '⭐', label: '舒适品质', desc: '人均¥3000-5000' },
  { value: 'luxury', icon: '👑', label: '轻奢享受', desc: '人均¥6000+' }
]

const preferences = [
  { value: 'family', icon: '👨‍👩‍👧', label: '亲子出游' },
  { value: 'couple', icon: '💑', label: '情侣出行' },
  { value: 'solo', icon: '🧳', label: '独自旅行' },
  { value: 'senior', icon: '🌿', label: '老年休闲' }
]

const loadingSteps = ['分析目的地信息...', '查询天气与景点...', '生成经典必游方案...', '生成深度慢游方案...', '生成高性价比方案...', '整理出行建议...']
const loadingCurrentStep = ref(0)

const canGenerate = computed(() => store.originCity && store.destination && store.days > 0)

let stepTimer = null

async function handleLocate() {
  if (!navigator.geolocation) {
    alert('您的浏览器不支持定位，请手动输入城市')
    return
  }
  try {
    const pos = await new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 })
    })
    const result = await reverseGeocode(pos.coords.longitude, pos.coords.latitude)
    store.setOrigin(result.city, result.address)
  } catch {
    alert('定位失败，请手动输入出发城市')
  }
}

let searchTimer = null
async function handleDestinationInput() {
  showSearchTips.value = true
  clearTimeout(searchTimer)
  searchTimer = setTimeout(async () => {
    if (store.destination.length < 1) {
      searchTips.value = []
      return
    }
    try {
      searchTips.value = await searchPlaceTips(store.destination, '')
    } catch {
      searchTips.value = []
    }
  }, 300)
}

function selectTip(tip) {
  store.setDestination(tip.name)
  showSearchTips.value = false
  searchTips.value = []
}

async function handleGenerate() {
  if (!canGenerate.value || store.isGenerating) return
  store.resetInput()
  store.isGenerating = true
  loadingCurrentStep.value = 0

  // 模拟加载进度
  stepTimer = setInterval(() => {
    if (loadingCurrentStep.value < loadingSteps.length - 1) {
      loadingCurrentStep.value++
    }
  }, 1800)

  try {
    const plans = await generateTravelPlans({
      origin: store.originCity,
      destination: store.destination,
      days: store.days,
      budget: store.budget,
      preference: store.preferenceLabel || ''
    }, () => {})

    clearInterval(stepTimer)
    store.setPlans(plans)
    store.isGenerating = false
    router.push('/plans')
  } catch {
    // API 不可用时使用演示数据
    const { getDemoPlans } = await import('@/services/demo.js')
    await new Promise(r => setTimeout(r, 2000))
    clearInterval(stepTimer)
    const plans = getDemoPlans(store.originCity, store.destination, store.days, store.budget)
    store.setPlans(plans)
    store.isGenerating = false
    router.push('/plans')
  }
}
</script>

<style lang="scss" scoped>
.home-page {
  padding-bottom: $spacing-xl + $spacing-xl;
}

.home-header {
  text-align: center;
  padding: $spacing-xl 0 $spacing-lg;

  &__icon {
    font-size: 56px;
    margin-bottom: $spacing-sm;
  }

  &__title {
    font-size: $font-size-xxl;
    font-weight: 700;
    color: $text-primary;
    margin-bottom: $spacing-xs;
  }

  &__desc {
    font-size: $font-size-sm;
    color: $text-secondary;
  }
}

.home-form {
  padding: $spacing-lg $spacing-md;
}

.form-item {
  margin-bottom: $spacing-lg;

  &__label {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: $font-size-sm;
    font-weight: 600;
    color: $text-primary;
    margin-bottom: $spacing-sm;
  }

  &__icon {
    font-size: \$font-size-lg;
  }

  &__optional {
    font-weight: 400;
    color: $text-hint;
    font-size: $font-size-xs;
  }
}

.location-row {
  display: flex;
  gap: $spacing-sm;
}

.location-input {
  flex: 1;
}

.location-btn {
  flex-shrink: 0;
  padding: $spacing-sm $spacing-md;
  font-size: $font-size-sm;
}

.search-tips {
  margin-top: $spacing-xs;
  background: $bg-card;
  border-radius: $border-radius;
  box-shadow: $shadow-card;
  overflow: hidden;
  max-height: 260px;
  overflow-y: auto;
}

.search-tip-item {
  display: flex;
  justify-content: space-between;
  padding: $spacing-sm $spacing-md;
  font-size: $font-size-sm;
  cursor: pointer;
  border-bottom: 1px solid $border-color;

  &:active {
    background: $bg-input;
  }

  &:last-child {
    border-bottom: none;
  }

  &__addr {
    color: $text-hint;
    font-size: $font-size-xs;
  }
}

.hot-tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $spacing-xs;

  &__label {
    font-size: $font-size-xs;
    color: $text-hint;
    margin-right: 4px;
  }
}

.days-selector {
  display: flex;
  gap: $spacing-xs;
}

.day-btn {
  flex: 1;
  padding: $spacing-sm 0;
  border: 2px solid $border-color;
  border-radius: $border-radius-sm;
  background: $bg-card;
  font-family: $font-family;
  font-size: $font-size-sm;
  font-weight: 500;
  color: $text-secondary;
  cursor: pointer;
  transition: all 0.2s;

  &:active {
    transform: scale(0.95);
  }

  &--active {
    border-color: $color-primary;
    background: rgba($color-primary, 0.08);
    color: $color-primary;
    font-weight: 700;
  }
}

.budget-selector {
  display: flex;
  gap: $spacing-xs;
}

.budget-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: $spacing-sm 0;
  border: 2px solid $border-color;
  border-radius: $border-radius-sm;
  background: $bg-card;
  font-family: $font-family;
  cursor: pointer;
  transition: all 0.2s;

  &:active {
    transform: scale(0.95);
  }

  &__icon {
    font-size: 24px;
  }

  &__label {
    font-size: $font-size-sm;
    font-weight: 600;
    color: $text-primary;
  }

  &__desc {
    font-size: $font-size-sm;
    color: $text-hint;
  }

  &--active {
    border-color: $color-primary;
    background: rgba($color-primary, 0.08);
    box-shadow: $shadow-card;

    .budget-btn__label {
      color: $color-primary;
    }
  }
}

.preference-tags {
  display: flex;
  flex-wrap: wrap;
  gap: $spacing-xs;
}

.generate-btn {
  margin-top: $spacing-lg;
  height: 56px;
  font-size: $font-size-lg;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &__spinner {
    width: 24px;
    height: 24px;
    border: 2.5px solid rgba(255, 255, 255, 0.3);
    border-top-color: #fff;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
    margin-right: $spacing-xs;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
