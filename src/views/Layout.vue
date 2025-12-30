<template>
    <div class="layout">
      <aside class="sider">
        <div class="logo">
          <div class="name">考研数学知识系统</div>
          <div class="small">v1.0</div>
        </div>
  
        <el-menu
          :default-active="active"
          router
          class="menu"
        >
          <el-menu-item index="/app/home">首页</el-menu-item>
          <el-menu-item index="/app/search">关键词搜索</el-menu-item>
          <el-menu-item index="/app/trace">路径追踪</el-menu-item>
          <el-menu-item index="/app/chat">智能问答</el-menu-item>  
        </el-menu>
      </aside>
  
      <main class="main">
        <header class="topbar">
          <div class="left">知识图谱 · 查询 · 学习路径</div>
          <div class="right">
  <el-dropdown @command="onCommand">
    <span class="user-entry">
      <el-avatar :size="26" :src="avatarUrl">
        {{ (nickname || username).slice(0,2) }}
      </el-avatar>
      <span style="margin-left:8px">{{ nickname || username }}</span>
    </span>

    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item command="profile">个人中心</el-dropdown-item>
        <el-dropdown-item command="logout" divided>退出</el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</div>

        </header>
  
        <section class="content">
          <router-view />
        </section>
      </main>
    </div>
  </template>
  
  <script setup>
    import { computed } from 'vue'
    import { useRoute, useRouter } from 'vue-router'
    
    const route = useRoute()
    const router = useRouter()
    
    const active = computed(() => route.path)
    const username = computed(() => localStorage.getItem('username') || 'guest')
    const nickname = computed(() => localStorage.getItem('nickname') || '')
    const avatarUrl = computed(() => localStorage.getItem("avatar") || "")
    
    const onCommand = (cmd) => {
      if (cmd === 'profile') {
        router.push('/app/profile')
      }
      if (cmd === 'logout') {
        localStorage.clear()
        router.push('/login')
      }
    }
    </script>
    
  
  <style scoped>
  .layout { display: flex; height: 100vh; }
  .sider {
    width: 240px;
    background: #ffffff;
    border-right: 1px solid #eee;
    display: flex;
    flex-direction: column;
  }
  .logo {
    padding: 16px 14px;
    border-bottom: 1px solid #eee;
  }
  .name { font-weight: 800; }
  .small { margin-top: 4px; font-size: 12px; color: #666; }
  .menu { border-right: none; flex: 1; }
  
  .main { flex: 1; display: flex; flex-direction: column; }
  .topbar {
    height: 56px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 14px;
    border-bottom: 1px solid #eee;
    background: #fff;
  }
  .content { padding: 14px; overflow: auto; background: #f7f8fa; flex: 1; }
  .right { display: flex; gap: 10px; align-items: center; }
  .left { color: #444; }
  .user-entry {
    display: flex;
    align-items: center;
    cursor: pointer;
    user-select: none;
  }
  </style>

  