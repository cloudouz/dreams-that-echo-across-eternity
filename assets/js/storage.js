(function () {
  'use strict';
  var KEY = 'dreams-toolkit-v1';

  window.initStorage = function () {
    var status = document.getElementById('workspace-status');
    var choice = document.getElementById('save-choice');
    var root = document.getElementById('workspace-panels');
    var items = Array.from(root.querySelectorAll('#p-checklists ul.check li'));
    var fields = Array.from(root.querySelectorAll('#p-plan input, #p-budget input'));
    var progress = root.querySelector('#progress');
    var dialog = document.getElementById('clear-dialog');
    var acknowledge = document.getElementById('clear-ack');
    var confirmClear = document.getElementById('confirm-clear');
    var clearError = document.getElementById('clear-error');
    var budgetIndex = 0;
    if (window.hubData.checklists.itemIds.length !== items.length ||
        window.hubData.budget.fieldIds.length !== root.querySelectorAll('#p-budget input').length) {
      throw new Error('Content identifiers do not match the toolkit.');
    }

    items.forEach(function (item, index) {
      var label = document.createElement('label');
      var checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.dataset.key = window.hubData.checklists.itemIds[index];
      var text = item.querySelector('.txt');
      label.appendChild(checkbox);
      label.appendChild(text);
      item.replaceChildren(label);
    });
    fields.forEach(function (field, index) {
      if (!field.id) field.id = 'budget-entry-' + index;
      if (field.type === 'text' || field.type === 'tel') field.maxLength = 10000;
      field.dataset.storageKey = field.closest('#p-plan') ? field.id : window.hubData.budget.fieldIds[budgetIndex++];
    });
    var checks = items.map(function (item) { return item.querySelector('input'); });

    function updateProgress() {
      var done = checks.filter(function (check) { return check.checked; }).length;
      progress.textContent = done + ' of ' + checks.length + ' done';
    }

    function calculate() {
      var sums = {in: 0, needs: 0, wants: 0};
      root.querySelectorAll('#p-budget .amt').forEach(function (input) {
        var amount = parseFloat(input.value);
        if (Number.isFinite(amount)) sums[input.dataset.g] += amount;
      });
      ['in', 'needs', 'wants'].forEach(function (group) {
        root.querySelector('#t-' + group).textContent = '$' + sums[group].toFixed(2);
      });
      var cushion = parseFloat(root.querySelector('#cushion').value) || 0;
      var left = sums.in - sums.needs - sums.wants - cushion;
      var output = root.querySelector('#leftover');
      output.textContent = '$' + left.toFixed(2);
      output.className = left < 0 ? 'neg' : 'pos';
    }

    function snapshot() {
      var result = {format: 'dreams-toolkit', version: 1, checklists: {}, plan: {}, budget: {}};
      checks.forEach(function (check) { result.checklists[check.dataset.key] = check.checked; });
      fields.forEach(function (field) {
        result[field.closest('#p-plan') ? 'plan' : 'budget'][field.dataset.storageKey] = field.value;
      });
      return result;
    }

    function validate(value) {
      if (!value || typeof value !== 'object' || Array.isArray(value) ||
          value.format !== 'dreams-toolkit' || value.version !== 1) throw new Error('Unrecognized saved data.');
      var expected = snapshot();
      ['checklists', 'plan', 'budget'].forEach(function (group) {
        var entries = value[group];
        if (!entries || typeof entries !== 'object' || Array.isArray(entries)) throw new Error('Invalid ' + group + ' data.');
        var allowed = expected[group];
        if (Object.keys(entries).length !== Object.keys(allowed).length) throw new Error('Incomplete ' + group + ' data.');
        Object.keys(entries).forEach(function (key) {
          if (!Object.prototype.hasOwnProperty.call(allowed, key) ||
              typeof entries[key] !== typeof allowed[key] ||
              (typeof entries[key] === 'string' && entries[key].length > 10000)) {
            throw new Error('Invalid ' + group + ' entry.');
          }
          if (group === 'budget' && entries[key] !== '' && !Number.isFinite(Number(entries[key]))) {
            throw new Error('Invalid budget amount.');
          }
        });
      });
      return value;
    }

    function apply(value) {
      validate(value);
      checks.forEach(function (check) { check.checked = value.checklists[check.dataset.key] === true; });
      fields.forEach(function (field) {
        var entries = value[field.closest('#p-plan') ? 'plan' : 'budget'];
        field.value = entries[field.dataset.storageKey] || '';
      });
      updateProgress();
      calculate();
    }

    function persist() {
      if (!choice.checked) return true;
      try {
        localStorage.setItem(KEY, JSON.stringify(snapshot()));
        return true;
      } catch (error) {
        choice.checked = false;
        status.textContent = 'Could not save on this device. Your entries remain on this page. An older saved copy may remain in this browser.';
        return false;
      }
    }

    root.addEventListener('input', function (event) {
      if (!event.target.matches('#p-plan input, #p-budget input, #p-checklists input')) return;
      updateProgress();
      calculate();
      persist();
    });
    choice.addEventListener('change', function () {
      if (choice.checked) {
        if (!persist()) return;
        if (choice.checked) status.textContent = 'Your toolkit is saved in this browser on this device.';
      } else {
        choice.checked = true;
        status.textContent = 'To stop saving and remove your entries, use Clear my data.';
      }
    });

    document.getElementById('clear-data').addEventListener('click', function () {
      acknowledge.checked = false;
      confirmClear.disabled = true;
      clearError.textContent = '';
      if (typeof dialog.showModal !== 'function') {
        status.textContent = 'The confirmation dialog is unavailable in this browser. No data was cleared.';
        return;
      }
      dialog.showModal();
      document.getElementById('cancel-clear').focus();
    });
    document.getElementById('cancel-clear').addEventListener('click', function () {
      dialog.close();
    });
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close();
    });
    acknowledge.addEventListener('change', function () {
      confirmClear.disabled = !acknowledge.checked;
    });
    confirmClear.addEventListener('click', function () {
      if (!acknowledge.checked) return;
      try {
        localStorage.removeItem(KEY);
      } catch (error) {
        clearError.textContent = 'Could not remove saved data. Check your browser storage settings.';
        return;
      }
      choice.checked = false;
      checks.forEach(function (check) { check.checked = false; });
      fields.forEach(function (field) { field.value = ''; });
      updateProgress();
      calculate();
      dialog.close();
      status.textContent = 'Checklist progress, budget entries, and emergency-plan entries were cleared.';
    });

    document.getElementById('print-plan').addEventListener('click', function () {
      window.print();
    });

    try {
      var saved = localStorage.getItem(KEY);
      if (saved !== null) {
        apply(JSON.parse(saved));
        choice.checked = true;
        status.textContent = 'Your saved toolkit was loaded from this browser.';
      }
    } catch (error) {
      status.textContent = 'Saved data could not be read. Your current entries have not been overwritten.';
    }
    updateProgress();
    calculate();
  };
})();
