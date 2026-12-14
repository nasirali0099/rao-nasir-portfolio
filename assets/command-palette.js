export function setupCommandPalette() {
  const dialog = /** @type {HTMLDialogElement | null} */ (document.getElementById('portfolio-jump'));
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const search = dialog.querySelector('input');
  const close = dialog.querySelector('button');
  const links = [...dialog.querySelectorAll('a')];
  const empty = /** @type {HTMLElement} */ (dialog.querySelector('[data-jump-empty]'));
  const launchers = /** @type {NodeListOf<HTMLButtonElement>} */ (document.querySelectorAll('[data-jump-launcher]'));
  let returnFocus;

  function filter() {
    const query = search.value.trim().toLowerCase();
    for (const link of links) link.parentElement.hidden = !link.textContent.toLowerCase().includes(query);
    empty.textContent = links.some(link => !link.parentElement.hidden) ? '' : 'No matching destinations.';
  }

  function open(from) {
    returnFocus = from;
    search.value = '';
    filter();
    dialog.showModal();
    search.focus();
  }

  for (const launcher of launchers) {
    launcher.addEventListener('click', () => open(launcher));
    launcher.hidden = false;
  }
  close.addEventListener('click', () => dialog.close());
  search.addEventListener('input', filter);
  for (const link of links) link.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    const fallback = [...launchers].find(button => button.getClientRects().length > 0);
    (returnFocus?.getClientRects().length ? returnFocus : fallback)?.focus({ preventScroll: true });
  });

  dialog.addEventListener('keydown', event => {
    const visible = links.filter(link => !link.parentElement.hidden);
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      dialog.close();
    } else if (event.target === search && event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      visible[0]?.click();
    } else if (event.key === 'Tab') {
      const last = visible.at(-1) || search;
      if (event.shiftKey && document.activeElement === close) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        close.focus();
      }
    }
  });

  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.repeat || event.isComposing || event.code !== 'KeyK' ||
      !event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey || document.querySelector('dialog[open]')) return;
    if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]')) return;
    event.preventDefault();
    open(document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : undefined);
  });
}
