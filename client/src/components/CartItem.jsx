import { FiMinus, FiPlus, FiTrash2 } from 'react-icons/fi';
import { useCart } from '../context/CartContext';

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();
  const product = item.productId;

  if (!product) return null;

  const discountedPrice = Math.round(
    product.price - (product.price * product.discount) / 100
  );
  const itemTotal = discountedPrice * item.quantity;

  return (
    <div className="cart-item">
      <div className="cart-item-img">
        <img src={product.mainImg} alt={product.title} />
      </div>
      <div className="cart-item-details">
        <h5 className="cart-item-title">{product.title}</h5>
        <p className="cart-item-size">Size: <span>{item.size}</span></p>
        <p className="cart-item-price">₹{discountedPrice.toLocaleString()} each</p>
      </div>
      <div className="cart-item-controls">
        <div className="quantity-control">
          <button
            className="qty-btn"
            onClick={() => updateQuantity(product._id, item.size, item.quantity - 1)}
            disabled={item.quantity <= 1}
          >
            <FiMinus size={14} />
          </button>
          <span className="qty-value">{item.quantity}</span>
          <button
            className="qty-btn"
            onClick={() => updateQuantity(product._id, item.size, item.quantity + 1)}
            disabled={item.quantity >= product.stock}
          >
            <FiPlus size={14} />
          </button>
        </div>
        <p className="cart-item-total">₹{itemTotal.toLocaleString()}</p>
        <button
          className="btn-remove"
          onClick={() => removeFromCart(product._id, item.size)}
          aria-label="Remove item"
        >
          <FiTrash2 size={16} />
        </button>
      </div>
    </div>
  );
};

export default CartItem;
