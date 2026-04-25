import { defineStore } from 'pinia'

const HISTORY_KEY = 'metro_query_history'
const MAX_HISTORY = 20

export const useHistoryStore = defineStore('history', {
  state: () => ({
    historyList: []
  }),

  getters: {
    getHistoryList: (state) => state.historyList
  },

  actions: {
    init() {
      const saved = localStorage.getItem(HISTORY_KEY)
      if (saved) {
        try {
          this.historyList = JSON.parse(saved)
        } catch (e) {
          this.historyList = []
        }
      }
    },

    addHistory(route) {
      const historyItem = {
        id: Date.now(),
        startStation: route.startStation,
        endStation: route.endStation,
        transfers: route.transfers || 0,
        stations: route.stations || [],
        duration: route.duration || 0,
        createdAt: new Date().toISOString()
      }

      const exists = this.historyList.findIndex(
        item => item.startStation.id === route.startStation.id && 
                item.endStation.id === route.endStation.id
      )

      if (exists > -1) {
        this.historyList.splice(exists, 1)
      }

      this.historyList.unshift(historyItem)

      if (this.historyList.length > MAX_HISTORY) {
        this.historyList = this.historyList.slice(0, MAX_HISTORY)
      }

      this.save()
    },

    removeHistory(id) {
      const index = this.historyList.findIndex(item => item.id === id)
      if (index > -1) {
        this.historyList.splice(index, 1)
        this.save()
      }
    },

    clearHistory() {
      this.historyList = []
      this.save()
    },

    save() {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(this.historyList))
    }
  }
})
