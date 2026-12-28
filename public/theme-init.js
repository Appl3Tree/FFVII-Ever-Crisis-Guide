(function () {
  try {
    var saved = window.localStorage.getItem('ff7EverCrisisGuide.theme');
    if (saved === 'light') {
      document.documentElement.classList.remove('dark');
    } else if (saved === 'dark') {
      document.documentElement.classList.add('dark');
    }
  } catch (_) {}
})();
