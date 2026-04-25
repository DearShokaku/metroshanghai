import Line from '../models/Line.js'

const lineController = {
  async getAllLines(req, res) {
    try {
      const lines = await Line.findAll()
      res.json({
        success: true,
        data: lines
      })
    } catch (error) {
      console.error('Error getting lines:', error)
      res.status(500).json({
        success: false,
        message: '获取线路列表失败'
      })
    }
  },

  async getLineById(req, res) {
    try {
      const { id } = req.params
      const line = await Line.findById(id)
      
      if (!line) {
        return res.status(404).json({
          success: false,
          message: '线路不存在'
        })
      }

      const stations = await Line.getLineWithStations(id)
      res.json({
        success: true,
        data: {
          ...line,
          stations
        }
      })
    } catch (error) {
      console.error('Error getting line:', error)
      res.status(500).json({
        success: false,
        message: '获取线路信息失败'
      })
    }
  }
}

export default lineController
