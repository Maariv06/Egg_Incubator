import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { FiDownload, FiEye, FiPrinter, FiPlus, FiEdit, FiTrash, FiX } from "react-icons/fi";
import moment from "moment";
import "./Billing.css";

const Billing = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [billData, setBillData] = useState({
    customerName: "",
    phone: "",
    address: "",
    products: [{ name: "", quantity: 1, price: 0 }],
    gst: 12,
    discount: 0
  });

  useEffect(() => {
    fetchBills();
  }, []);

  /* ===============================
  FETCH BILLS
  ================================== */
  const fetchBills = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        "http://localhost:5000/api/billing",
        { headers: { "x-auth-token": token } }
      );
      setBills(res.data);
    } catch (err) {
      toast.error("Error loading billing data");
    }
    setLoading(false);
  };

  /* ===============================
  ADD PRODUCT
  ================================== */
  const addProduct = () => {
    setBillData({
      ...billData,
      products: [...billData.products, { name: "", quantity: 1, price: 0 }]
    });
  };

  /* ===============================
  REMOVE PRODUCT
  ================================== */
  const removeProduct = (index) => {
    if (billData.products.length > 1) {
      const updated = billData.products.filter((_, i) => i !== index);
      setBillData({ ...billData, products: updated });
    } else {
      toast.warning("At least one product is required");
    }
  };

  /* ===============================
  UPDATE PRODUCT
  ================================== */
  const updateProduct = (index, field, value) => {
    const updated = [...billData.products];
    
    if (field === "name") {
      updated[index][field] = value;
    } else {
      const numValue = value === "" ? 0 : Math.max(0, Number(value));
      updated[index][field] = numValue;
    }
    
    setBillData({ ...billData, products: updated });
  };

  /* ===============================
  VALIDATE FORM
  ================================== */
  const validateForm = () => {
    if (!billData.customerName.trim()) {
      toast.error("Customer name is required");
      return false;
    }
    
    if (!billData.phone.trim()) {
      toast.error("Phone number is required");
      return false;
    }
    
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(billData.phone.replace(/\D/g, ''))) {
      toast.error("Please enter a valid 10-digit phone number");
      return false;
    }
    
    const hasValidProduct = billData.products.some(p => 
      p.name.trim() !== "" && p.quantity > 0 && p.price > 0
    );
    
    if (!hasValidProduct) {
      toast.error("At least one valid product (with name, quantity > 0, price > 0) is required");
      return false;
    }
    
    return true;
  };

  /* ===============================
  CALCULATE TOTAL
  ================================== */
  const calculateTotal = () => {
    let subtotal = 0;
    billData.products.forEach(p => {
      subtotal += (Number(p.quantity) || 0) * (Number(p.price) || 0);
    });

    const gstAmount = subtotal * (Number(billData.gst) / 100);
    const grandTotal = subtotal + gstAmount - (Number(billData.discount) || 0);

    return { 
      subtotal: Math.max(0, subtotal), 
      gstAmount: Math.max(0, gstAmount), 
      grandTotal: Math.max(0, grandTotal) 
    };
  };

  /* ===============================
  CREATE OR UPDATE BILL
  ================================== */
  const saveBill = async () => {
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      const token = localStorage.getItem("token");
      const totals = calculateTotal();

      const payload = {
        ...billData,
        subtotal: totals.subtotal,
        gstAmount: totals.gstAmount,
        grandTotal: totals.grandTotal
      };

      if (editId) {
        await axios.put(
          `http://localhost:5000/api/billing/${editId}`,
          payload,
          { headers: { "x-auth-token": token } }
        );
        toast.success("Bill Updated Successfully");
      } else {
        await axios.post(
          "http://localhost:5000/api/billing/manual",
          payload,
          { headers: { "x-auth-token": token } }
        );
        toast.success("Bill Created Successfully");
      }

      resetForm();
      fetchBills();
    } catch (err) {
      toast.error(err.response?.data?.message || "Bill save failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ===============================
  EDIT BILL
  ================================== */
  const editBill = (bill) => {
    setEditId(bill._id);
    setBillData({
      customerName: bill.customerDetails?.name || "",
      phone: bill.customerDetails?.phone || "",
      address: bill.customerDetails?.address || "",
      products: bill.products?.map(p => ({
        name: p.name,
        quantity: p.quantity,
        price: p.price
      })) || [{ name: "", quantity: 1, price: 0 }],
      gst: bill.gst || 12,
      discount: bill.discount || 0
    });
    setShowForm(true);
    
    setTimeout(() => {
      document.querySelector('.bill-form')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  /* ===============================
  DELETE BILL
  ================================== */
  const deleteBill = async (id) => {
    if (!window.confirm("Are you sure you want to delete this bill?")) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `http://localhost:5000/api/billing/${id}`,
        { headers: { "x-auth-token": token } }
      );
      toast.success("Bill Deleted Successfully");
      fetchBills();
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  /* ===============================
  RESET FORM
  ================================== */
  const resetForm = () => {
    setEditId(null);
    setBillData({
      customerName: "",
      phone: "",
      address: "",
      products: [{ name: "", quantity: 1, price: 0 }],
      gst: 12,
      discount: 0
    });
    setShowForm(false);
    setIsSubmitting(false);
  };

  /* ===============================
  DOWNLOAD PDF
  ================================== */
  const downloadPDF = async (id) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `http://localhost:5000/api/billing/pdf/${id}`,
        {
          headers: { "x-auth-token": token },
          responseType: "blob"
        }
      );

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = `invoice_${id}.pdf`;
      document.body.appendChild(link);
      link.click();
      
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error("Download failed");
    }
  };

  /* ===============================
  VIEW BILL (Open PDF in new tab)
  ================================== */
  const viewBill = (id) => {
    const token = localStorage.getItem("token");
    window.open(
      `http://localhost:5000/api/billing/pdf/${id}?view=true&token=${token}`,
      "_blank"
    );
  };

  /* ===============================
  PRINT BILL - FIXED VERSION
  ================================== */
  const printBill = async (id) => {
    try {
      const token = localStorage.getItem("token");
      
      // Fetch the PDF as blob
      const res = await axios.get(
        `http://localhost:5000/api/billing/pdf/${id}`,
        {
          headers: { "x-auth-token": token },
          responseType: "blob"
        }
      );
      
      // Create blob URL
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      
      // Open PDF in new window
      const printWindow = window.open(url, '_blank');
      
      // Wait for PDF to load then print
      if (printWindow) {
        printWindow.onload = () => {
          setTimeout(() => {
            printWindow.print();
          }, 1000);
        };
      } else {
        toast.error("Popup blocked! Please allow popups for this site.");
      }
      
      // Revoke the URL after a delay
      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 5000);
      
    } catch (err) {
      console.error("Print error:", err);
      toast.error("Failed to load bill for printing");
    }
  };

  /* ===============================
  LOADING
  ================================== */
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Loading billing data...</p>
      </div>
    );
  }

  /* ===============================
  UI
  ================================== */
  return (
    <div className="billing-container">
      <div className="header-section">
        <h1>Billing Software</h1>
        <button
          className={`create-btn ${showForm ? 'active' : ''}`}
          onClick={() => setShowForm(!showForm)}
        >
          <FiPlus /> {showForm ? "Close Form" : "Create Bill"}
        </button>
      </div>

      {showForm && (
        <div className="bill-form">
          <div className="form-header">
            <h2>{editId ? "Edit Bill" : "Create Manual Bill"}</h2>
            <button className="close-btn" onClick={resetForm}>
              <FiX />
            </button>
          </div>

          <div className="form-group">
            <label>Customer Name *</label>
            <input
              placeholder="Enter customer name"
              value={billData.customerName}
              onChange={(e) => setBillData({ ...billData, customerName: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Phone Number *</label>
            <input
              placeholder="Enter 10-digit phone number"
              value={billData.phone}
              onChange={(e) => setBillData({ ...billData, phone: e.target.value })}
              maxLength="10"
            />
          </div>

          <div className="form-group">
            <label>Address</label>
            <textarea
              placeholder="Enter delivery address"
              value={billData.address}
              onChange={(e) => setBillData({ ...billData, address: e.target.value })}
              rows="3"
            />
          </div>

          <h3>Products</h3>
          
          {billData.products.map((p, index) => (
            <div key={index} className="product-row">
              <input
                placeholder="Product name *"
                value={p.name}
                onChange={(e) => updateProduct(index, "name", e.target.value)}
              />
              <input
                type="number"
                placeholder="Qty *"
                min="1"
                value={p.quantity}
                onChange={(e) => updateProduct(index, "quantity", e.target.value)}
              />
              <input
                type="number"
                placeholder="Price *"
                min="0"
                step="0.01"
                value={p.price}
                onChange={(e) => updateProduct(index, "price", e.target.value)}
              />
              {billData.products.length > 1 && (
                <button 
                  type="button"
                  className="remove-product-btn"
                  onClick={() => removeProduct(index)}
                  title="Remove product"
                >
                  <FiTrash />
                </button>
              )}
            </div>
          ))}

          <button type="button" className="add-product-btn" onClick={addProduct}>
            <FiPlus /> Add Another Product
          </button>

          <div className="form-row">
            <div className="form-group">
              <label>GST %</label>
              <input
                type="number"
                placeholder="GST %"
                min="0"
                max="100"
                step="0.1"
                value={billData.gst}
                onChange={(e) => setBillData({ ...billData, gst: Number(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label>Discount (₹)</label>
              <input
                type="number"
                placeholder="Discount"
                min="0"
                step="0.01"
                value={billData.discount}
                onChange={(e) => setBillData({ ...billData, discount: Number(e.target.value) })}
              />
            </div>
          </div>

          {/* Bill Summary */}
          {billData.products.some(p => p.name && p.quantity > 0 && p.price > 0) && (
            <div className="totals-preview">
              <h4>Bill Summary</h4>
              <p>Subtotal: ₹{calculateTotal().subtotal.toFixed(2)}</p>
              <p>GST ({billData.gst}%): ₹{calculateTotal().gstAmount.toFixed(2)}</p>
              <p>Discount: -₹{Number(billData.discount).toFixed(2)}</p>
              <p className="grand-total">Grand Total: ₹{calculateTotal().grandTotal.toFixed(2)}</p>
            </div>
          )}

          <button
            className="generate-btn"
            onClick={saveBill}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Saving..." : (editId ? "Update Bill" : "Generate Bill")}
          </button>
        </div>
      )}

      <h2>Generated Bills</h2>

      {bills.length === 0 ? (
        <div className="no-data">
          <p>No bills found. Create your first bill!</p>
        </div>
      ) : (
        <table className="bills-table">
          <thead>
            <tr>
              <th>Bill No</th>
              <th>Customer</th>
              <th>Phone</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bills.map(b => (
              <tr key={b._id}>
                <td>{b.billNumber || 'N/A'}</td>
                <td>{b.customerDetails?.name || 'N/A'}</td>
                <td>{b.customerDetails?.phone || 'N/A'}</td>
                <td>{moment(b.createdAt).format("DD/MM/YYYY")}</td>
                <td>₹{(b.grandTotal || 0).toFixed(2)}</td>
                <td className="actions-cell">
                  <button 
                    className="action-btn view" 
                    onClick={() => viewBill(b._id)}
                    title="View Bill"
                  >
                    <FiEye />
                  </button>
                  <button 
                    className="action-btn print" 
                    onClick={() => printBill(b._id)}
                    title="Print Bill"
                  >
                    <FiPrinter />
                  </button>
                  <button 
                    className="action-btn download" 
                    onClick={() => downloadPDF(b._id)}
                    title="Download PDF"
                  >
                    <FiDownload />
                  </button>
                  <button 
                    className="action-btn edit" 
                    onClick={() => editBill(b)}
                    title="Edit Bill"
                  >
                    <FiEdit />
                  </button>
                  <button 
                    className="action-btn delete" 
                    onClick={() => deleteBill(b._id)}
                    title="Delete Bill"
                  >
                    <FiTrash />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Billing;