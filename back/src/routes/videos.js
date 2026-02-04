const express = require('express');
const router = express.Router();
const { uploadVideo } = require('../config/multer');
const { createVideo } = require('../controllers/videoController');
router.post('/', uploadVideo, createVideo);

module.exports = router;
