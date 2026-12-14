import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const $=s=>document.querySelector(s),game=$('#game');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x7895ad);scene.fog=new THREE.Fog(0x7895ad,25,65);
const camera=new THREE.PerspectiveCamera(52,innerWidth/innerHeight,.1,120);camera.position.set(0,3.1,10.5);camera.lookAt(0,2,-2);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.domElement.id='scene';renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;game.prepend(renderer.domElement);
function placePreviewCanvas(){
 const host=$('#avatarPreview'); if(host && state==='setup' && renderer.domElement.parentElement!==host){
  host.appendChild(renderer.domElement); renderer.domElement.style.position='absolute';renderer.domElement.style.inset='0';renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';
  const r=host.getBoundingClientRect();renderer.setSize(Math.max(1,r.width),Math.max(1,r.height),false);camera.aspect=Math.max(1,r.width)/Math.max(1,r.height);camera.updateProjectionMatrix();
 }
}
function restoreGameCanvas(){
 if(renderer.domElement.parentElement!==game){game.prepend(renderer.domElement);renderer.domElement.style.position='absolute';renderer.domElement.style.inset='0';renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';}
 renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
}
scene.add(new THREE.HemisphereLight(0xffffff,0x526477,2.1));const key=new THREE.DirectionalLight(0xffffff,2.3);key.position.set(-7,12,8);key.castShadow=true;scene.add(key);
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.82});
function box(w,h,d,m,x,y,z,p=scene){let o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function sph(r,m,x,y,z,p=scene){let o=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o}
function cyl(rt,rb,h,m,x,y,z,p=scene){let o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,14),m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o}
const skin=mat(0xe8b28d),blue=mat(0x3675a5),white=mat(0xf5f0e6),black=mat(0x202b38),orange=mat(0xe87835),wood=mat(0xc98e58);
const skinMaterial=mat(0xe8b28d),hairMaterial=mat(0x25252b),eyeMaterial=mat(0x17202b),mouthMaterial=mat(0x985b4d);
box(1.7,1.15,.12,white,0,4.15,-9.2);box(1.4,.85,.05,mat(0x9cc5d8),0,4.15,-9.1);let rim=new THREE.Mesh(new THREE.TorusGeometry(.48,.045,8,24),orange);rim.rotation.x=Math.PI/2;rim.position.set(0,3.5,-8.35);scene.add(rim);
// Arena inspired by the reference: broad polished court, deep tiered stands, roof trusses and bright arena lights.
const seatA=mat(0x17283b), seatB=mat(0x24384d), railMat=mat(0x9aa9b7), roofMat=mat(0x101b2a);
box(42,.35,48,mat(0xb98250),0,-.25,-7);box(28,.06,18,wood,0,-.04,-5);
const lineMat=new THREE.MeshBasicMaterial({color:0xf5ead7});
function courtline(x,z,w,d){box(w,.018,d,lineMat,x,.0,z)}
courtline(0,-13,28,.035);courtline(0,3,28,.035);courtline(-14,-5,.035,16);courtline(14,-5,.035,16);
let centerCircle=new THREE.Mesh(new THREE.TorusGeometry(2.1,.025,6,48),lineMat);centerCircle.rotation.x=Math.PI/2;centerCircle.position.set(0,.02,-5);scene.add(centerCircle);
// Far stands: many stepped rows, with blocky toy-like spectators.
function makeSpectator(x,y,z,index,scale=1){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(scale);
 const skinT=[0xe8b28d,0xc98f6e,0xf0c6a2,0x9e6e55][index%4];
 const shirt=[0x3675a5,0xe87835,0x725c91,0xe5e1d8,0x417a64,0xd34f54][(index*3+Math.floor(x*2))%6];
 box(.27,.34,.22,mat(shirt),0,.48,0,g);box(.13,.32,.13,mat(skinT),-.21,.48,0,g);box(.13,.32,.13,mat(skinT),.21,.48,0,g);
 box(.13,.3,.14,mat(0x283344),-.09,.15,0,g);box(.13,.3,.14,mat(0x283344),.09,.15,0,g);
 box(.28,.29,.25,mat(skinT),0,.83,0,g);box(.29,.09,.26,mat(index%3===0?0x262a35:0x3a2c29),0,.99,0,g);
 box(.035,.035,.018,mat(0x17202b),-.065,.85,.135,g);box(.035,.035,.018,mat(0x17202b),.065,.85,.135,g);
 scene.add(g);return g;
}
for(let row=0;row<11;row++){
 const z=-19-row*.88, y=.25+row*.34;
 box(39,.22,1.0,row%2?seatA:seatB,0,y-.12,z);
 for(let i=0;i<48;i++){const x=-18.5+i*.79;makeSpectator(x,y,z+.02,i+row*13,.82+((i+row)%3)*.05)}
}
for(let side of [-1,1]){
 for(let row=0;row<9;row++){
  const x=side*(15.5+row*.72),y=.35+row*.32;
  box(1, .2, 34,row%2?seatA:seatB,x,y,-6);
  for(let i=0;i<34;i++)makeSpectator(x,y,-21+i*1.0,i+row*7,.8);
 }
 box(.12,.12,35,railMat,side*15,3.2,-6);
}
// Upper concourse, roof and light banks.
box(42,.45,1.2,roofMat,0,8.1,-18);box(42,.3,1.2,roofMat,0,8.1,5);
for(let i=0;i<9;i++){box(.12,.12,26,mat(0x33465b),-20+i*5,7.5,-6)}
for(let side of [-1,1])for(let i=0;i<5;i++){
 const lx=side*(13+i*2.2),light=new THREE.PointLight(0xfff3d5,1.5,20);light.position.set(lx,7.2,-2+i*3);scene.add(light);
 const lamp=new THREE.Mesh(new THREE.SphereGeometry(.13,8,8),new THREE.MeshBasicMaterial({color:0xffffff}));lamp.position.copy(light.position);scene.add(lamp);
}
for(let i=0;i<8;i++)box(2.5,.45,.16,mat(i%2?0xffcc55:0x315b83),-9+i*2.6,4.8,-19);
// Shooter: toy/block-avatar proportions with a more recognizable basketball.
const player=new THREE.Group();scene.add(player);player.position.set(0,0,-5.2);
// The uniform front uses a live canvas texture so user artwork appears on the jersey.
const jerseyCanvas=document.createElement('canvas');jerseyCanvas.width=512;jerseyCanvas.height=512;const jerseyCtx=jerseyCanvas.getContext('2d');
function paintJerseyBase(color='#3675a5'){
 jerseyCtx.fillStyle=color;jerseyCtx.fillRect(0,0,512,512);
 jerseyCtx.fillStyle='rgba(255,255,255,.14)';jerseyCtx.fillRect(38,0,34,512);jerseyCtx.fillRect(440,0,34,512);
 jerseyCtx.strokeStyle='rgba(255,255,255,.5)';jerseyCtx.lineWidth=10;jerseyCtx.strokeRect(18,18,476,476);
 const raw=$('#jerseyNumber')?.value ?? '23';
 const number=String(Math.max(0,Math.min(99,Math.floor(Number(raw)||0))));
 jerseyCtx.save();jerseyCtx.textAlign='center';jerseyCtx.textBaseline='middle';
 jerseyCtx.font='900 170px Arial, sans-serif';jerseyCtx.lineWidth=13;jerseyCtx.strokeStyle='rgba(20,25,32,.72)';jerseyCtx.strokeText(number,256,260);
 jerseyCtx.fillStyle='#ffffff';jerseyCtx.fillText(number,256,260);jerseyCtx.restore();
}
paintJerseyBase();const jerseyTexture=new THREE.CanvasTexture(jerseyCanvas);jerseyTexture.colorSpace=THREE.SRGBColorSpace;const jerseyMaterial=new THREE.MeshStandardMaterial({map:jerseyTexture,color:0xffffff,roughness:.86});
const jerseyBody=box(.78,1.05,.46,jerseyMaterial,0,1.72,0,player);box(.82,.16,.5,white,0,1.13,0,player);
const headGroup=new THREE.Group();headGroup.position.set(0,2.58,0);player.add(headGroup);
const faceMesh=box(.68,.68,.62,skinMaterial,0,0,0,headGroup);
const eyeGroup=new THREE.Group();headGroup.add(eyeGroup);
const leftEye=box(.075,.055,.035,eyeMaterial,-.14,.05,.32,eyeGroup),rightEye=box(.075,.055,.035,eyeMaterial,.14,.05,.32,eyeGroup);
const nose=box(.075,.09,.06,skinMaterial,0,-.055,.34,headGroup);
const mouth=box(.17,.035,.035,mouthMaterial,0,-.16,.34,headGroup);
const browMat=mat(0x49332b);
const leftBrow=box(.16,.035,.035,browMat,-.14,.145,.335,headGroup);
const rightBrow=box(.16,.035,.035,browMat,.14,.145,.335,headGroup);
function setExpression(level,turning){
  // Readable block-avatar expressions: calm, surprised, strained, angry.
  const eyeY=[1,1.16,.92,.82][level], mouthW=[1,1.18,1.35,1.55][level];
  leftEye.scale.y=eyeY;rightEye.scale.y=eyeY;
  mouth.scale.set(mouthW,[1,2.2,1.25,.75][level],1);
  mouth.position.y=[-.16,-.13,-.17,-.18][level];
  leftBrow.rotation.z=[0,.12,-.18,-.38][level];
  rightBrow.rotation.z=[0,-.12,.18,.38][level];
  leftBrow.position.y=rightBrow.position.y=level===1?.17:.145;
  if(turning){leftBrow.rotation.z-=.05;rightBrow.rotation.z+=.05;}
}
const hairGroup=new THREE.Group();headGroup.add(hairGroup);
function rebuildHair(style){hairGroup.clear();const top=box(.72,.18,.66,hairMaterial,0,.36,-.02,hairGroup);
 if(style==='buzz'){top.scale.set(.99,.65,.98)}
 else if(style==='short'){box(.72,.13,.63,hairMaterial,0,.29,-.02,hairGroup);box(.12,.17,.62,hairMaterial,-.3,.18,.01,hairGroup);box(.12,.17,.62,hairMaterial,.3,.18,.01,hairGroup)}
 else if(style==='fringe'){box(.72,.2,.18,hairMaterial,0,.2,.29,hairGroup);for(let i=0;i<5;i++)box(.12,.19,.12,hairMaterial,-.24+i*.12,.12,.31,hairGroup)}
 else if(style==='spiky'){for(let i=0;i<7;i++){let spike=new THREE.Mesh(new THREE.ConeGeometry(.09,.3,5),hairMaterial);spike.position.set(-.28+i*.093,.48+(i%2)*.04,-.02);hairGroup.add(spike)}}
 else if(style==='curly'){for(let i=0;i<11;i++){const a=i/11*Math.PI*2;sph(.13,hairMaterial,Math.cos(a)*.29,.28,Math.sin(a)*.27,hairGroup)}sph(.31,hairMaterial,0,.34,-.03,hairGroup)}
 else if(style==='long'){box(.72,.16,.66,hairMaterial,0,.35,-.02,hairGroup);box(.13,.58,.18,hairMaterial,-.3,-.12,-.12,hairGroup);box(.13,.58,.18,hairMaterial,.3,-.12,-.12,hairGroup);box(.72,.12,.18,hairMaterial,0,-.28,-.15,hairGroup)}
}
rebuildHair('short');
box(.22,.72,.24,skinMaterial,-.53,1.75,0,player);box(.22,.72,.24,skinMaterial,.53,1.75,0,player);
box(.22,.8,.24,white,-.24,.66,0,player);box(.22,.8,.24,white,.24,.66,0,player);
box(.42,.16,.62,black,-.24,.16,.1,player);box(.42,.16,.62,black,.24,.16,.1,player);
const basketball=new THREE.Group();player.add(basketball);basketball.position.set(.42,2.0,.48);
const ballMat=mat(0xd96b25);sph(.27,ballMat,0,0,0,basketball);
const seamMat=new THREE.MeshBasicMaterial({color:0x28201c});
for(let n=0;n<3;n++){let seam=new THREE.Mesh(new THREE.TorusGeometry(.268,.012,6,32),seamMat);seam.rotation.set(Math.PI/2,n*Math.PI/3,.3);basketball.add(seam)}
let seam2=new THREE.Mesh(new THREE.TorusGeometry(.268,.012,6,32),seamMat);seam2.rotation.set(0,0,Math.PI/2);basketball.add(seam2);
// 1P arms are always visible; sign is held by both hands, not floating.
const viewRig=new THREE.Group();camera.add(viewRig);viewRig.position.set(0,-1.30,-1.65);
const boardMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85});
const board=box(1.72,.92,.08,boardMat,0,.05,0,viewRig);box(1.8,.07,.11,mat(0x9b5a35),0,-.43,-.02,viewRig);
const shoulderL=new THREE.Group(),shoulderR=new THREE.Group();shoulderL.position.set(-.9,-.48,.15);shoulderR.position.set(.9,-.48,.15);viewRig.add(shoulderL,shoulderR);
cyl(.16,.2,.58,skin,0,-.27,0,shoulderL).rotation.z=-.22;cyl(.16,.2,.58,skin,0,-.27,0,shoulderR).rotation.z=.22;
const elbowL=sph(.15,skin,0,-.55,.02,shoulderL),elbowR=sph(.15,skin,0,-.55,.02,shoulderR);
const foreL=new THREE.Group(),foreR=new THREE.Group();foreL.position.set(0,-.56,.02);foreR.position.set(0,-.56,.02);shoulderL.add(foreL);shoulderR.add(foreR);
cyl(.115,.15,.55,skin,0,-.25,0,foreL);cyl(.115,.15,.55,skin,0,-.25,0,foreR);
const handL=new THREE.Group(),handR=new THREE.Group();handL.position.set(0,-.54,.05);handR.position.set(0,-.54,.05);foreL.add(handL);foreR.add(handR);
sph(.17,skin,0,0,0,handL);sph(.17,skin,0,0,0,handR);
for(let i=0;i<4;i++){
  const x=(i-1.5)*.075, len=[.18,.22,.2,.16][i];
  const f1=box(.055,len,.07,skin,x,-.11,.045,handL);f1.rotation.z=(i-1.5)*-.08;
  const f2=box(.055,len,.07,skin,x,-.11,.045,handR);f2.rotation.z=(i-1.5)*-.08;
}
const thumbL=box(.07,.16,.08,skin,-.16,-.015,.06,handL);thumbL.rotation.z=-.55;
const thumbR=box(.07,.16,.08,skin,.16,-.015,.06,handR);thumbR.rotation.z=.55;
let signCanvas=$('#drawing'),signTex=new THREE.CanvasTexture(signCanvas);signTex.colorSpace=THREE.SRGBColorSpace;boardMat.map=signTex;boardMat.needsUpdate=true;
// Oversized duplicate of the player's sign across the opposite stands, visible in the final reveal.
const farSignMat=new THREE.MeshStandardMaterial({map:signTex,roughness:.9,side:THREE.DoubleSide});
const farSign=box(4.2,2.1,.14,farSignMat,0,5.0,-18.05);box(4.38,.12,.2,mat(0x9b5a35),0,3.94,-18.05);box(.12,2.2,.2,mat(0x9b5a35),-2.16,5.0,-18.05);box(.12,2.2,.2,mat(0x9b5a35),2.16,5.0,-18.05);
let lift=0,targetLift=0,shake=0,phase=0;
function updateSign(){signTex.needsUpdate=true}
function initCanvas(){let c=signCanvas.getContext('2d');c.fillStyle=$('#signBgColor').value;c.fillRect(0,0,640,320);c.fillStyle='#713d29';c.font='bold 62px sans-serif';c.textAlign='center';c.fillText('집중하지 마!',320,180);updateSign()}initCanvas();
let drawing=false;function pos(e){const r=signCanvas.getBoundingClientRect();return{x:THREE.MathUtils.clamp((e.clientX-r.left)*signCanvas.width/r.width,0,signCanvas.width),y:THREE.MathUtils.clamp((e.clientY-r.top)*signCanvas.height/r.height,0,signCanvas.height)}}
signCanvas.style.pointerEvents='auto';signCanvas.style.touchAction='none';
signCanvas.addEventListener('pointerdown',e=>{e.preventDefault();drawing=true;try{signCanvas.setPointerCapture(e.pointerId)}catch{}const p=pos(e),c=signCanvas.getContext('2d');c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x+.5,p.y+.5);c.strokeStyle=$('#penColor').value;c.lineWidth=Math.max(2,+$('#penSize').value||9);c.lineCap='round';c.lineJoin='round';c.stroke();updateSign()});
signCanvas.addEventListener('pointermove',e=>{if(!drawing)return;e.preventDefault();const p=pos(e),c=signCanvas.getContext('2d');c.lineTo(p.x,p.y);c.strokeStyle=$('#penColor').value;c.lineWidth=Math.max(2,+$('#penSize').value||9);c.lineCap='round';c.lineJoin='round';c.stroke();updateSign()});
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>signCanvas.addEventListener(ev,()=>{drawing=false}));
$('#clearDraw').onclick=()=>{let c=signCanvas.getContext('2d');c.fillStyle=$('#signBgColor').value;c.fillRect(0,0,640,320);updateSign()};
$('#writeWords').onclick=()=>{let c=signCanvas.getContext('2d');c.font='bold 65px sans-serif';c.textAlign='center';c.lineWidth=5;c.strokeStyle='#fff1c7';c.fillStyle=$('#penColor').value;c.strokeText($('#signWords').value,320,160,600);c.fillText($('#signWords').value,320,160,600);updateSign()};
// Tap-tempo: use the median of recent intervals to resist one mistimed tap.
let taps=[];
function updateTapStatus(message){$('#tapStatus').textContent=message;$('#beatLabel').textContent='BPM '+Math.round(+$('#bpm').value||100)}
$('#tapTempo').onclick=()=>{
 const now=performance.now();
 if(taps.length && now-taps[taps.length-1]>2200) taps=[];
 taps.push(now);
 if(taps.length<5){updateTapStatus(`${taps.length}/5회 탭 완료 · 음악 박자에 맞춰 계속 눌러줘`);return;}
 const intervals=[];for(let i=1;i<taps.length;i++){const d=taps[i]-taps[i-1];if(d>=250&&d<=1800)intervals.push(d)}
 if(intervals.length<3){taps=[now];updateTapStatus('탭 간격이 불안정해. 일정한 박자로 다시 눌러줘.');return;}
 intervals.sort((a,b)=>a-b);const median=intervals[Math.floor(intervals.length/2)];let bpm=60000/median;
 if(bpm>180)bpm/=2; if(bpm<65)bpm*=2; bpm=Math.max(60,Math.min(180,Math.round(bpm)));
 $('#bpm').value=bpm;updateTapStatus(`추정 BPM ${bpm} · ${intervals.length}개 간격 분석 완료`);
};
$('#resetTaps').onclick=()=>{taps=[];updateTapStatus('탭 초기화 완료 · 음악 박자에 맞춰 5~8번 눌러줘')};
$('#bpm').addEventListener('change',()=>{let n=Math.max(50,Math.min(220,Math.round(+$('#bpm').value||100)));$('#bpm').value=n;updateTapStatus('BPM 수동 설정: '+n)});
let lastJerseyColor='#3675a5';
const jerseyArt=document.createElement('canvas');jerseyArt.width=512;jerseyArt.height=512;const artCtx=jerseyArt.getContext('2d');
function redrawJersey(){
 paintJerseyBase($('#jerseyColor').value);
 jerseyCtx.drawImage(jerseyArt,0,0);
 jerseyTexture.needsUpdate=true;
}
$('#jerseyColor').addEventListener('input',e=>{lastJerseyColor=e.target.value;redrawJersey();}); $('#jerseyNumber').addEventListener('input',e=>{let n=Math.max(0,Math.min(99,Math.floor(Number(e.target.value)||0)));if(e.target.value!=='' )e.target.value=n;redrawJersey();});
// Avatar editor: proportion sliders update the face rig immediately.
const avatarDefaults={hairStyle:'short',hairColor:'#25252b',skinColor:'#e8b28d',faceWidth:100,faceHeight:100,eyeSize:100,eyeSpacing:100,noseSize:100,mouthSize:100,jerseyColor:'#3675a5',jerseyNumber:23};
function applyAvatar(){
 const fw=(+$('#faceWidth').value||100)/100,fh=(+$('#faceHeight').value||100)/100,es=(+$('#eyeSize').value||100)/100,space=(+$('#eyeSpacing').value||100)/100,ns=(+$('#noseSize').value||100)/100,ms=(+$('#mouthSize').value||100)/100;
 faceMesh.scale.set(fw,fh,1);headGroup.scale.set(1,1,1);leftEye.scale.set(es,es,1);rightEye.scale.set(es,es,1);leftEye.position.x=-.14*space;rightEye.position.x=.14*space;nose.scale.set(ns,ns,ns);mouth.scale.set(ms,ms,1);
 $('#faceWidthOut').value=Math.round(fw*100)+'%';$('#faceHeightOut').value=Math.round(fh*100)+'%';$('#eyeSizeOut').value=Math.round(es*100)+'%';$('#eyeSpacingOut').value=Math.round(space*100)+'%';$('#noseSizeOut').value=Math.round(ns*100)+'%';$('#mouthSizeOut').value=Math.round(ms*100)+'%';
 skinMaterial.color.set($('#skinColor').value);hairMaterial.color.set($('#hairColor').value);rebuildHair($('#hairStyle').value);
}
['faceWidth','faceHeight','eyeSize','eyeSpacing','noseSize','mouthSize','skinColor','hairColor','hairStyle'].forEach(id=>$('#'+id).addEventListener('input',applyAvatar));
// Uniform artwork canvas with pointer capture for mouse, pen and touch.
const jerseyDrawing=$('#jerseyDrawing');let jerseyDrawingActive=false;
function jerseyPoint(e){const r=jerseyDrawing.getBoundingClientRect();return{x:(e.clientX-r.left)*512/r.width,y:(e.clientY-r.top)*512/r.height}}
jerseyDrawing.addEventListener('pointerdown',e=>{e.preventDefault();jerseyDrawingActive=true;try{jerseyDrawing.setPointerCapture(e.pointerId)}catch{}const p=jerseyPoint(e);artCtx.beginPath();artCtx.moveTo(p.x,p.y);artCtx.lineTo(p.x+.1,p.y+.1);artCtx.strokeStyle=$('#jerseyPenColor').value;artCtx.lineWidth=+$('#jerseyPenSize').value||14;artCtx.lineCap='round';artCtx.lineJoin='round';artCtx.stroke();redrawJersey()});
jerseyDrawing.addEventListener('pointermove',e=>{if(!jerseyDrawingActive)return;e.preventDefault();const p=jerseyPoint(e);artCtx.lineTo(p.x,p.y);artCtx.strokeStyle=$('#jerseyPenColor').value;artCtx.lineWidth=+$('#jerseyPenSize').value||14;artCtx.lineCap='round';artCtx.lineJoin='round';artCtx.stroke();redrawJersey()});
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>jerseyDrawing.addEventListener(ev,()=>jerseyDrawingActive=false));
$('#clearJersey').onclick=()=>{artCtx.clearRect(0,0,512,512);redrawJersey()};
$('#resetAvatar').onclick=()=>{for(const [id,value] of Object.entries(avatarDefaults)){const el=$('#'+id);if(el)el.value=value}artCtx.clearRect(0,0,512,512);lastJerseyColor=avatarDefaults.jerseyColor;redrawJersey();jerseyBody.material.color.set('#ffffff');applyAvatar()};
applyAvatar();redrawJersey();
viewRig.visible=false;player.rotation.y=0;camera.position.set(0,2.85,1.55);camera.lookAt(0,2.05,-5.2);
function paintSignBackground(color,clear=true){const c=signCanvas.getContext('2d');if(clear){c.save();c.globalCompositeOperation='destination-over';c.fillStyle=color;c.fillRect(0,0,signCanvas.width,signCanvas.height);c.restore();}else{c.fillStyle=color;c.fillRect(0,0,signCanvas.width,signCanvas.height)}updateSign()}
let signBackground=$('#signBgColor').value;
$('#signBgColor').addEventListener('input',e=>{
 const c=signCanvas.getContext('2d'),img=c.getImageData(0,0,signCanvas.width,signCanvas.height),d=img.data;
 const hex=signBackground.replace('#',''),next=e.target.value.replace('#','');
 const oldRGB=[parseInt(hex.slice(0,2),16),parseInt(hex.slice(2,4),16),parseInt(hex.slice(4,6),16)];
 const newRGB=[parseInt(next.slice(0,2),16),parseInt(next.slice(2,4),16),parseInt(next.slice(4,6),16)];
 for(let i=0;i<d.length;i+=4){const dist=Math.abs(d[i]-oldRGB[0])+Math.abs(d[i+1]-oldRGB[1])+Math.abs(d[i+2]-oldRGB[2]);if(dist<24){d[i]=newRGB[0];d[i+1]=newRGB[1];d[i+2]=newRGB[2];}}
 c.putImageData(img,0,0);signBackground=e.target.value;updateSign();
});
let videoId=null,yt=null,ytState=-1;function parseId(s){try{let u=new URL(s);if(u.hostname==='youtu.be')return u.pathname.slice(1);if(u.hostname.includes('youtube.com'))return u.searchParams.get('v')||u.pathname.split('/').filter(Boolean).slice(-1)[0];}catch{}return null}
function status(t){$('#musicStatus').textContent=t}
function makeYT(){if(!window.YT?.Player||!videoId)return;if(yt?.destroy)yt.destroy();$('#youtubePlayer').innerHTML='';$('#ytPlaceholder').style.display='none';yt=new YT.Player('youtubePlayer',{width:'100%',height:'100%',videoId,playerVars:{playsinline:1,rel:0},events:{onReady:()=>status('영상 준비 완료 · 재생 버튼을 눌러줘'),onStateChange:e=>{ytState=e.data;status(e.data===1?'음악 재생 중':e.data===2?'일시정지':e.data===0?'영상 종료':'플레이어 준비됨')},onError:e=>status('이 영상은 임베드 재생이 제한됨 ('+e.data+')')}})}
window.onYouTubeIframeAPIReady=()=>{if(videoId)makeYT()};let tag=document.createElement('script');tag.src='https://www.youtube.com/iframe_api';tag.async=true;document.head.appendChild(tag);
$('#loadYoutube').onclick=()=>{videoId=parseId($('#youtubeUrl').value.trim());if(!videoId){status('유효한 YouTube URL을 입력해줘');return}if(window.YT?.Player)makeYT();else status('YouTube 플레이어 로딩 중…')};
$('#musicPlay').onclick=()=>{if(yt)yt.playVideo();else status('먼저 영상을 불러와줘')};$('#musicPause').onclick=()=>yt?.pauseVideo();
let state='setup',remaining=15,gauge=0,elapsed=0,lookingAtCrowd=false,lookClock=1.3,combo=0,lastTap=0,playerMood=0,shotT=0,shotSuccess=false,finalTimer=false,routineStart=new THREE.Vector3(),routineBounces=3;const shotStart=new THREE.Vector3(),shotEnd=new THREE.Vector3();
requestAnimationFrame(placePreviewCanvas);
function setGauge(n){gauge=Math.max(0,Math.min(100,n));$('#gaugeFill').style.width=gauge+'%';$('#gaugeText').textContent=Math.round(gauge)+'%';$('#gaugeCaption').textContent=gauge<25?'아직은 평온하다…':gauge<50?'집중력이 흔들린다!':gauge<75?'표정이 굳어간다!':'집중력 붕괴 직전!'}
const dialogueBank=[
 ['자, 침착하게 하나만 넣자.','호흡부터 가다듬자.','아직 괜찮아. 집중하자.'],
 ['방금 뭐였지?','저쪽에서 자꾸 뭔가 흔드는데?','시선이 자꾸 가네…','잠깐만, 집중이 흐트러졌어.'],
 ['아, 진짜 신경 쓰이잖아!','제발 조용히 좀 해줘…','슛에만 집중해야 하는데!','저 플랜카드 너무 눈에 띄어.'],
 ['이 상태로 슛을 쏘라고?','아무것도 안 들려… 집중이 안 돼!','제발 마지막 한 번만 조용히 해줘!','완전히 페이스가 무너졌어!']
];
let dialogueClock=0,lastDialogue='';
function sayRandom(level){
 const choices=dialogueBank[level].filter(line=>line!==lastDialogue);
 const line=choices[Math.floor(Math.random()*choices.length)]||dialogueBank[level][0];
 lastDialogue=line;$('#speech').textContent=line;dialogueClock=2.6+Math.random()*1.8;
}
function mood(dt=0){
 let m=gauge<20?0:gauge<45?1:gauge<72?2:3;
 if(m!==playerMood){playerMood=m;setExpression(m,lookingAtCrowd);sayRandom(m);}
 dialogueClock-=dt;
 if(dialogueClock<=0 && state==='play' && Math.random()<.035) sayRandom(playerMood);
}
function start(){restoreGameCanvas();camera.add(viewRig);viewRig.scale.setScalar(1);if(basketball.parent!==player){player.add(basketball);basketball.position.set(.42,2.0,.48)}camera.position.set(0,2.85,1.8);camera.lookAt(0,1.9,-5.2);viewRig.visible=true;viewRig.position.set(0,-1.30,-1.65);viewRig.rotation.set(0,0,0);player.rotation.y=Math.PI;state='play';remaining=15;elapsed=0;combo=0;lastTap=0;playerMood=0;dialogueClock=0;lastDialogue='';setExpression(0,false);lift=0;targetLift=0;shake=0;lookClock=.5;lookingAtCrowd=false;setGauge(0);$('#speech').textContent='';$('#timer').textContent='15';$('#setup').classList.add('hidden');$('#result').classList.add('hidden');$('#coach').textContent='선수가 관중석을 볼 때 플랜카드를 들어!';$('#beatGrade').textContent='READY';if(yt)yt.playVideo()}
function hit(){if(state!=='play')return;let now=performance.now();if(now-lastTap<230)return;lastTap=now;let bpm=Math.max(50,Math.min(220,+$('#bpm').value||100)),period=120/bpm;let musicTime=yt&&ytState===1?yt.getCurrentTime():elapsed;let phaseBeat=((musicTime-(+$('#offset').value||0))%period+period)%period;let phase=phaseBeat/period;let accuracy=Math.abs(phase-.5);let rhythm=accuracy<.16?14:accuracy<.29?7:-3;
 if(lookingAtCrowd){setGauge(gauge+rhythm+9);combo++;$('#beatGrade').textContent=rhythm>10?'PERFECT':rhythm>0?'GOOD':'MISS';$('#coach').textContent=rhythm>10?'PERFECT! 선수가 너를 보는 순간!':rhythm>0?'GOOD! 방해 성공!':'MISS · 가운데 구간에 맞춰 눌러봐!';sayRandom(playerMood);setExpression(playerMood,lookingAtCrowd);}
 else{setGauge(gauge-5);combo=0;$('#beatGrade').textContent='WAIT';$('#coach').textContent='선수가 골대를 보고 있어! 시선을 돌릴 때까지 기다려.'}
 targetLift=1;shake=.9;viewRig.visible=true;
}
$('#posterBtn').onclick=hit;addEventListener('keydown',e=>{if(e.code==='Space'&&state==='play'){e.preventDefault();hit()}});
$('#startBtn').onclick=start;
function showWizardPage(page){
 const p1=$('#wizardPage1'),p2=$('#wizardPage2');
 p1.classList.toggle('active',page===1);p2.classList.toggle('active',page===2);
 document.querySelectorAll('.step-dot').forEach(el=>el.classList.toggle('active',+el.dataset.step===page));
 $('#wizardHeading').textContent=page===1?'나만의 선수 만들기':'플랜카드와 음악 준비';
 $('#wizardSub').textContent=page===1?'외형을 바꾸면 오른쪽 3D 미리보기에서 바로 확인할 수 있어.':'플랜카드를 꾸미고 음악과 박자를 설정한 뒤 게임을 시작해.';
 if(state==='setup'){
  viewRig.visible=false;
  if(page===1){player.rotation.y=0;camera.position.set(0,2.85,1.55);camera.lookAt(0,2.05,-5.2);requestAnimationFrame(placePreviewCanvas);}
  else {restoreGameCanvas();camera.position.set(0,3.1,10.5);camera.lookAt(0,2,-2);player.rotation.y=Math.PI;}
 }
}
$('#toPage2').onclick=()=>showWizardPage(2);
$('#backToPage1').onclick=()=>showWizardPage(1);
$('#againBtn').onclick=()=>{$('#result').classList.add('hidden');$('#setup').classList.remove('hidden');state='setup';yt?.pauseVideo();showWizardPage(1)};
function finish(){
 state='sweep';shotT=0;finalTimer=false;
 const failureChance=Math.max(0,Math.min(100,gauge));shotSuccess=Math.random()*100>=failureChance;
 viewRig.visible=false;player.rotation.y=Math.PI;player.updateMatrixWorld(true);
 basketball.getWorldPosition(shotStart);scene.attach(basketball);basketball.position.copy(shotStart);
 routineStart.copy(shotStart);routineStart.y=Math.max(.35,shotStart.y);
 shotEnd.set(shotSuccess?0:.85,shotSuccess?3.5:3.15,-8.35);
 camera.position.set(-12,7.5,8.5);camera.lookAt(0,3,-8);
 $('#coach').textContent='카메라가 경기장과 관중석을 훑습니다…';$('#speech').textContent='';
}
function showResult(){state='result';$('#resultTitle').textContent=shotSuccess?'자유투 성공!':'자유투 실패…';$('#resultDesc').textContent=shotSuccess?'공이 림을 통과했다! 네 플랜카드도 관중석에 보인다.':'집중력이 흔들린 선수의 슛이 빗나갔다!';$('#finalGauge').textContent='최종 방해 게이지 '+Math.round(gauge)+'%';$('#result').classList.remove('hidden');yt?.pauseVideo()}
const clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);let dt=Math.min(clock.getDelta(),.05),t=performance.now()/1000;
 if(state==='play'){remaining-=dt;elapsed+=dt;$('#timer').textContent=Math.max(0,Math.ceil(remaining));let bpm=+$('#bpm').value||100,period=120/bpm,mt=yt&&ytState===1?yt.getCurrentTime():elapsed,ph=((mt-(+$('#offset').value||0))%period+period)%period;$('#beatMarker').style.left=(ph/period*100)+'%';lookClock-=dt;if(lookClock<=0){lookingAtCrowd=!lookingAtCrowd;lookClock=lookingAtCrowd?1.1+Math.random()*.55:1.3+Math.random()*.85;player.rotation.y=lookingAtCrowd?0:Math.PI;$('#coach').textContent=lookingAtCrowd?'선수가 너를 보고 있어! 지금 플랜카드를 흔들어!':'선수가 골대를 보고 있어. 잠깐 기다려!';setExpression(playerMood,lookingAtCrowd);if(Math.random()<.72)sayRandom(playerMood)}setGauge(gauge-dt*.45);mood(dt);setExpression(playerMood,lookingAtCrowd);if(remaining<=0)finish()}
 if(state==='play'){lift=THREE.MathUtils.damp(lift,targetLift,7,dt);viewRig.position.y=-1.58+lift*.72+Math.sin(t*2.8)*.025;let sw=shake>0?Math.sin(t*17)*.12:Math.sin(t*1.5)*.012;viewRig.rotation.z=THREE.MathUtils.damp(viewRig.rotation.z,sw,8,dt);viewRig.rotation.x=THREE.MathUtils.damp(viewRig.rotation.x,shake>0?Math.sin(t*13)*.04:0,8,dt);shoulderL.rotation.z=THREE.MathUtils.damp(shoulderL.rotation.z,-.13+(shake>0?Math.sin(t*17)*.04:0),8,dt);shoulderR.rotation.z=THREE.MathUtils.damp(shoulderR.rotation.z,.13-(shake>0?Math.sin(t*17)*.04:0),8,dt);foreL.rotation.z=THREE.MathUtils.damp(foreL.rotation.z,.14+(shake>0?Math.sin(t*17)*.09:0),8,dt);foreR.rotation.z=THREE.MathUtils.damp(foreR.rotation.z,-.14-(shake>0?Math.sin(t*17)*.09:0),8,dt);
  handL.rotation.x=THREE.MathUtils.damp(handL.rotation.x,shake>0?-.34+Math.sin(t*17)*.16:-.08+Math.sin(t*2.8)*.025,9,dt);
  handR.rotation.x=THREE.MathUtils.damp(handR.rotation.x,shake>0?-.34+Math.sin(t*17+.5)*.16:-.08+Math.sin(t*2.8+.35)*.025,9,dt);
  handL.rotation.z=THREE.MathUtils.damp(handL.rotation.z,shake>0?-.12:0,9,dt);handR.rotation.z=THREE.MathUtils.damp(handR.rotation.z,shake>0?.12:0,9,dt);
  if(shake>0)shake-=dt;if(lift>.98&&targetLift===1){targetLift=0}}
 if(state==='sweep'){
  shotT+=dt;let k=Math.min(shotT/2.1,1),ease=k*k*(3-2*k);
  camera.position.set(-12+12*ease,7.5-3.1*ease,8.5-2.0*ease);
  camera.lookAt(-2+2*ease,2.8,-8);
  if(k>=1){
   state='fanClose';shotT=0;viewRig.visible=true;scene.attach(viewRig);
   viewRig.position.set(0,1.25,3.35);viewRig.rotation.set(0,0,0);viewRig.scale.setScalar(1.12);
   camera.position.set(0,2.05,7.5);camera.lookAt(0,1.35,3.35);
   $('#coach').textContent='관중석에서 플랜카드를 흔드는 순간!';
  }
 }
 if(state==='fanClose'){
  shotT+=dt;
  viewRig.position.y=1.25+Math.sin(shotT*5)*.07;
  viewRig.rotation.z=Math.sin(shotT*5)*.055;
  if(shotT>=1.55){
   state='routine';shotT=0;viewRig.visible=false;
   camera.position.set(6.8,2.65,-1.4);camera.lookAt(0,1.65,-5.2);
   basketball.position.copy(routineStart);basketball.position.y=2.05;
   $('#coach').textContent='선수가 자유투 루틴을 시작합니다…';
  }
 }
 if(state==='routine'){
  shotT+=dt;const cycle=.58,total=cycle*3;
  const bounceIndex=Math.min(2,Math.floor(shotT/cycle));
  const local=shotT-bounceIndex*cycle;
  const down=local<.29?local/.29:(.58-local)/.29;
  basketball.position.set(routineStart.x,routineStart.y-(Math.max(0,down)*1.72),routineStart.z+.08);
  basketball.rotation.x+=dt*5;basketball.rotation.z+=dt*3;
  if(shotT>=total){
   state='shot';shotT=0;
   basketball.position.set(routineStart.x,routineStart.y+.12,routineStart.z);
   shotStart.copy(basketball.position);
   $('#coach').textContent='선수 옆모습 — 자유투!';
  }
 }
 if(state==='shot'){
  shotT+=dt;let k=Math.min(shotT/1.65,1);
  let missOffset=shotSuccess?0:.85;
  basketball.position.lerpVectors(shotStart,shotEnd,k);
  basketball.position.y+=Math.sin(k*Math.PI)*2.45;
  basketball.rotation.x+=dt*5;basketball.rotation.z+=dt*3;
  if(k>=1&&!finalTimer){finalTimer=true;basketball.position.copy(shotEnd);setTimeout(()=>{if(state==='shot')showResult()},700)}
 }
 if(state==='play'){player.position.y=Math.sin(t*2)*.02;player.rotation.y=THREE.MathUtils.damp(player.rotation.y,lookingAtCrowd?0:Math.PI,6,dt)}
 if(state==='setup' && renderer.domElement.parentElement===$('#avatarPreview')){const r=$('#avatarPreview').getBoundingClientRect();renderer.setSize(Math.max(1,r.width),Math.max(1,r.height),false);camera.aspect=Math.max(1,r.width)/Math.max(1,r.height);camera.updateProjectionMatrix();}renderer.render(scene,camera)}
requestAnimationFrame(animate);addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();if(renderer.domElement.parentElement===game){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}else requestAnimationFrame(placePreviewCanvas)});
