<template>
  <view class="container">
    <view class="form-box">
      <view class="input-group">
        <text class="label">老人手机号</text>
        <input class="input" type="number" v-model="form.phone" placeholder="请输入老人注册的手机号" />
      </view>
      
      <view class="input-group">
        <text class="label">备注名 (可选)</text>
        <input class="input" type="text" v-model="form.nickname" placeholder="例如：爷爷、外婆" />
      </view>
      
      <button class="btn-primary" @click="handleBind" :loading="loading">确认绑定</button>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue';
import config from '@/utils/config.js';

const form = reactive({
  phone: '',
  nickname: ''
});
const loading = ref(false);

const handleBind = () => {
  if (!form.phone) {
    return uni.showToast({ title: '请输入手机号', icon: 'none' });
  }

  loading.value = true;
  const token = uni.getStorageSync('token');

  uni.request({
    url: `${config.BASE_URL}/api/family/bind`,
    method: 'POST',
    header: {
      'Authorization': `Bearer ${token}`
    },
    data: form,
    success: (res) => {
      if (res.statusCode === 201) {
        uni.showToast({ title: '绑定成功' });
        setTimeout(() => {
          uni.navigateBack();
        }, 1500);
      } else {
        uni.showToast({ title: res.data.message || '绑定失败', icon: 'none' });
      }
    },
    fail: (err) => {
      uni.showToast({ title: '网络请求失败', icon: 'none' });
      console.error(err);
    },
    complete: () => {
      loading.value = false;
    }
  });
};
</script>

<style>
.container {
  padding: 20px;
  background-color: #f8f8f8;
  min-height: 100vh;
}

.form-box {
  background-color: white;
  padding: 20px;
  border-radius: 10px;
}

.input-group {
  margin-bottom: 20px;
}

.label {
  display: block;
  font-size: 16px;
  margin-bottom: 8px;
  color: #333;
}

.input {
  width: 100%;
  height: 40px;
  background-color: #f0f0f0;
  border-radius: 5px;
  padding: 0 10px;
  box-sizing: border-box;
}

.btn-primary {
  background-color: #007AFF;
  color: white;
  margin-top: 30px;
}
</style>
