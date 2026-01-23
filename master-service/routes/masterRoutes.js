const express = require('express');
const router = express.Router();
const masterController = require('../controllers/masterController');

router.get('/products', masterController.getProducts);
router.post('/products', masterController.createProduct); 
router.put('/products/:id', masterController.updateProduct); 
router.delete('/products/:id', masterController.deleteProduct); 

module.exports = router;