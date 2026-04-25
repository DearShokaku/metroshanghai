import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import routes from './routes/index.js'
import routePlanner from './services/routePlanner.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 8080

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use('/api', routes)

app.get('/api/health', (_req, res) => {
  res.json({ 
    success: true, 
    message: '地铁线路查询服务运行正常',
    timestamp: new Date().toISOString()
  })
})

app.use((err, _req, res, _next) => {
  console.error('Server Error:', err)
  res.status(500).json({
    success: false,
    message: '服务器内部错误'
  })
})

app.use('*', (_req, res) => {
  res.status(404).json({
    success: false,
    message: '请求的资源不存在'
  })
})

async function init() {
  try {
    console.log('正在初始化路线规划器...')
    await routePlanner.init()
    console.log('路线规划器初始化完成')
  } catch (error) {
    console.warn('路线规划器初始化失败，可能是数据库未连接:', error.message)
  }

  app.listen(PORT, () => {
    console.log(`地铁线路查询服务已启动`)
    console.log(`端口: ${PORT}`)
    console.log(`健康检查: http://localhost:${PORT}/api/health`)
  })
}

init()
