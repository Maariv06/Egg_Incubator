import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import {
  FiEye,
  FiTrash2,
  FiPackage,
  FiTruck,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiShoppingBag
} from "react-icons/fi";
import moment from "moment";
import "./MyOrders.css";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    fetchMyOrders();
    checkUserStatus();
  }, []);

  const checkUserStatus = () => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    console.log("🔐 Current user:", user);
    console.log("🔐 Token exists:", !!token);
    if (token) {
      // Decode token to see user ID
      try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(window.atob(base64));
        console.log("🔐 Token payload:", payload);
      } catch (e) {
        console.log("Could not decode token");
      }
    }
  };

  const fetchMyOrders = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      console.log("📦 Fetching my orders with token:", token.substring(0, 20) + "...");
      const res = await axios.get(
        "http://localhost:5000/api/orders/my-orders",
        {
          headers: { "x-auth-token": token }
        }
      );

      console.log("✅ Orders fetched:", res.data);
      console.log("📊 Number of orders:", res.data.length);
      setOrders(res.data || []);
    } catch (error) {
      console.error("❌ Error fetching orders:", error);
      if (error.response) {
        console.log("❌ Response data:", error.response.data);
        console.log("❌ Response status:", error.response.status);
      }
      toast.error(error.response?.data?.message || "Failed to load your orders");
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    setShowDetailsModal(true);
  };

  const handleCancelOrder = async (orderId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to cancel this order?"
    );
    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");

      await axios.delete(`http://localhost:5000/api/orders/${orderId}`, {
        headers: { "x-auth-token": token }
      });

      toast.success("Order cancelled successfully");
      fetchMyOrders();
    } catch (error) {
      console.error("❌ Cancel order error:", error);
      toast.error(error.response?.data?.message || "Failed to cancel order");
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "delivered":
        return <FiCheckCircle className="status-icon delivered" />;
      case "shipped":
        return <FiTruck className="status-icon shipped" />;
      case "confirmed":
        return <FiPackage className="status-icon confirmed" />;
      case "cancelled":
        return <FiXCircle className="status-icon cancelled" />;
      case "pending":
        return <FiClock className="status-icon pending" />;
      default:
        return <FiPackage className="status-icon pending" />;
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { class: "status-pending", label: "Pending" },
      confirmed: { class: "status-confirmed", label: "Confirmed" },
      shipped: { class: "status-shipped", label: "Shipped" },
      delivered: { class: "status-delivered", label: "Delivered" },
      cancelled: { class: "status-cancelled", label: "Cancelled" }
    };

    const config = statusConfig[status] || statusConfig.pending;

    return (
      <span className={`status-badge ${config.class}`}>
        {config.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="myorders-loader">
        <div className="loader"></div>
        <p>Loading your orders...</p>
      </div>
    );
  }

  const token = localStorage.getItem("token");

  if (!token) {
    return (
      <div className="myorders-container">
        <h1>My Orders</h1>
        <div className="login-message">
          <FiShoppingBag size={60} />
          <p>Please login to view your orders</p>
          <a href="/login" className="login-btn">
            Login
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="myorders-container">
      <h1>My Orders</h1>

      {orders.length === 0 ? (
        <div className="no-orders">
          <FiPackage size={60} />
          <p>You haven't placed any orders yet</p>
          <a href="/products" className="shop-btn">
            Start Shopping
          </a>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order._id} className="order-card">
              <div className="order-header">
                <div className="order-info">
                  {getStatusIcon(order.status)}
                  <div>
                    <h3>Order #{order.orderNumber}</h3>
                    <p className="order-date">
                      {moment(order.createdAt).format(
                        "DD MMM YYYY, hh:mm A"
                      )}
                    </p>
                  </div>
                </div>

                {getStatusBadge(order.status)}
              </div>

              <div className="order-products">
                {order.products?.map((product, index) => (
                  <div key={index} className="order-product-item">
                    <span className="product-name">{product.name}</span>
                    <span className="product-quantity">
                      x{product.quantity}
                    </span>
                    <span className="product-price">
                      ₹{Number(product.total || 0).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="order-footer">
                <div className="order-total">
                  <span>Total Amount:</span>
                  <strong>
                    ₹{Number(order.grandTotal || 0).toFixed(2)}
                  </strong>
                </div>

                <div className="order-actions">
                  <button
                    className="view-btn"
                    onClick={() => handleViewDetails(order)}
                  >
                    <FiEye /> View Details
                  </button>

                  {order.status === "pending" && (
                    <button
                      className="cancel-btn"
                      onClick={() => handleCancelOrder(order._id)}
                    >
                      <FiTrash2 /> Cancel Order
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showDetailsModal && selectedOrder && (
        <div className="modal-overlay">
          <div className="modal-content details-modal">
            <h2>Order Details</h2>

            <div className="details-section">
              <h3>Order Information</h3>
              <p>
                <strong>Order Number:</strong>{" "}
                {selectedOrder.orderNumber}
              </p>
              <p>
                <strong>Order Date:</strong>{" "}
                {moment(selectedOrder.createdAt).format(
                  "DD MMM YYYY, hh:mm A"
                )}
              </p>
              <p>
                <strong>Status:</strong>{" "}
                {getStatusBadge(selectedOrder.status)}
              </p>
              <p>
                <strong>Payment Method:</strong>{" "}
                {selectedOrder.paymentMethod}
              </p>
              <p>
                <strong>Payment Status:</strong>{" "}
                <span className={`payment-status ${selectedOrder.paymentStatus}`}>
                  {selectedOrder.paymentStatus?.toUpperCase()}
                </span>
              </p>
            </div>

            <div className="details-section">
              <h3>Delivery Address</h3>
              <p>
                <strong>
                  {selectedOrder.billingAddress?.name}
                </strong>
              </p>
              <p>{selectedOrder.billingAddress?.phone}</p>
              <p>{selectedOrder.billingAddress?.address}</p>
              <p>
                {selectedOrder.billingAddress?.city},{" "}
                {selectedOrder.billingAddress?.state} -{" "}
                {selectedOrder.billingAddress?.pincode}
              </p>
            </div>

            <div className="details-section">
              <h3>Products</h3>
              {selectedOrder.products?.map((p, i) => (
                <div key={i} className="details-product-item">
                  <span>{p.name}</span>
                  <span>
                    ₹{Number(p.price || 0).toFixed(2)} × {p.quantity} = ₹{Number(p.total || 0).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="details-totals">
              <div className="total-row">
                <span>Subtotal:</span>
                <span>
                  ₹{Number(selectedOrder.subtotal || 0).toFixed(2)}
                </span>
              </div>

              <div className="total-row">
                <span>GST (12%):</span>
                <span>
                  ₹{Number(selectedOrder.gst || 0).toFixed(2)}
                </span>
              </div>

              {selectedOrder.discount > 0 && (
                <div className="total-row">
                  <span>Discount:</span>
                  <span>-₹{Number(selectedOrder.discount || 0).toFixed(2)}</span>
                </div>
              )}

              <div className="total-row grand-total">
                <span>Grand Total:</span>
                <span>
                  ₹{Number(selectedOrder.grandTotal || 0).toFixed(2)}
                </span>
              </div>
            </div>

            <button
              className="close-btn"
              onClick={() => setShowDetailsModal(false)}
            >
              X
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOrders;