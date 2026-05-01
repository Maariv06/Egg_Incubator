import { useCart } from "../context/CartContext";
import { useState } from "react";
import axios from "axios";
import { Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import "./Cart.css";

const Cart = () => {

  const { cartItems, addToCart, removeFromCart } = useCart();

  const [showCheckout, setShowCheckout] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const [orderData, setOrderData] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    paymentMethod: "Cash"
  });

  const decreaseQty = (item) => {
    if (item.quantity > 1) {
      addToCart(item, -1);
    }
  };

  const increaseQty = (item) => {
    addToCart(item, 1);
  };

  const handleChange = (e) => {
    setOrderData({
      ...orderData,
      [e.target.name]: e.target.value
    });
  };

  const openCheckout = (item) => {
    setSelectedItem(item);
    setShowCheckout(true);
  };

  const placeOrder = async (e) => {

    e.preventDefault();

    if (!selectedItem) return;

    const subtotal = selectedItem.price * selectedItem.quantity;
    const gst = subtotal * 0.12;
    const grandTotal = subtotal + gst;

    const orderPayload = {

      orderNumber: "ORD" + Date.now(),

      products: [
        {
          productId: selectedItem._id,
          name: selectedItem.name,
          quantity: selectedItem.quantity,
          price: selectedItem.price,
          total: subtotal
        }
      ],

      billingAddress: orderData,

      paymentMethod: orderData.paymentMethod,
      paymentStatus: orderData.paymentMethod === "Cash" ? "pending" : "paid",

      subtotal,
      gst,
      grandTotal,

      discount: 0,
      status: "pending"

    };

    try {

      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/api/orders",
        orderPayload,
        {
          headers: { "x-auth-token": token }
        }
      );

      toast.success("Order placed successfully!");

      removeFromCart(selectedItem._id);

      setShowCheckout(false);

    } catch (err) {

      console.log(err);
      toast.error("Order failed");

    }

  };

  return (
    <div className="cart-container">

      <h1 className="cart-title">Your Cart</h1>

      {cartItems.length === 0 ? (

        <div className="empty-cart">
          <div className="empty-cart-icon">🛒</div>
          <p>Your cart is empty</p>
        </div>

      ) : (

        <div className="cart-items">

          {cartItems.map((item) => (

            <div key={item._id} className="cart-item">

              <div className="cart-item-image">
                <img
                  src={`http://localhost:5000${item.image}`}
                  alt={item.name}
                />
              </div>

              <div className="cart-item-details">

                <div className="item-header">

                  <h2>{item.name}</h2>

                  <Trash2
                    size={20}
                    onClick={() => removeFromCart(item._id)}
                    style={{ cursor: "pointer" }}
                  />

                </div>

                <p>Capacity : {item.capacity}</p>
                <p>Type : {item.type}</p>

                <p className="item-price">
                  ₹{item.price}
                </p>

                <div className="quantity-controls">

                  <button
                    onClick={() => decreaseQty(item)}
                    disabled={item.quantity <= 1}
                  >
                    -
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    onClick={() => increaseQty(item)}
                  >
                    +
                  </button>

                </div>

              </div>

              <div className="item-subtotal">

                <p>₹{item.price * item.quantity}</p>

                <button
                  className="checkout-btn"
                  onClick={() => openCheckout(item)}
                >
                  Checkout
                </button>

              </div>

            </div>

          ))}

        </div>

      )}

      {/* CHECKOUT MODAL */}

      {showCheckout && selectedItem && (

        <div className="modal-overlay">

          <div className="modal-content">

            <h2>Checkout - {selectedItem.name}</h2>

            <p>Price : ₹{selectedItem.price}</p>
            <p>Quantity : {selectedItem.quantity}</p>

            <form onSubmit={placeOrder}>

              <input
                type="text"
                name="name"
                placeholder="Full Name"
                value={orderData.name}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                name="phone"
                placeholder="Phone"
                value={orderData.phone}
                onChange={handleChange}
                required
              />

              <input
                type="email"
                name="email"
                placeholder="Email"
                value={orderData.email}
                onChange={handleChange}
              />

              <textarea
                name="address"
                placeholder="Address"
                value={orderData.address}
                onChange={handleChange}
                required
              />

              <div className="form-row">

                <input
                  type="text"
                  name="city"
                  placeholder="City"
                  value={orderData.city}
                  onChange={handleChange}
                  required
                />

                <input
                  type="text"
                  name="state"
                  placeholder="State"
                  value={orderData.state}
                  onChange={handleChange}
                  required
                />

                <input
                  type="text"
                  name="pincode"
                  placeholder="Pincode"
                  value={orderData.pincode}
                  onChange={handleChange}
                  required
                />

              </div>

              <select
                name="paymentMethod"
                value={orderData.paymentMethod}
                onChange={handleChange}
              >
                <option value="Cash">Cash on Delivery</option>
                <option value="Razorpay">Online Payment</option>
              </select>

              <div className="modal-actions">

                <button type="submit" className="btn-primary">
                  Place Order
                </button>

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowCheckout(false)}
                >
                  Cancel
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );

};

export default Cart;