<template>
  <view class="container">
    <view class="header">
      <text class="title">发布互助需求</text>
      <text class="points-balance" v-if="userPoints !== null">可用积分:</text>
	  <text style="color: red;">{{ userPoints }}</text>
    </view>
    
    <view class="form-box">
      <view class="input-group">
        <text class="label">标题</text>
        <input class="input" type="text" v-model="form.title" placeholder="例如：需要陪诊、帮忙打扫卫生" />
      </view>
      
      <view class="input-group">
        <text class="label">服务类型</text>
        <picker @change="onCategoryChange" :value="categoryIndex" :range="categories" range-key="label">
          <view class="picker">
            {{ categoryIndex > -1 ? categories[categoryIndex].label : '请选择服务类型' }}
          </view>
        </picker>
      </view>
      
      <view class="input-group">
        <text class="label">悬赏积分</text>
        <input class="input" type="number" v-model="form.points_reward" placeholder="请输入悬赏积分" />
        <text class="error-text" v-if="userPoints !== null && form.points_reward > userPoints">积分不足</text>
      </view>
      
      <view class="input-group">
        <text class="label">服务时间</text>
        <!-- <input class="input" type="text" v-model="form.scheduled_time" placeholder="例如：2023-10-01 10:00" /> -->
        <!-- 实际开发建议使用 uni-datetime-picker -->
		<uni-datetime-picker   type="datetime" v-model="form.scheduled_time"/>
      </view>
      
      <view class="input-group">
        <text class="label">服务地点</text>
        <input class="input" type="text" v-model="form.location" placeholder="请输入详细地址" />
      </view>
      
      <view class="input-group">
        <text class="label">详细描述</text>
        <textarea class="textarea" v-model="form.description" placeholder="请详细描述您的需求..." />
      </view>
      
      <button class="btn-primary" @click="handleSubmit" :loading="loading">发布任务</button>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import config from '@/utils/config.js';

const form = reactive({
  title: '',
  category: '',
  points_reward: '',
  scheduled_time: '',
  location: '',
  description: ''
});

const userPoints = ref(null);
const categories = [
  { label: '生活照料', value: 'cleaning' },
  { label: '做饭', value: 'cooking' },
  { label: '陪聊陪护', value: 'chatting' },
  { label: '代买代购', value: 'shopping' },
  { label: '就医陪诊', value: 'medical' },
  { label: '技术指导', value: 'tech_support' },
  { label: '其他', value: 'other' }
];
const loading = ref(false)
const categoryIndex = ref(-1);
// ... existing code ...



onMounted(() => {
  const user = uni.getStorageSync('user');
  if (user && user.points !== undefined) {
    userPoints.value = user.points;
  }
});

const onCategoryChange = (e) => {
  categoryIndex.value = e.detail.value;
  form.category = categories[categoryIndex.value].value;
};

const handleSubmit = () => {
  if (!form.title || !form.category || !form.points_reward || !form.scheduled_time || !form.location) {
    return uni.showToast({ title: '请填写所有必填项', icon: 'none' });
  }

  // Only check local points if publishing for self
  if (!form.beneficiary_id && userPoints.value !== null && parseInt(form.points_reward) > userPoints.value) {
      return uni.showToast({ title: '可用积分不足', icon: 'none' });
  }
  
  const token = uni.getStorageSync('token');
  if (!token) {
    return uni.showToast({ title: '请先登录', icon: 'none' });
  }
  
  loading.value = true;
  
  uni.request({
    url: `${config.BASE_URL}/api/tasks`,
    method: 'POST',
    header: {
      'Authorization': `Bearer ${token}`
    },
    data: form,
    success: (res) => {
      if (res.statusCode === 201) {
        uni.showToast({ title: '发布成功' });
        
        // Only update local points if publishing for self
        if (!form.beneficiary_id) {
            const user = uni.getStorageSync('user');
            if (user) {
                user.points -= parseInt(form.points_reward);
                uni.setStorageSync('user', user);
            }
        }
        
        setTimeout(() => {
          uni.switchTab({ url: '/pages/service/index' });
        }, 1000);
      } else {
        uni.showToast({ title: res.data.message || '发布失败', icon: 'none' });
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

.header {
  margin-bottom: 20px;
  text-align: center;
  
}

.title {
  font-size: 20px;
  font-weight: bold;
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

.picker {
  width: 100%;
  height: 40px;
  line-height: 40px;
  background-color: #f0f0f0;
  border-radius: 5px;
  padding: 0 10px;
  box-sizing: border-box;
  color: #333;
}

.textarea {
  width: 100%;
  height: 100px;
  background-color: #f0f0f0;
  border-radius: 5px;
  padding: 10px;
  box-sizing: border-box;
}

.btn-primary {
  background-color: #007AFF;
  color: white;
  border-radius: 25px;
  margin-top: 20px;
}
</style>
