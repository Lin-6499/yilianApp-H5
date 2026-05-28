<template>
	<view class="tabbar-spacer">
		<view class="content" :style="{ zIndex }">
			<view class="tabber_box">
				<view v-for="(item,index) in tabBars" :key="index"
					:style="{width:`${ratio}%`,display:'flex',justifyContent:'space-around',margin: '24rpx 0'}">
					<view class="tabber_item" @click="onNav(item.pagePath)">
						<!-- <image v-if="currentPath === item.pagePath" :src="item.iconPath"></image> -->
						<!-- <image v-else :src="item.selectedIconPath"></image> -->
						<text
							:style="{
								fontWeight:'bolder',
								color:currentPath === item.pagePath ? item.selectedColor : item.color,
								fontSize:currentPath === item.pagePath ? item.selectedFontSize : item.fontSize
								}">{{item.name}}</text>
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
			const color = '#21212166';
			const selectedColor = '#2f2f2f';
			const fontSize = '15px';
			const selectedFontSize = '22px'
			return {
				tabBars: [
					{
						name: '首页',
						pagePath: '/pages/index/index',
						color,
						selectedColor,
						fontSize,
						selectedFontSize
					},
					{
						name: '互助',
						pagePath: '/pages/service/index',
						color,
						selectedColor,
						fontSize,
						selectedFontSize
					},
					{
						name: '健康',
						pagePath: '/pages/health/index',
						color,
						selectedColor,
						fontSize,
						selectedFontSize
					},
					{
						name: '社区',
						pagePath: '/pages/community/index',
						color,
						selectedColor,
						fontSize,
						selectedFontSize
					},
					{
						name: '我的',
						pagePath: '/pages/profile/index',
						color,
						selectedColor,
						fontSize,
						selectedFontSize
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