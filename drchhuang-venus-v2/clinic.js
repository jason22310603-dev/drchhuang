const clinic = document.querySelector('.clinic');
const copy = document.querySelector('#copy-message');
copy.hidden = false;
copy.onclick = async () => {
  const message = document.querySelector('#appointment-message');
  try {
    await navigator.clipboard.writeText(message.textContent);
    copy.textContent = '已複製';
  } catch {
    window.getSelection().selectAllChildren(message);
    copy.textContent = '請手動複製選取文字';
  }
};

// Count requests by path in Cloudflare. Never delay contact navigation.
function countClinicEvent(name) {
  fetch('/clinic-events/' + name + '.txt', {
    cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true
  }).catch(() => {});
}
clinic.addEventListener('click', event => {
  const link = event.target.closest('a[data-clinic]');
  if (link) countClinicEvent(link.dataset.clinic);
});
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      observer.disconnect();
      countClinicEvent('view');
    }
  });
  observer.observe(clinic);
}
