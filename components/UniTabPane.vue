
<template>
  <view v-if="isActive" class="uni-tab-pane">
    <slot />
  </view>
</template>

<script setup>
import { inject, onMounted, onBeforeUnmount, computed } from 'vue';

const props = defineProps({
  name: { type: String, required: true },
  label: { type: String, required: true },
  parentActive: { type: String, required: false }
});

const register = inject('uniTabs_register', null);
const unregister = inject('uniTabs_unregister', null);
const injectedActive = inject('uniTabs_active', null);

onMounted(() => register && register({ name: props.name, label: props.label }));
onBeforeUnmount(() => unregister && unregister(props.name));

const isActive = computed(() => {
  if (injectedActive && injectedActive.value !== undefined) return injectedActive.value === props.name;
  return props.parentActive === props.name;
});
</script>

<style>
.uni-tab-pane { }
</style>
