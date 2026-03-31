import {
  cancelBooking,
  createBooking,
  listAdminBookings,
  listUserBookings,
} from "../services/bookingService.js";

export async function bookSeats(req, res) {
  const booking = createBooking({
    userId: req.user.id,
    showId: Number(req.body.showId),
    seatIds: req.body.seatIds,
    paymentOutcome: req.body.paymentOutcome,
  });

  res.status(201).json(booking);
}

export async function getMyBookings(req, res) {
  res.json(listUserBookings(req.user.id));
}

export async function getAdminBookingList(req, res) {
  res.json(listAdminBookings(req.query));
}

export async function cancelAdminBooking(req, res) {
  res.json(cancelBooking(Number(req.params.bookingId)));
}
