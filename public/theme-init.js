(function () {
  try {
    var t = localStorage.getItem('senmao:theme');
    if (t === 'light' || t === 'dark') {
      document.documentElement.dataset.theme = t;
    }
  } catch (e) {}
})();
