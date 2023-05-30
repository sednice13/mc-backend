import fetch from 'node-fetch'
import mojangApi from 'mojang-api'
import fs from 'fs'
import jwt from 'jsonwebtoken'
export class McController {

    async sendMessageToMcServer(data, payload) {

        try {

            const sentdata = {
                message: data
            }

          const request = await fetch('http://146.59.212.161:9308/sendmessage', {
                method: 'POST',
                headers: {
                    "Content-Type": "application/json",
                }, 
                body: JSON.stringify(sentdata),
            })

            console.log(request)
        } catch (error) {
            console.log('Fel' + error )
        }


    }

    async handleMcChatToSocket(req, res) {
       

        const message = req.body.player + ' ' + req.body.message

        res.io.sockets.emit('message_receive', message)


        res.status(200).json({message: 'Det sickades till servern'})


        


    }


    /**
 * Verify jwt.
 *
 * @param {object} req Request object.
 * @param {object} res response object.
 * @param {Function} next the next object.
 */
async authenticateJWT (data)  {
    try {
        const token = data.token;
        if (!token) {
            throw new Error('Please log in')
        }

        const publicKey = fs.readFileSync(process.env.ACCESS_TOKEN_PUBLIC)

      const payload = jwt.verify(token, publicKey)
  
      return payload
      
    } catch (error) {
      throw error
    }
  }
}