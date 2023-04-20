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

    app.use('/', router)

    const io = new Server(server, {
        cors: {
            origin: 'http://localhost:3000',
            methods: ['GET', 'POST']
        }
    })

    io.on('connection', (socket) => {

        console.log('User is connected ' + socket.id)

        //för senare inför if sats som kan kolla inlogg

        socket.on('message_sent', (data) => {

       mccontroller.sendMessageToMcServer(data)

            console.log(data)
            io.sockets.emit('message_receive', data)
            //test
        })



    })



    server.listen(8081, () => {
        console.log('Server running on port 8081')
    })

    // Middleware to be executed before the routes.
 // app.use((req, res, next) => {
    
   // res.io = io

    //next()
 // })


} catch (error) {

}

