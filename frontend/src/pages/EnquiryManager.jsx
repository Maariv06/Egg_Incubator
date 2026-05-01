import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiPlusCircle, FiSave, FiX, FiEdit2, FiTrash2, FiShoppingCart, FiRefreshCw, FiEye } from 'react-icons/fi';
import { toast } from 'react-toastify';
import './EnquiryManager.css';

const EnquiryManager = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  const [editingEnquiry, setEditingEnquiry] = useState(null);
  const [viewingEnquiry, setViewingEnquiry] = useState(null);
  const [apiStatus, setApiStatus] = useState('checking');
  
  const [enquiryFormData, setEnquiryFormData] = useState({
    customerName: '',
    email: '',
    mobile: '',
    address: '',
    eggCapacity: '',
    enquiryDate: new Date().toISOString().split('T')[0],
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
      
      const response = await axios.get('http://localhost:5000/api/enquiries', {
        headers: { 'x-auth-token': token },
        timeout: 5000
      });
      
      if (response.status === 200) {
        setApiStatus('connected');
        setEnquiries(response.data);
      }
    } catch (error) {
      console.error('API Error:', error);
      setApiStatus('error');
      
      if (error.response?.status === 404) {
        toast.error('Backend route not found');
      } else if (error.code === 'ECONNREFUSED') {
        toast.error('Cannot connect to backend server');
      } else {
        toast.error(`Error: ${error.response?.data?.message || error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchEnquiries = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please login first');
        return;
      }
      
      const response = await axios.get('http://localhost:5000/api/enquiries', {
        headers: { 'x-auth-token': token }
      });
      
      setEnquiries(response.data);
    } catch (error) {
      console.error('Error fetching enquiries:', error);
      toast.error('Failed to load enquiries');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEnquiryFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmitEnquiry = async (e) => {
    e.preventDefault();
    
    if (!enquiryFormData.customerName || !enquiryFormData.email || !enquiryFormData.mobile) {
      toast.error('Please fill in all required fields');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(enquiryFormData.email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    const mobileRegex = /^[0-9]{10}$/;
    if (!mobileRegex.test(enquiryFormData.mobile)) {
      toast.error('Please enter a valid 10-digit mobile number');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Please login first');
      return;
    }

    const enquiryData = {
      ...enquiryFormData,
      eggCapacity: enquiryFormData.eggCapacity ? Number(enquiryFormData.eggCapacity) : 0,
      price: enquiryFormData.price ? Number(enquiryFormData.price) : 0,
    };

    try {
      if (editingEnquiry) {
        await axios.put(`http://localhost:5000/api/enquiries/${editingEnquiry._id}`, enquiryData, {
          headers: { 'x-auth-token': token }
        });
        toast.success('Enquiry updated successfully!');
      } else {
        await axios.post('http://localhost:5000/api/enquiries', enquiryData, {
          headers: { 'x-auth-token': token }
        });
        toast.success('Enquiry created successfully!');
      }
      
      await fetchEnquiries();
      resetForm();
      setShowEnquiryForm(false);
    } catch (error) {
      console.error('Error saving enquiry:', error);
      toast.error(error.response?.data?.message || 'Failed to save enquiry');
    }
  };

  const resetForm = () => {
    setEnquiryFormData({
      customerName: '',
      email: '',
      mobile: '',
      address: '',
      eggCapacity: '',
      enquiryDate: new Date().toISOString().split('T')[0],
      followUpDate: '',
      price: '',
      description: '',
      status: 'pending'
    });
    setEditingEnquiry(null);
  };

  const handleEditEnquiry = (enquiry) => {
    setEditingEnquiry(enquiry);
    setEnquiryFormData({
      customerName: enquiry.customerName,
      email: enquiry.email,
      mobile: enquiry.mobile,
      address: enquiry.address || '',
      eggCapacity: enquiry.eggCapacity || '',
      enquiryDate: enquiry.enquiryDate ? new Date(enquiry.enquiryDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      followUpDate: enquiry.followUpDate ? new Date(enquiry.followUpDate).toISOString().split('T')[0] : '',
      price: enquiry.price || '',
      description: enquiry.description || '',
      status: enquiry.status || 'pending'
    });
    setShowEnquiryForm(true);
  };

  const handleViewEnquiry = (enquiry) => {
    setViewingEnquiry(enquiry);
  };

  const handleDeleteEnquiry = async (enquiryId) => {
    if (window.confirm('Are you sure you want to delete this enquiry?')) {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please login first');
        return;
      }

      try {
        await axios.delete(`http://localhost:5000/api/enquiries/${enquiryId}`, {
          headers: { 'x-auth-token': token }
        });
        toast.success('Enquiry deleted successfully!');
        await fetchEnquiries();
      } catch (error) {
        console.error('Error deleting enquiry:', error);
        toast.error('Failed to delete enquiry');
      }
    }
  };

  const getStatusColor = (status) => {
    switch(status?.toLowerCase()) {
      case 'completed': return 'status-completed';
      case 'cancelled': return 'status-cancelled';
      default: return 'status-pending';
    }
  };

  const isFollowUpToday = (followUpDate) => {
    if (!followUpDate) return false;
    const today = new Date().toISOString().split('T')[0];
    const followDate = new Date(followUpDate).toISOString().split('T')[0];
    return today === followDate;
  };

  const isFollowUpTomorrow = (followUpDate) => {
    if (!followUpDate) return false;
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const followDate = new Date(followUpDate);
    return followDate.toDateString() === tomorrow.toDateString();
  };

  if (loading) {
    return (
      <div className="enquiry-loading">
        <div className="spinner"></div>
        <p>Loading enquiries...</p>
      </div>
    );
  }

  return (
    <div className="enquiry-manager">
      <div className="enquiry-header">
        <div className="header-title">
          <h1>Enquiry Management</h1>
          <p>Manage and track all customer enquiries</p>
        </div>
        {apiStatus === 'connected' && (
          <button 
            className="btn-add-enquiry"
            onClick={() => {
              resetForm();
              setShowEnquiryForm(true);
            }}
          >
            <FiPlusCircle /> Add New Enquiry
          </button>
        )}
      </div>

      {apiStatus === 'connected' && showEnquiryForm && (
        <div className="modal-overlay">
          <div className="modal-content enquiry-form-modal">
            <div className="modal-header">
              <h2>{editingEnquiry ? 'Edit Enquiry' : 'Create New Enquiry'}</h2>
              <button className="close-btn" onClick={() => {
                setShowEnquiryForm(false);
                resetForm();
              }}>
                <FiX />
              </button>
            </div>
            <form onSubmit={handleSubmitEnquiry}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Customer Name *</label>
                  <input
                    type="text"
                    name="customerName"
                    value={enquiryFormData.customerName}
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
                    value={enquiryFormData.email}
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
                    value={enquiryFormData.mobile}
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
                    value={enquiryFormData.address}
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
                    value={enquiryFormData.eggCapacity}
                    onChange={handleInputChange}
                    placeholder="Number of eggs"
                    min="0"
                  />
                </div>

                <div className="form-group">
                  <label>Enquiry Date</label>
                  <input
                    type="date"
                    name="enquiryDate"
                    value={enquiryFormData.enquiryDate}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label>Follow Up Date</label>
                  <input
                    type="date"
                    name="followUpDate"
                    value={enquiryFormData.followUpDate}
                    onChange={handleInputChange}
                  />
                  <small className="help-text">You will receive an automatic email reminder one day before this date</small>
                </div>

                <div className="form-group">
                  <label>Price (₹)</label>
                  <input
                    type="number"
                    name="price"
                    value={enquiryFormData.price}
                    onChange={handleInputChange}
                    placeholder="Enter amount"
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="form-group">
                  <label>Enquiry Status</label>
                  <select
                    name="status"
                    value={enquiryFormData.status}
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
                    value={enquiryFormData.description}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Additional details about the enquiry..."
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={() => {
                  setShowEnquiryForm(false);
                  resetForm();
                }}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  <FiSave /> {editingEnquiry ? 'Update Enquiry' : 'Save Enquiry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Enquiry Modal */}
      {viewingEnquiry && (
        <div className="modal-overlay">
          <div className="modal-content view-modal">
            <div className="modal-header">
              <h2>Enquiry Details</h2>
              <button className="close-btn" onClick={() => setViewingEnquiry(null)}>
                <FiX />
              </button>
            </div>
            <div className="view-content">
              <div className="detail-section">
                <h3>Customer Information</h3>
                <div className="detail-row">
                  <label>Name:</label>
                  <span>{viewingEnquiry.customerName}</span>
                </div>
                <div className="detail-row">
                  <label>Email:</label>
                  <span>{viewingEnquiry.email}</span>
                </div>
                <div className="detail-row">
                  <label>Mobile:</label>
                  <span>{viewingEnquiry.mobile}</span>
                </div>
                <div className="detail-row">
                  <label>Address:</label>
                  <span>{viewingEnquiry.address || 'Not provided'}</span>
                </div>
              </div>

              <div className="detail-section">
                <h3>Enquiry Details</h3>
                <div className="detail-row">
                  <label>Egg Capacity:</label>
                  <span>{viewingEnquiry.eggCapacity ? viewingEnquiry.eggCapacity.toLocaleString() + ' eggs' : 'Not specified'}</span>
                </div>
                <div className="detail-row">
                  <label>Enquiry Date:</label>
                  <span>{new Date(viewingEnquiry.enquiryDate).toLocaleDateString()}</span>
                </div>
                <div className="detail-row">
                  <label>Follow Up Date:</label>
                  <span className={isFollowUpToday(viewingEnquiry.followUpDate) ? 'followup-today' : ''}>
                    {viewingEnquiry.followUpDate ? new Date(viewingEnquiry.followUpDate).toLocaleDateString() : 'Not scheduled'}
                    {isFollowUpToday(viewingEnquiry.followUpDate) && ' (Today!)'}
                    {isFollowUpTomorrow(viewingEnquiry.followUpDate) && ' (Tomorrow - Reminder will be sent)'}
                  </span>
                </div>
                <div className="detail-row">
                  <label>Price:</label>
                  <span>₹{viewingEnquiry.price?.toLocaleString() || '0'}</span>
                </div>
                <div className="detail-row">
                  <label>Status:</label>
                  <span className={`status-badge ${getStatusColor(viewingEnquiry.status)}`}>
                    {viewingEnquiry.status}
                  </span>
                </div>
                <div className="detail-row">
                  <label>Description:</label>
                  <span>{viewingEnquiry.description || 'No description'}</span>
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setViewingEnquiry(null)}>
                Close
              </button>
              <button className="btn-primary" onClick={() => {
                setViewingEnquiry(null);
                handleEditEnquiry(viewingEnquiry);
              }}>
                <FiEdit2 /> Edit
              </button>
            </div>
          </div>
        </div>
      )}

      {apiStatus === 'connected' && (
        <div className="enquiries-list-container">
          {enquiries.length === 0 ? (
            <div className="empty-state">
              <FiShoppingCart className="empty-icon" />
              <h3>No Enquiries Found</h3>
              <p>Get started by creating your first enquiry</p>
              <button className="btn-add-enquiry" onClick={() => setShowEnquiryForm(true)}>
                <FiPlusCircle /> Create Your First Enquiry
              </button>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="enquiries-table">
                <thead>
                  <tr>
                    <th>S.No</th>
                    <th>Customer Details</th>
                    <th>Contact Info</th>
                    <th>Enquiry Details</th>
                    <th>Dates</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {enquiries.map((enquiry, index) => (
                    <tr key={enquiry._id} className={isFollowUpToday(enquiry.followUpDate) ? 'followup-today-row' : ''}>
                      <td>{index + 1} 
                        {isFollowUpToday(enquiry.followUpDate) && <span className="reminder-badge" title="Follow up today!"> 🔔</span>}
                        {isFollowUpTomorrow(enquiry.followUpDate) && <span className="reminder-badge-tomorrow" title="Reminder will be sent tomorrow"> ⏰</span>}
                      </td>
                      <td>
                        <strong>{enquiry.customerName}</strong>
                        {enquiry.address && <small>{enquiry.address.substring(0, 50)}</small>}
                      </td>
                      <td>
                        <div>{enquiry.email}</div>
                        <div className="mobile">{enquiry.mobile}</div>
                      </td>
                      <td>
                        {enquiry.eggCapacity > 0 && <span>🐔 {enquiry.eggCapacity.toLocaleString()} eggs</span>}
                        {enquiry.description && <small>{enquiry.description.substring(0, 40)}</small>}
                      </td>
                      <td>
                        <div>Enquiry: {enquiry.enquiryDate ? new Date(enquiry.enquiryDate).toLocaleDateString() : '-'}</div>
                        {enquiry.followUpDate && (
                          <div className={isFollowUpToday(enquiry.followUpDate) ? 'followup-date-today' : ''}>
                            Follow: {new Date(enquiry.followUpDate).toLocaleDateString()}
                            {isFollowUpToday(enquiry.followUpDate) && ' ⚠️ TODAY!'}
                            {isFollowUpTomorrow(enquiry.followUpDate) && ' (Tomorrow)'}
                          </div>
                        )}
                      </td>
                      <td className="price">₹{enquiry.price?.toLocaleString() || '0'}</td>
                      <td>
                        <span className={`status-badge ${getStatusColor(enquiry.status)}`}>
                          {enquiry.status}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button className="btn-view" onClick={() => handleViewEnquiry(enquiry)}>
                            <FiEye /> View
                          </button>
                          <button className="btn-edit" onClick={() => handleEditEnquiry(enquiry)}>
                            <FiEdit2 /> Edit
                          </button>
                          <button className="btn-delete" onClick={() => handleDeleteEnquiry(enquiry._id)}>
                            <FiTrash2 /> Delete
                          </button>
                        </div>
                       </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default EnquiryManager;