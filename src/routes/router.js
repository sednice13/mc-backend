import express from 'express'
import { router as mcRouter } from './mc-router.js'

export const router = express.Router()

router.use('/mc', mcRouter)
