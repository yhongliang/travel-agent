<template>
  <transition name="fade">
    <div class="loading-overlay">
      <div class="loading-card">
        <!-- 动画图标 -->
        <div class="loading-animation">
          <div class="plane-wrapper">
            <span class="plane">✈️</span>
          </div>
          <div class="clouds">
            <span class="cloud cloud--1">☁️</span>
            <span class="cloud cloud--2">☁️</span>
            <span class="cloud cloud--3">☁️</span>
          </div>
        </div>

        <!-- 消息 -->
        <p class="loading-message">{{ message }}</p>

        <!-- 步骤进度条 -->
        <div class="loading-steps">
          <div
            v-for="(step, idx) in steps"
            :key="idx"
            class="loading-step"
            :class="{
              'loading-step--done': idx < currentStep,
              'loading-step--active': idx === currentStep
            }"
          >
            <span class="loading-step__dot">
              <span v-if="idx < currentStep">✓</span>
              <span v-else-if="idx === currentStep" class="pulse-dot"></span>
            </span>
            <span class="loading-step__text">{{ step }}</span>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
defineProps({
  message: { type: String, default: '正在加载...' },
  steps: { type: Array, default: () => [] },
  currentStep: { type: Number, default: 0 }
})
</script>

<style lang="scss" scoped>
.loading-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: $spacing-lg;
}

.loading-card {
  background: $bg-card;
  border-radius: $border-radius-lg;
  padding: $spacing-xl $spacing-lg;
  width: 100%;
  max-width: 340px;
  text-align: center;
}

.loading-animation {
  position: relative;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: $spacing-md;
}

.plane-wrapper {
  animation: planeFly 2s ease-in-out infinite;
  z-index: 2;

  .plane {
    font-size: 48px;
    display: block;
  }
}

.clouds {
  position: absolute;
  inset: 0;

  .cloud {
    position: absolute;
    font-size: 28px;
    opacity: 0.6;
    animation: cloudDrift 4s ease-in-out infinite;

    &--1 { top: 10%; left: 15%; animation-delay: 0s; }
    &--2 { top: 50%; right: 10%; animation-delay: 1.3s; font-size: 22px; }
    &--3 { bottom: 15%; left: 25%; animation-delay: 2.6s; font-size: 18px; }
  }
}

.loading-message {
  font-size: $font-size-base;
  font-weight: 600;
  color: $text-primary;
  margin-bottom: $spacing-lg;
}

.loading-steps {
  text-align: left;
}

.loading-step {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  padding: 8px 0;
  font-size: $font-size-xs;
  color: $text-hint;
  transition: color 0.3s;

  &--active {
    color: $color-primary;
    font-weight: 600;
  }

  &--done {
    color: $color-secondary;
  }

  &__dot {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    flex-shrink: 0;
    border: 2px solid $border-color;
    transition: all 0.3s;

    .loading-step--active & {
      border-color: $color-primary;
      background: rgba($color-primary, 0.1);
    }

    .loading-step--done & {
      border-color: $color-secondary;
      background: rgba($color-secondary, 0.15);
      color: $color-secondary;
    }
  }
}

.pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: $color-primary;
  animation: pulse 1.2s ease-in-out infinite;
}

@keyframes planeFly {
  0%, 100% { transform: translateY(0) rotate(-5deg); }
  50% { transform: translateY(-16px) rotate(5deg); }
}

@keyframes cloudDrift {
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(12px); }
}

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.6); }
}
</style>
