import { useState } from "react";
import { useCart } from "../context/CartContext";
import "./Cart.css";

function Cart() {
  const { cartItems, removeFromCart, updateQuantity, clearCart } = useCart();
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [placing, setPlacing] = useState(false);
  const [orderError, setOrderError] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const total = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setPlacing(true);
    setOrderError(null);

    const body = {
      customerName,
      email,
      items: cartItems.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
    };

    try {
      const res = await fetch("http://localhost:8080/api/order/place", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error("Failed to place order");

      clearCart();
      setOrderSuccess(true);
      setShowOrderModal(false);
      setCustomerName("");
      setEmail("");
    } catch (err) {
      setOrderError(err.message);
    } finally {
      setPlacing(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="cart-page">
        <h1>Order Placed!</h1>
        <p className="cart-order-success">
          Your order has been successfully placed. Thank you!
        </p>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h1>Your Cart</h1>
      {cartItems.length === 0 ? (
        <p className="cart-empty">Your cart is empty.</p>
      ) : (
        <>
          <div className="cart-items">
            {cartItems.map((item) => (
              <div key={item.id} className="cart-item">
                {item.imageData ? (
                  <img
                    className="cart-item-image"
                    src={`data:${item.imageType};base64,${item.imageData}`}
                    alt={item.imageName || item.name}
                  />
                ) : (
                  <div className="cart-item-image cart-item-image-placeholder" />
                )}

                <div className="cart-item-info">
                  <span className="cart-item-name">{item.name}</span>
                  {item.brand && (
                    <span className="cart-item-brand">{item.brand}</span>
                  )}
                </div>

                <div className="cart-qty-control">
                  <button
                    className="qty-btn"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="qty-value">{item.quantity}</span>
                  <button
                    className="qty-btn"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <div className="cart-item-right">
                  <span className="cart-item-price">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                  <button
                    className="cart-remove-btn"
                    onClick={() => removeFromCart(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-total">
            <span>Total:</span>
            <span className="cart-total-price">${total.toFixed(2)}</span>
          </div>

          <button
            className="place-order-btn"
            onClick={() => setShowOrderModal(true)}
          >
            Place Order
          </button>
        </>
      )}

      {showOrderModal && (
        <div
          className="modal-overlay"
          onClick={() => !placing && setShowOrderModal(false)}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Place Order</h2>
            <form onSubmit={handlePlaceOrder}>
              <div className="modal-field">
                <label htmlFor="customerName">Customer Name</label>
                <input
                  id="customerName"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="John Doe"
                  required
                />
              </div>
              <div className="modal-field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john@example.com"
                  required
                />
              </div>

              {orderError && <p className="modal-error">{orderError}</p>}

              <div className="modal-actions">
                <button
                  type="button"
                  className="modal-cancel-btn"
                  onClick={() => setShowOrderModal(false)}
                  disabled={placing}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="modal-confirm-btn"
                  disabled={placing}
                >
                  {placing ? "Placing..." : "Confirm Order"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cart;
