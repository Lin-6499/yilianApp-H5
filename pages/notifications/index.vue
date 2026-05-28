<template>
  <view class="container">
    <view class="header">
	  <text class="arrow"><uni-icons type="left" size="30" @click="uni.reLaunch({
	  	url:'/pages/index/index'
	  })"></uni-icons></text>
      <text class="title">消息中心</text>
      <text class="read-all" @click="markAllAsRead" v-if="notifications.some(n => !n.is_read)">全部已读</text>
    </view>
	<view class="header-placeholder"></view>
    <scroll-view scroll-y class="notification-list">
      <view v-if="loading" class="loading">加载中...</view>
      <view v-else-if="notifications.length === 0" class="empty">暂无消息</view>
      
      <view v-else 
        class="notification-item" 
        v-for="item in notifications" 
        :key="item.id"
        :class="{ 'unread': !item.is_read }"
        @click="markAsRead(item)"
      >
        <view class="item-header">
          <text class="item-title">{{ item.title }}</text>
          <text class="item-time">{{ formatDate(item.created_at) }}</text>
        </view>
        <view class="item-content">
          {{ item.content }}
        </view>
        <view class="item-dot" v-if="!item.is_read"></view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onShow ,onReady} from '@dcloudio/uni-app';
import config from '@/utils/config.js';


const notifications = ref([]);
const loading = ref(true);

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return `${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}:${date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()}`;
};

const fetchNotifications = () => {
  loading.value = true;
  const token = uni.getStorageSync('token');
  
  uni.request({
    url: `${config.BASE_URL}/api/notifications`,
    method: 'GET',
    header: {
      'Authorization': `Bearer ${token}`
    },
    success: (res) => {
      if (res.statusCode === 200) {
        notifications.value = res.data;
      }
    },
    complete: () => {
      loading.value = false;
    }
  });
};

const markAsRead = (item) => {
  if (item.is_read) return;
  
  const token = uni.getStorageSync('token');
  
  // Optimistic update
  item.is_read = 1;
  
  uni.request({
    url: `${config.BASE_URL}/api/notifications/${item.id}/read`,
    method: 'PUT',
    header: {
      'Authorization': `Bearer ${token}`
    }
  });
};

const markAllAsRead = () => {
  const token = uni.getStorageSync('token');
  
  // Optimistic update
  notifications.value.forEach(n => n.is_read = 1);
  
  uni.request({
    url: `${config.BASE_URL}/api/notifications/read-all`,
    method: 'PUT',
    header: {
      'Authorization': `Bearer ${token}`
    },
    success: () => {
      uni.showToast({ title: '已全部标记为已读' });
    }
  });
};

onShow(() => {
  fetchNotifications();
});
</script>

<style scoped>
.container {
  padding: 0 20px;
  background-color: #f8f8f8;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.header-placeholder {
  height: 100px; /* 根据 header 实际高度调整 */
  flex-shrink: 0;
}
.header {
  position: fixed;
  top: 0;
  right: 0;
  left: 0;
  z-index: 999;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 50px 15px 15px;
  background-color: white;
  margin-bottom: 10px;
}

.title {
  position: fixed;
  
  right: 30%;
  left: 30%;
  text-align: center;
  font-size: 20px;
  font-weight: bold;
}

.read-all {
  font-size: 18px;
  color: #007AFF;
}

.notification-list {
	flex:1
}

.notification-item {
  background-color: white;
  margin-bottom: 10px;
  padding: 15px;
  border-radius: 8px;
  position: relative;
  transition: all 0.3s;
}

.notification-item.unread {
  background-color: #fff;
  border-left: 4px solid #ff9800;
}

.item-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.item-title {
  font-weight: bold;
  font-size: 16px;
  color: #333;
}

.item-time {
  font-size: 12px;
  color: #999;
}

.item-content {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
}

.item-dot {
  position: absolute;
  top: 15px;
  right: 15px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #ff5722;
}

.loading, .empty {
  text-align: center;
  padding: 20px;
  color: #999;
}
</style>
