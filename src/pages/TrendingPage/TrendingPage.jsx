import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Stories from '../../components/stories/Stories';
import { getMockTrendingData } from '../../services/mockTrendingService';
import './TrendingPage.css';

const TABS = [/* 'Products', */ 'Merchants', /* 'Promotions', */ 'Stories'];
const CATEGORIES = ['All', 'Home', 'Electronics', 'Style'];

export default function TrendingPage() {
  const [data] = useState(getMockTrendingData);
  const [tab, setTab] = useState('Stories');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('popularity');

  const products = useMemo(() => data.products
    .filter((product) => category === 'All' || product.category === category)
    .sort((a, b) => sort === 'price' ? a.price - b.price : sort === 'newest' ? new Date(b.createdAt) - new Date(a.createdAt) : b.popularity - a.popularity), [data.products, category, sort]);
  const merchants = data.merchants.filter((merchant) => category === 'All' || merchant.category === category);
  const promotions = data.promotions.filter((promotion) => category === 'All' || promotion.category === category);

  return (
    <main className="mx-auto min-h-[70vh] w-full max-w-screen-2xl px-3 py-5 sm:px-5 sm:py-8 lg:px-8">
      <header className="trending-hero"><div><p className="mb-1 text-xs font-bold uppercase tracking-wider text-orange-700">Discovery</p><h1>Trending on Dvepo</h1><p>Explore what’s catching attention in our sample marketplace.</p></div><span className="trending-demo-badge">Demo data · sample rankings</span></header>
      <nav className="trending-tabs" aria-label="Trending categories">
        {TABS.map((item) => <button key={item} className={tab === item ? 'active' : ''} onClick={() => setTab(item)} aria-pressed={tab === item}>{item}</button>)}
      </nav>

      {tab !== 'Stories' && <div className="trending-controls">
        <div className="trending-categories" aria-label="Filter by category">{CATEGORIES.map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)} aria-pressed={category === item}>{item}</button>)}</div>
        {tab === 'Products' && <label className="trending-sort">Sort by <select value={sort} onChange={(event) => setSort(event.target.value)}><option value="popularity">Popularity (demo)</option><option value="newest">Newest (demo)</option><option value="price">Price: low to high</option></select></label>}
      </div>}

      {/* Temporarily disabled trending products display. */}
      {/* {tab === 'Products' && <>
        <p className="trending-caption">Popularity scores and ranks below are illustrative sample data.</p>
        {products.length ? <div className="trending-product-grid">{products.map((product) => <article className="trending-product-card" key={product.id}>
          <div className="trending-product-image"><img src={product.image} alt={product.name} /><span>#{product.rank} trending</span></div>
          <div className="trending-product-copy"><span className="trending-category-label">{product.category} · {product.merchant}</span><h2>{product.name}</h2><div className="trending-product-bottom"><strong>KSh {product.price.toLocaleString()}</strong><span aria-label={`${product.popularity} sample popularity points`}>↗ {product.popularity}</span></div></div>
        </article>)}</div> : <p className="trending-empty">No sample products in this category.</p>}
        <p className="trending-catalog-link"><Link to="/products">Visit the customer catalog</Link></p>
      </>} */}

      {tab === 'Merchants' && <div className="trending-merchant-grid">{merchants.length ? merchants.map((merchant, index) => <article className="trending-merchant-card" key={merchant.id}>
        <span className="trending-merchant-avatar" style={{ backgroundColor: merchant.color }}>{merchant.initials}</span><span className="trending-rank">#{index + 1} sample pick</span><h2>{merchant.name}</h2><span className="trending-category-label">{merchant.category}</span><p>{merchant.description}</p><strong>{merchant.score} sample points</strong><Link to={`/stores/${merchant.storeId}`} className="mt-3 inline-block text-sm font-semibold text-amber-800 hover:underline">View demo store →</Link>
      </article>) : <p className="trending-empty">No sample merchants in this category.</p>}</div>}

      {/* Temporarily disabled promotions display. */}
      {/* {tab === 'Promotions' && <div className="trending-promotion-grid">{promotions.length ? promotions.map((promotion) => <article className="trending-promotion-card" key={promotion.id}><span className="trending-category-label">{promotion.category} · sample offer</span><h2>{promotion.title}</h2><p>{promotion.detail}</p><code>{promotion.code}</code><small>Example only · no discount is applied</small></article>) : <p className="trending-empty">No sample promotions in this category.</p>}</div>} */}

      {tab === 'Stories' && <><p className="trending-caption">Recent Stories shared by active merchants.</p><Stories /></>}
    </main>
  );
}
