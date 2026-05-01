import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  FileText,
  LogOut
} from "lucide-react";
import "./Sidebar.css";

const Sidebar = () => {

  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (

    <div className="sidebar">

      <div className="logo">
        <h2>PICS TECHS</h2>
        <p>Admin Panel</p>
      </div>

      <nav>

        <NavLink to="/admin/dashboard">
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/admin/users">
          <Users size={20} />
          <span>Users</span>
        </NavLink>

        <NavLink to="/admin/products">
          <Package size={20} />
          <span>Products</span>
        </NavLink>

        <NavLink to="/admin/orders">
          <ShoppingCart size={20} />
          <span>Orders</span>
        </NavLink>

        <NavLink to="/admin/billing">
          <FileText size={20} />
          <span>Billing</span>
        </NavLink>

      </nav>

      <button className="logout" onClick={logout}>
        <LogOut size={20} />
        Logout
      </button>

    </div>

  );
};

export default Sidebar;