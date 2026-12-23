import React from 'react';
import { act, Simulate } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import API from '../../api/api';
import Login from './Login';
import ForgotPassword from './ForgotPassword';
import ResetPassword from './ResetPassword';
import { UserContext } from '../../context/UserContext';

jest.mock('../../api/api', () => ({ __esModule: true, default: { post: jest.fn(), get: jest.fn() } }));

function mount(element) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => root.render(element));
  return { container, root, unmount: () => { act(() => root.unmount()); container.remove(); } };
}

function setInputValue(input, value) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  setter.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

beforeEach(() => {
  API.post.mockReset();
  API.get.mockReset();
});

test('signup requires unchecked legal acceptance and sends acceptance with the registration request', async () => {
  API.post.mockResolvedValue({ data: { message: 'Registered successfully' } });
  const view = mount(
    <MemoryRouter initialEntries={['/login']}>
      <UserContext.Provider value={{ setUser: jest.fn() }}>
        <Login />
      </UserContext.Provider>
    </MemoryRouter>
  );

  try {
    await act(async () => {
      const toggle = [...view.container.querySelectorAll('span')].find((span) => span.textContent.includes('Sign Up'));
      Simulate.click(toggle);
    });
    const checkbox = view.container.querySelector('input[type="checkbox"]');
    expect(checkbox).not.toBeNull();
    expect(checkbox.checked).toBe(false);
    expect([...view.container.querySelectorAll('a')].map((link) => link.getAttribute('href'))).toEqual(expect.arrayContaining(['/terms', '/privacy']));

    await act(async () => {
      setInputValue(view.container.querySelector('input[name="fullName"]'), 'Dvepo Customer');
      setInputValue(view.container.querySelector('input[name="phone"]'), '0712345678');
      setInputValue(view.container.querySelector('input[name="email"]'), 'customer@example.com');
      setInputValue(view.container.querySelector('input[name="password"]'), 'StrongPass1!');
      Simulate.submit(view.container.querySelector('form'));
    });
    expect(API.post).not.toHaveBeenCalled();
    expect(view.container.textContent).toContain('Please accept the Terms and Conditions and Privacy Policy');

    await act(async () => {
      Simulate.change(checkbox, { target: { checked: true } });
    });
    await act(async () => {
      Simulate.submit(view.container.querySelector('form'));
      await Promise.resolve();
    });
    expect(API.post).toHaveBeenCalledWith('/api/auth/register', expect.objectContaining({
      fullName: 'Dvepo Customer',
      email: 'customer@example.com',
      termsAccepted: true,
    }), expect.any(Object));
  } finally {
    view.unmount();
  }
});

test('forgot password requests a reset link and shows a generic response', async () => {
  API.post.mockResolvedValue({ data: { message: 'If the account exists, a password reset link has been sent.' } });
  const view = mount(<MemoryRouter><ForgotPassword /></MemoryRouter>);
  try {
    await act(async () => {
      setInputValue(view.container.querySelector('input[type="email"]'), 'customer@example.com');
      Simulate.submit(view.container.querySelector('form'));
      await Promise.resolve();
    });
    expect(API.post).toHaveBeenCalledWith('/api/auth/forgot-password', { email: 'customer@example.com' });
    expect(view.container.textContent).toContain('If the account exists, a password reset link has been sent.');
    expect(view.container.textContent).not.toContain('6-digit');
  } finally {
    view.unmount();
  }
});

test('token reset route submits the token contract and renders invalid-link feedback', async () => {
  API.post.mockResolvedValueOnce({ data: { message: 'Password reset successful' } });
  API.post.mockRejectedValueOnce({ response: { data: { message: 'Invalid or expired reset link' } } });
  const view = mount(
    <MemoryRouter initialEntries={['/reset-password/reset-token-value']}>
      <Routes><Route path="/reset-password/:token" element={<ResetPassword />} /></Routes>
    </MemoryRouter>
  );

  try {
    const inputs = view.container.querySelectorAll('input[type="password"]');
    await act(async () => {
      setInputValue(inputs[0], 'StrongPass1!');
      setInputValue(inputs[1], 'StrongPass1!');
      Simulate.submit(view.container.querySelector('form'));
      await Promise.resolve();
    });
    expect(API.post).toHaveBeenNthCalledWith(1, '/api/auth/reset-password', {
      token: 'reset-token-value',
      newPassword: 'StrongPass1!',
    });
    expect(view.container.textContent).toContain('Password reset successful');

    await act(async () => {
      Simulate.submit(view.container.querySelector('form'));
      await Promise.resolve();
    });
    expect(view.container.textContent).toContain('Invalid or expired reset link');
  } finally {
    view.unmount();
  }
});
