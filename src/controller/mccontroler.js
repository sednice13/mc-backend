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

    async handleMcChatToSocket(req, res, next) {
        console.log('test')
        console.log(req.body)

        res.io.sockets.emit('message_receive', req.body.message)


        res.status(200).json({message: 'Det sickades till servern'})


        


    }

    async connectMinecraftAccount(req, res, next) {
   
        try {
            const sentdata = {
                account: data
            }
    
          const request = await fetch('linkminecraft', {
                method: 'POST',
                headers: {
                    "Content-Type": "application/json",
                }, 
                body: JSON.stringify(sentdata),
            })
        } catch (error) {
            
        }
    
        }

        async getMinecraftHead(req, res, next) {
            try {
                console.log(req.body)
        
                mojangApi.profile(req.body.uuid, function(err, profile) {
                     
                    if (err) {
                        console.error(err)
                        res.status(500).json({message: 'Something gone wrong'})
                        return
                    }
        
                    // Skicka skin URL som svar
                    const skinBase64 = profile.properties[0].value
                    const skin = JSON.parse(Buffer.from(skinBase64, 'base64').toString())
                    res.send(skin.textures.SKIN.url)
                });
            }
            catch(error) {
                console.error(error)
                res.status(500).json({message: 'Something gone wrong'})
            }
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
            throw new Error('No token')
        }

        const publicKey = fs.readFileSync(process.env.ACCESS_TOKEN_PUBLIC)

      const payload = jwt.verify(token, publicKey)
  
      return payload
      
    } catch (error) {
      throw error
    }
  }
}