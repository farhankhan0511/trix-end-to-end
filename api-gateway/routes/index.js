const express = require('express');
const router = express.Router();
const { purchaseTokens, createMatch, submitResult } = require('../controllers/matchController');

// Route for purchasing tokens
router.post('/purchase', purchaseTokens);

// Route for creating a match
router.post('/match', createMatch);

// Route for submitting match results
router.post('/result', submitResult);

module.exports = router;