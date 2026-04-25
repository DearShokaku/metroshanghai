import routePlanner from '../services/routePlanner.js'

const routeController = {
  async planRoute(req, res) {
    try {
      const { startId, endId } = req.query
      
      if (!startId || !endId) {
        return res.status(400).json({
          success: false,
          message: '请提供起点和终点站点ID'
        })
      }

      const result = await routePlanner.planRoute(
        parseInt(startId), 
        parseInt(endId)
      )

      if (result.error) {
        return res.status(400).json({
          success: false,
          message: result.error
        })
      }

      res.json({
        success: true,
        data: result
      })
    } catch (error) {
      console.error('Error planning route:', error)
      res.status(500).json({
        success: false,
        message: '路线规划失败'
      })
    }
  }
}

export default routeController
