<template>
  <div class="timeline">
    <div class="timeline-item" v-for="day in days" :key="day.day">
      <!-- 日期节点头 -->
      <div class="timeline-header">
        <div class="timeline-dot">
          <span class="day-num">{{ day.day }}</span>
        </div>
        <div class="timeline-date">
          <span class="date-label">{{ day.date || `Day ${day.day}` }}</span>
          <span class="weather-info" v-if="day.weather">
            {{ day.weather.type || '' }} {{ day.weather.temp || '' }}
          </span>
        </div>
      </div>

      <!-- 活动列表 -->
      <div class="timeline-body">
        <div
          class="activity-item"
          v-for="(act, actIdx) in day.activities"
          :key="actIdx"
        >
          <div class="activity-time">{{ act.time }}</div>
          <div class="activity-content">
            <div class="activity-card">
              <h4 class="activity-title">{{ act.title }}</h4>
              <span class="activity-duration">{{ act.duration }}</span>
              <p class="activity-desc">{{ act.description }}</p>
              <div class="activity-tip" v-if="act.tip">
                <span class="tip-icon">💡</span>
                <span>{{ act.tip }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  days: { type: Array, required: true }
})
</script>

<style lang="scss" scoped>
.timeline {
  position: relative;
}

.timeline-item {
  margin-bottom: $spacing-md;

  &:last-child {
    margin-bottom: 0;
  }
}

// 日期头
.timeline-header {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  margin-bottom: $spacing-sm;
}

.timeline-dot {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, $color-primary, $color-primary-light);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  z-index: 2;

  .day-num {
    font-size: $font-size-sm;
    font-weight: 700;
    color: #fff;
  }
}

.timeline-date {
  display: flex;
  flex-direction: column;

  .date-label {
    font-size: $font-size-sm;
    font-weight: 600;
    color: $text-primary;
  }

  .weather-info {
    font-size: $font-size-xs;
    color: $text-hint;
  }
}

// 活动列表
.timeline-body {
  position: relative;
  padding-left: 20px;
  margin-left: 19px;
  border-left: 2px dashed $border-color;
}

.activity-item {
  display: flex;
  gap: $spacing-sm;
  margin-bottom: $spacing-sm;

  &:last-child {
    margin-bottom: 0;
  }
}

.activity-time {
  font-size: $font-size-xs;
  font-weight: 600;
  color: $color-primary;
  flex-shrink: 0;
  width: 48px;
  padding-top: 4px;
  margin-left: -36px;
  background: $bg-page;
  z-index: 1;
  text-align: center;
}

.activity-content {
  flex: 1;
  min-width: 0;
}

.activity-card {
  background: $bg-card;
  border-radius: $border-radius-sm;
  padding: $spacing-sm $spacing-md;
  box-shadow: $shadow-card;
  position: relative;

  // 连接线的小圆点
  &::before {
    content: '';
    position: absolute;
    left: -26px;
    top: 12px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: $color-primary-light;
  }
}

.activity-title {
  font-size: $font-size-sm;
  font-weight: 600;
  color: $text-primary;
  margin-bottom: 2px;
}

.activity-duration {
  font-size: $font-size-xs;
  color: $color-secondary;
  font-weight: 500;
}

.activity-desc {
  font-size: $font-size-xs;
  color: $text-secondary;
  line-height: 1.6;
  margin-top: 6px;
}

.activity-tip {
  display: flex;
  align-items: flex-start;
  gap: 4px;
  margin-top: 8px;
  padding: 6px 10px;
  background: rgba($color-accent, 0.2);
  border-radius: 8px;
  font-size: $font-size-xs;
  color: $text-secondary;
  line-height: 1.5;

  .tip-icon {
    flex-shrink: 0;
  }
}
</style>
