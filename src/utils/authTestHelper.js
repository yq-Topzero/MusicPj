/**
 * 认证功能辅助工具
 * 用于测试和调试前端认证相关功能
 */

import { useUserStore } from '../stores/user.js'
import { getCurrentUser } from '../API/index.js'

/**
 * 检查用户登录状态
 * @returns {Object} 包含登录状态和用户信息的对象
 */
export function checkLoginStatus() {
  const userStore = useUserStore()
  
  return {
    isLoggedIn: userStore.isLoggedIn,
    userInfo: userStore.userInfo,
    token: userStore.token,
    storedToken: localStorage.getItem('pz_token'),
    storedUserInfo: localStorage.getItem('pz_userInfo') ? 
      JSON.parse(localStorage.getItem('pz_userInfo')) : null
  }
}

/**
 * 验证token是否有效
 * @returns {Promise<boolean>} token是否有效的Promise
 */
export async function validateToken() {
  try {
    const response = await getCurrentUser()
    return response && response.user !== undefined
  } catch (error) {
    console.error('Token验证失败:', error)
    return false
  }
}

/**
 * 清除所有登录状态
 */
export function clearAllAuthData() {
  const userStore = useUserStore()
  userStore.logout()
  
  // 额外清理确保所有认证相关数据都被清除
  localStorage.removeItem('pz_token')
  localStorage.removeItem('pz_userInfo')
  
  console.log('所有认证数据已清除')
}

/**
 * 打印当前认证状态（用于调试）
 */
export async function printAuthStatus() {
  console.log('\n=== 当前认证状态 ===')
  
  const status = checkLoginStatus()
  console.log('登录状态:', status.isLoggedIn)
  console.log('用户信息:', status.userInfo)
  console.log('Token存在:', !!status.token)
  
  // 验证token有效性
  console.log('验证Token中...')
  const tokenValid = await validateToken()
  console.log('Token有效性:', tokenValid)
  
  console.log('==================\n')
  
  return {
    ...status,
    tokenValid
  }
}

/**
 * 快速登录（用于开发测试）
 * @param {string} username - 用户名
 * @param {string} password - 密码
 */
export async function quickLogin(username, password) {
  const { login } = await import('../API/index.js')
  const userStore = useUserStore()
  
  try {
    const res = await login({ userName: username, passWord: password })
    const { token, user } = res.data.data
    userStore.login(token, user)
    console.log('快速登录成功:', user.username)
    return true
  } catch (error) {
    console.error('快速登录失败:', error)
    return false
  }
}