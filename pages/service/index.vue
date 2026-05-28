<template>
  <view class="container">
    <view class="header">
      <text class="title">互助服务大厅</text>
      <button class="btn-create" @click="goToCreate">发布需求</button>
    </view>
    <view class="header-placeholder"></view>
    <scroll-view scroll-y class="task-list">
      <view v-if="loading" class="loading">加载中...</view>
      <view v-else-if="tasks.length === 0" class="empty">暂无任务</view>
      
      <view v-else class="task-item" v-for="task in tasks" :key="task.id">
        <view class="task-header">
          <text class="task-title">{{ task.title }}</text>
          <text class="task-reward">💰 {{ task.points_reward }} 积分</text>
        </view>
        
        <view class="task-body">
          <view class="task-row">
            <text class="label">类型：</text>
            <text class="value">{{ getCategoryLabel(task.category) }}</text>
          </view>
          <view class="task-row">
            <text class="label">时间：</text>
            <text class="value">{{ formatDate(task.scheduled_time) }}</text>
          </view>
          <view class="task-row">
            <text class="label">地点：</text>
            <text class="value">{{ task.location }}</text>
          </view>
          <view class="task-desc">
            {{ task.description }}
          </view>
        </view>
        
        <view class="task-footer">
          <view class="publisher">
            <text class="publisher-name">发布人: {{ task.publisher_name }}</text>
          </view>
          <button v-if="isVolunteer" class="btn-accept" @click="acceptTask(task.id)">接单</button>
        </view>
      </view>
    </scroll-view>
  </view>
  <TabBar currentPath="/pages/service/index"/>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import config from '@/utils/config.js';

const tasks = ref([]);
const loading = ref(true);
const isVolunteer = ref(false);

const categories = {
  'cleaning': '生活照料',
  'cooking': '做饭',
  'chatting': '陪聊陪护',
  'shopping': '代买代购',
  'medical': '就医陪诊',
  'tech_support': '技术指导',
  'other': '其他'
};

const getCategoryLabel = (key) => categories[key] || '其他';

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}:${date.getMinutes()}`;
};

const fetchTasks = () => {
  loading.value = true;
  uni.request({
    url: `${config.BASE_URL}/api/tasks`,
    method: 'GET',
    success: (res) => {
      if (res.statusCode === 200) {
        tasks.value = res.data;
      } else {
        uni.showToast({ title: '获取任务失败', icon: 'none' });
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

const goToCreate = () => {
  uni.navigateTo({ url: '/pages/service/create' });
};

const acceptTask = (taskId) => {
  const token = uni.getStorageSync('token');
  if (!token) {
    return uni.showToast({ title: '请先登录', icon: 'none' });
  }

  uni.showModal({
    title: '确认接单',
    content: '确定要接受这个任务吗？',
    success: (res) => {
      if (res.confirm) {
        uni.request({
          url: `${config.BASE_URL}/api/tasks/${taskId}/accept`,
          method: 'POST',
          header: {
            'Authorization': `Bearer ${token}`
          },
          success: (res) => {
            if (res.statusCode === 200) {
              uni.showToast({ title: '接单成功' });
              fetchTasks(); // 刷新列表
            } else {
              uni.showToast({ title: res.data.message || '接单失败', icon: 'none' });
            }
          },
          fail: (err) => {
            uni.showToast({ title: '网络请求失败', icon: 'none' });
            console.error(err);
          }
        });
      }
    }
  });
};

onShow(() => {
  const user = uni.getStorageSync('user');
  if (user) {
    isVolunteer.value = user.role === 'volunteer';
  }
  fetchTasks();
});
</script>

<style scoped>
.container {
  padding: 10px;
  background-color: #f8f8f8;
  min-height: 100vh;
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

.header-placeholder {
  height: 110px; /* 根据 header 实际高度调整 */
  flex-shrink: 0;
}

.title {
  font-size: 18px;
  font-weight: bold;
}

.btn-create {
  font-size: 14px;
  background-color: #007AFF;
  color: white;
  padding: 5px 15px;
  border-radius: 20px;
  margin: 0;
}

.task-list {
  height: calc(100vh - 80px);
}

.task-item {
  background-color: white;
  margin-bottom: 15px;
  padding: 15px;
  border-radius: 10px;
  box-shadow: 0 2px 5px rgba(0,0,0,0.05);
}

.task-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
}

.task-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.task-reward {
  color: #ff9800;
  font-weight: bold;
}

.task-body {
  margin-bottom: 10px;
}

.task-row {
  margin-bottom: 5px;
  font-size: 14px;
}

.label {
  color: #666;
}

.value {
  color: #333;
}

.task-desc {
  margin-top: 8px;
  color: #666;
  font-size: 14px;
  background-color: #f9f9f9;
  padding: 8px;
  border-radius: 4px;
}

.task-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
}

.publisher-name {
  font-size: 12px;
  color: #999;
}

.btn-accept {
  background-color: #4cd964;
  color: white;
  font-size: 14px;
  padding: 5px 20px;
  border-radius: 20px;
  margin: 0;
}

.loading, .empty {
  text-align: center;
  padding: 20px;
  color: #999;
}
</style>
