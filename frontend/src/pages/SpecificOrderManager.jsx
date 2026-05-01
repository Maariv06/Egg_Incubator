import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiPlusCircle, FiSave, FiX, FiEdit2, FiTrash2, FiShoppingCart, FiRefreshCw, FiDatabase } from 'react-icons/fi';
import { toast } from 'react-toastify';
import './SpecificOrderManager.css';

const SpecificOrderManager = () => {
  const [specificOrders, setSpecificOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [apiStatus, setApiStatus] = useState('checking');
  
  const [orderFormData, setOrderFormData] = useState({
    customerName: '',
    email: '',
    mobile: '',
    address: '',
    eggCapacity: '',
    date: new Date().toISOString().split('T')[0],
    followUpDate: '',
    price: '',
    description: '',
    status: 'pending'
  });

  useEffect(() => {
    checkApiAndFetch();
  }, []);

  const checkApiAndFetch = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please login first');
        setApiStatus('error');
        setLoading(false);
        return;
      }
      
      // Test API connection first
      const testResponse = await axios.get('http://localhost:5000/api/specific-orders', {
        headers: { 'x-auth-token': token },
        timeout: 5000
      });
      
      if (testResponse.status === 200) {
        setApiStatus('connected');
        setSpecificOrders(testResponse.data);
        
      }
    } catch (error) {
      console.error('API Error:', error);
      setApiStatus('error');
      
      if (error.response?.status === 404) {
        toast.error('Backend route not found. Please check if server is running and route is registered.');
      } else if (error.code === 'ECONNREFUSED') {
        toast.error('Cannot connect to backend server. Please start the server on port 5000');
      } else {
        toast.error(`Error: ${error.response?.data?.message || error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchSpecificOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please login first');
        return;
      }
      
      const response = await axios.get('http://localhost:5000/api/specific-orders', {
        headers: { 'x-auth-token': token }
      });
      
      setSpecificOrders(response.data);
      toast.success(`Loaded ${response.data.length} orders`);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders from database');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setOrderFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    
    if (!orderFormData.customerName || !orderFormData.email || !orderFormData.mobile) {
      toast.error('Please fill in all required fields');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(orderFormData.email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    const mobileRegex = /^[0-9]{10}$/;
    if (!mobileRegex.test(orderFormData.mobile)) {
      toast.error('Please enter a valid 10-digit mobile number');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Please login first');
      return;
    }

    const orderData = {
      ...orderFormData,
      eggCapacity: orderFormData.eggCapacity ? Number(orderFormData.eggCapacity) : 0,
      price: orderFormData.price ? Number(orderFormData.price) : 0,
    };

    try {
      if (editingOrder) {
        await axios.put(`http://localhost:5000/api/specific-orders/${editingOrder._id}`, orderData, {
          headers: { 'x-auth-token': token }
        });
        toast.success('Order updated successfully!');
      } else {
        await axios.post('http://localhost:5000/api/specific-orders', orderData, {
          headers: { 'x-auth-token': token }
        });
        toast.success('Order created successfully!');
      }
      
      await fetchSpecificOrders();
      resetForm();
      setShowOrderForm(false);
    } catch (error) {
      console.error('Error saving order:', error);
      toast.error(error.response?.data?.message || 'Failed to save order');
    }
  };

  const resetForm = () => {
    setOrderFormData({
      customerName: '',
      email: '',
      mobile: '',
      address: '',
      eggCapacity: '',
      date: new Date().toISOString().split('T')[0],
      followUpDate: '',
      price: '',
      description: '',
      status: 'pending'
    });
    setEditingOrder(null);
  };

  const handleEditOrder = (order) => {
    setEditingOrder(order);
    setOrderFormData({
      customerName: order.customerName,
      email: order.email,
      mobile: order.mobile,
      address: order.address || '',
      eggCapacity: order.eggCapacity || '',
      date: order.date ? new Date(order.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      followUpDate: order.followUpDate ? new Date(order.followUpDate).toISOString().split('T')[0] : '',
      price: order.price || '',
      description: order.description || '',
      status: order.status || 'pending'
    });
    setShowOrderForm(true);
  };

  const handleDeleteOrder = async (orderId) => {
    if (window.confirm('Are you sure you want to delete this order?')) {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please login first');
        return;
      }

      try {
        await axios.delete(`http://localhost:5000/api/specific-orders/${orderId}`, {
          headers: { 'x-auth-token': token }
        });
        toast.success('Order deleted successfully!');
        await fetchSpecificOrders();
      } catch (error) {
        console.error('Error deleting order:', error);
        toast.error('Failed to delete order');
      }
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    await fetchSpecificOrders();
    setSyncing(false);
  };

  const getStatusColor = (status) => {
    switch(status?.toLowerCase()) {
      case 'completed': return 'status-completed';
      case 'cancelled': return 'status-cancelled';
      default: return 'status-pending';
    }
  };

  if (loading) {
    return (
      <div className="specific-order-loading">
        <div className="spinner"></div>
        <p>Connecting to database...</p>
      </div>
    );
  }

  return (
    <div className="specific-order-manager">
      {/* Status Banner */}
      

      <div className="specific-order-header">
        <div className="header-title">
          <h1>Specific Orders Management</h1>
          <p>Manage and track all customer specific orders</p>
        </div>
        {apiStatus === 'connected' && (
          <button 
            className="btn-add-order"
            onClick={() => {
              resetForm();
              setShowOrderForm(true);
            }}
          >
            <FiPlusCircle /> Add New Order
          </button>
        )}
      </div>

      {apiStatus === 'connected' && showOrderForm && (
        <div className="modal-overlay">
          <div className="modal-content order-form-modal">
            <div className="modal-header">
              <h2>{editingOrder ? 'Edit Order' : 'Create New Order'}</h2>
              <button className="close-btn" onClick={() => {
                setShowOrderForm(false);
                resetForm();
              }}>
                <FiX />
              </button>
            </div>
            <form onSubmit={handleSubmitOrder}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Customer Name *</label>
                  <input
                    type="text"
                    name="customerName"
                    value={orderFormData.customerName}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter customer name"
                  />
                </div>

                <div className="form-group">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    value={orderFormData.email}
                    onChange={handleInputChange}
                    required
                    placeholder="customer@example.com"
                  />
                </div>

                <div className="form-group">
                  <label>Mobile Number *</label>
                  <input
                    type="tel"
                    name="mobile"
                    value={orderFormData.mobile}
                    onChange={handleInputChange}
                    required
                    placeholder="9876543210"
                    maxLength="10"
                  />
                </div>

                <div className="form-group">
                  <label>Address</label>
                  <textarea
                    name="address"
                    value={orderFormData.address}
                    onChange={handleInputChange}
                    rows="2"
                    placeholder="Enter full address"
                  />
                </div>

                <div className="form-group">
                  <label>Egg Capacity</label>
                  <input
                    type="number"
                    name="eggCapacity"
                    value={orderFormData.eggCapacity}
                    onChange={handleInputChange}
                    placeholder="Number of eggs"
                    min="0"
                  />
                </div>

                <div className="form-group">
                  <label>Order Date</label>
                  <input
                    type="date"
                    name="date"
                    value={orderFormData.date}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label>Follow Up Date</label>
                  <input
                    type="date"
                    name="followUpDate"
                    value={orderFormData.followUpDate}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label>Price (₹)</label>
                  <input
                    type="number"
                    name="price"
                    value={orderFormData.price}
                    onChange={handleInputChange}
                    placeholder="Enter amount"
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="form-group">
                  <label>Order Status</label>
                  <select
                    name="status"
                    value={orderFormData.status}
                    onChange={handleInputChange}
                  >
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="form-group full-width">
                  <label>Description / Notes</label>
                  <textarea
                    name="description"
                    value={orderFormData.description}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Additional details about the order..."
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={() => {
                  setShowOrderForm(false);
                  resetForm();
                }}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  <FiSave /> {editingOrder ? 'Update Order' : 'Save Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {apiStatus === 'connected' && (
        <div className="orders-list-container">
          {specificOrders.length === 0 ? (
            <div className="empty-state">
              <FiShoppingCart className="empty-icon" />
              <h3>No Specific Orders Found</h3>
              <p>Get started by creating your first specific order</p>
              <button className="btn-add-order" onClick={() => setShowOrderForm(true)}>
                <FiPlusCircle /> Create Your First Order
              </button>
            </div>
          ) : (
            <>
              

              <div className="table-responsive">
                <table className="specific-orders-table">
                  <thead>
                    <tr>
                      <th>S.No</th>
                      <th>Customer Details</th>
                      <th>Contact Info</th>
                      <th>Order Details</th>
                      <th>Dates</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {specificOrders.map((order, index) => (
                      <tr key={order._id}>
                        <td>{index + 1}</td>
                        <td>
                          <strong>{order.customerName}</strong>
                          {order.address && <small>{order.address.substring(0, 50)}</small>}
                        </td>
                        <td>
                          <div>{order.email}</div>
                          <div className="mobile">{order.mobile}</div>
                        </td>
                        <td>
                          {order.eggCapacity > 0 && <span>🐔 {order.eggCapacity.toLocaleString()} eggs</span>}
                          {order.description && <small>{order.description.substring(0, 40)}</small>}
                        </td>
                        <td>
                          <div>Order: {order.date ? new Date(order.date).toLocaleDateString() : '-'}</div>
                          {order.followUpDate && <div>Follow: {new Date(order.followUpDate).toLocaleDateString()}</div>}
                        </td>
                        <td className="price">₹{order.price?.toLocaleString() || '0'}</td>
                        <td>
                          <span className={`status-badge ${getStatusColor(order.status)}`}>
                            {order.status}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button className="btn-edit" onClick={() => handleEditOrder(order)}>
                              <FiEdit2 /> Edit
                            </button>
                            <button className="btn-delete" onClick={() => handleDeleteOrder(order._id)}>
                              <FiTrash2 /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default SpecificOrderManager;