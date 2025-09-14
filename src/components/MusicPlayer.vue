<template>
  <div class="player-bar">
    <audio ref="audioPlayer" 
      :src="getUrl(store.currentSong?.audio_url)"
      @ended="onSongEnd"
      @timeupdate="onTimeUpdate"
      @loadedmetadata="onLoadedMetadata"
      >
    </audio>
    <div class="song-info">
      <img
        :src="store.currentSong ? getUrl(store.currentSong.cover_url) : 'https://picsum.photos/seed/song8/200/200'"
        alt="cover"
        class="song-cover"
      />
      <div class="song-details">
        <!-- 2. 显示歌曲信息 -->
        <template v-if="store.currentSong">
          <span class="title">{{ store.currentSong.title }}</span>
          <span class="artist">{{ store.currentSong.artist }}</span>
        </template>
        <template v-else>
          <span class="title">未在播放</span>
          <span class="artist">从列表中选择一首歌曲</span>
        </template>
      </div>
      
    </div>
    
    <div class="progress-container">
      <span class="time-display">{{ formatTime(currentTime) }}</span>
      <input
        type="range"
        class="progress-bar"
        :max="duration"
        :value="currentTime"
        @input="onSeek"
        @mousedown="onSeekStart"
        @mouseup="onSeekEnd"
      />
      <span class="time-display">{{ formatTime(duration) }}</span>
    </div>

    
    <div class="controls">
      <!---点击后当前歌单随机播放歌曲 再次点击从当前开始顺序播放-->
      <div @click="store.toggleShuffle" :class="{ buttonActive: store.shuffle }" class="randomButton">
        <img src="../assets/img/6.png"></img>
      </div>

      <!--上一首按钮-->
      <div @click="store.playPrev" :class="{ 'disabled': !store.currentSong } ">
        <img src="../assets/img/2.png"></img>
      </div>


      <!-- 播放暂停两种状态的按钮 -->
      <div :class="{ 'disabled': !store.currentSong }" @click="store.togglePlay">
        <img v-if="store.isPlaying" src="../assets/img/1.png" alt="暂停" />
        <img v-else src="../assets/img/5.png" alt="播放" />
      </div>

      <!--下一首按钮-->
      <div @click="store.playNext" :class="{ 'disabled': !store.currentSong }">
        <img src="../assets/img/3.png"></img>
      </div>
      
      <div>
        <img src="../assets/img/4.png"></img>
      </div>
    </div>

    
    <div class="volume-control">
      <!-- <img src="../assets/img/4.png" /> -->
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        :value="store.volume"
        @input="onVolumeChange"
      />
    </div>

    <!-- 用户信息区域 -->
      <div class="user-info" v-if="userStore.isLoggedIn">
        <div class="username">
          {{ userStore.userInfo.username }}
          <!-- 更多选项弹窗 -->
        </div>
        <div  class="more-menu">
            <div class="menu-item">更改用户头像</div>
            <div class="menu-item" @click="handleLogout()">退出登录</div>
        </div>
      </div>
      <div v-else>
        <RouterLink to="/login" class="login-link">
          <img src="../assets/img/11.png"></img>
        </RouterLink>
      </div>

      

  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { usePlayerStore } from '../stores/player'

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
import { useUserStore } from '../stores/user.js'
import { useRouter } from 'vue-router'

// 用户store
const userStore = useUserStore()
const router = useRouter()

// 处理注销
function handleLogout() {
  userStore.logout()
  ElMessage.success('注销成功')
  router.push('/login')
}


const store = usePlayerStore()
const audioPlayer = ref(null)
const currentTime = ref(0)
const duration = ref(0)
const isSeeking = ref(false) 

/*用户菜单 */
const showMenu = ref(false)
const menuStyle = ref({})



// 监听 isPlaying 状态的变化
watch(() => store.isPlaying, (newIsPlaying, oldIsPlaying) => {
  if (!audioPlayer.value) return;

  // 如果状态从 "暂停" -> "播放"
  if (newIsPlaying) {
    if (audioPlayer.value.src) {
      audioPlayer.value.play().catch(error => console.error("播放失败:", error));
    }
  } 
  // 如果状态从 "播放" -> "暂停"
  else {
    audioPlayer.value.pause();
  }
});

// 监听 currentSong 的变化
watch(() => store.currentSong, (newSong) => {
  if (newSong && audioPlayer.value) {
    //使用 nextTick 确保 <audio> 的 src 属性已经更新
    nextTick(() => {
      //只有当 isPlaying 为 true 时才尝试播放
      if (store.isPlaying) {
        audioPlayer.value.play().catch(error => console.error("播放失败:", error));
      }
    });
  }
}, { deep: true });

// 监听音量变化
watch(() => store.volume, (newVolume) => {
  if (audioPlayer.value) {
    audioPlayer.value.volume = newVolume;
  }
});

//格式化时间
function formatTime(seconds) {
  if (isNaN(seconds) || seconds === 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function onLoadedMetadata(event) {
  duration.value = event.target.duration;
}

function onTimeUpdate(event) {
  // 如果用户正在拖动则不更新时间
  if (!isSeeking.value) {
    currentTime.value = event.target.currentTime;
  }
}

function onSeekStart() {
  isSeeking.value = true;
}

function onSeekEnd(event) {
  if (audioPlayer.value) {
    const seekTime = parseFloat(event.target.value);
    audioPlayer.value.currentTime = seekTime;
    currentTime.value = seekTime; 
  }
  isSeeking.value = false;
}

function onSeek(event) {
    // 仅更新 currentTime 的值以提供视觉反馈
    currentTime.value = parseFloat(event.target.value);
}


function onVolumeChange(event) {
  const newVolume = parseFloat(event.target.value);
  store.setVolume(newVolume);
}

// 歌曲播放结束后
function onSongEnd() {
  store.playNext();
}

</script>

<style scoped>
.player-bar {
  position: fixed;
  top: 0;
  left: 220px;
  width: 86.5vw;
  height: 72px;
  background-color: #655f5f;
  border-bottom: 1px solid #918a8a29;
  display: flex;
  align-items: center;
  /* justify-content: space-between; */
  padding: 0 20px;
  box-sizing: border-box;
  z-index: 9000;
  /* overflow:hidden; */
}

.song-info {
  display: flex;
  align-items: center;
  /* justify-content: center; */
  /* width:25vw; */
  min-width:300px;
}

.song-cover {
  width: 48px;
  height: 48px;
  border-radius: 4px;
  margin-right: 12px;
}

.song-details {
  display: flex;
  flex-direction: column;
}

.title {
  font-size: 14px;
  font-weight: 600;
}

.artist {
  font-size: 12px;
  color: #d3cfcf;
}
.controls{
  position:relative;
  left:0;
  display:flex;
  justify-content: center;
}
.controls div {
  background: none;
  width: 20px;
  height: 20px;
  margin-right:50px;
  cursor: pointer;
  font-size: 12px;
  display:flex;
  align-items: center;
}

.controls div img{
  width:25px;
  height:25px;
}

.controls .randomButton img{
  width:18px;
  height:18px;
}

.buttonActive img{
  border-radius:15%;
  background-color: #b0c4bf;
  color: #fff;
}

/* 进度条*/
.progress-container {
  display: flex;
  align-items: center;
  width: 20%; 
  margin: 0 20px;
}

.time-display {
  font-size: 12px;
  color: #c7c1c1;
  min-width: 60px;
  text-align: center;
}

.progress-bar {
  flex-grow: 1;
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 2px;
  background: #9a9393;
  outline: none;
  opacity: 0.7;
  transition: opacity .2s;
  cursor: pointer;
}

.progress-bar:hover {
  opacity: 1;
}

/* 自定义滑块样式 (Chrome, Safari, Opera, Edge) */
.progress-bar::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 8px;
  height: 8px;
  background: #fff;
  border-radius: 50%;
  cursor: pointer;
}

/* 自定义滑块样式 (Firefox) */
.progress-bar::-moz-range-thumb {
  width: 8px;
  height: 8px;
  background: #fff;
  border-radius: 50%;
  cursor: pointer;
  border: none;
}

/*音量调整*/ 
.volume-control {
  position:relative;
  left:0;
  /* display: flex; */
  align-items: center;
  min-width: 180px;
  justify-content: flex-end;
}
.volume-control img {
  width: 18px;
  height: 18px;
  margin-right: 10px;
}
.volume-control input[type="range"] {
  width: 100px;
}

/* 用户信息区域 */
.user-info{
  position: fixed;
  top: 20px;
  right:50px;
  width:40px;
  height:40px;
  display:flex;
  align-items: center;
  justify-content: center;
  border-radius:50%;
  border:1px solid #fff;
  box-sizing: border-box;
  color: #fff;
  background-color: #b0c4bf;
  cursor: pointer;
  z-index:9999;
}
.user-info:hover .more-menu{
  opacity: 1;
}
.more-menu{
  position: absolute;
  /* display:flex; */
  justify-content: center;
  align-items: center;
  top:50px;
  right:-20px;
  width:120px;
  height:100px;
  background-color: #5c5c5dec;
  border-radius: 5%;
  z-index:100;
  padding-top:10px;
  opacity: 0;
}

.menu-item{
  margin-bottom: 5px;
  display:flex;
  justify-content: center;
  align-items: center;
  width:100%;
  height:30px;
  text-align: center;
  line-height: 20px;
  color: #fff;
  cursor: pointer;
}
.menu-item:hover {
  background-color: #b0c4bf;
}
.login-link {
  position: fixed;
  top: 25px;
  right:50px;
  width:30px;
  height:30px;
  border-radius: 50%;
  background-color: #b0c4bf;
  border:1px solid #fff;
  box-sizing: border-box;
  color: #fff;
  text-decoration: none;
  display:flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}
.login-link img {
  width:20px;
  height:20px;
}
/* 播放列表区域 */
.playlist {
  position: absolute;
  bottom: 0;
}
</style>