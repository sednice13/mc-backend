/* eslint-disable no-useless-catch */
import jwt from 'jsonwebtoken'
/**
 *
 */
export class McController {
  /**
   * Verify player link by asking plugin through websocket.
   *
   * @param {object} req request object.
   * @param {object} res response object.
   */
  async verifyMinecraftConnection (req, res) {
    const playername = req.body?.playername
    const verifyCode = Number(req.body?.verifyCode)

    if (!playername || !Number.isInteger(verifyCode) || verifyCode < 100000 || verifyCode > 999999) {
      res.status(400).json({ message: 'Invalid playername or verifyCode.' })
      return
    }

    const wsClients = res.wsClients
    const pendingVerifyRequests = res.pendingVerifyRequests

    if (!wsClients || wsClients.size === 0) {
      res.status(503).json({ message: 'Minecraft plugin websocket is not connected.' })
      return
    }

    const requestId = `${Date.now()}-${Math.random().toString(36).slice(2)}`
    const payload = JSON.stringify({
      type: 'verify-link-request',
      requestId,
      player: playername,
      code: verifyCode
    })

    const responsePromise = new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        pendingVerifyRequests.delete(requestId)
        reject(new Error('Verification timeout.'))
      }, 7000)
      pendingVerifyRequests.set(requestId, { resolve, reject, timeout })
    })

    for (const client of wsClients) {
      if (client.readyState === client.OPEN) {
        client.send(payload)
      }
    }

    try {
      const verifyResponse = await responsePromise
      if (verifyResponse?.ok && verifyResponse?.uuid) {
        res.status(200).json({
          playername: verifyResponse.player,
          uuid: verifyResponse.uuid
        })
        return
      }
      res.status(409).json({
        message: verifyResponse?.reason || 'Verification failed.'
      })
    } catch (error) {
      res.status(504).json({ message: error.message || 'Verification failed.' })
    }
  }

  /**
   * Send message to mc server.
   *
   * @param {string} datamessage message.
   * @param {string} name mc name.
   */
  async sendMessageToMcServer (datamessage, name) {
    try {
      const sentdata = {
        message: datamessage,
        mcname: name
      }

      const request = await fetch('http://146.59.212.161:9308/sendmessage', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(sentdata)
      })
      console.log(request)
    } catch (error) {
      console.log('Fel' + error)
    }
  }

  /**
   * Make minecraft messages go to socket.
   *
   * @param {object} req request object.
   * @param {object} res Response object.
   */
  async handleMcChatToSocket (req, res) {
    const message = req.body.player + ' ' + req.body.message

    res.io.sockets.emit('message_receive', message)

    res.status(200).json({ message: 'Det sickades till servern' })
  }

  /**
   * Authencate the jwt.
   *
   * @param {object} data data object.
   */
  async authenticateJWT (data) {
    try {
      const token = data.token
      if (!token) {
        throw new Error('Please log in')
      }

      const publicKey = process.env.ACCESS_TOKEN_PUBLIC

      if (!publicKey) {
        throw new Error('Missing ACCESS_TOKEN_PUBLIC')
      }

      const payload = jwt.verify(token, publicKey.replace(/\\n/g, '\n'))
      return payload
    } catch (error) {
      throw error
    }
  }
}
