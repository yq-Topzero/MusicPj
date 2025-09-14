<template>
  <div class="song-list-container">
    <template v-if="songs && songs.length > 0">
      <table class="song-table">
        <thead>
          <tr>
            <th></th>
            <th>歌曲</th>
            <th>歌手</th>
            <th>专辑</th>
            <th>时长</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(song, index) in songs"
            :key="song.id"
            class="song-row"
            :class="{ 'playing-row': song.id === playerStore.getCurrentSongId() }"
          >
            <td class="index-cell" >{{index + 1 }}</td>
            <td @click="playSong(song)">
              <div class="title-cell">
                <div class="cover-container">
                  <template v-if="song.id === playerStore.getCurrentSongId() ">
                    <img :src="getUrl(song.cover_url)" alt="cover" class="song-cover" style="filter: blur(2px);
  transition: filter 0.2s;"/>
                  </template>
                  <template v-else>
                    <img :src="getUrl(song.cover_url)" alt="cover" class="song-cover" />
                  </template>
                  
                  <!-- 当前行就是正在播放的歌曲 -->
                  <template v-if="song.id === playerStore.getCurrentSongId()">
                     
                    <div v-if="playerStore.isPlaying" class="playing-icon"  >
                        <!-- 波动条 -->
                        <svg width="16" height="16" viewBox="0 0 20 16"> 
                      <!-- 第一个波动条 -->
                    <rect x="0" y="6" width="3" height="10" fill="currentColor"> 
                  <animate attributeName="y" values="6;12;6" dur="0.7s" repeatCount="indefinite"/>
                  <animate attributeName="height" values="10;4;10" dur="0.7s" repeatCount="indefinite"/>
                  </rect>   
  
                  <!-- 第二个波动条 -->
                          <rect x="6" y="3" width="3" height="13" fill="currentColor"> 
                              <animate attributeName="y" values="3;10;3" dur="0.7s" begin="0.1s" repeatCount="indefinite"/>
                            <animate attributeName="height" values="13;6;13" dur="0.7s" begin="0.1s" repeatCount="indefinite"/>
                  </rect> 
  
                    <!-- 第三个波动条 -->
                     <rect x="12" y="1" width="3" height="15" fill="currentColor"> 
    
                      <animate attributeName="y" values="1;8;1" dur="0.7s" begin="0.2s" repeatCount="indefinite"/>  
                      <animate attributeName="height" values="15;8;15" dur="0.7s" begin="0.2s" repeatCount="indefinite"/>
                      </rect> 
                        </svg>
                    </div>
                    <div v-else class="play-overlay" style="opacity: 1;">
                        <svg class="play-icon" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M8 5v14l11-7z"/>
                        </svg>
                      </div>
                  </template>

                  <!-- <template v-else>
                    <div class="cover-overlay">
                      <span class="hover-play">
                        <img src="../assets/img/8.png" alt="pause"></img>
                      </span>
                    </div>
                  </template> -->
                  <!-- 封面虚化效果 -->
                  <div class="play-overlay">
                    <svg class="play-icon" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                  </div>
                </div>
                <span>{{ song.title }}</span>
              </div>
            </td>
            <td>{{ song.artist }}</td>
            <td>{{ song.album }}</td>
            <td>{{ song.duration }}</td>
            <td>
              <div class="more-icon" @click.stop="showMoreMenu(song, $event)">
                <img src="../assets/img/10.png" alt="more"></img>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- 更多选项弹窗 -->
      <div v-if="showMenu" class="more-menu" :style="menuStyle">
        <div class="menu-item" @click="deleteFromPlaylist">从歌单删除</div>
        <div class="menu-item" @mouseenter.stop="handleAddToPlaylist($event)">添加到歌单</div>
        <div class="menu-item">下一首播放</div>
        <div class="menu-item">收藏</div>
        <div class="menu-item">分享</div>
      </div>
      
      <!-- 添加到歌单子菜单 -->
      <div v-if="showAddToPlaylistMenu" :style="addToPlaylistMenuStyle" class="add-to-playlist-menu" @mouseenter.stop="keepAddToPlaylistSubmenu" @mouseleave.stop="closeAddToPlaylistSubmenu">
        
        <!-- 显示播放列表 -->
        <div v-if="availablePlaylists && availablePlaylists.length > 0">
          <div v-for="playlist in availablePlaylists" :key="playlist.id" 
               class="menu-item" @click="addToPlaylist(playlist)" :class="{ 'disabled': isSongInPlaylist(playlist.id, currentSong?.id) }">
            {{ playlist.name }}
            <span v-if="isSongInPlaylist(playlist.id, currentSong?.id)" class="already-in">已存在</span>
          </div>
        </div>
        <div v-else>
          <div class="menu-item empty-item">暂无歌单</div>
        </div>
        
        <!-- 创建新歌单选项 -->
        <div class="menu-divider"></div>
        <div class="menu-item create-playlist-item" @click="handleCreateNewPlaylist">
          <span>+ 创建新歌单</span>
        </div>
      </div>
    </template>
    <template v-else>
      <div class="empty-container">
        <div class="empty-icon">🎵</div>
        <p>暂无歌曲</p>
        <p class="empty-hint">{{ playlistId ? '快去添加一些喜欢的歌曲吧！' : '请登录后查看歌曲列表' }}</p>
      </div>
    </template>
  </div>
</template>

<script setup>
import { usePlayerStore } from '@/stores/player'
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { ElMessage, ElLoading } from 'element-plus'
import { getPlaylists, addSongToPlaylist, removeSongFromPlaylist, createPlaylist } from '@/API'

const props = defineProps({
  songs: { type: Array, required: true },
  playlistId: { type: [Number, String], default: null }
})

// 获取完整的URL路径
function getUrl(url) {
  if (!url) return ''
  // 如果已经是完整URL，直接返回
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  // 对于/songData/开头的路径，添加后端基础URL
  if (url.startsWith('/songData/')) {
    return `http://localhost:5000${url}`
  }
  // 其他情况直接返回
  return url
}

const emit = defineEmits(['delete-song', 'add-song-to-playlist'])

const playerStore = usePlayerStore()

function playSong (song) {
  const idx = props.songs.findIndex(s => s.id === song.id)
  playerStore.setPlaylistAndPlay(props.songs, idx)
}
// 控制子菜单显示状态的变量 - 确保先初始化
const isMouseOverAddToPlaylistMenu = ref(false)

// 更多菜单显示状态
const showMenu = ref(false)
const menuStyle = ref({})
const currentSong = ref(null)

// 控制添加到歌单子菜单
const showAddToPlaylistMenu = ref(false)
const addToPlaylistMenuStyle = ref({})
const availablePlaylists = ref([])
const loadingPlaylists = ref(false)
// 记录已在播放列表中的歌曲，用于防止重复添加
const songsInPlaylists = ref(new Map())
// 加载动画实例
let playlistLoadingInstance = null

// 检查歌曲是否已在指定歌单中
function isSongInPlaylist(playlistId, songId) {
  if (!playlistId || !songId || !songsInPlaylists.value.has(playlistId)) {
    return false
  }
  return songsInPlaylists.value.get(playlistId).includes(songId)
}

// 获取用户的播放列表
async function fetchUserPlaylists() {
  if (loadingPlaylists.value) return
  
  loadingPlaylists.value = true
  try {
    const response = await getPlaylists()
    availablePlaylists.value = response || []
    // 清空现有映射
    songsInPlaylists.value.clear()
    
    // 如果歌单中包含songs字段，更新映射
    response.forEach(playlist => {
      if (playlist.songs && Array.isArray(playlist.songs)) {
        songsInPlaylists.value.set(playlist.id, playlist.songs.map(song => song.id))
      } else {
        songsInPlaylists.value.set(playlist.id, [])
      }
    })
  } catch (error) {
    console.error('获取播放列表失败:', error)
    ElMessage.error('获取播放列表失败，请稍后重试')
    availablePlaylists.value = [] 
  } finally {
    loadingPlaylists.value = false
  }
}

// 显示更多菜单
function showMoreMenu(song, event) {
  // 先获取用户的播放列表
  fetchUserPlaylists()
  
  showAddToPlaylistMenu.value = false;
  isMouseOverAddToPlaylistMenu.value = false;
  const rect = event.target.getBoundingClientRect();
  menuStyle.value = {
    left: `${rect.right - 10}px`,
    top: `${rect.top - 220}px`
  }
  currentSong.value = song
  showMenu.value = true
}

// 关闭更多菜单
function closeMoreMenu() {
  showMenu.value = false
  showAddToPlaylistMenu.value = false
}

// 从歌单删除歌曲
async function deleteFromPlaylist() {
  if (!currentSong.value) return
  
  // 从props中获取当前播放列表ID
  const playlistId = props.playlistId
  
  if (!playlistId) {
    // 如果没有播放列表ID，只触发事件让父组件处理
    emit('delete-song', currentSong.value.id)
    closeMoreMenu()
    return
  }
  
  try {
    await removeSongFromPlaylist(playlistId, currentSong.value.id)
    ElMessage.success(`已从歌单中删除《${currentSong.value.name}》`)
    emit('delete-song', currentSong.value.id)
  } catch (error) {
    ElMessage.error('删除歌曲失败：' + (error.response?.data?.error || '未知错误'))
  } finally {
    closeMoreMenu()
  }
}

// 处理添加到歌单悬浮
function handleAddToPlaylist(event) {
  if (showMenu.value) {
    // 1. 确保当前歌曲已设置
    if (!currentSong.value) {
      console.error('当前歌曲未设置')
      return
    }
    // console.log('当前歌曲:', currentSong.value.title)
    if (!availablePlaylists.value || availablePlaylists.value.length === 0) {
      console.log('播放列表为空，尝试重新获取...')
      setTimeout(() => {
        showSubmenu()
      }, 100)
      return
    }
    showSubmenu(event)
  }
}

// 显示子菜单
function showSubmenu(event) {
  const rect = event.target.getBoundingClientRect();
  
  // 子菜单宽度
  const submenuWidth = 150

  const leftPos = rect.left - submenuWidth - 10
  const finalLeftPos = Math.max(0, leftPos)
  const topPos = rect.top
  
  addToPlaylistMenuStyle.value = {
    left: `${finalLeftPos}px`,
    top: `${topPos}px`
  }
  
  showAddToPlaylistMenu.value = true
  
  // 强制重新渲染
  // nextTick(() => {
  //   const submenu = document.querySelector('.add-to-playlist-menu')
  //   if (submenu) {
  //     console.log('子菜单DOM元素存在:', submenu)
  //     console.log('子菜单计算位置:', submenu.getBoundingClientRect())
  //   } else {
  //     console.error('子菜单DOM元素未找到')
  //   }
  // })
}

  // 关闭添加到歌单子菜单
function closeAddToPlaylistSubmenu() {
  
  isMouseOverAddToPlaylistMenu.value = false;
  // 使用setTimeout确保用户有时间移动鼠标到子菜单
  setTimeout(() => {
    // 再次检查状态，确保鼠标确实离开了两个菜单区域
    if (!isMouseOverAddToPlaylistMenu.value) {
      showAddToPlaylistMenu.value = false;
    }
  }, 100);
}

  
function keepAddToPlaylistSubmenu() {
  isMouseOverAddToPlaylistMenu.value = true;
}

// 执行添加到歌单操作
async function addToPlaylist(playlist) {
  if (!currentSong.value) return
  
  // 检查歌曲是否已在歌单中
  if (isSongInPlaylist(playlist.id, currentSong.value.id)) {
    ElMessage.warning(`《${currentSong.value.title}》已在${playlist.name}中`)
    showAddToPlaylistMenu.value = false
    showMenu.value = false
    isMouseOverAddToPlaylistMenu.value = false
    return
  }
  
  try {
    await addSongToPlaylist(playlist.id, currentSong.value.id)
    ElMessage.success(`已将《${currentSong.value.title}》添加到${playlist.name}`)
    emit('add-song-to-playlist', currentSong.value, playlist)
    
    // 更新歌曲在歌单中的状态
    if (songsInPlaylists.value.has(playlist.id)) {
      songsInPlaylists.value.get(playlist.id).push(currentSong.value.id)
    } else {
      songsInPlaylists.value.set(playlist.id, [currentSong.value.id])
    }
  } catch (error) {
    ElMessage.error('添加到歌单失败：' + (error.response?.data?.error || '未知错误'))
  } finally {
    showAddToPlaylistMenu.value = false
    showMenu.value = false
    isMouseOverAddToPlaylistMenu.value = false
  }
}

// 创建新歌单并添加歌曲
async function handleCreateNewPlaylist() {
  if (!currentSong.value) return
  
  const playlistName = prompt('请输入新歌单名称：')
  if (!playlistName || playlistName.trim() === '') {
    ElMessage.warning('歌单名称不能为空')
    return
  }
  
  try {
    // 显示加载动画
    playlistLoadingInstance = ElLoading.service({
      lock: false,
      text: '创建歌单中...',
      background: 'rgba(0, 0, 0, 0.7)'
    })
    
    // 创建新歌单
    const newPlaylist = await createPlaylist({ name: playlistName.trim() })
    
    // 将歌曲添加到新歌单
    await addSongToPlaylist(newPlaylist.id, currentSong.value.id)
    
    // 更新播放列表列表
    await fetchUserPlaylists()
    
    ElMessage.success(`已创建歌单"${playlistName}"并添加歌曲《${currentSong.value.title}》`)
    emit('add-song-to-playlist', currentSong.value, newPlaylist)
  } catch (error) {
    ElMessage.error('创建歌单并添加歌曲失败：' + (error.response?.data?.error || '未知错误'))
  } finally {
    // 关闭加载动画
    if (playlistLoadingInstance) {
      playlistLoadingInstance.close()
      playlistLoadingInstance = null
    }
    
    showMenu.value = false
    showAddToPlaylistMenu.value = false
    isMouseOverAddToPlaylistMenu.value = false
  }
}

// 点击页面其他地方关闭菜单
function handleClickOutside(event) {
  const menu = document.querySelector('.more-menu')
  const addToPlaylistMenu = document.querySelector('.add-to-playlist-menu')
  const moreIcon = document.querySelector('.more-icon')
  
  if (
    menu && 
    moreIcon && 
    !menu.contains(event.target) && 
    !moreIcon.contains(event.target) &&
    (!addToPlaylistMenu || !addToPlaylistMenu.contains(event.target))
  ) {
    closeMoreMenu()
    isMouseOverAddToPlaylistMenu.value = false
  }
}

// 添加和移除点击事件监听
onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.song-list-container {
  width: 100%;
}

.song-table {
  width: 100%;
  border-collapse: collapse;
}

.song-table th,
.song-table td {
  padding: 6px 10px;
  text-align: left;
  border-bottom: 1px;
}

.song-row {
  cursor: pointer;
  transition: background-color 0.2s;
}
.song-row:hover {
  background-color: #565353;
}

.title-cell {
  display: flex;
  align-items: center;
}

.cover-container {
  position: relative;
  width: 40px;
  height: 40px;
  margin-right: 15px;
}

.song-cover {
  width: 40px;
  height: 40px;
  border-radius: 4px;
  object-fit: cover;
}

.cover-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* 封面虚化效果 */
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
  border-radius: 4px;
}

.song-row:hover .play-overlay {
  opacity: 1;
}

.song-row:hover .song-cover {
  filter: blur(2px);
  transition: filter 0.2s;
}

/* 正在播放的歌曲不应用虚化效果 */
/* .playing-row:hover .song-cover {
  filter: none;
  opacity: 0.8;
} */

.play-icon {
  width: 25px;
  height: 25px;
  color: white;
  background-color: rgba(29, 185, 84, 0.8);
  border-radius: 50%;
  padding: 2px 3px 2px 3px;
}

.playing-icon,
.hover-play {
  position: absolute;
  top: 50%;
  left: 60%;
  transform: translate(-50%, -50%);
  display: flex;
  justify-content: center;
  align-items: center;
}

.playing-icon {
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}

/* 序号列 */
.index-cell {
  position: relative;
  width: 46px;
  text-align: center;
}

/* 默认显示序号 */
.default-index {
  display: inline-block;
  color: #999;
}

.hover-play {
  display: none;
}
.song-row:hover .default-index {
  display: none;
}
.song-row:hover .hover-play {
  display: flex;
  justify-content:center;
  align-items:center;
  border-radius:20%;
  background-color:#93938faf;
}

/* 当歌曲正在播放时的封面效果 */
.playing-row .song-cover {
  opacity: 0.8;
}

.hover-play img{
  width:20px;
  height:20px;
}
.playing-icon {
  color: #1db954;
}
.pause-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  display:flex;
  justify-content:center;
  align-items:center;
  border-radius:20%;
  transform: translate(-50%, -50%);
  display: flex;
  justify-content: center;
  align-items: center;
}
.pause-icon img{
  width:20px;
  height:20px;
  
}

.playing-row{
  background-color: #7af0a45e;
  border-radius:5%;
}


.more-icon {
  display:flex;
  justify-content:center;
  align-items:center;
  border-radius:20%;
  width:40px;
  height:40px;
  cursor: pointer;
}

.more-icon:hover {
  background-color: rgba(147, 147, 143, 0.5);
}

.more-icon img{
  width:25px;
  height:25px;
}

/* 更多选项弹窗样式 */
.more-menu {
  position: fixed;
  background-color: #333;
  border-radius: 4px;
  padding: 8px 0;
  min-width: 120px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
  z-index: 1000;
  color: #fff;
}

.menu-item {
  padding: 8px 16px;
  cursor: pointer;
  transition: background-color 0.2s;
  font-size: 14px;
}

.menu-item:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

/* 防止表格行的hover效果影响更多按钮 */
.song-row:hover .more-icon:hover {
  background-color: rgba(147, 147, 143, 0.5);
}

/* 添加到歌单子菜单样式 */
.add-to-playlist-menu {
  position: fixed;
  min-width: 160px;
  max-width:160px;
  z-index: 2000; 
  background-color: #333;
  border-radius: 4px;
  padding: 8px 0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
  color: #fff;
}


/* 空歌单提示样式 */
.empty-item {
  color: #999;
}

/* 菜单分隔线 */
.menu-divider {
  height: 1px;
  background-color: rgba(255, 255, 255, 0.2);
  margin: 4px 0;
}

/* 创建新歌单菜单项样式 */
.create-playlist-item {
  color: #1db954; /* 绿色突出显示 */
  font-weight: 500;
}

.create-playlist-item:hover {
  background-color: rgba(29, 185, 84, 0.2);
}

/* 已存在标记样式 */
.already-in {
  color: rgba(255, 255, 255, 0.5);
  font-size: 12px;
  margin-left: 8px;
}

.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.disabled:hover {
  background-color: transparent;
}
</style>