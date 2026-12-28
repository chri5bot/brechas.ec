;(function () {
  try {
    var guardado = localStorage.getItem('tema')
    var oscuro =
      guardado === 'oscuro' ||
      (guardado !== 'claro' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    document.documentElement.dataset.theme = oscuro ? 'dark' : 'light'
    var meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', oscuro ? '#131315' : '#ffffff')
  } catch (e) {}
})()
