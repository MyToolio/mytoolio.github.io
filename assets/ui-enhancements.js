(() => {
  'use strict';
  const applyUnifiedTheme = () => {
    if (!document.querySelector('link[data-toolio-unified-theme]')) {
      const theme = document.createElement('link');
      theme.rel = 'stylesheet';
      theme.href = '/assets/styles.css?v=20261229-unified-theme';
      theme.dataset.toolioUnifiedTheme = 'true';
      document.head.appendChild(theme);
    }
    let themeMetas = [...document.querySelectorAll('meta[name="theme-color"]')];
    if (!themeMetas.length) {
      const meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
      themeMetas = [meta];
    }
    themeMetas.forEach(meta => meta.setAttribute('content', '#5946d8'));
  };
  applyUnifiedTheme();
  const setupInstallSupport = () => {
    if (!document.querySelector('link[rel="manifest"]')) {
      const manifest = document.createElement('link');
      manifest.rel = 'manifest';
      manifest.href = '/manifest.webmanifest';
      document.head.appendChild(manifest);
    }
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}), {once:true});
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
    const mobile=()=>window.matchMedia('(max-width:760px)').matches;
    const groups=[
      {name:'Popular tools',items:[
        ['🗜️','Image compressor','Reduce image file size','compressor.html'],['🔄','Image converter','JPG, PNG and WebP','converter.html'],['📐','Image resizer','Resize images quickly','resizer.html'],['📄','Word ↔ PDF','Convert documents','word-pdf-converter.html'],['🖼️','PDF ↔ Images','Convert pages and pictures','pdf-to-images.html'],['▦','QR code generator','Create QR codes','qr-generator.html'],['🔐','Password generator','Strong random passwords','password-generator.html'],['✍️','Word counter','Count words and characters','word-counter.html']
      ]},
      {name:'Images & PDF',items:[
        ['🧩','Image merger','Combine multiple images','image-merger.html'],['✂️','Image cropper','Crop with preset ratios','image-cropper.html'],['📱','HEIC to JPG','Convert phone photos','heic-to-jpg-converter.html'],['🎨','SVG to PNG / JPG','Export vector images','svg-to-image-converter.html'],['📚','PDF merger','Combine PDF files','pdf-merger.html'],['✂️','PDF splitter','Extract pages from PDF','pdf-splitter.html'],['📉','PDF compressor','Reduce PDF file size','pdf-compressor.html']
      ]},
      {name:'Content creators',items:[
        ['▶️','YouTube thumbnail maker','Design video thumbnails','youtube-thumbnail-maker.html'],['🔎','Thumbnail viewer','Preview YouTube thumbnails','youtube-thumbnail-viewer.html'],['🆚','Thumbnail A/B compare','Compare two designs','thumbnail-ab-compare.html'],['💬','Caption formatter','Format captions and subtitles','caption-formatter.html'],['#️⃣','Hashtag generator','Find relevant hashtags','hashtag-generator.html'],['📝','Description builder','Structure video descriptions','youtube-description-builder.html'],['🏷️','YouTube tag helper','Prepare video tags','youtube-tag-helper.html'],['⏱️','Chapters formatter','Format timestamp chapters','youtube-chapters-formatter.html'],['🎞️','SRT to VTT','Convert subtitle formats','srt-vtt-converter.html'],['🔗','UTM link builder','Build campaign URLs','utm-builder.html']
      ]},
      {name:'SEO & website',items:[
        ['🔍','Meta tag preview','Preview search snippets','meta-tag-preview.html'],['🤖','Robots.txt generator','Create robots rules','robots-txt-generator.html'],['🧱','Schema generator','Generate JSON-LD markup','schema-markup-generator.html']
      ]},
      {name:'Text, data & developer',items:[
        ['Aa','Text case converter','Change text capitalization','text-case.html'],['{ }','JSON formatter','Format and validate JSON','json-formatter.html'],['📊','CSV ↔ JSON','Convert tabular data','csv-json-converter.html'],['🧾','XML ↔ JSON','Convert structured data','xml-json-converter.html'],['🔡','Base64 encoder','Encode and decode text','base64.html'],['🔗','URL encoder','Encode and decode URLs','url-encoder.html'],['🎂','Age calculator','Calculate exact age','age-calculator.html'],['％','Percentage calculator','Solve percentage problems','percentage-calculator.html']
      ]},
      {name:'3D, CAD & creative',items:[
        ['🧊','3D model toolkit','Merge and repair STL','stl-toolkit.html'],['📐','CAD converter','Convert DXF and SVG drawings','cad-converter.html'],['🗂️','3D resource extractor','Extract model textures','3d-resource-extractor.html'],['🧱','3D voxelizer','Convert meshes to voxels','3d-voxelizer.html'],['📦','3D shape designer','Create simple 3D shapes','3d-studio.html'],['🔩','Part maker','Create keychains and parts','part-maker.html'],['📐','Image to AutoCAD','Trace image to DXF','image-to-autocad.html'],['🎞️','GIF frame extractor','Extract animated frames','gif-extractor.html'],['✒️','Vector converter','Convert raster to SVG','vector-converter.html']
      ]},
      {name:'Browser tools',items:[
        ['📏','Unit converter','Convert length, weight, area, data and temperature','unit-converter.html'],
        ['⏱️','Timer & stopwatch','A simple browser timer and lap stopwatch','timer-stopwatch.html'],
        ['🎨','Color converter','Convert HEX, RGB and HSL colors','color-converter.html'],
        ['✍️','Markdown editor','Write Markdown with a live preview','markdown-editor.html'],
        ['✨','Symbols & emoji','Find and copy useful symbols and emoji','symbols-emoji.html'],
        ['🖼️','Text to image','Create a downloadable text graphic','text-to-image.html'],
        ['↕️','Line tools','Sort, clean and deduplicate text lines','line-tools.html'],
        ['🔎','Duplicate file finder','Find exact duplicate files by file hash','duplicate-file-finder.html'],
        ['🖍️','Screenshot annotator','Add labels and arrows to screenshots','screenshot-annotator.html'],
        ['📊','Image to Excel','Extract table text from images with browser OCR','image-to-excel.html']
      ]},
      {name:'Files & utilities',items:[
        ['🗜️','ZIP archive tool','Create and extract ZIP files','archive-tool.html'],['📖','EPUB to TXT','Extract ebook text','ebook-converter.html'],['🧾','Invoice generator','Create printable invoices','invoice-generator.html']
      ]}
    ];
    document.querySelectorAll('.site-header').forEach(header=>{
      if(header.querySelector('.tool-menu'))return;
      const nav=header.querySelector('nav');if(!nav)return;
      const details=document.createElement('details');details.className='tool-menu';
      const summary=document.createElement('summary');summary.textContent='All tools';summary.setAttribute('aria-controls','tool-menu-panel');details.appendChild(summary);
      const panel=document.createElement('div');panel.id='tool-menu-panel';panel.className='tool-mega';
      const top=document.createElement('div');top.className='tool-menu-top';
      const heading=document.createElement('div');heading.className='tool-menu-heading';heading.innerHTML='<strong>Explore all tools</strong><span>Choose a tool and get things done.</span>';
      const search=document.createElement('input');search.type='search';search.className='tool-menu-search';search.placeholder='Search tools…';search.setAttribute('aria-label','Search all tools');
      top.append(heading,search);panel.appendChild(top);
      const chips=document.createElement('div');chips.className='tool-menu-categories';
      const allChip=document.createElement('button');allChip.type='button';allChip.className='active';allChip.textContent='All';chips.appendChild(allChip);
      const sections=[];
      groups.forEach((group,index)=>{
        const chip=document.createElement('button');chip.type='button';chip.textContent=group.name;chip.dataset.group=String(index);chips.appendChild(chip);
        const section=document.createElement('section');section.className='tool-menu-section';section.dataset.group=String(index);
        const title=document.createElement('h3');title.textContent=group.name;section.appendChild(title);
        const grid=document.createElement('div');grid.className='tool-menu-cards';
        group.items.forEach(([icon,name,desc,url])=>{
          const a=document.createElement('a');a.className='tool-menu-card';a.href='/'+url;
          const thumb=document.createElement('span');thumb.className='tool-menu-thumb';thumb.textContent=icon;
          const copy=document.createElement('span');copy.className='tool-menu-copy';
          const label=document.createElement('strong');label.textContent=name;
          const detail=document.createElement('small');detail.textContent=desc;
          copy.append(label,detail);a.append(thumb,copy);grid.appendChild(a);
        });
        section.appendChild(grid);sections.push(section);panel.appendChild(section);
      });
      panel.insertBefore(chips,panel.children[1]);
      const noResults=document.createElement('p');noResults.className='home-search-empty';noResults.setAttribute('role','status');noResults.textContent='No tools match your search. Try another keyword or category.';noResults.hidden=true;panel.appendChild(noResults);
      const cta=document.createElement('div');cta.className='tool-menu-cta';const all=document.createElement('a');all.href='/advanced-tools.html';all.textContent='View complete tools library →';cta.appendChild(all);panel.appendChild(cta);
      const filter=(query,group)=>{
        const q=query.trim().toLowerCase();let visible=0;
        sections.forEach((section,i)=>{
          const chosen=group==='all'||group===String(i);let matches=0;
          section.querySelectorAll('.tool-menu-card').forEach(card=>{
            const ok=chosen&&(!q||card.textContent.toLowerCase().includes(q));card.hidden=!ok;if(ok)matches++;
          });
          section.hidden=matches===0;visible+=matches;
        });
        noResults.hidden=visible!==0;
        cta.hidden=!!q||group!=='all';
      };
      search.addEventListener('input',()=>filter(search.value,activeGroup));
      let activeGroup='all';
      chips.addEventListener('click',e=>{
        const b=e.target.closest('button');if(!b)return;
        activeGroup=b.dataset.group??'all';
        chips.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));
        filter(search.value,activeGroup);
      });
      header.insertBefore(details,nav);
      panel.classList.add('tool-menu-panel');
      panel.style.display='none';
      document.body.appendChild(panel);
      const position=()=>{
        const r=header.getBoundingClientRect(),isMobile=mobile(),topPos=isMobile?Math.max(8,Math.min(r.bottom+6,84)):Math.max(8,r.bottom+8);
        Object.assign(panel.style,{position:'fixed',top:topPos+'px',left:isMobile?'8px':'50%',right:isMobile?'8px':'auto',width:isMobile?'auto':'min(960px, calc(100vw - 32px))',maxWidth:isMobile?'none':'calc(100vw - 32px)',maxHeight:'calc(100dvh - '+(topPos+8)+'px)',overflowY:'auto',overscrollBehavior:'contain',WebkitOverflowScrolling:'touch',boxSizing:'border-box',transform:isMobile?'none':'translateX(-50%)',zIndex:'2147483000',display:'block'});
      };
      details.addEventListener('toggle',()=>{if(details.open){panel.classList.add('is-open');position();search.value='';activeGroup='all';chips.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('active',i===0));filter('','all');search.focus({preventScroll:true});}else{panel.classList.remove('is-open');panel.style.display='none';}});
      window.addEventListener('resize',()=>{if(details.open)position();},{passive:true});
      document.addEventListener('click',e=>{if(!details.contains(e.target)&&!panel.contains(e.target))details.open=false;});
      document.addEventListener('keydown',e=>{if(e.key==='Escape'&&details.open){e.preventDefault();details.open=false;summary.focus({preventScroll:true});}});
    });
  };


  // Lightweight consent preferences. No optional trackers or ad scripts are loaded by this UI.
  const CONSENT_KEY = 'toolio-consent-v1';
  const readConsent = () => {
    try {
      const value = JSON.parse(localStorage.getItem(CONSENT_KEY) || 'null');
      return value && value.version === 1 ? value : null;
    } catch (_) { return null; }
  };
  const saveConsent = (analytics, advertising) => {
    const value = {version:1, necessary:true, analytics:!!analytics, advertising:!!advertising, updatedAt:new Date().toISOString()};
    try { localStorage.setItem(CONSENT_KEY, JSON.stringify(value)); } catch (_) {}
    window.dispatchEvent(new CustomEvent('toolio:consentchange', {detail:value}));
    return value;
  };
  const initConsentUI = () => {
    if (document.querySelector('.toolio-consent-root')) return;
    const root = document.createElement('section');
    root.className = 'toolio-consent-root';
    root.setAttribute('aria-label','Cookie and privacy preferences');
    root.innerHTML = `
      <div class="toolio-consent-banner" role="region" aria-labelledby="toolio-consent-title" hidden>
        <div class="toolio-consent-copy">
          <strong id="toolio-consent-title">Your privacy choices</strong>
          <p>Toolio uses essential browser storage for site functions. Optional analytics and advertising storage stay off unless you choose to allow them.</p>
          <a href="/privacy.html">Privacy policy</a>
        </div>
        <div class="toolio-consent-actions">
          <button type="button" data-consent="reject">Reject optional</button>
          <button type="button" data-consent="customize">Customize</button>
          <button type="button" data-consent="accept" class="primary">Accept all</button>
        </div>
      </div>
      <div class="toolio-consent-panel" role="dialog" aria-modal="true" aria-labelledby="toolio-preferences-title" hidden>
        <div class="toolio-consent-panel-card">
          <button type="button" class="toolio-consent-close" data-consent="close" aria-label="Close preferences">×</button>
          <span class="toolio-consent-eyebrow">TOOLIO PRIVACY CENTER</span>
          <h2 id="toolio-preferences-title">Cookie preferences</h2>
          <p>Choose which optional technologies Toolio may use. You can change these choices at any time. Essential storage is always active because it is needed for basic site functions and to remember your choices.</p>
          <div class="toolio-consent-option"><div><strong>Essential</strong><small>Required for core site functions and storing your privacy choice.</small></div><span class="toolio-consent-required">Always on</span></div>
          <label class="toolio-consent-option"><div><strong>Analytics</strong><small>Would help us understand visits and improve the website. Not currently enabled.</small></div><input type="checkbox" data-consent-toggle="analytics"></label>
          <label class="toolio-consent-option"><div><strong>Advertising</strong><small>Would allow advertising-related storage and personalization where applicable. Ads are not currently enabled.</small></div><input type="checkbox" data-consent-toggle="advertising"></label>
          <div class="toolio-consent-panel-actions">
            <button type="button" data-consent="reject">Reject optional</button>
            <button type="button" data-consent="save" class="primary">Save my choices</button>
          </div>
          <p class="toolio-consent-note">Your settings are saved in this browser. This preference center does not itself load advertising or analytics scripts.</p>
        </div>
      </div>
    `;
    document.body.appendChild(root);
    const banner = root.querySelector('.toolio-consent-banner');
    const panel = root.querySelector('.toolio-consent-panel');
    const analytics = root.querySelector('[data-consent-toggle="analytics"]');
    const advertising = root.querySelector('[data-consent-toggle="advertising"]');
    let lastFocus = null;
    const openPanel = () => {
      const current = readConsent();
      analytics.checked = !!current?.analytics;
      advertising.checked = !!current?.advertising;
      lastFocus = document.activeElement;
      panel.hidden = false;
      root.querySelector('[data-consent="close"]').focus();
    };
    const closePanel = () => {
      const wasOpen = !panel.hidden;
      panel.hidden = true;
      if (!wasOpen) return;
      if (lastFocus && typeof lastFocus.focus === 'function' && !lastFocus.closest('[hidden]')) {
        lastFocus.focus();
      } else if (settings.isConnected) {
        settings.focus();
      }
    };
    const closeBanner = () => { banner.hidden = true; };
    const accept = () => { saveConsent(true,true); closeBanner(); closePanel(); };
    const reject = () => { saveConsent(false,false); closeBanner(); closePanel(); };
    root.addEventListener('click', event => {
      const button = event.target.closest('[data-consent]');
      if (!button) return;
      const action = button.dataset.consent;
      if (action === 'accept') accept();
      if (action === 'reject') reject();
      if (action === 'customize') openPanel();
      if (action === 'close') closePanel();
      if (action === 'save') { saveConsent(analytics.checked,advertising.checked); closeBanner(); closePanel(); }
    });
    document.addEventListener('keydown', event => {
      if (panel.hidden) return;
      if (event.key === 'Escape') { closePanel(); return; }
      if (event.key !== 'Tab') return;
      const focusable = Array.from(panel.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href],[tabindex]')).filter(el => el.offsetParent !== null);
      if (!focusable.length) { event.preventDefault(); return; }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    if (!readConsent()) banner.hidden = false;
    const settings = document.createElement('button');
    settings.type = 'button';
    settings.className = 'toolio-cookie-settings';
    settings.textContent = 'Cookie settings';
    settings.addEventListener('click', openPanel);
    const footer = document.querySelector('footer');
    if (footer) {
      const footerLinks = footer.querySelector(':scope > div');
      (footerLinks || footer).appendChild(settings);
    }
  };

  const addSkipLink = () => {
    const main = document.querySelector('main');
    const header = document.querySelector('.site-header');
    if (!main || !header || document.querySelector('.skip-link')) return;
    if (!main.id) main.id = 'main-content';
    main.tabIndex = -1;
    const link = document.createElement('a');
    link.className = 'skip-link';
    link.href = '#' + main.id;
    link.textContent = 'Skip to main content';
    header.parentNode.insertBefore(link, header);
  };


  const initHomepageSearch = () => {
    const input=document.getElementById('homeToolSearch');
    const results=document.getElementById('homeToolSearchResults');
    if(!input||!results)return;
    const source=[...document.querySelectorAll('.tool-menu-panel .tool-menu-card')].map(card=>({
      href:card.getAttribute('href'),
      icon:card.querySelector('.tool-menu-thumb')?.textContent.trim()||'✦',
      name:card.querySelector('strong')?.textContent.trim()||'Tool',
      desc:card.querySelector('small')?.textContent.trim()||'',
      category:card.closest('.tool-menu-section')?.querySelector('h3')?.textContent.trim()||'Other tools'
    })).filter(item=>item.href&&item.name);
    const chips=document.createElement('div');chips.className='home-search-categories';chips.setAttribute('aria-label','Filter tools by category');
    const categories=['All tools',...new Set(source.map(item=>item.category))];
    let activeCategory='All tools';
    const close=()=>{results.hidden=true;input.setAttribute('aria-expanded','false')};
    const render=()=>{
      const query=input.value.trim().toLocaleLowerCase();
      results.replaceChildren();
      if(!query&&activeCategory==='All tools'){close();return;}
      const matches=source.filter(item=>(activeCategory==='All tools'||item.category===activeCategory)&&(!query||(item.name+' '+item.desc+' '+item.category).toLocaleLowerCase().includes(query))).slice(0,8);
      if(!matches.length){
        const empty=document.createElement('div');empty.className='home-search-empty';empty.textContent='No tools found. Try another keyword or category.';results.appendChild(empty);
      }else{
        matches.forEach(item=>{
          const link=document.createElement('a');link.href=item.href;
          const icon=document.createElement('span');icon.textContent=item.icon;
          const copy=document.createElement('span');const name=document.createElement('strong');name.textContent=item.name;const desc=document.createElement('small');desc.textContent=item.category+' · '+item.desc;copy.append(name,desc);link.append(icon,copy);results.appendChild(link);
        });
      }
      const count=document.createElement('div');count.className='home-search-count';count.textContent=matches.length+' matching tools shown';results.appendChild(count);
      results.hidden=false;input.setAttribute('aria-expanded','true');
    };
    categories.forEach(category=>{
      const button=document.createElement('button');button.type='button';button.textContent=category;button.setAttribute('aria-pressed',String(category===activeCategory));
      button.addEventListener('click',()=>{
        activeCategory=category;
        chips.querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
        render();
      });
      chips.appendChild(button);
    });
    input.insertAdjacentElement('afterend',chips);
    input.addEventListener('input',render);
    input.addEventListener('keydown',event=>{
      if(event.key==='Escape'){close();input.blur();}
      if(event.key==='Enter'&&!results.hidden){const first=results.querySelector('a');if(first)location.href=first.href;}
    });
    document.addEventListener('click',event=>{if(!event.target.closest('.home-tool-search'))close();});
    document.addEventListener('focusin',event=>{if(!event.target.closest('.home-tool-search'))close();});
    input.addEventListener('focus',()=>{if(input.value.trim()||activeCategory!=='All tools')render();});
  };

  const initToolDirectory = () => {
    const grid=document.getElementById('homeDirectoryGrid');
    const filters=document.getElementById('homeDirectoryFilters');
    const count=document.getElementById('homeDirectoryCount');
    if(!grid||!filters||!count)return;
    const source=[...document.querySelectorAll('.tool-menu-panel .tool-menu-card')].map(card=>({
      href:card.getAttribute('href'),
      icon:card.querySelector('.tool-menu-thumb')?.textContent.trim()||'✦',
      name:card.querySelector('strong')?.textContent.trim()||'Tool',
      desc:card.querySelector('small')?.textContent.trim()||'',
      category:card.closest('.tool-menu-section')?.querySelector('h3')?.textContent.trim()||'Other tools'
    })).filter(item=>item.href&&item.name);
    const descriptions={
      'Image compressor':'Shrink JPG, PNG and WebP files. Compare the result and choose the quality you need.',
      'Image converter':'Change an image between JPG, PNG and WebP formats.',
      'Image resizer':'Set exact pixel dimensions or prepare an image for a common use.',
      'Word ↔ PDF':'Convert DOCX files to PDF, or extract PDF text into an editable Word document.',
      'PDF ↔ Images':'Turn PDF pages into image files, or combine pictures into a PDF.',
      'QR code generator':'Make a QR code from a website link or plain text and download it.',
      'Password generator':'Create a random password and choose its length and character types.',
      'Word counter':'Count words, characters and estimated reading time as you type.',
      'Image merger':'Join several pictures into one horizontal, vertical or grid image.',
      'Image cropper':'Crop a picture to a square, portrait, landscape or custom frame.',
      'HEIC to JPG':'Convert iPhone HEIC photos into widely compatible JPG images.',
      'SVG to PNG / JPG':'Export an SVG graphic as a PNG or JPG at your chosen size.',
      'PDF merger':'Combine multiple PDF documents into one file in your chosen order.',
      'PDF splitter':'Extract selected pages from a PDF into separate files.',
      'PDF compressor':'Reduce a PDF file size using the available optimization options.',
      'YouTube thumbnail maker':'Create a 1280 × 720 video thumbnail with an image and headline.',
      'Thumbnail viewer':'Preview the thumbnail images available for a public YouTube video.',
      'Thumbnail A/B compare':'Compare thumbnail designs side by side at full and small sizes.',
      'Caption formatter':'Clean up social captions, line breaks and character counts.',
      'Hashtag generator':'Generate editable hashtag ideas from a topic or keyword.',
      'Description builder':'Organize a YouTube description, links and timestamp chapters.',
      'YouTube tag helper':'Prepare video tag ideas and check the combined character limit.',
      'Chapters formatter':'Format video timestamps and check chapter order and spacing.',
      'SRT to VTT':'Convert subtitle files between SRT and WebVTT formats.',
      'UTM link builder':'Add campaign tracking parameters to a URL for analytics.',
      'Meta tag preview':'Preview how a page may appear in search and social sharing.',
      'Robots.txt generator':'Build a robots.txt file with crawler rules and sitemap location.',
      'Schema generator':'Create starter JSON-LD structured data for a webpage.',
      'Text case converter':'Switch between uppercase, lowercase, title case and other text styles.',
      'JSON formatter':'Format, minify and validate JSON, with clear error feedback.',
      'CSV ↔ JSON':'Convert CSV tables to JSON and JSON data back to CSV.',
      'XML ↔ JSON':'Convert structured data between XML and JSON.',
      'Base64 encoder':'Encode text to Base64 or decode Base64 back into readable text.',
      'URL encoder':'Encode or decode URL components and form-style data.',
      'Age calculator':'Calculate your age in years, months and days from a birth date.',
      'Percentage calculator':'Calculate a percentage, discount or percentage change.',
      '3D model toolkit':'Work with STL meshes: combine models, clean geometry and preview results.',
      'CAD converter':'Convert supported DXF drawings and simple SVG geometry.',
      '3D resource extractor':'Extract embedded images and texture resources from GLB or glTF models.',
      '3D voxelizer':'Turn a 3D mesh into block-style voxel geometry and export an STL.',
      '3D shape designer':'Build simple parametric 3D shapes and inspect the model preview.',
      'Part maker':'Create dimension-based printable parts and keychain designs.',
      'Image to AutoCAD':'Trace a high-contrast image into simple DXF drawing geometry.',
      'GIF frame extractor':'Preview an animated GIF and save its frames as separate images.',
      'Vector converter':'Trace a raster image into scalable SVG artwork.',
      'Unit converter':'Convert common units for length, weight, area, temperature and data.',
      'Timer & stopwatch':'Run a countdown timer or measure elapsed time with a stopwatch.',
      'Color converter':'Convert color values between HEX, RGB and HSL.',
      'Markdown editor':'Write Markdown and see a live formatted preview.',
      'Symbols & emoji':'Find and copy symbols, special characters and emoji.',
      'Text to image':'Turn a short text design into a downloadable image graphic.',
      'Line tools':'Sort, clean, trim and remove duplicate lines from text.',
      'Duplicate file finder':'Compare selected files by hash to find exact duplicates.',
      'Screenshot annotator':'Add labels and arrows to a screenshot before exporting it.',
      'Image to Excel':'Use browser OCR to extract table text from an image for spreadsheet use.',
      'ZIP archive tool':'Create ZIP archives, inspect their contents and extract files.',
      'EPUB to TXT':'Extract readable chapter text from an unprotected EPUB ebook.',
      'Invoice generator':'Create a printable invoice with items, discounts and tax.'
    };
    const searchWrap=document.createElement('div');searchWrap.className='home-directory-search';
    const search=document.createElement('input');search.type='search';search.placeholder='What are you trying to do? e.g. compress a photo, merge PDFs…';search.setAttribute('aria-label','Search tools by name or task');search.autocomplete='off';
    const searchIcon=document.createElement('span');searchIcon.textContent='⌕';searchIcon.setAttribute('aria-hidden','true');
    searchWrap.append(searchIcon,search);filters.before(searchWrap);
    const categories=['All tools',...new Set(source.map(item=>item.category))];
    let active='All tools';
    const render=()=>{
      const query=search.value.trim().toLocaleLowerCase();
      const shown=source.filter(item=>(active==='All tools'||item.category===active)&&(!query||(item.name+' '+item.desc+' '+(descriptions[item.name]||'')+' '+item.category).toLocaleLowerCase().includes(query)));
      grid.replaceChildren();
      shown.forEach(item=>{
        const a=document.createElement('a');a.className='home-directory-card';a.href=item.href;
        const icon=document.createElement('span');icon.className='home-directory-icon';icon.textContent=item.icon;
        const copy=document.createElement('span');copy.className='home-directory-copy';
        const category=document.createElement('small');category.className='home-directory-category';category.textContent=item.category;
        const name=document.createElement('strong');name.textContent=item.name;
        const desc=document.createElement('span');desc.className='home-directory-description';desc.textContent=descriptions[item.name]||item.desc;
        const action=document.createElement('span');action.className='home-directory-action';action.textContent='Open tool';
        copy.append(category,name,desc,action);
        const arrow=document.createElement('span');arrow.className='home-directory-arrow';arrow.textContent='↗';
        a.append(icon,copy,arrow);grid.appendChild(a);
      });
      count.textContent=query||active!=='All tools'?'Showing '+shown.length+' matching tools.': 'Showing all '+shown.length+' tools across '+(categories.length-1)+' categories.';
      grid.setAttribute('aria-label',shown.length+' matching tools');
      if(!shown.length){const empty=document.createElement('div');empty.className='home-directory-empty';empty.textContent='No tools match that search. Try a different word or choose another category.';grid.appendChild(empty);}
    };
    categories.forEach(category=>{
      const button=document.createElement('button');button.type='button';button.textContent=category;button.setAttribute('aria-pressed',String(category===active));
      button.addEventListener('click',()=>{
        active=category;
        filters.querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
        render();
      });
      filters.appendChild(button);
    });
    search.addEventListener('input',render);
    render();
  };

  const init = () => {
    addSkipLink();
    document.querySelectorAll('select').forEach(enhanceSelect);
    buildToolMenu();
    initHomepageSearch();
    initToolDirectory();
    initConsentUI();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();