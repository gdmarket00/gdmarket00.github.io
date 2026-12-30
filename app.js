function openTikTokApp(e, handle, isLive) {
  const path = isLive ? `/@${handle}/live` : `/@${handle}`;
  const webUrl = `https://www.tiktok.com${path}`;
  const ua = navigator.userAgent || '';
  const isAndroid = /Android/i.test(ua);
  const isIOS = /iPhone|iPad|iPod/i.test(ua);

  if (!isAndroid && !isIOS) return;

  e.preventDefault();

  if (isAndroid) {
    const intentUrl =
      `intent://www.tiktok.com${path}#Intent;` +
      `scheme=https;package=com.zhiliaoapp.musically;` +
      `S.browser_fallback_url=${encodeURIComponent(webUrl)};end`;
    window.location.href = intentUrl;
    return;
  }

  const start = Date.now();
  window.location.href = webUrl;
  setTimeout(() => {
    if (Date.now() - start < 2200 && document.visibilityState === 'visible') {
      window.location.href = webUrl;
    }
  }, 1200);
}

const SHEET_API_URL = 'https://script.google.com/macros/s/AKfycbxlphIiKeFG76JPQHy5gW0k_JC_rcdIflhXSKrh1DHUqnBGbX0N588IJwvxmZxcLT8/exec';

function openNotifyModal() {
  const modal = document.getElementById('notifyModal');
  if (!modal) return;
  modal.hidden = false;
  const msg = document.getElementById('notifyMsg');
  if (msg) msg.textContent = '';
}

function closeNotifyModal() {
  const modal = document.getElementById('notifyModal');
  if (!modal) return;
  modal.hidden = true;
}

function formatNotifyPhone(input) {
  const digits = (input.value || '').replace(/[^0-9]/g, '').slice(0, 8);
  if (digits.length > 4) {
    input.value = `${digits.slice(0, 4)}-${digits.slice(4)}`;
  } else {
    input.value = digits;
  }
}

async function submitNotify(e) {
  e.preventDefault();
  const phoneInput = document.getElementById('notifyPhone');
  const agreeInput = document.getElementById('notifyAgree');
  const btn = document.getElementById('notifySubmitBtn');
  const msg = document.getElementById('notifyMsg');

  const tailDigits = (phoneInput?.value || '').replace(/[^0-9]/g, '');
  const agree = Boolean(agreeInput?.checked);

  if (!/^\d{8}$/.test(tailDigits)) {
    msg.textContent = '010 뒤 8자리(예: 1234-5678)를 정확히 입력해 주세요.';
    phoneInput?.focus();
    return;
  }

  // 연속 동일 숫자·단순 테스트 번호 걸러내기 (선택)
  if (/^(\d)\1{7}$/.test(tailDigits) || tailDigits === '12345678' || tailDigits === '00000000') {
    msg.textContent = '실제 사용하는 휴대폰 번호를 입력해 주세요.';
    phoneInput?.focus();
    return;
  }

  if (!agree) {
    msg.textContent = '수신 동의에 체크해 주세요.';
    return;
  }

  const phone = `010${tailDigits}`;

  btn.disabled = true;
  msg.textContent = '신청 처리 중...';

  try {
    await fetch(SHEET_API_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ phone, agree, source: '골든마켓랜딩_v4' })
    });

    msg.textContent = '신청이 접수되었습니다. 방송 시작 시 문자로 안내드릴게요!';
    document.getElementById('notifyForm')?.reset();
    setTimeout(closeNotifyModal, 1500);
  } catch (err) {
    msg.textContent = '일시적인 오류가 발생했습니다. 다시 시도해 주세요.';
  } finally {
    btn.disabled = false;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('notifyModal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeNotifyModal();
    });
  }
});
