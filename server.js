import express from 'express'
import http from 'http'
import { Server } from 'socket.io'
import { WebSocketServer } from 'ws'
import cors from 'cors'
import helmet from 'helmet'
import { router } from './src/routes/router.js'
import { McController } from './src/controller/mccontroler.js'

try {
  const app = express()

  app.use(cors())
  app.use(helmet())

  const mccontroller = new McController()
  const pendingVerifyRequests = new Map()

  app.use(express.json())

  const server = http.createServer(app)

  const io = new Server(server, {
    cors: {
      origin: 'http://localhost:3000',
      methods: ['GET', 'POST']
    }
  })

  const wsClients = new Set()
  const wss = new WebSocketServer({ server, path: '/ws' })
  const broadcastToWs = (payload) => {
    const data = JSON.stringify(payload)
    for (const client of wsClients) {
      if (client.readyState === client.OPEN) {
        client.send(data)
      }
    }
  }

  wss.on('connection', (ws) => {
    wsClients.add(ws)
    console.log('WebSocket client connected')

    ws.on('message', (raw) => {
      try {
        const text = raw.toString()
        const data = JSON.parse(text)
        if (data?.type === 'mc-chat' && data?.player && data?.message) {
          const message = data.player + ' ' + data.message
          io.sockets.emit('message_receive', message)
          return
        }

        if (data?.type === 'verify-link-response' && data?.requestId) {
          const pending = pendingVerifyRequests.get(data.requestId)
          if (!pending) {
            return
          }
          pendingVerifyRequests.delete(data.requestId)
          clearTimeout(pending.timeout)
          pending.resolve(data)
        }
      } catch (error) {
        console.log('WebSocket message error', error)
      }
    })

    ws.on('close', () => {
      wsClients.delete(ws)
      console.log('WebSocket client disconnected')
    })

    ws.on('error', (error) => {
      wsClients.delete(ws)
      console.log('WebSocket error', error)
    })
  })

  io.on('connection', (socket) => {
    console.log('User is connected ' + socket.id)

    socket.on('message_sent', async (data) => {
      try {
        const payload = await mccontroller.authenticateJWT(data)

        if (payload.uuid) {
          await mccontroller.sendMessageToMcServer(data.message, payload.mcname)
        } else {
          throw new Error('Not connected  mc account')
        }

        broadcastToWs({ message: data.message, mcname: payload.mcname })
        const message = payload.mcname + ' ' + data.message
        console.log(data)
        io.sockets.emit('message_receive', message)
      } catch (error) {
        console.log(error)
        socket.emit('message_receive', error.message)
      }
    })
  })

  server.listen(process.env.PORT, () => {
    console.log('Server running on port ' + process.env.PORT)
  })

  app.use((req, res, next) => {
    res.io = io
    res.wsClients = wsClients
    res.pendingVerifyRequests = pendingVerifyRequests

    next()
  })
  app.use('/', router)
} catch (error) {

}

