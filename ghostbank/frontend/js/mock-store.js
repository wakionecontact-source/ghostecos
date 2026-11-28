// Демо-источник данных. Повторяет контракт /api/soc старого бэкенда, чтобы позже
// переключиться на реальный API, не переписывая вьюхи.
// Все изменения сохраняются в localStorage.

import { FEES, SEASON_CAP } from './constants.js';
import { sleep } from './utils.js';

const KEY = 'ghostbank:demo:v1';
const DAY = 86400000;
const nowIso = (offsetMs = 0) => new Date(Date.now() + offsetMs).toISOString();
const code = () => Array.from({ length: 3 }, () =>
  Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('')).join('-');

function initialState() {
  const users = {
    ghost: { id: 1, username: 'ghost', display_name: 'Ghost', is_official: true },
    luna: { id: 2, username: 'luna', display_name: 'Luna' },
    neon_wolf: { id: 3, username: 'neon_wolf', display_name: 'Neon Wolf' },
    testuser: { id: 4, username: 'testuser', display_name: 'tester' },
  };
  const nfts = [
    { id: 1, slug: 'ghost genesis', name: 'Ghost Genesis', rarity: 'legend', glyph: '👻', creator: '@ghostecos', creator_id: 0, owner_id: 1, listed: false, price_soul: 0, currency: 'soul', edition: '1 / 10' },
    { id: 2, slug: 'soul flare', name: 'Soul Flare', rarity: 'rare', glyph: '🔥', creator: '@ghostecos', creator_id: 0, owner_id: 1, listed: true, price_soul: 240, currency: 'soul', edition: '3 / 25' },
    { id: 3, slug: 'neon mask', name: 'Neon Mask', rarity: 'rare', glyph: '🎭', creator: '@luna', creator_id: 2, owner_id: 2, listed: true, price_soul: 180, currency: 'soul', edition: '2 / 50' },
    { id: 4, slug: 'dream shard', name: 'Dream Shard', rarity: 'common', glyph: '💎', creator: '@ghostecos', creator_id: 0, owner_id: 0, listed: true, price_soul: 95, currency: 'soul', edition: '12 / 100' },
    { id: 5, slug: 'night cat', name: 'Night Cat', rarity: 'common', glyph: '🐈', creator: '@neon_wolf', creator_id: 3, owner_id: 3, listed: true, price_soul: 60, currency: 'soul', edition: '8 / 100' },
    { id: 6, slug: 'golden key', name: 'Golden Key', rarity: 'legend', glyph: '🗝️', creator: '@ghostecos', creator_id: 0, owner_id: 0, listed: true, price_soul: 640, currency: 'soul', edition: '1 / 5' },
    { id: 7, slug: 'pixel ghost', name: 'Pixel Ghost', rarity: 'common', glyph: '👾', creator: '@testuser', creator_id: 4, owner_id: 1, listed: false, price_soul: 0, currency: 'soul', edition: '44 / 100' },
    { id: 8, slug: 'aurora orb', name: 'Aurora Orb', rarity: 'rare', glyph: '🔮', creator: '@luna', creator_id: 2, owner_id: 2, listed: true, price_soul: 315, currency: 'soul', edition: '4 / 25' },
  ];
  const tx = [
    { id: 12, currency: 'soul', delta: -24, source: 'transfer_out', counter: 'luna', note: 'за шар', created_at: nowIso(-2 * 3600000) },
    { id: 11, currency: 'gost', delta: 10, source: 'daily', counter: null, note: '', created_at: nowIso(-5 * 3600000) },
    { id: 10, currency: 'soul', delta: 240, source: 'nft_sell', counter: '@luna', note: 'Soul Flare', created_at: nowIso(-DAY) },
    { id: 9, currency: 'gost', delta: -100, source: 'invoice_create', counter: null, note: '', created_at: nowIso(-2 * DAY) },
    { id: 8, currency: 'soul', delta: 5, source: 'react', counter: 'neon_wolf', note: 'лайк поста', created_at: nowIso(-2 * DAY) },
    { id: 7, currency: 'gost', delta: 25, source: 'post', counter: null, note: '', created_at: nowIso(-3 * DAY) },
    { id: 6, currency: 'soul', delta: 30, source: 'refin', counter: null, note: '', created_at: nowIso(-4 * DAY) },
    { id: 5, currency: 'gost', delta: 100, source: 'register', counter: null, note: '', created_at: nowIso(-4 * DAY) },
    { id: 4, currency: 'gost', delta: 45, source: 'follow', counter: null, note: '', created_at: nowIso(-5 * DAY) },
    { id: 3, currency: 'gost', delta: 200, source: 'refout', counter: 'testuser', note: '', created_at: nowIso(-6 * DAY) },
    { id: 2, currency: 'soul', delta: 85, source: 'transfer_in', counter: 'luna', note: 'спасибо!', created_at: nowIso(-8 * DAY) },
    { id: 1, currency: 'gost', delta: 50, source: 'nft_mint', counter: null, note: '', created_at: nowIso(-10 * DAY) },
  ];
  return {
    user: users.ghost,
    users,
    wallet: { gost: 1250, soul: 84, prem: 3 },
    economy: { season_id: 1, cap: SEASON_CAP, system_balance: 67432, burned_total: 1580, is_active: true },
    tx,
    nfts,
    invoices: [
      { id: 3, code: 'K7QP-4M2X-9TRD', amount_soul: 50, note: 'за кофе', paid_count: 0, total_received: 0, created_at: nowIso(-DAY), expires_at: nowIso(6 * DAY), cancelled: false },
      { id: 2, code: 'A2WD-8H5N-6VFK', amount_soul: 120, note: 'дизайн', paid_count: 1, total_received: 120, created_at: nowIso(-5 * DAY), expires_at: nowIso(2 * DAY), cancelled: false },
      { id: 1, code: 'Z9LM-3B7T-1QCA', amount_soul: 40, note: '', paid_count: 0, total_received: 0, created_at: nowIso(-20 * DAY), expires_at: nowIso(-13 * DAY), cancelled: true },
    ],
    usernames: [
      { id: 1, username: 'ghost', is_primary: true, price_soul: 0 },
      { id: 2, username: 'ghost_art', is_primary: false, price_soul: 450 },
    ],
    lastDaily: nowIso(-5 * 3600000).slice(0, 10),
  };
}

let state = null;

export function loadState() {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? JSON.parse(raw) : initialState();
  } catch {
    state = initialState();
  }
  return state;
}
function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
export function resetState() { state = initialState(); save(); return state; }

function nextTxId() { return Math.max(0, ...state.tx.map((t) => t.id)) + 1; }
function addTx(currency, delta, source, { counter = null, note = '', createdAt } = {}) {
  state.tx.unshift({
    id: nextTxId(), currency, delta, source, counter, note,
    created_at: createdAt || nowIso(),
  });
}
function balance(currency) { return state.wallet[currency] || 0; }
function requireUser(username) {
  const u = state.users[String(username || '').toLowerCase().replace(/^@/, '')];
  if (!u) throw Object.assign(new Error('Пользователь не найден'), { status: 404 });
  return u;
}
function rate() {
  const { system_balance, cap } = state.economy;
  return system_balance > 0 ? Math.max(100, Math.round(100 * cap / system_balance)) : -1;
}
function economyState() {
  return {
    ...state.economy,
    soul_rate_gost: rate(),
    rate_paused: rate() === -1,
    transfer_fee_bps: FEES.transferBps,
    market_fee_bps: FEES.marketBps,
    nft_transfer_fee_soul: FEES.nftTransferSoul,
  };
}
function nftCard(n) { return { ...n }; }
function invoiceView(i) {
  return { ...i, seconds_left: Math.floor((new Date(i.expires_at).getTime() - Date.now()) / 1000) };
}

// ── Маршруты демо-API ────────────────────────────────────────────────
export async function mockRequest(path, method = 'GET', body = {}) {
  await sleep(90 + Math.random() * 90);
  const s = loadState();
  const p = String(path).replace(/^\/+/, '');

  if (method === 'GET') {
    if (p === 'me') return { ...s.user };
    if (p === 'wallet') return { ...s.wallet };
    if (p === 'wallet/tx') return { tx: s.tx.map((t) => ({ ...t })) };
    if (p === 'soul/tx') return { tx: s.tx.filter((t) => t.currency === 'soul').map((t) => ({ ...t })) };
    if (p === 'economy/state') return economyState();
    if (p === 'nft/catalog') return { catalog: s.nfts.map(nftCard) };
    if (p === 'nft/my') return { nfts: s.nfts.filter((n) => n.owner_id === s.user.id).map(nftCard) };
    if (p.startsWith('nft/listings')) return {
      listings: s.nfts.filter((n) => n.listed).map(nftCard),
      has_more: false,
    };
    if (p === 'invoice/my') return { invoices: s.invoices.map(invoiceView) };
    if (p.startsWith('invoice/info/')) {
      const wanted = decodeURIComponent(p.slice('invoice/info/'.length)).toUpperCase();
      const inv = s.invoices.find((i) => i.code === wanted);
      if (!inv) throw Object.assign(new Error('Инвойс не найден'), { status: 404 });
      return invoiceView(inv);
    }
    if (p === 'username/my') return { usernames: s.usernames.map((u) => ({ ...u })) };
    if (p === 'ref/me') return {_ref: 'ok', invited: 1, code: 'GHOST-84' };
  }

  if (method === 'POST') {
    if (p === 'wallet/claim_daily') {
      const today = new Date().toISOString().slice(0, 10);
      if (s.lastDaily === today) return { credited: 0, new_balance: balance('gost'), reason: 'too_soon' };
      s.lastDaily = today;
      s.wallet.gost += 10;
      addTx('gost', 10, 'daily');
      save();
      return { credited: 10, new_balance: s.wallet.gost, reason: 'ok' };
    }

    if (p === 'soul/transfer') {
      const to = requireUser(body.to_username);
      const amount = Math.trunc(Number(body.amount));
      if (!Number.isFinite(amount) || amount <= 0) throw new Error('Некорректная сумма');
      if (to.id === s.user.id) throw new Error('Нельзя переводить самому себе');
      const fee = Math.max(1, Math.ceil(amount * FEES.transferBps / 10000));
      const total = amount + fee;
      if (balance('soul') < total) throw new Error(`Недостаточно Soul: нужно ${total}, есть ${balance('soul')}`);
      s.wallet.soul -= total;
      addTx('soul', -total, 'transfer_out', { counter: to.username, note: body.note || '' });
      addTx('soul', amount, 'transfer_in', { counter: s.user.username, note: body.note || '' });
      s.economy.system_balance += fee;
      save();
      return { status: 'ok', fee, total_debit: total, balance: s.wallet.soul };
    }

    if (p === 'invoice/create') {
      const amount = Math.trunc(Number(body.amount_soul));
      if (!Number.isFinite(amount) || amount <= 0) throw new Error('Некорректная сумма инвойса');
      if (balance('gost') < FEES.invoiceCreateGost) throw new Error(`Нужно ${FEES.invoiceCreateGost} Gost для создания инвойса`);
      s.wallet.gost -= FEES.invoiceCreateGost;
      addTx('gost', -FEES.invoiceCreateGost, 'invoice_create');
      const inv = {
        id: Math.max(0, ...s.invoices.map((i) => i.id)) + 1,
        code: code(), amount_soul: amount, note: (body.note || '').slice(0, 200),
        paid_count: 0, total_received: 0,
        created_at: nowIso(), expires_at: nowIso(7 * DAY), cancelled: false,
      };
      s.invoices.unshift(inv);
      save();
      return invoiceView(inv);
    }

    if (p === 'invoice/pay') {
      const inv = s.invoices.find((i) => i.code === String(body.code || '').toUpperCase());
      if (!inv) throw Object.assign(new Error('Инвойс не найден'), { status: 404 });
      if (inv.cancelled) throw new Error('Инвойс отменён');
      if (new Date(inv.expires_at).getTime() < Date.now()) throw new Error('Срок инвойса истёк');
      const fee = Math.max(1, Math.ceil(inv.amount_soul * FEES.invoiceBps / 10000));
      const total = inv.amount_soul + fee;
      if (balance('soul') < total) throw new Error(`Недостаточно Soul: нужно ${total}`);
      s.wallet.soul -= total;
      addTx('soul', -total, 'invoice_pay', { note: inv.code });
      s.economy.system_balance += fee;
      inv.paid_count += 1;
      inv.total_received += inv.amount_soul;
      save();
      return { status: 'ok', fee, paid_count: inv.paid_count };
    }

    if (p === 'invoice/cancel') {
      const inv = s.invoices.find((i) => i.code === body.code);
      if (!inv) throw new Error('Инвойс не найден');
      inv.cancelled = true;
      save();
      return { status: 'ok' };
    }

    if (p === 'invoice/extend') {
      const inv = s.invoices.find((i) => i.code === body.code);
      if (!inv) throw new Error('Инвойс не найден');
      if (balance('gost') < FEES.invoiceExtendGost) throw new Error(`Нужно ${FEES.invoiceExtendGost} Gost`);
      s.wallet.gost -= FEES.invoiceExtendGost;
      inv.expires_at = nowIso(7 * DAY);
      addTx('gost', -FEES.invoiceExtendGost, 'invoice_extend', { note: inv.code });
      save();
      return { status: 'ok', expires_at: inv.expires_at };
    }

    if (p === 'nft/mint') {
      const name = String(body.name || '').trim();
      if (!name || name.length > 60) throw new Error('Название: 1–60 символов');
      const supply = Math.max(1, Math.min(100, Math.trunc(Number(body.supply) || 1)));
      const cost = 50 + supply * 2;
      if (balance('gost') < cost) throw new Error(`Нужно ${cost} Gost для минта`);
      s.wallet.gost -= cost;
      addTx('gost', -cost, 'nft_mint', { note: name });
      const nft = {
        id: Math.max(0, ...s.nfts.map((n) => n.id)) + 1,
        slug: String(body.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-')).slice(0, 32),
        name, rarity: 'common', glyph: body.glyph || '✨',
        creator: '@' + s.user.username, creator_id: s.user.id, owner_id: s.user.id,
        listed: false, price_soul: 0, currency: 'soul', edition: `1 / ${supply}`,
      };
      s.nfts.push(nft);
      save();
      return nftCard(nft);
    }

    if (p === 'nft/list') {
      const nft = s.nfts.find((n) => n.id === Number(body.nft_id));
      if (!nft) throw new Error('NFT не найден');
      if (nft.owner_id !== s.user.id) throw new Error('Вы не владеете этим NFT');
      const price = Math.trunc(Number(body.price_soul));
      if (!Number.isFinite(price) || price <= 0) throw new Error('Некорректная цена');
      nft.listed = true;
      nft.price_soul = price;
      save();
      return { status: 'ok' };
    }

    if (p.startsWith('nft/unlist')) {
      const id = Number(p.split('/').pop() || body.nft_id);
      const nft = s.nfts.find((n) => n.id === id);
      if (!nft) throw new Error('NFT не найден');
      nft.listed = false;
      save();
      return { status: 'ok' };
    }

    if (p.startsWith('nft/buy')) {
      const id = Number(p.split('/').pop() || body.nft_id);
      const nft = s.nfts.find((n) => n.id === id);
      if (!nft || !nft.listed) throw new Error('Лот не найден');
      if (nft.owner_id === s.user.id) throw new Error('Нельзя купить свой NFT');
      const fee = Math.max(1, Math.ceil(nft.price_soul * FEES.marketBps / 10000));
      if (balance('soul') < nft.price_soul + fee) throw new Error('Недостаточно Soul');
      s.wallet.soul -= nft.price_soul + fee;
      addTx('soul', -(nft.price_soul + fee), 'nft_buy', { note: nft.name });
      if (nft.owner_id === 0) {
        s.economy.system_balance -= nft.price_soul;
        s.economy.burned_total += nft.price_soul;
      } else {
        addTx('soul', nft.price_soul, 'nft_sell', { note: nft.name });
      }
      s.economy.system_balance += fee;
      nft.owner_id = s.user.id;
      nft.listed = false;
      save();
      return { status: 'ok', fee };
    }

    if (p === 'nft/transfer') {
      const to = requireUser(body.to_username);
      const nft = s.nfts.find((n) => n.id === Number(body.nft_id));
      if (!nft || nft.owner_id !== s.user.id) throw new Error('Вы не владеете этим NFT');
      if (balance('soul') < FEES.nftTransferSoul) throw new Error('Нужно 1 Soul');
      s.wallet.soul -= FEES.nftTransferSoul;
      nft.owner_id = to.id;
      nft.listed = false;
      addTx('soul', -FEES.nftTransferSoul, 'nft_transfer', { counter: to.username, note: nft.name });
      s.economy.system_balance += FEES.nftTransferSoul;
      save();
      return { status: 'ok' };
    }

    if (p === 'username/create') {
      const username = String(body.username || '').toLowerCase().replace(/^@/, '');
      if (!/^[a-z0-9_]{3,20}$/.test(username)) throw new Error('Юзернейм: 3–20 символов, a-z, 0-9, _');
      if (s.usernames.length >= 3) throw new Error('Лимит: 3 юзернейма на аккаунт');
      if (s.usernames.some((u) => u.username === username) || s.users[username]) throw new Error('Юзернейм занят');
      if (balance('soul') < FEES.usernameCreateSoul) throw new Error(`Нужно ${FEES.usernameCreateSoul} Soul`);
      s.wallet.soul -= FEES.usernameCreateSoul;
      addTx('soul', -FEES.usernameCreateSoul, 'username_create', { note: '@' + username });
      s.usernames.push({ id: Math.max(0, ...s.usernames.map((u) => u.id)) + 1, username, is_primary: false, price_soul: 0 });
      s.users[username] = { id: s.user.id, username, display_name: s.user.display_name };
      save();
      return { status: 'ok', username };
    }

    if (p === 'username/set_primary') {
      const u = s.usernames.find((x) => x.username === body.username);
      if (!u) throw new Error('Юзернейм не найден');
      s.usernames.forEach((x) => { x.is_primary = x.username === body.username; });
      s.user.username = body.username;
      save();
      return { status: 'ok' };
    }

    if (p === 'username/list') {
      const u = s.usernames.find((x) => x.username === body.username);
      if (!u) throw new Error('Юзернейм не найден');
      u.price_soul = Number(body.price_soul) || 0;
      save();
      return { status: 'ok' };
    }
  }

  throw Object.assign(new Error(`Неизвестный метод: ${method} ${p}`), { status: 404 });
}
