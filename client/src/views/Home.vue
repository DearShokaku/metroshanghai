<template>
  <div class="home-page">
    <el-card class="search-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <el-icon size="24"><Search /></el-icon>
          <span>路线查询</span>
        </div>
      </template>

      <el-form :model="searchForm" label-position="top" class="search-form">
        <el-row :gutter="20">
          <el-col :xs="24" :md="10">
            <el-form-item label="起点站">
              <el-autocomplete
                v-model="searchForm.startStation"
                :fetch-suggestions="querySearchStart"
                placeholder="请输入起点站名称"
                :trigger-on-focus="true"
                size="large"
                clearable
                @select="handleStartSelect"
              >
                <template #default="{ item }">
                  <div class="suggestion-item">
                    <span class="station-name">{{ item.name }}</span>
                    <el-tag v-if="item.lines" size="small" 
                      :style="{ background: getLineColor(item.lines[0]?.id) }">
                      {{ item.lines[0]?.name }}
                    </el-tag>
                  </div>
                </template>
              </el-autocomplete>
            </el-form-item>
          </el-col>

          <el-col :xs="24" :md="4" class="exchange-col">
            <div class="exchange-btn-wrapper">
              <el-button type="primary" circle size="large" @click="exchangeStations">
                <el-icon><ArrowDown /></el-icon>
                <el-icon><ArrowUp /></el-icon>
              </el-button>
            </div>
          </el-col>

          <el-col :xs="24" :md="10">
            <el-form-item label="终点站">
              <el-autocomplete
                v-model="searchForm.endStation"
                :fetch-suggestions="querySearchEnd"
                placeholder="请输入终点站名称"
                :trigger-on-focus="true"
                size="large"
                clearable
                @select="handleEndSelect"
              >
                <template #default="{ item }">
                  <div class="suggestion-item">
                    <span class="station-name">{{ item.name }}</span>
                    <el-tag v-if="item.lines" size="small"
                      :style="{ background: getLineColor(item.lines[0]?.id) }">
                      {{ item.lines[0]?.name }}
                    </el-tag>
                  </div>
                </template>
              </el-autocomplete>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item class="search-btn-wrapper">
          <el-button type="primary" size="large" :loading="loading" @click="handleSearch" :disabled="!canSearch">
            <el-icon><Search /></el-icon>
            查询路线
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card v-if="routeResult" class="result-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <el-icon size="24"><Guide /></el-icon>
          <span>查询结果</span>
        </div>
      </template>

      <div class="route-result">
        <div class="result-summary">
          <div class="summary-item">
            <el-icon size="20" color="#667eea"><Location /></el-icon>
            <span class="label">起点</span>
            <span class="value">{{ routeResult.startStation?.name }}</span>
          </div>
          <el-icon size="24" color="#999"><ArrowRight /></el-icon>
          <div class="summary-item">
            <el-icon size="20" color="#764ba2"><LocationFilled /></el-icon>
            <span class="label">终点</span>
            <span class="value">{{ routeResult.endStation?.name }}</span>
          </div>
        </div>

        <el-tabs v-model="activeTab" class="route-tabs">
          <el-tab-pane label="最短路径" name="shortest">
            <div v-if="routeResult.shortestPath" class="route-detail">
              <div class="route-info">
                <el-tag type="success">共 {{ routeResult.shortestPath.totalStations }} 站</el-tag>
                <el-tag type="warning" v-if="routeResult.shortestPath.transferCount > 0">
                  换乘 {{ routeResult.shortestPath.transferCount }} 次
                </el-tag>
                <el-tag type="info">
                  预计 {{ routeResult.shortestPath.estimatedDuration }} 分钟
                </el-tag>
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
                    <el-icon color="#ff6900" size="18"><Right /></el-icon>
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
                <el-tag type="success">共 {{ routeResult.leastTransfers.totalStations }} 站</el-tag>
                <el-tag type="warning" v-if="routeResult.leastTransfers.transferCount > 0">
                  换乘 {{ routeResult.leastTransfers.transferCount }} 次
                </el-tag>
                <el-tag type="info">
                  预计 {{ routeResult.leastTransfers.estimatedDuration }} 分钟
                </el-tag>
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
                    <el-icon color="#ff6900" size="18"><Right /></el-icon>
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
  max-width: 900px;
  margin: 0 auto;
}

.search-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: bold;
}

.search-form {
  margin-top: 20px;
}

.suggestion-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.station-name {
  font-size: 14px;
}

.exchange-col {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 18px;
}

.exchange-btn-wrapper {
  transform: rotate(90deg);
}

.search-btn-wrapper {
  text-align: center;
  margin-top: 20px;
}

.result-card {
  margin-bottom: 20px;
}

.result-summary {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  margin-bottom: 20px;
}

.summary-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  color: #fff;
}

.summary-item .label {
  font-size: 12px;
  opacity: 0.8;
}

.summary-item .value {
  font-size: 16px;
  font-weight: bold;
}

.route-tabs {
  margin-top: 20px;
}

.route-info {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.route-segments {
  padding: 10px;
}

.segment {
  margin-bottom: 10px;
}

.segment-header {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 15px;
}

.station-range {
  font-size: 14px;
  color: #606266;
}

.station-count {
  font-size: 12px;
  color: #909399;
}

.segment-stations {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0;
  margin-left: 15px;
}

.station-node {
  display: flex;
  align-items: center;
  position: relative;
}

.station-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid #fff;
  box-shadow: 0 0 0 2px currentColor;
  flex-shrink: 0;
}

.station-name {
  margin-left: 8px;
  font-size: 13px;
  color: #333;
  white-space: nowrap;
}

.station-line {
  width: 30px;
  height: 3px;
  margin-left: 8px;
}

.transfer-node {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  background: #f5f7fa;
  border-radius: 4px;
  margin: 15px 0;
}

.transfer-text {
  margin-left: 5px;
  font-size: 14px;
  color: #ff6900;
  font-weight: bold;
}

@media (max-width: 768px) {
  .exchange-col {
    padding-bottom: 0;
    padding-top: 10px;
  }
  
  .exchange-btn-wrapper {
    transform: rotate(0deg);
  }

  .result-summary {
    flex-direction: column;
    gap: 10px;
  }

  .segment-stations {
    flex-direction: column;
    align-items: flex-start;
  }

  .station-node {
    position: relative;
    padding-left: 20px;
    min-height: 30px;
  }

  .station-dot {
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
  }

  .station-line {
    position: absolute;
    left: 5px;
    top: 50%;
    width: 3px;
    height: 30px;
    margin-left: 0;
  }

  .station-name {
    margin-left: 0;
  }
}
</style>
