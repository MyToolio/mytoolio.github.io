(() => {
  'use strict';
  const enhanceSelect = select => {
    if (select.dataset.choiceEnhanced === 'true') return;
    const options = [...select.options];
    if (options.length < 2) return;
    const label = [...document.querySelectorAll('label[for]')].find(item => item.htmlFor === select.id);
    const group = document.createElement('div');
    group.className = 'choice-buttons';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label?.textContent.trim() || select.getAttribute('aria-label') || 'Choose an option');
    options.forEach(option => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'choice-button';
      button.textContent = option.textContent.trim();
      button.dataset.value = option.value;
      button.disabled = option.disabled;
      button.setAttribute('aria-pressed', String(option.selected));
      button.addEventListener('click', () => {
        if (select.value === option.value) return;
        select.value = option.value;
        select.dispatchEvent(new Event('change', {bubbles:true}));
        sync();
      });
      group.appendChild(button);
    });
    const sync = () => {
      [...group.children].forEach(button => {
        const active = button.dataset.value === select.value;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });
    };
    select.addEventListener('change', sync);
    select.classList.add('choice-native');
    select.setAttribute('aria-hidden', 'true');
    select.tabIndex = -1;
    select.insertAdjacentElement('afterend', group);
    select.dataset.choiceEnhanced = 'true';
    sync();
  };
  const init = () => document.querySelectorAll('select').forEach(enhanceSelect);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();