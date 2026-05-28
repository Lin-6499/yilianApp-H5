<template>
	<view style="height: 180rpx;">
		<view class="content" :style="{zIndex}">
			<view class="tabber_box">
				<view v-for="(item,index) in tabBars" :key="index"
					:style="{width:`${ratio}%`,display:'flex',justifyContent:'space-around',margin: '24rpx 0'}">
					<view class="tabber_item" @click="onNav(item.pagePath)">
						<image v-if="currentPath === item.pagePath" :src="item.iconPath"></image>
						<image v-else :src="item.selectedIconPath"></image>
						<text
							:style="{color:currentPath === item.pagePath ? item.selectedColor : item.color}">{{item.name}}</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>
 
<script>
	export default {
		props: {
			currentPath: { // 当前页面路径
				type: String,
				default: '/pages/index/index',
			},
			zIndex: { // 界面层级
				type: Number,
				default: 10
			}
 
		},
		data() {
			const color = '#FFFFFF66';
			const selectedColor = '#FFF';
			return {
				tabBars: [{
						name: '首页',
						iconPath: '../../static/tabbar/index.png',
						selectedIconPath: '../../static/tabbar/selectd_index.png',
						pagePath: '/pages/index/index',
						color,
						selectedColor,
					},
					{
						name: '邀请',
						iconPath: '../../static/tabbar/lnvite.png',
						selectedIconPath: '../../static/tabbar/selectd_lnvite.png',
						pagePath: '/pages/lnvite/index',
						color,
						selectedColor,
					},
					{
						name: 'VIP',
						iconPath: '../../static/tabbar/vip.png',
						selectedIconPath: '../../static/tabbar/selectd_vip.png',
						pagePath: '/pages/vip/index',
						color,
						selectedColor,
					},
					{
						name: '我的',
						iconPath: '../../static/tabbar/my.png',
						selectedIconPath: '../../static/tabbar/selectd_my.png',
						pagePath: '/pages/my/index',
						color,
						selectedColor,
					},
 
				],
				ratio: 0,
				isLogin: false,
			}
		},
		mounted() {
			this.ratio = 100 / this.tabBars.length;
            uni.hideTabBar();
		},
		methods: {
			onNav(url) {
					if (this.currentPath !== url) uni.switchTab({
						url
					});
			}
		}
	}
</script>
 
<style lang="scss" scoped>
	@import './index.scss';
</style>