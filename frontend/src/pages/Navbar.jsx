import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { FaShoppingCart } from "react-icons/fa";
import { useCart } from "../context/CartContext";
import logo1 from "../assets/logo1.jpeg";
import "./Navbar.css";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const navigate = useNavigate();
  const { cartItems } = useCart();

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // check login status
  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
  }, []);

  // logout function
  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">

        {/* Logo Image - Oval Shape, No Hover Effect */}
        <Link to="/" className="logo">
          <img src={logo1} alt="Logo" className="logo-img" />
        </Link>

        {/* Menu Links */}
        <div className={`menu ${isOpen ? "open" : ""}`}>
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/product">Products</Link>
          <Link to="/my-orders">My Orders</Link>
          <Link to="/contact">Contact</Link>
        </div>

        <div className="cart-login">

          {/* Cart (only if logged in) */}
          {isLoggedIn && (
            <div className="cart" onClick={() => navigate("/cart")}>
              <FaShoppingCart size={24} />
              {totalCount > 0 && (
                <span className="cart-count">{totalCount}</span>
              )}
            </div>
          )}

          {/* Login / Logout */}
          {isLoggedIn ? (
            <button onClick={handleLogout} className="login-btn">
              Logout
            </button>
          ) : (
            <>
              <button
                onClick={() => navigate("/login")}
                className="login-btn"
              >
                Login
              </button>

              <button
                onClick={() => navigate("/signup")}
                className="register-btn"
              >
                Sign Up
              </button>
            </>
          )}

          {/* Mobile Menu Button */}
          <button
            className="mobile-menu-btn"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={28} /> : <Menu size={28} />}
          </button>

        </div>
      </div>
    </nav>
  );
};

export default Navbar;