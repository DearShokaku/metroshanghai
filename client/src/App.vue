<template>
  <div class="app-container">
    <el-container>
      <el-header class="app-header">
        <div class="header-content">
          <router-link to="/" class="logo">
            <el-icon size="24"><Train /></el-icon>
            <span>上海地铁查询</span>
          </router-link>
          <el-menu
            :default-active="activeMenu"
            mode="horizontal"
            background-color="transparent"
            text-color="#fff"
            active-text-color="#ffd04b"
            class="nav-menu"
          >
            <el-menu-item index="/">
              <template #title>
                <el-icon><Search /></el-icon>
                <span>路线查询</span>
              </template>
            </el-menu-item>
            <el-menu-item index="/map">
              <template #title>
                <el-icon><MapLocation /></el-icon>
                <span>线路图</span>
              </template>
            </el-menu-item>
            <el-menu-item index="/history">
              <template #title>
                <el-icon><Clock /></el-icon>
                <span>历史记录</span>
              </template>
            </el-menu-item>
          </el-menu>
        </div>
      </el-header>
      <el-main class="app-main">
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const activeMenu = computed(() => route.path)
</script>

<style scoped>
.app-container {
  min-height: 100vh;
}

.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 0;
  height: 60px;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #fff;
  text-decoration: none;
  font-size: 20px;
  font-weight: bold;
}

.nav-menu {
  border-bottom: none;
  height: 60px;
}

.nav-menu .el-menu-item {
  height: 60px;
  line-height: 60px;
  border-bottom: none !important;
}

.nav-menu .el-menu-item:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.app-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  min-height: calc(100vh - 60px);
}

@media (max-width: 768px) {
  .header-content {
    padding: 0 10px;
  }
  
  .logo span {
    font-size: 16px;
  }
  
  .nav-menu .el-menu-item span {
    display: none;
  }
  
  .app-main {
    padding: 10px;
  }
}
</style>
