import{Mn as e,P as t,ct as n,f as r,fn as i,h as a,kt as o,l as s,u as c}from"./vendor-three-core-BTzO6H3i.js";var l=`farah`,u=2.4,d=8,f=3.1,p=19.6,m=23.5,h=`
  attribute vec3 aStartPos;
  attribute vec3 aCatPos;
  attribute vec3 aScatterDir;
  attribute vec3 aColor;
  attribute vec3 aCatColor;
  attribute float aSize;
  attribute float aCatSize;
  attribute float aPhase;
  attribute float aKind;    // 0 = surface star, 1 = inner nebula glow, 2 = orbiting stardust
  attribute float aCatPart; // 0 = body/head/ears, 1 = face/eyes/whiskers, 2 = tail (sways gently), 3 = aura

  uniform float uTime;
  uniform float uForm;      // 0 -> 1 assemble heart
  uniform float uMorph;     // 0 -> 1 morph heart -> cat
  uniform float uDissolve;  // 0 -> 1 dissolve back to stardust
  uniform float uBeat;      // 0 -> 1 gentle heartbeat pulse (heart phase)
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vKind;

  void main() {
    // 1) Smooth staggered arrival into the 3D heart
    float stagger = fract(aPhase * 0.37) * 0.28;
    float localForm = clamp((uForm - stagger) / (1.0 - stagger), 0.0, 1.0);
    float easeForm = 1.0 - pow(1.0 - localForm, 3.0);

    float swirlAngle = (1.0 - easeForm) * (2.6 + aPhase * 0.4);
    float cs = cos(swirlAngle);
    float sn = sin(swirlAngle);
    vec3 startSwirled = vec3(
      aStartPos.x * cs - aStartPos.z * sn,
      aStartPos.y,
      aStartPos.x * sn + aStartPos.z * cs
    );

    // Heart target with gentle heartbeat scale
    float beatScale = 1.0 + uBeat * (aKind < 1.5 ? 0.052 : 0.025);
    vec3 heartPos = position * beatScale;
    if (aKind > 1.5) {
      float drift = uTime * 0.35 + aPhase * 6.2831;
      heartPos += vec3(cos(drift), sin(drift * 0.7), sin(drift)) * 0.06;
    }

    // 2) Cat target with gentle tail sway & breathing
    vec3 catPos = aCatPos;
    if (aCatPart > 1.5 && aCatPart < 2.5) {
      // Tail sways gracefully stronger toward its raised tip
      float tipFactor = clamp((catPos.x - 0.35) * 0.85, 0.0, 1.0);
      float wag = sin(uTime * 1.9) * 0.14 * tipFactor * tipFactor;
      catPos.x += wag * 0.45;
      catPos.y += cos(uTime * 1.9) * 0.05 * tipFactor;
      catPos.z += wag;
    } else if (aCatPart > 2.5) {
      float driftC = uTime * 0.32 + aPhase * 6.2831;
      catPos += vec3(cos(driftC), sin(driftC * 0.8), sin(driftC)) * 0.07;
    } else {
      // Very subtle calm breathing
      float breath = 1.0 + sin(uTime * 1.4) * 0.012;
      catPos *= breath;
    }

    // 3) Seamless staggered 3D firefly-swirl morph from Heart -> Cat
    float mStagger = fract(aPhase * 0.61 + 0.17) * 0.30;
    float localMorph = clamp((uMorph - mStagger) / (1.0 - mStagger), 0.0, 1.0);
    float easeMorph = localMorph * localMorph * (3.0 - 2.0 * localMorph);

    vec3 morphedPos = mix(heartPos, catPos, easeMorph);
    // Graceful mid-morph helical bloom so particles dance organically between shapes
    float midArch = sin(easeMorph * 3.14159265);
    float morphSpin = midArch * (0.85 + (aPhase - 0.5) * 0.9);
    float mcs = cos(morphSpin);
    float msn = sin(morphSpin);
    vec3 spun = vec3(
      morphedPos.x * mcs - morphedPos.z * msn,
      morphedPos.y + midArch * 0.18 * sin(aPhase * 12.566),
      morphedPos.x * msn + morphedPos.z * mcs
    );
    vec3 shapedPos = mix(morphedPos, spun, midArch * 0.72);

    vec3 pos = mix(startSwirled, shapedPos, easeForm);

    // 4) Gentle outward dissolve back into cosmic dust
    float easeDissolve = uDissolve * uDissolve;
    pos += aScatterDir * (easeDissolve * 3.9);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float twinkle = 0.78 + 0.22 * sin(uTime * (2.2 + fract(aPhase) * 2.8) + aPhase * 17.0);
    // Slight sparkle surge during morph
    float morphShimmer = 1.0 + midArch * 0.35;
    float beatGlow = 1.0 + uBeat * 0.42;
    float distScale = 275.0 / max(0.8, -mvPosition.z);

    float blendedSize = mix(aSize, aCatSize, easeMorph);
    gl_PointSize = clamp(
      blendedSize * distScale * uPixelRatio * (0.95 + 0.16 * uBeat + 0.12 * midArch),
      2.0,
      84.0
    );

    float fadeIn = smoothstep(0.0, 0.20, localForm);
    float fadeOut = 1.0 - smoothstep(0.0, 1.0, uDissolve);

    float heartAlpha = aKind < 0.5 ? 0.92 : (aKind < 1.5 ? 0.26 : 0.65);
    float catAlpha = aCatPart > 0.5 && aCatPart < 1.5
      ? 0.98
      : (aCatPart > 2.5 ? 0.48 : (aKind > 0.5 && aKind < 1.5 ? 0.24 : 0.90));
    float baseAlpha = mix(heartAlpha, catAlpha, easeMorph);

    vec3 blendedCol = mix(aColor, aCatColor, easeMorph);
    vColor = blendedCol * (0.95 + 0.25 * twinkle) * beatGlow * morphShimmer;
    vAlpha = baseAlpha * twinkle * fadeIn * fadeOut;
    vKind = (aCatPart > 0.5 && aCatPart < 1.5 && easeMorph > 0.5) ? 0.0 : aKind;
  }
`,g=`
  varying vec3 vColor;
  varying float vAlpha;
  varying float vKind;

  void main() {
    vec2 uv = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(uv, uv);
    if (r2 > 1.0) discard;

    float r = sqrt(r2);
    float shape;
    vec3 col = vColor;

    if (vKind > 0.5 && vKind < 1.5) {
      // Soft volumetric nebula puff
      shape = pow(1.0 - r, 2.0);
    } else {
      // Crisp radiant Airy-disk star core + glowing halo
      float core = exp(-r2 * 11.0);
      float halo = pow(1.0 - r, 2.2) * 0.62;
      shape = clamp(core + halo, 0.0, 1.0);
      col = mix(col, vec3(1.0, 0.98, 0.99), core * 0.72);
    }

    gl_FragColor = vec4(col, vAlpha * shape);
  }
`;function _(e,t,n){let r=e*e+2.25*n*n+t*t-1;return r*r*r-e*e*t*t*t-.1125*n*n*t*t*t}function v(t,n){let i=[],o=new a(`#fff4fb`),s=new a(`#ffd0e8`),c=new a(`#ffe4b8`),l=new a(`#d8b8ff`),u=new a(`#ff82b8`),d=new a(`#66ffcf`),f=new a(`#ffe87a`),p=new a(`#ff6ea8`),m=new a(`#e8f6ff`),h=()=>{let e=n();return e<.36?o:e<.64?s:e<.86?c:l},g=(e,t,n,r,a,o)=>{i.push({x:e,y:t,z:n,col:r,size:a,part:o})},_=(e,t,r,i,a,o,s,c=0,l=-99)=>{for(let u=0;u<e;u++){let e=n()*Math.PI*2,u=2*n()-1,d=Math.sqrt(Math.max(0,1-u*u)),f=n()<.84?.96+n()*.05:.55+n()*.4,p=u,m=1-c*Math.max(0,p),_=t+d*Math.cos(e)*a*m*f,v=r+p*o*f;v<l&&(v=l+n()*.04);let y=i+d*Math.sin(e)*s*m*f,b=Math.abs(Math.sin(e))<.28;g(_,v,y,h(),b?.14+n()*.1:.09+n()*.1,0)}},v=(t,r)=>{let i=new e(t*.15,.84,.08),a=new e(t*.5,.66,.04),s=new e(t*.3,.72,-.22),c=new e(t*.45,1.36,.1),l=Math.floor(r*.36);for(let t=0;t<l;t++){let r=t/Math.max(1,l-1),s=t%2==0,u=new e().lerpVectors(s?a:i,c,r);u.x+=(n()-.5)*.025,u.z+=(n()-.5)*.03,g(u.x,u.y,u.z,o,.15+n()*.08,0)}let d=r-l;for(let t=0;t<d;t++){let t=n(),r=n();t+r>1&&(t=1-t,r=1-r);let o=1-t-r,l=n()<.62,d=new e;if(l){d.addScaledVector(i,t).addScaledVector(a,r).addScaledVector(c,o),d.z+=.02;let e=t>.16&&r>.16&&o>.14&&o<.76;g(d.x,d.y,d.z,e?u:h(),e?.12+n()*.08:.1+n()*.09,0)}else{let e=n()<.5?i:a;d.addScaledVector(s,t).addScaledVector(e,r).addScaledVector(c,o),g(d.x,d.y,d.z,h(),.09+n()*.08,0)}}};_(820,0,.46,.08,.56,.48,.45,.06);for(let e=0;e<160;e++){let t=e/160*Math.PI*2;g(Math.cos(t)*.56,.46+Math.sin(t)*.48,.08+(n()-.5)*.1,o,.14+n()*.07,0)}v(-1,220),v(1,220),_(980,0,-.58,-.04,.64,.78,.48,.34,-1.28);for(let e=0;e<160;e++){let t=e/160,r=-Math.PI*.85+t*Math.PI*1.7,i=Math.sin(r),a=1-.34*Math.max(0,i);g(Math.cos(r)*.64*a,Math.max(-1.28,-.58+i*.78),-.02+(n()-.5)*.12,s,.14+n()*.07,0)}_(95,-.21,-1.22,.34,.17,.11,.21),_(95,.21,-1.22,.34,.17,.11,.21);for(let e of[-1,1]){let t=e*.21;for(let r=0;r<42;r++){let i=r/42*Math.PI*2,a=Math.cos(i)*.11,o=Math.sin(i)*.068*(.85+.15*Math.cos(i)),s=e*.18,c=a*Math.cos(s)-o*Math.sin(s),l=a*Math.sin(s)+o*Math.cos(s),u=r%3==0?f:d;g(t+c,.5+l,.5-Math.abs(a)*.22,u,.15+n()*.06,1)}for(let r=0;r<8;r++)g(t-e*.025+(n()-.5)*.02,.518+(n()-.5)*.02,.53,o,.2,1);for(let t=0;t<3;t++){let n=(t-1)*.065,r=(t-1)*.075-.02;for(let t=0;t<14;t++){let i=(t+1)/14;g(e*(.28+i*.56),.33+n+r*i-.04*i*i,.44-i*.16,m,.085+(1-i)*.04,1)}}}for(let e=0;e<22;e++)g((n()-.5)*.09,.35+(n()-.5)*.055,.55,p,.13,1);for(let e of[-1,1])for(let t=0;t<16;t++){let n=t/15,r=Math.PI+n*Math.PI;g(e*(.055+Math.cos(r)*.055),.275+Math.sin(r)*.042,.535,s,.1,1)}let y=new r([new e(.38,-1.16,-.2),new e(.86,-1.14,-.14),new e(1.18,-.72,.02),new e(1.14,-.1,.1),new e(1.3,.36,.06),new e(1.06,.58,.04)]);for(let e=0;e<360;e++){let t=e/359,r=y.getPoint(t),i=.095*(1-t*.42),a=n()*Math.PI*2,s=i*(.65+n()*.4);g(r.x+Math.cos(a)*s,r.y+Math.sin(a)*s*.8,r.z+Math.sin(a)*s,t>.78?o:h(),.11+n()*.09,2)}for(;i.length<t;){let e=n()*Math.PI*2,t=Math.acos(2*n()-1),r=1.48+n()*.95;g(r*Math.sin(t)*Math.cos(e),r*Math.cos(t)*.95-.1,r*Math.sin(t)*Math.sin(e)*.75,n()<.55?c:s,.075+n()*.09,3)}i.length>t&&(i.length=t);for(let e=i.length-1;e>0;e--){let t=Math.floor(n()*(e+1)),r=i[e];i[e]=i[t],i[t]=r}return i}function y(){let t=3860,n=new Float32Array(t*3),r=new Float32Array(t*3),l=new Float32Array(t*3),u=new Float32Array(t*3),d=new Float32Array(t*3),f=new Float32Array(t*3),p=new Float32Array(t),m=new Float32Array(t),y=new Float32Array(t),b=new Float32Array(t),x=new Float32Array(t),S=[new a(`#ff4588`),new a(`#ff7bb2`),new a(`#ffb8d6`),new a(`#ffe0a3`),new a(`#ffffff`)],C=[new a(`#e9266d`),new a(`#ff5c99`),new a(`#ff9d76`)],w=20260214,T=()=>(w=w*1664525+0x3c6ef35f>>>0)/4294967296,E=0,D=1.38,O=(e,t,i,a,o,s)=>{let c=E*3;n[c]=e*D,n[c+1]=t*D,n[c+2]=i*D;let l=T()*Math.PI*2,u=Math.acos(2*T()-1),f=4.2+T()*5.2;r[c]=f*Math.sin(u)*Math.cos(l),r[c+1]=f*Math.cos(u),r[c+2]=f*Math.sin(u)*Math.sin(l),d[c]=a.r,d[c+1]=a.g,d[c+2]=a.b,p[E]=o,y[E]=T(),b[E]=s,E++};for(let e=0;e<720;e++){let t=e/720*Math.PI*2+(T()-.5)*.015,n=Math.cos(t),r=Math.sin(t),i=.05,a=1.65;for(let e=0;e<12;e++){let e=.5*(i+a);_(n*e,r*e,0)<=0?i=e:a=e}let o=n*i,s=r*i,c=(T()-.5)*.16,l=T();O(o,s,c,l<.42?S[1]:l<.72?S[2]:l<.88?S[3]:S[4],l>.85?.24+T()*.14:.11+T()*.11,0)}let k=0,A=0;for(;k<2100&&A<12e4;){A++;let e=(T()*2-1)*1.35,t=(T()*2-1)*1.35+.1,n=(T()*2-1)*.92;if(_(e,t,n)<=0){let r=1,i=1.55;if(_(e*i,t*i,n*i)>0)for(let a=0;a<7;a++){let a=.5*(r+i);_(e*a,t*a,n*a)<=0?r=a:i=a}let a=T()<.84?.97+T()*.045:.72+T()*.26,o=T(),s=o<.34?S[0]:o<.64?S[1]:o<.82?S[2]:o<.93?S[3]:S[4],c=o>.92?.22+T()*.16:.09+T()*.13;O(e*r*a,t*r*a,n*r*a,s,c,0),k++}}let j=0;for(A=0;j<560&&A<4e4;){A++;let e=(T()*2-1)*1.25,t=(T()*2-1)*1.25+.1,n=(T()*2-1)*.85;if(_(e,t,n)<=-.02){let r=C[Math.floor(T()*C.length)];O(e*.92,t*.92,n*.92,r,.42+T()*.45,1),j++}}let M=0;for(;M<480&&E<t;){let e=T()*Math.PI*2,t=Math.acos(2*T()-1),n=1.32+T()*.95,r=T()<.55?S[3]:S[2];O(n*Math.sin(t)*Math.cos(e),n*Math.cos(t)*.92+.08,n*Math.sin(t)*Math.sin(e)*.85,r,.07+T()*.1,2),M++}let N=1.28,P=v(E,T);for(let t=0;t<E;t++){let n=P[t],r=t*3;l[r]=n.x*N,l[r+1]=n.y*N,l[r+2]=n.z*N,f[r]=n.col.r,f[r+1]=n.col.g,f[r+2]=n.col.b,m[t]=n.size,x[t]=n.part;let i=new e(n.x,n.y,n.z);i.lengthSq()<1e-4&&i.set(T()-.5,T()-.5,T()-.5),i.normalize(),u[r]=i.x*(.6+T()*.8),u[r+1]=i.y*(.6+T()*.8)+.18,u[r+2]=i.z*(.6+T()*.8)}let F=new c;F.setAttribute(`position`,new s(n.subarray(0,E*3),3)),F.setAttribute(`aStartPos`,new s(r.subarray(0,E*3),3)),F.setAttribute(`aCatPos`,new s(l.subarray(0,E*3),3)),F.setAttribute(`aScatterDir`,new s(u.subarray(0,E*3),3)),F.setAttribute(`aColor`,new s(d.subarray(0,E*3),3)),F.setAttribute(`aCatColor`,new s(f.subarray(0,E*3),3)),F.setAttribute(`aSize`,new s(p.subarray(0,E),1)),F.setAttribute(`aCatSize`,new s(m.subarray(0,E),1)),F.setAttribute(`aPhase`,new s(y.subarray(0,E),1)),F.setAttribute(`aKind`,new s(b.subarray(0,E),1)),F.setAttribute(`aCatPart`,new s(x.subarray(0,E),1));let I=new i({vertexShader:h,fragmentShader:g,uniforms:{uTime:{value:0},uForm:{value:0},uMorph:{value:0},uDissolve:{value:0},uBeat:{value:0},uPixelRatio:{value:Math.min(window.devicePixelRatio||1,2)}},transparent:!0,depthWrite:!1,depthTest:!1,blending:2}),L=new o(F,I);return L.frustumCulled=!1,L.renderOrder=40,{points:L,geometry:F,material:I}}var b=class{hostScene;camera;keyBuffer=``;lastKeyAt=0;activeGroup=null;activePoints=null;activeGeometry=null;activeMaterial=null;elapsed=0;dissolvingEarly=!1;boundKeyDown;boundHashChange;constructor(e,t){this.hostScene=e,this.camera=t,this.boundKeyDown=this.onKeyDown.bind(this),this.boundHashChange=this.onHashChange.bind(this),typeof window<`u`&&(window.addEventListener(`keydown`,this.boundKeyDown),window.addEventListener(`hashchange`,this.boundHashChange),this.isFarahHash(window.location.hash)&&window.setTimeout(()=>this.trigger(),700))}isFarahHash(e){let t=e.trim().toLowerCase();return t===`#farah`||t.startsWith(`#farah&`)||t.startsWith(`#farah/`)}onHashChange(){this.isFarahHash(window.location.hash)&&this.trigger()}onKeyDown(e){if(e.ctrlKey||e.metaKey||e.altKey)return;let t=e.target;if(t&&(t.tagName===`INPUT`||t.tagName===`TEXTAREA`||t.tagName===`SELECT`||t.isContentEditable))return;if(e.key===`Escape`&&this.activeGroup){this.dissolvingEarly=!0;return}if(e.key.length!==1)return;let n=e.key.toLowerCase();if(n<`a`||n>`z`){this.keyBuffer=``;return}let r=performance.now();r-this.lastKeyAt>3e3&&(this.keyBuffer=``),this.lastKeyAt=r,this.keyBuffer=(this.keyBuffer+n).slice(-5),this.keyBuffer===l&&(this.keyBuffer=``,this.trigger())}trigger(){this.clearActive();let{points:n,geometry:r,material:i}=y(),a=new t;a.name=`FarahCosmicHeartCat`,a.add(n);let o=new e;this.camera.getWorldDirection(o),a.position.copy(this.camera.position).addScaledVector(o,6.4),a.lookAt(this.camera.position),this.hostScene.add(a),this.activeGroup=a,this.activePoints=n,this.activeGeometry=r,this.activeMaterial=i,this.elapsed=0,this.dissolvingEarly=!1}update(e){if(!this.activeGroup||!this.activeMaterial||!this.activePoints)return;let t=Math.min(.1,Math.max(.001,e));if(this.elapsed+=this.dissolvingEarly?t*4.2:t,this.dissolvingEarly&&this.elapsed<p&&(this.elapsed=p),this.elapsed>=m){this.clearActive();return}let r=Math.min(1,this.elapsed/u),i=this.elapsed<=d?0:Math.min(1,(this.elapsed-d)/f),a=this.elapsed<=p?0:Math.min(1,(this.elapsed-p)/3.8999999999999986),o=this.elapsed*1.07%1,s=(Math.exp(-(((o-.14)/.065)**2))+.62*Math.exp(-(((o-.31)/.075)**2)))*r*(1-i)*(1-a);this.activeMaterial.uniforms.uTime.value=this.elapsed,this.activeMaterial.uniforms.uForm.value=r,this.activeMaterial.uniforms.uMorph.value=i,this.activeMaterial.uniforms.uDissolve.value=a,this.activeMaterial.uniforms.uBeat.value=s;let c=n.lerp(.5,.34,i),l=Math.max(0,this.elapsed-.4);this.activePoints.rotation.y=Math.sin(l*.56)*c,this.activePoints.rotation.x=Math.sin(l*.36)*.09,this.activePoints.rotation.z=Math.sin(this.elapsed*.48)*.035}clearActive(){this.activeGroup&&this.hostScene.remove(this.activeGroup),this.activeGeometry?.dispose(),this.activeMaterial?.dispose(),this.activeGroup=null,this.activePoints=null,this.activeGeometry=null,this.activeMaterial=null,this.elapsed=0,this.dissolvingEarly=!1}dispose(){this.clearActive(),typeof window<`u`&&(window.removeEventListener(`keydown`,this.boundKeyDown),window.removeEventListener(`hashchange`,this.boundHashChange))}};export{b as FarahEasterEggController};