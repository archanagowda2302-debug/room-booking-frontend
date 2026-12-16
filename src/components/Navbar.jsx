
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { LogOut, Hotel, UserCircle } from "lucide-react";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <Hotel size={25} />
        <span>RoomEase</span>
      </div>

      <div className="navbar-right">
        <div className="navbar-user">
          <UserCircle size={22} />
          <div>
            <strong>{user?.name || "User"}</strong>
            <small>{user?.role || "USER"}</small>
          </div>
        </div>

        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </header>
  );
}

export default Navbar;
