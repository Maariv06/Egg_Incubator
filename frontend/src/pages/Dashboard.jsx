import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiUsers, FiPackage, FiShoppingCart, FiFileText, FiMail } from 'react-icons/fi';
import { toast } from 'react-toastify';
import QuotationManager from './QuotationManager';
import EnquiryManager from './EnquiryManager';
import './Dashboard.css';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalQuotations: 0,
    totalEnquiries: 0,
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [recentEnquiries, setRecentEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { 'x-auth-token': token };

      const [usersRes, productsRes, ordersRes, quotationsRes, enquiriesRes] = await Promise.all([
        axios.get('http://localhost:5000/api/users', { headers }),
        axios.get('http://localhost:5000/api/products', { headers }),
        axios.get('http://localhost:5000/api/orders', { headers }),
        axios.get('http://localhost:5000/api/quotations', { headers }).catch(() => ({ data: [] })),
        axios.get('http://localhost:5000/api/enquiries', { headers }).catch(() => ({ data: [] }))
      ]);

      setStats({
        totalUsers: usersRes.data.length,
        totalProducts: productsRes.data.length,
        totalOrders: ordersRes.data.length,
        totalQuotations: quotationsRes.data.length,
        totalEnquiries: enquiriesRes.data.length,
      });

      setRecentOrders(ordersRes.data.slice(0, 8));
      setRecentEnquiries(enquiriesRes.data.slice(0, 8));
    } catch (error) {
      toast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Navigation Tabs */}
      <div className="dashboard-nav">
        <button 
          className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <FiUsers className="nav-icon" />
          Dashboard
        </button>
        <button 
          className={`nav-tab ${activeTab === 'quotations' ? 'active' : ''}`}
          onClick={() => setActiveTab('quotations')}
        >
          <FiFileText className="nav-icon" />
          Quotations
        </button>
        <button 
          className={`nav-tab ${activeTab === 'enquiries' ? 'active' : ''}`}
          onClick={() => setActiveTab('enquiries')}
        >
          <FiMail className="nav-icon" />
          Enquiries
        </button>
      </div>

      {/* Dashboard View */}
      {activeTab === 'dashboard' && (
        <>
          <h1 className="dashboard-title">Admin Overview</h1>

          {/* Stats Cards */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-info">
                <p className="stat-label">Total Users</p>
                <p className="stat-value">{stats.totalUsers}</p>
              </div>
              <div className="stat-icon-wrapper blue">
                <FiUsers className="stat-icon" />
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-info">
                <p className="stat-label">Total Products</p>
                <p className="stat-value">{stats.totalProducts}</p>
              </div>
              <div className="stat-icon-wrapper green">
                <FiPackage className="stat-icon" />
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-info">
                <p className="stat-label">Total Orders</p>
                <p className="stat-value">{stats.totalOrders}</p>
              </div>
              <div className="stat-icon-wrapper purple">
                <FiShoppingCart className="stat-icon" />
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-info">
                <p className="stat-label">Total Quotations</p>
                <p className="stat-value">{stats.totalQuotations}</p>
              </div>
              <div className="stat-icon-wrapper orange">
                <FiFileText className="stat-icon" />
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-info">
                <p className="stat-label">Total Enquiries</p>
                <p className="stat-value">{stats.totalEnquiries}</p>
              </div>
              <div className="stat-icon-wrapper teal">
                <FiMail className="stat-icon" />
              </div>
            </div>
          </div>

          {/* Recent Activity Section */}
          <div className="dashboard-content-full">
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Recent Orders</h2>
              </div>
              <div className="table-responsive">
                <table className="orders-table">
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Customer</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.length > 0 ? (
                      recentOrders.map((order) => (
                        <tr key={order._id}>
                          <td className="font-bold">{order.orderNumber}</td>
                          <td>{order.billingAddress?.name || 'Guest'}</td>
                          <td>₹{order.grandTotal?.toLocaleString()}</td>
                          <td>
                            <span className={`status-badge ${order.status?.toLowerCase()}`}>
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="text-center">No recent orders found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Recent Enquiries</h2>
              </div>
              <div className="table-responsive">
                <table className="enquiries-table">
                  <thead>
                    <tr>
                      <th>Customer Name</th>
                      <th>Contact</th>
                      <th>Follow Up Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentEnquiries.length > 0 ? (
                      recentEnquiries.map((enquiry) => (
                        <tr key={enquiry._id}>
                          <td className="font-bold">{enquiry.customerName}</td>
                          <td>{enquiry.mobile}</td>
                          <td>{enquiry.followUpDate ? new Date(enquiry.followUpDate).toLocaleDateString() : 'Not scheduled'}</td>
                          <td>
                            <span className={`status-badge ${enquiry.status?.toLowerCase()}`}>
                              {enquiry.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="text-center">No recent enquiries found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Quotation Manager View */}
      {activeTab === 'quotations' && <QuotationManager />}

      {/* Enquiry Manager View */}
      {activeTab === 'enquiries' && <EnquiryManager />}
    </div>
  );
};

export default Dashboard;