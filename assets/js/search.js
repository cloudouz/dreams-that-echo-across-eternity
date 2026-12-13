(function () {
  'use strict';
  window.initSearch = function () {
    var input = document.getElementById('local-search');
    var results = document.getElementById('search-results');
    var status = document.getElementById('search-status');
    var nodes = Array.from(document.querySelectorAll('main h1, main h2, main h3, #kit .checklist li, #resources .res-card, #p-checklists .check li'));
    var index = nodes.map(function (node) {
      var section = node.closest('section[id], .hero[id]');
      var panel = node.closest('#kit .panel');
      return {
        text: node.textContent.trim().replace(/\s+/g, ' '),
        target: section ? section.id : 'main',
        tab: panel && panel.getAttribute('aria-labelledby')
      };
    }).filter(function (entry) { return entry.text; });

    input.addEventListener('input', function () {
      var query = input.value.trim().toLocaleLowerCase();
      results.replaceChildren();
      if (!query) {
        status.textContent = '';
        return;
      }
      var matches = index.filter(function (entry) { return entry.text.toLocaleLowerCase().includes(query); });
      status.textContent = matches.length + (matches.length === 1 ? ' result' : ' results') + (matches.length > 30 ? '; showing the first 30.' : '.');
      matches.slice(0, 30).forEach(function (entry) {
        var item = document.createElement('li');
        var link = document.createElement('a');
        link.href = '#' + entry.target;
        link.textContent = entry.text;
        if (entry.tab) link.addEventListener('click', function () {
          var tab = document.getElementById(entry.tab);
          if (tab) tab.click();
        });
        item.appendChild(link);
        results.appendChild(item);
      });
    });
  };
})();
