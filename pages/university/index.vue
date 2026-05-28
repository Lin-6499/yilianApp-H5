<template>
  <view class="page">
    <view class="hero">
      <view class="hero-top">
        <view>
          <text class="eyebrow">老年大学</text>
          <text class="title">在线视频课程</text>
          <text class="subtitle">养生 · 戏曲 · 法律常识，随时学习</text>
        </view>
      </view>

      <view class="search-bar">
        <input
          v-model="keyword"
          class="search-input"
          placeholder="搜索课程标题、简介或标签"
          confirm-type="search"
          @confirm="handleSearch"
        />
        <button class="search-btn" @click="handleSearch">搜索</button>
      </view>

      <scroll-view class="category-row" scroll-x show-scrollbar="false">
        <view
          v-for="item in categories"
          :key="item.value"
          class="category-chip"
          :class="{ active: activeCategory === item.value }"
          @click="setCategory(item.value)"
        >
          {{ item.label }}
        </view>
      </scroll-view>
    </view>

    <scroll-view scroll-y class="list">
      <view v-if="loading" class="empty-state">加载中...</view>
      <view v-else-if="courses.length === 0" class="empty-state">暂无匹配课程</view>

      <view v-else class="course-card" v-for="course in courses" :key="course.id">
        <image class="course-cover" :src="course.cover_url || '/static/logo.png'" mode="aspectFill" @click="openDetail(course)" />
        <view class="course-body" @click="openDetail(course)">
          <view class="course-head">
            <text class="course-title">{{ course.title }}</text>
            <text class="course-badge">{{ categoryLabel(course.category) }}</text>
          </view>
          <text class="course-desc">{{ course.description || '暂无课程简介' }}</text>
          <view class="tag-row" v-if="safeTags(course.tags).length">
            <text class="tag" v-for="tag in safeTags(course.tags).slice(0, 3)" :key="`${course.id}-${tag}`">#{{ tag }}</text>
          </view>
          <view class="course-meta">
            <text class="meta-text">{{ course.status === 'published' ? '已发布' : '隐藏' }}</text>
            <text class="meta-text">{{ course.favorited_at ? '已收藏' : '可收藏' }}</text>
          </view>
        </view>
        <view class="course-actions">
          <button class="play-btn" @click="openDetail(course)">播放</button>
          <button class="fav-btn" :class="{ active: course.is_favorited }" @click.stop="toggleFavorite(course)">
            {{ course.is_favorited ? '已收藏' : '收藏' }}
          </button>
        </view>
      </view>
    </scroll-view>

    <view v-if="showDetail" class="modal-mask" @click="closeDetail">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">{{ currentCourse.title }}</text>
        </view>
        <video class="video-player" :src="currentCourse.video_url" controls :autoplay="false" object-fit="contain"></video>
        <view class="detail-body">
          <view class="detail-row">
            <text class="detail-label">分类</text>
            <text class="detail-value">{{ categoryLabel(currentCourse.category) }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">简介</text>
            <text class="detail-value">{{ currentCourse.description || '暂无简介' }}</text>
          </view>
          <view class="tag-row" v-if="safeTags(currentCourse.tags).length">
            <text class="tag" v-for="tag in safeTags(currentCourse.tags)" :key="`detail-${tag}`">#{{ tag }}</text>
          </view>
        </view>
        <view class="modal-footer">
          <button class="btn-secondary" @click="toggleFavorite(currentCourse)">{{ currentCourse.is_favorited ? '取消收藏' : '收藏课程' }}</button>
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

const keyword = ref('');
const activeCategory = ref('all');
const loading = ref(false);
const courses = ref([]);
const showDetail = ref(false);
const currentCourse = ref({});
const favoriteBusyId = ref(null);

const categories = [
  { label: '全部', value: 'all' },
  { label: '养生', value: 'yangsheng' },
  { label: '戏曲', value: 'xiqu' },
  { label: '法律常识', value: 'legal' }
];

const categoryLabel = (value) => {
  const map = {
    yangsheng: '养生',
    xiqu: '戏曲',
    legal: '法律常识'
  };
  return map[value] || value || '全部';
};

const safeTags = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return String(value).split(/[,，\n]/).map((item) => item.trim()).filter(Boolean);
  }
};

const normalizeCourse = (course) => ({
  ...course,
  tags: safeTags(course.tags),
  is_favorited: !!course.is_favorited
});

const fetchCourses = () => {
  loading.value = true;
  const token = uni.getStorageSync('token');
  const params = [];

  if (keyword.value.trim()) {
    params.push(`keyword=${encodeURIComponent(keyword.value.trim())}`);
  }
  if (activeCategory.value !== 'all') {
    params.push(`category=${encodeURIComponent(activeCategory.value)}`);
  }
  params.push('page=1', 'limit=20');

  uni.request({
    url: `${config.BASE_URL}/api/videos?${params.join('&')}`,
    method: 'GET',
    header: token ? { Authorization: `Bearer ${token}` } : {},
    success: (res) => {
      if (res.statusCode === 200) {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        courses.value = list.map(normalizeCourse);
      } else {
        uni.showToast({ title: res.data?.message || '获取课程失败', icon: 'none' });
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

const handleSearch = () => {
  fetchCourses();
};

const setCategory = (value) => {
  activeCategory.value = value;
  fetchCourses();
};

const openDetail = (course) => {
  currentCourse.value = course;
  showDetail.value = true;
};

const closeDetail = () => {
  showDetail.value = false;
};

const requireLogin = () => {
  if (!uni.getStorageSync('token')) {
    uni.navigateTo({ url: '/pages/auth/login' });
    return false;
  }
  return true;
};

const updateLocalFavoriteState = (videoId, favorited) => {
  courses.value = courses.value.map((item) => (item.id === videoId ? { ...item, is_favorited: favorited } : item));
  if (currentCourse.value && currentCourse.value.id === videoId) {
    currentCourse.value = { ...currentCourse.value, is_favorited: favorited };
  }
};

const toggleFavorite = (course) => {
  if (!requireLogin()) return;
  if (favoriteBusyId.value === course.id) return;

  favoriteBusyId.value = course.id;
  const token = uni.getStorageSync('token');
  const isFavorited = !!course.is_favorited;
  const method = isFavorited ? 'DELETE' : 'POST';

  uni.request({
    url: `${config.BASE_URL}/api/videos/${course.id}/favorite`,
    method,
    header: { Authorization: `Bearer ${token}` },
    success: (res) => {
      if (res.statusCode === 200) {
        updateLocalFavoriteState(course.id, !isFavorited);
        uni.showToast({ title: isFavorited ? '已取消收藏' : '收藏成功', icon: 'none' });
      } else {
        uni.showToast({ title: res.data?.message || '操作失败', icon: 'none' });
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
  fetchCourses();
});
</script>

<style>
.page {
  min-height: 100vh;
  background: linear-gradient(180deg, #f5f9ff 0%, #f8f8f8 42%, #f8f8f8 100%);
}

.hero {
  padding: 24rpx 28rpx 20rpx;
  background: linear-gradient(135deg, #0f62fe 0%, #6ea8ff 100%);
  color: #fff;
  border-bottom-left-radius: 28rpx;
  border-bottom-right-radius: 28rpx;
}

.eyebrow {
  display: block;
  font-size: 24rpx;
  letter-spacing: 4rpx;
  opacity: 0.9;
}

.title {
  display: block;
  margin-top: 10rpx;
  font-size: 42rpx;
  font-weight: 700;
}

.subtitle {
  display: block;
  margin-top: 10rpx;
  font-size: 26rpx;
  opacity: 0.9;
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

.category-row {
  white-space: nowrap;
  margin-top: 18rpx;
}

.category-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 14rpx 24rpx;
  margin-right: 16rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.18);
  color: #fff;
  font-size: 26rpx;
}

.category-chip.active {
  background: #fff;
  color: #0f62fe;
}

.list {
  height: calc(100vh - 280rpx);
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

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 16rpx;
}

.tag {
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  background: #f1f6ff;
  color: #0f62fe;
  font-size: 22rpx;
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
