<template>
  <view class="container">
    <view class="header">
      <text class="title">注册颐联账号</text>
      <text class="subtitle">先完成手机号验证码校验，再提交注册信息</text>
    </view>

    <view class="form-box">
      <view class="input-group">
        <text class="label">用户名</text>
        <input class="input" type="text" v-model="form.username" placeholder="请输入用户名" />
      </view>

      <view class="input-group">
        <text class="label">密码</text>
        <input class="input" type="password" v-model="form.password" placeholder="请输入密码" />
      </view>

      <view class="input-group">
        <text class="label">手机号</text>
        <input class="input" type="number" v-model="form.phone" placeholder="请输入手机号" maxlength="11" />
      </view>

      <view class="input-group">
        <text class="label">验证码</text>
        <view class="sms-row">
          <input class="input sms-input" type="text" v-model="form.code" placeholder="请输入验证码" maxlength="6" />
          <button class="sms-btn" :disabled="sending || countdown > 0" @click="handleSendCode">
            {{ countdown > 0 ? `${countdown}s` : '发送验证码' }}
          </button>
        </view>
      </view>

      <view class="input-group">
        <text class="label">选择角色</text>
        <radio-group @change="onRoleChange" class="role-group">
          <label class="radio">
            <radio value="elderly" :checked="form.role === 'elderly'" /> 老年人
          </label>
          <label class="radio">
            <radio value="volunteer" :checked="form.role === 'volunteer'" /> 志愿者
          </label>
          <label class="radio">
            <radio value="family" :checked="form.role === 'family'" /> 家属
          </label>
        </radio-group>
      </view>

      <button class="btn-primary" @click="handleRegister" :loading="loading">注册并登录</button>

      <view class="links">
        <text class="link" @click="goToLogin">已有账号？立即登录</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { onUnmounted, reactive, ref } from 'vue';
import config from '@/utils/config.js';

const form = reactive({
  username: '',
  password: '',
  phone: '',
  code: '',
  role: 'elderly'
});

const loading = ref(false);
const sending = ref(false);
const countdown = ref(0);
const challengeToken = ref('');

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

const onRoleChange = (e) => {
  form.role = e.detail.value;
};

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

const handleSendCode = async () => {
  if (!/^1[3-9]\d{9}$/.test(String(form.phone || '').trim())) {
    return uni.showToast({ title: '手机号格式错误', icon: 'none' });
  }

  sending.value = true;

  try {
    const res = await request('/sms/send', {
      phone: String(form.phone).trim(),
      purpose: 'register'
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

const handleRegister = async () => {
  if (!form.username || !form.password || !form.phone || !form.code) {
    return uni.showToast({ title: '请填写所有必填项', icon: 'none' });
  }

  if (!challengeToken.value) {
    return uni.showToast({ title: '请先发送并校验验证码', icon: 'none' });
  }

  loading.value = true;

  try {
    const verifyRes = await request('/sms/verify', {
      phone: String(form.phone).trim(),
      code: String(form.code).trim(),
      purpose: 'register',
      challengeToken: challengeToken.value
    });

    if (verifyRes.statusCode !== 200) {
      uni.showToast({ title: verifyRes.data?.message || '验证码校验失败', icon: 'none' });
      return;
    }

    const registerPayload = {
      username: form.username,
      password: form.password,
      phone: String(form.phone).trim(),
      role: form.role,
      smsToken: verifyRes.data.smsToken
    };

    const res = await request('/register', registerPayload);

    if (res.statusCode === 201) {
      if (res.data?.token) {
        uni.setStorageSync('token', res.data.token);
      }

      if (res.data?.user) {
        uni.setStorageSync('user', res.data.user);
      }

      uni.showToast({ title: '注册成功' });
      setTimeout(() => {
        uni.switchTab({ url: '/pages/index/index' });
      }, 800);
      return;
    }

    uni.showToast({ title: res.data?.message || '注册失败', icon: 'none' });
  } catch (error) {
    uni.showToast({ title: '网络请求失败', icon: 'none' });
    console.error(error);
  } finally {
    loading.value = false;
  }
};

const goToLogin = () => {
  uni.redirectTo({ url: '/pages/auth/login' });
};

onUnmounted(() => {
  clearTimer();
});
</script>

<style scoped>
.container {
  padding: 40px;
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
  margin-bottom: 24px;
  text-align: center;
}

.title {
  font-size: 22px;
  font-weight: bold;
  color: #243447;
}

.subtitle {
  display: block;
  margin-top: 8px;
  font-size: 13px;
  color: #7a8699;
}

.form-box {
  width: 90%;
  max-width: 500px;
  margin: 0 auto; 
  background: rgba(255, 255, 255, 0.88);
  border-radius: 22px;
  padding: 22px;
  box-shadow: 0 18px 50px rgba(41, 72, 152, 0.1);
  backdrop-filter: blur(8px);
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

.role-group {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-top: 10px;
  flex-wrap: wrap;
}

.radio {
  font-size: 15px;
  color: #415166;
}

.btn-primary {
  width: 100%;
  height: 50px;
  line-height: 50px;
  background: linear-gradient(135deg, #2f6fed 0%, #5b8def 100%);
  color: white;
  font-size: 18px;
  border-radius: 16px;
  margin-top: 20px;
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
