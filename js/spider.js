import * as THREE from 'three';
/* SmartAvatar — one main stage, one hero spider, tiny 3D crawlers. The page scroll moves a camera
   through nine chapters; all copy lives in the HTML, the canvases only draw the scene. */
const MOB=innerWidth<820,RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const lerp=(a,b,k)=>a+(b-a)*k,cl=v=>Math.max(0,Math.min(1,v)),ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const mouse={x:innerWidth/2,y:innerHeight/2,active:false};addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.active=true;});document.documentElement.addEventListener('pointerleave',()=>mouse.active=false);
function buildSpider(HF){
 let sd=3;const rnd=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646;};
 const bodyMat=new THREE.MeshStandardMaterial({color:0x252b3a,roughness:.6,metalness:.05});
 const hairMat=new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.82});
 const g=new THREE.Group();
 function fur(center,rad,count,len,tilt=V(0,0,-.35)){const pos=new Float32Array(count*6),col=new Float32Array(count*6);const root=new THREE.Color(0x161b27),tip=new THREE.Color(0xb9c6e4);
  for(let i=0;i<count;i++){const u=V(rnd()*2-1,rnd()*2-1,rnd()*2-1).normalize();const p=V(u.x*rad.x,u.y*rad.y,u.z*rad.z).add(center);
   const n=V(u.x/rad.x,u.y/rad.y,u.z/rad.z).normalize();const d=n.clone().add(V(rnd()-.5,rnd()-.5,rnd()-.5).multiplyScalar(.7)).add(tilt).normalize();const e=p.clone().addScaledVector(d,len*(.5+rnd()*.8));
   pos.set([p.x,p.y,p.z,e.x,e.y,e.z],i*6);const tc=tip.clone().multiplyScalar(.55+rnd()*.5);col.set([root.r,root.g,root.b,tc.r,tc.g,tc.b],i*6);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));return new THREE.LineSegments(geo,hairMat);}
 const ABD=V(0,.62,-.8),ABR=V(.62,.52,.84),CEP=V(0,.55,.22),CER=V(.42,.3,.5);
 const ball=(c,r)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,40,28),bodyMat);m.position.copy(c);m.scale.copy(r);g.add(m);};
 ball(ABD,ABR);ball(CEP,CER);g.add(fur(ABD,ABR,Math.round(26000*HF),.16));g.add(fur(CEP,CER,Math.round(10000*HF),.11,V(0,.2,-.4)));
 const mk=new THREE.MeshStandardMaterial({color:0x8d9bc0,roughness:.8});for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),mk);m.scale.set(.18-i*.03,.02,.07);m.position.set(0,1.12-i*.05,-.55-i*.22);g.add(m);}
 const eyeMat=new THREE.MeshPhysicalMaterial({color:0x04050a,roughness:.04,metalness:.3,clearcoat:1,clearcoatRoughness:.02});
 [[.11,.6,.7,.08],[-.11,.6,.7,.08],[.26,.58,.6,.045],[-.26,.58,.6,.045],[.09,.73,.62,.04],[-.09,.73,.62,.04],[.2,.71,.52,.035],[-.2,.71,.52,.035]].forEach(([x,y,z,r])=>{const e=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),eyeMat);e.position.set(x,y,z);g.add(e);});
 const fangs=[];[-1,1].forEach(s=>{const fg=new THREE.Group();fg.position.set(s*.085,.44,.66);const ch=new THREE.Mesh(new THREE.CapsuleGeometry(.075,.16,6,12),bodyMat);ch.rotation.x=.35;ch.position.y=-.08;fg.add(ch);fg.add(fur(V(0,-.08,0),V(.08,.15,.08),Math.round(900*HF),.06,V(0,-.3,.3)));
  const f=new THREE.Mesh(new THREE.ConeGeometry(.025,.14,10),new THREE.MeshStandardMaterial({color:0x0a0c12,roughness:.3}));f.position.set(-s*.02,-.24,.05);f.rotation.z=s*.6;f.rotation.x=Math.PI;fg.add(f);fangs.push({g:fg,s});g.add(fg);});
 const segGeo=new THREE.CylinderGeometry(1,1,1,10,1);segGeo.translate(0,.5,0);
 function segHair(n,len){const pos=new Float32Array(n*6),col=new Float32Array(n*6);for(let i=0;i<n;i++){const y=rnd(),a=rnd()*6.283;const p=V(Math.cos(a),y,Math.sin(a));const L=1+len*(.5+rnd());const e=V(Math.cos(a)*L,y+(.004+rnd()*.012),Math.sin(a)*L);pos.set([p.x,p.y,p.z,e.x,e.y,e.z],i*6);col.set([.08,.1,.15,.6+rnd()*.25,.66+rnd()*.25,.8+rnd()*.15],i*6);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));return geo;}
 const seg=(th,n,len)=>{const s=new THREE.Group();s.add(new THREE.Mesh(segGeo,bodyMat));s.add(new THREE.LineSegments(segHair(Math.round(n*HF),len),hairMat));s.userData.th=th;g.add(s);return s;};
 const legs=[];const ANG=[.62,1.15,1.95,2.45];[-1,1].forEach(side=>ANG.forEach((a,j)=>legs.push({side,a,j,segs:[seg(.07,700,1.6),seg(.055,600,1.5),seg(.035,380,1.3)],ph:((j+(side>0?1:0))%2)?Math.PI:0})));
 const palps=[-1,1].map(s=>({s,a:seg(.026,260,1.4),b:seg(.02,260,1.4)}));
 const up=V(0,1,0);const place=(grp,a,b)=>{const d=b.clone().sub(a),L=d.length();grp.position.copy(a);grp.quaternion.setFromUnitVectors(up,d.normalize());const th=grp.userData.th;grp.scale.set(th,L,th);};
 // stance 0..1 (folded→standing), phase drives the gait, amt 0..1 how much the legs swing
 function pose(t,stance,phase,amt){legs.forEach(L=>{const s=L.side,a=L.a;const hip=V(s*Math.sin(a)*.36+CEP.x,CEP.y-.04,Math.cos(a)*.42+CEP.z);
  const reach=lerp(.9,2.15,stance),cyc=phase+L.ph,sw=Math.sin(cyc)*.2*amt,lift=Math.max(0,Math.cos(cyc))*.28*amt;
  const foot=V(s*Math.sin(a)*reach,lerp(-.6,0,stance)+lift,Math.cos(a)*reach*1.08+CEP.z-.15+sw*1.2);
  const knee=hip.clone().lerp(foot,.38).add(V(s*Math.sin(a)*.25,.75*lerp(.6,1,stance)+lift*.5,Math.cos(a)*.1));const ankle=knee.clone().lerp(foot,.55).add(V(s*Math.sin(a)*.12,.18,0));
  place(L.segs[0],hip,knee);place(L.segs[1],knee,ankle);place(L.segs[2],ankle,foot);});
 palps.forEach(({a,b,s})=>{const h=V(s*.13,.42,.62),k=V(s*.24,.38+Math.sin(t*2+s)*.02,.86),f=V(s*.2,.18,.98);place(a,h,k);place(b,k,f);});}
 return{g,pose,fangs};}

function renderer(cv,alpha){const r=new THREE.WebGLRenderer({canvas:cv,antialias:!MOB,alpha,powerPreference:'high-performance'});r.setPixelRatio(Math.min(devicePixelRatio,MOB?1.25:1.6));r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.15;r.setClearColor(0x020308,alpha?0:1);
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();document.documentElement.classList.add('nogl');});return r;}
function lights(s){s.add(new THREE.HemisphereLight(0x7d92c4,0x04060c,.5));const key=new THREE.DirectionalLight(0xc4d4ff,2.2);key.position.set(2.5,7,3.5);s.add(key);const rim=new THREE.DirectionalLight(0x7a6cff,1.7);rim.position.set(-4,2.5,-5);s.add(rim);return{key,rim};}
function walkerStep(st,sp,tx,tz,maxSp,t){st.x??=0;st.z??=0;st.h??=0;st.v??=0;st.ph??=0;const dx=tx-st.x,dz=tz-st.z,d=Math.hypot(dx,dz);const want=d>.2?Math.min(maxSp,d*.9):0;st.v+=(want-st.v)*.08;
 if(d>.05){const hd=Math.atan2(dx,dz);let dh=hd-st.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));st.h+=dh*Math.min(1,.06+st.v*.05);}st.x+=Math.sin(st.h)*st.v*.016;st.z+=Math.cos(st.h)*st.v*.016;st.ph+=st.v*.24;
 sp.g.position.x=st.x;sp.g.position.z=st.z;sp.g.rotation.y=st.h;sp.pose(t,1,st.ph,Math.min(1,st.v*1.2));}

function buildCrawler(){
 const g=new THREE.Group(),mat=new THREE.MeshStandardMaterial({color:0x30384b,roughness:.58,metalness:.08,transparent:true}),eyeMat=new THREE.MeshStandardMaterial({color:0x05060b,roughness:.12,metalness:.25,transparent:true});
 const bodyGeo=new THREE.SphereGeometry(1,14,10),eyeGeo=new THREE.SphereGeometry(1,10,8);
 const ball=(p,s)=>{const m=new THREE.Mesh(bodyGeo,mat);m.position.copy(p);m.scale.copy(s);g.add(m);};
 ball(V(0,.18,-.46),V(.46,.27,.62));ball(V(0,.2,.34),V(.31,.23,.38));
 [[-.13,.37,.61,.052],[-.045,.4,.65,.04],[.045,.4,.65,.04],[.13,.37,.61,.052],[-.2,.32,.54,.032],[.2,.32,.54,.032]].forEach(([x,y,z,r])=>{const m=new THREE.Mesh(eyeGeo,eyeMat);m.position.set(x,y,z);m.scale.set(r,r*.72,r);g.add(m);});
 const fangGeo=new THREE.ConeGeometry(.022,.11,6);[-1,1].forEach(s=>{const m=new THREE.Mesh(fangGeo,mat);m.position.set(s*.055,.07,.76);m.rotation.x=Math.PI/2;g.add(m);});
 const legGeo=new THREE.CylinderGeometry(1,1,1,6,1);legGeo.translate(0,.5,0);const legs=[],ANG=[.62,1.15,1.95,2.45];
 [-1,1].forEach(side=>ANG.forEach((a,j)=>legs.push({side,a,j,ph:((j+(side>0?1:0))%2)?Math.PI:0,segs:[0,1,2].map(()=>{const m=new THREE.Mesh(legGeo,mat);g.add(m);return m;})})));
 const up=V(0,1,0),place=(m,a,b)=>{const d=b.clone().sub(a),L=d.length();m.position.copy(a);m.quaternion.setFromUnitVectors(up,d.normalize());m.scale.set(.027,L,.027);};
 function pose(phase,amt=1){legs.forEach(L=>{const s=L.side,a=L.a,cyc=phase+L.ph,sw=Math.sin(cyc)*.16*amt,lift=Math.max(0,Math.cos(cyc))*.11*amt;
  const hip=V(s*Math.sin(a)*.16,.13,Math.cos(a)*.18+.24),foot=V(s*Math.sin(a)*1.12,.025+lift,Math.cos(a)*1.12*1.06+.18+sw);
  const knee=hip.clone().lerp(foot,.42).add(V(s*.16,.22+lift*.4,Math.cos(a)*.04)),ankle=knee.clone().lerp(foot,.58).add(V(s*.07,.05,0));place(L.segs[0],hip,knee);place(L.segs[1],knee,ankle);place(L.segs[2],ankle,foot);});}
 return{g,pose,mat,eyeMat};}

/* ---------- LOADER: the spider walks from one side of the screen to the other ---------- */
const ld=document.getElementById('ldSpider');
if(ld){try{const R=renderer(ld,true),s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.05,90);lights(s);const sp=buildSpider(MOB?.25:.42);s.add(sp.g);sp.g.scale.setScalar(1.1);
 cam.position.set(0,13,8.5);cam.lookAt(0,0,0);const st={x:-11,z:.4,h:Math.PI/2};let t=0;
 const size=()=>{R.setSize(ld.clientWidth,ld.clientHeight,false);cam.aspect=ld.clientWidth/ld.clientHeight;cam.updateProjectionMatrix();};size();addEventListener('resize',size);
 (function f(){if(!document.body.contains(ld))return;requestAnimationFrame(f);t+=RM?0:1/60;const p=window.LD?window.LD.p:0;walkerStep(st,sp,lerp(-11,11,p),.4+Math.sin(p*5)*.8,4.2,t);R.render(s,cam);})();}catch(e){}}

/* ---------- STAGE ---------- */
const cv=document.getElementById('stage');
if(cv){let R;try{R=renderer(cv,false);}catch(e){document.documentElement.classList.add('nogl');}
 if(R){const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x020308,.06);const cam=new THREE.PerspectiveCamera(36,1,.05,120);const L=lights(scene);
 const torch=new THREE.PointLight(0xe6edff,0,8,1.4);scene.add(torch);
 const sp=buildSpider(MOB?.45:1);scene.add(sp.g);
 let sd=9;const rnd=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646;};
 // sheet web: radial threads, a sagging spiral, loose cross threads
 const web=new THREE.Group();scene.add(web);{const pts=[];const N=18;for(let k=0;k<N;k++){const a=k/N*Math.PI*2;pts.push(0,0,0,Math.cos(a)*8,0,Math.sin(a)*8);}
  for(let r=.6;r<8;r*=1.18){for(let k=0;k<N;k++){const a=k/N*Math.PI*2,b=(k+1)/N*Math.PI*2;pts.push(Math.cos(a)*r,-.02*r,Math.sin(a)*r,Math.cos(b)*r,-.02*r,Math.sin(b)*r);}}
  for(let i=0;i<160;i++){const a=rnd()*6.283,b=a+(rnd()-.5)*2,r1=.5+rnd()*7,r2=.5+rnd()*7;pts.push(Math.cos(a)*r1,(rnd()-.5)*.1,Math.sin(a)*r1,Math.cos(b)*r2,(rnd()-.5)*.1,Math.sin(b)*r2);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));web.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xc6d0e6,transparent:true,opacity:.36})));}
 const motePos=[];for(let i=0;i<(MOB?45:90);i++)motePos.push((rnd()-.5)*15,(rnd()-.35)*7,(rnd()-.5)*12);
 const moteGeo=new THREE.BufferGeometry();moteGeo.setAttribute('position',new THREE.Float32BufferAttribute(motePos,3));const motes=new THREE.Points(moteGeo,new THREE.PointsMaterial({color:0xa99cff,size:.026,transparent:true,opacity:.38,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(motes);
 const thread=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0,14,-.6),V(0,1,-.6)]),new THREE.LineBasicMaterial({color:0xdfe6f5,transparent:true,opacity:.6}));scene.add(thread);
 // anchors on the web for the four machines
 const MA=[[.6,-2.6],[2.3,-1.1],[.9,2.3],[2.4,1.3]].map(([x,z])=>V(x,0,z));
 MA.forEach(p=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.07,16,12),new THREE.MeshBasicMaterial({color:0xa99cff}));m.position.copy(p);scene.add(m);});
 // six wrapped cocoons hanging below the web: the research programmes
 const cocoonMat=new THREE.MeshStandardMaterial({color:0xb9c2d8,roughness:.9});const CO=[];
 [[-3.2,-1.6,-1],[-1.6,-2.5,1.2],[0,-1.9,-1.8],[1.7,-2.7,.6],[3.1,-1.7,-.6],[.6,-3.1,2.2]].forEach(([x,y,z],i)=>{const g=new THREE.Group();const m=new THREE.Mesh(new THREE.SphereGeometry(.28,24,16),cocoonMat);m.scale.set(.75,1.35,.75);g.add(m);
  const wr=[];for(let k=0;k<70;k++){const a=rnd()*6.283,b=a+(rnd()-.5)*2.4,y1=(rnd()-.5)*.7,y2=(rnd()-.5)*.7;wr.push(Math.cos(a)*.22,y1,Math.sin(a)*.22,Math.cos(b)*.22,y2,Math.sin(b)*.22);}
  const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(wr,3));g.add(new THREE.LineSegments(wg,new THREE.LineBasicMaterial({color:0xe8edf8,transparent:true,opacity:.5})));
  g.position.set(x,y,z);g.userData.baseY=y;scene.add(g);const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(x,0,z),V(x,y+.38,z)]),new THREE.LineBasicMaterial({color:0xdfe6f5,transparent:true,opacity:.45}));scene.add(ln);CO.push(g);});
 // camera shot per chapter: [position, look-at]
 const SH=[[V(0,2.4,7.4),V(0,1.1,0)],[V(-2.4,10.5,4.2),V(-2.4,0,0)],[V(0,.95,1.95),V(0,.66,.62)],[V(2.6,1,2.3),V(0,.5,0)],[V(0,6.2,10.5),V(0,0,0)],[V(1.6,-2.2,6.2),V(0,-1.7,0)],[V(-3.4,1.6,4.6),V(0,.4,0)],[V(0,3.2,6.6),V(0,.5,0)],[V(0,1.6,9.5),V(0,.6,0)]];
 const proj=V(),hud=window.HUD||{};const labels=[...document.querySelectorAll('[data-anchor]')];
 let W=0,H=0;const size=()=>{W=cv.clientWidth;H=cv.clientHeight;R.setSize(W,H,false);cam.aspect=W/H;cam.fov=W<H?52:36;cam.updateProjectionMatrix();labels.forEach(el=>{el._w=el.offsetWidth;el._h=el.offsetHeight;});};size();addEventListener('resize',size);
 let t=0,webV=0,webY=0,landed=false,landP=0,camPX=0,camPY=0;const walk={x:0,z:0,h:0};
 function frame(){requestAnimationFrame(frame);if(document.hidden)return;t+=RM?0:1/60;const S=window.STAGE||{c:0,l:0};const c=S.c,l=S.l;
  // camera: hold the shot, then travel to the next chapter's shot in the last part of the chapter
  const A=SH[c],B=SH[Math.min(SH.length-1,c+1)],k=ease(cl((l-.55)/.45));const pos=A[0].clone().lerp(B[0],k),look=A[1].clone().lerp(B[1],k);
  if(c===3){const a=lerp(0,1.3,l)*(1-k);pos.applyAxisAngle(V(0,1,0),a);}
  camPX+=((mouse.x/innerWidth-.5)-camPX)*.06;camPY+=((mouse.y/innerHeight-.5)-camPY)*.06;pos.x+=camPX*(RM?0:.45);pos.y+=-camPY*(RM?0:.28)+(RM?0:((c+l)/SH.length-.5)*.3);cam.position.copy(pos);cam.lookAt(look);
  // spider: descends in chapter 1, idles, walks off in the last chapter
  window.__intro=Math.min(1,(window.__intro||0)+(RM?1:1/150));const drop=c>0?1:RM?1:Math.max(ease(cl(l/.72)),ease(window.__intro)*.62);if(drop>=.999&&!landed){landed=true;webV=RM?0:-.07;landP=RM?0:1;}if(drop<.95)landed=false;webV+=(-webY)*.08;webV*=.9;webY+=webV;landP*=.86;web.position.y=webY;
  sp.g.scale.set(1+landP*.025,1-landP*.055,1+landP*.025);sp.g.position.y=lerp(5.4,0,drop)+webY*.6+Math.sin(t*1.3)*.008;thread.visible=c<=1;thread.geometry.setFromPoints([V(sp.g.position.x,14,sp.g.position.z-.6),V(sp.g.position.x,sp.g.position.y+1.1,sp.g.position.z-.6)]);
  if(c===8){const q=ease(cl(l/.92)),RA=5.585,r=lerp(0,5.4,q);walkerStep(walk,sp,Math.cos(RA)*r+Math.sin(q*Math.PI*3)*.16,Math.sin(RA)*r+Math.cos(q*Math.PI*2)*.12,2.6,t);sp.g.position.y+=Math.abs(Math.sin(walk.ph))*.035;sp.g.rotation.y+=Math.sin(t*.3)*.02;}else{const idle=(c===0||c===1)&&!RM,home=c===0,tx=(home?1.6:0)+(idle?Math.sin(t*.42)*.42:0),tz=(home?-2:0)+(idle?Math.sin(t*.31+1.2)*.3:0);walk.x=sp.g.position.x=lerp(sp.g.position.x,tx,RM?1:.03);walk.z=sp.g.position.z=lerp(sp.g.position.z,tz,RM?1:.03);
   const turn=c===6?l*Math.PI*2:0,curious=idle?camPX*.15:0;sp.g.rotation.y=lerp(sp.g.rotation.y,turn+Math.sin(t*.3)*.09+curious,.07);walk.h=sp.g.rotation.y;sp.pose(t,cl(drop*1.2),t*(c===3?5:3),c===3?.35:c===6?.5:idle?.2:.05);}
  const fo=c===2?cl((l-.35)/.3):c===3?1-cl(l*3):0;sp.fangs.forEach(({g,s})=>{g.rotation.x=lerp(0,-.55,fo);g.rotation.z=s*lerp(0,.15,fo);});
  CO.forEach((g,i)=>{g.visible=c>=4&&c<=6;g.rotation.y=t*.3+i;g.rotation.z=Math.sin(t*.7+i)*.018;g.position.y=g.userData.baseY+Math.sin(t*.9+i)*.05;});
  // dark chapters: the cursor is the light
  const dark=(c===2||c===5)?cl(Math.min(l/.15,(1-l)/.15)):0;torch.intensity=lerp(0,6,dark);const dir=V(mouse.x/W*2-1,-(mouse.y/H*2-1),.5).unproject(cam).sub(cam.position).normalize();torch.position.copy(cam.position).addScaledVector(dir,1.5);
  L.key.intensity=lerp(2.2,.55,dark);L.rim.intensity=lerp(1.7,.9,dark);
  motes.rotation.y=t*.018+camPX*.025+(c+l)*.03;motes.rotation.x=Math.sin(t*.11)*.03+l*.022;motes.position.set(Math.sin((c+l)*.7)*.5,Math.sin(t*.25)*.06+l*.04,((c+l)/SH.length-.5)*2.2);
  // DOM labels pinned to 3D points, kept clear of the HUD, dock and viewport edges
  labels.forEach(el=>{const [kind,idx]=el.dataset.anchor.split(':');const p=kind==='m'?MA[+idx]:CO[+idx].position;proj.copy(p);if(kind==='c')proj.y-=.55;proj.project(cam);
   const px=(proj.x*.5+.5)*W,py=(-proj.y*.5+.5)*H,lw=el._w||190,lh=el._h||64,left=(proj.x>.35&&px>lw+30)||px>W-lw-30;
   const x=Math.max(left?lw+30:18,Math.min(left?W-18:W-lw-30,px)),y=Math.max(84+lh/2,Math.min(H-104-lh/2,py));
   const on=(kind==='m'&&c===1)||(kind==='c'&&c===5);el.style.transform=`translate(${x}px,${y}px)`;el.classList.toggle('on',on&&proj.z<1&&Math.abs(proj.x)<1.1&&Math.abs(proj.y)<1.1);el.classList.toggle('l',left);el.style.setProperty('--o',on?'1':'0');el.style.opacity=on?1:0;});
  R.render(scene,cam);}
 frame();}}

/* ---------- SMALL CRAWLERS: lightweight 3D spiders in a separate orthographic overlay ---------- */
const crawlCanvas=document.getElementById('crawl');
if(crawlCanvas&&!RM){try{
 const R=new THREE.WebGLRenderer({canvas:crawlCanvas,antialias:!MOB,alpha:true,powerPreference:'low-power'}),scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,50);
 R.setPixelRatio(Math.min(devicePixelRatio,MOB?1.25:1.6));R.setClearColor(0x020308,0);R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.2;cam.position.set(0,0,20);cam.lookAt(0,0,0);
 scene.add(new THREE.HemisphereLight(0x9fb4e8,0x05060c,1.35));const key=new THREE.DirectionalLight(0xe6edff,2.1);key.position.set(-3,4,8);scene.add(key);const rim=new THREE.DirectionalLight(0x7a6cff,1.2);rim.position.set(4,-2,3);scene.add(rim);
 let W=0,H=0;const size=()=>{W=innerWidth;H=innerHeight;R.setSize(W,H,false);cam.left=-W/2;cam.right=W/2;cam.top=H/2;cam.bottom=-H/2;cam.updateProjectionMatrix();};size();addEventListener('resize',size);
 const S=[];let next=4,t=0;const edge=()=>{const e=Math.floor(Math.random()*4);return e===0?[-30,Math.random()*H]:e===1?[W+30,Math.random()*H]:e===2?[Math.random()*W,-30]:[Math.random()*W,H+30];};
 const drop=i=>{const sp=S[i];scene.remove(sp.root);const geo=new Set(),mat=new Set();sp.mini.g.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)mat.add(o.material);});geo.forEach(g=>g.dispose());mat.forEach(m=>m.dispose());S.splice(i,1);};
 const spawn=()=>{const a=edge(),b=edge(),root=new THREE.Group(),mini=buildCrawler();mini.g.rotation.x=Math.PI/2;root.add(mini.g);root.scale.setScalar(10+Math.random()*2.5);scene.add(root);S.push({x:a[0],y:a[1],tx:b[0],ty:b[1],h:Math.atan2(b[1]-a[1],b[0]-a[0]),sp:3+Math.random()*2.2,ph:0,a:0,life:0,leaving:false,root,mini});};
 (function frameCrawl(){requestAnimationFrame(frameCrawl);if(document.hidden)return;t+=1/60;next-=1/60;const cap=innerWidth<820?1:2;if(next<=0&&S.length<cap){spawn();next=6+Math.random()*7;}
  for(let i=S.length-1;i>=0;i--){const sp=S[i];sp.life++;const td=Math.hypot(sp.tx-sp.x,sp.ty-sp.y),outside=(sp.x<-60||sp.x>W+60||sp.y<-60||sp.y>H+60)&&sp.life>40;if(td<80||outside)sp.leaving=true;
   const mx=sp.x-mouse.x,my=sp.y-mouse.y,md=Math.hypot(mx,my);let want=Math.atan2(sp.ty-sp.y,sp.tx-sp.x),v=sp.sp;if(mouse.active&&md<210){if(md<95){want=Math.atan2(my,mx);v*=3.1;}else{want=Math.atan2(-my,-mx)+Math.sin(t*2.6+i)*.6;v*=.4;}}
   let dh=want-sp.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));sp.h+=dh*.12+Math.sin(t*9+i)*.03;sp.x+=Math.cos(sp.h)*v;sp.y+=Math.sin(sp.h)*v;sp.ph+=v*.35;sp.a=cl(sp.a+(sp.leaving?-.08:.06));
   if(sp.leaving&&sp.a<=0){drop(i);continue;}sp.root.position.set(sp.x-W/2,H/2-sp.y,0);sp.root.rotation.z=sp.h+Math.PI/2;sp.mini.pose(sp.ph,1);sp.mini.mat.opacity=sp.a;sp.mini.eyeMat.opacity=sp.a;}
  R.render(scene,cam);})();
}catch(e){}}
window.SPIDER_READY=true;dispatchEvent(new Event('spider-ready'));
