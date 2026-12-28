import { BANKS } from '../data/banks.js';
import { esc } from '../lib/format.js';

function table({ t, loc, placeUrl }, network) {
  return `
    <table class="bank-table" data-network="${network}"${network === 'visa' ? ' hidden' : ''}>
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
            ? `<a class="step-btn" href="${placeUrl(b.placeId)}" data-open-place="${esc(b.placeId)}">${esc(b.name)}</a>`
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

export function banking(ctx) {
  const { t, image } = ctx;
  return `
    <section class="section reveal" id="banking">
      <div class="container">
        <div class="section-header">
          <p class="section-eyebrow">${esc(t('bankEyebrow'))}</p>
          <h2 class="section-title">${esc(t('bankTitle'))}</h2>
          <p class="section-subtitle">${esc(t('bankSubtitle'))}</p>
        </div>

        <div class="bank-top-grid">
          <div class="bank-rules-card">
            <h3 class="bank-rules-title">${esc(t('bankWarnTitle'))}</h3>
            <ul class="bank-rule-list">
              <li>${esc(t('bankRule1'))}</li>
              <li>${esc(t('bankRule2'))}</li>
              <li>${esc(t('bankRule3'))}</li>
            </ul>
          </div>
          <figure class="bank-visual">
            <img
              ${image('/images/banking_lifestyle_guide.webp', '(min-width: 900px) min(35vw, 28rem), 94vw')}
              alt="${esc(t('bankAlt'))}"
              width="960"
              height="720"
              loading="lazy"
              decoding="async"
            />
          </figure>
        </div>

        <div class="bank-tabs" role="tablist" aria-label="Bank card network">
          <button
            type="button"
            class="chip-btn"
            role="tab"
            data-card-type="unionpay"
            aria-selected="true"
            aria-pressed="true"
          >${esc(t('bankTabUnionPay'))}</button>
          <button
            type="button"
            class="chip-btn"
            role="tab"
            data-card-type="visa"
            aria-selected="false"
            aria-pressed="false"
          >${esc(t('bankTabVisa'))}</button>
        </div>

        <div class="table-scroll" id="bank-table-wrap">
          ${table(ctx, 'unionpay')}
          ${table(ctx, 'visa')}
        </div>
        <p class="bank-footnote">${esc(t('bankFootNote'))}</p>

        <div class="tools-grid">
          <div class="tool-card">
            <h3>${esc(t('calcTitle'))}</h3>
            <p style="font-size:.82rem;color:var(--text-muted)">${esc(t('calcSubtitle'))}</p>
            <div class="calc-inputs">
              <div class="field">
                <label for="calc-amount">${esc(t('calcAmountLabel'))}</label>
                <input id="calc-amount" type="number" min="0" step="any" value="200000" />
              </div>
              <div class="field">
                <label for="calc-currency">${esc(t('calcCurrencyLabel'))}</label>
                <select id="calc-currency">
                  <option value="VND" selected>VND (₫)</option>
                  <option value="CNY">CNY (¥)</option>
                  <option value="TWD">TWD (NT$)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </div>
            </div>
            <div class="calc-outputs" id="calc-outputs"></div>
            <p style="font-size:.76rem;color:var(--text-subtle)">${esc(t('calcTipLabel'))}</p>
          </div>

          <div class="tool-card">
            <h3>${esc(t('billTrapTitle'))}</h3>
            <div class="bill-swatches">
              <div class="bill-pair">
                <span class="swatch-pair" aria-hidden="true">
                  <span class="swatch" style="background:#1c7d88"></span>
                  <span class="swatch" style="background:#7db8e8"></span>
                </span>
                <span>${esc(t('billTrap1'))}</span>
              </div>
              <div class="bill-pair">
                <span class="swatch-pair" aria-hidden="true">
                  <span class="swatch" style="background:#2d8b65"></span>
                  <span class="swatch" style="background:#b49c64"></span>
                </span>
                <span>${esc(t('billTrap2'))}</span>
              </div>
            </div>
            <h3 style="margin-top:.3rem">${esc(t('vietqrTitle'))}</h3>
            <p style="font-size:.82rem;color:var(--text-muted)">${esc(t('vietqrBody'))}</p>
          </div>
        </div>
      </div>
    </section>`;
}
