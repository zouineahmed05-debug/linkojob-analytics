const router = require('express').Router();

router.use('/dashboard', require('./dashboard.routes'));
router.use('/jobs', require('./jobs.routes'));
router.use('/companies', require('./companies.routes'));
router.use('/domains', require('./domains.routes'));
router.use('/cities', require('./cities.routes'));
router.use('/trends', require('./trends.routes'));

module.exports = router;
