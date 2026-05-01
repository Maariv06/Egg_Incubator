import React from "react";
import Sidebar from "./Sidebar";
import Dashboard from "./Dashboard";
import "./AdminLayout.css";

const AdminLayout = () => {
  return (
    <div className="admin-layout">
      <Sidebar />
      <div className="main-content">
        <Dashboard />
      </div>
    </div>
  );
};

export default AdminLayout;