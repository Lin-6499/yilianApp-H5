<template>
  <view class="container">
    <view class="header">
      <view class="user-info">
        <image class="avatar" :src="config.BASE_URL+getThumbUrl(userInfo.avatar) ||'/static/logo.png'" mode="aspectFill" @click="openAvatarPopup"></image>
        <view class="info">
          <text class="username">{{ userInfo.username || '未登录' }}</text>
          <text class="role">{{ getRoleLabel(userInfo.role) }}</text>
        </view>
      </view>
      <view class="points-card">
        <text class="label">我的积分</text>
        <text class="value">{{ userInfo.points || 0 }}</text>
      </view>
    </view>

    <view class="menu-list">
      <!-- 志愿者专属：我接受的任务 -->
      <view class="menu-item" @click="navigateTo('/pages/profile/my-tasks?type=accepted')" v-if="userInfo.role === 'volunteer'">
        <text class="menu-text">我接受的任务</text>
        <text class="arrow"><uni-icons type="right" size="15"></uni-icons></text>
      </view>

      <!-- 家属专属：我的长者 -->
      <view class="menu-item" @click="navigateTo('/pages/family/index')" v-if="userInfo.role === 'family'">
        <text class="menu-text">我的长者</text>
        <text class="arrow"><uni-icons type="right" size="15"></uni-icons></text>
      </view>
      
      <!-- 所有用户都可以发布需求（互助模式） -->
      <view class="menu-item" @click="navigateTo('/pages/profile/my-tasks?type=published')">
        <text class="menu-text">我发布的任务</text>
        <text class="arrow"><uni-icons type="right" size="15"></uni-icons></text>
      </view>

      <view class="menu-item" @click="navigateTo('/pages/mall/orders')">
        <text class="menu-text">兑换记录</text>
        <text class="arrow"><uni-icons type="right" size="15"></uni-icons></text>
      </view>

      <view class="menu-item" @click="navigateTo('/pages/profile/video-favorites')">
        <text class="menu-text">视频收藏夹</text>
        <text class="arrow"><uni-icons type="right" size="15"></uni-icons></text>
      </view>

      <view class="menu-item" @click="navigateTo('/pages/profile/settings')">
        <text class="menu-text">设置</text>
        <text class="arrow"><uni-icons type="right" size="15"></uni-icons></text>
      </view>

      <view class="menu-item" @click="logout">
        <text class="menu-text">退出登录</text>
        <text class="arrow"><uni-icons type="right" size="15"></uni-icons></text>
      </view>
    </view>
	
	<view>
		<uni-popup ref="avatarPopup" mask-background-color="#000000" style="height: 100vh;">
<!-- 			<view class="goBack" :style="{top:(getStatusBarHeight())+'px'}" @click="toBack">
				<uni-icons type="back" size="36" color="grey"></uni-icons>
			</view> -->
			<view class="popup-container">

				<view class="popup-content">
					<image class="popup-avatar" :src="config.BASE_URL+getThumbUrl(userInfo.avatar) ||'/static/logo.png'" mode="aspectFill"></image>
				</view>
				<view class="popup-menu">
				  <view class="menu-item" @click="chooseImage">
					<text class="popup-menu-text">上传新头像</text>
					<uni-icons type="image" size="30" color="white"></uni-icons>
				  </view>

				</view>
			</view>

		</uni-popup>
	</view>
  </view>
  <TabBar currentPath="/pages/profile/index"/>
</template>

<script setup>
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import config from '@/utils/config.js';
import { getThumbUrl } from '../../utils/thumbUrl';

const avatarPopup = ref(null);
const userInfo = ref({});

// const getThumbUrl = (originalUrl) => {
//   if (!originalUrl) return ''
//   // 假设原图格式：/uploads/xxx.jpg
//   // 转换为：/uploads/thumbs/xxx_thumb.jpg
//   const parts = originalUrl.split('/')
//   const filename = parts.pop()
//   const nameWithoutExt = filename.substring(0, filename.lastIndexOf('.'))
//   const thumbFilename = `${nameWithoutExt}_thumb.jpg`
//   return `/uploads/thumbs/${thumbFilename}`
// }

// 获取可显示的头像 URL
const getAvatarUrl = (avatarPath) => {
  if (!avatarPath) return '/static/logo.png';
  // 如果已是完整 URL，直接返回
  if (avatarPath.startsWith('http://') || avatarPath.startsWith('https://')) {
    return avatarPath;
  }
  // 相对路径，拼接 BASE_URL（确保斜杠处理）
  const base = config.BASE_URL.endsWith('/') ? config.BASE_URL.slice(0, -1) : config.BASE_URL;
  const path = avatarPath.startsWith('/') ? avatarPath : '/' + avatarPath;
  return base + path;
};

const getRoleLabel = (role) => {
  const roles = {
    elderly: '长者',
    volunteer: '志愿者',
    family: '家属',
    admin: '管理员'
  };
  return roles[role] || '游客';
};

const openAvatarPopup = () => {
  if (avatarPopup.value) avatarPopup.value.open();
};

const chooseImage = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (res) => {
      const tempFilePath = res.tempFilePaths[0];
      uploadAvatar(tempFilePath);
    }
  });
};

// 上传图片到服务器获取 URL
const uploadAvatar = (tempFilePath) => {
  uni.uploadFile({
    url: `${config.BASE_URL}/api/upload`,
    filePath: tempFilePath,
    name: 'file',
    header: {
      Authorization: `Bearer ${uni.getStorageSync('token')}`
    },
    success: (res) => {
      const data = JSON.parse(res.data);
      if (data.url) {
        // 调用后端保存头像接口
        updateUserAvatar(data.url);
      } else {
        uni.showToast({ title: '上传失败', icon: 'none' });
      }
    },
    fail: (err) => {
      console.error(err);
      uni.showToast({ title: '上传失败', icon: 'none' });
    }
  });
};

// 保存头像 URL 到数据库
const updateUserAvatar = (avatarUrl) => {
  uni.request({
    url: `${config.BASE_URL}/api/auth/avatar`,
    method: 'PUT',
    header: {
      Authorization: `Bearer ${uni.getStorageSync('token')}`,
      'Content-Type': 'application/json'
    },
    data: { avatar: avatarUrl },
    success: (res) => {
      if (res.statusCode === 200 && res.data.user) {
        const newUser = res.data.user;
        userInfo.value = newUser;
        uni.setStorageSync('user', newUser);
        uni.showToast({ title: '头像更新成功', icon: 'success' });
        avatarPopup.value?.close();
      } else {
        uni.showToast({ title: res.data.message || '保存失败', icon: 'none' });
      }
    },
    fail: () => {
      uni.showToast({ title: '网络错误', icon: 'none' });
    }
  });
};

const navigateTo = (url) => {
  if (!userInfo.value.id) {
    return uni.navigateTo({ url: '/pages/auth/login' });
  }
  uni.navigateTo({ url });
};

const logout = () => {
  uni.removeStorageSync('token');
  uni.removeStorageSync('user');
  userInfo.value = {};
  uni.reLaunch({ url: '/pages/auth/login' });
};

onShow(() => {
  const user = uni.getStorageSync('user');
  if (user && user.id) {
    userInfo.value = user;
  } else {
    // 未登录跳转登录
    uni.navigateTo({ url: '/pages/auth/login' });
  }
});
</script>

<style scoped>
.container {
  padding: 20px;
  background-color: #f8f8f8;
  min-height: 100vh;
}

.header {
  background-color: white;
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  
}

.avatar {
  width: 60px;
  height: 60px;
  border-radius: 30px;
  margin-right: 15px;
  background-color: #eee;
}

.info {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.username {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 5px;
}

.role {
  font-size: 12px;
  color: #fff;
  background-color: #007AFF;
  padding: 2px 8px;
  border-radius: 10px;
  display: inline-block;
}

.points-card {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.label {
  font-size: 12px;
  color: #666;
}

.value {
  font-size: 24px;
  font-weight: bold;
  color: #ff9800;
}

.menu-list {
  background-color: white;
  border-radius: 10px;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #f0f0f0;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-icon {
  margin-right: 10px;
  font-size: 20px;
}

.menu-text {
  flex: 1;
  font-size: 16px;
  color: #333;
}



.arrow {
  color: #ccc;
}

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

@mixin flex {
	/* #ifndef APP-NVUE */
	display: flex;
	/* #endif */
	flex-direction: row;
}
.popup-container {
  position: relative; 
  margin-top: 40vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content:  space-between;
  min-height: 60vh;   /* 控制弹窗整体高度，可根据需要调整 */
  padding: 20px;
}

.popup-content {
  width: 280px;
  height: 280px;
  border-radius: 50%;
  background-color: #fff;
  overflow: hidden;
  /* margin-bottom: 20px;  /* 可选 */ 
}

.popup-avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.popup-menu {
  position: absolute;
  bottom: 100px;               /* 距离弹窗底部 10px */
  left: 50%;
  transform: translateX(-50%);
  width: 95%;
  background: rgba(58, 58, 58, 0.6);
  border-radius: 30px;
  padding: 8px 5px;
  /* 删除所有 margin-top / margin-bottom 负值 */
}

.popup-menu-text{
	flex: 1;
	font-size: 20px;
	color: #ffffff;
}

.popup-menu .menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px;
  /* border-bottom: 1px solid #f0f0f0; */
}
</style>
