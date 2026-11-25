import React, { createContext, useCallback, useContext, useState } from 'react';

const MockCustomerContext = createContext(null);

export function MockCustomerProvider({ children }) {
  const [followedStoreIds, setFollowedStoreIds] = useState(['market-lane', 'urban-home']);
  const [subscriptions, setSubscriptions] = useState([
    { storeId: 'market-lane', status: 'Active demo', label: 'Store updates (sample)', startedAt: '2026-10-01' },
  ]);
  const [storeProfilesById, setStoreProfilesById] = useState({});

  const rememberStoreProfile = useCallback((profile) => {
    if (!profile?.id || !profile?.name) return;
    setStoreProfilesById((current) => ({
      ...current,
      [profile.id]: { ...profile, isBackendVendor: true },
    }));
  }, []);

  const toggleFollow = (storeId) => setFollowedStoreIds((current) => (
    current.includes(storeId) ? current.filter((id) => id !== storeId) : [...current, storeId]
  ));
  const toggleSubscription = (storeId) => setSubscriptions((current) => (
    current.some((record) => record.storeId === storeId)
      ? current.filter((record) => record.storeId !== storeId)
      : [...current, { storeId, status: 'Active demo', label: 'Store updates (sample)', startedAt: new Date().toISOString().slice(0, 10) }]
  ));

  return <MockCustomerContext.Provider value={{ followedStoreIds, subscriptions, toggleFollow, toggleSubscription, storeProfilesById, rememberStoreProfile }}>{children}</MockCustomerContext.Provider>;
}

export function useMockCustomer() {
  const context = useContext(MockCustomerContext);
  if (!context) throw new Error('useMockCustomer must be used inside MockCustomerProvider');
  return context;
}
