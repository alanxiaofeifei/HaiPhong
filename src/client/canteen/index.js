import '../../styles/canteen.css';
import { startKitchen } from './app.jsx';
import { scaledAmount } from '../../lib/servings.js';
import '../community-theme.js';

startKitchen();
if (document.querySelector('#recipes')) setupRecipes();

function setupRecipes() {
  const cards = document.querySelectorAll('.recipe');
  const filters = document.querySelector('.filters');
  filters.hidden = false;
  filters.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-course]');
    if (!button) return;
    const { course } = button.dataset;
    for (const option of filters.children) option.setAttribute('aria-pressed', option === button);
    for (const card of cards) card.hidden = course !== 'all' && card.dataset.course !== course;
  });

  const servings = document.querySelector('#servings');
  const portions = servings.closest('label');
  portions.hidden = false;
  const dialog = document.querySelector('#instructions');
  function scale() {
    for (const number of document.querySelectorAll('[data-amount]')) {
      number.textContent = scaledAmount(Number(number.dataset.amount), Number(servings.value), number.hasAttribute('data-whole'));
    }
  }

  servings.addEventListener('change', scale);
  window.addEventListener('pageshow', scale);
  scale();

  // 使用浏览器原生对话框保留焦点和阅读位置。无脚本时仍可展开完整做法。
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-dish]');
    if (!trigger || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const card = document.getElementById('recipe-' + trigger.dataset.dish);
    if (!card) return;
    event.preventDefault();
    dialog.querySelector('h2').textContent = card.querySelector('.recipe-name').textContent;
    const label = portions.cloneNode(true);
    const control = label.querySelector('select');
    control.removeAttribute('id');
    control.value = servings.value;
    control.onchange = () => {
      servings.value = control.value;
      scale();
    };
    dialog.querySelector('.dialog-detail').replaceChildren(label, card.querySelector('.directions').cloneNode(true));
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog.addEventListener('close', () => dialog.querySelector('.dialog-detail').replaceChildren());
}
