// stores/player.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const usePlayerStore = defineStore('player', () => {
  const isPlaying = ref(false)
  const volume      = ref(0.75)
  const playlist    = ref([])
  const currentIndex = ref(-1)

  const shuffle = ref(false) // 随机开关

  const currentSong = computed(() =>
    currentIndex.value !== -1 && playlist.value[currentIndex.value]
      ? playlist.value[currentIndex.value]
      : null
  )


  function getNextIndex(step = 1) {
    const len = playlist.value.length
    if (!len) return -1

    if (!shuffle.value) {
      // 顺序：循环列表
      return (currentIndex.value + step + len) % len
    } else {
      // 随机
      if (len === 1) return 0
      let next
      do {
        next = Math.floor(Math.random() * len)
      } while (next === currentIndex.value)
      return next
    }
  }
  /*=======歌曲切换 =======*/
  function playNext() {
    if (!playlist.value.length) return
    currentIndex.value = getNextIndex(1)
    isPlaying.value = true
  }

  function playPrev() {
    if (!playlist.value.length) return
    currentIndex.value = getNextIndex(-1) 
    isPlaying.value = true
  }
/*=======切换状态 =======*/
  function toggleShuffle() {
    shuffle.value = !shuffle.value
  }

  function togglePlay() {
    if (!currentSong.value) return
    isPlaying.value = !isPlaying.value
  }

  function setVolume(newVolume) {
    volume.value = Math.max(0, Math.min(1, newVolume))
  }
 //===================================
  /*设置播放列表和播放 */
  function setPlaylistAndPlay(songs, startIndex = 0) {
    playlist.value = songs
    if (playlist.value.length) {
      currentIndex.value = startIndex
      isPlaying.value = true
    }
  }
  
  /*获取当前歌曲ID */
  function getCurrentSongId() {
    return currentSong.value ? currentSong.value.id : null
  }


  /* -------------- 导出 ------------------- */
  return {
    playlist,
    currentIndex,
    isPlaying,
    volume,
    shuffle,       
    currentSong,
    setPlaylistAndPlay,
    togglePlay,
    setVolume,
    playNext,
    playPrev,
    toggleShuffle,
    getCurrentSongId
  }
})