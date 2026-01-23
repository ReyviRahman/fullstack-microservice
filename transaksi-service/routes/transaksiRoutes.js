const express = require('express');
const router = express.Router();
const transaksiController = require('../controllers/transaksiController');

router.post('/cart/add', transaksiController.addToCart);
router.get('/cart/:PEMBELI_id', transaksiController.getCart);
router.post('/checkout', transaksiController.checkout); 
router.get('/transactions/:PEMBELI_id', transaksiController.transactionHistory); 
router.put('/transactions/:id/pay', transaksiController.updateTranscation);

module.exports = router;