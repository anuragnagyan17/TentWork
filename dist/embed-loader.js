(function () {
  var container = document.getElementById('tentwork-configurator');
  if (!container) return;

  var iframe = document.createElement('iframe');
  iframe.src = container.getAttribute('data-src') || 'https://your-deploy-url/embed.html?productId=tent';
  iframe.style.width = '100%';
  iframe.style.border = '0';
  iframe.style.minHeight = '640px';
  iframe.setAttribute('title', 'Tentwork 3D Configurator');
  container.appendChild(iframe);

  var expectedOrigin = new URL(iframe.src, window.location.href).origin;

  window.addEventListener('message', function (event) {
    if (event.origin !== expectedOrigin || !event.data || !event.data.type) return;
    if (event.data.type === 'tentwork:resize' && typeof event.data.height === 'number') {
      iframe.style.height = event.data.height + 'px';
    }
  });
})();
