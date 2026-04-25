<template>
  <div class="history-page">
    <el-card class="history-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <el-icon size="24"><Clock /></el-icon>
          <span>查询历史</span>
          <el-button 
            v-if="historyList.length > 0" 
            type="danger" 
            size="small" 
            text
            @click="handleClearAll"
          >
            <el-icon><Delete /></el-icon>
            清空历史
          </el-button>
        </div>
      </template>

      <el-empty v-if="historyList.length === 0" description="暂无查询历史">
        <template #image>
          <el-icon size="60" color="#909399"><DocumentRemove /></el-icon>
        </template>
        <el-button type="primary" @click="router.push('/')">
          开始查询
        </el-button>
      </el-empty>

      <div v-else class="history-list">
        <div 
          v-for="item in historyList" 
          :key="item.id" 
          class="history-item"
          @click="handleHistoryClick(item)"
        >
          <div class="history-route">
            <div class="route-stations">
              <el-tag type="primary" size="small">{{ item.startStation?.name }}</el-tag>
              <el-icon color="#909399"><ArrowRight /></el-icon>
              <el-tag type="success" size="small">{{ item.endStation?.name }}</el-tag>
            </div>

            <div class="route-info">
              <el-tag v-if="item.transfers > 0" type="warning" size="small">
                换乘 {{ item.transfers }} 次
              </el-tag>
              <el-tag v-else type="info" size="small">
                无需换乘
              </el-tag>
              <el-tag type="info" size="small">
                {{ item.stations?.length || 0 }} 站
              </el-tag>
              <el-tag type="info" size="small" v-if="item.duration">
                约 {{ item.duration }} 分钟
              </el-tag>
            </div>
          </div>

          <div class="history-meta">
            <span class="history-time">{{ formatTime(item.createdAt) }}</span>
            <el-button 
              type="danger" 
              size="small" 
              text
              @click.stop="handleDelete(item.id)"
            >
              <el-icon><Delete /></el-icon>
            </el-button>
          </div>
        </div>
      </div>
    </el-card>

    <el-card class="tips-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <el-icon size="18"><InfoFilled /></el-icon>
          <span>使用说明</span>
        </div>
      </template>

      <el-timeline>
        <el-timeline-item title="数据存储">
          <p>历史记录保存在浏览器本地（LocalStorage），不会上传到服务器</p>
        </el-timeline-item>
        <el-timeline-item title="记录数量">
          <p>最多保存 20 条历史记录，超出时自动删除最早的记录</p>
        </el-timeline-item>
        <el-timeline-item title="快速查询">
          <p>点击历史记录可以快速重新查询该路线</p>
        </el-timeline-item>
        <el-timeline-item title="数据清除">
          <p>清除浏览器缓存或使用"清空历史"按钮可以删除所有记录</p>
        </el-timeline-item>
      </el-timeline>
    </el-card>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useHistoryStore } from '@/stores/history'

const historyStore = useHistoryStore()
const router = useRouter()

const historyList = computed(() => historyStore.historyList)

const formatTime = (time) => {
  if (!time) return ''
  
  const date = new Date(time)
  const now = new Date()
  const diff = now - date
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) {
    return '刚刚'
  } else if (minutes < 60) {
    return `${minutes}分钟前`
  } else if (hours < 24) {
    return `${hours}小时前`
  } else if (days < 7) {
    return `${days}天前`
  } else {
    return date.toLocaleDateString('zh-CN')
  }
}

const handleHistoryClick = (item) => {
  localStorage.setItem('metro_start_station', JSON.stringify(item.startStation))
  localStorage.setItem('metro_end_station', JSON.stringify(item.endStation))
  router.push('/')
  ElMessage.success('已选择历史记录，正在跳转到查询页面')
}

const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除这条历史记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    historyStore.removeHistory(id)
    ElMessage.success('删除成功')
  }).catch(() => {})
}

const handleClearAll = () => {
  ElMessageBox.confirm('确定要清空所有历史记录吗？此操作不可恢复。', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    historyStore.clearHistory()
    ElMessage.success('已清空所有历史记录')
  }).catch(() => {})
}

onMounted(() => {
  historyStore.init()
})
</script>

<style scoped>
.history-page {
  max-width: 800px;
  margin: 0 auto;
}

.history-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.card-header > div:first-child {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: bold;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.history-item {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.history-item:hover {
  background: #e6e8eb;
}

.history-item .route-stations,
.history-item .route-info,
.history-item .history-time {
  color: #333;
}

.history-route {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.route-stations {
  display: flex;
  align-items: center;
  gap: 10px;
}

.route-stations .el-tag {
  font-size: 14px;
}

.route-info {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.history-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #e4e7ed;
}

.history-time {
  font-size: 12px;
  color: #909399;
}

.tips-card {
  margin-bottom: 20px;
}

.tips-card .card-header {
  font-size: 16px;
}

:deep(.el-timeline-item__content p) {
  color: #606266;
  font-size: 14px;
  margin: 0;
}

@media (max-width: 768px) {
  .route-stations {
    flex-direction: column;
    align-items: flex-start;
  }

  .route-stations .el-icon {
    transform: rotate(90deg);
  }
}
</style>
