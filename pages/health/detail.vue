<template>
  <view class="container">
    <view class="header">
      <text class="title">健康档案详情</text>
      <!-- Only show add button if it's my own record (which shouldn't happen here usually) or if we implement proxy-add later -->
    </view>
    
    <scroll-view scroll-y class="record-list">
      <view v-if="loading" class="loading">加载中...</view>
      <view v-else-if="records.length === 0" class="empty">暂无健康记录</view>
      
      <view v-else class="record-item" v-for="record in records" :key="record.id">
        <view class="record-header">
          <text class="record-time">{{ formatDate(record.record_date) }}</text>
        </view>
        <view class="record-body">
          <view class="data-row" v-if="record.systolic || record.diastolic">
            <text class="label">血压：</text>
            <text class="value">{{ record.systolic }}/{{ record.diastolic }} mmHg</text>
          </view>
          <view class="data-row" v-if="record.heart_rate">
            <text class="label">心率：</text>
            <text class="value">{{ record.heart_rate }} bpm</text>
          </view>
          <view class="data-row" v-if="record.blood_sugar">
            <text class="label">血糖：</text>
            <text class="value">{{ record.blood_sugar }} mmol/L</text>
          </view>
          <view class="data-row" v-if="record.temperature">
            <text class="label">体温：</text>
            <text class="value">{{ record.temperature }} ℃</text>
          </view>
          <view class="record-remark" v-if="record.remark">
            备注：{{ record.remark }}
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import config from '@/utils/config.js';

const records = ref([]);
const loading = ref(true);
const targetUserId = ref(null);

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}:${date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()}`;
};

const fetchRecords = () => {
  loading.value = true;
  const token = uni.getStorageSync('token');
  
  let url = `${config.BASE_URL}/api/health`;
  if (targetUserId.value) {
      url += `?user_id=${targetUserId.value}`;
  }
  
  uni.request({
    url: url,
    method: 'GET',
    header: {
      'Authorization': `Bearer ${token}`
    },
    success: (res) => {
      if (res.statusCode === 200) {
        records.value = res.data;
      } else {
        uni.showToast({ title: res.data.message || '获取记录失败', icon: 'none' });
      }
    },
    fail: () => {
        uni.showToast({ title: '网络请求失败', icon: 'none' });
    },
    complete: () => {
      loading.value = false;
    }
  });
};

onLoad((options) => {
    if (options.user_id) {
        targetUserId.value = options.user_id;
        fetchRecords();
    } else {
        uni.showToast({ title: '参数错误', icon: 'none' });
        setTimeout(() => uni.navigateBack(), 1500);
    }
});
</script>

<style>
.container {
  padding: 10px;
  background-color: #f8f8f8;
  min-height: 100vh;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background-color: white;
  margin-bottom: 10px;
  border-radius: 8px;
}

.title {
  font-size: 18px;
  font-weight: bold;
}

.record-list {
  height: calc(100vh - 80px);
}

.record-item {
  background-color: white;
  margin-bottom: 15px;
  padding: 15px;
  border-radius: 10px;
  box-shadow: 0 2px 5px rgba(0,0,0,0.05);
}

.record-header {
  border-bottom: 1px solid #eee;
  padding-bottom: 8px;
  margin-bottom: 8px;
}

.record-time {
  color: #666;
  font-size: 14px;
}

.data-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
  font-size: 16px;
}

.label {
  color: #333;
}

.value {
  font-weight: bold;
  color: #007AFF;
}

.record-remark {
  margin-top: 10px;
  padding-top: 5px;
  border-top: 1px dashed #eee;
  color: #888;
  font-size: 14px;
}

.loading, .empty {
  text-align: center;
  padding: 20px;
  color: #999;
}
</style>
