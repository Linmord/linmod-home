/* desk.js — 首屏工作台面板的小时钟与页面内快捷跳转 */
(function () {
  function tickClock() {
    var el = document.getElementById('desk-clock');
    if (!el) return;
    var d = new Date();
    var p = function (n) { return n < 10 ? '0' + n : '' + n; };
    el.textContent = p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }
  function init() {
    tickClock();
    setInterval(tickClock, 1000);
    document.querySelectorAll('[data-go-view]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var v = a.getAttribute('data-go-view');
        var btn = document.querySelector('.nav-item[data-view="' + v + '"]');
        if (btn) btn.click();
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
