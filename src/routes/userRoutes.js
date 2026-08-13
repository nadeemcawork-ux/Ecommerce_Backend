const express = require('express');
const { listUsers, setUserActiveStatus } = require('../controllers/userController');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router()

router.use(protect, restrictTo('admin'));

router.get('/', listUsers)
router.patch('/:id/status', setUserActiveStatus)

module.exports = router;