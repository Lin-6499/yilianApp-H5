<template>
  <view class="container">
    <view class="header">
      <image src="/static/logo_1.png" mode="aspectFit" class="logo"></image>
      <text class="title">欢迎使用颐联智慧养老</text>
    </view>

    <!-- <CustomTabBar v-model="mode" /> -->
    <!-- <view class="form-box centered-card"> -->
  <UniTabs v-model="activeName">
	<UniTabPane name="first" label="账号登陆">
	  <view class="input-group">
		<text class="label">用户名</text>
		<input class="input" type="text" v-model="accountForm.username" placeholder="请输入用户名" />
	  </view>

	  <view class="input-group">
		<text class="label">密码</text>
		<input class="input" type="password" v-model="accountForm.password" placeholder="请输入密码" />
	  </view>

	  <button class="btn-primary" @click="handleAccountLogin" :loading="loading">登录</button>
	</UniTabPane>

	<UniTabPane name="second" label="手机号登陆">
	  <view class="input-group">
		<text class="label">手机号</text>
		<input class="input" type="number" v-model="phoneForm.phone" placeholder="请输入手机号" maxlength="11" />
	  </view>

	  <view class="input-group">
		<text class="label">验证码</text>
		<view class="sms-row">
		  <input class="input sms-input" type="text" v-model="phoneForm.code" placeholder="请输入验证码" maxlength="6" />
		  <button class="sms-btn" :disabled="sending || countdown > 0" @click="handleSendCode">
			{{ countdown > 0 ? `${countdown}s` : '发送验证码' }}
		  </button>
		</view>
	  </view>

	  <button class="btn-primary" @click="handlePhoneLogin" :loading="loading">手机号登录</button>
	</UniTabPane>
  </UniTabs>
    
    <view class="links">
      <text class="link" @click="goToRegister">没有账号？立即注册</text>
    </view>
  </view>
</template>

<script setup>
import { onUnmounted, reactive, ref } from 'vue';
import config from '@/utils/config.js';
import CustomTabBar from '@/components/CustomTabBar.vue';
import UniTabs from '@/components/UniTabs.vue';
import UniTabPane from '@/components/UniTabPane.vue';

const activeName = ref('first');

const mode = ref('account');
const loading = ref(false);
const sending = ref(false);
const countdown = ref(0);
const challengeToken = ref('');

const accountForm = reactive({
  username: '',
  password: ''
});

const phoneForm = reactive({
  phone: '',
  code: ''
});

let timer = null;

const request = (path, data) => new Promise((resolve, reject) => {
  uni.request({
    url: `${config.BASE_URL}/api/auth${path}`,
    method: 'POST',
    data,
    success: resolve,
    fail: reject
  });
});

const clearTimer = () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
};

const startCountdown = (seconds) => {
  clearTimer();
  countdown.value = seconds;
  timer = setInterval(() => {
    if (countdown.value <= 1) {
      clearTimer();
      countdown.value = 0;
      return;
    }

    countdown.value -= 1;
  }, 1000);
};

const saveLoginResult = (data) => {
  if (data?.token) {
    uni.setStorageSync('token', data.token);
  }

  if (data?.user) {
    uni.setStorageSync('user', data.user);
  }
};

const handleAccountLogin = async () => {
  if (!accountForm.username || !accountForm.password) {
    return uni.showToast({ title: '请输入用户名和密码', icon: 'none' });
  }

  loading.value = true;

  try {
    const res = await request('/login', accountForm);

    if (res.statusCode === 200) {
      saveLoginResult(res.data);
      uni.showToast({ title: '登录成功' });

      setTimeout(() => {
        uni.switchTab({ url: '/pages/index/index' });
      }, 800);
      return;
    }

    uni.showToast({ title: res.data?.message || '登录失败', icon: 'none' });
  } catch (error) {
    uni.showToast({ title: '网络请求失败', icon: 'none' });
    console.error(error);
  } finally {
    loading.value = false;
  }
};

const handleSendCode = async () => {
  if (!/^1[3-9]\d{9}$/.test(String(phoneForm.phone || '').trim())) {
    return uni.showToast({ title: '手机号格式错误', icon: 'none' });
  }

  sending.value = true;

  try {
    const res = await request('/sms/send', {
      phone: String(phoneForm.phone).trim(),
      purpose: 'login'
    });

    if (res.statusCode === 200) {
      challengeToken.value = res.data.challengeToken;
      startCountdown(Number(res.data.expiresIn || 60));
      uni.showToast({ title: '验证码已发送' });
      return;
    }

    uni.showToast({ title: res.data?.message || '发送失败', icon: 'none' });
  } catch (error) {
    uni.showToast({ title: '网络请求失败', icon: 'none' });
    console.error(error);
  } finally {
    sending.value = false;
  }
};

const handlePhoneLogin = async () => {
  if (!/^1[3-9]\d{9}$/.test(String(phoneForm.phone || '').trim())) {
    return uni.showToast({ title: '手机号格式错误', icon: 'none' });
  }

  if (!phoneForm.code || !challengeToken.value) {
    return uni.showToast({ title: '请先发送并填写验证码', icon: 'none' });
  }

  loading.value = true;

  try {
    const verifyRes = await request('/sms/verify', {
      phone: String(phoneForm.phone).trim(),
      code: String(phoneForm.code).trim(),
      purpose: 'login',
      challengeToken: challengeToken.value
    });

    if (verifyRes.statusCode !== 200) {
      uni.showToast({ title: verifyRes.data?.message || '验证码校验失败', icon: 'none' });
      return;
    }

    const loginRes = await request('/login/phone', {
      phone: String(phoneForm.phone).trim(),
      smsToken: verifyRes.data.smsToken
    });

    if (loginRes.statusCode === 200) {
      saveLoginResult(loginRes.data);
      uni.showToast({ title: '登录成功' });

      setTimeout(() => {
        uni.switchTab({ url: '/pages/index/index' });
      }, 800);
      return;
    }

    uni.showToast({ title: loginRes.data?.message || '手机号登录失败', icon: 'none' });
  } catch (error) {
    uni.showToast({ title: '网络请求失败', icon: 'none' });
    console.error(error);
  } finally {
    loading.value = false;
  }
};

const goToRegister = () => {
  uni.navigateTo({ url: '/pages/auth/register' });
};

onUnmounted(() => {
  clearTimer();
});
</script>

<style scoped>
.container {
  padding: 30px;
  background: linear-gradient(180deg, #f7fbff 0%, #ffffff 100%);
  min-height: 100vh;
  display: flex;
  overflow-y: auto;
  overflow-x: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  box-sizing: border-box; /* 必须加，让 padding 不撑大高度 */
}

.header {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 28px;
}

.logo {
  width: 84px;
  height: 84px;
  margin-bottom: 18px;
}

.title {
  font-size: 24px;
  font-weight: bold;
  color: #243447;
}

.tabs {
  display: flex;
  gap: 12px;
  margin-bottom: 18px;
}

.tab {
  flex: 1;
  text-align: center;
  padding: 14px 0;
  border-radius: 16px;
  background: #eef4ff;
  color: #4b5d77;
  font-size: 15px;
}

.tab.active {
  background: linear-gradient(135deg, #5b8def 0%, #2f6fed 100%);
  color: #fff;
  box-shadow: 0 10px 24px rgba(47, 111, 237, 0.24);
}

.form-box {
  width: 100%;
  max-width: 520px;
  background: rgba(255, 255, 255, 0.88);
  border-radius: 22px;
  padding: 22px;
  box-shadow: 0 18px 50px rgba(41, 72, 152, 0.1);
  backdrop-filter: blur(8px);
}

.centered-card {
  margin: 0 auto;
}

.input-group {
  margin-bottom: 18px;
}

.label {
  display: block;
  font-size: 15px;
  color: #5b6778;
  margin-bottom: 10px;
}

.input {
  width: 100%;
  height: 50px;
  background-color: #f4f7fb;
  border-radius: 14px;
  padding: 0 16px;
  box-sizing: border-box;
  font-size: 16px;
}

.sms-row {
  display: flex;
  gap: 12px;
}

.sms-input {
  flex: 1;
}

.sms-btn {
  width: 128px;
  height: 50px;
  line-height: 50px;
  font-size: 14px;
  border-radius: 14px;
  background: #edf3ff;
  color: #2456d6;
}

.sms-btn[disabled] {
  opacity: 0.55;
}

.btn-primary {
  width: 100%;
  height: 50px;
  line-height: 50px;
  background: linear-gradient(135deg, #2f6fed 0%, #5b8def 100%);
  color: white;
  font-size: 18px;
  border-radius: 16px;
  margin-top: 10px;
  box-shadow: 0 12px 24px rgba(47, 111, 237, 0.22);
}

.links {
  margin-top: 20px;
  text-align: center;
}

.link {
  color: #2f6fed;
  font-size: 14px;
}

</style>

<style>
page {
  --app-scale: 1;
  min-height: 100vh;
  overflow-y: auto;
}
</style>
