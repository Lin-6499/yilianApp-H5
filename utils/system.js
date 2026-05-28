export const  getStatusBarHeight = ()=>uni.getSystemInfoSync().statusBarHeight || 0
export const  getTitleBarHeight = ()=>{
	if(uni.getMenuButtonBoundingClientRect){
		let {top,height} = uni.getMenuButtonBoundingClientRect()
		return (top - getStatusBarHeight())*2 + height
	}else{
		return 40
	}
}
export const navBarHeight = ()=>getStatusBarHeight()+getTitleBarHeight()






