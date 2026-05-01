import React, { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();

export const useCart = () => {
  return useContext(CartContext);
};

export const CartProvider = ({ children }) => {

  const [cartItems, setCartItems] = useState(() => {
    const stored = localStorage.getItem("cartItems");
    return stored ? JSON.parse(stored) : [];
  });

  useEffect(() => {
    localStorage.setItem("cartItems", JSON.stringify(cartItems));
  }, [cartItems]);

  // ADD TO CART
  const addToCart = (product, qty = 1) => {

    if (!product || !product._id) return;

    setCartItems(prev => {

      const existing = prev.find(item => item._id === product._id);

      if (existing) {

        const newQty = existing.quantity + qty;

        if (newQty <= 0) {
          return prev.filter(item => item._id !== product._id);
        }

        return prev.map(item =>
          item._id === product._id
            ? { ...item, quantity: newQty }
            : item
        );
      }

      if (qty > 0) {
        return [...prev, { ...product, quantity: qty }];
      }

      return prev;
    });
  };

  // REMOVE ITEM
  const removeFromCart = (id) => {
    setCartItems(prev => prev.filter(item => item._id !== id));
  };

  // CLEAR CART
  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        clearCart,
        cartCount
      }}
    >
      {children}
    </CartContext.Provider>
  );
};