<template>
  <view class="uni-tabs">
    <view class="uni-tabs-header">
      <view
        v-for="p in panes"
        :key="p.name"
        class="uni-tab"
        :class="{ active: p.name === activeValue }"
        @click="activate(p.name)"
      >
        {{ p.label }}
      </view>
    </view>

    <view class="uni-tabs-body">
      <slot />
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, provide, watch } from 'vue';

const props = defineProps({ modelValue: { type: String, default: '' } });
const emit = defineEmits(['update:modelValue']);

const activeValue = ref(props.modelValue);
watch(() => props.modelValue, v => (activeValue.value = v));
watch(activeValue, v => emit('update:modelValue', v));

const panes = reactive([]);

function registerPane(pane) {
  if (!panes.find(p => p.name === pane.name)) panes.push(pane);
  if (!activeValue.value) activeValue.value = panes[0]?.name || '';
}

function unregisterPane(name) {
  const idx = panes.findIndex(p => p.name === name);
  if (idx !== -1) panes.splice(idx, 1);
}

function activate(name) {
  activeValue.value = name;
}

provide('uniTabs_register', registerPane);
provide('uniTabs_unregister', unregisterPane);
provide('uniTabs_active', activeValue);
</script>

<style>
.uni-tabs-header { display:flex; gap:0px; border-bottom:1px solid #eee ; margin-bottom:22px }
.uni-tab { flex:1; text-align:center; padding:10px 0;  background:#ffffff; color:#4b5d77 }
.uni-tab.active { border-bottom: 2px solid #5b8def ; color:#5b8def; font-weight:500 }
.uni-tabs-body { }
.uni-tabs{
  width: 100%;
  background: rgba(255, 255, 255, 0.88);
  border-radius: 22px;
  padding: 22px;
  box-shadow: 0 18px 50px rgba(41, 72, 152, 0.1);
  backdrop-filter: blur(8px);
}
</style>
