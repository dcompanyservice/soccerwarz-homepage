/* 확률 공개 자동 갱신(2026-12-16) — 서버 https://api.soccer-warz.com/content/rates(게임 [확률 보기]와 같은 값)를 읽어 캐릭터 목록 · 확률 · 픽업 기간을 채운다.
   캐릭터가 열리거나 픽업이 바뀌어도 이 페이지를 고칠 필요 없음. 못 읽으면 적혀 있던 값을 기준 날짜와 함께 두고 안내 한 줄을 보인다. */
(function () {
  var API = /[?&]local=1/.test(location.search) && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://127.0.0.1:3700' : 'https://api.soccer-warz.com';
  var lang = document.documentElement.lang.slice(0, 2);
  var T = {
    ko: { now: '지금 기준(자동 갱신) ', each: '각 ', cur: '지금 후보', next: '다음', to: ' ~ ', none: '지금 열린 픽업 뽑기가 없습니다.', add: '예정: {t}(한국 시간)부터 {n} 추가 — 그때부터 {c}명, 각 {p}%.', kst: ' KST', n: '개', fail: '지금 값을 불러오지 못해 위 날짜 기준 값을 보여 주고 있습니다. 지금 확률은 게임 안 [확률 보기]에서 확인해 주세요.' },
    ja: { now: '現在の値（自動更新） ', each: '各', cur: '現在の候補', next: '次回', to: ' 〜 ', none: '現在開催中のピックアップ召喚はありません。', add: '予定：{t}（韓国時間）から {n} を追加 — 以降は{c}体、各{p}%。', kst: ' KST', n: '個', fail: '現在の値を取得できないため、上の日付時点の値を表示しています。現在の確率はゲーム内の［確率を見る］でご確認ください。' },
    en: { now: 'Live values (updated automatically) ', each: '', cur: 'Now', next: 'Next', to: ' – ', none: 'No featured summon is open right now.', add: 'Scheduled: {n} join on {t} (KST) — then {c} characters, {p}% each.', kst: ' KST', n: '', fail: 'The live values could not be loaded, so the values as of the date above are shown. Please check [Rates] in the game for the current rates.' }
  }[lang];
  if (!T || !window.fetch) return;
  var $ = function (k) { return document.querySelectorAll('[data-rate="' + k + '"]'); };
  var set = function (k, v) { for (var i = 0, e = $(k); i < e.length; i++) e[i].textContent = v; };
  var pct = function (v) { return String(Number(Number(v).toFixed(4))); };
  var kst = function (ms) { return new Date(ms + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' '); };
  var names = function (cs) { return cs.map(function (c) { return c.name[lang] || c.name.en; }).join(' · '); };
  var table = function (k, rows) {
    var b = $(k)[0]; if (!b) return;
    b.textContent = '';
    rows.forEach(function (r) { var tr = b.insertRow(); tr.insertCell().textContent = r[0] + T.n; tr.insertCell().textContent = pct(r[1]) + '%'; });
  };
  fetch(API + '/content/rates').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
    var n = d.basic.chars.length; if (!n) throw 0;
    set('count', n); set('each', pct(100 / n)); set('chars', names(d.basic.chars));
    set('cost1', d.basic.cost[1]); set('cost10', d.basic.cost[10]);
    table('shards', d.basic.shards); table('ad', d.ad.shards);
    var p = $('pickup')[0]; p.textContent = '';
    d.banners.forEach(function (b) {
      var li = document.createElement('li');
      li.textContent = (b.start_ms <= d.now_ms ? T.cur : T.next) + ' (' + kst(b.start_ms) + T.to + kst(b.ends_ms) + T.kst + '): ' + names(b.chars) + ' — ' + T.each + pct(100 / b.chars.length) + '%' + (lang === 'en' ? ' each' : '');
      p.appendChild(li);
    });
    if (!d.banners.length) { var li0 = document.createElement('li'); li0.textContent = T.none; p.appendChild(li0); }
    if (d.next) set('next', T.add.replace('{t}', kst(d.next.at_ms)).replace('{n}', names(d.next.chars)).replace('{c}', n + d.next.chars.length).replace('{p}', pct(100 / (n + d.next.chars.length))));
    else set('next', '');
    set('date', T.now + kst(d.now_ms) + T.kst);
  }).catch(function () { set('fail', T.fail); });
})();
