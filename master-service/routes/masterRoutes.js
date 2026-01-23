const express = require('express');
const router = express.Router();
const masterController = require('../controllers/masterController');

router.get('/products', masterController.getAllProducts);
router.post('/products', masterController.postProduct); 
router.put('/products/:id', masterController.putProduct); 
router.delete('/products/:id', masterController.putProduct); 

module.exports = router;