// Единственная точка входа в бэкенд. Сейчас: демо (localStorage).
// Для реального API: ?api=real в URL или gb:mode=real в localStorage.
// Контракт полностью повторяет /api/soc — старый бэкенд можно поднять как есть.

import { mockRequest, resetState } from './mock-store.js';

const MODE_KEY = 'gb:mode';
const API_BASE = '/api/soc';

export function isRealMode() {
  return new URLSearchParams(location.search).get('api') === 'real' || localStorage.getItem(MODE_KEY) === 'real';
}
export function setMode(mode) {
  localStorage.setItem(MODE_KEY, mode === 'real' ? 'real' : 'demo');
}
export function resetDemo() { resetState(); }

async function realRequest(path, method = 'GET', body = null) {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('gs_token');
  if (token) headers.Authorization = `Bearer ${token}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  let response;
  try {
    response = await fetch(API_BASE + path, {
      method, headers, signal: controller.signal,
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } finally {
    clearTimeout(timer);
  }
  if (!response.ok) {
    const text = await response.text();
    let message = text;
    try { message = JSON.parse(text).detail || text; } catch { /* plain text */ }
    throw Object.assign(new Error(message), { status: response.status });
  }
  return response.json();
}

export async function request(path, method = 'GET', body = null) {
  return isRealMode() ? realRequest(path, method, body) : mockRequest(path, method, body || {});
}

export const api = {
  me: () => request('/me'),
  wallet: () => request('/wallet'),
  walletTx: () => request('/wallet/tx'),
  soulTx: () => request('/soul/tx'),
  economy: () => request('/economy/state'),
  claimDaily: () => request('/wallet/claim_daily', 'POST'),
  transferSoul: (body) => request('/soul/transfer', 'POST', body),
  nftCatalog: () => request('/nft/catalog'),
  nftMy: () => request('/nft/my'),
  nftListings: () => request('/nft/listings'),
  mintNft: (body) => request('/nft/mint', 'POST', body),
  listNft: (body) => request('/nft/list', 'POST', body),
  unlistNft: (nftId) => request('/nft/unlist', 'POST', { nft_id: nftId }),
  buyNft: (nftId) => request(`/nft/buy/${nftId}`, 'POST'),
  transferNft: (body) => request('/nft/transfer', 'POST', body),
  invoices: () => request('/invoice/my'),
  invoiceInfo: (code) => request(`/invoice/info/${encodeURIComponent(code)}`),
  createInvoice: (body) => request('/invoice/create', 'POST', body),
  payInvoice: (code) => request('/invoice/pay', 'POST', { code }),
  cancelInvoice: (code) => request('/invoice/cancel', 'POST', { code }),
  extendInvoice: (code) => request('/invoice/extend', 'POST', { code }),
  usernames: () => request('/username/my'),
  createUsername: (username) => request('/username/create', 'POST', { username }),
  setPrimaryUsername: (username) => request('/username/set_primary', 'POST', { username }),
  listUsername: (body) => request('/username/list', 'POST', body),
};
