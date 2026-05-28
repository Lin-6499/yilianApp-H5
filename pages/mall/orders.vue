<template>
  <view class="container">
    <view class="header">
      <text class="title">兑换记录</text>
      <text class="refresh" @click="fetchOrders">刷新</text>
    </view>

    <scroll-view scroll-y class="order-list">
      <view v-if="loading" class="loading">加载中...</view>
      <view v-else-if="orders.length === 0" class="empty">暂无兑换记录</view>

      <view v-else class="order-item" v-for="order in orders" :key="order.id">
        <image class="order-image" :src="getThumbUrl(order.product_image) || '/static/logo.png'" mode="aspectFill"></image>
        <view class="order-info">
          <view class="order-top">
            <text class="order-name">{{ order.product_name || '未知商品' }}</text>
            <text class="order-status" :class="`status-${order.status}`">{{ getStatusLabel(order.status) }}</text>
          </view>
          <text class="order-cost">消耗 {{ order.points_cost }} 积分</text>
          <text class="order-time">下单时间：{{ formatDate(order.created_at) }}</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import config from '@/utils/config.js';
import { getThumbUrl } from '../../utils/thumbUrl';

const orders = ref([]);
const loading = ref(true);

const statusMap = {
  pending: '待处理',
  shipped: '已发货',
  completed: '已完成',
  cancelled: '已取消'
};

const getStatusLabel = (status) => statusMap[status] || '待处理';

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}:${date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()}`;
};

const fetchOrders = () => {
  loading.value = true;
  const token = uni.getStorageSync('token');

  if (!token) {
    loading.value = false;
    orders.value = [];
    return uni.showToast({ title: '请先登录', icon: 'none' });
  }

  uni.request({
    url: `${config.BASE_URL}/api/products/orders/my`,
    method: 'GET',
    header: {
      'Authorization': `Bearer ${token}`
    },
    success: (res) => {
      if (res.statusCode === 200) {
        orders.value = Array.isArray(res.data) ? res.data : [];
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

onShow(() => {
  fetchOrders();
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

.refresh {
  font-size: 14px;
  color: #007AFF;
}

.order-list {
  height: calc(100vh - 80px);
}

.order-item {
  display: flex;
  background-color: white;
  margin-bottom: 12px;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 2px 5px rgba(0,0,0,0.05);
}

.order-image {
  width: 110px;
  height: 110px;
  background-color: #eee;
  flex-shrink: 0;
}

.order-info {
  flex: 1;
  padding: 12px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
}

.order-top {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: center;
}

.order-name {
  font-size: 15px;
  font-weight: bold;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.order-status {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 999px;
  flex-shrink: 0;
}

.status-pending {
  color: #ff9800;
  background: #fff3e0;
}

.status-shipped {
  color: #2196f3;
  background: #e3f2fd;
}

.status-completed {
  color: #4caf50;
  background: #e8f5e9;
}

.status-cancelled {
  color: #9e9e9e;
  background: #f5f5f5;
}

.order-cost {
  font-size: 14px;
  color: #ff9800;
  font-weight: bold;
}

.order-time {
  font-size: 12px;
  color: #999;
}

.loading, .empty {
  text-align: center;
  padding: 20px;
  color: #999;
}
</style>