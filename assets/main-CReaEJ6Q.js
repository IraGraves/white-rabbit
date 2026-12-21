const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/MiniOrrery-CcIj9rIu.js","assets/vendor-three-core-BTzO6H3i.js","assets/vendor-three-addons-tZGXO-ci.js","assets/engine-s2-BU5lbAFJ.js","assets/vendor-astronomy-QRevoaDx.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/aliceCockpit-Bt8MGbwa.js","assets/feature-tours-BC5W9Ujl.js","assets/feature-earth-atlas-Ut8v_45c.js","assets/feature-deepspace-1udb7hdP.js","assets/farahEasterEgg-DhmmZKSk.js","assets/stellariumSky-DMQF7JaX.js","assets/vrMode-CyRyqG8c.js","assets/debugHarness-A5jfvB2x.js"])))=>i.map(i=>d[i]);
import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import"./modulepreload-polyfill-BonPLR5H.js";import{t}from"./vendor-stats-MesKxLCt.js";import{$ as n,$t as r,A as i,At as a,B as o,C as s,Ct as c,D as l,E as u,F as d,Ft as f,G as p,H as m,Ht as h,I as g,It as _,J as v,Jt as y,K as b,Kt as x,L as S,M as C,Mt as w,N as T,Nt as E,O as D,Ot as O,P as k,Q as ee,Qt as A,R as j,Rt as M,T as N,U as te,Ut as P,V as ne,Vt as F,W as re,Wt as ie,X as ae,Xt as I,Y as oe,Yt as se,Z as ce,Zt as le,_ as L,_t as ue,a as de,b as fe,bt as pe,c as me,ct as he,et as ge,f as _e,g as et,gt as tt,h as nt,ht as rt,i as it,it as at,j as ot,jt as st,k as R,kt as ct,l as lt,m as ut,nt as dt,ot as ft,p as pt,q as mt,qt as ht,r as gt,t as _t,v as en,vt as tn,w as nn,wt as rn,x as z,y as an,yt as on,z as sn,zt as cn}from"./engine-s2-BU5lbAFJ.js";import{$ as ln,A as un,B as dn,C as fn,D as pn,E as mn,F as hn,G as gn,H as _n,I as er,J as tr,K as nr,L as rr,M as ir,N as ar,O as or,P as sr,Q as cr,R as lr,S as ur,T as dr,U as fr,V as pr,W as mr,X as hr,Y as gr,Z as _r,a as B,b as ei,c as ti,g as ni,i as ri,j as ii,k as ai,l as oi,m as si,n as ci,o as li,p as ui,q as di,r as fi,s as pi,t as mi,u as hi,w as gi,y as _i,z as ea}from"./feature-earth-atlas-Ut8v_45c.js";import{a as ta,c as na,i as ra,r as ia,s as aa,t as oa}from"./vendor-three-addons-tZGXO-ci.js";import{A as sa,C as ca,M as la,N as ua,O as da,P as fa,S as pa,_ as ma,a as ha,c as ga,d as _a,f as eo,g as to,h as no,i as ro,j as io,l as ao,m as oo,n as so,o as co,p as lo,r as uo,s as fo,t as po,u as mo,v as ho,w as go,x as _o,y as es}from"./feature-tours-BC5W9Ujl.js";import{a as ts,c as ns,i as rs,l as is,n as as,o as os,r as ss,s as cs,t as ls,u as us}from"./feature-deepspace-1udb7hdP.js";import{h as ds,i as fs,n as ps,o as ms,r as hs,s as gs,t as _s,u as ec}from"./vendor-astronomy-QRevoaDx.js";import{$ as tc,A as nc,At as rc,Cn as ic,Dt as ac,I as oc,J as sc,L as cc,Mn as V,Nt as lc,O as uc,Ot as dc,P as H,Q as fc,T as pc,Tn as mc,Tt as hc,X as gc,an as _c,b as el,bn as tl,ct as U,d as nl,dn as rl,dt as W,et as il,f as al,fn as G,ft as ol,gn as K,gt as sl,h as q,i as cl,in as ll,jn as ul,kt as dl,l as J,lt as fl,m as pl,nn as ml,p as hl,r as gl,s as _l,tn as eu,tt as tu,u as Y,un as nu,ut as ru,vn as iu,w as au,yn as ou,zt as su}from"./vendor-three-core-BTzO6H3i.js";var cu=e(t(),1),lu=class{planets;sun;orbitGroup;zodiacGroup;asterismsGroup;starsRef;camera;controls;zodiacSignsGroup;habitableZone;magneticFieldsGroup;universeGroup;jumpToDateFn;constructor(e,t,n,r,i,a,o,s,c,l,u,d,f){this.planets=e,this.sun=t,this.orbitGroup=n,this.zodiacGroup=r,this.asterismsGroup=i,this.starsRef=a,this.camera=o,this.controls=s,this.zodiacSignsGroup=c,this.habitableZone=l,this.magneticFieldsGroup=u,this.universeGroup=d,this.jumpToDateFn=f}setPlanetScale(e){let t=e/500;r.planetScale=t,this.planets.forEach(e=>{e.mesh.scale.setScalar(t),e.moons?.forEach(e=>{e.mesh.scale.setScalar(t)})}),fr(this.planets),N({},!0),window.dispatchEvent(new CustomEvent(`planet-scale-changed`))}jumpToDate(e,t=!0){this.jumpToDateFn?this.jumpToDateFn(e,t):I.warn(`jumpToDate function not provided to SimulationControl.`)}async jumpToMissionLocation(e,t,n=!0,i=!0){let a=le.find(t=>t.id===e);if(a){let e=new Date(t).getTime(),n=a.waypoints.find(t=>Math.abs(new Date(t.date).getTime()-e)<36e5);n&&(n.body||n.customBody)&&(this.setPlanetScale(1),I.info(`Flyby detected at ${n.body||n.customBody}. Resetting planet scale to 1x.`))}if(this.jumpToDate(t,n),!r.showMissions[e]){r.showMissions[e]=!0,window.dispatchEvent(new CustomEvent(`mission-visibility-changed`,{detail:{missionId:e}}));let t=window;t.updateMissions&&t.updateMissions()}if(!i)me?.()&&gt(this.controls,!0);else try{if(await D(e)){C(r.date);let t=R(e);t?(it(t,this.camera,this.controls),I.info(`Focused on mission ${e}`)):I.warn(`Probe wrapper not found for ${e}`)}else I.warn(`Failed to ensure probe loaded for ${e}`)}catch(e){I.error(`Error focusing on mission:`,e)}}getConfig(){return r}setSpeed(e){r.simulationSpeed=e}setDate(e){let[t,n,i]=e.split(`-`).map(Number),a=r.date;r.date=new Date(t,n-1,i,a.getHours(),a.getMinutes(),a.getSeconds())}focus(e){let t=e.toLowerCase();if(t===`sun`)it({mesh:this.sun,data:{name:`Sun`,radius:5},type:`sun`},this.camera,this.controls);else{for(let e of this.planets){if(e.data.name.toLowerCase()===t){it({...e,type:`planet`},this.camera,this.controls);return}for(let n of e.moons??[])if(n.data.name.toLowerCase()===t){it({...n,type:`moon`},this.camera,this.controls);return}}I.warn(`Object '${e}' not found.`)}}exitFocus(){gt(this.controls)}rotateToDarkSide(){let e=(this.controls.getVirtualTarget?.()??this.controls.target).clone(),t=(this.controls.getVirtualPosition?.()??this.camera.position).clone(),n=new V;this.sun.getWorldPosition(n);let r=new V().subVectors(e,n);if(r.lengthSq()<1e-12)return;r.normalize();let i=t.distanceTo(e),a=e.clone().addScaledVector(r,i);this.controls.setVirtualPosition?this.controls.setVirtualPosition(a):this.camera.position.copy(a),this.controls.update()}setReferencePlane(e){e!==`Equatorial`&&e!==`Ecliptic`?I.warn(`Invalid plane. Use 'Equatorial' or 'Ecliptic'.`):(r.referencePlane=e,gr(e,this.universeGroup))}setStarBrightness(e){r.starBrightness=Math.max(0,Math.min(1.43,e));let t=this.starsRef.value;t?.userData?.manager&&t.userData.manager.setBrightness(r.starBrightness)}toggleOrbits(e){r.showOrbits=e,di(this.orbitGroup,this.planets,null)}toggleAxes(e){r.showAxes=e,lr(e,this.sun,this.planets)}toggleZodiacs(e){r.showZodiacs=e,rr(this.zodiacGroup,this.asterismsGroup)}toggleAsterisms(e){r.showAsterisms=e,rr(this.zodiacGroup,this.asterismsGroup)}toggleZodiacSigns(e){r.showZodiacSigns=e,cr(e,this.zodiacSignsGroup)}toggleHabitableZone(e){r.showHabitableZone=e,_n(e,this.habitableZone)}toggleMagneticFields(e){r.showMagneticFields=e,mr(e,this.magneticFieldsGroup,this.planets,null)}toggleSunMagneticFieldBasic(e){if(r.showSunMagneticFieldBasic=e,this.universeGroup){let t=this.universeGroup.children.find(e=>e.name===`SunMagneticFieldBasic`);t&&(t.visible=e)}}toggleSunMagneticFieldSolarWind(e){if(r.showSunMagneticField=e,this.universeGroup){let t=this.universeGroup.children.find(e=>e.name===`MagneticField`);t&&(t.visible=e)}}toggleSun(e){r.showSun=e,_r(e,this.sun)}togglePlanets(e){r.showPlanets=e,tr(e,this.planets)}toggleDwarfPlanets(e){r.showDwarfPlanets=e,dn(e,this.planets)}toggleMoons(e,t){if(e===`largest`)r.showLargestMoons=t;else if(e===`major`)r.showMajorMoons=t;else if(e===`small`)r.showSmallMoons=t;else{I.warn(`Invalid moon category. Use 'largest', 'major', or 'small'.`);return}gn(t,this.planets,e)}},uu=class extends oa{_realCamera;_virtualCamera;universeGroup;originAwareEnabled;_galacticPivot=new V;_lastPinchDist=0;_pinchLogVel=0;_isPinching=!1;_twoFingerPinched=!1;_pinchInitDist=0;_lastTwoFingerEndMs=0;constructor(e,t,n,r){let i=e.clone();i.up.copy(e.up),super(i,t,n),this.setGizmosVisible(!1),this.maxDistance=205e15,this._switchSensibility=999999,this.wMax=4,this._realCamera=e,this._virtualCamera=i,this.universeGroup=r,this.originAwareEnabled=!0,this._syncState()}worldToLocal(e){return e.clone().sub(this._virtualCamera.position)}localToWorld(e){return e.clone().add(this._virtualCamera.position)}update(){this.object=this.originAwareEnabled?this._virtualCamera:this._realCamera,this.enabled?(!this._isPinching&&Math.abs(this._pinchLogVel)>.0025&&(this._applyScaledPinchNotches(this._pinchLogVel),this._pinchLogVel*=.84,Math.abs(this._pinchLogVel)<=.0025&&(this._pinchLogVel=0)),super.update()):(this._pinchLogVel=0,this._isPinching=!1),this._syncState()}applyTransformMatrix(e){let t=Object.getPrototypeOf(Object.getPrototypeOf(this));t&&typeof t.applyTransformMatrix==`function`&&t.applyTransformMatrix.call(this,e),this._syncState()}_syncState(){this.originAwareEnabled?(this._realCamera.quaternion.copy(this._virtualCamera.quaternion),this._realCamera.up.copy(this._virtualCamera.up),this._realCamera.zoom=this._virtualCamera.zoom,this._realCamera.updateProjectionMatrix(),this._realCamera.position.set(0,0,0),this._realCamera.updateMatrix(),this.universeGroup.position.copy(this._virtualCamera.position).negate(),this._gizmos):this.universeGroup.position.lengthSq()>0&&this.universeGroup.position.set(0,0,0)}getVirtualPosition(){return(this.originAwareEnabled?this._virtualCamera:this._realCamera).position.clone()}getVirtualOrientation(){return(this.originAwareEnabled?this._virtualCamera:this._realCamera).quaternion.clone()}setVirtualPose(e,t,n,r){let i=this.originAwareEnabled?this._virtualCamera:this._realCamera;i.position.copy(e),i.quaternion.copy(t).normalize(),r?i.up.copy(r).normalize():i.up.set(0,1,0).applyQuaternion(i.quaternion).normalize(),n&&this.target.copy(n),i.updateMatrix(),this._cameraMatrixState&&this._cameraMatrixState.copy(i.matrix),this._gizmoMatrixState&&this._gizmos&&(this._gizmos.position.copy(this.target),this._gizmos.updateMatrix(),this._gizmoMatrixState.copy(this._gizmos.matrix)),this._syncState()}setVirtualPosition(e){this._virtualCamera.position.copy(e),this._virtualCamera.lookAt(this.target),this._virtualCamera.updateMatrix(),this._cameraMatrixState&&this._cameraMatrixState.copy(this._virtualCamera.matrix),this._gizmoMatrixState&&this._gizmos&&(this._gizmos.position.copy(this.target),this._gizmos.updateMatrix(),this._gizmoMatrixState.copy(this._gizmos.matrix)),this._syncState()}getVirtualTarget(){return this.target.clone()}setVirtualTarget(e){this.target.copy(e),this._virtualCamera.lookAt(this.target),this._virtualCamera.updateMatrix(),this._cameraMatrixState&&this._cameraMatrixState.copy(this._virtualCamera.matrix),this._gizmoMatrixState&&this._gizmos&&(this._gizmos.position.copy(this.target),this._gizmos.updateMatrix(),this._gizmoMatrixState.copy(this._gizmos.matrix)),e.lengthSq()<1e-6&&this._galacticPivot.set(0,0,0),this._syncState()}syncGalacticPivot(e){this._galacticPivot.copy(e)}applyGalacticPivot(e){let t=e.x-this._galacticPivot.x,n=e.y-this._galacticPivot.y,r=e.z-this._galacticPivot.z;t*t+n*n+r*r<1e-6||(this.target.x+=t,this.target.y+=n,this.target.z+=r,this._virtualCamera.position.x+=t,this._virtualCamera.position.y+=n,this._virtualCamera.position.z+=r,this._virtualCamera.updateMatrix(),this._cameraMatrixState&&this._cameraMatrixState.copy(this._virtualCamera.matrix),this._gizmoMatrixState&&this._gizmos&&(this._gizmos.position.copy(this.target),this._gizmos.updateMatrix(),this._gizmoMatrixState.copy(this._gizmos.matrix)),this._galacticPivot.copy(e),this._syncState())}disableOriginAware(){this.originAwareEnabled&&(this.originAwareEnabled=!1,this._realCamera.position.copy(this._virtualCamera.position),this._realCamera.quaternion.copy(this._virtualCamera.quaternion),this._realCamera.updateMatrix(),this.universeGroup.position.set(0,0,0),this.object=this._realCamera,this.setGizmosVisible(!0))}enableOriginAware(){this.originAwareEnabled||(this.originAwareEnabled=!0,this._virtualCamera.position.copy(this._realCamera.position),this._virtualCamera.quaternion.copy(this._realCamera.quaternion),this.target.copy(this.target),this.object=this._virtualCamera,this._syncState(),this.setGizmosVisible(!1),this.maxDistance=205e15,this._switchSensibility=999999,this.wMax=4)}offsetVirtualCamera(e){this._virtualCamera.position.add(e),this.target.add(e),this._virtualCamera.updateMatrix(),this._cameraMatrixState&&(this._cameraMatrixState.elements[12]+=e.x,this._cameraMatrixState.elements[13]+=e.y,this._cameraMatrixState.elements[14]+=e.z),this._gizmoMatrixState&&(this._gizmoMatrixState.elements[12]+=e.x,this._gizmoMatrixState.elements[13]+=e.y,this._gizmoMatrixState.elements[14]+=e.z),this._gizmos&&(this._gizmos.position.copy(this.target),this._gizmos.updateMatrix()),this._syncState()}rotateVirtualCameraAroundTarget(e,t){let n=t??this.target,r=this.originAwareEnabled?this._virtualCamera:this._realCamera,i=r.position.clone().sub(n).applyQuaternion(e);if(r.position.copy(n).add(i),t){let t=this.target.clone().sub(n).applyQuaternion(e);this.target.copy(n).add(t)}r.quaternion.premultiply(e).normalize(),r.up.applyQuaternion(e).normalize(),r.updateMatrix(),this._cameraMatrixState&&this._cameraMatrixState.copy(r.matrix),this._gizmoMatrixState&&this._gizmos&&(this._gizmos.position.copy(this.target),this._gizmos.updateMatrix(),this._gizmoMatrixState.copy(this._gizmos.matrix)),this._syncState()}_applyScaledPinchNotches(e){if(!this.enabled||!this.enableZoom||!Number.isFinite(e)||Math.abs(e)<1e-5)return;let t=this.originAwareEnabled?this._virtualCamera:this._realCamera,n=this.target,r=t.position.clone().sub(n),i=r.length();if(i<=1e-12)return;let a=Math.max(1.0005,this.scaleFactor||1.1),o=U.clamp(e,-4,4),s=Number.isFinite(this.minDistance)&&this.minDistance>0?this.minDistance:1e-6,c=Number.isFinite(this.maxDistance)&&this.maxDistance>s?this.maxDistance:205e15,l=U.clamp(i/a**+o,s,c);r.multiplyScalar(l/i),t.position.copy(n).add(r),t.updateMatrix(),this._cameraMatrixState&&this._cameraMatrixState.copy(t.matrix),this._gizmos&&this._gizmoMatrixState&&(this._gizmos.position.copy(n),this._gizmos.updateMatrix(),this._gizmoMatrixState.copy(this._gizmos.matrix)),this._syncState()}onRotateStart(){}onRotateMove(){}onRotateEnd(){}_clearRotationInertia(){this._animationId!==-1&&(window.cancelAnimationFrame(this._animationId),this._animationId=-1),this._w0=0,this._wCurr=0,this._wPrev=0,this._angleCurrent=0,this._anglePrev=0,this._timeStart=-1,this._timeCurrent=0,this._timePrev=0}onSinglePanEnd(){if(performance.now()-this._lastTwoFingerEndMs<350){this._clearRotationInertia(),this.updateTbState(0,!1),this.activateGizmos(!1);return}let e=Object.getPrototypeOf(Object.getPrototypeOf(this));e&&typeof e.onSinglePanEnd==`function`&&e.onSinglePanEnd.call(this)}onDoublePanStart(){if(this._clearRotationInertia(),!this.enabled||!this.enablePan)return;let e=Object.getPrototypeOf(Object.getPrototypeOf(this));e&&typeof e.onDoublePanStart==`function`&&e.onDoublePanStart.call(this)}onDoublePanMove(){if(!this.enabled||!this.enablePan||this._twoFingerPinched||Math.abs(this._pinchLogVel)>.04)return;let e=Object.getPrototypeOf(Object.getPrototypeOf(this));e&&typeof e.onDoublePanMove==`function`&&e.onDoublePanMove.call(this)}onDoublePanEnd(){this._lastTwoFingerEndMs=performance.now(),this._clearRotationInertia();let e=Object.getPrototypeOf(Object.getPrototypeOf(this));e&&typeof e.onDoublePanEnd==`function`&&e.onDoublePanEnd.call(this)}onPinchStart(){if(!this.enabled||!this.enableZoom)return;this._clearRotationInertia(),this._isPinching=!0,this._twoFingerPinched=!1,this._pinchLogVel=0;let e=Object.getPrototypeOf(Object.getPrototypeOf(this));if(e&&typeof e.onPinchStart==`function`&&e.onPinchStart.call(this),this._touchCurrent&&this._touchCurrent.length>=2){let e=12*(this._devPxRatio||1);this._lastPinchDist=Math.max(this.calculatePointersDistance(this._touchCurrent[0],this._touchCurrent[1]),e),this._pinchInitDist=this._lastPinchDist}}onPinchMove(){if(!this.enabled||!this.enableZoom||!this._touchCurrent||this._touchCurrent.length<2)return;let e=12*(this._devPxRatio||1),t=Math.max(this.calculatePointersDistance(this._touchCurrent[0],this._touchCurrent[1]),e);if(this._lastPinchDist<=0){this._lastPinchDist=t,this._pinchInitDist=t;return}this._pinchInitDist>0&&Math.abs(t/this._pinchInitDist-1)>.04&&(this._twoFingerPinched=!0);let n=U.clamp(t/this._lastPinchDist,.75,1.33);this._lastPinchDist=t;let r=Math.log2(n)*5.5,i=this._pinchLogVel*.4+r*.6;this._pinchLogVel=U.clamp(i,-1.8,1.8),this._applyScaledPinchNotches(i),this.dispatchEvent({type:`change`})}onPinchEnd(){this._isPinching=!1,this._twoFingerPinched=!1,this._lastPinchDist=0,this._pinchInitDist=0,this._lastTwoFingerEndMs=performance.now(),this._clearRotationInertia();let e=Object.getPrototypeOf(Object.getPrototypeOf(this));e&&typeof e.onPinchEnd==`function`&&e.onPinchEnd.call(this)}resetMomentum(){this._isPinching=!1,this._lastPinchDist=0,this._pinchLogVel=0,this._animationId!==-1&&(window.cancelAnimationFrame(this._animationId),this._animationId=-1);let e=this.enableDamping;this.enableDamping=!1,this._timeStart=-1,this._angleCurrent=0,this._w0=0,this.updateTbState?this.updateTbState(0,!1):this._state=0,typeof this.calculateTbRadius==`function`&&(this._tbRadius=this.calculateTbRadius(this.object)),this.makeGizmos&&this._gizmos&&this.makeGizmos(this._gizmos.position,this._tbRadius),this.activateGizmos&&this.activateGizmos(!1),this.enableDamping=e}setGizmosVisible(e){typeof super.setGizmosVisible==`function`?super.setGizmosVisible(e):this._gizmos&&(this._gizmos.visible=e,this.dispatchEvent({type:`change`}))}},X=A/3.261563777,du=26670,fu=[-.0548755604,-.8734370902,-.4838350155],pu=[.4941094279,-.44482963,.7469822445],Z=[-.867666149,-.1980763734,.4559837762];function mu(){let e=du,t=e*fu[0]+-65*Z[0],n=e*fu[1]+-65*Z[1],r=e*fu[2]+-65*Z[2];return new V(t*X,r*X,-n*X)}function hu(){return new V(Z[0],Z[2],-Z[1]).normalize()}function gu(e,t){let n=Math.cos(-t),r=Math.sin(-t),i=e.x,a=e.y*n-e.z*r,o=e.y*r+e.z*n,s=i/X,c=-o/X,l=a/X,u=s*fu[0]+c*fu[1]+l*fu[2],d=s*pu[0]+c*pu[1]+l*pu[2],f=s*Z[0]+c*Z[1]+l*Z[2];return{gx:u-du,gy:d,gz:f+65}}function _u(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}function Q(e){let t=Math.max(1e-7,e()),n=e();return Math.sqrt(-2*Math.log(t))*Math.cos(2*Math.PI*n)}function ed(e,t,n,r,i){let a=e+du,o=t,s=n-65,c=a*fu[0]+o*pu[0]+s*Z[0],l=a*fu[1]+o*pu[1]+s*Z[1],u=a*fu[2]+o*pu[2]+s*Z[2];r[i]=c*X,r[i+1]=u*X,r[i+2]=-l*X}function td(e,t,n,r,i,a,o,s){let c=e/24*Math.PI*2,l=U.degToRad(t),u=Math.cos(l)*Math.cos(c)*n+r,d=Math.cos(l)*Math.sin(c)*n+i,f=Math.sin(l)*n+a;o[s]=u*X,o[s+1]=f*X,o[s+2]=-d*X}var nd=`
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;

  uniform float uFade;
  uniform float uBrightness;
  uniform float uPixelRatio;
  uniform float uScalePx;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vAlpha = aAlpha * uFade * (uBrightness * 1.85);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    float dist = max(-mvPos.z, 1.0);
    // Perspective-scaled soft volumetric nebula puffs, gently clamped so close fly-through stays silky
    float pt = (aSize * uScalePx / dist) * uPixelRatio;
    gl_PointSize = clamp(pt, 2.2 * uPixelRatio, 180.0 * uPixelRatio);
  }
`,rd=`
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 p = gl_PointCoord - vec2(0.5);
    float r2 = dot(p, p);
    if (r2 > 0.25) discard;
    // Ultra-smooth Gaussian volumetric puff (zero hard circular edges, continuous arm ribbons)
    float falloff = exp(-r2 * 10.5) * (1.0 - smoothstep(0.15, 0.25, r2));
    gl_FragColor = vec4(vColor * falloff * vAlpha, 1.0);
  }
`,id=`
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;

  uniform float uFade;
  uniform float uBrightness;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vDesiredPt;
  varying float vRenderPt;

  void main() {
    vColor = aColor;
    vAlpha = aAlpha * uFade * (uBrightness * 2.1);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    float dist = max(-mvPos.z, 1.0);
    // Gentle distance boost with Nyquist-safe minimum quad so galactic stars never flicker when orbiting
    float distScale = clamp(3.5e11 / dist, 1.0, 2.5);
    float desiredPt = clamp(aSize * distScale * uPixelRatio, 1.2, 7.5 * uPixelRatio);
    float renderPt = max(desiredPt, 4.8);
    vDesiredPt = desiredPt;
    vRenderPt = renderPt;
    gl_PointSize = renderPt;
  }
`,ad=`
  varying vec3 vColor;
  varying float vAlpha;
  varying float vDesiredPt;
  varying float vRenderPt;

  ${b}

  void main() {
    vec2 p = gl_PointCoord - vec2(0.5);
    float r2Quad = dot(p, p);
    if (r2Quad > 0.25) discard;
    float edgeFade = 1.0 - smoothstep(0.16, 0.25, r2Quad);
    vec2 pPx = p * vRenderPt;
    float sigmaLin = (vDesiredPt * inversesqrt(36.0)) * 0.67419986;
    float sigmaBox = max(sigmaLin, 0.34);
    float linEnergy = 6.2831853 * sigmaLin * sigmaLin;
    float psf = pow(max(wrErfBox2D(pPx, sigmaBox) * linEnergy * edgeFade, 0.0), 0.454545);
    gl_FragColor = vec4(vColor * psf * vAlpha, 1.0);
  }
`;function od(e,t,n){let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)}function sd(e){let t=new H;t.name=`MilkyWay3D`,t.visible=!1,e.add(t);let n=_u(421984),i=new q(0xfff4d6),a=new q(0xffc97a),o=new q(0xbcd8ff),s=new q(7186687),c=new q(0xff6b9d),l=new q(0x9fc2ff),u=new q,d=U.degToRad(28),f=Math.cos(d),p=Math.sin(d),m=e=>{let t=n();if(t<.14){let t=n()**1.75*14e3,r=n()*Math.PI*2,o=Math.cos(r)*t*1.6,s=Math.sin(r)*t*.54,c=o*f-s*p,l=o*p+s*f,d=1100+2500*Math.exp(-t/5500),m=Q(n)*d*.55,h=Math.exp(-t/4800);return u.copy(a).lerp(i,h),{x:c,y:l,z:m,col:u,alpha:e?.03+.052*h:.24+.34*h,sizeLy:e?3800+4200*(1-h*.45):1.3+1.4*h}}if(t<.2){let t=Q(n)*.42,r=Math.PI-t*.58,i=du*Math.exp((Math.PI-r)/3.65),a=Q(n)*1250,l=Math.max(12e3,i+a),d=Math.cos(r)*l,f=Math.sin(r)*l,p=Q(n)*420,m=n()<.09,h=Math.exp(-t*t*1.4);return u.copy(m?c:o).lerp(s,n()*.35),{x:d,y:f,z:p,col:u,alpha:e?(m?.075:.042)*h:(.35+n()*.45)*h,sizeLy:e?m?2100:3800:1.2+n()*1.3}}if(t<.94){let t=Math.floor(n()*4),r=t===0||t===2,i=n()**.72,l=6800+i*48200,f=Math.PI*.5*t+d+.15-Math.log(l/6800)*3.65,p=(.095+.165*i)*(r?.88:1.1),m=Q(n)*p,h=Q(n)*(950+2300*i),g=Math.max(4800,l+h),_=Math.cos(f+m)*g,v=Math.sin(f+m)*g,y=Q(n)*(400+580*i),b=n()<.08&&i>.1&&i<.88;if(b)u.copy(c);else{let e=Math.exp(-i*2.1);u.copy(s).lerp(o,.52).lerp(a,e*.68)}let x=r?1:.78,S=1-od(.68,1,i)*.68;return{x:_,y:v,z:y,col:u,alpha:e?(b?.165:.105)*x*S:(.48+.78*n())*x*S,sizeLy:e?b?2200:4600+3800*i:1.2+1.8*n()**1.8}}let r=n()**.7*56e3,l=n()*Math.PI*2,m=Math.cos(l)*r,h=Math.sin(l)*r,g=Q(n)*(1600+4500*Math.exp(-r/2e4));return u.copy(a).lerp(s,Math.min(1,r/42e3)),{x:m,y:h,z:g,col:u,alpha:e?.032:.25+.4*n(),sizeLy:e?7200:1.1+n()*.9}},h=4400,g=4750,_=new Float32Array(g*3),v=new Float32Array(g*3),y=new Float32Array(g),b=new Float32Array(g);for(let e=0;e<h;e++){let t=m(!0);ed(t.x,t.y,t.z,_,e*3),v[e*3]=t.col.r,v[e*3+1]=t.col.g,v[e*3+2]=t.col.b,y[e]=t.sizeLy*X,b[e]=t.alpha}for(let e=0;e<230;e++){let t=h+e,r=e<16,i=r?1200:3800;td(5.39,-69.76,163e3,Q(n)*i,Q(n)*i,Q(n)*i*.65,_,t*3);let a=r?c:l;v[t*3]=a.r,v[t*3+1]=a.g,v[t*3+2]=a.b,y[t]=(r?2200:4e3)*X,b[t]=r?.14:.095}for(let e=0;e<120;e++){let t=4630+e;td(.88,-72.83,2e5,Q(n)*2300,Q(n)*2300,Q(n)*1600,_,t*3),v[t*3]=l.r,v[t*3+1]=l.g,v[t*3+2]=l.b,y[t]=3300*X,b[t]=.088}let x=new Y;x.setAttribute(`position`,new J(_,3)),x.setAttribute(`aColor`,new J(v,3)),x.setAttribute(`aSize`,new J(y,1)),x.setAttribute(`aAlpha`,new J(b,1));let S={uFade:{value:0},uBrightness:{value:r.milkyWayBrightness},uPixelRatio:{value:Math.min(window.devicePixelRatio||1,2)},uScalePx:{value:780}},C=new G({uniforms:S,vertexShader:nd,fragmentShader:rd,transparent:!0,depthWrite:!1,depthTest:!1,blending:2}),w=new dl(x,C);w.name=`MilkyWay3DNebulae`,w.frustumCulled=!1,w.renderOrder=-6,t.add(w);let T=52e3,E=55e3,D=new Float32Array(E*3),O=new Float32Array(E*3),k=new Float32Array(E),ee=new Float32Array(E);for(let e=0;e<T;e++){let t=m(!1);ed(t.x,t.y,t.z,D,e*3),O[e*3]=t.col.r,O[e*3+1]=t.col.g,O[e*3+2]=t.col.b,k[e]=t.sizeLy,ee[e]=t.alpha}for(let e=0;e<2e3;e++){let t=T+e;td(5.39,-69.76,163e3,Q(n)*4200,Q(n)*4200,Q(n)*2600,D,t*3);let r=n()<.08?c:l;O[t*3]=r.r,O[t*3+1]=r.g,O[t*3+2]=r.b,k[t]=1.2+n()*1.3,ee[t]=.55+n()*.65}for(let e=0;e<1e3;e++){let t=54e3+e;td(.88,-72.83,2e5,Q(n)*2400,Q(n)*2400,Q(n)*1600,D,t*3),O[t*3]=l.r,O[t*3+1]=l.g,O[t*3+2]=l.b,k[t]=1.15+n()*1.2,ee[t]=.5+n()*.6}let A=new Y;A.setAttribute(`position`,new J(D,3)),A.setAttribute(`aColor`,new J(O,3)),A.setAttribute(`aSize`,new J(k,1)),A.setAttribute(`aAlpha`,new J(ee,1));let j={uFade:{value:0},uBrightness:{value:r.milkyWayBrightness},uPixelRatio:{value:Math.min(window.devicePixelRatio||1,2)}},M=new G({uniforms:j,vertexShader:id,fragmentShader:ad,transparent:!0,depthWrite:!1,depthTest:!1,blending:2}),N=new dl(A,M);N.name=`MilkyWay3DStars`,N.frustumCulled=!1,N.renderOrder=-5,t.add(N);let te=0,P=()=>{t.visible=r.showMilkyWay&&r.milkyWayBrightness>.001&&te>.001};return{group:t,updateDistance(e,t){te=od(800,12e3,e);let n=Math.min(t||1,2);S.uFade.value=te,S.uPixelRatio.value=n,S.uScalePx.value=Math.max(window.innerHeight*1.15,620),j.uFade.value=te,j.uPixelRatio.value=n,P()},setVisible(e){r.showMilkyWay=e,P()},setBrightness(e){r.milkyWayBrightness=e,S.uBrightness.value=e,j.uBrightness.value=e,P()}}}var cd=Date.UTC(2e3,0,1,12,0,0),ld=315576e5;function ud(e){let t=new DataView(e);if(e.byteLength>=16&&t.getUint32(0,!0)===0x54535257){let n=t.getUint16(4,!0),r=t.getUint16(6,!0),i=t.getUint32(8,!0),a=t.getUint32(12,!0),o=!!(a&1);if(n!==2||r!==(o?24:16))throw Error(`Unsupported WRST star binary version=${n} stride=${r} flags=${a}`);let s=Math.floor((e.byteLength-16)/r),c=Math.min(i,s),l=new Float32Array(c*3),u=new Float32Array(c),d=new Float32Array(c),f=o?new Float32Array(c*3):void 0,p=16;for(let e=0;e<c;e++){let n=e*3;l[n]=t.getFloat32(p,!0),l[n+1]=t.getFloat32(p+4,!0),l[n+2]=t.getFloat32(p+8,!0),u[e]=t.getInt16(p+12,!0)*.001;let i=t.getInt16(p+14,!0);d[e]=i===-32768?NaN:i*.001,f&&(f[n]=t.getInt16(p+16,!0)*.1,f[n+1]=t.getInt16(p+18,!0)*.1,f[n+2]=t.getInt16(p+20,!0)*.1),p+=r}return{version:2,count:c,rawXYZ:l,mags:u,cis:d,velocitiesKmS:f}}let n=new Float32Array(e),r=Math.floor(n.length/11),i=new Float32Array(r*3),a=new Float32Array(r),o=new Float32Array(r),s=new Float32Array(r*3),c=new Float32Array(r*4);for(let e=0;e<r;e++){let t=e*11,r=e*3,l=e*4;i[r]=n[t],i[r+1]=n[t+1],i[r+2]=n[t+2],s[r]=n[t+3],s[r+1]=n[t+4],s[r+2]=n[t+5],c[l]=n[t+6],c[l+1]=n[t+7],c[l+2]=n[t+8],c[l+3]=n[t+9],a[e]=n[t+10],o[e]=NaN}return{version:1,count:r,rawXYZ:i,mags:a,cis:o,legacyRGB:s,legacyPhysics:c}}function dd(e){if(!e)return new Uint8Array;let t=atob(e),n=new Uint8Array(t.length);for(let e=0;e<t.length;e++)n[e]=t.charCodeAt(e);return n}function fd(e){if(!e)return .65;let t=e.trim().toUpperCase();if(!t)return .65;if(t.startsWith(`D`))return .1;let n=t.match(/([OBAFGKM])\s*([0-9](?:\.[0-9])?)?/);if(!n)return .65;let r=n[1],i=(n[2]===void 0?5:Math.min(9.9,Math.max(0,parseFloat(n[2]))))/10,[a,o]={O:[-.33,-.3],B:[-.3,-.02],A:[-.02,.28],F:[.3,.56],G:[.58,.8],K:[.81,1.38],M:[1.4,2.05]}[r]??[.58,.8],s=a+(o-a)*i;return(r===`G`||r===`K`||r===`M`)&&(t.includes(`I`)||t.includes(`III`))&&(t.includes(`IA`)||t.includes(`IB`)||/\bI\b/.test(t)?s+=.25:(t.includes(`III`)||t.includes(`II`))&&(s+=.12)),Math.max(-.35,Math.min(2.2,s))}function pd(e){let t=Number.isFinite(e)?e:.65;t<-.4&&(t=-.4),t>2&&(t=2);let n=1,r=1,i=1;if(t<0){let e=(t+.4)/.4;n=.62+.34*e,r=.74+.24*e,i=1}else if(t<.4){let e=t/.4;n=.96+.04*e,r=.98+.02*e,i=1-.04*e}else if(t<.85){let e=(t-.4)/.45;n=1,r=1-.12*e,i=.96-.36*e}else{let e=Math.min(1,(t-.85)/1.15);n=1,r=.88-.44*e,i=.6-.56*e}return[n,r,i]}function md(e){let t=Number.isFinite(e)?Math.max(-.35,Math.min(2.15,e)):.65;return 4600*(1/(.92*t+1.7)+1/(.92*t+.62))}function hd(e){let t=Math.log10(Math.max(2400,Math.min(45e3,e)));if(t>=3.9){let e=t-3.9;return-.1-3*e-4.2*e*e}if(t>=3.7){let e=t-3.81;return-.02-2.4*e*e}let n=3.7-t;return-.25-4.8*n-16*n*n}function gd(e,t,n,r){let i=Math.max(t,.1),a=e-5*(Math.log10(i)-1),o=md(Number.isFinite(n)?n:fd(r)),s=10**((4.74-(a+hd(o)))/2.5),c=10**((4.83-a)/2.5),l=5778/o,u=Math.sqrt(Math.max(s,1e-8))*l*l,d=(r||``).trim().toUpperCase(),f;return f=d.startsWith(`D`)&&u<.08?.6:d.includes(`IA`)||d.includes(`IB`)||/\bI\b/.test(d)||s>2e3&&o<6500?Math.min(45,Math.max(5,s**.25*1.15)):d.includes(`III`)||d.includes(`II`)||u>5&&o<6e3?Math.min(12,Math.max(.85,s**.26)):s<.03?(s/.23)**(1/2.3):s<16?s**.25:s<32e3?(s/1.4)**(1/3.5):Math.min(80,(s/3200)**.5*20),{distancePc:i,absMag:a,luminosity:Number.isFinite(s)?s:c,temperature:o,radius:Number.isFinite(u)?u:1,mass:Math.max(.075,Math.min(120,Number.isFinite(f)?f:1))}}var _d=26670,ef=1350,tf=28*Math.PI/180,nf=Math.cos(tf),rf=Math.sin(tf),af=3.65,of=6800;function sf(e,t,n){let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)}function cf(e,t,n,r){let i=e*0x9e3779b1^0x85ebca6b;return i=Math.imul(i^(t|0),0xc2b2ae35),i^=i>>>16,i=Math.imul(i^(n|0),668265263),i^=i>>>15,i=Math.imul(i^(r|0),374761393),(i^=i>>>13)>>>0||1}function lf(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}function uf(e,t,n){let r=e+_d,i=t,a=n-65,o=Math.hypot(r,i,a);if(o<=700)return{density:0,bulgeWeight:0,armWeight:0,diskWeight:0,haloWeight:0,sunExclusion:0};let s=sf(700,ef,o),c=Math.hypot(e,t),l=Math.hypot(c,n),u=Math.abs(n);if(l>76e3||u>36e3)return{density:0,bulgeWeight:0,armWeight:0,diskWeight:0,haloWeight:0,sunExclusion:s};let d=e*nf+t*rf,f=-e*rf+t*nf,p=Math.hypot(d/13200,f/4600,n/2900),m=Math.exp(-p*1.85)*1.45,h=Math.hypot(c/4200,n/2600),g=m+Math.exp(-h*1.6)*2.1,_=1-sf(46e3,62e3,c),v=Math.exp(-c/14500)*Math.exp(-u/580)*.65*_+Math.exp(-c/18500)*Math.exp(-u/2100)*.22*_,y=0;if(c>4500&&c<58e3&&u<2400){let n=Math.atan2(t,e),r=Math.log(c/of)*af,i=Math.exp(-u/380),a=sf(4500,8200,c)*(1-sf(42e3,57e3,c))*Math.exp(-(c-8e3)/28e3),o=0;for(let e=0;e<4;e++){let t=e===0||e===2,i=(n-(Math.PI*.5*e+tf+.15-r))%(Math.PI*2);i>Math.PI&&(i-=Math.PI*2),i<-Math.PI&&(i+=Math.PI*2);let a=t?.24:.29,s=t?1.15:.85,c=Math.exp(-(i*i)/(2*a*a))*s;c>o&&(o=c)}let s=(n-Math.PI)%(Math.PI*2);if(s>Math.PI&&(s-=Math.PI*2),s<-Math.PI&&(s+=Math.PI*2),Math.abs(s)<.7){let e=c-_d*Math.exp(-s/af),t=Math.exp(-(e*e)/512e4)*Math.exp(-(s*s)/(.56*.28))*.72;t>o&&(o=t)}y=o*i*a*1.15}let b=1-sf(52e3,74e3,l),x=.065/(1+(l/14e3)**2.4)*b,S=g+y+v+x;if(S<1e-4)return{density:0,bulgeWeight:0,armWeight:0,diskWeight:0,haloWeight:0,sunExclusion:s};let C=1/S;return{density:S*s,bulgeWeight:g*C,armWeight:y*C,diskWeight:v*C,haloWeight:x*C,sunExclusion:s}}function df(e,t,n){let r=e(),i=Math.min(9,Math.floor(e()*10)),a,o,s,c=e(),l=c<t.armWeight,u=!l&&c<t.armWeight+t.bulgeWeight,d=!l&&!u&&c>1-t.haloWeight;n?l?r<.04?(a=`O${Math.max(4,i)}Ia`,o=-.31+e()*.06,s=-6.2+e()*1.4):r<.28?(a=`B${i}V`,o=-.26+i/10*.24,s=-3.4+i/10*2.8+(e()-.5)*.7):r<.62?(a=`A${i}V`,o=-.01+i/10*.29,s=.2+i/10*2+(e()-.5)*.6):r<.84?(a=`F${i}V`,o=.3+i/10*.26,s=2.1+i/10*1.4+(e()-.5)*.5):r<.96?(a=`K${i}III`,o=.95+i/10*.55,s=-.3+e()*1.5):(a=`M${Math.min(5,i)}Ib`,o=1.65+e()*.35,s=-5.2+e()*1.5):u||d?r<.56?(a=`K${i}III`,o=.92+i/10*.58,s=-.4+e()*1.6):r<.78?(a=`M${Math.min(6,i)}III`,o=1.45+e()*.45,s=-1.2+e()*1.4):r<.93?(a=`G${i}III`,o=.68+i/10*.24,s=.4+e()*1.2):(a=`A${i}III`,o=.02+e()*.22,s=.3+e()*1.1):r<.24?(a=`A${i}V`,o=0+i/10*.28,s=.4+i/10*1.9):r<.55?(a=`F${i}V`,o=.3+i/10*.26,s=2.1+i/10*1.4):r<.88?(a=`K${i}III`,o=.9+i/10*.55,s=-.2+e()*1.4):(a=`G${i}III`,o=.65+i/10*.25,s=.5+e()*1):l&&r<.14?(a=r<.03?`B${i}V`:`A${i}V`,o=r<.03?-.24+i/10*.22:-.01+i/10*.29,s=r<.03?-2.2+e()*2.2:.6+e()*1.8):(u||d)&&r<.28?(a=r<.2?`K${i}III`:`M${Math.min(5,i)}III`,o=r<.2?.95+i/10*.5:1.48+e()*.42,s=-.5+e()*1.8):r<.24?(a=`F${i}V`,o=.3+i/10*.26,s=2.4+i/10*1.8):r<.52?(a=`G${i}V`,o=.58+i/10*.22,s=4.2+i/10*1.6):r<.82?(a=`K${i}V`,o=.82+i/10*.54,s=5.8+i/10*2.2):r<.97?(a=`M${Math.min(6,i)}V`,o=1.4+i/10*.55,s=8.2+e()*3.5):(a=`DA${Math.max(1,i)}`,o=.02+e()*.22,s=10.5+e()*2.2);let f=gd(s,10,o,a);return{absMag:s,bv:o,spectralType:a,tempK:md(o),radiusSolar:f.radius,massSolar:f.mass}}function ff(e,t,n,r,i,a){return`${a.bulgeWeight>=.45?`Sgr-Core`:a.armWeight>=.38?`MW-Arm`:a.haloWeight>=.45?`MW-Halo`:`MW-Disk`} WRG-${((cf(e,t,n,r)^i*0x9e3779b1)>>>0).toString(36).toUpperCase().slice(0,5).padStart(5,`0`)}`}var pf=[{name:`Aries`,index:0},{name:`Taurus`,index:1},{name:`Gemini`,index:2},{name:`Cancer`,index:3},{name:`Leo`,index:4},{name:`Virgo`,index:5},{name:`Libra`,index:6},{name:`Scorpio`,index:7},{name:`Sagittarius`,index:8},{name:`Capricorn`,index:9},{name:`Aquarius`,index:10},{name:`Pisces`,index:11}],mf=[`Ari`,`Tau`,`Gem`,`Cnc`,`Leo`,`Vir`,`Lib`,`Sco`,`Sgr`,`Cap`,`Aqr`,`Psc`],hf=new _l,gf=class e{bounds;capacity;points;children;divided;constructor(e,t=64){this.bounds=e,this.capacity=t,this.points=[],this.children=null,this.divided=!1}insert(e){return this.bounds.containsPoint(e.position)?this.points.length<this.capacity&&!this.divided?(this.points.push(e),!0):(this.divided||this.subdivide(),this.children?this.children[0].insert(e)||this.children[1].insert(e)||this.children[2].insert(e)||this.children[3].insert(e)||this.children[4].insert(e)||this.children[5].insert(e)||this.children[6].insert(e)||this.children[7].insert(e):!1):!1}subdivide(){let t=this.bounds.min,n=this.bounds.max,r=new V().addVectors(t,n).multiplyScalar(.5),i=[new _l(t,r),new _l(new V(r.x,t.y,t.z),new V(n.x,r.y,r.z)),new _l(new V(t.x,t.y,r.z),new V(r.x,r.y,n.z)),new _l(new V(r.x,t.y,r.z),new V(n.x,r.y,n.z)),new _l(new V(t.x,r.y,t.z),new V(r.x,n.y,r.z)),new _l(new V(r.x,r.y,t.z),new V(n.x,n.y,r.z)),new _l(new V(t.x,r.y,r.z),new V(r.x,n.y,n.z)),new _l(r,n)];this.children=i.map(t=>new e(t,this.capacity)),this.divided=!0;for(let e of this.points)for(let t of this.children)if(t.insert(e))break;this.points=[]}queryRay(e,t=0,n=[]){if(t>0){if(hf.copy(this.bounds).expandByScalar(t),!e.intersectsBox(hf))return n}else if(!e.intersectsBox(this.bounds))return n;if(this.points.length>0)for(let e of this.points)n.push(e);if(this.children)for(let r of this.children)r.queryRay(e,t,n);return n}},_f=1022712165e-15*A;function ep(e){return`
    attribute float starSize;
    attribute float starMag;
    attribute vec3 color;
    ${e?`attribute vec3 velocity;`:``}

    uniform float uSizeScale;
    uniform float uFovScale;
    uniform float uPixelRatio;
    uniform float uDeltaYears;
    uniform vec3 uSkyZenith;
    uniform float uSkyAtmoStrength;
    uniform float uSkyBortle;
    uniform float uSkyTime;
    uniform float uTelescopeMagGain;

    varying vec3 vColor;
    varying float vMag;
    varying float vAtmoAtten;
    varying float vAtmoRedden;
    varying float vDesiredPt;
    varying float vRenderPt;

    void main() {
      vColor = color;
      vMag = starMag;
      vAtmoAtten = 1.0;
      vAtmoRedden = 0.0;

      ${e?`vec3 displaced = position + velocity * uDeltaYears;`:`vec3 displaced = position;`}
      vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
      gl_Position = projectionMatrix * mvPosition;

      // Ground-Observer atmospheric effects (0 cost in space / airless worlds when uSkyAtmoStrength == 0)
      if (uSkyAtmoStrength > 0.005) {
        vec3 sDir = normalize(displaced);
        float sinAlt = dot(sDir, normalize(uSkyZenith));
        // 1) Horizon airmass extinction (dims & gently reddens stars below ~20 deg)
        float airmass = clamp(1.0 / (max(sinAlt, 0.015) + 0.08 * pow(max(sinAlt, 0.0) + 0.06, -0.35)), 1.0, 10.0);
        float extMag = (airmass - 1.0) * 0.22 * uSkyAtmoStrength;
        float extFactor = exp(-extMag * 0.65) * smoothstep(-0.04, 0.03, sinAlt);

        // 2) Bortle light-pollution limiting magnitude (Bortle 1 dark sky -> Bortle 9 bright city)
        // Telescopic aperture zoom shifts limiting magnitude deeper seamlessly.
        float bortleT = clamp((uSkyBortle - 1.0) / 8.0, 0.0, 1.0);
        float limMag = mix(9.8, 3.3, bortleT) + uTelescopeMagGain;
        float bortleFade = smoothstep(limMag + 0.9, limMag - 0.8, starMag + extMag * 0.5);
        float bortleFactor = mix(1.0, bortleFade, uSkyAtmoStrength * smoothstep(0.0, 0.15, bortleT));

        // 3) Subtle real-time atmospheric scintillation (stronger near horizon & for bright stars)
        float hSeed = fract(sin(dot(sDir, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        float lowAltWeight = clamp(1.0 - smoothstep(0.02, 0.55, sinAlt), 0.12, 1.0);
        float brightTwinkle = 1.0 - smoothstep(-1.0, 4.2, starMag);
        float twWave = sin(uSkyTime * (5.2 + hSeed * 7.4) + hSeed * 62.83) *
                       cos(uSkyTime * (3.1 + hSeed * 4.3) + hSeed * 21.7);
        float twinkle = 1.0 + twWave * (0.14 + 0.24 * lowAltWeight) * (0.35 + 0.65 * brightTwinkle) * uSkyAtmoStrength;

        vAtmoAtten = clamp(extFactor * bortleFactor * twinkle, 0.0, 1.35);
        vAtmoRedden = clamp((airmass - 1.0) * 0.08 * uSkyAtmoStrength, 0.0, 0.55);
      }

      // Bright stars get generous halo room; faint stars stay crisp pinpoints without sub-pixel flicker.
      // A minimum 5.2 physical-pixel quad guarantees Nyquist-safe Gaussian sampling (sigma >= 0.68 px)
      // so stars glide smoothly across pixel centers during camera rotation (<1.7% flux variance).
      float fovFactor = mix(1.0, uFovScale, smoothstep(2.0, 7.5, starMag));
      float desiredPt = clamp(starSize * uSizeScale * fovFactor * uPixelRatio, 1.0, 26.0 * uPixelRatio);
      float renderPt = max(desiredPt, 5.2);
      vDesiredPt = desiredPt;
      vRenderPt = renderPt;
      gl_PointSize = renderPt;
    }
  `}var tp=`
  uniform float uBrightness;
  uniform float uOpacity;
  uniform float uSaturation;
  uniform float uExposureBoost;

  varying vec3 vColor;
  varying float vMag;
  varying float vAtmoAtten;
  varying float vAtmoRedden;
  varying float vDesiredPt;
  varying float vRenderPt;

  ${b}

  void main() {
    if (vAtmoAtten < 0.004) discard;
    vec2 p = gl_PointCoord - vec2(0.5);
    float r2Quad = dot(p, p);
    if (r2Quad > 0.25) discard;

    // Smooth radial window to 0 at quad edge to eliminate hard circular clipping
    float edgeFade = 1.0 - smoothstep(0.16, 0.25, r2Quad);

    // Dual-ERF analytical pixel-box integrated PSF in linear photon space -> sRGB display space:
    // - Bright stars (< mag 2.5): blazing white-hot core + soft colored optical halo
    // - Super-bright stars (< mag 0.8): subtle 4-point optical diffraction glint
    // - Faint stars (> mag 3.5): razor-sharp sub-pixel pinpoint (<0.04% monitor photon variance!)
    vec2 pPx = p * vRenderPt;

    float brightFactor = 1.0 - smoothstep(-0.5, 3.0, vMag);
    float superBright = 1.0 - smoothstep(-1.5, 0.9, vMag);

    float kCore = mix(28.0, 52.0, brightFactor);
    float sigmaCoreLin = (vDesiredPt * inversesqrt(2.0 * kCore)) * 0.67419986; // / sqrt(2.2)
    float sigmaCoreBox = max(sigmaCoreLin, 0.34);
    float coreEnergy = 6.2831853 * sigmaCoreLin * sigmaCoreLin;
    float linCore = wrErfBox2D(pPx, sigmaCoreBox) * coreEnergy;

    float haloW = 0.28 + 0.55 * brightFactor;
    float sigmaHaloLin = (vDesiredPt * 0.165) * 0.67419986;
    float sigmaHaloBox = max(sigmaHaloLin, 0.72);
    float haloEnergy = 6.2831853 * sigmaHaloLin * sigmaHaloLin * pow(haloW, 2.2);
    float linHalo = wrErfBox2D(pPx, sigmaHaloBox) * haloEnergy;

    float core = pow(max(linCore, 0.0), 0.454545);
    float psfBase = pow(max((linCore + linHalo) * edgeFade, 0.0), 0.454545);

    // Subtle 4-ray diffraction spike on only the brightest ~15 stars (Sirius, Rigel, Vega, Betelgeuse...)
    float spike = 0.0;
    if (superBright > 0.01) {
      vec2 pOpt = pPx / max(vDesiredPt, 1.0);
      float ax = exp(-abs(pOpt.y) * 28.0) * exp(-abs(pOpt.x) * 7.5);
      float ay = exp(-abs(pOpt.x) * 28.0) * exp(-abs(pOpt.y) * 7.5);
      spike = (ax + ay) * 0.22 * superBright * edgeFade;
    }

    float psf = clamp(psfBase + spike, 0.0, 1.5);

    // Preserve bimodal saturation pop for visually distinct blue/gold/red star colors
    vec3 col = vColor * uBrightness * uExposureBoost;
    if (uSaturation > 0.05) {
      float bias = col.r - col.b;
      float strength = uSaturation * 0.5;
      vec3 orig = col;
      if (bias > 0.0) {
        col.r *= (1.0 + strength * 0.6);
        col.g *= (1.0 + strength * 0.1);
        col.b *= (1.0 - strength * 0.8);
      } else {
        col.b *= (1.0 + strength * 1.2);
        col.r *= (1.0 - strength * 0.8);
        col.g *= (1.0 - strength * 0.2);
      }
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(vec3(lum), col, 1.0 + uSaturation * 0.3);
      float oldMax = max(orig.r, max(orig.g, orig.b));
      float newMax = max(col.r, max(col.g, col.b));
      if (newMax > 0.001) {
        col *= (oldMax / newMax);
      }
      col *= 1.08;
    }

    // White-hot saturation in the very center of bright stars (realistic sensor/eye blooming)
    vec3 finalRgb = mix(col, max(col, vec3(1.0) * uBrightness * 0.75), core * 0.55 * brightFactor);
    if (vAtmoRedden > 0.005) {
      finalRgb *= mix(vec3(1.0), vec3(1.12, 0.86, 0.62), vAtmoRedden);
    }
    gl_FragColor = vec4(finalRgb * psf * vAtmoAtten, uOpacity * clamp(psf * vAtmoAtten, 0.0, 1.0));
  }
`,np=`
  attribute vec3 velocity;
  uniform float uDeltaYears;

  void main() {
    vec3 displaced = position + velocity * uDeltaYears;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`,rp=`
  uniform vec3 uColor;
  uniform float uOpacity;

  void main() {
    gl_FragColor = vec4(uColor, uOpacity);
  }
`,ip=`whiterabbit:stars-changed`,ap=[{id:0,file:`stars_data_0.bin`,meta:`stars_meta_0.json`,minMagTrigger:-1/0,pickable:!0},{id:1,file:`stars_data_1.bin`,meta:`stars_meta_1.json`,minMagTrigger:6.5,pickable:!0},{id:2,file:`stars_data_2.bin`,meta:`stars_meta_2.json`,minMagTrigger:8,pickable:!0},{id:3,file:`stars_data_3.bin`,meta:`stars_meta_3.json`,minMagTrigger:9.5,pickable:!1},{id:4,file:`stars_data_4.bin`,meta:`stars_meta_4.json`,minMagTrigger:10.5,pickable:!1},{id:5,file:`stars_data_5.bin`,minMagTrigger:11,pickable:!1,remote:!0},{id:6,file:`stars_data_6.bin`,minMagTrigger:11.6,pickable:!1,remote:!0},{id:7,file:`stars_data_7.bin`,minMagTrigger:12.1,pickable:!1,remote:!0},{id:8,file:`stars_data_8.bin`,minMagTrigger:12.5,pickable:!1,remote:!0}],op=class{scene;starsGroup;chunks;allStarData;brightness;currentBrightness;currentLimit;saturation;brightnessUniform;opacityUniform;sizeScaleUniform;saturationUniform;fovScaleUniform;pixelRatioUniform;deltaYearsUniform;skyZenithUniform;skyAtmoStrengthUniform;skyBortleUniform;skyTimeUniform;telescopeMagGainUniform;exposureBoostUniform;lastFov=60;lastEpochMs=NaN;lastProperMotionEnabled=!0;loadingChunks;hydratedMetaChunks;constructor(e){this.scene=e,this.starsGroup=new H,this.starsGroup.name=`StarsGroup`,this.starsGroup.renderOrder=-1,this.scene.add(this.starsGroup),this.chunks=new Map,this.allStarData=[],this.starsGroup.userData={starData:this.allStarData,manager:this},this.brightness=r.starBrightness,this.currentBrightness=this.brightness,this.currentLimit=r.magnitudeLimit??6,this.saturation=r.starSaturation===void 0?1:r.starSaturation,this.brightnessUniform={value:1.2},this.opacityUniform={value:.9},this.sizeScaleUniform={value:1},this.saturationUniform={value:this.saturation},this.fovScaleUniform={value:1},this.pixelRatioUniform={value:typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1},this.deltaYearsUniform={value:0},this.skyZenithUniform={value:new V(0,1,0)},this.skyAtmoStrengthUniform={value:0},this.skyBortleUniform={value:3},this.skyTimeUniform={value:0},this.telescopeMagGainUniform={value:0},this.exposureBoostUniform={value:1},this.applyBrightness(this.currentBrightness),this.setEpoch(r.date),this.loadingChunks=new Set,this.hydratedMetaChunks=new Set}setEpoch(e){let t=r.enableProperMotion!==!1,n=e.getTime();(t!==this.lastProperMotionEnabled||n!==this.lastEpochMs)&&(this.lastProperMotionEnabled=t,this.lastEpochMs=n,this.deltaYearsUniform.value=t?(n-cd)/ld:0)}setFov(e){if(Math.abs(e-this.lastFov)<.05)return;this.lastFov=e;let t=Math.tan(U.degToRad(30)),n=Math.tan(U.degToRad(Math.max(5,Math.min(120,e))*.5)),r=(t/Math.max(n,.02))**.25;this.fovScaleUniform.value=Math.max(.55,Math.min(1.65,r))}setSkyAtmosphereParams(e,t,n,r){e&&this.skyZenithUniform.value.copy(e),this.skyAtmoStrengthUniform.value=Math.max(0,Math.min(1,t)),this.skyBortleUniform.value=Math.max(1,Math.min(9,n)),this.skyTimeUniform.value=r}applyMetaToChunkData(e,t,n){if(n){if(!Array.isArray(n)&&n.v===2){let r=n,i=Math.min(r.count,e.length),a=r.conTable||[``],o=r.specTable||[``];if(r.conB64){let t=dd(r.conB64),n=Math.min(i,t.length);for(let r=0;r<n;r++){let n=a[t[r]];n&&(e[r].constellation=n)}}if(r.specB64){let n=dd(r.specB64),a=new Uint16Array(n.buffer,n.byteOffset,Math.floor(n.byteLength/2)),s=Math.min(i,a.length);for(let n=0;n<s;n++){let r=o[a[n]];if(r){let i=e[n];if(i.spectralType=r,Number.isNaN(t[n])||r.includes(`I`)||r.startsWith(`D`)){let e=gd(i.mag,i.distance??10,t[n],r);i.luminosity=e.luminosity,i.radius=e.radius,i.mass=e.mass,i.temperature=e.temperature}}}}else if(r.specSparse){let n=r.specSparse;for(let r=0;r+1<n.length;r+=2){let a=n[r],s=o[n[r+1]];if(a<i&&s){let n=e[a];if(n.spectralType=s,Number.isNaN(t[a])||s.includes(`I`)||s.startsWith(`D`)){let e=gd(n.mag,n.distance??10,t[a],s);n.luminosity=e.luminosity,n.radius=e.radius,n.mass=e.mass,n.temperature=e.temperature}}}}if(r.hipPairsB64){let t=dd(r.hipPairsB64),n=new Uint32Array(t.buffer,t.byteOffset,Math.floor(t.byteLength/4));for(let t=0;t+1<n.length;t+=2){let r=n[t];r<i&&(e[r].hip=n[t+1])}}if(r.hdPairsB64){let t=dd(r.hdPairsB64),n=new Uint32Array(t.buffer,t.byteOffset,Math.floor(t.byteLength/4));for(let t=0;t+1<n.length;t+=2){let r=n[t];r<i&&(e[r].hd=n[t+1])}}if(r.named)for(let t=0;t<r.named.length;t++){let n=r.named[t],a=n[0];if(a>=i)continue;let o=e[a],s=n[1];s&&(o.id=s),n[2]&&(o.name=n[2]),n[3]&&(o.bayer=n[3]),n[4]&&(o.flamsteed=n[4])}}else if(Array.isArray(n)){let t=Math.min(n.length,e.length);for(let r=0;r<t;r++){let[t,i,a,o,s,c,l,u]=n[r],d=e[r];d.id=t,d.name=i,d.bayer=a,d.flamsteed=o,d.hip=s,d.hd=c,d.spectralType=l||`Unknown`,d.constellation=u}}}}async hydrateChunkMeta(e){if(this.hydratedMetaChunks.has(e))return;let t=this.chunks.get(e),n=ap[e];if(t&&n&&t.data.length!==0){this.hydratedMetaChunks.add(e);try{let e=await(await fetch(`/assets/${n.meta}`)).json();this.applyMetaToChunkData(t.data,t.cis,e)}catch(t){this.hydratedMetaChunks.delete(e),I.warn(`Failed to hydrate star metadata for chunk ${e}:`,t)}}}async loadChunk(e){if(this.chunks.has(e)||this.loadingChunks.has(e))return;this.loadingChunks.add(e),typeof window<`u`&&window.dispatchEvent(new CustomEvent(ip));let t=ap[e];if(!t)this.loadingChunks.delete(e);else try{I.log(`Loading star chunk ${e}${t.remote?` (Cloudflare R2 Gaia DR3)`:``}...`);let n=e===0&&!!t.meta,r=t.remote?rt(t.file):`/assets/${t.file}`,i=fetch(r),a=n?fetch(`/assets/${t.meta}`).then(e=>e.json()):Promise.resolve(null),[o,s]=await Promise.all([a,i]);if(!s.ok)throw Error(`HTTP ${s.status} loading ${r}`);let c=ud(await s.arrayBuffer()),l=c.count,u=new Float32Array(l*3),d=new Float32Array(l*3),f=new Float32Array(l),p=t.pickable,m=p?Array(l):[],{rawXYZ:h,mags:g,cis:_,velocitiesKmS:v,legacyRGB:y,legacyPhysics:b}=c,x=v?new Float32Array(l*3):null;for(let t=0;t<l;t++){let n=t*3,r=h[n],i=h[n+1],a=h[n+2],o=g[t],s=_[t],c=-.921*o,l=1,S=1;if(o>2&&(S=o<=11?Math.max(.085,1-(o-2)*.095):Math.max(.024,.085*.66**(o-11))),c<-6){l=1.15+(c+6)*.08;let e=o>11?.58:.7;l<e&&(l=e)}else l=1.15+(c+6)**1.48*.42;l=Math.min(l,14),f[t]=l,u[n]=r*A,u[n+1]=a*A,u[n+2]=-i*A;let C=0,w=0,T=0,E,D,O;if(v&&x&&(C=v[n],w=v[n+1],T=v[n+2],x[n]=C*_f,x[n+1]=T*_f,x[n+2]=-w*_f),y?(E=y[n],D=y[n+1],O=y[n+2]):[E,D,O]=pd(s),d[n]=E*S,d[n+1]=D*S,d[n+2]=O*S,p){let n=Math.max(Math.hypot(r,i,a),.1),c,l,u,d;if(b){let e=t*4;c=b[e],l=b[e+1],u=b[e+2],d=b[e+3]}else{let e=gd(o,n,s);c=e.luminosity,l=e.radius,u=e.mass,d=e.temperature}m[t]={id:e*1e6+t,name:``,bayer:``,flamsteed:``,spectralType:`Unknown`,constellation:``,luminosity:c,radius:l,mass:u,temperature:d,mag:o,ci:Number.isNaN(s)?void 0:s,distance:n,x:r,y:i,z:a,vx:C,vy:w,vz:T}}}o&&p&&(this.applyMetaToChunkData(m,_,o),this.hydratedMetaChunks.add(e));let S=new Y;S.setAttribute(`position`,new nc(u,3)),S.setAttribute(`color`,new nc(d,3)),S.setAttribute(`starSize`,new nc(f,1)),S.setAttribute(`starMag`,new nc(g,1)),x&&S.setAttribute(`velocity`,new nc(x,3));let C=new G({uniforms:{uBrightness:this.brightnessUniform,uOpacity:this.opacityUniform,uSizeScale:this.sizeScaleUniform,uSaturation:this.saturationUniform,uFovScale:this.fovScaleUniform,uPixelRatio:this.pixelRatioUniform,uDeltaYears:this.deltaYearsUniform,uSkyZenith:this.skyZenithUniform,uSkyAtmoStrength:this.skyAtmoStrengthUniform,uSkyBortle:this.skyBortleUniform,uSkyTime:this.skyTimeUniform,uTelescopeMagGain:this.telescopeMagGainUniform,uExposureBoost:this.exposureBoostUniform},vertexShader:ep(!!x),fragmentShader:tp,transparent:!0,depthWrite:!1,blending:2}),w=new dl(S,C);w.frustumCulled=!1,this.starsGroup.add(w);let T=p?this.buildOctree(m):null;if(this.chunks.set(e,{points:w,octree:T,data:m,mags:g,cis:_,starCount:l}),p&&this.updateAllStarData(),!n&&p){let t=window.requestIdleCallback;typeof t==`function`?t(()=>void this.hydrateChunkMeta(e)):setTimeout(()=>void this.hydrateChunkMeta(e),2e3)}this.setMagnitudeLimit(this.currentLimit)}catch(t){I.error(`Failed to load chunk ${e}`,t)}finally{this.loadingChunks.delete(e),typeof window<`u`&&window.dispatchEvent(new CustomEvent(ip))}}createLinkedStarMaterial(e){return new G({uniforms:{uBrightness:this.brightnessUniform,uOpacity:this.opacityUniform,uSizeScale:this.sizeScaleUniform,uSaturation:this.saturationUniform,uFovScale:this.fovScaleUniform,uPixelRatio:this.pixelRatioUniform,uDeltaYears:this.deltaYearsUniform,uSkyZenith:this.skyZenithUniform,uSkyAtmoStrength:this.skyAtmoStrengthUniform,uSkyBortle:this.skyBortleUniform,uSkyTime:this.skyTimeUniform,uTelescopeMagGain:e?.telescopeMagGainUniform??this.telescopeMagGainUniform,uExposureBoost:e?.exposureBoostUniform??this.exposureBoostUniform},vertexShader:ep(!1),fragmentShader:tp,transparent:!0,depthWrite:!1,blending:2})}unloadChunk(e){if(!this.chunks.has(e))return;let t=this.chunks.get(e);t&&(this.starsGroup.remove(t.points),t.points.geometry.dispose(),Array.isArray(t.points.material)?t.points.material.forEach(e=>{e.dispose()}):t.points.material.dispose()),this.chunks.delete(e),this.updateAllStarData()}buildOctree(e){let t=1/0,n=1/0,r=1/0,i=-1/0,a=-1/0,o=-1/0;for(let s=0;s<e.length;s++){let c=e[s],l=(c.x??0)*A,u=(c.z??0)*A,d=-(c.y??0)*A;l<t&&(t=l),u<n&&(n=u),d<r&&(r=d),l>i&&(i=l),u>a&&(a=u),d>o&&(o=d)}let s=new gf(new _l(new V(t-100,n-100,r-100),new V(i+100,a+100,o+100)),64);for(let t=0;t<e.length;t++){let n=e[t],r=(n.x??0)*A,i=(n.z??0)*A,a=-(n.y??0)*A;s.insert({position:new V(r,i,a),data:n,index:t})}return s}updateAllStarData(){this.allStarData.length=0,this.chunks.forEach(e=>{let t=e.data;for(let e=0;e<t.length;e++)this.allStarData.push(t[e])}),this.starsGroup.userData.starData=this.allStarData}getOctrees(){let e=[];return this.chunks.forEach(t=>{t.octree&&e.push(t.octree)}),e}visibleCount=0;setMagnitudeLimit(e){this.currentLimit=e;for(let t=1;t<ap.length;t++)e>ap[t].minMagTrigger&&this.loadChunk(ap[t].id);let t=0;this.chunks.forEach(n=>{let r=n.mags,i=r.length;if(i===0)return;let a=0;if(r[0]>e)a=0;else if(r[i-1]<=e)a=i;else{let t=0,n=i-1;for(;t<=n;){let i=t+n>>1;r[i]<=e?(a=i+1,t=i+1):n=i-1}}t+=a,n.points?.geometry&&n.points.geometry.setDrawRange(0,a)}),this.visibleCount=t,typeof window<`u`&&window.dispatchEvent(new CustomEvent(ip))}getCounts(){let e=0;return this.chunks.forEach(t=>{e+=t.starCount}),{total:e,visible:this.visibleCount,loading:this.loadingChunks.size}}setBrightness(e){this.brightness=e,this.applyBrightness(e)}applyBrightness(e){let t=e??.5;this.currentBrightness=t;let n=0,r=0,i=1;if(t<=.5){let e=t/.5;r=.65+e*.25,n=.6+e*.6,i=.95}else if(t<=1){let e=(t-.5)/.5;r=.9+e*.1,n=1.2+e*3.2,i=.95+e*.45}else{let e=(t-1)/.43;r=1,n=4.4+e*2.8,i=1.4+e*.45}this.brightnessUniform.value=n,this.opacityUniform.value=r,this.sizeScaleUniform.value=i}setSaturation(e){this.saturation=e,this.saturationUniform.value=e}};async function sp(e){let t=new op(e);return await t.loadChunk(0),{stars:t.starsGroup,rawData:t.allStarData,manager:t}}async function cp(e,t,n,r){try{let i=await(await fetch(`/assets/asterisms_lines_all.json`)).json(),a=new Map;n.forEach(e=>{let t=(e.x??0)*A,n=(e.z??0)*A,r=-(e.y??0)*A,i=(e.vx??0)*_f,o=(e.vz??0)*_f,s=-(e.vy??0)*_f;a.set(e.id,{pos:new V(t,n,r),vel:new V(i,o,s)})});let o=r?r.deltaYearsUniform:{value:0},s=new G({uniforms:{uColor:{value:new q(7842542)},uOpacity:{value:.45},uDeltaYears:o},vertexShader:np,fragmentShader:rp,transparent:!0,blending:2,depthWrite:!1}),c=new G({uniforms:{uColor:{value:new q(0xbbccee)},uOpacity:{value:.35},uDeltaYears:o},vertexShader:np,fragmentShader:rp,transparent:!0,blending:2,depthWrite:!1}),l=0,u=0;for(let[n,r]of Object.entries(i)){let i=mf.includes(n),o=i?e:t,d=i?s:c;for(let e of r){let t=[],r=[],i=!1;for(let n of e){let e=a.get(n);e?(t.push(e.pos),r.push(e.vel.x,e.vel.y,e.vel.z)):i=!0}if(!i&&t.length>=2){let e=new Y().setFromPoints(t);e.setAttribute(`velocity`,new nc(r,3));let i=new sc(e,d);i.frustumCulled=!1,i.userData={type:`asterism`,id:n},o.add(i)}}i?l++:u++}I.log(`Created ${l} zodiacs and ${u} other asterisms (GPU proper motion enabled).`)}catch(e){I.error(`Error creating asterisms`,e)}}async function lp(e){try{let t=await fetch(`/assets/constellations.bounds.geojson`);if(!t.ok)throw Error(`Failed to fetch constellation boundaries`);let n=await t.json(),r=new gc({color:5596791,transparent:!0,opacity:.4,blending:2,depthWrite:!1}),i=A*100;n.features.forEach(t=>{if(!t.geometry)return;let n=t.geometry.type,a=[];n===`Polygon`?a.push(...t.geometry.coordinates):n===`MultiPolygon`&&t.geometry.coordinates.forEach(e=>{a.push(...e)}),a.forEach(n=>{let a=[];n.forEach(([e,t])=>{let n=U.degToRad(e),r=U.degToRad(t),o=i*Math.cos(r)*Math.cos(n),s=i*Math.cos(r)*Math.sin(n),c=i*Math.sin(r);a.push(new V(o,c,-s))});let o=new Y().setFromPoints(a),s=new sc(o,r);s.userData={type:`constellation`,id:t.id||t.properties?.id},e.add(s)})}),I.log(`Created constellation boundaries from GeoJSON`)}catch(e){I.error(`Failed to load constellations`,e)}}var up=3.261563777,dp=420,fp=88e3,pp=[{tier:0,cellSizeLy:240,gridRadius:1,maxStarsPerCell:2800,baseStarsAtUnitDensity:1200,brightGiantsOnly:!1,fadeStartLy:230,fadeEndLy:420,maxLruCells:32},{tier:1,cellSizeLy:1100,gridRadius:1,maxStarsPerCell:3600,baseStarsAtUnitDensity:1650,brightGiantsOnly:!0,fadeStartLy:1050,fadeEndLy:1850,maxLruCells:32}],mp=`
  attribute float aAbsMag;
  attribute vec3 aColor;

  uniform float uSizeScale;
  uniform float uFovScale;
  uniform float uPixelRatio;
  uniform float uFadeStartScene;
  uniform float uFadeEndScene;
  uniform float uParsecToScene;

  varying vec3 vColor;
  varying float vAppMag;
  varying float vDistFade;
  varying float vDesiredPt;
  varying float vRenderPt;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float distScene = length(mvPosition.xyz);
    // Smooth horizon fade so sector streaming & eviction has zero visual popping
    vDistFade = 1.0 - smoothstep(uFadeStartScene, uFadeEndScene, distScene);
    if (vDistFade < 0.005) {
      gl_PointSize = 0.0;
      vColor = vec3(0.0);
      vAppMag = 20.0;
      vDesiredPt = 1.0;
      vRenderPt = 5.2;
      return;
    }

    // Physical inverse-square apparent magnitude from live 3D camera distance!
    float distPc = max(distScene / uParsecToScene, 0.04);
    float appMag = aAbsMag + 5.0 * (log(distPc) / 2.30258509 - 1.0);
    vAppMag = appMag;

    // Smooth brightness & point-size curve matched seamlessly to real Gaia DR4 stars
    float intensity = 1.0;
    if (appMag > 1.5) {
      if (appMag <= 9.5) {
        intensity = max(0.14, 1.0 - (appMag - 1.5) * 0.105);
      } else {
        intensity = max(0.0, 0.14 * exp(-(appMag - 9.5) * 0.42));
      }
    }
    vColor = aColor * intensity;

    float logFlux = -0.921 * appMag;
    float baseSize = logFlux < -5.5
      ? max(0.75, 1.35 + (logFlux + 5.5) * 0.07)
      : min(13.5, 1.35 + pow(logFlux + 5.5, 1.42) * 0.38);

    float fovFactor = mix(1.0, uFovScale, smoothstep(2.0, 7.5, appMag));
    float desiredPt = clamp(baseSize * uSizeScale * fovFactor * uPixelRatio, 1.0, 22.0 * uPixelRatio);
    float renderPt = max(desiredPt, 5.2);
    vDesiredPt = desiredPt;
    vRenderPt = renderPt;
    gl_PointSize = intensity > 0.01 ? renderPt : 0.0;
  }
`,hp=`
  uniform float uBrightness;
  uniform float uOpacity;
  uniform float uSaturation;

  varying vec3 vColor;
  varying float vAppMag;
  varying float vDistFade;
  varying float vDesiredPt;
  varying float vRenderPt;

  ${b}

  void main() {
    if (vDistFade < 0.005) discard;
    vec2 p = gl_PointCoord - vec2(0.5);
    float r2Quad = dot(p, p);
    if (r2Quad > 0.25) discard;

    float edgeFade = 1.0 - smoothstep(0.16, 0.25, r2Quad);
    vec2 pPx = p * vRenderPt;

    float brightFactor = 1.0 - smoothstep(-0.5, 3.0, vAppMag);
    float kCore = mix(28.0, 52.0, brightFactor);
    float sigmaCoreLin = (vDesiredPt * inversesqrt(2.0 * kCore)) * 0.67419986;
    float sigmaCoreBox = max(sigmaCoreLin, 0.34);
    float coreEnergy = 6.2831853 * sigmaCoreLin * sigmaCoreLin;
    float linCore = wrErfBox2D(pPx, sigmaCoreBox) * coreEnergy;

    float haloW = 0.26 + 0.52 * brightFactor;
    float sigmaHaloLin = (vDesiredPt * 0.165) * 0.67419986;
    float sigmaHaloBox = max(sigmaHaloLin, 0.72);
    float haloEnergy = 6.2831853 * sigmaHaloLin * sigmaHaloLin * pow(haloW, 2.2);
    float linHalo = wrErfBox2D(pPx, sigmaHaloBox) * haloEnergy;

    float core = pow(max(linCore, 0.0), 0.454545);
    float psf = clamp(pow(max((linCore + linHalo) * edgeFade, 0.0), 0.454545), 0.0, 1.45);

    vec3 col = vColor * uBrightness * 1.35;
    if (uSaturation > 0.05) {
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(vec3(lum), col, 1.0 + uSaturation * 0.45);
    }
    vec3 finalRgb = mix(col, max(col, vec3(1.0) * uBrightness * 0.72), core * 0.5 * brightFactor);
    float alpha = uOpacity * clamp(psf * vDistFade, 0.0, 1.0);
    gl_FragColor = vec4(finalRgb * psf * vDistFade, alpha);
  }
`;function gp(e,t,n){let r=e+du,i=t,a=n-65;return[r*fu[0]+i*pu[0]+a*Z[0],r*fu[1]+i*pu[1]+a*Z[1],r*fu[2]+i*pu[2]+a*Z[2]]}function _p(e,t,n){let r=e*fu[0]+t*fu[1]+n*fu[2],i=e*pu[0]+t*pu[1]+n*pu[2],a=e*Z[0]+t*Z[1]+n*Z[2];return[r-du,i,a+65]}var em=class{name=`proceduralGalaxyStars`;group;starsRef;tierMaterials=[null,null];tierCaches=[new Map,new Map];frameCounter=0;lastCamDistSunLy=0;lastCamDistGcLy=du;lastLocalDensity=0;lastRegion=`Solar Neighborhood`;lastStarsVisible=0;tempCamLocal=new V;tempInvEuler=new uc;constructor(e,t){this.starsRef=t,this.group=new H,this.group.name=`ProceduralGalaxyStarsGroup`,this.group.renderOrder=-1,this.group.visible=!1,e.add(this.group)}ensureMaterial(e){let t=this.tierMaterials[e];if(t)return t;let n=this.starsRef.value?.userData?.manager;if(!n?.brightnessUniform)return null;let r=pp[e],i=new G({uniforms:{uBrightness:n.brightnessUniform,uOpacity:n.opacityUniform??{value:.9},uSizeScale:n.sizeScaleUniform??{value:1},uSaturation:n.saturationUniform??{value:.3},uFovScale:n.fovScaleUniform??{value:1},uPixelRatio:n.pixelRatioUniform??{value:1},uFadeStartScene:{value:r.fadeStartLy*X},uFadeEndScene:{value:r.fadeEndLy*X},uParsecToScene:{value:A}},vertexShader:mp,fragmentShader:hp,transparent:!0,depthWrite:!1,blending:2});return this.tierMaterials[e]=i,i}clearAllSectors(){for(let e of this.tierCaches){for(let t of e.values())this.group.remove(t.points),t.points.geometry.dispose();e.clear()}this.group.visible=!1,this.lastStarsVisible=0,this.notifyChanged()}update(e){this.frameCounter++;let t=r.enableProceduralGalaxyStars!==!1,n=e.virtualCamPos;if(!t){(this.group.visible||this.tierCaches[0].size>0||this.tierCaches[1].size>0)&&this.clearAllSectors();return}if(!n)return;let i=n.length()/A*up;if(this.lastCamDistSunLy=i,i<dp){this.group.visible&&(this.group.visible=!1,this.lastStarsVisible=0,this.lastRegion=`Solar Neighborhood`,this.notifyChanged());return}e.universeRotation?(this.group.rotation.copy(e.universeRotation),this.tempInvEuler.set(-e.universeRotation.x,-e.universeRotation.y,-e.universeRotation.z,`ZYX`),this.tempCamLocal.copy(n).applyEuler(this.tempInvEuler)):(this.group.rotation.set(0,0,0),this.tempCamLocal.copy(n));let a=this.tempCamLocal.x,o=this.tempCamLocal.y,s=this.tempCamLocal.z,[c,l,u]=_p(a/X,-s/X,o/X),d=Math.hypot(c,l,u);if(this.lastCamDistGcLy=d,d>fp){this.group.visible&&(this.group.visible=!1,this.lastStarsVisible=0,this.lastRegion=`Extragalactic Space`,this.notifyChanged());return}let f=this.ensureMaterial(0),p=this.ensureMaterial(1);if(f&&p){this.group.visible=!0;for(let e=0;e<2;e++)for(let t of this.tierCaches[e].values())t.points.visible&&t.points.position.set(t.centerSceneX-a,t.centerSceneY-o,t.centerSceneZ-s);if(this.frameCounter%4==0){let e=uf(c,l,u);this.lastLocalDensity=e.density,this.lastRegion=e.density<.002?i<1350?`Solar Neighborhood (Real Gaia DR4)`:`Outer Galactic Halo`:e.bulgeWeight>=.45?`Galactic Core / Bar`:e.armWeight>=.36?`Spiral Arm`:e.haloWeight>=.45?`Galactic Halo`:`Milky Way Disk`;let t=2,n=0;for(let e of pp){let r=this.tierCaches[e.tier],i=e.tier===0?f:p,d=Math.floor(c/e.cellSizeLy),m=Math.floor(l/e.cellSizeLy),h=Math.floor(u/e.cellSizeLy),g=new Set,_=[],v=e.gridRadius;for(let t=-v;t<=v;t++)for(let i=-v;i<=v;i++)for(let c=-v;c<=v;c++){let l=d+t,u=m+i,f=h+c,p=`${e.tier}:${l},${u},${f}`;g.add(p);let v=r.get(p);v?(v.lastUsedFrame=this.frameCounter,v.points.visible=v.starCount>0,v.points.position.set(v.centerSceneX-a,v.centerSceneY-o,v.centerSceneZ-s),n+=v.starCount):_.push({ix:l,iy:u,iz:f,dist2:t*t+i*i+c*c,key:p})}if(_.length>0&&t>0){_.sort((e,t)=>e.dist2-t.dist2);for(let c=0;c<_.length&&t>0;c++){let l=_[c],u=this.buildSector(e,l.ix,l.iy,l.iz,l.key,i,a,o,s);r.set(l.key,u),n+=u.starCount,t--}}for(let[e,t]of r.entries())g.has(e)||(t.points.visible=!1);this.evictLru(r,e.maxLruCells)}n!==this.lastStarsVisible&&(this.lastStarsVisible=n,this.notifyChanged())}}}buildSector(e,t,n,r,i,a,o,s,c){let l=(t+.5)*e.cellSizeLy,u=(n+.5)*e.cellSizeLy,d=(r+.5)*e.cellSizeLy,f=uf(l,u,d),[p,m,h]=gp(l,u,d),g=p*X,_=h*X,v=-m*X,y=p/up,b=m/up,x=h/up,S=Math.round(f.density*e.baseStarsAtUnitDensity),C=S<3?0:Math.min(e.maxStarsPerCell,S),w=lf(cf(e.tier,t,n,r)),T=new Float32Array(C*3),E=new Float32Array(C*3),D=new Float32Array(C),O=e.tier===0&&C>0?new Float32Array(C*3):void 0,k=e.tier===0&&C>0?new Float32Array(C):void 0,ee=e.cellSizeLy*.5,A=0;for(let t=0;t<C;t++){let t=(w()*2-1)*ee,n=(w()*2-1)*ee,r=(w()*2-1)*ee,i=l+t,a=u+n,o=d+r;if(Math.hypot(i+26670,a,o-65)<=700)continue;let s=df(w,f,e.brightGiantsOnly),c=t*fu[0]+n*pu[0]+r*Z[0],p=t*fu[1]+n*pu[1]+r*Z[1],m=t*fu[2]+n*pu[2]+r*Z[2],h=A*3;T[h]=c*X,T[h+1]=m*X,T[h+2]=-p*X;let[g,_,v]=pd(s.bv);E[h]=g,E[h+1]=_,E[h+2]=v,D[A]=s.absMag,O&&k&&(O[h]=c/up,O[h+1]=p/up,O[h+2]=m/up,k[A]=s.bv),A++}let j=new Y;j.setAttribute(`position`,new nc(T.subarray(0,A*3),3)),j.setAttribute(`aColor`,new nc(E.subarray(0,A*3),3)),j.setAttribute(`aAbsMag`,new nc(D.subarray(0,A),1));let M=new dl(j,a);return M.name=`ProcGalSector_${i}`,M.frustumCulled=!1,M.visible=A>0,M.position.set(g-o,_-s,v-c),this.group.add(M),{key:i,tier:e.tier,ix:t,iy:n,iz:r,centerSceneX:g,centerSceneY:_,centerSceneZ:v,centerPcX:y,centerPcY:b,centerPcZ:x,relPcXYZ:O?.subarray(0,A*3),absMags:A>0?D.subarray(0,A):void 0,bvs:k?.subarray(0,A),popSample:f,points:M,starCount:A,lastUsedFrame:this.frameCounter}}evictLru(e,t){for(;e.size>t;){let t=null,n=1/0;for(let[r,i]of e.entries())i.lastUsedFrame<n&&(n=i.lastUsedFrame,t=r);if(!t)break;let r=e.get(t);r&&(this.group.remove(r.points),r.points.geometry.dispose()),e.delete(t)}}findNearestProceduralStar(e,t,n,i=.008){if(!this.group.visible||r.enableProceduralGalaxyStars===!1)return null;let a=i*i,o=null,s=-1;for(let r of this.tierCaches[0].values()){if(!r.points.visible||!r.relPcXYZ||!r.absMags||!r.bvs)continue;let i=r.centerPcX-e,c=r.centerPcY-t,l=r.centerPcZ-n;if(i*i+c*c+l*l>5625)continue;let u=r.relPcXYZ,d=r.starCount;for(let i=0;i<d;i++){let c=i*3,l=r.centerPcX+u[c]-e,d=r.centerPcY+u[c+1]-t,f=r.centerPcZ+u[c+2]-n,p=l*l+d*d+f*f;p<a&&(a=p,o=r,s=i)}}if(!o||s<0||!o.relPcXYZ||!o.absMags||!o.bvs)return null;let c=s*3,l=o.centerPcX+o.relPcXYZ[c],u=o.centerPcY+o.relPcXYZ[c+1],d=o.centerPcZ+o.relPcXYZ[c+2],f=o.absMags[s],p=o.bvs[s],m=Math.max(1,Math.hypot(l,u,d)),h=f+5*(Math.log10(m)-1),g=ff(o.tier,o.ix,o.iy,o.iz,s,o.popSample),_=4600*(1/(.92*p+1.7)+1/(.92*p+.62)),v=_>=28e3?`O5V`:_>=1e4?`B5V`:_>=7500?`A2V`:_>=6e3?`F5V`:_>=5200?`G2V`:_>=3800?`K2V`:`M2V`;return{id:-1-s,name:g,mag:h,ci:p,spectralType:f<.5&&_<5600?`${v.slice(0,2)}III`:v,temperature:_,distance:m,x:l,y:u,z:d}}notifyChanged(){typeof window<`u`&&window.dispatchEvent(new CustomEvent(ip))}getTelemetry(){return{enabled:r.enableProceduralGalaxyStars!==!1,active:this.group.visible,camDistSunLy:Number(this.lastCamDistSunLy.toFixed(1)),camDistGcLy:Number(this.lastCamDistGcLy.toFixed(1)),localDensity:Number(this.lastLocalDensity.toFixed(3)),region:this.lastRegion,sectorsLoaded:this.tierCaches[0].size+this.tierCaches[1].size,starsVisible:this.lastStarsVisible}}dispose(){this.clearAllSectors(),this.tierMaterials[0]?.dispose(),this.tierMaterials[1]?.dispose(),this.tierMaterials[0]=null,this.tierMaterials[1]=null,this.group.parent?.remove(this.group)}},tm=null;function nm(e){tm=e}function rm(e,t){let n=(e||``).trim().toUpperCase(),r=n[0]||``;if(!`OBAFGKM`.includes(r)){let e=t||5800;r=e>=3e4?`O`:e>=1e4?`B`:e>=7500?`A`:e>=6e3?`F`:e>=5200?`G`:e>=3700?`K`:`M`}let i=/IA|IB|II(?!I)/.test(n),a=!i&&/III/.test(n),o;switch(r){case`O`:o={coreColor:new q(0xf4f9ff),midColor:new q(0x9ec4ff),limbColor:new q(3898367),spotColor:new q(2643656),coronaColor:new q(6136063),cellFreq:14,spotStrength:.12,boilSpeed:.42,limbPower:1.5,defaultSolarRadii:12};break;case`B`:o={coreColor:new q(0xf7fbff),midColor:new q(0xbcd8ff),limbColor:new q(5609215),spotColor:new q(3829462),coronaColor:new q(8042751),cellFreq:13,spotStrength:.14,boilSpeed:.36,limbPower:1.6,defaultSolarRadii:5.5};break;case`A`:o={coreColor:new q(0xffffff),midColor:new q(0xe2eeff),limbColor:new q(9289215),spotColor:new q(7116492),coronaColor:new q(0xaed4ff),cellFreq:12.5,spotStrength:.16,boilSpeed:.3,limbPower:1.75,defaultSolarRadii:2};break;case`F`:o={coreColor:new q(0xfffdf6),midColor:new q(0xfff0d4),limbColor:new q(0xffca7a),spotColor:new q(0xc28a42),coronaColor:new q(0xffe0a8),cellFreq:11.5,spotStrength:.24,boilSpeed:.26,limbPower:1.9,defaultSolarRadii:1.4};break;case`G`:o={coreColor:new q(0xfffbe0),midColor:new q(0xffd268),limbColor:new q(0xf27b18),spotColor:new q(7218952),coronaColor:new q(0xffaa38),cellFreq:10.5,spotStrength:.36,boilSpeed:.22,limbPower:2.1,defaultSolarRadii:1};break;case`K`:o={coreColor:new q(0xffe8b8),midColor:new q(0xff9b38),limbColor:new q(0xc93c08),spotColor:new q(4657412),coronaColor:new q(0xff7722),cellFreq:8.5,spotStrength:.48,boilSpeed:.19,limbPower:2.25,defaultSolarRadii:.82};break;default:o={coreColor:new q(0xffd296),midColor:new q(0xf05a1a),limbColor:new q(9180164),spotColor:new q(2622722),coronaColor:new q(0xe84818),cellFreq:6.2,spotStrength:.62,boilSpeed:.16,limbPower:2.4,defaultSolarRadii:.42}}return i?(o.cellFreq*=.42,o.spotStrength=Math.min(.82,o.spotStrength+.18),o.boilSpeed*=.75,o.defaultSolarRadii=Math.max(o.defaultSolarRadii,r===`M`?600:75)):a&&(o.cellFreq*=.68,o.spotStrength=Math.min(.75,o.spotStrength+.1),o.defaultSolarRadii=Math.max(o.defaultSolarRadii,18)),o}var im=`
  varying vec3 vLocalDir;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vLocalDir = normalize(position);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`,am=`
  uniform float uTime;
  uniform float uCellFreq;
  uniform float uSpotStrength;
  uniform float uLimbPower;
  uniform vec3 uCoreColor;
  uniform vec3 uMidColor;
  uniform vec3 uLimbColor;
  uniform vec3 uSpotColor;

  varying vec3 vLocalDir;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  // Seamless 3D Simplex Noise (Ashima) — zero UV pole seams!
  vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 1.0 / 7.0;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      v += a * snoise(p);
      p = p * 2.06 + vec3(13.7, -7.3, 5.1);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vLocalDir);

    // Domain-warped boiling granulation & convection cells
    vec3 warp = vec3(
      snoise(dir * (uCellFreq * 0.45) + vec3(uTime * 0.35, 0.0, -uTime * 0.22)),
      snoise(dir * (uCellFreq * 0.45) + vec3(-uTime * 0.28, uTime * 0.31, 4.2)),
      snoise(dir * (uCellFreq * 0.45) + vec3(2.1, -uTime * 0.25, uTime * 0.29))
    ) * 0.26;

    // Sharp cellular convection ridges (1 - abs(noise) creates realistic glowing granules + dark intergranular lanes)
    float gran1 = 1.0 - abs(snoise((dir + warp) * uCellFreq + vec3(0.0, uTime * 0.18, 0.0)));
    float gran2 = 1.0 - abs(snoise((dir + warp * 0.6) * (uCellFreq * 2.35) - vec3(uTime * 0.24, 0.0, 0.0)));
    float granules = pow(clamp(gran1 * 0.68 + gran2 * 0.32, 0.0, 1.0), 1.45);

    // Large-scale supergranulation & cool starspots / dark convective blotches
    float macro = fbm(dir * (uCellFreq * 0.28) + vec3(uTime * 0.06, -uTime * 0.04, 0.0));
    float spots = smoothstep(-0.18, -0.58, macro) * uSpotStrength;
    float faculae = smoothstep(0.18, 0.55, macro) * 0.42;

    float tempVal = clamp(granules * 0.78 + 0.22 + faculae - spots * 0.92, 0.0, 1.25);

    // Color ramp: cool starspot -> limb/orange -> mid photosphere -> incandescent core
    vec3 col = mix(uSpotColor, uLimbColor, smoothstep(0.0, 0.35, tempVal));
    col = mix(col, uMidColor, smoothstep(0.28, 0.74, tempVal));
    col = mix(col, uCoreColor, smoothstep(0.66, 1.12, tempVal));

    // Astrophysical Eddington limb darkening + subtle hot chromospheric rim flare
    float mu = clamp(dot(normalize(vNormalView), normalize(vViewDir)), 0.0, 1.0);
    float limbDark = mix(0.32, 1.0, pow(mu, 0.48));
    float chromoRim = pow(1.0 - mu, uLimbPower + 1.8) * 0.45;
    col = col * limbDark + uLimbColor * chromoRim;

    gl_FragColor = vec4(col, 1.0);
  }
`,om=`
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying vec3 vLocalDir;

  void main() {
    vLocalDir = normalize(position);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`,sm=`
  uniform float uTime;
  uniform vec3 uCoronaColor;
  uniform vec3 uCoreColor;
  uniform float uOpacity;

  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying vec3 vLocalDir;

  void main() {
    // BackSide shell: ndotv is highest near center and 0 at outer edge of corona shell
    float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    // Soft radial streamers using low-freq trigonometric harmonics
    float angle1 = atan(vLocalDir.y, vLocalDir.x);
    float angle2 = atan(vLocalDir.z, vLocalDir.y);
    float streamers = 0.84 + 0.16 * sin(angle1 * 6.0 + uTime * 0.35) * cos(angle2 * 5.0 - uTime * 0.25);

    float glow = pow(ndotv, 3.2) * streamers;
    vec3 col = mix(uCoronaColor, uCoreColor, pow(ndotv, 5.0) * 0.55);
    gl_FragColor = vec4(col * glow * 1.15, glow * uOpacity);
  }
`,cm=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    // Camera-facing billboard in view space
    vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float scaleX = length(modelMatrix[0].xyz);
    mvCenter.xy += position.xy * scaleX;
    gl_Position = projectionMatrix * mvCenter;
  }
`,lm=`
  uniform vec3 uCoronaColor;
  uniform vec3 uCoreColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv - vec2(0.5);
    float r = length(p) * 2.0;
    if (r > 1.0) discard;
    float inner = exp(-r * r * 14.0);
    float outer = exp(-r * 3.8) * (1.0 - smoothstep(0.65, 1.0, r));
    vec3 col = mix(uCoronaColor, uCoreColor, inner * 0.7);
    float alpha = (inner * 0.55 + outer * 0.42) * uOpacity;
    gl_FragColor = vec4(col * alpha, alpha);
  }
`,um=null;function dm(){return um}function fm(e,t){let n=e.radius&&e.radius>0?e.radius:t.defaultSolarRadii,i=4.65*Math.max(r.sunScale,.35),a=n<=5?Math.max(.25,n):5+(n-5)**.58*1.45;return Math.min(a*i,400)}function pm(e){let t=new H;t.name=`StarCloseupGroup`,t.visible=!1,e.add(t);let n={uTime:{value:0},uCellFreq:{value:10.5},uSpotStrength:{value:.35},uLimbPower:{value:2},uCoreColor:{value:new q(0xfffbe0)},uMidColor:{value:new q(0xffd268)},uLimbColor:{value:new q(0xf27b18)},uSpotColor:{value:new q(7218952)}},i=new K(1,64,64),a=new G({uniforms:n,vertexShader:im,fragmentShader:am,depthWrite:!0,depthTest:!0}),o=new W(i,a);o.name=`StarCloseupPhotosphere`,o.frustumCulled=!1,t.add(o);let s={uTime:{value:0},uCoronaColor:{value:new q(0xffaa38)},uCoreColor:{value:new q(0xfffbe0)},uOpacity:{value:.9}},c=new K(1.42,48,48),l=new G({uniforms:s,vertexShader:om,fragmentShader:sm,transparent:!0,side:1,blending:2,depthWrite:!1}),u=new W(c,l);u.frustumCulled=!1,u.raycast=()=>{},t.add(u);let d={uCoronaColor:{value:new q(0xffaa38)},uCoreColor:{value:new q(0xfffbe0)},uOpacity:{value:.85}},f=new ac(7.5,7.5),p=new G({uniforms:d,vertexShader:cm,fragmentShader:lm,transparent:!0,blending:2,depthWrite:!1,depthTest:!0}),m=new W(f,p);m.frustumCulled=!1,m.raycast=()=>{},t.add(m);let h=null,g=4.65,_=.25,v=0,y=new V,b=new V,x=new V,S=new uc,C=new uc;o.userData.getVirtualPosition=()=>y.clone().applyEuler(C);let w={group:t,photosphereMesh:o,activateStar(e,r){h=e;let i=rm(e.spectralType,e.temperature);return g=fm(e,i),_=i.boilSpeed,y.set((e.x??0)*A,(e.z??0)*A,-(e.y??0)*A),n.uCellFreq.value=i.cellFreq,n.uSpotStrength.value=i.spotStrength,n.uLimbPower.value=i.limbPower,n.uCoreColor.value.copy(i.coreColor),n.uMidColor.value.copy(i.midColor),n.uLimbColor.value.copy(i.limbColor),n.uSpotColor.value.copy(i.spotColor),s.uCoronaColor.value.copy(i.coronaColor),s.uCoreColor.value.copy(i.coreColor),d.uCoronaColor.value.copy(i.coronaColor),d.uCoreColor.value.copy(i.coreColor),t.scale.setScalar(g),t.visible=!0,o.visible=!0,{mesh:o,data:{name:r,radius:g},type:`star`}},clear(){h=null,t.visible=!1},update(e,i,a,c){if(C.copy(a),dh()?.getTelemetry().activeSystemId){h&&(h=null,t.visible=!1);return}if(!h&&c&&c.length>0&&++v%20==0&&i.length()>618795){S.set(-a.x,-a.y,-a.z),x.copy(i).applyEuler(S);let e=x.x/A,t=-x.z/A,n=x.y/A,r=null,o=25e-6;for(let i=0;i<c.length;i++){let a=c[i];if(a.x===void 0||a.y===void 0||a.z===void 0)continue;let s=a.x-e,l=a.y-t,u=a.z-n,d=s*s+l*l+u*u;d<o&&(o=d,r=a)}(r||=tm?.findNearestProceduralStar(e,t,n,.008)??null)&&w.activateStar(r,r.name||`HIP ${r.hip}`)}if(!h){t.visible=!1;return}b.copy(y).applyEuler(a),t.position.subVectors(b,i);let l=t.position.length(),u=Math.max(g*3500,4e3);if(l>u){t.visible=!1,l>u*4&&(h=null);return}t.visible=!0;let f=1-U.smoothstep(l,u*.45,u);if(s.uOpacity.value=.88*f,d.uOpacity.value=.82*f,!r.stop&&r.simulationSpeed!==0){let t=Math.min(e,.1),i=r.simulationSpeed,a=Math.sign(i),c=.18+.32*Math.log10(1+Math.abs(i)),l=t*_*c*a;n.uTime.value+=l,s.uTime.value+=l;let u=t*i*(Math.PI*2/216e4);o.rotation.y+=U.clamp(u,-t*3.5,t*3.5)}}};return um=w,w}var mm=null,hm=null;function gm(){return mm?Promise.resolve(mm):hm||=fetch(`/assets/data/gaia_dr4_binaries.json`).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);return e.json()}).then(e=>mm=e.systems||[]).catch(e=>(I.warn(`[BinaryStarOrbits] Failed to load gaia_dr4_binaries.json:`,e),hm=null,[]))}function _m(){return mm||[]}function eh(e,t,n,r,i,a,o){let s=Math.max(0,Math.min(.96,n)),c=e%(Math.PI*2);c>Math.PI&&(c-=Math.PI*2),c<-Math.PI&&(c+=Math.PI*2);let l=c+s*Math.sin(c);for(let e=0;e<6;e++){let e=l-s*Math.sin(l)-c,t=1-s*Math.cos(l),n=e/Math.max(1e-6,t);if(l-=n,Math.abs(n)<1e-7)break}let u=t*(Math.cos(l)-s),d=t*Math.sqrt(Math.max(0,1-s*s))*Math.sin(l),f=U.degToRad(r),p=U.degToRad(i),m=U.degToRad(a),h=Math.cos(m),g=Math.sin(m),_=Math.cos(p),v=Math.sin(p),y=Math.cos(f),b=Math.sin(f),x=h*_-g*v*y,S=g*_+h*v*y,C=v*b,w=-h*v-g*_*y,T=-g*v+h*_*y,E=_*b;return o.set(u*x+d*w,u*C+d*E,-(u*S+d*T))}var th=`
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying vec3 vLocalDir;
  void main() {
    vLocalDir = normalize(position);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`,nh=`
  uniform float uTime;
  uniform vec3 uCoreColor;
  uniform vec3 uMidColor;
  uniform vec3 uLimbColor;
  uniform float uCellFreq;

  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying vec3 vLocalDir;

  float hash3(vec3 p) {
    return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
  }
  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash3(i);
    float n100 = hash3(i + vec3(1,0,0));
    float n010 = hash3(i + vec3(0,1,0));
    float n110 = hash3(i + vec3(1,1,0));
    float n001 = hash3(i + vec3(0,0,1));
    float n101 = hash3(i + vec3(1,0,1));
    float n011 = hash3(i + vec3(0,1,1));
    float n111 = hash3(i + vec3(1,1,1));
    return mix(
      mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
      mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
      f.z
    );
  }

  void main() {
    vec3 d = normalize(vLocalDir) * uCellFreq;
    float g = noise3(d + vec3(uTime * 0.25, -uTime * 0.18, 0.0)) * 0.65
            + noise3(d * 2.3 - vec3(0.0, uTime * 0.35, uTime * 0.2)) * 0.35;
    float mu = clamp(dot(normalize(vNormalView), normalize(vViewDir)), 0.0, 1.0);
    vec3 col = mix(uLimbColor, uMidColor, smoothstep(0.22, 0.68, g));
    col = mix(col, uCoreColor, smoothstep(0.62, 0.95, g));
    float limb = mix(0.35, 1.05, pow(mu, 0.52));
    float rim = pow(1.0 - mu, 3.2) * 0.55;
    gl_FragColor = vec4(col * limb + uLimbColor * rim, 1.0);
  }
`,rh=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float scaleX = length(modelMatrix[0].xyz);
    mvCenter.xy += position.xy * scaleX;
    gl_Position = projectionMatrix * mvCenter;
  }
`,ih=`
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - vec2(0.5)) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    float ang = atan(p.y, p.x);
    // Razor-sharp relativistic photon ring just outside the Schwarzschild shadow (r = 0.30)
    float shadow = smoothstep(0.285, 0.315, r);
    float photonRing = exp(-pow((r - 0.325) / 0.035, 2.0)) * 1.45;
    // Warped subtle gravitational lensing Einstein halo + faint dormant accretion shimmer
    float swirl = 0.82 + 0.18 * sin(ang * 3.0 - uTime * 1.4 + r * 8.0);
    float einsteinHalo = exp(-pow((r - 0.42) / 0.16, 2.0)) * 0.52 * swirl;
    float outerWarp = exp(-r * 3.8) * (1.0 - smoothstep(0.75, 1.0, r)) * 0.25;

    // Deep pitch-black interior event horizon inside r < 0.295
    if (r < 0.295) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
      return;
    }

    vec3 ringCol = mix(vec3(0.45, 0.72, 1.0), vec3(1.0, 0.88, 0.65), clamp(photonRing, 0.0, 1.0));
    float intensity = (photonRing + einsteinHalo + outerWarp) * shadow;
    float alpha = clamp(intensity, 0.0, 0.96);
    gl_FragColor = vec4(ringCol * intensity * 1.25, alpha);
  }
`,ah=`
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - vec2(0.5);
    float r = length(p) * 2.0;
    if (r > 1.0) discard;
    float g = exp(-r * r * 10.0) * 0.65 + exp(-r * 3.6) * (1.0 - smoothstep(0.65, 1.0, r)) * 0.35;
    gl_FragColor = vec4(uColor * g * uOpacity, g * uOpacity);
  }
`;function oh(e){let t=new H;t.name=e;let n={uTime:{value:0},uCoreColor:{value:new q(0xffffff)},uMidColor:{value:new q(0xffd268)},uLimbColor:{value:new q(0xf27b18)},uCellFreq:{value:10}},r=new W(new K(1,48,48),new G({uniforms:n,vertexShader:th,fragmentShader:nh}));r.frustumCulled=!1,t.add(r);let i={uColor:{value:new q(0xffaa38)},uOpacity:{value:.85}},a=new W(new ac(6.8,6.8),new G({uniforms:i,vertexShader:rh,fragmentShader:ah,transparent:!0,blending:2,depthWrite:!1}));return a.frustumCulled=!1,a.raycast=()=>{},t.add(a),{group:t,sphere:r,halo:a,starUniforms:n,haloUniforms:i}}function sh(e,t){let n=t.isWhiteDwarf?{coreColor:new q(0xffffff),midColor:new q(0xd2e8ff),limbColor:new q(7189759),spotColor:new q(4885472),coronaColor:new q(9817343),cellFreq:16,spotStrength:.05,boilSpeed:.45,limbPower:1.4,defaultSolarRadii:.35}:rm(t.spec,t.tempK);return e.starUniforms.uCoreColor.value.copy(n.coreColor),e.starUniforms.uMidColor.value.copy(n.midColor),e.starUniforms.uLimbColor.value.copy(n.limbColor),e.starUniforms.uCellFreq.value=n.cellFreq,e.haloUniforms.uColor.value.copy(n.coronaColor),n}var ch=class{name=`binaryStarOrbits`;group;barycenterAnchor;primaryPair;secondaryPair;bhBillboard;bhUniforms={uTime:{value:0}};orbitLine1;orbitLine2;activeSystem=null;hasBeenApproached=!1;baryLocalEq=new V;baryWorldPos=new V;lastUniverseRot=new uc;tempRelAu=new V;orbitVisualScale=50;primarySceneRadius=6;secondarySceneRadius=4;constructor(e){this.group=new H,this.group.name=`BinaryStarOrbitsGroup`,this.group.visible=!1,e.add(this.group),this.barycenterAnchor=new W(new K(1,8,8),new ol({visible:!1})),this.barycenterAnchor.name=`BinaryBarycenterAnchor`,this.barycenterAnchor.userData.getVirtualPosition=()=>this.baryLocalEq.clone().applyEuler(this.lastUniverseRot),this.group.add(this.barycenterAnchor),this.primaryPair=oh(`BinaryPrimary`),this.secondaryPair=oh(`BinarySecondary`),this.group.add(this.primaryPair.group),this.group.add(this.secondaryPair.group),this.bhBillboard=new W(new ac(5.5,5.5),new G({uniforms:this.bhUniforms,vertexShader:rh,fragmentShader:ih,transparent:!0,depthWrite:!1})),this.bhBillboard.name=`GaiaBlackHoleLens`,this.bhBillboard.frustumCulled=!1,this.bhBillboard.visible=!1,this.group.add(this.bhBillboard);let t=e=>{let t=new Y;t.setAttribute(`position`,new J(new Float32Array(384),3));let n=new gc({color:e,transparent:!0,opacity:.42,depthWrite:!1}),r=new fc(t,n);return r.frustumCulled=!1,r};this.orbitLine1=t(8177919),this.orbitLine2=t(0xffb86c),this.group.add(this.orbitLine1),this.group.add(this.orbitLine2)}activateSystem(e){this.activeSystem=e,this.hasBeenApproached=!1,this.baryLocalEq.set(e.x*A,e.z*A,-e.y*A);let t=sh(this.primaryPair,e.primary),n=!!(e.secondary.isBlackHole||e.kind===`black_hole`),i=Math.max(.25,e.semiMajorAxisAU||2),a=i<=30?Math.max(85,i*50):(30+(i-30)**.65*6.5)*50;this.orbitVisualScale=a/i;let o=a*Math.max(.14,1-e.ecc),s=Math.max(12,o*.28),c=a*.068,l=Math.max(c,6*Math.max(r.sunScale,.5)),u=Math.max(.65,Math.min(2.4,Math.max(.1,e.primary.radius||t.defaultSolarRadii)**.32));if(this.primarySceneRadius=Math.min(s,l*u),this.primaryPair.group.scale.setScalar(this.primarySceneRadius),n)this.secondaryPair.group.visible=!1,this.bhBillboard.visible=!0,this.secondarySceneRadius=Math.min(Math.max(s*1.45,a*.14),a*.22),this.bhBillboard.scale.setScalar(this.secondarySceneRadius),this.orbitLine1.material.color.setHex(9228543),this.orbitLine2.material.color.setHex(0xb48cff);else{this.bhBillboard.visible=!1,this.secondaryPair.group.visible=!0;let t=sh(this.secondaryPair,e.secondary),n=e.secondary.isWhiteDwarf?this.primarySceneRadius*.42:l*Math.max(.55,Math.min(2.2,Math.max(.1,e.secondary.radius||t.defaultSolarRadii)**.32));this.secondarySceneRadius=Math.min(s,Math.max(a*.032,n)),this.secondaryPair.group.scale.setScalar(this.secondarySceneRadius),this.orbitLine1.material.color.setHex(8177919),this.orbitLine2.material.color.setHex(0xffb86c)}this.rebuildOrbitEllipses(e),this.group.visible=r.enableBinaryStarOrbits!==!1;let d=Math.max(a*.52,this.primarySceneRadius*3.5);return{mesh:this.barycenterAnchor,data:{name:e.name,radius:d},type:`star`}}tryActivateForStar(e,t){if(r.enableBinaryStarOrbits===!1)return!1;let n=_m();if(n.length===0)return!1;let i=(e||``).trim().toLowerCase(),a=n.find(e=>t&&e.hip===t||i&&(e.matchStarName?.toLowerCase()===i||e.name.toLowerCase()===i||e.id===i));return a?(this.activateSystem(a),!0):!1}clear(){this.activeSystem=null,this.hasBeenApproached=!1,this.group.visible=!1}rebuildOrbitEllipses(e){let t=Math.max(.08,e.primary.mass),n=Math.max(.08,e.secondary.mass),r=t+n,i=n/r,a=t/r,o=this.orbitLine1.geometry.getAttribute(`position`),s=this.orbitLine2.geometry.getAttribute(`position`),c=o.count,l=new V;for(let t=0;t<c;t++){eh(t/c*Math.PI*2,e.semiMajorAxisAU,e.ecc,e.incDeg,e.omegaDeg,e.OmegaDeg,l);let n=l.x*this.orbitVisualScale,r=l.y*this.orbitVisualScale,u=l.z*this.orbitVisualScale;o.setXYZ(t,-n*i,-r*i,-u*i),s.setXYZ(t,n*a,r*a,u*a)}o.needsUpdate=!0,s.needsUpdate=!0}update(e){if(e.universeRotation&&this.lastUniverseRot.copy(e.universeRotation),!this.activeSystem||r.enableBinaryStarOrbits===!1||!e.virtualCamPos){this.group.visible=!1;return}this.baryWorldPos.copy(this.baryLocalEq),e.universeRotation&&(this.baryWorldPos.applyEuler(e.universeRotation),this.group.rotation.copy(e.universeRotation)),this.group.position.subVectors(this.baryWorldPos,e.virtualCamPos);let t=this.group.position.length(),n=Math.max(this.activeSystem.semiMajorAxisAU*this.orbitVisualScale*45,17500);if(t>n){this.group.visible=!1,this.hasBeenApproached&&t>n*6&&(this.activeSystem=null,this.hasBeenApproached=!1);return}this.hasBeenApproached=!0,this.group.visible=!0;let i=this.activeSystem,a=2e3+(e.date.getTime()-cd)/ld,o=Math.max(.01,i.periodDays/365.25);eh((a-i.tPeriYear)/o*Math.PI*2,i.semiMajorAxisAU,i.ecc,i.incDeg,i.omegaDeg,i.OmegaDeg,this.tempRelAu);let s=Math.max(.08,i.primary.mass),c=Math.max(.08,i.secondary.mass),l=s+c,u=c/l,d=s/l,f=this.tempRelAu.x*this.orbitVisualScale,p=this.tempRelAu.y*this.orbitVisualScale,m=this.tempRelAu.z*this.orbitVisualScale;if(this.primaryPair.group.position.set(-f*u,-p*u,-m*u),i.secondary.isBlackHole||i.kind===`black_hole`?this.bhBillboard.position.set(f*d,p*d,m*d):this.secondaryPair.group.position.set(f*d,p*d,m*d),!r.stop&&r.simulationSpeed!==0){let t=Math.min(e.delta,.1),n=t*(.35+.25*Math.log10(1+Math.abs(r.simulationSpeed)));this.primaryPair.starUniforms.uTime.value+=n,this.secondaryPair.starUniforms.uTime.value+=n,this.bhUniforms.uTime.value+=t*1.1}}getTelemetry(){return{catalogLoaded:mm!==null,catalogCount:mm?.length??0,activeSystemId:this.activeSystem?.id??null,activeSystemName:this.activeSystem?.name??null,activeKind:this.activeSystem?.kind??null,visible:this.group.visible}}dispose(){this.primaryPair.sphere.geometry.dispose(),this.primaryPair.sphere.material.dispose(),this.primaryPair.halo.geometry.dispose(),this.primaryPair.halo.material.dispose(),this.secondaryPair.sphere.geometry.dispose(),this.secondaryPair.sphere.material.dispose(),this.secondaryPair.halo.geometry.dispose(),this.secondaryPair.halo.material.dispose(),this.bhBillboard.geometry.dispose(),this.bhBillboard.material.dispose(),this.orbitLine1.geometry.dispose(),this.orbitLine1.material.dispose(),this.orbitLine2.geometry.dispose(),this.orbitLine2.material.dispose(),this.barycenterAnchor.geometry.dispose(),this.barycenterAnchor.material.dispose(),this.group.parent?.remove(this.group)}},lh=null;function uh(e){lh=e}function dh(){return lh}var fh=[{name:`Venus`,scale:1.032,dayColor:0xf7dca2,twilightColor:0xe89042,intensity:.56,rimPower:3.1,backlitBoost:.35,skipWhenS2Revealed:!0},{name:`Jupiter`,scale:1.024,dayColor:0xdcc49e,twilightColor:8103128,intensity:.44,rimPower:3.4,backlitBoost:.22,skipWhenS2Revealed:!1},{name:`Saturn`,scale:1.026,dayColor:0xeed9a8,twilightColor:9417940,intensity:.42,rimPower:3.5,backlitBoost:.25,skipWhenS2Revealed:!1},{name:`Uranus`,scale:1.034,dayColor:8316658,twilightColor:3839176,intensity:.56,rimPower:3,backlitBoost:.3,skipWhenS2Revealed:!1},{name:`Neptune`,scale:1.034,dayColor:4951295,twilightColor:2115768,intensity:.62,rimPower:2.9,backlitBoost:.32,skipWhenS2Revealed:!1},{name:`Pluto`,scale:1.045,dayColor:5945599,twilightColor:3506943,intensity:.58,rimPower:3.6,backlitBoost:.95,skipWhenS2Revealed:!1}];function ph(e){let t=e>>>0;return()=>(t=Math.imul(t,1664525)+0x3c6ef35f>>>0)/4294967296}var mh=class{name=`solarSystemRealism`;sun;planets;sunBaseRadius=4.65;sunCoronaPlane=null;sunCoronaMat=null;sunProminencesGroup=null;sunProminenceEntries=[];sunProminenceMat=null;sunCloseupFactor=0;ringEntries=[];saturnRadius=9;saturnRingShadowMesh=null;saturnRingShadowMat=null;saturnBouldersPoints=null;saturnBouldersMat=null;saturnCloseupFactor=0;atmospheres=[];auroras=[];ioMesh=null;ioRadius=.28;ioLavaMesh=null;ioLavaMat=null;ioPlumesPoints=null;ioPlumesMat=null;enceladusMesh=null;enceladusRadius=.04;enceladusPlumesPoints=null;enceladusPlumesMat=null;tritonMesh=null;tritonRadius=.21;tritonHazeMesh=null;tritonHazeMat=null;elapsedRealTime=0;activeMoonEffects=[];tmpSunWorld=new V;tmpBodyWorld=new V;tmpCamWorld=new V;tmpVec=new V;tmpVec2=new V;tmpInvQuat=new lc;tmpWorldQuat=new lc;tmpWorldScale=new V;constructor(e,t){this.sun=e,this.planets=t,this.initSunVfx(),this.initPlanetarySystems()}initSunVfx(){let e=this.sunBaseRadius*11.2,t=new ac(e,e,1,1);this.sunCoronaMat=new G({uniforms:{uTime:{value:0},uCloseup:{value:0},uCutaway:{value:0}},vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          #include <logdepthbuf_vertex>
        }
      `,fragmentShader:`
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>

        uniform float uTime;
        uniform float uCloseup;
        uniform float uCutaway;
        varying vec2 vUv;

        float hash21(vec2 p) {
          p = fract(p * vec2(127.1, 311.7));
          p += dot(p, p + 34.5);
          return fract(p.x * p.y);
        }

        float noise2(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash21(i + vec2(0.0, 0.0)), hash21(i + vec2(1.0, 0.0)), f.x),
            mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }

        void main() {
          #include <logdepthbuf_fragment>
          // Map plane [-1, 1] -> radial units in Sun radii (plane half-width = 5.6 R_sun)
          vec2 p = (vUv - 0.5) * 2.0;
          float rNorm = length(p);
          if (rNorm > 1.0) discard;

          float rSun = rNorm * 5.6;
          // Gently suppress interior disk so the photosphere (and cutaway interior!) stays 100% crisp
          float outsideDisk = smoothstep(0.94, 1.03, rSun);
          if (outsideDisk < 0.002) discard;

          // Periodic angular coordinates so streamers wrap seamlessly around 2*PI with ZERO seam
          vec2 dir = normalize(p + vec2(1e-5));

          // Equatorial K-corona helmet streamers (stronger near solar equator, delicate polar plumes at poles)
          float eqBias = 0.58 + 0.42 * pow(abs(dir.x), 1.25);
          float s1 = noise2(dir * 3.4 + vec2(uTime * 0.045, -uTime * 0.03));
          float s2 = noise2(dir * 8.5 + vec2(-uTime * 0.075, uTime * 0.05) + rSun * 0.25);
          float fineRays = noise2(dir * 19.0 - dir * (rSun * 0.55 - uTime * 0.12));
          float streamers = (0.42 + 0.58 * s1) * (0.58 + 0.42 * s2) * (0.68 + 0.32 * fineRays) * eqBias;

          // Inner chromosphere / transition region fire right at r = 1.00..1.25 R_sun
          float innerGlow = exp(-(rSun - 1.0) * 4.6);
          // Mid K-corona radial falloff + elongated pearlescent-golden streamers when close up
          float midCorona = exp(-(rSun - 1.0) * mix(2.2, 1.08, uCloseup)) * streamers;
          // Outer soft corona veil fading smoothly to zero before plane edge
          float outerFade = (1.0 - smoothstep(3.4, 5.5, rSun));

          // Subtle from Solar System overview (never washes out inner planets!), majestic & radiant up close
          float distStrength = mix(0.32, 1.15, uCloseup);
          // Soften during Sun Cutaway so interior fusion core stays razor-readable
          float cutMul = mix(1.0, 0.55, uCutaway);

          vec3 colChromo = vec3(1.00, 0.32, 0.05);
          vec3 colInner  = vec3(1.00, 0.68, 0.24);
          vec3 colOuter  = vec3(1.00, 0.88, 0.66);

          vec3 col = colChromo * innerGlow * (0.75 + 0.50 * uCloseup)
                   + mix(colInner, colOuter, smoothstep(1.08, 3.1, rSun)) * midCorona * (0.72 + 0.78 * uCloseup);

          float alpha = clamp((innerGlow * 0.78 + midCorona * 0.78) * outsideDisk * outerFade * distStrength * cutMul, 0.0, 0.94);
          if (alpha < 0.002) discard;
          gl_FragColor = vec4(col * alpha, alpha);
        }
      `,transparent:!0,depthWrite:!1,blending:2,side:2}),this.sunCoronaPlane=new W(t,this.sunCoronaMat),this.sunCoronaPlane.name=`SunVolumetricCorona`,this.sunCoronaPlane.raycast=()=>{},this.sunCoronaPlane.frustumCulled=!1,this.sun.add(this.sunCoronaPlane),this.sunProminencesGroup=new H,this.sunProminencesGroup.name=`SunSolarProminences`,this.sunProminencesGroup.visible=!1,this.sun.add(this.sunProminencesGroup),this.sunProminenceMat=new G({uniforms:{uTime:{value:0},uCloseup:{value:0}},vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        uniform float uTime;
        attribute float aPhase;
        attribute float aFlareGain;
        varying vec2 vUv;
        varying float vPhase;
        varying float vFlareGain;
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        varying vec3 vRadialView;

        void main() {
          vUv = uv;
          vPhase = aPhase;
          vFlareGain = aFlareGain;
          // Subtle living MHD magnetic plasma oscillation along the arch apex
          float apexMask = sin(uv.x * 3.14159265);
          vec3 displaced = position + normal * (sin(uv.x * 10.0 - uTime * 1.4 + aPhase * 6.2831) * 0.055 * apexMask);
          vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
          vNormalView = normalize(normalMatrix * normal);
          vRadialView = normalize(normalMatrix * normalize(position));
          vViewDir = normalize(-mvPosition.xyz);
          gl_Position = projectionMatrix * mvPosition;
          #include <logdepthbuf_vertex>
        }
      `,fragmentShader:`
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>

        uniform float uTime;
        uniform float uCloseup;
        varying vec2 vUv;
        varying float vPhase;
        varying float vFlareGain;
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        varying vec3 vRadialView;

        float pHash(vec2 p) {
          p = fract(p * vec2(127.1, 311.7));
          p += dot(p, p + 34.5);
          return fract(p.x * p.y);
        }

        float pNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(pHash(i), pHash(i + vec2(1.0, 0.0)), f.x),
            mix(pHash(i + vec2(0.0, 1.0)), pHash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }

        void main() {
          #include <logdepthbuf_fragment>
          // Smooth fade at both photosphere footpoints so loops root organically into boiling plasma
          float along = vUv.x;
          float footFade = smoothstep(0.0, 0.18, along) * smoothstep(1.0, 0.82, along);

          // Real SDO / eclipse physics: prominences blaze dramatically off the solar limb and stay
          // ultra-subtle when crossing dead-on against the bright solar disk (no hard bright wires!)
          float limbWeight = smoothstep(0.14, 0.68, 1.0 - abs(dot(normalize(vRadialView), normalize(vViewDir))));

          // Feathered multi-strand plasma sheet profile (breaks up tube geometry into wispy flames!)
          float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
          float wispy = pNoise(vec2(along * 16.0 - uTime * 0.55 + vPhase * 19.0, vUv.y * 7.0 + vPhase * 5.0)) * 0.65
                      + pNoise(vec2(along * 34.0 + uTime * 0.9, vUv.y * 14.0 - uTime * 0.3)) * 0.35;
          float coreProfile = pow(clamp(ndotv, 0.0, 1.0), 2.15) * (0.38 + 0.95 * wispy);

          // Flowing magnetic plasma strands streaming along the flux tube
          float flow1 = sin(along * 14.0 - uTime * (1.1 + vFlareGain * 0.7) + vPhase * 25.0) * 0.5 + 0.5;
          float flow2 = sin(along * 29.0 + uTime * 1.6 - vPhase * 17.0) * 0.5 + 0.5;
          float filament = 0.35 + 0.65 * pow(flow1 * 0.62 + flow2 * 0.38, 1.35);

          // Periodic solar flare eruption pulse on active loops
          float flareWave = pow(0.5 + 0.5 * sin(uTime * 0.42 + vPhase * 6.2831), 5.0) * vFlareGain;

          vec3 colCrimson = vec3(0.98, 0.16, 0.03);
          vec3 colFlame   = vec3(1.00, 0.46, 0.08);
          vec3 colHot     = vec3(1.00, 0.88, 0.55);

          float heat = clamp(wispy * 0.55 + filament * 0.45 + flareWave * 0.48, 0.0, 1.2);
          vec3 col = heat < 0.68
            ? mix(colCrimson, colFlame, heat / 0.68)
            : mix(colFlame, colHot, clamp((heat - 0.68) / 0.48, 0.0, 1.0));

          float alpha = footFade * coreProfile * (0.14 + 0.86 * limbWeight) * (0.48 + 0.42 * filament + 0.35 * flareWave) * uCloseup;
          if (alpha < 0.004) discard;
          gl_FragColor = vec4(col * (0.85 + 0.55 * flareWave), clamp(alpha, 0.0, 0.88));
        }
      `,transparent:!0,depthWrite:!1,blending:2,side:2});let n=ph(20260711),r=this.sunBaseRadius;for(let e=0;e<16;e++){let t=(e%2==0?1:-1)*(7+n()*32),i=e/16*360+(n()-.5)*24,a=U.degToRad(t),o=U.degToRad(i),s=U.degToRad(11+n()*16),c=e%4==0,l=r*(c?.24+n()*.16:.1+n()*.1),u=r*(c?.042+n()*.018:.025+n()*.014),d=n()*Math.PI*2,f=new V(Math.cos(a)*Math.cos(o),Math.sin(a),Math.cos(a)*Math.sin(o)).normalize(),p=Math.abs(f.y)>.9?new V(1,0,0):new V(0,1,0),m=new V().crossVectors(p,f).normalize(),h=new V().crossVectors(f,m).normalize(),g=m.clone().multiplyScalar(Math.cos(d)).addScaledVector(h,Math.sin(d)).normalize(),_=m.clone().multiplyScalar(-Math.sin(d)).addScaledVector(h,Math.cos(d)).normalize(),v=[],y=!1,b=(n()-.5)*.35,x=(n()-.5)*.28;for(let e=0;e<=9;e++){let t=e/9,n=(t-.5)*s,i=Math.sin(t*Math.PI)**.85*l,a=r*.982+i,o=f.clone().multiplyScalar(Math.cos(n)).addScaledVector(g,Math.sin(n)+b*Math.sin(t*Math.PI)*.12).addScaledVector(_,x*Math.sin(t*Math.PI)*.16).normalize().multiplyScalar(a);o.x>0&&o.y>0&&o.z>0&&(y=!0),v.push(o)}let S=new al(v),C=new mc(S,32,u,8,!1),w=C.attributes.position.count,T=new Float32Array(w).fill(n()),E=new Float32Array(w).fill(c?1:.35);C.setAttribute(`aPhase`,new J(T,1)),C.setAttribute(`aFlareGain`,new J(E,1));let D=new W(C,this.sunProminenceMat);D.raycast=()=>{},this.sunProminencesGroup.add(D),this.sunProminenceEntries.push({mesh:D,inCutawayOctant:y})}}initPlanetarySystems(){let e=new K(1,64,48);for(let t of this.planets){let n=t.data.name,r=t.data.radius||1,i=t.mesh.userData.planetaryRing;if(i?.userData.ringUniforms&&this.ringEntries.push({name:n,ringMesh:i,parentMesh:t.mesh,radius:r,uniforms:i.userData.ringUniforms}),n===`Saturn`&&t.data.ring&&i?.userData.ringUniforms){this.saturnRadius=r;let e=i.userData.ringUniforms;this.initSaturnRingShadow(t.mesh,r,t.data.ring.inner,t.data.ring.outer,e.uMap.value),this.initSaturnRingBoulders(t.mesh,t.data.ring.inner,t.data.ring.outer)}let a=fh.find(e=>e.name===n);if(a&&this.addAtmosphereShell(t.mesh,r,e,a),n===`Jupiter`?this.addPolarAurora(t.mesh,r,3725567,0x9b5cff,1):n===`Saturn`&&this.addPolarAurora(t.mesh,r,0xc864ff,5105407,.72),t.moons)for(let e of t.moons)this.initMoonRealism(e)}}initSaturnRingShadow(e,t,n,r,i){let a=new K(t*1.0035,64,48);this.saturnRingShadowMat=new G({uniforms:{uRingMap:{value:i},uSunDirLocal:{value:new V(1,.25,0).normalize()},uInnerRadius:{value:n},uOuterRadius:{value:r},uCutawayEnabled:{value:0}},vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec3 vLocalPos;
        varying vec3 vLocalNormal;
        void main() {
          vLocalPos = position;
          vLocalNormal = normalize(normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          #include <logdepthbuf_vertex>
        }
      `,fragmentShader:`
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>

        uniform sampler2D uRingMap;
        uniform vec3 uSunDirLocal;
        uniform float uInnerRadius;
        uniform float uOuterRadius;
        uniform float uCutawayEnabled;

        varying vec3 vLocalPos;
        varying vec3 vLocalNormal;

        void main() {
          #include <logdepthbuf_fragment>
          vec3 sp = normalize(vLocalPos);
          if (uCutawayEnabled > 0.5 && sp.x > 0.0 && sp.y > 0.0 && sp.z > 0.0) discard;

          vec3 sunDir = normalize(uSunDirLocal);
          float ndotl = dot(normalize(vLocalNormal), sunDir);
          // Only darken the sunlit hemisphere (nightside is already dark!)
          float dayMask = smoothstep(-0.04, 0.16, ndotl);
          if (dayMask < 0.005 || abs(sunDir.y) < 0.004) discard;

          // Trace ray from surface point toward Sun to the equatorial ring plane (y = 0)
          float t = -vLocalPos.y / sunDir.y;
          if (t <= 0.0) discard;

          vec3 hit = vLocalPos + sunDir * t;
          float hitR = length(hit.xz);
          if (hitR < uInnerRadius || hitR > uOuterRadius) discard;

          float u = (hitR - uInnerRadius) / max(uOuterRadius - uInnerRadius, 0.0001);
          float ringOpticalDepth = texture2D(uRingMap, vec2(u, 0.5)).a;
          // Soft Cassini penumbra shadow band across Saturn's clouds
          float shadowAlpha = clamp(ringOpticalDepth * 0.72 * dayMask, 0.0, 0.74);
          if (shadowAlpha < 0.01) discard;
          gl_FragColor = vec4(0.015, 0.015, 0.022, shadowAlpha);
        }
      `,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1}),this.saturnRingShadowMesh=new W(a,this.saturnRingShadowMat),this.saturnRingShadowMesh.name=`SaturnRingShadowOverlay`,this.saturnRingShadowMesh.raycast=()=>{},e.add(this.saturnRingShadowMesh)}initSaturnRingBoulders(e,t,n){let r=2800,i=ph(0xf5ad75),a=new Float32Array(r*3),o=new Float32Array(r*3),s=new Float32Array(r*3);for(let e=0;e<r;e++){let r=.22+i()*.68;r>.56&&r<.625&&(r=i()<.5?.25+i()*.3:.635+i()*.25),Math.abs(r-.824)<.008&&(r+=.015);let c=t+r*(n-t),l=i()*Math.PI*2,u=(i()-.5)*.085,d=1.6+i()**2.6*4.8,f=.68+i()*.35,p=.065/(c/t)**1.5,m=e*3;a[m]=c,a[m+1]=l,a[m+2]=u,o[m]=d,o[m+1]=f,o[m+2]=p,s[m]=Math.cos(l)*c,s[m+1]=u,s[m+2]=Math.sin(l)*c}let c=new Y;c.setAttribute(`position`,new J(s,3)),c.setAttribute(`aOrbit`,new J(a,3)),c.setAttribute(`aMeta`,new J(o,3)),this.saturnBouldersMat=new G({uniforms:{uTime:{value:0},uFade:{value:0},uSunDirLocal:{value:new V(1,.2,0).normalize()},uCamPosLocal:{value:new V(0,10,20)},uPlanetRadius:{value:this.saturnRadius},uPixelRatio:{value:Math.min(typeof window<`u`&&window.devicePixelRatio||1,2)}},vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        attribute vec3 aOrbit;
        attribute vec3 aMeta;
        uniform float uTime;
        uniform float uFade;
        uniform vec3 uSunDirLocal;
        uniform vec3 uCamPosLocal;
        uniform float uPlanetRadius;
        uniform float uPixelRatio;

        varying float vAlpha;
        varying float vBright;
        varying float vShadow;

        void main() {
          float r = aOrbit.x;
          float ang = aOrbit.y + uTime * aMeta.z;
          vec3 pLocal = vec3(cos(ang) * r, aOrbit.z, sin(ang) * r);

          // Analytic Saturn shadow on every 3D ice boulder
          vec3 sunDir = normalize(uSunDirLocal);
          vec3 pEllip = vec3(pLocal.x, pLocal.y / 0.902, pLocal.z);
          vec3 sEllip = normalize(vec3(sunDir.x, sunDir.y / 0.902, sunDir.z));
          float proj = dot(pEllip, sEllip);
          float sh = 1.0;
          if (proj < 0.0) {
            float perp = length(pEllip - sEllip * proj);
            sh = smoothstep(uPlanetRadius * 0.97, uPlanetRadius * 1.03, perp);
          }

          float camDist = length(pLocal - uCamPosLocal);
          float proximity = 1.0 - smoothstep(1.2, 16.0, camDist);

          vec4 mvPosition = modelViewMatrix * vec4(pLocal, 1.0);
          float distEye = max(-mvPosition.z, 0.001);
          gl_PointSize = clamp(aMeta.x * uPixelRatio * (14.0 / (distEye + 2.5)), 1.0, 9.0);
          gl_Position = projectionMatrix * mvPosition;

          vShadow = sh;
          vBright = aMeta.y;
          vAlpha = uFade * (0.28 + 0.72 * proximity);
          #include <logdepthbuf_vertex>
        }
      `,fragmentShader:`
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>
        varying float vAlpha;
        varying float vBright;
        varying float vShadow;

        void main() {
          #include <logdepthbuf_fragment>
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          // Crisp faceted icy boulder silhouette with subtle sunlit specular gleam
          float shape = smoothstep(0.5, 0.16, d);
          float glint = smoothstep(0.28, 0.0, length(uv + vec2(0.1, -0.1)));
          vec3 col = mix(vec3(0.86, 0.80, 0.70), vec3(1.0, 0.97, 0.91), glint * 0.7) * vBright * (0.08 + 0.92 * vShadow);
          float alpha = shape * vAlpha * 0.85;
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `,transparent:!0,depthWrite:!1}),this.saturnBouldersPoints=new dl(c,this.saturnBouldersMat),this.saturnBouldersPoints.name=`SaturnRingIceBoulders`,this.saturnBouldersPoints.frustumCulled=!1,this.saturnBouldersPoints.visible=!1,this.saturnBouldersPoints.raycast=()=>{},e.add(this.saturnBouldersPoints)}addAtmosphereShell(e,t,n,r){let i={uSunDirLocal:{value:new V(1,0,0)},uDayColor:{value:new q(r.dayColor)},uTwilightColor:{value:new q(r.twilightColor)},uIntensity:{value:r.intensity},uRimPower:{value:r.rimPower},uCutawayEnabled:{value:0},uBacklitBoost:{value:r.backlitBoost}},a=new G({uniforms:i,vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec3 vLocalPos;
        varying vec3 vNormalLocal;
        varying vec3 vNormalView;
        varying vec3 vViewDir;

        void main() {
          vLocalPos = position;
          vNormalLocal = normalize(normal);
          vNormalView = normalize(normalMatrix * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mvPosition.xyz);
          gl_Position = projectionMatrix * mvPosition;
          #include <logdepthbuf_vertex>
        }
      `,fragmentShader:`
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>

        uniform vec3 uSunDirLocal;
        uniform vec3 uDayColor;
        uniform vec3 uTwilightColor;
        uniform float uIntensity;
        uniform float uRimPower;
        uniform float uCutawayEnabled;
        uniform float uBacklitBoost;

        varying vec3 vLocalPos;
        varying vec3 vNormalLocal;
        varying vec3 vNormalView;
        varying vec3 vViewDir;

        void main() {
          #include <logdepthbuf_fragment>
          vec3 sp = normalize(vLocalPos);
          if (uCutawayEnabled > 0.5 && sp.x > 0.0 && sp.y > 0.0 && sp.z > 0.0) discard;

          vec3 n = normalize(vNormalLocal);
          vec3 sunDir = normalize(uSunDirLocal);
          float ndotl = dot(n, sunDir);

          // Grazing limb Fresnel scatter
          float ndotv = clamp(dot(normalize(vNormalView), normalize(vViewDir)), 0.0, 1.0);
          float fresnel = pow(1.0 - ndotv, uRimPower);

          // Smooth sunlit day/terminator illumination (zero glowing nightside halo!)
          float dayWeight = smoothstep(-0.26, 0.36, ndotl);
          float twilightBand = exp(-((ndotl + 0.04) / 0.24) * ((ndotl + 0.04) / 0.24));
          // Backlit forward-scatter ring (dramatic on Pluto, Venus & Titan!)
          float backlitRing = smoothstep(-0.42, 0.08, ndotl) * (1.0 - smoothstep(0.08, 0.52, ndotl)) * uBacklitBoost;

          vec3 col = mix(uTwilightColor, uDayColor, smoothstep(-0.14, 0.38, ndotl));
          col = mix(col, uTwilightColor * 1.25, twilightBand * 0.45);

          float alpha = fresnel * (dayWeight * uIntensity + backlitRing * 0.48);
          if (alpha < 0.004) discard;
          gl_FragColor = vec4(col * (0.95 + 0.35 * backlitRing), clamp(alpha, 0.0, 0.85));
        }
      `,transparent:!0,depthWrite:!1,blending:2,side:0}),o=new W(n,a);o.name=`${r.name}AtmosphereHalo`,o.scale.setScalar(t*r.scale),o.raycast=()=>{},e.add(o),this.atmospheres.push({name:r.name,mesh:o,parentMesh:e,radius:t,uniforms:i,skipWhenS2Revealed:r.skipWhenS2Revealed})}addPolarAurora(e,t,n,r,i){let a=new K(t*1.016,48,36),o={uTime:{value:0},uOpacity:{value:0},uColorPrimary:{value:new q(n)},uColorSecondary:{value:new q(r)},uCutawayEnabled:{value:0}},s=new G({uniforms:o,vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec3 vUnitPos;
        void main() {
          vUnitPos = normalize(position);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          #include <logdepthbuf_vertex>
        }
      `,fragmentShader:`
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>

        uniform float uTime;
        uniform float uOpacity;
        uniform vec3 uColorPrimary;
        uniform vec3 uColorSecondary;
        uniform float uCutawayEnabled;
        varying vec3 vUnitPos;

        void main() {
          #include <logdepthbuf_fragment>
          vec3 sp = normalize(vUnitPos);
          if (uCutawayEnabled > 0.5 && sp.x > 0.0 && sp.y > 0.0 && sp.z > 0.0) discard;

          float absY = abs(sp.y);
          // Auroral oval rings around ~70-82 deg magnetic latitude (both poles)
          if (absY < 0.88) discard;
          float lon = atan(sp.z, sp.x);
          // Organic magnetic offset + undulating auroral curtain waves
          float ovalCenter = 0.958 + 0.014 * sin(lon * 2.0 + 0.8) + 0.008 * cos(lon * 3.0 - uTime * 0.45);
          float bandDist = abs(absY - ovalCenter);
          float oval = exp(-(bandDist / 0.019) * (bandDist / 0.019));

          float curtain = 0.48 + 0.52 * sin(lon * 11.0 + uTime * 1.15) * cos(lon * 7.0 - uTime * 0.72);
          float shimmer = 0.70 + 0.30 * sin(lon * 23.0 - uTime * 2.1);
          float intensity = oval * clamp(curtain * shimmer, 0.0, 1.25);

          vec3 col = mix(uColorSecondary, uColorPrimary, clamp(curtain, 0.0, 1.0));
          float alpha = intensity * uOpacity * ${i.toFixed(2)};
          if (alpha < 0.005) discard;
          gl_FragColor = vec4(col * 1.35, clamp(alpha, 0.0, 0.85));
        }
      `,transparent:!0,depthWrite:!1,blending:2,side:0}),c=new W(a,s);c.name=`${e.name||`Giant`}PolarAurora`,c.raycast=()=>{},c.visible=!1,e.add(c),this.auroras.push({name:e.name||(n===3725567?`Jupiter`:`Saturn`),mesh:c,parentMesh:e,radius:t,uniforms:o})}initMoonRealism(e){let t=e.data.name,n=e.data.radius||.1;if(t===`Io`){this.ioMesh=e.mesh,this.ioRadius=n;let t=new K(n*1.005,48,36);this.ioLavaMat=new G({uniforms:{uSunDirLocal:{value:new V(1,0,0)},uTime:{value:0},uCutawayEnabled:{value:0}},vertexShader:`
          #include <common>
          #include <logdepthbuf_pars_vertex>
          varying vec3 vUnitPos;
          void main() {
            vUnitPos = normalize(position);
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mvPosition;
            #include <logdepthbuf_vertex>
          }
        `,fragmentShader:`
          precision highp float;
          #include <common>
          #include <logdepthbuf_pars_fragment>

          uniform vec3 uSunDirLocal;
          uniform float uTime;
          uniform float uCutawayEnabled;
          varying vec3 vUnitPos;

          float hotspot(vec3 p, vec3 center, float rad) {
            float d = acos(clamp(dot(p, normalize(center)), -1.0, 1.0));
            return exp(-((d / rad) * (d / rad)));
          }

          void main() {
            #include <logdepthbuf_fragment>
            vec3 sp = normalize(vUnitPos);
            if (uCutawayEnabled > 0.5 && sp.x > 0.0 && sp.y > 0.0 && sp.z > 0.0) discard;

            // Volcanic lava glow shines dramatically on Io's nightside & terminator!
            float ndotl = dot(sp, normalize(uSunDirLocal));
            float nightMask = smoothstep(0.28, -0.18, ndotl);
            if (nightMask < 0.01) discard;

            float pulse = 0.85 + 0.15 * sin(uTime * 1.6);
            // Major known Ionian volcanic centers (approximate real lat/lon directions)
            float glow = 0.0;
            glow += hotspot(sp, vec3( 0.62,  0.22, -0.75), 0.085) * 1.15; // Loki Patera (largest lava lake!)
            glow += hotspot(sp, vec3(-0.32, -0.32, -0.89), 0.060) * 0.95; // Pele
            glow += hotspot(sp, vec3( 0.44,  0.88, -0.18), 0.055) * 1.00; // Tvashtar Paterae
            glow += hotspot(sp, vec3(-0.88, -0.04,  0.47), 0.050) * 0.85; // Prometheus
            glow += hotspot(sp, vec3(-0.66,  0.38, -0.65), 0.045) * 0.78; // Amirani
            glow += hotspot(sp, vec3( 0.18, -0.46,  0.87), 0.048) * 0.82; // Pillan / Babbar

            glow *= nightMask * pulse;
            if (glow < 0.015) discard;

            vec3 col = mix(vec3(1.0, 0.22, 0.02), vec3(1.0, 0.88, 0.45), clamp(glow * 0.85, 0.0, 1.0));
            gl_FragColor = vec4(col, clamp(glow * 0.92, 0.0, 0.95));
          }
        `,transparent:!0,depthWrite:!1,blending:2}),this.ioLavaMesh=new W(t,this.ioLavaMat),this.ioLavaMesh.name=`IoVolcanicHotspots`,this.ioLavaMesh.raycast=()=>{},this.ioLavaMesh.visible=!1,e.mesh.add(this.ioLavaMesh);let r=ph(19790305),i=[new V(.44,.88,-.18).normalize(),new V(-.32,-.32,-.89).normalize()],a=new Float32Array(1260),o=new Float32Array(1260),s=new q(0x9ec8ff),c=new q(0xffe094),l=new q;for(let e=0;e<420;e++){let t=i[e%i.length],u=Math.abs(t.y)>.85?new V(1,0,0):new V(0,1,0),d=new V().crossVectors(u,t).normalize(),f=new V().crossVectors(t,d).normalize(),p=r(),m=r()*Math.PI*2,h=(.04+.2*p**.75)*n,g=(.01+Math.sin(p*Math.PI*.82)*.17)*n,_=t.clone().multiplyScalar(n+g).addScaledVector(d,Math.cos(m)*h).addScaledVector(f,Math.sin(m)*h);a[e*3]=_.x,a[e*3+1]=_.y,a[e*3+2]=_.z,l.copy(c).lerp(s,p),o[e*3]=l.r,o[e*3+1]=l.g,o[e*3+2]=l.b}let u=new Y;u.setAttribute(`position`,new J(a,3)),u.setAttribute(`aColor`,new J(o,3)),this.ioPlumesMat=this.createPlumePointsMaterial(.45),this.ioPlumesPoints=new dl(u,this.ioPlumesMat),this.ioPlumesPoints.name=`IoVolcanicPlumes`,this.ioPlumesPoints.visible=!1,this.ioPlumesPoints.raycast=()=>{},e.mesh.add(this.ioPlumesPoints)}else if(t===`Enceladus`){this.enceladusMesh=e.mesh,this.enceladusRadius=n;let t=ph(20050714),r=new Float32Array(2700),i=new Float32Array(2700),a=[new V(.14,-.985,.08).normalize(),new V(-.12,-.988,.09).normalize(),new V(.05,-.992,-.11).normalize(),new V(-.08,-.986,-.14).normalize()],o=new q(0xeef8ff),s=new q(8965375),c=new q;for(let e=0;e<900;e++){let l=a[e%a.length],u=t()**1.35,d=n*(.02+u*.92),f=n*(.02+u*.36)*Math.sqrt(t()),p=t()*Math.PI*2,m=l.clone().multiplyScalar(n+d).add(new V(Math.cos(p)*f,0,Math.sin(p)*f));r[e*3]=m.x,r[e*3+1]=m.y,r[e*3+2]=m.z,c.copy(o).lerp(s,u),i[e*3]=c.r,i[e*3+1]=c.g,i[e*3+2]=c.b}let l=new Y;l.setAttribute(`position`,new J(r,3)),l.setAttribute(`aColor`,new J(i,3)),this.enceladusPlumesMat=this.createPlumePointsMaterial(.55),this.enceladusPlumesPoints=new dl(l,this.enceladusPlumesMat),this.enceladusPlumesPoints.name=`EnceladusCryoPlumes`,this.enceladusPlumesPoints.visible=!1,this.enceladusPlumesPoints.raycast=()=>{},e.mesh.add(this.enceladusPlumesPoints)}else if(t===`Triton`){this.tritonMesh=e.mesh,this.tritonRadius=n;let t=new K(n*1.038,40,32);this.tritonHazeMat=new G({uniforms:{uSunDirLocal:{value:new V(1,0,0)},uOpacity:{value:0}},vertexShader:`
          #include <common>
          #include <logdepthbuf_pars_vertex>
          varying vec3 vNormalLocal;
          varying vec3 vNormalView;
          varying vec3 vViewDir;
          void main() {
            vNormalLocal = normalize(normal);
            vNormalView = normalize(normalMatrix * normal);
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            vViewDir = normalize(-mvPosition.xyz);
            gl_Position = projectionMatrix * mvPosition;
            #include <logdepthbuf_vertex>
          }
        `,fragmentShader:`
          precision highp float;
          #include <common>
          #include <logdepthbuf_pars_fragment>
          uniform vec3 uSunDirLocal;
          uniform float uOpacity;
          varying vec3 vNormalLocal;
          varying vec3 vNormalView;
          varying vec3 vViewDir;
          void main() {
            #include <logdepthbuf_fragment>
            float ndotv = clamp(dot(normalize(vNormalView), normalize(vViewDir)), 0.0, 1.0);
            float rim = pow(1.0 - ndotv, 3.8);
            float day = smoothstep(-0.25, 0.35, dot(normalize(vNormalLocal), normalize(uSunDirLocal)));
            float alpha = rim * day * uOpacity * 0.52;
            if (alpha < 0.004) discard;
            gl_FragColor = vec4(0.68, 0.88, 1.0, alpha);
          }
        `,transparent:!0,depthWrite:!1,blending:2}),this.tritonHazeMesh=new W(t,this.tritonHazeMat),this.tritonHazeMesh.name=`TritonNitrogenHaze`,this.tritonHazeMesh.visible=!1,this.tritonHazeMesh.raycast=()=>{},e.mesh.add(this.tritonHazeMesh)}}createPlumePointsMaterial(e){return new G({uniforms:{uFade:{value:0},uTime:{value:0},uPixelRatio:{value:Math.min(typeof window<`u`&&window.devicePixelRatio||1,2)}},vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        attribute vec3 aColor;
        uniform float uTime;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vTwinkle;
        void main() {
          vColor = aColor;
          // Gentle continuous upward cryovolcanic/volcanic drift shimmer
          vec3 p = position * (1.0 + 0.025 * sin(uTime * 1.8 + position.x * 40.0 + position.z * 40.0));
          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          float distEye = max(-mvPosition.z, 0.001);
          gl_PointSize = clamp(uPixelRatio * (5.5 / (distEye + 0.08)), 2.0, 22.0);
          vTwinkle = 0.72 + 0.28 * sin(uTime * 2.4 + position.y * 55.0);
          gl_Position = projectionMatrix * mvPosition;
          #include <logdepthbuf_vertex>
        }
      `,fragmentShader:`
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>
        uniform float uFade;
        varying vec3 vColor;
        varying float vTwinkle;
        void main() {
          #include <logdepthbuf_fragment>
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float soft = pow(1.0 - d * 2.0, 1.8);
          float alpha = soft * uFade * vTwinkle * ${e.toFixed(2)};
          if (alpha < 0.004) discard;
          gl_FragColor = vec4(vColor, alpha);
        }
      `,transparent:!0,depthWrite:!1,blending:2})}update(e){let t=Math.min(e.delta,.1);this.elapsedRealTime+=t,e.camera.getWorldPosition(this.tmpCamWorld),this.sun.getWorldPosition(this.tmpSunWorld),this.updateSun(e.camera),this.updateRingsAndSaturn(e.ambientLight?.intensity??.2),this.updateAtmospheresAndAuroras(),this.updateActiveMoons()}updateSun(e){if(!this.sun.visible){this.sunCoronaPlane&&(this.sunCoronaPlane.visible=!1),this.sunProminencesGroup&&(this.sunProminencesGroup.visible=!1);return}this.sun.getWorldScale(this.tmpWorldScale);let t=Math.max(1e-5,this.sunBaseRadius*this.tmpWorldScale.x),n=this.tmpCamWorld.distanceTo(this.tmpSunWorld)/t,i=U.clamp(1-(n-6.5)/22,0,1);this.sunCloseupFactor=i;let a=this.sun.userData.customUniforms;a&&(a.uRealTime&&(a.uRealTime.value=this.elapsedRealTime),a.uCloseup&&(a.uCloseup.value=i));let o=ct(`sun`);if(this.sunCoronaPlane&&this.sunCoronaMat){let t=n<1800&&r.showPlanets;this.sunCoronaPlane.visible=t,t&&(this.sun.getWorldQuaternion(this.tmpWorldQuat),this.tmpInvQuat.copy(this.tmpWorldQuat).invert(),this.sunCoronaPlane.quaternion.copy(this.tmpInvQuat).multiply(e.quaternion),this.sunCoronaMat.uniforms.uTime.value=this.elapsedRealTime,this.sunCoronaMat.uniforms.uCloseup.value=i,this.sunCoronaMat.uniforms.uCutaway.value=+!!o)}if(this.sunProminencesGroup&&this.sunProminenceMat){let e=U.clamp(1-(n-4)/18,0,1),t=e>.01&&r.showPlanets;if(this.sunProminencesGroup.visible=t,t){this.sunProminenceMat.uniforms.uTime.value=this.elapsedRealTime,this.sunProminenceMat.uniforms.uCloseup.value=e;for(let e of this.sunProminenceEntries)e.mesh.visible=!(o&&e.inCutawayOctant)}}}updateRingsAndSaturn(e){let t=Math.max(.03,e*.18);for(let e of this.ringEntries){if(!e.parentMesh.visible)continue;e.parentMesh.getWorldPosition(this.tmpBodyWorld),e.parentMesh.getWorldQuaternion(this.tmpWorldQuat),e.parentMesh.getWorldScale(this.tmpWorldScale);let n=Math.max(1e-6,this.tmpWorldScale.x);this.tmpInvQuat.copy(this.tmpWorldQuat).invert(),this.tmpVec.copy(this.tmpSunWorld).sub(this.tmpBodyWorld).normalize().applyQuaternion(this.tmpInvQuat),e.uniforms.uSunDirLocal.value.copy(this.tmpVec),this.tmpVec2.copy(this.tmpCamWorld).sub(this.tmpBodyWorld).divideScalar(n).applyQuaternion(this.tmpInvQuat),e.uniforms.uCamPosLocal.value.copy(this.tmpVec2);let i=this.tmpVec2.length()/Math.max(1e-5,e.radius),a=U.clamp(1-(i-3.2)/11,0,1);if(e.uniforms.uCloseup.value=a,e.uniforms.uAmbient.value=t,e.uniforms.uTime.value=this.elapsedRealTime,e.name===`Saturn`){if(this.saturnCloseupFactor=a,this.saturnRingShadowMesh&&this.saturnRingShadowMat){let e=i<160&&r.showPlanets;this.saturnRingShadowMesh.visible=e,e&&(this.saturnRingShadowMat.uniforms.uSunDirLocal.value.copy(this.tmpVec),this.saturnRingShadowMat.uniforms.uCutawayEnabled.value=+!!ct(`saturn`))}if(this.saturnBouldersPoints&&this.saturnBouldersMat){let e=U.clamp(1-(i-2.6)/5.2,0,1),t=e>.01&&r.showPlanets;this.saturnBouldersPoints.visible=t,t&&(this.saturnBouldersMat.uniforms.uTime.value=this.elapsedRealTime,this.saturnBouldersMat.uniforms.uFade.value=e,this.saturnBouldersMat.uniforms.uSunDirLocal.value.copy(this.tmpVec),this.saturnBouldersMat.uniforms.uCamPosLocal.value.copy(this.tmpVec2))}}}}updateAtmospheresAndAuroras(){for(let e of this.atmospheres){if(!e.parentMesh.visible||!r.showPlanets||e.skipWhenS2Revealed&&e.parentMesh.userData.s2Globe?.getStatus().revealed){e.mesh.visible=!1;continue}e.parentMesh.getWorldPosition(this.tmpBodyWorld),e.parentMesh.getWorldScale(this.tmpWorldScale);let t=Math.max(1e-6,e.radius*this.tmpWorldScale.x),n=this.tmpCamWorld.distanceTo(this.tmpBodyWorld)/t<160;e.mesh.visible=n,n&&(e.parentMesh.getWorldQuaternion(this.tmpWorldQuat),this.tmpInvQuat.copy(this.tmpWorldQuat).invert(),this.tmpVec.copy(this.tmpSunWorld).sub(this.tmpBodyWorld).normalize().applyQuaternion(this.tmpInvQuat),e.uniforms.uSunDirLocal.value.copy(this.tmpVec),e.uniforms.uCutawayEnabled.value=+!!ct(e.name))}for(let e of this.auroras){if(!e.parentMesh.visible||!r.showPlanets){e.mesh.visible=!1;continue}e.parentMesh.getWorldPosition(this.tmpBodyWorld),e.parentMesh.getWorldScale(this.tmpWorldScale);let t=Math.max(1e-6,e.radius*this.tmpWorldScale.x),n=this.tmpCamWorld.distanceTo(this.tmpBodyWorld)/t,i=U.clamp(1-(n-4)/14,0,1);e.mesh.visible=i>.01,e.mesh.visible&&(e.uniforms.uTime.value=this.elapsedRealTime,e.uniforms.uOpacity.value=i,e.uniforms.uCutawayEnabled.value=+!!ct(e.name))}}updateActiveMoons(){if(this.activeMoonEffects.length=0,this.ioMesh&&this.ioMesh.visible&&r.showPlanets){this.ioMesh.getWorldPosition(this.tmpBodyWorld),this.ioMesh.getWorldScale(this.tmpWorldScale);let e=Math.max(1e-6,this.ioRadius*this.tmpWorldScale.x),t=this.tmpCamWorld.distanceTo(this.tmpBodyWorld)/e,n=U.clamp(1-(t-3.5)/16,0,1),r=n>.01;this.ioLavaMesh&&this.ioLavaMat&&(this.ioLavaMesh.visible=r,r&&(this.ioMesh.getWorldQuaternion(this.tmpWorldQuat),this.tmpInvQuat.copy(this.tmpWorldQuat).invert(),this.tmpVec.copy(this.tmpSunWorld).sub(this.tmpBodyWorld).normalize().applyQuaternion(this.tmpInvQuat),this.ioLavaMat.uniforms.uSunDirLocal.value.copy(this.tmpVec),this.ioLavaMat.uniforms.uTime.value=this.elapsedRealTime,this.ioLavaMat.uniforms.uCutawayEnabled.value=+!!ct(`io`))),this.ioPlumesPoints&&this.ioPlumesMat&&(this.ioPlumesPoints.visible=r,r&&(this.ioPlumesMat.uniforms.uFade.value=n,this.ioPlumesMat.uniforms.uTime.value=this.elapsedRealTime)),r&&this.activeMoonEffects.push(`Io`)}else this.ioLavaMesh&&(this.ioLavaMesh.visible=!1),this.ioPlumesPoints&&(this.ioPlumesPoints.visible=!1);if(this.enceladusMesh&&this.enceladusMesh.visible&&r.showPlanets){this.enceladusMesh.getWorldPosition(this.tmpBodyWorld),this.enceladusMesh.getWorldScale(this.tmpWorldScale);let e=Math.max(1e-6,this.enceladusRadius*this.tmpWorldScale.x),t=this.tmpCamWorld.distanceTo(this.tmpBodyWorld)/e,n=U.clamp(1-(t-4)/34,0,1),r=n>.01;this.enceladusPlumesPoints&&this.enceladusPlumesMat&&(this.enceladusPlumesPoints.visible=r,r&&(this.enceladusPlumesMat.uniforms.uFade.value=n,this.enceladusPlumesMat.uniforms.uTime.value=this.elapsedRealTime,this.activeMoonEffects.push(`Enceladus`)))}else this.enceladusPlumesPoints&&(this.enceladusPlumesPoints.visible=!1);if(this.tritonMesh&&this.tritonMesh.visible&&r.showPlanets){this.tritonMesh.getWorldPosition(this.tmpBodyWorld),this.tritonMesh.getWorldScale(this.tmpWorldScale);let e=Math.max(1e-6,this.tritonRadius*this.tmpWorldScale.x),t=this.tmpCamWorld.distanceTo(this.tmpBodyWorld)/e,n=U.clamp(1-(t-4)/18,0,1),r=n>.01;this.tritonHazeMesh&&this.tritonHazeMat&&(this.tritonHazeMesh.visible=r,r&&(this.tritonMesh.getWorldQuaternion(this.tmpWorldQuat),this.tmpInvQuat.copy(this.tmpWorldQuat).invert(),this.tmpVec.copy(this.tmpSunWorld).sub(this.tmpBodyWorld).normalize().applyQuaternion(this.tmpInvQuat),this.tritonHazeMat.uniforms.uSunDirLocal.value.copy(this.tmpVec),this.tritonHazeMat.uniforms.uOpacity.value=n,this.activeMoonEffects.push(`Triton`)))}else this.tritonHazeMesh&&(this.tritonHazeMesh.visible=!1)}getTelemetry(){return{sunCloseupFactor:Number(this.sunCloseupFactor.toFixed(3)),sunFlaresVisible:!!this.sunProminencesGroup?.visible,sunCoronaVisible:!!this.sunCoronaPlane?.visible,saturnCloseupFactor:Number(this.saturnCloseupFactor.toFixed(3)),saturnRingBouldersVisible:!!this.saturnBouldersPoints?.visible,activeRingUniformCount:this.ringEntries.length,activeAtmospheres:this.atmospheres.filter(e=>e.mesh.visible).map(e=>e.name),activeAuroras:this.auroras.filter(e=>e.mesh.visible).map(e=>e.name),activeMoonEffects:[...this.activeMoonEffects]}}dispose(){this.sunCoronaPlane?.geometry.dispose(),this.sunCoronaMat?.dispose(),this.sunCoronaPlane?.parent?.remove(this.sunCoronaPlane);for(let e of this.sunProminenceEntries)e.mesh.geometry.dispose();this.sunProminenceMat?.dispose(),this.sunProminencesGroup?.parent?.remove(this.sunProminencesGroup),this.saturnRingShadowMesh?.geometry.dispose(),this.saturnRingShadowMat?.dispose(),this.saturnRingShadowMesh?.parent?.remove(this.saturnRingShadowMesh),this.saturnBouldersPoints?.geometry.dispose(),this.saturnBouldersMat?.dispose(),this.saturnBouldersPoints?.parent?.remove(this.saturnBouldersPoints);for(let e of this.atmospheres)e.mesh.material.dispose(),e.mesh.parent?.remove(e.mesh);for(let e of this.auroras)e.mesh.geometry.dispose(),e.mesh.material.dispose(),e.mesh.parent?.remove(e.mesh);this.ioLavaMesh?.geometry.dispose(),this.ioLavaMat?.dispose(),this.ioLavaMesh?.parent?.remove(this.ioLavaMesh),this.ioPlumesPoints?.geometry.dispose(),this.ioPlumesMat?.dispose(),this.ioPlumesPoints?.parent?.remove(this.ioPlumesPoints),this.enceladusPlumesPoints?.geometry.dispose(),this.enceladusPlumesMat?.dispose(),this.enceladusPlumesPoints?.parent?.remove(this.enceladusPlumesPoints),this.tritonHazeMesh?.geometry.dispose(),this.tritonHazeMat?.dispose(),this.tritonHazeMesh?.parent?.remove(this.tritonHazeMesh)}},hh=.0002959122082855911,gh=Math.PI/180,_h={itokawa:{fullname:`25143 Itokawa`,kind:`an`,orbitClass:`Apollo NEO (Rubble-Pile Peanut)`,epochJd:2460600.5,elements:{a:1.3241,q:.953,e:.2802,i:1.621,om:69.08,w:162.82,ma:215.4,per:556.38}},eros:{fullname:`433 Eros`,kind:`an`,orbitClass:`Amor NEO (NEAR Shoemaker)`,epochJd:2460600.5,elements:{a:1.4581,q:1.133,e:.2229,i:10.828,om:304.29,w:178.89,ma:124.7,per:643.22}},didymos:{fullname:`65803 Didymos & Dimorphos`,kind:`an`,orbitClass:`Apollo Binary NEO (DART / Hera)`,epochJd:2460600.5,elements:{a:1.6442,q:1.013,e:.3838,i:3.408,om:73.19,w:319.32,ma:310.2,per:770.1}},ida:{fullname:`243 Ida & Dactyl`,kind:`a`,orbitClass:`Main-Belt Binary Asteroid (Galileo)`,epochJd:2460600.5,elements:{a:2.8615,q:2.741,e:.0422,i:1.132,om:324.02,w:110.48,ma:48.2,per:1768.2}},hale_bopp:{fullname:`C/1995 O1 (Hale-Bopp)`,kind:`c`,orbitClass:`Long-Period Great Comet`,epochJd:2450539.5,elements:{a:186,q:.914,e:.995086,i:89.43,om:282.47,w:130.59,ma:0,per:926e3}},neowise:{fullname:`C/2020 F3 (NEOWISE)`,kind:`c`,orbitClass:`Long-Period Comet`,epochJd:2459033.6,elements:{a:358,q:.2947,e:.99918,i:128.94,om:61.01,w:37.28,ma:0,per:247e4}},sl9:{fullname:`D/1993 F2 (Shoemaker-Levy 9)`,kind:`c`,orbitClass:`Historic Jupiter-Impacting Comet (1994)`,epochJd:2449550.5,elements:{a:5.38,q:4.91,e:.087,i:6,om:220.6,w:354.9,ma:12,per:4558}}},eg=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  attribute vec4 aOrb1;   // (aScene, e, nRadPerDay, M_j2000)
  attribute vec3 aBasisP; // perifocal P vector in White Rabbit scene frame
  attribute vec3 aBasisQ; // perifocal Q * sqrt(1 - e^2) in scene frame
  attribute vec3 aColor;
  uniform float uDaysSinceJ2000;
  uniform float uPointSize;
  varying vec3 vColor;

  void main() {
    vColor = aColor;
    float aScene = aOrb1.x;
    float e = aOrb1.y;
    float n = aOrb1.z;
    float m0 = aOrb1.w;

    float M = mod(m0 + n * uDaysSinceJ2000, 6.28318530718);
    if (M > 3.14159265359) M -= 6.28318530718;

    // 5-iteration Newton-Raphson Kepler solver directly on the GPU (0 ms CPU per frame!)
    float E = M + e * sin(M);
    for (int iter = 0; iter < 5; iter++) {
      float f = E - e * sin(E) - M;
      float df = max(1.0 - e * cos(E), 1e-4);
      E -= f / df;
    }

    vec3 scenePos = aScene * ((cos(E) - e) * aBasisP + sin(E) * aBasisQ);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(scenePos, 1.0);
    gl_PointSize = uPointSize;
    #include <logdepthbuf_vertex>
  }
`,tg=`
  #include <common>
  #include <logdepthbuf_pars_fragment>
  uniform float uOpacity;
  varying vec3 vColor;
  void main() {
    #include <logdepthbuf_fragment>
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;
    float soft = 1.0 - r2 * 0.65;
    gl_FragColor = vec4(vColor, uOpacity * soft);
  }
`,ng=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  varying float vEdge;
  void main() {
    vUv = uv;
    // Soft radial edge falloff from cylinder/cone normal
    vec3 vNorm = normalize(normalMatrix * normal);
    vec3 vView = normalize(-(modelViewMatrix * vec4(position, 1.0)).xyz);
    vEdge = pow(abs(dot(vNorm, vView)), 1.35);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    #include <logdepthbuf_vertex>
  }
`,rg=`
  #include <logdepthbuf_pars_fragment>
  uniform vec3 uColorHead;
  uniform vec3 uColorTail;
  uniform float uOpacity;
  varying vec2 vUv;
  varying float vEdge;
  void main() {
    #include <logdepthbuf_fragment>
    // vUv.y = 1 near nucleus, 0 at far tail tip
    float along = pow(clamp(vUv.y, 0.0, 1.0), 1.65);
    float headSoft = smoothstep(1.0, 0.92, vUv.y);
    vec3 col = mix(uColorTail, uColorHead, clamp(vUv.y * 1.15, 0.0, 1.0));
    float a = along * headSoft * vEdge * uOpacity;
    if (a < 0.005) discard;
    gl_FragColor = vec4(col, a);
  }
`;function ig(e){return e.getTime()/864e5+2440587.5}function ag(e,t,n,r,i,a,o,s,c,l){let u=s-o,d=n*gh,f=r*gh,p=i*gh,m=0,h=0;if(t<.9999&&e>0){let n=Math.sqrt(hh/(e*e*e)),r=a*gh+n*u;(r=(r%(2*Math.PI)+2*Math.PI)%(2*Math.PI))>Math.PI&&(r-=2*Math.PI);let i=r+t*Math.sin(r);for(let e=0;e<8;e++){let e=i-t*Math.sin(i)-r,n=1-t*Math.cos(i),a=e/Math.max(n,1e-6);if(i-=a,Math.abs(a)<1e-6)break}m=e*(Math.cos(i)-t),h=e*Math.sqrt(Math.max(0,1-t*t))*Math.sin(i)}else if(t>1.0001&&e<0){let n=-e,r=Math.sqrt(hh/(n*n*n)),i=l===void 0?a*gh+r*u:r*(s-l);if(Math.abs(i)>1e5)return!1;let o=Math.asinh(i/t);for(let e=0;e<8;e++){let e=Math.sinh(o),n=Math.cosh(o),r=t*e-o-i,a=t*n-1,s=r/Math.max(Math.abs(a),1e-6);if(o-=s,Math.abs(s)<1e-6)break}m=n*(t-Math.cosh(o)),h=n*Math.sqrt(t*t-1)*Math.sinh(o)}else return!1;let g=Math.cos(f),_=Math.sin(f),v=Math.cos(p),y=Math.sin(p),b=Math.cos(d),x=Math.sin(d),S=g*v-_*y*b,C=_*v+g*y*b,w=y*x,T=-g*y-_*v*b,E=-_*y+g*v*b,D=v*x,O=S*m+T*h,k=C*m+E*h,ee=w*m+D*h;return c.set(O*50,ee*50,-k*50),Number.isFinite(c.x)&&Number.isFinite(c.y)&&Number.isFinite(c.z)}function og(e,t=.16){let n=e.toLowerCase(),r=new cc(t,4),i=r.attributes.position;for(let e=0;e<i.count;e++){let r=i.getX(e)/t,a=i.getY(e)/t,o=i.getZ(e)/t,s=r,c=a,l=o;if(n.includes(`67p`)||n.includes(`churyumov`)){let e=r>.18,t=1-.68*Math.exp(-(((r-.18)/.22)**2)),n=e?.72:1.05,i=e?.28*Math.min(1,(r-.18)/.4):0,u=1+.09*Math.sin(r*7.5+a*6.2)*Math.cos(o*5.8)+.05*Math.cos(r*13-a*11);s=r*1.48,c=(a*.82*n*t+i)*u,l=o*.78*n*t*u}else if(n.includes(`bennu`)||n.includes(`ryugu`)||n.includes(`didymos`)){let e=1+.22*Math.exp(-((a/.26)**2)),t=1-.14*a*a,n=1+.06*Math.sin(r*11+o*9)*Math.cos(a*10)+.035*Math.sin(r*19-a*17);s=r*e*n,c=a*.88*t*n,l=o*e*n}else if(n.includes(`itokawa`)||n.includes(`eros`)||n.includes(`ida`)){let e=n.includes(`eros`)?.22*(r*r-.3):.08*r*r,t=n.includes(`itokawa`)?1-.34*Math.exp(-(((r-.25)/.24)**2)):1-.18*Math.exp(-((r/.32)**2)),i=1+.08*Math.sin(r*8+a*7)*Math.cos(o*6);s=r*1.75,c=(a*.62*t+e)*i,l=o*.56*t*i}else if(n.includes(`oumuamua`)||n.includes(`1i`)){let e=1+.05*Math.sin(r*10+o*6);s=r*2.6,c=a*.38*e,l=o*.44*e}else if(n.includes(`psyche`)){let e=Math.hypot(r-.4,a-.3,o-.5),t=Math.hypot(r+.5,a+.2,o+.4),n=1-.18*Math.exp(-e*e*6)-.14*Math.exp(-t*t*7),i=1+.06*Math.sin(r*7)*Math.cos(a*8+o*6);s=r*1.24*n*i,c=a*.92*n*i,l=o*1.06*n*i}else{let e=1+.12*Math.sin(r*5.2+a*4.3)*Math.cos(o*4.8)+.05*Math.cos(r*11.4-o*9.7);s=r*1.18*e,c=a*.88*e,l=o*.96*e}i.setXYZ(e,s*t,c*t,l*t)}return r.computeVertexNormals(),r}var sg=null;function cg(){if(sg)return sg;let e=document.createElement(`canvas`);e.width=64,e.height=64;let t=e.getContext(`2d`);if(t){let e=t.createRadialGradient(32,32,2,32,32,30);e.addColorStop(0,`rgba(220, 250, 255, 0.95)`),e.addColorStop(.35,`rgba(130, 225, 255, 0.45)`),e.addColorStop(1,`rgba(60, 140, 255, 0.0)`),t.fillStyle=e,t.fillRect(0,0,64,64)}return sg=new nl(e)}function lg(e){let t=new H;t.name=`CometDualTail`;let n=new el(e*2.2,e*28,18,1,!0);n.translate(0,-e*14,0),n.rotateX(Math.PI/2);let r=new G({vertexShader:ng,fragmentShader:rg,uniforms:{uColorHead:{value:new q(0x9beeff)},uColorTail:{value:new q(2651391)},uOpacity:{value:.65}},transparent:!0,depthWrite:!1,side:2,blending:2}),i=new W(n,r);i.frustumCulled=!1,t.add(i);let a=new el(e*4.4,e*20,18,1,!0);a.translate(0,-e*10,0),a.rotateX(Math.PI/2);let o=new G({vertexShader:ng,fragmentShader:rg,uniforms:{uColorHead:{value:new q(0xfff4d4)},uColorTail:{value:new q(0xffb85c)},uOpacity:{value:.48}},transparent:!0,depthWrite:!1,side:2,blending:2}),s=new W(a,o);s.rotation.y=.22,s.frustumCulled=!1,t.add(s);let c=document.createElement(`canvas`);c.width=64,c.height=64;let l=c.getContext(`2d`);if(l){let e=l.createRadialGradient(32,32,2,32,32,30);e.addColorStop(0,`rgba(220, 250, 255, 0.95)`),e.addColorStop(.35,`rgba(130, 225, 255, 0.45)`),e.addColorStop(1,`rgba(60, 140, 255, 0.0)`),l.fillStyle=e,l.fillRect(0,0,64,64)}let u=new nl(c),d=new tl({map:u,transparent:!0,depthWrite:!1,blending:2,opacity:.85}),f=new ou(d);return f.scale.setScalar(e*7.5),t.add(f),{group:t,ionMat:r,dustMat:o,comaMat:d}}var ug=[{id:`churyumov_gerasimenko`,fullname:`67P/Churyumov-Gerasimenko`,wikiName:`67P/Churyumov–Gerasimenko`,kind:`comet`,badge:`Comet`,orbitClass:`Jupiter-family Comet (Rosetta / Philae)`,aliases:[`67p`,`churyumov`,`gerasimenko`,`rosetta`,`philae`,`comet`],summary:`Bilobed Jupiter-family comet explored in 2014–2016 by ESA Rosetta and lander Philae.`},{id:`halley`,fullname:`1P/Halley`,wikiName:`Halley's Comet`,kind:`comet`,badge:`Comet`,orbitClass:`Halley-type Periodic Comet (75–76 yr)`,aliases:[`1p`,`halley`,`halleys comet`,`comet`],summary:`The most famous short-period comet, returning to the inner Solar System every ~76 years.`},{id:`hale_bopp`,fullname:`C/1995 O1 (Hale-Bopp)`,wikiName:`Comet Hale–Bopp`,kind:`comet`,badge:`Great Comet`,orbitClass:`Long-Period Great Comet (1997)`,aliases:[`hale-bopp`,`hale bopp`,`c/1995 o1`,`comet`],summary:`One of the brightest and largest comets of the 20th century, visible to the naked eye for 18 months.`},{id:`neowise`,fullname:`C/2020 F3 (NEOWISE)`,wikiName:`Comet NEOWISE`,kind:`comet`,badge:`Comet`,orbitClass:`Long-Period Comet (2020)`,aliases:[`neowise`,`c/2020 f3`,`comet`],summary:`Spectacular naked-eye comet of July 2020 with twin blue ion and golden dust tails.`},{id:`tsuchinshan_atlas`,fullname:`C/2023 A3 (Tsuchinshan-ATLAS)`,wikiName:`C/2023 A3 (Tsuchinshan–ATLAS)`,kind:`comet`,badge:`Comet`,orbitClass:`Oort Cloud Comet (2024)`,aliases:[`tsuchinshan`,`atlas`,`c/2023 a3`,`comet`],summary:`Bright Oort Cloud comet that reached perihelion in September 2024 with a sweeping dust tail.`},{id:`sl9`,fullname:`D/1993 F2 (Shoemaker-Levy 9)`,wikiName:`Comet Shoemaker–Levy 9`,kind:`comet`,badge:`Comet Train`,orbitClass:`Tidal Fragment Train (1994 Jupiter Impact)`,aliases:[`shoemaker`,`levy`,`sl9`,`d/1993 f2`,`comet`],summary:`Comet torn by Jupiter’s gravity into a pearl-necklace chain of fragments that impacted Jupiter in July 1994.`},{id:`bennu`,fullname:`101955 Bennu`,wikiName:`101955 Bennu`,kind:`asteroid`,badge:`NEO Asteroid`,orbitClass:`Apollo Carbonaceous NEO (OSIRIS-REx)`,aliases:[`bennu`,`101955`,`osiris-rex`,`asteroid`],summary:`Diamond-shaped carbonaceous rubble-pile asteroid sampled by NASA’s OSIRIS-REx mission.`},{id:`ryugu`,fullname:`162173 Ryugu`,wikiName:`162173 Ryugu`,kind:`asteroid`,badge:`NEO Asteroid`,orbitClass:`Apollo Carbonaceous NEO (Hayabusa2)`,aliases:[`ryugu`,`162173`,`hayabusa2`,`asteroid`],summary:`Spinning-top carbonaceous asteroid explored and sampled by JAXA’s Hayabusa2 mission.`},{id:`psyche`,fullname:`16 Psyche`,wikiName:`16 Psyche`,kind:`asteroid`,badge:`Metallic Asteroid`,orbitClass:`M-Type Main-Belt Asteroid (NASA Psyche)`,aliases:[`psyche`,`16 psyche`,`asteroid`],summary:`Massive nickel-iron M-type asteroid—possibly the exposed core of a protoplanet—targeted by NASA’s Psyche probe.`},{id:`didymos`,fullname:`65803 Didymos & Dimorphos`,wikiName:`65803 Didymos`,kind:`binary`,badge:`Binary Asteroid`,orbitClass:`Apollo Binary NEO (NASA DART / ESA Hera)`,aliases:[`didymos`,`dimorphos`,`65803`,`dart`,`hera`,`asteroid`],summary:`Binary near-Earth asteroid whose moonlet Dimorphos was deflected by NASA’s DART kinetic impactor in 2022.`},{id:`ida`,fullname:`243 Ida & Dactyl`,wikiName:`243 Ida`,kind:`binary`,badge:`Binary Asteroid`,orbitClass:`Koronis Main-Belt Binary (Galileo)`,aliases:[`ida`,`dactyl`,`243 ida`,`asteroid`],summary:`First asteroid discovered to have a natural moon (Dactyl), imaged during Galileo’s 1993 flyby.`},{id:`itokawa`,fullname:`25143 Itokawa`,wikiName:`25143 Itokawa`,kind:`asteroid`,badge:`NEO Asteroid`,orbitClass:`Apollo Rubble-Pile NEO (Hayabusa)`,aliases:[`itokawa`,`25143`,`hayabusa`,`asteroid`],summary:`Peanut-shaped rubble-pile asteroid and first asteroid ever sampled by JAXA’s Hayabusa spacecraft.`},{id:`eros`,fullname:`433 Eros`,wikiName:`433 Eros`,kind:`asteroid`,badge:`NEO Asteroid`,orbitClass:`Amor S-Type NEO (NEAR Shoemaker)`,aliases:[`eros`,`433 eros`,`near`,`asteroid`],summary:`Elongated 34-km near-Earth asteroid orbited and landed upon by NASA’s NEAR Shoemaker spacecraft.`},{id:`apophis`,fullname:`99942 Apophis`,wikiName:`99942 Apophis`,kind:`asteroid`,badge:`NEO Asteroid`,orbitClass:`Aten Potentially Hazardous NEO (2029 Flyby)`,aliases:[`apophis`,`99942`,`osiris-apex`,`asteroid`],summary:`370-meter asteroid that will pass just 31,600 km from Earth on April 13, 2029, inside geosynchronous orbit.`},{id:`oumuamua`,fullname:`1I/ʻOumuamua`,wikiName:`ʻOumuamua`,kind:`interstellar`,badge:`Interstellar`,orbitClass:`Hyperbolic Interstellar Visitor (2017)`,aliases:[`oumuamua`,`1i`,`interstellar`,`a/2017 u1`],summary:`The first known interstellar object detected passing through our Solar System in October 2017.`},{id:`borisov`,fullname:`2I/Borisov`,wikiName:`2I/Borisov`,kind:`interstellar`,badge:`Interstellar Comet`,orbitClass:`Hyperbolic Interstellar Comet (2019)`,aliases:[`borisov`,`2i`,`c/2019 q4`,`interstellar`,`comet`],summary:`The first observed rogue interstellar comet, originating from another star system.`}],dg=null;async function fg(e,t,n){let r=dg;return r?r.focusIconicById(e,t,n):!1}var pg=class{group;loaded=!1;loading=!1;loadPromise=null;swarmMat=null;swarmPoints=null;iconicBodies=[];iconicMeshes=new Map;cometTails=new Map;binaryMoonlets=new Map;iconicGroup;lastPropagatedJd=NaN;tmpPos=new V;tmpAntiSun=new V;tmpLookTarget=new V;constructor(e){dg=this,this.group=new H,this.group.name=`SmallBodiesGroup`,this.group.visible=r.showSmallBodies,e.add(this.group),this.iconicGroup=new H,this.iconicGroup.name=`IconicSmallBodiesGroup`,this.group.add(this.iconicGroup)}getIconicBodies(){let e=[];for(let t of this.iconicBodies){let n=this.iconicMeshes.get(t.id);n&&e.push({info:t,mesh:n})}return e}async focusIconicById(e,t,n){this.setVisible(!0),window.dispatchEvent(new CustomEvent(`whiterabbit:display-sync`)),this.loaded||await this.load(),this.lastPropagatedJd=NaN,this.update(r.date);let i=this.iconicMeshes.get(e),a=this.iconicBodies.find(t=>t.id===e);if(!i||!a)return!1;let o=a.kind.startsWith(`c`)||a.orbitClass.toLowerCase().includes(`comet`),s=e.toLowerCase()===`sl9`,c={mesh:i,data:{name:a.fullname,radius:s?.72:o?.42:.24,isExoplanet:!0},type:`planet`};return it(c,t,n,.34),!0}setVisible(e){r.showSmallBodies=e,this.group.visible=e,e&&!this.loaded&&!this.loading&&this.load()}load(){return this.loaded?Promise.resolve():(this.loadPromise||=(this.loading=!0,(async()=>{try{let e=await fetch(`/assets/data/small_bodies.json`);if(!e.ok)throw Error(`HTTP ${e.status}`);let t=await e.json();this.buildSwarm(t),this.buildIconic(t),this.loaded=!0,this.lastPropagatedJd=NaN,this.update(r.date)}catch(e){console.warn(`[SmallBodies] Failed to load small_bodies.json:`,e)}finally{this.loading=!1,this.loadPromise=null}})()),this.loadPromise)}buildSwarm(e){let t=[{list:e.mainBelt??[],color:[.68,.64,.56]},{list:e.jupiterTrojans??[],color:[.85,.68,.42]},{list:e.neos??[],color:[.42,.86,.96]}],n=t.reduce((e,t)=>e+t.list.length,0),i=2451545,a=Math.PI*2,o=new Float32Array(n*3),s=new Float32Array(n*4),c=new Float32Array(n*3),l=new Float32Array(n*3),u=new Float32Array(n*3),d=0;for(let e of t)for(let t=0;t<e.list.length;t++){let n=e.list[t],r=Math.max(.05,n[0]),o=Math.max(0,Math.min(.98,n[1])),f=n[2]*gh,p=n[3]*gh,m=n[4]*gh,h=n[5]*gh,g=n[6],_=Math.sqrt(hh/(r*r*r)),v=(h+_*(i-g))%a;v<0&&(v+=a);let y=Math.cos(p),b=Math.sin(p),x=Math.cos(m),S=Math.sin(m),C=Math.cos(f),w=Math.sin(f),T=y*x-b*S*C,E=b*x+y*S*C,D=S*w,O=Math.sqrt(Math.max(0,1-o*o)),k=(-y*S-b*x*C)*O,ee=(-b*S+y*x*C)*O,A=x*w*O,j=d*4;s[j]=r*50,s[j+1]=o,s[j+2]=_,s[j+3]=v;let M=d*3;c[M]=T,c[M+1]=D,c[M+2]=-E,l[M]=k,l[M+1]=A,l[M+2]=-ee;let N=n[7]??14,te=Math.max(.45,Math.min(1.15,1.35-(N-6)*.06));u[M]=e.color[0]*te,u[M+1]=e.color[1]*te,u[M+2]=e.color[2]*te,d++}let f=new Y;f.setAttribute(`position`,new J(o,3)),f.setAttribute(`aOrb1`,new J(s,4)),f.setAttribute(`aBasisP`,new J(c,3)),f.setAttribute(`aBasisQ`,new J(l,3)),f.setAttribute(`aColor`,new J(u,3));let p=typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1;this.swarmMat=new G({vertexShader:eg,fragmentShader:tg,uniforms:{uDaysSinceJ2000:{value:ig(r.date)-i},uPointSize:{value:2.1*p},uOpacity:{value:.78}},transparent:!0,depthWrite:!1,blending:2}),this.swarmPoints=new dl(f,this.swarmMat),this.swarmPoints.frustumCulled=!1,this.group.add(this.swarmPoints)}buildIconic(e){let t={...e.iconic??{},..._h},n=Object.entries(t);for(let[e,t]of n){let n={id:e,...t};this.iconicBodies.push(n);let r=e.toLowerCase(),i=n.kind.startsWith(`c`)||n.orbitClass.toLowerCase().includes(`comet`),a=n.elements.e>1,o=r.includes(`psyche`),s=r.includes(`bennu`)||r.includes(`ryugu`)||r.includes(`67p`),c=a?0xff70d9:i?6482175:0xffc65c,l=o?0xb8bcc4:s?6315354:r.includes(`oumuamua`)?0xb85842:i?0xaad4e6:0xb9a890,u=i?.16:.17,d=og(e,u);d.userData.preserveCustomShape=!0;let f=new sl({color:l,roughness:o?.36:.92,metalness:o?.68:.05,emissive:i?1720148:1315086,emissiveIntensity:i?.45:.22}),p=new W(d,f);if(p.name=`SmallBody_${e}`,p.userData={smallBody:n},this.iconicGroup.add(p),this.iconicMeshes.set(e,p),r===`didymos`||r===`ida`){let t=r===`didymos`?u*.28:u*.18,n=og(`${e}_moon`,t),i=new W(n,new sl({color:0xcfc2ae,roughness:.92,metalness:.04,emissive:1709584,emissiveIntensity:.25}));i.name=r===`didymos`?`Dimorphos`:`Dactyl`,this.iconicGroup.add(i),this.binaryMoonlets.set(e,{mesh:i,orbitRadius:r===`didymos`?u*3.4:u*4.8,periodDays:r===`didymos`?.4967:1.54})}if(r===`sl9`){let e=new K(u*.48,12,10),t=new ol({color:0xe6f8ff}),n=cg(),r=new tl({map:n,color:8120063,transparent:!0,opacity:.78,depthWrite:!1,blending:2});for(let n=-5;n<=5;n++){if(n===0)continue;let i=1-Math.abs(n)*.08,a=n*u*2.15,o=n*u*.22,s=n*u*.52+n*n*u*.04,c=new W(e,t);c.scale.setScalar(i),c.position.set(a,o,s),p.add(c);let l=new ou(r);l.scale.setScalar(u*3.8*i),l.position.set(a,o,s),p.add(l)}}if(i){let t=lg(u);this.iconicGroup.add(t.group),this.cometTails.set(e,t)}let m=[],h=n.elements;if(h.e<.9999&&h.a>0){let e=h.per??365.25*h.a**1.5,t=h.e>.9?240:160;for(let r=0;r<=t;r++){let i=n.epochJd+r/t*e,a=new V;ag(h.a,h.e,h.i,h.om,h.w,h.ma,n.epochJd,i,a)&&m.push(a)}}else if(h.e>1.0001&&h.a<0){let e=h.tp??n.epochJd;for(let t=-70;t<=70;t++){let r=e+t*35,i=new V;ag(h.a,h.e,h.i,h.om,h.w,h.ma,n.epochJd,r,i,e)&&m.push(i)}}if(m.length>2){let e=new Y().setFromPoints(m),t=new gc({color:c,transparent:!0,opacity:a?.55:.34,depthWrite:!1}),n=new sc(e,t);n.frustumCulled=!1,this.iconicGroup.add(n)}}}update(e){if(!this.group.visible)return;if(!this.loaded){this.loading||this.load();return}let t=ig(e);if(this.swarmMat&&(this.swarmMat.uniforms.uDaysSinceJ2000.value=t-2451545),!(Number.isFinite(this.lastPropagatedJd)&&Math.abs(t-this.lastPropagatedJd)<.02)){this.lastPropagatedJd=t;for(let e of this.iconicBodies){let n=this.iconicMeshes.get(e.id);if(!n)continue;let r=e.elements;if(ag(r.a,r.e,r.i,r.om,r.w,r.ma,e.epochJd,t,this.tmpPos,r.tp)){n.position.copy(this.tmpPos),n.rotation.y=t*3.1%(Math.PI*2),n.rotation.x=t*.7%(Math.PI*2);let r=this.binaryMoonlets.get(e.id);if(r){let n=(t-e.epochJd)/r.periodDays*Math.PI*2;r.mesh.position.set(this.tmpPos.x+Math.cos(n)*r.orbitRadius,this.tmpPos.y+Math.sin(n*.5)*r.orbitRadius*.12,this.tmpPos.z+Math.sin(n)*r.orbitRadius),r.mesh.rotation.y=-n}let i=this.cometTails.get(e.id);if(i){let e=this.tmpPos.length(),t=Math.max(.15,e/50),n=Math.max(.15,Math.min(2.8,3.2/t**1.15));i.group.position.copy(this.tmpPos),e>1e-4&&(this.tmpAntiSun.copy(this.tmpPos).divideScalar(e),this.tmpLookTarget.copy(this.tmpPos).add(this.tmpAntiSun),i.group.lookAt(this.tmpLookTarget)),i.group.scale.set(Math.max(.5,n*.75),Math.max(.5,n*.75),Math.max(.35,n*1.4)),i.ionMat.uniforms.uOpacity.value=Math.min(.85,.25+n*.35),i.dustMat.uniforms.uOpacity.value=Math.min(.75,.18+n*.28),i.comaMat.opacity=Math.min(.95,.35+n*.35)}}}}}},mg=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying float vAlongTail;
  void main() {
    vNormalView = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    // position.x ranges roughly from -320 AU (tail) to +120 AU (bow nose)
    vAlongTail = clamp((position.x + 16000.0) / 22000.0, 0.0, 1.0);
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>
  }
`,hg=`
  #include <logdepthbuf_pars_fragment>
  uniform vec3 uNoseColor;
  uniform vec3 uTailColor;
  uniform float uOpacity;
  uniform float uTime;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying float vAlongTail;
  void main() {
    #include <logdepthbuf_fragment>
    float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    float rim = pow(1.0 - ndotv, 2.2);
    float shimmer = 0.85 + 0.15 * sin(vAlongTail * 18.0 - uTime * 1.4);
    float tailFade = smoothstep(0.0, 0.35, vAlongTail);
    vec3 col = mix(uTailColor, uNoseColor, smoothstep(0.25, 0.85, vAlongTail));
    float a = (rim * 0.85 + 0.06) * tailFade * shimmer * uOpacity;
    if (a < 0.006) discard;
    gl_FragColor = vec4(col, a);
  }
`,gg=class{root;heliosphereGroup=null;helioMats=[];oortPoints=null;elapsed=0;constructor(e){this.root=new H,this.root.name=`SolarBoundariesGroup`,e.add(this.root),this.syncVisibility()}setHeliosphereVisible(e){r.showHeliosphere=e,this.syncVisibility()}setOortCloudVisible(e){r.showOortCloud=e,this.syncVisibility()}syncVisibility(){r.showHeliosphere&&!this.heliosphereGroup&&this.buildHeliosphere(),r.showOortCloud&&!this.oortPoints&&this.buildOortCloud(),this.heliosphereGroup&&(this.heliosphereGroup.visible=r.showHeliosphere),this.oortPoints&&(this.oortPoints.visible=r.showOortCloud),this.root.visible=r.showHeliosphere||r.showOortCloud}buildHeliosphere(){let e=new H;e.name=`HeliosphereGroup`,e.rotation.order=`YXZ`,e.rotation.y=U.degToRad(-255),e.rotation.z=U.degToRad(5.2);let t=new K(6e3,48,36),n=t.attributes.position;for(let e=0;e<n.count;e++){let t=n.getX(e),r=n.getY(e),i=n.getZ(e);if(t<0){let e=Math.abs(t)/6e3;t*=1+1.65*e**.85;let n=1+.16*Math.sin(e*Math.PI*.7);r*=n,i*=n}else t*=.96;n.setXYZ(e,t,r,i)}t.computeVertexNormals();let r=new G({vertexShader:mg,fragmentShader:hg,uniforms:{uNoseColor:{value:new q(5171455)},uTailColor:{value:new q(3826408)},uOpacity:{value:.42},uTime:{value:0}},transparent:!0,depthWrite:!1,side:2,blending:2}),i=new W(t,r);i.frustumCulled=!1,e.add(i),this.helioMats.push(r);let a=new K(4500,36,24),o=new G({vertexShader:mg,fragmentShader:hg,uniforms:{uNoseColor:{value:new q(0xffb858)},uTailColor:{value:new q(0xff6a3c)},uOpacity:{value:.22},uTime:{value:0}},transparent:!0,depthWrite:!1,side:2,blending:2}),s=new W(a,o);s.frustumCulled=!1,e.add(s),this.helioMats.push(o);let c=[];for(let e=0;e<=96;e++){let t=e/96*Math.PI*2,n=Math.cos(t)*120*50,r=Math.sin(t)*120*50;c.push(new V(n<0?n*2.1:n*.96,0,r))}let l=new sc(new Y().setFromPoints(c),new gc({color:6484223,transparent:!0,opacity:.25,depthWrite:!1,blending:2}));l.frustumCulled=!1,e.add(l),this.heliosphereGroup=e,this.root.add(e)}buildOortCloud(){let e=6e3,t=new Float32Array(e*3),n=new Float32Array(e*3),r=new Float32Array(e),i=987654321,a=()=>(i=Math.imul(i,1664525)+0x3c6ef35f>>>0)/4294967296;for(let i=0;i<e;i++){let o=i<e*.32,s,c,l;if(o){s=2e3*10**a(),l=a()*Math.PI*2;let e=(a()-.5)*Math.PI*.42;c=Math.PI*.5-e}else s=18e3+a()**.72*82e3,l=a()*Math.PI*2,c=Math.acos(2*a()-1);let u=s*50,d=Math.sin(c);t[i*3]=u*d*Math.cos(l),t[i*3+1]=u*Math.cos(c),t[i*3+2]=u*d*Math.sin(l);let f=a();n[i*3]=o?.62+f*.25:.45+f*.3,n[i*3+1]=o?.84+f*.14:.72+f*.22,n[i*3+2]=1,r[i]=o?2.4+a()*1.4:1.9+a()*1.3}let o=new Y;o.setAttribute(`position`,new J(t,3)),o.setAttribute(`color`,new J(n,3)),o.setAttribute(`aSize`,new J(r,1));let s=new G({vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        attribute vec3 color;
        attribute float aSize;
        varying vec3 vColor;
        void main() {
          vColor = color;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize;
          #include <logdepthbuf_vertex>
        }
      `,fragmentShader:`
        #include <logdepthbuf_pars_fragment>
        varying vec3 vColor;
        void main() {
          #include <logdepthbuf_fragment>
          vec2 p = gl_PointCoord - vec2(0.5);
          float r = length(p) * 2.0;
          if (r > 1.0) discard;
          float a = exp(-r * r * 4.5) * 0.58;
          gl_FragColor = vec4(vColor, a);
        }
      `,transparent:!0,depthWrite:!1,blending:2});this.oortPoints=new dl(o,s),this.oortPoints.name=`OortCloudPoints`,this.oortPoints.frustumCulled=!1,this.root.add(this.oortPoints)}update(e){if(this.root.visible){this.elapsed+=Math.min(e,.1);for(let e of this.helioMats)e.uniforms.uTime.value=this.elapsed}}};function _g(e){let t=new _c(47.5,68.5,64),n=new ol({color:65280,side:2,transparent:!0,opacity:.15,depthWrite:!1}),r=new W(t,n),i=Math.PI/180*23.4;return r.rotation.x=-Math.PI/2+i,r.visible=!1,e.add(r),r}function e_(e,t){if(!e.magneticField)return null;let{strength:n,tilt:r,color:i}=e.magneticField,a=new H;a.name=`MagneticField`;let o=new gc({color:i,transparent:!0,opacity:.3,blending:2});for(let e=0;e<16;e++){let r=e/16*Math.PI*2;for(let e=1.5;e<=3;e+=.5){let i=[],s=e/3,c=t*n*s;for(let e=0;e<=64;e++){let t=.1+e/64*(Math.PI-.2),n=c*Math.sin(t)**2,a=n*Math.sin(t)*Math.cos(r),o=n*Math.sin(t)*Math.sin(r),s=n*Math.cos(t);i.push(new V(a,s,o))}let l=new Y().setFromPoints(i),u=new sc(l,o);u.raycast=()=>{},a.add(u)}}if(r){let e=Math.PI/180*r;a.rotation.z=e}return a.visible=!1,a}function t_(e){let t=new H;t.name=`SunMagneticFieldBasic`,t.userData.timeOffset=Math.random()*1e3;let n=new ol({color:0xffffaa,transparent:!0,opacity:.9});n.onBeforeCompile=e=>{e.uniforms.uTime={value:0},t.userData.shaderUniforms=e.uniforms,e.vertexShader=`
      uniform float uTime;
      
      // Simplex 2D noise (Exact match to planets.ts)
      vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }

      float snoise(vec2 v){
        const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                 -0.577350269189626, 0.024390243902439);
        vec2 i  = floor(v + dot(v, C.yy) );
        vec2 x0 = v -   i + dot(i, C.xx);
        vec2 i1;
        i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
        vec4 x12 = x0.xyxy + C.xxzz;
        x12.xy -= i1;
        i = mod(i, 289.0);
        vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
        + i.x + vec3(0.0, i1.x, 1.0 ));
        vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
        m = m*m ;
        m = m*m ;
        vec3 x = 2.0 * fract(p * C.www) - 1.0;
        vec3 h = abs(x) - 0.5;
        vec3 ox = floor(x + 0.5);
        vec3 a0 = x - ox;
        m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
        vec3 g;
        g.x  = a0.x  * x0.x  + h.x  * x0.y;
        g.yz = a0.yz * x12.xz + h.yz * x12.yw;
        return 130.0 * dot(m, g);
      }
      
      ${e.vertexShader}
    `.replace(`#include <begin_vertex>`,`
      #include <begin_vertex>
      
      // Calculate "Sphere UV" for this vertex position
      vec3 sphereNormal = normalize(transformed);
      
      // Standard UV mapping
      float u = 0.5 + atan(sphereNormal.z, sphereNormal.x) / (2.0 * 3.14159265);
      float v = 0.5 + asin(sphereNormal.y) / 3.14159265;
      
      // Match Sun Shader Parameters
      float timeScale = uTime * 0.15;
      float noiseScale = 0.005; 
      
      // Use 2D Noise on UVs (Exact match to surface)
      float n1 = snoise(vec2(u * 25.0 + timeScale, v * 25.0 + timeScale));
      float n2 = snoise(vec2(u * 30.0 - timeScale * 0.5, v * 30.0 - timeScale * 0.5));
      
      // Apply displacement
      vec3 displacement = vec3(n1, n2, n1 * n2) * 0.5; 
      
      // Small wiggle to match boiling
      transformed += displacement * 0.1; 
      `)};let r=e=>new Promise((t,n)=>{let r=new Image;r.crossOrigin=`anonymous`,r.onload=()=>{let e=document.createElement(`canvas`);e.width=r.width,e.height=r.height;let n=e.getContext(`2d`);if(!n)return;n.drawImage(r,0,0);let i=n.getImageData(0,0,r.width,r.height);I.log(`Sun texture loaded for magnetic fields:`,r.width,r.height),t(i)},r.onerror=e=>{I.error(`Error loading sun texture:`,e),n(e)},r.src=e});return(async()=>{let e;try{e=await r(`/assets/textures/midres/sun.webp`)}catch(e){I.error(`Failed to load sun texture for magnetic fields:`,e);return}let{width:i,height:a,data:o}=e,s=new K(5,64,64),c=.45,l=0,u=s.attributes.position,d=s.attributes.uv,f=u.count;I.log(`[MagneticFields] Starting generation. Vertices: ${f}, Threshold: ${c}`);let p=[];for(let e=0;e<f;e++){let t=d.getX(e),n=d.getY(e),r=Math.floor(t*i)%i;r<0&&(r+=i);let s=Math.floor((1-n)*a);s<0&&(s=0),s>=a&&(s=a-1);let l=(s*i+r)*4,f=(o[l]+o[l+1]+o[l+2])/765;f>=c&&p.push({index:e,pos:new V(u.getX(e),u.getY(e),u.getZ(e)),intensity:f,uv:{u:t,v:n}})}I.log(`[MagneticFields] Found ${p.length} valid seeds.`);for(let e=p.length-1;e>0;e--){let t=Math.floor(Math.random()*(e+1));[p[e],p[t]]=[p[t],p[e]]}let m=new Set,h=.5,g=e=>`${Math.floor(e.x/h)},${Math.floor(e.y/h)},${Math.floor(e.z/h)}`,_=0;for(let e=0;e<p.length&&!(l>=200);e++){let r=p[e],i=null;for(let t=1;t<50;t++){let n=p[(e+t)%p.length],a=r.pos.distanceTo(n.pos);if(a>.5&&a<2.5){i=n;break}}if(!i)continue;let a=r.pos,o=i.pos,s=a.clone().add(o).multiplyScalar(.5).normalize(),c=a.distanceTo(o)*(.5+Math.random()*.5),u=s.multiplyScalar(5+c),d=[],f=!1;for(let e=0;e<=16;e++){let t=e/16,n=a.clone().lerp(u,t),r=u.clone().lerp(o,t),i=n.lerp(r,t),s=g(i);if(m.has(s)){f=!0;break}d.push(i)}if(f){_++;continue}for(let e of d)m.add(g(e));let h=new al(d),v=.008+Math.random()*.007,y=new mc(h,16,v,4,!1),b=new W(y,n);t.add(b),l++}I.log(`[MagneticFields] Created ${l} loops. Rejected ${_} due to collision.`);let v=new gc({color:0xff3333,transparent:!0,opacity:.6}),y=new gc({color:3407667,transparent:!0,opacity:.6}),b=0,x=[...p];for(let e=x.length-1;e>0;e--){let t=Math.floor(Math.random()*(e+1));[x[e],x[t]]=[x[t],x[e]]}for(let e=0;e<x.length&&!(b>=250);e++){let n=x[e].pos,r=Math.asin(n.y/5)*(180/Math.PI);if(!(Math.abs(r)>30)&&Math.random()<.9)continue;let i=r>=0?y:v,a=[],o=5+Math.random()*10;for(let e=0;e<=20;e++){let t=e/20,r=5+t*o,i=Math.sin(t*10)*.1*t,s=n.clone().normalize(),c=new V(0,1,0);s.applyAxisAngle(c,t*.2);let l=s.multiplyScalar(r);l.x+=i,a.push(l)}let s=new Y().setFromPoints(a),c=new sc(s,i);c.raycast=()=>{},t.add(c),b++}})(),t.visible=!1,t}function n_(e){let t=new H;t.name=`MagneticField`;let n=1e4,r=new Float32Array(n*3),i=new Float32Array(n),a=new Float32Array(n);for(let e=0;e<100;e++)for(let t=0;t<100;t++){let n=e*100+t;r[n*3]=0,r[n*3+1]=0,r[n*3+2]=0,i[n]=e,a[n]=t/99}let o=new Y;o.setAttribute(`position`,new J(r,3)),o.setAttribute(`lineIndex`,new J(i,1)),o.setAttribute(`segmentRatio`,new J(a,1));let s=new G({uniforms:{uTime:{value:0},uColor:{value:new q(0xffff00)},uSunRadius:{value:5}},vertexShader:`
      uniform float uTime;
      uniform float uSunRadius;
      attribute float lineIndex;
      attribute float segmentRatio;
      varying float vOpacity;

      // Simplex 3D Noise function (simplified)
      vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
      vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

      float snoise(vec3 v) {
        const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
        const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);

        // First corner
        vec3 i  = floor(v + dot(v, C.yyy) );
        vec3 x0 = v - i + dot(i, C.xxx) ;

        // Other corners
        vec3 g = step(x0.yzx, x0.xyz);
        vec3 l = 1.0 - g;
        vec3 i1 = min( g.xyz, l.zxy );
        vec3 i2 = max( g.xyz, l.zxy );

        //   x0 = x0 - 0.0 + 0.0 * C.xxx;
        //   x1 = x0 - i1  + 1.0 * C.xxx;
        //   x2 = x0 - i2  + 2.0 * C.xxx;
        //   x3 = x0 - 1.0 + 3.0 * C.xxx;
        vec3 x1 = x0 - i1 + C.xxx;
        vec3 x2 = x0 - i2 + C.yyy; // 2.0*C.x = 1/3 = C.y
        vec3 x3 = x0 - D.yyy;      // -1.0+3.0*C.x = -0.5 = -D.y

        // Permutations
        i = mod289(i);
        vec4 p = permute( permute( permute(
                  i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
                + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
                + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));

        // Gradients: 7x7 points over a square, mapped onto an octahedron.
        // The ring size 17*17 = 289 is close to a multiple of 49 (49*6 = 294)
        float n_ = 0.142857142857; // 1.0/7.0
        vec3  ns = n_ * D.wyz - D.xzx;

        vec4 j = p - 49.0 * floor(p * ns.z * ns.z);  //  mod(p,7*7)

        vec4 x_ = floor(j * ns.z);
        vec4 y_ = floor(j - 7.0 * x_ );    // mod(j,N)

        vec4 x = x_ *ns.x + ns.yyyy;
        vec4 y = y_ *ns.x + ns.yyyy;
        vec4 h = 1.0 - abs(x) - abs(y);

        vec4 b0 = vec4( x.xy, y.xy );
        vec4 b1 = vec4( x.zw, y.zw );

        //vec4 s0 = vec4(lessThan(b0,0.0))*2.0 - 1.0;
        //vec4 s1 = vec4(lessThan(b1,0.0))*2.0 - 1.0;
        vec4 s0 = floor(b0)*2.0 + 1.0;
        vec4 s1 = floor(b1)*2.0 + 1.0;
        vec4 sh = -step(h, vec4(0.0));

        vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
        vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;

        vec3 p0 = vec3(a0.xy,h.x);
        vec3 p1 = vec3(a0.zw,h.y);
        vec3 p2 = vec3(a1.xy,h.z);
        vec3 p3 = vec3(a1.zw,h.w);

        //Normalise gradients
        vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
        p0 *= norm.x;
        p1 *= norm.y;
        p2 *= norm.z;
        p3 *= norm.w;

        // Mix final noise value
        vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
        m = m * m;
        return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1),
                                      dot(p2,x2), dot(p3,x3) ) );
      }

      void main() {
        // Basic Parker Spiral parameters
        float r = uSunRadius + segmentRatio * 2000.0; // Extend to 2000 units (40 AU)
        
        // Randomize starting angles based on lineIndex
        float phi0 = lineIndex * 123.45; 
        float theta0 = lineIndex * 67.89;
        
        // Spiral equation: phi increases with radius
        // Solar wind speed / rotation rate factor
        float spiralFactor = 0.1; 
        float phi = phi0 + (r - uSunRadius) * spiralFactor;
        
        // Convert spherical to cartesian
        // Distribute lines roughly spherically using theta0
        // We use a pseudo-random distribution for theta
        float theta = acos(2.0 * fract(theta0 * 0.1) - 1.0); // -1 to 1 mapped to 0 to PI
        
        float x = r * sin(theta) * cos(phi);
        float y = r * cos(theta); // Up axis
        float z = r * sin(theta) * sin(phi);
        
        // Add chaotic noise (turbulence)
        // Noise moves with time and varies by position
        float noiseScale = 0.05 * r; // Turbulence increases with distance
        float timeScale = uTime * 0.5;
        
        vec3 noisePos = vec3(x * 0.05, y * 0.05, z * 0.05 + timeScale);
        float nX = snoise(noisePos);
        float nY = snoise(noisePos + vec3(100.0));
        float nZ = snoise(noisePos + vec3(200.0));
        
        vec3 pos = vec3(x, y, z) + vec3(nX, nY, nZ) * noiseScale;

        // Pass opacity to fragment shader
        // Fade out at the start (near sun surface) and at the end
        float fadeStart = smoothstep(0.0, 0.1, segmentRatio);
        float fadeEnd = 1.0 - smoothstep(0.8, 1.0, segmentRatio);
        vOpacity = fadeStart * fadeEnd * 0.03; // Max opacity reduced to 0.03

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,fragmentShader:`
      uniform vec3 uColor;
      varying float vOpacity;

      void main() {
        gl_FragColor = vec4(uColor, vOpacity);
      }
    `,transparent:!0,depthWrite:!1,blending:2}),c=new Float32Array(59400),l=new Float32Array(19800),u=new Float32Array(19800),d=0;for(let e=0;e<100;e++)for(let t=0;t<99;t++)l[d]=e,u[d]=t/99,d++,l[d]=e,u[d]=(t+1)/99,d++;let f=new Y;f.setAttribute(`position`,new J(c,3)),f.setAttribute(`lineIndex`,new J(l,1)),f.setAttribute(`segmentRatio`,new J(u,1));let p=new tc(f,s);return p.frustumCulled=!1,t.add(p),t.userData.material=s,t}function r_(e,t=null){e.userData.originPatched=!1}var i_=Math.PI/180,a_={Sun:{a0:286.13,d0:63.87,W0:84.176,Wdot:14.1844},Mercury:{a0:281.0103,aT:-.0328,d0:61.4155,dT:-.0049,W0:329.5988,Wdot:6.1385108},Venus:{a0:272.76,d0:67.16,W0:160.2,Wdot:-1.4813688},Mars:{a0:317.68143,aT:-.1061,d0:52.8865,dT:-.0609,W0:176.63,Wdot:350.89198226},Jupiter:{a0:268.056595,aT:-.006499,d0:64.495303,dT:.002413,W0:284.95,Wdot:870.536},Saturn:{a0:40.589,aT:-.036,d0:83.537,dT:-.004,W0:38.9,Wdot:810.7939024},Uranus:{a0:257.311,d0:-15.175,W0:203.81,Wdot:-501.1600928},Neptune:{a0:299.36,d0:43.46,W0:249.978,Wdot:541.1397757},Ceres:{a0:291.42744,d0:66.764,W0:170.65,Wdot:952.1532},Pluto:{a0:132.993,d0:-6.163,W0:302.695,Wdot:56.3625225},Phobos:{a0:317.68,aT:-.108,d0:52.9,dT:-.061,W0:35.06,Wdot:1128.844585},Deimos:{a0:316.65,aT:-.108,d0:53.52,dT:-.061,W0:79.41,Wdot:285.161897},Io:{a0:268.05,aT:-.009,d0:64.5,dT:.003,W0:200.39,Wdot:203.4889538},Europa:{a0:268.08,aT:-.009,d0:64.51,dT:.003,W0:36.022,Wdot:101.3747235},Ganymede:{a0:268.2,aT:-.009,d0:64.57,dT:.003,W0:44.064,Wdot:50.3176081},Callisto:{a0:268.72,aT:-.009,d0:64.83,dT:.003,W0:259.51,Wdot:21.5710715},Mimas:{a0:40.66,aT:-.036,d0:83.52,dT:-.004,W0:333.46,Wdot:381.994555},Enceladus:{a0:40.66,aT:-.036,d0:83.52,dT:-.004,W0:6.32,Wdot:262.7318996},Tethys:{a0:40.66,aT:-.036,d0:83.52,dT:-.004,W0:8.95,Wdot:190.6979085},Dione:{a0:40.589,aT:-.036,d0:83.537,dT:-.004,W0:357.6,Wdot:131.5349316},Rhea:{a0:40.38,aT:-.036,d0:83.55,dT:-.004,W0:235.16,Wdot:79.6900478},Titan:{a0:39.4827,d0:83.4279,W0:186.5855,Wdot:22.5769768},Iapetus:{a0:318.16,aT:-3.949,d0:75.03,dT:-1.143,W0:355.2,Wdot:4.5379572},Miranda:{a0:257.43,d0:-15.08,W0:30.7,Wdot:-254.6906892},Ariel:{a0:257.43,d0:-15.1,W0:156.22,Wdot:-142.8356681},Umbriel:{a0:257.43,d0:-15.1,W0:108.05,Wdot:-86.8688923},Titania:{a0:257.43,d0:-15.1,W0:77.74,Wdot:-41.3514316},Oberon:{a0:257.43,d0:-15.1,W0:6.77,Wdot:-26.7394932},Triton:{a0:299.36,d0:43.46,W0:296.53,Wdot:-61.2572637},Charon:{a0:132.993,d0:-6.163,W0:122.695,Wdot:56.3625225}},o_=new V,s_=new V,c_=new V,l_=new ru;function u_(e,t,n,r=new lc){let i=e*i_,a=t*i_,o=n*i_,s=Math.cos(i),c=Math.sin(i),l=Math.cos(a),u=Math.sin(a),d=Math.cos(o),f=Math.sin(o),p=l*s,m=l*c,h=u,g=-c,_=s,v=-u*s,y=-u*c,b=l,x=g*d+v*f,S=_*d+y*f,C=b*f,w=-g*f+v*d,T=-_*f+y*d,E=b*d;return o_.set(x,C,-S),s_.set(p,h,-m),c_.set(-w,-E,T),l_.makeBasis(o_,s_,c_),r.setFromRotationMatrix(l_)}function d_(e,t=new lc){let n=ds(e)/24*2*Math.PI,r=ec(e).rot,i=Math.cos(n),a=Math.sin(n),o=r[0][0]*i+r[0][1]*a,s=r[1][0]*i+r[1][1]*a,c=r[2][0]*i+r[2][1]*a,l=-r[0][0]*a+r[0][1]*i,u=-r[1][0]*a+r[1][1]*i,d=-r[2][0]*a+r[2][1]*i,f=r[0][2],p=r[1][2],m=r[2][2];return o_.set(o,c,-s),s_.set(f,m,-p),c_.set(-l,-d,u),l_.makeBasis(o_,s_,c_),t.setFromRotationMatrix(l_)}function f_(e,t=new lc){let n=gs(e).tt,r=n/36525,i=(125.045-.0529921*n)*i_,a=(250.089-.1059842*n)*i_,o=(260.008+13.0120009*n)*i_,s=(176.625+13.3407154*n)*i_,c=(357.529+.9856003*n)*i_,l=(311.589+26.4057084*n)*i_,u=(134.963+13.064993*n)*i_,d=(276.617+.3287146*n)*i_,f=(34.226+1.7484877*n)*i_,p=(15.134-.1589763*n)*i_,m=(119.743+.0036096*n)*i_,h=(239.961+.1643573*n)*i_,g=(25.053+12.9590088*n)*i_;return u_(269.9949+.0031*r-3.8787*Math.sin(i)-.1204*Math.sin(a)+.07*Math.sin(o)-.0172*Math.sin(s)+.0072*Math.sin(l)-.0052*Math.sin(p)+.0043*Math.sin(g),66.5392+.013*r+1.5419*Math.cos(i)+.0239*Math.cos(a)-.0278*Math.cos(o)+.0068*Math.cos(s)-.0029*Math.cos(l)+9e-4*Math.cos(u)+8e-4*Math.cos(p)-9e-4*Math.cos(g),38.3213+13.17635815*n-14e-13*n*n+3.561*Math.sin(i)+.1208*Math.sin(a)-.0642*Math.sin(o)+.0158*Math.sin(s)+.0252*Math.sin(c)-.0066*Math.sin(l)-.0047*Math.sin(u)-.0046*Math.sin(d)+.0028*Math.sin(f)+.0052*Math.sin(p)+.004*Math.sin(m)+.0019*Math.sin(h)-.0044*Math.sin(g),t)}function p_(e,t,n=new lc){if(e===`Earth`)return d_(t,n);if(e===`Moon`)return f_(t,n);let r=a_[e];if(!r)return null;let i=gs(t).tt,a=i/36525,o=r.a0+(r.aT??0)*a,s=r.d0+(r.dT??0)*a,c=r.W0+r.Wdot*i;if(e===`Neptune`){let e=(357.85+52.316*a)*i_;o+=.7*Math.sin(e),s-=.51*Math.cos(e),c-=.48*Math.sin(e)}return u_(o,s,c,n)}function m_(e,t,n=new lc){if(e===`Earth`){let e=ec(t).rot;return o_.set(e[0][0],e[2][0],-e[1][0]),s_.set(e[0][2],e[2][2],-e[1][2]),c_.set(-e[0][1],-e[2][1],e[1][1]),l_.makeBasis(o_,s_,c_),n.setFromRotationMatrix(l_)}let r=a_[e];if(!r)return null;let i=gs(t).tt/36525,a=r.a0+(r.aT??0)*i,o=r.d0+(r.dT??0)*i;if(e===`Neptune`){let e=(357.85+52.316*i)*i_;a+=.7*Math.sin(e),o-=.51*Math.cos(e)}return u_(a,o,0,n)}function h_(e,t){let n=a_[e];if(!n)return null;let r=gs(t).tt;return(n.W0+n.Wdot*r)*i_}var g_=new ul(typeof window<`u`?window.innerWidth:1280,typeof window<`u`?window.innerHeight:720);function __(e,t){g_.set(e,t)}function e1(e,t,n,r,i){let a=i*i,o=a*i,s=2*o-3*a+1,c=o-2*a+i,l=-2*o+3*a,u=o-a;return new V(s*e.x+c*t.x+l*n.x+u*r.x,s*e.y+c*t.y+l*n.y+u*r.y,s*e.z+c*t.z+l*n.z+u*r.z)}function t1(e,t){let n=[],r=e.length-1,i=Math.ceil(t/r);for(let t=0;t<r;t++){let a=e[t],o=e[t+1],s=(o.time-a.time)/864e5,c=a.vel.clone().multiplyScalar(s),l=o.vel.clone().multiplyScalar(s),u=t===r-1?i+1:i;for(let e=0;e<u;e++){if(t>0&&e===0)continue;let r=e/i,s=e1(a.pos,c,o.pos,l,r);n.push(s.x,s.y,s.z)}}return n}function n1(e,t,n,r,i){let a=i*i,o=6*a-6*i,s=3*a-4*i+1,c=-6*a+6*i,l=3*a-2*i;return new V(o*e.x+s*t.x+c*n.x+l*r.x,o*e.y+s*t.y+c*n.y+l*r.y,o*e.z+s*t.z+c*n.z+l*r.z)}var r1=[.2369269,.4786287,.5688889,.4786287,.2369269],i1=[.0469101,.2307653,.5,.7692347,.9530899];function a1(e,t,n,r,i=1){let a=0,o=i/2;for(let i=0;i<5;i++){let s=n1(e,t,n,r,o*(i1[i]+1));a+=r1[i]*s.length()}return o*a}function o1(e){return!e||!e.period?null:(e.period/365.25)**(2/3)}function s1(e,t,n){let i=e.category===`largest`?48:e.category===`major`?32:24,a=new K(e.radius,i,i),o=new sl({color:e.color||0xaaaaaa});r_(o),e.texture?P.loadTexture(e.texture,o,e.name,!0,e.category):e.name===`Moon`&&P.loadTexture(`/assets/textures/moon.jpg`,o,e.name,!0,e.category);let s=new W(a,o);if(s.castShadow=!0,s.receiveShadow=!0,s.userData.isMoon=!0,s.scale.setScalar(r.planetScale),e.axialTilt!==void 0&&!e.tidallyLocked){let t=e.axialTilt*Math.PI/180;s.rotation.z=t}let l=c(e.name);return l&&n&&(s.userData.s2Globe=new ge({planetId:l,parentMesh:s,bodyRadius:e.radius,renderer:n})),s}function c1(e,t){let n=t.radius*2.5,i=new ra;i.setPositions([0,-n,0,0,n,0]);let a=new ta({color:0xffffff,transparent:!0,opacity:.8,linewidth:3,resolution:g_}),o=new ia(i,a);o.visible=r.showAxes,o.raycast=()=>{},e.add(o),t.axisLine=o}function l1(e){let t=e.orbitLine,n=e.period||27.3,i=n*24*60*60*1e3,a=r.date.getTime()-.5*i,o=[],s=e.type===`jovian`&&e.moonIndex!==void 0||e.type===`real`&&e.body===`Moon`,c=[];if(s){for(let t=0;t<=8;t++){let n=t/8*i,r=new Date(a+n),o,s;if(e.type===`jovian`&&e.moonIndex!==void 0){let t=ms(r),n=[t.io,t.europa,t.ganymede,t.callisto][e.moonIndex];o=new V(n.x*50,n.z*50,-n.y*50),s=new V(n.vx*50,n.vz*50,-n.vy*50)}else{let e=hs(_s.Moon,r),t=hs(_s.Earth,r),n=e.x-t.x,i=e.y-t.y,a=e.z-t.z,c=e.vx-t.vx,l=e.vy-t.vy,u=e.vz-t.vz;o=new V(n*50,a*50,-i*50),s=new V(c*50,u*50,-l*50)}c.push({pos:o,vel:s,time:a+n})}o=t1(c,120)}else for(let t=0;t<=120;t++){let n=t/120*i,r=new Date(a+n),s,c,l;if(e.type===`jovian`&&e.moonIndex!==void 0){let t=ms(r),n=[t.io,t.europa,t.ganymede,t.callisto][e.moonIndex];s=n.x,c=n.y,l=n.z}else if(e.type===`real`&&e.body){let t=e.body in _s?e.body:`Moon`,n=ps(_s[t],r,!0);s=n.x,c=n.y,l=n.z}else return;o.push(s*50,l*50,-c*50)}let l=o.length/3;if(l>=8){let e=(l-1)*3,t=o[e]-o[0],n=o[e+1]-o[1],r=o[e+2]-o[2];if(t*t+n*n+r*r>1e-18){for(let e=0;e<l;e++){let i=e/(l-1),a=0;if(i<.25){let e=1-i/.25;a=.5*(e*e*e*(e*(e*6-15)+10))}else if(i>.75){let e=(i-.75)/.25;a=-.5*(e*e*e*(e*(e*6-15)+10))}if(a!==0){let i=e*3;o[i]+=t*a,o[i+1]+=n*a,o[i+2]+=r*a}}o[e]=o[0],o[e+1]=o[1],o[e+2]=o[2]}}t.geometry.setPositions(o),t.computeLineDistances(),t.userData.lastLocalPos=void 0;let u=[0],d=0;for(let e=3;e<o.length;e+=3){let t=o[e-3],n=o[e-2],r=o[e-1],i=o[e],a=o[e+1],s=o[e+2],c=i-t,l=a-n,f=s-r,p=Math.sqrt(c*c+l*l+f*f);d+=p,u.push(d)}if(t.material.uniforms.uTotalLength&&(t.material.uniforms.uTotalLength.value=d||1),!t.userData.connector){let e=new ra;e.setPositions([0,0,0,0,0,0]);let n=new ta({color:0xffffff,linewidth:2.5,resolution:g_,transparent:!0,opacity:1,blending:2,depthWrite:!1}),r=new ia(e,n);r.name=`Connector`,r.visible=!1,t.add(r),t.userData.connector=r}if(e.orbitStartMs=a,e.cumulativeDistances=u,e.totalOrbitalLength=d,e.orbitPoints=o,s&&c.length>1){let t=c.length-1,r=n/t,i=c.map(e=>({pos:e.pos,vel:e.vel.clone().multiplyScalar(r),time:e.time})),a=[];for(let e=0;e<t;e++){let t=a1(i[e].pos,i[e].vel,i[e+1].pos,i[e+1].vel,1);a.push(t)}e.hermiteControlPoints=i,e.segmentArcLengths=a}}function u1(e,t,n){let r=n-1,i=0,a=1/0;for(let n=0;n<r;n+=5){let r=n*3,o=e[r]-t.x,s=e[r+1]-t.y,c=e[r+2]-t.z,l=o*o+s*s+c*c;l<a&&(a=l,i=n)}let o=Math.max(0,i-5),s=Math.min(r-1,i+5);for(let n=o;n<=s;n++){let r=n*3,o=e[r]-t.x,s=e[r+1]-t.y,c=e[r+2]-t.z,l=o*o+s*s+c*c;l<a&&(a=l,i=n)}return i}var d1=new V,f1=new V,p1=new V,m1=new V,h1=new V,g1=new V,_1=new V,e0=new q,t0=[0,0,0,0,0,0];function n0(e,t){e.cumulativeDistances||l1(e);let n=e.orbitLine;if(!n||!n.visible||!t)return;let i=e.color||7842542;r.showPlanetColors?e0.set(i):e0.setHex(7842542),n.material.color.equals(e0)||n.material.color.copy(e0);let a=(e.period||27.3)*24*60*60*1e3,o=e;if((e.type===`jovian`&&e.moonIndex!==void 0||e.type===`real`&&e.body===`Moon`)&&o.hermiteControlPoints&&o.segmentArcLengths){let t=e.orbitStartMs??r.date.getTime(),n=(r.date.getTime()-t)/a;(n>.74||n<.26)&&l1(e)}let s=e.orbitPoints;if(!s||s.length===0)return;t.getWorldPosition(d1),f1.copy(d1),n.worldToLocal(f1);let c=n.userData.lastLocalPos;if(c&&c.distanceToSquared(f1)<1e-16)return;c?c.copy(f1):n.userData.lastLocalPos=f1.clone();let l=s.length/3,u=u1(s,f1,l),d=u-1<0?l-2:u-1,f=u+1>=l?1:u+1,p=u*3,m=d*3,h=f*3;p1.set(s[p],s[p+1],s[p+2]),m1.set(s[m],s[m+1],s[m+2]),h1.set(s[h],s[h+1],s[h+2]),g1.subVectors(h1,m1).normalize(),_1.subVectors(f1,p1);let g=_1.dot(g1),_=u;g<0&&(_=_-1<0?l-2:_-1);let v=e.cumulativeDistances;if(v&&_>=0&&_<v.length){let e=v[_];n.material.uniforms.uCenterDistance&&(n.material.uniforms.uCenterDistance.value=e)}let y=n.userData.connector;if(y){y.visible=!0;let e=_*3;t0[0]=f1.x,t0[1]=f1.y,t0[2]=f1.z,t0[3]=s[e],t0[4]=s[e+1],t0[5]=s[e+2],y.geometry.setPositions(t0),y.material.color.setHex(0xffffff)}e.lastOrbitUpdate=r.date.getTime()}function r0(e,t){let n=[],r=(e.distance??0)*50;for(let e=0;e<=120;e++){let t=e/120*Math.PI*2;n.push(Math.cos(t)*r,0,Math.sin(t)*r)}let i=new ra;i.setPositions(n);let a=ln({color:7842542,opacity:.6,linewidth:1.5,resolution:g_}),o=new ia(i,a);o.computeLineDistances();let s=0;for(let e=3;e<n.length;e+=3){let t=n[e]-n[e-3],r=n[e+1]-n[e-2],i=n[e+2]-n[e-1];s+=Math.sqrt(t*t+r*r+i*i)}a.uniforms.uTotalLength.value=s||1,t.add(o),e.orbitLine=o,e.isSimpleScale=!0}function i0(e,t,n,i,a){let o=[];return e.moons&&e.moons.forEach(s=>{let c=s1(s,i,a);c1(c,s),t.add(c),e.name===`Earth`?c.layers.set(1):c.layers.set(0),s.type===`jovian`?function(e,t){let n=new ra,r=ln({color:7842542,opacity:.6,linewidth:2,resolution:g_}),i=new ia(n,r);t.add(i),e.orbitLine=i,n0(e)}(s,n):s.type===`simple`?r0(s,n):function(e,t){let n=new ra,r=ln({color:7842542,opacity:.6,linewidth:2,resolution:g_}),i=new ia(n,r);t.add(i),e.orbitLine=i,n0(e)}(s,n);let l=!1;(s.category===`largest`&&r.showLargestMoons||s.category===`major`&&r.showMajorMoons||s.category===`small`&&r.showSmallMoons)&&(l=!0),s.category||(l=!0),c.visible=l,s.orbitLine&&(s.orbitLine.visible=l),o.push({mesh:c,data:s})}),o}function a0(e,t,n=null){if(!e.moons)return;let i=r.planetScale*500,a=null,o=null;if(r.capMoonOrbits){a=e.data.radius*r.planetScale*1.1;let n=1/0,i=1/0,s=o1(e.data);if(s){t.forEach(t=>{if(t===e)return;let r=o1(t.data);if(!r)return;let a=r-s;if(a>0)a<n&&(n=a);else{let e=Math.abs(a);e<i&&(i=e)}});let r=Math.min(n,i);r!==1/0&&(o=r/2*50)}a&&o&&a>o&&(o=a)}let s=null,c=new Map,l=Date.UTC(2e3,0,1),u=[];e.moons.forEach(e=>{let t;if(e.data.type===`jovian`&&e.data.moonIndex!==void 0){s||=ms(r.date);let n=[s.io,s.europa,s.ganymede,s.callisto][e.data.moonIndex];t=Math.sqrt(n.x**2+n.y**2+n.z**2)*50*i}else if(e.data.type===`real`&&e.data.body){let n=e.data.body in _s?e.data.body:`Moon`,a=ps(_s[n],r.date,!0);c.set(e,a),t=Math.sqrt(a.x**2+a.y**2+a.z**2)*50*i}else t=(e.data.distance||0)*50*i;u.push(t)});let d=1,f=0;if(r.capMoonOrbits&&a&&o&&u.length>0){let e=Math.min(...u),t=Math.max(...u);if(t>o||e<a){let n=t-e,r=o-a;if(n>1e-4)d=r/n,f=a-e*d;else{let e=(a+o)/2;d=0,f=e}}}e.moons.forEach(t=>{let n,a,o;if(t.data.type===`jovian`&&t.data.moonIndex!==void 0&&s){let e=[s.io,s.europa,s.ganymede,s.callisto][t.data.moonIndex],r=Math.sqrt(e.x**2+e.y**2+e.z**2),c=(r*50*i*d+f)/(r*50);t.data.orbitLine&&t.data.orbitLine.scale.setScalar(c),n=e.x*50*c,o=-e.y*50*c,a=e.z*50*c}else if(t.data.type===`real`&&t.data.body){let e=c.get(t),r=Math.sqrt(e.x**2+e.y**2+e.z**2),s=(r*50*i*d+f)/(r*50);t.data.orbitLine&&t.data.orbitLine.scale.setScalar(s),n=e.x*50*s,o=-e.y*50*s,a=e.z*50*s}else{let s=t.data.distance||0,c=s*50*i*d+f,u=c/(s*50),p=c,m=m_(e.data.name,r.date),h=h_(t.data.name,r.date);if(m){t.data.orbitLine&&(t.data.orbitLine.scale.setScalar(u),t.data.orbitLine.quaternion.copy(m));let e;e=h===null?(r.date.getTime()-l)/864e5*2*Math.PI/t.data.period:h+Math.PI,f1.set(Math.cos(e)*p,0,-Math.sin(e)*p).applyQuaternion(m),n=f1.x,a=f1.y,o=f1.z}else{let e=(r.date.getTime()-l)/864e5*2*Math.PI/t.data.period;t.data.orbitLine&&t.data.orbitLine.scale.setScalar(u),n=Math.cos(e)*p,o=Math.sin(e)*p,a=0}}t.mesh.position.x=e.mesh.position.x+n,t.mesh.position.z=e.mesh.position.z+o,t.mesh.position.y=e.mesh.position.y+a;let u=p_(t.data.name,r.date);if(u)t.mesh.quaternion.copy(u);else if(t.data.tidallyLocked){let e=Math.atan2(n,o)+Math.PI;e+=-Math.PI/2,t.mesh.rotation.y=e}t.data.type!==`simple`&&t.data.orbitLine&&n0(t.data,t.mesh)})}var o0=new class{audio;tracks;currentTrackIndex;isPlaying;initialized;playHistory;constructor(){this.audio=new Audio,this.tracks=[],this.currentTrackIndex=-1,this.isPlaying=!1,this.initialized=!1,this.playHistory=[],this.audio.addEventListener(`ended`,()=>this.handleTrackEnded())}async init(){if(!this.initialized)try{let e=await fetch(`assets/music/tracks.json`);this.tracks=await e.json(),this.initialized=!0,I.log(`Music system initialized with tracks:`,this.tracks),r.music.playlist.length===0&&(r.music.playlist=this.tracks.map(e=>e.id)),I.log(`Music ready. Click play button to start.`)}catch(e){I.error(`Failed to initialize music system:`,e)}}setEnabled(e){r.music.enabled=e,e?this.audio.paused&&(this.audio.src?(this.audio.play().catch(e=>I.warn(`Audio play failed:`,e)),this.isPlaying=!0):this.playNext()):(this.audio.pause(),this.isPlaying=!1)}setPlaylist(e){r.music.playlist=e,r.music.enabled&&!this.isPlaying&&e.length>0&&this.playNext()}setVolume(e){this.audio.volume=e,r.music.volume=e,e>0&&!r.music.enabled?this.setEnabled(!0):e===0&&r.music.enabled&&this.setEnabled(!1)}playNext(){if(!r.music.enabled||r.music.playlist.length===0){this.audio.pause(),this.isPlaying=!1;return}let e=this.tracks.filter(e=>r.music.playlist.includes(e.id));if(e.length===0)return;let t;if(r.music.shuffle)t=e[Math.floor(Math.random()*e.length)];else{let n=this.tracks[this.currentTrackIndex]?.id;t=e[(e.findIndex(e=>e.id===n)+1)%e.length]}if(this.currentTrackIndex!==-1){let e=this.tracks[this.currentTrackIndex];e&&(this.playHistory.push(e.id),this.playHistory.length>50&&this.playHistory.shift())}this.currentTrackIndex=this.tracks.findIndex(e=>e.id===t.id),this.currentTrackIndex!==-1&&this.loadAndPlay(this.tracks[this.currentTrackIndex],!0)}playPrevious(){if(this.playHistory.length>0){let e=this.playHistory.pop(),t=this.tracks.findIndex(t=>t.id===e);if(t!==-1){this.currentTrackIndex=t;let e=this.tracks[this.currentTrackIndex];this.loadAndPlay(e,!0);return}}I.log(`No previous track in history`)}loadAndPlay(e,t=!1){this.audio.src=`assets/music/ogg/${encodeURIComponent(e.filename)}.ogg`,this.audio.volume=r.music.volume,r.music.currentTrackName=e.title.replace(/ \[(Lyrics|Instrumental)\]/g,``),I.log(`Now playing: ${e.title}`),this.audio.play().then(()=>{this.isPlaying=!0}).catch(e=>{I.warn(`Playback failed (likely autoplay blocked):`,e),this.isPlaying=!1})}handleTrackEnded(){this.playNext()}},s0=new ul(typeof window<`u`?window.innerWidth:1280,typeof window<`u`?window.innerHeight:720);function c0(e,t){s0.set(e,t)}function l0(e,t,n,r,i){let a=i*i,o=a*i,s=2*o-3*a+1,c=o-2*a+i,l=-2*o+3*a,u=o-a;return new V(s*e.x+c*t.x+l*n.x+u*r.x,s*e.y+c*t.y+l*n.y+u*r.y,s*e.z+c*t.z+l*n.z+u*r.z)}function u0(e,t,n,r,i){let a=i*i,o=6*a-6*i,s=3*a-4*i+1,c=-6*a+6*i,l=3*a-2*i;return new V(o*e.x+s*t.x+c*n.x+l*r.x,o*e.y+s*t.y+c*n.y+l*r.y,o*e.z+s*t.z+c*n.z+l*r.z)}var d0=[.2369269,.4786287,.5688889,.4786287,.2369269],f0=[.0469101,.2307653,.5,.7692347,.9530899];function p0(e,t,n,r,i=1){let a=0,o=i/2;for(let i=0;i<5;i++){let s=u0(e,t,n,r,o*(f0[i]+1));a+=d0[i]*s.length()}return o*a}function m0(e,t){let n=[],r=e.length-1,i=Math.ceil(t/r);for(let t=0;t<r;t++){let a=e[t],o=e[t+1],s=(o.time-a.time)/864e5,c=a.vel.clone().multiplyScalar(s),l=o.vel.clone().multiplyScalar(s),u=t===r-1?i+1:i;for(let e=0;e<u;e++){if(t>0&&e===0)continue;let r=e/i,s=l0(a.pos,c,o.pos,l,r);n.push(s.x,s.y,s.z)}}return n}function h0(e,t){if(!e.body&&!e.elements)return null;let n=[],i=new Date(r.date),a=e.period||365,o=a*24*60*60*1e3,s=[];for(let t=0;t<=24;t++){let n=t/24*o,r=new Date(i.getTime()+n),a,c;if(e.body){let t=e.body,n=hs(_s[t],r);a=new V(n.x*50,n.z*50,-n.y*50),c=new V(n.vx*50,n.vz*50,-n.vy*50)}else if(e.elements){let t=d(e.elements,r);a=new V(t.x*50,t.z*50,-t.y*50);let n=6e4,i=new Date(r.getTime()+n),o=d(e.elements,i),s=n/864e5;c=new V((o.x-t.x)/s*50,(o.z-t.z)/s*50,-(o.y-t.y)/s*50)}else continue;s.push({pos:a,vel:c,time:i.getTime()+n})}s.length>1&&(n=m0(s,360));let c=new ra;c.setPositions(n);let l=r.showPlanetColors,u=r.showDwarfPlanetColors,f=e.type===`dwarf`,p=e.name===`Tesla Roadster`,m=(f?u:l)||p,h=m&&e.color||4491519,g=ln({color:h,opacity:m?.9:.6,linewidth:2.5,resolution:s0}),_=new ia(c,g);_.name=`${e.name}_Orbit`,_.computeLineDistances();let v=[0],y=0;for(let e=3;e<n.length;e+=3){let t=n[e-3],r=n[e-2],i=n[e-1],a=n[e],o=n[e+1],s=n[e+2],c=a-t,l=o-r,u=s-i,d=Math.sqrt(c*c+l*l+u*u);y+=d,v.push(y)}g.uniforms.uTotalLength.value=y||1,e.visible===!1&&(_.visible=!1),_.userData.planetData=e,_.userData.periodDays=a,_.userData.orbitStartMs=i.getTime(),_.userData.cumulativeDistances=v,_.userData.totalLength=y,_.userData.points=n;let b=[],x=[];for(let t=0;t<=24;t++){let n=t/24*o,r=new Date(i.getTime()+n),s,c;if(e.body){let t=e.body,n=hs(_s[t],r);s=new V(n.x*50,n.z*50,-n.y*50),c=new V(n.vx*50,n.vz*50,-n.vy*50)}else if(e.elements){let t=d(e.elements,r);s=new V(t.x*50,t.z*50,-t.y*50);let n=6e4,i=new Date(r.getTime()+n),a=d(e.elements,i),o=n/864e5;c=new V((a.x-t.x)/o*50,(a.z-t.z)/o*50,-(a.y-t.y)/o*50)}else continue;let l=a/24,u=c.clone().multiplyScalar(l);b.push({pos:s,vel:u,time:i.getTime()+n})}for(let e=0;e<24;e++){let t=p0(b[e].pos,b[e].vel,b[e+1].pos,b[e+1].vel,1);x.push(t)}_.userData.hermiteControlPoints=b,_.userData.segmentArcLengths=x;let S=new ra;S.setPositions([0,0,0,0,0,0]);let C=new ta({color:0xffffff,linewidth:2.5,resolution:s0,transparent:!0,opacity:1,blending:2,depthWrite:!1}),w=new ia(S,C);return w.name=`Connector`,w.visible=!1,_.add(w),_.userData.connector=w,t.add(_),_}function g0(e,t,n){let r=0,i=1/0,a=Math.max(1,Math.floor(n/30));for(let o=0;o<n;o+=a){let n=o*3,a=e[n]-t.x,s=e[n+1]-t.y,c=e[n+2]-t.z,l=a*a+s*s+c*c;l<i&&(i=l,r=o)}let o=Math.max(0,r-a),s=Math.min(n-1,r+a);for(let n=o;n<=s;n++){let a=n*3,o=e[a]-t.x,s=e[a+1]-t.y,c=e[a+2]-t.z,l=o*o+s*s+c*c;l<i&&(i=l,r=n)}return r}var _0=new V,ev=new V,tv=new V,nv=new V,rv=new V,iv=new V,av=new V,ov=new q,sv=[0,0,0,0,0,0];function cv(e,t){if(e.visible)for(let n=0;n<e.children.length;n++){let i=e.children[n],a=i.userData.planetData;if(!a||!i.userData.cumulativeDistances||(a.name===`Tesla Roadster`&&(i.visible=r.showMissions.teslaRoadster),!i.visible))continue;let o=i.userData.points;if(!o)continue;let s=i.userData.cumulativeDistances,c=i.userData.planetRef;if(!c){if(!(c=t.find(e=>e.data.name===a.name)))continue;i.userData.planetRef=c}let l=i.material,u=a.type===`dwarf`,d=a.name===`Tesla Roadster`;(u?r.showDwarfPlanetColors:r.showPlanetColors)||d?ov.set(a.color):ov.setHex(4491519),l.color.equals(ov)||l.color.copy(ov),c.mesh.getWorldPosition(_0),ev.copy(_0),i.worldToLocal(ev);let f=i.userData.lastLocalPos;if(f&&f.distanceToSquared(ev)<1e-16)continue;f?f.copy(ev):i.userData.lastLocalPos=ev.clone();let p=o.length/3,m=g0(o,ev,p),h=m*3;tv.set(o[h],o[h+1],o[h+2]);let g=m-1<0?p-2:m-1,_=m+1>=p?1:m+1,v=g*3,y=_*3;nv.set(o[v],o[v+1],o[v+2]),rv.set(o[y],o[y+1],o[y+2]),iv.subVectors(rv,nv).normalize(),av.subVectors(ev,tv);let b=av.dot(iv),x=m;b<0&&(x=x-1<0?p-2:x-1),l.uniforms?.uCenterDistance&&(l.uniforms.uCenterDistance.value=s[x]);let S=i.userData.connector;if(S){S.visible=!0;let e=x*3;sv[0]=ev.x,sv[1]=ev.y,sv[2]=ev.z,sv[3]=o[e],sv[4]=o[e+1],sv[5]=o[e+2],S.geometry.setPositions(sv),S.material.color.setHex(0xffffff)}}}function lv(){let e=new H,t={value:0},n=(e,n,r,i)=>new G({uniforms:{uTime:t,uInnerColor:{value:e},uOuterColor:{value:n},uIntensity:{value:r},uSpeed:{value:i}},vertexShader:`
    varying vec2 vUv;
    varying vec3 vNormalView;
    varying vec3 vViewDir;

    void main() {
      vUv = uv;
      vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
      vNormalView = normalize(normalMatrix * normal);
      vViewDir = normalize(-mvPos.xyz);
      gl_Position = projectionMatrix * mvPos;
    }
  `,fragmentShader:`
        uniform float uTime;
        uniform vec3 uInnerColor;
        uniform vec3 uOuterColor;
        uniform float uIntensity;
        uniform float uSpeed;
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewDir;

        void main() {
          // vUv.y = 1.0 at nozzle exit -> 0.0 at plume tip
          float axial = clamp(vUv.y, 0.0, 1.0);
          // Soft Fresnel core (brightest along centerline, smoothly vanishes at silhouette edge)
          float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
          float radial = pow(ndotv, 1.35);

          // Flowing plasma shock diamonds + subtle high-frequency flicker
          float wave1 = 0.5 + 0.5 * sin(axial * 20.0 + uTime * uSpeed);
          float wave2 = 0.5 + 0.5 * sin(axial * 36.0 + uTime * (uSpeed * 1.45) + vUv.x * 6.2831);
          float shimmer = 0.84 + 0.16 * (wave1 * 0.65 + wave2 * 0.35);

          // Smooth fade at nozzle mouth and long soft tail fade
          float headFade = smoothstep(1.0, 0.90, axial);
          float tailFade = pow(axial, 1.65);

          float alpha = radial * tailFade * headFade * shimmer * uIntensity;
          vec3 col = mix(uOuterColor, uInnerColor, pow(axial, 1.4) * radial);

          gl_FragColor = vec4(col * alpha, alpha);
        }
      `,transparent:!0,depthWrite:!1,blending:2,side:2}),r=new el(.46,2.75,28,12,!0);r.rotateX(-Math.PI/2),r.translate(0,.02,-3.22);let i=new W(r,n(new q(5957887),new q(743679),.95,34));e.add(i);let a=new el(.27,1.85,24,10,!0);a.rotateX(-Math.PI/2),a.translate(0,.02,-2.78);let o=new W(a,n(new q(0xffffff),new q(5171455),1.35,46));e.add(o);let s=new dc(2668799,6,6,1.6);return s.position.set(0,.02,-2.35),e.add(s),{group:e,uniformTime:t}}function uv(e){let t=new rl,n=new hc(38,window.innerWidth/Math.max(1,window.innerHeight),.1,120);n.position.set(0,0,13.5),n.lookAt(0,0,0);let r=new pc(0xfffaf0,3.1);r.position.set(6,7,10),t.add(r);let i=new pc(7391487,1.6);i.position.set(-7,5,-8),t.add(i);let a=new oc(0xd8ecff,1582653,1.05);t.add(a);let o=new H;o.visible=!1,t.add(o);let{group:s,uniformTime:c}=lv(),l=!1,u,d=()=>{let e=Math.tan(U.degToRad(n.fov*.5)),t=n.aspect,r=t=>Math.max(.5,n.position.z-t)*e,i=e=>r(e)*t,a=-13.5,o=-2.2,s=5.4,c=8.4;u=new al([new V(i(a)+6,r(a)*.78+3,a),new V(i(o)*.44,r(o)*.44,o),new V(-.3,-.05,3.2),new V(-i(s)*.72,-r(s)*.62,s),new V(-(i(c)+7.5),-(r(c)*.85+4),c)])};d();let f=new V,p=new V,m=new V(0,1,0),h=new lc,g=new V(0,0,1),_=typeof window<`u`?window.location.hash.trim().toLowerCase():``,v=_===`#farah`||_.startsWith(`#farah&`)||_.startsWith(`#farah/`)||_.startsWith(`#tour=`)||_.startsWith(`#s=`),y={active:!v,phase:v?`idle`:`delay`,startTime:performance.now()/1e3},b={initialDelay:1.8,flyDuration:4.8},x=e=>{let t=e<.5?2*e*e*(1.2-.4*e):1-(-2*e+2)**3*.5,n=Math.max(0,Math.min(.999,t));u.getPoint(n,f),u.getPoint(Math.min(1,n+.015),p),o.position.copy(f),o.up.copy(m),o.lookAt(p);let r=Math.sin(e*Math.PI)*.34-.1;h.setFromAxisAngle(g,r),o.quaternion.multiply(h)},S=e=>{d(),x(0),l?(y.active=!0,y.phase=e>0?`delay`:`fly`,y.startTime=performance.now()/1e3,o.visible=e<=0):(y.active=!0,y.phase=`delay`,y.startTime=performance.now()/1e3,o.visible=!1)},C=new aa,w=new na;return w.setDecoderPath(`/draco/`),C.setDRACOLoader(w),C.load(`./assets/models/alice_spaceship.glb`,e=>{w.dispose();let t=e.scene;t.traverse(e=>{let t=e;if(!t.isMesh||!t.material)return;let n=Array.isArray(t.material)?t.material:[t.material];for(let e of n){let t=e;e.name===`ALICE_CanopyGlass`?(t.transparent=!0,t.opacity=.22,t.depthWrite=!1,t.roughness=.04,t.metalness=.15,t.side=0):e.name===`ALICE_GlowIon`?(t.emissive=new q(2275583),t.emissiveIntensity=2.4):e.name===`ALICE_GlowCore`&&(t.emissive=new q(0xb8f6ff),t.emissiveIntensity=3.2)}}),t.scale.setScalar(.88),o.add(t),s.scale.setScalar(.88),o.add(s),x(0),l=!0,y.active&&(y.startTime=performance.now()/1e3)},void 0,e=>{w.dispose(),I.error(`Failed to load 3D ALICE spaceship:`,e),y.active=!1,y.phase=`idle`}),window.addEventListener(`replay-alice-flyby`,()=>{S(0)}),window.addEventListener(`resize`,function(){n.aspect=window.innerWidth/Math.max(1,window.innerHeight),n.updateProjectionMatrix(),d()}),{update:e=>{if(!y.active||!l)return;let t=performance.now()/1e3,n=t-y.startTime;if(y.phase===`delay`)n>=b.initialDelay&&(y.phase=`fly`,y.startTime=t,x(0),o.visible=!0);else if(y.phase===`fly`){let t=Math.min(n/b.flyDuration,1);x(t),c.value+=Math.min(e??.016,.05);let r=.94+.09*Math.sin(c.value*28);s.scale.set(.88,.88,.88*r),t>=1&&(y.active=!1,y.phase=`idle`,o.visible=!1)}},render:()=>{y.active&&o.visible&&(e.autoClear=!1,e.clearDepth(),e.render(t,n))}}}var dv=A*500;function fv(e,t){let n=U.degToRad(e),r=U.degToRad(t),i=Math.cos(r),a=i*Math.cos(n),o=i*Math.sin(n);return[a,Math.sin(r),-o]}function pv(e){let t=document.createElement(`canvas`);t.width=64,t.height=64;let n=t.getContext(`2d`);if(n.clearRect(0,0,64,64),e===`galaxy`){let e=n.createRadialGradient(32,32,0,32,32,24);e.addColorStop(0,`rgba(130, 225, 255, 0.55)`),e.addColorStop(.5,`rgba(90, 185, 255, 0.16)`),e.addColorStop(1,`rgba(0, 0, 0, 0)`),n.fillStyle=e,n.fillRect(0,0,64,64),n.save(),n.translate(32,32),n.rotate(-.45),n.strokeStyle=`rgba(155, 232, 255, 0.9)`,n.lineWidth=2,n.beginPath(),n.ellipse(0,0,17,9,0,0,Math.PI*2),n.stroke(),n.restore()}else if(e===`nebula`){let e=n.createRadialGradient(32,32,0,32,32,26);e.addColorStop(0,`rgba(255, 130, 195, 0.55)`),e.addColorStop(.5,`rgba(220, 90, 170, 0.18)`),e.addColorStop(1,`rgba(0, 0, 0, 0)`),n.fillStyle=e,n.fillRect(0,0,64,64),n.strokeStyle=`rgba(255, 160, 210, 0.9)`,n.lineWidth=2,n.beginPath(),n.moveTo(32,18),n.lineTo(46,32),n.lineTo(32,46),n.lineTo(18,32),n.closePath(),n.stroke()}else if(e===`core`){let e=n.createRadialGradient(32,32,0,32,32,28);e.addColorStop(0,`rgba(255, 220, 130, 0.75)`),e.addColorStop(.45,`rgba(255, 170, 75, 0.25)`),e.addColorStop(1,`rgba(0, 0, 0, 0)`),n.fillStyle=e,n.fillRect(0,0,64,64),n.strokeStyle=`rgba(255, 225, 145, 0.95)`,n.lineWidth=2,n.beginPath(),n.arc(32,32,12,0,Math.PI*2),n.moveTo(12,32),n.lineTo(24,32),n.moveTo(40,32),n.lineTo(52,32),n.moveTo(32,12),n.lineTo(32,24),n.moveTo(32,40),n.lineTo(32,52),n.stroke()}else{let e=n.createRadialGradient(32,32,0,32,32,24);e.addColorStop(0,`rgba(255, 215, 125, 0.5)`),e.addColorStop(.55,`rgba(240, 185, 90, 0.14)`),e.addColorStop(1,`rgba(0, 0, 0, 0)`),n.fillStyle=e,n.fillRect(0,0,64,64),n.strokeStyle=`rgba(255, 220, 135, 0.9)`,n.lineWidth=2,n.setLineDash([4,3]),n.beginPath(),n.arc(32,32,13,0,Math.PI*2),n.stroke()}let r=new nl(t);return r.needsUpdate=!0,r}async function mv(e){let t=new H;t.name=`DeepSkyObjectsGroup`,t.renderOrder=-2,t.visible=r.showDeepSky,e.add(t);let n=[];t.userData={dsoData:n};try{let e=await fetch(`/assets/deep_sky_objects.json`);if(!e.ok)throw Error(`HTTP ${e.status}`);let r=await e.json(),i={galaxy:[],nebula:[],cluster:[],core:[]};for(let e of r){let[t,r,a]=fv(e.ra,e.dec);e.dirX=t,e.dirY=r,e.dirZ=a,n.push(e),(i[e.category]||i.cluster).push(e)}for(let[e,n]of Object.entries(i)){if(n.length===0)continue;let r=new Float32Array(n.length*3);for(let e=0;e<n.length;e++){let t=n[e];r[e*3]=(t.dirX??0)*dv,r[e*3+1]=(t.dirY??0)*dv,r[e*3+2]=(t.dirZ??0)*dv}let i=new Y;i.setAttribute(`position`,new nc(r,3));let a=new rc({size:e===`core`?28:20,sizeAttenuation:!1,map:pv(e),transparent:!0,opacity:.85,depthWrite:!1,blending:2}),o=new dl(i,a);o.name=`DSO_${e}`,o.frustumCulled=!1,t.add(o)}I.log(`Loaded ${n.length} Deep-Sky Objects (Messier 110 + Galactic landmarks)`)}catch(e){I.warn(`Failed to load Deep-Sky Objects:`,e)}return{group:t,data:n}}function hv(e,t){let n=e.clone().project(t);return n.z<-1||n.z>1?null:{x:(n.x*.5+.5)*window.innerWidth,y:(-(n.y*.5)+.5)*window.innerHeight,z:n.z}}function gv(e,t,n,r,i,a){let o=(n-i)*(n-i)+(r-a)*(r-a);if(o===0)return(e-n)*(e-n)+(t-r)*(t-r);let s=((e-n)*(i-n)+(t-r)*(a-r))/o;s=Math.max(0,Math.min(1,s));let c=n+s*(i-n),l=r+s*(a-r);return(e-c)*(e-c)+(t-l)*(t-l)}function _v(e,t,n,r,i,a=20){let o=null,s=a,c=(r,i,a,c)=>{if(!r||!r.visible)return;for(let e=r.parent;e;e=e.parent)if(!e.visible)return;let l=new V;r.getWorldPosition(l);let u=hv(l,n);if(!u)return;let d=e-u.x,f=t-u.y,p=Math.sqrt(d*d+f*f);p<s&&(s=p,o={type:i,data:a,parentName:c})};return i&&c(i,`sun`,{}),r.forEach(e=>{c(e.mesh,`planet`,e.data),e.moons&&e.moons.forEach(t=>{c(t.mesh,`moon`,t.data,e.data.name)})}),o}var ey={And:`Andromeda`,Ant:`Antlia`,Aps:`Apus`,Aqr:`Aquarius`,Aql:`Aquila`,Ara:`Ara`,Ari:`Aries`,Aur:`Auriga`,Boo:`Boötes`,Cael:`Caelum`,Cam:`Camelopardalis`,Cnc:`Cancer`,CVn:`Canes Venatici`,CMa:`Canis Major`,CMi:`Canis Minor`,Cap:`Capricornus`,Car:`Carina`,Cas:`Cassiopeia`,Cen:`Centaurus`,Cep:`Cepheus`,Cet:`Cetus`,Cha:`Chamaeleon`,Cir:`Circinus`,Col:`Columba`,Com:`Coma Berenices`,CrA:`Corona Australis`,CrB:`Corona Borealis`,crv:`Corvus`,Crt:`Crater`,Cru:`Crux`,Cyg:`Cygnus`,Del:`Delphinus`,Dor:`Dorado`,Dra:`Draco`,Equ:`Equuleus`,Eri:`Eridanus`,For:`Fornax`,Gem:`Gemini`,Gru:`Grus`,Her:`Hercules`,Hor:`Horologium`,Hya:`Hydra`,Hyi:`Hydrus`,Ind:`Indus`,Lac:`Lacerta`,Leo:`Leo`,LMi:`Leo Minor`,Lep:`Lepus`,Lib:`Libra`,Lup:`Lupus`,Lyn:`Lynx`,Lyr:`Lyra`,Men:`Mensa`,Mic:`Microscopium`,Mon:`Monoceros`,Mus:`Musca`,Nor:`Norma`,Oct:`Octans`,Oph:`Ophiuchus`,Ori:`Orion`,Pav:`Pavo`,Peg:`Pegasus`,Per:`Perseus`,Phe:`Phoenix`,Pic:`Pictor`,Psc:`Pisces`,PsA:`Piscis Austrinus`,Pup:`Puppis`,Pyx:`Pyxis`,Ret:`Reticulum`,Sge:`Sagitta`,Sgr:`Sagittarius`,Sco:`Scorpius`,Scl:`Sculptor`,Sct:`Scutum`,Ser:`Serpens`,Sex:`Sextans`,Tau:`Taurus`,Tel:`Telescopium`,Tri:`Triangulum`,TrA:`Triangulum Australe`,Tuc:`Tucana`,UMa:`Ursa Major`,UMi:`Ursa Minor`,Vel:`Vela`,Vir:`Virgo`,Vol:`Volans`,Vul:`Vulpecula`},ty={name:`Sun`,type:`star`,fields:[{label:`Type`,value:`G-type Main Sequence Star (G2V)`},{label:`Radius`,value:`696,340 km (109 x Earth)`},{label:`Mass`,value:`1.989 × 10³⁰ kg (333,000 x Earth)`},{label:`Density`,value:`1.41 g/cm³`},{label:`Surface Gravity`,value:`28 g`},{label:`Surface Temp`,value:`5,500°C`},{label:`Core Temp`,value:`15,000,000°C`},{label:`Rotation`,value:`~27 days (Differential)`},{label:`Age`,value:`4.6 Billion Years`}]};function ny(e,t=2){if(!e)return`0`;let[n,r]=e.toExponential(t).split(`e`),i=parseFloat(n),a=parseInt(r,10),o={0:`⁰`,1:`¹`,2:`²`,3:`³`,4:`⁴`,5:`⁵`,6:`⁶`,7:`⁷`,8:`⁸`,9:`⁹`,"-":`⁻`,"+":``};return`${i} × 10${a.toString().split(``).map(e=>o[e]||e).join(``)}`}function ry(e){if(typeof e!=`number`)return String(e);let t=Math.abs(e);return t>=1e3?e.toLocaleString(`en-US`,{maximumFractionDigits:0}):t>=10?e.toLocaleString(`en-US`,{maximumFractionDigits:1}):e.toLocaleString(`en-US`,{maximumFractionDigits:3})}function iy(e){return e?typeof e==`string`?e:typeof e==`number`?`${(e/9.807).toFixed(2)} g`:e:`N/A`}function ay(e){if(!e.body||!_s||!(e.body in _s))return null;try{let t=r.date instanceof Date?r.date:new Date;if(Number.isNaN(t.getTime()))return{trueAnomaly:`Invalid Date`,velocity:`---`,distanceAU:`---`,lightTime:`---`};let n=_s[e.body],i=fs(n,t),a=ps(n,t,!0),o=1/1440,s=new Date(t.getTime()-6e4),c=new Date(t.getTime()+6e4),l=fs(n,s),u=fs(n,c),d=(u.x-l.x)/(2*o),f=(u.y-l.y)/(2*o),p=(u.z-l.z)/(2*o),m=(Math.sqrt(d**2+f**2+p**2)*149597870.7/86400).toFixed(2),h=Math.sqrt(a.x**2+a.y**2+a.z**2),g=(h*499.00478/60).toFixed(2),_=new V(i.x,i.y,i.z),v=new V(d,f,p),y=new V().crossVectors(_,v),b=new V().crossVectors(v,y),x=_.length(),S=b.clone().divideScalar(.0002959122082855911),C=_.clone().divideScalar(x),w=S.sub(C),T=w.length(),E=0;if(T>1e-6){let e=w.dot(_)/(T*x);E=Math.acos(Math.max(-1,Math.min(1,e)))*180/Math.PI,_.dot(v)<0&&(E=360-E)}else E=0;return{trueAnomaly:E.toFixed(1),velocity:m,distanceAU:h.toFixed(3),lightTime:g}}catch(t){return I.warn(`Error calculating live data for ${e.name}`,t),null}}function oy(){try{let e=r.date instanceof Date?r.date:new Date,t=ps(_s.Sun,e,!0),n=Math.sqrt(t.x**2+t.y**2+t.z**2),i=(n*499.00478/60).toFixed(2);return{distanceAU:n.toFixed(3),lightTime:i}}catch(e){return I.warn(`Error calculating live data for Sun`,e),null}}function sy(e,t,n=null){let r=`<div class="tooltip-container">`;if(r+=`<div class="tooltip-header">${e}</div>`,r+=`<div class="tooltip-content">`,t.length>0)for(let e of t)r+=`
        <div class="tooltip-row">
          <span class="tooltip-label">${e.label}</span>
          <span class="tooltip-value">${e.value}</span>
        </div>`;return n&&(r+=n),r+=`</div></div>`}function cy(e){let t=`<div class="tooltip-live-section"><span class="tooltip-live-title">Live Data</span>`;return e.trueAnomaly&&(t+=`<div class="tooltip-row"><span class="tooltip-label">True Anomaly</span><span class="tooltip-value">${e.trueAnomaly}°</span></div>`),e.velocity&&(t+=`<div class="tooltip-row"><span class="tooltip-label">Helio Velocity</span><span class="tooltip-value">${e.velocity} km/s</span></div>`),e.distanceAU&&(t+=`<div class="tooltip-row"><span class="tooltip-label">Dist to Earth</span><span class="tooltip-value">${e.distanceAU} AU</span></div>`),e.lightTime&&(t+=`<div class="tooltip-row"><span class="tooltip-label">Light Time</span><span class="tooltip-value">${e.lightTime} min</span></div>`),t+=`</div>`}function ly(){let e=ty.fields,t=oy();return sy(`Sun`,e,t?cy(t):null)}function uy(e){let t=`Planet`;e.type===`dwarf`?t=`Dwarf Planet`:e.category&&(t=`Planet (${e.category})`);let n=[{label:`Type`,value:t}],r=`${ry(e.radius*6371)} km`;e.name!==`Earth`&&(r+=` (${ry(e.radius)} x Earth)`);let i=``;if(e.details&&typeof e.details.mass==`number`){let t=e.details.mass/597e22;if(i=`${ny(e.details.mass)} kg`,e.name!==`Earth`){let e=`${ry(t)} x Earth`;t<.01&&(e=`${ny(t)} x Earth`),i+=` (${e})`}}e.details&&(n.push({label:`Year`,value:`${ry(e.period)} days`},{label:`Radius`,value:r},{label:`Mass`,value:i},{label:`Density`,value:e.details.density||`N/A`},{label:`Surface Gravity`,value:iy(e.details.gravity)},{label:`Albedo`,value:e.details.albedo||`N/A`},{label:`Surface Temp`,value:e.details.temp||`N/A`}),n.push({label:`Surface Pressure`,value:e.details.pressure||`N/A`}),n.push({label:`Solar Day`,value:e.details.solarDay||`N/A`},{label:`Sidereal Day`,value:e.details.siderealDay||`N/A`},{label:`Axial Tilt`,value:`${e.axialTilt}°`},{label:`Eccentricity`,value:e.details.eccentricity||`N/A`},{label:`Inclination`,value:e.details.inclination||`N/A`}));let a=ay(e),o=a?cy(a):null;return sy(e.name,n,o)}function dy(e,t){let n=[{label:`Type`,value:`Moon`},{label:`Orbiting`,value:t||`Unknown`}];if(e.diameter&&n.push({label:`Diameter`,value:`${ry(e.diameter)} km`}),e.mass){let t=typeof e.mass==`number`?ny(e.mass):e.mass;n.push({label:`Mass`,value:`${t} kg`})}return e.gravity&&n.push({label:`Surface Gravity`,value:iy(e.gravity)}),e.meanTemp&&n.push({label:`Mean Temp`,value:`${e.meanTemp} K`}),n.push({label:`Orbital Period`,value:`${e.period.toFixed(2)} days`}),e.discoveryYear&&n.push({label:`Discovered`,value:`${e.discoveryYear} (${e.discoveredBy})`}),sy(e.name,n)}function fy(e){let t=e.distance?(e.distance*3.26156).toLocaleString(`en-US`,{maximumFractionDigits:1}):`N/A`,n=e.luminosity?e.luminosity.toLocaleString(`en-US`,{maximumFractionDigits:2}):`N/A`,r=e.name;r||=e.hd?`HD ${e.hd}`:e.hip?`HIP ${e.hip}`:`HR ${e.id}`;let i=e.spectralType||`Unknown`,a=[{label:`Distance`,value:`${t} LY`},{label:`Type`,value:i},{label:`Luminosity`,value:`${n} L☉`}];if(e.constellation){let t=ey[e.constellation]||e.constellation;a.push({label:`Constellation`,value:`${t} (${e.constellation})`})}if(e.temperature&&a.push({label:`Temp`,value:`${Math.round(e.temperature).toLocaleString(`en-US`)} K`}),e.mass&&a.push({label:`Mass`,value:`${e.mass.toLocaleString(`en-US`,{maximumFractionDigits:2})} M☉`}),e.radius&&a.push({label:`Radius`,value:`${e.radius.toLocaleString(`en-US`,{maximumFractionDigits:2})} R☉`}),e.mag!==void 0)a.push({label:`Apparent Mag`,value:e.mag.toFixed(2)});else if(e.luminosity&&e.distance){let t=4.83-2.5*Math.log10(e.luminosity)+5*(Math.log10(e.distance)-1);a.push({label:`Apparent Mag (Est)`,value:t.toFixed(2)})}return e.hip&&a.push({label:`Hipparcos ID`,value:`${e.hip}`}),e.hd&&a.push({label:`HD ID`,value:`${e.hd}`}),!e.hip&&!e.hd&&a.push({label:`Catalog ID`,value:`${e.id}`}),sy(r,a)}function py(e){let t=e.id,n=ey[t]||t,r=[{label:`Code`,value:t},{label:`Full Name`,value:n}];return e.type===`constellation`?r.push({label:`Type`,value:`Constellation Boundary`}):r.push({label:`Type`,value:`Asterism`}),sy(n,r)}function my(e){let t=e.distLy>=1e6?`${(e.distLy/1e6).toLocaleString(`en-US`,{maximumFractionDigits:2})} MLY`:`${e.distLy.toLocaleString(`en-US`)} LY`,n=[{label:`Catalog ID`,value:e.desig?`${e.id} (${e.desig})`:e.id},{label:`Type`,value:e.type},{label:`Distance`,value:t},{label:`Apparent Mag`,value:e.mag.toFixed(1)},{label:`Angular Size`,value:`${e.sizeArcmin}'`},{label:`RA / Dec (J2000)`,value:`${e.ra.toFixed(2)}° / ${e.dec>=0?`+`:``}${e.dec.toFixed(2)}°`}];return sy(e.name&&e.name!==e.id?`${e.id} — ${e.name}`:e.id,n)}function hy(e){try{let t=e.data;switch(e.type){case`sun`:return ly();case`planet`:return uy(t);case`moon`:return dy(t,e.parentName||`Unknown`);case`star`:return fy(t);case`dso`:return my(t);case`asterism`:return py(t);default:return``}}catch(e){return I.error(`Error formatting tooltip:`,e),`Error loading data`}}var gy=10;function _y(e,t,n,i,a,s){let c=document.getElementById(`tooltip`),l=z.createWindow(`object-info`,`Object Info`,{x:20,y:20,width:`300px`,snap:{x:`left`,y:`top`},resizable:{minWidth:250,maxWidth:500,minHeight:200,corner:`bottom-right`},onClose:()=>{}});z.hideWindow(`object-info`);let u=l?.element,d=(e,t,n,r,i,a)=>{let o=n>=1e3?`${(n/1e3).toFixed(2)} Gly`:n>=1?`${n.toFixed(2)} Mly`:`${Math.round(n*1e3).toLocaleString(`en-US`)} ly`,s=i&&i>0?i>=1?`${i.toFixed(1)} Mly`:`${Math.round(i*1e3).toLocaleString(`en-US`)} kly`:``;return`
      <div class="tooltip-header" style="margin-bottom:6px;">
        <strong style="color:#7ce8ff;font-size:13.5px;">${hi(e)}</strong>
        <div style="font-size:11px;opacity:0.75;margin-top:2px;">${hi(t)}</div>
      </div>
      <div style="display:grid;grid-template-columns:auto 1fr;gap:4px 10px;font-size:11.5px;margin-bottom:8px;">
        <span style="opacity:0.65;">Distance:</span><span>${hi(o)}</span>
        ${s?`<span style="opacity:0.65;">Diameter:</span><span>~${hi(s)}</span>`:``}
      </div>
      <div style="font-size:11.5px;line-height:1.45;opacity:0.88;">${hi(r)}</div>
      ${a?`<div style="font-size:10.5px;opacity:0.6;margin-top:6px;color:#8de8ff;">${hi(a)}</div>`:``}
    `};window.addEventListener(mt,e=>{let t=e.detail?.target;if(!t||!l?.content)return;l.content.innerHTML=d(t.name,t.kind,t.distMly,t.summary,t.diameterMly);let n=l.header?.querySelector(`.window-title`);n&&(n.textContent=t.name)});let f=new ml,p=new ul,m=0,h=null;window.addEventListener(`mousemove`,g=>{p.x=g.clientX/window.innerWidth*2-1,p.y=-(g.clientY/window.innerHeight)*2+1;let _=g.clientX,v=g.clientY,y=g.target;if(y&&(y.closest(`.lil-gui`)||y.closest(`.mini-orrery-container`)||y.closest(`.ui-window`)&&r.objectInfoMode===`window`)){r.objectInfoMode===`tooltip`&&c&&(c.style.display=`none`),document.body.style.cursor=`default`;return}if(!c)return;if(r.objectInfoMode===`off`){c.style.display=`none`,u&&(u.style.display=`none`),document.body.style.cursor=`default`;return}let b=null;f.setFromCamera(p,e);let x=ns();if(x){let t=[x.hostMesh,...x.planets.map(e=>e.mesh)];t.forEach(e=>{e.updateWorldMatrix(!0,!1)});let n=f.intersectObjects(t,!1),r=e=>{if(e===x.hostMesh)return{type:`star`,data:{name:`${x.system.host} (${x.system.planets.length} exoplanets)`,dist:x.system.distPc,mag:x.system.vmag??void 0}};let t=x.planets.find(t=>t.mesh===e);return t?{type:`planet`,data:{name:t.rec.name,type:`Exoplanet`,radius:t.rec.radiusEarth??1,period:t.rec.periodDays,details:{temp:t.rec.eqTempK?`${Math.round(t.rec.eqTempK)} K`:void 0}}}:null};if(n.length>0&&(b=r(n[0].object)),!b){let n=20,i=new V;for(let a of t){if(a.getWorldPosition(i),i.project(e),i.z>1||i.z<-1)continue;let t=(i.x*.5+.5)*window.innerWidth,o=(-(i.y*.5)+.5)*window.innerHeight,s=Math.hypot(_-t,v-o);s<n&&(n=s,b=r(a))}}}if(!b){let t=gi();if(t.length>0){let n=18,r=new V;for(let i of t){if(i.mesh.updateWorldMatrix(!0,!1),i.mesh.getWorldPosition(r),r.project(e),r.z>1||r.z<-1)continue;let t=(r.x*.5+.5)*window.innerWidth,a=(-(r.y*.5)+.5)*window.innerHeight,o=Math.hypot(_-t,v-a);o<n&&(n=o,b={type:`planet`,data:{name:i.name,type:i.category.toUpperCase(),details:{temp:i.parentBody?`Orbiting ${i.parentBody}`:void 0}}})}}}let S=e=>{for(let t=e;t;t=t.parent)if(!t.visible)return!1;return!0},C=[];if(!b){S(n)&&C.push(n),t.forEach(e=>{if(S(e.mesh)&&C.push(e.mesh),e.moons)for(let t of e.moons)S(t.mesh)&&C.push(t.mesh)});let e=f.intersectObjects(C,!1);if(e.length>0){let r=e2(e[0].object,t,n);r&&(b=r)}}if(!b){let r=_v(_,v,e,t,n);r&&(b=r)}let w=null;if(!b){let t=performance.now();t-m>=32&&(m=t,h=o(_,v,e,20)),w=h}if(!b&&!w&&i.value?.userData?.deepSkyGroup){let t=i.value.userData.deepSkyGroup,n=t.userData?.dsoData;if(t.visible&&n&&n.length>0){let r=14,i=new V;for(let a=0;a<n.length;a++){let o=n[a];i.set((o.dirX??0)*dv,(o.dirY??0)*dv,(o.dirZ??0)*dv),i.applyMatrix4(t.matrixWorld);let s=i.project(e);if(s.z>1||s.z<-1)continue;let c=(s.x*.5+.5)*window.innerWidth,l=(-(s.y*.5)+.5)*window.innerHeight,u=Math.hypot(_-c,v-l);u<r&&(r=u,b={data:o,type:`dso`})}}}if(!b&&!w){let t=i.value;if(t){let n=t.userData.manager,i=15,a=[];if(n){let r=n.getOctrees();if(r.length>0){f.setFromCamera(p,e);let n=new ru().copy(t.matrixWorld).invert(),i=f.ray.origin.clone().applyMatrix4(n),o=new fl().getNormalMatrix(n),s=f.ray.direction.clone().applyMatrix3(o).normalize(),c=new eu(i,s);for(let e of r){let t=e.queryRay(c,5e4);for(let e=0;e<t.length;e++)a.push(t[e])}}}for(let n of a){let a=n.data,o;if(!a||a.mag!==void 0&&r.magnitudeLimit!==void 0&&a.mag>r.magnitudeLimit)continue;o=n.position?n.position.clone():new V((a.x??0)*A,(a.z??0)*A,-(a.y??0)*A),o.applyMatrix4(t.matrixWorld);let s=o.clone().project(e);if(s.z>1||s.z<-1)continue;let c=(s.x*.5+.5)*window.innerWidth,l=(-(s.y*.5)+.5)*window.innerHeight,u=_-c,d=v-l,f=Math.sqrt(u*u+d*d);f<i&&(i=f,b={data:a,type:`star`})}}}if(!b){let t=[];a?.visible&&t.push(a),s?.visible&&t.push(s);let n=gy;t.forEach(t=>{t.children.forEach(t=>{if(!(t instanceof sc))return;let r=t.geometry.attributes.position,i=new V,a=new V;for(let o=0;o<r.count-1;o++){i.fromBufferAttribute(r,o),a.fromBufferAttribute(r,o+1),i.applyMatrix4(t.matrixWorld),a.applyMatrix4(t.matrixWorld);let s=i.clone().project(e),c=a.clone().project(e);if(s.z<-1||s.z>1||c.z<-1||c.z>1)continue;let l=(s.x*.5+.5)*window.innerWidth,u=(-(s.y*.5)+.5)*window.innerHeight,d=(c.x*.5+.5)*window.innerWidth,f=(-(c.y*.5)+.5)*window.innerHeight,p=gv(_,v,l,u,d,f);p<n*n&&(n=Math.sqrt(p),b={type:`asterism`,data:t.userData})}})})}if(w&&!b){document.body.style.cursor=`pointer`;let e=d(w.name,w.typeLabel,w.distMly,w.summary,w.diameterMly,`Click to select · Double-click to fly there`);if(r.objectInfoMode===`tooltip`){c.innerHTML=e,c.style.display=`block`,u&&(u.style.display=`none`);let t=c.offsetWidth,n=c.offsetHeight,r=_+15,i=v+15;r+t>window.innerWidth&&(r=_-t-15),i+n>window.innerHeight&&(i=v-n-15),c.style.left=`${Math.max(15,r)}px`,c.style.top=`${Math.max(15,i)}px`}else if(r.objectInfoMode===`window`){c.style.display=`none`;let t=z.getWindow(`object-info`);if(t&&t.element.style.display!==`none`&&l?.content){l.content.innerHTML=e;let t=l.header?.querySelector(`.window-title`);t&&(t.textContent=w.name)}}}else if(b){document.body.style.cursor=`pointer`;let e=hy(b);if(r.objectInfoMode===`tooltip`){c.innerHTML=e,c.style.display=`block`,u&&(u.style.display=`none`);let t=c.offsetWidth,n=c.offsetHeight,r=_+15,i=v+15;r+t>window.innerWidth&&(r=_-t-15),i+n>window.innerHeight&&(i=v-n-15),r<0&&(r=15),i<0&&(i=15),c.style.left=`${r}px`,c.style.top=`${i}px`}else if(r.objectInfoMode===`window`){c.style.display=`none`;let t=z.getWindow(`object-info`);if(t&&t.element.style.display!==`none`)l?.content&&(l.content.innerHTML=e);else return;let n=`Object Info`;if(b.type===`planet`||b.type===`moon`)n=b.data.name;else if(b.type===`sun`)n=`Sun`;else if(b.type===`star`){let e=b.data;n=e.name||`HD ${e.id}`}else if(b.type===`dso`){let e=b.data;n=e.name&&e.name!==e.id?`${e.id} — ${e.name}`:e.id}else b.type===`asterism`&&(n=b.data.id);if(l?.header){let e=l.header.querySelector(`.window-title`);e&&(e.textContent=n)}}}else c.style.display=`none`,document.body.style.cursor=`default`})}function e2(e,t,n){if(e.userData&&e.userData.type===`asterism`)return{type:`asterism`,data:e.userData};let r=e;for(;r;){if(r===n)return{type:`sun`,data:{}};for(let e of t){if(e.mesh===r)return{type:`planet`,data:e.data,parentName:void 0};if(e.moons){for(let t of e.moons)if(t.mesh===r)return{type:`moon`,data:t.data,parentName:e.data.name}}}r=r.parent}return null}function t2(e,t){let n=new H;n.visible=r.showZodiacSigns||!1,e.add(n);let i=`/assets/zodiac_signs_sheet.webp`;return I.log(`ZodiacSigns: Loading texture from`,i),t.load(i,e=>{I.log(`ZodiacSigns: Texture loaded successfully`),e.colorSpace=nu;let t=5e3;pf.forEach((r,i)=>{let a=e.clone();a.needsUpdate=!0;let o=i%4,s=2-Math.floor(i/4);a.repeat.set(.25,.333),a.offset.set(o*.25,s*.333);let c=new tl({map:a,transparent:!0,opacity:.8,color:0xffffff,depthWrite:!1,blending:2}),l=new ou(c);l.scale.set(t,t,1),l.visible=!1,l.userData={zodiacIndex:i,zodiacId:mf[i]},n.add(l)}),n2(n)},void 0,e=>{I.error(`ZodiacSigns: Error loading texture`,e)}),n}async function n2(e){if(!e)return;let t=A*100,n=t*.08,r=23.44*Math.PI/180;e.children.forEach((e,i)=>{let a=e;if(!a.isSprite)return;let o=0+i*Math.PI/6+Math.PI/12,s=t*Math.cos(o),c=t*Math.sin(o),l=s,u=c*Math.cos(r)-0*Math.sin(r),d=c*Math.sin(r)+0*Math.cos(r);a.position.set(l,d,-u),a.scale.set(n,n,1),a.visible=!0}),I.log(`ZodiacSigns: Aligned signs in perfect circle on ecliptic`)}var $=new class{dock;items;constructor(){this.dock=document.createElement(`div`),this.dock.className=`menu-dock`,this.dock.setAttribute(`role`,`toolbar`),this.dock.setAttribute(`aria-label`,`Main Controls`),document.body.appendChild(this.dock),this.items=new Map}addSeparator(){let e=document.createElement(`div`);e.className=`dock-sep`,e.setAttribute(`aria-hidden`,`true`),this.dock.appendChild(e)}addItem(e,t,n,r,i){if(this.items.has(e)){let t=this.items.get(e);t&&this.dock.removeChild(t),this.items.delete(e)}let a=document.createElement(`button`);a.type=`button`,a.className=`dock-item`,a.dataset.dockId=e,a.setAttribute(`aria-label`,n),a.innerHTML=`<span class="dock-icon" aria-hidden="true">${t}</span><span class="dock-tooltip">${n}${i?`<kbd class="dock-kbd">${i}</kbd>`:``}</span>`,a.addEventListener(`click`,()=>{r(),this.updateActiveState(e)}),this.dock.appendChild(a),this.items.set(e,a)}updateActiveState(e){}setActive(e,t){let n=this.items.get(e);n&&(n.classList.toggle(`active`,t),n.setAttribute(`aria-pressed`,String(t)))}},r2=`(max-width: 768px), (max-width: 960px) and (max-height: 500px), (pointer: coarse) and (max-height: 540px)`,i2=[`explorer-window`,`visual-tools`,`time-window`,`radar-window`,`object-info`,`music-window`,`earth-atlas-window`];function a2(e){if(typeof window>`u`||typeof document>`u`||document.getElementById(`mobile-nav-bar`))return;let t=window.matchMedia(r2),n=t.matches,r=null,i=`info`,a=!1,o=new Map,s=document.createElement(`nav`);s.id=`mobile-nav-bar`,s.className=`mobile-nav-bar`,s.setAttribute(`aria-label`,`Mobile Navigation`),s.innerHTML=`
    <button type="button" class="mnav-btn" data-mtab="explore"><span class="mnav-ico">🔍</span><span class="mnav-lbl">Explorer</span></button>
    <button type="button" class="mnav-btn" data-mtab="visual"><span class="mnav-ico">👁️</span><span class="mnav-lbl">Visual Tools</span></button>
    <button type="button" class="mnav-btn" data-mtab="time"><span class="mnav-ico">⏱️</span><span class="mnav-lbl">Time</span></button>
    <button type="button" class="mnav-btn" data-mtab="radar"><span class="mnav-ico">🧭</span><span class="mnav-lbl">Radar</span></button>
    <button type="button" class="mnav-btn" data-mtab="more"><span class="mnav-ico">⋯</span><span class="mnav-lbl">More</span></button>
  `,document.body.appendChild(s);let c=document.createElement(`section`);c.id=`mobile-sheet`,c.className=`mobile-sheet`,c.innerHTML=`
    <div class="msheet-header">
      <div class="msheet-grab" title="Expand / Collapse"><span></span></div>
      <div class="msheet-bar">
        <span class="msheet-title"></span>
        <div class="msheet-actions">
          <button type="button" class="msheet-act-btn" id="msheet-expand-btn" title="Expand / Collapse">⤢</button>
          <button type="button" class="msheet-act-btn" id="msheet-close-btn" title="Close">×</button>
        </div>
      </div>
      <div class="msheet-more-subtabs" id="msheet-more-subtabs" style="display:none;">
        <button type="button" class="msheet-subtab active" data-msub="info">👆 Object Info</button>
        <button type="button" class="msheet-subtab" data-msub="atlas">🌍 Atlas</button>
        <button type="button" class="msheet-subtab" data-msub="nav">🕹️ Navigation</button>
        <button type="button" class="msheet-subtab" data-msub="music">🎵 Music</button>
      </div>
    </div>
    <div class="msheet-body" id="msheet-body"></div>
  `,document.body.appendChild(c);let l=document.createElement(`div`);l.id=`mobile-nav-panel`,l.className=`mobile-nav-panel`,l.style.display=`none`,l.innerHTML=`
    <div class="mnav-section-label">Camera Mode</div>
    <div class="mnav-grid-3">
      <button type="button" class="mnav-chip" data-cmode="orbit">Orbit</button>
      <button type="button" class="mnav-chip" data-cmode="freefly">Free-Fly</button>
      <button type="button" class="mnav-chip" data-cmode="surface">Surface</button>
    </div>
    <div class="mnav-section-label">Quick Controls</div>
    <div class="mnav-grid-2">
      <button type="button" class="mnav-chip" id="mnav-level">📐 Level Horizon</button>
      <button type="button" class="mnav-chip" id="mnav-autoorbit">🔄 Auto-Orbit</button>
      <button type="button" class="mnav-chip" id="mnav-geolock">🛰️ Stationary</button>
      <button type="button" class="mnav-chip" id="mnav-share">🔗 Share Link</button>
      <button type="button" class="mnav-chip" id="mnav-cinema">🎬 Cinema Mode</button>
      <button type="button" class="mnav-chip" id="mnav-home">🏠 Reset View</button>
    </div>
  `;let u=document.createElement(`button`);u.type=`button`,u.id=`mobile-cinema-exit`,u.className=`mobile-cinema-exit`,u.textContent=`👁️ UI`,u.title=`Cinema Mode`,u.addEventListener(`click`,()=>{la(),u.classList.toggle(`visible`,document.body.classList.contains(`cinema-mode`))}),document.body.appendChild(u);let d=c.querySelector(`.msheet-title`),f=c.querySelector(`#msheet-body`),p=c.querySelector(`.msheet-header`),m=c.querySelector(`#msheet-expand-btn`),h=c.querySelector(`#msheet-close-btn`),g=c.querySelector(`#msheet-more-subtabs`),_=Array.from(s.querySelectorAll(`.mnav-btn`)),v=Array.from(g.querySelectorAll(`.msheet-subtab`)),y=()=>{let e=es();l.querySelectorAll(`[data-cmode]`).forEach(t=>{t.classList.toggle(`active`,t.dataset.cmode===e)}),l.querySelector(`#mnav-autoorbit`)?.classList.toggle(`active`,_o()),l.querySelector(`#mnav-geolock`)?.classList.toggle(`active`,lt());let t=!!de(),n=l.querySelector(`#mnav-geolock`);n&&(n.disabled=!t)};l.querySelectorAll(`[data-cmode]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.cmode;da(t),y(),w()})}),l.querySelector(`#mnav-level`)?.addEventListener(`click`,()=>{to(),w()}),l.querySelector(`#mnav-autoorbit`)?.addEventListener(`click`,()=>{io(),y()}),l.querySelector(`#mnav-geolock`)?.addEventListener(`click`,()=>{_e(!lt()),y()}),l.querySelector(`#mnav-share`)?.addEventListener(`click`,()=>{ma()}),l.querySelector(`#mnav-cinema`)?.addEventListener(`click`,()=>{w(),la(),u.classList.toggle(`visible`,document.body.classList.contains(`cinema-mode`))}),l.querySelector(`#mnav-home`)?.addEventListener(`click`,()=>{w(),e.onResetHome()});let b=()=>{for(let e of i2){let t=z.getWindow(e);if(!t)continue;t.element.classList.remove(`mobile-docked-window`);let n=o.get(e);n&&t.element.parentNode!==n.parent&&n.parent.insertBefore(t.element,n.nextSibling)}l.parentNode===f&&f.removeChild(l)},x=e=>{b();let t=z.getWindow(e);if(t){!o.has(e)&&t.element.parentElement&&o.set(e,{parent:t.element.parentElement,nextSibling:t.element.nextSibling});for(let t of i2)if(t!==e){let e=z.getWindow(t);e&&e.element.style.display!==`none`&&z.hideWindow(t)}t.element.classList.add(`mobile-docked-window`),f.appendChild(t.element),z.showWindow(e)}},S={explore:`Explorer`,visual:`Visual Tools`,time:`Time & Speed`,radar:`Radar`,more:`More`},C=()=>{if(!n||!r)c.classList.remove(`open`,`expanded`),_.forEach(e=>{e.classList.remove(`active`)});else{if(d.textContent=S[r],g.style.display=r===`more`?`flex`:`none`,_.forEach(e=>{e.classList.toggle(`active`,e.dataset.mtab===r)}),r===`explore`)x(`explorer-window`);else if(r===`visual`)x(`visual-tools`);else if(r===`time`)x(`time-window`);else if(r===`radar`)x(`radar-window`);else if(r===`more`){if(v.forEach(e=>{e.classList.toggle(`active`,e.dataset.msub===i)}),i===`info`)x(`object-info`);else if(i===`atlas`)x(`earth-atlas-window`);else if(i===`music`)x(`music-window`);else{b();for(let e of i2){let t=z.getWindow(e);t&&t.element.style.display!==`none`&&z.hideWindow(e)}l.style.display=`flex`,f.appendChild(l),y()}}c.classList.add(`open`),c.classList.toggle(`expanded`,a),m.textContent=a?`⤡`:`⤢`}},w=()=>{if(r=null,a=!1,c.classList.remove(`open`,`expanded`),_.forEach(e=>{e.classList.remove(`active`)}),b(),n)for(let e of i2){let t=z.getWindow(e);t&&t.element.style.display!==`none`&&z.hideWindow(e)}};_.forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.mtab;r===t?w():(r=t,a=!1,C())})}),v.forEach(e=>{e.addEventListener(`click`,()=>{i=e.dataset.msub,C()})}),m.addEventListener(`click`,()=>{a=!a,c.classList.toggle(`expanded`,a),m.textContent=a?`⤡`:`⤢`}),h.addEventListener(`click`,()=>w()),window.addEventListener(`whiterabbit:mobile-open-atlas`,()=>{n&&(r=`more`,i=`atlas`,a=!0,C())});let T=0;p.addEventListener(`touchstart`,e=>{e.touches.length===1&&(T=e.touches[0].clientY)},{passive:!0}),p.addEventListener(`touchend`,e=>{if(e.changedTouches.length!==1)return;let t=e.changedTouches[0].clientY-T;t<-36&&!a?(a=!0,c.classList.add(`expanded`),m.textContent=`⤡`):t>44&&(a?(a=!1,c.classList.remove(`expanded`),m.textContent=`⤢`):w())},{passive:!0}),f.addEventListener(`click`,e=>{if(!n)return;let t=e.target;t&&t.closest(`#btn-go-to-event, .tour-play-btn, .tour-card, .finder-btn-primary, .story-btn`)&&window.setTimeout(()=>{n&&r===`explore`&&w()},80)}),window.addEventListener(`whiterabbit:tour-started`,()=>{n&&(w(),document.body.classList.add(`mobile-tour-active`))}),window.addEventListener(`whiterabbit:tour-ended`,()=>{document.body.classList.remove(`mobile-tour-active`)});let E=()=>{if(n=t.matches,document.body.classList.toggle(`is-mobile`,n),!n)r=null,a=!1,c.classList.remove(`open`,`expanded`),_.forEach(e=>{e.classList.remove(`active`)}),b(),u.classList.remove(`visible`);else for(let e of i2){let t=z.getWindow(e);t&&t.element.style.display!==`none`&&z.hideWindow(e)}};t.addEventListener(`change`,E),E()}var o2=`whiterabbit:ui-prefs-changed`,s2=`whiterabbit_ui_prefs_v1`,c2={showTelemetryStrip:!0,showSelectionReticle:!0,showQuickbar:!0,showWelcomeChips:!0,showContextBar:!0,showPhotoStamp:!0},l2=null;function u2(){let e={...c2};try{if(typeof window<`u`&&window.localStorage){let t=window.localStorage.getItem(s2);if(t){let n=JSON.parse(t);for(let t of Object.keys(c2))typeof n[t]==`boolean`&&(e[t]=n[t])}}}catch{}return e}function d2(){return l2||=u2()}function f2(e,t){let n=d2();if(n[e]!==t){n[e]=t;try{typeof window<`u`&&window.localStorage&&window.localStorage.setItem(s2,JSON.stringify(n))}catch{}typeof window<`u`&&window.dispatchEvent(new CustomEvent(o2,{detail:{key:e,value:t,prefs:{...n}}}))}}var p2=`whiterabbit_passport_v1`,m2=[{id:`sun`,label:`Sun & Solar Flares`,category:`solar`,wonder:`5,500 °C boiling photosphere framed by magnetic plasma prominences and the K-corona.`,action:{kind:`sun`}},{id:`mercury`,label:`Mercury`,category:`solar`,wonder:`Cratered innermost world with a colossal iron core spanning 85% of its radius.`,action:{kind:`body`,name:`Mercury`}},{id:`venus`,label:`Venus`,category:`solar`,wonder:`Super-rotating sulfuric-acid cloud decks hiding a 462 °C volcanic greenhouse world.`,action:{kind:`body`,name:`Venus`}},{id:`earth`,label:`Earth`,category:`solar`,wonder:`Our pale blue oasis with live weather clouds, oceans, and an interactive Earth Atlas.`,action:{kind:`body`,name:`Earth`}},{id:`moon`,label:`The Moon`,category:`solar`,wonder:`High-resolution lunar highlands and maria — try landing on the surface!`,action:{kind:`body`,name:`Moon`}},{id:`mars`,label:`Mars`,category:`solar`,wonder:`Red desert canyons of Valles Marineris and Olympus Mons beneath a dusty twilight limb.`,action:{kind:`body`,name:`Mars`}},{id:`jupiter`,label:`Jupiter & Auroras`,category:`solar`,wonder:`Giant swirling cloud bands crowned by electric cyan-violet magnetic polar auroras.`,action:{kind:`body`,name:`Jupiter`}},{id:`saturn`,label:`Saturn's Rings`,category:`solar`,wonder:`Cassini-grade ringlets, sharp planet shadows, and glittering 3D orbiting ice boulders.`,action:{kind:`body`,name:`Saturn`}},{id:`uranus`,label:`Uranus (98° Tilt)`,category:`solar`,wonder:`Ice giant rolling on its side with 13 razor-thin dark rings and a bright Epsilon ring.`,action:{kind:`body`,name:`Uranus`}},{id:`pluto`,label:`Pluto's Blue Haze`,category:`solar`,wonder:`Nitrogen-ice heart Tombaugh Regio wrapped in a backlit New Horizons electric-blue haze.`,action:{kind:`body`,name:`Pluto`}},{id:`io`,label:`Io Volcanoes`,category:`moons`,wonder:`Most volcanically active world in the Solar System — glowing lava calderas on the nightside.`,action:{kind:`body`,name:`Io`}},{id:`europa`,label:`Europa`,category:`moons`,wonder:`Fractured water-ice crust hiding a deep global saltwater ocean warmed by Jupiter.`,action:{kind:`body`,name:`Europa`}},{id:`enceladus`,label:`Enceladus Geysers`,category:`moons`,wonder:`Cryovolcanic water-ice plumes erupting from Saturn moon south-polar Tiger Stripes.`,action:{kind:`body`,name:`Enceladus`}},{id:`titan`,label:`Titan's Haze`,category:`moons`,wonder:`Thick golden nitrogen-tholin atmosphere over liquid methane lakes and rivers.`,action:{kind:`body`,name:`Titan`}},{id:`triton`,label:`Triton`,category:`moons`,wonder:`Captured Kuiper Belt world orbiting Neptune backwards beneath a thin nitrogen frost veil.`,action:{kind:`body`,name:`Triton`}},{id:`m42`,label:`Orion Nebula (M42)`,category:`milkyWay`,wonder:`Nearest massive star-forming nursery (1,344 ly) sculpted by young Trapezium stars.`,action:{kind:`dso`,id:`m42`}},{id:`m1`,label:`Crab Nebula (M1)`,category:`milkyWay`,wonder:`Expanding supernova remnant from AD 1054 powered by a rapidly spinning neutron pulsar.`,action:{kind:`dso`,id:`m1`}},{id:`sirius`,label:`Sirius A & B Binary`,category:`milkyWay`,wonder:`Brightest star in Earth sky locked in a 50-year dance with dense white dwarf Sirius B.`,action:{kind:`binary`,id:`sirius`}},{id:`gaia_bh1`,label:`Gaia-BH1 Black Hole`,category:`milkyWay`,wonder:`Nearest known dormant stellar-mass black hole (1,560 ly), discovered by ESA Gaia.`,action:{kind:`binary`,id:`gaia_bh1`}},{id:`sgr_a`,label:`Sagittarius A*`,category:`milkyWay`,wonder:`4-million-solar-mass supermassive black hole at the heart of our Milky Way.`,action:{kind:`dso`,id:`sgr_a`}},{id:`m31`,label:`Andromeda (M31)`,category:`universe`,wonder:`One trillion stars 2.54 million light-years away — our grand neighbor spiral galaxy.`,action:{kind:`extragalactic`,id:`m31`}},{id:`ngc1300`,label:`NGC 1300 Barred Spiral`,category:`universe`,wonder:`Archetypal barred spiral galaxy (61 Mly) — zoom in close to fly through 14,000 3D stars!`,action:{kind:`namedGalaxy`,name:`NGC 1300`}},{id:`shapley`,label:`Shapley Supercluster`,category:`universe`,wonder:`Colossal supercluster knot at 650 Mly anchored inside the 3D Cosmic Web.`,action:{kind:`extragalactic`,id:`shapley`}},{id:`cmb_horizon`,label:`Planck CMB Horizon`,category:`universe`,wonder:`46.3-billion-light-year observable edge — ancient microwave echo 380,000 yr after Big Bang.`,action:{kind:`cmb`}}],h2=new Set(`mercury.venus.earth.moon.mars.phobos.deimos.ceres.vesta.io.europa.ganymede.callisto.titan.enceladus.mimas.tethys.dione.rhea.iapetus.miranda.ariel.umbriel.titania.oberon.triton.pluto.charon`.split(`.`));function g2(){let e=new Set;try{let t=window.localStorage.getItem(p2);if(t){let n=JSON.parse(t);if(Array.isArray(n))for(let t of n)typeof t==`string`&&e.add(t)}}catch{}return e}function _2(e){if(typeof document>`u`||typeof window>`u`||document.getElementById(`wr-quickbar`))return;let{planets:t,sun:n,camera:i,controls:a,syncTopLeftWindows:o}=e,s=g2(),l=null,u=[],d=()=>{es()===`surface`&&da(`orbit`),it({type:`sun`,mesh:n,data:{name:`Sun`,radius:4.65}},i,a)},f=e=>{es()===`surface`&&da(`orbit`);let n=e.toLowerCase();if(n===`sun`)return d(),!0;for(let e of t){if(e.data.name.toLowerCase()===n)return it({type:`planet`,mesh:e.mesh,data:e.data},i,a),!0;if(e.moons){for(let t of e.moons)if(t.data.name.toLowerCase()===n)return it({type:`moon`,mesh:t.mesh,data:t.data},i,a),!0}}return!1},p=()=>{es()===`surface`&&da(`orbit`),gt(a,!0),r.showExtragalactic=!0,r.showCmbHorizon=!0;let e=28e9/3.261563777*A,t=new V(.18,.48,.86).normalize(),n=new V(0,0,0);a.resetMomentum?.(),a.setVirtualTarget?.(n),a.syncGalacticPivot?.(n),a.setVirtualPosition?.(t.multiplyScalar(e))},m=e=>{es()===`surface`&&da(`orbit`),gm().then(t=>{let n=e.toLowerCase(),r=t.find(e=>e.id.toLowerCase()===n||e.name.toLowerCase().includes(n)||e.candidateId?.toLowerCase()===n),o=dh();if(r&&o){let e=o.activateSystem(r);it(e,i,a)}})},g=e=>{es()===`surface`&&da(`orbit`),gt(a,!0),r.showExtragalactic=!0,sn().then(t=>{let n=e.toLowerCase(),r=t.find(e=>e.name.toLowerCase()===n||e.id.toLowerCase()===n);r&&j()?.flyToNamedGalaxy(r,a)})},_=document.createElement(`div`);_.id=`wr-discovery-toast`,_.className=`wr-discovery-toast`,_.setAttribute(`role`,`status`),_.setAttribute(`aria-live`,`polite`),document.body.appendChild(_);let y=(e,t,n=4600)=>{_.innerHTML=`<span class="wr-toast-accent">${e}</span><span class="wr-toast-text">${t}</span>`,_.classList.add(`visible`),l!==null&&window.clearTimeout(l),l=window.setTimeout(()=>{_.classList.remove(`visible`),l=null},n)},b=document.createElement(`span`);b.className=`wr-qb-count`;let x=document.createElement(`div`);x.id=`wr-passport-popover`,x.className=`wr-passport-popover`,x.setAttribute(`role`,`dialog`),x.setAttribute(`aria-label`,`Cosmic Discovery Passport`),document.body.appendChild(x);let S=()=>{let e=m2.length,t=s.size;b.textContent=`${t}/${e}`;let n=Math.round(t/e*100),r=[{cat:`solar`,title:`Solar System`},{cat:`moons`,title:`Active Moons`},{cat:`milkyWay`,title:`Milky Way & Deep Sky`},{cat:`universe`,title:`Extragalactic Universe`}].map(e=>{let t=m2.filter(t=>t.category===e.cat).map(e=>`<button type="button" class="wr-passport-card${s.has(e.id)?` unlocked`:``}" data-milestone-id="${e.id}" title="${e.wonder}"><span class="wr-passport-dot"></span><span class="wr-passport-name">${e.label}</span></button>`).join(``);return`<div><div class="wr-passport-group-title">${e.title}</div><div class="wr-passport-grid">${t}</div></div>`}).join(``);x.innerHTML=`
      <div class="wr-passport-header">
        <div class="wr-passport-title">${B.passport}<span>Cosmic Passport</span></div>
        <span class="wr-passport-progress">${t} / ${e} (${n}%)</span>
      </div>
      <div class="wr-passport-bar-track"><div class="wr-passport-bar-fill" style="width:${n}%"></div></div>
      <div class="wr-passport-list">${r}</div>
    `,x.querySelectorAll(`.wr-passport-card`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.milestoneId,n=m2.find(e=>e.id===t);n&&(ne(),nt(),w(n,!0))})})},C=(e,t=!0)=>{let n=m2.find(t=>t.id===e);n&&(s.has(e)||(s.add(e),function(e){try{window.localStorage.setItem(p2,JSON.stringify([...e]))}catch{}}(s),S(),t&&y(`✦ Discovered (${s.size}/${m2.length})`,`${n.label} — ${n.wonder}`,5200)))},w=(e,t=!1)=>{let n=s.has(e.id);switch(e.action.kind){case`sun`:d();break;case`body`:f(e.action.name);break;case`dso`:gt(a,!0),as(e.action.id,a);break;case`binary`:m(e.action.id);break;case`extragalactic`:gt(a,!0),ce(e.action.id,a);break;case`namedGalaxy`:g(e.action.name);break;case`cmb`:p()}C(e.id,!0),n&&t&&y(`✦ ${e.label}`,e.wonder,4600)},T=document.createElement(`div`);T.id=`wr-quickbar`,T.className=`wr-quickbar`;let E=typeof navigator<`u`&&/Mac|iPhone|iPad/.test(navigator.platform||``)?`⌘K`:`Ctrl K`,D=document.createElement(`button`);D.type=`button`,D.className=`wr-qb-btn wr-qb-search`,D.setAttribute(`aria-label`,`Quick Search Cosmos`),D.innerHTML=`${B.search}<span class="wr-qb-search-label">Search cosmos…</span><kbd class="wr-qb-kbd">${E}</kbd>`;let k=document.createElement(`div`);k.className=`wr-qb-sep`;let N=document.createElement(`button`);N.type=`button`,N.className=`wr-qb-btn wr-qb-surprise`,N.title=`Fly to a random cosmic wonder`,N.innerHTML=`${B.sparkle}<span>Surprise Me</span>`;let te=document.createElement(`div`);te.className=`wr-qb-sep`;let P=document.createElement(`button`);P.type=`button`,P.className=`wr-qb-btn wr-qb-passport`,P.title=`Cosmic Discovery Passport`,P.innerHTML=B.passport,P.appendChild(b),T.append(D,k,N,te,P),document.body.appendChild(T);let ne=()=>{x.classList.remove(`open`),P.classList.remove(`active`)};P.addEventListener(`click`,e=>{e.stopPropagation(),nt();let t=x.classList.toggle(`open`);P.classList.toggle(`active`,t),t&&S()}),N.addEventListener(`click`,e=>{if(e.stopPropagation(),ne(),nt(),u.length===0){let e=m2.filter(e=>!s.has(e.id)),t=e.length>0?[...e]:[...m2];for(let e=t.length-1;e>0;e--){let n=Math.floor(Math.random()*(e+1));[t[e],t[n]]=[t[n],t[e]]}u=t}let t=u.pop();t&&w(t,!0)});let F=document.createElement(`div`);F.id=`wr-cmd-palette`,F.className=`wr-cmd-backdrop`,F.innerHTML=`
    <div class="wr-cmd-dialog" role="dialog" aria-label="Quick Search Cosmos">
      <div class="wr-cmd-input-row">
        ${B.search}
        <input type="text" class="wr-cmd-input" placeholder="Search planets, moons, stars, black holes, galaxies, tours…" autocomplete="off" spellcheck="false" />
        <kbd class="wr-qb-kbd">Esc</kbd>
      </div>
      <div class="wr-cmd-results"></div>
      <div class="wr-cmd-footer">
        <span>↑↓ Navigate · Enter Fly</span>
        <span class="wr-cmd-count"></span>
      </div>
    </div>
  `,document.body.appendChild(F);let re=F.querySelector(`.wr-cmd-input`),ie=F.querySelector(`.wr-cmd-results`),I=F.querySelector(`.wr-cmd-count`),oe=[],se=[],le=!1,L=[],ue=0,pe=()=>{let e=[];e.push({id:`sun`,name:`Sun`,sub:`G2V Main Sequence Star · Photosphere, Corona & Flares`,tag:`Star`,searchKey:`sun sonne star corona flares sol`,run:()=>{d(),C(`sun`,!0)}});for(let n of t){let t=n.data.name,r=n.data.type===`dwarf`?`Dwarf Planet`:`Planet`;if(e.push({id:`body:${t}`,name:t,sub:n.data.category||r,tag:r,searchKey:`${t} ${n.data.category??``}`.toLowerCase(),run:()=>{f(t),C(t.toLowerCase(),!0)}}),n.moons)for(let r of n.moons)e.push({id:`moon:${r.data.name}`,name:r.data.name,sub:`Moon of ${t}`,tag:`Moon`,searchKey:`${r.data.name} ${t} moon`.toLowerCase(),run:()=>{f(r.data.name),C(r.data.name.toLowerCase(),!0)}})}for(let t of ss){let n=t.catalogAliases[0]??t.kind;e.push({id:`dso:${t.id}`,name:t.name,sub:`${n} · ${Math.round(t.distLy).toLocaleString()} ly`,tag:`Nebula / DSO`,searchKey:`${t.name} ${t.catalogAliases.join(` `)} ${t.id} nebula`.toLowerCase(),run:()=>{gt(a,!0),as(t.id,a),C(t.id,!0)}})}for(let t of v){let n=t.distMly>=1e3?`${(t.distMly/1e3).toFixed(2)} Gly`:t.distMly>=1?`${t.distMly.toFixed(1)} Mly`:`${Math.round(t.distMly*1e3)} kly`;e.push({id:`extra:${t.id}`,name:t.name,sub:`${n} · ${t.summary.slice(0,72)}`,tag:t.kind===`quasar`?`Quasar`:`Galaxy`,searchKey:`${t.name} ${t.id} ${t.kind}`.toLowerCase(),run:()=>{gt(a,!0),ce(t.id,a),C(t.id,!0)}})}e.push({id:`cmb`,name:`Planck CMB Horizon`,sub:`46.3 Gly Observable Universe Edge · Cosmic Microwave Background`,tag:`Cosmology`,searchKey:`planck cmb horizon cosmic microwave background observable universe urknall`,run:()=>{p(),C(`cmb_horizon`,!0)}});for(let t of ha)e.push({id:`tour:${t.id}`,name:t.title,sub:t.subtitle,tag:`Tour`,searchKey:`${t.title} ${t.subtitle} tour`.toLowerCase(),run:()=>{ro(t.id)}});return e},me=()=>{le||(le=!0,Promise.all([gm().catch(()=>[]),sn().catch(()=>[])]).then(([e,t])=>{let n=[];for(let t of e)n.push({id:`bin:${t.id}`,name:t.name,sub:`${t.kind===`black_hole`?`Black Hole Binary`:`Binary Star`} · ${Math.round(t.distPc*3.26156).toLocaleString()} ly`,tag:t.kind===`black_hole`?`Black Hole`:`Binary`,searchKey:`${t.name} ${t.id} ${t.candidateId??``} ${t.kind}`.toLowerCase(),run:()=>{let e=dh();if(e){let n=e.activateSystem(t);it(n,i,a),(t.id===`sirius`||t.id===`gaia_bh1`)&&C(t.id,!0)}}});for(let e of t)n.push({id:`ngal:${e.id}`,name:e.name,sub:`${e.hubble} Galaxy · ${e.distMly.toFixed(1)} Mly`,tag:`3D Galaxy`,searchKey:`${e.name} ${e.id} ${e.hubble}`.toLowerCase(),run:()=>{gt(a,!0),r.showExtragalactic=!0,j()?.flyToNamedGalaxy(e,a),e.id===`ngc1300`&&C(`ngc1300`,!0)}});se=n,F.classList.contains(`open`)&&he(re.value)}))},he=e=>{oe.length===0&&(oe=pe());let t=e.trim().toLowerCase(),n=[...oe,...se],r;if(!t)r=[`sun`,`body:Earth`,`body:Saturn`,`body:Jupiter`,`moon:Enceladus`,`body:Pluto`,`dso:m42`,`extra:m31`,`cmb`,`tour:powers_of_ten`].map(e=>oe.find(t=>t.id===e)).filter(e=>!!e);else{let e=[],i=[];for(let r of n)if(r.name.toLowerCase().startsWith(t)?e.push(r):r.searchKey.includes(t)&&i.push(r),e.length+i.length>=60)break;r=[...e,...i].slice(0,18)}L=r,ue=Math.min(ue,Math.max(0,r.length-1)),I.textContent=`${n.length.toLocaleString()} destinations`,r.length===0?ie.innerHTML=`<div class="wr-cmd-empty">No matching celestial object found.</div>`:(ie.innerHTML=r.map((e,t)=>`<button type="button" class="wr-cmd-item${t===ue?` selected`:``}" data-idx="${t}">
            <span class="wr-cmd-item-main">
              <span class="wr-cmd-item-name">${e.name}</span>
              <span class="wr-cmd-item-sub">${e.sub}</span>
            </span>
            <span class="wr-cmd-item-tag">${e.tag}</span>
          </button>`).join(``),ie.querySelectorAll(`.wr-cmd-item`).forEach(e=>{e.addEventListener(`click`,()=>{let t=Number(e.dataset.idx),n=L[t];n&&(_e(),nt(),n.run())})}))},ge=()=>{ne(),nt(),me(),F.classList.add(`open`),re.value=``,ue=0,he(``),requestAnimationFrame(()=>re.focus())},_e=()=>{F.classList.remove(`open`)};D.addEventListener(`click`,e=>{e.stopPropagation(),ge()}),F.addEventListener(`click`,e=>{e.target===F&&_e()}),re.addEventListener(`input`,()=>{ue=0,he(re.value)}),re.addEventListener(`keydown`,e=>{if(e.key===`Escape`)e.preventDefault(),e.stopPropagation(),_e();else if(e.key===`ArrowDown`)e.preventDefault(),L.length>0&&(ue=(ue+1)%L.length,he(re.value));else if(e.key===`ArrowUp`)e.preventDefault(),L.length>0&&(ue=(ue-1+L.length)%L.length,he(re.value));else if(e.key===`Enter`){e.preventDefault();let t=L[ue];t&&(_e(),t.run())}}),window.addEventListener(`keydown`,e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()===`k`)e.preventDefault(),F.classList.contains(`open`)?_e():ge();else if(e.key===`/`&&!e.ctrlKey&&!e.metaKey&&!e.altKey){let t=e.target?.tagName;if(t===`INPUT`||t===`TEXTAREA`||t===`SELECT`)return;e.preventDefault(),ge()}}),document.addEventListener(`click`,e=>{x.classList.contains(`open`)&&!x.contains(e.target)&&!P.contains(e.target)&&ne()});let et=document.createElement(`div`);et.id=`wr-welcome-strip`,et.className=`wr-welcome-strip`,et.innerHTML=`
    <span class="wr-welcome-label">Explore</span>
    <button type="button" class="wr-welcome-chip" data-w="sun">${B.sun}<span>Sun Flares</span></button>
    <button type="button" class="wr-welcome-chip" data-w="saturn">${B.saturn}<span>Saturn's Rings</span></button>
    <button type="button" class="wr-welcome-chip" data-w="earth_land">${B.surface}<span>Land on Earth</span></button>
    <button type="button" class="wr-welcome-chip" data-w="tour">${B.tour}<span>Powers of Ten</span></button>
    <button type="button" class="wr-welcome-close" aria-label="Dismiss">${B.exit}</button>
  `,document.body.appendChild(et);let tt=!1,nt=()=>{tt||(tt=!0,et.classList.add(`hidden`))};et.querySelector(`.wr-welcome-close`)?.addEventListener(`click`,e=>{e.stopPropagation(),nt()}),et.querySelectorAll(`.wr-welcome-chip`).forEach(e=>{e.addEventListener(`click`,t=>{t.stopPropagation(),nt();let n=e.dataset.w;if(n===`sun`){let e=m2.find(e=>e.id===`sun`);e&&w(e,!0)}else if(n===`saturn`){let e=m2.find(e=>e.id===`saturn`);e&&w(e,!0)}else n===`earth_land`?(f(`Earth`),C(`earth`,!1),window.setTimeout(()=>da(`surface`),450)):n===`tour`&&ro(`powers_of_ten`)})}),window.addEventListener(fe,e=>{e.detail?.visible&&nt()});let rt=!1;window.addEventListener(`pointerdown`,e=>{rt=e.target?.tagName===`CANVAS`},{passive:!0}),window.addEventListener(`pointermove`,e=>{rt&&e.buttons>0&&nt()},{passive:!0}),window.addEventListener(`wheel`,e=>{e.target?.tagName===`CANVAS`&&nt()},{passive:!0});let at=document.createElement(`div`);at.id=`wr-context-bar`,at.className=`wr-context-bar`,at.setAttribute(`role`,`toolbar`),at.setAttribute(`aria-label`,`Focused Body Actions`),document.body.appendChild(at);let ot=()=>{let e=de(),t=e?null:ee(),n=es(),r=uo().active;if(!d2().showContextBar||!e&&!t||n===`surface`||r){at.classList.remove(`visible`);return}if(nt(),t){let e=t.name.replace(/</g,`&lt;`).replace(/>/g,`&gt;`),n=t.distMly>=1e3?`${(t.distMly/1e3).toFixed(1)} Gly`:t.distMly>=1?`${t.distMly.toFixed(1)} Mly`:`${Math.round(t.distMly*1e3)}k ly`,r=[];t.refocus&&r.push(`<button type="button" class="wr-ctx-btn" data-ctx="refocus">${B.sparkle}<span>Fly To</span></button>`),r.push(`<button type="button" class="wr-ctx-btn" data-ctx="info">${B.info}<span>Info</span></button>`),r.push(`<button type="button" class="wr-ctx-btn" data-ctx="home">${B.sun}<span>Home</span></button>`),r.push(`<button type="button" class="wr-ctx-btn wr-ctx-exit" data-ctx="exit" title="Clear Target (Esc)" aria-label="Clear Target">${B.exit}</button>`),at.innerHTML=`<span class="wr-ctx-title">${e} · ${n}</span><span class="wr-ctx-sep"></span>${r.join(``)}`,at.classList.add(`visible`),at.querySelectorAll(`.wr-ctx-btn`).forEach(e=>{e.addEventListener(`click`,n=>{n.stopPropagation();let r=e.dataset.ctx;r===`refocus`?t.refocus?.():r===`info`?(z.toggleWindow(`object-info`),o()):r===`home`?(ae(),d()):r===`exit`&&ae()})});return}if(!e){at.classList.remove(`visible`);return}let i=e.data&&`name`in e.data&&typeof e.data.name==`string`?e.data.name:``;if(!i){at.classList.remove(`visible`);return}C(i.toLowerCase(),!0);let s=i.toLowerCase(),l=O(i),u=l&&ct(i),f=h2.has(s)||!!c(i),p=s===`earth`,m=M(i),g=m&&cn(i),_=[];l&&_.push(`<button type="button" class="wr-ctx-btn${u?` active`:``}" data-ctx="cutaway">${B.cutaway}<span>Cutaway</span></button>`),f&&_.push(`<button type="button" class="wr-ctx-btn" data-ctx="land">${B.surface}<span>Surface</span></button>`),p&&_.push(`<button type="button" class="wr-ctx-btn" data-ctx="atlas">${B.atlas}<span>Earth Atlas</span></button>`),m&&_.push(`<button type="button" class="wr-ctx-btn${g?` active`:``}" data-ctx="labels">${B.labels}<span>Labels</span></button>`),_.push(`<button type="button" class="wr-ctx-btn" data-ctx="info">${B.info}<span>Info</span></button>`),_.push(`<button type="button" class="wr-ctx-btn wr-ctx-exit" data-ctx="exit" title="Exit Focus (Esc)" aria-label="Exit Focus">${B.exit}</button>`),at.innerHTML=`<span class="wr-ctx-title">${i}</span><span class="wr-ctx-sep"></span>${_.join(``)}`,at.classList.add(`visible`),at.querySelectorAll(`.wr-ctx-btn`).forEach(e=>{e.addEventListener(`click`,t=>{t.stopPropagation();let n=e.dataset.ctx;n===`cutaway`?(st(i,!ct(i)),ot()):n===`land`?da(`surface`):n===`atlas`?mi():n===`labels`?(h(i,!cn(i)),ot()):n===`info`?(z.toggleWindow(`object-info`),o()):n===`exit`&&gt(a,!1)})})},R=()=>{let e=d2();T.style.display=e.showQuickbar?``:`none`,document.body.classList.toggle(`quickbar-open`,e.showQuickbar),e.showQuickbar||ne(),e.showWelcomeChips?!tt&&!de()&&et.classList.remove(`hidden`):et.classList.add(`hidden`),ot()};window.addEventListener(o2,R),window.addEventListener(_t,ot),window.addEventListener(mt,ot),window.addEventListener(lo,ot),window.addEventListener(`whiterabbit:display-sync`,ot),S(),R()}var e4=149597870.7,t4=3.261563777,n4=499.004784,r4=299792.458;function i4(e){if(!Number.isFinite(e)||e<=0)return{distanceText:`0 km`,lightTimeText:`0 s`};let t=e/50,n=e/A*t4,r,i;if(n>=1e9)r=`${(n/1e9).toFixed(2)} Gly`;else if(n>=1e6){let e=n/1e6;r=e>=100?`${Math.round(e).toLocaleString()} Mly`:`${e.toFixed(2)} Mly`}else if(n>=1e3){let e=n/1e3;r=e>=100?`${Math.round(e).toLocaleString()} kly`:`${e.toFixed(1)} kly`}else if(n>=.1)r=n>=10?`${n.toFixed(1)} ly`:`${n.toFixed(2)} ly`;else if(t>=.01)r=t>=100?`${Math.round(t).toLocaleString()} AU`:t>=10?`${t.toFixed(1)} AU`:`${t.toFixed(2)} AU`;else{let e=t*e4;r=e>=1e6?`${(e/1e6).toFixed(2)}M km`:e>=1e3?`${Math.round(e).toLocaleString()} km`:`${e.toFixed(e>=10?0:1)} km`}if(n>=1e9)i=`${(n/1e9).toFixed(2)} Gyr`;else if(n>=1e6)i=`${(n/1e6).toFixed(1)} Myr`;else if(n>=1e3)i=`${(n/1e3).toFixed(1)} kyr`;else if(n>=1)i=`${n.toFixed(2)} yr`;else{let e=t*n4;if(e>=86400)i=`${(e/86400).toFixed(1)} d`;else if(e>=3600)i=`${Math.floor(e/3600)}h ${Math.floor(e%3600/60)}m`;else if(e>=60)i=`${Math.floor(e/60)}m ${Math.floor(e%60)}s`;else if(e>=.1)i=`${e.toFixed(1)} s`;else{let e=t*e4*1e3/r4;i=e>=1?`${Math.round(e)} ms`:`<1 ms`}}return{distanceText:r,lightTimeText:i}}function a4(e){let{renderer:t,camera:n,controls:i,sun:a}=e;if(typeof document>`u`||typeof window>`u`)return{update:()=>{},capturePhoto:()=>{},toggleShortcuts:()=>{}};let o=document.createElement(`div`);o.id=`wr-telemetry-strip`,o.className=`wr-telemetry-strip`,o.setAttribute(`aria-label`,`Live Telemetry`);let s=document.createElement(`button`);s.type=`button`,s.className=`wr-tel-play`,s.title=`Pause / Resume (Space)`,s.setAttribute(`aria-label`,`Pause / Resume`);let c=document.createElement(`button`);c.type=`button`,c.className=`wr-tel-date`,c.title=`Open Time & Speed`;let l=document.createElement(`span`);l.className=`wr-tel-sep`;let u=document.createElement(`span`);u.className=`wr-tel-target`;let d=document.createElement(`span`);d.className=`wr-tel-dist`;let f=document.createElement(`span`);f.className=`wr-tel-light`,f.title=`One-way light travel time`,o.append(s,c,l,u,d,f),document.body.appendChild(o);let p=()=>{r.stop||r.simulationSpeed===0?(r.stop=!1,r.simulationSpeed===0&&(r.simulationSpeed=1)):r.stop=!0,m()},m=()=>{let e=r.stop||r.simulationSpeed===0;s.innerHTML=e?B.play:B.pause,s.classList.toggle(`paused`,e)};s.addEventListener(`click`,e=>{e.stopPropagation(),p()}),c.addEventListener(`click`,e=>{e.stopPropagation(),z.toggleWindow(`time-window`)});let h=()=>{let e=d2(),t=z.getWindow(`time-window`),n=!!(t&&t.element.style.display!==`none`),r=e.showTelemetryStrip&&!n;o.classList.toggle(`hidden`,!r)},g=document.createElement(`div`);g.id=`wr-selection-reticle`,g.className=`wr-selection-reticle`,g.innerHTML=`
    <span class="wr-ret-corner tl"></span>
    <span class="wr-ret-corner tr"></span>
    <span class="wr-ret-corner bl"></span>
    <span class="wr-ret-corner br"></span>
    <span class="wr-ret-tag"></span>
  `,document.body.appendChild(g);let _=g.querySelector(`.wr-ret-tag`),v=()=>{ua()},y=document.createElement(`div`);y.className=`wr-shutter-flash`,document.body.appendChild(y);let b=`Sun`,x=``,S=``,C=()=>{try{let e=t.domElement,n=e.width,r=e.height,i=document.createElement(`canvas`);i.width=n,i.height=r;let a=i.getContext(`2d`);if(!a)return;if(a.drawImage(e,0,0,n,r),d2().showPhotoStamp){let e=Math.max(18,Math.round(n*.018)),t=Math.max(13,Math.round(r*.016));a.save(),a.font=`600 ${t}px "Space Mono", "Courier New", monospace`;let i=`WHITE RABBIT  ·  ${b.toUpperCase()}  ·  ${S}  ·  ${x}`,o=a.measureText(i),s=Math.round(t*1.9),c=Math.round(o.width+e*1.4);a.fillStyle=`rgba(5, 8, 16, 0.56)`,a.fillRect(e,r-e-s,c,s),a.strokeStyle=`rgba(120, 215, 255, 0.32)`,a.lineWidth=1,a.strokeRect(e+.5,r-e-s+.5,c-1,s-1),a.fillStyle=`rgba(235, 246, 255, 0.92)`,a.textBaseline=`middle`,a.fillText(i,e+Math.round(e*.7),r-e-s/2),a.restore()}y.classList.remove(`active`),y.offsetWidth,y.classList.add(`active`);let o=b.toLowerCase().replace(/[^a-z0-9]+/g,`-`),s=document.createElement(`a`);s.download=`whiterabbit-${o}-${S||`snapshot`}.png`,s.href=i.toDataURL(`image/png`),s.click()}catch(e){console.warn(`[PhotoMode] Snapshot failed:`,e)}},w=document.getElementById(`wr-quickbar`);if(w){let e=document.createElement(`div`);e.className=`wr-qb-sep`;let t=document.createElement(`button`);t.type=`button`,t.className=`wr-qb-btn wr-qb-icon-only`,t.title=`Photo Snapshot (P)`,t.setAttribute(`aria-label`,`Photo Snapshot`),t.innerHTML=B.camera,t.addEventListener(`click`,e=>{e.stopPropagation(),C()});let n=document.createElement(`button`);n.type=`button`,n.className=`wr-qb-btn wr-qb-icon-only`,n.title=`Keyboard Shortcuts (?)`,n.setAttribute(`aria-label`,`Keyboard Shortcuts`),n.innerHTML=B.help,n.addEventListener(`click`,e=>{e.stopPropagation(),v()}),w.append(e,t,n)}window.addEventListener(`keydown`,e=>{let t=e.target?.tagName;t!==`INPUT`&&t!==`TEXTAREA`&&t!==`SELECT`&&(e.ctrlKey||e.metaKey||e.altKey||(e.key===`p`||e.key===`P`)&&(e.preventDefault(),C()))}),window.addEventListener(fe,e=>{e.detail?.id===`time-window`&&h()}),window.addEventListener(o2,()=>{h(),d2().showSelectionReticle||g.classList.remove(`visible`)}),window.addEventListener(mt,()=>{k=0}),m(),h();let T=new V,E=new V,D=new V,O=new V,k=0;return{update:()=>{let e=d2(),t=performance.now(),s=de(),l=s?null:ee();if(e.showSelectionReticle&&(s?.mesh||l)&&es()!==`surface`&&!document.body.classList.contains(`cinema-mode`)){let e=!1,t=1;if(s?.mesh){s.mesh.getWorldPosition(T),e=!0;let n=s.data&&`radius`in s.data&&typeof s.data.radius==`number`?s.data.radius:s.type===`sun`?4.65:1;s.mesh.getWorldScale(O),t=Math.max(1e-6,n*O.x)}else l&&(e=l.getWorldPosition(T),t=Math.max(.001,l.getWorldRadius()));if(e){n.getWorldPosition(E);let e=E.distanceTo(T);if(D.copy(T).project(n),D.z>-1&&D.z<1&&Math.abs(D.x)<=1.05&&Math.abs(D.y)<=1.05){let r=(D.x*.5+.5)*window.innerWidth,i=(-D.y*.5+.5)*window.innerHeight,a=n instanceof hc?U.degToRad(n.fov):Math.PI/4,o=t/Math.max(e,1e-6)*(window.innerHeight/(2*Math.tan(a/2))),s=Math.round(U.clamp(o*2.35,40,280));o>window.innerHeight*(l?.44:.36)?g.classList.remove(`visible`):(g.style.width=`${s}px`,g.style.height=`${s}px`,g.style.transform=`translate3d(${Math.round(r-s/2)}px, ${Math.round(i-s/2)}px, 0)`,g.classList.add(`visible`))}else g.classList.remove(`visible`)}else g.classList.remove(`visible`)}else g.classList.contains(`visible`)&&g.classList.remove(`visible`);if(t-k<120)return;k=t,m();let p=0,h=`Sun`;if(s?.mesh)s.mesh.getWorldPosition(T),n.getWorldPosition(E),p=E.distanceTo(T),s.data&&`name`in s.data&&typeof s.data.name==`string`&&(h=s.data.name);else if(l){h=l.name;let e=i.getVirtualPosition?.();p=e?l.getDistanceScene(e):l.distMly*1e6*(A/t4)}else{let e=i.getVirtualPosition?.();e?p=Math.hypot(e.x,e.y,e.z):(a.getWorldPosition(T),n.getWorldPosition(E),p=E.distanceTo(T))}let{distanceText:v,lightTimeText:y}=i4(p),C=r.date.toISOString().slice(0,10);if(b=h,x=v,S=C,_.textContent!==`${h} · ${v}`&&(_.textContent=`${h} · ${v}`),!e.showTelemetryStrip||o.classList.contains(`hidden`))return;c.textContent!==C&&(c.textContent=C),u.textContent!==h&&(u.textContent=h),d.textContent!==v&&(d.textContent=v);let w=`c · ${y}`;f.textContent!==w&&(f.textContent=w)},capturePhoto:C,toggleShortcuts:v}}var o4=[{type:`Total`,date:new Date(`2020-12-14T16:13:00Z`),region:`Chile · Argentina · South Atlantic`,duration:`2m 10s`,saros:142,highlight:`Swept across northern Patagonia under clear Andean skies.`},{type:`Total`,date:new Date(`2021-12-04T07:33:00Z`),region:`Antarctica · Southern Ocean`,duration:`1m 54s`,saros:152,highlight:`Rare west-to-east totality path across West Antarctica.`},{type:`Total`,date:new Date(`2023-04-20T04:17:00Z`),region:`Western Australia · Timor-Leste · Papua`,duration:`1m 16s`,saros:129,highlight:`Rare hybrid solar eclipse peaking as total over Exmouth, Australia.`},{type:`Total`,date:new Date(`2024-04-08T18:17:00Z`),region:`Mexico · United States · Eastern Canada`,duration:`4m 28s`,saros:139,highlight:`Great North American Eclipse viewed by tens of millions along totality.`},{type:`Total`,date:new Date(`2026-08-12T17:46:00Z`),region:`Greenland · Iceland · Spain · Balearics`,duration:`2m 18s`,saros:126,highlight:`First total solar eclipse visible from mainland Europe since 1999.`},{type:`Total`,date:new Date(`2027-08-02T10:07:00Z`),region:`Spain · Morocco · Egypt (Luxor) · Saudi Arabia`,duration:`6m 23s`,saros:136,highlight:`Longest totality on land of the 21st century, peaking over Luxor, Egypt.`},{type:`Total`,date:new Date(`2028-07-22T02:56:00Z`),region:`Australia (Sydney) · New Zealand`,duration:`5m 10s`,saros:146,highlight:`Totality crosses central Australia directly over downtown Sydney.`},{type:`Total`,date:new Date(`2030-11-25T06:51:00Z`),region:`Namibia · Botswana · South Africa · Australia`,duration:`3m 44s`,saros:133,highlight:`Spans southern Africa, the Indian Ocean, and southern Australia.`},{type:`Annular`,date:new Date(`2020-06-21T06:40:00Z`),region:`Central Africa · Arabian Peninsula · India · China`,duration:`0m 38s`,saros:137,highlight:`Ultra-thin summer solstice Ring of Fire covering 99.4% of the solar disc.`},{type:`Annular`,date:new Date(`2021-06-10T10:42:00Z`),region:`Canada · Greenland · North Pole · Siberia`,duration:`3m 51s`,saros:147,highlight:`Arctic Ring of Fire crossing directly over the geographic North Pole.`},{type:`Annular`,date:new Date(`2023-10-14T18:00:00Z`),region:`United States · Central America · Colombia · Brazil`,duration:`5m 17s`,saros:134,highlight:`Crossed the US Southwest, Yucatan Peninsula, and Amazon Basin.`},{type:`Annular`,date:new Date(`2024-10-02T18:45:00Z`),region:`Easter Island · Southern Chile · Argentina`,duration:`7m 25s`,saros:144,highlight:`Long Pacific Ring of Fire passing directly over Rapa Nui (Easter Island).`},{type:`Annular`,date:new Date(`2026-02-17T12:12:00Z`),region:`Antarctica · Southern Ocean`,duration:`2m 20s`,saros:121,highlight:`Remote polar annular eclipse visible over Concordia Research Station.`},{type:`Annular`,date:new Date(`2027-02-06T16:00:00Z`),region:`Chile · Argentina · South Atlantic · West Africa`,duration:`7m 51s`,saros:131,highlight:`Exceptionally long nearly-8-minute annularity across Patagonia and the Atlantic.`},{type:`Annular`,date:new Date(`2028-01-26T15:08:00Z`),region:`Galapagos · Ecuador · Brazil · Spain (Sunset)`,duration:`10m 27s`,saros:141,highlight:`One of the longest annular solar eclipses of the century (over 10 minutes).`},{type:`Annular`,date:new Date(`2030-06-01T06:28:00Z`),region:`North Africa · Greece · Turkey · Russia · Japan`,duration:`5m 21s`,saros:128,highlight:`Wide Eurasian Ring of Fire path from the Mediterranean to Hokkaido.`}];function s4(e,t,n,i){r.date=new Date(e.date),r.simulationSpeed=1;let a=window.uiState;a?.updateSpeedometer&&a.updateSpeedometer(),setTimeout(()=>{let r=i.find(e=>e.data.name===`Earth`);if(!r){I.error(`Earth not found`);return}r.mesh.updateWorldMatrix(!0,!1);let a=new V().setFromMatrixPosition(r.mesh.matrixWorld),o=r.moons?.find(e=>e.data.name===`Moon`),s,c;if(o?.mesh?(o.mesh.updateWorldMatrix(!0,!1),s=new V().setFromMatrixPosition(o.mesh.matrixWorld).sub(a)):s=r.mesh.position.clone().negate(),s.lengthSq()>1e-12){s.normalize();let e=new V(0,1,0),t=new V().crossVectors(e,s).normalize();c=s.clone().addScaledVector(t,.36).addScaledVector(e,.18).normalize()}it({...r,type:`planet`},t,n,.72,c),I.log(`Navigating to event: ${e.type} - ${e.date.toISOString()}`)},100)}function c4(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function l4(e){let t=mo();return e.toLocaleDateString(t===`en`?`en-US`:t,{year:`numeric`,month:`short`,day:`numeric`,timeZone:`UTC`})}function u4(e,t,n,i,a){document.getElementById(`events-results-dropdown`)?.remove();let o=[...o4].sort((e,t)=>e.date.getTime()-t.date.getTime()),s=`all`,c=null,l=o,u=0,d=document.createElement(`div`);d.className=`finder-root events-root`,d.innerHTML=`
    <div class="finder-search-row">
      <span class="finder-search-icon" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/></svg>
      </span>
      <input type="text" id="events-search-input" class="finder-input" placeholder="Search year, region, Spain, USA, Total…" autocomplete="off" spellcheck="false" />
      <button type="button" class="finder-clear-btn" title="Clear search" aria-label="Clear search">×</button>
    </div>
    <div class="finder-filters" role="tablist" aria-label="Eclipse filters">
      <button type="button" class="finder-pill active" data-filter="all">All (${o.length})</button>
      <button type="button" class="finder-pill" data-filter="total">Total</button>
      <button type="button" class="finder-pill" data-filter="annular">Annular</button>
      <button type="button" class="finder-pill" data-filter="upcoming">Upcoming</button>
    </div>
    <div class="finder-body">
      <div class="finder-list events-list" role="listbox"></div>
      <div class="finder-detail events-detail" style="display:none;"></div>
    </div>
  `,e.appendChild(d);let f=d.querySelector(`#events-search-input`),p=d.querySelector(`.finder-clear-btn`),m=Array.from(d.querySelectorAll(`.finder-pill`)),h=d.querySelector(`.events-list`),g=d.querySelector(`.events-detail`);function _(){let e=f.value.trim().toLowerCase(),t=Date.now();return o.filter(n=>s===`total`&&n.type!==`Total`||s===`annular`&&n.type!==`Annular`||s===`upcoming`&&n.date.getTime()<t?!1:!e||`${n.type} ${l4(n.date)} ${n.date.getUTCFullYear()} ${n.region} ${n.highlight} saros ${n.saros}`.toLowerCase().includes(e))}function v(){h.querySelectorAll(`.finder-item`).forEach((e,t)=>{e.classList.toggle(`active`,t===u)})}function y(){if(c){h.style.display=`none`;return}if(l=_(),u=l.length>0?0:-1,h.innerHTML=``,h.style.display=`flex`,l.length===0){h.innerHTML=`<div class="finder-empty">No solar eclipses match “${c4(f.value.trim())}”</div>`;return}let e=Date.now();l.forEach((t,n)=>{let r=t.type===`Total`,i=t.date.getTime()>=e,a=document.createElement(`div`);a.className=`finder-item find-item${n===u?` active`:``}`,a.setAttribute(`role`,`option`),a.innerHTML=`
        <span class="eclipse-mini-icon ${r?`is-total`:`is-annular`}" aria-hidden="true"></span>
        <div class="finder-item-text">
          <div class="finder-item-name">${c4(l4(t.date))}${i?` <span class="event-upcoming-dot" title="Upcoming"></span>`:``}</div>
          <div class="finder-item-sub">${c4(t.region)} · ${c4(t.duration)}</div>
        </div>
        <span class="finder-item-badge ${r?`badge-total`:`badge-annular`}">${t.type}</span>
      `,a.onmouseenter=()=>{u=n,v()},a.onclick=()=>b(t),h.appendChild(a)})}function b(e){c=e;let a=e.type===`Total`,o=e.date.getTime()>=Date.now();h.style.display=`none`,g.style.display=`flex`,g.innerHTML=`
      <div class="finder-detail-topbar">
        <button type="button" class="finder-back-btn">← All Eclipses</button>
        <span class="finder-detail-badge ${a?`badge-total`:`badge-annular`}">${e.type} Solar Eclipse</span>
      </div>
      <div class="finder-hero">
        <div class="finder-media-box eclipse-visual-box">
          <div class="eclipse-hero-glyph ${a?`is-total`:`is-annular`}">
            <div class="eclipse-corona"></div>
            <div class="eclipse-moon"></div>
          </div>
        </div>
        <div class="finder-hero-info">
          <div class="finder-hero-title">${c4(l4(e.date))}</div>
          <div class="finder-hero-desc">${c4(e.highlight)}</div>
          <div class="finder-actions">
            <button type="button" id="btn-go-to-event" class="finder-btn finder-btn-primary">🌒 Jump to Eclipse</button>
            <button type="button" id="btn-toggle-shadow" class="finder-btn" title="Toggle Moon eclipse shadow: Realistic → Highlight (umbra/penumbra rings) → Off"></button>
          </div>
        </div>
      </div>
      <div class="finder-stats-grid">
        <div class="finder-stat" style="grid-column: 1 / -1;">
          <span class="finder-stat-label">Path / Region</span>
          <span class="finder-stat-value" title="${c4(e.region)}">${c4(e.region)}</span>
        </div>
        <div class="finder-stat">
          <span class="finder-stat-label">Max Duration</span>
          <span class="finder-stat-value">${c4(e.duration)}</span>
        </div>
        <div class="finder-stat">
          <span class="finder-stat-label">Greatest Eclipse</span>
          <span class="finder-stat-value">${c4(function(e){return`${e.toISOString().slice(11,16)} UTC`}(e.date))}</span>
        </div>
        <div class="finder-stat">
          <span class="finder-stat-label">Saros Cycle</span>
          <span class="finder-stat-value">Saros ${e.saros}</span>
        </div>
        <div class="finder-stat">
          <span class="finder-stat-label">Eclipse Type</span>
          <span class="finder-stat-value">${a?`Total (Umbra)`:`Annular (Ring of Fire)`}</span>
        </div>
        <div class="finder-stat">
          <span class="finder-stat-label">Timeline</span>
          <span class="finder-stat-value">${o?`Upcoming`:`Historical`}</span>
        </div>
      </div>
    `;let s=g.querySelector(`.finder-back-btn`),l=g.querySelector(`#btn-go-to-event`),u=g.querySelector(`#btn-toggle-shadow`),d=()=>{let e=r.eclipseShadowMode;e===`highlight`?(u.textContent=`🎯 Shadow: Highlight`,u.classList.add(`active`)):e===`off`?(u.textContent=`☀️ Shadow: Off`,u.classList.remove(`active`)):(u.textContent=`🌑 Shadow: Realistic`,u.classList.remove(`active`))};d(),u.onclick=()=>{let e=[`realistic`,`highlight`,`off`],t=e[(e.indexOf(r.eclipseShadowMode)+1)%e.length];r.eclipseShadowMode=t,d(),un()},window.addEventListener(ai,()=>{document.body.contains(u)&&d()}),s.onclick=()=>{c=null,g.style.display=`none`,y()},l.onclick=()=>{t&&n&&(s4(e,t,n,i),l.textContent=`✓ Jumping to ${e.date.getUTCFullYear()}…`,setTimeout(()=>{document.body.contains(l)&&(l.textContent=`🌒 Jump to Eclipse`)},1600))}}f.addEventListener(`input`,()=>{p.style.display=f.value.length>0?`flex`:`none`,c&&(c=null,g.style.display=`none`),y()}),f.addEventListener(`keydown`,e=>{e.key===`Escape`?(f.value=``,p.style.display=`none`,c=null,g.style.display=`none`,y()):c?e.key===`Enter`&&s4(c,t,n,i):l.length!==0&&(e.key===`ArrowDown`?(e.preventDefault(),u=(u+1)%l.length,v(),h.children[u]?.scrollIntoView({block:`nearest`})):e.key===`ArrowUp`?(e.preventDefault(),u=(u-1+l.length)%l.length,v(),h.children[u]?.scrollIntoView({block:`nearest`})):e.key===`Enter`&&u>=0&&(e.preventDefault(),b(l[u])))}),p.onclick=()=>{f.value=``,p.style.display=`none`,c=null,g.style.display=`none`,y(),f.focus()},m.forEach(e=>{e.onclick=()=>{s=e.dataset.filter||`all`,m.forEach(t=>{t.classList.toggle(`active`,t===e)}),c=null,g.style.display=`none`,y()}}),d.dataset.eventCount=String(o.length),o[0]&&(d.dataset.firstEvent=function(e){let t=e.date.toLocaleDateString(`en-US`,{year:`numeric`,month:`short`,day:`numeric`});return`${e.type} Solar Eclipse — ${t}`}(o[0])),window.addEventListener(ao,()=>{document.body.contains(d)&&(c?b(c):y())}),y()}var d4=new Map,f4=new Map,p4={Sun:`Sun`,Mercury:`Mercury (planet)`,Venus:`Venus`,Earth:`Earth`,Mars:`Mars`,Jupiter:`Jupiter`,Saturn:`Saturn`,Uranus:`Uranus`,Neptune:`Neptune`,Pluto:`Pluto`,Ceres:`Ceres (dwarf planet)`,Eris:`Eris (dwarf planet)`,Haumea:`Haumea`,Makemake:`Makemake`,Sedna:`90377 Sedna`,Quaoar:`50000 Quaoar`,Gonggong:`225088 Gonggong`,Orcus:`90482 Orcus`,Chariklo:`10199 Chariklo`,Arrokoth:`486958 Arrokoth`,"Planet Nine":`Planet Nine`,Styx:`Styx (moon)`,Nix:`Nix (moon)`,Kerberos:`Kerberos (moon)`,Hydra:`Hydra (moon)`,Hiʻiaka:`Hiʻiaka (moon)`,Namaka:`Namaka (moon)`,Dysnomia:`Dysnomia (moon)`,"MK 2":`S/2015 (136472) 1`,Weywot:`Weywot`,Vanth:`Vanth (moon)`,Xiangliu:`Xiangliu (moon)`,Moon:`Moon`,"Tesla Roadster":`Elon Musk's Tesla Roadster`,"67P/Churyumov–Gerasimenko":`67P/Churyumov–Gerasimenko`,"67P/Churyumov-Gerasimenko":`67P/Churyumov–Gerasimenko`,"Halley's Comet":`Halley's Comet`,"1P/Halley":`Halley's Comet`,"Comet Hale–Bopp":`Comet Hale–Bopp`,"C/1995 O1 (Hale-Bopp)":`Comet Hale–Bopp`,"Comet NEOWISE":`Comet NEOWISE`,"C/2020 F3 (NEOWISE)":`Comet NEOWISE`,"C/2023 A3 (Tsuchinshan–ATLAS)":`C/2023 A3 (Tsuchinshan–ATLAS)`,"C/2023 A3 (Tsuchinshan-ATLAS)":`C/2023 A3 (Tsuchinshan–ATLAS)`,"Comet Shoemaker–Levy 9":`Comet Shoemaker–Levy 9`,"D/1993 F2 (Shoemaker-Levy 9)":`Comet Shoemaker–Levy 9`,"101955 Bennu":`101955 Bennu`,"162173 Ryugu":`162173 Ryugu`,"16 Psyche":`16 Psyche`,"65803 Didymos":`65803 Didymos`,"65803 Didymos & Dimorphos":`65803 Didymos`,"243 Ida":`243 Ida`,"243 Ida & Dactyl":`243 Ida`,"25143 Itokawa":`25143 Itokawa`,"433 Eros":`433 Eros`,"99942 Apophis":`99942 Apophis`,ʻOumuamua:`ʻOumuamua`,"1I/ʻOumuamua":`ʻOumuamua`,"2I/Borisov":`2I/Borisov`,"Sgr A*":`Sagittarius A*`,"Sagittarius A* (Galactic Center)":`Sagittarius A*`,"Cygnus X-1 (Black Hole Binary)":`Cygnus X-1`,"Gaia BH1 (Nearest Black Hole)":`Gaia BH1`,"Gaia BH3 (33 M☉ Black Hole)":`Gaia BH3`,"V404 Cygni (Microquasar)":`V404 Cygni`,"Crab Pulsar (PSR B0531+21)":`Crab Pulsar`,"Vela Pulsar (PSR B0833-45)":`Vela Pulsar`,"SGR 1806-20 (Magnetar)":`SGR 1806-20`,"Alpha Centauri A/B + Proxima":`Alpha Centauri`,"Sirius A + Sirius B (White Dwarf)":`Sirius`,"Eta Carinae (Homunculus Nebula)":`Eta Carinae`,"WR 104 (Wolf-Rayet Pinwheel)":`WR 104`,"Stephenson 2-18 (Red Hypergiant)":`Stephenson 2-18`,"UY Scuti (Red Supergiant)":`UY Scuti`,"Barnard 33 — Horsehead Nebula":`Horsehead Nebula`,"NGC 2237 — Rosette Nebula":`Rosette Nebula`,"NGC 6992 — Veil Nebula (Cygnus Loop)":`Veil Nebula`,"NGC 6543 — Cat's Eye Nebula":`Cat's Eye Nebula`,"30 Doradus — Tarantula Nebula (LMC)":`Tarantula Nebula`,"Laniakea Supercluster":`Laniakea Supercluster`,"3C 273 (Nearest Bright Quasar)":`3C 273`,"TON 618 (Hyperluminous Quasar)":`TON 618`,LMC:`Large Magellanic Cloud`,SMC:`Small Magellanic Cloud`,"NGC 5139":`Omega Centauri`,"ω Centauri (NGC 5139)":`Omega Centauri`,"M13 Hercules Cluster":`Messier 13`,"M13 — Great Hercules Cluster":`Messier 13`,"Andromeda Galaxy (M31)":`Andromeda Galaxy`,"Triangulum Galaxy (M33)":`Triangulum Galaxy`,"Bode's Galaxy (M81)":`Messier 81`,"Cigar Galaxy (M82)":`Messier 82`,"Centaurus A (NGC 5128)":`Centaurus A`,"Sculptor Galaxy (NGC 253)":`Sculptor Galaxy`,"Pinwheel Galaxy (M101)":`Pinwheel Galaxy`,"Whirlpool Galaxy (M51)":`Whirlpool Galaxy`,"Sombrero Galaxy (M104)":`Sombrero Galaxy`,"Virgo A (M87)":`Messier 87`,"Coma Cluster (Abell 1656)":`Coma Cluster`,"Great Attractor / Norma Cluster":`Great Attractor`,"NGC 7293 — Helix Nebula":`Helix Nebula`,"NGC 3372 — Carina Nebula":`Carina Nebula`,"Double Cluster (h & χ Persei)":`Double Cluster`,"Starbase (Boca Chica)":`SpaceX Starbase`,"Guiana Space Centre (Kourou)":`Guiana Space Centre`,"Goldstone (DSN)":`Goldstone Deep Space Communications Complex`,"Madrid (DSN)":`Madrid Deep Space Communications Complex`,"Canberra (DSN)":`Canberra Deep Space Communication Complex`,"Apollo 11 (Tranquility Base)":`Apollo 11`,"Apollo 17 (Taurus-Littrow)":`Apollo 17`,"Perseverance Rover (Jezero Crater)":`Perseverance (rover)`,"Ingenuity Helicopter (Jezero Crater)":`Ingenuity (helicopter)`,"Viking 1 Lander (Chryse Planitia)":`Viking 1`,"International Space Station (ISS)":`International Space Station`,"James Webb Space Telescope (JWST)":`James Webb Space Telescope`,"Tiangong Space Station (CSS)":`Tiangong space station`,"DSCOVR (Deep Space Climate Observatory)":`Deep Space Climate Observatory`,"MESSENGER (Mercury Orbiter)":`MESSENGER`,"Magellan (Venus Radar Mapper)":`Magellan (spacecraft)`,"Lunar Reconnaissance Orbiter (LRO)":`Lunar Reconnaissance Orbiter`,"Mars Reconnaissance Orbiter (MRO)":`Mars Reconnaissance Orbiter`,Pollux:`Pollux (star)`,Castor:`Castor (star)`,Atlas:`Atlas (star)`,Electra:`Electra (star)`,Maia:`Maia (star)`,Merope:`Merope (star)`,Taygeta:`Taygeta (star)`,Mimosa:`Beta Crucis`,Hadar:`Beta Centauri`,Polaris:`Polaris`,Rigel:`Rigel`,Sirius:`Sirius`,Vega:`Vega`,Betelgeuse:`Betelgeuse`,Antares:`Antares`,Arcturus:`Arcturus`,Capella:`Capella`,Aldebaran:`Aldebaran`,Spica:`Spica`,Altair:`Altair`,Deneb:`Deneb`,Fomalhaut:`Fomalhaut`,Procyon:`Procyon`,Regulus:`Regulus`,"Alpha Centauri":`Alpha Centauri`,"Proxima Centauri":`Proxima Centauri`,"Barnard's Star":`Barnard's Star`},m4={sun:`sun.webp`,mercury:`mercury.webp`,venus:`venus.webp`,earth:`earth.webp`,mars:`mars.webp`,jupiter:`jupiter.webp`,saturn:`saturn.webp`,uranus:`uranus.webp`,neptune:`neptune.webp`,pluto:`pluto.webp`,charon:`charon.webp`,ceres:`ceres.webp`,vesta:`vesta.webp`,eris:`eris.webp`,haumea:`haumea.webp`,makemake:`makemake.webp`,moon:`moon.webp`,io:`io.webp`,europa:`europa.webp`,ganymede:`ganymede.webp`,callisto:`callisto.webp`,titan:`titan.webp`,enceladus:`enceladus.webp`,rhea:`rhea.webp`,dione:`dione.webp`,tethys:`tethys.webp`,mimas:`mimas.webp`,iapetus:`iapetus.webp`,phoebe:`phoebe.webp`,ariel:`ariel.webp`,umbriel:`umbriel.webp`,titania:`titania.webp`,oberon:`oberon.webp`,puck:`puck.webp`,triton:`triton.webp`,proteus:`proteus.webp`,larissa:`larissa.webp`,phobos:`phobos.webp`,amalthea:`amalthea.webp`};function h4(e){switch((e||``).trim().toUpperCase()[0]){case`O`:return`#8bb4ff`;case`B`:return`#a9c8ff`;case`A`:return`#dceaff`;case`F`:return`#fff5e4`;case`G`:return`#ffe29a`;case`K`:return`#ffb469`;case`M`:return`#ff7948`;case`C`:case`S`:return`#ff6438`;default:return`#d6e6ff`}}function g4(e){let t=(e||``).toLowerCase();return t.includes(`galaxy`)?`#8fc4ff`:t.includes(`planetary`)?`#4ef2d8`:t.includes(`nebula`)||t.includes(`supernova`)||t.includes(`h ii`)?`#ff79b0`:t.includes(`globular`)?`#ffd68a`:t.includes(`cluster`)?`#9cd4ff`:t.includes(`black hole`)?`#ffbb55`:`#79c6ff`}function _4(e,t,n){if(n&&p4[n])return{primary:p4[n]};if(p4[t])return{primary:p4[t]};if(e===`dso`){let e=n||t,r=/^M(\d{1,3})$/i.exec(e.trim());if(r)return{primary:`Messier ${r[1]}`};let i=t.split(/\s+—\s+/);if(i.length>1)return{primary:i[1].trim(),fallback:i[0].trim()};let a=t.replace(/\s*\([^)]*\)\s*$/,``).trim();return a&&a!==t?{primary:a,fallback:t}:{primary:t}}return e===`moon`?{primary:`${t} (moon)`,fallback:t}:e===`dwarf`?{primary:`${t} (dwarf planet)`,fallback:t}:e===`planet`?{primary:t,fallback:`${t} (planet)`}:e===`star`?/^(HIP|HD|HR|TYC|GAIA)\s*\d+/i.test(t.trim())?null:{primary:t,fallback:`${t} (star)`}:{primary:t}}async function e3(e,t=`en`){let n=`https://${t}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(e.replace(/ /g,`_`))}`;try{let r=await fetch(n,{headers:{Accept:`application/json`}});if(!r.ok)return{result:null,isDisambiguation:!1};let i=await r.json();return i.type===`disambiguation`?{result:null,isDisambiguation:!0}:{result:{imageUrl:i.thumbnail?.source??null,extract:i.extract?n3(i.extract,t===`zh`||t===`ja`?180:420):null,pageUrl:i.content_urls?.desktop?.page??null,title:i.title??e},isDisambiguation:!1}}catch{return{result:null,isDisambiguation:!1}}}async function t3(e,t){if(t===`en`)return e;try{let n=`https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(e)}&prop=langlinks&lllang=${encodeURIComponent(t)}&redirects=1&format=json&origin=*`,r=await fetch(n);if(!r.ok)return null;let i=(await r.json()).query?.pages;if(!i)return null;for(let e of Object.values(i)){let t=e.langlinks?.[0]?.[`*`];if(t)return t}}catch{}return null}function n3(e,t){let n=e.replace(/\s+/g,` `).trim();if(n.length<=t)return n;let r=n.slice(0,t),i=Math.max(r.lastIndexOf(`. `),r.lastIndexOf(`。`));if(i>=Math.min(60,Math.floor(t*.3)))return r.slice(0,i+1);let a=n.indexOf(`. `),o=n.indexOf(`。`),s=a>0&&o>0?Math.min(a,o):Math.max(a,o);if(s>0&&s<=t+140)return n.slice(0,s+1);let c=r.lastIndexOf(` `);return`${(c>80?r.slice(0,c):r).replace(/[.,;:\s]+$/,``)}…`}function r3(e,t,n){let r=_4(e,t,n);if(!r)return Promise.resolve({imageUrl:null,extract:null,pageUrl:null,title:null});let i=mo(),a=`${i}:${e}:${r.primary}`,o=d4.get(a);if(o)return Promise.resolve(o);let s=f4.get(a);if(s)return s;let c=(async()=>{if(i!==`en`){let e=await t3(r.primary,i)??(r.fallback?await t3(r.fallback,i):null);if(e){let t=await e3(e,i);if(t.result&&t.result.extract){if(!t.result.imageUrl){let e=await e3(r.primary,`en`);e.result?.imageUrl&&(t.result.imageUrl=e.result.imageUrl)}return d4.set(a,t.result),t.result}}}let e=await e3(r.primary,`en`);if(e.result&&(e.result.imageUrl||e.result.extract))return d4.set(a,e.result),e.result;if(r.fallback){let e=await e3(r.fallback,`en`);if(e.result)return d4.set(a,e.result),e.result}let t={imageUrl:null,extract:null,pageUrl:null,title:null};return d4.set(a,t),t})().finally(()=>{f4.delete(a)});return f4.set(a,c),c}var i3=null,a3=!1,o3=null,s3=!1,c3=null,l3=!1,u3=null,d3=!1;function f3(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function p3(e){let t=[],n=e.radius*6371;if(t.push({label:`Radius`,value:e.name===`Earth`?`${ry(n)} km`:`${ry(n)} km (${ry(e.radius)}× ⊕)`}),e.details&&typeof e.details.mass==`number`){let n=e.details.mass/597e22,r=e.name===`Earth`?``:` (${n<.01?ny(n):ry(n)}× ⊕)`;t.push({label:`Mass`,value:`${ny(e.details.mass)} kg${r}`})}let r=ay(e);if(r?.distanceAU&&t.push({label:`Dist to Earth`,value:`${r.distanceAU} AU`}),r?.lightTime&&t.push({label:`Light Time`,value:`${r.lightTime} min`}),e.period){let n=e.period/365.25;t.push({label:`Orbital Period`,value:n>=2?`${n.toFixed(1)} yr (${Math.round(e.period).toLocaleString()} d)`:`${ry(e.period)} days`})}return e.details?.temp&&t.push({label:`Temperature`,value:e.details.temp}),e.details?.gravity&&t.push({label:`Gravity`,value:iy(e.details.gravity)}),e.details?.solarDay?t.push({label:`Day Length`,value:e.details.solarDay}):e.details?.siderealDay&&t.push({label:`Rotation`,value:e.details.siderealDay}),t.slice(0,8)}function m3(e,t){let n=[{label:`Orbiting`,value:t}];if(e.diameter&&n.push({label:`Diameter`,value:`${ry(e.diameter)} km`}),e.period&&n.push({label:`Orbital Period`,value:`${e.period.toFixed(2)} days`}),e.mass){let t=typeof e.mass==`number`?ny(e.mass):e.mass;n.push({label:`Mass`,value:`${t} kg`})}return e.gravity&&n.push({label:`Gravity`,value:iy(e.gravity)}),e.meanTemp&&n.push({label:`Mean Temp`,value:`${e.meanTemp} K`}),e.discoveryYear&&n.push({label:`Discovered`,value:e.discoveredBy?`${e.discoveryYear} (${e.discoveredBy})`:`${e.discoveryYear}`}),n.slice(0,8)}function h3(e){let t=[];if(e.distance){let n=e.distance*3.26156;t.push({label:`Distance`,value:`${n.toLocaleString(`en-US`,{maximumFractionDigits:n<20?2:1})} ly`})}if(e.spectralType&&t.push({label:`Spectral Class`,value:e.spectralType}),e.mag!==void 0&&t.push({label:`Apparent Mag`,value:e.mag.toFixed(2)}),e.constellation){let n=ey[e.constellation]||e.constellation;t.push({label:`Constellation`,value:`${n} (${e.constellation})`})}e.luminosity&&t.push({label:`Luminosity`,value:`${e.luminosity.toLocaleString(`en-US`,{maximumFractionDigits:2})} L☉`}),e.temperature&&t.push({label:`Surface Temp`,value:`${Math.round(e.temperature).toLocaleString(`en-US`)} K`}),e.radius&&t.push({label:`Radius`,value:`${e.radius.toLocaleString(`en-US`,{maximumFractionDigits:2})} R☉`});let n=[e.hip?`HIP ${e.hip}`:``,e.hd?`HD ${e.hd}`:``].filter(Boolean).join(` · `);return n&&t.push({label:`Catalog`,value:n}),t.slice(0,8)}function g3(e){let t=e.distLy>=1e6?`${(e.distLy/1e6).toLocaleString(`en-US`,{maximumFractionDigits:2})} Mly`:`${e.distLy.toLocaleString(`en-US`)} ly`;return[{label:`Catalog`,value:e.desig?`${e.id} (${e.desig})`:e.id},{label:`Object Type`,value:e.type},{label:`Distance`,value:t},{label:`Apparent Mag`,value:e.mag.toFixed(1)},{label:`Angular Size`,value:`${e.sizeArcmin}'`},{label:`RA / Dec (J2000)`,value:`${e.ra.toFixed(1)}° / ${e.dec>=0?`+`:``}${e.dec.toFixed(1)}°`}]}var _3=[`Sun`,`Earth`,`Moon`,`Mars`,`Jupiter`,`Saturn`,`Neptune`,`Titan`,`Europa`,`Sirius`,`Betelgeuse`,`M31`,`M42`,`Sgr A*`];function e6(e,t,i,o,s,c){document.getElementById(`find-results-dropdown`)?.remove();let l=`all`,u=null,d=[],m=-1,g=0,y=document.createElement(`div`);y.className=`finder-root`,y.innerHTML=`
    <div class="finder-search-row">
      <span class="finder-search-icon" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/></svg>
      </span>
      <input type="text" id="finder-search-input" class="finder-input" placeholder="Search planets, moons, stars, M31, Sgr A*…" autocomplete="off" spellcheck="false" />
      <button type="button" class="finder-clear-btn" title="Clear search" aria-label="Clear search">×</button>
    </div>
    <div class="finder-filters" role="tablist" aria-label="Object categories">
      <button type="button" class="finder-pill active" data-cat="all">All</button>
      <button type="button" class="finder-pill" data-cat="planets">Planets</button>
      <button type="button" class="finder-pill" data-cat="moons">Moons</button>
      <button type="button" class="finder-pill" data-cat="stars">Stars</button>
      <button type="button" class="finder-pill" data-cat="dso">Deep Sky</button>
    </div>
    <div class="finder-body">
      <div class="finder-highlights"></div>
      <div class="finder-list" role="listbox"></div>
      <div class="finder-detail" style="display:none;"></div>
    </div>
  `,e.appendChild(y);let b=y.querySelector(`#finder-search-input`),S=y.querySelector(`.finder-clear-btn`),C=Array.from(y.querySelectorAll(`.finder-pill`)),T=y.querySelector(`.finder-highlights`),E=y.querySelector(`.finder-list`),D=y.querySelector(`.finder-detail`);function k(e,t){return{id:`exo-planet:${e.host}:${t.name}`,name:t.name,wikiName:t.name,kind:`planet`,badge:`Exoplanet`,subtitle:`${e.host} · ${e.distPc.toFixed(1)} pc · ${t.periodDays?`${t.periodDays.toFixed(1)} d`:`${(t.aAu??0).toFixed(3)} AU`}`,color:`#6ce8c2`,fallbackSummary:`Confirmed exoplanet ${t.name} orbiting ${e.host} (${(e.distPc*3.26156).toFixed(1)} light-years away) at ${(t.aAu??0).toFixed(3)} AU.`,object:{mesh:i,data:{name:t.name,radius:1},type:`planet`},getFacts:()=>[{label:`Host Star`,value:e.host},{label:`Distance`,value:`${(e.distPc*3.26156).toFixed(1)} ly`},{label:`Semi-Major Axis`,value:t.aAu?`${t.aAu.toFixed(4)} AU`:`—`},{label:`Orbital Period`,value:t.periodDays?`${t.periodDays.toFixed(2)} d`:`—`},{label:`Radius`,value:t.radiusEarth?`${t.radiusEarth.toFixed(2)} R⊕`:`—`},{label:`Eq. Temp`,value:t.eqTempK?`${Math.round(t.eqTempK)} K`:`—`}],customGoTo:()=>{s&&c&&os(e,t.name,s,c)}}}function ee(e){return{id:`exo:${e.host}`,name:`${e.host} (${e.planets.length} exoplanets)`,wikiName:e.host,kind:`star`,badge:`Exoplanet System`,subtitle:`${e.distPc.toFixed(1)} pc · ${e.planets.map(e=>e.name).slice(0,3).join(`, `)}`,color:`#4de0a8`,fallbackSummary:`Confirmed NASA exoplanet system ${e.host} at ${(e.distPc*3.26156).toFixed(1)} light-years hosting ${e.planets.length} known planet(s).`,object:{mesh:i,data:{name:e.host,radius:5},type:`star`},getFacts:()=>[{label:`Distance`,value:`${(e.distPc*3.26156).toFixed(1)} ly`},{label:`Planets`,value:String(e.planets.length)},{label:`Innermost a`,value:`${(e.planets[0]?.aAu??0).toFixed(3)} AU`},{label:`Eq. Temp`,value:e.planets[0]?.eqTempK?`${e.planets[0].eqTempK} K`:`—`}],customGoTo:()=>{s&&c&&cs(e,s,c)}}}function N(){return{id:`sun`,name:`Sun`,wikiName:`Sun`,kind:`sun`,badge:`G2V Star`,subtitle:`Solar System Center`,color:`#ffdd66`,fallbackSummary:`Our G2V main-sequence star containing 99.86% of the Solar System’s mass, radiating energy from core nuclear fusion.`,object:{mesh:i,data:{name:`Sun`,radius:5},type:`sun`},getFacts:()=>{let e=ty.fields.slice(0,6),t=oy();return t?.distanceAU&&e.push({label:`Dist to Earth`,value:`${t.distanceAU} AU`}),t?.lightTime&&e.push({label:`Light Time`,value:`${t.lightTime} min`}),e.slice(0,8)},spectralType:`G2V`}}function te(e){var t;let n=e.data.type===`dwarf`,r=n?`Dwarf Planet`:e.data.category||`Planet`,i=e.data.period?`${(e.data.period/365.25).toFixed(1)} yr`:``,a=e.data.details?.temp?` · ${e.data.details.temp}`:``;return{id:`planet:${e.data.name}`,name:e.data.name,wikiName:e.data.name,kind:n?`dwarf`:`planet`,badge:r,subtitle:`${r}${i?` · ${i}`:``}${a}`,color:typeof(t=e.data.color)==`string`?t:typeof t==`number`?`#${t.toString(16).padStart(6,`0`)}`:`#7cc8ff`,fallbackSummary:`${e.data.name} is a ${r.toLowerCase()} in our Solar System with a radius of ${ry(e.data.radius*6371)} km.`,object:{mesh:e.mesh,data:e.data,type:`planet`},getFacts:()=>p3(e.data),planetWrapper:e}}function P(e,t){return{id:`moon:${t}:${e.data.name}`,name:e.data.name,wikiName:e.data.name,kind:`moon`,badge:`Moon of ${t}`,subtitle:`Moon of ${t}${e.data.diameter?` · ⌀ ${ry(e.data.diameter)} km`:``}`,color:`#cfd8e6`,fallbackSummary:`${e.data.name} is a natural satellite orbiting ${t} with an orbital period of ${e.data.period.toFixed(2)} days.`,object:{mesh:e.mesh,data:e.data,type:`moon`},getFacts:()=>m3(e.data,t),moonData:e.data}}let ne={M31:`m31`,M33:`m33`,M13:`m13`,M51:`m51`,M81:`m81`,M82:`m82`,M87:`m87`,M101:`m101`,M104:`m104`,LMC:`lmc`,SMC:`smc`,"NGC 5128":`cen_a`,"NGC 5139":`omega_cen`,"NGC 253":`ngc253`};function re(e,t){let n=new W;n.position.set((e.dirX??0)*dv,(e.dirY??0)*dv,(e.dirZ??0)*dv);let i=e.name&&e.name!==e.id?`${e.id} — ${e.name}`:e.id,a=e.distLy>=1e6?`${(e.distLy/1e6).toFixed(1)} Mly`:`${e.distLy.toLocaleString(`en-US`)} ly`,o=rs(e.id),s=ne[e.id.toUpperCase()],l={id:`dso:${e.id}`,name:i,wikiName:e.name&&e.name!==e.id?e.name:e.id,catalogId:e.id,kind:`dso`,badge:o?`${e.type||`Deep Sky`} · 3D`:e.type||`Deep Sky`,subtitle:`${e.type} · ${a} · mag ${e.mag.toFixed(1)}`,color:g4(e.type),fallbackSummary:`${i} is a ${e.type.toLowerCase()} located approximately ${a} from Earth (apparent magnitude ${e.mag.toFixed(1)}).`,object:{mesh:n,data:{name:i,radius:1},type:`star`,onSelect:()=>{t&&!t.visible&&(t.visible=!0,r.showDeepSky=!0,un())}},getFacts:()=>g3(e),dsoType:e.type,customGoTo:()=>{c&&(o&&as(o,c)||s&&ce(s,c)||(t&&(t.visible=!0),r.showDeepSky=!0,un(),he(l),ut(`Centered on ${i} (Sky Chart)`)))}};return l}function ae(e){let t=typeof e.bayer==`string`?e.bayer:``,n=typeof e.constellation==`string`?e.constellation:``,r=t&&n?`${t} ${n}`:t,i=e.name||r||(e.hd?`HD ${e.hd}`:`HIP ${e.hip}`),a=(e.x??0)*A,o=(e.z??0)*A,s=-(e.y??0)*A,c=new W;c.position.set(a,o,s);let l=e.distance?e.distance*3.26156:null,u=l?`${l.toLocaleString(`en-US`,{maximumFractionDigits:+(l<20)})} ly`:``,d=n?ey[n]||n:``,f=e.spectralType||`Star`;return{id:`star:${e.id??i}`,name:i,wikiName:e.name||i,kind:`star`,badge:f,subtitle:[f,u,d].filter(Boolean).join(` · `),color:h4(e.spectralType),fallbackSummary:`${i} is a ${f} star${d?` in ${d}`:``}${u?`, located ${u} from the Solar System`:``}.`,object:{mesh:c,data:{name:i,radius:e.radius||1},type:`star`},getFacts:()=>h3(e),starData:e,spectralType:e.spectralType}}function I(e){let t=e.kind===`black_hole`,n=e.x*A,i=e.z*A,a=-e.y*A,o=new W;o.position.set(n,i,a);let l=e.distPc*3.26156,u=`${l.toLocaleString(`en-US`,{maximumFractionDigits:l<30?2:0})} ly`,d=e.periodDays>=730?`${(e.periodDays/365.25).toFixed(1)} yr`:`${e.periodDays.toFixed(1)} d`;return{id:`dr4bin:${e.id}`,name:e.name,wikiName:e.name.replace(/\s*A\s*\/\s*B/i,``).replace(/^Gaia-BH(\d+)/i,`Gaia BH$1`),kind:`star`,badge:t?`Gaia DR4 BH (${e.secondary.mass.toFixed(1)} M☉)`:`3D Binary · DR4`,subtitle:t?`Black Hole Binary · ${u} · P=${d}`:`${e.primary.spec} + ${e.secondary.spec} · ${u} · P=${d}`,color:t?`#b68cff`:h4(e.primary.spec),fallbackSummary:e.summary,object:{mesh:o,data:{name:e.name,radius:5},type:`star`},spectralType:e.primary.spec,getFacts:()=>[{label:`Distance`,value:u},{label:`Primary`,value:`${e.primary.spec} (${e.primary.mass.toFixed(2)} M☉)`},{label:t?`Black Hole`:`Companion`,value:t?`${e.secondary.mass.toFixed(1)} M☉ (Dormant BH)`:`${e.secondary.spec} (${e.secondary.mass.toFixed(2)} M☉)`},{label:`Orbital Period`,value:d},{label:`Eccentricity`,value:e.ecc.toFixed(3)},{label:`Semi-Major Axis`,value:`${e.semiMajorAxisAU.toFixed(2)} AU`},{label:`Catalog`,value:e.catalog}],customGoTo:()=>{if(!s||!c)return;let n=dh();if(!n)return;r.enableBinaryStarOrbits=!0,dm()?.clear();let i=n.activateSystem(e);it(i,s,c),ut(t?`🕳️ ${e.name} · ${e.secondary.mass.toFixed(1)} M☉ Gaia DR4 Black Hole Binary`:`✨ ${e.name} · 3D Keplerian Binary Orbit`)}}}function oe(e,a){let u=e.trim().toLowerCase(),d=[],f=e=>{if(!u)return 10;let t=e.toLowerCase();return t===u?100:t.startsWith(u)?70:t.includes(u)?40:0};if((a===`all`||a===`stars`||a===`planets`)&&i.visible){let e=f(`Sun`);e>0&&(u.length>0||a===`planets`)&&d.push({entry:N(),rank:e+25})}if((a===`all`||a===`planets`)&&t.forEach(e=>{if(!e.mesh.visible)return;let t=Math.max(f(e.data.name),f(e.data.category||``));t>0&&d.push({entry:te(e),rank:t+(e.data.type===`dwarf`?8:20)})}),(a===`all`||a===`moons`)&&t.forEach(e=>{e.moons&&e.moons.forEach(t=>{let n=Math.max(f(t.data.name),u?f(e.data.name)*.5:0);if(n>0){let r=t.data.category===`largest`?14:t.data.category===`major`?10:6;d.push({entry:P(t,e.data.name),rank:n+r})}})}),a===`all`||a===`dso`){let e=o.value?.userData?.deepSkyGroup,t=e?.userData?.dsoData;if(t&&t.length>0){let n=0,r=a===`dso`&&!u?30:18;for(let i=0;i<t.length&&n<r;i++){let r=t[i],a=Math.max(f(r.id),f(r.name||``),f(r.desig||``),f(r.type||``));a>0&&(d.push({entry:re(r,e),rank:a+(r.mag<6?12:4)}),n++)}}}if((a===`all`||a===`stars`)&&o.value?.userData.starData){let e=o.value.userData.starData,t=0;for(let n=0;n<e.length&&t<24;n++){let r=e[n];if(!u){if(!r.name)continue;d.push({entry:ae(r),rank:30-(r.mag??5)}),t++;continue}let i=r.name||``,a=typeof r.bayer==`string`?r.bayer:``,o=typeof r.constellation==`string`?r.constellation:``,s=a&&o?`${a} ${o}`:a,c=r.flamsteed?`${String(r.flamsteed)}${o?` ${o}`:``}`:``,l=r.hip?`hip ${r.hip}`:``,p=r.hd?`hd ${r.hd}`:``,m=0;i&&(m=Math.max(m,f(i)+15)),s&&(m=Math.max(m,f(s))),c&&(m=Math.max(m,f(c))),l&&l.includes(u)&&(m=Math.max(m,50)),p&&p.includes(u)&&(m=Math.max(m,50)),(String(r.hip)===u||String(r.hd)===u)&&(m=Math.max(m,85)),m>0&&(d.push({entry:ae(r),rank:m+Math.max(0,6-(r.mag??6))}),t++)}}if(a===`all`||a===`stars`){if(c3){let e=0,t=!u&&a===`stars`?6:16;for(let n of c3){if(e>=t)break;if(!u){(n.id===`sirius`||n.id===`alpha-centauri`||n.name===`Gaia-BH1`||n.name===`Gaia-BH2`||n.name===`Gaia-BH3`)&&(d.push({entry:I(n),rank:n.kind===`black_hole`?42:38}),e++);continue}let r=n.kind===`black_hole`?`black hole gaia bh dark companion`:`binary double star orbit`,i=Math.max(f(n.name),f(n.id),f(n.matchStarName||``),f(n.candidateId||``),f(r)*.72);if(i>=35){let t=n.kind===`black_hole`?28:n.matchStarName?24:10;d.push({entry:I(n),rank:i+t}),e++}}}else l3||(l3=!0,gm().then(e=>{c3=e,(b.value.trim()||l===`stars`)&&L()}))}if(u&&a===`all`){let e=ur(),o=0;for(let t of e){if(o>=10)break;let e=Math.max(f(t.name),f(t.id),f(t.parentBody)*.4);e>=30&&(d.push({entry:{id:`fleet:${t.id}`,name:t.name,wikiName:t.name,kind:`dso`,badge:t.category.toUpperCase(),subtitle:`${t.parentBody} · ${t.agency??t.category}`,color:`#66f2ff`,fallbackSummary:t.summary,object:{mesh:t.mesh,data:{name:t.name,radius:1},type:`planet`},getFacts:()=>[{label:`Parent Body`,value:t.parentBody},{label:`Category`,value:t.category},{label:`Size`,value:`${t.realSizeMeters} m`},{label:`Scale Mode`,value:t.requiresRealScale?`Auto 1:1`:`Surface`}],customGoTo:()=>{s&&c&&ei(t,s,c)},customLookAt:()=>{if(!s||!c)return;let e=fn(t,s);if(!e)return;me()&&gt(c);let n=c.localToWorld?.(e)??e;c.setVirtualTarget?c.setVirtualTarget(n):(c.target.copy(n),s.lookAt(n)),c.update()}},rank:e+18}),o++)}for(let e of ug){let t=Math.max(f(e.fullname),f(e.id),f(e.orbitClass),...e.aliases.map(e=>f(e)));if(t>=35){let n=e.kind===`interstellar`?`#ff70d9`:e.kind===`comet`?`#62e8ff`:`#ffc65c`;d.push({entry:{id:`smallbody:${e.id}`,name:e.fullname,wikiName:e.wikiName,kind:`dwarf`,badge:e.badge,subtitle:e.orbitClass,color:n,fallbackSummary:e.summary,object:{mesh:i,data:{name:e.fullname,radius:.25},type:`planet`},getFacts:()=>[{label:`Class`,value:e.orbitClass},{label:`Type`,value:e.badge},{label:`3D Model`,value:e.kind===`comet`?`Sculpted + Dual Tail`:`Sculpted 3D`},{label:`Orbit`,value:`Live JPL Keplerian`}],customGoTo:()=>{s&&c&&fg(e.id,s,c)}},rank:t+20})}}let l=0;for(let e of v){if(l>=6)break;let t=Math.max(f(e.name),f(e.id));if(t>=35){let a=e.distMly<1?`${Math.round(e.distMly*1e3)}k ly`:`${e.distMly.toFixed(1)} Mly`;d.push({entry:{id:`extragal:${e.id}`,name:e.name,wikiName:e.name,kind:`dso`,badge:e.tier===`supercluster`?`Supercluster`:`Extragalactic`,subtitle:`${e.kind} · ${a}`,color:`#ffb878`,fallbackSummary:e.summary,object:{mesh:i,data:{name:e.name,radius:10},type:`star`},getFacts:()=>[{label:`Distance`,value:a},{label:`Diameter`,value:`${e.diameterMly.toFixed(2)} Mly`},{label:`Class`,value:e.kind},{label:`Scale Tier`,value:e.tier}],customGoTo:()=>{c&&(rs(e.id)&&as(e.id,c)||ce(e.id,c))},customLookAt:()=>{if(!s||!c)return;me()&&gt(c);let[t,i,a]=n(e.raDeg,e.decDeg,e.distMly),o=new V(t,i,a).normalize().multiplyScalar(dv);r.referencePlane===`Ecliptic`&&o.applyEuler(new uc(U.degToRad(-23.44),0,0)),c.setVirtualTarget?c.setVirtualTarget(o):(c.target.copy(o),s.lookAt(o)),c.update()}},rank:t+10}),l++}}let u=new Set(d.map(e=>e.entry.id.toUpperCase()));if(a===`all`||a===`dso`){if(u3){let e=0,t=new Set(d.map(e=>e.entry.name.toUpperCase()));for(let n of u3){if(e>=14)break;let r=Math.max(f(n.name),f(n.id),f(n.commonName||``),f(n.messier||``),f(n.hubble)*.6);if(r<40)continue;let a=n.commonName?`${n.name} (${n.commonName})`:n.name;if(t.has(n.name.toUpperCase())||t.has(a.toUpperCase()))continue;t.add(a.toUpperCase());let o=p(n.morphCode);d.push({entry:{id:`ngcgal:${n.id}`,name:a,wikiName:n.commonName||n.name,kind:`dso`,badge:`${n.hubble} · 3D Galaxy`,subtitle:`${o} · ${n.distMly.toFixed(1)} Mly · Ø ${Math.round(n.diamKly)} kly`,color:n.morphCode===2?`#ffd28a`:`#8fd4ff`,fallbackSummary:`${a} is a ${n.hubble} ${o.toLowerCase()} located ${n.distMly.toFixed(1)} million light-years away (diameter ~${Math.round(n.diamKly)}k ly, inclination ${Math.round(n.incDeg)}°).`,object:{mesh:i,data:{name:a,radius:10},type:`star`},dsoType:`Galaxy`,getFacts:()=>[{label:`Distance`,value:`${n.distMly.toFixed(1)} Mly`},{label:`Hubble Type`,value:`${n.hubble} (${o})`},{label:`Diameter`,value:`${Math.round(n.diamKly).toLocaleString(`en-US`)}k ly`},{label:`Inclination / PA`,value:`${Math.round(n.incDeg)}° / ${Math.round(n.paDeg)}°`},{label:`Apparent Mag`,value:n.mag.toFixed(1)},...n.con?[{label:`Constellation`,value:n.con}]:[],{label:`Catalog`,value:`OpenNGC + Cosmicflows-4`}],customGoTo:()=>{c&&j()?.flyToNamedGalaxy(n,c)}},rank:r+(n.commonName?16:6)}),e++}}else d3||(d3=!0,sn().then(e=>{u3=e,b.value.trim()&&L()}))}for(let e of ss){if(e.catalogAliases.some(e=>u.has(`DSO:${e.toUpperCase()}`)))continue;let t=Math.max(f(e.name),...e.catalogAliases.map(e=>f(e)));t>=35&&d.push({entry:{id:`gal3d:${e.id}`,name:e.name,wikiName:e.name,kind:`dso`,badge:`3D Deep Sky`,subtitle:`${e.distLy.toLocaleString(`en-US`)} ly · Ø ${e.diameterLy} ly`,color:`#ff96c2`,fallbackSummary:e.summary,object:{mesh:i,data:{name:e.name,radius:1},type:`star`},getFacts:()=>[{label:`Distance`,value:`${e.distLy.toLocaleString(`en-US`)} ly`},{label:`Diameter`,value:`${e.diameterLy} ly`},{label:`RA / Dec`,value:`${e.raDeg.toFixed(1)}° / ${e.decDeg.toFixed(1)}°`},{label:`Model`,value:`3D Volumetric`}],customGoTo:()=>{c&&as(e.id,c)}},rank:t+14})}if(i3){let e=0,t=0;for(let n of i3){let r=f(n.host),i=0;for(let e of n.planets){let a=f(e.name);a>i&&(i=a);let o=Math.max(a,r>=50?r-6:0);o>=35&&t<12&&(d.push({entry:k(n,e),rank:o+(a>r?22:12)}),t++)}let a=Math.max(r,i);a>=35&&e<8&&(d.push({entry:ee(n),rank:a+16}),e++)}}else a3||(a3=!0,is().then(e=>{i3=e,b.value.trim()&&L()}));if(o3){let e=0;for(let[n,r]of Object.entries(o3)){for(let a of r){if(e>=8)break;let r=f(a.n);if(r>=40){let o=n.charAt(0).toUpperCase()+n.slice(1);d.push({entry:{id:`nom:${n}:${a.n}`,name:`${a.n} (${o})`,wikiName:a.n,kind:`dso`,badge:a.t||`Surface Feature`,subtitle:`${o} · ${a.lat.toFixed(1)}°, ${a.lon.toFixed(1)}° · Ø ${Math.round(a.d)} km`,color:`#9be8ff`,fallbackSummary:`Official USGS/IAU ${a.t} on ${o} (diameter ${a.d.toFixed(1)} km at ${a.lat.toFixed(2)}°N, ${a.lon.toFixed(2)}°E).`,object:{mesh:i,data:{name:a.n,radius:1},type:`planet`},getFacts:()=>[{label:`World`,value:o},{label:`Type`,value:a.t||`Feature`},{label:`Diameter`,value:`${a.d.toFixed(1)} km`},{label:`Coords`,value:`${a.lat.toFixed(1)}°, ${a.lon.toFixed(1)}°`}],customGoTo:()=>{s&&c&&_(o,a,t,s,c)}},rank:r+8}),e++}}if(e>=8)break}}else s3||(s3=!0,F().then(e=>{o3=e?.bodies??null,b.value.trim()&&L()}))}return d.sort((e,t)=>t.rank-e.rank),d.slice(0,32).map(e=>e.entry)}function se(e){if(e===`Sun`)return N();let n=t.find(t=>t.data.name===e);if(n)return te(n);for(let n of t){let t=n.moons?.find(t=>t.data.name===e);if(t)return P(t,n.data.name)}let r=o.value?.userData?.deepSkyGroup,i=(r?.userData?.dsoData)?.find(t=>t.id===e);if(i)return re(i,r);let a=(o.value?.userData.starData)?.find(t=>t.name===e);return a?ae(a):null}function le(){T.innerHTML=``;let e=document.createElement(`div`);e.className=`finder-section-label`,e.textContent=`Quick Highlights`,T.appendChild(e);let t=document.createElement(`div`);t.className=`finder-chips`;for(let e of _3){let n=document.createElement(`button`);n.type=`button`,n.className=`finder-chip`,n.textContent=e===`M31`?`M31 Andromeda`:e===`M42`?`M42 Orion`:e===`Sgr A*`?`Sgr A*`:e,n.onclick=()=>{let t=se(e);t&&tt(t)},t.appendChild(n)}T.appendChild(t)}function L(){let e=b.value.trim(),t=!u&&e.length===0&&l===`all`;y.classList.toggle(`has-detail`,!!u),T.style.display=t?`block`:`none`,t?(le(),E.style.display=`none`):u?E.style.display=`none`:(d=oe(e,l),m=d.length>0?0:-1,E.innerHTML=``,E.style.display=`flex`,d.length===0?E.innerHTML=`<div class="finder-empty">No celestial objects found for “${f3(e)}”</div>`:d.forEach((e,t)=>{let n=document.createElement(`div`);n.className=`finder-item find-item${t===m?` active`:``}`,n.setAttribute(`role`,`option`),n.innerHTML=`
        <span class="finder-item-dot" style="background:${e.color}; box-shadow:0 0 6px ${e.color}88;"></span>
        <div class="finder-item-text">
          <div class="finder-item-name">${f3(e.name)}</div>
          <div class="finder-item-sub">${f3(e.subtitle)}</div>
        </div>
        <span class="finder-item-badge">${f3(e.badge)}</span>
      `,n.onmouseenter=()=>{m=t,ue()},n.onclick=()=>tt(e),E.appendChild(n)}))}function ue(){E.querySelectorAll(`.finder-item`).forEach((e,t)=>{e.classList.toggle(`active`,t===m)})}function fe(e){if(e.kind===`sun`||e.kind===`planet`||e.kind===`dwarf`||e.kind===`moon`){let t=function(e){let t=m4[e.toLowerCase()];return t?`/assets/textures/lowres/${t}`:null}(e.wikiName);if(t)return`<div class="finder-globe-fallback" style="background-image:url('${t}'); box-shadow:${e.kind===`sun`?`0 0 28px ${e.color}88`:`inset -18px -10px 24px rgba(0,0,0,0.78), 0 0 18px ${e.color}33`};"></div>`}return e.kind===`star`?`
        <div class="finder-star-fallback" style="--star-col:${h4(e.spectralType)};">
          <div class="finder-star-spike-h"></div>
          <div class="finder-star-spike-v"></div>
          <div class="finder-star-core"></div>
        </div>`:`
      <div class="finder-dso-fallback" style="--dso-col:${g4(e.dsoType)};">
        <div class="finder-dso-glow"></div>
      </div>`}function pe(e){let t=e.object?.mesh;if(t){if(e.kind===`moon`){t.visible=!0,t.parent&&(t.parent.visible=!0);let n=e.object.data?.category;n===`major`?r.showMajorMoons=!0:n===`small`?r.showSmallMoons=!0:r.showLargestMoons=!0}else e.kind===`dwarf`&&(t.visible=!0,e.name===`Planet Nine`?(r.showPlanetNine=!0,t.parent&&(t.parent.visible=!0)):r.showDwarfPlanets=!0)}}function he(e){if(!s||!c)return;pe(e),me()&&gt(c);let t=e.object,n=r.referencePlane===`Ecliptic`?U.degToRad(-23.44):0;if(e.kind===`star`||e.kind===`dso`){let e=t.mesh.position.clone().applyEuler(new uc(n,0,0));c.setVirtualTarget?(c.setVirtualTarget(e),c.update()):(c.target.copy(e),s.lookAt(e),c.update());return}let i=new V;if(t.mesh&&(t.mesh.getWorldPosition?t.mesh.getWorldPosition(i):i.copy(t.mesh.position)),c.setVirtualTarget){let e=c.localToWorld?.(i);e&&c.setVirtualTarget(e),c.update()}else c.target.copy(i),s.lookAt(i),c.update()}function ge(e){if(s&&c){if(pe(e),e.kind===`star`&&e.starData){let t=dh();if(t&&r.enableBinaryStarOrbits!==!1&&c3){let n=e.name.trim().toLowerCase(),r=e.starData.hip,i=c3.find(e=>r&&e.hip===r||n&&(e.matchStarName?.toLowerCase()===n||e.name.toLowerCase()===n));if(i){dm()?.clear();let e=t.activateSystem(i);it(e,s,c);return}}t?.clear();let n=dm();if(n){let t=n.activateStar(e.starData,e.name);it(t,s,c);return}}dh()?.clear(),it(e.object,s,c)}}let _e=null;window.addEventListener(ai,()=>{_e?.()}),window.addEventListener(si,()=>{_e?.()}),window.addEventListener(_t,()=>{_e?.()}),window.addEventListener(lo,()=>{_e?.()}),window.addEventListener(`whiterabbit:autoscale-changed`,()=>{_e?.()});function et(e){let n=[],o=e.object?.mesh;if(e.kind===`planet`&&e.name===`Earth`){let e=ni();n.push({id:`earth-atlas-open`,icon:`🌍`,label:e>0?`Earth Atlas (${e})`:`Earth Atlas…`,title:`Open Earth Atlas: PC Globe statistics, Street/Hybrid/NASA maps, Tectonic Plates, Live Earthquakes, Volcanoes, Submarine Cables & Borders`,isActive:()=>e>0,toggle:()=>{mi()}},{id:`earth-clouds`,icon:`☁️`,label:`Clouds`,title:`Toggle Earth 8K 3D cloud deck & proxy clouds`,isActive:()=>r.earthClouds,toggle:()=>{r.earthClouds=!r.earthClouds,pr(t),un()}},{id:`earth-night-lights`,icon:`✨`,label:`Night Lights`,title:`Toggle 500m NASA Black Marble city lights on Earth night side`,isActive:()=>r.earthNightLights,toggle:()=>{r.earthNightLights=!r.earthNightLights,pr(t),un()}},{id:`earth-borders`,icon:`🗺️`,label:`Nations`,title:`Toggle 1:10m 3D country borders, country names & capitals (more levels in Earth Atlas)`,isActive:()=>r.earthBorders,toggle:()=>{r.earthBorders=!r.earthBorders,un()}},{id:`earth-satellites`,icon:`📡`,label:`Satellites`,title:`Toggle Earth artificial satellites (260 NORAD TLE constellations + ISS, Hubble, Tiangong)`,isActive:()=>r.showEarthConstellations||mn(`Earth`),toggle:()=>{let e=!(r.showEarthConstellations||mn(`Earth`));r.showEarthConstellations=e,pn(`Earth`,e),window.dispatchEvent(new CustomEvent(`whiterabbit:layer-toggle`,{detail:{key:`showEarthConstellations`,visible:e}})),un()}})}else if(o&&(e.kind===`planet`||e.kind===`dwarf`||e.kind===`moon`)){let t=dt(o);t?.hasAtmosphere()&&n.push({id:`s2-atmosphere`,icon:`🌫️`,label:`Atmosphere`,title:`Toggle ${e.name} atmospheric halo`,isActive:()=>t.atmosphereEnabledOverride===null?t.getAtmosphereLayer()?.atmosphereEnabled??!0:t.atmosphereEnabledOverride,toggle:()=>{let e=!(t.atmosphereEnabledOverride===null?t.getAtmosphereLayer()?.atmosphereEnabled??!0:t.atmosphereEnabledOverride);t.atmosphereEnabledOverride=e;let n=t.getAtmosphereLayer();n&&(n.atmosphereEnabled=e)}})}if(e.kind===`sun`){let e=i.parent,t=e?.getObjectByName(`SunMagneticFieldBasic`);t&&n.push({id:`sun-mag-basic`,icon:`🔆`,label:`Magnetic Field`,title:`Toggle solar coronal magnetic dipole field`,isActive:()=>t.visible,toggle:()=>{let e=!t.visible;t.visible=e,r.showSunMagneticFieldBasic=e}});let a=e?.getObjectByName(`MagneticField`);a&&n.push({id:`sun-solar-wind`,icon:`🌬️`,label:`Solar Wind`,title:`Toggle heliospheric Parker spiral magnetic field`,isActive:()=>a.visible,toggle:()=>{let e=!a.visible;a.visible=e,r.showSunMagneticField=e}});let o=i.axisLine;o&&n.push({id:`sun-axis`,icon:`🧭`,label:`Axis`,title:`Toggle Sun rotational axis`,isActive:()=>o.visible,toggle:()=>{o.visible=!o.visible}})}if(o&&(e.kind===`planet`||e.kind===`dwarf`||e.kind===`moon`)){let t=o.getObjectByName(`MagneticField`);t&&n.push({id:`body-magnetic-field`,icon:`🧲`,label:`Magnetic Field`,title:`Toggle ${e.name} magnetosphere`,isActive:()=>t.visible,toggle:()=>{t.visible=!t.visible}});let i=o.getObjectByName(`PlanetaryRing`);i&&n.push({id:`body-rings`,icon:`🪐`,label:`Rings`,title:`Toggle ${e.name} ring system`,isActive:()=>i.visible,toggle:()=>{i.visible=!i.visible}});let a=e.planetWrapper?.orbitLine??e.moonData?.orbitLine??null;if(a){let t=e.planetWrapper?.data,r=()=>t&&t.orbitVisibleOverride!==void 0?t.orbitVisibleOverride:a.visible;n.push({id:`body-orbit`,icon:`⭕`,label:`Orbit`,title:`Toggle ${e.name} orbital path`,isActive:r,toggle:()=>{let e=!r();t&&(t.orbitVisibleOverride=e),a.visible=e}})}let s=e.planetWrapper?.data.axisLine??e.moonData?.axisLine??null;s&&n.push({id:`body-axis`,icon:`🧭`,label:`Axis`,title:`Toggle ${e.name} rotational axis`,isActive:()=>s.visible,toggle:()=>{s.visible=!s.visible}}),M(e.name)&&n.push({id:`body-surface-labels`,icon:`🏷️`,label:`Surface Labels`,title:`Toggle official USGS/IAU surface labels on ${e.name}`,isActive:()=>cn(e.name),toggle:()=>{h(e.name,!cn(e.name))}}),e.name!==`Earth`&&dr(e.name)&&n.push({id:`body-satellites`,icon:`📡`,label:`Satellites`,title:`Toggle artificial orbiters & spacecraft around ${e.name}`,isActive:()=>mn(e.name),toggle:()=>{pn(e.name,!mn(e.name)),un()}},{id:`body-sat-trails`,icon:`🌠`,label:`Trails`,title:`Toggle short fading orbital trails behind ${e.name} spacecraft`,isActive:()=>r.showSpacecraftTrails&&mn(e.name),isDimmed:()=>!mn(e.name),toggle:()=>{mn(e.name)?r.showSpacecraftTrails=!r.showSpacecraftTrails:(pn(e.name,!0),r.showSpacecraftTrails=!0),un()}})}let l=e.kind===`sun`?i:o;return l&&(e.kind===`sun`||e.kind===`planet`||e.kind===`dwarf`||e.kind===`moon`)&&O(e.name)&&(n.push({id:`body-cutaway`,icon:`🌋`,label:`Cutaway`,title:`Toggle 1/8 interior cutaway of ${e.name} (time-synced internal structure)`,isActive:()=>ct(e.name),toggle:()=>{let n=!ct(e.name);if(st(e.name,n),e.name===`Earth`&&pr(t),un(),n&&s&&c&&de()?.mesh===l){l.updateWorldMatrix(!0,!1);let t=new V,n=new lc;l.getWorldPosition(t),l.getWorldQuaternion(n);let r=n.clone().invert(),i=s.position.clone().sub(t).applyQuaternion(r).normalize();if((i.x+i.y+i.z)*.57735<.25){let t=e.kind===`sun`?4.65:e.planetWrapper?.data.radius??e.moonData?.radius??1;f(l,t,28,-45,`${e.name} Interior Cutaway`,s,c,2.55)}}}}),M(e.name)||n.push({id:`body-interior-labels`,icon:`🏷️`,label:`Layer Labels`,title:`Toggle interior layer callouts for ${e.name} cutaway`,isActive:()=>ct(e.name)&&a(e.name),isDimmed:()=>!ct(e.name),toggle:()=>{ct(e.name)?w(e.name,!a(e.name)):(st(e.name,!0),w(e.name,!0)),un()}})),n}function tt(e){u=e,y.classList.add(`has-detail`),e.object.onSelect?.(),b.value=e.name,S.style.display=`flex`,T.style.display=`none`,E.style.display=`none`,D.style.display=`flex`;let t=e.getFacts().map(e=>`
        <div class="finder-stat">
          <span class="finder-stat-label">${f3(e.label)}</span>
          <span class="finder-stat-value">${f3(e.value)}</span>
        </div>`).join(``),n=et(e),r=e.kind===`sun`||!!e.planetWrapper||!!e.moonData,i=r?`
        <div class="finder-scale-preset" title="Global Solar System scale preset for all planets, moons & Sun">
          <span class="finder-scale-label">Scale</span>
          <div class="finder-scale-segmented" role="group" aria-label="Solar System Scale Preset">
            <button type="button" class="finder-scale-btn" data-scale-preset="Artistic" title="Artistic overview scale (Planets 500×, Sun 20×)">Artistic</button>
            <button type="button" class="finder-scale-btn" data-scale-preset="Realistic" title="True 1:1 physical scale for all planets, moons & Sun">1:1 Real</button>
          </div>
        </div>`:``,a=n.length>0||r?`
      <div class="finder-toggles-section">
        <div class="finder-toggles-header">
          <div class="finder-section-label">Display Layers</div>
          ${i}
        </div>
        ${n.length>0?`<div class="finder-toggles-row"></div>`:``}
      </div>`:``,o=e.kind===`planet`||e.kind===`dwarf`||e.kind===`moon`||e.kind===`sun`,l=e.kind===`planet`||e.kind===`dwarf`||e.kind===`moon`,d=e.badge.toLowerCase().includes(`giant`),f=e.name===`Earth`?`🛰️ Geostationary`:`🛰️ Stationary`,p=e.name===`Earth`?`Lock camera to Earth's rotation (hover stationary above one location)`:`Lock camera to ${e.name}'s rotation (surface-stationary orbit)`,m=o?`<button type="button" id="btn-stationary" class="finder-btn finder-btn-stationary" title="${f3(p)}">${f}</button>`:``,h=d?`☁️ Horizon`:`🏔️ Surface`,_=d?`Hover above ${e.name}'s upper cloud deck and look around 360°`:`Land above ${e.name}'s 3D terrain and look around the horizon (WASD = glide, Drag = look)`,v=l?`<button type="button" id="btn-surface" class="finder-btn finder-btn-surface" title="${f3(_)}">${h}</button>`:``,C=l&&!d?`<button type="button" id="btn-sky-view" class="finder-btn" title="Stellarium Sky View: stand on ${f3(e.name)} and look up at the real starry sky, horizon compass & eclipses">🔭 Sky View</button>`:``;D.innerHTML=`
      <div class="finder-detail-topbar">
        <button type="button" class="finder-back-btn">← Browse</button>
        <span class="finder-detail-badge" style="border-color:${e.color}55; color:${e.color};">${f3(e.badge)}</span>
      </div>
      <div class="finder-hero">
        <div class="finder-media-box">
          ${fe(e)}
          <img class="finder-photo" alt="${f3(e.name)}" referrerpolicy="no-referrer" />
          <a class="finder-wiki-link" target="_blank" rel="noopener noreferrer" title="Open on Wikipedia" style="display:none;">↗</a>
        </div>
        <div class="finder-hero-info">
          <div class="finder-hero-title">${f3(e.name)}</div>
          <div class="finder-hero-desc">${f3(e.fallbackSummary)}</div>
          <div class="finder-actions">
            <button type="button" id="btn-look-at" class="finder-btn">👁 Look At</button>
            <button type="button" id="btn-go-to" class="finder-btn finder-btn-primary">🚀 Go To</button>
            ${m}
            ${v}
            ${C}
          </div>
        </div>
      </div>
      ${a}
      <div class="finder-stats-grid">${t}</div>
    `;let w=D.querySelector(`#btn-stationary`),O=()=>{if(!w)return;let t=lt(e.object.mesh);w.classList.toggle(`active`,t)};w&&(w.onclick=()=>{s&&c&&(pe(e),nt(e.object,s,c),O())},O());let k=D.querySelector(`#btn-surface`),ee=()=>{if(!k)return;let t=ca(e.object.mesh);k.classList.toggle(`active`,t)};k&&(k.onclick=()=>{s&&c&&(ca(e.object.mesh)?da(`orbit`):(pe(e),ho(e.object)),ee())},ee());let A=D.querySelector(`#btn-sky-view`);A&&(A.onclick=()=>{pe(e),window.dispatchEvent(new CustomEvent(`whiterabbit:enter-sky-view`,{detail:{bodyName:e.name}}))});let j=D.querySelector(`.finder-toggles-row`),M=Array.from(D.querySelectorAll(`.finder-scale-btn`)),N=[];if(w&&N.push(O),k&&N.push(ee),M.length>0){let e=()=>{let e=x();for(let t of M)t.classList.toggle(`active`,t.dataset.scalePreset===e)};for(let t of M)t.onclick=()=>{let n=t.dataset.scalePreset;n&&(ie(n),e())};e(),N.push(e)}if(j&&n.length>0){let e=[];for(let r of n){let n=document.createElement(`button`);n.type=`button`,n.className=`finder-toggle-pill`,n.dataset.toggleId=r.id,r.title&&(n.title=r.title),n.innerHTML=`<span class="finder-toggle-icon">${r.icon}</span><span>${f3(r.label)}</span>`,n.onclick=()=>{r.toggle(),t()},j.appendChild(n),e.push({btn:n,spec:r})}let t=()=>{for(let{btn:t,spec:n}of e)t.classList.toggle(`active`,n.isActive()),t.classList.toggle(`dimmed`,!!n.isDimmed?.())};t(),N.push(t)}_e=N.length>0?()=>{document.body.contains(D)&&N.forEach(e=>{e()})}:null;let te=D.querySelector(`.finder-back-btn`),P=D.querySelector(`#btn-look-at`),ne=D.querySelector(`#btn-go-to`),F=D.querySelector(`.finder-photo`),re=D.querySelector(`.finder-hero-desc`),ae=D.querySelector(`.finder-wiki-link`);te.onclick=()=>{u=null,b.value=``,S.style.display=`none`,D.style.display=`none`,L(),b.focus()},P.onclick=()=>{e.customLookAt?e.customLookAt():he(e)},ne.onclick=()=>{e.customGoTo?e.customGoTo():ge(e)};let I=++g;r3(e.kind,e.wikiName,e.catalogId).then(t=>{I===g&&u?.id===e.id&&(t.extract&&(re.textContent=t.extract),t.pageUrl&&(ae.href=t.pageUrl,ae.style.display=`flex`),t.imageUrl&&(F.onload=()=>{I===g&&F.classList.add(`loaded`)},F.src=t.imageUrl))})}b.addEventListener(`input`,()=>{let e=b.value;S.style.display=e.length>0?`flex`:`none`,u&&(u=null,D.style.display=`none`),L()}),b.addEventListener(`keydown`,e=>{e.key===`Escape`?(b.value=``,S.style.display=`none`,u=null,D.style.display=`none`,L()):u?e.key===`Enter`&&ge(u):d.length!==0&&(e.key===`ArrowDown`?(e.preventDefault(),m=(m+1)%d.length,ue(),E.children[m]?.scrollIntoView({block:`nearest`})):e.key===`ArrowUp`?(e.preventDefault(),m=(m-1+d.length)%d.length,ue(),E.children[m]?.scrollIntoView({block:`nearest`})):e.key===`Enter`&&m>=0&&(e.preventDefault(),tt(d[m])))}),S.onclick=()=>{b.value=``,S.style.display=`none`,u=null,D.style.display=`none`,L(),b.focus()},C.forEach(e=>{e.onclick=()=>{l=e.dataset.cat||`all`,C.forEach(t=>{t.classList.toggle(`active`,t===e)}),u=null,D.style.display=`none`,L()}}),L();let rt=new ml,at=new ul,ot=new V,R=new V,ft=new ru,pt=new fl,mt=new eu,ht=e=>{for(let t=e;t;t=t.parent)if(!t.visible)return!1;return!0},en=e=>{if(e===i)return N();for(let n of t){if(n.mesh===e)return te(n);if(n.moons){for(let t of n.moons)if(t.mesh===e)return P(t,n.data.name)}}return null},tn=(e,n)=>{at.x=e/window.innerWidth*2-1,at.y=-(n/window.innerHeight)*2+1,rt.setFromCamera(at,s);let a=ns();if(a){let t=[a.hostMesh,...a.planets.map(e=>e.mesh)];t.forEach(e=>{e.updateWorldMatrix(!0,!1)});let r=rt.intersectObjects(t,!1);if(r.length>0){let e=r[0].object;if(e===a.hostMesh)return ee(a.system);let t=a.planets.find(t=>t.mesh===e);if(t)return k(a.system,t.rec)}let i=24,o=null,c=(t,r)=>{if(t.getWorldPosition(R),R.project(s),R.z>1||R.z<-1)return;let a=(R.x*.5+.5)*window.innerWidth,c=(-R.y*.5+.5)*window.innerHeight,l=Math.hypot(e-a,n-c);l<i&&(i=l,o=r())};for(let e of a.planets)c(e.mesh,()=>k(a.system,e.rec));if(c(a.hostMesh,()=>ee(a.system)),o)return o}let l=gi();if(l.length>0){let t=18,r=null;for(let i of l){if(i.mesh.updateWorldMatrix(!0,!1),i.mesh.getWorldPosition(R),R.project(s),R.z>1||R.z<-1)continue;let a=(R.x*.5+.5)*window.innerWidth,o=(-R.y*.5+.5)*window.innerHeight,c=Math.hypot(e-a,n-o);c<t&&(t=c,r=i)}if(r){let e=r;return{id:`fleet:${e.id}`,name:e.name,wikiName:e.name.replace(/\s*\(.*?\)\s*/g,``).trim(),kind:`planet`,badge:e.category.toUpperCase(),subtitle:`${e.parentBody}${e.agency?` · ${e.agency}`:``}`,color:`#7ef5ff`,fallbackSummary:e.summary,object:{mesh:e.mesh,data:{name:e.name,radius:1},type:`planet`},getFacts:()=>[{label:`Parent Body`,value:e.parentBody},{label:`Category`,value:e.category.toUpperCase()},{label:`Size`,value:`${e.realSizeMeters} m`},...e.agency?[{label:`Agency`,value:e.agency}]:[]],customGoTo:()=>{s&&c&&ei(e,s,c)}}}}let u=[];ht(i)&&u.push(i);for(let e of t)if(ht(e.mesh)&&u.push(e.mesh),e.moons)for(let t of e.moons)ht(t.mesh)&&u.push(t.mesh);let d=rt.intersectObjects(u,!1);if(d.length>0){let e=en(d[0].object);if(e)return e}let f=_v(e,n,s,t,i);if(f){if(f.type===`sun`)return N();if(f.type===`planet`){let e=t.find(e=>e.data===f.data);if(e)return te(e)}if(f.type===`moon`)for(let e of t){let t=e.moons?.find(e=>e.data===f.data);if(t)return P(t,e.data.name)}}let p=o.value?.userData?.deepSkyGroup,m=p?.userData?.dsoData;if(p?.visible&&m&&m.length>0){let t=14,r=null;for(let i=0;i<m.length;i++){let a=m[i];if(ot.set((a.dirX??0)*dv,(a.dirY??0)*dv,(a.dirZ??0)*dv).applyMatrix4(p.matrixWorld).project(s),ot.z>1||ot.z<-1)continue;let o=(ot.x*.5+.5)*window.innerWidth,c=(-ot.y*.5+.5)*window.innerHeight,l=Math.hypot(e-o,n-c);l<t&&(t=l,r=a)}if(r)return re(r,p)}let h=o.value,g=h?.userData?.manager;if(h&&g){let t=g.getOctrees();if(t&&t.length>0){ft.copy(h.matrixWorld).invert(),mt.origin.copy(rt.ray.origin).applyMatrix4(ft),pt.getNormalMatrix(ft),mt.direction.copy(rt.ray.direction).applyMatrix3(pt).normalize();let i=[];for(let e of t){let t=e.queryRay(mt,5e4);for(let e=0;e<t.length;e++)i.push(t[e])}let a=14,o=null;for(let t of i){let i=t.data;if(!i||i.mag!==void 0&&r.magnitudeLimit!==void 0&&i.mag>r.magnitudeLimit||(t.position?R.copy(t.position):R.set((i.x??0)*A,(i.z??0)*A,-(i.y??0)*A),R.applyMatrix4(h.matrixWorld).project(s),R.z>1||R.z<-1))continue;let c=(R.x*.5+.5)*window.innerWidth,l=(-R.y*.5+.5)*window.innerHeight,u=Math.hypot(e-c,n-l);u<a&&(a=u,o=i)}if(o)return ae(o)}}return null},nn=0,rn=0,z=!1;window.addEventListener(`mousedown`,e=>{if(e.button!==0){z=!1;return}let t=e.target;z=!(!t||t.tagName!==`CANVAS`||t.closest(`.ui-window`)||t.closest(`.lil-gui`)||t.closest(`.menu-dock`)||t.closest(`.mini-orrery-container`)),nn=e.clientX,rn=e.clientY}),window.addEventListener(`mouseup`,t=>{if(t.button!==0||!z||(z=!1,Math.hypot(t.clientX-nn,t.clientY-rn)>=5)||e.offsetParent===null)return;let n=tn(t.clientX,t.clientY);n&&tt(n)}),window.addEventListener(ao,()=>{u&&tt(u)})}var t6=[{id:`terrestrial`,label:`Earth Orbit`,range:`0 – 1 AU`,jumpAU:.65},{id:`planetary`,label:`Planetary System`,range:`1 – 50 AU`,jumpAU:14},{id:`solar`,label:`Inner Solar System`,range:`50 – 2,500 AU`,jumpAU:320},{id:`interstellar`,label:`Outer Solar System`,range:`2,500 – 100k AU`,jumpAU:22e3},{id:`neighborhood`,label:`Solar Neighborhood`,range:`1.6 – 80 ly`,jumpAU:95e4},{id:`orionArm`,label:`Orion Arm`,range:`80 – 4,000 ly`,jumpAU:42e6},{id:`milkyWay`,label:`Milky Way Galaxy`,range:`Sgr A* • 200 kly`,jumpAU:105e8},{id:`localGroup`,label:`Local Group`,range:`0.5 – 15 Mly`,jumpAU:0,jumpMly:4.5},{id:`virgoSupercluster`,label:`Virgo Supercluster`,range:`15 – 120 Mly`,jumpAU:0,jumpMly:58},{id:`laniakea`,label:`Laniakea & Cosmic Web`,range:`120 – 750 Mly`,jumpAU:0,jumpMly:340},{id:`deepUniverse`,label:`Deep Cosmic Web & Quasars`,range:`0.75 – 12 Gly`,jumpAU:0,jumpMly:4200},{id:`observableUniverse`,label:`Observable Universe & CMB`,range:`12 – 46.3 Gly (Planck CMB)`,jumpAU:0,jumpMly:28e3}];function n6(e,t,n){e.classList.add(`mini-orrery-container`),e.style.position=`relative`,e.style.display=`flex`,e.style.flexDirection=`column`,e.style.alignItems=`center`,e.style.height=`100%`,e.style.minHeight=`0`,e.style.background=`transparent`,e.style.overflow=`hidden`;let i=null,a=null,o=0,s=null,c=!1,l=!0,u=()=>{i||a||performance.now()<o||(a=eo(async()=>{let{MiniOrrery:e}=await import(`./MiniOrrery-CcIj9rIu.js`);return{MiniOrrery:e}},__vite__mapDeps([0,1,2,3,4,5])).then(({MiniOrrery:t})=>{s&&=(s.remove(),null);let r=new t;r.init(e),r.setShowSphere(c),r.setShowGrid(l),r.setOnScaleChange(h),r.setOnSelectSolarSystem(()=>{if(!n.setVirtualPosition)return;me()&&gt(n),n.resetMomentum?.(),n.setVirtualTarget?.(new V(0,0,0));let e=new V(0,.45,.89).normalize();n.setVirtualPosition(e.multiplyScalar(700))}),r.setOnSelectExtragalacticLandmark(e=>{ce(e,n)}),i=r}).catch(t=>{console.warn(`[MiniOrrery] Failed to lazy-load:`,t),a=null,o=performance.now()+8e3,s||(s=document.createElement(`div`),s.style.position=`absolute`,s.style.inset=`0`,s.style.display=`flex`,s.style.alignItems=`center`,s.style.justifyContent=`center`,s.style.padding=`16px`,s.style.textAlign=`center`,s.style.fontFamily=`'Courier New', monospace`,s.style.fontSize=`11px`,s.style.color=`rgba(140, 235, 255, 0.85)`,s.innerHTML=`<button type="button" style="background:rgba(0,220,255,0.14);border:1px solid rgba(0,220,255,0.45);color:#bdf4ff;border-radius:6px;padding:6px 12px;cursor:pointer;font-family:inherit;font-size:11px;">Update available — Reload Radar</button>`,s.querySelector(`button`)?.addEventListener(`click`,e=>{e.stopPropagation(),window.location.reload()}),e.appendChild(s))}))},d=document.createElement(`div`);d.style.position=`absolute`,d.style.top=`10px`,d.style.left=`22px`,d.style.display=`flex`,d.style.flexDirection=`column`,d.style.gap=`5px`,d.style.pointerEvents=`none`;let f=document.createElement(`div`);f.className=`mini-orrery-scale`,f.textContent=`Planetary System`,f.style.color=`#00ffff`,f.style.fontFamily=`'Courier New', monospace`,f.style.fontSize=`12px`,f.style.textShadow=`0 0 5px #00ffff`,f.style.opacity=`0.85`,d.appendChild(f);let p=document.createElement(`div`);p.className=`mini-orrery-scale-dots`,p.style.display=`flex`,p.style.alignItems=`center`,p.style.gap=`5px`,p.style.pointerEvents=`auto`;let m=new Map,h=e=>{let t=t6.find(t=>t.id===e);t&&(f.textContent=t.label);for(let t of t6){let n=m.get(t.id);if(!n)continue;let r=t.id===e;n.style.background=r?`#00ffff`:`rgba(0, 255, 255, 0.22)`,n.style.boxShadow=r?`0 0 6px rgba(0, 255, 255, 0.95)`:`none`,n.style.transform=r?`scale(1.25)`:`scale(1)`,n.setAttribute(`aria-current`,r?`true`:`false`)}};for(let e of t6){let t=document.createElement(`button`);t.type=`button`,t.title=`${e.label} (${e.range})`,t.setAttribute(`aria-label`,`${e.label} (${e.range})`),t.style.width=`6px`,t.style.height=`6px`,t.style.padding=`0`,t.style.borderRadius=`50%`,t.style.border=`1px solid rgba(0, 255, 255, 0.45)`,t.style.background=`rgba(0, 255, 255, 0.22)`,t.style.cursor=`pointer`,t.style.transition=`background 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease`,t.addEventListener(`click`,t=>{if(t.stopPropagation(),!n.setVirtualPosition)return;if(me()&&gt(n),n.resetMomentum?.(),e.id===`milkyWay`){let e=r.referencePlane===`Ecliptic`?U.degToRad(-23.44):0,t=new uc(e,0,0),i=mu().applyEuler(t),a=hu().applyEuler(t),o=i.clone().negate().normalize(),s=a.clone().multiplyScalar(.88).add(o.multiplyScalar(.47)).normalize(),c=50589.22997721286*A;n.setVirtualTarget?.(i),n.syncGalacticPivot?.(i),n.setVirtualPosition(i.clone().addScaledVector(s,c));return}if(e.jumpMly&&e.jumpMly>0){r.showExtragalactic=!0,e.id===`observableUniverse`&&(r.showCmbHorizon=!0);let t=e.jumpMly*1e6/3.261563777*A,i=e.id===`localGroup`?new V(-.35,.55,.76).normalize():e.id===`virgoSupercluster`?new V(.42,.58,.7).normalize():e.id===`laniakea`?new V(.28,.62,.73).normalize():e.id===`deepUniverse`?new V(-.22,.54,.81).normalize():new V(.18,.48,.86).normalize(),a=new V(0,0,0);n.setVirtualTarget?.(a),n.syncGalacticPivot?.(a),n.setVirtualPosition(i.multiplyScalar(t));return}let i=n.getVirtualPosition(),a=new V(i.x,i.y,i.z);a.lengthSq()<1e-6&&a.set(0,.45,.89),a.normalize().multiplyScalar(e.jumpAU*50),n.setVirtualTarget?.(new V(0,0,0)),n.setVirtualPosition(a)}),p.appendChild(t),m.set(e.id,t)}d.appendChild(p),e.appendChild(d);let g=document.createElement(`div`);g.className=`mini-orrery-toggles`,g.style.position=`absolute`,g.style.bottom=`10px`,g.style.right=`10px`,g.style.display=`flex`,g.style.gap=`4px`,g.style.zIndex=`12`;let _=(e,t,n,r)=>{let i=n,a=document.createElement(`button`);a.type=`button`,a.innerHTML=e,a.title=t,a.setAttribute(`aria-label`,t),a.setAttribute(`aria-pressed`,String(i)),a.style.width=`22px`,a.style.height=`22px`,a.style.padding=`0`,a.style.display=`flex`,a.style.alignItems=`center`,a.style.justifyContent=`center`,a.style.borderRadius=`4px`,a.style.cursor=`pointer`,a.style.transition=`all 0.15s ease`,a.style.userSelect=`none`;let o=()=>{a.style.color=i?`#00ffff`:`rgba(0, 255, 255, 0.32)`,a.style.background=i?`rgba(0, 255, 255, 0.12)`:`rgba(0, 20, 30, 0.35)`,a.style.border=i?`1px solid rgba(0, 255, 255, 0.42)`:`1px solid rgba(0, 255, 255, 0.14)`,a.setAttribute(`aria-pressed`,String(i))};return o(),a.addEventListener(`mousedown`,e=>e.stopPropagation()),a.addEventListener(`click`,e=>{e.stopPropagation(),i=!i,o(),r(i)}),a};return g.appendChild(_(`<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="8" cy="8" r="6.2"/><ellipse cx="8" cy="8" rx="2.9" ry="6.2"/><line x1="1.8" y1="8" x2="14.2" y2="8"/></svg>`,`Toggle 3D Hologram Sphere`,!1,e=>{c=e,i?.setShowSphere(e)})),g.appendChild(_(`<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="8" cy="8" r="6.2"/><circle cx="8" cy="8" r="3.1"/><line x1="8" y1="1.8" x2="8" y2="14.2"/><line x1="1.8" y1="8" x2="14.2" y2="8"/></svg>`,`Toggle Polar Grid & Labels`,!0,e=>{l=e,i?.setShowGrid(e)})),e.appendChild(g),h(`planetary`),{update:()=>{e.offsetParent!==null&&(i?i.update(t,n):u())}}}var r6=`
  .mission-ui-container {
    display: flex;
    flex-direction: column;
    height: 100%;
    color: #e8eef5;
    font-family: var(--font-family);
    overflow-y: auto;
    padding: 6px 2px 4px;
    position: relative;
  }

  .mission-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
    max-height: 380px;
    overflow-y: auto;
    padding-right: 2px;
  }

  .mission-list::-webkit-scrollbar,
  .timeline-col::-webkit-scrollbar {
    width: 5px;
  }

  .mission-list::-webkit-scrollbar-thumb,
  .timeline-col::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.14);
    border-radius: 999px;
  }

  /* Compact single-line Mission List Rows */
  .mission-list-item {
    display: flex;
    align-items: center;
    padding: 2px 6px 2px 3px;
    border-radius: 6px;
    border: 1px solid transparent;
    cursor: pointer;
    transition: background 0.14s ease, border-color 0.14s ease;
    gap: 6px;
    min-height: 28px;
  }
  .mission-list-item:hover {
    background: rgba(0, 255, 255, 0.08);
    border-color: rgba(0, 255, 255, 0.22);
  }

  .mission-toggle-btn {
    width: 28px;
    height: 24px;
    padding: 0;
    border-radius: 6px;
    border: 1px solid transparent;
    background: transparent;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: background 0.14s ease, border-color 0.14s ease;
  }

  .mission-toggle-btn:hover {
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.2);
  }

  .mission-toggle-btn:hover .mission-color-dot {
    transform: scale(1.22);
    border-color: rgba(255, 255, 255, 0.9);
  }

  .mission-list-main {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: baseline;
    gap: 8px;
    overflow: hidden;
  }

  .mission-list-name {
    font-size: 12px;
    font-weight: 500;
    color: #f0f6fc;
    user-select: none;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .mission-list-inline-hint {
    font-size: 10.5px;
    color: rgba(160, 210, 235, 0.62);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    opacity: 0;
    transform: translateX(-4px);
    transition: opacity 0.16s ease, transform 0.16s ease;
    pointer-events: none;
    user-select: none;
  }

  .mission-list-item:hover .mission-list-inline-hint {
    opacity: 1;
    transform: translateX(0);
  }

  .mission-list-year {
    font-size: 10.5px;
    color: rgba(180, 200, 220, 0.62);
    font-family: var(--font-mono);
    min-width: 32px;
    text-align: right;
    flex-shrink: 0;
  }

  .mission-list-agency {
    font-size: 9.5px;
    color: rgba(185, 220, 240, 0.74);
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.08);
    padding: 1px 6px;
    border-radius: 999px;
    max-width: 72px;
    text-align: center;
    flex-shrink: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .story-btn {
    opacity: 0.35;
    transform: scale(0.95);
    transition: all 0.15s ease;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 5px;
    font-size: 11px;
    line-height: 1;
    cursor: pointer;
    padding: 3px 5px;
    flex-shrink: 0;
  }

  .mission-list-item:hover .story-btn {
    opacity: 1;
    transform: scale(1);
    background: rgba(0, 225, 255, 0.14);
    border-color: rgba(0, 225, 255, 0.42);
  }

  .mission-color-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    flex-shrink: 0;
    cursor: pointer;
    transition: all 0.18s ease;
    border: 1px solid rgba(255,255,255,0.22);
  }

  .mission-color-dot:hover {
    transform: scale(1.25);
    border-color: rgba(255,255,255,0.85);
  }

  /* Header Styles (Details View) */
  .mission-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }

  .mission-title-wrap {
    flex: 1;
    min-width: 0;
  }

  .mission-title {
    font-size: 15px;
    font-weight: 700;
    margin: 0;
    color: #fff;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .mission-meta {
    font-size: 10.5px;
    color: rgba(175, 200, 225, 0.65);
  }

  /* Detail Content */
  .mission-image {
    width: 100%;
    height: 180px;
    object-fit: cover;
    border-radius: 8px;
    margin-bottom: 12px;
    background-color: rgba(4, 8, 14, 0.8);
    border: 1px solid rgba(255, 255, 255, 0.08);
    display: block;
  }

  .mission-preview-box {
    width: 100%;
    height: 180px;
    min-height: 180px;
    position: relative;
    border-radius: 8px;
    overflow: hidden;
    background: radial-gradient(circle at 50% 45%, rgba(16, 26, 44, 0.6), rgba(3, 5, 10, 0.85));
    border: 1px solid rgba(255, 255, 255, 0.08);
  }

  .mission-summary {
    font-size: 12px;
    line-height: 1.55;
    color: rgba(215, 228, 240, 0.82);
    margin-top: 12px;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    padding-top: 10px;
  }

  .mission-details-grid {
    display: flex;
    flex-direction: row;
    gap: 18px;
  }

  .overview-col {
    flex: 1;
    min-width: 0;
  }

  .timeline-col {
    flex: 1;
    min-width: 0;
    max-height: 220px;
    overflow-y: auto;
    padding-left: 5px;
  }

  /* Timeline Styles */
  .mission-timeline {
    position: relative;
    padding-left: 12px;
    margin-top: 0;
    border-left: 2px solid rgba(255, 255, 255, 0.1);
    margin-left: 4px;
  }

  .timeline-event {
    position: relative;
    padding: 0 0 8px 6px;
    transition: opacity 0.2s;
    display: flex;
    flex-direction: row;
    align-items: baseline;
    gap: 6px;
  }

  .timeline-event:last-child {
    padding-bottom: 0;
  }

  .timeline-event:hover .timeline-dot {
    background: #fff;
    box-shadow: 0 0 8px rgba(255,255,255,0.8);
  }

  .timeline-dot {
    position: absolute;
    left: -19px;
    top: 4px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #555;
    border: 2px solid #222;
    transition: all 0.2s ease;
  }

  .event-date {
    font-family: var(--font-mono);
    font-size: 10.5px;
    color: rgba(165, 195, 220, 0.65);
    min-width: 72px;
    flex-shrink: 0;
    cursor: pointer;
    transition: color 0.16s;
  }
  .event-date:hover {
    color: #7df9ff;
  }

  .event-label {
    font-size: 11.5px;
    font-weight: 500;
    color: #e8eef5;
    cursor: pointer;
  }

  .event-label:hover {
    text-decoration: underline;
    color: #7df9ff;
  }
`;function i6(e,t){e.innerHTML=``,e.className=`mission-ui-container`,function(e){let t=document.createElement(`style`);t.textContent=r6,e.appendChild(t)}(e);let n=document.createElement(`div`);n.style.flexGrow=`1`,n.style.display=`flex`,n.style.flexDirection=`column`,e.appendChild(n);let r=null,i=[],a=()=>{i.forEach(e=>{e()}),i.length=0,r&&=(r.dispose(),null)},o=async(e,n)=>{let r=window,i=r.SimulationControl;if(t.showMissions[e.id]||(t.showMissions[e.id]=!0,n?.(),window.dispatchEvent(new CustomEvent(`mission-visibility-changed`,{detail:{missionId:e.id}})),r.updateMissions&&r.updateMissions()),!await D(e.id))return;let a=k(e.id,t.date);if(!a){let n=g.getDetailedRange(e.id),o=null;if(e.timeline&&e.timeline.length>0){let t=e.timeline.slice(1).concat(e.timeline.slice(0,1)).find(e=>{let t=new Date(e.date).getTime();return Number.isNaN(t)?!1:!n||t>=n.start+864e5&&t<=n.end-864e5});t&&(o=new Date(t.date))}if(!o&&n)o=new Date((n.start+n.end)*.5);else if(!o&&e.waypoints?.length){let t=e.waypoints[Math.floor(e.waypoints.length/2)]||e.waypoints[0],n=new Date(t.date);Number.isNaN(n.getTime())||(o=n)}o&&!Number.isNaN(o.getTime())&&(i?.jumpToDate?i.jumpToDate(o,!1):t.date=o,(t.simulationSpeed===0||t.simulationSpeed>1)&&(t.simulationSpeed=1),r.updateMissions&&r.updateMissions(),a=k(e.id,t.date))}C(t.date),n?.();let o=R(e.id);if(o&&a){let{camera:e,controls:t}=i||{};e&&t&&it(o,e,t)}},s=`all`,c=``,l=()=>{a(),n.innerHTML=``;let e=document.createElement(`div`);e.className=`finder-root`,e.style.padding=`0 0 8px`,e.innerHTML=`
      <div class="finder-search-row">
        <span class="finder-search-icon" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/></svg>
        </span>
        <input type="text" class="finder-input mission-search-input" placeholder="Search missions, Voyager, Saturn, NASA…" autocomplete="off" spellcheck="false" />
        <button type="button" class="finder-clear-btn mission-clear-btn" title="Clear search" aria-label="Clear search">×</button>
      </div>
      <div class="finder-filters mission-filters-row">
        <button type="button" class="finder-pill${s===`all`?` active`:``}" data-mfilter="all">All (${le.length})</button>
        <button type="button" class="finder-pill${s===`visible`?` active`:``}" data-mfilter="visible">Visible</button>
        <button type="button" class="finder-pill${s===`nasa`?` active`:``}" data-mfilter="nasa">NASA</button>
        <button type="button" class="finder-pill${s===`other`?` active`:``}" data-mfilter="other">ESA / Int.</button>
        <button type="button" class="finder-pill mission-bulk-btn" style="margin-left:auto;" title="Toggle all mission trajectories"></button>
      </div>
    `,n.appendChild(e);let r=e.querySelector(`.mission-search-input`),l=e.querySelector(`.mission-clear-btn`),d=Array.from(e.querySelectorAll(`[data-mfilter]`)),f=e.querySelector(`.mission-bulk-btn`);r.value=c,l.style.display=c.length>0?`flex`:`none`;let p=document.createElement(`div`);p.className=`mission-list`,n.appendChild(p);let m=[...le].sort((e,t)=>(e.waypoints[0]?.date?new Date(e.waypoints[0].date).getTime():0)-(t.waypoints[0]?.date?new Date(t.waypoints[0].date).getTime():0)),h=()=>{let e=m.some(e=>t.showMissions[e.id]);f.textContent=e?`Hide All`:`Show All`};h();let g=()=>{for(;i.length>0;)i.pop()?.();p.innerHTML=``;let e=c.trim().toLowerCase(),n=m.filter(n=>s===`visible`&&!t.showMissions[n.id]||s===`nasa`&&!(n.agency||``).toLowerCase().includes(`nasa`)||s===`other`&&(n.agency||``).toLowerCase().includes(`nasa`)?!1:!e||`${n.name||n.id} ${n.agency||``} ${n.launchYear||``} ${n.summary||``}`.toLowerCase().includes(e));n.length===0?p.innerHTML=`<div class="finder-empty">No missions match current filter</div>`:n.forEach(e=>{let n=document.createElement(`div`);n.className=`mission-list-item mission-item`;let r=document.createElement(`button`);r.type=`button`,r.className=`mission-toggle-btn`,r.title=`Toggle trajectory visibility`;let a=document.createElement(`div`);a.className=`mission-color-dot`,r.appendChild(a);let c=()=>{if(t.showMissions[e.id]){let t=`#${(e.color||0xffffff).toString(16).padStart(6,`0`)}`;a.style.backgroundColor=t,a.style.boxShadow=`0 0 8px ${t}`,a.style.borderColor=`rgba(255,255,255,0.6)`,r.setAttribute(`aria-pressed`,`true`)}else a.style.backgroundColor=`rgba(255,255,255,0.12)`,a.style.boxShadow=`none`,a.style.borderColor=`rgba(255,255,255,0.22)`,r.setAttribute(`aria-pressed`,`false`);h()};c(),r.onclick=n=>{n.stopPropagation(),t.showMissions[e.id]=!t.showMissions[e.id],c(),window.dispatchEvent(new CustomEvent(`mission-visibility-changed`,{detail:{missionId:e.id}}));let r=window;r.updateMissions&&r.updateMissions(),s===`visible`&&g()};let l=document.createElement(`div`);l.className=`mission-list-main`;let d=document.createElement(`span`);if(d.className=`mission-list-name`,d.textContent=e.name||e.id,l.appendChild(d),e.timeline&&e.timeline.length>1){let t=document.createElement(`span`);t.className=`mission-list-inline-hint`,t.textContent=e.timeline.slice(1,4).map(e=>e.label).join(` · `),l.appendChild(t)}if(n.appendChild(r),n.appendChild(l),e.launchYear){let t=document.createElement(`span`);t.className=`mission-list-year`,t.textContent=String(e.launchYear),n.appendChild(t)}if(e.agency){let t=document.createElement(`span`);t.className=`mission-list-agency`,t.textContent=e.agency,n.appendChild(t)}let f=document.createElement(`button`);f.type=`button`,f.className=`story-btn`,f.textContent=`🛰️`,f.title=`Focus on Probe`,f.onclick=t=>{t.stopPropagation(),o(e,c)},n.appendChild(f),n.onclick=()=>{u(e)};let m=t=>{t.detail.missionId===e.id&&document.body.contains(n)&&c()};window.addEventListener(`mission-visibility-changed`,m),i.push(()=>window.removeEventListener(`mission-visibility-changed`,m)),p.appendChild(n)})};r.addEventListener(`input`,()=>{c=r.value,l.style.display=c.length>0?`flex`:`none`,g()}),l.onclick=()=>{c=``,r.value=``,l.style.display=`none`,g(),r.focus()},d.forEach(e=>{e.onclick=()=>{s=e.dataset.mfilter||`all`,d.forEach(t=>{t.classList.toggle(`active`,t===e)}),g()}}),f.onclick=()=>{let e=!m.some(e=>t.showMissions[e.id]);m.forEach(n=>{t.showMissions[n.id]=e,window.dispatchEvent(new CustomEvent(`mission-visibility-changed`,{detail:{missionId:n.id}}))});let n=window;n.updateMissions&&n.updateMissions(),h(),g()},g()},u=e=>{a(),n.innerHTML=``;let s=document.createElement(`div`);s.className=`mission-header`;let c=document.createElement(`button`);c.type=`button`,c.className=`finder-back-btn`,c.textContent=`← Missions`,c.title=`Back to Mission List`,c.onclick=()=>{l()};let u=document.createElement(`div`);u.className=`mission-color-dot`,u.title=`Toggle trajectory visibility`;let d=()=>{if(t.showMissions[e.id]){let t=`#${(e.color||0xffffff).toString(16).padStart(6,`0`)}`;u.style.backgroundColor=t,u.style.boxShadow=`0 0 8px ${t}`,u.style.borderColor=`rgba(255,255,255,0.55)`}else u.style.backgroundColor=`rgba(255,255,255,0.12)`,u.style.boxShadow=`none`,u.style.borderColor=`rgba(255,255,255,0.22)`};d(),u.onclick=()=>{t.showMissions[e.id]=!t.showMissions[e.id],d(),window.dispatchEvent(new CustomEvent(`mission-visibility-changed`,{detail:{missionId:e.id}}));let n=window;n.updateMissions&&n.updateMissions()};let f=t=>{t.detail.missionId===e.id&&d()};window.addEventListener(`mission-visibility-changed`,f),i.push(()=>window.removeEventListener(`mission-visibility-changed`,f));let p=document.createElement(`div`);p.className=`mission-title-wrap`;let m=document.createElement(`h3`);m.className=`mission-title`,m.textContent=e.name||e.id,p.appendChild(m);let h=[e.agency,e.launchYear?`Launched ${e.launchYear}`:``].filter(Boolean);if(h.length>0){let e=document.createElement(`div`);e.className=`mission-meta`,e.textContent=h.join(` · `),p.appendChild(e)}let g=document.createElement(`button`);g.type=`button`,g.className=`finder-btn finder-btn-primary`,g.style.flex=`0 0 auto`,g.style.padding=`5px 10px`,g.textContent=`🛰️ Focus Probe`,g.onclick=()=>{o(e,d)},s.appendChild(c),s.appendChild(u),s.appendChild(p),s.appendChild(g),n.appendChild(s);let _=document.createElement(`div`);_.style.animation=`fadeIn 0.3s ease`;let v=document.createElement(`div`);v.className=`mission-details-grid`,_.appendChild(v);let y=document.createElement(`div`);y.className=`overview-col`,v.appendChild(y);let b=document.createElement(`div`);if(b.className=`timeline-col`,v.appendChild(b),e.modelPath){let t=document.createElement(`div`);t.className=`mission-preview-box`,y.appendChild(t),r=new T(t),r.loadModel(e.modelPath)}else if(e.image){let t=document.createElement(`img`);t.className=`mission-image`,t.src=e.image,t.onerror=()=>{t.style.display=`none`},y.appendChild(t)}if(e.timeline&&e.timeline.length>0){let n=document.createElement(`h4`);n.textContent=`Mission Timeline`,n.style.margin=`0 0 10px 0`,n.style.color=`#fff`,n.style.opacity=`0.8`,b.appendChild(n);let r=document.createElement(`div`);r.className=`mission-timeline`,e.timeline.forEach(n=>{let i=document.createElement(`div`);i.className=`timeline-event`;let a=n.date instanceof Date?n.date.toISOString():n.date;i.dataset.date=a,i.dataset.color=`#${(e.color||0xffffff).toString(16).padStart(6,`0`)}`;let o=document.createElement(`div`);o.className=`timeline-dot`;let s=new Date(n.date)>t.date,c=i.dataset.color;s?(o.style.backgroundColor=`transparent`,o.style.border=`2px solid transparent`,o.style.boxShadow=`inset 0 0 0 1px ${c}`):(o.style.backgroundColor=c,o.style.border=`2px solid #222`,o.style.boxShadow=`none`),i.appendChild(o);let l=document.createElement(`span`);l.className=`event-date`,l.textContent=a.split(`T`)[0],l.onclick=t=>{t.stopPropagation();let r=window.SimulationControl;r?.jumpToMissionLocation&&r.jumpToMissionLocation(e.id,n.date,!0,!1)},i.appendChild(l);let u=document.createElement(`span`);u.className=`event-label`,u.textContent=n.label,u.onclick=t=>{t.stopPropagation();let r=window.SimulationControl;r?.jumpToMissionLocation&&r.jumpToMissionLocation(e.id,n.date,!0,!0)},i.appendChild(u),r.appendChild(i)}),b.appendChild(r)}if(e.summary){let t=document.createElement(`div`);t.className=`mission-summary`,t.textContent=e.summary,t.style.marginTop=`15px`,t.style.borderTop=`1px solid rgba(255,255,255,0.1)`,t.style.paddingTop=`10px`,_.appendChild(t)}n.appendChild(_)};window.addEventListener(`mission-selected`,e=>{let t=e.detail.missionId,n=le.find(e=>e.id===t);n&&u(n)}),l()}function a6(e){let t=document.querySelectorAll(`.mission-timeline .timeline-event`);if(t.length===0)return;let n=e.date;t.forEach(e=>{let t=e,r=t.dataset.date;if(!r)return;let i=new Date(r),a=t.dataset.color||`#fff`,o=t.querySelector(`.timeline-dot`);o&&(i>n?(o.style.backgroundColor=`transparent`,o.style.border=`2px solid transparent`,o.style.boxShadow=`inset 0 0 0 1px ${a}`):(o.style.backgroundColor=a,o.style.border=`2px solid #222`,o.style.boxShadow=`none`))})}var o6=`
  <div style="padding: 18px 20px; color: #e2efff; line-height: 1.55; font-size: 13px;">
    <h3 style="margin: 0 0 8px; color: #fff; font-size: 15px;">Third-Party Content Notices</h3>
    <p style="margin: 0 0 12px; color: rgba(210,230,255,0.82);">White Rabbit includes scientific imagery, elevation datasets, 3D models, and catalogs from open sources:</p>
    <hr style="border: 0; border-bottom: 1px solid rgba(130,190,255,0.2); margin: 12px 0;">
    <h4 style="margin: 0 0 6px; color: #7ce2ff;">Planetary Imagery, DEMs &amp; Geography</h4>
    <ul style="padding-left: 18px; margin: 0 0 12px;">
      <li><strong>NASA / USGS / ESA / JAXA</strong>: Blue Marble Next Generation, Black Marble 500m Night Lights, LOLA/LRO, MOLA/MGS, MESSENGER, Magellan, Galileo, Cassini, Voyager &amp; New Horizons global maps.</li>
      <li><strong>Celestia Content</strong>: Moon &amp; planetary textures (Ernst et al. 2023, Paul Schenk, John Van Vliet, Ivan Rivera, Phil Stooke, FarGetaNik, Askaniy, Tom Patterson).</li>
      <li><strong>Natural Earth 1:10m, Eurostat GISCO NUTS &amp; geoBoundaries</strong>: Global country, state/region, and district boundaries &amp; populated places.</li>
      <li><strong>ESA Gaia DR3 &amp; AT-HYG v4.0</strong>: Deep 3D stellar catalog &amp; astrometry.</li>
    </ul>
    <h4 style="margin: 0 0 6px; color: #7ce2ff;">3D Spacecraft Models</h4>
    <ul style="padding-left: 18px; margin: 0 0 12px;">
      <li><strong>NASA 3D Resources (Public Domain)</strong>: ISS, Hubble, JWST, Cassini, Galileo, Juno, MRO, MAVEN, LRO, New Horizons, Parker Solar Probe, Pioneer 10, Rosetta, Ulysses, Voyager.</li>
      <li><strong>Tesla Roadster</strong>: "Tesla Roadster 2020" by metarex.4d (CC BY 4.0).</li>
    </ul>
    <h4 style="margin: 0 0 6px; color: #7ce2ff;">Fonts</h4>
    <p style="margin: 0;"><strong>Outfit</strong> &amp; <strong>Space Mono</strong> — SIL Open Font License 1.1.</p>
  </div>
`;function s6(){if(z.getWindow(`credits-window`))return;let e=z.createWindow(`credits-window`,`Credits / Notices`,{width:`480px`,height:`520px`,x:120,y:90,resizable:{minWidth:340,maxWidth:760,minHeight:260}});e.content.style.overflowY=`auto`,e.content.innerHTML=o6,z.hideWindow(`credits-window`)}function c6(e){let t=e.getContext();if(!t)return`<div class="settings-sys-row">WebGL unavailable</div>`;let n=t.getExtension(`WEBGL_debug_renderer_info`),r=n?String(t.getParameter(n.UNMASKED_RENDERER_WEBGL)):`WebGL2`,i=t.getParameter(t.MAX_TEXTURE_SIZE),a=t.getParameter(t.MAX_CUBE_MAP_TEXTURE_SIZE),o=t.getExtension(`EXT_texture_filter_anisotropic`),s=o?`${t.getParameter(o.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}×`:`—`,c=navigator.hardwareConcurrency||`—`,l=navigator.deviceMemory;return`
    <div class="settings-sys-block">
      <div class="settings-sys-label">GPU</div>
      <div class="settings-sys-gpu">${r}</div>
    </div>
    <div class="settings-sys-grid">
      <div class="settings-sys-cell"><span>CPU</span><strong>${c} cores</strong></div>
      <div class="settings-sys-cell"><span>RAM</span><strong>${l?`${l} GB`:`—`}</strong></div>
      <div class="settings-sys-cell"><span>Max Texture</span><strong>${i} px</strong></div>
      <div class="settings-sys-cell"><span>Anisotropy</span><strong>${s}</strong></div>
      <div class="settings-sys-cell"><span>Max CubeMap</span><strong>${a} px</strong></div>
      <div class="settings-sys-cell"><span>Missions</span><strong>${le.length}</strong></div>
    </div>
  `}function l6(e){if(typeof document>`u`||document.getElementById(`settings-popover-root`))return;s6();let t=document.createElement(`div`);t.id=`settings-popover-root`,t.className=`settings-popover-root`;let n=document.createElement(`button`);n.type=`button`,n.className=`settings-trigger-btn`,n.title=`Settings`,n.setAttribute(`aria-label`,`Settings`),n.setAttribute(`aria-haspopup`,`dialog`),n.setAttribute(`aria-expanded`,`false`),n.innerHTML=B.settings;let i=document.createElement(`div`);i.className=`settings-popover-card`,i.setAttribute(`role`,`dialog`),i.setAttribute(`aria-label`,`Settings`);let a=document.createElement(`div`);a.className=`settings-tab-bar`;let o=[{id:`settings`,label:`Settings`},{id:`ui`,label:`UI`},{id:`system`,label:`System`},{id:`about`,label:`About`}],s=new Map,c=new Map,l=e=>{for(let[t,n]of s)n.classList.toggle(`active`,t===e);for(let[t,n]of c)n.style.display=t===e?`flex`:`none`;e===`system`&&v()};for(let e of o){let t=document.createElement(`button`);t.type=`button`,t.className=`settings-tab-btn`,t.textContent=e.label,t.addEventListener(`click`,()=>l(e.id)),a.appendChild(t),s.set(e.id,t)}let u=document.createElement(`div`);u.className=`settings-panel`;let d=(e,t,n,r,i,a,o)=>{let s=document.createElement(`div`);s.className=`settings-slider-row`;let c=document.createElement(`div`);c.className=`settings-row-head`;let l=document.createElement(`span`);l.textContent=e;let d=document.createElement(`span`);d.className=`settings-val`,c.append(l,d);let f=document.createElement(`input`);f.type=`range`,f.className=`settings-range`,f.min=String(t),f.max=String(n),f.step=String(r);let p=()=>{let e=i();f.value=String(e),d.textContent=o(e)};return p(),f.addEventListener(`input`,()=>{let e=parseFloat(f.value);a(e),d.textContent=o(e)}),s.append(c,f),u.appendChild(s),p},f=(e,t,n,r=u)=>{let i=document.createElement(`label`);i.className=`settings-toggle-row`;let a=document.createElement(`span`);a.textContent=e;let o=document.createElement(`input`);o.type=`checkbox`,o.className=`settings-checkbox`;let s=()=>{o.checked=t()};return s(),o.addEventListener(`change`,()=>n(o.checked)),i.append(a,o),r.appendChild(i),s},p=[];if(e.ambientLight){let t=e.ambientLight;p.push(d(`Ambient Light`,0,5,.05,()=>t.intensity,e=>{t.intensity=e},e=>e.toFixed(2)))}p.push(d(`Gamma`,.1,5,.05,()=>r.gamma,t=>{r.gamma=t,e.renderer.toneMappingExposure=t},e=>e.toFixed(2))),p.push(f(`HD Surface Tiles (S2)`,()=>r.enableS2Terrain,e=>{r.enableS2Terrain=e})),p.push(f(`Zoom to Cursor`,()=>go(),e=>{sa(e)})),p.push(f(`FPS Counter`,()=>r.showFPS,e=>{r.showFPS=e}));let m=document.createElement(`div`);m.className=`settings-panel`,p.push(f(`Telemetry Strip`,()=>d2().showTelemetryStrip,e=>f2(`showTelemetryStrip`,e),m)),p.push(f(`3D Target Reticle`,()=>d2().showSelectionReticle,e=>f2(`showSelectionReticle`,e),m)),p.push(f(`Quick Search Bar`,()=>d2().showQuickbar,e=>f2(`showQuickbar`,e),m)),p.push(f(`Context Action Bar`,()=>d2().showContextBar,e=>f2(`showContextBar`,e),m)),p.push(f(`Explore Welcome Chips`,()=>d2().showWelcomeChips,e=>f2(`showWelcomeChips`,e),m)),p.push(f(`Photo Mission Stamp`,()=>d2().showPhotoStamp,e=>f2(`showPhotoStamp`,e),m));let h=document.createElement(`button`);h.type=`button`,h.className=`settings-reset-layout-btn`,h.innerHTML=`${B.resetLayout}<span>Reset Window Layout</span>`,h.addEventListener(`click`,()=>{z.resetLayout(),h.classList.add(`done`),window.setTimeout(()=>h.classList.remove(`done`),900)}),m.appendChild(h),window.addEventListener(o2,()=>{for(let e of p)e()});let g=document.createElement(`div`);g.className=`settings-panel`,g.innerHTML=c6(e.renderer);let _=document.createElement(`div`);_.className=`settings-sys-block settings-live-stars`,_.innerHTML=`
    <div class="settings-sys-label">Visible Stars</div>
    <div class="settings-sys-stars-val">—</div>
  `,g.appendChild(_);let v=()=>{let t=_.querySelector(`.settings-sys-stars-val`);if(!t)return;let n=e.starsRef.value?.userData?.manager;if(n?.getCounts){let{visible:e,total:r}=n.getCounts();t.textContent=`${e.toLocaleString()} / ${r.toLocaleString()}`}else t.textContent=`Loading…`},y=document.createElement(`div`);y.className=`settings-panel settings-about-panel`,y.innerHTML=`
    <img src="./assets/images/WhiteRabbit.webp" alt="White Rabbit" title="Click to launch ALICE flyby!" class="settings-about-logo">
    <div class="settings-about-actions">
      <a href="https://github.com/IraGraves/white-rabbit" target="_blank" rel="noopener noreferrer" class="settings-about-btn">GitHub ↗</a>
      <button type="button" class="settings-about-btn" id="settings-open-credits">Credits / Notices</button>
    </div>
    <details class="settings-feedback-box">
      <summary class="settings-feedback-summary">💬 Feedback / Bug</summary>
      <div class="settings-feedback-form">
        <select id="wr-fb-cat" class="settings-fb-select">
          <option value="suggestion">Suggestion</option>
          <option value="bug">Bug</option>
          <option value="visual">Visual</option>
          <option value="performance">Performance</option>
        </select>
        <textarea id="wr-fb-msg" class="settings-fb-text" rows="3" maxlength="2000" placeholder="Idea or bug report…"></textarea>
        <button type="button" id="wr-fb-send" class="settings-about-btn settings-fb-send">Send Feedback</button>
        <div id="wr-fb-status" class="settings-fb-status"></div>
      </div>
    </details>
  `,y.querySelector(`.settings-about-logo`)?.addEventListener(`click`,()=>{window.dispatchEvent(new CustomEvent(`replay-alice-flyby`)),w()}),y.querySelector(`#settings-open-credits`)?.addEventListener(`click`,()=>{z.toggleWindow(`credits-window`),w()});let b=y.querySelector(`#wr-fb-send`),x=y.querySelector(`#wr-fb-cat`),S=y.querySelector(`#wr-fb-msg`),C=y.querySelector(`#wr-fb-status`);b?.addEventListener(`click`,async()=>{let e=(S?.value||``).trim();if(e.length<3)C&&(C.textContent=`Please enter at least 3 characters.`);else{b&&(b.disabled=!0),C&&(C.textContent=`Sending…`);try{let t=await fetch(`https://whiterabbit-share-links.live-clouds-mirror.workers.dev/feedback`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({source:`human`,category:x?.value||`suggestion`,message:e,sceneUrl:window.location.href,context:{locale:document.documentElement.lang||`en`,viewport:`${window.innerWidth}x${window.innerHeight}`,isMobile:document.body.classList.contains(`is-mobile`)}})});if(!t.ok)throw Error(`HTTP ${t.status}`);S&&(S.value=``),C&&(C.textContent=`✓ Saved — thank you!`)}catch{C&&(C.textContent=`Could not send (offline?)`)}finally{b&&(b.disabled=!1)}}}),c.set(`settings`,u),c.set(`ui`,m),c.set(`system`,g),c.set(`about`,y),i.append(a,u,m,g,y),l(`settings`);let w=()=>{i.classList.contains(`open`)&&(i.classList.remove(`open`),n.classList.remove(`active`),n.setAttribute(`aria-expanded`,`false`))};n.addEventListener(`click`,e=>{e.stopPropagation();let t=i.classList.toggle(`open`);if(n.classList.toggle(`active`,t),n.setAttribute(`aria-expanded`,String(t)),t){for(let e of p)e();v()}}),i.addEventListener(`click`,e=>e.stopPropagation()),document.addEventListener(`click`,w),window.addEventListener(`keydown`,e=>{e.key===`Escape`&&w()}),window.addEventListener(ai,()=>{for(let e of p)e()}),t.append(n,i),document.body.appendChild(t)}function u6(){let e=z.createWindow(`music-window`,`Music`,{width:`256px`,x:20,y:window.innerHeight-280,onClose:()=>{}});if(!e)return;e.element.classList.add(`music-dock-popover`);let t=()=>{if(document.body.classList.contains(`is-mobile`)||e.userMoved||e.element.style.display===`none`)return;let t=document.querySelector(`.dock-item[data-dock-id="music"]`),n=e.element.offsetWidth||256,r=e.element.offsetHeight||190,i=Math.round((window.innerWidth-n)/2),a=window.innerHeight-r-76;if(t){let e=t.getBoundingClientRect();i=Math.round(e.left+e.width/2-n/2),a=Math.round(e.top-r-14)}i=Math.max(16,Math.min(window.innerWidth-n-16,i)),a=Math.max(60,Math.min(window.innerHeight-r-74,a)),z.setWindowPosition(`music-window`,i,a,`none`,`none`)};window.addEventListener(fe,e=>{let n=e.detail;n?.id===`music-window`&&n.visible&&requestAnimationFrame(t)}),window.addEventListener(`resize`,t),document.addEventListener(`mousedown`,t=>{if(document.body.classList.contains(`is-mobile`)||e.userMoved||e.element.style.display===`none`)return;let n=t.target;n&&(e.element.contains(n)||n.closest(`.dock-item[data-dock-id="music"]`)||n.closest(`.playlist-modal`)||z.hideWindow(`music-window`))});let n=e.content;n.classList.add(`music-window-content`);let i=document.createElement(`div`);i.className=`volume-container`;let a=document.createElement(`label`);a.textContent=`Volume`;let o=document.createElement(`input`);o.type=`range`,o.min=`0`,o.max=`1`,o.step=`0.01`,o.value=r.music.volume.toString(),o.className=`volume-slider`,o.oninput=e=>{o0.setVolume(parseFloat(e.target.value))},i.appendChild(a),i.appendChild(o),n.appendChild(i);let s=document.createElement(`div`);s.className=`track-display`,s.textContent=r.music.currentTrackName||`---`,n.appendChild(s),e.update=()=>{s.textContent!==r.music.currentTrackName&&(s.textContent=r.music.currentTrackName)};let c=document.createElement(`div`);c.className=`control-buttons`;let l=document.createElement(`div`);l.className=`control-btn`,l.textContent=`⏮`,l.title=`Previous Track`,l.onclick=()=>o0.playPrevious();let u=document.createElement(`div`);u.className=`control-btn`;let d=r.music.volume>0&&r.music.enabled;u.textContent=d?`⏸`:`▶`,u.title=d?`Pause`:`Play`,u.onclick=()=>{let e=!r.music.enabled;o0.setEnabled(e),u.textContent=e?`⏸`:`▶`,u.title=e?`Pause`:`Play`};let f=e.update;e.update=()=>{f&&f();let e=r.music.enabled,t=e?`⏸`:`▶`;u.textContent!==t&&(u.textContent=t,u.title=e?`Pause`:`Play`)};let p=document.createElement(`div`);p.className=`control-btn`,p.textContent=`⏭`,p.title=`Next Track`,p.onclick=()=>o0.playNext();let m=document.createElement(`div`);m.className=`control-btn`,m.innerHTML=`
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="pointer-events: none;">
      <polyline points="16 3 21 3 21 8"></polyline>
      <line x1="4" y1="20" x2="21" y2="3"></line>
      <polyline points="21 16 21 21 16 21"></polyline>
      <line x1="15" y1="15" x2="21" y2="21"></line>
      <line x1="4" y1="4" x2="9" y2="9"></line>
    </svg>
  `,m.title=r.music.shuffle?`Shuffle: ON`:`Shuffle: OFF`,r.music.shuffle&&m.classList.add(`active`),m.onclick=()=>{r.music.shuffle=!r.music.shuffle,r.music.shuffle?(m.classList.add(`active`),m.title=`Shuffle: ON`):(m.classList.remove(`active`),m.title=`Shuffle: OFF`)};let h=document.createElement(`div`);h.className=`control-btn`,h.textContent=`☰`,h.title=`Edit Playlist`,h.onclick=()=>function(){let e=document.querySelector(`.playlist-modal-overlay`);e||=(d6(),document.querySelector(`.playlist-modal-overlay`)),p6(),e&&e.classList.add(`active`)}(),c.appendChild(l),c.appendChild(u),c.appendChild(p),c.appendChild(m),c.appendChild(h),n.appendChild(c),e.x=290,z.hideWindow(`music-window`)}function d6(){let e=document.createElement(`div`);e.className=`playlist-modal-overlay`;let t=document.createElement(`div`);t.className=`playlist-modal`;let n=document.createElement(`div`);n.className=`playlist-header`,n.innerHTML=`<h2>Playlist</h2>`;let r=document.createElement(`div`);r.className=`playlist-controls`;let i=document.createElement(`button`);i.className=`playlist-btn`,i.textContent=`All`,i.onclick=()=>h6(!0);let a=document.createElement(`button`);a.className=`playlist-btn`,a.textContent=`None`,a.onclick=()=>h6(!1);let o=document.createElement(`button`);o.className=`playlist-btn`,o.textContent=`Lyrics`,o.onclick=()=>g6(`Lyrics`);let s=document.createElement(`button`);s.className=`playlist-btn`,s.textContent=`Instrumental`,s.onclick=()=>g6(`Instrumental`),r.appendChild(i),r.appendChild(a),r.appendChild(o),r.appendChild(s);let c=document.createElement(`div`);c.className=`playlist-tracks`,c.id=`playlist-tracks-container`;let l=document.createElement(`div`);l.className=`playlist-footer`;let u=document.createElement(`button`);u.className=`playlist-close-btn`,u.textContent=`Close`,u.onclick=()=>{e.classList.remove(`active`)},l.appendChild(u),t.appendChild(n),t.appendChild(r),t.appendChild(c),t.appendChild(l),e.appendChild(t),document.body.appendChild(e),e.addEventListener(`click`,t=>{t.target===e&&e.classList.remove(`active`)})}var f6=!1;function p6(){let e=document.getElementById(`playlist-tracks-container`);e&&(e.innerHTML=``,!o0.tracks||o0.tracks.length===0?f6?e.innerHTML=`<div style="padding:10px; color:#aaa;">No tracks available.</div>`:(f6=!0,e.innerHTML=`<div style="padding:10px; color:#aaa;">Loading tracks...</div>`,o0.init().then(()=>p6())):o0.tracks.forEach(t=>{let n=document.createElement(`div`);n.className=`track-item`,r.music.playlist.includes(t.id)&&n.classList.add(`selected`);let i=document.createElement(`input`);i.type=`checkbox`,i.checked=r.music.playlist.includes(t.id),i.onchange=e=>{let r=e.target.checked;m6(t.id,r),r?n.classList.add(`selected`):n.classList.remove(`selected`)};let a=document.createElement(`span`);a.className=`track-label`,a.textContent=t.title.replace(/ \[(Lyrics|Instrumental)\]/g,``),n.onclick=e=>{e.target!==i&&(i.checked=!i.checked,i.dispatchEvent(new Event(`change`)))},n.appendChild(i),n.appendChild(a),e.appendChild(n)}))}function m6(e,t){t?r.music.playlist.includes(e)||r.music.playlist.push(e):r.music.playlist=r.music.playlist.filter(t=>t!==e),o0.setPlaylist(r.music.playlist)}function h6(e){e?r.music.playlist=o0.tracks.map(e=>e.id):r.music.playlist=[],o0.setPlaylist(r.music.playlist),p6()}function g6(e){let t=o0.tracks.filter(t=>t.title.includes(`[${e}]`)).map(e=>e.id);t.every(e=>r.music.playlist.includes(e))?r.music.playlist=r.music.playlist.filter(e=>!t.includes(e)):t.forEach(e=>{r.music.playlist.includes(e)||r.music.playlist.push(e)}),o0.setPlaylist(r.music.playlist),p6()}function _6(e,t,n){e.innerHTML=``;let i=document.createElement(`div`);i.className=`system-list`,e.appendChild(i);let a=e=>{let t=document.createElement(`div`);t.className=`system-section`;let n=document.createElement(`div`);return n.className=`system-section-title`,n.textContent=e,t.appendChild(n),i.appendChild(t),t},o=(e,t,n,r,i)=>{let a=document.createElement(`div`);a.className=`system-row`;let o=document.createElement(`div`);o.className=`system-label`,o.textContent=t,a.appendChild(o);let s=document.createElement(`div`);s.className=`system-slider-container`;let c=document.createElement(`input`);c.type=`range`,c.className=`system-slider`,c.min=`0`,c.max=`1000`,c.value=n().toString();let l=document.createElement(`span`);return l.className=`system-value`,l.textContent=i(),c.addEventListener(`input`,e=>{r(parseFloat(e.target.value));let t=i();l.textContent=t}),s.appendChild(c),a.appendChild(s),a.appendChild(l),e.appendChild(a),{update:()=>{c.value=n().toString(),l.textContent=i()}}},s=a(`Settings`);o(s,`Brightness`,()=>r.starBrightness<=1?r.starBrightness*700:700+(r.starBrightness-1)/.43*300,e=>{let n;n=e<=700?e/700:1+(e-700)/300*.43,r.starBrightness=n;let i=t.value;i?.userData.manager&&i.userData.manager.setBrightness(n)},()=>`${(r.starBrightness<=1?r.starBrightness*70:70+(r.starBrightness-1)/.43*30).toFixed(0)}%`),o(s,`Saturation`,()=>(r.starSaturation||0)*1e3,e=>{let n=e/1e3;r.starSaturation=n;let i=t.value;i?.userData.manager&&i.userData.manager.setSaturation(n)},()=>`${(r.starSaturation===void 0?.3:r.starSaturation).toFixed(1)}x`);let c=()=>{let e=r.magnitudeLimit>=13?13:r.magnitudeLimit;return(Math.max(2,Math.min(13,e))-2)/11*1e3},l=e=>{r.magnitudeLimit=e;let n=t.value;n?.userData.manager&&n.userData.manager.setMagnitudeLimit(e)},u=o(s,`Limit (Mag)`,c,e=>{let t=2+e/1e3*11;l(t>=12.95?22:t)},()=>r.magnitudeLimit>=13?`All`:r.magnitudeLimit.toFixed(1)),d=document.createElement(`div`);d.className=`system-row`,d.style.gap=`4px`,d.style.justifyContent=`flex-end`;let f=[{label:`Eye 6`,mag:6,title:`Naked eye under dark sky (~5k stars)`},{label:`Binoc 8`,mag:8,title:`Binocular depth (~42k stars)`},{label:`AT-HYG 11`,mag:11,title:`Full AT-HYG v4.0 base (~860k stars)`},{label:`Gaia Max`,mag:22,title:`All AT-HYG + Deep Gaia DR3 R2 stars (up to Mag 12.8 + dwarfs)`}],p=[];for(let e of f){let t=document.createElement(`button`);t.type=`button`,t.className=`finder-toggle-pill`,t.style.fontSize=`10px`,t.style.padding=`3px 7px`,t.textContent=e.label,t.title=e.title,t.onclick=()=>{l(e.mag),u.update(),_()},d.appendChild(t),p.push({btn:t,mag:e.mag})}s.appendChild(d);let m=document.createElement(`div`);m.className=`system-row`;let h=document.createElement(`div`);h.className=`system-label`,h.textContent=`Visible Stars`;let g=document.createElement(`span`);g.className=`system-value`,g.style.width=`auto`,g.style.fontSize=`11px`,g.style.color=`#9ed8ff`,m.append(h,g),s.appendChild(m);let _=()=>{let e=t.value?.userData?.manager,n=t.value?.userData?.skyTileStreamer?.getTelemetry?.(),i=t.value?.userData?.starOctreeStreamer?.getTelemetry?.(),a=t.value?.userData?.proceduralGalaxyStars?.getTelemetry?.();if(e){let t=e.getCounts(),r=n?.active?n.starsVisible??0:0,o=i?.active?i.starsVisible??0:0,s=a?.active?a.starsVisible??0:0,c=(t.visible+r+o+s).toLocaleString(`en-US`);(t.loading??0)+(n?.loadingCount??0)+(i?.loadingCount??0)>0?g.textContent=`${c} (Streaming DR4…)`:r>0&&(n?.maxMagVisible??0)>12.8?g.textContent=`${c} (DR4 Mag ${n?.maxMagVisible?.toFixed(1)})`:s>0?g.textContent=`${c} (+${a?.region??`Galaxy`})`:o>0?g.textContent=`${c} (+3D Octree)`:g.textContent=c}else g.textContent=`—`;for(let{btn:e,mag:t}of p){let n=t>=13?r.magnitudeLimit>=13:Math.abs(r.magnitudeLimit-t)<.08;e.classList.toggle(`active`,n)}};_(),window.addEventListener(ip,_);let v=[],y=(e,t,n,r)=>{let i=document.createElement(`div`);i.className=`system-row`;let a=document.createElement(`div`);a.className=`system-label`,a.textContent=t,i.appendChild(a);let o=document.createElement(`div`);o.className=`object-toggle`;let s=()=>{let e=n();o.textContent=e?`On`:`Off`,e?o.classList.add(`active`):o.classList.remove(`active`)};s(),v.push(s),o.addEventListener(`click`,()=>{r(!n()),s(),un()}),i.appendChild(o),e.appendChild(i)};window.addEventListener(ai,()=>{document.body.contains(i)&&v.forEach(e=>{e()})});let b=a(`Sky & Deep Space`);y(b,`Milky Way`,()=>r.showMilkyWay,e=>{r.showMilkyWay=e,t.value?.userData?.milkyWay?.setVisible(e),t.value?.userData?.milkyWay3D?.setVisible(e)}),o(b,`MW Glow`,()=>(r.milkyWayBrightness??.45)*1e3,e=>{let n=e/1e3;r.milkyWayBrightness=n,t.value?.userData?.milkyWay?.setBrightness(n),t.value?.userData?.milkyWay3D?.setBrightness(n)},()=>`${Math.round((r.milkyWayBrightness??.45)*100)}%`),y(b,`Deep Sky (Messier)`,()=>r.showDeepSky,e=>{r.showDeepSky=e;let n=t.value?.userData?.deepSkyGroup;n&&(n.visible=e)}),y(b,`Proper Motion (3D)`,()=>r.enableProperMotion,e=>{r.enableProperMotion=e,t.value?.userData?.manager?.setEpoch(r.date)});let x=a(`Gaia DR4 Streaming`);y(x,`Sky Tiles (Mag 15.2)`,()=>r.enableDr4SkyStreaming!==!1,e=>{r.enableDr4SkyStreaming=e,_()}),y(x,`Live Telescope (Mag 20)`,()=>r.enableDr4LiveCone!==!1,e=>{r.enableDr4LiveCone=e,_()}),y(x,`3D Interstellar Octree`,()=>r.enableDr4Octree!==!1,e=>{r.enableDr4Octree=e,_()}),y(x,`3D Binary & BH Orbits`,()=>r.enableBinaryStarOrbits!==!1,e=>{r.enableBinaryStarOrbits=e,e||t.value?.userData?.binaryStarOrbits?.clear?.()}),y(x,`Procedural Galaxy`,()=>r.enableProceduralGalaxyStars!==!1,e=>{r.enableProceduralGalaxyStars=e,e||t.value?.userData?.proceduralGalaxyStars?.clearAllSectors?.(),_()});let S=a(`Galaxies & Cosmic Web`);y(S,`Real Surveys (550k+)`,()=>r.showRealGalaxies!==!1,e=>{r.showRealGalaxies=e}),y(S,`Gaia DR4 Quasars`,()=>r.showGaiaQuasars!==!1,e=>{r.showGaiaQuasars=e}),y(S,`Procedural Galaxies`,()=>r.enableProceduralGalaxies!==!1,e=>{r.enableProceduralGalaxies=e,e||t.value?.userData?.proceduralUniverseGalaxies?.clearAllSectors?.()}),y(S,`Legacy Web Lines`,()=>r.showCosmicWeb,e=>{r.showCosmicWeb=e})}function eb(e,t,n,i,a,o,s){e.innerHTML=``;let c=document.createElement(`div`);c.className=`system-list`,e.appendChild(c);let l=e=>{let t=document.createElement(`div`);t.className=`system-section`;let n=document.createElement(`div`);return n.className=`system-section-title`,n.textContent=e,t.appendChild(n),c.appendChild(t),t},u=(e,t,n,r,i)=>{let a=document.createElement(`div`);a.className=`system-row`;let o=document.createElement(`div`);o.className=`system-label`,o.textContent=t,a.appendChild(o);let s=document.createElement(`select`);s.className=`system-select`,Object.entries(n).forEach(([e,t])=>{let n=document.createElement(`option`);n.value=t,n.textContent=e,t===r()&&(n.selected=!0),s.appendChild(n)}),s.addEventListener(`change`,e=>{i(e.target.value)}),a.appendChild(s),e.appendChild(a)},d=(e,t,n,r,i)=>{let a=document.createElement(`div`);a.className=`system-row`;let o=document.createElement(`div`);o.className=`system-label`,o.textContent=t,a.appendChild(o);let s=document.createElement(`div`);s.className=`system-slider-container`;let c=document.createElement(`input`);c.type=`range`,c.className=`system-slider`,c.min=`0`,c.max=`1000`,c.value=n().toString();let l=document.createElement(`span`);return l.className=`system-value`,l.textContent=i(),c.addEventListener(`input`,e=>{r(parseFloat(e.target.value));let t=i();l.textContent=t}),s.appendChild(c),a.appendChild(s),a.appendChild(l),e.appendChild(a),{update:()=>{c.value=n().toString(),l.textContent=i()}}},f=l(`Coordinate System`);u(f,`Origin`,{"Center of Mass (Barycentric)":`Barycentric`,"Earth (Geocentric)":`Geocentric`,"Earth (Tychonic)":`Tychonic`,"Sun (Heliocentric)":`Heliocentric`},()=>r.coordinateSystem,e=>{r.coordinateSystem=e,ga(a,n,i),fo(o,s,n,i)}),u(f,`Reference Plane`,{Equatorial:`Equatorial`,Ecliptic:`Ecliptic`},()=>r.referencePlane,e=>{r.referencePlane=e,gr(e,a)});let p=l(`Scale`),m=()=>{let e=document.createElement(`div`);e.className=`system-row`;let n=document.createElement(`div`);n.className=`system-label`,n.textContent=`Preset`,e.appendChild(n);let r=document.createElement(`select`);return r.className=`system-select`,Object.entries({Realistic:`Realistic`,Artistic:`Artistic`,Custom:`Custom`}).forEach(([e,t])=>{let n=document.createElement(`option`);n.value=t,n.textContent=e,r.appendChild(n)}),r.value=t.scalePreset,r.addEventListener(`change`,e=>{y(),t.scalePreset=e.target.value,g(t.scalePreset)}),e.appendChild(r),p.appendChild(e),{update:()=>{r.value=t.scalePreset}}},h=!1,g=e=>{h=!0,e===`Realistic`?(b(1),T(0)):e===`Artistic`&&(b(20),T((499/2499)**(1/3)*1e3)),h=!1,un()},_=m(),v=()=>(r.sunScale*20-1)/69*1e3,b=e=>{let t=e/20;r.sunScale=t,i.scale.setScalar(t),hr(a,t),x&&x.update()},x=d(p,`Sun Scale`,v,e=>{let n=1+e/1e3*69;b(n),!h&&t.scalePreset!==`Custom`&&(t.scalePreset=`Custom`,_.update()),h||un()},()=>`${(r.sunScale*20).toFixed(0)}x`),S=e=>1+2499*e**3,C=e=>((e-1)/2499)**(1/3),w=()=>{let e=r.planetScale*500;return C(e)*1e3},T=e=>{let t=e/1e3,i=S(t)/500;r.planetScale=i,n.forEach(e=>{e.mesh.scale.setScalar(i),e.moons?.forEach(e=>{e.mesh.scale.setScalar(i)})}),fr(n),N({},!0),E&&E.update()},E=d(p,`Planet Scale`,w,e=>{y(),T(e),!h&&t.scalePreset!==`Custom`&&(t.scalePreset=`Custom`,_.update()),h||un()},()=>`${(r.planetScale*500).toFixed(0)}x`),D={setScalePreset:e=>{t.scalePreset=e,_.update(),g(e)}};return se({setScalePreset:e=>D.setScalePreset(e),setCustomScale:(e,n,r)=>{h=!0,b(n*20),T(C(e*500)*1e3),t.scalePreset=r,_.update(),h=!1,un()},getPreset:()=>t.scalePreset}),window.addEventListener(`planet-scale-changed`,()=>{E&&E.update(),t.scalePreset!==`Custom`&&(t.scalePreset=`Custom`,_&&_.update()),un()}),D}var tb=class{id;tabOrder;tabs;activeTabId;window;tabHeader;tabList;tabContentArea;constructor(e,t,n={}){this.id=e,this.tabOrder=n.tabOrder||[],this.tabs=[],this.activeTabId=null,this.window=z.createWindow(e,t,{...n,onClose:()=>this.onClose()}),this.window.controller=this,this.setupTabStructure(),this.setupDropZone(),z.hideWindow(this.id)}setupTabStructure(){let e=this.window.content;e.innerHTML=``,this.tabHeader=document.createElement(`div`),this.tabHeader.className=`tab-header`,e.appendChild(this.tabHeader),this.tabList=document.createElement(`div`),this.tabList.className=`tab-list`,this.tabHeader.appendChild(this.tabList),this.tabContentArea=document.createElement(`div`),this.tabContentArea.className=`tab-content-area`,e.appendChild(this.tabContentArea)}addTab(e,t,n,r=``){if(this.tabs.find(t=>t.id===e))return;let i=this.tabOrder;n.classList.add(`tab-content`),this.tabContentArea.appendChild(n);let a={id:e,title:t,contentElement:n,icon:r},o=this.tabs.length,s=i.indexOf(e);if(s!==-1)for(let e=0;e<this.tabs.length;e++){let t=this.tabs[e].id,n=i.indexOf(t);if(n===-1||n>s){o=e;break}}else o=this.tabs.length;this.tabs.splice(o,0,a),this.renderTabs(),this.tabs.length===1&&this.selectTab(e)}removeTab(e){let t=this.tabs.findIndex(t=>t.id===e);if(t>-1){let n=this.tabs[t];if(n.contentElement.parentNode===this.tabContentArea&&(this.tabContentArea.removeChild(n.contentElement),n.contentElement.classList.remove(`tab-content`,`active-content`)),this.tabs.splice(t,1),this.renderTabs(),this.activeTabId===e){if(this.tabs.length>0){let e=Math.max(0,t-1);this.selectTab(this.tabs[e].id)}else this.activeTabId=null}}}selectTab(e){this.tabs.find(t=>t.id===e)&&(this.activeTabId=e,this.renderTabs(),setTimeout(()=>{let t=this.tabs.findIndex(t=>t.id===e);t>-1&&this.tabList.children[t]&&this.tabList.children[t].scrollIntoView({behavior:`smooth`,block:`nearest`,inline:`center`})},0),this.tabs.forEach(t=>{t.id===e?t.contentElement.classList.add(`active-content`):t.contentElement.classList.remove(`active-content`)}))}renderTabs(){this.tabList.innerHTML=``,this.tabs.forEach(e=>{let t=document.createElement(`div`);t.className=`tab-item`,e.id===this.activeTabId&&t.classList.add(`active`);let n=document.createElement(`span`);n.className=`tab-icon`,n.innerHTML=e.icon||``;let r=document.createElement(`span`);r.className=`tab-title`,r.textContent=e.title,t.appendChild(n),t.appendChild(r),t.title=e.title,t.addEventListener(`mousedown`,t=>this.handleTabMouseDown(t,e)),this.tabList.appendChild(t)})}handleTabMouseDown(e,t){if(e.stopPropagation(),this.tabs.length<=1)return;let n=e.clientX,r=e.clientY,i=!1,a=e=>{let a=e.clientX-n,o=e.clientY-r;!i&&(Math.abs(a)>10||Math.abs(o)>10)&&(i=!0,this.detachTab(t,e.clientX,e.clientY),s())},o=()=>{i||this.selectTab(t.id),s()},s=()=>{document.removeEventListener(`mousemove`,a),document.removeEventListener(`mouseup`,o)};document.addEventListener(`mousemove`,a),document.addEventListener(`mouseup`,o)}detachTab(e,t,n){this.removeTab(e.id);let r=`window_${e.id}`,i=z.createWindow(r,e.title,{x:t-150,y:n-20,width:`300px`,height:`auto`,onClose:()=>{this.addTab(e.id,e.title,e.contentElement,e.icon)}});i.x=t-150,i.y=n-20,i.snapState={x:`none`,y:`none`},i.element.style.transform=`translate3d(${i.x}px, ${i.y}px, 0)`,i.element.classList.add(`dockable-window`),i.element.dataset.tabId=e.id,i.element.dataset.tabTitle=e.title,i.element.dataset.tabIcon=e.icon||``,e.contentElement.classList.remove(`tab-content`,`active-content`),i.content.appendChild(e.contentElement),z.showWindow(r),z.bringToFront(r);let a=new MouseEvent(`mousedown`,{bubbles:!0,cancelable:!0,view:window,clientX:t,clientY:n});i.element.dispatchEvent(a)}setupDropZone(){document.addEventListener(`mouseup`,()=>{let e=document.querySelectorAll(`.dockable-window`),t=this.tabHeader.getBoundingClientRect();e.forEach(e=>{let n=e;if(n.style.display===`none`)return;let r=n.getBoundingClientRect();if(!(r.right<t.left||r.left>t.right||r.bottom<t.top||r.top>t.bottom)){let e=n.dataset.tabId,t=n.dataset.tabTitle,r=n.dataset.tabIcon,i=n.querySelector(`.window-content`)?.firstElementChild;e&&t&&i&&(this.addTab(e,t,i,r),z.hideWindow(n.id))}})})}onClose(){}toggle(){z.toggleWindow(this.id)}};function nb(e,t,n){let r=z.createWindow(`time-window`,`Time & Speed`,{x:20,y:window.innerHeight-280,width:`250px`,snap:{x:`left`,y:`bottom`},onClose:()=>{}});z.hideWindow(`time-window`);let i=r.content;i.classList.add(`time-window-content`);let a=document.createElement(`div`);a.className=`time-display`,a.textContent=t.date,i.appendChild(a),a.style.cursor=`pointer`,a.title=`Click to change date`,a.onclick=()=>{rb(n,t,f)};let o=document.createElement(`div`);o.className=`speedometer-container`,o.innerHTML=`
        <div class="gauge-arc"></div>
        <div class="gauge-needle"></div>
        <div class="digital-speed">0x</div>
        <div class="speedometer-interaction"></div>
    `,i.appendChild(o);let s=document.createElement(`div`);s.className=`control-buttons`,[{label:`<<`,action:`rewind`},{label:`<`,action:`reverse`},{label:`||`,action:`pause`},{label:`>`,action:`play`},{label:`>>`,action:`forward`}].forEach(e=>{let t=document.createElement(`div`);t.className=`control-btn`,t.textContent=e.label,t.dataset.action=e.action,t.onclick=()=>g(e.action),s.appendChild(t)}),i.appendChild(s);let c=o.querySelector(`.gauge-needle`),l=o.querySelector(`.digital-speed`),u=o.querySelector(`.speedometer-interaction`);function d(e){if(e===0)return`PAUSED`;let t=Math.abs(e);return t>=1e9?`${Math.round(t/1e9).toLocaleString()} b`:t>=1e6?`${Math.round(t/1e6).toLocaleString()} m`:t>=100?`${Math.round(t).toLocaleString()}x`:t>=10?`${t.toFixed(1)}x`:`${t.toFixed(2)}x`}function f(){let e=n.simulationSpeed,r=0;if(e!==0){let t=Math.sign(e);r=Math.max(0,Math.min(10,Math.log10(Math.abs(e))))/10*90*t}c.style.transform=`rotate(${r}deg)`,e===0?(l.textContent=`PAUSED`,l.style.color=`#ffaa88`):(l.textContent=d(e),l.style.color=`#aaccff`),s.querySelectorAll(`.control-btn`).forEach(t=>{t.classList.remove(`active`);let n=t.dataset.action;n===`pause`&&e===0&&t.classList.add(`active`),n===`play`&&e===1&&t.classList.add(`active`),n===`reverse`&&e===-1&&t.classList.add(`active`)}),a.textContent=`${t.date} ${t.time}`}t.updateSpeedometer=f,f();function p(e){if(e=Math.max(-90,Math.min(90,e)),Math.abs(e)<1)n.simulationSpeed=0,t.speedFactor=`0x`;else{let r=Math.sign(e)*10**(Math.abs(e)/90*10);n.simulationSpeed=r,t.speedFactor=d(r)}f()}function m(e){let t=u.getBoundingClientRect(),n=t.left+t.width/2,r=t.bottom,i=e.clientX-n,a=r-e.clientY;p(90-Math.atan2(a,i)*180/Math.PI)}let h=!1;u.addEventListener(`mousedown`,e=>{h=!0,m(e)}),window.addEventListener(`mousemove`,e=>{h&&m(e)}),window.addEventListener(`mouseup`,()=>{h=!1});function g(e){let r=n.simulationSpeed,i=r===0?0:Math.log10(Math.abs(r));switch(e){case`pause`:n.simulationSpeed=0;break;case`play`:n.simulationSpeed=1;break;case`reverse`:n.simulationSpeed=-1;break;case`forward`:if(r<0){let e=Math.floor(i)-1;n.simulationSpeed=e<0?1:-(10**e)}else n.simulationSpeed=r===0?1:10**Math.min(10,Math.floor(i)+1);break;case`rewind`:if(r>0){let e=Math.floor(i)-1;n.simulationSpeed=e<0?-1:10**e}else n.simulationSpeed=r===0?-1:-(10**Math.min(10,Math.floor(i)+1))}t.speedFactor=d(n.simulationSpeed),f()}return{dateCtrl:{updateDisplay:()=>{},domElement:{querySelector:()=>null}},timeCtrl:{updateDisplay:()=>{}},stardateCtrl:{updateDisplay:()=>{}},speedDisplay:{update:f}}}function rb(e,t,n){let r=document.querySelector(`.date-modal-overlay`);r||=(ib(e,t,n),document.querySelector(`.date-modal-overlay`));let i=r.querySelector(`input[type="datetime-local"]`);if(i){let t=new Date(e.date),n=t.getTimezoneOffset()*6e4;i.value=new Date(t.getTime()-n).toISOString().slice(0,16)}r.classList.add(`active`)}function ib(e,t,n){let r=document.createElement(`div`);r.className=`date-modal-overlay`;let i=document.createElement(`div`);i.className=`date-modal`;let a=document.createElement(`h3`);a.textContent=`Set Simulation Time`;let o=document.createElement(`input`);o.type=`datetime-local`;let s=document.createElement(`div`);s.className=`date-modal-buttons`;let c=document.createElement(`button`);c.className=`date-modal-btn`,c.textContent=`Cancel`,c.onclick=()=>{r.classList.remove(`active`)};let l=document.createElement(`button`);l.className=`date-modal-btn confirm`,l.textContent=`Set Time`,l.onclick=()=>{o.value&&(e.date=new Date(o.value),e.simulationSpeed=0,t.speedFactor=`PAUSED`,n(),r.classList.remove(`active`))},s.appendChild(c),s.appendChild(l),i.appendChild(a),i.appendChild(o),i.appendChild(s),r.appendChild(i),document.body.appendChild(r),r.addEventListener(`click`,e=>{e.target===r&&r.classList.remove(`active`)})}function ab(e,t,n,i,a,o,s,c,l,u,d,f,p,m,h,g){let _={speedExponent:0,date:``,time:``,stardate:``,speedFactor:`0x`,planetScaleDisplay:`${500 .toFixed(0)}x`,sunScaleDisplay:`${20 .toFixed(1)}x`,rotate:`Left Click + Drag`,pan:`Right Click + Drag`,zoom:`Scroll`,focusEnter:`Double Click Object`,focusExit:`Escape Key`,fullScreen:`F11`,scalePreset:`Artistic`,timeWindow:!1,objectInfo:!1,musicWindow:!1,dock:!0,visualWindow:!1,explorerWindow:!1,updateMiniOrrery:null,updateGaiaHud:null},v={setScalePreset:e=>{}},y=()=>{let e=z.getWindow(`explorer-window`),t=z.getWindow(`object-info`),n=z.getWindow(`time-window`),r=!!(n&&n.element.style.display!==`none`),i=r&&n?Math.min(n.y,n.element.getBoundingClientRect().top||n.y):window.innerHeight-78,a=r?Math.max(120,window.innerHeight-i+14):92;if(e&&!e.userMoved&&e.snapState.x===`left`&&e.snapState.y===`top`){let t=Math.max(240,Math.floor(window.innerHeight-20-a));e.element.style.maxHeight=`${t}px`}if(t&&!t.userMoved){if(e&&e.element.style.display!==`none`&&e&&e.x<340&&e.y<140){let n=e.element.offsetWidth||460,r=e.element.offsetHeight||480,i=t.element.offsetWidth||300,o=e.y+r+12,s=window.innerHeight-o-a;if(s>=190)z.setWindowPosition(`object-info`,20,o,`left`,`none`),t.element.style.maxHeight=`${Math.max(180,Math.floor(s))}px`;else{let r=Math.min(e.x+n+14,Math.max(20,window.innerWidth-i-360));z.setWindowPosition(`object-info`,r,20,`none`,`top`),t.element.style.maxHeight=`${Math.max(220,window.innerHeight-20-a)}px`}}else z.setWindowPosition(`object-info`,20,20,`left`,`top`),t.element.style.maxHeight=`${Math.max(220,window.innerHeight-20-a)}px`}},{dateCtrl:b,timeCtrl:x,stardateCtrl:S,speedDisplay:C}=nb(null,_,r),w=new tb(`visual-tools`,`Visual Tools`,{width:`320px`,height:`auto`,snap:{x:`right`,y:`top`},resizable:{minWidth:280,maxWidth:520,minHeight:240,corner:`bottom-left`},tabOrder:[`objects`,`earth`,`orbits`,`magnetic`,`guides`,`stars`,`asterisms`,`system`]}),T=(e,t,n,r)=>{let i=``,a=r;if(typeof n==`function`?(a=n,i=``):i=n,typeof a!=`function`)return;let o=document.createElement(`div`);o.style.width=`100%`,a(o),w.addTab(e,t,o,i)};T(`objects`,`Bodies`,ri.bodies,n=>hn(n,e,t)),T(`earth`,`Earth`,ri.earth,t=>ir(t,e)),T(`orbits`,`Orbits`,ri.orbits,t=>er(t,n,e,i)),T(`magnetic`,`Magnetism`,ri.magnetic,t=>sr(t,p,e,m)),T(`guides`,`Guides`,ri.guides,n=>ar(n,t,e,f)),T(`stars`,`Stars`,ri.stars,e=>_6(e,s,c)),T(`asterisms`,`Asterisms`,ri.asterisms,e=>ii(e,a,o,d,h)),T(`system`,`System`,ri.system,r=>{v=eb(r,_,e,t,m,n,i)});let E=new tb(`explorer-window`,`Explorer`,{width:`460px`,height:`460px`,snap:{x:`left`,y:`top`},resizable:{minWidth:340,maxWidth:740,minHeight:280,corner:`bottom-right`},tabOrder:[`find`,`missions`,`events`,`tours`]}),D=E.window.onClose;E.window.onClose=()=>{D?.(),y()};let O=(e,t,n,r)=>{let i=document.createElement(`div`);i.style.width=`100%`,i.style.height=`100%`,i.style.display=`flex`,i.style.flexDirection=`column`,i.style.minHeight=`0`,r(i),E.addTab(e,t,i,n)};O(`find`,`Find`,ri.find,n=>e6(n,e,t,s,l,u)),O(`missions`,`Missions`,ri.missions,e=>i6(e,r)),O(`events`,`Events`,ri.events,t=>u4(t,l,u,e,v.setScalePreset)),O(`tours`,`Tours`,ri.tours,e=>po(e));let k=`whiterabbit_radar_size`,ee=()=>Math.max(200,Math.min(540,window.innerHeight-140,window.innerWidth-60)),A=e=>Math.round(Math.max(200,Math.min(ee(),e))),j=320;try{let e=Number(window.localStorage.getItem(k));Number.isFinite(e)&&e>=200&&(j=A(e))}catch{}let M=z.createWindow(`radar-window`,`Radar`,{width:`${j}px`,height:`${j}px`,snap:{x:`right`,y:`bottom`}});M.content.style.padding=`0`,M.content.style.overflow=`hidden`,M.content.style.borderRadius=`12px`;let N=document.createElement(`div`);N.style.width=`100%`,N.style.height=`100%`,M.content.appendChild(N);let{update:te}=n6(N,e,u);_.updateMiniOrrery=te;let P=()=>{let e=z.getWindow(`visual-tools`),t=z.getWindow(`earth-atlas-window`),n=M.element.style.display!==`none`,r=M.element.offsetWidth||j,i=e=>{if(!e)return;let t=e.element.offsetWidth||320,i=M.x<e.x+t+12&&M.x+r>e.x-12,a;a=n&&i&&M.y>e.y+80?Math.max(160,Math.floor(M.y-e.y-14)):Math.max(220,Math.floor(window.innerHeight-e.y-84)),e.element.style.maxHeight=`${a}px`};if(e&&!e.userMoved&&e.snapState.x===`right`&&e.snapState.y===`top`){let t=e.element.offsetWidth||320,n=window.innerWidth-t-20;(e.x!==n||e.y!==54)&&z.setWindowPosition(`visual-tools`,n,54,`right`,`top`)}if(i(e),t&&!t.userMoved){let n=!!(e&&e.element.style.display!==`none`),r=t.element.offsetWidth||328;if(n&&e&&e.x>window.innerWidth*.5){let t=Math.max(20,e.x-r-14);z.setWindowPosition(`earth-atlas-window`,t,54,`none`,`top`)}else z.setWindowPosition(`earth-atlas-window`,window.innerWidth-r-20,54,`right`,`top`)}i(t)},ne=document.createElement(`div`);ne.className=`radar-resize-handle window-resize-handle`,ne.title=`Resize Radar (drag corner)`,M.element.appendChild(ne);let F=document.createElement(`div`);F.className=`radar-resize-badge`,F.textContent=`${j} × ${j}`,M.element.appendChild(F);let re=(e,t,n,r)=>{let i=A(e);j=i,M.element.style.width=`${i}px`,M.element.style.height=`${i}px`,F.textContent=`${i} × ${i}`,M.snapState.x===`right`?M.x=window.innerWidth-i-20:t!==void 0&&r!==void 0&&(M.x=Math.max(8,t+(r-i))),M.snapState.y===`bottom`?M.y=window.innerHeight-i-20:n!==void 0&&r!==void 0&&(M.y=Math.max(8,n+(r-i))),M.element.style.transform=`translate3d(${M.x}px, ${M.y}px, 0)`,P()};ne.addEventListener(`mousedown`,e=>{if(e.button!==0)return;e.preventDefault(),e.stopPropagation(),z.bringToFront(`radar-window`);let t=e.clientX,n=e.clientY,r=M.element.offsetWidth||j,i=M.x,a=M.y;M.element.classList.add(`is-resizing`),document.body.style.cursor=`nwse-resize`;let o=e=>{if(!(e.buttons&1)){s();return}let o=e.clientX-t,c=e.clientY-n,l=Math.round((-o-c)*.5);re(r+l,i,a,r)},s=()=>{document.removeEventListener(`mousemove`,o),document.removeEventListener(`mouseup`,s),window.removeEventListener(`blur`,s),M.element.classList.remove(`is-resizing`),document.body.style.cursor=`default`;try{window.localStorage.setItem(k,String(j))}catch{}};document.addEventListener(`mousemove`,o),document.addEventListener(`mouseup`,s),window.addEventListener(`blur`,s)}),ne.addEventListener(`dblclick`,e=>{e.stopPropagation(),re(320);try{window.localStorage.setItem(k,String(j))}catch{}}),window.addEventListener(`resize`,()=>{let e=A(j);e===j?P():re(e)}),z.hideWindow(`radar-window`),P(),$.addItem(`explorer`,fi.explorer,`Explorer & Finder`,()=>{E.toggle(),y()}),$.addItem(`radar`,fi.radar,`Radar (Mini-Orrery)`,()=>{z.toggleWindow(`radar-window`)}),$.addItem(`objects`,fi.objects,`Object Info`,()=>{z.toggleWindow(`object-info`),y()}),$.addSeparator(),$.addItem(`time`,fi.time,`Time & Speed`,()=>{z.toggleWindow(`time-window`)}),$.addItem(`visuals`,fi.visuals,`Visual Tools`,()=>{w.toggle()}),$.addItem(`navigation`,fi.navigation,`Navigation Panel`,()=>{let e=fa();$.setActive(`navigation`,e)}),$.setActive(`navigation`,pa()),window.addEventListener(no,()=>{$.setActive(`navigation`,pa())}),$.addSeparator();let ie=()=>{da(`orbit`),me()&&gt(u,!0),dm()?.clear(),u.resetMomentum?.(),u._virtualCamera&&(u._virtualCamera.up.set(0,1,0),u._virtualCamera instanceof hc&&(u._virtualCamera.zoom=1,u._virtualCamera.updateProjectionMatrix())),u.setVirtualTarget(new V(0,0,0)),u.setVirtualPosition(new V(0,200,400)),u.update()};$.addItem(`home`,fi.home,`Reset View`,ie,`Home`),$.addItem(`music`,fi.music,`Music`,()=>{z.toggleWindow(`music-window`)}),$.addItem(`vr`,fi.vr,`VR Mode`,()=>{window.dispatchEvent(new CustomEvent(`toggle-vr-mode`))}),window.addEventListener(`keydown`,e=>{if(e.key!==`Home`)return;let t=e.target?.tagName;t!==`INPUT`&&t!==`TEXTAREA`&&t!==`SELECT`&&(e.preventDefault(),ie())}),$.addItem(`fullscreen`,fi.fullscreen,`Full Screen`,()=>{let e=document,t=document.documentElement,n=e;!n.fullscreenElement&&!n.webkitFullscreenElement?t.requestFullscreen?t.requestFullscreen():t.webkitRequestFullscreen&&t.webkitRequestFullscreen():n.exitFullscreen?n.exitFullscreen():n.webkitExitFullscreen&&n.webkitExitFullscreen()},`F11`);let ae={"object-info":`objects`,"time-window":`time`,"music-window":`music`,"explorer-window":`explorer`,"radar-window":`radar`,"visual-tools":`visuals`},I=()=>{for(let[e,t]of Object.entries(ae)){let n=z.getWindow(e),r=!!(n&&n.element.style.display!==`none`);$.setActive(t,r)}};return I(),window.addEventListener(fe,e=>{let t=e.detail;t?.id&&ae[t.id]&&$.setActive(ae[t.id],!!t.visible),(t?.id===`radar-window`||t?.id===`visual-tools`||t?.id===`earth-atlas-window`)&&requestAnimationFrame(()=>P()),(t?.id===`explorer-window`||t?.id===`object-info`||t?.id===`time-window`)&&requestAnimationFrame(()=>y())}),window.addEventListener(en,()=>{requestAnimationFrame(()=>{P(),y()})}),window.addEventListener(an,()=>{re(320),requestAnimationFrame(()=>{P(),y()})}),window.addEventListener(`whiterabbit:restore-ui-windows`,e=>{let t=e.detail?.wins;if(!Array.isArray(t))return;let n=new Set(t);for(let e of[`object-info`,`time-window`,`visual-tools`,`explorer-window`,`radar-window`])n.has(e)?z.showWindow(e):z.hideWindow(e);I(),requestAnimationFrame(()=>P())}),document.addEventListener(`fullscreenchange`,()=>{let e=document;$.setActive(`fullscreen`,!!(document.fullscreenElement||e.webkitFullscreenElement))}),u6(),l6({renderer:c,ambientLight:g,starsRef:s}),_2({planets:e,sun:t,camera:l,controls:u,syncTopLeftWindows:y}),_.updateGaiaHud=a4({renderer:c,camera:l,controls:u,sun:t}).update,a2({onResetHome:ie}),{uiState:_,dateCtrl:b,timeCtrl:x,stardateCtrl:S,speedDisplay:C}}var ob,sb=NaN,cb=NaN,lb=``,ub=``,db=``,fb=0;function pb(e,t){let n=r.date.getTime(),i=performance.now(),a=n!==sb,o=r.simulationSpeed!==cb;if((a||o)&&(o||i-fb>=66)){if(fb=i,sb=n,a){let i=r.date.getFullYear(),a=`${i}-${String(r.date.getMonth()+1).padStart(2,`0`)}-${String(r.date.getDate()).padStart(2,`0`)}`,o=r.date.toLocaleTimeString(),s=(i+Math.floor((n-Date.UTC(i,0,0))/864e5)/365).toFixed(2),c=!1;a!==lb&&(lb=a,e.date=a,c=!0,ob===void 0&&(ob=t.dateCtrl.domElement?.querySelector(`input`)??null),ob&&ob.value!==a&&(ob.value=a),t.dateCtrl.updateDisplay()),o!==ub&&(ub=o,e.time=o,c=!0,t.timeCtrl.updateDisplay()),c&&typeof e.updateSpeedometer==`function`&&e.updateSpeedometer(),s!==db&&(db=s,e.stardate=s,t.stardateCtrl.updateDisplay())}o&&(cb=r.simulationSpeed,e.speedFactor=r.simulationSpeed===0?`0x`:`${Math.round(r.simulationSpeed).toLocaleString()}x`,t.speedDisplay&&t.speedDisplay.update())}let s=z.getWindow(`time-window`);s&&(e.timeWindow=s.element.style.display!==`none`);let c=z.getWindow(`object-info`);c&&(e.objectInfo=c.element.style.display!==`none`);let l=z.getWindow(`music-window`);l&&(e.musicWindow=l.element.style.display!==`none`,e.musicWindow&&l.update&&l.update());let u=z.getWindow(`visual-tools`);u&&(e.visualWindow=u.element.style.display!==`none`),$.dock&&(e.dock=$.dock.style.display!==`none`);let d=z.getWindow(`explorer-window`);d&&(e.explorerWindow=d.element.style.display!==`none`,e.explorerWindow&&a6(r));let f=e.updateGaiaHud;typeof f==`function`&&f();let p=z.getWindow(`radar-window`);p&&p.element.style.display!==`none`&&typeof e.updateMiniOrrery==`function`&&e.updateMiniOrrery()}var mb=`
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
  }
`,hb=`
  uniform sampler2D uMap;
  uniform float uBrightness;
  uniform float uDistanceFade;
  varying vec3 vDir;

  const float PI = 3.141592653589793;
  const float TWO_PI = 6.283185307179586;

  void main() {
    vec3 d = normalize(vDir);

    // Un-swizzle White Rabbit scene coordinates (Y=North, X=Vernal, Z=-RA6h) -> Equatorial J2000 (x, y, z)
    vec3 eq = vec3(d.x, -d.z, d.y);

    // Exact IAU J2000 Equatorial -> Galactic orthonormal 3x3 matrix (Hipparcos / IAU standard):
    // Row 0 -> Galactic Center (l=0, b=0)
    // Row 1 -> Galactic l=90, b=0
    // Row 2 -> North Galactic Pole (b=+90)
    vec3 gal = vec3(
      dot(eq, vec3(-0.0548755604, -0.8734370902, -0.4838350155)),
      dot(eq, vec3( 0.4941094279, -0.4448296300,  0.7469822445)),
      dot(eq, vec3(-0.8676661490, -0.1980763734,  0.4559837762))
    );

    float l = atan(gal.y, gal.x); // [-PI, PI]
    float b = asin(clamp(gal.z, -1.0, 1.0)); // [-PI/2, PI/2]

    // ESO 0932a equirectangular convention:
    // Center u=0.5 is Galactic Center (l=0), increasing l goes left (East on sky), v=1.0 is North Galactic Pole
    float u = fract(0.5 - l / TWO_PI);
    float v = clamp(0.5 + b / PI, 0.001, 0.999);

    // Wrap-safe derivatives prevent 1px mipmap seam at Galactic anticenter (u=0/1 boundary)
    float uAlt = fract(u + 0.5);
    vec2 ddxA = dFdx(vec2(u, v));
    vec2 ddyA = dFdy(vec2(u, v));
    vec2 ddxB = dFdx(vec2(uAlt, v));
    vec2 ddyB = dFdy(vec2(uAlt, v));
    vec2 ddx = abs(ddxA.x) < abs(ddxB.x) ? ddxA : ddxB;
    vec2 ddy = abs(ddyA.x) < abs(ddyB.x) ? ddyA : ddyB;

    vec3 tex = textureGrad(uMap, vec2(u, v), ddx, ddy).rgb;

    // Gentle contrast lift keeps deep inter-arm sky velvet black while revealing dust lanes & Magellanic Clouds
    vec3 shaped = pow(max(tex - vec3(0.015), vec3(0.0)), vec3(1.25));
    vec3 col = shaped * uBrightness * uDistanceFade * 0.95;

    gl_FragColor = vec4(col, 1.0);
  }
`;function gb(e){let t=new K(1e9,48,32),n={uMap:{value:null},uBrightness:{value:r.milkyWayBrightness},uDistanceFade:{value:1}},i=new G({uniforms:n,vertexShader:mb,fragmentShader:hb,side:1,depthWrite:!1,depthTest:!1,transparent:!0,blending:2}),a=new W(t,i);a.name=`MilkyWayBackdrop`,a.renderOrder=-10,a.frustumCulled=!1,a.visible=!1,e.add(a);let o=!1,s=1,c=()=>{a.visible=o&&r.showMilkyWay&&r.milkyWayBrightness>.001&&s>.001};return new ic().load(`/assets/textures/milky_way_4k.webp`,e=>{e.wrapS=ll,e.wrapT=hl,e.minFilter=tu,e.magFilter=il,e.colorSpace=nu,e.needsUpdate=!0,n.uMap.value=e,o=!0,c(),I.log(`Milky Way 4K Galactic backdrop loaded`)},void 0,e=>{I.warn(`Failed to load Milky Way backdrop texture:`,e)}),{mesh:a,setVisible(e){r.showMilkyWay=e,c()},setBrightness(e){r.milkyWayBrightness=e,n.uBrightness.value=e,c()},setDistanceFade(e){s=Math.max(0,Math.min(1,e)),n.uDistanceFade.value=s,c()}}}var _b=Math.PI/180,e8=180/Math.PI;function t8(e){if(e.byteLength<16)throw Error(`WRST-SKY buffer too small (${e.byteLength} bytes)`);let t=new DataView(e),n=t.getUint32(0,!0);if(n!==0x594b5357)throw Error(`Invalid WRST-SKY magic: 0x${n.toString(16)}`);let r=t.getUint16(4,!0),i=t.getUint16(6,!0),a=t.getUint32(8,!0),o=t.getUint32(12,!0);if(r!==1||i!==12)throw Error(`Unsupported WRST-SKY version=${r} stride=${i}`);let s=Math.floor((e.byteLength-16)/12),c=Math.min(a,s),l=new Float32Array(c),u=new Float32Array(c),d=new Float32Array(c),f=new Float32Array(c),p=16;for(let e=0;e<c;e++){l[e]=t.getFloat32(p,!0),u[e]=t.getFloat32(p+4,!0),d[e]=t.getInt16(p+8,!0)*.001;let n=t.getInt16(p+10,!0);f[e]=n===-32768?NaN:n*.001,p+=12}return{version:r,count:c,flags:o,ras:l,decs:u,mags:d,cis:f}}function n8(e){return e>=0?.5*Math.sqrt(Math.max(0,1+3*e)):1-.5*Math.sqrt(Math.max(0,1-3*e))}function r8(e){return e>=.5?(4*e*e-1)/3:(1-4*(1-e)*(1-e))/3}function i8(e,t,n){let r=0,i=0,a=0;switch(e){case 0:r=1,i=t,a=n;break;case 1:r=-t,i=1,a=n;break;case 2:r=-t,i=-n,a=1;break;case 3:r=-1,i=-n,a=-t;break;case 4:r=n,i=-1,a=-t;break;default:r=n,i=t,a=-1}let o=1/Math.hypot(r,i,a);return[r*o,i*o,a*o]}function a8(e,t,n,r){let i=Math.abs(e),a=Math.abs(t),o=Math.abs(n),s=0,c=0,l=0;i>=a&&i>=o?e>=0?(s=0,c=t/e,l=n/e):(s=3,c=n/e,l=t/e):a>=o?t>=0?(s=1,c=-e/t,l=n/t):(s=4,c=n/t,l=-e/t):n>=0?(s=2,c=-e/n,l=-t/n):(s=5,c=-t/n,l=-e/n);let u=1<<r,d=Math.max(0,Math.min(u-1,Math.floor(n8(c)*u))),f=Math.max(0,Math.min(u-1,Math.floor(n8(l)*u)));return{face:s,z:r,x:d,y:f}}function o8(e,t,n,r){let i=1<<t,[a,o,s]=i8(e,r8((n+.5)/i),r8((r+.5)/i)),c=Math.atan2(o,a)*e8;c<0&&(c+=360);let l=Math.asin(Math.max(-1,Math.min(1,s)))*e8,u=0;for(let t of[0,1])for(let c of[0,1]){let[l,d,f]=i8(e,r8((n+t)/i),r8((r+c)/i)),p=Math.max(-1,Math.min(1,a*l+o*d+s*f)),m=Math.acos(p)*e8;m>u&&(u=m)}return{cx:a,cy:o,cz:s,raDeg:c,decDeg:l,radiusDeg:u}}function s8(e){return`z${e.z}_f${e.face}_x${e.x}_y${e.y}`}function c8(e,t,n,r,i,a=16){let o=new Map,s=Math.abs(n)<.9?0:1,c=+(Math.abs(n)<.9),l=0*n-c*t,u=c*e-s*n,d=s*t-0*e,f=Math.hypot(l,u,d)||1;l/=f,u/=f,d/=f;let p=t*d-n*u,m=n*l-e*d,h=e*u-t*l,g=i=>{let a=s8(i);if(o.has(a))return;let s=o8(i.face,i.z,i.x,i.y),c=Math.max(-1,Math.min(1,e*s.cx+t*s.cy+n*s.cz)),l=Math.acos(c)*e8;l<=r+s.radiusDeg*1.08&&o.set(a,{...i,angDistDeg:l})},_=a8(e,t,n,i);g(_);let v=1<<i;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let n=_.x+e,r=_.y+t;n>=0&&n<v&&r>=0&&r<v&&g({face:_.face,z:i,x:n,y:r})}let y=[r*.55,r*1.05];for(let r of y){let a=Math.min(Math.PI*.48,r*_b),o=Math.cos(a),s=Math.sin(a);for(let r=0;r<12;r++){let a=r*Math.PI*2/12,c=Math.cos(a),f=Math.sin(a);g(a8(e*o+(l*c+p*f)*s,t*o+(u*c+m*f)*s,n*o+(d*c+h*f)*s,i))}}return[...o.values()].sort((e,t)=>e.angDistDeg-t.angDistDeg).slice(0,a)}function l8(e,t,n){let r=1,i=1;if(e<=11){r=e<=2?1:Math.max(.22,1-(e-2)*.085);let t=-.921*e;i=t<-6?Math.max(1.25,1.8+(t+6)*.08):Math.min(12,1.8+(t+6)**1.35*.35)}else if(e<=15.2){let t=(e-11)/4.2;r=.42-t*.24,i=1.75-t*.55}else{let t=Math.min(1,(e-15.2)/4.8);r=.24-t*.13,i=1.25-t*.35}let[a,o,s]=pd(t);return n[0]=a*r,n[1]=o*r,n[2]=s*r,i}function u8(e,t){let n=e.length,r=t+1e-4;if(n===0||e[0]>r)return 0;if(e[n-1]<=r)return n;let i=0,a=n-1,o=0;for(;i<=a;){let t=i+a>>1;e[t]<=r?(o=t+1,i=t+1):a=t-1}return o}var d8=2,f8=18,p8=3,m8=3.261563777,h8=class{name=`starOctreeStreamer`;group;starsRef;sharedMaterial=null;exposureBoostUniform={value:1.55};indexManifest=null;indexFetchPromise=null;indexFailedUntilMs=0;loadedCells=new Map;inFlight=new Map;failedUntil=new Map;frameCounter=0;lastCamDistLy=0;lastStarsVisible=0;lastNearestCluster=null;tempCamLocal=new V;tempInvEuler=new uc;constructor(e,t){this.starsRef=t,this.group=new H,this.group.name=`GaiaDr4OctreeGroup`,this.group.renderOrder=-1,this.group.visible=!1,e.add(this.group)}ensureMaterial(){if(this.sharedMaterial)return this.sharedMaterial;let e=this.starsRef.value?.userData?.manager;return e?.createLinkedStarMaterial?(this.sharedMaterial=e.createLinkedStarMaterial({exposureBoostUniform:this.exposureBoostUniform}),this.sharedMaterial):null}ensureIndexLoaded(){this.indexManifest||this.indexFetchPromise||performance.now()<this.indexFailedUntilMs||(this.indexFetchPromise=fetch(ue()).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);return e.json()}).then(e=>{this.indexManifest=e,I.log(`[GaiaDR4 Octree] Loaded octree_index.json (${e.cells.length} 3D cells, ${e.totalStars.toLocaleString()} stars)`)}).catch(e=>{this.indexFailedUntilMs=performance.now()+2e4,I.warn(`[GaiaDR4 Octree] octree_index.json unavailable:`,e)}).finally(()=>{this.indexFetchPromise=null}))}update(e){this.frameCounter++;let t=r.enableDr4Octree!==!1,n=e.virtualCamPos;if(!t||!n){this.group.visible&&(this.group.visible=!1,this.lastStarsVisible=0,this.lastNearestCluster=null,this.notifyChanged());return}let i=n.length()/A,a=i*m8;if(this.lastCamDistLy=a,a<=d8){this.group.visible&&(this.group.visible=!1,this.lastStarsVisible=0,this.lastNearestCluster=null,this.notifyChanged());return}if(!this.ensureMaterial())return;e.universeRotation?(this.group.rotation.copy(e.universeRotation),this.tempInvEuler.set(-e.universeRotation.x,-e.universeRotation.y,-e.universeRotation.z,`ZYX`),this.tempCamLocal.copy(n).applyEuler(this.tempInvEuler)):(this.group.rotation.set(0,0,0),this.tempCamLocal.copy(n)),this.group.visible=!0;let o=this.tempCamLocal.x,s=this.tempCamLocal.y,c=this.tempCamLocal.z,l=o/A,u=-c/A,d=s/A;for(let e of this.loadedCells.values())e.points.visible&&e.points.position.set(e.centerSceneX-o,e.centerSceneY-s,e.centerSceneZ-c);if(this.frameCounter%12==0){if(this.ensureIndexLoaded(),!this.indexManifest)return;let e=[],t=null,n=1/0;for(let r of this.indexManifest.cells){if(r.kind===`neighborhood`&&i>235)continue;let a=r.centerPc[0]-l,o=r.centerPc[1]-u,s=r.centerPc[2]-d,c=Math.hypot(a,o,s);r.kind===`cluster`&&c<n&&c<=r.activateDistPc+r.radiusPc&&(n=c,t=r.name),c<=(r.kind===`neighborhood`?195:r.activateDistPc)+r.radiusPc&&e.push({meta:r,distPc:c})}e.sort((e,t)=>e.distPc-t.distPc),this.lastNearestCluster=t;let r=new Set,a=Math.min(e.length,f8);for(let t=0;t<a;t++){let n=e[t].meta;r.add(n.id);let i=this.loadedCells.get(n.id);i?(i.lastUsedFrame=this.frameCounter,i.points.visible=!0,i.points.position.set(i.centerSceneX-o,i.centerSceneY-s,i.centerSceneZ-c)):this.inFlight.size<p8&&!this.inFlight.has(n.id)&&(this.failedUntil.get(n.id)??0)<performance.now()&&this.fetchCell(n,o,s,c)}let f=0;for(let[e,t]of this.loadedCells.entries())r.has(e)?f+=t.starCount:t.points.visible=!1;this.evictLru(),f!==this.lastStarsVisible&&(this.lastStarsVisible=f,this.notifyChanged())}}fetchCell(e,t,n,r){let i=new AbortController;this.inFlight.set(e.id,i),this.notifyChanged(),fetch(tt(e.file),{signal:i.signal}).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);return e.arrayBuffer()}).then(a=>{if(i.signal.aborted)return;let o=this.ensureMaterial();if(!o)return;let s=ud(a),c=s.count,l=new Float32Array(c*3),u=new Float32Array(c*3),d=new Float32Array(c),f=[1,1,1];for(let t=0;t<c;t++){let n=t*3,r=s.rawXYZ[n],i=s.rawXYZ[n+1],a=s.rawXYZ[n+2];l[n]=r*A,l[n+1]=a*A,l[n+2]=-i*A;let o=e.kind===`cluster`?Math.max(2.5,s.mags[t]-4.2):Math.max(3.5,s.mags[t]-2.6);d[t]=l8(o,s.cis[t],f),u[n]=f[0],u[n+1]=f[1],u[n+2]=f[2]}let p=new Y;p.setAttribute(`position`,new nc(l,3)),p.setAttribute(`color`,new nc(u,3)),p.setAttribute(`starSize`,new nc(d,1)),p.setAttribute(`starMag`,new nc(s.mags,1));let m=new dl(p,o);m.name=`GaiaOctreeCell_${e.id}`,m.frustumCulled=!1;let h=e.centerPc[0]*A,g=e.centerPc[2]*A,_=-e.centerPc[1]*A;m.position.set(h-t,g-n,_-r),this.group.add(m),this.loadedCells.set(e.id,{meta:e,points:m,centerSceneX:h,centerSceneY:g,centerSceneZ:_,starCount:c,lastUsedFrame:this.frameCounter}),this.evictLru(),this.recomputeVisible()}).catch(t=>{t?.name!==`AbortError`&&(this.failedUntil.set(e.id,performance.now()+2e4),I.warn(`[GaiaDR4 Octree] Failed to load cell ${e.id}:`,t))}).finally(()=>{this.inFlight.delete(e.id),this.notifyChanged()})}evictLru(){for(;this.loadedCells.size>f8;){let e=null,t=1/0;for(let[n,r]of this.loadedCells.entries())r.lastUsedFrame<t&&(t=r.lastUsedFrame,e=n);if(!e)break;let n=this.loadedCells.get(e);n&&(this.group.remove(n.points),n.points.geometry.dispose()),this.loadedCells.delete(e)}}recomputeVisible(){let e=0;for(let t of this.loadedCells.values())t.points.visible&&(e+=t.starCount);this.lastStarsVisible=e,this.notifyChanged()}notifyChanged(){typeof window<`u`&&window.dispatchEvent(new CustomEvent(ip))}getClusters(){return this.indexManifest?this.indexManifest.cells.filter(e=>e.kind===`cluster`):[]}getTelemetry(){return{enabled:r.enableDr4Octree!==!1,active:this.group.visible,indexLoaded:this.indexManifest!==null,camDistLy:Number(this.lastCamDistLy.toFixed(2)),cellsLoaded:this.loadedCells.size,loadingCount:this.inFlight.size,starsVisible:this.lastStarsVisible,nearestCluster:this.lastNearestCluster}}dispose(){for(let e of this.inFlight.values())e.abort();this.inFlight.clear();for(let e of this.loadedCells.values())this.group.remove(e.points),e.points.geometry.dispose();this.loadedCells.clear(),this.sharedMaterial?.dispose(),this.sharedMaterial=null,this.group.parent?.remove(this.group)}},g8=4.5,_8=10,ex=8,tx=3,nx=2,rx=260,ix=class{name=`starSkyTileStreamer`;group;starsRef;sharedMaterial=null;exposureBoostUniform={value:1};telescopeMagGainUniform={value:0};indexManifest=null;indexFetchPromise=null;indexFailedUntilMs=0;prepackedCache=new Map;liveCache=new Map;inFlightPrepacked=new Map;inFlightLive=new Map;failedKeysUntil=new Map;frameCounter=0;lastCamDirWorld=new V(0,0,-1);lastLivePanMs=0;lastFovDeg=60;lastEffectiveMag=6;lastStarsVisible=0;lastMaxMagVisible=0;tempDirWorld=new V;tempDirLocal=new V;tempInvEuler=new uc;constructor(e,t){this.starsRef=t,this.group=new H,this.group.name=`GaiaDr4SkyTilesGroup`,this.group.renderOrder=-1,this.group.visible=!1,e.add(this.group)}ensureMaterial(){if(this.sharedMaterial)return this.sharedMaterial;let e=this.starsRef.value?.userData?.manager;return e?.createLinkedStarMaterial?(this.sharedMaterial=e.createLinkedStarMaterial({exposureBoostUniform:this.exposureBoostUniform,telescopeMagGainUniform:this.telescopeMagGainUniform}),this.sharedMaterial):null}ensureIndexLoaded(){this.indexManifest||this.indexFetchPromise||performance.now()<this.indexFailedUntilMs||(this.indexFetchPromise=fetch(tn()).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);return e.json()}).then(e=>{for(let t of e.tiles){let e=o8(t.f,t.z,t.x,t.y);t.cx=e.cx,t.cy=e.cy,t.cz=e.cz,t.radiusDeg=e.radiusDeg}this.indexManifest=e,I.log(`[GaiaDR4 Sky] Loaded sky_index.json (${e.tileCount} tiles, ${e.totalStars.toLocaleString()} stars, V=${e.minMag}..${e.maxMag})`)}).catch(e=>{this.indexFailedUntilMs=performance.now()+2e4,I.warn(`[GaiaDR4 Sky] sky_index.json unavailable (live cone still works):`,e)}).finally(()=>{this.indexFetchPromise=null}))}update(e){this.frameCounter++;let t=r.enableDr4SkyStreaming!==!1,n=e.camera,i=typeof n.fov==`number`&&Number.isFinite(n.fov)?n.fov:60;if(this.lastFovDeg=i,!t||i>26){this.group.visible&&(this.group.visible=!1,this.lastStarsVisible=0,this.lastMaxMagVisible=0,this.abortAllInFlight(),this.notifyChanged());return}if(!this.ensureMaterial())return;this.group.visible=!0;let a=Math.max(1,26/Math.max(.15,i)),o=Math.min(7.8,3.6*Math.log10(a)+1.6),s=Math.min(20,Math.max(r.magnitudeLimit,12.6)+o);this.lastEffectiveMag=s,this.telescopeMagGainUniform.value=o,this.exposureBoostUniform.value=Math.min(4.8,1.15+Math.max(0,(25-i)/24)*3.2),n.getWorldDirection(this.tempDirWorld);let c=this.tempDirWorld.dot(this.lastCamDirWorld),l=performance.now();c<.99985&&(this.lastCamDirWorld.copy(this.tempDirWorld),this.lastLivePanMs=l),this.tempDirLocal.copy(this.tempDirWorld),e.universeRotation&&(this.tempInvEuler.set(-e.universeRotation.x,-e.universeRotation.y,-e.universeRotation.z,`ZYX`),this.tempDirLocal.applyEuler(this.tempInvEuler)),this.tempDirLocal.normalize();let u=this.tempDirLocal.x,d=-this.tempDirLocal.z,f=this.tempDirLocal.y;if(this.frameCounter%8==0){let e=Math.max(.6,i*.78);if(this.ensureIndexLoaded(),this.indexManifest&&this.updatePrepackedTiles(u,d,f,e,s),r.enableDr4LiveCone!==!1&&i<=g8){let t=l-this.lastLivePanMs>=rx;this.updateLiveConeTiles(u,d,f,i,e,s,t)}else for(let e of this.liveCache.values())e.points.visible=!1;this.recomputeVisibleTotals()}}updatePrepackedTiles(e,t,n,r,i){let a=this.indexManifest;if(!a)return;let o=[];for(let i=0;i<a.tiles.length;i++){let s=a.tiles[i],c=Math.max(-1,Math.min(1,e*(s.cx??0)+t*(s.cy??0)+n*(s.cz??0))),l=Math.acos(c)*180/Math.PI;l<=r+(s.radiusDeg??18)*1.05&&o.push({tile:s,angDeg:l})}o.sort((e,t)=>e.angDeg-t.angDeg);let s=new Set,c=Math.min(o.length,6);for(let e=0;e<c;e++){let t=o[e].tile,n=t.file;s.add(n);let r=this.prepackedCache.get(n);if(r){r.lastUsedFrame=this.frameCounter,r.points.visible=!0;let e=u8(r.mags,i);r.visibleCount=e,r.points.geometry.setDrawRange(0,e)}else this.inFlightPrepacked.size<tx&&!this.inFlightPrepacked.has(n)&&(this.failedKeysUntil.get(n)??0)<performance.now()&&this.fetchSkyTile(n,on(t.file),!1,i)}for(let[e,t]of this.prepackedCache.entries())s.has(e)||(t.points.visible=!1,t.visibleCount=0);this.evictLru(this.prepackedCache,_8)}updateLiveConeTiles(e,t,n,r,i,a,o){let s=r<=1.8?7:6,c=this.indexManifest?Math.max(12.8,this.indexManifest.maxMag):12.8,l=c8(e,t,n,Math.min(i,2.6),s,4),u=new Set;for(let e of l){let t=`live_${s8(e)}_m${Math.round(c*10)}_200`;u.add(t);let n=this.liveCache.get(t);if(n){n.lastUsedFrame=this.frameCounter,n.points.visible=!0;let e=u8(n.mags,a);n.visibleCount=e,n.points.geometry.setDrawRange(0,e)}else if(o&&this.inFlightLive.size<nx&&!this.inFlightLive.has(t)&&(this.failedKeysUntil.get(t)??0)<performance.now()){let n=pe(e.face,e.z,e.x,e.y,c,20);this.fetchSkyTile(t,n,!0,a)}}for(let[e,t]of this.liveCache.entries())u.has(e)||(t.points.visible=!1,t.visibleCount=0);this.evictLru(this.liveCache,ex)}fetchSkyTile(e,t,n,r){let i=n?this.inFlightLive:this.inFlightPrepacked,a=new AbortController;i.set(e,a),this.notifyChanged(),fetch(t,{signal:a.signal}).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);return e.arrayBuffer()}).then(t=>{if(a.signal.aborted)return;let i=this.ensureMaterial();if(!i)return;let o=t8(t),s=o.count,c=new Float32Array(s*3),l=new Float32Array(s*3),u=new Float32Array(s),d=[1,1,1];for(let e=0;e<s;e++){let t=e*3,[n,r,i]=fv(o.ras[e],o.decs[e]);c[t]=n*dv,c[t+1]=r*dv,c[t+2]=i*dv,u[e]=l8(o.mags[e],o.cis[e],d),l[t]=d[0],l[t+1]=d[1],l[t+2]=d[2]}let f=new Y;f.setAttribute(`position`,new nc(c,3)),f.setAttribute(`color`,new nc(l,3)),f.setAttribute(`starSize`,new nc(u,1)),f.setAttribute(`starMag`,new nc(o.mags,1));let p=u8(o.mags,r);f.setDrawRange(0,p);let m=new dl(f,i);m.name=`GaiaSkyTile_${e}`,m.frustumCulled=!1,this.group.add(m);let h=n?this.liveCache:this.prepackedCache;h.set(e,{key:e,isLive:n,points:m,mags:o.mags,starCount:s,visibleCount:p,lastUsedFrame:this.frameCounter,maxMag:s>0?o.mags[s-1]:0}),this.evictLru(h,n?ex:_8),this.recomputeVisibleTotals()}).catch(t=>{t?.name!==`AbortError`&&(this.failedKeysUntil.set(e,performance.now()+15e3),I.warn(`[GaiaDR4 Sky] Failed to load tile ${e}:`,t))}).finally(()=>{i.delete(e),this.notifyChanged()})}evictLru(e,t){for(;e.size>t;){let t=null,n=1/0;for(let[r,i]of e.entries())i.lastUsedFrame<n&&(n=i.lastUsedFrame,t=r);if(!t)break;let r=e.get(t);r&&(this.group.remove(r.points),r.points.geometry.dispose()),e.delete(t)}}abortAllInFlight(){for(let e of this.inFlightPrepacked.values())e.abort();for(let e of this.inFlightLive.values())e.abort();this.inFlightPrepacked.clear(),this.inFlightLive.clear()}recomputeVisibleTotals(){let e=0,t=0;for(let n of this.prepackedCache.values())if(n.points.visible&&n.visibleCount>0){e+=n.visibleCount;let r=n.mags[Math.min(n.visibleCount-1,n.mags.length-1)]??0;r>t&&(t=r)}for(let n of this.liveCache.values())if(n.points.visible&&n.visibleCount>0){e+=n.visibleCount;let r=n.mags[Math.min(n.visibleCount-1,n.mags.length-1)]??0;r>t&&(t=r)}(e!==this.lastStarsVisible||Math.abs(t-this.lastMaxMagVisible)>.1)&&(this.lastStarsVisible=e,this.lastMaxMagVisible=t,this.notifyChanged())}notifyChanged(){typeof window<`u`&&window.dispatchEvent(new CustomEvent(ip))}getTelemetry(){return{enabled:r.enableDr4SkyStreaming!==!1,liveConeEnabled:r.enableDr4LiveCone!==!1,active:this.group.visible,fovDeg:Number(this.lastFovDeg.toFixed(2)),effectiveMagLimit:Number(this.lastEffectiveMag.toFixed(2)),indexLoaded:this.indexManifest!==null,prepackedTilesLoaded:this.prepackedCache.size,liveTilesLoaded:this.liveCache.size,loadingCount:this.inFlightPrepacked.size+this.inFlightLive.size,starsVisible:this.lastStarsVisible,maxMagVisible:Number(this.lastMaxMagVisible.toFixed(2))}}dispose(){this.abortAllInFlight();for(let e of this.prepackedCache.values())this.group.remove(e.points),e.points.geometry.dispose();for(let e of this.liveCache.values())this.group.remove(e.points),e.points.geometry.dispose();this.prepackedCache.clear(),this.liveCache.clear(),this.sharedMaterial?.dispose(),this.sharedMaterial=null,this.group.parent?.remove(this.group)}},ax={Earth:[{name:`Moon`,body:`Moon`,category:`largest`,radius:.27,diameter:3474.8,color:8947848,type:`real`,period:27.3,texture:`/assets/textures/moon.jpg`,tidallyLocked:!0,axialTilt:6.7,mass:7342e19,gravity:1.62,meanTemp:220,discoveryYear:`Prehistoric`,discoveredBy:`Unknown`}],Jupiter:[{name:`Io`,category:`largest`,radius:.28,diameter:3643.2,color:0xffff00,type:`jovian`,moonIndex:0,period:1.77,texture:`/assets/textures/io.png`,tidallyLocked:!0,axialTilt:0,mass:8932e19,gravity:1.796,meanTemp:110,discoveryYear:1610,discoveredBy:`Galileo Galilei`},{name:`Europa`,category:`largest`,radius:.24,diameter:3121.6,color:0xffffff,type:`jovian`,moonIndex:1,period:3.55,texture:`/assets/textures/europa.png`,tidallyLocked:!0,axialTilt:0,mass:48e21,gravity:1.314,meanTemp:102,discoveryYear:1610,discoveredBy:`Galileo Galilei`},{name:`Ganymede`,category:`largest`,radius:.41,diameter:5268.2,color:0xdddddd,type:`jovian`,moonIndex:2,period:7.15,texture:`/assets/textures/ganymede.png`,tidallyLocked:!0,axialTilt:0,mass:1482e20,gravity:1.428,meanTemp:110,discoveryYear:1610,discoveredBy:`Galileo Galilei`,magneticField:{strength:2,tilt:176,color:65535}},{name:`Callisto`,category:`largest`,radius:.37,diameter:4820.6,color:0xaaaaaa,type:`jovian`,moonIndex:3,period:16.7,texture:`/assets/textures/callisto.png`,tidallyLocked:!0,axialTilt:0,mass:1076e20,gravity:1.235,meanTemp:134,discoveryYear:1610,discoveredBy:`Galileo Galilei`}],Saturn:[{name:`Titan`,category:`largest`,radius:.4,diameter:5150,distance:.00816,color:0xffaa00,type:`simple`,period:15.95,texture:`/assets/textures/titan.png`,tidallyLocked:!0,axialTilt:0,mass:1345e20,gravity:1.352,meanTemp:94,discoveryYear:1655,discoveredBy:`Christiaan Huygens`}],Neptune:[{name:`Triton`,category:`largest`,radius:.21,diameter:2706.8,color:0xffcccc,type:`simple`,distance:.00237,period:5.88,texture:`/assets/textures/triton.jpg`,tidallyLocked:!0,axialTilt:0,mass:214e20,gravity:.779,meanTemp:38,discoveryYear:1846,discoveredBy:`William Lassell`}]},ox={Mars:[{name:`Phobos`,category:`major`,radius:.0018,diameter:22.2,color:8947848,type:`simple`,distance:627e-7,period:.319,texture:`/assets/textures/phobos.jpg`,tidallyLocked:!0,axialTilt:0,mass:10659e12,gravity:.0057,meanTemp:233,discoveryYear:1877,discoveredBy:`Asaph Hall`},{name:`Deimos`,category:`major`,radius:98e-5,diameter:12.4,color:0x999999,type:`simple`,distance:157e-6,period:1.263,texture:`/assets/textures/deimos.jpg`,tidallyLocked:!0,axialTilt:0,mass:14762e11,gravity:.003,meanTemp:233,discoveryYear:1877,discoveredBy:`Asaph Hall`}],Saturn:[{name:`Mimas`,category:`major`,radius:.031,diameter:396.4,color:0xcccccc,type:`simple`,distance:.001239,period:.942,texture:`/assets/textures/mimas.jpg`,tidallyLocked:!0,axialTilt:0,mass:375e17,gravity:.064,meanTemp:64,discoveryYear:1789,discoveredBy:`William Herschel`},{name:`Enceladus`,category:`major`,radius:.0397,diameter:504.2,color:0xffffff,type:`simple`,distance:.00159,period:1.37,texture:`/assets/textures/enceladus.jpg`,tidallyLocked:!0,axialTilt:0,mass:108e18,gravity:.113,meanTemp:75,discoveryYear:1789,discoveredBy:`William Herschel`},{name:`Tethys`,category:`major`,radius:.0835,diameter:1062.2,color:0xdddddd,type:`simple`,distance:.00197,period:1.888,texture:`/assets/textures/tethys.jpg`,tidallyLocked:!0,axialTilt:0,mass:618e18,gravity:.146,meanTemp:86,discoveryYear:1684,discoveredBy:`Giovanni Cassini`},{name:`Dione`,category:`major`,radius:.088,diameter:1122.8,color:0xcccccc,type:`simple`,distance:.00252,period:2.737,texture:`/assets/textures/dione.jpg`,tidallyLocked:!0,axialTilt:0,mass:11e20,gravity:.232,meanTemp:87,discoveryYear:1684,discoveredBy:`Giovanni Cassini`},{name:`Rhea`,category:`major`,radius:.12,diameter:1527.6,color:0xbbbbbb,type:`simple`,distance:.00352,period:4.518,texture:`/assets/textures/rhea.jpg`,tidallyLocked:!0,axialTilt:0,mass:231e19,gravity:.264,meanTemp:76,discoveryYear:1672,discoveredBy:`Giovanni Cassini`},{name:`Iapetus`,category:`major`,radius:.115,diameter:1468.6,color:8943462,type:`simple`,distance:.0238,period:79.33,texture:`/assets/textures/iapetus.jpg`,tidallyLocked:!0,axialTilt:0,mass:181e19,gravity:.223,meanTemp:110,discoveryYear:1671,discoveredBy:`Giovanni Cassini`}],Uranus:[{name:`Miranda`,category:`major`,radius:.037,diameter:471.6,color:0xaaaaaa,type:`simple`,distance:866e-6,period:1.413,tidallyLocked:!0,axialTilt:0,mass:659e17,gravity:.079,meanTemp:60,discoveryYear:1948,discoveredBy:`Gerard Kuiper`},{name:`Ariel`,category:`major`,radius:.091,diameter:1157.8,color:0xcccccc,type:`simple`,distance:.00128,period:2.52,texture:`/assets/textures/ariel.jpg`,tidallyLocked:!0,axialTilt:0,mass:135e19,gravity:.269,meanTemp:60,discoveryYear:1851,discoveredBy:`William Lassell`},{name:`Umbriel`,category:`major`,radius:.092,diameter:1169.4,color:7829367,type:`simple`,distance:.00178,period:4.144,texture:`/assets/textures/umbriel.jpg`,tidallyLocked:!0,axialTilt:0,mass:117e19,gravity:.234,meanTemp:75,discoveryYear:1851,discoveredBy:`William Lassell`},{name:`Titania`,category:`major`,radius:.123,diameter:1577.8,color:0xddccbb,type:`simple`,distance:.00291,period:8.706,texture:`/assets/textures/titania.jpg`,tidallyLocked:!0,axialTilt:0,mass:353e19,gravity:.379,meanTemp:70,discoveryYear:1787,discoveredBy:`William Herschel`},{name:`Oberon`,category:`major`,radius:.119,diameter:1522.8,color:0xccbbaa,type:`simple`,distance:.0039,period:13.463,texture:`/assets/textures/oberon.jpg`,tidallyLocked:!0,axialTilt:0,mass:301e19,gravity:.346,meanTemp:75,discoveryYear:1787,discoveredBy:`William Herschel`}],Neptune:[{name:`Proteus`,category:`major`,radius:.033,diameter:420,color:8947848,type:`simple`,distance:787e-6,period:1.122,texture:`/assets/textures/proteus.jpg`,tidallyLocked:!0,axialTilt:0,mass:44e18,gravity:.07,meanTemp:51,discoveryYear:1989,discoveredBy:`Voyager 2`}]},sx={Jupiter:[{name:`Metis`,category:`small`,radius:.0034,diameter:43,color:0xaa8866,type:`simple`,distance:861e-6,period:.295,tidallyLocked:!0,axialTilt:0,mass:36e15,gravity:.005,discoveryYear:1979,discoveredBy:`Voyager 1`},{name:`Adrastea`,category:`small`,radius:.00129,diameter:16.4,color:0xaa8866,type:`simple`,distance:861e-6,period:.298,tidallyLocked:!0,axialTilt:0,mass:2e15,gravity:.002,discoveryYear:1979,discoveredBy:`Voyager 2`},{name:`Amalthea`,category:`small`,radius:.0166,diameter:167,color:0xdd8866,type:`simple`,distance:.00121,period:.498,texture:`/assets/textures/amalthea.jpg`,tidallyLocked:!0,axialTilt:0,mass:208e16,gravity:.02,discoveryYear:1892,discoveredBy:`Edward Barnard`},{name:`Thebe`,category:`small`,radius:.0077,diameter:98.6,color:0xaa7755,type:`simple`,distance:.00148,period:.675,tidallyLocked:!0,axialTilt:0,mass:43e16,gravity:.013,discoveryYear:1979,discoveredBy:`Voyager 1`}],Saturn:[{name:`Pan`,category:`small`,radius:.00222,diameter:28.2,color:0xcccccc,type:`simple`,distance:894e-6,period:.575,tidallyLocked:!0,axialTilt:0,mass:495e13,gravity:.006,discoveryYear:1990,discoveredBy:`Mark Showalter`},{name:`Epimetheus`,category:`small`,radius:.00907,diameter:115.2,color:0xbbbbbb,type:`simple`,distance:.001013,period:.695,tidallyLocked:!0,axialTilt:0,mass:527e15,gravity:.018,discoveryYear:1980,discoveredBy:`John Fountain, Stephen Larson`},{name:`Janus`,category:`small`,radius:.014,diameter:179.8,color:0xbbbbbb,type:`simple`,distance:.001013,period:.695,tidallyLocked:!0,axialTilt:0,mass:19e17,gravity:.027,discoveryYear:1980,discoveredBy:`Various`},{name:`Hyperion`,category:`small`,radius:.0212,diameter:270,color:13413e3,type:`simple`,distance:.00994,period:21.277,tidallyLocked:!1,axialTilt:0,mass:558e16,gravity:.04,discoveryYear:1848,discoveredBy:`William Bond`},{name:`Phoebe`,category:`small`,radius:.0168,diameter:213,color:6706500,type:`simple`,distance:.0865,period:550.48,texture:`/assets/textures/phoebe.jpg`,tidallyLocked:!1,axialTilt:0,mass:829e16,gravity:.039,discoveryYear:1899,discoveredBy:`William Pickering`}],Uranus:[{name:`Cordelia`,category:`small`,radius:.0032,diameter:40.2,color:8947848,type:`simple`,distance:334e-6,period:.335,tidallyLocked:!0,axialTilt:0,mass:45e15,gravity:.008,discoveryYear:1986,discoveredBy:`Voyager 2`},{name:`Ophelia`,category:`small`,radius:.0034,diameter:42.8,color:8947848,type:`simple`,distance:357e-6,period:.376,tidallyLocked:!0,axialTilt:0,mass:53e15,gravity:.009,discoveryYear:1986,discoveredBy:`Voyager 2`},{name:`Puck`,category:`small`,radius:.0127,diameter:162,color:7829367,type:`simple`,distance:574e-6,period:.762,texture:`/assets/textures/puck.jpg`,tidallyLocked:!0,axialTilt:0,mass:29e17,gravity:.029,discoveryYear:1985,discoveredBy:`Voyager 2`}],Neptune:[{name:`Naiad`,category:`small`,radius:.0052,diameter:66,color:8947848,type:`simple`,distance:323e-6,period:.294,tidallyLocked:!0,axialTilt:0,mass:19e16,gravity:.011,discoveryYear:1989,discoveredBy:`Voyager 2`},{name:`Thalassa`,category:`small`,radius:.0065,diameter:82,color:8947848,type:`simple`,distance:336e-6,period:.311,tidallyLocked:!0,axialTilt:0,mass:37e16,gravity:.013,discoveryYear:1989,discoveredBy:`Voyager 2`},{name:`Despina`,category:`small`,radius:.0118,diameter:150,color:8947848,type:`simple`,distance:351e-6,period:.335,tidallyLocked:!0,axialTilt:0,mass:21e17,gravity:.023,discoveryYear:1989,discoveredBy:`Voyager 2`},{name:`Galatea`,category:`small`,radius:.0138,diameter:176,color:8947848,type:`simple`,distance:413e-6,period:.429,tidallyLocked:!0,axialTilt:0,mass:212e16,gravity:.025,discoveryYear:1989,discoveredBy:`Voyager 2`},{name:`Larissa`,category:`small`,radius:.0153,diameter:194,color:7829367,type:`simple`,distance:491e-6,period:.555,texture:`/assets/textures/larissa.jpg`,tidallyLocked:!0,axialTilt:0,mass:42e17,gravity:.03,discoveryYear:1989,discoveredBy:`Voyager 2`},{name:`Nereid`,category:`small`,radius:.0268,diameter:340,color:0xaaaaaa,type:`simple`,distance:.0367,period:360.14,tidallyLocked:!1,axialTilt:0,mass:31e18,gravity:.059,discoveryYear:1949,discoveredBy:`Gerard Kuiper`}],Pluto:[{name:`Charon`,category:`major`,radius:.095,diameter:1212,color:0xb0a6a0,texture:`/assets/textures/charon.webp`,type:`simple`,distance:131e-6,period:6.387,tidallyLocked:!0,axialTilt:0,mass:1586e18,gravity:.288,meanTemp:53,discoveryYear:1978,discoveredBy:`James Christy`},{name:`Styx`,category:`small`,radius:.0011,diameter:12,color:0xd4d0ca,type:`simple`,distance:285e-6,period:20.161,tidallyLocked:!1,axialTilt:0,mass:75e14,gravity:.002,discoveryYear:2012,discoveredBy:`Hubble / Mark Showalter`},{name:`Nix`,category:`small`,radius:.0031,diameter:40,color:0xded9d2,type:`simple`,distance:325e-6,period:24.855,tidallyLocked:!1,axialTilt:0,mass:45e15,gravity:.004,discoveryYear:2005,discoveredBy:`Hubble Space Telescope`},{name:`Kerberos`,category:`small`,radius:.0012,diameter:14,color:0xc8c3bc,type:`simple`,distance:386e-6,period:32.168,tidallyLocked:!1,axialTilt:0,mass:165e14,gravity:.002,discoveryYear:2011,discoveredBy:`Hubble / Mark Showalter`},{name:`Hydra`,category:`small`,radius:.0034,diameter:43,color:0xe6e4e0,type:`simple`,distance:433e-6,period:38.202,tidallyLocked:!1,axialTilt:0,mass:48e15,gravity:.005,discoveryYear:2005,discoveredBy:`Hubble Space Telescope`}],Haumea:[{name:`Hiʻiaka`,category:`major`,radius:.025,diameter:320,color:0xe8eff5,type:`simple`,distance:333e-6,period:49.462,tidallyLocked:!1,axialTilt:0,mass:179e17,gravity:.02,discoveryYear:2005,discoveredBy:`Michael E. Brown et al.`},{name:`Namaka`,category:`small`,radius:.013,diameter:170,color:0xdce6ee,type:`simple`,distance:171e-6,period:18.278,tidallyLocked:!1,axialTilt:0,mass:179e16,gravity:.01,discoveryYear:2005,discoveredBy:`Michael E. Brown et al.`}],Eris:[{name:`Dysnomia`,category:`major`,radius:.048,diameter:615,color:9341574,type:`simple`,distance:249e-6,period:15.786,tidallyLocked:!0,axialTilt:0,mass:82e18,gravity:.03,discoveryYear:2005,discoveredBy:`Michael E. Brown et al.`}],Makemake:[{name:`MK 2`,category:`small`,radius:.014,diameter:175,color:6446424,type:`simple`,distance:14e-5,period:12.4,tidallyLocked:!1,axialTilt:0,mass:4e18,gravity:.01,discoveryYear:2016,discoveredBy:`Alex Parker / Hubble`}],Quaoar:[{name:`Weywot`,category:`small`,radius:.013,diameter:170,color:0x9c8276,type:`simple`,distance:97e-6,period:12.438,tidallyLocked:!1,axialTilt:0,mass:2e18,gravity:.01,discoveryYear:2007,discoveredBy:`Michael E. Brown`}],Orcus:[{name:`Vanth`,category:`major`,radius:.035,diameter:443,color:9404024,type:`simple`,distance:6e-5,period:9.539,tidallyLocked:!0,axialTilt:0,mass:41e18,gravity:.025,discoveryYear:2005,discoveredBy:`Michael E. Brown`}],Gonggong:[{name:`Xiangliu`,category:`small`,radius:.008,diameter:100,color:9268838,type:`simple`,distance:16e-5,period:25.22,tidallyLocked:!1,axialTilt:0,mass:1e18,gravity:.008,discoveryYear:2010,discoveredBy:`Gábor Marton / Hubble`}]};function cx(e){let t=[];return ax[e]&&t.push(...ax[e]),ox[e]&&t.push(...ox[e]),sx[e]&&t.push(...sx[e]),t}var lx=[{name:`Mercury`,category:`Terrestrial`,body:`Mercury`,radius:.38,color:0xaaaaaa,period:88,texture:`/assets/textures/mercury.jpg`,rotationPeriod:1408,axialTilt:.01,details:{mass:33e22,density:`5427 kg/m³`,gravity:`0.38 g`,albedo:`0.12`,temp:`-173°C to 427°C`,pressure:`~0 bar`,solarDay:`176 days`,siderealDay:`58.6 days`,eccentricity:`0.205`,inclination:`7.0°`},magneticField:{strength:1.5,tilt:0,color:65535}},{name:`Venus`,category:`Terrestrial`,body:`Venus`,radius:.95,color:0xffcc00,period:225,texture:`/assets/textures/venus.jpg`,rotationPeriod:5832,axialTilt:177.4,details:{mass:487e22,density:`5243 kg/m³`,gravity:`0.90 g`,albedo:`0.75`,temp:`462°C`,pressure:`92 bar`,solarDay:`116.75 days`,siderealDay:`243 days`,eccentricity:`0.007`,inclination:`3.4°`}},{name:`Earth`,category:`Terrestrial`,body:`Earth`,radius:1,color:2241535,period:365.25,texture:`/assets/textures/earth.jpg`,cloudTexture:`/assets/textures/earth_clouds.png`,rotationPeriod:24,axialTilt:23.4,details:{mass:597e22,density:`5514 kg/m³`,gravity:`1.0 g`,albedo:`0.30`,temp:`-88°C to 58°C`,pressure:`1.013 bar`,solarDay:`24 h`,siderealDay:`23h 56m`,eccentricity:`0.017`,inclination:`0.0°`},moons:cx(`Earth`),magneticField:{strength:10,tilt:11.5,color:65535}},{name:`Mars`,category:`Terrestrial`,body:`Mars`,radius:.53,color:0xff4400,period:687,texture:`/assets/textures/mars.jpg`,rotationPeriod:24.6,axialTilt:25.2,details:{mass:642e21,density:`3933 kg/m³`,gravity:`0.38 g`,albedo:`0.16`,temp:`-153°C to 20°C`,pressure:`0.006 bar`,solarDay:`24h 40m`,siderealDay:`24h 37m`,eccentricity:`0.094`,inclination:`1.85°`},moons:cx(`Mars`)},{name:`Jupiter`,category:`Gas Giant`,body:`Jupiter`,radius:11,color:0xd2b48c,period:4333,texture:`/assets/textures/jupiter.jpg`,rotationPeriod:9.9,axialTilt:3.1,details:{mass:1898e24,density:`1326 kg/m³`,gravity:`2.53 g`,albedo:`0.34`,temp:`-108°C`,pressure:`n/a`,solarDay:`9h 56m`,siderealDay:`9h 55m`,eccentricity:`0.049`,inclination:`1.3°`},moons:cx(`Jupiter`),magneticField:{strength:65,tilt:9.6,color:65535}},{name:`Saturn`,category:`Gas Giant`,body:`Saturn`,radius:9,color:0xeebb88,period:10759,texture:`/assets/textures/saturn.jpg`,rotationPeriod:10.7,axialTilt:26.7,ring:{inner:11,outer:21.2,color:0xaa8866,texture:`/assets/textures/saturn_ring.png`},details:{mass:568e24,density:`687 kg/m³`,gravity:`1.07 g`,albedo:`0.34`,temp:`-139°C`,pressure:`n/a`,solarDay:`10h 33m`,siderealDay:`10h 33m`,eccentricity:`0.057`,inclination:`2.49°`},moons:cx(`Saturn`),magneticField:{strength:20,tilt:0,color:65535}},{name:`Uranus`,category:`Ice Giant`,body:`Uranus`,radius:4,color:5230823,period:30687,texture:`/assets/textures/uranus.jpg`,rotationPeriod:17.2,axialTilt:97.8,ring:{inner:6.2,outer:8.6,color:0x99b8cc},details:{mass:868e23,density:`1271 kg/m³`,gravity:`0.89 g`,albedo:`0.30`,temp:`-197°C`,pressure:`n/a`,solarDay:`17h 14m`,siderealDay:`17h 14m`,eccentricity:`0.046`,inclination:`0.77°`},moons:cx(`Uranus`),magneticField:{strength:18,tilt:59,color:65535}},{name:`Neptune`,category:`Ice Giant`,body:`Neptune`,radius:3.9,color:4944093,period:60190,texture:`/assets/textures/neptune.jpg`,rotationPeriod:16.1,axialTilt:28.3,ring:{inner:6.5,outer:9.8,color:7838156},details:{mass:102e24,density:`1638 kg/m³`,gravity:`1.14 g`,albedo:`0.29`,temp:`-201°C`,pressure:`n/a (Gas Giant)`,solarDay:`16h 6m`,siderealDay:`16h 6m`,eccentricity:`0.011`,inclination:`1.77°`},moons:cx(`Neptune`),magneticField:{strength:24,tilt:47,color:65535}}],ux=[{name:`Ceres`,type:`dwarf`,radius:.07,color:0xaaaaaa,period:1682,texture:`/assets/textures/ceres.jpg`,rotationPeriod:9.1,axialTilt:4,elements:{a:2.767,e:.079,i:10.59,Omega:80.33,w:73.51,M:77.37},details:{mass:9e20,density:`2162 kg/m³`,gravity:`0.03 g`,albedo:`0.09`,temp:`-105°C to -38°C`,pressure:`0`,solarDay:`9h 4m`,siderealDay:`9h 4m`,eccentricity:`0.079`,inclination:`10.59°`}},{name:`Vesta`,type:`dwarf`,radius:.041,color:0xb8b2a8,period:1325.75,texture:`/assets/textures/vesta.webp`,rotationPeriod:5.342,axialTilt:29,elements:{a:2.3615,e:.0887,i:7.14,Omega:103.85,w:151.2,M:20.86},details:{mass:259e18,density:`3456 kg/m³`,gravity:`0.025 g`,albedo:`0.42`,temp:`-188°C to -18°C`,pressure:`0`,solarDay:`5h 20m`,siderealDay:`5h 20m`,eccentricity:`0.0887`,inclination:`7.14°`}},{name:`Pluto`,type:`dwarf`,body:`Pluto`,radius:.18,color:0xddaa88,period:90560,texture:`/assets/textures/pluto.png`,rotationPeriod:153.3,axialTilt:122.5,moons:cx(`Pluto`),details:{mass:13e21,density:`1860 kg/m³`,gravity:`0.06 g`,albedo:`0.5`,temp:`-240°C to -218°C`,pressure:`0.00001 bar`,solarDay:`6.39 days`,siderealDay:`6.39 days`,eccentricity:`0.248`,inclination:`17.16°`}},{name:`Haumea`,type:`dwarf`,radius:.13,color:0xeeeeee,period:103468,texture:`/assets/textures/haumea.png`,rotationPeriod:3.9,axialTilt:14,ring:{inner:.34,outer:.39,color:0xdde8f2},moons:cx(`Haumea`),elements:{a:43.18,e:.195,i:28.21,Omega:122.16,w:238.78,M:219.87},details:{mass:4e21,density:`1885 kg/m³`,gravity:`0.04 g`,albedo:`0.7`,temp:`-241°C`,pressure:`0`,solarDay:`3.9 h`,siderealDay:`3.9 h`,eccentricity:`0.195`,inclination:`28.21°`}},{name:`Makemake`,type:`dwarf`,radius:.11,color:0xddbb99,period:112897,texture:`/assets/textures/makemake.jpg`,rotationPeriod:22.5,axialTilt:0,moons:cx(`Makemake`),elements:{a:45.43,e:.161,i:28.98,Omega:79.62,w:294.84,M:200},details:{mass:3e21,density:`1700 kg/m³`,gravity:`0.05 g`,albedo:`0.7`,temp:`-243°C`,pressure:`0`,solarDay:`22.5 h`,siderealDay:`22.5 h`,eccentricity:`0.161`,inclination:`28.98°`}},{name:`Eris`,type:`dwarf`,radius:.18,color:0xffffff,period:203830,texture:`/assets/textures/eris.jpg`,rotationPeriod:25.9,axialTilt:0,moons:cx(`Eris`),elements:{a:67.86,e:.436,i:44.04,Omega:35.95,w:151.64,M:200},details:{mass:16e21,density:`2520 kg/m³`,gravity:`0.08 g`,albedo:`0.96`,temp:`-243°C to -217°C`,pressure:`0`,solarDay:`25.9 h`,siderealDay:`25.9 h`,eccentricity:`0.436`,inclination:`44.04°`}},{name:`Sedna`,type:`dwarf`,radius:.078,color:0xc85232,period:416e4,texture:``,rotationPeriod:10.27,axialTilt:12,elements:{a:506,e:.8496,i:11.93,Omega:144.25,w:311.35,M:358.12},details:{mass:`~0.001e24`,density:`~2000 kg/m³`,gravity:`0.03 g`,albedo:`0.32`,temp:`-261°C`,pressure:`0`,solarDay:`10.3 h`,siderealDay:`10.3 h`,eccentricity:`0.850`,inclination:`11.93°`}},{name:`Quaoar`,type:`dwarf`,radius:.087,color:0xb87a62,period:105490,texture:``,rotationPeriod:17.68,axialTilt:14,ring:{inner:.56,outer:.65,color:0xd8c4b2},moons:cx(`Quaoar`),elements:{a:43.69,e:.039,i:7.99,Omega:188.93,w:147.48,M:298.5},details:{mass:12e20,density:`1700 kg/m³`,gravity:`0.03 g`,albedo:`0.11`,temp:`-229°C`,pressure:`0`,solarDay:`17.7 h`,siderealDay:`17.7 h`,eccentricity:`0.039`,inclination:`7.99°`}},{name:`Gonggong`,type:`dwarf`,radius:.097,color:0xa84836,period:201780,texture:``,rotationPeriod:22.4,axialTilt:8,moons:cx(`Gonggong`),elements:{a:67.33,e:.503,i:30.74,Omega:336.86,w:207.88,M:107.1},details:{mass:175e19,density:`1740 kg/m³`,gravity:`0.03 g`,albedo:`0.14`,temp:`-243°C`,pressure:`0`,solarDay:`22.4 h`,siderealDay:`22.4 h`,eccentricity:`0.503`,inclination:`30.74°`}},{name:`Orcus`,type:`dwarf`,radius:.072,color:0x9aa4ae,period:89560,texture:``,rotationPeriod:13.19,axialTilt:15,moons:cx(`Orcus`),elements:{a:39.17,e:.227,i:20.59,Omega:268.78,w:72.31,M:180.5},details:{mass:63e19,density:`1530 kg/m³`,gravity:`0.02 g`,albedo:`0.23`,temp:`-229°C`,pressure:`0`,solarDay:`13.2 h`,siderealDay:`13.2 h`,eccentricity:`0.227`,inclination:`20.59°`}},{name:`Chariklo`,type:`dwarf`,category:`Centaur`,radius:.024,color:7563359,period:22980,texture:``,rotationPeriod:7,axialTilt:34,ring:{inner:.068,outer:.086,color:0xd9cbb8},elements:{a:15.82,e:.172,i:23.38,Omega:300.45,w:242.02,M:112.4},details:{mass:`~7e18 kg`,density:`~1000 kg/m³`,gravity:`0.003 g`,albedo:`0.04`,temp:`-203°C`,pressure:`0`,solarDay:`7.0 h`,siderealDay:`7.0 h`,eccentricity:`0.172`,inclination:`23.38°`}},{name:`Arrokoth`,type:`dwarf`,category:`Kuiper Belt Contact Binary`,radius:.016,color:10899e3,period:108700,texture:``,rotationPeriod:15.92,axialTilt:98,elements:{a:44.58,e:.042,i:2.45,Omega:158.99,w:174.4,M:317.6},details:{mass:`~7.5e14 kg`,density:`~235 kg/m³`,gravity:`0.0001 g`,albedo:`0.06`,temp:`-231°C`,pressure:`0`,solarDay:`15.9 h`,siderealDay:`15.9 h`,eccentricity:`0.042`,inclination:`2.45°`}},{name:`Planet Nine`,type:`dwarf`,category:`Hypothetical Ice Giant`,radius:2.8,color:3895016,period:408e4,texture:``,rotationPeriod:16,axialTilt:22,elements:{a:500,e:.25,i:16,Omega:98,w:150,M:175},details:{mass:`~5–6 M⊕ (hypothetical)`,density:`~2500 kg/m³`,gravity:`~0.8 g`,albedo:`~0.45`,temp:`~-226°C (47 K)`,pressure:`H₂/He envelope`,solarDay:`~16 h`,siderealDay:`~16 h`,eccentricity:`0.25`,inclination:`16.0°`},visible:!1},{name:`Tesla Roadster`,type:`dwarf`,radius:1e-5,color:0xe31937,period:557,texture:``,rotationPeriod:4,axialTilt:0,elements:{a:1.3249,e:.25855,i:1.088,Omega:317.35,w:177.32,M:355,epoch:2458164.5},details:{mass:`1250 kg`,density:`n/a`,gravity:`0 g`,albedo:`Variable`,temp:`Variable`,pressure:`0`,solarDay:`n/a`,siderealDay:`n/a`,eccentricity:`0.259`,inclination:`1.09°`},visible:!1}];function dx(e){e.uRealTime||={value:0},e.uCloseup||={value:0};let t=new Uint8Array([255,200,70,255]),n=new au(t,1,1,su);n.needsUpdate=!0;let r=new ol({color:0xffffff,map:n,side:0});return r.onBeforeCompile=t=>{t.uniforms.uTime=e.uTime,t.uniforms.uRealTime=e.uRealTime,t.uniforms.uCloseup=e.uCloseup,t.vertexShader=t.vertexShader.replace(`#include <common>`,`
        #include <common>
        varying vec3 vSunPosLocal;
        varying vec3 vSunNormalView;
        varying vec3 vSunViewDir;
        `).replace(`#include <begin_vertex>`,`
        #include <begin_vertex>
        vSunPosLocal = normalize(position);
        vSunNormalView = normalize(normalMatrix * normal);
        vec4 sunMvPos = modelViewMatrix * vec4(transformed, 1.0);
        vSunViewDir = normalize(-sunMvPos.xyz);
        `),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`
        #include <common>
        uniform float uTime;
        uniform float uRealTime;
        uniform float uCloseup;
        varying vec3 vSunPosLocal;
        varying vec3 vSunNormalView;
        varying vec3 vSunViewDir;

        float sunHash3(vec3 p) {
          p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }

        float sunNoise3(vec3 x) {
          vec3 i = floor(x);
          vec3 f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(
              mix(sunHash3(i + vec3(0,0,0)), sunHash3(i + vec3(1,0,0)), f.x),
              mix(sunHash3(i + vec3(0,1,0)), sunHash3(i + vec3(1,1,0)), f.x),
              f.y
            ),
            mix(
              mix(sunHash3(i + vec3(0,0,1)), sunHash3(i + vec3(1,0,1)), f.x),
              mix(sunHash3(i + vec3(0,1,1)), sunHash3(i + vec3(1,1,1)), f.x),
              f.y
            ),
            f.z
          );
        }

        float sunFbm(vec3 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * sunNoise3(p);
            p = p * 2.08 + vec3(1.7, -2.3, 1.1);
            a *= 0.5;
          }
          return v;
        }
        `).replace(`#include <map_fragment>`,`
        #ifdef USE_MAP
          vec3 sp = normalize(vSunPosLocal);
          // Blend gentle real-time convective simmering with simulation-time solar evolution
          float flowT = uRealTime * 0.065 + uTime * 0.015;

          // Domain-warped 3D convection plasma (zero polar pinching or meridian seam!)
          vec3 warp = vec3(
            sunNoise3(sp * 7.5 + vec3(flowT, -flowT * 0.4, 0.0)) - 0.5,
            sunNoise3(sp * 7.5 + vec3(0.0, flowT * 0.8, -flowT * 0.5)) - 0.5,
            sunNoise3(sp * 7.5 + vec3(-flowT * 0.6, 0.0, flowT * 0.7)) - 0.5
          );

          // Sample base solar photosphere texture with subtle plasma advection
          vec2 distortedUv = vMapUv + warp.xy * (0.0045 + 0.0025 * uCloseup);
          vec4 sampledDiffuseColor = texture2D(map, distortedUv);

          // Multi-scale 3D solar granulation (boiling convection cells + fine plasma grain up close)
          float superGran = sunFbm(sp * 11.0 + warp * 1.15 + vec3(flowT * 0.35, 0.0, -flowT * 0.25));
          float fineGran = sunFbm(sp * 38.0 + warp * 1.8 - vec3(flowT * 0.9, flowT * 0.5, 0.0));
          float microCells = sunNoise3(sp * 92.0 + vec3(flowT * 1.8, -flowT * 1.2, flowT * 0.7));

          // Active sunspot belts (~8 deg to 30 deg solar latitude) with dark umbra & blazing faculae
          float absLat = abs(sp.y);
          float beltMask = smoothstep(0.06, 0.20, absLat) * (1.0 - smoothstep(0.42, 0.58, absLat));
          float activeField = sunFbm(sp * 5.2 + vec3(0.0, 2.1, 0.0) + warp * 0.45);
          float spotMask = smoothstep(0.70, 0.80, activeField) * beltMask;
          float umbraMask = smoothstep(0.75, 0.83, activeField) * beltMask;
          float faculaeMask = smoothstep(0.61, 0.72, activeField) * (1.0 - spotMask) * beltMask;

          // Physical Eddington/Claret solar limb darkening: incandescent center -> rich orange-crimson limb
          float mu = clamp(abs(dot(normalize(vSunNormalView), normalize(vSunViewDir))), 0.0, 1.0);
          float limbDark = 0.34 + 0.66 * pow(mu, 0.52);

          // Base thermal temperature map modulated by texture luminance + 3D convection cells
          float texLum = dot(sampledDiffuseColor.rgb, vec3(0.299, 0.587, 0.114));
          float detailGain = mix(0.28, 0.56, uCloseup);
          float granDelta = (superGran - 0.5) * 0.42 + (fineGran - 0.5) * detailGain + (microCells - 0.5) * 0.18 * uCloseup;
          float heat = clamp(texLum * 0.88 + 0.16 + granDelta, 0.0, 1.35);

          // Apply sunspot cooling (dark reddish-brown umbra + penumbra) and magnetic faculae brightening
          heat = mix(heat, heat * 0.46, spotMask * (0.45 + 0.40 * uCloseup));
          heat = mix(heat, 0.14, umbraMask * (0.55 + 0.35 * uCloseup));
          heat += faculaeMask * (0.18 + 0.24 * uCloseup) * (1.15 - mu * 0.55);

          // Blackbody-inspired solar photosphere color ramp (dark umbra -> deep orange -> gold -> white-hot plasma)
          vec3 colUmbra = vec3(0.42, 0.10, 0.02);
          vec3 colLimb  = vec3(0.95, 0.34, 0.04);
          vec3 colGold  = vec3(1.00, 0.74, 0.22);
          vec3 colCore  = vec3(1.00, 0.96, 0.82);

          float temp = clamp(heat * limbDark * 1.12, 0.0, 1.25);
          vec3 solarRgb = temp < 0.35
            ? mix(colUmbra, colLimb, temp / 0.35)
            : temp < 0.78
              ? mix(colLimb, colGold, (temp - 0.35) / 0.43)
              : mix(colGold, colCore, clamp((temp - 0.78) / 0.36, 0.0, 1.0));

          // Subtle blend with original NASA solar map hues + fiery H-alpha chromospheric rim
          solarRgb = mix(sampledDiffuseColor.rgb * limbDark * 1.18, solarRgb, 0.68);
          float chromoRim = pow(1.0 - mu, 4.8);
          solarRgb += vec3(1.0, 0.28, 0.06) * chromoRim * (0.55 + 0.45 * uCloseup);

          diffuseColor.rgb = solarRgb;
        #endif
        `)},r}function fx(e,t){if(!e.ring)return;let n=e.name===`Saturn`||e.name===`Uranus`||e.name===`Neptune`?192:128,r=new _c(e.ring.inner,e.ring.outer,n,4),i=r.attributes.position,a=new V,o=1/Math.max(1e-6,e.ring.outer-e.ring.inner);for(let t=0;t<i.count;t++){a.fromBufferAttribute(i,t);let n=a.length(),s=Math.max(0,Math.min(1,(n-e.ring.inner)*o)),c=(Math.atan2(a.y,a.x)+Math.PI)/(Math.PI*2);r.attributes.uv.setXY(t,s,c)}let s,c=null;if(e.name===`Saturn`||e.name===`Uranus`||e.name===`Neptune`){let t=e.name===`Saturn`?hx():e.name===`Uranus`?gx():_x(),n=e.name===`Saturn`?.902:e.name===`Uranus`?.977:.983,r=e.name===`Saturn`?.96:e.name===`Uranus`?.68:.48,i=e.name===`Saturn`?.52:e.name===`Uranus`?.32:.42,a=px(t,e.radius||1,n,e.ring.inner,e.ring.outer,r,i);s=a.material,c=a.uniforms}else if(e.name===`Chariklo`||e.name===`Quaoar`||e.name===`Haumea`){let t=mx(e.name);s=new sl({map:t,side:2,transparent:!0,opacity:.92,roughness:.85,metalness:.1,depthWrite:!1})}else e.ring.texture?(s=new sl({side:2,transparent:!0,opacity:1,depthWrite:!1}),P.loadTexture(e.ring.texture,s,`${e.name}_Ring`)):s=new sl({color:e.ring.color,side:2,transparent:!0,opacity:.8,depthWrite:!1});let l=new W(r,s);l.name=`PlanetaryRing`,l.rotation.x=Math.PI/2,c&&(l.userData.ringUniforms=c,l.userData.bodyName=e.name,t.userData.planetaryRing=l),t.add(l)}function px(e,t,n,r,i,a,o){let s={uMap:{value:e},uSunDirLocal:{value:new V(1,.2,0).normalize()},uCamPosLocal:{value:new V(0,20,40)},uPlanetRadius:{value:t},uOblateness:{value:n},uInnerRadius:{value:r},uOuterRadius:{value:i},uOpacity:{value:a},uAmbient:{value:.045},uCloseup:{value:0},uTime:{value:0},uForwardScatter:{value:o}};return{material:new G({uniforms:s,vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 vUv;
      varying vec3 vPlanetLocalPos;

      void main() {
        vUv = uv;
        // Ring mesh has rotation.x = +PI/2 relative to planet mesh:
        // ring local (x, y, 0) -> planet local (x, 0, y)
        vPlanetLocalPos = vec3(position.x, 0.0, position.y);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <logdepthbuf_vertex>
      }
    `,fragmentShader:`
      precision highp float;
      #include <common>
      #include <logdepthbuf_pars_fragment>

      uniform sampler2D uMap;
      uniform vec3 uSunDirLocal;
      uniform vec3 uCamPosLocal;
      uniform float uPlanetRadius;
      uniform float uOblateness;
      uniform float uInnerRadius;
      uniform float uOuterRadius;
      uniform float uOpacity;
      uniform float uAmbient;
      uniform float uCloseup;
      uniform float uTime;
      uniform float uForwardScatter;

      varying vec2 vUv;
      varying vec3 vPlanetLocalPos;

      float ringHash(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      void main() {
        #include <logdepthbuf_fragment>

        float r = length(vPlanetLocalPos.xz);
        float u = clamp((r - uInnerRadius) / max(uOuterRadius - uInnerRadius, 0.0001), 0.0, 1.0);
        vec4 tex = texture2D(uMap, vec2(u, 0.5));
        float baseAlpha = tex.a;
        if (baseAlpha < 0.004) discard;

        // Close-up procedural concentric micro-ringlets & Cassini spiral density waves
        float fineWave1 = sin(u * 420.0 + sin(u * 37.0) * 1.4) * 0.5 + 0.5;
        float fineWave2 = sin(u * 1180.0 - u * 19.0) * 0.5 + 0.5;
        float microMod = mix(1.0, 0.84 + 0.22 * fineWave1 + 0.12 * fineWave2, uCloseup * smoothstep(0.05, 0.28, baseAlpha));

        vec3 albedo = tex.rgb * microMod;
        float alpha = clamp(baseAlpha * uOpacity * mix(1.0, 0.92 + 0.14 * fineWave1, uCloseup), 0.0, 0.98);

        // --- 1. Exact Real-Time Analytic Oblate Planet Shadow on Ring Plane ---
        vec3 sunDir = normalize(uSunDirLocal);
        // Scale Y by 1/oblateness so the oblate planet maps cleanly to a unit sphere of radius uPlanetRadius
        vec3 pEllip = vec3(vPlanetLocalPos.x, vPlanetLocalPos.y / uOblateness, vPlanetLocalPos.z);
        vec3 sEllip = normalize(vec3(sunDir.x, sunDir.y / uOblateness, sunDir.z));
        float proj = dot(pEllip, sEllip);
        float shadowFactor = 1.0;
        if (proj < 0.0) {
          vec3 closest = pEllip - sEllip * proj;
          float perpDist = length(closest);
          // Soft physical solar-disk penumbra (~2.4% of planet radius)
          shadowFactor = smoothstep(uPlanetRadius * 0.972, uPlanetRadius * 1.024, perpDist);
        }

        // --- 2. View / Phase Geometry (Opposition Surge + Backlit Mie Forward Scatter) ---
        vec3 toCam = normalize(uCamPosLocal - vPlanetLocalPos);
        float cosPhase = dot(toCam, sunDir); // +1 = opposition (Sun behind camera), -1 = backlit (looking toward Sun)

        // Lit vs unlit side of the ring plane (normal = +Y in planet-local coordinates)
        float sunSide = sunDir.y;
        float camSide = toCam.y;
        float sameSide = smoothstep(-0.08, 0.08, sunSide * camSide);

        // Lit face reflects strongly; unlit face transmits sunlight through optically thinner rings
        float transmission = mix(0.32, 0.86, 1.0 - clamp(baseAlpha, 0.0, 1.0)) * (0.48 + 0.52 * uForwardScatter);
        float faceLight = mix(transmission, 1.0, sameSide);

        // Soft Sun-elevation grazing illumination (rings are 3D ice boulders, not flat mirrors -> never go totally black at equinox)
        float sunElev = 0.58 + 0.42 * smoothstep(0.0, 0.32, abs(sunSide));

        // Seeliger opposition surge when Sun is behind viewer + Mie forward glow when backlit
        float oppositionSurge = 1.0 + 0.34 * pow(max(cosPhase, 0.0), 6.0) * sameSide;
        float forwardGlow = pow(max(-cosPhase, 0.0), 4.0) * uForwardScatter * (1.0 - baseAlpha * 0.42);

        // --- 3. Close-Up Ice-Crystal Sparkle (glinting icy boulders in sunlight) ---
        float angle = atan(vPlanetLocalPos.z, vPlanetLocalPos.x);
        // Keplerian differential angular drift so ice glints subtly orbit when zoomed in close!
        float keplerRate = 0.025 / pow(max(r / max(uInnerRadius, 0.01), 0.5), 1.5);
        vec2 sparkCell = floor(vec2(u * 950.0, (angle + uTime * keplerRate) * 2600.0));
        float sparkRnd = ringHash(sparkCell);
        float sparkle = step(0.988, sparkRnd) * (0.45 + 0.55 * sin(sparkRnd * 140.0 + uTime * 2.4))
                        * uCloseup * shadowFactor * smoothstep(0.12, 0.55, baseAlpha);

        // Combine direct sunlight, forward-scattered halo, sparkle, and faint planet-shine ambient
        float directLit = shadowFactor * faceLight * sunElev * oppositionSurge;
        vec3 planetShine = vec3(0.11, 0.09, 0.07) * (1.0 - shadowFactor) * smoothstep(uOuterRadius, uInnerRadius, r) * 0.45;
        vec3 litColor = albedo * (directLit * 1.38 + uAmbient + forwardGlow * shadowFactor * 0.95)
                      + vec3(1.0, 0.96, 0.88) * sparkle * 0.62
                      + planetShine * albedo;

        gl_FragColor = vec4(litColor, alpha);
      }
    `,transparent:!0,side:2,depthWrite:!1}),uniforms:s}}function mx(e){let t=document.createElement(`canvas`);t.width=512,t.height=1;let n=t.getContext(`2d`),r=n.createLinearGradient(0,0,512,0);e===`Chariklo`?(r.addColorStop(0,`rgba(215, 198, 178, 0.0)`),r.addColorStop(.14,`rgba(225, 208, 186, 0.95)`),r.addColorStop(.38,`rgba(215, 198, 178, 0.92)`),r.addColorStop(.46,`rgba(40, 35, 30, 0.02)`),r.addColorStop(.66,`rgba(40, 35, 30, 0.02)`),r.addColorStop(.74,`rgba(205, 192, 176, 0.78)`),r.addColorStop(.86,`rgba(195, 182, 166, 0.72)`),r.addColorStop(1,`rgba(190, 178, 162, 0.0)`)):e===`Quaoar`?(r.addColorStop(0,`rgba(220, 196, 176, 0.0)`),r.addColorStop(.22,`rgba(224, 200, 180, 0.35)`),r.addColorStop(.48,`rgba(232, 210, 192, 0.78)`),r.addColorStop(.62,`rgba(216, 192, 174, 0.65)`),r.addColorStop(.82,`rgba(204, 180, 164, 0.25)`),r.addColorStop(1,`rgba(200, 178, 162, 0.0)`)):(r.addColorStop(0,`rgba(215, 232, 248, 0.0)`),r.addColorStop(.3,`rgba(220, 236, 250, 0.65)`),r.addColorStop(.5,`rgba(235, 246, 255, 0.85)`),r.addColorStop(.7,`rgba(220, 236, 250, 0.60)`),r.addColorStop(1,`rgba(215, 232, 248, 0.0)`)),n.fillStyle=r,n.fillRect(0,0,512,1);let i=new nl(t);return i.wrapS=hl,i.wrapT=hl,i}function hx(){let e=2048,t=new Uint8Array(e*4),n=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},r=(e,t,r,i=.0018)=>1-n(t-r-i,t-r,e)*(1-n(t+r,t+r+i,e));for(let i=0;i<e;i++){let e=i/2047,a=Math.sin(e*145)*.5+.5,o=Math.sin(e*410+1.3)*.5+.5,s=Math.sin(e*1120+2.7)*.5+.5,c=Math.sin(e*2650+.4)*.5+.5,l=.8+.11*a+.06*o+.04*s+.025*c,u=180,d=166,f=144,p=0;if(e<.055)p=n(.005,.055,e)*.07*(.85+.3*o),u=128,d=118,f=104;else if(e<.225)p=n(.055,.072,e)*(1-.15*n(.21,.225,e))*(.19+.14*a+.07*s),p*=r(e,.098,.0035,.0012),p*=r(e,.182,.0045,.0012),Math.abs(e-.182)<.0012&&(p=.48),u=142+o*24,d=132+o*20,f=120+o*16;else if(e<.562){let t=(e-.225)/(.562-.225),r=n(.222,.236,e)*(1-n(.556,.564,e)),i=.74+.22*Math.sin(t*Math.PI*1.15)+.09*Math.sin(t*21)+.06*Math.cos(t*57);p=Math.min(.98,r*i*l);let s=.5+.5*Math.sin(t*17+a*1.6);u=(212+s*24)*(.88+.14*o),d=(194+s*22)*(.88+.14*o),f=(162+s*18)*(.88+.14*o)}else if(e<.625){let t=.045+.025*o,r=Math.exp(-(((e-.573)/.0022)**2))*.52,i=(1-n(.56,.568,e))*.35,a=n(.618,.626,e)*.35;p=Math.min(.95,t+r+i+a),u=156+r*75,d=144+r*68,f=128+r*58}else if(e<.905){let t=(e-.625)/.28;p=n(.622,.63,e)*(1-n(.9,.907,e))*(.64+.14*Math.sin(t*Math.PI*.9)+.08*o+.04*s),p*=r(e,.824,.0055,.0012),p*=r(e,.896,.0018,7e-4);let i=.5+.5*Math.cos(t*29);u=(196+i*18)*(.9+.12*s),d=(184+i*16)*(.9+.12*s),f=(164+i*15)*(.9+.12*s)}else e<.965&&(p=Math.exp(-(((e-.942)/.0038)**2))*(.58+.22*c),u=210,d=198,f=180);let m=i*4;t[m]=Math.max(0,Math.min(255,Math.round(u))),t[m+1]=Math.max(0,Math.min(255,Math.round(d))),t[m+2]=Math.max(0,Math.min(255,Math.round(f))),t[m+3]=Math.max(0,Math.min(255,Math.round(p*255)))}let i=new au(t,e,1,su);return i.colorSpace=nu,i.wrapS=hl,i.wrapT=hl,i.magFilter=il,i.minFilter=il,i.needsUpdate=!0,i}function gx(){let e=1024,t=new Uint8Array(e*4),n=[[.09,.004,.2,.85],[.14,.004,.24,.88],[.19,.004,.22,.86],[.31,.006,.36,.92],[.37,.006,.38,.94],[.48,.011,.24,.86],[.54,.005,.44,.96],[.6,.006,.42,.96],[.72,.005,.18,.82],[.86,.022,.88,1.08]];for(let r=0;r<e;r++){let e=r/1023,i=.025*Math.sin(e*Math.PI),a=.82;for(let[t,r,o,s]of n){let n=(e-t)/r,c=Math.exp(-n*n);c*o>i&&(i=Math.min(.95,i+c*o),a=Math.max(a,s*(.7+.3*c)))}let o=r*4;t[o]=Math.min(255,Math.round(168*a)),t[o+1]=Math.min(255,Math.round(192*a)),t[o+2]=Math.min(255,Math.round(212*a)),t[o+3]=Math.min(255,Math.round(i*255))}let r=new au(t,e,1,su);return r.colorSpace=nu,r.wrapS=hl,r.wrapT=hl,r.magFilter=il,r.minFilter=il,r.needsUpdate=!0,r}function _x(){let e=1024,t=new Uint8Array(e*4),n=[[.1,.035,.18],[.44,.008,.46],[.54,.055,.16],[.68,.007,.28],[.88,.011,.68]];for(let r=0;r<e;r++){let e=r/1023,i=0;for(let[t,r,a]of n){let n=(e-t)/r;i=Math.min(.9,i+Math.exp(-n*n)*a)}let a=r*4;t[a]=152,t[a+1]=172,t[a+2]=205,t[a+3]=Math.min(255,Math.round(i*255))}let r=new au(t,e,1,su);return r.colorSpace=nu,r.wrapS=hl,r.wrapT=hl,r.magFilter=il,r.minFilter=il,r.needsUpdate=!0,r}var e5=Date.UTC(2e3,0,1,12,0,0),t5=new ul(typeof window<`u`?window.innerWidth:1280,typeof window<`u`?window.innerHeight:720);function n5(e,t){t5.set(e,t)}function r5(e){let t=new K(4.65,64,64),n={uTime:{value:0}},i=dx(n);P.loadTexture(`/assets/textures/sun.jpg`,i,`Sun`);let a=new W(t,i);e.add(a),a.userData.customUniforms=n;let o=new ra;o.setPositions([0,-11.625,0,0,11.625,0]);let s=new ta({color:0xffffff,transparent:!0,opacity:.8,linewidth:3,resolution:t5}),c=new ia(o,s);return c.visible=r.showAxes,c.raycast=()=>{},a.add(c),a.axisLine=c,a}function i5(e,t,n){let i=[],a=[],o=r5(e);return[...lx,...ux].forEach(o=>{let s=new H;o.visible===!1&&(s.visible=!1),e.add(s);let l=o.radius||1,u;o.name===`Arrokoth`?(u=s5(l),u.userData.preserveCustomShape=!0):(u=new K(l,48,36),o.name===`Haumea`&&(u.scale(1.38,.72,1.05),u.userData.preserveCustomShape=!0));let d=new sl({color:o.color,roughness:o.name===`Planet Nine`?.55:.88,metalness:.04});if(r_(d),o.texture)P.loadTexture(o.texture,d,o.name);else if(o.name!==`Tesla Roadster`){let e=c5(o.name,o.color);e&&(d.map=e,d.color.setHex(0xffffff),d.needsUpdate=!0)}let f=new W(u,d);f.castShadow=!0,f.receiveShadow=!0,s.add(f),o.name===`Tesla Roadster`&&(f.visible=!1),f.scale.setScalar(r.planetScale);let p=c(o.name);if(p&&n&&(f.userData.s2Globe=new ge({planetId:p,parentMesh:f,bodyRadius:l,renderer:n})),o.axialTilt!=null){let e=o.axialTilt*Math.PI/180;f.rotation.z=e,o.name===`Earth`&&(f.rotation.z=0)}let m=l*2.5,h=new ra;h.setPositions([0,-m,0,0,m,0]);let g=new ta({color:0xffffff,transparent:!0,opacity:.8,linewidth:3,resolution:t5}),_=new ia(h,g);if(_.visible=r.showAxes,_.raycast=()=>{},f.add(_),o.axisLine=_,o.name===`Earth`?f.layers.set(1):f.layers.set(0),o.name===`Earth`&&o.cloudTexture&&o.radius){let e=new K(o.radius*1.008,64,64),t=new sl({color:0xf2f7ff,transparent:!0,opacity:.45,roughness:.95,metalness:0,depthWrite:!1});r_(t);let n=new W(e,t);n.name=`EarthProxyClouds`,n.visible=!1,n.layers.set(1),P.loadTexture(o.cloudTexture,t,`Earth Clouds`,!1,null,`alphaMap`,()=>{let e=f.userData.s2Globe;n&&!e?.getStatus().revealed&&(n.visible=r.showPlanets&&r.earthClouds)}),f.add(n),o.cloudMesh=n}let v=new H;s.add(v),fx(o,f);let y=h0(o,t),b={group:s,mesh:f,data:o,moons:i0(o,s,v,e,n),orbitLinesGroup:v,orbitLine:y};i.push(b),o.type===`dwarf`&&a.push(b)}),{planets:i,sun:o,dwarfPlanets:a}}var a5=``;function o5(e,t=null,n=null,i=null,a=null){let o=`${r.date.getTime()}|${r.coordinateSystem}|${r.planetScale}|${r.sunScale}|${r.capMoonOrbits}|${r.showPlanetColors}|${e.length}`;if(o===a5)return;a5=o;let s={x:0,y:0,z:0};if(r.coordinateSystem===`Geocentric`||r.coordinateSystem===`Tychonic`){let e=fs(_s.Earth,r.date);s={x:e.x,y:e.y,z:e.z}}else if(r.coordinateSystem===`Barycentric`){let e=fs(_s.SSB,r.date);s={x:e.x,y:e.y,z:e.z}}if(t){t.position.set(-s.x*50,-s.z*50,s.y*50),i&&i.position.copy(t.position),n&&n.position.copy(t.position);let e=(r.date.getTime()-e5)/36e5,a=e/600*2*Math.PI;t.rotation.y=a,t.userData.customUniforms&&(t.userData.customUniforms.uTime.value=e*.1%1e4)}let c=e.find(e=>e.orbitLine)?.orbitLine;if(c?.parent){let e=c.parent;t&&e.position.copy(t.position)}e.forEach(i=>{let o={x:0,y:0,z:0};if(i.data.body){let e=i.data.body;o=fs(_s[e],r.date)}else i.data.elements&&(o=d(i.data.elements,r.date));let c=o.x-s.x,l=o.y-s.y,u=o.z-s.z;if(i.mesh.position.x=c*50,i.mesh.position.z=-l*50,i.mesh.position.y=u*50,i.data.name===`Earth`&&n){n.target=i.mesh;let e=(i.data.radius||1)*r.planetScale,a=Math.max(t?i.mesh.position.distanceTo(t.position):i.mesh.position.length(),e*2),o=e*4,s=Math.min(Math.PI/3,Math.atan(o/a)*1.2);Math.abs(n.angle-s)>1e-5&&(n.angle=s,n.shadow.camera.updateProjectionMatrix())}if(!r.stop&&i.data.cloudMesh){let e=(r.date.getTime()-e5)/36e5/240*2*Math.PI;i.data.cloudMesh.rotation.y=e}i.orbitLinesGroup&&i.orbitLinesGroup.position.copy(i.mesh.position);let f=p_(i.data.name,r.date);if(f)i.mesh.quaternion.copy(f);else if(i.data.rotationPeriod){let e=(r.date.getTime()-e5)/36e5/i.data.rotationPeriod*2*Math.PI;i.mesh.rotation.y=e}let p=+(i.data.name===`Earth`);i.mesh.layers.mask!==1<<p&&i.mesh.layers.set(p),a0(i,e,a),i.moons&&i.moons.forEach(e=>{e.mesh.layers.mask!==1<<p&&e.mesh.layers.set(p)})})}function s5(e){let t=(t,n,r,i,a,o)=>{let s=new K(e,32,24),c=s.attributes.position;for(let s=0;s<c.count;s++){let l=c.getX(s)/e,u=c.getY(s)/e,d=c.getZ(s)/e,f=1+.055*Math.sin(l*6.5+o+u*5.2)*Math.cos(d*6.1-o)+.03*Math.cos(l*13-d*11+o);c.setXYZ(s,(l*t*f+i)*e,(u*n*f+a)*e,d*r*f*e)}return s.computeVertexNormals(),s},n=t(.95,.48,.88,-.62,0,1.3),r=t(.68,.42,.66,.78,.04,4.7),i=n.attributes.position,a=n.attributes.normal,o=n.attributes.uv,s=n.index,c=r.attributes.position,l=r.attributes.normal,u=r.attributes.uv,d=r.index,f=i.count+c.count,p=new Float32Array(f*3),m=new Float32Array(f*3),h=new Float32Array(f*2);p.set(i.array,0),p.set(c.array,i.count*3),m.set(a.array,0),m.set(l.array,a.count*3),h.set(o.array,0),h.set(u.array,o.count*2);let g=new Uint32Array(s.count+d.count);g.set(s.array,0);for(let e=0;e<d.count;e++)g[s.count+e]=d.getX(e)+i.count;n.dispose(),r.dispose();let _=new Y;return _.setAttribute(`position`,new J(p,3)),_.setAttribute(`normal`,new J(m,3)),_.setAttribute(`uv`,new J(h,2)),_.setIndex(new J(g,1)),_}function c5(e,t){if(typeof document>`u`)return null;let n=document.createElement(`canvas`);n.width=512,n.height=256;let r=n.getContext(`2d`);if(!r)return null;let i=new q(t),a=Math.round(i.r*255),o=Math.round(i.g*255),s=Math.round(i.b*255),c=0x811c9dc5;for(let t=0;t<e.length;t++)c^=e.charCodeAt(t),c=Math.imul(c,16777619)>>>0;let l=()=>(c=Math.imul(c,1664525)+0x3c6ef35f>>>0)/4294967296;if(e===`Planet Nine`){let e=r.createLinearGradient(0,0,0,256);e.addColorStop(0,`#1e356e`),e.addColorStop(.22,`#2d57b0`),e.addColorStop(.42,`#4379db`),e.addColorStop(.52,`#294c9e`),e.addColorStop(.72,`#3c71d4`),e.addColorStop(1,`#192d5c`),r.fillStyle=e,r.fillRect(0,0,512,256);for(let e=0;e<42;e++){let e=l()*256,t=2+l()*10,n=.06+l()*.14;r.fillStyle=l()>.45?`rgba(170, 215, 255, ${n})`:`rgba(18, 34, 82, ${n})`,r.fillRect(0,e,512,t)}for(let e=0;e<6;e++){let e=l()*512,t=40+l()*176,n=14+l()*28,i=5+l()*9;r.fillStyle=`rgba(190, 228, 255, 0.22)`,r.beginPath(),r.ellipse(e,t,n,i,0,0,Math.PI*2),r.fill()}}else{r.fillStyle=`rgb(${a}, ${o}, ${s})`,r.fillRect(0,0,512,256);for(let e=0;e<95;e++){let e=l()*512,t=256*(.08+l()*.84),n=12+l()*48,i=Math.max(.32,Math.sin(t/256*Math.PI)),c=n/i,u=(l()-.5)*65,d=Math.max(0,Math.min(255,Math.round(a+u))),f=Math.max(0,Math.min(255,Math.round(o+u*.9))),p=Math.max(0,Math.min(255,Math.round(s+u*.85)));for(let a of[-512,0,512]){let o=e+a;if(o+c<0||o-c>512)continue;r.save(),r.translate(o,t),r.scale(1/i,1);let s=r.createRadialGradient(0,0,0,0,0,n);s.addColorStop(0,`rgba(${d}, ${f}, ${p}, 0.35)`),s.addColorStop(1,`rgba(${d}, ${f}, ${p}, 0.0)`),r.fillStyle=s,r.beginPath(),r.arc(0,0,n,0,Math.PI*2),r.fill(),r.restore()}}let t=e===`Arrokoth`?45:85;for(let e=0;e<t;e++){let e=l()*512,t=256*(.14+l()*.72),n=2+l()*13,i=n/Math.max(.28,Math.sin(t/256*Math.PI)),a=.14+l()*.16,o=.12+l()*.18;for(let s of[-512,0,512]){let c=e+s;c+i+2<0||c-i-2>512||(r.strokeStyle=`rgba(255, 245, 235, ${a})`,r.lineWidth=1.2,r.beginPath(),r.ellipse(c,t,i,n,0,0,Math.PI*2),r.stroke(),r.fillStyle=`rgba(18, 12, 10, ${o})`,r.beginPath(),r.ellipse(c,t,i*.78,n*.78,0,0,Math.PI*2),r.fill())}}if(e===`Arrokoth`){let e=r.createLinearGradient(215.04,0,296.96,0);e.addColorStop(0,`rgba(245, 224, 206, 0.0)`),e.addColorStop(.5,`rgba(245, 224, 206, 0.42)`),e.addColorStop(1,`rgba(245, 224, 206, 0.0)`),r.fillStyle=e,r.fillRect(215.04,0,81.92,256)}}let u=new nl(n);return u.colorSpace=nu,u.wrapS=ll,u.wrapT=hl,u.needsUpdate=!0,u}var l5=new class{listeners=new Map;windowBridges=new Map;emitting=new Set;on(e,t){let n=this.listeners.get(e);n||(n=new Set,this.listeners.set(e,n));let r=t;if(n.add(r),typeof window<`u`&&!this.windowBridges.has(e)){let t=t=>{if(this.emitting.has(e))return;let n=t.detail,r=this.listeners.get(e);if(r)for(let e of Array.from(r))e(n)};window.addEventListener(String(e),t),this.windowBridges.set(e,t)}return()=>{if(n?.delete(r),n&&n.size===0){this.listeners.delete(e);let t=this.windowBridges.get(e);t&&typeof window<`u`&&window.removeEventListener(String(e),t),this.windowBridges.delete(e)}}}emit(e,...t){let n=t[0],r=this.listeners.get(e);if(r)for(let e of Array.from(r))e(n);if(typeof window<`u`&&typeof CustomEvent<`u`){this.emitting.add(e);try{window.dispatchEvent(n===void 0?new CustomEvent(String(e)):new CustomEvent(String(e),{detail:n}))}finally{this.emitting.delete(e)}}}clear(){if(typeof window<`u`)for(let[e,t]of this.windowBridges.entries())window.removeEventListener(String(e),t);this.windowBridges.clear(),this.listeners.clear()}listenerCount(e){if(e!==void 0)return this.listeners.get(e)?.size??0;let t=0;for(let e of this.listeners.values())t+=e.size;return t}};function u5(){let e=new rl,t=new hc(60,window.innerWidth/window.innerHeight,1e-7,1e14);t.position.set(0,200,400),t.up.set(0,1,0),t.lookAt(0,0,0);let n=new gl({antialias:!0,logarithmicDepthBuffer:!0});n.setSize(window.innerWidth,window.innerHeight),n.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),n.toneMapping=4,n.toneMappingExposure=1,n.shadowMap.enabled=!0,n.shadowMap.type=1,document.body.appendChild(n.domElement);let r=null;n.domElement.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),r||(r=document.createElement(`div`),r.id=`webgl-context-lost-banner`,Object.assign(r.style,{position:`fixed`,top:`50%`,left:`50%`,transform:`translate(-50%, -50%)`,padding:`14px 22px`,borderRadius:`12px`,background:`rgba(8, 12, 22, 0.92)`,border:`1px solid rgba(120, 195, 255, 0.35)`,color:`#e8f4ff`,fontSize:`13px`,zIndex:`100000`,backdropFilter:`blur(12px)`,pointerEvents:`none`}),r.textContent=`WebGL context paused — restoring 3D graphics…`,document.body.appendChild(r)),l5.emit(`whiterabbit:webgl-context-lost`)},!1),n.domElement.addEventListener(`webglcontextrestored`,()=>{r?.remove(),r=null,n.setSize(window.innerWidth,window.innerHeight),l5.emit(`whiterabbit:webgl-context-restored`)},!1),P.setupKTX2(n);let i=new cl(3355443,.5);i.layers.enable(1),e.add(i);let a=new dc(0xffffff,2,0,0);a.layers.set(0);let o=new iu(0xffffff,2);o.position.set(0,0,0),o.castShadow=!0,o.layers.set(1),o.shadow.mapSize.width=2048,o.shadow.mapSize.height=2048,o.shadow.bias=-1e-5,o.shadow.camera.near=.1,o.shadow.camera.far=500,o.angle=Math.PI/8,o.penumbra=.1,o.decay=0,o.distance=1e3,t.layers.enable(0),t.layers.enable(1);let s=new H;e.add(s);let c=new H;return e.add(c),{scene:e,camera:t,renderer:n,orbitGroup:s,zodiacGroup:c,sunLight:a,shadowLight:o,ambientLight:i}}function d5(e){let t=e;return t?t.tagName===`INPUT`||t.tagName===`TEXTAREA`||t.tagName===`SELECT`||!!t.isContentEditable:!1}function f5(e){let t=e.trim().toLowerCase();return t===`#farah`||t.startsWith(`#farah&`)||t.startsWith(`#farah/`)}var p5=class{deps;cleanups=[];aliceCockpit=null;farahEasterEgg=null;stellariumSky=null;vrMode=null;aliceLoading=null;farahLoading=null;stellariumLoading=null;vrLoading=null;farahKeyBuf=``;farahLastKey=0;onAliceBootstrapKey;onFarahBootstrapKey;onFarahBootstrapHash;constructor(e){this.deps=e,this.onAliceBootstrapKey=e=>{e.ctrlKey||e.metaKey||e.repeat||d5(e.target)||(e.code===`KeyK`?(e.preventDefault(),this.ensureAliceCockpit().then(e=>e?.toggleCockpit())):e.code===`KeyL`&&(e.preventDefault(),this.ensureAliceCockpit().then(e=>e?.toggleHeadlamp())))},this.onFarahBootstrapKey=e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.key.length!==1||d5(e.target))return;let t=e.key.toLowerCase();if(t<`a`||t>`z`){this.farahKeyBuf=``;return}let n=performance.now();n-this.farahLastKey>3e3&&(this.farahKeyBuf=``),this.farahLastKey=n,this.farahKeyBuf=(this.farahKeyBuf+t).slice(-5),this.farahKeyBuf===`farah`&&(this.farahKeyBuf=``,this.ensureFarahEasterEgg(!0))},this.onFarahBootstrapHash=()=>{typeof window<`u`&&f5(window.location.hash)&&this.ensureFarahEasterEgg(!0)},this.attachTriggers()}attachTriggers(){typeof window<`u`&&(window.addEventListener(`keydown`,this.onAliceBootstrapKey),window.addEventListener(`keydown`,this.onFarahBootstrapKey),window.addEventListener(`hashchange`,this.onFarahBootstrapHash),this.cleanups.push(()=>{window.removeEventListener(`keydown`,this.onAliceBootstrapKey),window.removeEventListener(`keydown`,this.onFarahBootstrapKey),window.removeEventListener(`hashchange`,this.onFarahBootstrapHash)}),f5(window.location.hash)&&this.ensureFarahEasterEgg(!1)),this.cleanups.push(l5.on(`whiterabbit:toggle-cockpit`,()=>{this.ensureAliceCockpit().then(e=>e?.toggleCockpit())}),l5.on(`whiterabbit:toggle-headlamp`,()=>{this.ensureAliceCockpit().then(e=>e?.toggleHeadlamp())}),l5.on(`whiterabbit:enter-sky-view`,e=>{e?.bodyName&&this.ensureStellariumSky().then(t=>t?.enterForBody(e.bodyName))}),l5.on(`whiterabbit:camera-mode-changed`,e=>{e?.mode===`surface`&&this.ensureStellariumSky()}),l5.on(`toggle-vr-mode`,()=>{this.ensureVRMode().then(e=>e?.toggleVR())}))}ensureAliceCockpit(){return this.aliceCockpit?Promise.resolve(this.aliceCockpit):(this.aliceLoading||=(typeof window<`u`&&window.removeEventListener(`keydown`,this.onAliceBootstrapKey),eo(async()=>{let{AliceCockpitController:e}=await import(`./aliceCockpit-Bt8MGbwa.js`);return{AliceCockpitController:e}},__vite__mapDeps([6,1,3,2,4,5,7,8,9])).then(({AliceCockpitController:e})=>(this.aliceCockpit=new e(this.deps.camera,this.deps.controls,this.deps.scene),this.deps.subsystems.register({name:`aliceCockpit`,update:()=>this.aliceCockpit?.update()}),this.aliceCockpit)).catch(e=>(I.error(`Failed to lazy-load AliceCockpitController:`,e),this.aliceLoading=null,null))),this.aliceLoading)}ensureFarahEasterEgg(e=!1){return this.farahEasterEgg?(e&&this.farahEasterEgg.trigger(),Promise.resolve(this.farahEasterEgg)):(this.farahLoading||=(typeof window<`u`&&(window.removeEventListener(`keydown`,this.onFarahBootstrapKey),window.removeEventListener(`hashchange`,this.onFarahBootstrapHash)),eo(async()=>{let{FarahEasterEggController:e}=await import(`./farahEasterEgg-DhmmZKSk.js`);return{FarahEasterEggController:e}},__vite__mapDeps([10,1])).then(({FarahEasterEggController:t})=>{this.farahEasterEgg=new t(this.deps.composition.foregroundScene,this.deps.camera),this.deps.subsystems.register({name:`farahEasterEgg`,update:e=>this.farahEasterEgg?.update(e.delta)});let n=typeof window<`u`&&f5(window.location.hash);return e&&!n&&this.farahEasterEgg.trigger(),this.farahEasterEgg}).catch(e=>(I.error(`Failed to lazy-load FarahEasterEggController:`,e),this.farahLoading=null,null))),this.farahLoading)}ensureStellariumSky(){return this.stellariumSky?Promise.resolve(this.stellariumSky):(this.stellariumLoading||=eo(async()=>{let{StellariumSkyController:e}=await import(`./stellariumSky-DMQF7JaX.js`);return{StellariumSkyController:e}},__vite__mapDeps([11,1,3,2,4,5,8,7,9])).then(({StellariumSkyController:e})=>(this.stellariumSky=new e({worldScene:this.deps.composition.worldScene,camera:this.deps.camera,controls:this.deps.controls,planets:this.deps.planets,sun:this.deps.sun,starsRef:this.deps.starsRef,getHideableSkyGroups:this.deps.getHideableSkyGroups,onSceneSync:this.deps.onSceneSync}),this.deps.subsystems.register({name:`stellariumSky`,update:e=>this.stellariumSky?.update(e.delta)}),this.stellariumSky)).catch(e=>(I.error(`Failed to lazy-load StellariumSkyController:`,e),this.stellariumLoading=null,null)),this.stellariumLoading)}ensureVRMode(){return this.vrMode?Promise.resolve(this.vrMode):(this.vrLoading||=eo(async()=>{let{VRModeController:e}=await import(`./vrMode-CyRyqG8c.js`);return{VRModeController:e}},__vite__mapDeps([12,3,2,1,4,5])).then(({VRModeController:e})=>(this.vrMode=new e({renderer:this.deps.renderer,worldScene:this.deps.composition.worldScene,camera:this.deps.camera,controls:this.deps.controls,planets:this.deps.planets,sun:this.deps.sun}),this.vrMode)).catch(e=>(I.error(`Failed to lazy-load VRModeController:`,e),this.vrLoading=null,null)),this.vrLoading)}getLoadedStatus(){return{aliceCockpit:!!this.aliceCockpit,farahEasterEgg:!!this.farahEasterEgg,stellariumSky:!!this.stellariumSky,vrMode:!!this.vrMode}}dispose(){for(let e=this.cleanups.length-1;e>=0;e--)this.cleanups[e]();this.cleanups.length=0}};function m5(e){let{sun:t,planets:n}=e;t.scale.setScalar(r.sunScale);for(let e of n){e.mesh.scale.setScalar(r.planetScale);for(let t of e.moons??[])t.mesh.scale.setScalar(r.planetScale)}e.orbitGroup&&e.relativeOrbitGroup&&(fo(e.orbitGroup,e.relativeOrbitGroup,n,t),di(e.orbitGroup,n,null),nr(e.orbitGroup,e.relativeOrbitGroup,n)),e.universeGroup&&(gr(r.referencePlane,e.universeGroup),hr(e.universeGroup,r.sunScale)),fr(n),mr(r.showMagneticFields,e.magneticFieldsGroup,n,null);let i=t.parent,a=i?.getObjectByName(`SunMagneticFieldBasic`);a&&(a.visible=r.showSunMagneticFieldBasic);let o=i?.getObjectByName(`MagneticField`);o&&(o.visible=r.showSunMagneticField),lr(r.showAxes,t,n),_n(r.showHabitableZone,e.habitableZone),_r(r.showSun,t),tr(r.showPlanets,n),dn(r.showDwarfPlanets,n),gn(r.showLargestMoons,n,`largest`),gn(r.showMajorMoons,n,`major`),gn(r.showSmallMoons,n,`small`),rr(e.zodiacGroup,e.asterismsGroup),ea(e.constellationsGroup),cr(r.showZodiacSigns,e.zodiacSignsGroup);let s=e.starsRef.value;s?.userData.manager&&(s.userData.manager.setBrightness(r.starBrightness),s.userData.manager.setSaturation(r.starSaturation),s.userData.manager.setMagnitudeLimit(r.magnitudeLimit));let c=e.getMilkyWay(),u=e.getMilkyWay3D();c?.setVisible(r.showMilkyWay),u?.setVisible(r.showMilkyWay),c?.setBrightness(r.milkyWayBrightness??.45),u?.setBrightness(r.milkyWayBrightness??.45);let d=e.getDeepSkyGroup();d&&(d.visible=r.showDeepSky),e.renderer&&(e.renderer.toneMappingExposure=r.gamma),e.getSmallBodies()?.setVisible(r.showSmallBodies),e.getEarthConstellations()?.setVisible(r.showEarthConstellations),e.getEarthConstellations()?.setDebrisVisible(r.showEarthDebris),e.getSolarBoundaries()?.setHeliosphereVisible(r.showHeliosphere),e.getSolarBoundaries()?.setOortCloudVisible(r.showOortCloud),e.getSpacecraftFleets()?.setVisible(r.showSpacecraftFleets),e.getExoplanets()?.setVisible(r.showExoplanets),l(),ot();let f=n.find(e=>e.data.name===`Tesla Roadster`);if(f){let e=r.showMissions.teslaRoadster;f.group&&(f.group.visible=e),f.orbitLine&&(f.orbitLine.visible=e)}}var h5=new class{target;listeners=new Map;constructor(e=r){this.target=e}get(e){return this.target[e]}set(e,t,n=!1){let r=this.target[e];if(Object.is(r,t))return;this.target[e]=t;let i=this.listeners.get(e);if(i)for(let e of Array.from(i))e(t,r);n&&l5.emit(`whiterabbit:display-sync`)}patch(e,t=!0){let n=!1;for(let t of Object.keys(e)){let r=e[t];if(r===void 0)continue;let i=this.target[t];if(!Object.is(i,r)){this.target[t]=r,n=!0;let e=this.listeners.get(t);if(e)for(let t of Array.from(e))t(r,i)}}n&&t&&l5.emit(`whiterabbit:display-sync`)}subscribe(e,t){let n=this.listeners.get(e);n||(n=new Set,this.listeners.set(e,n));let r=t;return n.add(r),()=>{n?.delete(r),n&&n.size===0&&this.listeners.delete(e)}}}(r),g5=class{entries=[];timingsMs=new Map;profilingEnabled=!1;register(e){return this.entries.some(t=>t.name===e.name)||this.entries.push(e),this}unregister(e,t=!1){let n=this.entries.findIndex(t=>t.name===e);if(n===-1)return!1;let[r]=this.entries.splice(n,1);return this.timingsMs.delete(e),t&&r.dispose?.(),!0}get(e){return this.entries.find(t=>t.name===e)}listNames(){return this.entries.map(e=>e.name)}updateAll(e){let t=this.profilingEnabled&&typeof performance<`u`?performance:null;for(let n=0;n<this.entries.length;n++){let r=this.entries[n];if(t){let n=t.now();r.update(e),this.timingsMs.set(r.name,t.now()-n)}else r.update(e)}}getTimingsSnapshot(){let e={};for(let[t,n]of this.timingsMs.entries())e[t]=Number(n.toFixed(3));return e}disposeAll(){for(let e=this.entries.length-1;e>=0;e--)this.entries[e].dispose?.();this.entries.length=0,this.timingsMs.clear()}},_5=class{renderer;worldCamera;backgroundScene;worldScene;foregroundScene;backgroundCamera;foregroundCamera;lastFrameStats={totalCalls:0,totalTriangles:0,totalPoints:0,totalLines:0,bgCalls:0,worldCalls:0,fgCalls:0};constructor(e,t){this.renderer=e,this.worldCamera=t,this.backgroundScene=new rl,this.backgroundCamera=t.clone(),this.backgroundCamera.near=1e-7,this.backgroundCamera.far=1e14,this.worldScene=new rl,this.foregroundScene=new rl,this.foregroundCamera=t.clone(),this.foregroundCamera.near=1e-10,this.foregroundCamera.far=1e6,this.renderer.autoClear=!1,I.log(`CompositionManager initialized`)}updateCameras(){let e=this.worldCamera.aspect,t=this.worldCamera.fov;this.backgroundCamera.quaternion.copy(this.worldCamera.quaternion),this.backgroundCamera.position.set(0,0,0),(this.backgroundCamera.aspect!==e||this.backgroundCamera.fov!==t)&&(this.backgroundCamera.aspect=e,this.backgroundCamera.fov=t,this.backgroundCamera.updateProjectionMatrix()),this.foregroundCamera.position.set(0,0,0),this.foregroundCamera.quaternion.copy(this.worldCamera.quaternion),(this.foregroundCamera.aspect!==e||this.foregroundCamera.fov!==t)&&(this.foregroundCamera.aspect=e,this.foregroundCamera.fov=t,this.foregroundCamera.updateProjectionMatrix())}hasVisibleForegroundRenderables(){let e=this.foregroundScene.children;for(let t=0;t<e.length;t++){let n=e[t];if(n.visible&&!n.isLight&&(n.children.length!==0||n.isMesh||n.isPoints||n.isLine||n.isSprite))return!0}return!1}resize(e,t){this.renderer.setSize(e,t);let n=e/t;this.worldCamera.aspect=n,this.worldCamera.updateProjectionMatrix(),this.backgroundCamera.aspect=n,this.backgroundCamera.updateProjectionMatrix(),this.foregroundCamera.aspect=n,this.foregroundCamera.updateProjectionMatrix()}render(){if(this.renderer.xr.isPresenting){this.renderer.clear(),this.renderer.render(this.backgroundScene,this.worldCamera),this.renderer.clearDepth(),this.renderer.render(this.worldScene,this.worldCamera),this.hasVisibleForegroundRenderables()&&(this.renderer.clearDepth(),this.renderer.render(this.foregroundScene,this.worldCamera));return}this.updateCameras(),this.renderer.clear();let e=this.renderer.info.render,t=this.lastFrameStats;this.renderer.render(this.backgroundScene,this.backgroundCamera),t.bgCalls=e.calls;let n=e.calls,r=e.triangles,i=e.points,a=e.lines;this.renderer.clearDepth(),this.renderer.render(this.worldScene,this.worldCamera),t.worldCalls=e.calls,n+=e.calls,r+=e.triangles,i+=e.points,a+=e.lines,t.fgCalls=0,this.hasVisibleForegroundRenderables()&&(this.renderer.clearDepth(),this.renderer.render(this.foregroundScene,this.foregroundCamera),t.fgCalls=e.calls,n+=e.calls,r+=e.triangles,i+=e.points,a+=e.lines),t.totalCalls=n,t.totalTriangles=r,t.totalPoints=i,t.totalLines=a}},e7=class{scene;composition;camera;renderer;controls;universeGroup;skyBackdropGroup;deepSpace3DGroup;config;planets;sun;orbitGroup;relativeOrbitGroup;zodiacGroup;starsRef;milkyWay;milkyWay3D;starCloseup;skyTileStreamer;starOctreeStreamer;proceduralGalaxyStars;binaryStarOrbits;deepSkyGroup;uiControls;rabbit;cameraNavigation;nomenclature;smallBodies;solarBoundaries;earthConstellations;earthGeoLayers;earthPcGlobe;earthScienceLayers;earthAtmosphereFlow;earthMapOverlay;planetaryCutaways;solarSystemRealism;spacecraftFleets;exoplanets;extragalactic;realGalaxyCatalog;proceduralUniverseGalaxies;galaxyCloseup3D;galacticDeepSky3D;tourEngine;clock;magneticFieldTime;shadowLight;sunLight;magneticFieldsGroup;missionGroup;cleanupMissionInteraction;stats;ambientLight;worldHeadlampLight;fgHeadlampLight;tempHeadlampDir;frameCount;currentFps;fpsAccumTime;fpsAccumFrames;frameDeltaRing;cpuUpdateRing;renderMsRing;perfRingIdx;perfRingCount;lastPerfFrameTs;perfCaptureEnabled;boundOnWindowResize;fgSunLightCache;sunFieldCache;sunFieldBasicCache;subsystems;store;lazySubsystems;cleanups;frameCtx;tempSunWorldPos;galacticCenterLocal;tempGalacticPivot;constructor(){this.scene=null,this.composition=null,this.camera=null,this.renderer=null,this.controls=null,this.universeGroup=null,this.skyBackdropGroup=null,this.deepSpace3DGroup=null,this.config=r,this.planets=[],this.sun=null,this.orbitGroup=null,this.relativeOrbitGroup=null,this.zodiacGroup=null,this.starsRef={value:null},this.milkyWay=null,this.milkyWay3D=null,this.starCloseup=null,this.skyTileStreamer=null,this.starOctreeStreamer=null,this.proceduralGalaxyStars=null,this.binaryStarOrbits=null,this.deepSkyGroup=null,this.uiControls=null,this.rabbit=null,this.cameraNavigation=null,this.nomenclature=null,this.smallBodies=null,this.solarBoundaries=null,this.earthConstellations=null,this.earthGeoLayers=null,this.earthPcGlobe=null,this.earthScienceLayers=null,this.earthAtmosphereFlow=null,this.earthMapOverlay=null,this.planetaryCutaways=null,this.solarSystemRealism=null,this.spacecraftFleets=null,this.exoplanets=null,this.extragalactic=null,this.realGalaxyCatalog=null,this.proceduralUniverseGalaxies=null,this.galaxyCloseup3D=null,this.galacticDeepSky3D=null,this.tourEngine=null,this.clock=new pl,this.magneticFieldTime=0,this.shadowLight=null,this.sunLight=null,this.magneticFieldsGroup=null,this.missionGroup=null,this.cleanupMissionInteraction=null,this.stats=null,this.ambientLight=null,this.worldHeadlampLight=null,this.fgHeadlampLight=null,this.tempHeadlampDir=new V,this.frameCount=0,this.currentFps=0,this.fpsAccumTime=0,this.fpsAccumFrames=0,this.frameDeltaRing=new Float32Array(120),this.cpuUpdateRing=new Float32Array(120),this.renderMsRing=new Float32Array(120),this.perfRingIdx=0,this.perfRingCount=0,this.lastPerfFrameTs=0,this.perfCaptureEnabled=!1,this.boundOnWindowResize=this.onWindowResize.bind(this),this.fgSunLightCache=null,this.sunFieldCache=null,this.sunFieldBasicCache=null,this.subsystems=new g5,this.store=h5,this.lazySubsystems=null,this.cleanups=[],this.frameCtx=null,this.tempSunWorldPos=new V,this.galacticCenterLocal=mu(),this.tempGalacticPivot=new V}onWindowResize(){if(!this.camera||!this.renderer||!this.composition)return;this.composition.resize(window.innerWidth,window.innerHeight),nn(window.innerWidth,window.innerHeight),co(window.innerWidth,window.innerHeight),c0(window.innerWidth,window.innerHeight),us(window.innerWidth,window.innerHeight),__(window.innerWidth,window.innerHeight),n5(window.innerWidth,window.innerHeight);let e=this.starsRef.value?.userData?.manager;e?.pixelRatioUniform&&(e.pixelRatioUniform.value=Math.min(window.devicePixelRatio||1,2))}async init(){try{this.stats=new cu.default,this.stats.dom.style.display=`none`,this.stats.dom.id=`fps-stats`,document.body.appendChild(this.stats.dom),I.log(`White Rabbit Version: 1.3 (Class-based Init)`);let e=document.getElementById(`loading`);e&&(e.textContent=`Initializing... (Base: /)`),e&&(e.textContent=`Creating Scene...`);let{scene:t,camera:n,renderer:a,orbitGroup:o,zodiacGroup:c,sunLight:u,shadowLight:d,ambientLight:f}=u5();this.scene=t,this.camera=n,this.renderer=a,this.orbitGroup=o,this.zodiacGroup=c,this.shadowLight=d,this.sunLight=u,this.ambientLight=f,this.composition=new _5(a,n),this.composition.worldScene=t;let p=u.clone();p.name=`ForegroundSunLight`,this.composition.foregroundScene.add(p),window.scene=t,this.universeGroup=new H,this.composition.worldScene.add(this.universeGroup),this.skyBackdropGroup=new H,this.skyBackdropGroup.name=`SkyBackdropGroup`,this.composition.backgroundScene.add(this.skyBackdropGroup),this.deepSpace3DGroup=new H,this.deepSpace3DGroup.name=`DeepSpace3DGroup`,this.composition.backgroundScene.add(this.deepSpace3DGroup),this.universeGroup.add(u),this.universeGroup.add(d),this.worldHeadlampLight=new pc(0xf4f8ff,0),this.composition.worldScene.add(this.worldHeadlampLight),this.composition.worldScene.add(this.worldHeadlampLight.target),this.fgHeadlampLight=new pc(0xf4f8ff,0),this.composition.foregroundScene.add(this.fgHeadlampLight),this.composition.foregroundScene.add(this.fgHeadlampLight.target),this.universeGroup.add(o),this.deepSpace3DGroup.add(c),t&&this.universeGroup&&(this.controls=new uu(n,a.domElement,t,this.universeGroup),this.controls.update()),this.controls&&(this.controls.enableDamping=!0,this.controls.dampingFactor=.05,typeof this.controls.setGizmosVisible==`function`&&this.controls.setGizmosVisible(!1)),this.controls&&(window.controls=this.controls);let h=new H;this.deepSpace3DGroup.add(h),h.visible=r.showAsterisms,c.visible=r.showZodiacs;let g=new H;this.deepSpace3DGroup.add(g),g.visible=r.showConstellations;let _=new ic,v=t2(this.skyBackdropGroup,_),y=_g(this.universeGroup);e&&(e.textContent=`Loading Planets...`);let{planets:b,sun:x}=i5(this.universeGroup,o,a);this.planets=b,this.sun=x,this.setupMagneticFields(),this.relativeOrbitGroup=new H,this.universeGroup.add(this.relativeOrbitGroup),this.starCloseup=pm(this.scene),e&&(e.textContent=`Setting up GUI...`),this.controls&&this.magneticFieldsGroup&&this.universeGroup&&(this.uiControls=ab(b,x,o,this.relativeOrbitGroup,c,h,this.starsRef,a,n,this.controls,v,y,this.magneticFieldsGroup,this.universeGroup,g,this.ambientLight),_a()),_y(n,b,x,this.starsRef,c,h);let C=()=>m5({sun:x,planets:b,orbitGroup:this.orbitGroup,relativeOrbitGroup:this.relativeOrbitGroup,universeGroup:this.universeGroup,magneticFieldsGroup:this.magneticFieldsGroup,habitableZone:y,zodiacGroup:c,asterismsGroup:h,constellationsGroup:g,zodiacSignsGroup:v,starsRef:this.starsRef,renderer:this.renderer,getMilkyWay:()=>this.milkyWay,getMilkyWay3D:()=>this.milkyWay3D,getDeepSkyGroup:()=>this.deepSkyGroup,getSmallBodies:()=>this.smallBodies,getEarthConstellations:()=>this.earthConstellations,getSolarBoundaries:()=>this.solarBoundaries,getSpacecraftFleets:()=>this.spacecraftFleets,getExoplanets:()=>this.exoplanets});if(this.controls){if(pt(n,this.controls,b,x),ht(),this.cameraNavigation=new oo({camera:n,controls:this.controls,domElement:a.domElement,planets:b,sun:x,onShareStateRestored:C}),this.nomenclature=new E(b,this.controls),this.subsystems.register({name:`nomenclature`,update:e=>this.nomenclature?.update(e.camera)}),this.universeGroup){this.smallBodies=new pg(this.universeGroup);let e=b.find(e=>e.data.name===`Earth`);e&&(this.earthConstellations=new or(this.universeGroup,e.mesh,e.data.radius||1)),this.spacecraftFleets=new _i(this.universeGroup,b,x),this.solarBoundaries=new gg(this.universeGroup),this.earthGeoLayers=new oi(b,this.controls),this.earthPcGlobe=new pi(b,this.controls),this.earthScienceLayers=new li(b,this.controls),this.earthAtmosphereFlow=new ui(b),this.earthMapOverlay=new ti(b),ci(b),this.planetaryCutaways=new rn(b,x,4.65),this.solarSystemRealism=new mh(x,b),this.subsystems.register({name:`earthGeoLayers`,update:e=>this.earthGeoLayers?.update(e.camera)}).register({name:`earthPcGlobe`,update:e=>this.earthPcGlobe?.update(e.camera,e.delta)}).register({name:`earthScienceLayers`,update:e=>this.earthScienceLayers?.update(e.camera,e.delta)}).register({name:`earthAtmosphereFlow`,update:e=>this.earthAtmosphereFlow?.update(e.delta)}).register({name:`earthMapOverlay`,update:e=>this.earthMapOverlay?.update(e.camera,e.sun,e.ambientLight)}).register({name:`planetaryCutaways`,update:e=>this.planetaryCutaways?.update(e.camera,e.sun,e.date)}).register(this.solarSystemRealism).register({name:`smallBodies`,update:e=>this.smallBodies?.update(e.date)}).register({name:`solarBoundaries`,update:e=>this.solarBoundaries?.update(e.delta)}).register({name:`earthConstellations`,update:e=>this.earthConstellations?.update(e.date)}).register({name:`spacecraftFleets`,update:e=>this.spacecraftFleets?.update(e.date,e.camera)})}this.deepSpace3DGroup&&(this.exoplanets=new ts(this.deepSpace3DGroup,this.scene??void 0),this.subsystems.register({name:`exoplanets`,update:e=>this.exoplanets?.update(e.date,e.virtualCamPos??void 0)})),this.scene&&(this.extragalactic=new oe(this.scene),this.realGalaxyCatalog=new m(this.scene),this.proceduralUniverseGalaxies=new te(this.scene),re(this.proceduralUniverseGalaxies),this.galaxyCloseup3D=new S(this.scene),ne(this.galaxyCloseup3D),this.galacticDeepSky3D=new ls(this.scene),this.binaryStarOrbits=new ch(this.scene),uh(this.binaryStarOrbits),this.subsystems.register(this.binaryStarOrbits).register(this.realGalaxyCatalog).register(this.proceduralUniverseGalaxies).register(this.galaxyCloseup3D).register({name:`extragalactic`,update:e=>{e.virtualCamPos&&e.universeRotation&&this.extragalactic?.update(e.camera,e.virtualCamPos,e.universeRotation)}}).register({name:`galacticDeepSky3D`,update:e=>{e.virtualCamPos&&e.universeRotation&&this.galacticDeepSky3D?.update(e.virtualCamPos,e.universeRotation,e.delta)}}),this.skyBackdropGroup&&(this.skyTileStreamer=new ix(this.skyBackdropGroup,this.starsRef),this.subsystems.register(this.skyTileStreamer)),this.composition&&(this.starOctreeStreamer=new h8(this.composition.backgroundScene,this.starsRef),this.subsystems.register(this.starOctreeStreamer),this.proceduralGalaxyStars=new em(this.composition.backgroundScene,this.starsRef),nm(this.proceduralGalaxyStars),this.subsystems.register(this.proceduralGalaxyStars)),this.lazySubsystems=new p5({renderer:a,scene:this.scene,composition:this.composition,camera:n,controls:this.controls,planets:b,sun:x,starsRef:this.starsRef,subsystems:this.subsystems,getHideableSkyGroups:()=>[this.missionGroup,this.orbitGroup,this.relativeOrbitGroup,this.spacecraftFleets?.group,this.earthConstellations?.group,this.smallBodies?.group],onSceneSync:C}),this.cleanups.push(()=>this.lazySubsystems?.dispose())),this.universeGroup&&this.orbitGroup&&this.relativeOrbitGroup&&(this.tourEngine=new so({camera:n,controls:this.controls,planets:b,sun:x,universeGroup:this.universeGroup,orbitGroup:this.orbitGroup,relativeOrbitGroup:this.relativeOrbitGroup,ambientLight:this.ambientLight,onSceneSync:C}),this.subsystems.register({name:`tourEngine`,update:e=>this.tourEngine?.update(e.camera,e.delta)})),this.cleanups.push(l5.on(`whiterabbit:layer-toggle`,e=>{e&&(e.key===`showSmallBodies`?this.smallBodies?.setVisible(e.visible):e.key===`showEarthConstellations`?this.earthConstellations?.setVisible(e.visible):e.key===`showEarthDebris`?this.earthConstellations?.setDebrisVisible(e.visible):e.key===`showHeliosphere`?this.solarBoundaries?.setHeliosphereVisible(e.visible):e.key===`showOortCloud`?this.solarBoundaries?.setOortCloudVisible(e.visible):e.key===`showSpacecraftFleets`?this.spacecraftFleets?.setVisible(e.visible):e.key===`showExoplanets`&&this.exoplanets?.setVisible(e.visible))}))}if(this.missionGroup=new H,this.universeGroup&&this.universeGroup.add(this.missionGroup),s(this.missionGroup),i(this.composition.foregroundScene),this.camera&&(this.cleanupMissionInteraction=L(this.camera,this.missionGroup,this.renderer?this.renderer.domElement:document.body)),window.updateMissions=()=>{l(),ot()},this.cleanups.push(l5.on(`mission-visibility-changed`,e=>{if(e&&e.missionId===`teslaRoadster`){let e=this.planets.find(e=>e.data.name===`Tesla Roadster`);if(e){let t=r.showMissions.teslaRoadster;e.group&&(e.group.visible=t),e.orbitLine&&(e.orbitLine.visible=t)}}})),fo(o,this.relativeOrbitGroup,b,x),this.controls&&this.magneticFieldsGroup&&this.universeGroup&&(window.SimulationControl=new lu(b,x,o,c,h,this.starsRef,n,this.controls,v,y,this.magneticFieldsGroup,this.universeGroup,this.jumpToDate)),window.addEventListener(`resize`,this.boundOnWindowResize),this.cleanups.push(()=>window.removeEventListener(`resize`,this.boundOnWindowResize)),this.onWindowResize(),this.universeGroup&&gr(r.referencePlane,this.universeGroup),typeof window<`u`&&(window.location.search.includes(`debugHud=1`)||window.location.search.includes(`selftest=`))&&this.renderer&&this.camera&&this.controls&&this.sun&&this.orbitGroup&&this.relativeOrbitGroup&&this.universeGroup){this.perfCaptureEnabled=!0,this.subsystems.profilingEnabled=!0;let e={renderer:this.renderer,camera:this.camera,controls:this.controls,planets:this.planets,sun:this.sun,shadowLight:this.shadowLight,orbitGroup:this.orbitGroup,relativeOrbitGroup:this.relativeOrbitGroup,zodiacSignsGroup:v,universeGroup:this.universeGroup,renderNow:()=>this.composition?.render(),getFrameCount:()=>this.frameCount,getFps:()=>this.currentFps,getPerfSnapshot:()=>this.getPerfSnapshot(),syncScene:C,composition:this.composition,subsystems:this.subsystems,lazySubsystems:this.lazySubsystems,getStarStreamingTelemetry:()=>({skyTiles:this.skyTileStreamer?.getTelemetry()??null,octree:this.starOctreeStreamer?.getTelemetry()??null,proceduralGalaxy:this.proceduralGalaxyStars?.getTelemetry()??null,binaryOrbits:this.binaryStarOrbits?.getTelemetry()??null,realGalaxies:this.realGalaxyCatalog?.getTelemetry()??null,proceduralGalaxies:this.proceduralUniverseGalaxies?.getTelemetry()??null,galaxyCloseup:this.galaxyCloseup3D?.getTelemetry()??null}),getSolarSystemRealismTelemetry:()=>this.solarSystemRealism?.getTelemetry()??null};eo(async()=>{let{attachSimDebugHarness:e}=await import(`./debugHarness-A5jfvB2x.js`);return{attachSimDebugHarness:e}},__vite__mapDeps([13,3,2,1,4,5,7,8,9])).then(({attachSimDebugHarness:t})=>{t(e)})}this.rabbit=uv(a),e&&(e.style.opacity=`0`,e.style.pointerEvents=`none`),setTimeout(()=>{o0.init()},100),this.milkyWay=gb(this.skyBackdropGroup),this.milkyWay3D=sd(this.deepSpace3DGroup);let w=mv(this.skyBackdropGroup);if(Promise.all([sp(this.deepSpace3DGroup),w]).then(([{stars:e,rawData:t,manager:n},{group:i}])=>{this.deepSkyGroup=i,e&&(e.userData.milkyWay=this.milkyWay,e.userData.milkyWay3D=this.milkyWay3D,e.userData.deepSkyGroup=i,e.userData.skyTileStreamer=this.skyTileStreamer,e.userData.starOctreeStreamer=this.starOctreeStreamer,e.userData.proceduralGalaxyStars=this.proceduralGalaxyStars,e.userData.binaryStarOrbits=this.binaryStarOrbits,e.userData.realGalaxyCatalog=this.realGalaxyCatalog,e.userData.proceduralUniverseGalaxies=this.proceduralUniverseGalaxies,e.userData.galaxyCloseup3D=this.galaxyCloseup3D,this.starsRef.value=e,window.dispatchEvent(new CustomEvent(`whiterabbit:stars-changed`)),n.setEpoch(r.date),this.camera&&n.setFov(this.camera.fov),cp(c,h,t,n),lp(g),n2(v))}).catch(e=>I.error(`Error loading stars / deep-sky catalog:`,e)),a.setAnimationLoop(()=>{this.update()}),r.enableS2Terrain){let e=this.scene;setTimeout(()=>{this.renderer&&this.camera&&r.enableS2Terrain&&he(this.renderer,this.camera,e,{prioritySurfaceMode:1,priorityHasAlbedo:!1,landingDelayMs:2500,includeLanding:!0})},2500)}}catch(e){I.error(`Initialization error:`,e);let t=document.getElementById(`loading`);t&&(t.textContent=`Error loading simulation: ${e instanceof Error?e.message:`Unknown error`}`,t.style.color=`red`)}}setupMagneticFields(){if(this.magneticFieldsGroup=new H,this.magneticFieldsGroup.visible=r.showMagneticFields,this.universeGroup){if(this.universeGroup.add(this.magneticFieldsGroup),this.sun){let e=t_(this.sun);e&&(e.visible=r.showSunMagneticFieldBasic,this.universeGroup.add(e))}if(this.sun){let e=n_(this.sun);e&&(e.visible=r.showSunMagneticField,this.universeGroup.add(e))}this.planets.forEach(e=>{if(e.data.magneticField){let t=e_(e.data,e.data.radius);t&&e.mesh.add(t)}e.moons?.forEach(e=>{if(e.data.magneticField){let t=e_(e.data,e.data.radius);t&&e.mesh.add(t)}})})}}animate=()=>{requestAnimationFrame(this.animate),this.update()};update(){if(!this.scene||!this.camera||!this.renderer)return;this.stats&&(this.config.showFPS?(this.stats.dom.style.display===`none`&&(this.stats.dom.style.display=`block`),this.stats.begin()):this.stats.dom.style.display!==`none`&&(this.stats.dom.style.display=`none`));let e=this.perfCaptureEnabled?performance.now():0,t=this.clock.getDelta();if(this.frameCount++,this.fpsAccumTime+=t,this.fpsAccumFrames++,this.fpsAccumTime>=.5&&(this.currentFps=Math.round(this.fpsAccumFrames/this.fpsAccumTime),this.fpsAccumTime=0,this.fpsAccumFrames=0),!r.stop){let e=r.simulationSpeed*t;r.date.setTime(r.date.getTime()+e*1e3),this.magneticFieldTime+=t*r.simulationSpeed*25e-5}if(this.uiControls&&pb(this.uiControls.uiState,this.uiControls),this.sun&&o5(this.planets,this.sun,this.shadowLight,this.sunLight,this.camera||null),this.universeGroup&&this.sun&&ga(this.universeGroup,this.planets,this.sun),this.orbitGroup&&this.relativeOrbitGroup&&this.sun&&fo(this.orbitGroup,this.relativeOrbitGroup,this.planets,this.sun),this.orbitGroup&&cv(this.orbitGroup,this.planets),this.planets,this.rabbit?.update(t),this.lazySubsystems?.vrMode?.update(t),this.controls?.update(),this.controls&&(this.camera&&et(this.camera,this.controls),this.cameraNavigation?.update(t),!de())){let e=this.controls.getVirtualPosition().distanceTo(this.controls.target),t=e/A*3.261563777;if(this.universeGroup&&this.controls.target.length()/0x9d5e22*3.261563777<35e3&&!this.galacticDeepSky3D?.isActive()){let e=Math.max(0,Math.min(1,(t-12e3)/63e3)),n=e*e*(3-2*e);this.tempGalacticPivot.copy(this.galacticCenterLocal).applyEuler(this.universeGroup.rotation).multiplyScalar(n),this.controls.applyGalacticPivot(this.tempGalacticPivot)}let n=e/50;n>25e7?this.controls.scaleFactor=1.66:n>5e6?this.controls.scaleFactor=1.56:n>1e5?this.controls.scaleFactor=1.46:n>2500?this.controls.scaleFactor=1.35:n>50?this.controls.scaleFactor=1.22:this.controls.scaleFactor=1.1}if(this.universeGroup&&(this.skyBackdropGroup&&this.skyBackdropGroup.rotation.copy(this.universeGroup.rotation),this.deepSpace3DGroup&&(this.deepSpace3DGroup.rotation.copy(this.universeGroup.rotation),this.deepSpace3DGroup.position.copy(this.universeGroup.position))),this.controls){let e=this.controls.getVirtualPosition().length()/A*3.261563777;if(this.milkyWay){let t=Math.max(0,Math.min(1,(e-1500)/12500)),n=1-t*t*(3-2*t);this.milkyWay.setDistanceFade(n)}this.milkyWay3D&&this.milkyWay3D.updateDistance(e,this.renderer?.getPixelRatio()??1)}if(this.starCloseup&&this.controls&&this.universeGroup&&this.starCloseup.update(t,this.controls.getVirtualPosition(),this.universeGroup.rotation,this.starsRef.value?.userData?.starData),this.sun&&this.camera){ft(this.camera,this.sun,this.ambientLight);let e=this.controls?.getVirtualPosition()??null,n=this.universeGroup?.rotation??null;if(this.frameCtx?(this.frameCtx.delta=t,this.frameCtx.date=this.config.date,this.frameCtx.camera=this.camera,this.frameCtx.sun=this.sun,this.frameCtx.ambientLight=this.ambientLight,this.frameCtx.virtualCamPos=e,this.frameCtx.universeRotation=n):this.frameCtx={delta:t,date:this.config.date,camera:this.camera,sun:this.sun,ambientLight:this.ambientLight,virtualCamPos:e,universeRotation:n},this.subsystems.updateAll(this.frameCtx),this.worldHeadlampLight&&this.fgHeadlampLight){let e=at();this.worldHeadlampLight.intensity=e.intensity*1.35,this.fgHeadlampLight.intensity=e.intensity*1.35,e.intensity>.001&&(this.worldHeadlampLight.color.copy(e.color),this.fgHeadlampLight.color.copy(e.color),this.camera.getWorldDirection(this.tempHeadlampDir),this.worldHeadlampLight.position.copy(this.tempHeadlampDir).multiplyScalar(-10),this.worldHeadlampLight.target.position.set(0,0,0),this.worldHeadlampLight.target.updateMatrixWorld(),this.fgHeadlampLight.position.copy(this.tempHeadlampDir).multiplyScalar(-10),this.fgHeadlampLight.target.position.set(0,0,0),this.fgHeadlampLight.target.updateMatrixWorld())}}this.config.coordinateSystem&&(this.missionGroup?.children.length??0)>0&&(this.scene&&N(this.scene),u(this.config.date.getTime(),this.camera||void 0),C(this.config.date)),this.composition&&this.sun&&this.camera&&(this.fgSunLightCache||=this.composition.foregroundScene.getObjectByName(`ForegroundSunLight`)??null,this.fgSunLightCache&&(this.sun.getWorldPosition(this.tempSunWorldPos),this.fgSunLightCache.position.subVectors(this.tempSunWorldPos,this.camera.position)));let n=this.starsRef.value?.userData?.manager;n&&(n.setEpoch(r.date),this.camera&&n.setFov(this.camera.fov));let i=this.perfCaptureEnabled?performance.now():0;if(this.scene&&this.camera&&this.renderer&&this.composition&&this.composition.render(),this.updateMagneticFieldsAnimations(),this.rabbit?.render(),this.perfCaptureEnabled){let n=performance.now(),r=this.perfRingIdx,a=this.lastPerfFrameTs>0?e-this.lastPerfFrameTs:t*1e3;this.lastPerfFrameTs=e,this.frameDeltaRing[r]=a,this.cpuUpdateRing[r]=i-e,this.renderMsRing[r]=n-i,this.perfRingIdx=(r+1)%this.frameDeltaRing.length,this.perfRingCount<this.frameDeltaRing.length&&this.perfRingCount++}this.stats&&this.config.showFPS&&this.stats.end()}jumpToDate=(e,t=!0)=>{let n=new Date(e);Number.isNaN(n.getTime())?I.error(`Invalid date passed to jumpToDate:`,e):(r.date=n,t&&(r.simulationSpeed=0),this.sun&&o5(this.planets,this.sun,this.shadowLight),this.universeGroup&&this.sun&&ga(this.universeGroup,this.planets,this.sun),this.orbitGroup&&this.relativeOrbitGroup&&this.sun&&fo(this.orbitGroup,this.relativeOrbitGroup,this.planets,this.sun),this.scene&&N(this.scene,!0),this.camera&&this.controls&&et(this.camera,this.controls),this.starsRef.value?.userData?.manager?.setEpoch(r.date),this.uiControls&&pb(this.uiControls.uiState,this.uiControls),I.log(`Jumped to date: ${n.toISOString()}`))};updateMagneticFieldsAnimations(){if(!this.universeGroup)return;this.sunFieldCache||=this.universeGroup.getObjectByName(`MagneticField`)??null;let e=this.sunFieldCache;e?.visible&&e.userData.material&&(e.userData.material.uniforms.uTime.value=this.magneticFieldTime,this.sun&&(e.rotation.y=this.sun.rotation.y)),this.sunFieldBasicCache||=this.universeGroup.getObjectByName(`SunMagneticFieldBasic`)??null;let t=this.sunFieldBasicCache;if(t?.visible){let e=this.magneticFieldTime+t.userData.timeOffset;if(t.userData.shaderUniforms){let e=(r.date.getTime()-946728e6)/36e5;t.userData.shaderUniforms.uTime.value=e,this.sun&&(t.rotation.y=this.sun.rotation.y)}let n=t.children;for(let t=0;t<n.length;t++){let r=n[t];if(r.userData.isPolar&&r.userData.basePoints){let t=r.geometry.attributes.position,n=r.userData.basePoints;for(let r=0;r<n.length;r++){let i=n[r],a=Math.sin(e*.3+r*.1)*.1;t.setXYZ(r,i.x+a,i.y,i.z+a)}t.needsUpdate=!0}}}}getPerfSnapshot(){let e=(e,t)=>{if(t===0)return{avgMs:0,p50Ms:0,p95Ms:0,maxMs:0};let n=Array.from(e.subarray(0,t)).sort((e,t)=>e-t),r=0;for(let e=0;e<t;e++)r+=n[e];let i=n[Math.min(t-1,Math.floor(t*.5))],a=n[Math.min(t-1,Math.floor(t*.95))];return{avgMs:Number((r/t).toFixed(2)),p50Ms:Number(i.toFixed(2)),p95Ms:Number(a.toFixed(2)),maxMs:Number(n[t-1].toFixed(2))}};return{samples:this.perfRingCount,frame:e(this.frameDeltaRing,this.perfRingCount),cpuUpdate:e(this.cpuUpdateRing,this.perfRingCount),gpuSubmitRender:e(this.renderMsRing,this.perfRingCount),renderPasses:this.composition?{...this.composition.lastFrameStats}:null,subsystemsMs:this.subsystems.getTimingsSnapshot()}}dispose(){this.renderer?.setAnimationLoop(null),this.subsystems.disposeAll(),this.cleanupMissionInteraction?.(),this.cleanupMissionInteraction=null;for(let e=this.cleanups.length-1;e>=0;e--)this.cleanups[e]();this.cleanups.length=0,this.renderer?.dispose(),this.stats?.dom.remove()}};window.addEventListener(`vite:preloadError`,e=>{try{let t=`wr_chunk_reload_ts`,n=Number(sessionStorage.getItem(t)||`0`),r=Date.now();r-n>15e3&&(sessionStorage.setItem(t,String(r)),e.preventDefault(),window.location.reload())}catch{}}),window.onerror=(e,t,n,r,i)=>{let a=document.getElementById(`loading`);a&&(a.textContent=`Error: ${e} at ${t}:${n}`,a.style.color=`red`)},(async()=>{await new e7().init()})();export{gu as a,dm as i,dh as n,gm as r,o0 as t};