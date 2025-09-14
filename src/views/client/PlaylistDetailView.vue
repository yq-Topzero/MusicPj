<template>
  <!-- 加载状态 -->
  <div v-if="loading" class="loading-container">
    <p>加载中...</p>
  </div>
  
  <!-- 错误状态 -->
  <div v-else-if="hasError" class="error-container">
    <p>{{ errorMessage }}</p>
    <el-button type="primary" size="small" @click="loadPlaylistData">重试</el-button>
  </div>
  
  <!-- 播放列表内容 -->
  <div v-else-if="playlist" class="playlist-detail-container">
    <SongListHead :playlist="playlist" :songs="songs" @playlist-deleted="handlePlaylistDeleted" />
    
    <!-- 有歌曲的情况 -->
    <SongList 
      v-if="songs.length > 0" 
      :songs="songs" 
      :playlistId="playlist.id"
      @delete-song="handleDeleteSong" 
      @add-song-to-playlist="handleAddSongToPlaylist" 
    />
    
    <!-- 空歌单状态 -->
    <div v-else class="empty-playlist-container">
      <div class="empty-icon">🎵</div>
      <p>这个歌单还没有歌曲</p>
      <p class="empty-hint">快去添加一些喜欢的歌曲吧！</p>
    </div>
  </div>
  
  <!-- 播放列表不存在 -->
  <div v-else class="not-found-container">
    <p>播放列表不存在或已被删除</p>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue';
import { useRoute } from 'vue-router';
import SongList from '../../components/SongList.vue';
import SongListHead from '../../components/SongListHead.vue';
import { getPlaylistDetail as apiGetPlaylistDetail, removeSongFromPlaylist } from '../../API';
import { ElMessage } from 'element-plus';

const route = useRoute();
const playlist = ref(null);
const songs = ref([]);
const loading = ref(true);
const hasError = ref(false);
const errorMessage = ref('');

// 当路由参数变化时，重新加载播放列表数据
const loadPlaylistData = async () => {
  const playlistId = parseInt(route.params.id);
  if (!isNaN(playlistId)) {
    loading.value = true;
    hasError.value = false;
    
    try {
      // 获取播放列表详情和歌曲列表
      const playlistData = await apiGetPlaylistDetail(playlistId);
      playlist.value = playlistData;
      songs.value = playlistData.songs || [];
    } catch (error) {
      hasError.value = true;
      errorMessage.value = '获取播放列表数据失败：' + (error.response?.data?.error || '未知错误');
      ElMessage.error(errorMessage.value);
      console.error('获取播放列表数据失败:', error);
    } finally {
      loading.value = false;
    }
  }
};

// 组件挂载时加载数据
onMounted(() => {
  loadPlaylistData();
});

// 监听路由参数变化
watch(() => route.params.id, () => {
  loadPlaylistData();
});

// 处理删除歌曲
const handleDeleteSong = async (songId) => {
  if (!playlist.value) return;
  
  try {
    await removeSongFromPlaylist(playlist.value.id, songId);
    // 从当前歌曲列表中过滤掉要删除的歌曲
    songs.value = songs.value.filter(song => song.id !== songId);
    
    // 更新播放列表的歌曲数量
    if (playlist.value.song_count) {
      playlist.value.song_count = Math.max(0, playlist.value.song_count - 1);
    }
    
    ElMessage.success('已从歌单中删除歌曲');
  } catch (error) {
    ElMessage.error('删除歌曲失败：' + (error.response?.data?.error || '未知错误'));
    console.error('删除歌曲失败:', error);
  }
};

// 处理添加到歌单
const handleAddSongToPlaylist = (song, targetPlaylist) => {
  // 这里只是简单的提示，实际项目中可能需要调用API或更新本地存储
  console.log(`已将歌曲 ${song.title} 添加到歌单 ${targetPlaylist.name}`);
};

// 处理歌单被删除的情况
const handlePlaylistDeleted = (playlistId) => {
  console.log(`歌单 ${playlistId} 已被删除`);
  // 设置playlist为null，这样会显示"播放列表不存在或已被删除"的提示
  playlist.value = null;
};
</script>

<style scoped>
.playlist-detail-container {
  padding: 0;
}

/* 加载状态样式 */
.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 300px;
  color: #999;
}

/* 错误状态样式 */
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  color: #f56c6c;
}

.error-container button {
  margin-top: 16px;
}

/* 空歌单状态样式 */
.empty-playlist-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400px;
  color: #999;
  text-align: center;
}

.empty-icon {
  font-size: 80px;
  margin-bottom: 20px;
  opacity: 0.5;
}

.empty-playlist-container p {
  margin: 8px 0;
  font-size: 18px;
}

.empty-hint {
  font-size: 14px;
  opacity: 0.8;
  margin-top: 12px;
}

/* 未找到样式 */
.not-found-container {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 300px;
  color: #999;
}
</style>