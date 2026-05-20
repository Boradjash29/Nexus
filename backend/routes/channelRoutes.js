const express = require('express');
const router = express.Router({ mergeParams: true });
const auth = require('../middlewares/authMiddleware');
const ctrl = require('../controllers/channelController');

router.use(auth);
router.post('/',     ctrl.createChannel);   // POST /api/servers/:serverId/channels
router.delete('/:id', ctrl.deleteChannel); // DELETE /api/channels/:id  (mounted separately)

module.exports = router;
