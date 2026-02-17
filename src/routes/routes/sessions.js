
const { Router } = require('express');
const sessionController = require('../controllers/SessionController'); 
const router = Router();




router.post('/forgot-password', sessionController.forgotPassword);


router.post('/reset-password/:token', sessionController.resetPassword);

module.exports = router;