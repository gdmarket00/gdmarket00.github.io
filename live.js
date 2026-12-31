(function() {
  const LIVE_API_URL = 'https://script.google.com/macros/s/AKfycbxlphIiKeFG76JPQHy5gW0k_JC_rcdIflhXSKrh1DHUqnBGbX0N588IJwvxmZxcLT8/exec'; // 예: https://script.google.com/macros/s/.../exec

  function applyLiveItems(items) {
    if (!Array.isArray(items)) return;

    items.forEach(function(it) {
      if (!it || !it.slot) return;
      const linkEl = document.getElementById('live-link-' + it.slot);
      const labelEl = document.getElementById('live-label-' + it.slot);
      const itemWrap = linkEl ? linkEl.closest('[data-live-item]') : null;

      if (labelEl && it.label) {
        labelEl.textContent = it.label;
      }
      if (linkEl && it.url) {
        linkEl.href = it.url;
      }
      if (itemWrap) {
        itemWrap.style.display = it.enabled === false ? 'none' : '';
      }
      if (labelEl) {
        labelEl.classList.toggle('is-live', it.status === '방송중');
      }
    });
  }

  function loadLiveStatus() {
    if (!LIVE_API_URL || LIVE_API_URL.indexOf('http') !== 0) return;

    fetch(LIVE_API_URL + '?action=live&_=' + Date.now(), { cache: 'no-store' })
      .then(function(res) { return res.json(); })
      .then(function(data) {
        if (data && data.ok && Array.isArray(data.items)) {
          applyLiveItems(data.items);
        }
      })
      .catch(function() {
        const cbName = 'onGoldenLive_' + Date.now();
        const script = document.createElement('script');
        window[cbName] = function(data) {
          try {
            if (data && data.ok && Array.isArray(data.items)) {
              applyLiveItems(data.items);
            }
          } finally {
            delete window[cbName];
            script.remove();
          }
        };
        script.src = LIVE_API_URL + '?action=live&callback=' + cbName + '&_=' + Date.now();
        document.body.appendChild(script);
      });
  }

  loadLiveStatus();
  setInterval(loadLiveStatus, 30000);
})();
