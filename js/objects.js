import * as THREE from 'three';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';
/* 3D card objects in the spider's style: glossy dark-violet bodies, violet edge lines, a light fuzz of hair,
   the same moonlit lights. One shared renderer draws every card through scissor rectangles. */
const MOB=innerWidth<820,RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const mouse={x:-9e3,y:-9e3};addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;});
const body=()=>new THREE.MeshPhysicalMaterial({color:0x2b2577,roughness:.28,metalness:.35,clearcoat:1,clearcoatRoughness:.15,emissive:0x0d0a2e,emissiveIntensity:.6});
const edgeMat=new THREE.LineBasicMaterial({color:0xb3a8ff,transparent:true,opacity:.55});
const hairMat=new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.7});
function dress(mesh,{edges=true,fur=1400,len=.07}={}){const g=new THREE.Group();g.add(mesh);
 if(edges){const e=new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry,28),edgeMat);e.position.copy(mesh.position);e.rotation.copy(mesh.rotation);e.scale.copy(mesh.scale);g.add(e);}
 if(fur){mesh.updateMatrix();const smp=new MeshSurfaceSampler(mesh).build(),p=V(),n=V(),n2=Math.round(fur*(MOB?.5:1)),pos=new Float32Array(n2*6),col=new Float32Array(n2*6);
  for(let i=0;i<n2;i++){smp.sample(p,n);p.applyMatrix4(mesh.matrix);n.transformDirection(mesh.matrix);const e=p.clone().addScaledVector(n.add(V(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(.6)).normalize(),len*(.5+Math.random()));
   pos.set([p.x,p.y,p.z,e.x,e.y,e.z],i*6);const b=.55+Math.random()*.4;col.set([.12,.1,.3,.7*b,.66*b,b],i*6);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));g.add(new THREE.LineSegments(geo,hairMat));}
 return g;}
const M=(geo,mat=body())=>new THREE.Mesh(geo,mat);
const ext=(shape,depth=.35,bevel=.06)=>{const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:4,curveSegments:24});g.center();return g;};
const tube=(fn,r=.14,seg=260)=>new THREE.TubeGeometry(new (class extends THREE.Curve{getPoint(t){return fn(t);}})(),seg,r,18,true);
const B={
 cube:()=>{const g=new THREE.Group();const m=M(new THREE.BoxGeometry(1.5,1.5,1.5,6,6,6));g.add(dress(m));return g;},
 stack:()=>{const g=new THREE.Group();[[-.55,-.55],[.55,-.55],[0,.55]].forEach(([x,y])=>{const m=M(new THREE.BoxGeometry(1,1,1,4,4,4));m.position.set(x,y,0);g.add(dress(m,{fur:600}));});return g;},
 flower:()=>{const g=new THREE.Group();for(let i=0;i<6;i++){const m=M(new THREE.SphereGeometry(.5,32,20));const a=i/6*Math.PI*2;m.scale.set(1,.5,.32);m.position.set(Math.cos(a)*.62,Math.sin(a)*.62,0);m.rotation.z=a;g.add(dress(m,{edges:false,fur:450}));}
  const c=M(new THREE.SphereGeometry(.36,32,24),new THREE.MeshPhysicalMaterial({color:0xa99cff,roughness:.2,emissive:0x3b2f9e,emissiveIntensity:.8,clearcoat:1}));g.add(dress(c,{edges:false,fur:300,len:.05}));return g;},
 heart:()=>{const s=new THREE.Shape();s.moveTo(0,-.9);s.bezierCurveTo(-1.6,.1,-.9,1.2,0,.45);s.bezierCurveTo(.9,1.2,1.6,.1,0,-.9);return dress(M(ext(s,.55,.12)),{edges:false,fur:1600});},
 globe:()=>{const g=new THREE.Group();g.add(dress(M(new THREE.SphereGeometry(1,48,32)),{edges:false,fur:1500}));const ring=new THREE.LineBasicMaterial({color:0xc6bdff,transparent:true,opacity:.6});
  for(let i=1;i<6;i++){const y=-1+i/3,r=Math.sqrt(1-Math.min(1,y*y))*1.02,c=new THREE.EllipseCurve(0,0,r,r).getPoints(80);const l=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(c),ring);l.rotation.x=Math.PI/2;l.position.y=y*1.0;g.add(l);}
  for(let i=0;i<6;i++){const c=new THREE.EllipseCurve(0,0,1.02,1.02).getPoints(80);const l=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(c),ring);l.rotation.y=i/6*Math.PI;g.add(l);}return g;},
 lightning:()=>{const s=new THREE.Shape();[[.25,1.3],[-.75,-.05],[-.05,-.05],[-.3,-1.3],[.8,.2],[.1,.2],[.45,1.3]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));return dress(M(ext(s,.4,.06)),{fur:900});},
 target:()=>{const g=new THREE.Group();[1.15,.8,.45].forEach((r,i)=>{const m=M(new THREE.TorusGeometry(r,.1,20,90));g.add(dress(m,{edges:false,fur:500}));});const c=M(new THREE.SphereGeometry(.18,24,16),new THREE.MeshPhysicalMaterial({color:0xa99cff,emissive:0x5b4fd6,emissiveIntensity:1}));g.add(c);return g;},
 atom:()=>{const g=new THREE.Group();g.add(dress(M(new THREE.SphereGeometry(.38,32,24)),{edges:false,fur:500,len:.05}));const e=[];
  [0,1,2].forEach(i=>{const t=M(new THREE.TorusGeometry(1.15,.035,12,120),new THREE.MeshPhysicalMaterial({color:0xb3a8ff,roughness:.2,emissive:0x3b2f9e,emissiveIntensity:.7}));t.rotation.set(Math.PI/2,i*Math.PI/3,0);const p=new THREE.Group();p.rotation.set(0,i*Math.PI/3,0);t.rotation.set(Math.PI/2,0,0);p.add(t);
   const el=M(new THREE.SphereGeometry(.09,16,12),new THREE.MeshBasicMaterial({color:0xece9ff}));p.add(el);el.userData={a:i*2.1};e.push(el);p.rotation.z=i*.6;g.add(p);});g.userData.tick=t=>e.forEach(el=>{const a=t*1.6+el.userData.a;el.position.set(Math.cos(a)*1.15,0,Math.sin(a)*1.15);});return g;},
 hexagon:()=>{const s=new THREE.Shape(),h=new THREE.Path();for(let i=0;i<6;i++){const a=i/6*Math.PI*2+Math.PI/6;i?s.lineTo(Math.cos(a)*1.2,Math.sin(a)*1.2):s.moveTo(Math.cos(a)*1.2,Math.sin(a)*1.2);}for(let i=0;i<6;i++){const a=i/6*Math.PI*2+Math.PI/6;i?h.lineTo(Math.cos(a)*.55,Math.sin(a)*.55):h.moveTo(Math.cos(a)*.55,Math.sin(a)*.55);}s.holes.push(h);return dress(M(ext(s,.4,.07)),{fur:1100});},
 spiral:()=>dress(M(tube(t=>{const a=t*Math.PI*2*3,r=.15+t*1.05;return V(Math.cos(a)*r,(t-.5)*.6,Math.sin(a)*r);},.1)),{edges:false,fur:1600}),
 infinity:()=>dress(M(tube(t=>{const a=t*Math.PI*2,d=1+Math.sin(a)**2;return V(1.25*Math.cos(a)/d,.25*Math.sin(a*2),1.25*Math.sin(a)*Math.cos(a)/d);},.16)),{edges:false,fur:1300}),
 squircle:()=>{const s=new THREE.Shape(),r=.45,w=1.1;s.moveTo(-w+r,-w);s.lineTo(w-r,-w);s.quadraticCurveTo(w,-w,w,-w+r);s.lineTo(w,w-r);s.quadraticCurveTo(w,w,w-r,w);s.lineTo(-w+r,w);s.quadraticCurveTo(-w,w,-w,w-r);s.lineTo(-w,-w+r);s.quadraticCurveTo(-w,-w,-w+r,-w);return dress(M(ext(s,.5,.12)),{edges:false,fur:1300});},
 capsule:()=>{const m=M(new THREE.CapsuleGeometry(.5,1.2,12,32));m.rotation.z=Math.PI/4;return dress(m,{edges:false,fur:1400});},
 cloud:()=>{const g=new THREE.Group();[[0,0,.75],[-.75,-.15,.55],[.75,-.12,.6],[-.3,.45,.5],[.35,.42,.55]].forEach(([x,y,r])=>{const m=M(new THREE.SphereGeometry(r,32,24));m.position.set(x,y,0);g.add(dress(m,{edges:false,fur:420}));});return g;}};
const MAP={'s-03-cube':'cube','s-28-cube-stack':'stack','s-19-flower':'flower','s-10-heart':'heart','s-35-globe':'globe','s-25-lightning':'lightning','s-15-target':'target','s-33-atom':'atom','s-12-hexagon':'hexagon','s-14-spiral':'spiral','s-24-infinity':'infinity','s-37-squircle':'squircle','s-13-capsule':'capsule','s-40-cloud':'cloud'};

const cv=document.createElement('canvas');cv.id='obj3d';cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:40;pointer-events:none';document.body.appendChild(cv);
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,MOB?1.5:1.75));R.setClearColor(0,0);R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.2;R.setScissorTest(true);R.autoClear=false;
const fit=()=>R.setSize(innerWidth,innerHeight,false);fit();addEventListener('resize',fit);
function scene(){const s=new THREE.Scene();s.add(new THREE.HemisphereLight(0x8d9cff,0x05040f,.7));const k=new THREE.DirectionalLight(0xd2dcff,2.4);k.position.set(2.5,4,4);s.add(k);const r=new THREE.DirectionalLight(0x8a7cff,2.2);r.position.set(-4,1.5,-3);s.add(r);const f=new THREE.PointLight(0xa99cff,6,8,1.6);f.position.set(0,-1.5,2.5);s.add(f);return s;}
const views=[];
document.querySelectorAll('canvas[data-obj]').forEach((el,i)=>{const key=MAP[el.dataset.obj];if(!key)return;const s=scene(),cam=new THREE.PerspectiveCamera(32,1,.1,50);cam.position.set(0,0,6.2);const o=B[key]();s.add(o);
 const v={el,s,cam,o,card:el.closest('.mc,.pc,.bc,.pd'),vis:false,t:i*1.3,hov:0,tx:0,ty:0,spin:0};new IntersectionObserver(e=>v.vis=e[0].isIntersecting,{rootMargin:'100px'}).observe(el);
 const card=v.card||el;card.addEventListener('pointerenter',()=>v.on=true);card.addEventListener('pointerleave',()=>v.on=false);views.push(v);});
function covered(v,r){const cx=r.left+r.width/2,cy=r.top+r.height/2;if(cx<0||cy<0||cx>innerWidth||cy>innerHeight)return false;const hit=document.elementFromPoint(cx,cy);return hit&&v.card?!v.card.contains(hit):false;}
/* SIGNATURE: the twin scan. Each object is rendered off-screen, then shown through a scan line:
   one side is the real 3D object, the other side is its pixel twin (Bayer-dithered glyph dots, 4 violet tones). */
const DPR=Math.min(devicePixelRatio,MOB?1.5:1.75);
const qMat=new THREE.ShaderMaterial({transparent:true,depthTest:false,uniforms:{tMap:{value:null},uSplit:{value:.5},uRes:{value:new THREE.Vector2(1,1)},uCell:{value:9},uGlow:{value:1}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D tMap;uniform float uSplit,uCell,uGlow;uniform vec2 uRes;varying vec2 vUv;
  float bayer(vec2 p){p=mod(p,4.);int i=int(p.x)+int(p.y)*4;float m[16];m[0]=0.;m[1]=8.;m[2]=2.;m[3]=10.;m[4]=12.;m[5]=4.;m[6]=14.;m[7]=6.;m[8]=3.;m[9]=11.;m[10]=1.;m[11]=9.;m[12]=15.;m[13]=7.;m[14]=13.;m[15]=5.;
   for(int k=0;k<16;k++){if(k==i)return (m[k]+.5)/16.;}return .5;}
  void main(){vec4 real=texture2D(tMap,vUv);vec2 px=vUv*uRes;vec2 cell=floor(px/uCell);vec2 cuv=(cell+.5)*uCell/uRes;vec4 s=texture2D(tMap,cuv);
   float l=clamp(dot(s.rgb,vec3(.3,.55,.15))*2.2,0.,1.);float d=bayer(cell);float q=floor(l*4.+d)/4.;
   vec3 pal=q<.26?vec3(.16,.13,.45):q<.51?vec3(.38,.33,.89):q<.76?vec3(.66,.6,1.):vec3(.95,.94,1.);
   vec2 f=fract(px/uCell)-.5;float dotm=smoothstep(.46,.36,length(f));float a=s.a>.05?dotm*step(.01,l):0.;
   vec4 twin=vec4(pal*a,a);float side=step(uSplit,vUv.x);vec4 col=mix(real,twin,side);
   float g=exp(-abs(vUv.x-uSplit)*uRes.x*.06)*uGlow;col.rgb+=vec3(.66,.6,1.)*g;col.a=max(col.a,g*.85);gl_FragColor=col;}`});
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),qMat),qScene=new THREE.Scene(),qCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);quad.frustumCulled=false;qScene.add(quad);
function rtFor(v,w,h){const W=Math.max(2,Math.round(w*DPR)),H=Math.max(2,Math.round(h*DPR));if(!v.rt){v.rt=new THREE.WebGLRenderTarget(W,H,{samples:4});}else if(v.rt.width!==W||v.rt.height!==H)v.rt.setSize(W,H);return v.rt;}
(function frame(){requestAnimationFrame(frame);R.setRenderTarget(null);R.setScissorTest(true);R.setScissor(0,0,innerWidth,innerHeight);R.setViewport(0,0,innerWidth,innerHeight);R.clear();
 for(const v of views){if(!v.vis)continue;const r=v.el.getBoundingClientRect();if(r.width<4||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;
  if(v.card&&v.card.classList.contains('pc')&&covered(v,r))continue;const op=v.card?parseFloat(getComputedStyle(v.card).opacity):1;if(op<.05)continue;
  v.t+=RM?0:1/60;v.hov+=((v.on?1:0)-v.hov)*.08;const mx=(mouse.x-(r.left+r.width/2))/r.width,my=(mouse.y-(r.top+r.height/2))/r.height,near=Math.abs(mx)<.8&&Math.abs(my)<.8;
  v.tx+=((near?my*.5:0)-v.tx)*.06;v.ty+=((near?mx*.8:0)-v.ty)*.06;const sp=(innerHeight/2-(r.top+r.height/2))/innerHeight;v.spin+=(.004+v.hov*.02);
  v.o.rotation.set(.25+v.tx+Math.sin(v.t*.6)*.06,v.spin+v.ty+sp*.9,Math.sin(v.t*.4)*.05);v.o.position.y=Math.sin(v.t*1.1)*.08;v.o.scale.setScalar(1+v.hov*.1);if(v.o.userData.tick)v.o.userData.tick(v.t);
  v.cam.aspect=r.width/r.height;v.cam.position.z=r.width/r.height<.9?8.4:7;v.cam.updateProjectionMatrix();
  const x=r.left,y=innerHeight-r.bottom,w=r.width,h=r.height;let sy=y,sh=h;
  if(v.card&&v.card.classList.contains('pc')){const nx=v.card.nextElementSibling;if(nx){const nt=nx.getBoundingClientRect().top;if(nt<r.bottom){const cut=r.bottom-Math.max(nt,r.top);sy=y+cut;sh=h-cut;}}}
  if(sh<=2)continue;
  // where the scan line sits: with the scroll by default (real → twin as the card rises), under the mouse while hovering
  const scrollSplit=Math.min(.92,Math.max(.08,.5-sp*.9)),hoverSplit=Math.min(.98,Math.max(.02,(mouse.x-r.left)/r.width));v.split=(v.split??scrollSplit)+(((v.on&&!MOB)?hoverSplit:scrollSplit)-(v.split??scrollSplit))*.18;
  const rt=rtFor(v,w,h);R.setScissorTest(false);R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(v.s,v.cam);
  R.setRenderTarget(null);R.setScissorTest(true);R.setViewport(x,y,w,h);R.setScissor(x,sy,w,sh);
  qMat.uniforms.tMap.value=rt.texture;qMat.uniforms.uSplit.value=RM?.5:v.split;qMat.uniforms.uRes.value.set(rt.width,rt.height);qMat.uniforms.uCell.value=Math.max(6,Math.round(8*DPR));qMat.uniforms.uGlow.value=RM?.4:1;R.render(qScene,qCam);}})();
