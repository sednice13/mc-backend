import express from 'express'
import { McController } from '../controller/mccontroler.js'

export const router = express.Router()

router.post('/create', authenticateJWT, (req, res, next) => controller.Create(req, res, next))
