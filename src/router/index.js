import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Layout from '../views/Layout.vue'
import Home from '../views/Home.vue'
import Search from '../views/Search.vue'
import Trace from '../views/Trace.vue'
import Chat from '../views/Chat.vue'
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/login' },
    { path: '/login', component: Login },
    {
      path: '/app',
      component: Layout,
      children: [
        { path: '', redirect: '/app/home' },
        { path: 'home', component: Home },
        { path: 'search', component: Search },
        { path: 'trace', component: Trace },
        { path: "chat", component: Chat}
      ]
    },
    {
      path: "/app/profile",
      component: () => import("../views/Profile.vue")
    }
  ]
})

// 简单鉴权：没 token 不让进 /app
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  if (to.path.startsWith('/app') && !token) {
    next('/login')
  } else {
    next()
  }
})

export default router
