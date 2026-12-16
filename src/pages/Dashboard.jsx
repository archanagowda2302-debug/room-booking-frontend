
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { user } = useAuth();

  return (
    <>
      <Navbar />

      <div className="app-layout">
        <Sidebar />

        <main className="dashboard-content">
          <h1>Welcome, {user?.name || "User"}!</h1>
          <p>Manage your room bookings from one place.</p>

          <div className="dashboard-cards">
            <div className="dashboard-card">
              <h3>Total Rooms</h3>
              <h2>--</h2>
            </div>

            <div className="dashboard-card">
              <h3>My Bookings</h3>
              <h2>--</h2>
            </div>

            <div className="dashboard-card">
              <h3>Available Rooms</h3>
              <h2>--</h2>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}

export default Dashboard;
