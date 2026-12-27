(() => {
  'use strict';
  const setupInstallSupport = () => {
    if (!document.querySelector('link[rel="manifest"]')) {
      const manifest = document.createElement('link');
      manifest.rel = 'manifest';
      manifest.href = './manifest.webmanifest';
      document.head.appendChild(manifest);
    }
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}), {once:true});
    }
    let installPrompt = null;
    const addInstallButton = () => {
      if (document.querySelector('.install-app-button') || !installPrompt) return;
      const nav = document.querySelector('.site-header nav');
      if (!nav) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'install-app-button';
      button.textContent = 'Install Toolio';
      button.setAttribute('aria-label', 'Install Toolio app');
      Object.assign(button.style, {border:'0',borderRadius:'999px',padding:'10px 15px',font:'inherit',fontWeight:'700',cursor:'pointer',background:'#2563eb',color:'#fff',marginInlineStart:'8px'});
      button.addEventListener('click', async () => {
        if (!installPrompt) return;
        button.disabled = true;
        installPrompt.prompt();
        const choice = await installPrompt.userChoice;
        installPrompt = null;
        if (choice?.outcome === 'accepted') button.remove();
        else button.disabled = false;
      });
      nav.appendChild(button);
    };
    window.addEventListener('beforeinstallprompt', event => {
      event.preventDefault();
      installPrompt = event;
      addInstallButton();
    });
    window.addEventListener('appinstalled', () => {
      installPrompt = null;
      document.querySelector('.install-app-button')?.remove();
    });
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true) {
      document.querySelector('.install-app-button')?.remove();
    }
  };
  setupInstallSupport();
  const mobileViewport = () => window.matchMedia('(max-width:760px)').matches;
  const updateViewportClass = () => document.documentElement.classList.toggle('touch-device', mobileViewport());
  updateViewportClass();
  window.addEventListener('resize', updateViewportClass, {passive:true});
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
    const touchMode=()=>window.matchMedia('(max-width:760px)').matches;
    const placePanel=(header,panel)=>{
      const mobile=touchMode(), rect=header.getBoundingClientRect(), top=Math.max(8,rect.bottom+8);
      const set=(k,v)=>panel.style.setProperty(k,v,'important');
      set('position','fixed');set('top',top+'px');set('bottom','auto');
      set('left',mobile?'12px':'50%');set('right',mobile?'12px':'auto');
      set('width',mobile?'auto':'min(760px, calc(100vw - 40px))');
      set('max-width',mobile?'none':'calc(100vw - 40px)');
      set('max-height','calc(100dvh - '+(top+16)+'px)');
      set('overflow-x','hidden');set('overflow-y','auto');
      set('transform',mobile?'none':'translateX(-50%)');set('box-sizing','border-box');
      set('z-index','2147483000');set('display','block');set('padding',mobile?'10px':'14px');
      panel.querySelectorAll('.tool-menu-group').forEach(d=>{d.style.border='1px solid var(--border-color, rgba(148,163,184,.25))';d.style.borderRadius='12px';d.style.marginBottom='8px';d.style.overflow='hidden';});
      panel.querySelectorAll('.tool-menu-group > summary').forEach(s=>{s.style.cursor='pointer';s.style.listStyle='none';s.style.padding=mobile?'13px 12px':'14px 16px';s.style.fontWeight='700';s.style.display='flex';s.style.alignItems='center';});
      panel.querySelectorAll('.tool-menu-links').forEach(g=>{g.style.display='grid';g.style.gridTemplateColumns=mobile?'repeat(2,minmax(0,1fr))':'repeat(3,minmax(0,1fr))';g.style.gap='7px';g.style.padding=mobile?'0 10px 12px':'0 14px 14px';});
      panel.querySelectorAll('.tool-menu-links a').forEach(l=>{l.style.display='block';l.style.minWidth='0';l.style.padding='8px 9px';l.style.borderRadius='8px';l.style.background='rgba(148,163,184,.09)';l.style.fontSize=mobile?'12px':'13px';l.style.whiteSpace='normal';l.style.overflowWrap='anywhere';l.style.textDecoration='none';});
      const cta=panel.querySelector('.tool-menu-cta');if(cta){cta.style.padding='8px 4px 2px';cta.style.textAlign='center';}
    };
    document.querySelectorAll('.site-header').forEach(header=>{
      if(header.querySelector('.tool-menu'))return;
      const nav=header.querySelector('nav');if(!nav)return;
      const details=document.createElement('details');details.className='tool-menu';
      const summary=document.createElement('summary');summary.textContent='All tools';details.appendChild(summary);
      const panel=document.createElement('div');panel.className='tool-mega';
      const groups=[
        ['Popular tools',[['Image compressor','compressor.html'],['Image converter','converter.html'],['Image resizer','resizer.html'],['Word ↔ PDF','word-pdf-converter.html'],['PDF ↔ Images','pdf-to-images.html'],['QR code generator','qr-generator.html'],['Password generator','password-generator.html'],['Word counter','word-counter.html']]],
        ['Images & PDF',[['Image merger','image-merger.html'],['Image cropper','image-cropper.html'],['HEIC to JPG','heic-to-jpg-converter.html'],['SVG to PNG / JPG','svg-to-image-converter.html'],['PDF merger','pdf-merger.html'],['PDF splitter','pdf-splitter.html'],['PDF compressor','pdf-compressor.html']]],
        ['Content creators',[['YouTube thumbnail maker','youtube-thumbnail-maker.html'],['Thumbnail viewer','youtube-thumbnail-viewer.html'],['Thumbnail A/B comparison','thumbnail-ab-compare.html'],['Caption formatter','caption-formatter.html'],['Hashtag generator','hashtag-generator.html'],['YouTube description builder','youtube-description-builder.html'],['YouTube tag helper','youtube-tag-helper.html'],['YouTube chapters formatter','youtube-chapters-formatter.html'],['SRT to VTT','srt-vtt-converter.html'],['UTM link builder','utm-builder.html']]],
        ['SEO & website',[['Meta tag preview','meta-tag-preview.html'],['Robots.txt generator','robots-txt-generator.html'],['JSON-LD schema generator','schema-markup-generator.html']]],
        ['Text, data & developer',[['Text case converter','text-case.html'],['JSON formatter','json-formatter.html'],['CSV ↔ JSON','csv-json-converter.html'],['XML ↔ JSON','xml-json-converter.html'],['Base64 encoder / decoder','base64.html'],['URL encoder / decoder','url-encoder.html'],['Age calculator','age-calculator.html'],['Percentage calculator','percentage-calculator.html']]],
        ['3D, CAD & creative',[['3D model tools','stl-toolkit.html'],['3D resource extractor','3d-resource-extractor.html'],['3D voxelizer','3d-voxelizer.html'],['3D shape designer','3d-studio.html'],['Create keychain / spare part','part-maker.html'],['Image to AutoCAD','image-to-autocad.html'],['GIF frame extractor','gif-extractor.html'],['Vector converter','vector-converter.html']]],
        ['Files & utilities',[['ZIP archive tool','archive-tool.html'],['EPUB to TXT','ebook-converter.html'],['Invoice generator','invoice-generator.html']]]
      ];
      groups.forEach(([heading,items])=>{
        const group=document.createElement('details');group.className='tool-menu-group';
        const title=document.createElement('summary');title.textContent=heading+' · '+items.length;group.appendChild(title);
        const links=document.createElement('div');links.className='tool-menu-links';
        items.forEach(([label,url])=>{const link=document.createElement('a');link.href=url;link.className='menu-live';link.textContent=label;links.appendChild(link);});
        group.appendChild(links);panel.appendChild(group);
        group.addEventListener('toggle',()=>{if(group.open)panel.querySelectorAll('.tool-menu-group').forEach(other=>{if(other!==group)other.open=false;});});
      });
      const cta=document.createElement('div');cta.className='tool-menu-cta';const all=document.createElement('a');all.href='advanced-tools.html';all.textContent='Explore all tools →';cta.appendChild(all);panel.appendChild(cta);
      details.appendChild(panel);nav.insertBefore(details,nav.firstChild);
      details.addEventListener('toggle',()=>{if(details.open)placePanel(header,panel);else panel.style.removeProperty('display');});
      window.addEventListener('resize',()=>{if(details.open)placePanel(header,panel);},{passive:true});
      window.addEventListener('orientationchange',()=>{if(details.open)placePanel(header,panel);},{passive:true});
      document.addEventListener('click',e=>{if(!details.contains(e.target))details.open=false;});
      document.addEventListener('keydown',e=>{if(e.key==='Escape')details.open=false;});
    });
  };

  const init = () => { document.querySelectorAll('select').forEach(enhanceSelect); buildToolMenu(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();