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

function countClinicEvent(action) {
  const context = window.clinicSource || {};
  const fresh = Date.now() - context.time < 1800000;
  fetch('/clinic-event', {
    method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true,
    headers: {
      'X-Clinic-Action': action,
      'X-Clinic-Article': fresh ? context.article : 'none',
      'X-Clinic-Source': fresh ? context.source : 'unknown',
      'X-Clinic-Mode': context.test || navigator.webdriver ? 'test' : 'live'
    }
  }).catch(() => {});
}
document.querySelector('#contact').addEventListener('click', event => {
  const link = event.target.closest('a[data-clinic]');
  if (link && event.isTrusted) countClinicEvent(link.dataset.clinic);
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
