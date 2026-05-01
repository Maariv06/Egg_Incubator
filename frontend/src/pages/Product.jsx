import { useState, useEffect } from "react";
import axios from "axios";
import { useCart } from "../context/CartContext";
import { toast } from "react-toastify";
import "./Product.css";

const Product = () => {

  const { addToCart } = useCart();

  const [products,setProducts] = useState([]);
  const [quantities,setQuantities] = useState({});
  const [loading,setLoading] = useState(true);

  const [showOrderModal,setShowOrderModal] = useState(false);
  const [selectedProduct,setSelectedProduct] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const [orderData,setOrderData] = useState({
    name:"",
    phone:"",
    email:"",
    address:"",
    city:"",
    state:"",
    pincode:"",
    paymentMethod:"Cash"
  });

  // Hardcode Razorpay key temporarily (replace with your actual test key)
  const RAZORPAY_KEY_ID = 'rzp_test_SUdKBEaQ0gc6QZ'; // <-- PUT YOUR ACTUAL KEY HERE

  // Load Razorpay script
  useEffect(() => {
    const loadRazorpayScript = () => {
      return new Promise((resolve) => {
        // Check if script already exists
        if (window.Razorpay) {
          resolve(true);
          return;
        }
        
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
      });
    };

    loadRazorpayScript().then(loaded => {
      if (loaded) {
        console.log("✅ Razorpay SDK loaded");
      } else {
        console.error("❌ Failed to load Razorpay SDK");
      }
    });
  }, []);

  useEffect(()=>{
    fetchProducts();
  },[]);

  const fetchProducts = async()=>{
    try{
      const res = await axios.get("http://localhost:5000/api/products");
      setProducts(res.data);
    }catch(err){
      console.log(err);
      toast.error("Failed to load products");
    }finally{
      setLoading(false);
    }
  };

  const increaseQty=(id)=>{
    setQuantities(prev=>({...prev,[id]:(prev[id]||1)+1}))
  };

  const decreaseQty=(id)=>{
    setQuantities(prev=>({...prev,[id]:prev[id]>1?prev[id]-1:1}))
  };

  const handleAddToCart=(product)=>{
    const qty = quantities[product._id] || 1;
    addToCart(product,qty);
    toast.success(`${product.name} added to cart!`);
  };

  const handleOrderNow=(product)=>{
    setSelectedProduct(product);
    setShowOrderModal(true);
  };

  const handleInputChange=(e)=>{
    setOrderData({
      ...orderData,
      [e.target.name]:e.target.value
    })
  };

  // Initialize Razorpay payment
  const initializeRazorpay = async (orderDetails, orderPayload) => {
    setIsProcessing(true);

    try {
      // Check if Razorpay is loaded
      if (!window.Razorpay) {
        toast.error("Payment gateway is loading. Please try again.");
        setIsProcessing(false);
        return;
      }

      // Create Razorpay order
      const response = await axios.post("http://localhost:5000/api/razorpay/create-order", {
        amount: orderDetails.grandTotal,
        currency: "INR"
      });

      const { id: razorpayOrderId, amount, currency } = response.data;

      // Razorpay options
      const options = {
        key: RAZORPAY_KEY_ID,
        amount: amount,
        currency: currency,
        name: "Your Store Name",
        description: `Order for ${selectedProduct.name}`,
        order_id: razorpayOrderId,
        handler: async function(response) {
          // Payment successful
          const paymentData = {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            orderPayload: orderPayload
          };

          try {
            // Verify payment and create order
            const verifyResponse = await axios.post("http://localhost:5000/api/razorpay/verify-payment", paymentData);
            
            if (verifyResponse.data.success) {
              toast.success("Order placed successfully!");
              setShowOrderModal(false);
              resetOrderForm();
            } else {
              toast.error("Payment verification failed");
            }
          } catch (error) {
            console.error("Payment verification error:", error);
            toast.error(error.response?.data?.message || "Payment verification failed");
          } finally {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: orderData.name,
          email: orderData.email || "",
          contact: orderData.phone
        },
        notes: {
          address: orderData.address,
          city: orderData.city,
          state: orderData.state,
          pincode: orderData.pincode
        },
        theme: {
          color: "#F37254"
        },
        modal: {
          ondismiss: function() {
            setIsProcessing(false);
            toast.info("Payment cancelled");
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
      
      razorpay.on('payment.failed', function(response) {
        console.error("Payment failed:", response.error);
        toast.error(`Payment failed: ${response.error.description}`);
        setIsProcessing(false);
      });

    } catch (error) {
      console.error("Razorpay initialization error:", error);
      toast.error(error.response?.data?.message || "Failed to initialize payment");
      setIsProcessing(false);
    }
  };

  const resetOrderForm = () => {
    setOrderData({
      name:"",
      phone:"",
      email:"",
      address:"",
      city:"",
      state:"",
      pincode:"",
      paymentMethod:"Cash"
    });
    setIsProcessing(false);
  };

  const validateOrderForm = () => {
    if (!orderData.name || !orderData.phone || !orderData.address || !orderData.city || !orderData.state || !orderData.pincode) {
      toast.error("Please fill all required fields");
      return false;
    }

    if (orderData.phone.length !== 10) {
      toast.error("Please enter a valid 10-digit mobile number");
      return false;
    }

    if (orderData.pincode.length !== 6) {
      toast.error("Please enter a valid 6-digit pincode");
      return false;
    }

    return true;
  };

  const createOrderPayload = () => {
    const qty = quantities[selectedProduct._id] || 1;
    const subtotal = selectedProduct.price * qty;
    const gst = subtotal * 0.12;
    const grandTotal = subtotal + gst;

    // Get token from localStorage
    const token = localStorage.getItem("token");

    return {
      orderNumber: "ORD" + Date.now(),
      products: [{
        productId: selectedProduct._id,
        name: selectedProduct.name,
        quantity: qty,
        price: selectedProduct.price,
        total: selectedProduct.price * qty
      }],
      billingAddress: {
        name: orderData.name,
        phone: orderData.phone,
        email: orderData.email || "",
        address: orderData.address,
        city: orderData.city,
        state: orderData.state,
        pincode: orderData.pincode
      },
      paymentMethod: orderData.paymentMethod,
      paymentStatus: "pending",
      subtotal: subtotal,
      gst: gst,
      grandTotal: grandTotal,
      discount: 0,
      status: "pending",
      orderSource: "web",
      token: token
    };
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    
    if (!validateOrderForm()) {
      return;
    }

    setIsProcessing(true);
    const orderPayload = createOrderPayload();

    if (orderData.paymentMethod === "Cash") {
      // Cash on Delivery flow
      try {
        const headers = {};
        const token = localStorage.getItem("token");
        if (token) {
          headers["x-auth-token"] = token;
        }
        
        await axios.post("http://localhost:5000/api/orders", orderPayload, { headers });
        toast.success("Order placed successfully!");
        setShowOrderModal(false);
        resetOrderForm();
      } catch (err) {
        console.log(err);
        toast.error(err.response?.data?.message || "Order failed");
      } finally {
        setIsProcessing(false);
      }
    } else {
      // Razorpay flow
      const orderDetails = {
        grandTotal: orderPayload.grandTotal,
        subtotal: orderPayload.subtotal,
        gst: orderPayload.gst
      };
      await initializeRazorpay(orderDetails, orderPayload);
    }
  };

  if(loading){
    return <h2 style={{textAlign:"center"}}>Loading products...</h2>
  }

  return(
    <div className="product-container">
      <h1 className="product-title">Our Products</h1>

      <div className="product-grid">
        {products.map(product=>(
          <div key={product._id} className="product-card">
            <img
              src={`http://localhost:5000${product.image}`}
              alt={product.name}
              className="product-image"
            />

            <h2>{product.name}</h2>

            <p className="product-price">₹{product.price}</p>

            <p>Capacity : {product.capacity}</p>
            <p>Type : {product.type}</p>
            <p>Egg Type : {product.eggType}</p>
            <p>Power : {product.power}</p>

            <div className="quantity-container">
              <button onClick={()=>decreaseQty(product._id)} disabled={isProcessing}>-</button>
              <span>{quantities[product._id] || 1}</span>
              <button onClick={()=>increaseQty(product._id)} disabled={isProcessing}>+</button>
            </div>

            <button
              className="add-btn"
              onClick={()=>handleAddToCart(product)}
              disabled={isProcessing}
            >
              Add to Cart
            </button>

            <button
              className="order-btn"
              onClick={()=>handleOrderNow(product)}
              disabled={isProcessing}
            >
              Order Now
            </button>
          </div>
        ))}
      </div>

      {/* ORDER MODAL */}
      {showOrderModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Checkout - {selectedProduct?.name}</h2>
            
            <div className="order-summary">
              <p>Price: ₹{selectedProduct?.price}</p>
              <p>Quantity: {quantities[selectedProduct?._id] || 1}</p>
              <p>Subtotal: ₹{(selectedProduct?.price * (quantities[selectedProduct?._id] || 1)).toFixed(2)}</p>
              <p>GST (12%): ₹{(selectedProduct?.price * (quantities[selectedProduct?._id] || 1) * 0.12).toFixed(2)}</p>
              <p className="grand-total">
                Total: ₹{(selectedProduct?.price * (quantities[selectedProduct?._id] || 1) * 1.12).toFixed(2)}
              </p>
            </div>

            <form onSubmit={placeOrder}>
              <div className="form-row">
                <input
                  type="text"
                  name="name"
                  placeholder="Full Name *"
                  value={orderData.name}
                  onChange={handleInputChange}
                  required
                  disabled={isProcessing}
                />
                <input
                  type="tel"
                  name="phone"
                  placeholder="Mobile Number *"
                  value={orderData.phone}
                  onChange={handleInputChange}
                  pattern="[0-9]{10}"
                  maxLength="10"
                  required
                  disabled={isProcessing}
                />
              </div>

              <input
                type="email"
                name="email"
                placeholder="Email (Optional)"
                value={orderData.email}
                onChange={handleInputChange}
                disabled={isProcessing}
              />

              <textarea
                name="address"
                placeholder="Delivery Address *"
                value={orderData.address}
                onChange={handleInputChange}
                required
                disabled={isProcessing}
              />

              <div className="form-row">
                <input
                  type="text"
                  name="city"
                  placeholder="City *"
                  value={orderData.city}
                  onChange={handleInputChange}
                  required
                  disabled={isProcessing}
                />
                <input
                  type="text"
                  name="state"
                  placeholder="State *"
                  value={orderData.state}
                  onChange={handleInputChange}
                  required
                  disabled={isProcessing}
                />
                <input
                  type="text"
                  name="pincode"
                  placeholder="Pincode *"
                  value={orderData.pincode}
                  onChange={handleInputChange}
                  pattern="[0-9]{6}"
                  maxLength="6"
                  required
                  disabled={isProcessing}
                />
              </div>

              <select
                name="paymentMethod"
                value={orderData.paymentMethod}
                onChange={handleInputChange}
                disabled={isProcessing}
              >
                <option value="Cash">Cash On Delivery</option>
                <option value="Razorpay">Razorpay (Card/UPI/NetBanking)</option>
              </select>

              <div className="modal-actions">
                <button 
                  type="submit" 
                  className="btn-primary"
                  disabled={isProcessing}
                >
                  {isProcessing ? "Processing..." : "Place Order"}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowOrderModal(false)}
                  disabled={isProcessing}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
};

export default Product;