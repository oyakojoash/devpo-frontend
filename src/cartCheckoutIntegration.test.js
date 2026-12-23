import React, { useContext } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { CartContext, CartProvider } from './context/CartContext';
import { UserContext } from './context/UserContext';
import Navbar from './components/NavBar/Navbar';
import CheckoutPage from './pages/CheckoutPage/CheckoutPage';
import { getCart, updateCart } from './services/cartService';
import { placeOrder } from './services/orderService';
import { getCheckoutAttemptKey } from './services/checkoutAttempt';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('react-router-dom', () => ({
  MemoryRouter: ({ children }) => children,
  Link: 'a',
  useNavigate: () => jest.fn(),
}), { virtual: true });

jest.mock('./api/api', () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn() },
  API_BASE_URL: 'http://localhost:5000',
}));

jest.mock('./utils/logger', () => ({
  log: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
}));

jest.mock('./services/cartService', () => ({
  getCart: jest.fn(),
  updateCart: jest.fn(),
  removeFromCart: jest.fn(),
}));

jest.mock('./services/orderService', () => ({ placeOrder: jest.fn() }));
jest.mock('./services/checkoutAttempt', () => ({
  clearCheckoutAttempt: jest.fn(),
  getCheckoutAttemptKey: jest.fn(async () => 'checkout-key-000000000001'),
  getCheckoutAttemptSignature: jest.fn(() => 'checkout-signature'),
}));

const merchantItem = {
  sourceType: 'merchantProduct',
  productId: { _id: 'mp_507f1f77bcf86cd799439001', name: 'Merchant item', price: 1200, image: '/api/images/item.jpg' },
  quantity: 2,
  available: true,
  availableQuantity: 3,
};

function mount(element) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => root.render(element));
  return {
    container,
    unmount() {
      act(() => root.unmount());
      container.remove();
    },
  };
}

beforeEach(() => {
  getCart.mockReset();
  updateCart.mockReset();
  placeOrder.mockReset();
});

test('cart displays backend stock conflicts and refreshes stale quantities without changing them', async () => {
  getCart.mockResolvedValue({ items: [merchantItem] });
  updateCart.mockResolvedValue({
    error: 'Only 1 unit is currently available',
    status: 409,
    availableQuantity: 1,
  });
  let context;
  function Probe() {
    context = useContext(CartContext);
    return (
      <>
        <button type="button" onClick={() => context.addToCart({
          _id: merchantItem.productId._id,
          sourceType: 'merchantProduct',
        })}>Add another unit</button>
        <p role="alert">{context.cartError}</p>
        <output>{context.cartItems[0]?.quantity}</output>
      </>
    );
  }

  const mounted = mount(
    <UserContext.Provider value={{ user: { _id: 'customer-1' }, loading: false }}>
      <CartProvider><Probe /></CartProvider>
    </UserContext.Provider>
  );
  try {
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)); });
    await act(async () => {
      mounted.container.querySelector('button').dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(updateCart).toHaveBeenCalledWith('507f1f77bcf86cd799439001', 3, 'merchantProduct');
    expect(mounted.container.querySelector('[role="alert"]').textContent)
      .toBe('Only 1 unit is currently available. Your cart was not changed.');
    expect(mounted.container.querySelector('output').textContent).toBe('2');
  } finally {
    mounted.unmount();
  }
});

test('Navbar and Checkout cart rows render without missing-key warnings', () => {
  const originalError = console.error;
  const errors = [];
  console.error = (...args) => errors.push(args.join(' '));
  const cartContext = {
    cartItems: [merchantItem],
    cartError: '',
    clearCart: jest.fn(),
  };
  const tree = (
    <MemoryRouter>
      <UserContext.Provider value={{ user: null, setUser: jest.fn() }}>
        <CartContext.Provider value={cartContext}>
          <Navbar searchTerm="" setSearchTerm={jest.fn()} />
          <CheckoutPage />
        </CartContext.Provider>
      </UserContext.Provider>
    </MemoryRouter>
  );
  const mounted = mount(tree);
  try {
    act(() => {
      mounted.container.querySelector('li.relative').dispatchEvent(
        new MouseEvent('mouseover', { bubbles: true })
      );
    });
    expect(mounted.container.querySelector('li.relative').textContent).toContain('Merchant item');
    expect(errors.some((message) => /unique "key" prop/.test(message))).toBe(false);
  } finally {
    mounted.unmount();
    console.error = originalError;
  }
});

test('Checkout sends typed product identities and shows the backend stock response', async () => {
  getCheckoutAttemptKey.mockResolvedValue('checkout-key-000000000001');
  const backendMessage = 'Requested stock is no longer available';
  placeOrder.mockRejectedValue({
    response: { status: 409, data: { message: backendMessage } },
    message: 'Request failed with status code 409',
  });
  const mounted = mount(
    <MemoryRouter>
      <CartContext.Provider value={{ cartItems: [merchantItem], clearCart: jest.fn() }}>
        <CheckoutPage />
      </CartContext.Provider>
    </MemoryRouter>
  );
  window.alert = jest.fn();

  try {
    const nameInput = mounted.container.querySelector('input[placeholder="Name"]');
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    act(() => {
      setValue.call(nameInput, 'Customer');
      nameInput.dispatchEvent(new Event('input', { bubbles: true }));
      const address = {
        'Recipient name': 'Customer',
        'Delivery phone': '0712345678',
        County: 'Nairobi',
        'Town or city': 'Nairobi',
        'Area or street': 'Westlands',
        'Building or house': 'House 1',
      };
      for (const [label, value] of Object.entries(address)) {
        const input = mounted.container.querySelector(`[aria-label="${label}"]`);
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
        setter.call(input, value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await act(async () => {
      mounted.container.querySelector('button:not([type="button"])').click();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(placeOrder).toHaveBeenCalledWith(expect.objectContaining({
      products: [{
        productId: 'mp_507f1f77bcf86cd799439001',
        sourceType: 'merchantProduct',
        quantity: 2,
      }],
    }), 'checkout-key-000000000001');
    expect(mounted.container.querySelector('[role="alert"]').textContent).toBe(backendMessage);
    expect(window.alert).toHaveBeenCalledWith(backendMessage);
  } finally {
    mounted.unmount();
  }
});
