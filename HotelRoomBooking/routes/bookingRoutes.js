const express = require('express');
const router = express.Router();

const {
    createBooking,
    getBookings,
    getBookingById,
    getBookingsByCustomer,
    cancelBooking
} = require('../controllers/bookingController');

router.post('/', createBooking);
router.get('/', getBookings);
router.get('/customer/:customerId', getBookingsByCustomer);
router.get('/:id', getBookingById);
router.put('/:id/cancel', cancelBooking);

module.exports = router;