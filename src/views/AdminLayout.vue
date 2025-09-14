// filepath: frontend/src/views/AdminLayout.vue
<template>
  <div class="admin-layout">
    <aside class="sidebar">
      <h2>后台管理</h2>
      <nav>
        <RouterLink to="/admin">后台首页</RouterLink>
        <RouterLink to="/admin/users">用户管理</RouterLink>
        <RouterLink to="/admin/songs">歌曲管理</RouterLink>
      </nav>
       <hr>
      <nav>
        <RouterLink to="/">返回前台</RouterLink>
      </nav>
    </aside>
    <main class="content">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import { RouterLink, RouterView } from 'vue-router'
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

.playlist-link:hover {
  opacity: 1;
}
/* ===========播放列表链接样式结束======== */
.content {
  position:relative;
  width:88.5vw;
  height:100vh;
  margin-top:72px;
  padding:5vw;
  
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
</style>