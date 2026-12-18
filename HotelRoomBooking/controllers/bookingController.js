const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Customer = require('../models/Customer');

exports.createBooking = async (req, res) => {
    try {
        const {
            customerId,
            roomId,
            checkInDate,
            checkOutDate,
            numberOfGuests
        } = req.body;

        const room = await Room.findById(roomId);
        const customer = await Customer.findById(customerId);

        if (!room || !customer) {
            return res.status(404).json({
                message: "Room or customer not found"
            });
        }

        if (room.status !== 'Available') {
            return res.status(400).json({
                message: "Room is not available"
            });
        }

        if (!Number.isInteger(numberOfGuests) ||
            numberOfGuests < 1 ||
            numberOfGuests > room.capacity) {
            return res.status(400).json({
                message: "Invalid number of guests"
            });
        }

        const checkIn = new Date(checkInDate);
        const checkOut = new Date(checkOutDate);

        const days = Math.ceil(
            (checkOut - checkIn) / (1000 * 60 * 60 * 24)
        );

        if (!Number.isFinite(days) || days <= 0) {
            return res.status(400).json({
                message: "Invalid booking dates"
            });
        }

        const existingBooking = await Booking.findOne({
            roomId,
            bookingStatus: 'Confirmed',
            checkInDate: { $lt: checkOut },
            checkOutDate: { $gt: checkIn }
        });

        if (existingBooking) {
            return res.status(400).json({
                message: "Room already booked for these dates"
            });
        }

        const booking = await Booking.create({
            customerId,
            roomId,
            checkInDate,
            checkOutDate,
            numberOfGuests,
            totalAmount: days * room.pricePerNight
        });

        res.status(201).json(booking);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.getBookings = async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate('customerId')
            .populate('roomId');

        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getBookingById = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
            .populate('customerId')
            .populate('roomId');

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        res.status(200).json(booking);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.getBookingsByCustomer = async (req, res) => {
    try {
        const bookings = await Booking.find({
            customerId: req.params.customerId
        }).populate('customerId').populate('roomId');

        res.status(200).json(bookings);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            { bookingStatus: 'Cancelled' },
            { new: true, runValidators: true }
        );

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        res.status(200).json(booking);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};