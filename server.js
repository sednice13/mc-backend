import express from "express";
import http from 'http'
import { Server } from "socket.io";
import cors from "cors"
import helmet from 'helmet'
import { router } from './src/routes/router.js'
import { McController } from "./src/controller/mccontroler.js";


try {
    const app = express()

    app.use(cors())
    app.use(helmet())

    const mccontroller = new McController()

    app.use(express.json())


    const server = http.createServer(app)

    

    const io = new Server(server, {
        cors: {
            origin: 'http://localhost:3000',
            methods: ['GET', 'POST']
        }
    })

    io.on('connection', (socket) => {
        
            
            console.log('User is connected ' + socket.id)

            //för senare inför if sats som kan kolla inlogg
    
            socket.on('message_sent', async (data) => {
              try {
            const payload = await mccontroller.authenticateJWT(data)
    
              if(payload.uuid) {
               await  mccontroller.sendMessageToMcServer(data.message, payload.mcname)
              } else {

                throw new Error('Not connected  mc account')
              }
             
                const message = payload.mcname + ' ' + data.message
                console.log(data)
                io.sockets.emit('message_receive', message)
            }
            catch (error) {

              console.log(error)
              socket.emit('message_receive', error.message)
            }
            })
    



        
       


    })



    server.listen(8081, () => {
        console.log('Server running on port 8081')
    })

    // Middleware to be executed before the routes.
  app.use((req, res, next) => {
    
    res.io = io

    next()
  })
  app.use('/', router)

} catch (error) {

}

