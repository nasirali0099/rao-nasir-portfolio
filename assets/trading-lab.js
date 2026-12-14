import { createPaperMarket, tickMs } from './paper-market.js';

const formatPrice = cents => (cents / 100).toFixed(2);

function drawChart(canvas, points) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const { width, height } = canvas;
  const min = Math.min(...points);
  const range = Math.max(10, Math.max(...points) - min);
  context.clearRect(0, 0, width, height);
  context.strokeStyle = window.getComputedStyle(canvas).color;
  context.lineWidth = 3;
  context.beginPath();
  points.forEach((price, index) => {
    const x = 12 + index * (width - 24) / Math.max(1, points.length - 1);
    const y = height - 12 - (price - min) / range * (height - 24);
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });
  context.stroke();
}

/** @param {HTMLElement} panel */
export function setupTradingLab(panel) {
  /** @template {keyof HTMLElementTagNameMap} T @param {T} tag @param {string} field */
  function element(tag, field) {
    return /** @type {HTMLElementTagNameMap[T]} */ (panel.querySelector(`${tag}[data-paper-${field}]`));
  }
  let market = createPaperMarket();
  let orderNumber = 0;
  const instrument = element('select', 'instrument');
  const form = element('form', 'form');
  const controls = form.querySelector('fieldset');
  const quantity = element('input', 'quantity');
  const chart = element('canvas', 'chart');
  const toggle = element('button', 'toggle');
  const reset = element('button', 'reset');
  const cancel = element('button', 'cancel');
  const status = element('p', 'status');
  const feed = element('span', 'feed');
  const bid = element('dd', 'bid');
  const ask = element('dd', 'ask');
  const sequence = element('dd', 'sequence');
  const timestamp = element('dd', 'timestamp');
  const position = element('dd', 'position');
  const pnl = element('dd', 'pnl');
  const orders = element('ol', 'orders');
  const audit = element('ol', 'audit');

  function showList(list, labels) {
    if (labels.length === list.children.length && labels.every((label, index) => list.children[index].textContent === label)) return;
    list.replaceChildren(...labels.map(label => {
      const item = document.createElement('li');
      item.textContent = label;
      return item;
    }));
  }

  function render() {
    const id = instrument.value;
    const quote = market.quotes.get(id);
    const holding = market.ledger.get(id);
    if (feed.textContent !== market.feed) feed.textContent = market.feed;
    toggle.disabled = market.feed === 'Reconnecting';
    toggle.textContent = market.feed === 'Connected' ? 'Pause synthetic feed' : 'Reconnect synthetic feed';
    cancel.disabled = !market.pendingFor(id);
    bid.textContent = formatPrice(quote.bid);
    ask.textContent = formatPrice(quote.ask);
    sequence.textContent = String(quote.sequence);
    timestamp.textContent = new Date(quote.timestamp).toISOString().slice(11, 23) + ' UTC';
    position.textContent = String(holding.quantity);
    pnl.textContent = formatPrice(holding.cash + holding.quantity * (quote.ask + quote.bid) / 2);
    drawChart(chart, market.history.get(id));
    const recent = [...market.orders.values()].slice(-6).reverse();
    showList(orders, recent.length ? recent.map(order =>
      `${order.id} · ${order.instrument} · Paper ${order.side} ${order.quantity} · ${order.status}${order.price ? ' at ' + formatPrice(order.price) : ''}`)
      : ['No paper orders.']);
    showList(audit, market.events.map(event => `Tick ${event.sequence} · ${event.message}`));
  }

  instrument.addEventListener('change', render);
  quantity.addEventListener('input', () => quantity.removeAttribute('aria-invalid'));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const button = event.submitter;
    if (!(button instanceof HTMLButtonElement)) return;
    const size = quantity.valueAsNumber;
    const result = market.submit(`P${orderNumber + 1}`, instrument.value, button.value, size);
    if (result.error) {
      status.textContent = result.error;
      if (!Number.isInteger(size) || size < 1 || size > 10) {
        quantity.setAttribute('aria-invalid', 'true');
        quantity.focus();
      }
      return;
    }
    orderNumber++;
    status.textContent = `Paper order ${result.order.id} submitted.`;
    render();
  });
  cancel.addEventListener('click', () => {
    const order = market.pendingFor(instrument.value);
    if (market.cancel(order?.id)) {
      status.textContent = `Paper order ${order.id} cancelled.`;
      quantity.focus();
    }
    render();
  });
  toggle.addEventListener('click', () => {
    market.toggleFeed();
    if (market.feed === 'Reconnecting') instrument.focus();
    render();
  });
  reset.addEventListener('click', () => {
    market = createPaperMarket();
    orderNumber = 0;
    quantity.value = '1';
    quantity.removeAttribute('aria-invalid');
    status.textContent = 'Simulation reset.';
    render();
  });
  instrument.disabled = false;
  reset.disabled = false;
  controls.disabled = false;
  status.textContent = '';
  render();
  window.setInterval(() => {
    if (market.feed === 'Stale') return;
    market.step();
    render();
  }, tickMs);
}
