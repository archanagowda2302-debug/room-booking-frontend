
import { useEffect, useMemo, useState } from "react";
import { Search, CalendarDays, Users, CheckCircle, XCircle, Eye, X } from "lucide-react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import api from "../services/api";

function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/bookings/all");
      setBookings(response.data.bookings || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load bookings."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (id) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmCancel) return;

    try {
      await api.put(`/bookings/${id}/cancel`);
      alert("Booking cancelled successfully!");
      setSelectedBooking(null);
      fetchBookings();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to cancel booking."
      );
    }
  };

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        booking.user?.name?.toLowerCase().includes(searchText) ||
        booking.user?.email?.toLowerCase().includes(searchText) ||
        booking.room?.name?.toLowerCase().includes(searchText) ||
        booking.room?.roomNumber?.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "ALL" || booking.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [bookings, search, statusFilter]);

  const confirmedCount = bookings.filter(
    (booking) => booking.status === "CONFIRMED"
  ).length;

  const cancelledCount = bookings.filter(
    (booking) => booking.status === "CANCELLED"
  ).length;

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <>
      <Navbar />

      <div className="app-layout">
        <Sidebar />

        <main className="admin-bookings-content">
          <div className="admin-bookings-header">
            <div>
              <h1>Booking Management</h1>
              <p>Manage and monitor all room reservations.</p>
            </div>

            <button className="refresh-button" onClick={fetchBookings}>
              Refresh
            </button>
          </div>

          <div className="admin-booking-stats">
            <div className="admin-booking-stat">
              <CalendarDays size={23} />
              <div>
                <h3>{bookings.length}</h3>
                <p>Total Bookings</p>
              </div>
            </div>

            <div className="admin-booking-stat">
              <CheckCircle size={23} />
              <div>
                <h3>{confirmedCount}</h3>
                <p>Confirmed</p>
              </div>
            </div>

            <div className="admin-booking-stat">
              <XCircle size={23} />
              <div>
                <h3>{cancelledCount}</h3>
                <p>Cancelled</p>
              </div>
            </div>

            <div className="admin-booking-stat">
              <Users size={23} />
              <div>
                <h3>
                  {new Set(bookings.map((b) => b.user?._id).filter(Boolean)).size}
                </h3>
                <p>Unique Users</p>
              </div>
            </div>
          </div>

          <section className="admin-bookings-panel">
            <div className="admin-bookings-toolbar">
              <div className="booking-search">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search user, email or room..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">All Status</option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            {loading ? (
              <p className="booking-message">Loading bookings...</p>
            ) : error ? (
              <p className="booking-error">{error}</p>
            ) : filteredBookings.length === 0 ? (
              <p className="booking-message">No bookings found.</p>
            ) : (
              <div className="admin-bookings-table-wrapper">
                <table className="admin-bookings-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Room</th>
                      <th>Start Time</th>
                      <th>End Time</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredBookings.map((booking) => (
                      <tr key={booking._id}>
                        <td>
                          <strong>{booking.user?.name || "Unknown"}</strong>
                          <small>{booking.user?.email || "N/A"}</small>
                        </td>

                        <td>
                          {booking.room?.name || "Unknown Room"}
                          <small>
                            {booking.room?.roomNumber || ""}
                          </small>
                        </td>

                        <td>{formatDate(booking.startTime)}</td>
                        <td>{formatDate(booking.endTime)}</td>

                        <td>
                          <span
                            className={`booking-status ${
                              booking.status === "CONFIRMED"
                                ? "confirmed"
                                : "cancelled"
                            }`}
                          >
                            {booking.status}
                          </span>
                        </td>

                        <td>
                          <div className="booking-actions">
                            <button
                              className="view-booking-button"
                              onClick={() => setSelectedBooking(booking)}
                              title="View Details"
                            >
                              <Eye size={17} />
                            </button>

                            {booking.status === "CONFIRMED" && (
                              <button
                                className="cancel-booking-button"
                                onClick={() => handleCancel(booking._id)}
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>

      {selectedBooking && (
        <div
          className="booking-modal-overlay"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="booking-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="booking-modal-header">
              <h2>Booking Details</h2>
              <button onClick={() => setSelectedBooking(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="booking-detail-row">
              <span>Booking ID</span>
              <strong>{selectedBooking._id}</strong>
            </div>

            <div className="booking-detail-row">
              <span>User Name</span>
              <strong>{selectedBooking.user?.name || "N/A"}</strong>
            </div>

            <div className="booking-detail-row">
              <span>Email</span>
              <strong>{selectedBooking.user?.email || "N/A"}</strong>
            </div>

            <div className="booking-detail-row">
              <span>Room</span>
              <strong>{selectedBooking.room?.name || "N/A"}</strong>
            </div>

            <div className="booking-detail-row">
              <span>Room Number</span>
              <strong>{selectedBooking.room?.roomNumber || "N/A"}</strong>
            </div>

            <div className="booking-detail-row">
              <span>Start Time</span>
              <strong>{formatDate(selectedBooking.startTime)}</strong>
            </div>

            <div className="booking-detail-row">
              <span>End Time</span>
              <strong>{formatDate(selectedBooking.endTime)}</strong>
            </div>

            <div className="booking-detail-row">
              <span>Status</span>
              <strong>{selectedBooking.status}</strong>
            </div>

            {selectedBooking.status === "CONFIRMED" && (
              <button
                className="modal-cancel-booking"
                onClick={() => handleCancel(selectedBooking._id)}
              >
                Cancel This Booking
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default AdminBookings;
