<template>
  <div class="page plans-page">
    <!-- 顶部导航 -->
    <div class="plans-nav">
      <button class="btn btn--ghost back-btn" @click="goBack">
        <span class="back-arrow">←</span> 返回修改
      </button>
    </div>

    <!-- 标题 -->
    <div class="plans-header">
      <h2 class="plans-header__title">
        🎉 为你定制了 <span class="highlight">3套</span> 旅行方案
      </h2>
      <p class="plans-header__sub">
        {{ store.originCity }} → {{ store.destination }} · {{ store.days }}天 · {{ store.budgetLabel }}
      </p>
    </div>

    <!-- 方案卡片轮播 -->
    <div class="plans-carousel" v-if="store.plans.length">
      <div
        class="carousel-track"
        ref="carouselRef"
        @touchstart="onTouchStart"
        @touchmove="onTouchMove"
        @touchend="onTouchEnd"
      >
        <div
          class="carousel-slide"
          v-for="(plan, idx) in store.plans"
          :key="idx"
          :style="{ transform: `translateX(${(idx - activeIndex) * 100}%) scale(${idx === activeIndex ? 1 : 0.92})`, zIndex: idx === activeIndex ? 10 : 1, opacity: Math.abs(idx - activeIndex) > 1 ? 0 : 1 }"
        >
          <PlanCard
            :plan="plan"
            :index="idx"
            :active="idx === activeIndex"
            @view-detail="viewDetail(idx)"
          />
        </div>
      </div>

      <!-- 指示器 -->
      <div class="carousel-dots" v-if="store.plans.length > 1">
        <span
          v-for="(_, idx) in store.plans"
          :key="idx"
          class="dot"
          :class="{ 'dot--active': idx === activeIndex }"
          @click="activeIndex = idx"
        ></span>
      </div>
    </div>

    <!-- 空状态 -->
    <div class="empty-state" v-else>
      <p>暂无方案数据</p>
      <button class="btn btn--primary" @click="goBack">返回重新生成</button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useTravelStore } from '@/stores/travel.js'
import PlanCard from '@/components/PlanCard.vue'

const router = useRouter()
const store = useTravelStore()
const activeIndex = ref(0)
const carouselRef = ref(null)

let touchStartX = 0
let touchDeltaX = 0

function goBack() {
  store.resetInput()
  router.push('/')
}

function viewDetail(idx) {
  store.currentPlanIndex = idx
  router.push(`/detail/${idx}`)
}

function onTouchStart(e) {
  touchStartX = e.touches[0].clientX
}

function onTouchMove(e) {
  touchDeltaX = e.touches[0].clientX - touchStartX
}

function onTouchEnd() {
  const threshold = 50
  if (touchDeltaX > threshold && activeIndex.value > 0) {
    activeIndex.value--
  } else if (touchDeltaX < -threshold && activeIndex.value < store.plans.length - 1) {
    activeIndex.value++
  }
  touchDeltaX = 0
}
</script>

<style lang="scss" scoped>
.plans-page {
  padding-top: $spacing-md;
}

.plans-nav {
  margin-bottom: $spacing-sm;

  .back-btn {
    font-size: $font-size-sm;
    padding: $spacing-xs $spacing-sm;

    .back-arrow {
      margin-right: 4px;
    }
  }
}

.plans-header {
  margin-bottom: $spacing-lg;

  &__title {
    font-size: $font-size-xl;
    font-weight: 700;
    color: $text-primary;
    margin-bottom: $spacing-xs;

    .highlight {
      color: $color-primary;
    }
  }

  &__sub {
    font-size: $font-size-sm;
    color: $text-secondary;
  }
}

.plans-carousel {
  position: relative;
  overflow: hidden;
}

.carousel-track {
  position: relative;
  height: 520px;
}

.carousel-slide {
  position: absolute;
  width: 100%;
  transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  padding: 0 4px;
}

.carousel-dots {
  display: flex;
  justify-content: center;
  gap: $spacing-sm;
  margin-top: $spacing-md;

  .dot {
    width: 10px;
    height: 10px;
    border-radius: 5px;
    background: $border-color;
    transition: all 0.3s;
    cursor: pointer;

    &--active {
      width: 28px;
      background: $color-primary;
    }
  }
}

.empty-state {
  text-align: center;
  padding: $spacing-xl * 2 0;

  p {
    font-size: $font-size-base;
    color: $text-hint;
    margin-bottom: $spacing-md;
  }
}
</style>
