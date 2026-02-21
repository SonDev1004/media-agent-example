import express from 'express'
import { AppConfig, printConfig } from './config/AppConfig.js'
import { HeartbeatAppScheduler } from './application/scheduler/heartbeatAppScheduler.js'
import { DependencyContainer } from './config/DependencyContainer.js'
import streamsRouter from '~/presentation/router/streams.routers.js'
import { defaultErrorHandler } from '~/presentation/middleware/error.middlewares.js'

/**
 * ✅ Main entry point - sử dụng DI Container
 * - Không khởi tạo dependencies thủ công
 * - Tất cả dependencies được quản lý tập trung
 */

// Wrap in async function to use await
async function startServer() {
  const app = express()

  app.use(express.json())

  console.log(`Starting ${AppConfig.node.id} in ${AppConfig.env} environment...`)

  // Development only
  if (AppConfig.isDevelopment) {
    printConfig()
  }

  const port = AppConfig.server.port
  const heartBeatIntervalMs = AppConfig.control.heartbeatIntervalMs

  // ✅ Lấy dependencies từ Container
  const container = DependencyContainer.getInstance()

  // ✅ AWAIT hardware detection to complete BEFORE starting server
  await container.initialize()

  // Khởi tạo và start Heartbeat Scheduler
  const heartbeatAppScheduler = new HeartbeatAppScheduler(container.heartbeatAppService, heartBeatIntervalMs)
  heartbeatAppScheduler.start()

  // Graceful shutdown
  process.on('SIGTERM', async () => {
    console.log('SIGTERM signal received: closing HTTP server')
    heartbeatAppScheduler.stop()
    await container.dispose()
    process.exit(0)
  })

  process.on('SIGINT', async () => {
    console.log('SIGINT signal received: closing HTTP server')
    heartbeatAppScheduler.stop()
    await container.dispose()
    process.exit(0)
  })

  // Routes
  app.use('/api/v1/streams', streamsRouter)

  app.use(defaultErrorHandler)
  app.listen(port, () => {
    console.log(`✅ Server running on port ${port}`)
    console.log(`✅ Hardware acceleration ready!`)
  })
}

// Start the server
startServer().catch((error) => {
  console.error('Failed to start server:', error)
  process.exit(1)
})
