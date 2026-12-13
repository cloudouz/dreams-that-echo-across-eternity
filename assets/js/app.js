(function () {
  'use strict';

  var names = ['checklists', 'resources', 'budget', 'journey', 'emergency-plan'];
  var status = document.getElementById('workspace-status');

  function fallback(name) {
    return JSON.parse(document.getElementById('data-' + name).textContent);
  }

  function load(name) {
    if (location.protocol === 'file:') return Promise.resolve(fallback(name));
    return fetch('data/' + name + '.json').then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    }).catch(function () {
      status.textContent = 'A content file could not be loaded. Showing the included copy instead.';
      return fallback(name);
    });
  }

  Promise.all(names.map(load)).then(function (values) {
    window.hubData = {};
    names.forEach(function (name, index) {
      var value = values[index];
      if (!value || typeof value.dashboard !== 'string' ||
          (name !== 'budget' && typeof value.site !== 'string')) {
        throw new Error('Invalid content file: ' + name);
      }
      window.hubData[name] = value;
      var target = document.querySelector('[data-content="' + name + '"]');
      if (target) target.innerHTML = value.site;
    });
    document.getElementById('workspace-panels').innerHTML = names.map(function (name) {
      return window.hubData[name].dashboard;
    }).join('');
    document.getElementById('blank-plan-print').textContent = window.hubData['emergency-plan'].download.text;
    window.initLegacy();
    window.initStorage();
    window.initSearch();
  }).catch(function (error) {
    status.textContent = 'The toolkit could not be loaded: ' + error.message;
  });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('service-worker.js').then(function (registration) {
      function report(worker) {
        if (!worker) return;
        if (worker.state === 'activated') {
          document.getElementById('offline-status').textContent = 'The offline toolkit is ready on this device.';
        } else {
          worker.addEventListener('statechange', function () {
            if (worker.state === 'activated') document.getElementById('offline-status').textContent = 'The offline toolkit is ready on this device.';
            if (worker.state === 'redundant') document.getElementById('offline-status').textContent = 'Offline setup did not finish. Please try again while connected.';
          });
        }
      }
      report(registration.active || registration.installing || registration.waiting);
    }).catch(function () {
      document.getElementById('offline-status').textContent = 'Offline setup did not finish. Please try again while connected.';
    });
  } else if (location.protocol === 'file:') {
    document.getElementById('offline-status').textContent = 'This local copy works from this folder. Keep all its files together.';
  } else {
    document.getElementById('offline-status').textContent = 'Offline installation is not supported in this browser.';
  }
})();
