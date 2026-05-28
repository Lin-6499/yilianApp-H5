// 环境配置
const ENV = {
  DEV: {
    BASE_URL: 'http://localhost:3000'        // 本地开发（可选）
  },
  DEBUG: {
    BASE_URL: 'https://43.138.138.136:4000'                         // H5 开发代理（配合 HBuilderX/manifest 代理）
  },
  PROD: {
    BASE_URL: 'https://43.138.138.136:4000'  // ⭐ 你的公网 API 地址
  },
  UPLOAD: {
    BASE_URL: 'https://43.138.138.136:3100'  // ⭐ 你的公网 API 地址
  },
};

const GDB_KEY = {
  WEIXIN: '3346ec33ff6b44446d7d840221dd674e',
  WEB: 'e45c598b6700af6919375e99bc25a1ad',
  APP: '1dfd7aee612b5deba0c875a8226460f8'
};

// 根据运行环境自动选择配置
let CURRENT_ENV;
// #ifdef H5
// H5 调试时使用 DEBUG（相对路径 + Vite proxy）
if (process.env.NODE_ENV === 'production') {
  CURRENT_ENV = ENV.PROD;
} else {
  CURRENT_ENV = ENV.DEBUG;
}
// #endif

// #ifndef H5
// App、小程序等：开发时用 DEV（需局域网 IP），生产时用 PROD
if (process.env.NODE_ENV === 'production') {
  CURRENT_ENV = ENV.PROD;
} else {
  // 开发 App 时需要改为你的电脑局域网 IP，例如 'http://192.168.1.100:3000'
  CURRENT_ENV = ENV.DEV;
}
// #endif

export default {
  BASE_URL: CURRENT_ENV.BASE_URL,
  UPLOAD_BASE_URL: ENV.UPLOAD.BASE_URL,
  GDB_KEY
};