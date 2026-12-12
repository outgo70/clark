/* 성탄 초대장 방문 집계 — 페이지가 열릴 때 조용히 방문을 기록합니다.
   화면이나 기존 기능에는 아무 영향이 없고, 실패해도 초대장은 그대로 동작합니다.
   기록은 abacus.jasoncameron.dev(무료 공개 카운터, 회원가입 없음)에 저장됩니다. */
(function () {
  var API = 'https://abacus.jasoncameron.dev';
  var NS = 'outgo70.github.io';        // 이 사이트 전용 이름표
  var VERSION = 'v1';                  // 키 이름 규칙 버전

  var script = document.currentScript;
  var PAGE = (script && script.getAttribute('data-page')) || 'xmas';

  /* ---------- 접속 기기 알아보기 ---------- */
  function detectDevice(ua, touchPoints) {
    ua = String(ua || (typeof navigator !== 'undefined' && navigator.userAgent) || '');
    var touch = (touchPoints !== undefined && touchPoints !== null)
      ? Number(touchPoints) || 0
      : ((typeof navigator !== 'undefined' && navigator.maxTouchPoints) || 0);

    // 아이패드 (요즘 사파리는 컴퓨터처럼 알려 오기도 합니다)
    if (/iPad/i.test(ua)) return 'tablet';
    if (/Macintosh/i.test(ua) && touch > 1) return 'tablet';
    // 안드로이드 태블릿은 보통 'Mobile' 표시가 없습니다
    if (/Android/i.test(ua) && !/Mobile/i.test(ua)) return 'tablet';
    if (/(Tablet|PlayBook|Silk|Kindle|Nexus (7|9|10)|SM-T\d|SM-X\d|SM-P\d|Lenovo Tab|MatePad)/i.test(ua)) return 'tablet';
    // 스마트폰
    if (/(iPhone|iPod|Windows Phone|IEMobile|BlackBerry|BB10|Opera Mini|Android.*Mobile|Mobi)/i.test(ua)) return 'mobile';
    // 나머지는 컴퓨터
    return 'pc';
  }

  /* ---------- 한국 시간 기준 오늘 날짜 (예: 20261212) ---------- */
  function seoulDay() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit'
      }).formatToParts(new Date());
      var o = {};
      for (var i = 0; i < parts.length; i++) o[parts[i].type] = parts[i].value;
      return o.year + o.month + o.day;
    } catch (e) {
      var d = new Date();
      var k = new Date(d.getTime() + (9 * 60 + d.getTimezoneOffset()) * 60000);
      return k.getFullYear() + ('0' + (k.getMonth() + 1)).slice(-2) + ('0' + k.getDate()).slice(-2);
    }
  }

  /* ---------- 카운터 하나 올리기 ---------- */
  function hit(key) {
    return fetch(API + '/hit/' + NS + '/' + key, {
      mode: 'cors',
      cache: 'no-store',
      keepalive: true
    }).then(function (r) { return r.ok; }).catch(function () { return false; });
  }

  /* ---------- 방문 기록 ---------- */
  function run() {
    var device = detectDevice();
    var day = seoulDay();
    var memKey = 'xmas-visit-' + PAGE + '-' + day + '-' + device;

    // 같은 브라우저에서 새로고침만 한 경우는 다시 세지 않습니다 (하루 한 번)
    try {
      if (sessionStorage.getItem(memKey)) return;
    } catch (e) {}

    var totalKey = VERSION + '-' + PAGE + '-' + device + '-total';
    var dayKey = VERSION + '-' + PAGE + '-' + device + '-day-' + day;

    Promise.all([hit(totalKey), hit(dayKey)]).then(function (res) {
      if (res[0] && res[1]) {
        try { sessionStorage.setItem(memKey, '1'); } catch (e) {}
      }
    });
  }

  function start() { setTimeout(run, 600); }

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);

  // 기기 구분을 밖에서 확인해 볼 수 있게 열어 둡니다 (통계 점검용)
  window.XmasCount = { detectDevice: detectDevice, seoulDay: seoulDay, page: PAGE };
})();
