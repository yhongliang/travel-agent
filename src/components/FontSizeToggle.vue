<template>
  <button class="font-toggle" @click="cycleFontSize" :title="`字体: ${fontConfig[currentSize].label}`">
    <span class="font-toggle__icon">Aa</span>
    <span class="font-toggle__label">{{ fontConfig[currentSize].label }}</span>
  </button>
</template>

<script setup>
import { useFontSize } from '@/composables/useFontSize.js'

const { currentSize, fontConfig, cycleFontSize } = useFontSize()
</script>

<style lang="scss" scoped>
.font-toggle {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 4px 10px;
  border: 1.5px solid $border-color;
  border-radius: 20px;
  background: $bg-card;
  font-family: $font-family;
  cursor: pointer;
  transition: all 0.2s;
  -webkit-tap-highlight-color: transparent;

  &:active {
    transform: scale(0.92);
    background: rgba($color-primary, 0.06);
    border-color: $color-primary;
  }

  &__icon {
    font-size: $font-size-base;
    font-weight: 700;
    color: $color-primary;
    letter-spacing: -1px;
  }

  &__label {
    font-size: $font-size-xs;
    color: $text-secondary;
    font-weight: 500;
  }
}
</style>
