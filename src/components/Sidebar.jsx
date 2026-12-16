
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  BedDouble,
  CalendarDays,
  ShieldCheck,
  ClipboardList,
} from "lucide-react";

function Sidebar() {
  return (
    <aside className="sidebar">
      <p className="sidebar-heading">MAIN MENU</p>

      <NavLink to="/dashboard" className="sidebar-link">
        <LayoutDashboard size={19} />
        Dashboard
      </NavLink>

      <NavLink to="/rooms" className="sidebar-link">
        <BedDouble size={19} />
        Rooms
      </NavLink>

      <NavLink to="/my-bookings" className="sidebar-link">
        <CalendarDays size={19} />
        My Bookings
      </NavLink>

      <p className="sidebar-heading">ADMINISTRATION</p>

      <NavLink to="/admin/rooms" className="sidebar-link">
        <ShieldCheck size={19} />
        Admin Rooms
      </NavLink>

      <NavLink to="/admin/bookings" className="sidebar-link">
        <ClipboardList size={19} />
        Admin Bookings
      </NavLink>
    </aside>
  );
}

export default Sidebar;
