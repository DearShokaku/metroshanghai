import express from 'express'
import stationController from '../controllers/stationController.js'
import lineController from '../controllers/lineController.js'
import routeController from '../controllers/routeController.js'

const router = express.Router()

router.get('/stations', stationController.getAllStations)
router.get('/stations/search', stationController.searchStations)
router.get('/stations/:id', stationController.getStationById)

router.get('/lines', lineController.getAllLines)
router.get('/lines/:id', lineController.getLineById)

router.get('/routes/plan', routeController.planRoute)

export default router
