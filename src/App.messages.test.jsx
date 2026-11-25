import React from 'react';
import { act } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, useLocation } from 'react-router-dom';
import App from './App';
import { CartContext } from './context/CartContext';
import { UserContext } from './context/UserContext';

jest.mock('./components/NavBar/Navbar', () => ({ __esModule: true, default: () => null }));
jest.mock('./pages/login/Login', () => ({ __esModule: true, default: () => null }));
jest.mock('./pages/MessagesPage/MessagesPage', () => ({ __esModule: true, default: () => null }));

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="current-path">{location.pathname}</output>;
}

async function flushPromises() {
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)); });
}

test.each(['/messages', '/messages/conversation-1'])(
  'redirects unauthenticated customers from %s to login', async (path) => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    act(() => root.render(
      <UserContext.Provider value={{ user: null, loading: false }}>
        <CartContext.Provider value={{ cartItems: [] }}>
          <MemoryRouter initialEntries={[path]}>
            <LocationProbe />
            <App />
          </MemoryRouter>
        </CartContext.Provider>
      </UserContext.Provider>,
    ));
    await flushPromises();

    expect(container.querySelector('[data-testid="current-path"]').textContent).toBe('/login');

    act(() => root.unmount());
    document.body.removeChild(container);
  },
);
