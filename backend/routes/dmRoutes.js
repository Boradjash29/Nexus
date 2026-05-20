const express = require('express');
const router = express.Router();
const auth = require('../middlewares/authMiddleware');
const ctrl = require('../controllers/dmController');

router.use(auth);
router.get('/',                    ctrl.getMyDMs);
router.post('/:userId',            ctrl.openDM);
router.get('/:dmId/messages',      ctrl.getDMMessages);

module.exports = router;
