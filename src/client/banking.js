import { page, state } from './model.js';

export function setupBanking() {
  const tabs = document.querySelectorAll('[data-card-type]');
  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      for (const el of tabs) {
        el.setAttribute('aria-selected', String(tab === el));
        el.setAttribute('aria-pressed', String(tab === el));
      }
      for (const table of document.querySelectorAll('[data-network]')) {
        table.hidden = table.dataset.network !== tab.dataset.cardType;
      }
    });
  }

  const amount = document.getElementById('calc-amount');
  const currency = document.getElementById('calc-currency');
  const outputs = document.getElementById('calc-outputs');
  const rates = { VND: 1, CNY: page.rates.VND_PER_CNY, TWD: page.rates.VND_PER_TWD, USD: page.rates.VND_PER_USD };
  const units = { VND: ['', '₫', 0], CNY: ['¥', '', 1], TWD: ['NT$', '', 0], USD: ['$', '', 2] };
  function convert() {
    const vnd = Math.max(0, Number(amount.value) || 0) * rates[currency.value];
    outputs.innerHTML = Object.entries(units).map(([code, [prefix, suffix, decimals]]) => {
      const value = new Intl.NumberFormat(state.lang === 'vi' ? 'vi-VN' : 'en-US', {
        maximumFractionDigits: decimals,
      }).format(vnd / rates[code]);
      return `<div class="calc-out-box">
        <span class="calc-out-label">${code}</span>
        <span class="calc-out-value">${prefix}${value}${suffix}</span>
      </div>`;
    }).join('');
  }
  amount.addEventListener('input', convert);
  currency.addEventListener('change', convert);
  convert();
}
