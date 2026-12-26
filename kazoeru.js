// 本棚と絵本が、何回ひらかれたかを数える（GoatCounter）。名前など、読んだ人のことは送らない
// 数えるのは公開ページだけ。届かなくても、絵本はそのまま動く。やめるときは、下の SAKI を '' にする
// 使い方: kazoe('/fujita', '題名') はページ、kazoe('fujita-owari', '題名', true) はできごと
(function () {
  var SAKI = 'https://nijiirobunny.goatcounter.com/count', KOKO = 'robin-f-0609.github.io';
  window.kazoe = function (path, title, event) {
    try {
      if (!SAKI || location.hostname !== KOKO || navigator.webdriver) return;
      // どこから来たか。インスタの中の画面は、来た元が空のことがあるので補う
      var from = document.referrer; if (from.indexOf(location.origin) === 0) from = ''; else if (!from && /Instagram/.test(navigator.userAgent)) from = 'Instagram';
      var url = SAKI + '?p=' + encodeURIComponent(path) + '&t=' + encodeURIComponent(title) + '&r=' + encodeURIComponent(from) + (event ? '&e=true' : '') + '&s=' + screen.width + '&rnd=' + Math.random().toString(36).slice(2);
      if (!(navigator.sendBeacon && navigator.sendBeacon(url))) new Image().src = url;
    } catch (e) {}
  };
  var me = document.currentScript, d = me && me.dataset; if (!d || !d.path) return;
  var send = function () { window.kazoe(d.path, d.title); };
  // 裏で先に読みこまれただけのときは、画面に出てから数える
  if (document.visibilityState !== 'hidden') send();
  else document.addEventListener('visibilitychange', function f() { if (document.visibilityState === 'hidden') return; document.removeEventListener('visibilitychange', f); send(); });
})();
