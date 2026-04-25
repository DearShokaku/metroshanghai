<template>
  <div class="map-page">
    <el-card class="map-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <el-icon size="24"><MapLocation /></el-icon>
          <span>上海地铁线路图</span>
        </div>
      </template>

      <div class="line-selector">
        <el-radio-group v-model="selectedLine" @change="handleLineChange">
          <el-radio-button :value="null">全部线路</el-radio-button>
          <el-radio-button 
            v-for="line in lines" 
            :key="line.id" 
            :value="line.id"
          >
            <span :style="{ color: line.color }">{{ line.name }}</span>
          </el-radio-button>
        </el-radio-group>
      </div>

      <div class="map-container">
        <div class="map-legend">
          <div class="legend-title">图例</div>
          <div class="legend-items">
            <div v-for="line in visibleLines" :key="line.id" class="legend-item">
              <div class="legend-color" :style="{ background: line.color }"></div>
              <span>{{ line.name }}</span>
            </div>
          </div>
        </div>

        <div class="network-map" ref="mapRef">
          <svg :width="mapWidth" :height="mapHeight" class="map-svg">
            <defs>
              <marker 
                v-for="line in visibleLines" 
                :key="`arrow-${line.id}`"
                :id="`arrow-${line.id}`"
                markerWidth="10" 
                markerHeight="10" 
                refX="9" 
                refY="3"
                orient="auto"
              >
                <path d="M0,0 L0,6 L9,3 z" :fill="line.color" />
              </marker>
            </defs>

            <g v-for="line in visibleLines" :key="`line-${line.id}`">
              <path
                v-for="(station, index) in getLineStations(line.id)"
                v-if="index < getLineStations(line.id).length - 1"
                :key="`edge-${line.id}-${index}`"
                :d="getLinePath(line.id, index)"
                :stroke="line.color"
                stroke-width="4"
                fill="none"
                opacity="0.8"
              />
            </g>

            <g v-for="station in allStations" :key="`station-${station.id}`">
              <circle
                :cx="getStationX(station)"
                :cy="getStationY(station)"
                :r="station.isTransfer ? 8 : 5"
                :fill="station.isTransfer ? '#fff' : getStationColor(station)"
                :stroke="getStationColor(station)"
                stroke-width="2"
                class="station-dot"
                @click="handleStationClick(station)"
                @mouseenter="handleStationHover(station)"
                @mouseleave="handleStationLeave(station)"
              />
              <text
                :x="getStationX(station) + 12"
                :y="getStationY(station) + 4"
                class="station-label"
                font-size="11"
                fill="#333"
              >
                {{ station.name }}
              </text>
            </g>
          </svg>

          <el-tooltip 
            v-if="hoveredStation"
            placement="top"
            :visible="true"
            :content="tooltipContent"
          >
            <div class="tooltip-anchor" 
                 :style="{ left: hoveredStationX + 'px', top: hoveredStationY + 'px' }">
            </div>
          </el-tooltip>
        </div>
      </div>

      <el-dialog 
        v-model="stationDialogVisible" 
        :title="selectedStationDetail?.name"
        width="500px"
      >
        <div v-if="selectedStationDetail" class="station-detail">
          <el-descriptions :column="1" border>
            <el-descriptions-item label="站点名称">
              {{ selectedStationDetail.name }}
            </el-descriptions-item>
            <el-descriptions-item label="英文名称">
              {{ selectedStationDetail.english_name || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="所属线路">
              <el-tag 
                v-for="line in selectedStationDetail.lines" 
                :key="line.id"
                :style="{ background: line.color, borderColor: line.color }"
                class="line-tag"
              >
                {{ line.name }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="是否换乘站">
              <el-tag :type="selectedStationDetail.lines?.length > 1 ? 'success' : 'info'">
                {{ selectedStationDetail.lines?.length > 1 ? '是' : '否' }}
              </el-tag>
            </el-descriptions-item>
          </el-descriptions>

          <div class="station-actions" style="margin-top: 20px;">
            <el-button type="primary" @click="setAsStart">设为起点</el-button>
            <el-button type="success" @click="setAsEnd">设为终点</el-button>
          </div>
        </div>
      </el-dialog>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMetroStore } from '@/stores/metro'

const metroStore = useMetroStore()
const router = useRouter()

const selectedLine = ref(null)
const mapRef = ref(null)
const hoveredStation = ref(null)
const hoveredStationX = ref(0)
const hoveredStationY = ref(0)
const stationDialogVisible = ref(false)
const selectedStationDetail = ref(null)
const stationsCache = ref(new Map())

const mapWidth = ref(1200)
const mapHeight = ref(800)

const lines = computed(() => metroStore.lines)

const visibleLines = computed(() => {
  if (selectedLine.value) {
    return lines.value.filter(l => l.id === selectedLine.value)
  }
  return lines.value
})

const allStations = computed(() => {
  if (selectedLine.value) {
    return getLineStations(selectedLine.value)
  }
  return metroStore.stations
})

const tooltipContent = computed(() => {
  if (!hoveredStation.value) return ''
  return `${hoveredStation.value.name} - ${hoveredStation.value.lines?.map(l => l.name).join(', ') || '未知线路'}`
})

const getLineStations = (lineId) => {
  return metroStore.stations.filter(s => {
    const lines = s.lines || []
    return lines.some(l => l.id === lineId)
  })
}

const getLinePath = (lineId, index) => {
  const stations = getLineStations(lineId)
  if (index >= stations.length - 1) return ''

  const current = stations[index]
  const next = stations[index + 1]

  const x1 = getStationX(current)
  const y1 = getStationY(current)
  const x2 = getStationX(next)
  const y2 = getStationY(next)

  return `M${x1},${y1} L${x2},${y2}`
}

const getStationX = (station) => {
  const positions = generatePositions()
  const pos = positions.get(station.id)
  if (pos) return pos.x
  return Math.random() * (mapWidth.value - 100) + 50
}

const getStationY = (station) => {
  const positions = generatePositions()
  const pos = positions.get(station.id)
  if (pos) return pos.y
  return Math.random() * (mapHeight.value - 100) + 50
}

const generatePositions = () => {
  if (stationsCache.value.size > 0) return stationsCache.value

  const stations = metroStore.stations
  const padding = 60
  const availableWidth = mapWidth.value - 2 * padding
  const availableHeight = mapHeight.value - 2 * padding

  const lineGroups = new Map()
  for (const line of lines.value) {
    const lineStations = getLineStations(line.id)
    lineGroups.set(line.id, lineStations)
  }

  const gridCols = 8
  const gridRows = 6
  const colWidth = availableWidth / gridCols
  const rowHeight = availableHeight / gridRows

  let col = 0
  let row = 0

  for (const station of stations) {
    const x = padding + col * colWidth + colWidth / 2 + (Math.random() - 0.5) * colWidth * 0.3
    const y = padding + row * rowHeight + rowHeight / 2 + (Math.random() - 0.5) * rowHeight * 0.3

    stationsCache.value.set(station.id, { x, y })

    col++
    if (col >= gridCols) {
      col = 0
      row++
    }
  }

  return stationsCache.value
}

const getStationColor = (station) => {
  if (!station.lines || station.lines.length === 0) return '#999'
  return station.lines[0].color
}

const handleLineChange = () => {
  stationsCache.value.clear()
}

const handleStationHover = (station) => {
  hoveredStation.value = station
  hoveredStationX.value = getStationX(station)
  hoveredStationY.value = getStationY(station)
}

const handleStationLeave = () => {
  hoveredStation.value = null
}

const handleStationClick = (station) => {
  selectedStationDetail.value = station
  stationDialogVisible.value = true
}

const setAsStart = () => {
  if (selectedStationDetail.value) {
    localStorage.setItem('metro_start_station', JSON.stringify(selectedStationDetail.value))
    stationDialogVisible.value = false
    router.push('/')
  }
}

const setAsEnd = () => {
  if (selectedStationDetail.value) {
    localStorage.setItem('metro_end_station', JSON.stringify(selectedStationDetail.value))
    stationDialogVisible.value = false
    router.push('/')
  }
}

onMounted(async () => {
  if (metroStore.stations.length === 0) {
    await metroStore.fetchAllData()
  }
})
</script>

<style scoped>
.map-page {
  max-width: 1200px;
  margin: 0 auto;
}

.map-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: bold;
}

.line-selector {
  margin-bottom: 20px;
  overflow-x: auto;
  padding-bottom: 10px;
}

.map-container {
  position: relative;
  display: flex;
  gap: 20px;
}

.map-legend {
  flex-shrink: 0;
  width: 150px;
  background: #f5f7fa;
  border-radius: 8px;
  padding: 15px;
}

.legend-title {
  font-weight: bold;
  margin-bottom: 10px;
  font-size: 14px;
}

.legend-items {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.legend-color {
  width: 16px;
  height: 4px;
  border-radius: 2px;
}

.network-map {
  flex: 1;
  overflow: auto;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background: linear-gradient(135deg, #fafafa 0%, #f5f7fa 100%);
}

.map-svg {
  cursor: pointer;
}

.station-dot {
  cursor: pointer;
  transition: all 0.2s ease;
}

.station-dot:hover {
  transform: scale(1.3);
  filter: brightness(1.1);
}

.station-label {
  pointer-events: none;
}

.line-tag {
  margin-right: 5px;
}

.station-actions {
  text-align: center;
}

@media (max-width: 768px) {
  .map-container {
    flex-direction: column;
  }

  .map-legend {
    width: 100%;
  }

  .legend-items {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .legend-item {
    flex: 0 0 50%;
  }

  .network-map {
    width: 100%;
  }
}
</style>
