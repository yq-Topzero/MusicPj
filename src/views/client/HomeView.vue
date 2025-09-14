<template>
  <div class="music-list-container">
    <div class="search-bar">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索"
        prefix-icon="Search"
        suffix-icon="el-icon-search"
        @input="handleSearch"
        clearable
      />
    </div>
    <div class="header-actions" v-if="!loading && !error && songs && songs.length > 0">
      <el-button type="primary" @click="playAllSongs">
        播放全部
      </el-button>
    </div>
    <div v-loading="loading" class="song-list-wrapper">
      <SongList 
        v-if="!error && songs && songs.length > 0"
        :songs="filteredSongs"
        @delete-song="handleDeleteSong"
        @add-song-to-playlist="handleAddToPlaylist"
      />
      <div v-else-if="!loading && !error && songs && songs.length === 0" class="empty-message">
        暂无歌曲数据
      </div>
      <div v-else class="error-message">
        {{ error }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getSongs } from '@/API'
import SongList from '../../components/SongList.vue'
import { usePlayerStore } from '@/stores/player'

const playerStore = usePlayerStore()
const searchKeyword = ref('')
const loading = ref(false)
const error = ref('')
const songs = ref([])

// 过滤歌曲
const filteredSongs = computed(() => {
  if (!songs.value || songs.value.length === 0) return []
  if (!searchKeyword.value.trim()) return songs.value
  const keyword = searchKeyword.value.toLowerCase()
  return songs.value.filter(song => {
    // 确保 song 是一个对象
    if (!song) return false;
    
    // 检查每个属性是否存在，如果存在则转为小写并检查是否包含关键词
    const hasNameMatch = song.name && song.name.toLowerCase().includes(keyword);
    const hasArtistMatch = song.artist && song.artist.toLowerCase().includes(keyword);
    const hasAlbumMatch = song.album && song.album.toLowerCase().includes(keyword);
    
    return hasNameMatch || hasArtistMatch || hasAlbumMatch;
  })
})

// 处理搜索
function handleSearch() {
  // 搜索逻辑已在computed中实现
}

// 播放全部歌曲
function playAllSongs() {
  if (songs.value && songs.value.length > 0) {
    playerStore.setPlaylistAndPlay(songs.value, 0)
    ElMessage.success('开始播放全部歌曲')
  }
}

// 处理删除歌曲（这里可以添加实际的删除逻辑）
function handleDeleteSong(songId) {
  ElMessage.info(`删除歌曲 ID: ${songId}`)
}

// 处理添加到歌单（这里可以添加实际的添加逻辑）
function handleAddToPlaylist(song, playlist) {
  ElMessage.success(`已将《${song.name}》添加到${playlist.name}`)
}

// 获取歌曲数据
async function fetchSongs() {
  loading.value = true
  error.value = ''
  try {
    
    const songsData = await getSongs()
    // 确保songsData是数组
    songs.value = Array.isArray(songsData) ? songsData : []
  } catch (err) {
    // error.value = '获取歌曲数据失败'
    // console.error('获取歌曲数据异常:', err)
    ElMessage.error('获取歌曲数据失败')
    songs.value = [] // 确保songs始终为数组
  } finally {
    loading.value = false
  }
}

// 组件挂载时获取数据
onMounted(() => {
  fetchSongs()
})
</script>

<style scoped>
.music-list-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.search-bar {
  margin-bottom: 20px;
}

.header-actions {
  margin-bottom: 15px;
}

.song-list-wrapper {
  min-height: 400px;
}

.error-message {
  color: #f56c6c;
  text-align: center;
  padding: 20px;
}

.empty-message {
  text-align: center;
  padding: 20px;
  color: #909399;
}

.music-player {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
}
</style>