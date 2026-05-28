<template>
  <view class="upload-box">
    <!-- 已选中的本地图片（显示缩略图） -->
    <view
      class="upload-item"
      v-for="(item, index) in localFileList"
      :key="index"
      @tap="previewImage(item)"
    >
      <image :src="item.tempFilePath" class="upload-img" mode="aspectFill"></image>
      <view class="delete-btn" @tap.stop="removeImage(index)">
        <text class="icon">×</text>
      </view>
    </view>

    <!-- 上传按钮 -->
    <view
      class="upload-btn"
      v-if="localFileList.length < maxCount"
      @tap="chooseImage"
    >
      <text class="plus">+</text>
      <text>点击添加</text>
    </view>
  </view>
</template>

<script setup>
import { ref, defineProps, defineEmits } from 'vue'

const props = defineProps({
  maxCount: { type: Number, default: 9 },
  maxSize: { type: Number, default: 2 } // MB
})

// 内部存储临时图片列表，每个元素 { tempFilePath, size, name? }
const localFileList = ref([])

// 选择图片
const chooseImage = () => {
  const remain = props.maxCount - localFileList.value.length
  if (remain <= 0) return

  uni.chooseImage({
    count: remain,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (res) => {
      const tempFiles = res.tempFiles || []  // 小程序有此数组，普通 H5 可通过 tempFilePaths 构造
      const paths = res.tempFilePaths

      // 处理每个选择的文件
      for (let i = 0; i < paths.length; i++) {
        const filePath = paths[i]
        const fileInfo = tempFiles[i] || { size: 0, name: '' }
        // 校验大小
        if (fileInfo.size / 1024 / 1024 > props.maxSize) {
          uni.showToast({ title: `图片 ${fileInfo.name || i+1} 超过 ${props.maxSize}MB`, icon: 'none' })
          continue
        }
        localFileList.value.push({
          tempFilePath: filePath,
          size: fileInfo.size,
          name: fileInfo.name
        })
      }
    }
  })
}

// 删除本地图片
const removeImage = (index) => {
  localFileList.value.splice(index, 1)
}

// 预览图片
const previewImage = (item) => {
  uni.previewImage({
    urls: localFileList.value.map(i => i.tempFilePath),
    current: item.tempFilePath
  })
}

// ----- 对外暴露的方法 -----
// 获取所有待上传的临时文件路径（供父组件调用）
const getTempFiles = () => {
  return localFileList.value.map(item => item.tempFilePath)
}

// 清空所有已选图片（发布成功或重置表单时使用）
const clearFiles = () => {
  localFileList.value = []
}

// 定义组件可以调用的方法
defineExpose({
  getTempFiles,
  clearFiles
})
</script>

<style scoped>
/* 仿 el-upload 样式 */
.upload-box {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 10px;
}

.upload-item {
  width: 100px;
  height: 100px;
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #eee;
}

.upload-img {
  width: 100%;
  height: 100%;
}

.delete-btn {
  position: absolute;
  top: 0;
  right: 0;
  width: 24px;
  height: 24px;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

.upload-btn {
  width: 100px;
  height: 100px;
  border: 1px dashed #ccc;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 12px;
}

.plus {
  font-size: 24px;
  margin-bottom: 4px;
}
</style>