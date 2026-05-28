<template>
  <view class="container">
    <view class="header">
      <text class="title">{{ pageTitle }}</text>
    </view>
    
    <scroll-view scroll-y class="task-list">
      <view v-if="loading" class="loading">加载中...</view>
      <view v-else-if="tasks.length === 0" class="empty">暂无任务</view>
      
      <view v-else class="task-item" v-for="task in tasks" :key="task.id">
        <view class="task-header">
          <text class="task-title">{{ task.title }}</text>
          <text class="task-status" :class="task.status">{{ getStatusLabel(task.status) }}</text>
        </view>
        
        <view class="task-body">
          <view class="task-row">
            <text class="label">悬赏积分：</text>
            <text class="value points">{{ task.points_reward }}</text>
          </view>
          <view class="task-row">
            <text class="label">时间：</text>
            <text class="value">{{ formatDate(task.scheduled_time) }}</text>
          </view>
          <view class="task-row">
            <text class="label">地点：</text>
            <text class="value">{{ task.location }}</text>
          </view>
          <view class="task-row" v-if="type === 'published' && task.completion_code && task.status !== 'completed'">
            <text class="label">完成码：</text>
            <text class="value code">{{ task.completion_code }}</text>
            <text class="tip">(请在志愿者完成任务后提供此码)</text>
          </view>
          <view class="task-desc">
            {{ task.description }}
          </view>
        </view>
        
        <view class="task-footer">
           <text class="time">发布于: {{ formatDate(task.created_at) }}</text>
           <view class="actions">
             <button
               v-if="type === 'published' && task.status === 'pending'"
               class="btn-cancel"
               @click="cancelTask(task.id)"
             >
               取消任务
             </button>
             <button
               v-if="type === 'published' && task.status === 'completed'"
               class="btn-dispute"
               @click="reportDispute(task.id)"
             >
               反映
             </button>
             <button
               v-if="type !== 'published' && isVolunteer && task.status === 'assigned'"
               class="btn-complete"
               @click="completeTask(task.id)"
             >
               完成任务
             </button>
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

const tasks = ref([]);
const loading = ref(true);
const type = ref('published');
const pageTitle = ref('我的任务');
const isVolunteer = ref(false);

const statusMap = {
  'pending': '待接单',
  'assigned': '已接单',
  'in_progress': '进行中',
  'completed': '已完成',
  'cancelled': '已取消'
};

const getStatusLabel = (status) => statusMap[status] || status;

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}:${date.getMinutes()}`;
};

const fetchMyTasks = () => {
  loading.value = true;
  const token = uni.getStorageSync('token');
  
  uni.request({
    url: `${config.BASE_URL}/api/tasks/my?type=${type.value}`,
    method: 'GET',
    header: {
      'Authorization': `Bearer ${token}`
    },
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

const completeTask = (taskId) => {
  const token = uni.getStorageSync('token');
  
  uni.showModal({
    title: '完成任务',
    editable: true,
    placeholderText: '请输入6位完成验证码',
    success: (res) => {
      if (res.confirm) {
        const completionCode = res.content;
        if (!completionCode) {
          return uni.showToast({ title: '验证码不能为空', icon: 'none' });
        }
        
        uni.showLoading({ title: '提交中...' });
        
        uni.request({
          url: `${config.BASE_URL}/api/tasks/${taskId}/complete`,
          method: 'POST',
          header: {
            'Authorization': `Bearer ${token}`
          },
          data: { completion_code: completionCode },
          success: (apiRes) => {
            if (apiRes.statusCode === 200) {
              uni.showToast({ title: '任务完成，积分已到账' });
              // 更新本地积分显示（可选）
              const user = uni.getStorageSync('user');
              if (user) {
                  // 这里无法准确知道任务奖励积分是多少，除非后端返回或从列表中获取
                  // 简单起见，可以重新获取用户信息，或者只提示成功
              }
              fetchMyTasks(); // 刷新列表
            } else {
              uni.showToast({ title: apiRes.data.message || '操作失败', icon: 'none' });
            }
          },
          fail: (err) => {
            uni.showToast({ title: '网络请求失败', icon: 'none' });
            console.error(err);
          },
          complete: () => {
            uni.hideLoading();
          }
        });
      }
    }
  });
}

const cancelTask = (taskId) => {
  const token = uni.getStorageSync('token');

  uni.showModal({
    title: '取消任务',
    content: '确定取消该任务吗？取消后积分将返还。',
    success: (res) => {
      if (res.confirm) {
        uni.showLoading({ title: '提交中...' });
        uni.request({
          url: `${config.BASE_URL}/api/tasks/${taskId}/cancel`,
          method: 'POST',
          header: {
            'Authorization': `Bearer ${token}`
          },
          success: (apiRes) => {
            if (apiRes.statusCode === 200) {
              uni.showToast({ title: apiRes.data.message || '已取消' });
              fetchMyTasks();
            } else {
              uni.showToast({ title: apiRes.data.message || '操作失败', icon: 'none' });
            }
          },
          fail: (err) => {
            uni.showToast({ title: '网络请求失败', icon: 'none' });
            console.error(err);
          },
          complete: () => {
            uni.hideLoading();
          }
        });
      }
    }
  });
};

const reportDispute = (taskId) => {
  const token = uni.getStorageSync('token');

  uni.showModal({
    title: '反映纠纷',
    editable: true,
    placeholderText: '请输入纠纷原因（必填）',
    success: (res) => {
      if (!res.confirm) return;
      const reason = (res.content || '').trim();
      if (!reason) {
        return uni.showToast({ title: '纠纷原因不能为空', icon: 'none' });
      }

      uni.showLoading({ title: '提交中...' });
      uni.request({
        url: `${config.BASE_URL}/api/tasks/${taskId}/dispute`,
        method: 'POST',
        header: {
          'Authorization': `Bearer ${token}`
        },
        data: { reason },
        success: (apiRes) => {
          if (apiRes.statusCode === 201 || apiRes.statusCode === 200) {
            uni.showToast({ title: apiRes.data.message || '已提交' });
          } else {
            uni.showToast({ title: apiRes.data.message || '操作失败', icon: 'none' });
          }
        },
        fail: (err) => {
          uni.showToast({ title: '网络请求失败', icon: 'none' });
          console.error(err);
        },
        complete: () => {
          uni.hideLoading();
        }
      });
    }
  });
};

onLoad((options) => {
  type.value = options.type || 'accepted'; // 默认为接受的任务（志愿者）
  
  if (type.value === 'published') {
    pageTitle.value = '我发布的任务';
  } else {
    pageTitle.value = '我接受的任务';
  }
  
  const user = uni.getStorageSync('user');
  if (user) {
      isVolunteer.value = user.role === 'volunteer';
  }

  fetchMyTasks();
});
</script>

<style>
.container {
  padding: 10px;
  background-color: #f8f8f8;
  min-height: 100vh;
}

.header {
  padding: 10px;
  background-color: white;
  margin-bottom: 10px;
  border-radius: 8px;
  text-align: center;
}

.title {
  font-size: 18px;
  font-weight: bold;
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

.task-status {
  font-size: 14px;
  padding: 2px 8px;
  border-radius: 4px;
}

.task-status.pending { color: #ff9800; background-color: #fff3e0; }
.task-status.assigned { color: #2196f3; background-color: #e3f2fd; }
.task-status.completed { color: #4caf50; background-color: #e8f5e9; }
.task-status.cancelled { color: #9e9e9e; background-color: #f5f5f5; }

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

.points {
    color: #ff9800;
    font-weight: bold;
}

.code {
    color: #2196f3;
    font-weight: bold;
    font-size: 16px;
    margin-right: 10px;
}

.tip {
    font-size: 12px;
    color: #999;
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
  font-size: 12px;
  color: #999;
}

.actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.btn-complete {
  background-color: #4caf50;
  color: white;
  font-size: 12px;
  padding: 5px 15px;
  border-radius: 20px;
  margin: 0;
}

.btn-cancel {
  background-color: #ff5722;
  color: white;
  font-size: 12px;
  padding: 5px 15px;
  border-radius: 20px;
  margin: 0;
}

.btn-dispute {
  background-color: #ff9800;
  color: white;
  font-size: 12px;
  padding: 5px 15px;
  border-radius: 20px;
  margin: 0;
}

.loading, .empty {
  text-align: center;
  padding: 20px;
  color: #999;
}
</style>
