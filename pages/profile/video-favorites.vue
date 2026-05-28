<template>
  <view class="page">
    <view class="header">
      <text class="title">视频收藏夹</text>
      <view class="search-bar">
        <input
          v-model="keyword"
          class="search-input"
          placeholder="搜索收藏夹中的课程"
          confirm-type="search"
          @confirm="fetchFavorites"
        />
        <button class="search-btn" @click="fetchFavorites">搜索</button>
      </view>
    </view>

    <scroll-view scroll-y class="list">
      <view v-if="loading" class="empty-state">加载中...</view>
      <view v-else-if="favorites.length === 0" class="empty-state">暂无收藏课程</view>

      <view v-else class="course-card" v-for="course in favorites" :key="course.id">
        <image class="course-cover" :src="course.cover_url || '/static/logo.png'" mode="aspectFill" @click="openDetail(course)" />
        <view class="course-body" @click="openDetail(course)">
          <view class="course-head">
            <text class="course-title">{{ course.title }}</text>
            <text class="course-badge">{{ categoryLabel(course.category) }}</text>
          </view>
          <text class="course-desc">{{ course.description || '暂无课程简介' }}</text>
          <view class="course-meta">
            <text class="meta-text">收藏于 {{ formatDate(course.favorited_at) }}</text>
          </view>
        </view>
        <view class="course-actions">
          <button class="play-btn" @click="openDetail(course)">播放</button>
          <button class="fav-btn active" @click.stop="toggleFavorite(course)">取消收藏</button>
        </view>
      </view>
    </scroll-view>

    <view v-if="showDetail" class="modal-mask" @click="closeDetail">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">{{ currentCourse.title }}</text>
        </view>
        <video class="video-player" :src="getThumbUrl(currentCourse.video_url)" controls :autoplay="false" object-fit="contain"></video>
        <view class="detail-body">
          <view class="detail-row">
            <text class="detail-label">分类</text>
            <text class="detail-value">{{ categoryLabel(currentCourse.category) }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">简介</text>
            <text class="detail-value">{{ currentCourse.description || '暂无简介' }}</text>
          </view>
        </view>
        <view class="modal-footer">
          <button class="btn-secondary" @click="toggleFavorite(currentCourse)">取消收藏</button>
          <button class="btn-primary" @click="closeDetail">关闭</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { onShow } from '@dcloudio/uni-app';
import { ref } from 'vue';
import config from '@/utils/config.js';
import { getThumbUrl } from '../../utils/thumbUrl';

const keyword = ref('');
const loading = ref(false);
const favorites = ref([]);
const showDetail = ref(false);
const currentCourse = ref({});
const favoriteBusyId = ref(null);

const categoryLabel = (value) => {
  const map = {
    yangsheng: '养生',
    xiqu: '戏曲',
    legal: '法律常识'
  };
  return map[value] || value || '全部';
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}:${date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()}`;
};

const normalizeCourse = (course) => ({
  ...course,
  tags: Array.isArray(course.tags) ? course.tags : [],
  is_favorited: true
});

const requireLogin = () => {
  if (!uni.getStorageSync('token')) {
    uni.navigateTo({ url: '/pages/auth/login' });
    return false;
  }
  return true;
};

const fetchFavorites = () => {
  if (!requireLogin()) return;

  loading.value = true;
  const token = uni.getStorageSync('token');
  const params = [`page=1`, `limit=50`];
  if (keyword.value.trim()) {
    params.push(`keyword=${encodeURIComponent(keyword.value.trim())}`);
  }

  uni.request({
    url: `${config.BASE_URL}/api/videos/favorites/me?${params.join('&')}`,
    method: 'GET',
    header: { Authorization: `Bearer ${token}` },
    success: (res) => {
      if (res.statusCode === 200) {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        favorites.value = list.map(normalizeCourse);
      } else {
        uni.showToast({ title: res.data?.message || '获取收藏夹失败', icon: 'none' });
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

const openDetail = (course) => {
  currentCourse.value = course;
  showDetail.value = true;
};

const closeDetail = () => {
  showDetail.value = false;
};

const removeLocalFavorite = (videoId) => {
  favorites.value = favorites.value.filter((item) => item.id !== videoId);
  if (currentCourse.value && currentCourse.value.id === videoId) {
    currentCourse.value = { ...currentCourse.value, is_favorited: false };
  }
};

const toggleFavorite = (course) => {
  if (!requireLogin()) return;
  if (favoriteBusyId.value === course.id) return;

  favoriteBusyId.value = course.id;
  const token = uni.getStorageSync('token');

  uni.request({
    url: `${config.BASE_URL}/api/videos/${course.id}/favorite`,
    method: 'DELETE',
    header: { Authorization: `Bearer ${token}` },
    success: (res) => {
      if (res.statusCode === 200) {
        removeLocalFavorite(course.id);
        uni.showToast({ title: '已取消收藏', icon: 'none' });
      } else {
        uni.showToast({ title: res.data?.message || '取消失败', icon: 'none' });
      }
    },
    fail: () => {
      uni.showToast({ title: '网络请求失败', icon: 'none' });
    },
    complete: () => {
      favoriteBusyId.value = null;
    }
  });
};

onShow(() => {
  fetchFavorites();
});
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: linear-gradient(180deg, #f5f9ff 0%, #f8f8f8 42%, #f8f8f8 100%);
}

.header {
  padding: 24rpx 28rpx 20rpx;
  background: linear-gradient(135deg, #0f62fe 0%, #6ea8ff 100%);
  color: #fff;
  border-bottom-left-radius: 28rpx;
  border-bottom-right-radius: 28rpx;
}

.title {
  display: block;
  font-size: 42rpx;
  font-weight: 700;
}

.search-bar {
  display: flex;
  gap: 16rpx;
  margin-top: 24rpx;
}

.search-input {
  flex: 1;
  min-height: 76rpx;
  padding: 0 24rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.96);
  color: #333;
  font-size: 28rpx;
}

.search-btn {
  margin: 0;
  width: 160rpx;
  height: 76rpx;
  border-radius: 999rpx;
  background: #083e9e;
  color: #fff;
  font-size: 28rpx;
}

.list {
  height: calc(100vh - 220rpx);
  padding: 20rpx 24rpx 32rpx;
  box-sizing: border-box;
}

.course-card {
  margin-bottom: 22rpx;
  overflow: hidden;
  border-radius: 22rpx;
  background: #fff;
  box-shadow: 0 12rpx 30rpx rgba(16, 45, 99, 0.06);
}

.course-cover {
  width: 100%;
  height: 340rpx;
  background: #eef4ff;
}

.course-body {
  padding: 22rpx 22rpx 14rpx;
}

.course-head {
  display: flex;
  justify-content: space-between;
  gap: 16rpx;
}

.course-title {
  flex: 1;
  font-size: 32rpx;
  font-weight: 700;
  color: #1f2a44;
}

.course-badge {
  flex-shrink: 0;
  align-self: flex-start;
  padding: 8rpx 16rpx;
  border-radius: 999rpx;
  background: #eef4ff;
  color: #0f62fe;
  font-size: 24rpx;
}

.course-desc {
  display: block;
  margin-top: 14rpx;
  color: #5b6783;
  font-size: 26rpx;
  line-height: 1.6;
}

.course-meta {
  display: flex;
  justify-content: space-between;
  margin-top: 16rpx;
  color: #8b98b4;
  font-size: 22rpx;
}

.course-actions {
  display: flex;
  gap: 16rpx;
  padding: 0 22rpx 22rpx;
}

.play-btn,
.fav-btn {
  margin: 0;
  flex: 1;
  height: 72rpx;
  line-height: 72rpx;
  border-radius: 999rpx;
  font-size: 26rpx;
}

.play-btn {
  background: #0f62fe;
  color: #fff;
}

.fav-btn {
  background: #f3f6fa;
  color: #334155;
}

.fav-btn.active {
  background: #e8f1ff;
  color: #0f62fe;
}

.empty-state {
  padding: 120rpx 0;
  text-align: center;
  color: #8b98b4;
  font-size: 28rpx;
}

.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.modal-content {
  width: 90%;
  max-height: 88vh;
  border-radius: 24rpx;
  overflow: hidden;
  background: #fff;
  display: flex;
  flex-direction: column;
}

.modal-header {
  padding: 22rpx 24rpx;
  border-bottom: 1px solid #eef2f7;
}

.modal-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #1f2a44;
}

.video-player {
  width: 100%;
  height: 420rpx;
  background: #000;
}

.detail-body {
  padding: 20rpx 24rpx;
}

.detail-row {
  margin-bottom: 14rpx;
}

.detail-label {
  display: block;
  color: #8b98b4;
  font-size: 24rpx;
}

.detail-value {
  display: block;
  margin-top: 8rpx;
  color: #334155;
  font-size: 28rpx;
  line-height: 1.6;
}

.modal-footer {
  display: flex;
  gap: 16rpx;
  padding: 0 24rpx 24rpx;
}

.btn-secondary,
.btn-primary {
  flex: 1;
  margin: 0;
  height: 76rpx;
  line-height: 76rpx;
  border-radius: 999rpx;
  font-size: 28rpx;
}

.btn-secondary {
  background: #eef4ff;
  color: #0f62fe;
}

.btn-primary {
  background: #0f62fe;
  color: #fff;
}
</style>
