import { esc, icon, fmtDate } from '../utils.js';
import { TX_LABELS } from '../constants.js';

export function loading(text = 'Загружаем данные…') {
  return `<div class="stack">
    <div class="skeleton" style="height:140px"></div>
    <div class="grid grid-3">${Array.from({ length: 3 }, () => '<div class="skeleton" style="height:132px"></div>').join('')}</div>
    <p class="muted tiny center">${esc(text)}</p>
  </div>`;
}

export function empty(title, text, iconName = 'info') {
  return `<div class="empty"><div class="empty-icon">${icon(iconName)}</div><b>${esc(title)}</b>${esc(text)}</div>`;
}

export function pageHead(title, subtitle, actions = '') {
  return `<div class="page-head">
    <div><h1>${esc(title)}</h1><p>${esc(subtitle)}</p></div>
    ${actions ? `<div class="head-actions">${actions}</div>` : ''}
  </div>`;
}

export function sectionHead(title, action = '') {
  return `<div class="section-head"><h2>${esc(title)}</h2>${action}</div>`;
}

export function txRow(t) {
  const positive = t.delta > 0;
  const amount = `${positive ? '+' : '−'}${fmtMath(t.delta)}`;
  const label = TX_LABELS[t.source] || t.source || 'Операция';
  const counter = t.counter ? (String(t.counter).startsWith('@') ? t.counter : '@' + t.counter) : '';
  return `<div class="list-row">
    <div class="list-icon ${positive ? 'in' : 'out'}">${icon(positive ? 'arrowDown' : 'arrowUp')}</div>
    <div class="list-main">
      <div class="list-title">${esc(label)}</div>
      <div class="list-sub">${esc(counter ? counter + ' · ' : '')}${esc(t.note || '')} ${esc(t.note || counter) ? '· ' : ''}${esc(fmtDate(t.created_at))}</div>
    </div>
    <div class="list-amount ${positive ? 'pos' : 'neg'}">${esc(amount)} <span class="tiny">${esc(t.currency.toUpperCase())}</span>
      <small>${esc(t.currency === 'soul' ? 'Soul' : t.currency === 'gost' ? 'Gost' : 'Prem')}</small>
    </div>
  </div>`;
}

function fmtMath(n) { return new Intl.NumberFormat('ru-RU').format(Math.abs(Number(n) || 0)); }

export function badge(text, tone = '') {
  return `<span class="rarity ${tone}">${esc(text)}</span>`;
}

// Делегирование кликов внутри вьюхи.
export function bind(root, handler) {
  root.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target || !root.contains(target)) return;
    event.preventDefault();
    handler(target.dataset.action, target, event);
  });
}
