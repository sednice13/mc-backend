import express from 'express'
import { McController } from '../controller/mccontroler.js'

export const router = express.Router()

const controller = new McController()

/**
 * Verify jwt.
 *
 * @param {object} req Request object.
 * @param {object} res response object.
 * @param {Function} next the next object.
 */
const authenticateJWT = (req, res, next) => {
    try {
        const token = req.body.token;
        if (token) {
            throw createError(401);
        }

        const publicKey = fs.readFileSync(process.env.ACCESS_TOKEN_PUBLIC)

      const payload = jwt.verify(token, publicKey)
  
      req.user = {
        username: payload.mcuser
      }
      next()
    } catch (error) {
      const err = createError(401)
      next(err)
    }
  }

router.post('/mchandle', (req, res, next) => controller.handleMcChatToSocket(req, res, next))
router.post('/mcskin', (req, res, next) => controller.getMinecraftHead(req, res, next))
