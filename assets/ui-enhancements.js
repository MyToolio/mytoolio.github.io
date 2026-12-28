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
      {name:'Files & utilities',items:[
        ['🗜️','ZIP archive tool','Create and extract ZIP files','archive-tool.html'],['📖','EPUB to TXT','Extract ebook text','ebook-converter.html'],['🧾','Invoice generator','Create printable invoices','invoice-generator.html']
      ]}
    ];
    document.querySelectorAll('.site-header').forEach(header=>{
      if(header.querySelector('.tool-menu'))return;
      const nav=header.querySelector('nav');if(!nav)return;
      const details=document.createElement('details');details.className='tool-menu';
      const summary=document.createElement('summary');summary.textContent='All tools';details.appendChild(summary);
      const panel=document.createElement('div');panel.className='tool-mega';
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
      document.addEventListener('keydown',e=>{if(e.key==='Escape')details.open=false;});
    });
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

  const init = () => {
    addSkipLink();
    document.querySelectorAll('select').forEach(enhanceSelect);
    buildToolMenu();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();