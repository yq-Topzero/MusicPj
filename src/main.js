import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

// 导入Element Plus组件库和样式
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import App from './App.vue'
import router from './router'
import { useUserStore } from './stores/user'

const app = createApp(App)

// 使用Pinia、Router和Element Plus
app.use(createPinia())
app.use(router)
app.use(ElementPlus)

// 在应用挂载前初始化用户状态
async function initApp() {
  try {
    // 创建一个临时实例来初始化用户状态
    const userStore = useUserStore()
    await userStore.initializeUser()
  } catch (error) {
    console.error('初始化用户状态失败:', error)
  }
  
  // 挂载应用
  app.mount('#app')
}

// 启动应用初始化
initApp()
