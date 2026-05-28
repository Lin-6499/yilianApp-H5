<template>
  <view class="container">
    <view class="hero-card">
      <text class="title">设置</text>
      <text class="subtitle">调整字体大小，让阅读更舒适</text>
    </view>

    <view class="section-card">
      <view class="section-header">
        <text class="section-title">字体大小</text>
        <text class="section-value">当前：{{ currentLabel }}</text>
      </view>

      <view class="option-list">
        <view
          v-for="option in fontScaleOptions"
          :key="option.value"
          class="option-item"
          :class="{ active: option.value === currentScale }"
          @click="applyScale(option.value)"
        >
          <view class="option-text">
            <text class="option-label">{{ option.label }}</text>
            <text class="option-tip">{{ option.tip }}</text>
          </view>
          <text class="option-check">{{ option.value === currentScale ? '✓' : '' }}</text>
        </view>
      </view>

      <view class="preview-card">
        <text class="preview-title">预览效果</text>
        <text class="preview-text">这是一段示例文字，调整后会即时影响整个应用的文字显示。</text>
      </view>

      <view class="actions">
        <button class="reset-btn" @click="resetScale">恢复默认</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { applyAppFontScale, FONT_SCALE_OPTIONS, getFontScaleLabel, getStoredFontScale } from '@/utils/font-scale.js'

const currentScale = ref(getStoredFontScale())

const fontScaleOptions = FONT_SCALE_OPTIONS

const currentLabel = computed(() => getFontScaleLabel(currentScale.value))

const applyScale = (value) => {
  currentScale.value = applyAppFontScale(value)
  uni.showToast({ title: `已切换为${getFontScaleLabel(currentScale.value)}`, icon: 'none' })
}

const resetScale = () => {
  applyScale(1)
}

onShow(() => {
  currentScale.value = getStoredFontScale()
})
</script>

<style scoped>
.container {
  min-height: 100vh;
  padding: 24rpx;
  background: linear-gradient(180deg, #f5f9ff 0%, #f8f8f8 100%);
}

.hero-card,
.section-card {
  background: #fff;
  border-radius: 24rpx;
  box-shadow: 0 12rpx 32rpx rgba(0, 85, 255, 0.08);
}

.hero-card {
  padding: 32rpx;
  margin-bottom: 24rpx;
}

.title {
  display: block;
  font-size: 40rpx;
  font-weight: 700;
  color: #15305b;
}

.subtitle {
  display: block;
  margin-top: 12rpx;
  font-size: 26rpx;
  color: #6d7b8f;
}

.section-card {
  padding: 28rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1f2d3d;
}

.section-value {
  font-size: 24rpx;
  color: #007aff;
}

.option-list {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.option-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx;
  border: 2rpx solid #edf1f7;
  border-radius: 20rpx;
  background: #fafcff;
}

.option-item.active {
  border-color: #007aff;
  background: rgba(0, 122, 255, 0.08);
}

.option-text {
  display: flex;
  flex-direction: column;
}

.option-label {
  font-size: 30rpx;
  font-weight: 600;
  color: #22324d;
}

.option-tip {
  margin-top: 6rpx;
  font-size: 22rpx;
  color: #7a8796;
}

.option-check {
  font-size: 34rpx;
  color: #007aff;
  font-weight: 700;
}

.preview-card {
  margin-top: 28rpx;
  padding: 24rpx;
  border-radius: 20rpx;
  background: linear-gradient(135deg, #eff6ff 0%, #ffffff 100%);
}

.preview-title {
  display: block;
  font-size: 28rpx;
  font-weight: 600;
  color: #1f2d3d;
}

.preview-text {
  display: block;
  margin-top: 12rpx;
  font-size: 28rpx;
  line-height: 1.8;
  color: #39485d;
}

.actions {
  margin-top: 28rpx;
}

.reset-btn {
  background: #f2f5fa;
  color: #34495e;
  border-radius: 999rpx;
  font-size: 28rpx;
}
</style>