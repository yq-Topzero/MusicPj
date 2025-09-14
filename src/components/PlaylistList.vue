<template>
  <div class="playlist-list-container">
    <h2>我的播放列表</h2>
    
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <p>加载中...</p>
    </div>
    
    <!-- 空状态 -->
    <div v-else-if="hasNoPlaylists" class="empty-container">
      <div class="empty-icon">📝</div>
      <p>暂无播放列表</p>
      <p class="empty-hint">快去创建您的第一个播放列表吧！</p>
    </div>
    
    <!-- 播放列表 -->
    <div v-else class="playlist-grid">
      <div 
        v-for="playlist in playlists" 
        :key="playlist.id" 
        class="playlist-card"
        @click="goToPlaylist(playlist.id)"
      >
        <div class="cover-container">
          <img 
            :src="playlist.cover || 'https://picsum.photos/seed/default/200/200'" 
            :alt="playlist.name" 
            class="playlist-cover"
          >
          <div class="play-overlay">
            <svg class="play-icon" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z"/>
            </svg>
          </div>
        </div>
        <h3 class="playlist-name">{{ playlist.name }}</h3>
        <p class="playlist-info">我 · {{ playlist.song_count || 0 }}首</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../stores/user';
import { getPlaylists } from '../API';
import { ElMessage } from 'element-plus';

const router = useRouter();
const userStore = useUserStore();
const playlists = ref([]);
const loading = ref(true);
const hasNoPlaylists = ref(false);

// 获取用户的播放列表
const fetchPlaylists = async () => {
  if (!userStore.isLoggedIn) {
    loading.value = false;
    return;
  }
  
  loading.value = true;
  try {
    const response = await getPlaylists();
    playlists.value = response || [];
    hasNoPlaylists.value = playlists.value.length === 0;
  } catch (error) {
    ElMessage.error('获取播放列表失败：' + (error.response?.data?.error || '未知错误'));
    console.error('获取播放列表失败:', error);
    playlists.value = [];
    hasNoPlaylists.value = true;
  } finally {
    loading.value = false;
  }
};

// 组件挂载时获取数据
onMounted(() => {
  fetchPlaylists();
});

// 导航到播放列表详情页
function goToPlaylist(playlistId) {
  router.push(`/playlists/${playlistId}`);
}
</script>

<style scoped>
.playlist-list-container {
  padding: 20px;
}

.playlist-list-container h2 {
  margin-top: 0;
  margin-bottom: 20px;
  font-size: 24px;
}

.playlist-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
}

.playlist-card {
  cursor: pointer;
  transition: transform 0.2s;
}

.playlist-card:hover {
  transform: translateY(-5px);
}

.cover-container {
  position: relative;
  width: 100%;
  padding-bottom: 100%;
  overflow: hidden;
}

.playlist-cover {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}

.play-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s;
}

.playlist-card:hover .play-overlay {
  opacity: 1;
}

.play-icon {
  width: 40px;
  height: 40px;
  color: white;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
}

.playlist-name {
  margin-top: 10px;
  margin-bottom: 5px;
  font-size: 14px;
  font-weight: normal;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.playlist-info {
  margin: 0;
  font-size: 12px;
  color: #999;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 加载状态样式 */
.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #999;
}

/* 空状态样式 */
.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  color: #999;
  text-align: center;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-container p {
  margin: 4px 0;
  font-size: 16px;
}

.empty-hint {
  font-size: 14px;
  opacity: 0.8;
}
</style>