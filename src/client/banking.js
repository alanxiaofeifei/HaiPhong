import { BANKS, FX_RATES } from '../data/banks.js';
import { esc } from '../lib/format.js';
import { state, t, loc } from './model.js';

function formatFx(num, maxDecimals = 0) {
  return new Intl.NumberFormat(state.lang === 'vi' ? 'vi-VN' : 'en-US', {
    maximumFractionDigits: maxDecimals,
  }).format(num);
}

function computeFxValues() {
  const amount = Math.max(0, Number(state.calcAmount) || 0);
  let vnd = amount;
  if (state.calcCurrency === 'CNY') vnd = amount * FX_RATES.VND_PER_CNY;
  else if (state.calcCurrency === 'TWD') vnd = amount * FX_RATES.VND_PER_TWD;
  else if (state.calcCurrency === 'USD') vnd = amount * FX_RATES.VND_PER_USD;
  return {
    VND: `${formatFx(vnd, 0)}₫`,
    CNY: `¥${formatFx(vnd / FX_RATES.VND_PER_CNY, 1)}`,
    TWD: `NT$${formatFx(vnd / FX_RATES.VND_PER_TWD, 0)}`,
    USD: `$${formatFx(vnd / FX_RATES.VND_PER_USD, 2)}`,
  };
}

export function renderBankTable() {
  const wrap = document.getElementById('bank-table-wrap');
  if (!wrap) return;
  const network = state.bankCardType;
  wrap.innerHTML = `
    <table class="bank-table">
      <thead>
        <tr>
          <th>${esc(t('bankColBank'))}</th>
          <th>${esc(t('bankColWalk'))}</th>
          <th>${esc(t('bankColFee'))}</th>
          <th>${esc(t('bankColLimit'))}</th>
          <th>${esc(t('bankColLang'))}</th>
          <th>${esc(t('bankColVerdict'))}</th>
        </tr>
      </thead>
      <tbody>
        ${BANKS.map((b) => {
          const info = b[network];
          const nameCell = b.placeId
            ? `<button type="button" class="step-btn" data-open-place="${esc(b.placeId)}">${esc(b.name)}</button>`
            : `<strong>${esc(b.name)}</strong>`;
          return `
            <tr>
              <td>
                <div class="bank-name-cell">
                  ${nameCell}
                  <span class="bank-branch">${esc(b.branch)}</span>
                </div>
              </td>
              <td class="mono" style="white-space:nowrap">${esc(loc(b.walkLabel))}</td>
              <td>${esc(loc(info.fee))}</td>
              <td class="mono" style="white-space:nowrap">${esc(info.limit)}</td>
              <td style="white-space:nowrap">${esc(loc(b.lang))}</td>
              <td><span class="verdict-pill verdict-${info.verdictTier}">${esc(loc(info.verdict))}</span></td>
            </tr>`;
        }).join('')}
      </tbody>
    </table>`;
}

export function renderFxOutputs() {
  const wrap = document.getElementById('calc-outputs');
  if (!wrap) return;
  const vals = computeFxValues();
  wrap.innerHTML = Object.entries(vals)
    .map(
      ([code, val]) => `
      <div class="calc-out-box">
        <span class="calc-out-label">${code}</span>
        <span class="calc-out-value">${esc(val)}</span>
      </div>`,
    )
    .join('');
}

export function setupBanking() {
  // Bank card network switcher
  document.querySelectorAll('[data-card-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.bankCardType = btn.dataset.cardType;
      document.querySelectorAll('[data-card-type]').forEach((el) => {
        const active = el.dataset.cardType === state.bankCardType;
        el.setAttribute('aria-selected', String(active));
        el.setAttribute('aria-pressed', String(active));
      });
      renderBankTable();
    });
  });

  // FX converter
  document.getElementById('calc-amount')?.addEventListener('input', (e) => {
    state.calcAmount = e.target.value;
    renderFxOutputs();
  });
  document.getElementById('calc-currency')?.addEventListener('change', (e) => {
    state.calcCurrency = e.target.value;
    renderFxOutputs();
  });
}
