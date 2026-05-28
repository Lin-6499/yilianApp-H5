<template>
  <view class="tabs">
    <view class="tab" :class="{ active: current === 'account' }" @click="setMode('account')">账号登录</view>
    <view class="tab" :class="{ active: current === 'phone' }" @click="setMode('phone')">手机号登录</view>
  </view>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({ modelValue: { type: String, default: 'account' } });
const emit = defineEmits(['update:modelValue']);

const current = computed(() => props.modelValue);

function setMode(m) {
  if (m !== current.value) emit('update:modelValue', m);
}
</script>

<!-- 不在组件内重复全局样式，页面已有相同类名样式 -->
