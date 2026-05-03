<template>
  <div class="page detail-page" v-if="plan">
    <!-- 顶部导航 -->
    <div class="detail-nav">
      <button class="btn btn--ghost back-btn" @click="goBack">
        <span class="back-arrow">←</span> 方案列表
      </button>
      <div class="detail-nav__actions">
        <button class="btn btn--ghost action-btn" @click="handleFavorite">
          {{ isFav ? '❤️' : '🤍' }}
        </button>
        <button class="btn btn--ghost action-btn" @click="handleShare">
          📤
        </button>
      </div>
    </div>

    <!-- 方案标题 -->
    <div class="detail-header">
      <div class="detail-header__badge" :class="badgeClass">{{ badgeText }}</div>
      <h2 class="detail-header__title">{{ plan.title }}</h2>
      <p class="detail-header__subtitle">{{ plan.subtitle }}</p>
    </div>

    <!-- 概览卡片 -->
    <div class="card overview-card">
      <div class="overview-row">
        <div class="overview-item">
          <span class="overview-item__icon">📅</span>
          <span class="overview-item__label">{{ plan.days?.length || 0 }} 天行程</span>
        </div>
        <div class="overview-item">
          <span class="overview-item__icon">💰</span>
          <span class="overview-item__label">{{ plan.budget?.total || '' }}</span>
        </div>
        <div class="overview-item">
          <span class="overview-item__icon">{{ store.budgetLabel.includes('经济') ? '💡' : store.budgetLabel.includes('轻奢') ? '👑' : '⭐' }}</span>
          <span class="overview-item__label">{{ store.budgetLabel }}</span>
        </div>
      </div>
    </div>

    <!-- 每日行程 -->
    <section class="section">
      <h3 class="section__title">📋 每日行程</h3>
      <DayTimeline :days="plan.days || []" />
    </section>

    <!-- 交通建议 -->
    <section class="section" v-if="plan.transport">
      <h3 class="section__title">🚄 交通出行</h3>
      <div class="card info-card">
        <div class="info-item" v-if="plan.transport.to">
          <span class="info-item__label">到达交通</span>
          <span class="info-item__value">{{ plan.transport.to }}</span>
        </div>
        <div class="info-item" v-if="plan.transport.local">
          <span class="info-item__label">本地交通</span>
          <span class="info-item__value">{{ plan.transport.local }}</span>
        </div>
      </div>
    </section>

    <!-- 美食推荐 -->
    <section class="section" v-if="plan.food">
      <h3 class="section__title">🍜 美食推荐</h3>
      <div class="card info-card">
        <div class="food-item" v-for="item in plan.food" :key="item.meal">
          <span class="food-item__meal">{{ item.meal }}</span>
          <div class="food-item__items">
            <span class="food-tag" v-for="f in item.items" :key="f">{{ f }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 住宿建议 -->
    <section class="section" v-if="plan.hotel">
      <h3 class="section__title">🏨 住宿建议</h3>
      <div class="card info-card">
        <div class="info-item">
          <span class="info-item__label">推荐区域</span>
          <span class="info-item__value">{{ plan.hotel.area }}</span>
        </div>
        <div class="info-item">
          <span class="info-item__label">推荐理由</span>
          <span class="info-item__value">{{ plan.hotel.reason }}</span>
        </div>
        <div class="info-item">
          <span class="info-item__label">价格范围</span>
          <span class="info-item__value price">{{ plan.hotel.range }}</span>
        </div>
      </div>
    </section>

    <!-- 注意事项 -->
    <section class="section" v-if="plan.tips">
      <h3 class="section__title">💡 出行贴士</h3>
      <div class="card tips-card">
        <div class="tip-item" v-for="(tip, idx) in plan.tips" :key="idx">
          <span class="tip-item__num">{{ idx + 1 }}</span>
          <span class="tip-item__text">{{ tip }}</span>
        </div>
      </div>
    </section>

    <!-- 底部操作 -->
    <div class="detail-footer">
      <button class="btn btn--primary btn--block " @click="handleRegenerate">
        🔄 重新生成
      </button>
      <button class="btn btn--secondary btn--block  share-btn" @click="handleShare">
        📤 分享给朋友
      </button>
    </div>

    <!-- 分享提示 -->
    <transition name="slide-up">
      <div class="toast" v-if="showToast">{{ toastMsg }}</div>
    </transition>
  </div>

  <!-- 未找到方案 -->
  <div class="page detail-page" v-else>
    <div class="empty-state">
      <p>😕 未找到该方案</p>
      <button class="btn btn--primary" @click="goBack">返回</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTravelStore } from '@/stores/travel.js'
import { copyPlanText } from '@/utils/share.js'
import DayTimeline from '@/components/DayTimeline.vue'

const route = useRoute()
const router = useRouter()
const store = useTravelStore()

const showToast = ref(false)
const toastMsg = ref('')

const planIndex = computed(() => parseInt(route.params.planIndex) || 0)
const plan = computed(() => store.plans[planIndex.value])
const isFav = computed(() => store.isFavorite(plan.value))

const typeConfig = {
  classic: { text: '经典必游', class: 'badge--classic' },
  deep: { text: '深度慢游', class: 'badge--deep' },
  budget: { text: '高性价比', class: 'badge--budget' }
}

const badgeText = computed(() => typeConfig[plan.value?.type]?.text || '经典必游')
const badgeClass = computed(() => typeConfig[plan.value?.type]?.class || 'badge--classic')

function goBack() {
  router.push('/plans')
}

function handleFavorite() {
  store.toggleFavorite(plan.value)
  showToastMsg(isFav.value ? '已取消收藏' : '已加入收藏')
}

function handleShare() {
  const ok = copyPlanText(plan.value)
  showToastMsg(ok ? '已复制攻略文本' : '复制失败，请长按手动复制')
}

async function handleRegenerate() {
  store.resetInput()
  router.push('/')
}

function showToastMsg(msg) {
  toastMsg.value = msg
  showToast.value = true
  setTimeout(() => { showToast.value = false }, 2000)
}
</script>

<style lang="scss" scoped>
.detail-page {
  padding-bottom: 170px;
}

.detail-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: $spacing-sm;

  .back-btn {
    font-size: $font-size-sm;
    padding: $spacing-xs $spacing-sm;
  }

  &__actions {
    display: flex;
    gap: $spacing-xs;

    .action-btn {
      font-size: 24px;
      padding: $spacing-xs;
    }
  }
}

.detail-header {
  margin-bottom: $spacing-lg;

  &__badge {
    display: inline-block;
    padding: 4px 14px;
    border-radius: 14px;
    font-size: $font-size-xs;
    font-weight: 600;
    margin-bottom: $spacing-sm;
  }

  &__title {
    font-size: $font-size-xl;
    font-weight: 700;
    color: $text-primary;
    margin-bottom: 6px;
  }

  &__subtitle {
    font-size: $font-size-sm;
    color: $text-secondary;
    line-height: 1.6;
  }
}

.badge--classic { background: rgba($color-primary, 0.1); color: $color-primary; }
.badge--deep { background: rgba($color-secondary, 0.1); color: #00A89C; }
.badge--budget { background: rgba($color-accent, 0.2); color: #D4A017; }

.overview-card {
  margin-bottom: $spacing-lg;

  .overview-row {
    display: flex;
    justify-content: space-around;

    .overview-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;

      &__icon {
        font-size: 28px;
      }

      &__label {
        font-size: $font-size-xs;
        color: $text-secondary;
        font-weight: 500;
      }
    }
  }
}

.section {
  margin-bottom: $spacing-lg;

  &__title {
    font-size: $font-size-lg;
    font-weight: 700;
    color: $text-primary;
    margin-bottom: $spacing-sm;
  }
}

.info-card {
  padding: $spacing-md;

  .info-item {
    display: flex;
    justify-content: space-between;
    padding: $spacing-sm 0;
    border-bottom: 1px solid $border-color;
    gap: $spacing-sm;

    &:last-child {
      border-bottom: none;
    }

    &__label {
      font-size: $font-size-xs;
      color: $text-hint;
      flex-shrink: 0;
    }

    &__value {
      font-size: $font-size-xs;
      color: $text-primary;
      text-align: right;
      line-height: 1.5;

      &.price {
        color: $color-primary;
        font-weight: 600;
      }
    }
  }

  .food-item {
    padding: $spacing-sm 0;
    border-bottom: 1px solid $border-color;

    &:last-child {
      border-bottom: none;
    }

    &__meal {
      font-size: $font-size-xs;
      font-weight: 600;
      color: $text-primary;
      margin-bottom: 6px;
      display: block;
    }

    &__items {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .food-tag {
      padding: 4px 10px;
      border-radius: 8px;
      font-size: $font-size-xs;
      background: rgba($color-accent, 0.15);
      color: $text-primary;
    }
  }
}

.tips-card {
  padding: $spacing-md;

  .tip-item {
    display: flex;
    gap: $spacing-sm;
    padding: $spacing-sm 0;
    border-bottom: 1px solid $border-color;

    &:last-child {
      border-bottom: none;
    }

    &__num {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: $color-primary;
      color: #fff;
      font-size: $font-size-xs;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    &__text {
      font-size: $font-size-xs;
      color: $text-primary;
      line-height: 1.7;
    }
  }
}

.detail-footer {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 480px;
  background: $bg-page;
  padding: $spacing-sm;
  padding-bottom: calc($spacing-sm + $safe-bottom);
  display: flex;
  flex-direction: column;
  gap: $spacing-xs;
  z-index: 100;

  .btn {
    padding: $spacing-sm $spacing-md;
    font-size: $font-size-sm;
    border-radius: $border-radius;
  }

  .share-btn {
    border-color: $color-secondary;
    color: $color-secondary;
  }
}

.toast {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.8);
  color: #fff;
  padding: $spacing-sm $spacing-lg;
  border-radius: $border-radius-lg;
  font-size: $font-size-sm;
  z-index: 2000;
  pointer-events: none;
}

.empty-state {
  text-align: center;
  padding: $spacing-xl * 3 0;

  p {
    font-size: $font-size-base;
    color: $text-hint;
    margin-bottom: $spacing-md;
  }
}
</style>
