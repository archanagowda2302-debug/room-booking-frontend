
import { useEffect, useState } from "react";
import {
  Search,
  BedDouble,
  Users,
  MapPin,
  CalendarDays,
  Clock,
  CheckCircle,
} from "lucide-react";

import api from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [bookingId, setBookingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/rooms");
      setRooms(response.data.rooms || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load rooms"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!startTime || !endTime) {
      setError("Please select both start and end times.");
      return;
    }

    if (new Date(startTime) <= new Date()) {
      setError("Start time must be in the future.");
      return;
    }

    if (new Date(startTime) >= new Date(endTime)) {
      setError("End time must be after start time.");
      return;
    }

    try {
      setSearching(true);

      const response = await api.get("/rooms/availability", {
        params: {
          startTime: new Date(startTime).toISOString(),
          endTime: new Date(endTime).toISOString(),
        },
      });

      setRooms(response.data.availableRooms || []);
      setIsSearching(true);

      if (!response.data.availableRooms?.length) {
        setMessage("No rooms available for the selected time.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to check room availability"
      );
    } finally {
      setSearching(false);
    }
  };

  const handleBooking = async (roomId) => {
    if (!startTime || !endTime) {
      setError("Select booking dates and times first.");
      return;
    }

    try {
      setBookingId(roomId);
      setError("");
      setMessage("");

      const response = await api.post("/bookings", {
        roomId,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
      });

      setMessage(
        response.data.message || "Room booked successfully!"
      );

      // Refresh available rooms
      const updated = await api.get("/rooms/availability", {
        params: {
          startTime: new Date(startTime).toISOString(),
          endTime: new Date(endTime).toISOString(),
        },
      });

      setRooms(updated.data.availableRooms || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Booking failed"
      );
    } finally {
      setBookingId(null);
    }
  };

  const resetSearch = () => {
    setStartTime("");
    setEndTime("");
    setIsSearching(false);
    setMessage("");
    setError("");
    fetchRooms();
  };

  return (
    <>
      <Navbar />

      <div className="app-layout">
        <Sidebar />

        <main className="rooms-content">
          <div className="rooms-header">
            <div>
              <h1>Explore Rooms</h1>
              <p>Find and book your perfect meeting room.</p>
            </div>

            <div className="room-count">
              <BedDouble size={20} />
              {rooms.length} Rooms
            </div>
          </div>

          <section className="availability-box">
            <h2>
              <CalendarDays size={21} />
              Check Room Availability
            </h2>

            <form onSubmit={handleSearch} className="availability-form">
              <div className="date-field">
                <label>Start Date & Time</label>
                <input
                  type="datetime-local"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                />
              </div>

              <div className="date-field">
                <label>End Date & Time</label>
                <input
                  type="datetime-local"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="search-button"
                disabled={searching}
              >
                <Search size={18} />
                {searching ? "Searching..." : "Find Rooms"}
              </button>

              {isSearching && (
                <button
                  type="button"
                  className="reset-button"
                  onClick={resetSearch}
                >
                  Reset
                </button>
              )}
            </form>
          </section>

          {error && <div className="rooms-error">{error}</div>}
          {message && <div className="rooms-success">{message}</div>}

          <div className="rooms-section-title">
            <h2>
              {isSearching ? "Available Rooms" : "All Rooms"}
            </h2>
            <span>{rooms.length} results</span>
          </div>

          {loading ? (
            <p className="rooms-empty">Loading rooms...</p>
          ) : rooms.length === 0 ? (
            <div className="rooms-empty">
              <BedDouble size={40} />
              <h3>No rooms found</h3>
              <p>Try another booking time or check again later.</p>
            </div>
          ) : (
            <div className="rooms-grid">
              {rooms.map((room) => (
                <div className="room-card" key={room._id}>
                  <div className="room-image">
                    <BedDouble size={48} />
                    <span className="available-tag">
                      <CheckCircle size={14} />
                      Available
                    </span>
                  </div>

                  <div className="room-details">
                    <h3>{room.name}</h3>

                    <p className="room-number">
                      Room No: {room.roomNumber}
                    </p>

                    <div className="room-info">
                      <span>
                        <Users size={16} />
                        {room.capacity} People
                      </span>

                      <span>
                        <MapPin size={16} />
                        {room.location || "Not specified"}
                      </span>
                    </div>

                    <p className="room-description">
                      {room.description || "Comfortable booking space."}
                    </p>

                    <button
                      className="book-button"
                      onClick={() => handleBooking(room._id)}
                      disabled={
                        bookingId === room._id ||
                        !isSearching
                      }
                      title={
                        !isSearching
                          ? "Check availability before booking"
                          : "Book this room"
                      }
                    >
                      {bookingId === room._id
                        ? "Booking..."
                        : "Book This Room"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </>
  );
}

export default Rooms;
