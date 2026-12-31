(() => {
  'use strict';

  // 본인 Google Apps Script 웹 앱 배포 URL(/exec)로 교체하세요.
  const LIVE_API_URL = 'https://script.google.com/macros/s/AKfycbxlphIiKeFG76JPQHy5gW0k_JC_rcdIflhXSKrh1DHUqnBGbX0N588IJwvxmZxcLT8/exec';
  const POLL_INTERVAL_MS = 30000; // 30초 주기

  const SLOTS = {
    yt1: {
      defaultLabel: '골든마켓',
      defaultUrl: 'https://www.youtube.com/@골든마켓/live',
    },
    tt1: {
      defaultLabel: '골든마켓5',
      defaultUrl: 'https://www.tiktok.com/@user6613291388748/live',
    },
    tt2: {
      defaultLabel: '골든마켓6',
      defaultUrl: 'https://www.tiktok.com/@goldenmarket06/live',
    },
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeEnabled(val) {
    if (val === false || val === 0 || val === 'false' || val === 'FALSE' || val === '0' || val === 'N') {
      return false;
    }
    return true;
  }

  function getSlotContainer(slot, linkEl) {
    if (linkEl && typeof linkEl.closest === 'function') {
      const byClosest = linkEl.closest('[data-live-item]');
      if (byClosest) return byClosest;
    }
    return document.querySelector(`[data-live-item="${slot}"]`);
  }

  function renderSlot(slot, item) {
    const meta = SLOTS[slot];
    if (!meta) return;

    const linkEl = document.getElementById(`live-link-${slot}`);
    const labelEl = document.getElementById(`live-label-${slot}`);
    const containerEl = getSlotContainer(slot, linkEl);

    const enabled = item && Object.prototype.hasOwnProperty.call(item, 'enabled')
      ? normalizeEnabled(item.enabled)
      : true;

    if (containerEl) {
      containerEl.style.display = enabled ? '' : 'none';
    }
    if (linkEl) {
      linkEl.style.display = enabled ? '' : 'none';
      const nextUrl = item && typeof item.url === 'string' && item.url.trim()
        ? item.url.trim()
        : meta.defaultUrl;
      if (nextUrl) {
        linkEl.setAttribute('href', nextUrl);
      }
    }

    if (labelEl) {
      const rawName = item && typeof item.label === 'string' && item.label.trim()
        ? item.label.trim()
        : meta.defaultLabel;
      const baseName = rawName.replace(/\s*\((준비중|방송중)\)\s*$/g, '').trim() || meta.defaultLabel;

      const rawStatus = item && typeof item.status === 'string' && item.status.trim()
        ? item.status.trim()
        : '준비중';
      const statusText = rawStatus.replace(/[()]/g, '').trim() || '준비중';
      const isLive = statusText === '방송중';
      const badgeClass = isLive ? 'live-state is-live' : 'live-state is-ready';

      labelEl.innerHTML =
        `${escapeHtml(baseName)}<br><span class="${badgeClass}">(${escapeHtml(statusText)})</span>`;
    }
  }

  function applyLiveItems(items) {
    const map = {};
    if (Array.isArray(items)) {
      for (const item of items) {
        if (item && item.slot) {
          map[String(item.slot).trim()] = item;
        }
      }
    }
    Object.keys(SLOTS).forEach((slot) => {
      renderSlot(slot, map[slot] || null);
    });
  }

  function buildLiveApiUrl() {
    const sep = LIVE_API_URL.includes('?') ? '&' : '?';
    return `${LIVE_API_URL}${sep}action=live&_t=${Date.now()}`;
  }

  async function loadLiveStatus() {
    if (!LIVE_API_URL || LIVE_API_URL.includes('AKfycbxlphIiKeFG76JPQHy5gW0k')) {
      applyLiveItems([]);
      return;
    }

    try {
      const res = await fetch(buildLiveApiUrl(), {
        method: 'GET',
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      const items = Array.isArray(data) ? data : (data && data.items);
      if (Array.isArray(items)) {
        applyLiveItems(items);
      }
    } catch (err) {
      console.warn('[live.js] 방송 상태 조회 실패:', err);
    }
  }

  function showTikTokNoticeIfNeeded() {
    const ua = navigator.userAgent || '';
    const isTikTok = /TikTok|BytedanceWebview|musical_ly|trill|Aweme|ByteLocale/i.test(ua);
    const notice = document.getElementById('tiktokNotice');
    if (isTikTok && notice) {
      notice.style.display = 'flex';
    }
  }

  function init() {
    applyLiveItems([]);
    showTikTokNoticeIfNeeded();
    loadLiveStatus();
    window.setInterval(loadLiveStatus, POLL_INTERVAL_MS);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
