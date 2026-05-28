<template>
  <view class="container">
    <view class="header">
      <text class="title">我的长者</text>
      <button class="btn-add" @click="goToBind">+ 添加绑定</button>
    </view>
    
    <scroll-view scroll-y class="list">
      <view v-if="loading" class="loading">加载中...</view>
      <view v-else-if="elderlyList.length === 0" class="empty">暂无绑定的长者</view>
      
      <view v-else class="elderly-item" v-for="elderly in elderlyList" :key="elderly.id">
        <image class="avatar" :src="elderly.avatar || '/static/logo.png'" mode="aspectFill"></image>
        <view class="info">
          <text class="name">{{ elderly.nickname || elderly.username }}</text>
          <text class="phone">电话: {{ elderly.phone }}</text>
          <text class="address" v-if="elderly.address">地址: {{ elderly.address }}</text>
        </view>
        <view class="actions">
          <button class="btn-action health" @click="viewHealth(elderly.id)">健康档案</button>
          <button class="btn-action task" @click="publishTask(elderly.id)">代发需求</button>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import config from '@/utils/config.js';

const elderlyList = ref([]);
const loading = ref(true);

const fetchElderly = () => {
  loading.value = true;
  const token = uni.getStorageSync('token');
  
  uni.request({
    url: `${config.BASE_URL}/api/family/elderly`,
    method: 'GET',
    header: {
      'Authorization': `Bearer ${token}`
    },
    success: (res) => {
      if (res.statusCode === 200) {
        elderlyList.value = res.data;
      }
    },
    complete: () => {
      loading.value = false;
    }
  });
};

const goToBind = () => {
  uni.navigateTo({ url: '/pages/family/bind' });
};

const viewHealth = (elderlyId) => {
  uni.navigateTo({ url: `/pages/health/detail?user_id=${elderlyId}` });
};

const publishTask = (elderlyId) => {
  uni.navigateTo({ url: `/pages/service/create?beneficiary_id=${elderlyId}` });
};

onShow(() => {
  fetchElderly();
});
</script>

<style scoped>
.container {
  padding: 10px;
  background-color: #f8f8f8;
  min-height: 100vh;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  background-color: white;
  margin-bottom: 10px;
  border-radius: 8px;
}

.title {
  font-size: 18px;
  font-weight: bold;
}

.btn-add {
  font-size: 14px;
  background-color: #007AFF;
  color: white;
  padding: 5px 15px;
  border-radius: 20px;
  margin: 0;
}

.elderly-item {
  background-color: white;
  margin-bottom: 15px;
  padding: 15px;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
}

.avatar {
  width: 50px;
  height: 50px;
  border-radius: 25px;
  margin-right: 15px;
  float: left;
}

.info {
  display: flex;
  flex-direction: column;
  margin-bottom: 10px;
  padding-left: 65px; /* Offset for avatar */
  margin-top: -50px; /* Align with avatar */
  min-height: 50px;
  justify-content: center;
}

.name {
  font-size: 16px;
  font-weight: bold;
}

.phone, .address {
  font-size: 12px;
  color: #666;
  margin-top: 2px;
}

.actions {
  display: flex;
  justify-content: flex-end;
  border-top: 1px solid #eee;
  padding-top: 10px;
  margin-top: 10px;
}

.btn-action {
  font-size: 12px;
  padding: 5px 10px;
  margin-left: 10px;
  margin-right: 0;
}

.btn-action.health {
  background-color: #4cd964;
  color: white;
}

.btn-action.task {
  background-color: #f0ad4e;
  color: white;
}
</style>
