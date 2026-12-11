(() => {
  const toast = document.getElementById('toast');
  const dialog = document.getElementById('copy-fallback');
  const field = document.getElementById('copy-value');
  let toastTimer;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2200);
  }

  function legacyCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    const previousFocus = document.activeElement;
    document.body.appendChild(textarea);
    try {
      textarea.focus();
      textarea.select();
      return document.execCommand('copy');
    } finally {
      textarea.remove();
      previousFocus?.focus();
    }
  }

  async function copyText(text) {
    if (!text?.trim()) return;
    try {
      let copied = false;
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(text);
          copied = true;
        } catch { /* Try the fallback when clipboard permissions are denied. */ }
      }
      if (!copied) copied = legacyCopy(text);
      if (!copied) throw new Error('Clipboard unavailable');
      showToast('הועתק בהצלחה');
    } catch {
      field.value = text;
      dialog.showModal();
      field.focus();
      field.select();
    }
  }

  function linkValue(row) {
    const link = row.querySelector('.raw-link');
    return link.protocol === 'tel:' ? link.href.slice(4) : link.getAttribute('href');
  }

  function placeLinks(card) {
    const heading = card.querySelector('h2').textContent;
    const warning = card.querySelector('.warning')?.textContent;
    const links = [...card.querySelectorAll('.link-row')].map(row => {
      const label = row.querySelector('.link-title').textContent;
      return `${label} — ${linkValue(row)}`;
    });
    return [heading, warning, ...links].filter(Boolean).join('\n');
  }

  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-copy], [data-copy-place], [data-copy-all]');
    if (!button) return;
    if (button.hasAttribute('data-copy-all')) {
      const canonical = document.querySelector('link[rel="canonical"]').href;
      const locations = [...document.querySelectorAll('.card')].map(placeLinks);
      copyText([`${document.title}\n${canonical}`, ...locations].join('\n\n'));
    } else if (button.hasAttribute('data-copy-place')) {
      copyText(placeLinks(button.closest('.card')));
    } else {
      copyText(linkValue(button.closest('.link-row')));
    }
  });

  document.getElementById('place-select').addEventListener('change', (event) => {
    const target = document.getElementById(event.target.value);
    if (!target) return;
    target.scrollIntoView();
    const heading = target.querySelector('h2');
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  });
})();
