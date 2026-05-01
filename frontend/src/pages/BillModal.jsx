import React, { useState, useEffect } from 'react';
import { FiX, FiPlus, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import './Billing.css';

const BillModal = ({ bill, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    customerDetails: {
      name: '',
      phone: '',
      address: '',
      state: '',
      stateCode: '33'
    },
    products: [{ name: '', quantity: 1, price: 0, total: 0 }],
    gst: 12,
    discount: 0,
    subtotal: 0,
    gstAmount: 0,
    grandTotal: 0,
    notes: ''
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (bill) {
      setFormData(bill);
    }
  }, [bill]);

  const calculateTotals = (products, gst, discount) => {
    const subtotal = products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
    const gstAmount = (subtotal * gst) / 100;
    const grandTotal = subtotal + gstAmount - discount;

    return { subtotal, gstAmount, grandTotal };
  };

  const handleCustomerChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      customerDetails: {
        ...prev.customerDetails,
        [name]: value
      }
    }));
  };

  const handleProductChange = (index, field, value) => {
    const updatedProducts = [...formData.products];
    updatedProducts[index][field] = field === 'quantity' || field === 'price' ? parseFloat(value) || 0 : value;
    
    // Calculate product total
    if (field === 'quantity' || field === 'price') {
      updatedProducts[index].total = updatedProducts[index].quantity * updatedProducts[index].price;
    }

    const { subtotal, gstAmount, grandTotal } = calculateTotals(
      updatedProducts,
      formData.gst,
      formData.discount
    );

    setFormData(prev => ({
      ...prev,
      products: updatedProducts,
      subtotal,
      gstAmount,
      grandTotal
    }));
  };

  const handleAddProduct = () => {
    setFormData(prev => ({
      ...prev,
      products: [...prev.products, { name: '', quantity: 1, price: 0, total: 0 }]
    }));
  };

  const handleRemoveProduct = (index) => {
    if (formData.products.length === 1) {
      toast.error('At least one product is required');
      return;
    }

    const updatedProducts = formData.products.filter((_, i) => i !== index);
    const { subtotal, gstAmount, grandTotal } = calculateTotals(
      updatedProducts,
      formData.gst,
      formData.discount
    );

    setFormData(prev => ({
      ...prev,
      products: updatedProducts,
      subtotal,
      gstAmount,
      grandTotal
    }));
  };

  const handleGstChange = (value) => {
    const gst = parseFloat(value) || 0;
    const { subtotal, gstAmount, grandTotal } = calculateTotals(
      formData.products,
      gst,
      formData.discount
    );

    setFormData(prev => ({
      ...prev,
      gst,
      gstAmount,
      grandTotal
    }));
  };

  const handleDiscountChange = (value) => {
    const discount = parseFloat(value) || 0;
    const { subtotal, gstAmount, grandTotal } = calculateTotals(
      formData.products,
      formData.gst,
      discount
    );

    setFormData(prev => ({
      ...prev,
      discount,
      grandTotal
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.customerDetails.name || !formData.customerDetails.phone) {
      toast.error('Please fill customer details');
      return;
    }

    const invalidProduct = formData.products.some(p => !p.name || p.quantity <= 0 || p.price <= 0);
    if (invalidProduct) {
      toast.error('Please fill all product details correctly');
      return;
    }

    setLoading(true);
    await onSave(formData);
    setLoading(false);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content bill-modal">
        <div className="modal-header">
          <h2>{bill ? 'Edit Bill' : 'Create Manual Bill'}</h2>
          <button onClick={onClose} className="close-btn">
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {/* Customer Details Section */}
          <div className="form-section">
            <h3>Customer Details</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.customerDetails.name}
                  onChange={handleCustomerChange}
                  required
                  placeholder="Customer name"
                />
              </div>
              <div className="form-group">
                <label>Phone *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.customerDetails.phone}
                  onChange={handleCustomerChange}
                  required
                  placeholder="Phone number"
                />
              </div>
              <div className="form-group full-width">
                <label>Address *</label>
                <textarea
                  name="address"
                  value={formData.customerDetails.address}
                  onChange={handleCustomerChange}
                  required
                  placeholder="Full address"
                  rows="2"
                />
              </div>
              <div className="form-group">
                <label>State</label>
                <input
                  type="text"
                  name="state"
                  value={formData.customerDetails.state}
                  onChange={handleCustomerChange}
                  placeholder="State"
                />
              </div>
              <div className="form-group">
                <label>State Code</label>
                <input
                  type="text"
                  name="stateCode"
                  value={formData.customerDetails.stateCode}
                  onChange={handleCustomerChange}
                  placeholder="State code"
                />
              </div>
            </div>
          </div>

          {/* Products Section */}
          <div className="form-section">
            <div className="section-header">
              <h3>Products</h3>
              <button type="button" onClick={handleAddProduct} className="add-btn">
                <FiPlus /> Add Product
              </button>
            </div>

            {formData.products.map((product, index) => (
              <div key={index} className="product-row">
                <div className="form-group">
                  <input
                    type="text"
                    value={product.name}
                    onChange={(e) => handleProductChange(index, 'name', e.target.value)}
                    placeholder="Product name"
                    required
                  />
                </div>
                <div className="form-group">
                  <input
                    type="number"
                    value={product.quantity}
                    onChange={(e) => handleProductChange(index, 'quantity', e.target.value)}
                    placeholder="Qty"
                    min="1"
                    required
                  />
                </div>
                <div className="form-group">
                  <input
                    type="number"
                    value={product.price}
                    onChange={(e) => handleProductChange(index, 'price', e.target.value)}
                    placeholder="Price"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                <div className="form-group">
                  <input
                    type="number"
                    value={product.total}
                    readOnly
                    placeholder="Total"
                    className="readonly-field"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveProduct(index)}
                  className="remove-btn"
                >
                  <FiTrash2 />
                </button>
              </div>
            ))}
          </div>

          {/* Totals Section */}
          <div className="form-section totals-section">
            <div className="totals-grid">
              <div className="form-group">
                <label>Subtotal</label>
                <input
                  type="number"
                  value={formData.subtotal.toFixed(2)}
                  readOnly
                  className="readonly-field"
                />
              </div>
              <div className="form-group">
                <label>GST (%)</label>
                <input
                  type="number"
                  value={formData.gst}
                  onChange={(e) => handleGstChange(e.target.value)}
                  min="0"
                  max="100"
                  step="0.1"
                />
              </div>
              <div className="form-group">
                <label>GST Amount</label>
                <input
                  type="number"
                  value={formData.gstAmount.toFixed(2)}
                  readOnly
                  className="readonly-field"
                />
              </div>
              <div className="form-group">
                <label>Discount</label>
                <input
                  type="number"
                  value={formData.discount}
                  onChange={(e) => handleDiscountChange(e.target.value)}
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="form-group grand-total">
                <label>Grand Total</label>
                <input
                  type="number"
                  value={formData.grandTotal.toFixed(2)}
                  readOnly
                  className="readonly-field highlight"
                />
              </div>
            </div>
          </div>

          {/* Notes Section */}
          <div className="form-section">
            <div className="form-group">
              <label>Notes (Optional)</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Any additional notes..."
                rows="2"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button type="button" onClick={onClose} className="cancel-btn">
              Cancel
            </button>
            <button type="submit" className="save-btn" disabled={loading}>
              {loading ? 'Saving...' : bill ? 'Update Bill' : 'Create Bill'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BillModal;