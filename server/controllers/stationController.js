import Station from '../models/Station.js'

const stationController = {
  async getAllStations(req, res) {
    try {
      const stations = await Station.findAll()
      res.json({
        success: true,
        data: stations
      })
    } catch (error) {
      console.error('Error getting stations:', error)
      res.status(500).json({
        success: false,
        message: '获取站点列表失败'
      })
    }
  },

  async getStationById(req, res) {
    try {
      const { id } = req.params
      const station = await Station.findById(id)
      
      if (!station) {
        return res.status(404).json({
          success: false,
          message: '站点不存在'
        })
      }

      const lines = await Station.getStationLines(id)
      res.json({
        success: true,
        data: {
          ...station,
          lines
        }
      })
    } catch (error) {
      console.error('Error getting station:', error)
      res.status(500).json({
        success: false,
        message: '获取站点信息失败'
      })
    }
  },

  async searchStations(req, res) {
    try {
      const { keyword } = req.query
      
      if (!keyword || keyword.trim() === '') {
        return res.json({
          success: true,
          data: []
        })
      }

      const stations = await Station.search(keyword)
      res.json({
        success: true,
        data: stations
      })
    } catch (error) {
      console.error('Error searching stations:', error)
      res.status(500).json({
        success: false,
        message: '搜索站点失败'
      })
    }
  }
}

export default stationController
