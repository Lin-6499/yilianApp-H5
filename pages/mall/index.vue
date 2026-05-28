<template>
  <view class="container">
    <view class="header">
      <text class="title">积分商城</text>
      <view class="header-actions">
        <view class="points-info" v-if="userPoints !== null">
          <text class="label">我的积分:</text>
          <text class="value">{{ userPoints }}</text>
        </view>
        <text class="history-link" @click="navigateToHistory">兑换记录</text>
      </view>
    </view>
    
    <scroll-view scroll-y class="product-list">
      <view v-if="loading" class="loading">加载中...</view>
      <view v-else-if="products.length === 0" class="empty">暂无商品</view>
      
      <view v-else class="product-grid">
        <view class="product-item" v-for="product in products" :key="product.id">
          <image class="product-image" :src="getThumbUrl(product.image_url) || '/static/logo.png'" mode="aspectFill"></image>
          <view class="product-info">
            <text class="product-name">{{ product.name }}</text>
            <text class="product-price">{{ product.price_points }} 积分</text>
            <text class="product-stock">库存: {{ product.stock }}</text>
            <button class="btn-exchange" @click="exchangeProduct(product)">兑换</button>
          </view>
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

const products = ref([]);
const loading = ref(true);
const userPoints = ref(null);

const fetchProducts = () => {
  loading.value = true;
  uni.request({
    url: `${config.BASE_URL}/api/products`,
    method: 'GET',
    success: (res) => {
      if (res.statusCode === 200) {
        products.value = res.data;
      } else {
        uni.showToast({ title: '获取商品失败', icon: 'none' });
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

const exchangeProduct = (product) => {
  const token = uni.getStorageSync('token');
  if (!token) {
    return uni.showToast({ title: '请先登录', icon: 'none' });
  }

  if (userPoints.value < product.price_points) {
    return uni.showToast({ title: '积分不足', icon: 'none' });
  }

  uni.showModal({
    title: '确认兑换',
    content: `确定消耗 ${product.price_points} 积分兑换 "${product.name}" 吗？`,
    success: (res) => {
      if (res.confirm) {
        uni.showLoading({ title: '兑换中...' });
        
        uni.request({
          url: `${config.BASE_URL}/api/products/${product.id}/exchange`,
          method: 'POST',
          header: {
            'Authorization': `Bearer ${token}`
          },
          success: (apiRes) => {
            if (apiRes.statusCode === 200) {
              uni.showToast({ title: '兑换成功' });
              // 更新本地积分
              userPoints.value -= product.price_points;
              const user = uni.getStorageSync('user');
              if (user) {
                  user.points = userPoints.value;
                  uni.setStorageSync('user', user);
              }
              fetchProducts(); // 刷新商品列表（库存）
            } else {
              uni.showToast({ title: apiRes.data.message || '兑换失败', icon: 'none' });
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

const navigateToHistory = () => {
  uni.navigateTo({ url: '/pages/mall/orders' });
};

onShow(() => {
  const user = uni.getStorageSync('user');
  if (user) {
    userPoints.value = user.points;
  }
  fetchProducts();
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

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.title {
  font-size: 18px;
  font-weight: bold;
}

.points-info {
  display: flex;
  align-items: center;
}

.label {
  font-size: 14px;
  color: #666;
  margin-right: 5px;
}

.value {
  font-size: 18px;
  font-weight: bold;
  color: #ff9800;
}

.history-link {
  font-size: 14px;
  color: #007AFF;
}

.product-list {
  height: calc(100vh - 80px);
}

.product-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}

.product-item {
  width: 48%;
  background-color: white;
  margin-bottom: 15px;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 2px 5px rgba(0,0,0,0.05);
  display: flex;
  flex-direction: column;
}

.product-image {
  width: 100%;
  height: 150px;
  background-color: #eee;
}

.product-info {
  padding: 10px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.product-name {
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 5px;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  height: 40px;
}

.product-price {
  color: #ff9800;
  font-weight: bold;
  margin-bottom: 5px;
}

.product-stock {
  font-size: 12px;
  color: #999;
  margin-bottom: 10px;
}

.btn-exchange {
  background-color: #007AFF;
  color: white;
  font-size: 12px;
  padding: 5px 0;
  border-radius: 20px;
  margin-top: auto;
  width: 100%;
}

.loading, .empty {
  text-align: center;
  padding: 20px;
  color: #999;
  width: 100%;
}
</style>
