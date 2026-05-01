import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiPrinter, FiDownload, FiArrowLeft } from 'react-icons/fi';
import './BillView.css';

const BillView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('original'); // 'original' or 'duplicate'

  useEffect(() => {
    fetchBill();
  }, [id]);

  const fetchBill = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please login to view bill');
        navigate('/login');
        return;
      }

      const response = await axios.get(`http://localhost:5000/api/billing/${id}`, {
        headers: { 'x-auth-token': token }
      });
      setBill(response.data);
    } catch (error) {
      console.error('Error fetching bill:', error);
      toast.error(error.response?.data?.message || 'Failed to load bill');
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `http://localhost:5000/api/billing/pdf/${id}`,
        {
          headers: { 'x-auth-token': token },
          responseType: 'blob'
        }
      );
      
      // Create blob link to download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Invoice-${bill?.billNumber || id}.pdf`);
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      link.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success('PDF downloaded successfully!');
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast.error('Failed to download PDF');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleBack = () => {
    navigate(-1); // Go back to previous page
  };

  const formatCurrency = (value) => {
    if (value === undefined || value === null) return '0.00';
    return Number(value).toFixed(2);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return 'N/A';
    }
  };

  if (loading) {
    return (
      <div className="bill-view-loading">
        <div className="loading-spinner"></div>
        <div className="loading-text">Loading bill details...</div>
      </div>
    );
  }

  if (!bill) {
    return (
      <div className="bill-view-error">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <h2>Bill Not Found</h2>
        <p>The bill you're looking for doesn't exist or has been removed.</p>
        <button onClick={handleBack} className="back-btn">
          <FiArrowLeft /> Go Back
        </button>
      </div>
    );
  }

  const renderBill = (copyType) => {
    const isOriginal = copyType === 'original';
    const copyColor = isOriginal ? '#d32f2f' : '#1976d2';
    const copyText = isOriginal ? 'ORIGINAL' : 'DUPLICATE';

    return (
      <div className={`bill-copy ${copyType}`}>
        {/* Background decorative elements */}
        <div className="bg-curve top-right"></div>
        <div className="bg-curve bottom-left"></div>
        
        <div className="bill-content">
          {/* Copy Type Badge */}
          <div className="copy-badge" style={{ backgroundColor: copyColor }}>
            {copyText}
          </div>

          {/* Header */}
          <div className="bill-header">
            <div className="company-info">
              <h1>PICS</h1>
              <p className="tech">Technology Solutions</p>
              <p className="desc">Egg Incubator Manufacturing & Services</p>
            </div>
            <div className="invoice-title">
              <h2>Tax Invoice</h2>
            </div>
          </div>

          {/* Customer and Invoice Details */}
          <div className="details-section">
            <div className="customer-details">
              <p className="section-title">Invoice to :</p>
              <p className="customer-name">{bill.customerDetails?.name || 'N/A'}</p>
              <p className="customer-address">{bill.customerDetails?.address || 'N/A'}</p>
              <p className="customer-phone">Ph: {bill.customerDetails?.phone || 'N/A'}</p>
            </div>
            <div className="invoice-details">
              <p className="section-title">Invoice detail :</p>
              <p><span className="detail-label">Number :</span> {bill.billNumber || 'N/A'}</p>
              <p><span className="detail-label">Date :</span> {formatDate(bill.createdAt)}</p>
              <p><span className="detail-label">State code :</span> 33</p>
            </div>
          </div>

          {/* Products Table */}
          <table className="products-table">
            <thead>
              <tr>
                <th>NO</th>
                <th>PRODUCT</th>
                <th>QTY</th>
                <th>PRICE</th>
                <th>TOTAL</th>
              </tr>
            </thead>
            <tbody>
              {bill.products && bill.products.length > 0 ? (
                bill.products.map((item, index) => {
                  const productName = item.name || 'N/A';
                  const quantity = item.quantity || 0;
                  const price = item.price || 0;
                  const total = item.total || (quantity * price);

                  return (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{productName}</td>
                      <td className="text-right">{quantity}</td>
                      <td className="text-right">₹{formatCurrency(price)}</td>
                      <td className="text-right">₹{formatCurrency(total)}</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="5" className="text-center">No products found</td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Totals */}
          <div className="totals-section">
            <div className="total-row">
              <span>Subtotal:</span>
              <span>₹{formatCurrency(bill.subtotal)}</span>
            </div>
            <div className="total-row">
              <span>GST {bill.gst || 12}%:</span>
              <span>₹{formatCurrency(bill.gstAmount)}</span>
            </div>
            {bill.discount > 0 && (
              <div className="total-row discount">
                <span>Discount:</span>
                <span>-₹{formatCurrency(bill.discount)}</span>
              </div>
            )}
          </div>

          {/* Grand Total */}
          <div className="grand-total">
            <span>GRAND TOTAL</span>
            <span>₹{formatCurrency(bill.grandTotal)}</span>
          </div>

          {/* Footer */}
          <div className="bill-footer">
            <div className="payment-info">
              <p className="section-title">Payment Info :</p>
              <p>+91 8148790953</p>
              <p>picstechs@gmail.com</p>
              <p>GST NO : 33GPGPP3575E1ZQ</p>
              <p>4/579, KAMARAJ NAGAR,</p>
              <p>TENKASI (Dist) 627857</p>
            </div>
            <div className="signature">
              <p>Authorised Sign</p>
              <div className="signature-line"></div>
            </div>
          </div>

          {/* Footer Copy Type */}
          <div className="copy-footer" style={{ color: copyColor }}>
            This is a {copyText} Copy
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bill-view-container">
      {/* Header Actions */}
      <div className="bill-view-header">
        <button onClick={handleBack} className="back-btn">
          <FiArrowLeft /> Back
        </button>
        <div className="header-title">
          <h1>Invoice {bill.billNumber}</h1>
          <span className={`bill-status ${bill.status}`}>{bill.status}</span>
        </div>
        <div className="header-actions">
          <button onClick={handlePrint} className="action-btn print-btn">
            <FiPrinter /> Print
          </button>
          <button onClick={downloadPDF} className="action-btn download-btn">
            <FiDownload /> Download PDF
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bill-tabs">
        <button
          className={`tab-btn ${activeTab === 'original' ? 'active' : ''}`}
          onClick={() => setActiveTab('original')}
        >
          Original (Customer)
        </button>
        <button
          className={`tab-btn ${activeTab === 'duplicate' ? 'active' : ''}`}
          onClick={() => setActiveTab('duplicate')}
        >
          Duplicate (Transport)
        </button>
      </div>

      {/* Bill Display */}
      <div className="bill-display">
        {activeTab === 'original' ? renderBill('original') : renderBill('duplicate')}
      </div>

      {/* Print Preview (hidden, used for printing both copies) */}
      <div className="print-preview">
        {renderBill('original')}
        <div className="page-break"></div>
        {renderBill('duplicate')}
      </div>
    </div>
  );
};

export default BillView;