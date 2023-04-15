import  express  from "express";
import http from 'http'
import { Server } from "socket.io";
import cors from "cors"
import helmet from 'helmet'


try {
    const app = express()

    app.use(cors())
    app.use(helmet())

    
    const server = http.createServer(app)

    const io = new Server(server, {
        cors: {
            origin: 'http://localhost:3000',
            methods: ['GET', 'POST']
        }
    })

    io.on('connection', (socket) =>  {

        console.log( 'User is connected ' + socket.id)

        //för senare inför if sats som kan kolla inlogg

        socket.on('message_sent', (data) => {

            console.log(data)
            io.sockets.emit('message_receive', data)
            //test
        })


        
    })

    server.listen(8081, () => { 
        console.log('Server running on port 8081')
    })


} catch (error) {
    
}

