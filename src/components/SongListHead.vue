<template>
  <div class="playList-detail-header">
    <div class="artwork">
        <div class="cover-img">
            <img :src="props.playlist.coverImgUrl" :alt="props.playlist.name">
        </div>
    </div>
    <div class="info">
        <h2>{{ props.playlist.name }}</h2>
        <p>{{ props.playlist.creator }}</p>
        <p>{{ props.playlist.description }}</p>
        <div class="play-button">
            <button class="btn" @click="store.setPlaylistAndPlay(props.songs, 0)">播放</button>
            <button class="btn" @click="randomPlay()">随机播放</button>
        </div>
    </div>
    <div class="more-icon" @click.stop="showMoreMenu($event)">
        <img src="../assets/img/10.png" alt="more"></img>
    </div>
    <!-- 更多选项弹窗 -->
      <div v-if="showMenu" class="more-menu" :style="menuStyle">
        <div class="menu-item" @click="handleDeletePlaylist">删除歌单</div>
        <div class="menu-item">收藏</div>
        <div class="menu-item">分享</div>
      </div>
  </div>
</template>

<script setup>
import { usePlayerStore } from '../stores/player'
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { deletePlaylist as apiDeletePlaylist } from '../API/index.js'
import { useRouter } from 'vue-router'

const store = usePlayerStore()
const router = useRouter()
const emit = defineEmits(['playlistDeleted'])

const props = defineProps({
  songs: { type: Array, required: true },
  playlist: { type: Object, required: true }
})

// 随机播放
function randomPlay() {
    const randomIndex = Math.floor(Math.random() * props.songs.length)
    store.setPlaylistAndPlay(props.songs, randomIndex)
    store.toggleShuffle();
}

// 更多菜单显示状态
const showMenu = ref(false)
const menuStyle = ref({})
// 显示更多菜单
function showMoreMenu(event) {
  showMenu.value = true
  // 设置菜单位置
  const moreIcon = event.currentTarget
  const rect = moreIcon.getBoundingClientRect()
  menuStyle.value = {
    position: 'fixed',
    top: `${rect.bottom + 5}px`,
    right: `${window.innerWidth - rect.right}px`
  }
}
// 关闭更多菜单
function closeMoreMenu() {
  showMenu.value = false
}
// 点击页面其他地方关闭菜单
function handleClickOutside(event) {
  const menu = document.querySelector('.more-menu')
  const moreIcon = document.querySelector('.more-icon')
  
  if (
    menu && 
    moreIcon && 
    !menu.contains(event.target) && 
    !moreIcon.contains(event.target)
  ) {
    closeMoreMenu()
  }
}
// 添加和移除点击事件监听
onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})

// 删除歌单处理函数
async function handleDeletePlaylist() {
  try {
    // 显示确认对话框
    await ElMessageBox.confirm(
      `确定要删除歌单"${props.playlist.name}"吗？删除后无法恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // 调用删除歌单API
    await apiDeletePlaylist(props.playlist.id)
    
    // 显示成功消息
    ElMessage.success('歌单删除成功')
    
    // 关闭菜单
    closeMoreMenu()
    
    // 发出歌单已删除的事件
    emit('playlistDeleted', props.playlist.id)
    
    // 跳转到歌单列表页
    router.push('/playlists')
  } catch (error) {
    // 如果用户取消删除，不做任何处理
    if (error === 'cancel') {
      return
    }
    
    // 显示错误消息
    ElMessage.error('删除歌单失败：' + (error.response?.data?.error || '未知错误'))
    console.error('删除歌单失败:', error)
  }
}
</script>

<style scoped>
    .playList-detail-header{
        width:100%;
        height:250px;
        display: flex;
        align-items: center;
        padding: 30px;
        box-sizing: border-box;

        /* 隐藏 Firefox 的滚动条 */
  scrollbar-width: none;
  /* 隐藏 IE 和 Edge 的滚动条 */
  -ms-overflow-style: none;
    }
    .artwork {
        margin-right: 30px;
    }
    .cover-img img {
        width: 180px;
        height: 180px;
        border-radius: 8px;
    }

    .info{
        width:20vw;
    }
    .info h2 {
        margin: 0 0 10px;
    }
    .info p {
        margin: 5px 0;
        color: #666;
        font-size: 14px;
    }
    .play-button{
        margin-top:40px;
    }

    .btn {
        width:100px;
        height:25px;
        margin-right:25px;
    }


.more-menu {
  /* position: fixed; */
  background-color: #333;
  border-radius: 4px;
  padding: 8px 0;
  min-width: 120px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
  z-index: 1000;
  color: #fff;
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

.menu-item {
  padding: 8px 16px;
  cursor: pointer;
  transition: background-color 0.2s;
  font-size: 14px;
}

.menu-item:hover {
  background-color: rgba(255, 255, 255, 0.1);
}
</style>