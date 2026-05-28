<template>
  <view class="container">
    <view class="header">
      <text class="title">社区生活</text>
      <view class="tab-nav">
        <view
          class="tab-item"
          :class="{ active: activeTab === 'activity' }"
          @click="switchTab('activity')"
        >
          社区活动
        </view>
        <view
          class="tab-item"
          :class="{ active: activeTab === 'neighbor' }"
          @click="switchTab('neighbor')"
        >
          邻里分享
        </view>
        <view
          class="tab-item"
          :class="{ active: activeTab === 'university' }"
          @click="switchTab('university')"
        >
          老年大学
        </view>
      </view>
    </view>

    <scroll-view v-if="activeTab === 'activity'" scroll-y class="activity-list">
      <view v-if="loading" class="loading">加载中...</view>
      <view v-else-if="activities.length === 0" class="empty">暂无活动</view>
      
      <view v-else class="activity-item" v-for="activity in activities" :key="activity.id">
        <view class="image-container">
            <image class="activity-image" :src="config.UPLOAD_BASE_URL+activity.image_url || '/static/logo.png'" mode="aspectFill"></image>
            <view class="status-badge" :class="getActivityStatus(activity).class">
                {{ getActivityStatus(activity).text }}
            </view>
        </view>
        
        <view class="activity-body">
          <text class="activity-title">{{ activity.title }}</text>
          
          <view class="activity-row">
            <text class="label">开始时间：</text>
            <text class="value">{{ formatDate(activity.start_time) }}</text>
          </view>
          
          <view class="activity-row">
            <text class="label">结束时间：</text>
            <text class="value">{{ formatDate(activity.end_time) }}</text>
          </view>
          
          <view class="activity-row">
            <text class="label">地点：</text>
            <text class="value">{{ activity.location }}</text>
          </view>
          
          <view class="activity-row">
            <text class="label">报名：</text>
            <text class="value">
              {{ activity.current_participants || 0 }} 
              <text v-if="activity.max_participants > 0">/ {{ activity.max_participants }}</text>
              <text v-else>人</text>
            </text>
          </view>
          
          <view class="activity-desc">
            {{ activity.description }}
          </view>
          
          <button 
            class="btn-join" 
            :disabled="isFull(activity) || getActivityStatus(activity).code !== 'upcoming'"
            @click="joinActivity(activity)"
          >
            {{ getButtonText(activity) }}
          </button>
        </view>
      </view>
    </scroll-view>

    <scroll-view v-else scroll-y class="neighbor-list">
      <view class="pinned-section">
        <view class="section-header">
          <view class="section-title">今日置顶</view>
        </view>
        <view class="pinned-box">
          <view v-if="pinnedLoading" class="loading">置顶加载中...</view>
          <swiper v-else-if="pinnedPosts.length > 0" class="pinned-swiper" indicator-dots indicator-color="#d8e4ff" indicator-active-color="#007AFF" autoplay interval="4000" duration="500" circular>
            <swiper-item v-for="post in pinnedPosts" :key="`pinned-${post.id}`" class="pinned-swiper-item" @click="openPostDetail(post)">
              <view class="pinned-card">
                <view class="pinned-card-top">
                  <view class="pinned-badge">置顶</view>
                  <text class="pinned-time">{{ formatDate(post.created_at) }}</text>
                </view>
                <text class="pinned-title">{{ post.real_name || post.username || '邻里用户' }}</text>
                <text class="pinned-content">{{ post.content }}</text>
                <view class="pinned-tags" v-if="post.tags && post.tags.length">
                  <text class="pinned-tag" v-for="tag in post.tags.slice(0, 3)" :key="`pinned-${post.id}-${tag}`">#{{ tag }}</text>
                </view>
                <view class="pinned-meta">
                  <text>❤️ {{ post.like_count || 0 }}</text>
                  <text>💬 {{ post.comment_count || 0 }}</text>
                </view>
              </view>
            </swiper-item>
          </swiper>
          <text v-else class="empty small">{{ pinnedLoadFailed ? '置顶内容加载失败' : '暂无置顶帖子' }}</text>
        </view>
      </view>

      <view v-if="neighborLoading" class="loading">加载中...</view>
      <view v-else-if="neighborPosts.length === 0" class="empty">暂无邻里分享</view>

      <view v-else class="post-item" v-for="post in neighborPosts" :key="post.id">
        <view class="post-header" @click="openPostDetail(post)">
          <image class="author-avatar" :src="config.BASE_URL+post.avatar || '/static/logo.png'" mode="aspectFill"></image>
          <view class="author-info">
            <text class="author-name">{{ post.real_name || post.username || '邻里用户' }}</text>
            <text class="post-time">{{ formatDate(post.created_at) }}</text>
          </view>
          <view class="tag-list" v-if="post.tags && post.tags.length">
            <text class="tag-chip" v-for="tag in post.tags.slice(0, 3)" :key="tag">#{{ tag }}</text>
          </view>
        </view>

        <view class="post-content" @click="openPostDetail(post)">
          {{ post.content }}
        </view>

        <view class="post-images" v-if="post.image_urls && post.image_urls.length" @click="openPostDetail(post)">
          <image
            v-for="(img, idx) in post.image_urls.slice(0, 3)"
            :key="`${post.id}-${idx}`"
            class="post-image"
            :src="config.BASE_URL+img"
            mode="aspectFill"
          ></image>
        </view>

        <view class="post-actions">
          <view class="action-item" @click="toggleLike(post)">
            <text class="action-icon">{{ post.liked_by_me ? '❤️' : '🤍' }}</text>
            <text class="action-text">{{ post.like_count || 0 }}</text>
          </view>
          <view class="action-item" @click="openPostDetail(post)">
            <text class="action-icon">💬</text>
            <text class="action-text">{{ post.comment_count || 0 }}</text>
          </view>
        </view>
      </view>
    </scroll-view>

    <button v-if="activeTab === 'neighbor'" class="publish-fab" @click="showPublishModal = true">+</button>

    <view class="modal-mask" v-if="showPublishModal" @click="closePublishModal">
      <view class="modal-content" @click.stop>
        <view class="modal-header">发布邻里分享</view>
        <view class="modal-body">
          <view class="form-item">
            <text class="form-label">内容</text>
            <textarea
              class="textarea"
              v-model="publishForm.content"
              maxlength="500"
              placeholder="分享一下社区生活吧..."
            ></textarea>
          </view>

          <view class="form-item">
            <text class="form-label">图片URL（每行一条，最多9条）</text>
			<UpLoad ref="uploadRef" :maxCount="9" :maxSize="2"/>
<!--           <textarea
              class="textarea small"
              v-model="publishForm.image_urls_text"
              placeholder="https://example.com/a.jpg"
            ></textarea> -->
          </view>

          <view class="form-item">
            <text class="form-label">推荐标签（最多3个）</text>
            <view class="tag-option-list">
              <view
                v-for="tag in suggestedTags"
                :key="tag"
                class="tag-chip selectable"
                :class="{ active: isPublishTagSelected(tag) }"
                @click="togglePublishTag(tag)"
              >
                #{{ tag }}
              </view>
            </view>
          </view>

          <view class="form-item">
            <text class="form-label">自定义标签</text>
            <view class="tag-input-row">
              <input
                class="input tag-input"
                v-model="publishForm.tags_text"
                placeholder="输入后点击添加，可用逗号分隔"
                @confirm="addCustomTags"
              />
              <button class="tag-add-btn" @click="addCustomTags">添加</button>
            </view>
            <text class="tag-hint">已选 {{ selectedTags.length }}/{{ maxPublishTags }} 个标签</text>
            <view v-if="selectedTags.length" class="selected-tag-list">
              <view
                v-for="tag in selectedTags"
                :key="`selected-${tag}`"
                class="tag-chip selectable active"
                @click="togglePublishTag(tag)"
              >
                #{{ tag }}<text class="tag-remove">×</text>
              </view>
            </view>
          </view>
        </view>
        <view class="modal-footer">
          <button class="btn-cancel" @click="closePublishModal">取消</button>
          <button class="btn-confirm" @click="submitPost">发布</button>
        </view>
      </view>
    </view>

    <view class="modal-mask" v-if="showDetailModal" @click="closeDetailModal">
      <view class="modal-content detail" @click.stop>
        <view class="modal-header">帖子详情</view>
        <scroll-view scroll-y class="modal-body detail-body">
          <view v-if="detailLoading" class="loading">加载中...</view>
          <view v-else-if="!currentPost">暂无详情</view>
          <view v-else>
            <view class="detail-author">{{ currentPost.real_name || currentPost.username || '邻里用户' }}</view>
            <view class="detail-time">{{ formatDate(currentPost.created_at) }}</view>
            <view class="detail-content">{{ currentPost.content }}</view>

            <view v-if="currentPost.tags && currentPost.tags.length" class="post-tags detail-tags">
              <text class="tag-chip" v-for="tag in currentPost.tags" :key="`detail-tag-${tag}`">#{{ tag }}</text>
            </view>

            <view class="post-images" v-if="currentPost.image_urls && currentPost.image_urls.length">
              <image
                v-for="(img, idx) in currentPost.image_urls"
                :key="`detail-${idx}`"
                class="post-image"
                :src="config.BASE_URL+img"
                mode="aspectFill"
				@click="previewImageInDetail(idx)"
				@error="onImageError"
              ></image>
            </view>

            <view class="post-actions detail-actions">
              <view class="action-item" @click="toggleLike(currentPost)">
                <text class="action-icon">{{ currentPost.liked_by_me ? '❤️' : '🤍' }}</text>
                <text class="action-text">{{ currentPost.like_count || 0 }}</text>
              </view>
            </view>

            <view class="comment-title">评论（{{ comments.length }}）</view>
            <view v-if="commentLoading" class="loading small">评论加载中...</view>
            <view v-else-if="comments.length === 0" class="empty small">暂无评论</view>

            <view v-else class="comment-list">
              <view class="comment-item" v-for="comment in comments" :key="comment.id">
                <text class="comment-author">{{ comment.real_name || comment.username || '用户' }}</text>
                <text class="comment-content">{{ comment.content }}</text>
                <text class="comment-time">{{ formatDate(comment.created_at) }}</text>
              </view>
            </view>
          </view>
        </scroll-view>
        <view class="comment-editor">
          <input
            class="comment-input"
            v-model="commentText"
            maxlength="500"
            placeholder="写下你的评论..."
          />
          <button class="comment-btn" @click="submitComment">发送</button>
        </view>
      </view>
    </view>
  </view>
  <TabBar currentPath="/pages/community/index"/>
</template>

<script setup>
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import config from '@/utils/config.js';
import UpLoad from '@/components/upload'

const uploadRef = ref(null)

const activities = ref([]);
const loading = ref(true);
const activeTab = ref('activity');

const neighborPosts = ref([]);
const neighborLoading = ref(false);
const pinnedPosts = ref([]);
const pinnedLoading = ref(false);
const pinnedLoadFailed = ref(false);
const showPublishModal = ref(false);
const showDetailModal = ref(false);
const detailLoading = ref(false);
const commentLoading = ref(false);

const currentPost = ref(null);
const comments = ref([]);
const commentText = ref('');
const selectedTags = ref([]);
const maxPublishTags = 3;
const suggestedTags = ['求助', '生活分享', '二手置换', '寻物启事', '邻里互助', '便民信息', '活动分享', '经验分享'];

const publishForm = ref({
  content: '',
  image_urls_text: '',
  tags_text: ''
});

const onImageError = (e) => {
  console.error('图片加载失败详情:', e.detail);
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}:${date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()}`;
};

// 预览详情模态框中的图片
const previewImageInDetail = (currentIdx) => {
  if (!currentPost.value || !currentPost.value.image_urls || !currentPost.value.image_urls.length) return;
  
  const urls = currentPost.value.image_urls.map(img => config.BASE_URL + img);
  const currentUrl = urls[currentIdx];
  
  uni.previewImage({
    current: currentUrl,   // 当前显示的图片链接（必需）
    urls: urls             // 需要预览的图片链接列表
  });
};

const getActivityStatus = (activity) => {
    const now = new Date();
    const start = new Date(activity.start_time);
    const end = new Date(activity.end_time);
    
    if (now < start) {
        return { code: 'upcoming', text: '即将开始', class: 'status-upcoming' };
    } else if (now >= start && now <= end) {
        return { code: 'ongoing', text: '正在进行', class: 'status-ongoing' };
    } else {
        return { code: 'ended', text: '已结束', class: 'status-ended' };
    }
};


// 上传单张图片到服务器，返回图片 URL
const uploadSingleImage = (tempFilePath) => {
  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: `${config.BASE_URL}/api/upload`, // 后端图片上传接口
      filePath: tempFilePath,
      name: 'file',
      header: {
        Authorization: `Bearer ${uni.getStorageSync('token')}`
      },
      success: (res) => {
        try {
          const data = JSON.parse(res.data);
          if (data.url) {
            resolve(data.url);
          } else {
            reject(new Error('上传成功但未返回url'));
          }
        } catch (e) {
          reject(e);
        }
      },
      fail: (err) => {
        reject(err);
      }
    });
  });
};

// 批量上传图片，输入临时路径数组，输出 URL 数组
const uploadImages = async (tempFilePaths) => {
  if (!tempFilePaths || tempFilePaths.length === 0) return [];
  
  // 并发上传（注意：如果图片数量过多，后端压力大，可改用串行或限制并发）
  const uploadPromises = tempFilePaths.map(path => uploadSingleImage(path));
  const urls = await Promise.all(uploadPromises);
  return urls;
};


const getButtonText = (activity) => {
    const status = getActivityStatus(activity).code;
    if (status === 'ended') return '已结束';
    if (status === 'ongoing') return '正在进行'; // 假设正在进行中也不能报名，或者可以改为'立即加入'
    if (isFull(activity)) return '名额已满';
    return '立即报名';
};

const isFull = (activity) => {
  if (activity.max_participants <= 0) return false;
  return activity.current_participants >= activity.max_participants; // Note: current_participants is just a count, logic might need adjustment if using real participant table count
};

const fetchActivities = () => {
  loading.value = true;
  uni.request({
    url: `${config.BASE_URL}/api/activities`,
    method: 'GET',
    success: (res) => {
      if (res.statusCode === 200) {
        activities.value = res.data;
      } else {
        uni.showToast({ title: '获取活动失败', icon: 'none' });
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

const parseArray = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return String(value).split(/[\n,，]/).map((item) => item.trim()).filter(Boolean);
  }
};

const normalizeTagText = (value) => String(value || '').replace(/^#+/, '').trim().replace(/\s+/g, ' ');

const splitTagInput = (value) => String(value || '')
  .split(/[\n,，]/)
  .map((item) => normalizeTagText(item))
  .filter(Boolean);

const uniqueTags = (tags) => {
  const result = [];
  const seen = new Set();

  for (const tag of tags) {
    const normalized = normalizeTagText(tag);
    if (!normalized || seen.has(normalized)) {
      continue;
    }

    seen.add(normalized);
    result.push(normalized);

    if (result.length >= maxPublishTags) {
      break;
    }
  }

  return result;
};

const normalizeTagList = (value) => uniqueTags(Array.isArray(value) ? value : parseArray(value));

const normalizeNeighborPost = (post) => ({
  ...post,
  image_urls: parseArray(post.image_urls),
  tags: normalizeTagList(post.tags),
  liked_by_me: !!post.liked_by_me
});

const updatePostReactionState = (postId, liked, likeCount) => {
  if (currentPost.value && currentPost.value.id === postId) {
    currentPost.value = {
      ...currentPost.value,
      liked_by_me: liked,
      like_count: likeCount
    };
  }

  neighborPosts.value = neighborPosts.value.map((item) => {
    if (item.id !== postId) {
      return item;
    }

    return {
      ...item,
      liked_by_me: liked,
      like_count: likeCount
    };
  });

  pinnedPosts.value = pinnedPosts.value.map((item) => {
    if (item.id !== postId) {
      return item;
    }

    return {
      ...item,
      liked_by_me: liked,
      like_count: likeCount
    };
  });
};

const isPublishTagSelected = (tag) => selectedTags.value.includes(normalizeTagText(tag));

const togglePublishTag = (tag) => {
  const normalizedTag = normalizeTagText(tag);

  if (!normalizedTag) {
    return;
  }

  if (selectedTags.value.includes(normalizedTag)) {
    selectedTags.value = selectedTags.value.filter((item) => item !== normalizedTag);
    return;
  }

  if (selectedTags.value.length >= maxPublishTags) {
    uni.showToast({ title: `最多选择${maxPublishTags}个标签`, icon: 'none' });
    return;
  }

  selectedTags.value = [...selectedTags.value, normalizedTag];
};

const addCustomTags = () => {
  const customTags = splitTagInput(publishForm.value.tags_text);

  if (customTags.length === 0) {
    return;
  }

  const nextTags = uniqueTags([...selectedTags.value, ...customTags]);
  if (nextTags.length === selectedTags.value.length) {
    uni.showToast({ title: '标签已存在或已达上限', icon: 'none' });
    return;
  }

  selectedTags.value = nextTags;
  publishForm.value.tags_text = '';
};

const collectPublishTags = () => uniqueTags([...selectedTags.value, ...splitTagInput(publishForm.value.tags_text)]);

const fetchNeighborPosts = () => {
  neighborLoading.value = true;
  const token = uni.getStorageSync('token');

  uni.request({
    url: `${config.BASE_URL}/api/neighbors/posts?page=1&limit=20`,
    method: 'GET',
    header: token ? { Authorization: `Bearer ${token}` } : {},
    success: (res) => {
      if (res.statusCode === 200) {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        neighborPosts.value = list.map(normalizeNeighborPost);
		console.log(res)
      } else {
        uni.showToast({ title: res.data?.message || '获取邻里分享失败', icon: 'none' });
      }
    },
    fail: () => {
      uni.showToast({ title: '网络请求失败', icon: 'none' });
    },
    complete: () => {
      neighborLoading.value = false;
    }
  });
};

const fetchPinnedPosts = () => {
  pinnedLoading.value = true;
  pinnedLoadFailed.value = false;
  pinnedPosts.value = [];

  const token = uni.getStorageSync('token');

  uni.request({
    url: `${config.BASE_URL}/api/neighbors/posts?page=1&limit=5&pinned=1`,
    method: 'GET',
    header: token ? { Authorization: `Bearer ${token}` } : {},
    success: (res) => {
      if (res.statusCode === 200) {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        pinnedPosts.value = list.map(normalizeNeighborPost);
      } else {
        pinnedLoadFailed.value = true;
      }
    },
    fail: () => {
      pinnedLoadFailed.value = true;
    },
    complete: () => {
      pinnedLoading.value = false;
    }
  });
};

const switchTab = (tab) => {
  if (tab === 'university') {
    uni.navigateTo({ url: '/pages/university/index' });
    return;
  }
  activeTab.value = tab;
  if (tab === 'activity' && activities.value.length === 0) {
    fetchActivities();
  }
  if (tab === 'neighbor') {
    fetchPinnedPosts();
    fetchNeighborPosts();
  }
};

const closePublishModal = () => {
  showPublishModal.value = false;
  selectedTags.value = [];
  publishForm.value = {
    content: '',
    image_urls_text: '',
    tags_text: ''
  };
};

const submitPost = async () => {
  const token = uni.getStorageSync('token');
  if (!token) {
    return uni.showToast({ title: '请先登录', icon: 'none' });
  }

  const content = String(publishForm.value.content || '').trim();
  if (!content) {
    return uni.showToast({ title: '请输入帖子内容', icon: 'none' });
  }

  // 获取组件中的临时图片路径
  const tempFilePaths = uploadRef.value ? uploadRef.value.getTempFiles() : [];
  
  // 如果有图片，先上传到服务器
  let imageUrls = [];
  if (tempFilePaths.length) {
    uni.showLoading({ title: '上传图片中...', mask: true });
    try {
      imageUrls = await uploadImages(tempFilePaths);
    } catch (err) {
      uni.hideLoading();
      uni.showToast({ title: '图片上传失败，请重试', icon: 'none' });
      console.error('上传图片失败', err);
      return;
    }
    uni.hideLoading();
  }

  const tags = collectPublishTags();

  uni.showLoading({ title: '发布中...' });
  uni.request({
    url: `${config.BASE_URL}/api/neighbors/posts`,
    method: 'POST',
    header: {
      Authorization: `Bearer ${token}`
    },
    data: {
      content,
      image_urls: imageUrls,
      tags
    },
    success: (res) => {
      if (res.statusCode === 201) {
        uni.showToast({ title: '发布成功' });
        // 清空组件内的图片列表
        if (uploadRef.value) uploadRef.value.clearFiles();
        closePublishModal();
        // 刷新邻里分享列表
        fetchNeighborPosts();
        fetchPinnedPosts();
      } else {
        uni.showToast({ title: res.data?.message || '发布失败', icon: 'none' });
      }
    },
    fail: () => {
      uni.showToast({ title: '网络请求失败', icon: 'none' });
    },
    complete: () => {
      uni.hideLoading();
    }
  });
};
// const submitPost = () => {
//   const token = uni.getStorageSync('token');
//   if (!token) {
//     return uni.showToast({ title: '请先登录', icon: 'none' });
//   }

//   const content = String(publishForm.value.content || '').trim();
//   if (!content) {
//     return uni.showToast({ title: '请输入帖子内容', icon: 'none' });
//   }
// 	console.log(uploadRef.value.getTempFiles())
	
//   const image_urls = String(publishForm.value.image_urls_text || '')
//     .split(/\n|,/) 
//     .map((item) => item.trim())
//     .filter(Boolean)
//     .slice(0, 9);
// 	console.log('image_urls',image_urls)
//   const tags = collectPublishTags();

//   uni.showLoading({ title: '发布中...' });
//   uni.request({
//     url: `${config.BASE_URL}/api/neighbors/posts`,
//     method: 'POST',
//     header: {
//       Authorization: `Bearer ${token}`
//     },
//     data: {
//       content,
//       image_urls,
//       tags
//     },
//     success: (res) => {
//       if (res.statusCode === 201) {
//         uni.showToast({ title: '发布成功' });
//         closePublishModal();
//         fetchNeighborPosts();
//       } else {
//         uni.showToast({ title: res.data?.message || '发布失败', icon: 'none' });
//       }
//     },
//     fail: () => {
//       uni.showToast({ title: '网络请求失败', icon: 'none' });
//     },
//     complete: () => {
//       uni.hideLoading();
//     }
//   });
// };

const fetchPostDetail = (postId) => {
  detailLoading.value = true;
  const token = uni.getStorageSync('token');
  uni.request({
    url: `${config.BASE_URL}/api/neighbors/posts/${postId}`,
    method: 'GET',
    header: token ? { Authorization: `Bearer ${token}` } : {},
    success: (res) => {
      if (res.statusCode === 200 && res.data?.data) {
        currentPost.value = normalizeNeighborPost(res.data.data);
      } else {
        uni.showToast({ title: res.data?.message || '获取详情失败', icon: 'none' });
      }
    },
    fail: () => {
      uni.showToast({ title: '网络请求失败', icon: 'none' });
    },
    complete: () => {
      detailLoading.value = false;
    }
  });
};

const fetchComments = (postId) => {
  commentLoading.value = true;
  uni.request({
    url: `${config.BASE_URL}/api/neighbors/posts/${postId}/comments?page=1&limit=50`,
    method: 'GET',
    success: (res) => {
      if (res.statusCode === 200) {
        comments.value = Array.isArray(res.data?.data) ? res.data.data : [];
      } else {
        uni.showToast({ title: res.data?.message || '获取评论失败', icon: 'none' });
      }
    },
    fail: () => {
      uni.showToast({ title: '网络请求失败', icon: 'none' });
    },
    complete: () => {
      commentLoading.value = false;
    }
  });
};

const openPostDetail = (post) => {
  showDetailModal.value = true;
  commentText.value = '';
  fetchPostDetail(post.id);
  fetchComments(post.id);
};

const closeDetailModal = () => {
  showDetailModal.value = false;
  currentPost.value = null;
  comments.value = [];
  commentText.value = '';
};

const toggleLike = (post) => {
  const token = uni.getStorageSync('token');
  if (!token) {
    return uni.showToast({ title: '请先登录', icon: 'none' });
  }

  uni.request({
    url: `${config.BASE_URL}/api/neighbors/posts/${post.id}/like`,
    method: 'POST',
    header: {
      Authorization: `Bearer ${token}`
    },
    success: (res) => {
      if (res.statusCode === 200) {
        const liked = !!res.data?.liked;
        const likeCount = Number(res.data?.like_count || 0);

        updatePostReactionState(post.id, liked, likeCount);
      } else {
        uni.showToast({ title: res.data?.message || '点赞失败', icon: 'none' });
      }
    },
    fail: () => {
      uni.showToast({ title: '网络请求失败', icon: 'none' });
    }
  });
};

const submitComment = () => {
  if (!currentPost.value) return;

  const token = uni.getStorageSync('token');
  if (!token) {
    return uni.showToast({ title: '请先登录', icon: 'none' });
  }

  const content = String(commentText.value || '').trim();
  if (!content) {
    return uni.showToast({ title: '请输入评论内容', icon: 'none' });
  }

  uni.request({
    url: `${config.BASE_URL}/api/neighbors/posts/${currentPost.value.id}/comments`,
    method: 'POST',
    header: {
      Authorization: `Bearer ${token}`
    },
    data: { content },
    success: (res) => {
      if (res.statusCode === 201) {
        commentText.value = '';
        fetchComments(currentPost.value.id);
        fetchPostDetail(currentPost.value.id);
        fetchNeighborPosts();
        fetchPinnedPosts();
      } else {
        uni.showToast({ title: res.data?.message || '评论失败', icon: 'none' });
      }
    },
    fail: () => {
      uni.showToast({ title: '网络请求失败', icon: 'none' });
    }
  });
};

const joinActivity = (activity) => {
  const token = uni.getStorageSync('token');
  if (!token) {
    return uni.showToast({ title: '请先登录', icon: 'none' });
  }

  uni.showModal({
    title: '确认报名',
    content: `确定要报名参加 "${activity.title}" 吗？`,
    success: (res) => {
      if (res.confirm) {
        uni.showLoading({ title: '报名中...' });
        
        uni.request({
          url: `${config.BASE_URL}/api/activities/${activity.id}/join`,
          method: 'POST',
          header: {
            'Authorization': `Bearer ${token}`
          },
          success: (apiRes) => {
            if (apiRes.statusCode === 200) {
              uni.showToast({ title: '报名成功' });
              fetchActivities(); // 刷新列表
            } else {
              uni.showToast({ title: apiRes.data.message || '报名失败', icon: 'none' });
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

onShow(() => {
  if (activeTab.value === 'university') {
    activeTab.value = 'activity';
  }
  if (activeTab.value === 'activity') {
    fetchActivities();
  } else {
    fetchPinnedPosts();
    fetchNeighborPosts();
  }
});
</script>

<style scoped>
.container { 
    padding: 10px; 
    background-color: #f8f8f8; 
    min-height: 100vh; 
    display: flex; /* 添加这行 */
    flex-direction: column; /* 添加这行，让子元素垂直排列 */
}

.header {
	position: fixed;
	top: 0;
	right: 0;
	left: 0;
	z-index: 999;
  padding: 15px;
  background-color: white;
  margin-bottom: 10px;
  border-radius: 8px;
}

.title {
  font-size: 18px;
  font-weight: bold;
  display: block;
  text-align: left;
  padding-left: 20px;
  padding-top: 15px;
  margin-bottom: 12px;
}

.tab-nav {
  display: flex;
  background-color: #f3f6fa;
  border-radius: 22px;
  padding: 4px;
  margin-bottom: 10px;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 8px 0;
  border-radius: 18px;
  font-size: 14px;
  color: #666;
}

.tab-item.active {
  color: #fff;
  background-color: #007aff;
}

.btn-publish {
  margin: 0;
  background-color: #ff9500;
  color: #fff;
  border-radius: 20px;
  line-height: 1.8;
  font-size: 14px;
}

.activity-list {
  flex: 1;
  
}

.neighbor-list {
  flex: 1;
}

.activity-item {
  background-color: white;
  margin-bottom: 15px;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 2px 5px rgba(0,0,0,0.05);
}

.image-container {
    position: relative;
    height: 180px;
}

.status-badge {
    position: absolute;
    top: 10px;
    right: 10px;
    padding: 5px 10px;
    border-radius: 20px;
    font-size: 12px;
    color: white;
    font-weight: bold;
    z-index: 10;
}

.status-upcoming {
    background-color: #007AFF; /* 蓝色：即将开始 */
}

.status-ongoing {
    background-color: #4cd964; /* 绿色：正在进行 */
}

.status-ended {
    background-color: #999; /* 灰色：已结束 */
}

.activity-image {
  width: 100%;
  height: 100%;
  background-color: #eee;
}

.activity-body {
  padding: 15px;
}

.activity-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 10px;
  display: block;
  color: #333;
}

.activity-row {
  margin-bottom: 5px;
  font-size: 14px;
}

.label {
  color: #666;
}

.value {
  color: #333;
}

.activity-desc {
  margin-top: 10px;
  margin-bottom: 15px;
  color: #666;
  font-size: 14px;
  line-height: 1.5;
  background-color: #f9f9f9;
  padding: 10px;
  border-radius: 4px;
}

.btn-join {
  background-color: #007AFF;
  color: white;
  font-size: 16px;
  border-radius: 25px;
}

.btn-join[disabled] {
  background-color: #ccc;
  color: #fff;
}

.loading, .empty {
  text-align: center;
  padding: 20px;
  color: #999;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.section-title {
  font-size: 18px;
  font-weight: bold;
  display: block;
  color: #333;
  border-left: 4px solid #007AFF;
  padding-left: 10px;
}

.pinned-section {
  margin-bottom: 14px;
}

.pinned-box {
  background: linear-gradient(180deg, #f4f8ff 0%, #ffffff 100%);
  border-radius: 14px;
  overflow: hidden;
}

.pinned-swiper {
  width: 100%;
  height: 180px;
}

.pinned-swiper-item {
  width: 100%;
  height: 100%;
}

.pinned-card {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  padding: 14px 16px 16px;
  border-radius: 14px;
  background: linear-gradient(135deg, #eaf2ff 0%, #ffffff 58%, #f8fbff 100%);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-shadow: inset 0 0 0 1px rgba(0, 122, 255, 0.08);
}

.pinned-card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.pinned-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: #007aff;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
}

.pinned-time {
  font-size: 12px;
  color: #8b98b4;
}

.pinned-title {
  display: block;
  margin-top: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #1f2a44;
}

.pinned-content {
  display: block;
  margin-top: 8px;
  font-size: 14px;
  line-height: 1.6;
  color: #3a4660;
  max-height: 48px;
  overflow: hidden;
}

.pinned-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}

.pinned-tag {
  font-size: 12px;
  color: #007aff;
  background: rgba(0, 122, 255, 0.08);
  padding: 3px 8px;
  border-radius: 999px;
}

.pinned-meta {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 12px;
  font-size: 12px;
  color: #7a869a;
}

.publish-fab {
  position: fixed;
  right: 20px;
  bottom: calc(60px + env(safe-area-inset-bottom));
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, #007aff 0%, #2f93ff 100%);
  color: #fff;
  font-size: 34px;
  font-weight: 300;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 14px 28px rgba(0, 122, 255, 0.28);
  z-index: 998;
  padding: 0;
  border: none;
}

.post-item {
  background-color: #fff;
  border-radius: 10px;
  padding: 12px;
  margin-bottom: 12px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
}

.post-header {
  display: flex;
  align-items: center;
}

.author-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  margin-right: 10px;
}

.author-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.author-name {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.post-time {
  margin-top: 2px;
  font-size: 12px;
  color: #999;
}

.tag-list {
  display: flex;
  gap: 6px;
}

.tag-chip {
  font-size: 11px;
  color: #007aff;
  background: #e9f2ff;
  padding: 3px 8px;
  border-radius: 10px;
}

.tag-chip.selectable {
  border: 1px solid transparent;
}

.tag-chip.active {
  color: #fff;
  background: #007aff;
}

.tag-option-list,
.selected-tag-list,
.post-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-input-row {
  display: flex;
  gap: 8px;
}

.tag-input {
  flex: 1;
}

.tag-add-btn {
  margin: 0;
  padding: 0 14px;
  line-height: 1.8;
  border-radius: 18px;
  background: #f3f6fa;
  color: #333;
  font-size: 13px;
}

.tag-hint {
  display: block;
  margin-top: 6px;
  font-size: 12px;
  color: #999;
}

.tag-remove {
  margin-left: 4px;
  font-size: 14px;
  line-height: 1;
}

.detail-tags {
  margin-top: 10px;
}

.post-tags {
  margin-top: 8px;
}

.post-content {
  margin-top: 10px;
  color: #333;
  line-height: 1.6;
  font-size: 14px;
}

.post-images {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.post-image {
  width: calc(33.333% - 4px);
  height: 90px;
  border-radius: 6px;
  background-color: #f1f1f1;
}

.post-actions {
  margin-top: 10px;
  display: flex;
  gap: 20px;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.action-icon {
  font-size: 16px;
}

.action-text {
  font-size: 14px;
  color: #666;
}

.modal-mask {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.modal-content {
  width: 86%;
  background: #fff;
  border-radius: 10px;
  overflow: hidden;
}

.modal-content.detail {
  width: 92%;
  max-height: 88vh;
  display: flex;
  flex-direction: column;
}

.modal-header {
  text-align: center;
  font-size: 16px;
  font-weight: 600;
  padding: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-body {
  padding: 12px;
}

.detail-body {
  max-height: 60vh;
}

.modal-footer {
  display: flex;
  border-top: 1px solid #f0f0f0;
}

.btn-cancel,
.btn-confirm {
  flex: 1;
  margin: 0;
  border-radius: 0;
  font-size: 15px;
}

.btn-confirm {
  color: #007aff;
}

.form-item {
  margin-bottom: 10px;
}

.form-label {
  display: block;
  font-size: 13px;
  color: #666;
  margin-bottom: 6px;
}

.input,
.textarea {
  border: 1px solid #e3e5e8;
  border-radius: 6px;
  padding: 8px;
  font-size: 14px;
  width: 100%;
}

.textarea {
  min-height: 100px;
}

.textarea.small {
  min-height: 80px;
}

.detail-author {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.detail-time {
  margin-top: 4px;
  font-size: 12px;
  color: #999;
}

.detail-content {
  margin-top: 10px;
  font-size: 14px;
  color: #333;
  line-height: 1.6;
}

.detail-actions {
  margin-top: 10px;
  margin-bottom: 10px;
}

.comment-title {
  font-size: 14px;
  color: #333;
  margin-bottom: 10px;
  border-top: 1px solid #f1f1f1;
  padding-top: 10px;
}

.comment-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.comment-item {
  background: #f8f9fb;
  border-radius: 8px;
  padding: 8px;
}

.comment-author {
  font-size: 13px;
  color: #333;
  font-weight: 600;
}

.comment-content {
  margin-top: 4px;
  font-size: 14px;
  color: #444;
  line-height: 1.5;
  display: block;
}

.comment-time {
  margin-top: 4px;
  font-size: 11px;
  color: #999;
  display: block;
}

.comment-editor {
  display: flex;
  gap: 8px;
  padding: 10px;
  border-top: 1px solid #f0f0f0;
}

.comment-input {
  flex: 1;
  border: 1px solid #d9dbe0;
  border-radius: 20px;
  padding: 8px 12px;
  font-size: 14px;
}

.comment-btn {
  margin: 0;
  line-height: 1.8;
  border-radius: 18px;
  padding: 0 14px;
  font-size: 14px;
  background: #007aff;
  color: #fff;
}

.small {
  padding: 8px 0;
}


</style>