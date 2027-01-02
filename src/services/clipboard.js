const CLEAR_AFTER_MS = 30000;
let timerId;

function clearClipboard() {
  navigator.clipboard.writeText('').catch(() => {
    window.addEventListener('focus', clearClipboard, { once: true });
  });
}

export function copySecret(text) {
  clearTimeout(timerId);
  window.removeEventListener('focus', clearClipboard);

  return navigator.clipboard.writeText(text).then(() => {
    timerId = setTimeout(clearClipboard, CLEAR_AFTER_MS);
  });
}