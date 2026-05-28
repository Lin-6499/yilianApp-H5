<template>
  <view class="container" >
    <!-- 顶部导航栏 (模拟) -->
    <view class="custom-nav" :style="{ paddingTop: statusBarHeight + 'px' }">
        <text class="app-title">颐联智慧养老</text>
        <view class="nav-icons">
            <view class="icon-box" @click="navigateTo('/pages/notifications/index')">
                <image class="notic-icon-img" src="/static/icons/NotificationMessage.svg" mode="aspectFit" />
        <uni-badge
          v-if="unreadCount > 0"
          class="notice-badge"
          absolute="rightTop"
          :text="unreadCount"
          :offset="[4, 4]"
          size="small"
        />
            </view>
        </view>
    </view>

    <!-- 顶部 SOS 紧急求助 -->
    <view class="sos-section">
      <button class="sos-btn" type="warn" @click="handleSOS">SOS 紧急求助</button>
    </view>
	<!-- 当前定位 -->
	<view class="location">
		<uni-icons type="location" size="24" color="#0055ff"></uni-icons>
		<text>{{locationGPS}}</text>
	</view>
    <!-- 快捷功能入口 -->
    <view class="grid-menu">
      <view class="grid-item" @click="navigateTo('/pages/service/create')">
        <image class="nav-icon-img" src="/static/icons/Help.svg" mode="aspectFit" />
        <text>我要找人</text>
      </view>
      <!-- <view class="grid-item" @click="navigateTo('/pages/service/index')" v-if="userRole === 'volunteer'">
        <text class="grid-icon">🤝</text>
        <text>我要帮忙</text>
      </view> -->
      <view class="grid-item" @click="navigateTo('/pages/mall/index')">
  		<image class="nav-icon-img" src="/static/icons/PointsMall.svg" mode="aspectFit" />
        <text>积分商城</text>
      </view>
      <view class="grid-item" @click="navigateTo('/pages/health/index')">
        <image class="nav-icon-img" src="/static/icons/File.svg" mode="aspectFit" />
        <text>健康档案</text>
      </view>
      <view class="grid-item" @click="navigateTo('/pages/community/index')">
        <image class="nav-icon-img" src="/static/icons/Community.svg" mode="aspectFit" />
        <text>社区生活</text>
      </view>
    </view>

    <!-- 社区公告 -->
    <view class="section">
      <view class="section-title">社区公告</view>
      <view class="notice-box">
        <swiper v-if="announcements.length > 0" class="notice-swiper" vertical autoplay interval="3000" circular>
          <swiper-item v-for="item in announcements" :key="item.id">
            <view class="notice-item" @click="openAnnouncement(item)">
              <view class="notice-row">
                <image class="notice-icon-img" src="/static/icons/NoticeAnnouncement.svg" mode="aspectFit" />
                <text class="notice-text">{{ item.title }}</text>
              </view>
            </view>
          </swiper-item>
        </swiper>
        <view v-else class="notice-row notice-empty">
          <image class="notice-icon-img" src="/static/icons/NoticeAnnouncement.svg" mode="aspectFit" />
          <text class="notice-text">暂无公告</text>
        </view>
      </view>
    </view>

    <!-- 热门活动 -->
    <view class="section-swiper">
      <view class="section-header">
        <view class="section-title">热门活动</view>
        <text class="section-action" @click="navigateTo('/pages/community/index')">查看全部</text>
      </view>
      <view class="activity-list">
    <view v-if="activitiesLoading" class="activity-empty">活动加载中...</view>
    <view v-else-if="featuredActivities.length === 0" class="activity-empty">暂无活动</view>
    <swiper v-else class="activity-swiper" indicator-dots indicator-color="#d8e4ff" indicator-active-color="#007AFF" autoplay interval="3500" duration="500" circular>
      <swiper-item v-for="item in featuredActivities" :key="item.id" class="activity-swiper-item" @click="openActivity(item)">
        <view class="activity-item">
          <view class="image-container">
            <image class="activity-image" :src="config.UPLOAD_BASE_URL+item.image_url || '/static/logo.png'" mode="aspectFill" @error="onImageError"></image>
            <view class="status-badge" :class="getActivityStatus(item).class">
              {{ getActivityStatus(item).text }}
            </view>
          </view>

          <view class="activity-body">
            <text class="activity-title">{{ item.title }}</text>

            <view class="activity-row">
              <text class="label">开始时间：</text>
              <text class="value">{{ formatActivityTime(item.start_time) }}</text>
            </view>

            <view class="activity-row">
              <text class="label">地点：</text>
              <text class="value">{{ item.location || '地点待定' }}</text>
            </view>

            <view class="activity-row">
              <text class="label">报名：</text>
              <text class="value">{{ getParticipantsText(item) }}</text>
            </view>

            <view class="activity-desc">
              {{ item.description || '点击查看活动详情' }}
            </view>
          </view>
        </view>
      </swiper-item>
    </swiper>
      </view>
    </view>
  </view>
  
  	<TabBar currentPath="/pages/index/index"/>
</template>

<script setup>
import amap from '@/common/amap-wx.130.js';
import { computed, ref, shallowRef } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import config from '@/utils/config.js';
import { onMounted } from 'vue';
import { Logger } from 'sass';



const { statusBarHeight = 0 } = uni.getSystemInfoSync();

const title = ref('颐联智慧养老');	
const unreadCount = ref(0);
const userRole = ref('');
// 只声明一次！！！
const locationGPS = ref('正在获取定位...')
const announcements = ref([])
const pinnedPosts = ref([])
const pinnedLoading = ref(false)
const pinnedLoadFailed = ref(false)
const activities = ref([])
const activitiesLoading = ref(true)



/**
 * 添加鼠标事件监听 模拟滑动
 */
const isDragging = ref(false) // 鼠标按下
const positon = ref({x:0,y:0}) // 绝对位置
let offsetX = 0
let offsetY = 0
const onMouseDown = (e)=>{
	isDragging.value = true
	offsetX = e.clientX - positon.value.x
	offsetY = e.clientY - positon.value.y
	console.log(offsetX+" "+offsetY)
}

onMounted(()=>{
	document.querySelector(".container").addEventListener("mousedown",onMouseDown)
})





const onImageError = (e) => {
  console.error('图片加载失败详情:', e.detail);
};

const formatActivityTime = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}:${date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()}`
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getMonth() + 1}-${date.getDate()}`
}

const getActivityStatus = (activity) => {
  const now = new Date()
  const start = new Date(activity.start_time)
  const end = new Date(activity.end_time)

  if (now < start) {
    return { code: 'upcoming', text: '即将开始', class: 'status-upcoming' }
  }

  if (now >= start && now <= end) {
    return { code: 'ongoing', text: '正在进行', class: 'status-ongoing' }
  }

  return { code: 'ended', text: '已结束', class: 'status-ended' }
}

const getParticipantsText = (activity) => {
  const current = Number(activity.current_participants || 0)
  const limit = Number(activity.max_participants || 0)

  if (!limit) {
    return `${current}人已报名`
  }

  return `${current}/${limit}人已报名`
}

const featuredActivities = computed(() => {
  const activeActivities = activities.value.filter((item) => getActivityStatus(item).code !== 'ended')
  const source = activeActivities.length > 0 ? activeActivities : activities.value
  console.log('act',source)
  return source.slice(0, 3)
})

const normalizeTagList = (value) => {
  if (!value) return []
  if (Array.isArray(value)) return value

  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch (_) {
    return String(value).split(/[\n,，]/).map((item) => item.trim()).filter(Boolean)
  }
}

const normalizePinnedPost = (post) => ({
  ...post,
  tags: normalizeTagList(post.tags)
})

const fetchAnnouncements = () => {
  uni.request({
    url: `${config.BASE_URL}/api/announcements?limit=5`,
    method: 'GET',
    success: (res) => {
      if (res.statusCode === 200) {
        announcements.value = res.data?.data || []
      }
    }
  })
}

const fetchActivities = () => {
  activitiesLoading.value = true
  uni.request({
    url: `${config.BASE_URL}/api/activities`,
    method: 'GET',
    success: (res) => {
      if (res.statusCode === 200) {
        activities.value = Array.isArray(res.data) ? res.data : []
      } else {
        uni.showToast({ title: '获取活动失败', icon: 'none' })
      }
    },
    fail: () => {
      uni.showToast({ title: '网络错误', icon: 'none' })
    },
    complete: () => {
      activitiesLoading.value = false
    }
  })
}

const fetchPinnedPosts = () => {
  pinnedLoading.value = true
  pinnedLoadFailed.value = false
  pinnedPosts.value = []

  uni.request({
    url: `${config.BASE_URL}/api/neighbors/posts?page=1&limit=5&pinned=1`,
    method: 'GET',
    success: (res) => {
      if (res.statusCode === 200) {
        const list = Array.isArray(res.data?.data) ? res.data.data : []
        pinnedPosts.value = list.map(normalizePinnedPost)
      } else {
        pinnedLoadFailed.value = true
      }
    },
    fail: () => {
      pinnedLoadFailed.value = true
    },
    complete: () => {
      pinnedLoading.value = false
    }
  })
}

const openActivity = (activity) => {
  uni.showModal({
    title: activity.title || '活动详情',
    content: `${formatActivityTime(activity.start_time)}\n${activity.location || '地点待定'}\n\n${activity.description || '暂无简介'}`,
    showCancel: true,
    confirmText: '去查看活动',
    success: (res) => {
      if (res.confirm) {
        navigateTo('/pages/community/index')
      }
    }
  })
}

const openAnnouncement = (item) => {
  uni.showModal({
    title: item.title || '公告',
    content: item.content || '',
    showCancel: false
  })
}

const openPinnedPost = (item) => {
  uni.showModal({
    title: item.real_name || item.username || '置顶帖子',
    content: item.content || '',
    showCancel: true,
    confirmText: '去社区看看',
    success: (res) => {
      if (res.confirm) {
        navigateTo('/pages/community/index')
      }
    }
  })
}
const fetchUnreadCount = () => {
    const token = uni.getStorageSync('token');
    const user = uni.getStorageSync('user');
    if (user) {
        userRole.value = user.role;
    }
    if (!token) return;

    uni.request({
        url: `${config.BASE_URL}/api/notifications/unread-count`,
        method: 'GET',
        header: {
            'Authorization': `Bearer ${token}`
        },
        success: (res) => {
            if (res.statusCode === 200) {
                unreadCount.value = res.data.count;
            }
        }
    });
};

const handleSOS = () => {
  const token = uni.getStorageSync('token');
  if (!token) {
      return uni.showToast({ title: '请先登录', icon: 'none' });
  }

  uni.showModal({
    title: '紧急求助',
    content: '确定要发送SOS求助信号给您的家属吗？',
    success: (res) => {
      if (res.confirm) {
        uni.showLoading({ title: '发送中...' });
        uni.request({
            url: `${config.BASE_URL}/api/notifications/sos`,
            method: 'POST',
            header: {
                'Authorization': `Bearer ${token}`
            },
            success: (apiRes) => {
                if (apiRes.statusCode === 200) {
          const dialTarget = apiRes.data?.dial_target || {}
          const phoneNumber = dialTarget.phone || ''
          if (phoneNumber && dialTarget.dial_enabled !== false) {
            uni.makePhoneCall({
              phoneNumber,
              success: () => {
                console.log('call success')
              }
            })
          }
          uni.showToast({
            title: apiRes.data?.message || '求助信号已发出',
            icon: 'success'
          });
                } else {
                    uni.showToast({ title: '发送失败', icon: 'none' });
                }
            },
            fail: () => {
                uni.showToast({ title: '网络错误', icon: 'none' });
            },
            complete: () => {
                uni.hideLoading();
            }
        });
      }
    }
  });
};

const navigateTo = (url) => {
  uni.switchTab({
    url: url,
    fail: () => {
      uni.navigateTo({
        url: url,
        fail: (err) => {
            console.error('Navigation failed:', err);
            uni.showToast({ title: '页面跳转失败', icon: 'none' });
        }
      });
    }
  });
};

// ====================== 定位核心修复（终极版，强制显示地址）======================
const getLocation = () => {
  locationGPS.value = '定位中...'

  // 微信小程序
  // #ifdef MP-WEIXIN
  try {
    const myAmap = new amap.AMapWX({ key: config.GDB_KEY.WEIXIN })
    myAmap.getRegeo({
      success: (data) => {
        if (data && data[0]) {
          locationGPS.value = data[0].name || data[0].desc || '定位成功'
        }
      },
      fail: (e) => {
        console.error('小程序定位失败', e)
        locationGPS.value = '请开启位置权限'
      }
    })
  } catch (e) {
    locationGPS.value = '定位SDK异常'
  }
  // #endif

  // APP 端（强制使用高德逆地理编码）
  // #ifdef APP-PLUS
uni.getLocation({
  type: 'gcj02',
  isHighAccuracy: true,
  success: (res) => {
    console.log('坐标获取成功', res);
    // 调用高德 Web API 获取地址
    const webKey = 'e45c598b6700af6919375e99bc25a1ad';  // ⚠️ 注意不是 Android Key
    uni.request({
      url: 'https://restapi.amap.com/v3/geocode/regeo',
      data: {
        key: webKey,
        location: `${res.longitude},${res.latitude}`,
        output: 'json'
      },
      success: (resp) => {
        if (resp.data?.regeocode?.formatted_address) {
          locationGPS.value = resp.data.regeocode.formatted_address;
        } else {
          locationGPS.value = `${res.longitude.toFixed(5)}, ${res.latitude.toFixed(5)}`;
          console.error('逆地理编码失败', resp.data);
        }
      },
      fail: (err) => {
        console.error('请求失败', err);
        locationGPS.value = `${res.longitude.toFixed(5)}, ${res.latitude.toFixed(5)}`;
      }
    });
  },
  fail: (err) => {
    console.error('定位失败', err);
    locationGPS.value = '无法获取位置';
  }
});
  // #endif

  // 其他端
  // #ifndef MP-WEIXIN || APP-PLUS
  uni.getLocation({
    type: 'wgs84',
    success: (res) => {
      getAddress(config.GDB_KEY.WEB, res.longitude, res.latitude)
    },
    fail: () => {
      locationGPS.value = '定位失败'
    }
  })
  // #endif
}

// 逆地理编码（经纬度 => 详细地址）
const getAddress = (key, longitude, latitude) => {
  console.log("逆地理编码使用KEY：", key)
  console.log("经纬度：", longitude, latitude)

  if (!longitude || !latitude) {
    locationGPS.value = '坐标异常'
    return
  }

  // 强制使用高德逆地理编码
  uni.request({
    url: 'https://restapi.amap.com/v3/geocode/regeo',
    method: 'GET',
    data: {
      key: key || "1dfd7aee612b5deba0c875a8226460f8", // 兜底 KEY
      location: longitude + ',' + latitude,
      output: 'json'
    },
    success: (res) => {
      console.log("逆地理编码返回：", res.data)
      if (res.data?.regeocode?.formatted_address) {
        // 成功获取详细地址
        locationGPS.value = res.data.regeocode.formatted_address
      } else {
        // 解析失败，显示经纬度
        locationGPS.value = longitude.toFixed(5) + ',' + latitude.toFixed(5)
		console.error("逆地理编码失败，status:", res.data?.status, "info:", res.data?.info)
      }
    },
    fail: () => {
      locationGPS.value = longitude.toFixed(5) + ',' + latitude.toFixed(5)
    }
  })
}

// 页面显示时执行
onShow(() => {
  getLocation()
  fetchUnreadCount()
  fetchAnnouncements()
  fetchActivities()
})
</script>

<style>


.container {
  padding: 40px 20px 0;
  background-color:linear-gradient(165deg, #FFF8F0 0%, #FFFFFF 100%);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.custom-nav {
	flex-shrink: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
	box-sizing: border-box;
    margin-bottom: 20px;
}

.app-title {
    font-size: 20px;
    font-weight: bold;
    color: #333;
}

.nav-icon {
    font-size: 24px;
}

.icon-box {
  position: relative;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sos-section {
	flex-shrink: 0;
  margin-bottom: 30px;
  text-align: center;
}

.sos-btn {
  border-radius: 50%;
  width: 120px;
  height: 120px;
  line-height: 120px;
  font-size: 20px;
  font-weight: bold;
  background-color: #e64340;
  color: white;
  box-shadow: 0 4px 10px rgba(230, 67, 64, 0.3);
}

.grid-menu {
	flex-shrink: 0;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  background-color: white;
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 20px;
}

.grid-item {
  width: 40%;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 15px;
  padding: 10px;
  background-color: #f0f0f0;
  border-radius: 8px;
}

.grid-icon {
  font-size: 30px;
  margin-bottom: 5px;
}

.section {
  flex-shrink: 0;
  background-color: white;
  padding: 15px;
  border-radius: 10px;
  margin-bottom: 20px;
}
.section-swiper {
  flex:1;
  background-color: white;
  padding: 15px;
  border-radius: 10px;
  margin-bottom: 20px;
}

.pinned-box {
  background: linear-gradient(180deg, #f4f8ff 0%, #ffffff 100%);
  border-radius: 14px;
  overflow: hidden;
}

.pinned-swiper {
  width: 100%;
  height: 180px;
}

.pinned-swiper-item {
  width: 100%;
  height: 100%;
}

.pinned-card {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  padding: 14px 16px 16px;
  border-radius: 14px;
  background: linear-gradient(135deg, #eaf2ff 0%, #ffffff 58%, #f8fbff 100%);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-shadow: inset 0 0 0 1px rgba(0, 122, 255, 0.08);
}

.pinned-card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.pinned-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: #007aff;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
}

.pinned-time {
  font-size: 12px;
  color: #8b98b4;
}

.pinned-title {
  display: block;
  margin-top: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #1f2a44;
}

.pinned-content {
  display: block;
  margin-top: 8px;
  font-size: 14px;
  line-height: 1.6;
  color: #3a4660;
  max-height: 48px;
  overflow: hidden;
}

.pinned-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}

.pinned-tag {
  font-size: 12px;
  color: #007aff;
  background: rgba(0, 122, 255, 0.08);
  padding: 3px 8px;
  border-radius: 999px;
}

.pinned-meta {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 12px;
  font-size: 12px;
  color: #7a869a;
}

.location{
	flex-shrink: 0;
  background-color: white;
  padding: 15px;
  border-radius: 10px;
  margin-bottom: 20px;
  display: flex;
  flex-direction: row;
}

.section-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 10px;
  border-left: 4px solid #007AFF;
  padding-left: 10px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.section-action {
  font-size: 14px;
  color: #007AFF;
}

.notice-box {
  display: flex;
  flex-direction: column;
    background-color: #fff9e6;
    padding: 10px;
    border-radius: 5px;
    color: #b58900;
}

.notice-swiper {
  width: 100%;
  height: 34px;
}

.notice-item {
  display: flex;
  align-items: center;
  height: 34px;
}

.notice-row {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.notice-empty {
  min-height: 34px;
}

.notice-text {
  font-size: 14px;
}

.notice-icon-img {
  width: 30px;
  height: 30px;
  display: block;
  flex-shrink: 0;
}

.activity-list {
  min-height: 200px;
}

.activity-swiper {
  width: 100%;
  min-height: 420px;
}

.activity-swiper-item {
    width: 100%;
    height: 100%;
    box-sizing: border-box;
	padding: 2px 0 4px;
}

.activity-item {
  background-color: white;
  border-radius: 10px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
  margin-bottom: 15px;
}

.image-container {
    position: relative;
    height: 180px;
}

.status-badge {
    position: absolute;
    top: 10px;
    right: 10px;
    padding: 5px 10px;
    border-radius: 20px;
    font-size: 12px;
    color: white;
    font-weight: bold;
    z-index: 10;
}

.status-upcoming {
    background-color: #007AFF;
}

.status-ongoing {
    background-color: #4cd964;
}

.status-ended {
    background-color: #999;
}

.activity-image {
  width: 100%;
  height: 100%;
  background-color: #eee;
}

.activity-body {
  padding: 15px;
}

.activity-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 10px;
  display: block;
  color: #333;
  overflow: hidden;
  display: -webkit-box;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.activity-row {
  margin-bottom: 5px;
  font-size: 14px;
}

.label {
  color: #666;
}

.value {
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.activity-desc {
  margin-top: 10px;
  color: #666;
  font-size: 14px;
  line-height: 1.5;
  background-color: #f9f9f9;
  padding: 10px;
  border-radius: 4px;
  /* overflow: hidden; */
  display: -webkit-box;
/*  line-clamp: 2;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical; */
}

.activity-empty {
  padding: 24px 0;
  text-align: center;
  color: #888;
  min-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.nav-icon-img {
  width: 50px;
  height: 50px;
}
.notice-badge {
  position: absolute;
  right: -5px;
  top: -13px;
}
</style>
