(() => {
'use strict';
const $=(id)=>document.getElementById(id);
const status=(m)=>{const n=$('toolStatus');if(n)n.textContent=m;};
const download=(blob,name)=>{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);};
const tool=document.body.dataset.browserTool;
if(tool==='unit'){
 const factors={length:{m:1,km:1000,cm:.01,mm:.001,mi:1609.344,ft:.3048,in:.0254},weight:{kg:1,g:.001,mg:.000001,lb:.45359237,oz:.028349523125},temperature:null,data:{B:1,KB:1024,MB:1048576,GB:1073741824},area:{'m²':1,'km²':1e6,'cm²':.0001,'ft²':.09290304}};
 const kind=$('kind'),from=$('fromUnit'),to=$('toUnit'),val=$('value'),out=$('result');
 function options(){let k=kind.value,keys=k==='temperature'?['°C','°F','K']:Object.keys(factors[k]);from.innerHTML=to.innerHTML=keys.map(x=>'<option>'+x+'</option>').join('');if(keys.length>1)to.selectedIndex=1;calc();}
 function calc(){let n=Number(val.value),a=from.value,b=to.value,r=n;if(!Number.isFinite(n)){out.value='';return;}if(kind.value==='temperature'){let c=a==='°F'?(n-32)*5/9:a==='K'?n-273.15:n;r=b==='°F'?c*9/5+32:b==='K'?c+273.15:c;}else r=n*factors[kind.value][a]/factors[kind.value][b];out.value=Number(r.toPrecision(10)).toLocaleString(undefined,{maximumFractionDigits:8});}
 kind.addEventListener('change',options);[from,to,val].forEach(x=>x.addEventListener('input',calc));options();
 $('swap').onclick=()=>{let x=from.value;from.value=to.value;to.value=x;calc();};
 $('copyResult').onclick=()=>navigator.clipboard?.writeText(out.value).then(()=>status('Result copied.'));
}
if(tool==='timer'){
 let timer=null,start=0,elapsed=0,mode='timer',laps=0,activeDuration=0;
 const display=$('clock'),input=$('seconds'),lapList=$('laps');
 const duration=()=>Math.max(1,Math.floor(Number(input.value)||60))*1000;
 const currentElapsed=()=>elapsed+(timer?Date.now()-start:0);
 function render(){
  const ms=mode==='timer'?Math.max(0,(activeDuration||duration())-currentElapsed()):currentElapsed();
  const total=Math.floor(ms/100),minutes=Math.floor(total/600),seconds=Math.floor(total/10)%60,tenths=total%10;
  display.textContent=String(minutes).padStart(2,'0')+':'+String(seconds).padStart(2,'0')+'.'+tenths;
 }
 function stop(){if(timer){const spent=currentElapsed();clearInterval(timer);timer=null;elapsed=spent;}render();}
 function tick(){
  if(mode==='timer'&&currentElapsed()>=activeDuration){
   clearInterval(timer);timer=null;elapsed=activeDuration;render();status('Timer finished.');return;
  }
  render();
 }
 $('start').onclick=()=>{
  if(timer)return;
  if(mode==='timer'&&elapsed===0)activeDuration=duration();
  if(mode==='timer'&&elapsed>=activeDuration){elapsed=0;activeDuration=duration();}
  start=Date.now();timer=setInterval(tick,100);tick();
 };
 $('pause').onclick=()=>{stop();status('Paused.');};
 $('reset').onclick=()=>{stop();elapsed=0;activeDuration=duration();lapList.replaceChildren();laps=0;render();status('Reset.');};
 $('lap').onclick=()=>{if(!timer||mode!=='stopwatch')return;laps++;const li=document.createElement('li');li.textContent='Lap '+laps+' — '+display.textContent;lapList.prepend(li);};
 $('mode').onchange=()=>{stop();mode=$('mode').value;input.disabled=mode==='stopwatch';elapsed=0;activeDuration=duration();lapList.replaceChildren();laps=0;render();status(mode==='timer'?'Timer ready.':'Stopwatch ready.');};
 input.addEventListener('change',()=>{if(mode==='timer'&&!timer){elapsed=0;activeDuration=duration();render();}});
 activeDuration=duration();
 render();
}
if(tool==='color'){
 const hex=$('hex'),rgb=$('rgb'),hsl=$('hsl'),swatch=$('swatch');
 function update(src){
  let r,g,b;
  if(src==='hex'){
   let v=hex.value.trim().replace(/^#/,'');
   if(/^[0-9a-f]{3}$/i.test(v))v=v.split('').map(x=>x+x).join('');
   if(!/^[0-9a-f]{6}$/i.test(v))return;
   r=parseInt(v.slice(0,2),16);g=parseInt(v.slice(2,4),16);b=parseInt(v.slice(4,6),16);
  }else if(src==='rgb'){
   const m=rgb.value.trim().match(/^(?:rgb\(\s*)?(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)?$/i);
   if(!m)return;
   [r,g,b]=m.slice(1).map(Number);
   if([r,g,b].some(x=>x>255))return;
  }else{
   const m=hsl.value.trim().match(/^(?:hsl\(\s*)?(\d{1,3}(?:\.\d+)?)\s*,\s*(\d{1,3}(?:\.\d+)?)%\s*,\s*(\d{1,3}(?:\.\d+)?)%\s*\)?$/i);
   if(!m)return;
   const hueValue=Number(m[1]),sat=Number(m[2]),light=Number(m[3]);
   if(hueValue>360||sat>100||light>100)return;
   const H=hueValue/360,S=sat/100,L=light/100;
   const hue=(p,q,t)=>{if(t<0)t++;if(t>1)t--;if(t<1/6)return p+(q-p)*6*t;if(t<1/2)return q;if(t<2/3)return p+(q-p)*(2/3-t)*6;return p;};
   if(!S)r=g=b=L*255;
   else{const q=L<.5?L*(1+S):L+S-L*S,p=2*L-q;r=hue(p,q,H+1/3)*255;g=hue(p,q,H)*255;b=hue(p,q,H-1/3)*255;}
  }
  r=Math.round(r);g=Math.round(g);b=Math.round(b);
  const Hx='#'+[r,g,b].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
  const Rgb='rgb('+r+', '+g+', '+b+')';
  const max=Math.max(r,g,b)/255,min=Math.min(r,g,b)/255,d=max-min,L=(max+min)/2;let H=0,S=0;
  if(d){S=d/(1-Math.abs(2*L-1));if(max===r/255)H=((g-b)/255/d)%6;else if(max===g/255)H=(b-r)/255/d+2;else H=(r-g)/255/d+4;H*=60;if(H<0)H+=360;}
  hex.value=Hx;rgb.value=Rgb;hsl.value='hsl('+Math.round(H)+', '+Math.round(S*100)+'%, '+Math.round(L*100)+'%)';swatch.style.background=Hx;
 }
 hex.addEventListener('input',()=>update('hex'));rgb.addEventListener('input',()=>update('rgb'));hsl.addEventListener('input',()=>update('hsl'));
 $('picker').addEventListener('input',()=>{hex.value=$('picker').value;update('hex');});
 $('copyHex').onclick=async()=>{try{await navigator.clipboard.writeText(hex.value);status('HEX copied.');}catch(_){status('Clipboard access is unavailable in this browser.');}};
 update('hex');
}
if(tool==='markdown'){
 const input=$('markdown'),preview=$('preview');
 const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function render(){let s=esc(input.value);s=s.replace(/^### (.*)$/gm,'<h3>$1</h3>').replace(/^## (.*)$/gm,'<h2>$1</h2>').replace(/^# (.*)$/gm,'<h1>$1</h1>').replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/\*(.*?)\*/g,'<em>$1</em>').replace(/`(.*?)`/g,'<code>$1</code>').replace(/^&gt; (.*)$/gm,'<blockquote>$1</blockquote>').replace(/^[-*] (.*)$/gm,'<li>$1</li>').replace(/(?:<li>.*<\/li>\n?)+/g,m=>'<ul>'+m+'</ul>').replace(/\n/g,'<br>');preview.innerHTML=s||'<p>Your formatted preview will appear here.</p>';}
 input.addEventListener('input',render);$('copyMarkdown').onclick=()=>navigator.clipboard?.writeText(input.value).then(()=>status('Markdown copied.'));$('downloadMarkdown').onclick=()=>download(new Blob([input.value],{type:'text/markdown'}),'document.md');render();
}
if(tool==='symbols'){
 const symbols=['©','®','™','€','£','¥','¢','§','¶','°','±','×','÷','√','∞','≠','≤','≥','≈','→','←','↑','↓','↔','✓','✕','★','☆','♥','♡','•','…','—','–','“','”','‘','’','♠','♣','♦','♪','♫','☀','☁','⚡','🔥','✨','🎯','🚀','😊','😂','❤️','👍','🙏','💡','📌'];
 const grid=$('symbolGrid');symbols.forEach(s=>{let b=document.createElement('button');b.type='button';b.className='symbol-button';b.textContent=s;b.title='Copy '+s;b.onclick=()=>{navigator.clipboard?.writeText(s);status('Copied '+s);};grid.append(b);});
 $('symbolSearch').oninput=()=>{let q=$('symbolSearch').value;[...grid.children].forEach(b=>b.hidden=q&&!b.textContent.includes(q));};
}
if(tool==='lines'){
 const input=$('linesInput'),output=$('linesOutput');
 function run(){let a=input.value.split(/\r?\n/),op=$('operation').value;if(op==='trim')a=a.map(x=>x.trim());if(op==='remove-empty')a=a.filter(x=>x.trim());if(op==='unique'){let seen=new Set();a=a.filter(x=>{let k=$('caseSensitive').checked?x:x.toLowerCase();if(seen.has(k))return false;seen.add(k);return true;});}if(op==='sort')a.sort((x,y)=>x.localeCompare(y,undefined,{numeric:true,sensitivity:$('caseSensitive').checked?'variant':'base'}));if(op==='reverse')a.reverse();output.value=a.join('\n');$('lineCount').textContent=a.length+' lines';}
 $('processLines').onclick=run;$('copyLines').onclick=()=>navigator.clipboard?.writeText(output.value).then(()=>status('Result copied.'));$('downloadLines').onclick=()=>download(new Blob([output.value],{type:'text/plain'}),'cleaned-lines.txt');
}
if(tool==='duplicates'){
 const files=$('files'),list=$('duplicateResults');$('scan').onclick=async()=>{list.innerHTML='';const arr=[...files.files];if(!arr.length){status('Choose files first.');return;}const map=new Map();for(let i=0;i<arr.length;i++){status('Checking '+(i+1)+' of '+arr.length+'…');const buf=await arr[i].arrayBuffer();const hash=await crypto.subtle.digest('SHA-256',buf);const key=[...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,'0')).join('');if(!map.has(key))map.set(key,[]);map.get(key).push(arr[i].name);}let groups=[...map.values()].filter(x=>x.length>1);if(!groups.length)list.textContent='No exact duplicate files found.';groups.forEach(g=>{let p=document.createElement('p');p.textContent=g.join(' = ');list.append(p);});status(groups.length+' duplicate groups found. Files were only read locally.');};
}
if(tool==='annotate'){
 const file=$('imageFile'),canvas=$('canvas'),ctx=canvas.getContext('2d');let img=new Image();file.onchange=()=>{let f=file.files[0];if(!f)return;let u=URL.createObjectURL(f);img.onload=()=>{let scale=Math.min(1,1600/img.width,1600/img.height);canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);ctx.drawImage(img,0,0,canvas.width,canvas.height);URL.revokeObjectURL(u);status('Image ready. Add a label or arrow.');};img.src=u;};
 $('addText').onclick=()=>{if(!canvas.width)return;ctx.font='bold '+Math.max(18,Number($('fontSize').value)||32)+'px IBM Plex Sans, sans-serif';ctx.fillStyle=$('ink').value;ctx.strokeStyle='white';ctx.lineWidth=4;let t=$('annotation').value||'Note';ctx.strokeText(t,24,48);ctx.fillText(t,24,48);};
 $('addArrow').onclick=()=>{if(!canvas.width)return;let x=canvas.width*.25,y=canvas.height*.75;ctx.strokeStyle=$('ink').value;ctx.fillStyle=$('ink').value;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+100,y-80);ctx.stroke();ctx.beginPath();ctx.moveTo(x+100,y-80);ctx.lineTo(x+72,y-78);ctx.lineTo(x+95,y-53);ctx.closePath();ctx.fill();};
 $('downloadImage').onclick=()=>canvas.toBlob(b=>b&&download(b,'annotated-screenshot.png'),'image/png');
}
if(tool==='textimage'){
 const canvas=$('canvas'),ctx=canvas.getContext('2d');function draw(){let w=Math.max(320,Math.min(2400,Number($('width').value)||1200)),h=Math.max(320,Math.min(2400,Number($('height').value)||630));canvas.width=w;canvas.height=h;ctx.fillStyle=$('bg').value;ctx.fillRect(0,0,w,h);ctx.fillStyle=$('fg').value;ctx.textAlign='center';ctx.textBaseline='middle';let size=Math.max(16,Math.min(Number($('fontSize').value)||64,w/5));ctx.font='700 '+size+'px IBM Plex Sans, sans-serif';let words=$('imageText').value.split(/\s+/),lines=[],line='';for(let word of words){let test=line?line+' '+word:word;if(ctx.measureText(test).width>w*.82&&line){lines.push(line);line=word;}else line=test;}if(line)lines.push(line);let lineH=size*1.3,start=h/2-(lines.length-1)*lineH/2;lines.forEach((x,i)=>ctx.fillText(x,w/2,start+i*lineH,w*.86));}
 ['imageText','width','height','fontSize','bg','fg'].forEach(id=>$(id).addEventListener('input',draw));$('download').onclick=()=>canvas.toBlob(b=>b&&download(b,'text-image.png'),'image/png');draw();
}
if(tool==='imageexcel'){
 const file=$('ocrImage'),out=$('ocrText');$('extract').onclick=async()=>{if(!file.files[0]){status('Choose an image first.');return;}status('Loading browser OCR engine…');if(!window.Tesseract){await new Promise((ok,no)=>{let s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';s.onload=ok;s.onerror=no;document.head.append(s);});}status('Recognizing text locally. First run may download language data…');const result=await Tesseract.recognize(file.files[0],$('language').value,{logger:m=>{if(m.status)status(m.status+' '+Math.round((m.progress||0)*100)+'%');}});out.value=result.data.text;status('OCR complete. Review the extracted cells before exporting.');};
 $('exportCsv').onclick=()=>{let rows=out.value.split(/\r?\n/).filter(x=>x.trim()).map(x=>x.split(/\t+|\s{2,}/).map(v=>'"'+v.replace(/"/g,'""')+'"').join(','));download(new Blob([rows.join('\r\n')],{type:'text/csv;charset=utf-8'}),'extracted-table.csv');};
}
})();