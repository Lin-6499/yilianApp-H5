<script>
	import { applyAppFontScale } from './utils/font-scale.js'
	
	export default {
		globalData: {
			fontScale: 1
		},
		onLaunch: function() {
			    // #ifdef APP-PLUS
			    plus.navigator.closeSplashscreen(); // 强制手动关闭启动图
			    // #endif
			console.log('===== App onLaunch 开始 =====');
			applyAppFontScale()
			console.log('App Launch')
		},
		onShow: function() {
			applyAppFontScale()
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		}
	}
</script>

<style>

	/*每个页面公共css */
	page {
		font-size: calc(28rpx * var(--app-scale, 1));
		overflow-x: hidden;
		background-color: #f5f5f5;
	}
/* 	全局隐藏滚动条
	::-webkit-scrollbar {
	  display: none;
	  width: 0;
	  height: 0;
	}
	
	* {
	  scrollbar-width: none;
	  -ms-overflow-style: none;
	} */
	
</style>
