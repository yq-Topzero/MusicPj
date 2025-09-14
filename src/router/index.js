import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user.js'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // 前台客户端布局
    {
      path: '/',
      component: () => import('../views/MainLayout.vue'),
      children: [
        {
          path: '', // 默认子路由，即访问'/'时
          name: 'home',
          component: () => import('../views/client/HomeView.vue')
        },
        {
          path: 'playlists',
          name: 'playlists',
          component: () => import('../views/client/PlaylistsView.vue'),
          children: [
            {
              path: '',
              name: 'playlist-list',
              component: () => import('../components/PlaylistList.vue')
            },
            {
              path: ':id',
              name: 'playlist-detail',
              component: () => import('../views/client/PlaylistDetailView.vue'),
              props: true
            }
          ]
        }
      ]
    },
    // 后台管理布局
    {
      path: '/admin',
      component: () => import('../views/AdminLayout.vue'),
      // 在这里可以添加一个 beforeEnter 路由守卫，用于检查用户是否登录和是否有权限
      children: [
        {
          path: '', // 默认子路由，即访问'/admin'时
          name: 'admin-dashboard',
          component: () => import('../views/admin/DashboardView.vue')
        },
        {
          path: 'users',
          name: 'admin-users',
          component: () => import('../views/admin/UserManagementView.vue')
        },
        {
          path: 'songs',
          name: 'admin-songs',
          component: () => import('../views/admin/SongManagementView.vue')
        }
      ]
    },
    // 登录页，通常是独立布局
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue')
    }
  ]
})

// 导航守卫 - 全局前置守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  // 需要登录的路由
  const requiresAuth = [
    'admin-dashboard',
    'admin-users',
    'admin-songs'
  ]
  
  // 需要管理员权限的路由
  const requiresAdmin = [
    'admin-dashboard',
    'admin-users',
    'admin-songs'
  ]
  
  // 如果访问需要登录的路由但用户未登录
  if (requiresAuth.includes(to.name) && !userStore.isLoggedIn) {
    // 重定向到登录页面，并保存当前路径以便登录后返回
    next({
      name: 'login',
      query: { redirect: to.fullPath }
    })
  }
  // 如果访问需要管理员权限的路由但用户不是管理员（ID不为1）
  else if (requiresAdmin.includes(to.name) && userStore.isLoggedIn && userStore.userInfo?.id !== 1) {
    // 重定向到首页
    next({
      name: 'home'
    })
  }
  else {
    // 允许访问
    next()
  }
})

export default router