// Мелкие UI-утилиты: иконки, форматирование, тосты и модальные окна.

const ICONS = {
  wallet: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H18a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7.5Z"/><path d="M3 8h15a2 2 0 0 1 2 2v2h-6a2 2 0 0 0 0 4h6"/>',
  history: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3 4v5h5"/><path d="M12 7.5V12l3 2"/>',
  send: '<path d="m21 3-9.5 18-2.2-7.3L2 11.5 21 3Z"/><path d="m9.3 13.7 4.4-4.4"/>',
  sparkles: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  at: '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a2.5 2.5 0 0 0 5 0v-1A9 9 0 1 0 17 19"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 6.2"/><path d="M20 5v6h-6"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  check: '<path d="m5 13 4 4L19 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  arrowUp: '<path d="M12 20V4M6 10l6-6 6 6"/>',
  arrowDown: '<path d="M12 4v16M6 14l6 6 6-6"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  gift: '<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 13h18M12 9v12"/><path d="M12 9C9 9 7 8 7 6a2 2 0 0 1 4-1 2 2 0 0 1 1 4Zm0 0c3 0 5-1 5-3a2 2 0 0 0-4-1 2 2 0 0 0-1 4Z"/>',
  tag: '<path d="M20 13 13 20a2 2 0 0 1-2.8 0L3 12.8V4h8.8L20 12.2a.6.6 0 0 1 0 .8Z"/><circle cx="7.5" cy="7.5" r="1.2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 17 5-5 4 4 3-3 4 4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
};

export function icon(name, cls = '') {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.info}</svg>`;
}

export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (m) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[m]));

const nf = new Intl.NumberFormat('ru-RU');
export const fmt = (n) => nf.format(Math.trunc(Number(n) || 0));
export const fmtDate = (value) => {
  if (!value) return '—';
  const d = new Date(String(value).includes('Z') || String(value).includes('+') ? value : `${value}Z`);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
};
export function ago(value) {
  const d = new Date(String(value || '').includes('Z') || String(value || '').includes('+') ? value : `${value}Z`);
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (!Number.isFinite(s) || s < 0) return '—';
  if (s < 60) return 'только что';
  if (s < 3600) return `${Math.floor(s / 60)} мин назад`;
  if (s < 86400) return `${Math.floor(s / 3600)} ч назад`;
  return `${Math.floor(s / 86400)} дн назад`;
}
export const initial = (name) => (String(name || '?').trim()[0] || '?').toUpperCase();
export const ceilFee = (amount, bps) => Math.max(1, Math.ceil((Number(amount) * bps) / 10000));
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function toast(message, type = '') {
  const root = document.getElementById('toast-root');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  root.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(6px)';
    setTimeout(() => el.remove(), 220);
  }, 3200);
}

export function openModal({ title, body = '', actions = [], onOpen }) {
  return new Promise((resolve) => {
    const root = document.getElementById('modal-root');
    const wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="modal-head"><h3>${esc(title)}</h3>
          <button class="icon-btn" data-close aria-label="Закрыть">${icon('close')}</button></div>
        <div class="modal-body">${body}</div>
        <div class="modal-foot">
          ${actions.map((a, i) => `<button class="btn ${a.kind || ''}" data-action="${i}">${esc(a.label)}</button>`).join('')}
        </div>
      </div>`;
    const close = (value) => { wrap.remove(); resolve(value); };
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap || e.target.closest('[data-close]')) close(null);
      const btn = e.target.closest('[data-action]');
      if (btn) {
        const action = actions[Number(btn.dataset.action)];
        const value = typeof action?.value === 'function' ? action.value(wrap.querySelector('.modal')) : action?.value;
        close(value ?? null);
      }
    });
    const onKey = (e) => { if (e.key === 'Escape') { close(null); document.removeEventListener('keydown', onKey); } };
    document.addEventListener('keydown', onKey);
    root.appendChild(wrap);
    onOpen?.(wrap.querySelector('.modal'));
  });
}

export function confirmDialog({ title = 'Подтверждение', message, okLabel = 'Подтвердить', danger = false }) {
  return openModal({
    title,
    body: `<p class="muted" style="margin:4px 0 14px">${message}</p>`,
    actions: [
      { label: 'Отмена', value: false, kind: 'btn-ghost' },
      { label: okLabel, value: true, kind: danger ? 'btn-danger' : 'btn-primary' },
    ],
  });
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast('Скопировано', 'ok');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    toast('Скопировано', 'ok');
  }
}
