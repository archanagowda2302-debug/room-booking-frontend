
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Rooms from "./pages/Rooms";
import MyBookings from "./pages/MyBookings";
import AdminRooms from "./pages/AdminRooms";
import AdminBookings from "./pages/AdminBookings";

import Navbar from "./components/Navbar";

import "./App.css";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute />}>
            <Route
              path="/dashboard"
              element={<><Navbar /><Dashboard /></>}
            />
            <Route
              path="/rooms"
              element={<><Navbar /><Rooms /></>}
            />
            <Route
              path="/my-bookings"
              element={<><Navbar /><MyBookings /></>}
            />
          </Route>

          <Route element={<ProtectedRoute adminOnly />}>
            <Route
              path="/admin/rooms"
              element={<><Navbar /><AdminRooms /></>}
            />
            <Route
              path="/admin/bookings"
              element={<><Navbar /><AdminBookings /></>}
            />
          </Route>

          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
