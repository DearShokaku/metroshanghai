import { defineStore } from 'pinia'
import { getAllStations, getAllLines, searchStations, getRoutes } from '@/api'

export const useMetroStore = defineStore('metro', {
  state: () => ({
    stations: [],
    lines: [],
    loading: false,
    searchResults: [],
    currentRoute: null
  }),

  getters: {
    getLineColor: (state) => (lineId) => {
      const line = state.lines.find(l => l.id === lineId)
      return line?.color || '#333'
    },
    getLineName: (state) => (lineId) => {
      const line = state.lines.find(l => l.id === lineId)
      return line?.name || '未知线路'
    }
  },

  actions: {
    async fetchAllData() {
      this.loading = true
      try {
        const [stationsRes, linesRes] = await Promise.all([
          getAllStations(),
          getAllLines()
        ])
        this.stations = stationsRes.data || []
        this.lines = linesRes.data || []
      } catch (error) {
        console.error('Failed to fetch metro data:', error)
      } finally {
        this.loading = false
      }
    },

    async searchStations(keyword) {
      if (!keyword || keyword.trim() === '') {
        this.searchResults = []
        return
      }
      try {
        const res = await searchStations(keyword)
        this.searchResults = res.data || []
      } catch (error) {
        console.error('Failed to search stations:', error)
        this.searchResults = []
      }
    },

    async planRoute(startId, endId) {
      this.loading = true
      try {
        const res = await getRoutes(startId, endId)
        this.currentRoute = res.data || null
        return this.currentRoute
      } catch (error) {
        console.error('Failed to plan route:', error)
        this.currentRoute = null
        return null
      } finally {
        this.loading = false
      }
    },

    clearSearchResults() {
      this.searchResults = []
    }
  }
})
