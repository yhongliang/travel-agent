<template>
  <div class="plan-card" :class="{ 'plan-card--active': active }" @click="$emit('viewDetail')">
    <!-- 类型徽章 -->
    <div class="plan-card__badge" :class="badgeClass">{{ badgeText }}</div>

    <!-- 标题 -->
    <h3 class="plan-card__title">{{ plan.title }}</h3>
    <p class="plan-card__subtitle">{{ plan.subtitle }}</p>

    <!-- 亮点标签 -->
    <div class="plan-card__highlights" v-if="plan.highlights">
      <span class="highlight-tag" v-for="h in plan.highlights" :key="h">{{ h }}</span>
    </div>

    <!-- 概述 -->
    <p class="plan-card__overview" v-if="plan.overview">{{ plan.overview }}</p>

    <!-- 预算信息 -->
    <div class="plan-card__budget" v-if="plan.budget">
      <div class="budget-total">
        <span class="budget-label">预估总价</span>
        <span class="budget-value">{{ plan.budget.total }}</span>
      </div>
      <div class="budget-details">
        <div class="budget-item" v-if="plan.budget.transport">
          <span>🚄 交通</span><span>{{ plan.budget.transport }}</span>
        </div>
        <div class="budget-item" v-if="plan.budget.hotel">
          <span>🏨 住宿</span><span>{{ plan.budget.hotel }}</span>
        </div>
        <div class="budget-item" v-if="plan.budget.food">
          <span>🍜 餐饮</span><span>{{ plan.budget.food }}</span>
        </div>
        <div class="budget-item" v-if="plan.budget.tickets">
          <span>🎫 门票</span><span>{{ plan.budget.tickets }}</span>
        </div>
      </div>
    </div>

    <!-- 天数预览 -->
    <div class="plan-card__summary">
      <span>{{ plan.days?.length || 0 }} 天行程</span>
      <span class="summary-arrow">查看详情 →</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  plan: { type: Object, required: true },
  index: { type: Number, default: 0 },
  active: { type: Boolean, default: false }
})

defineEmits(['viewDetail'])

const typeConfig = {
  classic: { text: '经典必游', class: 'badge--classic' },
  deep: { text: '深度慢游', class: 'badge--deep' },
  budget: { text: '高性价比', class: 'badge--budget' }
}

const badgeText = computed(() => {
  const config = typeConfig[props.plan.type] || typeConfig.classic
  return config.text
})

const badgeClass = computed(() => {
  const config = typeConfig[props.plan.type] || typeConfig.classic
  return config.class
})
</script>

<style lang="scss" scoped>
.plan-card {
  background: $bg-card;
  border-radius: $border-radius-lg;
  padding: $spacing-lg;
  box-shadow: $shadow-card;
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;

  &--active {
    box-shadow: $shadow-card-hover;
  }

  &__badge {
    display: inline-block;
    padding: 4px 14px;
    border-radius: 14px;
    font-size: $font-size-xs;
    font-weight: 600;
    margin-bottom: $spacing-sm;
  }

  &__title {
    font-size: $font-size-lg;
    font-weight: 700;
    color: $text-primary;
    margin-bottom: 6px;
  }

  &__subtitle {
    font-size: $font-size-sm;
    color: $text-secondary;
    margin-bottom: $spacing-sm;
    line-height: 1.5;
  }

  &__highlights {
    display: flex;
    flex-wrap: wrap;
    gap: $spacing-xs;
    margin-bottom: $spacing-sm;

    .highlight-tag {
      padding: 3px 12px;
      border-radius: 12px;
      font-size: $font-size-xs;
      color: $color-primary;
      background: rgba($color-primary, 0.08);
      font-weight: 500;
    }
  }

  &__overview {
    font-size: $font-size-xs;
    color: $text-secondary;
    line-height: 1.7;
    margin-bottom: $spacing-md;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  &__budget {
    background: $bg-input;
    border-radius: $border-radius-sm;
    padding: $spacing-sm;
    margin-bottom: $spacing-md;

    .budget-total {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: $spacing-sm;
      border-bottom: 1px dashed $border-color;
      margin-bottom: $spacing-sm;

      .budget-label {
        font-size: $font-size-xs;
        color: $text-hint;
      }

      .budget-value {
        font-size: $font-size-lg;
        font-weight: 700;
        color: $color-primary;
      }
    }

    .budget-details {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;

      .budget-item {
        display: flex;
        justify-content: space-between;
        font-size: $font-size-xs;
        color: $text-secondary;
      }
    }
  }

  &__summary {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: $font-size-sm;
    color: $text-secondary;

    .summary-arrow {
      color: $color-primary;
      font-weight: 600;
    }
  }
}

// 徽章样式
.badge--classic {
  background: rgba($color-primary, 0.1);
  color: $color-primary;
}

.badge--deep {
  background: rgba($color-secondary, 0.1);
  color: #00A89C;
}

.badge--budget {
  background: rgba($color-accent, 0.2);
  color: #D4A017;
}
</style>
