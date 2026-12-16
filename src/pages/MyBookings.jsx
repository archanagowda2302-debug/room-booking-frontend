
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  MapPin,
  BedDouble,
  XCircle,
  RefreshCw,
} from "lucide-react";

import api from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/bookings/my-bookings");

      setBookings(response.data.bookings || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your bookings"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmCancel) return;

    try {
      setCancelling(bookingId);
      setError("");
      setMessage("");

      const response = await api.put(
        `/bookings/${bookingId}/cancel`
      );

      setMessage(
        response.data.message || "Booking cancelled successfully"
      );

      await fetchBookings();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to cancel booking"
      );
    } finally {
      setCancelling(null);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const confirmedCount = bookings.filter(
    (booking) => booking.status === "CONFIRMED"
  ).length;

  const cancelledCount = bookings.filter(
    (booking) => booking.status === "CANCELLED"
  ).length;

  return (
    <>
      <Navbar />

      <div className="app-layout">
        <Sidebar />

        <main className="bookings-content">

          <div className="bookings-header">
            <div>
              <h1>My Bookings</h1>
              <p>View and manage all your room reservations.</p>
            </div>

            <button
              className="refresh-button"
              onClick={fetchBookings}
              disabled={loading}
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>

          <div className="booking-summary">

            <div className="booking-stat">
              <CalendarDays size={23} />
              <div>
                <h3>{bookings.length}</h3>
                <p>Total Bookings</p>
              </div>
            </div>

            <div className="booking-stat">
              <CalendarDays size={23} />
              <div>
                <h3>{confirmedCount}</h3>
                <p>Confirmed</p>
              </div>
            </div>

            <div className="booking-stat">
              <XCircle size={23} />
              <div>
                <h3>{cancelledCount}</h3>
                <p>Cancelled</p>
              </div>
            </div>

          </div>

          {error && (
            <div className="booking-error">{error}</div>
          )}

          {message && (
            <div className="booking-success">{message}</div>
          )}

          <div className="booking-list-header">
            <h2>Booking History</h2>
            <span>{bookings.length} bookings</span>
          </div>

          {loading ? (
            <div className="booking-empty">
              Loading your bookings...
            </div>
          ) : bookings.length === 0 ? (
            <div className="booking-empty">
              <BedDouble size={45} />
              <h3>No bookings yet</h3>
              <p>Your room reservations will appear here.</p>
            </div>
          ) : (
            <div className="booking-list">

              {bookings.map((booking) => {
                const room = booking.room || {};

                return (
                  <div
                    className="booking-card"
                    key={booking._id}
                  >

                    <div className="booking-card-top">
                      <div className="booking-room-icon">
                        <BedDouble size={27} />
                      </div>

                      <div className="booking-room-title">
                        <h3>{room.name || "Room"}</h3>
                        <p>
                          Room No: {room.roomNumber || "N/A"}
                        </p>
                      </div>

                      <span
                        className={`booking-status ${
                          booking.status === "CONFIRMED"
                            ? "status-confirmed"
                            : "status-cancelled"
                        }`}
                      >
                        {booking.status}
                      </span>
                    </div>

                    <div className="booking-details">

                      <div className="booking-detail">
                        <CalendarDays size={18} />
                        <div>
                          <small>Start Time</small>
                          <p>{formatDate(booking.startTime)}</p>
                        </div>
                      </div>

                      <div className="booking-detail">
                        <Clock size={18} />
                        <div>
                          <small>End Time</small>
                          <p>{formatDate(booking.endTime)}</p>
                        </div>
                      </div>

                      <div className="booking-detail">
                        <MapPin size={18} />
                        <div>
                          <small>Location</small>
                          <p>{room.location || "Not specified"}</p>
                        </div>
                      </div>

                    </div>

                    <div className="booking-card-footer">
                      <small>
                        Booking ID: {booking._id}
                      </small>

                      {booking.status === "CONFIRMED" && (
                        <button
                          className="cancel-booking-button"
                          onClick={() => handleCancel(booking._id)}
                          disabled={cancelling === booking._id}
                        >
                          <XCircle size={16} />
                          {cancelling === booking._id
                            ? "Cancelling..."
                            : "Cancel Booking"}
                        </button>
                      )}
                    </div>

                  </div>
                );
              })}

            </div>
          )}

        </main>
      </div>
    </>
  );
}

export default MyBookings;
