import { api } from '../api.js';
import { FEES } from '../constants.js';
import { ceilFee, esc, fmt, icon, toast, confirmDialog } from '../utils.js';
import { loading, pageHead } from './shared.js';

export async function renderTransfer(container, ctx) {
  container.innerHTML = loading();
  try {
    const [wallet, economy] = await Promise.all([api.wallet(), api.economy()]);
    container.innerHTML = `
      ${pageHead('Переводы', '')}
      <div class="grid grid-main">
        <div class="card card-pad">
          <form id="transfer-form" autocomplete="off">
            <div class="field">
              <label for="to">Кому</label>
              <input class="input" id="to" name="to" placeholder="@username" required>
              <span class="hint">Юзернейм без @ тоже подойдёт. В демо доступны: luna, neon_wolf, testuser.</span>
            </div>
            <div class="field">
              <label for="amount">Сумма, Soul</label>
              <input class="input" id="amount" name="amount" type="number" min="1" step="1" placeholder="0" required>
            </div>
            <div class="field">
              <label for="note">Сообщение (необязательно)</label>
              <input class="input" id="note" name="note" maxlength="200" placeholder="За что перевод">
            </div>
            <div class="fee-box" id="fee-box" style="margin-bottom:18px">
              Комиссия <b>${FEES.transferBps / 100}%</b> · списание с баланса: <b id="total">—</b>
            </div>
            <button class="btn btn-primary btn-block" type="submit">${icon('send')} Отправить перевод</button>
          </form>
        </div>
        <div class="stack">
          <div class="card card-pad">
            <div class="cur-top"><span class="coin coin-soul">S</span>
              <div><div class="cur-name">Ваш баланс</div><div class="cur-sub">доступно к переводу</div></div></div>
            <div class="cur-value">${fmt(wallet.soul ?? 0)} <span style="font-size:14px;color:var(--muted)">Soul</span></div>
            <div class="cur-foot">≈ ${fmt((wallet.soul ?? 0) * (economy.soul_rate_gost || 100))} Gost по текущему курсу</div>
          </div>
          <div class="card card-pad">
            <div class="section-head"><h2>Получатели</h2></div>
            <div class="list">
              ${['luna', 'neon_wolf', 'testuser'].map((u) => `
                <button type="button" class="list-row recipient" data-recipient="${u}">
                  <span class="list-icon">${icon('at')}</span>
                  <span class="list-main"><span class="list-title">@${u}</span></span>
                  ${icon('send')}
                </button>`).join('')}
            </div>
          </div>
        </div>
      </div>`;

    const form = container.querySelector('#transfer-form');
    const amountInput = container.querySelector('#amount');
    const totalEl = container.querySelector('#total');
    const update = () => {
      const amount = Math.max(0, Math.trunc(Number(amountInput.value) || 0));
      const fee = amount > 0 ? ceilFee(amount, FEES.transferBps) : 0;
      totalEl.textContent = amount > 0 ? `${fmt(amount + fee)} Soul (вкл. ${fmt(fee)})` : '—';
    };
    amountInput.addEventListener('input', update);
    container.querySelectorAll('[data-recipient]').forEach((btn) => {
      btn.addEventListener('click', () => {
        container.querySelector('#to').value = btn.dataset.recipient;
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const to = container.querySelector('#to').value.trim();
      const amount = Math.trunc(Number(amountInput.value));
      const note = container.querySelector('#note').value.trim();
      if (!to || !Number.isFinite(amount) || amount <= 0) { toast('Укажите получателя и сумму', 'err'); return; }
      const fee = ceilFee(amount, FEES.transferBps);
      const ok = await confirmDialog({
        title: 'Подтвердить перевод',
        message: `Отправить <b>@${esc(to.replace(/^@/, ''))}</b> ${fmt(amount)} Soul? Комиссия ${fmt(fee)} Soul, всего будет списано <b>${fmt(amount + fee)} Soul</b>.`,
        okLabel: 'Перевести',
      });
      if (!ok) return;
      try {
        await api.transferSoul({ to_username: to, amount, note: note || null });
        toast(`Перевод ${fmt(amount)} Soul отправлен`, 'ok');
        form.reset();
        update();
        ctx.refreshHeader();
        await renderTransfer(container, ctx);
      } catch (err) { toast(err.message, 'err'); }
    });
  } catch (e) {
    container.innerHTML = `<div class="card card-pad neg">Не удалось загрузить форму: ${esc(e.message)}</div>`;
  }
}
