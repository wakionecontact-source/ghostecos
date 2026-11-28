import { NAV, PAGE_META } from './constants.js';
import { api, isRealMode, resetDemo } from './api.js';
import { esc, fmt, icon, initial, toast } from './utils.js';
import { renderWallet } from './views/wallet.js';
import { renderHistory } from './views/history.js';
import { renderTransfer } from './views/transfer.js';
import { renderNft } from './views/nft.js';
import { renderInvoices } from './views/invoices.js';
import { renderUsernames } from './views/usernames.js';

const views = {
  wallet: renderWallet,
  history: renderHistory,
  transfer: renderTransfer,
  nft: renderNft,
  invoices: renderInvoices,
  usernames: renderUsernames,
};

const viewEl = document.getElementById('view');
let current = 'wallet';

function routeFromHash() {
  const route = location.hash.replace(/^#\/?/, '').split('?')[0];
  return views[route] ? route : 'wallet';
}

function renderNav() {
  const html = NAV.map((item) => `
    <button class="nav-item ${item.route === current ? 'active' : ''}" data-route="${item.route}" type="button">
      ${icon(item.icon)}<span>${esc(item.label)}</span>
    </button>`).join('');
  document.getElementById('side-nav').innerHTML = html;
  document.getElementById('bottom-nav').innerHTML = html;
}

function renderMode() {
  const real = isRealMode();
  document.getElementById('mode-dot').classList.toggle('real', real);
  document.getElementById('mode-title').textContent = real ? 'Реальный API' : 'Демо-режим';
  document.getElementById('mode-hint').textContent = real ? '/api/soc' : 'данные в этом браузере';
}

export async function refreshHeader() {
  try {
    const [wallet, me] = await Promise.all([api.wallet(), api.me()]);
    document.querySelector('#top-balance b').textContent = fmt(wallet.soul ?? 0);
    document.getElementById('avatar-btn').textContent = initial(me.display_name || me.username || 'Г');
  } catch { /* заголовок не критичен */ }
}

export function navigate(route) {
  if (!views[route]) return;
  if (routeFromHash() === route) renderRoute();
  else location.hash = `#/${route}`;
}

async function renderRoute() {
  current = routeFromHash();
  const meta = PAGE_META[current];
  document.getElementById('page-title').textContent = meta.title;
  document.getElementById('page-kicker').textContent = meta.kicker;
  document.title = `${meta.title} — GhostPay`;
  renderNav();
  document.body.classList.remove('nav-open');
  document.getElementById('scrim').hidden = true;
  window.scrollTo({ top: 0, behavior: 'instant' });
  await views[current](viewEl, { navigate, refreshHeader });
  await refreshHeader();
}

document.addEventListener('click', (e) => {
  const navBtn = e.target.closest('[data-route]');
  if (navBtn) { navigate(navBtn.dataset.route); return; }
  if (e.target.closest('#menu-btn')) {
    document.body.classList.add('nav-open');
    document.getElementById('scrim').hidden = false;
  }
  if (e.target.closest('#scrim')) {
    document.body.classList.remove('nav-open');
    document.getElementById('scrim').hidden = true;
  }
  if (e.target.closest('#refresh-btn')) { renderRoute(); toast('Обновлено', 'ok'); }
  if (e.target.closest('#avatar-btn')) navigate('usernames');
  if (e.target.closest('#reset-demo')) {
    resetDemo();
    renderRoute();
    toast('Демо-данные восстановлены', 'ok');
  }
});

window.addEventListener('hashchange', renderRoute);
renderMode();
renderRoute();
