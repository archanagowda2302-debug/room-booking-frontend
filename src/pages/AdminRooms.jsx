
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  BedDouble,
  Users,
  MapPin,
  RefreshCw,
} from "lucide-react";

import api from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

const initialForm = {
  name: "",
  roomNumber: "",
  capacity: "",
  description: "",
  location: "",
  isAvailable: true,
};

function AdminRooms() {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchRooms = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/rooms");

      setRooms(response.data.rooms || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load rooms. Please check your login."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const openAddForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(true);
    setError("");
    setMessage("");
  };

  const openEditForm = (room) => {
    setForm({
      name: room.name || "",
      roomNumber: room.roomNumber || "",
      capacity: room.capacity || "",
      description: room.description || "",
      location: room.location || "",
      isAvailable: room.isAvailable ?? true,
    });

    setEditingId(room._id);
    setShowForm(true);
    setError("");
    setMessage("");
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        name: form.name.trim(),
        roomNumber: form.roomNumber.trim(),
        capacity: Number(form.capacity),
        description: form.description.trim(),
        location: form.location.trim(),
        isAvailable: form.isAvailable,
      };

      if (editingId) {
        const response = await api.put(
          `/rooms/${editingId}`,
          payload
        );

        setMessage(
          response.data.message || "Room updated successfully!"
        );
      } else {
        const response = await api.post("/rooms", payload);

        setMessage(
          response.data.message || "Room added successfully!"
        );
      }

      closeForm();
      await fetchRooms();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save room. Check your admin permissions."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (room) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${room.name}?`
    );

    if (!confirmed) return;

    try {
      setDeleting(room._id);
      setError("");
      setMessage("");

      const response = await api.delete(`/rooms/${room._id}`);

      setMessage(
        response.data.message || "Room deleted successfully!"
      );

      await fetchRooms();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete room."
      );
    } finally {
      setDeleting(null);
    }
  };

  const filteredRooms = rooms.filter((room) => {
    const searchValue = search.toLowerCase();

    return (
      room.name?.toLowerCase().includes(searchValue) ||
      room.roomNumber?.toLowerCase().includes(searchValue) ||
      room.location?.toLowerCase().includes(searchValue)
    );
  });

  const availableCount = rooms.filter(
    (room) => room.isAvailable
  ).length;

  return (
    <>
      <Navbar />

      <div className="app-layout">
        <Sidebar />

        <main className="admin-rooms-content">

          <div className="admin-rooms-header">
            <div>
              <h1>Room Management</h1>
              <p>Add, edit and manage your meeting rooms.</p>
            </div>

            <button
              className="add-room-button"
              onClick={openAddForm}
            >
              <Plus size={19} />
              Add New Room
            </button>
          </div>

          {/* SUMMARY */}

          <div className="admin-room-stats">
            <div className="admin-room-stat">
              <BedDouble size={25} />
              <div>
                <h3>{rooms.length}</h3>
                <p>Total Rooms</p>
              </div>
            </div>

            <div className="admin-room-stat">
              <Users size={25} />
              <div>
                <h3>{availableCount}</h3>
                <p>Available Rooms</p>
              </div>
            </div>

            <div className="admin-room-stat">
              <MapPin size={25} />
              <div>
                <h3>{rooms.length - availableCount}</h3>
                <p>Unavailable Rooms</p>
              </div>
            </div>
          </div>

          {/* MESSAGES */}

          {error && (
            <div className="admin-error">{error}</div>
          )}

          {message && (
            <div className="admin-success">{message}</div>
          )}

          {/* SEARCH */}

          <div className="admin-room-toolbar">
            <div className="admin-room-search">
              <Search size={19} />
              <input
                type="text"
                placeholder="Search by room name, number or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button
              className="admin-refresh-button"
              onClick={fetchRooms}
              disabled={loading}
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>

          {/* ROOM FORM */}

          {showForm && (
            <div className="room-form-overlay">
              <div className="room-form-card">

                <div className="room-form-header">
                  <div>
                    <h2>
                      {editingId ? "Edit Room" : "Add New Room"}
                    </h2>
                    <p>Enter the room information below.</p>
                  </div>

                  <button
                    className="close-form-button"
                    onClick={closeForm}
                    type="button"
                  >
                    <X size={21} />
                  </button>
                </div>

                <form onSubmit={handleSubmit}>

                  <div className="room-form-grid">

                    <div className="room-form-field">
                      <label>Room Name *</label>
                      <input
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Example: Conference Room"
                        required
                      />
                    </div>

                    <div className="room-form-field">
                      <label>Room Number *</label>
                      <input
                        name="roomNumber"
                        value={form.roomNumber}
                        onChange={handleChange}
                        placeholder="Example: R101"
                        required
                      />
                    </div>

                    <div className="room-form-field">
                      <label>Capacity *</label>
                      <input
                        type="number"
                        name="capacity"
                        value={form.capacity}
                        onChange={handleChange}
                        placeholder="Enter capacity"
                        min="1"
                        required
                      />
                    </div>

                    <div className="room-form-field">
                      <label>Location</label>
                      <input
                        name="location"
                        value={form.location}
                        onChange={handleChange}
                        placeholder="Example: First Floor"
                      />
                    </div>

                    <div className="room-form-field full-width">
                      <label>Description</label>
                      <textarea
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        placeholder="Describe the room..."
                        rows="3"
                      />
                    </div>

                    <div className="room-availability-field">
                      <input
                        type="checkbox"
                        name="isAvailable"
                        checked={form.isAvailable}
                        onChange={handleChange}
                        id="isAvailable"
                      />
                      <label htmlFor="isAvailable">
                        Room is available for booking
                      </label>
                    </div>

                  </div>

                  <div className="room-form-actions">
                    <button
                      type="button"
                      className="form-cancel-button"
                      onClick={closeForm}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="form-save-button"
                      disabled={saving}
                    >
                      {saving
                        ? "Saving..."
                        : editingId
                          ? "Update Room"
                          : "Add Room"}
                    </button>
                  </div>

                </form>
              </div>
            </div>
          )}

          {/* ROOM TABLE */}

          <div className="admin-room-table-section">

            <div className="admin-table-heading">
              <h2>All Rooms</h2>
              <span>{filteredRooms.length} rooms</span>
            </div>

            {loading ? (
              <div className="admin-table-empty">
                Loading rooms...
              </div>
            ) : filteredRooms.length === 0 ? (
              <div className="admin-table-empty">
                <BedDouble size={40} />
                <h3>No rooms found</h3>
                <p>Add a room or try a different search.</p>
              </div>
            ) : (
              <div className="admin-table-scroll">
                <table className="admin-rooms-table">
                  <thead>
                    <tr>
                      <th>Room</th>
                      <th>Room Number</th>
                      <th>Capacity</th>
                      <th>Location</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredRooms.map((room) => (
                      <tr key={room._id}>
                        <td>
                          <div className="admin-room-name">
                            <div className="admin-room-icon">
                              <BedDouble size={20} />
                            </div>

                            <div>
                              <strong>{room.name}</strong>
                              <small>
                                {room.description || "No description"}
                              </small>
                            </div>
                          </div>
                        </td>

                        <td>{room.roomNumber}</td>

                        <td>
                          <span className="capacity-value">
                            <Users size={15} />
                            {room.capacity}
                          </span>
                        </td>

                        <td>{room.location || "N/A"}</td>

                        <td>
                          <span
                            className={
                              room.isAvailable
                                ? "room-status-available"
                                : "room-status-unavailable"
                            }
                          >
                            {room.isAvailable
                              ? "Available"
                              : "Unavailable"}
                          </span>
                        </td>

                        <td>
                          <div className="room-action-buttons">
                            <button
                              className="edit-room-button"
                              onClick={() => openEditForm(room)}
                              title="Edit room"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              className="delete-room-button"
                              onClick={() => handleDelete(room)}
                              disabled={deleting === room._id}
                              title="Delete room"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

          </div>

        </main>
      </div>
    </>
  );
}

export default AdminRooms;
