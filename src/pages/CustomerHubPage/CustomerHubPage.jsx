import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { mockAddresses, mockCustomerOrders, mockCustomerProfile, mockRecentlyViewed, mockWishlist } from '../../data/mockCustomerHub';
import { mockStores } from '../../data/mockStores';
import { useMockCustomer } from '../../context/MockCustomerContext';
import { UserContext } from '../../context/UserContext';
import { customerMessagingService } from '../../services/customerMessagingService';
import getFullImagePath from '../../utils/getFullImagePath';
import './CustomerHubPage.css';

const blankAddress = { label: '', recipient: '', phone: '', county: '', town: '', area: '', building: '', instructions: '', isDefault: false };
const isConversationId = (value) => /^[a-f\d]{24}$/i.test(String(value || ''));
const sections = [
  ['overview', 'Overview'], ['orders', 'Orders'], ['wishlist', 'Wishlist'], ['stores', 'My Stores'],
  ['addresses', 'Address book'], ['messages', 'Messages'], ['support', 'Help & Support'], ['settings', 'Settings'],
];

export default function CustomerHubPage() {
  const { followedStoreIds, subscriptions, storeProfilesById } = useMockCustomer();
  const { user, loading: userLoading } = useContext(UserContext);
  const [addresses, setAddresses] = useState(() => mockAddresses.map((address) => ({ ...address })));
  const [wishlist, setWishlist] = useState(() => mockWishlist.map((item) => ({ ...item })));
  const [editingAddress, setEditingAddress] = useState(null);
  const [addressForm, setAddressForm] = useState(blankAddress);
  const [addressError, setAddressError] = useState('');
  const [addressMessage, setAddressMessage] = useState('');
  const [messageConversations, setMessageConversations] = useState([]);
  const [messageUnreadCount, setMessageUnreadCount] = useState(0);
  const [messagesLoading, setMessagesLoading] = useState(true);
  const [messagesError, setMessagesError] = useState('');
  const storeById = useMemo(() => ({
    ...Object.fromEntries(mockStores.map((store) => [store.id, store])),
    ...storeProfilesById,
  }), [storeProfilesById]);
  const followedStores = followedStoreIds.map((id) => storeById[id]).filter(Boolean);
  const subscribedStores = subscriptions.map((record) => ({ ...record, store: storeById[record.storeId] })).filter((record) => record.store);

  useEffect(() => {
    let active = true;
    if (userLoading) return () => { active = false; };
    if (!user) {
      setMessageConversations([]);
      setMessageUnreadCount(0);
      setMessagesLoading(false);
      setMessagesError('');
      return () => { active = false; };
    }

    setMessagesLoading(true);
    setMessagesError('');
    Promise.all([
      customerMessagingService.getConversations({ limit: 3 }),
      customerMessagingService.getUnreadCount(),
    ]).then(([page, unreadCount]) => {
      if (!active) return;
      setMessageConversations(page.conversations || []);
      setMessageUnreadCount(Number(unreadCount) || 0);
    }).catch((error) => {
      if (!active) return;
      setMessagesError(error?.response?.data?.message || error.message || 'Unable to load messages.');
    }).finally(() => {
      if (active) setMessagesLoading(false);
    });

    return () => { active = false; };
  }, [user, userLoading]);

  const startEdit = (address) => {
    setEditingAddress(address?.id || 'new');
    setAddressForm(address ? { ...address } : blankAddress);
    setAddressError('');
    setAddressMessage('');
  };

  const saveAddress = (event) => {
    event.preventDefault();
    const required = ['recipient', 'phone', 'county', 'town', 'area', 'building'];
    if (required.some((field) => !addressForm[field].trim())) {
      setAddressError('Complete the recipient and delivery address fields to continue.');
      return;
    }
    const id = editingAddress === 'new' ? `address-${Date.now()}` : editingAddress;
    let next = addresses.map((address) => address.id === id ? { ...addressForm, id } : address);
    if (!addresses.some((address) => address.id === id)) next = [...next, { ...addressForm, id }];
    if (addressForm.isDefault) next = next.map((address) => ({ ...address, isDefault: address.id === id }));
    setAddresses(next);
    setAddressMessage('Address updated in this demo session only.');
    setAddressError('');
    setEditingAddress(null);
  };

  const deleteAddress = (address) => {
    if (!window.confirm(`Remove the sample address “${address.label || address.town}” from this demo?`)) return;
    const next = addresses.filter((item) => item.id !== address.id);
    if (address.isDefault && next.length) next[0] = { ...next[0], isDefault: true };
    setAddresses(next);
    setAddressMessage('Address removed from this demo session.');
  };

  const setDefaultAddress = (id) => setAddresses((current) => current.map((address) => ({ ...address, isDefault: address.id === id })));

  return (
    <main className="customer-hub mx-auto w-full max-w-screen-2xl px-3 py-5 sm:px-5 sm:py-8 lg:px-8">
      <header className="hub-header" id="overview">
        <div><p className="hub-eyebrow">Your Dvepo space</p><h1>Customer Hub</h1><p>Manage your demo shopping activity, stores, and delivery details.</p></div>
        <span className="hub-demo-pill">Prototype · local sample data</span>
      </header>
      <div className="hub-layout">
        <nav className="hub-nav" aria-label="Customer Hub sections">{sections.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}</nav>
        <div className="hub-content">
          <section className="hub-profile-card">
            <span className="hub-avatar" aria-hidden="true">{mockCustomerProfile.initials}</span>
            <div className="hub-profile-copy"><span className="hub-section-kicker">Demo profile</span><h2>{mockCustomerProfile.name}</h2><p>{mockCustomerProfile.email} · {mockCustomerProfile.memberSince}</p></div>
            <Link to="/account/settings" className="hub-outline-button">Account settings</Link>
          </section>

          <section className="hub-section" aria-labelledby="hub-quick-title"><div className="hub-section-heading"><div><span className="hub-section-kicker">Shortcuts</span><h2 id="hub-quick-title">Your account</h2></div></div>
            <div className="hub-quick-grid">
              <a href="#orders"><strong>Orders</strong><span>{mockCustomerOrders.length} sample orders</span></a>
              <a href="#wishlist"><strong>Wishlist</strong><span>{wishlist.length} saved demo items</span></a>
              <a href="#addresses"><strong>Address book</strong><span>{addresses.length} sample addresses</span></a>
              <a href="#stores"><strong>My Stores</strong><span>{followedStores.length} followed · {subscribedStores.length} subscribed</span></a>
              <a href="#messages"><strong>Messages</strong><span>{user ? `${messageUnreadCount} unread` : 'Sign in to view your inbox'}</span></a>
              <Link to="/account/settings"><strong>Settings</strong><span>Existing profile controls</span></Link>
            </div>
          </section>

          <section className="hub-section" id="orders"><div className="hub-section-heading"><div><span className="hub-section-kicker">Shopping activity</span><h2>My Orders</h2></div><Link to="/account/orders">Open existing order history <span aria-hidden="true">→</span></Link></div>
            <p className="hub-demo-note">The order cards here are fictional examples. Your existing order history is available separately.</p>
            <div className="hub-order-grid">{mockCustomerOrders.map((order) => <article className="hub-order-card" key={order.id}><div className="hub-order-card-top"><strong>{order.id}</strong><span className={`hub-status ${order.status.toLowerCase()}`}>{order.status}</span></div><p>{new Date(`${order.date}T12:00:00`).toLocaleDateString()} · {order.items}</p><div className="hub-order-total"><span>Demo total</span><strong>KSh {order.total.toLocaleString()}</strong></div></article>)}</div>
          </section>

          <section className="hub-section" id="wishlist"><div className="hub-section-heading"><div><span className="hub-section-kicker">Saved for later</span><h2>Wishlist</h2></div></div>
            {wishlist.length ? <div className="hub-product-grid">{wishlist.map((item) => <article className="hub-product-card" key={item.id}><Link to={`/stores/${item.storeId}`} className="hub-product-image"><img src={item.image} alt="" /></Link><div><Link to={`/stores/${item.storeId}`} className="hub-product-name">{item.name}</Link><p>KSh {item.price.toLocaleString()} <span>· sample</span></p><button className="hub-text-button" onClick={() => setWishlist((current) => current.filter((entry) => entry.id !== item.id))}>Remove from demo wishlist</button></div></article>)}</div> : <p className="hub-empty">Your demo wishlist is empty.</p>}
          </section>

          <section className="hub-section" id="recently-viewed"><div className="hub-section-heading"><div><span className="hub-section-kicker">From your demo browsing</span><h2>Recently viewed</h2></div></div>
            <div className="hub-recent-grid">{mockRecentlyViewed.map((item) => <Link className="hub-recent-card" key={item.id} to={`/stores/${item.storeId}`}><img src={item.image} alt="" /><span>{item.name}</span><small>KSh {item.price.toLocaleString()} · sample</small></Link>)}</div>
          </section>

          <section className="hub-section" id="stores"><div className="hub-section-heading"><div><span className="hub-section-kicker">Independent choices</span><h2>My Stores</h2></div></div>
            <div className="hub-store-columns">
              <div className="hub-store-list"><h3>Followed Stores <span>Free updates · demo state</span></h3>{followedStores.length ? followedStores.map((store) => <Link to={`/stores/${store.id}`} className="hub-store-row" key={store.id}><img src={store.isBackendVendor ? getFullImagePath(store.logo) : store.logo} alt="" /><span><strong>{store.name}</strong><small>{store.categories?.join(' · ') || (store.isBackendVendor ? 'Dvepo vendor · follow state is a demo' : '')}</small></span><b aria-hidden="true">→</b></Link>) : <p className="hub-empty">You are not following any demo stores yet.</p>}</div>
              <div className="hub-store-list"><h3>Store Subscriptions <span>Separate from following · demo only</span></h3>{subscribedStores.length ? subscribedStores.map((record) => <Link to={`/stores/${record.store.id}`} className="hub-store-row" key={record.storeId}><img src={record.store.isBackendVendor ? getFullImagePath(record.store.logo) : record.store.logo} alt="" /><span><strong>{record.store.name}</strong><small>{record.label} · {record.status}</small></span><b aria-hidden="true">→</b></Link>) : <p className="hub-empty">No sample subscriptions. No payment or entitlements are represented.</p>}</div>
            </div>
          </section>

          <section className="hub-section" id="addresses"><div className="hub-section-heading"><div><span className="hub-section-kicker">Delivery details</span><h2>Address Book</h2></div><button className="hub-primary-button" onClick={() => startEdit(null)}>Add address</button></div>
            {(addressMessage || addressError) && <p className={`hub-form-message ${addressError ? 'error' : ''}`} role={addressError ? 'alert' : 'status'}>{addressError || addressMessage}</p>}
            {editingAddress && <form className="hub-address-form" onSubmit={saveAddress}>
              <h3>{editingAddress === 'new' ? 'Add a sample address' : 'Edit sample address'}</h3>
              <div className="hub-form-grid">
                <label>Address label<input value={addressForm.label} onChange={(event) => setAddressForm({ ...addressForm, label: event.target.value })} placeholder="Home, Work" /></label>
                <label>Recipient name *<input required value={addressForm.recipient} onChange={(event) => setAddressForm({ ...addressForm, recipient: event.target.value })} /></label>
                <label>Phone number *<input required pattern="[0-9 +()-]{7,20}" title="Enter 7 to 20 digits or phone symbols" value={addressForm.phone} onChange={(event) => setAddressForm({ ...addressForm, phone: event.target.value })} /></label>
                <label>County *<input required value={addressForm.county} onChange={(event) => setAddressForm({ ...addressForm, county: event.target.value })} /></label>
                <label>Town *<input required value={addressForm.town} onChange={(event) => setAddressForm({ ...addressForm, town: event.target.value })} /></label>
                <label>Estate / area *<input required value={addressForm.area} onChange={(event) => setAddressForm({ ...addressForm, area: event.target.value })} /></label>
                <label>Building / house number *<input required value={addressForm.building} onChange={(event) => setAddressForm({ ...addressForm, building: event.target.value })} /></label>
                <label className="hub-instructions">Delivery instructions<textarea rows="2" value={addressForm.instructions} onChange={(event) => setAddressForm({ ...addressForm, instructions: event.target.value })} /></label>
              </div>
              <label className="hub-default-check"><input type="checkbox" checked={addressForm.isDefault} onChange={(event) => setAddressForm({ ...addressForm, isDefault: event.target.checked })} /> Set as default demo address</label>
              <div className="hub-form-actions"><button className="hub-primary-button" type="submit">Save locally</button><button className="hub-outline-button" type="button" onClick={() => setEditingAddress(null)}>Cancel</button></div>
            </form>}
            {addresses.length ? <div className="hub-address-grid">{addresses.map((address) => <article className="hub-address-card" key={address.id}><div className="hub-address-heading"><h3>{address.label || 'Delivery address'}</h3>{address.isDefault && <span>Default</span>}</div><p><strong>{address.recipient}</strong> · {address.phone}</p><p>{address.building}, {address.area}, {address.town}, {address.county}</p>{address.instructions && <small>{address.instructions}</small>}<div className="hub-address-actions"><button onClick={() => startEdit(address)}>Edit</button>{!address.isDefault && <button onClick={() => setDefaultAddress(address.id)}>Make default</button>}<button onClick={() => deleteAddress(address)}>Delete</button></div></article>)}</div> : !editingAddress && <p className="hub-empty">No sample addresses yet. Add one for this demo session.</p>}
            <p className="hub-demo-note">Address changes remain in this page state and are not saved to an account.</p>
          </section>

          <section className="hub-section" id="messages"><div className="hub-section-heading"><div><span className="hub-section-kicker">Conversations</span><h2>Messages</h2></div><Link to="/messages">Open inbox <span aria-hidden="true">→</span></Link></div>
            {messagesLoading ? <p className="hub-empty" role="status">Loading messages…</p> : !user ? <p className="hub-empty">Sign in to view your messages.</p> : messagesError ? <p className="hub-form-message error" role="alert">{messagesError}</p> : messageConversations.some((conversation) => isConversationId(conversation.id || conversation._id)) ? <div className="hub-message-list">{messageConversations.filter((conversation) => isConversationId(conversation.id || conversation._id)).map((conversation) => {
              const merchantId = String(conversation.merchantId || '');
              const merchantLabel = `Merchant ${merchantId.slice(-6)}`;
              const conversationId = conversation.id || conversation._id;
              return <Link to={`/messages/${encodeURIComponent(conversationId)}`} className="hub-message-row" key={conversationId}><span className="hub-message-initials">{merchantLabel.slice(-2)}</span><span><strong>{merchantLabel}</strong><small>{conversation.lastMessage?.text || 'Open conversation'}</small></span>{conversation.unreadCount > 0 && <span aria-label={`${conversation.unreadCount} unread messages`}>{conversation.unreadCount}</span>}<b>→</b></Link>;
            })}</div> : <p className="hub-empty">No conversations yet. Conversations with Merchants will appear here.</p>}
          </section>

          <section className="hub-section" id="support"><div className="hub-section-heading"><div><span className="hub-section-kicker">Need a hand?</span><h2>Help &amp; Support</h2></div><span className="rounded-full bg-amber-50 px-2.5 py-1 text-[.65rem] font-bold text-amber-800">Demo conversation</span></div><p className="hub-demo-note">Open a sample support conversation about orders, payments, account access, delivery issues, or complaints. Messages stay in the local demo and are not sent to Dvepo administrators.</p><Link to="/support/admin" className="flex min-h-16 items-center gap-3 rounded-xl border border-orange-200 bg-orange-50 p-3 text-gray-900 no-underline transition hover:border-orange-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-orange-500 text-lg font-bold text-white" aria-hidden="true">?</span><span className="grid min-w-0 flex-1 gap-1"><strong className="text-sm">Message Dvepo Admin</strong><small className="text-xs text-gray-600">Start or continue your sample support conversation</small></span><b className="text-orange-800" aria-hidden="true">→</b></Link></section>

          <section className="hub-section" id="settings"><div className="hub-section-heading"><div><span className="hub-section-kicker">Profile controls</span><h2>Account Settings</h2></div></div><p className="hub-demo-note">The existing authenticated profile, email, password, and logout controls remain available separately.</p><Link to="/account/settings" className="hub-primary-button inline-flex">Open existing account settings</Link><p className="hub-demo-note">Notification preferences are not currently implemented.</p></section>
        </div>
      </div>
    </main>
  );
}
