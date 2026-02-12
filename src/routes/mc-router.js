import express from 'express'
import { McController } from '../controller/mccontroler.js'

export const router = express.Router()

const controller = new McController()

router.post('/mchandle', (req, res, next) => controller.handleMcChatToSocket(req, res, next))
router.post('/mcskin', (req, res, next) => controller.getMinecraftHead(req, res, next))
router.post('/verify-connect', (req, res, next) => controller.verifyMinecraftConnection(req, res, next))
