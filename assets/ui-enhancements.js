(() => {
  'use strict';
  const isTouchDevice = (navigator.maxTouchPoints > 0) || ('ontouchstart' in window);
  document.documentElement.classList.toggle('touch-device', isTouchDevice);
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

  const buildToolMenu = () => {
    document.querySelectorAll('.site-header').forEach(header => {
      if (header.querySelector('.tool-menu')) return;
      const nav = header.querySelector('nav');
      if (!nav) return;
      const details = document.createElement('details');
      details.className = 'tool-menu';
      const summary = document.createElement('summary');
      summary.textContent = 'All tools';
      details.appendChild(summary);
      const panel = document.createElement('div');
      panel.className = 'tool-mega';
      const groups = [
        ['File converters', [['3D Model Designer','3d-studio.html#shape','live'],['Image','converter.html','live'],['Image to SVG vector','vector-converter.html','live'],['CAD','advanced-tools.html#cad'],['Document','pdf-to-images.html','live'],['Word ↔ PDF converter','word-pdf-converter.html','live'],['EPUB to TXT','ebook-converter.html','live'],['ZIP archive tool','archive-tool.html','live']]],
        ['Images & PDF', [['Image compressor','compressor.html','live'],['Image resizer','resizer.html','live'],['Image merger','image-merger.html','live'],['PDF merger','pdf-merger.html','live'],['PDF splitter','pdf-splitter.html','live'],['PDF compressor','pdf-compressor.html','live'],['PDF ↔ Images','pdf-to-images.html','live']]],
        ['Text & Developer', [['Word counter','word-counter.html','live'],['Text case converter','text-case.html','live'],['JSON formatter','json-formatter.html','live'],['Base64 encoder / decoder','base64.html','live'],['URL encoder / decoder','url-encoder.html','live'],['QR code generator','qr-generator.html','live']]],
        ['3D model tools', [['Merge 3D models','stl-toolkit.html','live'],['3D model compressor','stl-toolkit.html','live'],['3D resource extractor','advanced-tools.html#extract-3d'],['3D voxelizer','advanced-tools.html#voxelizer'],['3D model designer','advanced-tools.html#designer'],['Image to AutoCAD','advanced-tools.html#image-autocad'],['Mesh cleanup','stl-toolkit.html','live']]],
        ['Creative 3D tools', [['Create 3D height map','3d-studio.html#height-map','live'],['Create spare part','advanced-tools.html#spare-part'],['Create keychain','advanced-tools.html#keychain'],['Create lithophane','3d-studio.html#lithophane','live'],['GIF image extractor','gif-extractor.html','live'],['Text to STL','3d-studio.html#text','live']]]
      ];
      groups.forEach(([heading, items]) => {
        const section=document.createElement('section');
        const h=document.createElement('h3'); h.textContent=heading; section.appendChild(h);
        items.forEach(([label,url,status])=>{
          if(status==='live'){
            const a=document.createElement('a');a.href=url;a.className='menu-live';a.textContent=label;
            const tag=document.createElement('em');tag.textContent='READY';a.appendChild(tag);section.appendChild(a);
          } else {
            const a=document.createElement('a');a.href=url;a.className='menu-soon';a.textContent=label;
            const tag=document.createElement('em');tag.textContent='SOON';a.appendChild(tag);section.appendChild(a);
          }
        });
        panel.appendChild(section);
      });
      const cta=document.createElement('div');cta.className='tool-menu-cta';
      const all=document.createElement('a');all.href='advanced-tools.html';all.textContent='Explore the full toolbox →';cta.appendChild(all);panel.appendChild(cta);
      details.appendChild(panel);nav.insertBefore(details,nav.firstChild);
      document.addEventListener('click',event=>{if(!details.contains(event.target))details.open=false;});
      document.addEventListener('keydown',event=>{if(event.key==='Escape')details.open=false;});
    });
  };

  const init = () => { document.querySelectorAll('select').forEach(enhanceSelect); buildToolMenu(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();