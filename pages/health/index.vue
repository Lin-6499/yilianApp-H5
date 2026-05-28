<template>
  <view class="container">
    <view class="header">
      <text class="title">健康档案</text>
      <button class="btn-add" @click="showAddModal = true">添加记录</button>
    </view>
    <view class="header-placeholder"></view>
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

    <!-- 添加记录弹窗 -->
    <view class="modal-mask" v-if="showAddModal" @click="showAddModal = false">
      <view class="modal-content" @click.stop>
        <view class="modal-header">添加健康数据</view>
        <scroll-view scroll-y class="modal-body">
          <view class="form-item">
            <text class="label">收缩压 (mmHg)</text>
            <input class="input" type="number" v-model="formData.systolic" placeholder="请输入收缩压" />
          </view>
          <view class="form-item">
            <text class="label">舒张压 (mmHg)</text>
            <input class="input" type="number" v-model="formData.diastolic" placeholder="请输入舒张压" />
          </view>
          <view class="form-item">
            <text class="label">心率 (bpm)</text>
            <input class="input" type="number" v-model="formData.heart_rate" placeholder="请输入心率" />
          </view>
          <view class="form-item">
            <text class="label">血糖 (mmol/L)</text>
            <input class="input" type="digit" v-model="formData.blood_sugar" placeholder="请输入血糖" />
          </view>
          <view class="form-item">
            <text class="label">体温 (℃)</text>
            <input class="input" type="digit" v-model="formData.temperature" placeholder="请输入体温" />
          </view>
          <view class="form-item">
            <text class="label">备注</text>
            <textarea class="textarea" v-model="formData.remark" placeholder="如有不适请备注"></textarea>
          </view>
        </scroll-view>
        <view class="modal-footer">
          <button class="btn-cancel" @click="showAddModal = false">取消</button>
          <button class="btn-confirm" @click="submitRecord">保存</button>
        </view>
      </view>
    </view>
  </view>
  <TabBar currentPath="/pages/health/index"/>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import config from '@/utils/config.js';

const records = ref([]);
const loading = ref(true);
const showAddModal = ref(false);
const formData = reactive({
  systolic: '',
  diastolic: '',
  heart_rate: '',
  blood_sugar: '',
  temperature: '',
  remark: ''
});

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}:${date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()}`;
};

const fetchRecords = () => {
  loading.value = true;
  const token = uni.getStorageSync('token');
  
  uni.request({
    url: `${config.BASE_URL}/api/health`,
    method: 'GET',
    header: {
      'Authorization': `Bearer ${token}`
    },
    success: (res) => {
      if (res.statusCode === 200) {
        records.value = res.data;
      } else {
        uni.showToast({ title: '获取记录失败', icon: 'none' });
      }
    },
    complete: () => {
      loading.value = false;
    }
  });
};

const submitRecord = () => {
  const token = uni.getStorageSync('token');
  if (!token) return;

  // Basic validation
  if (!formData.systolic && !formData.diastolic && !formData.heart_rate && !formData.blood_sugar && !formData.temperature) {
    return uni.showToast({ title: '请至少填写一项数据', icon: 'none' });
  }

  uni.showLoading({ title: '保存中...' });

  uni.request({
    url: `${config.BASE_URL}/api/health`,
    method: 'POST',
    header: {
      'Authorization': `Bearer ${token}`
    },
    data: formData,
    success: (res) => {
      if (res.statusCode === 201) {
        uni.showToast({ title: '保存成功' });
        showAddModal.value = false;
        // Reset form
        Object.keys(formData).forEach(key => formData[key] = '');
        fetchRecords();
      } else {
        uni.showToast({ title: res.data.message || '保存失败', icon: 'none' });
      }
    },
    fail: () => {
      uni.showToast({ title: '网络请求失败', icon: 'none' });
    },
    complete: () => {
      uni.hideLoading();
    }
  });
};

onShow(() => {
  fetchRecords();
});
</script>

<style scoped>
.container {
  padding: 10px;
  background-color:linear-gradient(135deg, #eef7f0 0%, #ffffff 100%);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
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
  height: 100px; /* 根据 header 实际高度调整 */
  flex-shrink: 0;
}
.title {
  font-size: 18px;
  font-weight: bold;
}

.btn-add {
  font-size: 14px;
  background-color: #007AFF;
  color: white;
  margin: 0;
  padding: 5px 15px;
  line-height: 1.5;
  border-radius: 20px;
}

.record-list {
  flex:1;
}

.record-item {
  background-color: white;
  margin-bottom: 10px;
  padding: 15px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
}

.record-header {
  border-bottom: 1px solid #eee;
  padding-bottom: 8px;
  margin-bottom: 8px;
}

.record-time {
  font-size: 14px;
  color: #999;
}

.data-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
  font-size: 16px;
}

.label {
  color: #666;
}

.value {
  color: #333;
  font-weight: bold;
}

.record-remark {
  margin-top: 8px;
  font-size: 14px;
  color: #666;
  background-color: #f9f9f9;
  padding: 5px;
  border-radius: 4px;
}

/* Modal Styles */
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;
}

.modal-content {
  width: 80%;
  background-color: white;
  border-radius: 10px;
  overflow: hidden;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
}

.modal-header {
  padding: 15px;
  text-align: center;
  font-weight: bold;
  font-size: 18px;
  border-bottom: 1px solid #eee;
}

.modal-body {
  padding: 15px;
  max-height: 60vh;
}

.form-item {
  margin-bottom: 15px;
}

.form-item .label {
  display: block;
  margin-bottom: 5px;
  font-size: 14px;
}

.input {
  border: 1px solid #ddd;
  padding: 8px;
  border-radius: 4px;
  font-size: 14px;
}

.textarea {
  border: 1px solid #ddd;
  padding: 8px;
  border-radius: 4px;
  font-size: 14px;
  width: 100%;
  height: 60px;
}

.modal-footer {
  display: flex;
  border-top: 1px solid #eee;
}

.btn-cancel, .btn-confirm {
  flex: 1;
  border-radius: 0;
  background-color: white;
  font-size: 16px;
  line-height: 3;
}

.btn-confirm {
  color: #007AFF;
  border-left: 1px solid #eee;
}

.loading, .empty {
  text-align: center;
  padding: 20px;
  color: #999;
}
</style>
