<template>
  <MusicPlayer />
  <div class="main-layout">
    <aside class="sidebar">
      <h2>缘缘乐乐</h2>
      <nav>
        <RouterLink to="/">主页</RouterLink>
        <div class="playlists-section">
          <div class="section-header">
            <span>我的列表</span>
            <el-button 
              v-if="userStore.isLoggedIn"
              type="text" 
              size="small" 
              @click="handleCreatePlaylist"
              class="create-playlist-btn"
            >
              +
            </el-button>
          </div>
          <RouterLink to="/playlists" class="view-all-link">所有的歌单</RouterLink>
          <div v-if="playlists.length > 0" class="playlist-links">
            <RouterLink 
              v-for="playlist in playlists" 
              :key="playlist.id" 
              :to="`/playlists/${playlist.id}`"
              class="playlist-link"
            >
              {{ playlist.name }}
            </RouterLink>
          </div>
          <div v-else-if="!loadingPlaylists" class="empty-playlists">
            <p>暂无播放列表</p>
            <p>点击上方+号创建</p>
          </div>
        </div>
      </nav>
      <nav v-if="userStore.isLoggedIn && userStore.userInfo?.id === 1">
        <RouterLink to="/admin">后台管理</RouterLink>
      </nav>
    </aside>
    <main class="content">
      <RouterView />
    </main>
</div>
<SimpleCreatePlaylistDialog 
  v-model:visible="showCreateDialog" 
  @success="handlePlaylistCreated" 
/>
</template>

<script setup>
import { RouterLink, RouterView } from 'vue-router'
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '../stores/user.js'
import { useRouter } from 'vue-router'
import MusicPlayer from '../components/MusicPlayer.vue'
import SimpleCreatePlaylistDialog from '../components/SimpleCreatePlaylistDialog.vue'
import { getPlaylists, createPlaylist } from '../API'
// 用户store
const userStore = useUserStore()
const router = useRouter()

// 响应式数据
const playlists = ref([])
const loadingPlaylists = ref(false)
const showCreateDialog = ref(false)

// 处理注销
function handleLogout() {
  userStore.logout()
  ElMessage.success('注销成功')
  router.push('/login')
}

// 处理创建播放列表点击
function handleCreatePlaylist() {
  showCreateDialog.value = true
}

// 处理创建播放列表成功
function handlePlaylistCreated(playlistName) {
  createPlaylist({ name: playlistName })
    .then(newPlaylist => {
      ElMessage.success('创建播放列表成功')
      // 将新创建的播放列表添加到列表开头
      playlists.value.unshift(newPlaylist)
      // 如果列表超过10个，移除最后一个
      if (playlists.value.length > 10) {
        playlists.value.pop()
      }
    })
    .catch(error => {
      ElMessage.error('创建播放列表失败：' + (error.response?.data?.error || '未知错误'))
    })
}

// 获取用户的播放列表
async function fetchUserPlaylists() {
  if (!userStore.isLoggedIn || loadingPlaylists.value) return
  
  loadingPlaylists.value = true
  try {
    const response = await getPlaylists()
    playlists.value = response.slice(0, 10)
  } catch (error) {
    console.error('获取播放列表失败:', error)
  } finally {
    loadingPlaylists.value = false
  }
}

// 组件挂载时获取播放列表
onMounted(() => {
  fetchUserPlaylists()
})
</script>

<style scoped>
.main-layout {
  width:100%;
  height: 100vh;
  -ms-overflow-style: none;
}
.sidebar {
  overflow-y: auto;
  position:fixed;
  top:0;
  left:0;
  min-width:200px;
  width: 220px;
  height:100%;
  background-color:#333;
  padding: 20px;

  flex-shrink: 0;
  box-sizing: border-box;
}
.sidebar h2 {
  margin-top: 0;
  color: white;
}

/* 用户信息区域样式 */
.user-info {
  margin: 10px 0;
  text-align: center;
}

.username {
  color: white;
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 8px;
}

.logout-btn {
  background-color: #f44336;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s;
}

.logout-btn:hover {
  background-color: #d32f2f;
}

.login-link {
  display: block;
  text-align: center;
  color: #42b983;
  font-weight: bold;
  padding: 8px 0;
}
.sidebar nav {
  display: flex;
  flex-direction: column;
}
.sidebar nav a {
  margin: 10px 0;
  text-decoration: none;
  color: white;
  transition: color 0.2s;
}
.sidebar nav a.router-link-exact-active {
  color: #42b983;
  font-weight: bold;
}

/* 播放列表链接样式 */
.playlist-links {
  display:flex;
  flex-direction: column;
  justify-content: center;
  padding-top: 5px;
  padding-bottom: 5px;
}

.playlist-link {
  align-items: center;
  width:100%;
  height:40px;
  margin: 5px 0 !important;
  transition: all 0.2s;
}

.playlists-section {
  margin-bottom: 10px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
}

.create-playlist-btn {
  color: #fff;
  font-size: 20px;
  padding: 0 8px;
  line-height: 1;
}

.view-all-link {
  display: block;
  font-size: 12px;
  color: #999;
  margin-bottom: 10px;
  text-decoration: none;
}

.view-all-link:hover {
  color: #fff;
}

.playlist-links {
  max-height: 200px;
  overflow-y: auto;
}

.playlist-link {
  display: block;
  padding: 3px 0;
  font-size: 14px;
  color: #ccc;
  text-decoration: none;
  opacity: 0.7;
  transition: opacity 0.2s, color 0.2s;
}

.playlist-link:hover {
  opacity: 1;
  color: #fff;
}

.empty-playlists {
  text-align: center;
  padding: 20px 0;
  color: #666;
  font-size: 12px;
}

.empty-playlists p {
  margin: 2px 0;
}
.content {
  position:absolute;
  left:220px;
  width:88.5vw;
  height:100vh;
  margin-top:72px;
  padding:5vw;
  box-sizing: border-box;
  
  /* scrollbar-width: none; */
}

.content::-webkit-scrollbar {
  width: 12px;
  height:8px;
}

/* 滚动条上的滑块 */
.content::-webkit-scrollbar-thumb {
  background: #888; /* 滑块颜色 */
  border-radius: 6px; /* 滑块圆角 */
  width: 12px;    /* 垂直滚动条宽度 */
  height:8px;
}

/* 侧边栏滚动条样式 */
.sidebar::-webkit-scrollbar {
  width: 6px;
}

.sidebar::-webkit-scrollbar-track {
  background: #555;
}

.sidebar::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 3px;
}

.sidebar::-webkit-scrollbar-thumb:hover {
  background: #aaa;
}


.create-playlist-btn{
  z-index:9000;
}
</style>