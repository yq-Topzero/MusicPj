import axios from 'axios'

// 创建axios实例
const request = axios.create({
  baseURL: 'http://localhost:5000/api', // 后端API的基础URL
  timeout: 5000 // 请求超时时间
})

// 请求拦截器
request.interceptors.request.use(
  config => {
    // 从localStorage中获取token
    const token = localStorage.getItem('pz_token')
    // 如果token存在，添加到请求头中
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  response => {
    // 直接返回响应数据，简化调用
    return response.data
  },
  error => {
    console.error('响应错误:', error)
    // 统一错误处理
    if (error.response) {
      switch (error.response.status) {
        case 401:
          // 未授权，清理用户信息但不直接跳转
          localStorage.removeItem('pz_token')
          localStorage.removeItem('pz_userInfo')
          break
      }
    }
    // 将错误传递给调用者，由调用者决定如何显示错误信息
    return Promise.reject(error)
  }
)

// 用户注册
export const userAuthentication = (userData) => {
  console.log('发起注册请求:', userData);
  return request.post('/register', {
    username: userData.userName,
    email: userData.email || `${userData.userName}@example.com`, // 使用用户名作为默认邮箱
    password: userData.passWord
  }).then(res => {
    console.log('注册响应原始数据:', res);
    // 格式化响应数据，使其与原有代码兼容
    return {
      data: {
        code: 10000,
        message: '注册成功',
        data: res.user
      }
    }
  }).catch(error => {
    console.error('注册请求失败:', error);
    throw error; // 重新抛出错误以便上层处理
  })
}

// 用户登录
export const login = (userData) => {
  console.log('发起登录请求:', userData);
  return request.post('/login', {
    username: userData.userName,
    password: userData.passWord
  }).then(res => {
    console.log('登录响应原始数据:', res);
    // 格式化响应数据，使其与原有代码兼容
    return {
      data: {
        code: 10000,
        message: '登录成功',
        data: {
          token: res.token,
          user: res.user
        }
      }
    }
  }).catch(error => {
    console.error('登录请求失败:', error);
    throw error; // 重新抛出错误以便上层处理
  })
}

// 获取用户菜单权限
export const menuPermissions = () => {
  return Promise.resolve({
    data: {
      code: 10000,
      data: [
        {
          path: '/',
          name: 'home',
          component: () => import('@/views/client/HomeView.vue'),
          meta: {
            title: '首页',
            icon: 'el-icon-house'
          }
        },
        {
          path: '/playlists',
          name: 'playlists',
          component: () => import('@/views/client/PlaylistsView.vue'),
          meta: {
            title: '播放列表',
            icon: 'el-icon-menu'
          },
          children: [
            {
              path: '',
              name: 'playlist-list',
              component: () => import('@/components/PlaylistList.vue'),
              meta: {
                title: '播放列表列表'
              }
            },
            {
              path: ':id',
              name: 'playlist-detail',
              component: () => import('@/views/client/PlaylistDetailView.vue'),
              meta: {
                title: '播放列表详情'
              },
              props: true
            }
          ]
        }
      ]
    }
  })
}

// 获取验证码（模拟实现，因为我们的后端没有实现验证码功能）
export const getCode = (params) => {
  return Promise.resolve({
    data: {
      code: 10000,
      message: '验证码发送成功'
    }
  })
}

// 获取当前登录用户信息
export const getCurrentUser = () => {
  return request.get('/me')
}

// 获取歌曲列表
export const getSongs = () => {
  return request.get('/songs')
}

// 添加歌曲
export const addSong = (songData) => {
  return request.post('/songs', songData)
}

// 创建歌单
export const createPlaylist = (playlistData) => {
  return request.post('/playlists', playlistData)
}

// 获取用户的歌单列表
export const getPlaylists = () => {
  return request.get('/playlists')
}

// 获取歌单详情
export const getPlaylistDetail = (playlistId) => {
  return request.get(`/playlists/${playlistId}`)
}

// 向歌单添加歌曲
export const addSongToPlaylist = (playlistId, songId) => {
  return request.post(`/playlists/${playlistId}/songs`, { song_id: songId })
}

// 从歌单删除歌曲
export const removeSongFromPlaylist = (playlistId, songId) => {
  return request.delete(`/playlists/${playlistId}/songs/${songId}`)
}

// 删除歌单
export const deletePlaylist = (playlistId) => {
  return request.delete(`/playlists/${playlistId}`)
}

// 获取用户列表（仅管理员）
export const getUsers = (params = {}) => {
  return request.get('/users', { params })
}

// 获取指定用户信息（仅管理员）
export const getUser = (userId) => {
  return request.get(`/users/${userId}`)
}

// 更新用户信息（仅管理员）
export const updateUser = (userId, userData) => {
  return request.put(`/users/${userId}`, userData)
}

// 删除用户（仅管理员）
export const deleteUser = (userId) => {
  return request.delete(`/users/${userId}`)
}

// 更新歌曲信息（仅管理员）
export const updateSong = (songId, songData) => {
  return request.put(`/songs/${songId}`, songData)
}

// 删除歌曲（仅管理员）
export const deleteSong = (songId) => {
  return request.delete(`/songs/${songId}`)
}

export default request