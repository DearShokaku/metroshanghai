<template>
  <div class="home-page">
    <div class="hero-section" :class="{ 'has-result': routeResult }">
      <div class="hero-content">
        <h1 class="hero-title">
          <el-icon size="40" class="train-icon"><Train /></el-icon>
          <span>上海地铁路线查询</span>
        </h1>
        <p class="hero-subtitle">轻松规划您的出行路线，换乘无忧</p>

        <el-card class="search-card" shadow="hover">
          <el-form :model="searchForm" label-position="top" class="search-form">
            <el-row :gutter="20" class="search-row">
              <el-col :xs="24" :md="10" class="station-col">
                <el-form-item label="起点站">
                  <div class="input-wrapper start-input">
                    <el-icon class="input-icon"><Location /></el-icon>
                    <el-autocomplete
                      v-model="searchForm.startStation"
                      :fetch-suggestions="querySearchStart"
                      placeholder="请输入起点站名称"
                      :trigger-on-focus="true"
                      size="large"
                      clearable
                      @select="handleStartSelect"
                      class="station-input"
                    >
                      <template #default="{ item }">
                        <div class="suggestion-item">
                          <span class="station-name">{{ item.name }}</span>
                          <el-tag v-if="item.lines" size="small" 
                            :style="{ background: getLineColor(item.lines[0]?.id), borderColor: getLineColor(item.lines[0]?.id) }">
                            {{ item.lines[0]?.name }}
                          </el-tag>
                        </div>
                      </template>
                    </el-autocomplete>
                  </div>
                </el-form-item>
              </el-col>

              <el-col :xs="24" :md="4" class="exchange-col">
                <div class="exchange-btn-wrapper">
                  <el-button type="primary" circle size="large" @click="exchangeStations" class="exchange-btn">
                    <el-icon><ArrowDown /></el-icon>
                    <el-icon><ArrowUp /></el-icon>
                  </el-button>
                </div>
              </el-col>

              <el-col :xs="24" :md="10" class="station-col">
                <el-form-item label="终点站">
                  <div class="input-wrapper end-input">
                    <el-icon class="input-icon"><LocationFilled /></el-icon>
                    <el-autocomplete
                      v-model="searchForm.endStation"
                      :fetch-suggestions="querySearchEnd"
                      placeholder="请输入终点站名称"
                      :trigger-on-focus="true"
                      size="large"
                      clearable
                      @select="handleEndSelect"
                      class="station-input"
                    >
                      <template #default="{ item }">
                        <div class="suggestion-item">
                          <span class="station-name">{{ item.name }}</span>
                          <el-tag v-if="item.lines" size="small"
                            :style="{ background: getLineColor(item.lines[0]?.id), borderColor: getLineColor(item.lines[0]?.id) }">
                            {{ item.lines[0]?.name }}
                          </el-tag>
                        </div>
                      </template>
                    </el-autocomplete>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item class="search-btn-wrapper">
              <el-button type="primary" size="large" :loading="loading" @click="handleSearch" :disabled="!canSearch" class="search-btn">
                <el-icon><Search /></el-icon>
                <span>查询路线</span>
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </div>

    <div v-if="routeResult" class="result-section">
      <el-card class="result-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <el-icon size="24"><Guide /></el-icon>
            <span>查询结果</span>
          </div>
        </template>

        <div class="route-result">
          <div class="result-summary">
            <div class="summary-item start-item">
              <div class="summary-icon start-icon">
                <el-icon size="20"><Location /></el-icon>
              </div>
              <div class="summary-content">
                <span class="label">起点</span>
                <span class="value">{{ routeResult.startStation?.name }}</span>
              </div>
            </div>
            <div class="summary-arrow">
              <el-icon size="24"><ArrowRight /></el-icon>
            </div>
            <div class="summary-item end-item">
              <div class="summary-icon end-icon">
                <el-icon size="20"><LocationFilled /></el-icon>
              </div>
              <div class="summary-content">
                <span class="label">终点</span>
                <span class="value">{{ routeResult.endStation?.name }}</span>
              </div>
            </div>
          </div>

          <el-tabs v-model="activeTab" class="route-tabs">
            <el-tab-pane label="最短路径" name="shortest">
              <div v-if="routeResult.shortestPath" class="route-detail">
                <div class="route-info">
                  <div class="info-item">
                    <el-icon><Odometer /></el-icon>
                    <span>共 {{ routeResult.shortestPath.totalStations }} 站</span>
                  </div>
                  <div class="info-item" v-if="routeResult.shortestPath.transferCount > 0">
                    <el-icon><Transfer /></el-icon>
                    <span>换乘 {{ routeResult.shortestPath.transferCount }} 次</span>
                  </div>
                  <div class="info-item">
                    <el-icon><Clock /></el-icon>
                    <span>预计 {{ routeResult.shortestPath.estimatedDuration }} 分钟</span>
                  </div>
                </div>

                <div class="route-segments">
                  <div v-for="(segment, index) in routeResult.shortestPath.segments" 
                       :key="index" class="segment">
                    <div class="segment-header">
                      <el-tag :style="{ background: segment.line?.color, borderColor: segment.line?.color }" size="large">
                        {{ segment.line?.name }}
                      </el-tag>
                      <span class="station-range">
                        {{ segment.stations[0]?.name }} → {{ segment.stations[segment.stations.length - 1]?.name }}
                      </span>
                      <span class="station-count">({{ segment.stations.length - 1 }} 站)</span>
                    </div>

                    <div class="segment-stations">
                      <div v-for="(station, sIndex) in segment.stations" :key="sIndex" class="station-node">
                        <div class="station-dot" :style="{ background: segment.line?.color }"></div>
                        <span class="station-name">{{ station.name }}</span>
                        <div v-if="sIndex < segment.stations.length - 1" class="station-line" 
                             :style="{ background: segment.line?.color }"></div>
                      </div>
                    </div>

                    <div v-if="index < routeResult.shortestPath.segments.length - 1" class="transfer-node">
                      <div class="transfer-icon">
                        <el-icon color="#ff6900" size="18"><Right /></el-icon>
                      </div>
                      <span class="transfer-text">换乘</span>
                    </div>
                  </div>
                </div>
              </div>
              <el-empty v-else description="未找到最短路径" />
            </el-tab-pane>

            <el-tab-pane label="少换乘" name="leastTransfers">
              <div v-if="routeResult.leastTransfers" class="route-detail">
                <div class="route-info">
                  <div class="info-item">
                    <el-icon><Odometer /></el-icon>
                    <span>共 {{ routeResult.leastTransfers.totalStations }} 站</span>
                  </div>
                  <div class="info-item" v-if="routeResult.leastTransfers.transferCount > 0">
                    <el-icon><Transfer /></el-icon>
                    <span>换乘 {{ routeResult.leastTransfers.transferCount }} 次</span>
                  </div>
                  <div class="info-item">
                    <el-icon><Clock /></el-icon>
                    <span>预计 {{ routeResult.leastTransfers.estimatedDuration }} 分钟</span>
                  </div>
                </div>

                <div class="route-segments">
                  <div v-for="(segment, index) in routeResult.leastTransfers.segments" 
                       :key="index" class="segment">
                    <div class="segment-header">
                      <el-tag :style="{ background: segment.line?.color, borderColor: segment.line?.color }" size="large">
                        {{ segment.line?.name }}
                      </el-tag>
                      <span class="station-range">
                        {{ segment.stations[0]?.name }} → {{ segment.stations[segment.stations.length - 1]?.name }}
                      </span>
                      <span class="station-count">({{ segment.stations.length - 1 }} 站)</span>
                    </div>

                    <div class="segment-stations">
                      <div v-for="(station, sIndex) in segment.stations" :key="sIndex" class="station-node">
                        <div class="station-dot" :style="{ background: segment.line?.color }"></div>
                        <span class="station-name">{{ station.name }}</span>
                        <div v-if="sIndex < segment.stations.length - 1" class="station-line" 
                             :style="{ background: segment.line?.color }"></div>
                      </div>
                    </div>

                    <div v-if="index < routeResult.leastTransfers.segments.length - 1" class="transfer-node">
                      <div class="transfer-icon">
                        <el-icon color="#ff6900" size="18"><Right /></el-icon>
                      </div>
                      <span class="transfer-text">换乘</span>
                    </div>
                  </div>
                </div>
              </div>
              <el-empty v-else description="未找到换乘方案" />
            </el-tab-pane>
          </el-tabs>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useMetroStore } from '@/stores/metro'
import { useHistoryStore } from '@/stores/history'

const metroStore = useMetroStore()
const historyStore = useHistoryStore()
const router = useRouter()

const loading = ref(false)
const activeTab = ref('shortest')
const routeResult = ref(null)
const startStationData = ref(null)
const endStationData = ref(null)

const searchForm = ref({
  startStation: '',
  endStation: ''
})

const canSearch = computed(() => {
  return searchForm.value.startStation && searchForm.value.endStation && startStationData.value && endStationData.value
})

const getLineColor = (lineId) => {
  return metroStore.getLineColor(lineId)
}

const querySearchStart = async (queryString, cb) => {
  if (!queryString) {
    cb([])
    return
  }
  await metroStore.searchStations(queryString)
  cb(metroStore.searchResults)
}

const querySearchEnd = async (queryString, cb) => {
  if (!queryString) {
    cb([])
    return
  }
  await metroStore.searchStations(queryString)
  cb(metroStore.searchResults)
}

const handleStartSelect = (item) => {
  startStationData.value = item
  searchForm.value.startStation = item.name
}

const handleEndSelect = (item) => {
  endStationData.value = item
  searchForm.value.endStation = item.name
}

const exchangeStations = () => {
  const tempName = searchForm.value.startStation
  const tempData = startStationData.value
  
  searchForm.value.startStation = searchForm.value.endStation
  searchForm.value.endStation = tempName
  
  startStationData.value = endStationData.value
  endStationData.value = tempData
}

const handleSearch = async () => {
  if (!startStationData.value || !endStationData.value) {
    ElMessage.warning('请选择有效的起点和终点站')
    return
  }

  if (startStationData.value.id === endStationData.value.id) {
    ElMessage.warning('起点和终点不能相同')
    return
  }

  loading.value = true
  try {
    const result = await metroStore.planRoute(
      startStationData.value.id,
      endStationData.value.id
    )
    
    if (result) {
      routeResult.value = result
      
      historyStore.addHistory({
        startStation: startStationData.value,
        endStation: endStationData.value,
        transfers: result.shortestPath?.transferCount || 0,
        stations: result.shortestPath?.path?.map(p => p.station) || [],
        duration: result.shortestPath?.estimatedDuration || 0
      })
      
      ElMessage.success('路线查询成功')
      
      setTimeout(() => {
        const resultSection = document.querySelector('.result-section')
        if (resultSection) {
          resultSection.scrollIntoView({ behavior: 'smooth' })
        }
      }, 100)
    } else {
      ElMessage.warning('未找到可用的路线')
    }
  } catch (error) {
    console.error('Search error:', error)
    ElMessage.error('查询失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  historyStore.init()
  if (metroStore.stations.length === 0) {
    await metroStore.fetchAllData()
  }
})

watch(() => searchForm.value.startStation, (val) => {
  if (!val) {
    startStationData.value = null
  }
})

watch(() => searchForm.value.endStation, (val) => {
  if (!val) {
    endStationData.value = null
  }
})
</script>

<style scoped>
.home-page {
  min-height: 100%;
}

.hero-section {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 80px);
  padding: 40px 20px;
  transition: min-height 0.3s ease;
}

.hero-section.has-result {
  min-height: auto;
  padding: 30px 20px;
}

.hero-content {
  width: 100%;
  max-width: 800px;
  text-align: center;
}

.hero-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
  color: #fff;
  font-size: 42px;
  font-weight: bold;
  margin-bottom: 10px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

.train-icon {
  animation: trainMove 3s ease-in-out infinite;
}

@keyframes trainMove {
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(5px); }
}

.hero-subtitle {
  color: rgba(255, 255, 255, 0.9);
  font-size: 18px;
  margin-bottom: 40px;
  text-shadow: 0 1px 5px rgba(0, 0, 0, 0.1);
}

.search-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  border: none;
}

.search-card :deep(.el-card__header) {
  display: none;
}

.search-card :deep(.el-card__body) {
  padding: 40px;
}

.search-row {
  align-items: flex-end;
}

.station-col {
  display: flex;
  flex-direction: column;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 16px;
  font-size: 18px;
  color: #909399;
  z-index: 1;
}

.start-input .input-icon {
  color: #667eea;
}

.end-input .input-icon {
  color: #764ba2;
}

.station-input {
  width: 100%;
}

.station-input :deep(.el-input__wrapper) {
  padding-left: 45px;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.station-input :deep(.el-input__wrapper:hover) {
  box-shadow: 0 4px 20px rgba(102, 126, 234, 0.2);
}

.station-input :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.3), 0 4px 20px rgba(102, 126, 234, 0.25);
}

.exchange-col {
  display: flex;
  align-items: center;
  justify-content: center;
  padding-bottom: 18px;
}

.exchange-btn-wrapper {
  transform: rotate(90deg);
}

.exchange-btn {
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
  transition: all 0.3s ease;
}

.exchange-btn:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
}

.search-btn-wrapper {
  text-align: center;
  margin-top: 30px;
}

.search-btn {
  min-width: 200px;
  font-size: 18px;
  padding: 18px 40px;
  border-radius: 50px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
  transition: all 0.3s ease;
}

.search-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.5);
  background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
}

.search-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.suggestion-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.result-section {
  padding: 20px;
  max-width: 900px;
  margin: 0 auto;
}

.result-card {
  border-radius: 16px;
  border: none;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.result-summary {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 30px;
  padding: 30px;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
  border-radius: 12px;
  margin-bottom: 20px;
  border: 1px solid rgba(102, 126, 234, 0.2);
}

.summary-item {
  display: flex;
  align-items: center;
  gap: 15px;
}

.summary-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.start-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
}

.end-icon {
  background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
  color: #fff;
}

.summary-content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 5px;
}

.summary-content .label {
  font-size: 12px;
  color: #909399;
}

.summary-content .value {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.summary-arrow {
  color: #909399;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: translateX(0); opacity: 0.5; }
  50% { transform: translateX(5px); opacity: 1; }
}

.route-tabs {
  margin-top: 20px;
}

.route-tabs :deep(.el-tabs__header) {
  margin-bottom: 20px;
}

.route-tabs :deep(.el-tabs__item) {
  font-size: 16px;
  font-weight: 500;
}

.route-info {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 25px;
  padding: 15px 20px;
  background: #f5f7fa;
  border-radius: 8px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #606266;
}

.info-item .el-icon {
  color: #667eea;
}

.route-segments {
  padding: 10px;
}

.segment {
  margin-bottom: 15px;
  padding: 20px;
  background: linear-gradient(135deg, #fafafa 0%, #f5f7fa 100%);
  border-radius: 12px;
  border: 1px solid #ebeef5;
}

.segment-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
}

.station-range {
  font-size: 15px;
  color: #333;
  font-weight: 500;
}

.station-count {
  font-size: 13px;
  color: #909399;
}

.segment-stations {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0;
  margin-left: 5px;
}

.station-node {
  display: flex;
  align-items: center;
  position: relative;
  padding: 8px 0;
}

.station-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 3px solid #fff;
  box-shadow: 0 0 0 2px currentColor;
  flex-shrink: 0;
  z-index: 1;
}

.station-name {
  margin-left: 8px;
  font-size: 13px;
  color: #333;
  white-space: nowrap;
  font-weight: 500;
}

.station-line {
  width: 40px;
  height: 3px;
  margin-left: 8px;
}

.transfer-node {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 15px;
  margin: 10px 0;
  background: linear-gradient(135deg, #fff5e6 0%, #ffecd2 100%);
  border-radius: 8px;
  border: 1px dashed #ffb74d;
}

.transfer-icon {
  width: 30px;
  height: 30px;
  background: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(255, 105, 0, 0.2);
}

.transfer-text {
  font-size: 15px;
  color: #ff6900;
  font-weight: bold;
}

@media (max-width: 768px) {
  .hero-section {
    padding: 20px 15px;
    min-height: calc(100vh - 60px);
  }

  .hero-title {
    font-size: 28px;
    flex-direction: column;
    gap: 10px;
  }

  .hero-subtitle {
    font-size: 14px;
    margin-bottom: 25px;
  }

  .search-card :deep(.el-card__body) {
    padding: 25px 20px;
  }

  .exchange-col {
    padding-bottom: 0;
    padding-top: 10px;
  }

  .exchange-btn-wrapper {
    transform: rotate(0deg);
  }

  .search-btn {
    width: 100%;
    min-width: auto;
  }

  .result-section {
    padding: 15px;
  }

  .result-summary {
    flex-direction: column;
    gap: 15px;
    padding: 20px;
  }

  .summary-arrow {
    transform: rotate(90deg);
  }

  .route-info {
    flex-direction: column;
    gap: 10px;
  }

  .segment-stations {
    flex-direction: column;
    align-items: flex-start;
  }

  .station-node {
    position: relative;
    padding-left: 25px;
    min-height: 35px;
  }

  .station-dot {
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
  }

  .station-line {
    position: absolute;
    left: 6px;
    top: 50%;
    width: 3px;
    height: 35px;
    margin-left: 0;
  }

  .station-name {
    margin-left: 0;
  }

  .segment-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>
