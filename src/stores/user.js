import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getCurrentUser } from '../API/index.js'

export const useUserStore = defineStore('user', () => {
  // 用户信息状态
  const userInfo = ref(null)
  const isLoggedIn = ref(false)
  const token = ref(localStorage.getItem('pz_token') || '')
  
  // 计算属性
  const currentUser = computed(() => userInfo.value)
  
  // 设置用户信息
  function setUserInfo(info) {
    userInfo.value = info
    isLoggedIn.value = true
  }
  
  // 清除用户信息
  function clearUserInfo() {
    userInfo.value = null
    isLoggedIn.value = false
    token.value = ''
    localStorage.removeItem('pz_token')
    localStorage.removeItem('pz_userInfo')
  }
  
  // 初始化用户信息
  async function initializeUser() {
    const storedToken = localStorage.getItem('pz_token')
    const storedUserInfo = localStorage.getItem('pz_userInfo')
    
    if (storedToken && storedUserInfo) {
      token.value = storedToken
      try {
        userInfo.value = JSON.parse(storedUserInfo)
        isLoggedIn.value = true
        
        // 验证token是否有效
        try {
          const response = await getCurrentUser()
          // 如果验证成功，更新用户信息
          if (response && response.user) {
            setUserInfo(response.user)
            localStorage.setItem('pz_userInfo', JSON.stringify(response.user))
          }
        } catch (error) {
          console.error('验证token失败:', error)
          clearUserInfo()
        }
      } catch (e) {
        console.error('解析用户信息失败:', e)
        clearUserInfo()
      }
    }
  }
  
  // 登录
  function login(tokenValue, userData) {
    token.value = tokenValue
    setUserInfo(userData)
    localStorage.setItem('pz_token', tokenValue)
    localStorage.setItem('pz_userInfo', JSON.stringify(userData))
  }
  
  // 登出
  function logout() {
    clearUserInfo()
  }
  
  return {
    userInfo,
    isLoggedIn,
    token,
    currentUser,
    setUserInfo,
    clearUserInfo,
    initializeUser,
    login,
    logout
  }
})