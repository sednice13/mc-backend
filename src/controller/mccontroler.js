/* eslint-disable no-useless-catch */
import jwt from 'jsonwebtoken'
/**
 *
 */
export class McController {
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
