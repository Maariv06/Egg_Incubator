import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { 
  FiEye, FiEdit2, FiTrash2, FiDownload, FiCheckCircle, 
  FiTruck, FiPackage, FiXCircle, FiPlus, FiShoppingCart,
  FiUser, FiPhone, FiMapPin, FiDollarSign, FiPrinter,
  FiX, FiClock, FiSearch, FiRefreshCw,
  FiGlobe, FiUserCheck, FiCalendar, FiTruck as FiTruckIcon,
  FiMap, FiHash, FiCheckSquare, FiAlertCircle, FiNavigation,
  FiInfo, FiMail, FiHome, FiMapPin as FiMapPinIcon
} from 'react-icons/fi';
import moment from 'moment';
import './Orders.css';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [orderTypeFilter, setOrderTypeFilter] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showProductSearch, setShowProductSearch] = useState(false);
  const [productSearchTerm, setProductSearchTerm] = useState('');

  // Edit Form State
  const [editFormData, setEditFormData] = useState({
    status: '',
    paymentStatus: '',
    paymentMethod: '',
    discount: 0,
    trackingId: '',
    shippedDate: '',
    deliveredDate: '',
    dispatchDate: '',
    courierName: '',
    location: '',
    customerLatitude: '',
    customerLongitude: '',
    customerLocation: '',
    customerCity: '',
    customerState: '',
    customerCountry: ''
  });

  // Create Order Form State
  const [createFormData, setCreateFormData] = useState({
    userId: '',
    products: [{ productId: '', quantity: 1, price: 0, name: '' }],
    billingAddress: {
      name: '',
      phone: '',
      email: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      district: '',
      landmark: '',
      latitude: '',
      longitude: '',
      locationDetails: ''
    },
    paymentMethod: 'Cash',
    paymentStatus: 'pending',
    discount: 0,
    orderSource: 'manual',
    trackingId: '',
    courierName: '',
    location: '',
    customerLatitude: '',
    customerLongitude: '',
    customerLocation: '',
    customerCity: '',
    customerState: '',
    customerCountry: '',
    customerDistrict: '',
    customerLandmark: ''
  });

  // Print Bill Edit State
  const [printEditData, setPrintEditData] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    customerAddress: '',
    customerLocation: '',
    customerCity: '',
    customerDistrict: '',
    customerLandmark: '',
    customerPincode: '',
    products: [],
    discount: 0,
    subtotal: 0,
    gst: 0,
    grandTotal: 0
  });

  const orderStatuses = [
    { value: 'pending', label: 'Pending', color: 'yellow' },
    { value: 'confirmed', label: 'Confirmed', color: 'blue' },
    { value: 'shipped', label: 'Shipped', color: 'purple' },
    { value: 'delivered', label: 'Delivered', color: 'green' },
    { value: 'cancelled', label: 'Cancelled', color: 'red' }
  ];

  const paymentStatuses = [
    { value: 'pending', label: 'Pending' },
    { value: 'paid', label: 'Paid' }
  ];

  const paymentMethods = [
    { value: 'Cash', label: 'Cash' },
    { value: 'Razorpay', label: 'Razorpay' }
  ];

  const orderTypes = [
    { value: 'all', label: 'All Orders' },
    { value: 'manual', label: 'Manual (Admin)' },
    { value: 'web', label: 'Web (User)' }
  ];

  useEffect(() => { 
    fetchOrders();
    fetchUsers();
    fetchProducts();
  }, []);

  useEffect(() => {
    let filtered = orders;

    if (searchTerm) {
      filtered = filtered.filter(order =>
        order.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.billingAddress?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.billingAddress?.phone?.includes(searchTerm) ||
        order._id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.trackingId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerLocation?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerCity?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerState?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.billingAddress?.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.billingAddress?.district?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.billingAddress?.landmark?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(order => order.status === statusFilter);
    }

    if (orderTypeFilter !== 'all') {
      filtered = filtered.filter(order => order.orderSource === orderTypeFilter);
    }

    if (dateRange.start && dateRange.end) {
      const start = new Date(dateRange.start);
      const end = new Date(dateRange.end);
      end.setHours(23, 59, 59, 999);

      filtered = filtered.filter(order => {
        const orderDate = new Date(order.createdAt);
        return orderDate >= start && orderDate <= end;
      });
    }

    setFilteredOrders(filtered);
  }, [searchTerm, statusFilter, orderTypeFilter, dateRange, orders]);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/orders', {
        headers: { 'x-auth-token': token }
      });
      
      const ordersWithSource = response.data.map(order => {
        let source = 'manual';
        
        if (order.orderSource) {
          source = order.orderSource;
        } else if (order.userId && order.userId !== null && order.userId !== '') {
          source = 'web';
        }
        
        return {
          ...order,
          orderSource: source,
          shippedDate: order.shippedDate || null,
          deliveredDate: order.deliveredDate || null,
          dispatchDate: order.dispatchDate || null,
          trackingId: order.trackingId || '',
          courierName: order.courierName || '',
          location: order.location || '',
          customerLatitude: order.customerLatitude || '',
          customerLongitude: order.customerLongitude || '',
          customerLocation: order.customerLocation || '',
          customerCity: order.customerCity || '',
          customerState: order.customerState || '',
          customerCountry: order.customerCountry || '',
          customerDistrict: order.customerDistrict || order.billingAddress?.district || '',
          customerLandmark: order.customerLandmark || order.billingAddress?.landmark || ''
        };
      });
      
      setOrders(ordersWithSource);
      setFilteredOrders(ordersWithSource);
      
    } catch (error) {
      console.error("Fetch orders error:", error);
      toast.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/users', {
        headers: { 'x-auth-token': token }
      });
      setUsers(response.data);
    } catch {
      toast.error('Failed to fetch users');
    }
  };

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/products', {
        headers: { 'x-auth-token': token }
      });
      setProducts(response.data);
    } catch {
      toast.error('Failed to fetch products');
    }
  };

  const handleView = (order) => {
    setSelectedOrder(order);
    setShowViewModal(true);
  };

  const handleShowAddress = (order) => {
    setSelectedOrder(order);
    setShowAddressModal(true);
  };

  const handleEdit = (order) => {
    setSelectedOrder(order);
    setEditFormData({
      status: order.status || 'pending',
      paymentStatus: order.paymentStatus || 'pending',
      paymentMethod: order.paymentMethod || 'Cash',
      discount: order.discount || 0,
      trackingId: order.trackingId || '',
      shippedDate: order.shippedDate ? moment(order.shippedDate).format('YYYY-MM-DD') : '',
      deliveredDate: order.deliveredDate ? moment(order.deliveredDate).format('YYYY-MM-DD') : '',
      dispatchDate: order.dispatchDate ? moment(order.dispatchDate).format('YYYY-MM-DD') : '',
      courierName: order.courierName || '',
      location: order.location || '',
      customerLatitude: order.customerLatitude || '',
      customerLongitude: order.customerLongitude || '',
      customerLocation: order.customerLocation || '',
      customerCity: order.customerCity || '',
      customerState: order.customerState || '',
      customerCountry: order.customerCountry || ''
    });
    setShowEditModal(true);
  };

  const handleEditInputChange = (e) => {
    setEditFormData({
      ...editFormData,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdateOrder = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      
      const updateData = {
        status: editFormData.status,
        paymentStatus: editFormData.paymentStatus,
        paymentMethod: editFormData.paymentMethod,
        discount: editFormData.discount,
        trackingId: editFormData.trackingId,
        courierName: editFormData.courierName,
        location: editFormData.location,
        customerLatitude: editFormData.customerLatitude,
        customerLongitude: editFormData.customerLongitude,
        customerLocation: editFormData.customerLocation,
        customerCity: editFormData.customerCity,
        customerState: editFormData.customerState,
        customerCountry: editFormData.customerCountry
      };
      
      if (editFormData.shippedDate) updateData.shippedDate = editFormData.shippedDate;
      if (editFormData.deliveredDate) updateData.deliveredDate = editFormData.deliveredDate;
      if (editFormData.dispatchDate) updateData.dispatchDate = editFormData.dispatchDate;
      
      await axios.put(
        `http://localhost:5000/api/orders/${selectedOrder._id}`,
        updateData,
        { headers: { 'x-auth-token': token } }
      );
      toast.success('Order updated successfully!');
      setShowEditModal(false);
      fetchOrders();
    } catch (error) {
      console.error('Update error:', error);
      toast.error('Failed to update order');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this order?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/orders/${id}`, {
          headers: { 'x-auth-token': token }
        });
        toast.success('Order deleted!');
        fetchOrders();
      } catch {
        toast.error('Failed to delete');
      }
    }
  };

  const generateBill = async (orderId) => {
    try {
      setIsGenerating(true);
      const token = localStorage.getItem('token');
      
      const response = await axios.post(
        `http://localhost:5000/api/billing/generate/${orderId}`,
        {},
        { 
          headers: { 'x-auth-token': token },
          timeout: 10000
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('Generate bill error:', error);
      if (error.response) {
        throw new Error(error.response.data?.message || 'Failed to generate bill');
      } else if (error.request) {
        throw new Error('Server not responding. Please check your connection.');
      } else {
        throw new Error('Failed to generate bill');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  // FIXED: Direct print function that fetches and prints the bill
  const handlePrintBill = async (order) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please login again');
        return;
      }

      toast.info('Generating bill for printing...');
      
      // First generate the bill
      const bill = await generateBill(order._id);
      
      toast.success('Bill generated!');
      
      // Fetch the PDF as blob
      const pdfResponse = await axios.get(
        `http://localhost:5000/api/billing/pdf/${bill._id}`,
        {
          headers: { 'x-auth-token': token },
          responseType: 'blob'
        }
      );
      
      // Create blob URL
      const blob = new Blob([pdfResponse.data], { type: 'application/pdf' });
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
      
    } catch (error) {
      console.error('Print error:', error);
      toast.error(error.message || 'Failed to print bill');
    }
  };

 

  const handlePrintEditChange = (field, value) => {
    setPrintEditData(prev => {
      const updated = { ...prev, [field]: value };
      
      if (field === 'products' || field === 'discount') {
        const subtotal = updated.products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
        const gst = subtotal * 0.12;
        const grandTotal = subtotal + gst - (parseFloat(updated.discount) || 0);
        
        return {
          ...updated,
          subtotal,
          gst,
          grandTotal
        };
      }
      
      return updated;
    });
  };

  const handlePrintProductChange = (index, field, value) => {
    setPrintEditData(prev => {
      const updatedProducts = [...prev.products];
      updatedProducts[index] = {
        ...updatedProducts[index],
        [field]: field === 'quantity' || field === 'price' ? parseFloat(value) || 0 : value
      };
      
      const subtotal = updatedProducts.reduce((sum, p) => sum + (p.quantity * p.price), 0);
      const gst = subtotal * 0.12;
      const grandTotal = subtotal + gst - (parseFloat(prev.discount) || 0);
      
      return {
        ...prev,
        products: updatedProducts,
        subtotal,
        gst,
        grandTotal
      };
    });
  };

  const addPrintProduct = () => {
    setPrintEditData(prev => ({
      ...prev,
      products: [...prev.products, { name: '', quantity: 1, price: 0, total: 0 }]
    }));
  };

  const removePrintProduct = (index) => {
    if (printEditData.products.length > 1) {
      setPrintEditData(prev => {
        const updatedProducts = prev.products.filter((_, i) => i !== index);
        const subtotal = updatedProducts.reduce((sum, p) => sum + (p.quantity * p.price), 0);
        const gst = subtotal * 0.12;
        const grandTotal = subtotal + gst - (parseFloat(prev.discount) || 0);
        
        return {
          ...prev,
          products: updatedProducts,
          subtotal,
          gst,
          grandTotal
        };
      });
    }
  };

  const handleConfirmPrint = async () => {
    try {
      const token = localStorage.getItem('token');

      toast.info("Generating edited bill...");

      const billData = {
        orderId: selectedOrder._id,
        customerName: printEditData.customerName,
        customerPhone: printEditData.customerPhone,
        customerEmail: printEditData.customerEmail,
        customerAddress: printEditData.customerAddress,
        customerLocation: printEditData.customerLocation,
        customerCity: printEditData.customerCity,
        customerDistrict: printEditData.customerDistrict,
        customerLandmark: printEditData.customerLandmark,
        customerPincode: printEditData.customerPincode,
        products: printEditData.products.map(p => ({
          name: p.name,
          quantity: p.quantity,
          price: p.price,
          total: p.quantity * p.price
        })),
        subtotal: printEditData.subtotal,
        gst: printEditData.gst,
        discount: printEditData.discount,
        grandTotal: printEditData.grandTotal
      };

      const response = await axios.post(
        "http://localhost:5000/api/billing/generate-from-edit",
        billData,
        {
          headers: { "x-auth-token": token }
        }
      );

      const bill = response.data;

      toast.success("Bill generated!");

      setShowPrintModal(false);

      // Fetch the PDF as blob and print
      const pdfResponse = await axios.get(
        `http://localhost:5000/api/billing/pdf/${bill._id}`,
        {
          headers: { "x-auth-token": token },
          responseType: 'blob'
        }
      );
      
      const blob = new Blob([pdfResponse.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      
      const printWindow = window.open(url, '_blank');
      
      if (printWindow) {
        printWindow.onload = () => {
          setTimeout(() => {
            printWindow.print();
          }, 1000);
        };
      }

      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 5000);

    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to print bill");
    }
  };

  const handleDownloadPDF = async (order) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please login again');
        return;
      }

      toast.info('Generating bill...');
      const bill = await generateBill(order._id);
      
      toast.success('Bill generated successfully!');
      
      const pdfResponse = await axios.get(
        `http://localhost:5000/api/billing/pdf/${bill._id}`,
        {
          headers: { 'x-auth-token': token },
          responseType: 'blob',
          timeout: 10000
        }
      );

      const url = window.URL.createObjectURL(new Blob([pdfResponse.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${bill.billNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('PDF downloaded successfully!');
      
    } catch (error) {
      toast.error(error.message || 'Failed to download PDF');
    }
  };

  const handleCreateInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('billing.')) {
      const field = name.split('.')[1];
      setCreateFormData({
        ...createFormData,
        billingAddress: {
          ...createFormData.billingAddress,
          [field]: value
        }
      });
    } else {
      setCreateFormData({
        ...createFormData,
        [name]: value
      });
    }
  };

  const handleProductChange = (index, field, value) => {
    const updatedProducts = [...createFormData.products];
    
    if (field === 'productId') {
      const selectedProduct = products.find(p => p._id === value);
      updatedProducts[index] = {
        ...updatedProducts[index],
        productId: value,
        name: selectedProduct?.name || '',
        price: selectedProduct?.price || 0
      };
    } else {
      updatedProducts[index][field] = value;
    }
    
    setCreateFormData({
      ...createFormData,
      products: updatedProducts
    });
  };

  const handleManualProductChange = (index, field, value) => {
    const updatedProducts = [...createFormData.products];
    updatedProducts[index][field] = value;
    
    setCreateFormData({
      ...createFormData,
      products: updatedProducts
    });
  };

  const addProductRow = () => {
    setCreateFormData({
      ...createFormData,
      products: [...createFormData.products, { productId: '', quantity: 1, price: 0, name: '' }]
    });
  };

  const removeProductRow = (index) => {
    if (createFormData.products.length > 1) {
      const updatedProducts = createFormData.products.filter((_, i) => i !== index);
      setCreateFormData({
        ...createFormData,
        products: updatedProducts
      });
    } else {
      toast.warning('At least one product is required');
    }
  };

  const calculateSubtotal = () => {
    return createFormData.products.reduce((sum, item) => {
      return sum + ((item.price || 0) * (item.quantity || 0));
    }, 0);
  };

  const calculateGST = () => {
    return calculateSubtotal() * 0.12;
  };

  const calculateGrandTotal = () => {
    return calculateSubtotal() + calculateGST() - (parseFloat(createFormData.discount) || 0);
  };

  const validateForm = () => {
    if (!createFormData.billingAddress.name?.trim()) {
      toast.error('Customer name is required');
      return false;
    }
    
    if (!createFormData.billingAddress.phone?.trim()) {
      toast.error('Phone number is required');
      return false;
    }
    
    if (!createFormData.billingAddress.address?.trim()) {
      toast.error('Address is required');
      return false;
    }
    
    const validProducts = createFormData.products.filter(p => p.name?.trim());
    if (validProducts.length === 0) {
      toast.error('Please add at least one product');
      return false;
    }
    
    for (let i = 0; i < createFormData.products.length; i++) {
      const p = createFormData.products[i];
      if (p.name?.trim()) {
        if (!p.quantity || p.quantity < 1) {
          toast.error(`Product ${i + 1}: Quantity must be at least 1`);
          return false;
        }
        if (!p.price || p.price < 0) {
          toast.error(`Product ${i + 1}: Price must be a positive number`);
          return false;
        }
      }
    }
    
    return true;
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const subtotal = calculateSubtotal();
    const gst = calculateGST();
    const grandTotal = calculateGrandTotal();

    try {
      const token = localStorage.getItem('token');
      
      const validProducts = createFormData.products
        .filter(p => p.name?.trim())
        .map(p => ({
          productId: p.productId || null,
          name: p.name,
          quantity: parseInt(p.quantity) || 1,
          price: parseFloat(p.price) || 0,
          total: (parseFloat(p.price) || 0) * (parseInt(p.quantity) || 1)
        }));

      const orderData = {
        orderNumber: 'ORD' + Date.now(),
        userId: null,
        products: validProducts,
        billingAddress: {
          name: createFormData.billingAddress.name,
          phone: createFormData.billingAddress.phone,
          email: createFormData.billingAddress.email || '',
          address: createFormData.billingAddress.address,
          city: createFormData.billingAddress.city || '',
          state: createFormData.billingAddress.state || '',
          pincode: createFormData.billingAddress.pincode || '',
          district: createFormData.billingAddress.district || '',
          landmark: createFormData.billingAddress.landmark || '',
          latitude: createFormData.billingAddress.latitude || '',
          longitude: createFormData.billingAddress.longitude || '',
          locationDetails: createFormData.billingAddress.locationDetails || ''
        },
        paymentMethod: createFormData.paymentMethod || 'Cash',
        paymentStatus: createFormData.paymentStatus || 'pending',
        discount: parseFloat(createFormData.discount) || 0,
        subtotal: subtotal,
        gst: gst,
        grandTotal: grandTotal,
        status: 'pending',
        orderSource: 'manual',
        trackingId: createFormData.trackingId || '',
        courierName: createFormData.courierName || '',
        location: createFormData.location || '',
        customerLatitude: createFormData.customerLatitude || createFormData.billingAddress.latitude || '',
        customerLongitude: createFormData.customerLongitude || createFormData.billingAddress.longitude || '',
        customerLocation: createFormData.customerLocation || createFormData.billingAddress.locationDetails || '',
        customerCity: createFormData.customerCity || createFormData.billingAddress.city || '',
        customerState: createFormData.customerState || createFormData.billingAddress.state || '',
        customerCountry: createFormData.customerCountry || 'India',
        customerDistrict: createFormData.customerDistrict || createFormData.billingAddress.district || '',
        customerLandmark: createFormData.customerLandmark || createFormData.billingAddress.landmark || ''
      };

      const response = await axios.post('http://localhost:5000/api/orders', orderData, {
        headers: { 
          'x-auth-token': token,
          'Content-Type': 'application/json'
        }
      });
      
      toast.success('Order created successfully!');
      setShowCreateModal(false);
      setCreateFormData({
        userId: '',
        products: [{ productId: '', quantity: 1, price: 0, name: '' }],
        billingAddress: {
          name: '', phone: '', email: '', address: '', city: '', state: '', pincode: '',
          district: '', landmark: '', latitude: '', longitude: '', locationDetails: ''
        },
        paymentMethod: 'Cash',
        paymentStatus: 'pending',
        discount: 0,
        orderSource: 'manual',
        trackingId: '',
        courierName: '',
        location: '',
        customerLatitude: '',
        customerLongitude: '',
        customerLocation: '',
        customerCity: '',
        customerState: '',
        customerCountry: '',
        customerDistrict: '',
        customerLandmark: ''
      });
      fetchOrders();
    } catch (error) {
      console.error('Create order error:', error.response?.data || error.message);
      toast.error(error.response?.data?.message || 'Failed to create order');
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'delivered': return <FiCheckCircle className="icon delivered" />;
      case 'shipped': return <FiTruck className="icon shipped" />;
      case 'confirmed': return <FiPackage className="icon confirmed" />;
      case 'cancelled': return <FiXCircle className="icon cancelled" />;
      default: return <FiClock className="icon pending" />;
    }
  };

  const getStatusBadge = (status) => {
    const statusObj = orderStatuses.find(s => s.value === status) || orderStatuses[0];
    return <span className={`status-badge ${statusObj.color}`}>{statusObj.label}</span>;
  };

  const getOrderTypeBadge = (order) => {
    const isManual = order.orderSource === 'manual';
    return (
      <span className={`order-type-badge ${isManual ? 'manual' : 'web'}`}>
        {isManual ? <FiUserCheck /> : <FiGlobe />}
        {isManual ? 'Manual' : 'Web'}
      </span>
    );
  };

  // Updated stats without revenue
  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    confirmed: orders.filter(o => o.status === 'confirmed').length,
    shipped: orders.filter(o => o.status === 'shipped').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    cancelled: orders.filter(o => o.status === 'cancelled').length,
    manual: orders.filter(o => o.orderSource === 'manual').length,
    web: orders.filter(o => o.orderSource === 'web').length
  };

  if (loading) {
    return (
      <div className="loader-wrapper">
        <div className="loader"></div>
        <p>Loading orders...</p>
      </div>
    );
  }

  const filteredProducts = products.filter(p => 
    p.name?.toLowerCase().includes(productSearchTerm.toLowerCase()) ||
    p.category?.toLowerCase().includes(productSearchTerm.toLowerCase())
  );

  return (
    <div className="orders-container">
      <div className="orders-header">
        <div>
          <h1>Orders Management</h1>
          <span>Total Orders: {orders.length}</span>
        </div>
        <button 
          className="create-btn" 
          onClick={() => setShowCreateModal(true)}
          disabled={isGenerating}
        >
          <FiPlus /> Create Order
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card total">
          <span>Total Orders</span>
          <h2>{stats.total}</h2>
        </div>
        <div className="stat-card pending">
          <span>Pending</span>
          <h2>{stats.pending}</h2>
        </div>
        <div className="stat-card confirmed">
          <span>Confirmed</span>
          <h2>{stats.confirmed}</h2>
        </div>
        <div className="stat-card shipped">
          <span>Shipped</span>
          <h2>{stats.shipped}</h2>
        </div>
        <div className="stat-card delivered">
          <span>Delivered</span>
          <h2>{stats.delivered}</h2>
        </div>
        <div className="stat-card cancelled">
          <span>Cancelled</span>
          <h2>{stats.cancelled}</h2>
        </div>
        <div className="stat-card manual">
          <span>Manual Orders</span>
          <h2>{stats.manual}</h2>
        </div>
        <div className="stat-card web">
          <span>Web Orders</span>
          <h2>{stats.web}</h2>
        </div>
      </div>

      <div className="filters">
        <div className="search-box">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by order number, customer, phone, tracking ID, address, city, district..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="status-filter"
        >
          <option value="all">All Status</option>
          {orderStatuses.map(status => (
            <option key={status.value} value={status.value}>{status.label}</option>
          ))}
        </select>

        <select
          value={orderTypeFilter}
          onChange={(e) => setOrderTypeFilter(e.target.value)}
          className="type-filter"
        >
          {orderTypes.map(type => (
            <option key={type.value} value={type.value}>{type.label}</option>
          ))}
        </select>

        <div className="date-filters">
          <input 
            type="date"
            value={dateRange.start}
            onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
            placeholder="Start Date"
          />
          <span>to</span>
          <input 
            type="date"
            value={dateRange.end}
            onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
            placeholder="End Date"
          />
        </div>

        <button 
          className="refresh-btn" 
          onClick={() => {
            setSearchTerm('');
            setStatusFilter('all');
            setOrderTypeFilter('all');
            setDateRange({ start: '', end: '' });
            fetchOrders();
          }}
          title="Reset filters"
        >
          <FiRefreshCw />
        </button>
      </div>

      <div className="table-wrapper">
        <table className="orders-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Type</th>
              <th>Customer</th>
              <th>Delivery Address</th>
              <th>Products</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Payment</th>
              <th>Date</th>
              <th>Tracking</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan="11" className="no-data">No orders found</td>
              </tr>
            ) : (
              filteredOrders.map(order => (
                <tr key={order._id}>
                  <td>
                    <div className="order-cell">
                      {getStatusIcon(order.status)}
                      <div>
                        <strong>{order.orderNumber}</strong>
                        <div className="small-text">ID: {order._id.slice(-6)}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    {getOrderTypeBadge(order)}
                  </td>
                  <td>
                    <div className="customer-info">
                      <strong>{order.billingAddress?.name || 'N/A'}</strong>
                      <div className="small-text">{order.billingAddress?.phone || 'N/A'}</div>
                    </div>
                  </td>
                  <td>
                    <div className="address-cell">
                      <div className="address-preview">
                        <FiMapPin className="address-icon" />
                        <span>
                          {order.billingAddress?.address ? 
                            `${order.billingAddress.address.substring(0, 40)}${order.billingAddress.address.length > 40 ? '...' : ''}` : 
                            'No address'}
                        </span>
                      </div>
                      <button 
                        className="view-address-btn"
                        onClick={() => handleShowAddress(order)}
                        title="View Full Delivery Address"
                      >
                        <FiInfo /> View Details
                      </button>
                    </div>
                  </td>
                  <td>
                    <div>{order.products?.length || 0} item(s)</div>
                    <div className="small-text product-preview">
                      {order.products?.slice(0, 2).map(p => p.name).join(', ')}
                      {order.products?.length > 2 ? '...' : ''}
                    </div>
                  </td>
                  <td className="amount">₹{(order.grandTotal || 0).toFixed(2)}</td>
                  <td>{getStatusBadge(order.status)}</td>
                  <td>
                    <div>
                      <span className={`payment-badge ${order.paymentStatus}`}>
                        {order.paymentStatus}
                      </span>
                      <div className="small-text">{order.paymentMethod}</div>
                    </div>
                  </td>
                  <td className="date">
                    {moment(order.createdAt).format('DD/MM/YYYY')}
                    <div className="small-text">{moment(order.createdAt).format('hh:mm A')}</div>
                  </td>
                  <td>
                    {order.trackingId ? (
                      <div className="tracking-info">
                        <FiHash className="tracking-icon" />
                        <span className="tracking-id">{order.trackingId.slice(-8)}</span>
                      </div>
                    ) : (
                      <span className="no-tracking">-</span>
                    )}
                  </td>
                  <td className="actions">
                    <button onClick={() => handleView(order)} title="View Details">
                      <FiEye />
                    </button>
                    <button onClick={() => handleEdit(order)} title="Edit Order">
                      <FiEdit2 />
                    </button>
                    <button 
                      onClick={() => handlePrintBill(order)} 
                      title="Print Bill"
                      className="print-btn"
                      disabled={isGenerating}
                    >
                      <FiPrinter />
                    </button>
                    
                    <button 
                      onClick={() => handleDownloadPDF(order)} 
                      title="Download PDF"
                      className="download-btn"
                      disabled={isGenerating}
                    >
                      <FiDownload />
                    </button>
                    <button onClick={() => handleDelete(order._id)} title="Delete Order">
                      <FiTrash2 />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Rest of the modals remain the same - AddressModal, ViewModal, EditModal, PrintModal, CreateModal */}
      {/* ... (keep all modal code from your original file) ... */}
      
    

      {showAddressModal && selectedOrder && (
        <div className="modal-overlay">
          <div className="modal address-modal">
            <div className="modal-header">
              <h2><FiMapPin /> Complete Delivery Address</h2>
              <button className="close-btn" onClick={() => setShowAddressModal(false)}>
                <FiX />
              </button>
            </div>
            <div className="modal-content">
              <div className="address-details-card">
                <div className="address-header">
                  <FiHome className="address-icon-large" />
                  <h3>Delivery Information</h3>
                </div>

                <div className="address-info-grid">
                  <div className="info-group">
                    <label><FiUser /> Customer Name:</label>
                    <p>{selectedOrder.billingAddress?.name || 'N/A'}</p>
                  </div>

                  <div className="info-group">
                    <label><FiPhone /> Phone Number:</label>
                    <p>{selectedOrder.billingAddress?.phone || 'N/A'}</p>
                  </div>

                  {selectedOrder.billingAddress?.email && (
                    <div className="info-group">
                      <label><FiMail /> Email:</label>
                      <p>{selectedOrder.billingAddress.email}</p>
                    </div>
                  )}

                  <div className="info-group full-width">
                    <label><FiHome /> Complete Address:</label>
                    <p className="full-address">{selectedOrder.billingAddress?.address || 'N/A'}</p>
                  </div>

                  {selectedOrder.billingAddress?.landmark && (
                    <div className="info-group">
                      <label><FiMapPinIcon /> Landmark:</label>
                      <p>{selectedOrder.billingAddress.landmark}</p>
                    </div>
                  )}

                  <div className="info-group">
                    <label><FiMap /> City:</label>
                    <p>{selectedOrder.billingAddress?.city || selectedOrder.customerCity || 'N/A'}</p>
                  </div>

                  <div className="info-group">
                    <label><FiMap /> District:</label>
                    <p>{selectedOrder.billingAddress?.district || selectedOrder.customerDistrict || 'N/A'}</p>
                  </div>

                  <div className="info-group">
                    <label><FiMap /> State:</label>
                    <p>{selectedOrder.billingAddress?.state || selectedOrder.customerState || 'N/A'}</p>
                  </div>

                  <div className="info-group">
                    <label><FiHash /> Pincode:</label>
                    <p>{selectedOrder.billingAddress?.pincode || 'N/A'}</p>
                  </div>

                  <div className="info-group">
                    <label><FiGlobe /> Country:</label>
                    <p>{selectedOrder.customerCountry || 'India'}</p>
                  </div>

                  {(selectedOrder.customerLatitude || selectedOrder.customerLongitude) && (
                    <div className="info-group full-width">
                      <label><FiNavigation /> GPS Coordinates:</label>
                      <p>
                        {selectedOrder.customerLatitude && `Latitude: ${selectedOrder.customerLatitude}`}
                        {selectedOrder.customerLatitude && selectedOrder.customerLongitude && ' | '}
                        {selectedOrder.customerLongitude && `Longitude: ${selectedOrder.customerLongitude}`}
                      </p>
                    </div>
                  )}
                </div>

                {selectedOrder.notes && (
                  <div className="delivery-notes">
                    <h4>Delivery Notes:</h4>
                    <p>{selectedOrder.notes}</p>
                  </div>
                )}

                <div className="order-summary-mini">
                  <h4>Order Summary:</h4>
                  <p><strong>Order #:</strong> {selectedOrder.orderNumber}</p>
                  <p><strong>Total Amount:</strong> ₹{(selectedOrder.grandTotal || 0).toFixed(2)}</p>
                  <p><strong>Order Status:</strong> {getStatusBadge(selectedOrder.status)}</p>
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowAddressModal(false)}>
                Close
              </button>
              <button className="btn-primary" onClick={() => {
                setShowAddressModal(false);
                handleEdit(selectedOrder);
              }}>
                <FiEdit2 /> Edit Address
              </button>
            </div>
          </div>
        </div>
      )}

      {showViewModal && selectedOrder && (
        <div className="modal-overlay">
          <div className="modal view-modal">
            <div className="modal-header">
              <h2>Order Details</h2>
              <button className="close-btn" onClick={() => setShowViewModal(false)}>
                <FiX />
              </button>
            </div>
            <div className="modal-content">
              <div className="detail-section">
                <h3>Order Information</h3>
                <div className="detail-row">
                  <label>Order Number:</label>
                  <span>{selectedOrder.orderNumber}</span>
                </div>
                <div className="detail-row">
                  <label>Order Type:</label>
                  <span>{getOrderTypeBadge(selectedOrder)}</span>
                </div>
                <div className="detail-row">
                  <label>Order Date:</label>
                  <span>{moment(selectedOrder.createdAt).format('DD/MM/YYYY hh:mm A')}</span>
                </div>
                <div className="detail-row">
                  <label>Status:</label>
                  <span>{getStatusBadge(selectedOrder.status)}</span>
                </div>
                {selectedOrder.trackingId && (
                  <div className="detail-row">
                    <label>Tracking ID:</label>
                    <span className="tracking-value">{selectedOrder.trackingId}</span>
                  </div>
                )}
                {selectedOrder.courierName && (
                  <div className="detail-row">
                    <label>Courier:</label>
                    <span>{selectedOrder.courierName}</span>
                  </div>
                )}
              </div>

              <div className="detail-section">
                <h3>Customer Information</h3>
                <div className="detail-row">
                  <label>Name:</label>
                  <span>{selectedOrder.billingAddress?.name || 'N/A'}</span>
                </div>
                <div className="detail-row">
                  <label>Phone:</label>
                  <span>{selectedOrder.billingAddress?.phone || 'N/A'}</span>
                </div>
                <div className="detail-row">
                  <label>Email:</label>
                  <span>{selectedOrder.billingAddress?.email || 'N/A'}</span>
                </div>
              </div>

              <div className="detail-section">
                <h3><FiMapPin /> Delivery Address</h3>
                <div className="detail-row">
                  <label>Address:</label>
                  <span>{selectedOrder.billingAddress?.address || 'N/A'}</span>
                </div>
                {selectedOrder.billingAddress?.landmark && (
                  <div className="detail-row">
                    <label>Landmark:</label>
                    <span>{selectedOrder.billingAddress.landmark}</span>
                  </div>
                )}
                <div className="detail-row">
                  <label>City:</label>
                  <span>{selectedOrder.billingAddress?.city || selectedOrder.customerCity || 'N/A'}</span>
                </div>
                <div className="detail-row">
                  <label>District:</label>
                  <span>{selectedOrder.billingAddress?.district || selectedOrder.customerDistrict || 'N/A'}</span>
                </div>
                <div className="detail-row">
                  <label>State:</label>
                  <span>{selectedOrder.billingAddress?.state || selectedOrder.customerState || 'N/A'}</span>
                </div>
                <div className="detail-row">
                  <label>Pincode:</label>
                  <span>{selectedOrder.billingAddress?.pincode || 'N/A'}</span>
                </div>
                <div className="detail-row">
                  <label>Country:</label>
                  <span>{selectedOrder.customerCountry || 'India'}</span>
                </div>
              </div>

              <div className="detail-section">
                <h3>Shipping Details</h3>
                <div className="detail-row">
                  <label>Current Location:</label>
                  <span>{selectedOrder.location || 'N/A'}</span>
                </div>
                {selectedOrder.dispatchDate && (
                  <div className="detail-row">
                    <label>Dispatch Date:</label>
                    <span>{moment(selectedOrder.dispatchDate).format('DD/MM/YYYY')}</span>
                  </div>
                )}
                {selectedOrder.shippedDate && (
                  <div className="detail-row">
                    <label>Shipped Date:</label>
                    <span>{moment(selectedOrder.shippedDate).format('DD/MM/YYYY')}</span>
                  </div>
                )}
                {selectedOrder.deliveredDate && (
                  <div className="detail-row">
                    <label>Delivered Date:</label>
                    <span>{moment(selectedOrder.deliveredDate).format('DD/MM/YYYY')}</span>
                  </div>
                )}
              </div>

              <div className="detail-section">
                <h3>Products</h3>
                <div className="products-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Qty</th>
                        <th>Price</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.products?.map((p, i) => (
                        <tr key={i}>
                          <td>{p.name}</td>
                          <td>{p.quantity}</td>
                          <td>₹{p.price.toFixed(2)}</td>
                          <td>₹{p.total.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="detail-section">
                <h3>Payment Details</h3>
                <div className="detail-row">
                  <label>Subtotal:</label>
                  <span>₹{selectedOrder.subtotal?.toFixed(2)}</span>
                </div>
                <div className="detail-row">
                  <label>GST (12%):</label>
                  <span>₹{selectedOrder.gst?.toFixed(2)}</span>
                </div>
                <div className="detail-row">
                  <label>Discount:</label>
                  <span className="discount">-₹{selectedOrder.discount?.toFixed(2)}</span>
                </div>
                <div className="detail-row total">
                  <label>Grand Total:</label>
                  <span>₹{selectedOrder.grandTotal?.toFixed(2)}</span>
                </div>
                <div className="detail-row">
                  <label>Payment Method:</label>
                  <span>{selectedOrder.paymentMethod}</span>
                </div>
                <div className="detail-row">
                  <label>Payment Status:</label>
                  <span className={`payment-badge ${selectedOrder.paymentStatus}`}>
                    {selectedOrder.paymentStatus}
                  </span>
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowViewModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && selectedOrder && (
        <div className="modal-overlay">
          <div className="modal edit-modal">
            <div className="modal-header">
              <h2>Edit Order</h2>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>
                <FiX />
              </button>
            </div>
            <form onSubmit={handleUpdateOrder}>
              <div className="form-section">
                <h3>Order Status</h3>
                <div className="form-group">
                  <label>Order Status</label>
                  <select 
                    name="status" 
                    value={editFormData.status} 
                    onChange={handleEditInputChange}
                    required
                  >
                    {orderStatuses.map(s => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-section">
                <h3>Payment Details</h3>
                <div className="form-group">
                  <label>Payment Status</label>
                  <select 
                    name="paymentStatus" 
                    value={editFormData.paymentStatus} 
                    onChange={handleEditInputChange}
                    required
                  >
                    {paymentStatuses.map(s => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Payment Method</label>
                  <select 
                    name="paymentMethod" 
                    value={editFormData.paymentMethod} 
                    onChange={handleEditInputChange}
                    required
                  >
                    {paymentMethods.map(m => (
                      <option key={m.value} value={m.value}>{m.label}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Discount (₹)</label>
                  <input 
                    type="number" 
                    name="discount" 
                    value={editFormData.discount} 
                    onChange={handleEditInputChange}
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>

              <div className="form-section">
                <h3><FiMapPin /> Customer Location</h3>
                <div className="form-group">
                  <label>Location Name/Area</label>
                  <input 
                    type="text" 
                    name="customerLocation" 
                    value={editFormData.customerLocation} 
                    onChange={handleEditInputChange}
                    placeholder="Enter location name"
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>City</label>
                    <input 
                      type="text" 
                      name="customerCity" 
                      value={editFormData.customerCity} 
                      onChange={handleEditInputChange}
                      placeholder="Enter city"
                    />
                  </div>
                  <div className="form-group">
                    <label>State</label>
                    <input 
                      type="text" 
                      name="customerState" 
                      value={editFormData.customerState} 
                      onChange={handleEditInputChange}
                      placeholder="Enter state"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Latitude</label>
                    <input 
                      type="text" 
                      name="customerLatitude" 
                      value={editFormData.customerLatitude} 
                      onChange={handleEditInputChange}
                      placeholder="Enter latitude"
                    />
                  </div>
                  <div className="form-group">
                    <label>Longitude</label>
                    <input 
                      type="text" 
                      name="customerLongitude" 
                      value={editFormData.customerLongitude} 
                      onChange={handleEditInputChange}
                      placeholder="Enter longitude"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Shipping Details</h3>
                <div className="form-group">
                  <label>Tracking ID</label>
                  <input 
                    type="text" 
                    name="trackingId" 
                    value={editFormData.trackingId} 
                    onChange={handleEditInputChange}
                    placeholder="Enter tracking ID"
                  />
                </div>
                <div className="form-group">
                  <label>Courier Name</label>
                  <input 
                    type="text" 
                    name="courierName" 
                    value={editFormData.courierName} 
                    onChange={handleEditInputChange}
                    placeholder="Enter courier name"
                  />
                </div>
                <div className="form-group">
                  <label>Current Location</label>
                  <input 
                    type="text" 
                    name="location" 
                    value={editFormData.location} 
                    onChange={handleEditInputChange}
                    placeholder="Enter current location"
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Dispatch Date</label>
                    <input 
                      type="date" 
                      name="dispatchDate" 
                      value={editFormData.dispatchDate} 
                      onChange={handleEditInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Shipped Date</label>
                    <input 
                      type="date" 
                      name="shippedDate" 
                      value={editFormData.shippedDate} 
                      onChange={handleEditInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Delivered Date</label>
                    <input 
                      type="date" 
                      name="deliveredDate" 
                      value={editFormData.deliveredDate} 
                      onChange={handleEditInputChange}
                    />
                  </div>
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowEditModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Update Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPrintModal && selectedOrder && (
        <div className="modal-overlay">
          <div className="modal print-edit-modal">
            <div className="modal-header">
              <h2>Edit Bill Before Printing</h2>
              <button className="close-btn" onClick={() => setShowPrintModal(false)}>
                <FiX />
              </button>
            </div>
            <div className="modal-content print-edit-content">
              <div className="print-edit-section">
                <h3>Customer Details</h3>
                <div className="form-group">
                  <label>Customer Name</label>
                  <input
                    type="text"
                    value={printEditData.customerName}
                    onChange={(e) => handlePrintEditChange('customerName', e.target.value)}
                    placeholder="Enter customer name"
                  />
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    type="text"
                    value={printEditData.customerPhone}
                    onChange={(e) => handlePrintEditChange('customerPhone', e.target.value)}
                    placeholder="Enter phone number"
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={printEditData.customerEmail}
                    onChange={(e) => handlePrintEditChange('customerEmail', e.target.value)}
                    placeholder="Enter email"
                  />
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <textarea
                    value={printEditData.customerAddress}
                    onChange={(e) => handlePrintEditChange('customerAddress', e.target.value)}
                    placeholder="Enter address"
                    rows="2"
                  />
                </div>
                <div className="form-group">
                  <label>Location/Area</label>
                  <input
                    type="text"
                    value={printEditData.customerLocation}
                    onChange={(e) => handlePrintEditChange('customerLocation', e.target.value)}
                    placeholder="Enter location/area"
                  />
                </div>
              </div>

              <div className="print-edit-section">
                <h3>Products</h3>
                {printEditData.products.map((product, index) => (
                  <div key={index} className="print-product-row">
                    <input
                      type="text"
                      value={product.name}
                      onChange={(e) => handlePrintProductChange(index, 'name', e.target.value)}
                      placeholder="Product name"
                    />
                    <input
                      type="number"
                      value={product.quantity}
                      onChange={(e) => handlePrintProductChange(index, 'quantity', e.target.value)}
                      placeholder="Qty"
                      min="1"
                    />
                    <input
                      type="number"
                      value={product.price}
                      onChange={(e) => handlePrintProductChange(index, 'price', e.target.value)}
                      placeholder="Price"
                      min="0"
                      step="0.01"
                    />
                    <span className="product-total">
                      ₹{(product.quantity * product.price).toFixed(2)}
                    </span>
                    {printEditData.products.length > 1 && (
                      <button
                        type="button"
                        className="remove-btn"
                        onClick={() => removePrintProduct(index)}
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
                <button type="button" className="add-product-btn" onClick={addPrintProduct}>
                  <FiPlus /> Add Product
                </button>
              </div>

              <div className="print-edit-section">
                <h3>Totals</h3>
                <div className="totals">
                  <div className="total-row">
                    <span>Subtotal:</span>
                    <span>₹{printEditData.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="total-row">
                    <span>GST (12%):</span>
                    <span>₹{printEditData.gst.toFixed(2)}</span>
                  </div>
                  <div className="total-row">
                    <span>Discount:</span>
                    <input
                      type="number"
                      value={printEditData.discount}
                      onChange={(e) => handlePrintEditChange('discount', e.target.value)}
                      className="discount-input"
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div className="total-row grand-total">
                    <span>Grand Total:</span>
                    <span>₹{printEditData.grandTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowPrintModal(false)}>
                Cancel
              </button>
              <button className="btn-primary" onClick={handleConfirmPrint}>
                <FiPrinter /> Confirm & Print
              </button>
            </div>
          </div>
        </div>
      )}

      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal create-modal">
            <div className="modal-header">
              <h2>Create New Order</h2>
              <button className="close-btn" onClick={() => setShowCreateModal(false)}>
                <FiX />
              </button>
            </div>
            <form onSubmit={handleCreateOrder}>
              <div className="form-section">
                <h3><FiUser /> Customer Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Customer Name *</label>
                    <input 
                      type="text" 
                      name="billing.name" 
                      value={createFormData.billingAddress.name}
                      onChange={handleCreateInputChange}
                      placeholder="Enter customer name"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone Number *</label>
                    <input 
                      type="text" 
                      name="billing.phone" 
                      value={createFormData.billingAddress.phone}
                      onChange={handleCreateInputChange}
                      placeholder="Enter phone number"
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input 
                    type="email" 
                    name="billing.email" 
                    value={createFormData.billingAddress.email}
                    onChange={handleCreateInputChange}
                    placeholder="Enter email"
                  />
                </div>
                <div className="form-group">
                  <label>Address *</label>
                  <textarea 
                    name="billing.address" 
                    value={createFormData.billingAddress.address}
                    onChange={handleCreateInputChange}
                    placeholder="Enter complete address"
                    rows="2"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Landmark</label>
                  <input 
                    type="text" 
                    name="billing.landmark" 
                    value={createFormData.billingAddress.landmark}
                    onChange={handleCreateInputChange}
                    placeholder="Enter landmark (e.g., near temple, opposite mall)"
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>City *</label>
                    <input 
                      type="text" 
                      name="billing.city" 
                      value={createFormData.billingAddress.city}
                      onChange={handleCreateInputChange}
                      placeholder="Enter city"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>District</label>
                    <input 
                      type="text" 
                      name="billing.district" 
                      value={createFormData.billingAddress.district}
                      onChange={handleCreateInputChange}
                      placeholder="Enter district"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>State</label>
                    <input 
                      type="text" 
                      name="billing.state" 
                      value={createFormData.billingAddress.state}
                      onChange={handleCreateInputChange}
                      placeholder="Enter state"
                    />
                  </div>
                  <div className="form-group">
                    <label>Pincode</label>
                    <input 
                      type="text" 
                      name="billing.pincode" 
                      value={createFormData.billingAddress.pincode}
                      onChange={handleCreateInputChange}
                      placeholder="Enter pincode"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3><FiShoppingCart /> Products</h3>
                <div className="product-input-options">
                  <button 
                    type="button" 
                    className={`option-btn ${!showProductSearch ? 'active' : ''}`}
                    onClick={() => setShowProductSearch(false)}
                  >
                    <FiEdit2 /> Manual Entry
                  </button>
                  <button 
                    type="button" 
                    className={`option-btn ${showProductSearch ? 'active' : ''}`}
                    onClick={() => setShowProductSearch(true)}
                  >
                    <FiSearch /> Select from List
                  </button>
                </div>

                {showProductSearch && (
                  <div className="product-search-box">
                    <FiSearch />
                    <input
                      type="text"
                      placeholder="Search products by name or category..."
                      value={productSearchTerm}
                      onChange={(e) => setProductSearchTerm(e.target.value)}
                    />
                  </div>
                )}

                {createFormData.products.map((product, index) => (
                  <div key={index} className="product-row">
                    {showProductSearch ? (
                      <select 
                        value={product.productId} 
                        onChange={(e) => handleProductChange(index, 'productId', e.target.value)}
                        required
                      >
                        <option value="">Select Product</option>
                        {filteredProducts.map(p => (
                          <option key={p._id} value={p._id}>
                            {p.name} - ₹{p.price} {p.category ? `(${p.category})` : ''}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={product.name}
                        onChange={(e) => handleManualProductChange(index, 'name', e.target.value)}
                        placeholder="Product name *"
                        required
                      />
                    )}
                    <input 
                      type="number" 
                      value={product.quantity} 
                      onChange={(e) => handleManualProductChange(index, 'quantity', parseInt(e.target.value))}
                      min="1"
                      placeholder="Qty"
                      required
                    />
                    <input 
                      type="number" 
                      value={product.price} 
                      onChange={(e) => handleManualProductChange(index, 'price', parseFloat(e.target.value))}
                      min="0"
                      step="0.01"
                      placeholder="Price"
                      required
                    />
                    <span className="product-total">
                      ₹{((product.price || 0) * (product.quantity || 0)).toFixed(2)}
                    </span>
                    {createFormData.products.length > 1 && (
                      <button 
                        type="button" 
                        onClick={() => removeProductRow(index)}
                        className="remove-btn"
                        title="Remove product"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
                <button type="button" onClick={addProductRow} className="add-product-btn">
                  <FiPlus /> Add Another Product
                </button>
              </div>

              <div className="form-section">
                <h3><FiDollarSign /> Payment & Totals</h3>
                <div className="totals">
                  <div className="total-row">
                    <span>Subtotal:</span>
                    <span>₹{calculateSubtotal().toFixed(2)}</span>
                  </div>
                  <div className="total-row">
                    <span>GST (12%):</span>
                    <span>₹{calculateGST().toFixed(2)}</span>
                  </div>
                  <div className="total-row">
                    <span>Discount:</span>
                    <input 
                      type="number" 
                      name="discount"
                      value={createFormData.discount}
                      onChange={handleCreateInputChange}
                      className="discount-input"
                      placeholder="0"
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div className="total-row grand-total">
                    <span>Grand Total:</span>
                    <span>₹{calculateGrandTotal().toFixed(2)}</span>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Payment Method</label>
                    <select name="paymentMethod" value={createFormData.paymentMethod} onChange={handleCreateInputChange} required>
                      {paymentMethods.map(m => (
                        <option key={m.value} value={m.value}>{m.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Payment Status</label>
                    <select name="paymentStatus" value={createFormData.paymentStatus} onChange={handleCreateInputChange}>
                      {paymentStatuses.map(s => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3><FiTruckIcon /> Shipping Details (Optional)</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Tracking ID</label>
                    <input 
                      type="text" 
                      name="trackingId"
                      value={createFormData.trackingId}
                      onChange={handleCreateInputChange}
                      placeholder="Enter tracking ID"
                    />
                  </div>
                  <div className="form-group">
                    <label>Courier Name</label>
                    <input 
                      type="text" 
                      name="courierName"
                      value={createFormData.courierName}
                      onChange={handleCreateInputChange}
                      placeholder="Enter courier name"
                    />
                  </div>
                  <div className="form-group">
                    <label>Current Location</label>
                    <input 
                      type="text" 
                      name="location"
                      value={createFormData.location}
                      onChange={handleCreateInputChange}
                      placeholder="Enter current location"
                    />
                  </div>
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;