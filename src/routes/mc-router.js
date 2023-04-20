import express from 'express'
import { McController } from '../controller/mccontroler.js'

export const router = express.Router()

const controller = new McController()

router.post('/mchandle', (req, res, next) => controller.handleMcChatToSocket(req, res, next))
