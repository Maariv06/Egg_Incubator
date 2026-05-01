import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Auth Pages
import Login from "./pages/Login";
import Signup from "./pages/Signup";

// User Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Product from "./pages/Product";
import MyOrders from "./pages/MyOrders";
import Cart from "./pages/Cart";

// Admin Pages
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Products from "./pages/Products";
import Orders from "./pages/Orders";
import Billing from "./pages/Billing";
import PrintBill from "./pages/PrintBill";

// Components
import Navbar from "./pages/Navbar";
import Footer from "./pages/Footer";
import Sidebar from "./components/Sidebar";
import ResetPassword from "./components/ResetPassword";

// Context
import { CartProvider } from "./context/CartContext";


// ================= ROUTE GUARDS =================

// ✅ FIXED PUBLIC ROUTE
const PublicRoute = ({ children }) => {
  const location = useLocation();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // ✅ Allow reset password page always
  if (location.pathname.startsWith("/reset-password")) {
    return children;
  }

  // ✅ Allow login page manually
  if (location.pathname === "/login") {
    return children;
  }

  // ❌ Only redirect if NOT login/reset page
  if (token && user.role) {
    return user.role === "admin"
      ? <Navigate to="/admin/dashboard" />
      : <Navigate to="/home" />;
  }

  return children;
};


// ✅ PRIVATE ROUTE
const PrivateRoute = ({ children, allowedRoles = [] }) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (!token) {
    return <Navigate to="/login" />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return user.role === "admin"
      ? <Navigate to="/admin/dashboard" />
      : <Navigate to="/home" />;
  }

  return children;
};


// ================= LAYOUTS =================

// Public Layout (with Navbar/Footer)
const PublicLayout = () => (
  <>
    <Navbar />
    <div style={{ minHeight: "calc(100vh - 140px)" }}>
      <Outlet />
    </div>
    <Footer />
  </>
);

// User Layout
const UserLayout = () => (
  <>
    <Navbar />
    <div style={{ minHeight: "calc(100vh - 140px)" }}>
      <Outlet />
    </div>
    <Footer />
  </>
);

// Admin Layout (fixed sidebar + proper spacing)
const AdminLayout = () => (
  <div style={{ display: "flex", minHeight: "100vh" }}>
    <Sidebar />
    <div style={{ flex: 1, marginLeft: "260px", padding: "20px", backgroundColor: "#f5f5f5" }}>
      <Outlet />
    </div>
  </div>
);


// ================= APP =================

function App() {
  return (
    <CartProvider>
      <Router>

        <ToastContainer position="top-right" autoClose={3000} />

        <Routes>

          {/* ✅ RESET PASSWORD (NO NAVBAR / NO FOOTER) */}
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* PUBLIC PAGES */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/home" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/product" element={<Product />} />
          </Route>

          {/* AUTH PAGES */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />

          <Route
            path="/signup"
            element={
              <PublicRoute>
                <Signup />
              </PublicRoute>
            }
          />

          {/* USER PAGES */}
          <Route
            element={
              <PrivateRoute allowedRoles={["user", "admin"]}>
                <UserLayout />
              </PrivateRoute>
            }
          >
            <Route path="/cart" element={<Cart />} />
            <Route path="/my-orders" element={<MyOrders />} />
          </Route>

          {/* ADMIN PAGES */}
          <Route
            path="/admin"
            element={
              <PrivateRoute allowedRoles={["admin"]}>
                <AdminLayout />
              </PrivateRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="users" element={<Users />} />
            <Route path="products" element={<Products />} />
            <Route path="orders" element={<Orders />} />
            <Route path="billing" element={<Billing />} />
            <Route path="print/:id" element={<PrintBill />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
      </Router>
    </CartProvider>
  );
}

export default App;