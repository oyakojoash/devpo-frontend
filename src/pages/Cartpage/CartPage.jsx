import React, { useContext } from 'react';
import Cart from '../../components/cart/Cart';
import { CartContext } from '../../context/CartContext';
import { useNavigate } from 'react-router-dom';


export default function CartPage() {
  const { cartItems, updateQuantity, removeItem } = useContext(CartContext);
  const navigate = useNavigate();

const goToCheckout = () => {
  navigate('/checkout');
};



  return (
    <div className="mx-auto w-full max-w-5xl px-3 pb-8 sm:px-5 lg:px-8">
      <Cart
        cartItems={cartItems}
        updateQuantity={updateQuantity}
        removeItem={removeItem}
      />
      <button onClick={goToCheckout} className="mx-auto flex min-h-12 w-full max-w-sm items-center justify-center rounded-lg bg-[#F68B1E] px-5 py-3 font-bold text-white shadow-sm transition hover:bg-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400">
  Make an Order
</button>
    </div>
  );
}
