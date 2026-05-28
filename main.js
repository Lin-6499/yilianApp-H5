/* #ifdef H5 */
// import VConsole from 'vconsole'
// new VConsole()
/* #endif */

import App from './App'

// #ifndef VUE3
import Vue from 'vue'
import './uni.promisify.adaptor'
import TabBar from '@/components/TabBar'

Vue.config.productionTip = false
App.mpType = 'app'
const app = new Vue({
  ...App
})
app.$mount()
Vue.component('TabBar', TabBar)
// #endif

// #ifdef VUE3
import { createSSRApp } from 'vue'
import TabBar from '@/components/TabBar'
export function createApp() {
  const app = createSSRApp(App)
  app.component('TabBar',TabBar)
  return {
    app
  }
}
// #endif