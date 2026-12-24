const clinic = document.querySelector('.clinic');
let viewed = false, clicked = false;
function countClinicEvent(action) {
  if (action === 'view') {
    if (viewed) return;
    viewed = true;
  }
  const first = action === 'line' && !clicked;
  if (first) {
    clicked = true;
    if (!viewed) countClinicEvent('view');
  }
  const context = window.clinicSource || {};
  const fresh = Date.now() - context.time < 1800000;
  fetch('/clinic-event', {
    method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true,
    headers: {
      'X-Clinic-Action': action,
      'X-Clinic-First': first ? '1' : '0',
      'X-Clinic-Article': fresh ? context.article : 'none',
      'X-Clinic-Source': fresh ? context.source : 'unknown',
      'X-Clinic-Platform': fresh && context.platform || 'unknown',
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
