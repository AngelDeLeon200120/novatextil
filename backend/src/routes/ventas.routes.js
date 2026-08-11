const express = require('express');
const router = express.Router();
const ventasController = require('../controllers/ventas.controller');

router.get('/', ventasController.listar);
router.get('/hoy', ventasController.resumenHoy);
router.get('/:id', ventasController.obtener);
router.post('/', ventasController.crear);
router.put('/:id/anular', ventasController.anular);

module.exports = router;
