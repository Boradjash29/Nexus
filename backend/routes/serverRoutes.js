const express = require('express');
const router = express.Router();
const auth = require('../middlewares/authMiddleware');
const ctrl = require('../controllers/serverController');

router.use(auth);

router.get('/',                            ctrl.getMyServers);
router.post('/',                           ctrl.createServer);
router.get('/:id',                         ctrl.getServer);
router.patch('/:id',                       ctrl.updateServer);
router.delete('/:id',                      ctrl.deleteServer);
router.post('/join/:inviteCode',           ctrl.joinServer);
router.delete('/:id/leave',               ctrl.leaveServer);
router.patch('/:id/members/:userId/role', ctrl.updateMemberRole);

module.exports = router;
