import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import API from '../../api/api';
import { referralDestination } from './referralDestination';
import { isReferralCode, storePendingReferral } from '../../services/affiliateAttributionService';

const CLICK_TOKEN_KEY = 'dvepo:affiliate-click-token';
const CLICK_TOKEN_MAX_AGE_MS = 30 * 60 * 1000;

function getClickToken() {
  try {
    const storage = window.sessionStorage;
    const current = JSON.parse(storage.getItem(CLICK_TOKEN_KEY) || 'null');
    if (current?.token && Number.isFinite(current.createdAt) && Date.now() - current.createdAt < CLICK_TOKEN_MAX_AGE_MS) return current.token;
    const bytes = new Uint8Array(24);
    window.crypto.getRandomValues(bytes);
    const token = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
    storage.setItem(CLICK_TOKEN_KEY, JSON.stringify({ token, createdAt: Date.now() }));
    return token;
  } catch {
    return null;
  }
}

export default function ReferralRedirect() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (!isReferralCode(code)) {
      setError('This referral link is invalid.');
      return () => { active = false; };
    }

    const token = getClickToken();
    API.get(`/api/affiliate/referrals/${encodeURIComponent(code)}`, {
      withCredentials: false,
      ...(token ? { headers: { 'X-Referral-Visitor-Token': token } } : {}),
    })
      .then(({ data }) => {
        if (!active) return;
        try {
          const destination = referralDestination(data?.productId, code);
          storePendingReferral(code, data.productId);
          navigate(destination, { replace: true });
        } catch {
          setError('This product is no longer available.');
        }
      })
      .catch((requestError) => {
        if (!active) return;
        if (requestError?.response?.status === 404 || requestError?.response?.status === 400) {
          setError('This referral link is invalid or is no longer eligible.');
        } else if (!requestError?.response) {
          setError('We could not reach the referral service. Please try again.');
        } else {
          setError('We could not open this referral right now. Please try again.');
        }
      });
    return () => { active = false; };
  }, [code, navigate]);

  return <main className="grid min-h-[50vh] place-items-center px-4 text-center">
    {error ? <p role="alert" className="max-w-md text-red-700">{error}</p> : <p role="status" className="text-gray-600">Finding your product…</p>}
  </main>;
}
