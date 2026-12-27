import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {STLLoader} from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/STLLoader.js';
import {STLExporter} from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/exporters/STLExporter.js';
import {SimplifyModifier} from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/modifiers/SimplifyModifier.js';
import {mergeGeometries,mergeVertices} from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/utils/BufferGeometryUtils.js';
(()=>{'use strict';const $=id=>document.getElementById(id);let mode='merge',scene,camera,renderer,model=null,output=null,webglReady=false,busy=false;const status=m=>$('status').textContent=m;function init(){const host=$('preview');scene=new THREE.Scene();scene.background=new THREE.Color(0xf4f7fc);camera=new THREE.PerspectiveCamera(40,1,.1,2000);camera.position.set(100,90,130);try{renderer=new THREE.WebGLRenderer({antialias:true});webglReady=true}catch(e){status('WebGL is unavailable in this browser or device. Try a browser with 3D graphics enabled.');$('process').disabled=true;return}renderer.setPixelRatio(Math.min(devicePixelRatio,2));const previewWidth=Math.min(host.clientWidth,850);renderer.setSize(previewWidth,340);camera.aspect=previewWidth/340;camera.updateProjectionMatrix();host.replaceChildren(renderer.domElement);scene.add(new THREE.HemisphereLight(0xffffff,0x8895aa,2));const l=new THREE.DirectionalLight(0xffffff,2);l.position.set(80,120,90);scene.add(l);scene.add(new THREE.GridHelper(200,20,0xcbd5e5,0xe1e7f0));animate()}function animate(){requestAnimationFrame(animate);renderer?.render(scene,camera)}function show(g){g.computeBoundingBox();const center=g.boundingBox.getCenter(new THREE.Vector3());g.translate(-center.x,-center.y,-center.z);if(model){scene.remove(model);model.geometry.dispose()}output=g;model=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x5275e8,roughness:.7,side:THREE.DoubleSide}));scene.add(model);g.computeBoundingSphere();const r=Math.max(30,g.boundingSphere.radius);camera.position.set(r*2,r*1.5,r*2.5);camera.lookAt(0,0,0);$('export').disabled=false}async function read(file){const g=new STLLoader().parse(await file.arrayBuffer());g.computeVertexNormals();return g}async function process(){
 if(busy)return;
 busy=true;$('process').disabled=true;$('files').disabled=true;document.querySelectorAll('[data-mode]').forEach(b=>b.disabled=true);
 $('export').disabled=true;output=null;
 if(model){scene.remove(model);model.geometry.dispose();model=null}
 let geos=[];
 try{
  if(!webglReady)throw Error('3D preview is unavailable. Enable WebGL or try another browser.');
  const files=[...$('files').files];
  if(!files.length)throw Error('Choose at least one STL file.');
  if(files.length>20)throw Error('Choose up to 20 STL files.');
  const totalBytes=files.reduce((n,f)=>n+f.size,0);
  if(files.some(f=>f.size===0||f.size>20*1024*1024)||totalBytes>100*1024*1024)throw Error('Each STL must be non-empty and 20 MB or less; combined upload must be 100 MB or less.');
  if(mode!=='merge'&&files.length>1)throw Error('Choose one STL file for compression or cleanup.');
  status('Loading STL geometry…');
  let totalTriangles=0;
  for(const file of files){
   const g=await read(file);
   const count=g.attributes.position.count/3;
   totalTriangles+=count;
   if(totalTriangles>500000){g.dispose();throw Error('Combined models exceed the 500,000-triangle processing limit. Reduce the source mesh or use fewer files.')}
   geos.push(g);
  }
  let g;
  if(mode==='merge'){
   let cursor=0;
   for(const x of geos){
    x.computeBoundingBox();const b=x.boundingBox,size=b.max.x-b.min.x,cy=(b.min.y+b.max.y)/2,cz=(b.min.z+b.max.z)/2;
    x.translate(cursor-b.min.x,-cy,-cz);cursor+=size+Math.max(1,size*.05);
   }
   g=mergeGeometries(geos,false);
   if(!g)throw Error('Could not combine these STL files.');
   geos.forEach(x=>x.dispose());geos=[];
  }else{
   g=geos[0];geos.slice(1).forEach(x=>x.dispose());geos=[];
   const sourceGeometry=g;g=mergeVertices(sourceGeometry,1e-4);sourceGeometry.dispose();
   if(mode==='compress'){
    const modifier=new SimplifyModifier(),vertices=g.attributes.position.count,keep=Math.max(.1,Math.min(.95,+$('reduction').value||.5));
    if(vertices<6)throw Error('This mesh is too small to simplify safely.');
    const removeCount=Math.min(vertices-3,Math.max(1,Math.floor(vertices*(1-keep))));
    const simplified=modifier.modify(g,removeCount);g.dispose();g=simplified;g.computeVertexNormals();
   }else{g.computeVertexNormals();g.normalizeNormals()}
  }
  show(g);status('Preview ready · '+Math.floor(g.attributes.position.count/3)+' triangles. Review before export.');
 }catch(e){
  geos.forEach(x=>x.dispose());output=null;$('export').disabled=true;
  status(e.message||'Could not process STL files.');
 }finally{
  busy=false;$('process').disabled=false;$('files').disabled=false;document.querySelectorAll('[data-mode]').forEach(b=>b.disabled=false);
 }
}function exportStl(){if(!output)return;const data=new STLExporter().parse(model,{binary:true}),blob=new Blob([data],{type:'model/stl'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='toolio-processed-model.stl';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);status('STL exported. Inspect it in your slicer before printing.')}document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{if(busy)return;mode=b.dataset.mode;document.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('active',x===b));$('reductionField').hidden=mode!=='compress';$('files').multiple=mode==='merge';$('export').disabled=true;status('Mode changed. Select STL file(s) and process.')}));$('process').addEventListener('click',process);$('export').addEventListener('click',exportStl);window.addEventListener('resize',()=>{if(renderer){const w=Math.min($('preview').clientWidth,850);renderer.setSize(w,340);camera.aspect=w/340;camera.updateProjectionMatrix()}});$('files').addEventListener('change',()=>{output=null;$('export').disabled=true;if(model){scene.remove(model);model.geometry.dispose();model=null}status('New STL selection ready. Process it to create a fresh preview.')});init()})();