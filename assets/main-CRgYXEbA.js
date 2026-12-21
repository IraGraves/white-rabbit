const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/MiniOrrery-Jb6IjnWi.js","assets/vendor-three-core-C1EbS-Cq.js","assets/vendor-three-addons-aY85WsLS.js","assets/engine-s2-CD3pwpFv.js","assets/vendor-astronomy-QRevoaDx.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/aliceCockpit-C5dFEGd0.js","assets/farahEasterEgg-CZOn6NSi.js","assets/stellariumSky-B0-65eEi.js","assets/feature-earth-atlas-BLc7Rk3-.js","assets/vrMode-l4JBEfKN.js","assets/debugHarness-Cbzm8FOh.js"])))=>i.map(i=>d[i]);
import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import"./modulepreload-polyfill-BonPLR5H.js";import{t}from"./vendor-stats-MesKxLCt.js";import{$ as n,$t as r,An as i,Ar as a,At as o,B as s,Bn as c,Bt as l,C as u,Cn as d,Ct as f,D as p,Dn as m,Dr as h,Dt as g,E as _,En as v,Er as y,Et as b,F as x,Fn as S,Fr as C,Ft as w,G as T,Gn as E,Gt as D,H as O,Ht as k,It as A,Jn as j,Jt as M,K as N,Kn as P,Kt as ee,L as te,Ln as F,Lt as I,M as ne,Mn as re,Mr as L,Mt as ie,N as ae,Nn as oe,Nr as R,Nt as se,O as ce,On as le,Or as ue,Ot as de,P as fe,Pn as z,Pr as B,Pt as pe,Q as V,Qt as me,R as he,Rn as ge,S as _e,Sn as et,Sr as tt,St as nt,T as rt,Tn as it,Tr as at,Tt as ot,U as st,Ut as ct,V as lt,Vt as ut,W as dt,Wt as ft,X as pt,Xn as mt,Xt as ht,Y as gt,Yn as _t,Yt as en,Z as tn,Zn as nn,Zt as rn,_ as an,_n as on,_r as sn,a as cn,an as ln,ar as un,at as dn,b as fn,bn as pn,br as mn,bt as hn,c as gn,cn as _n,cr as er,ct as tr,d as nr,dn as rr,dr as ir,dt as ar,en as or,er as sr,et as cr,f as lr,fn as ur,fr as dr,g as fr,gn as pr,gr as mr,gt as hr,h as gr,hn as _r,hr as ei,ht as ti,i as ni,in as ri,ir as ii,it as ai,j as oi,jn as si,jr as ci,jt as li,k as ui,kn as di,kr as fi,kt as pi,l as mi,ln as H,lr as hi,lt as gi,mn as _i,mr as ea,mt as ta,n as na,nn as ra,nr as ia,nt as aa,o as oa,on as sa,ot as ca,p as la,pn as ua,pr as da,pt as fa,qn as pa,qt as ma,r as ha,rn as ga,rr as _a,s as eo,sn as to,st as no,t as ro,tn as io,tr as ao,tt as oo,u as so,un as co,ut as lo,v as uo,vn as fo,w as po,wn as mo,wr as ho,wt as go,x as _o,xn as es,xr as ts,y as ns,yn as rs,yr as is,z as as,zt as os}from"./engine-s2-CD3pwpFv.js";import{_ as ss,a as U,b as cs,c as ls,g as us,h as ds,i as fs,l as ps,m as ms,n as hs,o as gs,p as _s,r as ec,s as tc,t as nc,u as W,v as rc,x as ic,y as ac}from"./feature-earth-atlas-BLc7Rk3-.js";import{a as oc,c as sc,i as cc,r as lc,s as uc,t as dc}from"./vendor-three-addons-aY85WsLS.js";import{h as fc,i as pc,n as mc,o as hc,r as gc,s as _c,t as el,u as tl}from"./vendor-astronomy-QRevoaDx.js";import{t as nl}from"./feature-tours-BDNEz08W.js";import{$ as rl,A as il,At as al,Cn as ol,Dn as sl,Dt as cl,F as ll,Fn as ul,I as dl,J as fl,L as pl,Mn as G,Nn as ml,Nt as hl,O as gl,Ot as _l,P as K,Q as eu,T as tu,Tn as nu,Tt as ru,X as iu,an as au,b as ou,bn as su,ct as q,d as cu,dn as lu,dt as J,et as uu,f as du,fn as Y,ft as fu,gn as pu,gt as mu,h as X,i as hu,in as gu,jn as _u,kt as ed,l as Z,lt as td,m as nd,nn as rd,p as id,r as ad,s as od,tn as sd,tt as cd,u as ld,un as ud,ut as dd,vn as fd,w as pd,wt as md,yn as hd,zt as gd}from"./vendor-three-core-C1EbS-Cq.js";var _d=e(t(),1),ef=class{planets;sun;orbitGroup;zodiacGroup;asterismsGroup;starsRef;camera;controls;zodiacSignsGroup;habitableZone;magneticFieldsGroup;universeGroup;jumpToDateFn;constructor(e,t,n,r,i,a,o,s,c,l,u,d,f){this.planets=e,this.sun=t,this.orbitGroup=n,this.zodiacGroup=r,this.asterismsGroup=i,this.starsRef=a,this.camera=o,this.controls=s,this.zodiacSignsGroup=c,this.habitableZone=l,this.magneticFieldsGroup=u,this.universeGroup=d,this.jumpToDateFn=f}setPlanetScale(e){let t=e/500;C.planetScale=t,this.planets.forEach(e=>{e.mesh.scale.setScalar(t),e.moons?.forEach(e=>{e.mesh.scale.setScalar(t)})}),se(this.planets),an({},!0),window.dispatchEvent(new CustomEvent(`planet-scale-changed`))}jumpToDate(e,t=!0){this.jumpToDateFn?this.jumpToDateFn(e,t):L.warn(`jumpToDate function not provided to SimulationControl.`)}async jumpToMissionLocation(e,t,n=!0,r=!0){let i=R.find(t=>t.id===e);if(i){let e=new Date(t).getTime(),n=i.waypoints.find(t=>Math.abs(new Date(t.date).getTime()-e)<36e5);n&&(n.body||n.customBody)&&(this.setPlanetScale(1),L.info(`Flyby detected at ${n.body||n.customBody}. Resetting planet scale to 1x.`))}if(this.jumpToDate(t,n),!C.showMissions[e]){C.showMissions[e]=!0,window.dispatchEvent(new CustomEvent(`mission-visibility-changed`,{detail:{missionId:e}}));let t=window;t.updateMissions&&t.updateMissions()}if(!r)oa?.()&&na(this.controls,!0);else try{if(await fn(e)){po(C.date);let t=_o(e);t?(ha(t,this.camera,this.controls),L.info(`Focused on mission ${e}`)):L.warn(`Probe wrapper not found for ${e}`)}else L.warn(`Failed to ensure probe loaded for ${e}`)}catch(e){L.error(`Error focusing on mission:`,e)}}getConfig(){return C}setSpeed(e){C.simulationSpeed=e}setDate(e){let[t,n,r]=e.split(`-`).map(Number),i=C.date;C.date=new Date(t,n-1,r,i.getHours(),i.getMinutes(),i.getSeconds())}focus(e){let t=e.toLowerCase();if(t===`sun`)ha({mesh:this.sun,data:{name:`Sun`,radius:5},type:`sun`},this.camera,this.controls);else{for(let e of this.planets){if(e.data.name.toLowerCase()===t){ha({...e,type:`planet`},this.camera,this.controls);return}for(let n of e.moons??[])if(n.data.name.toLowerCase()===t){ha({...n,type:`moon`},this.camera,this.controls);return}}L.warn(`Object '${e}' not found.`)}}exitFocus(){na(this.controls)}rotateToDarkSide(){let e=(this.controls.getVirtualTarget?.()??this.controls.target).clone(),t=(this.controls.getVirtualPosition?.()??this.camera.position).clone(),n=new G;this.sun.getWorldPosition(n);let r=new G().subVectors(e,n);if(r.lengthSq()<1e-12)return;r.normalize();let i=t.distanceTo(e),a=e.clone().addScaledVector(r,i);this.controls.setVirtualPosition?this.controls.setVirtualPosition(a):this.camera.position.copy(a),this.controls.update()}setReferencePlane(e){e!==`Equatorial`&&e!==`Ecliptic`?L.warn(`Invalid plane. Use 'Equatorial' or 'Ecliptic'.`):(C.referencePlane=e,l(e,this.universeGroup))}setStarBrightness(e){C.starBrightness=Math.max(0,Math.min(1.43,e));let t=this.starsRef.value;t?.userData?.manager&&t.userData.manager.setBrightness(C.starBrightness)}toggleOrbits(e){C.showOrbits=e,I(this.orbitGroup,this.planets,null)}toggleAxes(e){C.showAxes=e,de(e,this.sun,this.planets)}toggleZodiacs(e){C.showZodiacs=e,g(this.zodiacGroup,this.asterismsGroup)}toggleAsterisms(e){C.showAsterisms=e,g(this.zodiacGroup,this.asterismsGroup)}toggleZodiacSigns(e){C.showZodiacSigns=e,ct(e,this.zodiacSignsGroup)}toggleHabitableZone(e){C.showHabitableZone=e,ie(e,this.habitableZone)}toggleMagneticFields(e){C.showMagneticFields=e,pe(e,this.magneticFieldsGroup,this.planets,null)}toggleSunMagneticFieldBasic(e){if(C.showSunMagneticFieldBasic=e,this.universeGroup){let t=this.universeGroup.children.find(e=>e.name===`SunMagneticFieldBasic`);t&&(t.visible=e)}}toggleSunMagneticFieldSolarWind(e){if(C.showSunMagneticField=e,this.universeGroup){let t=this.universeGroup.children.find(e=>e.name===`MagneticField`);t&&(t.visible=e)}}toggleSun(e){C.showSun=e,k(e,this.sun)}togglePlanets(e){C.showPlanets=e,os(e,this.planets)}toggleDwarfPlanets(e){C.showDwarfPlanets=e,o(e,this.planets)}toggleMoons(e,t){if(e===`largest`)C.showLargestMoons=t;else if(e===`major`)C.showMajorMoons=t;else if(e===`small`)C.showSmallMoons=t;else{L.warn(`Invalid moon category. Use 'largest', 'major', or 'small'.`);return}w(t,this.planets,e)}},tf=class extends dc{_realCamera;_virtualCamera;universeGroup;originAwareEnabled;_galacticPivot=new G;_lastPinchDist=0;_pinchLogVel=0;_isPinching=!1;_twoFingerPinched=!1;_pinchInitDist=0;_lastTwoFingerEndMs=0;constructor(e,t,n,r){let i=e.clone();i.up.copy(e.up),super(i,t,n),this.setGizmosVisible(!1),this.enableFocus=!1,this.maxDistance=205e15,this._switchSensibility=999999,this.wMax=4,this._realCamera=e,this._virtualCamera=i,this.universeGroup=r,this.originAwareEnabled=!0,this._syncState()}worldToLocal(e){return e.clone().sub(this._virtualCamera.position)}localToWorld(e){return e.clone().add(this._virtualCamera.position)}update(){this.object=this.originAwareEnabled?this._virtualCamera:this._realCamera,this.enabled?(!this._isPinching&&Math.abs(this._pinchLogVel)>.0025&&(this._applyScaledPinchNotches(this._pinchLogVel),this._pinchLogVel*=.84,Math.abs(this._pinchLogVel)<=.0025&&(this._pinchLogVel=0)),super.update()):(this._pinchLogVel=0,this._isPinching=!1),this._syncState()}applyTransformMatrix(e){let t=Object.getPrototypeOf(Object.getPrototypeOf(this));t&&typeof t.applyTransformMatrix==`function`&&t.applyTransformMatrix.call(this,e),this._syncState()}_syncState(){this.originAwareEnabled?(this._realCamera.quaternion.copy(this._virtualCamera.quaternion),this._realCamera.up.copy(this._virtualCamera.up),this._realCamera.zoom=this._virtualCamera.zoom,this._realCamera.updateProjectionMatrix(),this._realCamera.position.set(0,0,0),this._realCamera.updateMatrix(),this.universeGroup.position.copy(this._virtualCamera.position).negate(),this._gizmos):this.universeGroup.position.lengthSq()>0&&this.universeGroup.position.set(0,0,0)}getVirtualPosition(){return(this.originAwareEnabled?this._virtualCamera:this._realCamera).position.clone()}getVirtualOrientation(){return(this.originAwareEnabled?this._virtualCamera:this._realCamera).quaternion.clone()}setVirtualPose(e,t,n,r){let i=this.originAwareEnabled?this._virtualCamera:this._realCamera;i.position.copy(e),i.quaternion.copy(t).normalize(),r?i.up.copy(r).normalize():i.up.set(0,1,0).applyQuaternion(i.quaternion).normalize(),n&&this.target.copy(n),i.updateMatrix(),this._cameraMatrixState&&this._cameraMatrixState.copy(i.matrix),this._gizmoMatrixState&&this._gizmos&&(this._gizmos.position.copy(this.target),this._gizmos.updateMatrix(),this._gizmoMatrixState.copy(this._gizmos.matrix)),this._syncState()}setVirtualPosition(e){this._virtualCamera.position.copy(e),this._virtualCamera.lookAt(this.target),this._virtualCamera.updateMatrix(),this._cameraMatrixState&&this._cameraMatrixState.copy(this._virtualCamera.matrix),this._gizmoMatrixState&&this._gizmos&&(this._gizmos.position.copy(this.target),this._gizmos.updateMatrix(),this._gizmoMatrixState.copy(this._gizmos.matrix)),this._syncState()}getVirtualTarget(){return this.target.clone()}setVirtualTarget(e){this.target.copy(e),this._virtualCamera.lookAt(this.target),this._virtualCamera.updateMatrix(),this._cameraMatrixState&&this._cameraMatrixState.copy(this._virtualCamera.matrix),this._gizmoMatrixState&&this._gizmos&&(this._gizmos.position.copy(this.target),this._gizmos.updateMatrix(),this._gizmoMatrixState.copy(this._gizmos.matrix)),e.lengthSq()<1e-6&&this._galacticPivot.set(0,0,0),this._syncState()}syncGalacticPivot(e){this._galacticPivot.copy(e)}applyGalacticPivot(e){let t=e.x-this._galacticPivot.x,n=e.y-this._galacticPivot.y,r=e.z-this._galacticPivot.z;t*t+n*n+r*r<1e-6||(this.target.x+=t,this.target.y+=n,this.target.z+=r,this._virtualCamera.position.x+=t,this._virtualCamera.position.y+=n,this._virtualCamera.position.z+=r,this._virtualCamera.updateMatrix(),this._cameraMatrixState&&this._cameraMatrixState.copy(this._virtualCamera.matrix),this._gizmoMatrixState&&this._gizmos&&(this._gizmos.position.copy(this.target),this._gizmos.updateMatrix(),this._gizmoMatrixState.copy(this._gizmos.matrix)),this._galacticPivot.copy(e),this._syncState())}disableOriginAware(){this.originAwareEnabled&&(this.originAwareEnabled=!1,this._realCamera.position.copy(this._virtualCamera.position),this._realCamera.quaternion.copy(this._virtualCamera.quaternion),this._realCamera.updateMatrix(),this.universeGroup.position.set(0,0,0),this.object=this._realCamera,this.setGizmosVisible(!0))}enableOriginAware(){this.originAwareEnabled||(this.originAwareEnabled=!0,this._virtualCamera.position.copy(this._realCamera.position),this._virtualCamera.quaternion.copy(this._realCamera.quaternion),this.target.copy(this.target),this.object=this._virtualCamera,this._syncState(),this.setGizmosVisible(!1),this.enableFocus=!1,this.maxDistance=205e15,this._switchSensibility=999999,this.wMax=4)}offsetVirtualCamera(e){this._virtualCamera.position.add(e),this.target.add(e),this._virtualCamera.updateMatrix(),this._cameraMatrixState&&(this._cameraMatrixState.elements[12]+=e.x,this._cameraMatrixState.elements[13]+=e.y,this._cameraMatrixState.elements[14]+=e.z),this._gizmoMatrixState&&(this._gizmoMatrixState.elements[12]+=e.x,this._gizmoMatrixState.elements[13]+=e.y,this._gizmoMatrixState.elements[14]+=e.z),this._gizmos&&(this._gizmos.position.copy(this.target),this._gizmos.updateMatrix()),this._syncState()}rotateVirtualCameraAroundTarget(e,t){let n=t??this.target,r=this.originAwareEnabled?this._virtualCamera:this._realCamera,i=r.position.clone().sub(n).applyQuaternion(e);if(r.position.copy(n).add(i),t){let t=this.target.clone().sub(n).applyQuaternion(e);this.target.copy(n).add(t)}r.quaternion.premultiply(e).normalize(),r.up.applyQuaternion(e).normalize(),r.updateMatrix(),this._cameraMatrixState&&this._cameraMatrixState.copy(r.matrix),this._gizmoMatrixState&&this._gizmos&&(this._gizmos.position.copy(this.target),this._gizmos.updateMatrix(),this._gizmoMatrixState.copy(this._gizmos.matrix)),this._syncState()}_applyScaledPinchNotches(e){if(!this.enabled||!this.enableZoom||!Number.isFinite(e)||Math.abs(e)<1e-5)return;let t=this.originAwareEnabled?this._virtualCamera:this._realCamera,n=this.target,r=t.position.clone().sub(n),i=r.length();if(i<=1e-12)return;let a=Math.max(1.0005,this.scaleFactor||1.1),o=q.clamp(e,-4,4),s=Number.isFinite(this.minDistance)&&this.minDistance>0?this.minDistance:1e-6,c=Number.isFinite(this.maxDistance)&&this.maxDistance>s?this.maxDistance:205e15,l=q.clamp(i/a**+o,s,c);r.multiplyScalar(l/i),t.position.copy(n).add(r),t.updateMatrix(),this._cameraMatrixState&&this._cameraMatrixState.copy(t.matrix),this._gizmos&&this._gizmoMatrixState&&(this._gizmos.position.copy(n),this._gizmos.updateMatrix(),this._gizmoMatrixState.copy(this._gizmos.matrix)),this._syncState()}onDoubleTap(){}onRotateStart(){}onRotateMove(){}onRotateEnd(){}_clearRotationInertia(){this._animationId!==-1&&(window.cancelAnimationFrame(this._animationId),this._animationId=-1),this._w0=0,this._wCurr=0,this._wPrev=0,this._angleCurrent=0,this._anglePrev=0,this._timeStart=-1,this._timeCurrent=0,this._timePrev=0}onSinglePanEnd(){if(performance.now()-this._lastTwoFingerEndMs<350){this._clearRotationInertia(),this.updateTbState(0,!1),this.activateGizmos(!1);return}let e=Object.getPrototypeOf(Object.getPrototypeOf(this));e&&typeof e.onSinglePanEnd==`function`&&e.onSinglePanEnd.call(this)}onDoublePanStart(){if(this._clearRotationInertia(),!this.enabled||!this.enablePan)return;let e=Object.getPrototypeOf(Object.getPrototypeOf(this));e&&typeof e.onDoublePanStart==`function`&&e.onDoublePanStart.call(this)}onDoublePanMove(){if(!this.enabled||!this.enablePan||this._twoFingerPinched||Math.abs(this._pinchLogVel)>.04)return;let e=Object.getPrototypeOf(Object.getPrototypeOf(this));e&&typeof e.onDoublePanMove==`function`&&e.onDoublePanMove.call(this)}onDoublePanEnd(){this._lastTwoFingerEndMs=performance.now(),this._clearRotationInertia();let e=Object.getPrototypeOf(Object.getPrototypeOf(this));e&&typeof e.onDoublePanEnd==`function`&&e.onDoublePanEnd.call(this)}onPinchStart(){if(!this.enabled||!this.enableZoom)return;this._clearRotationInertia(),this._isPinching=!0,this._twoFingerPinched=!1,this._pinchLogVel=0;let e=Object.getPrototypeOf(Object.getPrototypeOf(this));if(e&&typeof e.onPinchStart==`function`&&e.onPinchStart.call(this),this._touchCurrent&&this._touchCurrent.length>=2){let e=12*(this._devPxRatio||1);this._lastPinchDist=Math.max(this.calculatePointersDistance(this._touchCurrent[0],this._touchCurrent[1]),e),this._pinchInitDist=this._lastPinchDist}}onPinchMove(){if(!this.enabled||!this.enableZoom||!this._touchCurrent||this._touchCurrent.length<2)return;let e=12*(this._devPxRatio||1),t=Math.max(this.calculatePointersDistance(this._touchCurrent[0],this._touchCurrent[1]),e);if(this._lastPinchDist<=0){this._lastPinchDist=t,this._pinchInitDist=t;return}this._pinchInitDist>0&&Math.abs(t/this._pinchInitDist-1)>.04&&(this._twoFingerPinched=!0);let n=q.clamp(t/this._lastPinchDist,.75,1.33);this._lastPinchDist=t;let r=Math.log2(n)*5.5,i=this._pinchLogVel*.4+r*.6;this._pinchLogVel=q.clamp(i,-1.8,1.8),this._applyScaledPinchNotches(i),this.dispatchEvent({type:`change`})}onPinchEnd(){this._isPinching=!1,this._twoFingerPinched=!1,this._lastPinchDist=0,this._pinchInitDist=0,this._lastTwoFingerEndMs=performance.now(),this._clearRotationInertia();let e=Object.getPrototypeOf(Object.getPrototypeOf(this));e&&typeof e.onPinchEnd==`function`&&e.onPinchEnd.call(this)}resetMomentum(){this._isPinching=!1,this._lastPinchDist=0,this._pinchLogVel=0,this._animationId!==-1&&(window.cancelAnimationFrame(this._animationId),this._animationId=-1);let e=this.enableDamping;this.enableDamping=!1,this._timeStart=-1,this._angleCurrent=0,this._w0=0,this.updateTbState?this.updateTbState(0,!1):this._state=0,typeof this.calculateTbRadius==`function`&&(this._tbRadius=this.calculateTbRadius(this.object)),this.makeGizmos&&this._gizmos&&this.makeGizmos(this._gizmos.position,this._tbRadius),this.activateGizmos&&this.activateGizmos(!1),this.enableDamping=e}setGizmosVisible(e){typeof super.setGizmosVisible==`function`?super.setGizmosVisible(e):this._gizmos&&(this._gizmos.visible=e,this.dispatchEvent({type:`change`}))}},Q=B/3.261563777,nf=26670,rf=[-.0548755604,-.8734370902,-.4838350155],af=[.4941094279,-.44482963,.7469822445],of=[-.867666149,-.1980763734,.4559837762];function sf(){let e=nf,t=e*rf[0]+-65*of[0],n=e*rf[1]+-65*of[1],r=e*rf[2]+-65*of[2];return new G(t*Q,r*Q,-n*Q)}function cf(){return new G(of[0],of[2],-of[1]).normalize()}function lf(e,t){let n=Math.cos(-t),r=Math.sin(-t),i=e.x,a=e.y*n-e.z*r,o=e.y*r+e.z*n,s=i/Q,c=-o/Q,l=a/Q,u=s*rf[0]+c*rf[1]+l*rf[2],d=s*af[0]+c*af[1]+l*af[2],f=s*of[0]+c*of[1]+l*of[2];return{gx:u-nf,gy:d,gz:f+65}}function uf(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}function df(e){let t=Math.max(1e-7,e()),n=e();return Math.sqrt(-2*Math.log(t))*Math.cos(2*Math.PI*n)}function ff(e,t,n,r,i){let a=e+nf,o=t,s=n-65,c=a*rf[0]+o*af[0]+s*of[0],l=a*rf[1]+o*af[1]+s*of[1],u=a*rf[2]+o*af[2]+s*of[2];r[i]=c*Q,r[i+1]=u*Q,r[i+2]=-l*Q}function pf(e,t,n,r,i,a,o,s){let c=e/24*Math.PI*2,l=q.degToRad(t),u=Math.cos(l)*Math.cos(c)*n+r,d=Math.cos(l)*Math.sin(c)*n+i,f=Math.sin(l)*n+a;o[s]=u*Q,o[s+1]=f*Q,o[s+2]=-d*Q}var mf=`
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
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    float dist = max(-mvPos.z, 1.0);
    // Fade out nearby additive Milky Way nebula puffs (< ~8,500 ly from camera) so visiting
    // Sgr A* or inner Galactic nebulae never blows out into a blinding white wall!
    float nearFade = smoothstep(3.0e9, 2.8e10, dist);
    vAlpha = aAlpha * uFade * (uBrightness * 1.85) * nearFade;
    // Perspective-scaled soft volumetric nebula puffs, gently clamped so close fly-through stays silky
    float pt = (aSize * uScalePx / dist) * uPixelRatio;
    gl_PointSize = clamp(pt, 2.2 * uPixelRatio, 180.0 * uPixelRatio);
  }
`,hf=`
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
`,gf=`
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
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    float dist = max(-mvPos.z, 1.0);
    // Smoothly attenuate macro galactic stars right on top of the camera (< ~2,000 ly)
    // so closeups of Sgr A* & galactic nebulae stay crisp without additive white-out
    float nearFade = smoothstep(6.0e8, 6.5e9, dist);
    vAlpha = aAlpha * uFade * (uBrightness * 2.1) * nearFade;
    // Gentle distance boost with Nyquist-safe minimum quad so galactic stars never flicker when orbiting
    float distScale = clamp(3.5e11 / dist, 1.0, 2.5);
    float desiredPt = clamp(aSize * distScale * uPixelRatio, 1.2, 7.5 * uPixelRatio);
    float renderPt = max(desiredPt, 4.8);
    vDesiredPt = desiredPt;
    vRenderPt = renderPt;
    gl_PointSize = renderPt;
  }
`,_f=`
  varying vec3 vColor;
  varying float vAlpha;
  varying float vDesiredPt;
  varying float vRenderPt;

  ${mo}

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
`;function ep(e,t,n){let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)}function tp(e){let t=new K;t.name=`MilkyWay3D`,t.visible=!1,e.add(t);let n=uf(421984),r=new X(0xfff4d6),i=new X(0xffc97a),a=new X(0xbcd8ff),o=new X(7186687),s=new X(0xff6b9d),c=new X(0x9fc2ff),l=new X,u=q.degToRad(28),d=Math.cos(u),f=Math.sin(u),p=e=>{let t=n();if(t<.14){let t=n()**1.75*14e3,a=n()*Math.PI*2,o=Math.cos(a)*t*1.6,s=Math.sin(a)*t*.54,c=o*d-s*f,u=o*f+s*d,p=1100+2500*Math.exp(-t/5500),m=df(n)*p*.55,h=Math.exp(-t/4800);return l.copy(i).lerp(r,h),{x:c,y:u,z:m,col:l,alpha:e?.03+.052*h:.24+.34*h,sizeLy:e?3800+4200*(1-h*.45):1.3+1.4*h}}if(t<.2){let t=df(n)*.42,r=Math.PI-t*.58,i=nf*Math.exp((Math.PI-r)/3.65),c=df(n)*1250,u=Math.max(12e3,i+c),d=Math.cos(r)*u,f=Math.sin(r)*u,p=df(n)*420,m=n()<.09,h=Math.exp(-t*t*1.4);return l.copy(m?s:a).lerp(o,n()*.35),{x:d,y:f,z:p,col:l,alpha:e?(m?.075:.042)*h:(.35+n()*.45)*h,sizeLy:e?m?2100:3800:1.2+n()*1.3}}if(t<.94){let t=Math.floor(n()*4),r=t===0||t===2,c=n()**.72,d=6800+c*48200,f=Math.PI*.5*t+u+.15-Math.log(d/6800)*3.65,p=(.095+.165*c)*(r?.88:1.1),m=df(n)*p,h=df(n)*(950+2300*c),g=Math.max(4800,d+h),_=Math.cos(f+m)*g,v=Math.sin(f+m)*g,y=df(n)*(400+580*c),b=n()<.08&&c>.1&&c<.88;if(b)l.copy(s);else{let e=Math.exp(-c*2.1);l.copy(o).lerp(a,.52).lerp(i,e*.68)}let x=r?1:.78,S=1-ep(.68,1,c)*.68;return{x:_,y:v,z:y,col:l,alpha:e?(b?.165:.105)*x*S:(.48+.78*n())*x*S,sizeLy:e?b?2200:4600+3800*c:1.2+1.8*n()**1.8}}let c=n()**.7*56e3,p=n()*Math.PI*2,m=Math.cos(p)*c,h=Math.sin(p)*c,g=df(n)*(1600+4500*Math.exp(-c/2e4));return l.copy(i).lerp(o,Math.min(1,c/42e3)),{x:m,y:h,z:g,col:l,alpha:e?.032:.25+.4*n(),sizeLy:e?7200:1.1+n()*.9}},m=4400,h=4750,g=new Float32Array(h*3),_=new Float32Array(h*3),v=new Float32Array(h),y=new Float32Array(h);for(let e=0;e<m;e++){let t=p(!0);ff(t.x,t.y,t.z,g,e*3),_[e*3]=t.col.r,_[e*3+1]=t.col.g,_[e*3+2]=t.col.b,v[e]=t.sizeLy*Q,y[e]=t.alpha}for(let e=0;e<230;e++){let t=m+e,r=e<16,i=r?1200:3800;pf(5.39,-69.76,163e3,df(n)*i,df(n)*i,df(n)*i*.65,g,t*3);let a=r?s:c;_[t*3]=a.r,_[t*3+1]=a.g,_[t*3+2]=a.b,v[t]=(r?2200:4e3)*Q,y[t]=r?.14:.095}for(let e=0;e<120;e++){let t=4630+e;pf(.88,-72.83,2e5,df(n)*2300,df(n)*2300,df(n)*1600,g,t*3),_[t*3]=c.r,_[t*3+1]=c.g,_[t*3+2]=c.b,v[t]=3300*Q,y[t]=.088}let b=new ld;b.setAttribute(`position`,new Z(g,3)),b.setAttribute(`aColor`,new Z(_,3)),b.setAttribute(`aSize`,new Z(v,1)),b.setAttribute(`aAlpha`,new Z(y,1));let x={uFade:{value:0},uBrightness:{value:C.milkyWayBrightness},uPixelRatio:{value:Math.min(window.devicePixelRatio||1,2)},uScalePx:{value:780}},S=new Y({uniforms:x,vertexShader:mf,fragmentShader:hf,transparent:!0,depthWrite:!1,depthTest:!1,blending:2}),w=new ed(b,S);w.name=`MilkyWay3DNebulae`,w.frustumCulled=!1,w.renderOrder=-6,t.add(w);let T=52e3,E=55e3,D=new Float32Array(E*3),O=new Float32Array(E*3),k=new Float32Array(E),A=new Float32Array(E);for(let e=0;e<T;e++){let t=p(!1);ff(t.x,t.y,t.z,D,e*3),O[e*3]=t.col.r,O[e*3+1]=t.col.g,O[e*3+2]=t.col.b,k[e]=t.sizeLy,A[e]=t.alpha}for(let e=0;e<2e3;e++){let t=T+e;pf(5.39,-69.76,163e3,df(n)*4200,df(n)*4200,df(n)*2600,D,t*3);let r=n()<.08?s:c;O[t*3]=r.r,O[t*3+1]=r.g,O[t*3+2]=r.b,k[t]=1.2+n()*1.3,A[t]=.55+n()*.65}for(let e=0;e<1e3;e++){let t=54e3+e;pf(.88,-72.83,2e5,df(n)*2400,df(n)*2400,df(n)*1600,D,t*3),O[t*3]=c.r,O[t*3+1]=c.g,O[t*3+2]=c.b,k[t]=1.15+n()*1.2,A[t]=.5+n()*.6}let j=new ld;j.setAttribute(`position`,new Z(D,3)),j.setAttribute(`aColor`,new Z(O,3)),j.setAttribute(`aSize`,new Z(k,1)),j.setAttribute(`aAlpha`,new Z(A,1));let M={uFade:{value:0},uBrightness:{value:C.milkyWayBrightness},uPixelRatio:{value:Math.min(window.devicePixelRatio||1,2)}},N=new Y({uniforms:M,vertexShader:gf,fragmentShader:_f,transparent:!0,depthWrite:!1,depthTest:!1,blending:2}),P=new ed(j,N);P.name=`MilkyWay3DStars`,P.frustumCulled=!1,P.renderOrder=-5,t.add(P);let ee=0,te=()=>{t.visible=C.showMilkyWay&&C.milkyWayBrightness>.001&&ee>.001};return{group:t,updateDistance(e,t,n,r=!1){ee=ep(800,12e3,e);let i=1;if(n){let e=Math.abs(n.gz),t=Math.hypot(n.gx,n.gy),r=ep(900,8500,e),a=ep(42e3,68e3,t);i=.09+.91*Math.max(r,a)}r&&(i=Math.min(i,.08));let a=Math.min(t||1,2);x.uFade.value=ee*i,x.uPixelRatio.value=a,x.uScalePx.value=Math.max(window.innerHeight*1.15,620),M.uFade.value=ee*(r?.42:1),M.uPixelRatio.value=a,te()},setVisible(e){C.showMilkyWay=e,te()},setBrightness(e){C.milkyWayBrightness=e,x.uBrightness.value=e,M.uBrightness.value=e,te()}}}var np=Date.UTC(2e3,0,1,12,0,0),rp=315576e5;function ip(e){let t=new DataView(e);if(e.byteLength>=16&&t.getUint32(0,!0)===0x54535257){let n=t.getUint16(4,!0),r=t.getUint16(6,!0),i=t.getUint32(8,!0),a=t.getUint32(12,!0),o=!!(a&1);if(n!==2||r!==(o?24:16))throw Error(`Unsupported WRST star binary version=${n} stride=${r} flags=${a}`);let s=Math.floor((e.byteLength-16)/r),c=Math.min(i,s),l=new Float32Array(c*3),u=new Float32Array(c),d=new Float32Array(c),f=o?new Float32Array(c*3):void 0,p=16;for(let e=0;e<c;e++){let n=e*3;l[n]=t.getFloat32(p,!0),l[n+1]=t.getFloat32(p+4,!0),l[n+2]=t.getFloat32(p+8,!0),u[e]=t.getInt16(p+12,!0)*.001;let i=t.getInt16(p+14,!0);d[e]=i===-32768?NaN:i*.001,f&&(f[n]=t.getInt16(p+16,!0)*.1,f[n+1]=t.getInt16(p+18,!0)*.1,f[n+2]=t.getInt16(p+20,!0)*.1),p+=r}return{version:2,count:c,rawXYZ:l,mags:u,cis:d,velocitiesKmS:f}}let n=new Float32Array(e),r=Math.floor(n.length/11),i=new Float32Array(r*3),a=new Float32Array(r),o=new Float32Array(r),s=new Float32Array(r*3),c=new Float32Array(r*4);for(let e=0;e<r;e++){let t=e*11,r=e*3,l=e*4;i[r]=n[t],i[r+1]=n[t+1],i[r+2]=n[t+2],s[r]=n[t+3],s[r+1]=n[t+4],s[r+2]=n[t+5],c[l]=n[t+6],c[l+1]=n[t+7],c[l+2]=n[t+8],c[l+3]=n[t+9],a[e]=n[t+10],o[e]=NaN}return{version:1,count:r,rawXYZ:i,mags:a,cis:o,legacyRGB:s,legacyPhysics:c}}function ap(e){if(!e)return new Uint8Array;let t=atob(e),n=new Uint8Array(t.length);for(let e=0;e<t.length;e++)n[e]=t.charCodeAt(e);return n}function op(e){if(!e)return .65;let t=e.trim().toUpperCase();if(!t)return .65;if(t.startsWith(`D`))return .1;let n=t.match(/([OBAFGKM])\s*([0-9](?:\.[0-9])?)?/);if(!n)return .65;let r=n[1],i=(n[2]===void 0?5:Math.min(9.9,Math.max(0,parseFloat(n[2]))))/10,[a,o]={O:[-.33,-.3],B:[-.3,-.02],A:[-.02,.28],F:[.3,.56],G:[.58,.8],K:[.81,1.38],M:[1.4,2.05]}[r]??[.58,.8],s=a+(o-a)*i;return(r===`G`||r===`K`||r===`M`)&&(t.includes(`I`)||t.includes(`III`))&&(t.includes(`IA`)||t.includes(`IB`)||/\bI\b/.test(t)?s+=.25:(t.includes(`III`)||t.includes(`II`))&&(s+=.12)),Math.max(-.35,Math.min(2.2,s))}function sp(e){let t=Number.isFinite(e)?e:.65;t<-.4&&(t=-.4),t>2&&(t=2);let n=1,r=1,i=1;if(t<0){let e=(t+.4)/.4;n=.62+.34*e,r=.74+.24*e,i=1}else if(t<.4){let e=t/.4;n=.96+.04*e,r=.98+.02*e,i=1-.04*e}else if(t<.85){let e=(t-.4)/.45;n=1,r=1-.12*e,i=.96-.36*e}else{let e=Math.min(1,(t-.85)/1.15);n=1,r=.88-.44*e,i=.6-.56*e}return[n,r,i]}function cp(e){let t=Number.isFinite(e)?Math.max(-.35,Math.min(2.15,e)):.65;return 4600*(1/(.92*t+1.7)+1/(.92*t+.62))}function lp(e){let t=Math.log10(Math.max(2400,Math.min(45e3,e)));if(t>=3.9){let e=t-3.9;return-.1-3*e-4.2*e*e}if(t>=3.7){let e=t-3.81;return-.02-2.4*e*e}let n=3.7-t;return-.25-4.8*n-16*n*n}function up(e,t,n,r){let i=Math.max(t,.1),a=e-5*(Math.log10(i)-1),o=cp(Number.isFinite(n)?n:op(r)),s=10**((4.74-(a+lp(o)))/2.5),c=10**((4.83-a)/2.5),l=5778/o,u=Math.sqrt(Math.max(s,1e-8))*l*l,d=(r||``).trim().toUpperCase(),f;return f=d.startsWith(`D`)&&u<.08?.6:d.includes(`IA`)||d.includes(`IB`)||/\bI\b/.test(d)||s>2e3&&o<6500?Math.min(45,Math.max(5,s**.25*1.15)):d.includes(`III`)||d.includes(`II`)||u>5&&o<6e3?Math.min(12,Math.max(.85,s**.26)):s<.03?(s/.23)**(1/2.3):s<16?s**.25:s<32e3?(s/1.4)**(1/3.5):Math.min(80,(s/3200)**.5*20),{distancePc:i,absMag:a,luminosity:Number.isFinite(s)?s:c,temperature:o,radius:Number.isFinite(u)?u:1,mass:Math.max(.075,Math.min(120,Number.isFinite(f)?f:1))}}var dp=26670,fp=1350,pp=28*Math.PI/180,mp=Math.cos(pp),hp=Math.sin(pp),gp=3.65,_p=6800;function em(e,t,n){let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)}function tm(e,t,n,r){let i=e*0x9e3779b1^0x85ebca6b;return i=Math.imul(i^(t|0),0xc2b2ae35),i^=i>>>16,i=Math.imul(i^(n|0),668265263),i^=i>>>15,i=Math.imul(i^(r|0),374761393),(i^=i>>>13)>>>0||1}function nm(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}function rm(e,t,n){let r=e+dp,i=t,a=n-65,o=Math.hypot(r,i,a);if(o<=700)return{density:0,bulgeWeight:0,armWeight:0,diskWeight:0,haloWeight:0,sunExclusion:0};let s=em(700,fp,o),c=Math.hypot(e,t),l=Math.hypot(c,n),u=Math.abs(n);if(l>76e3||u>36e3)return{density:0,bulgeWeight:0,armWeight:0,diskWeight:0,haloWeight:0,sunExclusion:s};let d=e*mp+t*hp,f=-e*hp+t*mp,p=Math.hypot(d/13200,f/4600,n/2900),m=Math.exp(-p*1.85)*1.45,h=Math.hypot(c/4200,n/2600),g=m+Math.exp(-h*1.6)*2.1,_=1-em(46e3,62e3,c),v=Math.exp(-c/14500)*Math.exp(-u/580)*.65*_+Math.exp(-c/18500)*Math.exp(-u/2100)*.22*_,y=0;if(c>4500&&c<58e3&&u<2400){let n=Math.atan2(t,e),r=Math.log(c/_p)*gp,i=Math.exp(-u/380),a=em(4500,8200,c)*(1-em(42e3,57e3,c))*Math.exp(-(c-8e3)/28e3),o=0;for(let e=0;e<4;e++){let t=e===0||e===2,i=(n-(Math.PI*.5*e+pp+.15-r))%(Math.PI*2);i>Math.PI&&(i-=Math.PI*2),i<-Math.PI&&(i+=Math.PI*2);let a=t?.24:.29,s=t?1.15:.85,c=Math.exp(-(i*i)/(2*a*a))*s;c>o&&(o=c)}let s=(n-Math.PI)%(Math.PI*2);if(s>Math.PI&&(s-=Math.PI*2),s<-Math.PI&&(s+=Math.PI*2),Math.abs(s)<.7){let e=c-dp*Math.exp(-s/gp),t=Math.exp(-(e*e)/512e4)*Math.exp(-(s*s)/(.56*.28))*.72;t>o&&(o=t)}y=o*i*a*1.15}let b=1-em(52e3,74e3,l),x=.065/(1+(l/14e3)**2.4)*b,S=g+y+v+x;if(S<1e-4)return{density:0,bulgeWeight:0,armWeight:0,diskWeight:0,haloWeight:0,sunExclusion:s};let C=1/S;return{density:S*s,bulgeWeight:g*C,armWeight:y*C,diskWeight:v*C,haloWeight:x*C,sunExclusion:s}}function im(e,t,n){let r=e(),i=Math.min(9,Math.floor(e()*10)),a,o,s,c=e(),l=c<t.armWeight,u=!l&&c<t.armWeight+t.bulgeWeight,d=!l&&!u&&c>1-t.haloWeight;n?l?r<.04?(a=`O${Math.max(4,i)}Ia`,o=-.31+e()*.06,s=-6.2+e()*1.4):r<.28?(a=`B${i}V`,o=-.26+i/10*.24,s=-3.4+i/10*2.8+(e()-.5)*.7):r<.62?(a=`A${i}V`,o=-.01+i/10*.29,s=.2+i/10*2+(e()-.5)*.6):r<.84?(a=`F${i}V`,o=.3+i/10*.26,s=2.1+i/10*1.4+(e()-.5)*.5):r<.96?(a=`K${i}III`,o=.95+i/10*.55,s=-.3+e()*1.5):(a=`M${Math.min(5,i)}Ib`,o=1.65+e()*.35,s=-5.2+e()*1.5):u||d?r<.56?(a=`K${i}III`,o=.92+i/10*.58,s=-.4+e()*1.6):r<.78?(a=`M${Math.min(6,i)}III`,o=1.45+e()*.45,s=-1.2+e()*1.4):r<.93?(a=`G${i}III`,o=.68+i/10*.24,s=.4+e()*1.2):(a=`A${i}III`,o=.02+e()*.22,s=.3+e()*1.1):r<.24?(a=`A${i}V`,o=0+i/10*.28,s=.4+i/10*1.9):r<.55?(a=`F${i}V`,o=.3+i/10*.26,s=2.1+i/10*1.4):r<.88?(a=`K${i}III`,o=.9+i/10*.55,s=-.2+e()*1.4):(a=`G${i}III`,o=.65+i/10*.25,s=.5+e()*1):l&&r<.14?(a=r<.03?`B${i}V`:`A${i}V`,o=r<.03?-.24+i/10*.22:-.01+i/10*.29,s=r<.03?-2.2+e()*2.2:.6+e()*1.8):(u||d)&&r<.28?(a=r<.2?`K${i}III`:`M${Math.min(5,i)}III`,o=r<.2?.95+i/10*.5:1.48+e()*.42,s=-.5+e()*1.8):r<.24?(a=`F${i}V`,o=.3+i/10*.26,s=2.4+i/10*1.8):r<.52?(a=`G${i}V`,o=.58+i/10*.22,s=4.2+i/10*1.6):r<.82?(a=`K${i}V`,o=.82+i/10*.54,s=5.8+i/10*2.2):r<.97?(a=`M${Math.min(6,i)}V`,o=1.4+i/10*.55,s=8.2+e()*3.5):(a=`DA${Math.max(1,i)}`,o=.02+e()*.22,s=10.5+e()*2.2);let f=up(s,10,o,a);return{absMag:s,bv:o,spectralType:a,tempK:cp(o),radiusSolar:f.radius,massSolar:f.mass}}function am(e,t,n,r,i,a){return`${a.bulgeWeight>=.45?`Sgr-Core`:a.armWeight>=.38?`MW-Arm`:a.haloWeight>=.45?`MW-Halo`:`MW-Disk`} WRG-${((tm(e,t,n,r)^i*0x9e3779b1)>>>0).toString(36).toUpperCase().slice(0,5).padStart(5,`0`)}`}var om=[{name:`Aries`,index:0},{name:`Taurus`,index:1},{name:`Gemini`,index:2},{name:`Cancer`,index:3},{name:`Leo`,index:4},{name:`Virgo`,index:5},{name:`Libra`,index:6},{name:`Scorpio`,index:7},{name:`Sagittarius`,index:8},{name:`Capricorn`,index:9},{name:`Aquarius`,index:10},{name:`Pisces`,index:11}],sm=[`Ari`,`Tau`,`Gem`,`Cnc`,`Leo`,`Vir`,`Lib`,`Sco`,`Sgr`,`Cap`,`Aqr`,`Psc`],cm=new od,lm=class e{bounds;capacity;points;children;divided;constructor(e,t=64){this.bounds=e,this.capacity=t,this.points=[],this.children=null,this.divided=!1}insert(e){return this.bounds.containsPoint(e.position)?this.points.length<this.capacity&&!this.divided?(this.points.push(e),!0):(this.divided||this.subdivide(),this.children?this.children[0].insert(e)||this.children[1].insert(e)||this.children[2].insert(e)||this.children[3].insert(e)||this.children[4].insert(e)||this.children[5].insert(e)||this.children[6].insert(e)||this.children[7].insert(e):!1):!1}subdivide(){let t=this.bounds.min,n=this.bounds.max,r=new G().addVectors(t,n).multiplyScalar(.5),i=[new od(t,r),new od(new G(r.x,t.y,t.z),new G(n.x,r.y,r.z)),new od(new G(t.x,t.y,r.z),new G(r.x,r.y,n.z)),new od(new G(r.x,t.y,r.z),new G(n.x,r.y,n.z)),new od(new G(t.x,r.y,t.z),new G(r.x,n.y,r.z)),new od(new G(r.x,r.y,t.z),new G(n.x,n.y,r.z)),new od(new G(t.x,r.y,r.z),new G(r.x,n.y,n.z)),new od(r,n)];this.children=i.map(t=>new e(t,this.capacity)),this.divided=!0;for(let e of this.points)for(let t of this.children)if(t.insert(e))break;this.points=[]}queryRay(e,t=0,n=[]){if(t>0){if(cm.copy(this.bounds).expandByScalar(t),!e.intersectsBox(cm))return n}else if(!e.intersectsBox(this.bounds))return n;if(this.points.length>0)for(let e of this.points)n.push(e);if(this.children)for(let r of this.children)r.queryRay(e,t,n);return n}},um=1022712165e-15*B;function dm(e){return`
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
  `}var fm=`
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

  ${mo}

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
    vec3 finalRgb = mix(col, max(col, vec3(1.0) * uBrightness * 0.75 * min(uExposureBoost, 1.0)), core * 0.55 * brightFactor);
    if (vAtmoRedden > 0.005) {
      finalRgb *= mix(vec3(1.0), vec3(1.12, 0.86, 0.62), vAtmoRedden);
    }
    gl_FragColor = vec4(finalRgb * psf * vAtmoAtten, uOpacity * clamp(psf * vAtmoAtten, 0.0, 1.0));
  }
`,pm=`
  attribute vec3 velocity;
  uniform float uDeltaYears;

  void main() {
    vec3 displaced = position + velocity * uDeltaYears;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`,mm=`
  uniform vec3 uColor;
  uniform float uOpacity;

  void main() {
    gl_FragColor = vec4(uColor, uOpacity);
  }
`,hm=`whiterabbit:stars-changed`,gm=[{id:0,file:`stars_data_0.bin`,meta:`stars_meta_0.json`,minMagTrigger:-1/0,pickable:!0},{id:1,file:`stars_data_1.bin`,meta:`stars_meta_1.json`,minMagTrigger:6.5,pickable:!0},{id:2,file:`stars_data_2.bin`,meta:`stars_meta_2.json`,minMagTrigger:8,pickable:!0},{id:3,file:`stars_data_3.bin`,meta:`stars_meta_3.json`,minMagTrigger:9.5,pickable:!1},{id:4,file:`stars_data_4.bin`,meta:`stars_meta_4.json`,minMagTrigger:10.5,pickable:!1},{id:5,file:`stars_data_5.bin`,minMagTrigger:11,pickable:!1,remote:!0},{id:6,file:`stars_data_6.bin`,minMagTrigger:11.6,pickable:!1,remote:!0},{id:7,file:`stars_data_7.bin`,minMagTrigger:12.1,pickable:!1,remote:!0},{id:8,file:`stars_data_8.bin`,minMagTrigger:12.5,pickable:!1,remote:!0}],_m=class{scene;starsGroup;chunks;allStarData;brightness;currentBrightness;currentLimit;saturation;brightnessUniform;opacityUniform;sizeScaleUniform;saturationUniform;fovScaleUniform;pixelRatioUniform;deltaYearsUniform;skyZenithUniform;skyAtmoStrengthUniform;skyBortleUniform;skyTimeUniform;telescopeMagGainUniform;exposureBoostUniform;lastFov=60;lastEpochMs=NaN;lastProperMotionEnabled=!0;loadingChunks;hydratedMetaChunks;constructor(e){this.scene=e,this.starsGroup=new K,this.starsGroup.name=`StarsGroup`,this.starsGroup.renderOrder=-1,this.scene.add(this.starsGroup),this.chunks=new Map,this.allStarData=[],this.starsGroup.userData={starData:this.allStarData,manager:this},this.brightness=C.starBrightness,this.currentBrightness=this.brightness,this.currentLimit=C.magnitudeLimit??6,this.saturation=C.starSaturation===void 0?1:C.starSaturation,this.brightnessUniform={value:1.2},this.opacityUniform={value:.9},this.sizeScaleUniform={value:1},this.saturationUniform={value:this.saturation},this.fovScaleUniform={value:1},this.pixelRatioUniform={value:typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1},this.deltaYearsUniform={value:0},this.skyZenithUniform={value:new G(0,1,0)},this.skyAtmoStrengthUniform={value:0},this.skyBortleUniform={value:3},this.skyTimeUniform={value:0},this.telescopeMagGainUniform={value:0},this.exposureBoostUniform={value:1},this.applyBrightness(this.currentBrightness),this.setEpoch(C.date),this.loadingChunks=new Set,this.hydratedMetaChunks=new Set}setEpoch(e){let t=C.enableProperMotion!==!1,n=e.getTime();(t!==this.lastProperMotionEnabled||n!==this.lastEpochMs)&&(this.lastProperMotionEnabled=t,this.lastEpochMs=n,this.deltaYearsUniform.value=t?(n-np)/rp:0)}setFov(e){if(Math.abs(e-this.lastFov)<.05)return;this.lastFov=e;let t=Math.tan(q.degToRad(30)),n=Math.tan(q.degToRad(Math.max(5,Math.min(120,e))*.5)),r=(t/Math.max(n,.02))**.25;this.fovScaleUniform.value=Math.max(.55,Math.min(1.65,r))}setSkyAtmosphereParams(e,t,n,r){e&&this.skyZenithUniform.value.copy(e),this.skyAtmoStrengthUniform.value=Math.max(0,Math.min(1,t)),this.skyBortleUniform.value=Math.max(1,Math.min(9,n)),this.skyTimeUniform.value=r}applyMetaToChunkData(e,t,n){if(n){if(!Array.isArray(n)&&n.v===2){let r=n,i=Math.min(r.count,e.length),a=r.conTable||[``],o=r.specTable||[``];if(r.conB64){let t=ap(r.conB64),n=Math.min(i,t.length);for(let r=0;r<n;r++){let n=a[t[r]];n&&(e[r].constellation=n)}}if(r.specB64){let n=ap(r.specB64),a=new Uint16Array(n.buffer,n.byteOffset,Math.floor(n.byteLength/2)),s=Math.min(i,a.length);for(let n=0;n<s;n++){let r=o[a[n]];if(r){let i=e[n];if(i.spectralType=r,Number.isNaN(t[n])||r.includes(`I`)||r.startsWith(`D`)){let e=up(i.mag,i.distance??10,t[n],r);i.luminosity=e.luminosity,i.radius=e.radius,i.mass=e.mass,i.temperature=e.temperature}}}}else if(r.specSparse){let n=r.specSparse;for(let r=0;r+1<n.length;r+=2){let a=n[r],s=o[n[r+1]];if(a<i&&s){let n=e[a];if(n.spectralType=s,Number.isNaN(t[a])||s.includes(`I`)||s.startsWith(`D`)){let e=up(n.mag,n.distance??10,t[a],s);n.luminosity=e.luminosity,n.radius=e.radius,n.mass=e.mass,n.temperature=e.temperature}}}}if(r.hipPairsB64){let t=ap(r.hipPairsB64),n=new Uint32Array(t.buffer,t.byteOffset,Math.floor(t.byteLength/4));for(let t=0;t+1<n.length;t+=2){let r=n[t];r<i&&(e[r].hip=n[t+1])}}if(r.hdPairsB64){let t=ap(r.hdPairsB64),n=new Uint32Array(t.buffer,t.byteOffset,Math.floor(t.byteLength/4));for(let t=0;t+1<n.length;t+=2){let r=n[t];r<i&&(e[r].hd=n[t+1])}}if(r.named)for(let t=0;t<r.named.length;t++){let n=r.named[t],a=n[0];if(a>=i)continue;let o=e[a],s=n[1];s&&(o.id=s),n[2]&&(o.name=n[2]),n[3]&&(o.bayer=n[3]),n[4]&&(o.flamsteed=n[4])}}else if(Array.isArray(n)){let t=Math.min(n.length,e.length);for(let r=0;r<t;r++){let[t,i,a,o,s,c,l,u]=n[r],d=e[r];d.id=t,d.name=i,d.bayer=a,d.flamsteed=o,d.hip=s,d.hd=c,d.spectralType=l||`Unknown`,d.constellation=u}}}}async hydrateChunkMeta(e){if(this.hydratedMetaChunks.has(e))return;let t=this.chunks.get(e),n=gm[e];if(t&&n&&t.data.length!==0){this.hydratedMetaChunks.add(e);try{let e=await(await fetch(`/assets/${n.meta}`)).json();this.applyMetaToChunkData(t.data,t.cis,e)}catch(t){this.hydratedMetaChunks.delete(e),L.warn(`Failed to hydrate star metadata for chunk ${e}:`,t)}}}async loadChunk(e){if(this.chunks.has(e)||this.loadingChunks.has(e))return;this.loadingChunks.add(e),typeof window<`u`&&window.dispatchEvent(new CustomEvent(hm));let t=gm[e];if(!t)this.loadingChunks.delete(e);else try{L.log(`Loading star chunk ${e}${t.remote?` (Cloudflare R2 Gaia DR3)`:``}...`);let n=e===0&&!!t.meta,r=t.remote?sr(t.file):`/assets/${t.file}`,i=fetch(r),a=n?fetch(`/assets/${t.meta}`).then(e=>e.json()):Promise.resolve(null),[o,s]=await Promise.all([a,i]);if(!s.ok)throw Error(`HTTP ${s.status} loading ${r}`);let c=ip(await s.arrayBuffer()),l=c.count,u=new Float32Array(l*3),d=new Float32Array(l*3),f=new Float32Array(l),p=t.pickable,m=p?Array(l):[],{rawXYZ:h,mags:g,cis:_,velocitiesKmS:v,legacyRGB:y,legacyPhysics:b}=c,x=v?new Float32Array(l*3):null;for(let t=0;t<l;t++){let n=t*3,r=h[n],i=h[n+1],a=h[n+2],o=g[t],s=_[t],c=-.921*o,l=1,S=1;if(o>2&&(S=o<=11?Math.max(.085,1-(o-2)*.095):Math.max(.024,.085*.66**(o-11))),c<-6){l=1.15+(c+6)*.08;let e=o>11?.58:.7;l<e&&(l=e)}else l=1.15+(c+6)**1.48*.42;l=Math.min(l,14),f[t]=l,u[n]=r*B,u[n+1]=a*B,u[n+2]=-i*B;let C=0,w=0,T=0,E,D,O;if(v&&x&&(C=v[n],w=v[n+1],T=v[n+2],x[n]=C*um,x[n+1]=T*um,x[n+2]=-w*um),y?(E=y[n],D=y[n+1],O=y[n+2]):[E,D,O]=sp(s),d[n]=E*S,d[n+1]=D*S,d[n+2]=O*S,p){let n=Math.max(Math.hypot(r,i,a),.1),c,l,u,d;if(b){let e=t*4;c=b[e],l=b[e+1],u=b[e+2],d=b[e+3]}else{let e=up(o,n,s);c=e.luminosity,l=e.radius,u=e.mass,d=e.temperature}m[t]={id:e*1e6+t,name:``,bayer:``,flamsteed:``,spectralType:`Unknown`,constellation:``,luminosity:c,radius:l,mass:u,temperature:d,mag:o,ci:Number.isNaN(s)?void 0:s,distance:n,x:r,y:i,z:a,vx:C,vy:w,vz:T}}}o&&p&&(this.applyMetaToChunkData(m,_,o),this.hydratedMetaChunks.add(e));let S=new ld;S.setAttribute(`position`,new il(u,3)),S.setAttribute(`color`,new il(d,3)),S.setAttribute(`starSize`,new il(f,1)),S.setAttribute(`starMag`,new il(g,1)),x&&S.setAttribute(`velocity`,new il(x,3));let C=new Y({uniforms:{uBrightness:this.brightnessUniform,uOpacity:this.opacityUniform,uSizeScale:this.sizeScaleUniform,uSaturation:this.saturationUniform,uFovScale:this.fovScaleUniform,uPixelRatio:this.pixelRatioUniform,uDeltaYears:this.deltaYearsUniform,uSkyZenith:this.skyZenithUniform,uSkyAtmoStrength:this.skyAtmoStrengthUniform,uSkyBortle:this.skyBortleUniform,uSkyTime:this.skyTimeUniform,uTelescopeMagGain:this.telescopeMagGainUniform,uExposureBoost:this.exposureBoostUniform},vertexShader:dm(!!x),fragmentShader:fm,transparent:!0,depthWrite:!1,blending:2}),w=new ed(S,C);w.frustumCulled=!1,this.starsGroup.add(w);let T=p?this.buildOctree(m):null;if(this.chunks.set(e,{points:w,octree:T,data:m,mags:g,cis:_,starCount:l}),p&&this.updateAllStarData(),!n&&p){let t=window.requestIdleCallback;typeof t==`function`?t(()=>void this.hydrateChunkMeta(e)):setTimeout(()=>void this.hydrateChunkMeta(e),2e3)}this.setMagnitudeLimit(this.currentLimit)}catch(t){L.error(`Failed to load chunk ${e}`,t)}finally{this.loadingChunks.delete(e),typeof window<`u`&&window.dispatchEvent(new CustomEvent(hm))}}createLinkedStarMaterial(e){return new Y({uniforms:{uBrightness:this.brightnessUniform,uOpacity:this.opacityUniform,uSizeScale:this.sizeScaleUniform,uSaturation:this.saturationUniform,uFovScale:this.fovScaleUniform,uPixelRatio:this.pixelRatioUniform,uDeltaYears:this.deltaYearsUniform,uSkyZenith:this.skyZenithUniform,uSkyAtmoStrength:this.skyAtmoStrengthUniform,uSkyBortle:this.skyBortleUniform,uSkyTime:this.skyTimeUniform,uTelescopeMagGain:e?.telescopeMagGainUniform??this.telescopeMagGainUniform,uExposureBoost:e?.exposureBoostUniform??this.exposureBoostUniform},vertexShader:dm(!1),fragmentShader:fm,transparent:!0,depthWrite:!1,blending:2})}unloadChunk(e){if(!this.chunks.has(e))return;let t=this.chunks.get(e);t&&(this.starsGroup.remove(t.points),t.points.geometry.dispose(),Array.isArray(t.points.material)?t.points.material.forEach(e=>{e.dispose()}):t.points.material.dispose()),this.chunks.delete(e),this.updateAllStarData()}buildOctree(e){let t=1/0,n=1/0,r=1/0,i=-1/0,a=-1/0,o=-1/0;for(let s=0;s<e.length;s++){let c=e[s],l=(c.x??0)*B,u=(c.z??0)*B,d=-(c.y??0)*B;l<t&&(t=l),u<n&&(n=u),d<r&&(r=d),l>i&&(i=l),u>a&&(a=u),d>o&&(o=d)}let s=new lm(new od(new G(t-100,n-100,r-100),new G(i+100,a+100,o+100)),64);for(let t=0;t<e.length;t++){let n=e[t],r=(n.x??0)*B,i=(n.z??0)*B,a=-(n.y??0)*B;s.insert({position:new G(r,i,a),data:n,index:t})}return s}updateAllStarData(){this.allStarData.length=0,this.chunks.forEach(e=>{let t=e.data;for(let e=0;e<t.length;e++)this.allStarData.push(t[e])}),this.starsGroup.userData.starData=this.allStarData}getOctrees(){let e=[];return this.chunks.forEach(t=>{t.octree&&e.push(t.octree)}),e}visibleCount=0;setMagnitudeLimit(e){this.currentLimit=e;for(let t=1;t<gm.length;t++)e>gm[t].minMagTrigger&&this.loadChunk(gm[t].id);let t=0;this.chunks.forEach(n=>{let r=n.mags,i=r.length;if(i===0)return;let a=0;if(r[0]>e)a=0;else if(r[i-1]<=e)a=i;else{let t=0,n=i-1;for(;t<=n;){let i=t+n>>1;r[i]<=e?(a=i+1,t=i+1):n=i-1}}t+=a,n.points?.geometry&&n.points.geometry.setDrawRange(0,a)}),this.visibleCount=t,typeof window<`u`&&window.dispatchEvent(new CustomEvent(hm))}getCounts(){let e=0;return this.chunks.forEach(t=>{e+=t.starCount}),{total:e,visible:this.visibleCount,loading:this.loadingChunks.size}}setBrightness(e){this.brightness=e,this.applyBrightness(e)}applyBrightness(e){let t=e??.5;this.currentBrightness=t;let n=0,r=0,i=1;if(t<=.5){let e=t/.5;r=.65+e*.25,n=.6+e*.6,i=.95}else if(t<=1){let e=(t-.5)/.5;r=.9+e*.1,n=1.2+e*3.2,i=.95+e*.45}else{let e=(t-1)/.43;r=1,n=4.4+e*2.8,i=1.4+e*.45}this.brightnessUniform.value=n,this.opacityUniform.value=r,this.sizeScaleUniform.value=i}setSaturation(e){this.saturation=e,this.saturationUniform.value=e}};async function eh(e){let t=new _m(e);return await t.loadChunk(0),{stars:t.starsGroup,rawData:t.allStarData,manager:t}}async function th(e,t,n,r){try{let i=await(await fetch(`/assets/asterisms_lines_all.json`)).json(),a=new Map;n.forEach(e=>{let t=(e.x??0)*B,n=(e.z??0)*B,r=-(e.y??0)*B,i=(e.vx??0)*um,o=(e.vz??0)*um,s=-(e.vy??0)*um;a.set(e.id,{pos:new G(t,n,r),vel:new G(i,o,s)})});let o=r?r.deltaYearsUniform:{value:0},s=new Y({uniforms:{uColor:{value:new X(7842542)},uOpacity:{value:.45},uDeltaYears:o},vertexShader:pm,fragmentShader:mm,transparent:!0,blending:2,depthWrite:!1}),c=new Y({uniforms:{uColor:{value:new X(0xbbccee)},uOpacity:{value:.35},uDeltaYears:o},vertexShader:pm,fragmentShader:mm,transparent:!0,blending:2,depthWrite:!1}),l=0,u=0;for(let[n,r]of Object.entries(i)){let i=sm.includes(n),o=i?e:t,d=i?s:c;for(let e of r){let t=[],r=[],i=!1;for(let n of e){let e=a.get(n);e?(t.push(e.pos),r.push(e.vel.x,e.vel.y,e.vel.z)):i=!0}if(!i&&t.length>=2){let e=new ld().setFromPoints(t);e.setAttribute(`velocity`,new il(r,3));let i=new fl(e,d);i.frustumCulled=!1,i.userData={type:`asterism`,id:n},o.add(i)}}i?l++:u++}L.log(`Created ${l} zodiacs and ${u} other asterisms (GPU proper motion enabled).`)}catch(e){L.error(`Error creating asterisms`,e)}}async function nh(e){try{let t=await fetch(`/assets/constellations.bounds.geojson`);if(!t.ok)throw Error(`Failed to fetch constellation boundaries`);let n=await t.json(),r=new iu({color:5596791,transparent:!0,opacity:.4,blending:2,depthWrite:!1}),i=B*100;n.features.forEach(t=>{if(!t.geometry)return;let n=t.geometry.type,a=[];n===`Polygon`?a.push(...t.geometry.coordinates):n===`MultiPolygon`&&t.geometry.coordinates.forEach(e=>{a.push(...e)}),a.forEach(n=>{let a=[];n.forEach(([e,t])=>{let n=q.degToRad(e),r=q.degToRad(t),o=i*Math.cos(r)*Math.cos(n),s=i*Math.cos(r)*Math.sin(n),c=i*Math.sin(r);a.push(new G(o,c,-s))});let o=new ld().setFromPoints(a),s=new fl(o,r);s.userData={type:`constellation`,id:t.id||t.properties?.id},e.add(s)})}),L.log(`Created constellation boundaries from GeoJSON`)}catch(e){L.error(`Failed to load constellations`,e)}}var rh=3.261563777,ih=420,ah=88e3,oh=[{tier:0,cellSizeLy:240,gridRadius:1,maxStarsPerCell:2800,baseStarsAtUnitDensity:1200,brightGiantsOnly:!1,fadeStartLy:230,fadeEndLy:420,maxLruCells:32},{tier:1,cellSizeLy:1100,gridRadius:1,maxStarsPerCell:3600,baseStarsAtUnitDensity:1650,brightGiantsOnly:!0,fadeStartLy:1050,fadeEndLy:1850,maxLruCells:32}],sh=`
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
`,ch=`
  uniform float uBrightness;
  uniform float uOpacity;
  uniform float uSaturation;

  varying vec3 vColor;
  varying float vAppMag;
  varying float vDistFade;
  varying float vDesiredPt;
  varying float vRenderPt;

  ${mo}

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
`;function lh(e,t,n){let r=e+nf,i=t,a=n-65;return[r*rf[0]+i*af[0]+a*of[0],r*rf[1]+i*af[1]+a*of[1],r*rf[2]+i*af[2]+a*of[2]]}function uh(e,t,n){let r=e*rf[0]+t*rf[1]+n*rf[2],i=e*af[0]+t*af[1]+n*af[2],a=e*of[0]+t*of[1]+n*of[2];return[r-nf,i,a+65]}var dh=class{name=`proceduralGalaxyStars`;group;starsRef;tierMaterials=[null,null];tierCaches=[new Map,new Map];frameCounter=0;lastCamDistSunLy=0;lastCamDistGcLy=nf;lastLocalDensity=0;lastRegion=`Solar Neighborhood`;lastStarsVisible=0;tempCamLocal=new G;tempInvEuler=new gl;constructor(e,t){this.starsRef=t,this.group=new K,this.group.name=`ProceduralGalaxyStarsGroup`,this.group.renderOrder=-1,this.group.visible=!1,e.add(this.group)}ensureMaterial(e){let t=this.tierMaterials[e];if(t)return t;let n=this.starsRef.value?.userData?.manager;if(!n?.brightnessUniform)return null;let r=oh[e],i=new Y({uniforms:{uBrightness:n.brightnessUniform,uOpacity:n.opacityUniform??{value:.9},uSizeScale:n.sizeScaleUniform??{value:1},uSaturation:n.saturationUniform??{value:.3},uFovScale:n.fovScaleUniform??{value:1},uPixelRatio:n.pixelRatioUniform??{value:1},uFadeStartScene:{value:r.fadeStartLy*Q},uFadeEndScene:{value:r.fadeEndLy*Q},uParsecToScene:{value:B}},vertexShader:sh,fragmentShader:ch,transparent:!0,depthWrite:!1,blending:2});return this.tierMaterials[e]=i,i}clearAllSectors(){for(let e of this.tierCaches){for(let t of e.values())this.group.remove(t.points),t.points.geometry.dispose();e.clear()}this.group.visible=!1,this.lastStarsVisible=0,this.notifyChanged()}update(e){this.frameCounter++;let t=C.enableProceduralGalaxyStars!==!1,n=e.virtualCamPos;if(!t){(this.group.visible||this.tierCaches[0].size>0||this.tierCaches[1].size>0)&&this.clearAllSectors();return}if(!n)return;let r=n.length()/B*rh;if(this.lastCamDistSunLy=r,r<ih){this.group.visible&&(this.group.visible=!1,this.lastStarsVisible=0,this.lastRegion=`Solar Neighborhood`,this.notifyChanged());return}e.universeRotation?(this.group.rotation.copy(e.universeRotation),this.tempInvEuler.set(-e.universeRotation.x,-e.universeRotation.y,-e.universeRotation.z,`ZYX`),this.tempCamLocal.copy(n).applyEuler(this.tempInvEuler)):(this.group.rotation.set(0,0,0),this.tempCamLocal.copy(n));let i=this.tempCamLocal.x,a=this.tempCamLocal.y,o=this.tempCamLocal.z,[s,c,l]=uh(i/Q,-o/Q,a/Q),u=Math.hypot(s,c,l);if(this.lastCamDistGcLy=u,u>ah){this.group.visible&&(this.group.visible=!1,this.lastStarsVisible=0,this.lastRegion=`Extragalactic Space`,this.notifyChanged());return}let d=this.ensureMaterial(0),f=this.ensureMaterial(1);if(d&&f){this.group.visible=!0;for(let e=0;e<2;e++)for(let t of this.tierCaches[e].values())t.points.visible&&t.points.position.set(t.centerSceneX-i,t.centerSceneY-a,t.centerSceneZ-o);if(this.frameCounter%4==0){let e=rm(s,c,l);this.lastLocalDensity=e.density,this.lastRegion=e.density<.002?r<1350?`Solar Neighborhood (Real Gaia DR4)`:`Outer Galactic Halo`:e.bulgeWeight>=.45?`Galactic Core / Bar`:e.armWeight>=.36?`Spiral Arm`:e.haloWeight>=.45?`Galactic Halo`:`Milky Way Disk`;let t=2,n=0;for(let e of oh){let r=this.tierCaches[e.tier],u=e.tier===0?d:f,p=Math.floor(s/e.cellSizeLy),m=Math.floor(c/e.cellSizeLy),h=Math.floor(l/e.cellSizeLy),g=new Set,_=[],v=e.gridRadius;for(let t=-v;t<=v;t++)for(let s=-v;s<=v;s++)for(let c=-v;c<=v;c++){let l=p+t,u=m+s,d=h+c,f=`${e.tier}:${l},${u},${d}`;g.add(f);let v=r.get(f);v?(v.lastUsedFrame=this.frameCounter,v.points.visible=v.starCount>0,v.points.position.set(v.centerSceneX-i,v.centerSceneY-a,v.centerSceneZ-o),n+=v.starCount):_.push({ix:l,iy:u,iz:d,dist2:t*t+s*s+c*c,key:f})}if(_.length>0&&t>0){_.sort((e,t)=>e.dist2-t.dist2);for(let s=0;s<_.length&&t>0;s++){let c=_[s],l=this.buildSector(e,c.ix,c.iy,c.iz,c.key,u,i,a,o);r.set(c.key,l),n+=l.starCount,t--}}for(let[e,t]of r.entries())g.has(e)||(t.points.visible=!1);this.evictLru(r,e.maxLruCells)}n!==this.lastStarsVisible&&(this.lastStarsVisible=n,this.notifyChanged())}}}buildSector(e,t,n,r,i,a,o,s,c){let l=(t+.5)*e.cellSizeLy,u=(n+.5)*e.cellSizeLy,d=(r+.5)*e.cellSizeLy,f=rm(l,u,d),[p,m,h]=lh(l,u,d),g=p*Q,_=h*Q,v=-m*Q,y=p/rh,b=m/rh,x=h/rh,S=Math.round(f.density*e.baseStarsAtUnitDensity),C=S<3?0:Math.min(e.maxStarsPerCell,S),w=nm(tm(e.tier,t,n,r)),T=new Float32Array(C*3),E=new Float32Array(C*3),D=new Float32Array(C),O=e.tier===0&&C>0?new Float32Array(C*3):void 0,k=e.tier===0&&C>0?new Float32Array(C):void 0,A=e.cellSizeLy*.5,j=0;for(let t=0;t<C;t++){let t=(w()*2-1)*A,n=(w()*2-1)*A,r=(w()*2-1)*A,i=l+t,a=u+n,o=d+r;if(Math.hypot(i+26670,a,o-65)<=700)continue;let s=im(w,f,e.brightGiantsOnly),c=t*rf[0]+n*af[0]+r*of[0],p=t*rf[1]+n*af[1]+r*of[1],m=t*rf[2]+n*af[2]+r*of[2],h=j*3;T[h]=c*Q,T[h+1]=m*Q,T[h+2]=-p*Q;let[g,_,v]=sp(s.bv);E[h]=g,E[h+1]=_,E[h+2]=v,D[j]=s.absMag,O&&k&&(O[h]=c/rh,O[h+1]=p/rh,O[h+2]=m/rh,k[j]=s.bv),j++}let M=new ld;M.setAttribute(`position`,new il(T.subarray(0,j*3),3)),M.setAttribute(`aColor`,new il(E.subarray(0,j*3),3)),M.setAttribute(`aAbsMag`,new il(D.subarray(0,j),1));let N=new ed(M,a);return N.name=`ProcGalSector_${i}`,N.frustumCulled=!1,N.visible=j>0,N.position.set(g-o,_-s,v-c),this.group.add(N),{key:i,tier:e.tier,ix:t,iy:n,iz:r,centerSceneX:g,centerSceneY:_,centerSceneZ:v,centerPcX:y,centerPcY:b,centerPcZ:x,relPcXYZ:O?.subarray(0,j*3),absMags:j>0?D.subarray(0,j):void 0,bvs:k?.subarray(0,j),popSample:f,points:N,starCount:j,lastUsedFrame:this.frameCounter}}evictLru(e,t){for(;e.size>t;){let t=null,n=1/0;for(let[r,i]of e.entries())i.lastUsedFrame<n&&(n=i.lastUsedFrame,t=r);if(!t)break;let r=e.get(t);r&&(this.group.remove(r.points),r.points.geometry.dispose()),e.delete(t)}}findNearestProceduralStar(e,t,n,r=.008){if(!this.group.visible||C.enableProceduralGalaxyStars===!1)return null;let i=r*r,a=null,o=-1;for(let r of this.tierCaches[0].values()){if(!r.points.visible||!r.relPcXYZ||!r.absMags||!r.bvs)continue;let s=r.centerPcX-e,c=r.centerPcY-t,l=r.centerPcZ-n;if(s*s+c*c+l*l>5625)continue;let u=r.relPcXYZ,d=r.starCount;for(let s=0;s<d;s++){let c=s*3,l=r.centerPcX+u[c]-e,d=r.centerPcY+u[c+1]-t,f=r.centerPcZ+u[c+2]-n,p=l*l+d*d+f*f;p<i&&(i=p,a=r,o=s)}}if(!a||o<0||!a.relPcXYZ||!a.absMags||!a.bvs)return null;let s=o*3,c=a.centerPcX+a.relPcXYZ[s],l=a.centerPcY+a.relPcXYZ[s+1],u=a.centerPcZ+a.relPcXYZ[s+2],d=a.absMags[o],f=a.bvs[o],p=Math.max(1,Math.hypot(c,l,u)),m=d+5*(Math.log10(p)-1),h=am(a.tier,a.ix,a.iy,a.iz,o,a.popSample),g=4600*(1/(.92*f+1.7)+1/(.92*f+.62)),_=g>=28e3?`O5V`:g>=1e4?`B5V`:g>=7500?`A2V`:g>=6e3?`F5V`:g>=5200?`G2V`:g>=3800?`K2V`:`M2V`;return{id:-1-o,name:h,mag:m,ci:f,spectralType:d<.5&&g<5600?`${_.slice(0,2)}III`:_,temperature:g,distance:p,x:c,y:l,z:u}}notifyChanged(){typeof window<`u`&&window.dispatchEvent(new CustomEvent(hm))}getTelemetry(){return{enabled:C.enableProceduralGalaxyStars!==!1,active:this.group.visible,camDistSunLy:Number(this.lastCamDistSunLy.toFixed(1)),camDistGcLy:Number(this.lastCamDistGcLy.toFixed(1)),localDensity:Number(this.lastLocalDensity.toFixed(3)),region:this.lastRegion,sectorsLoaded:this.tierCaches[0].size+this.tierCaches[1].size,starsVisible:this.lastStarsVisible}}dispose(){this.clearAllSectors(),this.tierMaterials[0]?.dispose(),this.tierMaterials[1]?.dispose(),this.tierMaterials[0]=null,this.tierMaterials[1]=null,this.group.parent?.remove(this.group)}},fh=null;function ph(e){fh=e}function mh(e,t){let n=(e||``).trim().toUpperCase(),r=n[0]||``;if(!`OBAFGKM`.includes(r)){let e=t||5800;r=e>=3e4?`O`:e>=1e4?`B`:e>=7500?`A`:e>=6e3?`F`:e>=5200?`G`:e>=3700?`K`:`M`}let i=/IA|IB|II(?!I)/.test(n),a=!i&&/III/.test(n),o;switch(r){case`O`:o={coreColor:new X(0xf4f9ff),midColor:new X(0x9ec4ff),limbColor:new X(3898367),spotColor:new X(2643656),coronaColor:new X(6136063),cellFreq:14,spotStrength:.12,boilSpeed:.42,limbPower:1.5,defaultSolarRadii:12};break;case`B`:o={coreColor:new X(0xf7fbff),midColor:new X(0xbcd8ff),limbColor:new X(5609215),spotColor:new X(3829462),coronaColor:new X(8042751),cellFreq:13,spotStrength:.14,boilSpeed:.36,limbPower:1.6,defaultSolarRadii:5.5};break;case`A`:o={coreColor:new X(0xffffff),midColor:new X(0xe2eeff),limbColor:new X(9289215),spotColor:new X(7116492),coronaColor:new X(0xaed4ff),cellFreq:12.5,spotStrength:.16,boilSpeed:.3,limbPower:1.75,defaultSolarRadii:2};break;case`F`:o={coreColor:new X(0xfffdf6),midColor:new X(0xfff0d4),limbColor:new X(0xffca7a),spotColor:new X(0xc28a42),coronaColor:new X(0xffe0a8),cellFreq:11.5,spotStrength:.24,boilSpeed:.26,limbPower:1.9,defaultSolarRadii:1.4};break;case`G`:o={coreColor:new X(0xfffbe0),midColor:new X(0xffd268),limbColor:new X(0xf27b18),spotColor:new X(7218952),coronaColor:new X(0xffaa38),cellFreq:10.5,spotStrength:.36,boilSpeed:.22,limbPower:2.1,defaultSolarRadii:1};break;case`K`:o={coreColor:new X(0xffe8b8),midColor:new X(0xff9b38),limbColor:new X(0xc93c08),spotColor:new X(4657412),coronaColor:new X(0xff7722),cellFreq:8.5,spotStrength:.48,boilSpeed:.19,limbPower:2.25,defaultSolarRadii:.82};break;default:o={coreColor:new X(0xffd296),midColor:new X(0xf05a1a),limbColor:new X(9180164),spotColor:new X(2622722),coronaColor:new X(0xe84818),cellFreq:6.2,spotStrength:.62,boilSpeed:.16,limbPower:2.4,defaultSolarRadii:.42}}return i?(o.cellFreq*=.42,o.spotStrength=Math.min(.82,o.spotStrength+.18),o.boilSpeed*=.75,o.defaultSolarRadii=Math.max(o.defaultSolarRadii,r===`M`?600:75)):a&&(o.cellFreq*=.68,o.spotStrength=Math.min(.75,o.spotStrength+.1),o.defaultSolarRadii=Math.max(o.defaultSolarRadii,18)),o}var hh=`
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
`,gh=`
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
`,_h=`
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
`,eg=`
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
`,tg=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    // Camera-facing billboard in view space
    vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float scaleX = length(modelMatrix[0].xyz);
    mvCenter.xy += position.xy * scaleX;
    gl_Position = projectionMatrix * mvCenter;
  }
`,ng=`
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
`,rg=null;function ig(){return rg}function ag(e,t){let n=e.radius&&e.radius>0?e.radius:t.defaultSolarRadii,r=4.65*Math.max(C.sunScale,.35),i=n<=5?Math.max(.25,n):5+(n-5)**.58*1.45;return Math.min(i*r,400)}function og(e){let t=new K;t.name=`StarCloseupGroup`,t.visible=!1,e.add(t);let n={uTime:{value:0},uCellFreq:{value:10.5},uSpotStrength:{value:.35},uLimbPower:{value:2},uCoreColor:{value:new X(0xfffbe0)},uMidColor:{value:new X(0xffd268)},uLimbColor:{value:new X(0xf27b18)},uSpotColor:{value:new X(7218952)}},r=new pu(1,64,64),i=new Y({uniforms:n,vertexShader:hh,fragmentShader:gh,depthWrite:!0,depthTest:!0}),a=new J(r,i);a.name=`StarCloseupPhotosphere`,a.frustumCulled=!1,t.add(a);let o={uTime:{value:0},uCoronaColor:{value:new X(0xffaa38)},uCoreColor:{value:new X(0xfffbe0)},uOpacity:{value:.9}},s=new pu(1.42,48,48),c=new Y({uniforms:o,vertexShader:_h,fragmentShader:eg,transparent:!0,side:1,blending:2,depthWrite:!1}),l=new J(s,c);l.frustumCulled=!1,l.raycast=()=>{},t.add(l);let u={uCoronaColor:{value:new X(0xffaa38)},uCoreColor:{value:new X(0xfffbe0)},uOpacity:{value:.85}},d=new cl(7.5,7.5),f=new Y({uniforms:u,vertexShader:tg,fragmentShader:ng,transparent:!0,blending:2,depthWrite:!1,depthTest:!0}),p=new J(d,f);p.frustumCulled=!1,p.raycast=()=>{},t.add(p);let m=null,h=4.65,g=.25,_=0,v=new G,y=new G,b=new G,x=new gl,S=new gl;a.userData.getVirtualPosition=()=>v.clone().applyEuler(S);let w={group:t,photosphereMesh:a,activateStar(e,r){m=e;let i=mh(e.spectralType,e.temperature);return h=ag(e,i),g=i.boilSpeed,v.set((e.x??0)*B,(e.z??0)*B,-(e.y??0)*B),n.uCellFreq.value=i.cellFreq,n.uSpotStrength.value=i.spotStrength,n.uLimbPower.value=i.limbPower,n.uCoreColor.value.copy(i.coreColor),n.uMidColor.value.copy(i.midColor),n.uLimbColor.value.copy(i.limbColor),n.uSpotColor.value.copy(i.spotColor),o.uCoronaColor.value.copy(i.coronaColor),o.uCoreColor.value.copy(i.coreColor),u.uCoronaColor.value.copy(i.coronaColor),u.uCoreColor.value.copy(i.coreColor),t.scale.setScalar(h),t.visible=!0,a.visible=!0,{mesh:a,data:{name:r,radius:h},type:`star`}},clear(){m=null,t.visible=!1},update(e,r,i,s){if(S.copy(i),i_()?.getTelemetry().activeSystemId){m&&(m=null,t.visible=!1);return}if(!m&&s&&s.length>0&&++_%20==0&&r.length()>618795){x.set(-i.x,-i.y,-i.z),b.copy(r).applyEuler(x);let e=b.x/B,t=-b.z/B,n=b.y/B,a=null,o=25e-6;for(let r=0;r<s.length;r++){let i=s[r];if(i.x===void 0||i.y===void 0||i.z===void 0)continue;let c=i.x-e,l=i.y-t,u=i.z-n,d=c*c+l*l+u*u;d<o&&(o=d,a=i)}(a||=fh?.findNearestProceduralStar(e,t,n,.008)??null)&&w.activateStar(a,a.name||`HIP ${a.hip}`)}if(!m){t.visible=!1;return}y.copy(v).applyEuler(i),t.position.subVectors(y,r);let c=t.position.length(),l=Math.max(h*3500,4e3);if(c>l){t.visible=!1,c>l*4&&(m=null);return}t.visible=!0;let d=1-q.smoothstep(c,l*.45,l);if(o.uOpacity.value=.88*d,u.uOpacity.value=.82*d,!C.stop&&C.simulationSpeed!==0){let t=Math.min(e,.1),r=C.simulationSpeed,i=Math.sign(r),s=.18+.32*Math.log10(1+Math.abs(r)),c=t*g*s*i;n.uTime.value+=c,o.uTime.value+=c;let l=t*r*(Math.PI*2/216e4);a.rotation.y+=q.clamp(l,-t*3.5,t*3.5)}}};return rg=w,w}var sg=null,cg=null;function lg(){return sg?Promise.resolve(sg):cg||=fetch(`/assets/data/gaia_dr4_binaries.json`).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);return e.json()}).then(e=>sg=e.systems||[]).catch(e=>(L.warn(`[BinaryStarOrbits] Failed to load gaia_dr4_binaries.json:`,e),cg=null,[]))}function ug(){return sg||[]}function dg(e,t,n,r,i,a,o){let s=Math.max(0,Math.min(.96,n)),c=e%(Math.PI*2);c>Math.PI&&(c-=Math.PI*2),c<-Math.PI&&(c+=Math.PI*2);let l=c+s*Math.sin(c);for(let e=0;e<6;e++){let e=l-s*Math.sin(l)-c,t=1-s*Math.cos(l),n=e/Math.max(1e-6,t);if(l-=n,Math.abs(n)<1e-7)break}let u=t*(Math.cos(l)-s),d=t*Math.sqrt(Math.max(0,1-s*s))*Math.sin(l),f=q.degToRad(r),p=q.degToRad(i),m=q.degToRad(a),h=Math.cos(m),g=Math.sin(m),_=Math.cos(p),v=Math.sin(p),y=Math.cos(f),b=Math.sin(f),x=h*_-g*v*y,S=g*_+h*v*y,C=v*b,w=-h*v-g*_*y,T=-g*v+h*_*y,E=_*b;return o.set(u*x+d*w,u*C+d*E,-(u*S+d*T))}var fg=`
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
`,pg=`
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
`,mg=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float scaleX = length(modelMatrix[0].xyz);
    mvCenter.xy += position.xy * scaleX;
    gl_Position = projectionMatrix * mvCenter;
  }
`,hg=`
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
`,gg=`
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
`;function _g(e){let t=new K;t.name=e;let n={uTime:{value:0},uCoreColor:{value:new X(0xffffff)},uMidColor:{value:new X(0xffd268)},uLimbColor:{value:new X(0xf27b18)},uCellFreq:{value:10}},r=new J(new pu(1,48,48),new Y({uniforms:n,vertexShader:fg,fragmentShader:pg}));r.frustumCulled=!1,t.add(r);let i={uColor:{value:new X(0xffaa38)},uOpacity:{value:.85}},a=new J(new cl(6.8,6.8),new Y({uniforms:i,vertexShader:mg,fragmentShader:gg,transparent:!0,blending:2,depthWrite:!1}));return a.frustumCulled=!1,a.raycast=()=>{},t.add(a),{group:t,sphere:r,halo:a,starUniforms:n,haloUniforms:i}}function e_(e,t){let n=t.isWhiteDwarf?{coreColor:new X(0xffffff),midColor:new X(0xd2e8ff),limbColor:new X(7189759),spotColor:new X(4885472),coronaColor:new X(9817343),cellFreq:16,spotStrength:.05,boilSpeed:.45,limbPower:1.4,defaultSolarRadii:.35}:mh(t.spec,t.tempK);return e.starUniforms.uCoreColor.value.copy(n.coreColor),e.starUniforms.uMidColor.value.copy(n.midColor),e.starUniforms.uLimbColor.value.copy(n.limbColor),e.starUniforms.uCellFreq.value=n.cellFreq,e.haloUniforms.uColor.value.copy(n.coronaColor),n}var t_=class{name=`binaryStarOrbits`;group;barycenterAnchor;primaryPair;secondaryPair;bhBillboard;bhUniforms={uTime:{value:0}};orbitLine1;orbitLine2;activeSystem=null;hasBeenApproached=!1;baryLocalEq=new G;baryWorldPos=new G;lastUniverseRot=new gl;tempRelAu=new G;orbitVisualScale=50;primarySceneRadius=6;secondarySceneRadius=4;constructor(e){this.group=new K,this.group.name=`BinaryStarOrbitsGroup`,this.group.visible=!1,e.add(this.group),this.barycenterAnchor=new J(new pu(1,8,8),new fu({visible:!1})),this.barycenterAnchor.name=`BinaryBarycenterAnchor`,this.barycenterAnchor.userData.getVirtualPosition=()=>this.baryLocalEq.clone().applyEuler(this.lastUniverseRot),this.group.add(this.barycenterAnchor),this.primaryPair=_g(`BinaryPrimary`),this.secondaryPair=_g(`BinarySecondary`),this.group.add(this.primaryPair.group),this.group.add(this.secondaryPair.group),this.bhBillboard=new J(new cl(5.5,5.5),new Y({uniforms:this.bhUniforms,vertexShader:mg,fragmentShader:hg,transparent:!0,depthWrite:!1})),this.bhBillboard.name=`GaiaBlackHoleLens`,this.bhBillboard.frustumCulled=!1,this.bhBillboard.visible=!1,this.group.add(this.bhBillboard);let t=e=>{let t=new ld;t.setAttribute(`position`,new Z(new Float32Array(384),3));let n=new iu({color:e,transparent:!0,opacity:.42,depthWrite:!1}),r=new eu(t,n);return r.frustumCulled=!1,r};this.orbitLine1=t(8177919),this.orbitLine2=t(0xffb86c),this.group.add(this.orbitLine1),this.group.add(this.orbitLine2)}activateSystem(e){this.activeSystem=e,this.hasBeenApproached=!1,this.baryLocalEq.set(e.x*B,e.z*B,-e.y*B);let t=e_(this.primaryPair,e.primary),n=!!(e.secondary.isBlackHole||e.kind===`black_hole`),r=Math.max(.25,e.semiMajorAxisAU||2),i=r<=30?Math.max(85,r*50):(30+(r-30)**.65*6.5)*50;this.orbitVisualScale=i/r;let a=i*Math.max(.14,1-e.ecc),o=Math.max(12,a*.28),s=i*.068,c=Math.max(s,6*Math.max(C.sunScale,.5)),l=Math.max(.65,Math.min(2.4,Math.max(.1,e.primary.radius||t.defaultSolarRadii)**.32));if(this.primarySceneRadius=Math.min(o,c*l),this.primaryPair.group.scale.setScalar(this.primarySceneRadius),n)this.secondaryPair.group.visible=!1,this.bhBillboard.visible=!0,this.secondarySceneRadius=Math.min(Math.max(o*1.45,i*.14),i*.22),this.bhBillboard.scale.setScalar(this.secondarySceneRadius),this.orbitLine1.material.color.setHex(9228543),this.orbitLine2.material.color.setHex(0xb48cff);else{this.bhBillboard.visible=!1,this.secondaryPair.group.visible=!0;let t=e_(this.secondaryPair,e.secondary),n=e.secondary.isWhiteDwarf?this.primarySceneRadius*.42:c*Math.max(.55,Math.min(2.2,Math.max(.1,e.secondary.radius||t.defaultSolarRadii)**.32));this.secondarySceneRadius=Math.min(o,Math.max(i*.032,n)),this.secondaryPair.group.scale.setScalar(this.secondarySceneRadius),this.orbitLine1.material.color.setHex(8177919),this.orbitLine2.material.color.setHex(0xffb86c)}this.rebuildOrbitEllipses(e),this.group.visible=C.enableBinaryStarOrbits!==!1;let u=Math.max(i*.52,this.primarySceneRadius*3.5);return{mesh:this.barycenterAnchor,data:{name:e.name,radius:u},type:`star`}}tryActivateForStar(e,t){if(C.enableBinaryStarOrbits===!1)return!1;let n=ug();if(n.length===0)return!1;let r=(e||``).trim().toLowerCase(),i=n.find(e=>t&&e.hip===t||r&&(e.matchStarName?.toLowerCase()===r||e.name.toLowerCase()===r||e.id===r));return i?(this.activateSystem(i),!0):!1}clear(){this.activeSystem=null,this.hasBeenApproached=!1,this.group.visible=!1}rebuildOrbitEllipses(e){let t=Math.max(.08,e.primary.mass),n=Math.max(.08,e.secondary.mass),r=t+n,i=n/r,a=t/r,o=this.orbitLine1.geometry.getAttribute(`position`),s=this.orbitLine2.geometry.getAttribute(`position`),c=o.count,l=new G;for(let t=0;t<c;t++){dg(t/c*Math.PI*2,e.semiMajorAxisAU,e.ecc,e.incDeg,e.omegaDeg,e.OmegaDeg,l);let n=l.x*this.orbitVisualScale,r=l.y*this.orbitVisualScale,u=l.z*this.orbitVisualScale;o.setXYZ(t,-n*i,-r*i,-u*i),s.setXYZ(t,n*a,r*a,u*a)}o.needsUpdate=!0,s.needsUpdate=!0}update(e){if(e.universeRotation&&this.lastUniverseRot.copy(e.universeRotation),!this.activeSystem||C.enableBinaryStarOrbits===!1||!e.virtualCamPos){this.group.visible=!1;return}this.baryWorldPos.copy(this.baryLocalEq),e.universeRotation&&(this.baryWorldPos.applyEuler(e.universeRotation),this.group.rotation.copy(e.universeRotation)),this.group.position.subVectors(this.baryWorldPos,e.virtualCamPos);let t=this.group.position.length(),n=Math.max(this.activeSystem.semiMajorAxisAU*this.orbitVisualScale*45,17500);if(t>n){this.group.visible=!1,this.hasBeenApproached&&t>n*6&&(this.activeSystem=null,this.hasBeenApproached=!1);return}this.hasBeenApproached=!0,this.group.visible=!0;let r=this.activeSystem,i=2e3+(e.date.getTime()-np)/rp,a=Math.max(.01,r.periodDays/365.25);dg((i-r.tPeriYear)/a*Math.PI*2,r.semiMajorAxisAU,r.ecc,r.incDeg,r.omegaDeg,r.OmegaDeg,this.tempRelAu);let o=Math.max(.08,r.primary.mass),s=Math.max(.08,r.secondary.mass),c=o+s,l=s/c,u=o/c,d=this.tempRelAu.x*this.orbitVisualScale,f=this.tempRelAu.y*this.orbitVisualScale,p=this.tempRelAu.z*this.orbitVisualScale;if(this.primaryPair.group.position.set(-d*l,-f*l,-p*l),r.secondary.isBlackHole||r.kind===`black_hole`?this.bhBillboard.position.set(d*u,f*u,p*u):this.secondaryPair.group.position.set(d*u,f*u,p*u),!C.stop&&C.simulationSpeed!==0){let t=Math.min(e.delta,.1),n=t*(.35+.25*Math.log10(1+Math.abs(C.simulationSpeed)));this.primaryPair.starUniforms.uTime.value+=n,this.secondaryPair.starUniforms.uTime.value+=n,this.bhUniforms.uTime.value+=t*1.1}}getTelemetry(){return{catalogLoaded:sg!==null,catalogCount:sg?.length??0,activeSystemId:this.activeSystem?.id??null,activeSystemName:this.activeSystem?.name??null,activeKind:this.activeSystem?.kind??null,visible:this.group.visible}}dispose(){this.primaryPair.sphere.geometry.dispose(),this.primaryPair.sphere.material.dispose(),this.primaryPair.halo.geometry.dispose(),this.primaryPair.halo.material.dispose(),this.secondaryPair.sphere.geometry.dispose(),this.secondaryPair.sphere.material.dispose(),this.secondaryPair.halo.geometry.dispose(),this.secondaryPair.halo.material.dispose(),this.bhBillboard.geometry.dispose(),this.bhBillboard.material.dispose(),this.orbitLine1.geometry.dispose(),this.orbitLine1.material.dispose(),this.orbitLine2.geometry.dispose(),this.orbitLine2.material.dispose(),this.barycenterAnchor.geometry.dispose(),this.barycenterAnchor.material.dispose(),this.group.parent?.remove(this.group)}},n_=null;function r_(e){n_=e}function i_(){return n_}function a_(e,t,n){let r=Math.imul(e+1,374761393)+Math.imul(t|0,668265263)+Math.imul(n,0x7fffffff)|0;return(((r=Math.imul(r^r>>>13,0x4bf19f61))^r>>>16)>>>0)/4294967296}function o_(e){return e<=0?0:e>=1?1:e}function s_(e,t,n){let r=o_((n-e)/(t-e));return r*r*(3-2*r)}var c_=Date.UTC(2019,11,15)*.001,l_=348395904;function u_(e){let t=((e-c_)/l_%1+1)%1,n=.38;return{activity:.15+.85*o_(t<=n?Math.sin(t/n*Math.PI*.5)**1.35:Math.cos((t-n)/.62*Math.PI*.5)**1.45),phase:t}}function d_(e,t,n){let r=a_(t+40,0,53),i=a_(t+40,0,67),a=(10+r*10)*86400,o=e+i*a,s=Math.floor(o/a),c=a_(t+40,s,71),l=a_(t+40,s,79),u=a_(t+40,s,83),d=(t+(c<.5?0:1))%2==0?1:-1,f=28-n*17;return{latDeg:d*q.clamp(f+(l-.5)*14,7,35),lonDeg:u*360,hemi:d,arEpoch:s}}function f_(e,t,n,r=0){let i=typeof n==`boolean`?n?`eruptive_flare`:`quiescent_prominence`:n,{activity:a,phase:o}=u_(e),s=a_(t,0,11),c=a_(t,0,23),l=a_(t,0,37),u,d;i===`eruptive_flare`?(u=900+s*6300,d=14400+c*43200):i===`active_loop`?(u=43200+s*129600,d=28800+c*57600):(u=259200+s*950400,d=86400+c*259200);let f=u+d,p=e+l*f,m=Math.floor(p/f),h=p-m*f,g=a_(t,m,101),_=a_(t,m,107),v=a_(t,m,113),y=a_(t,m,127),b=a_(t,m,131),x=a_(t,m,137),S,C,w,T=!1;if(i===`eruptive_flare`||i===`active_loop`){let n=d_(e,((t+Math.abs(m))%4+4)%4,o);S=n.hemi*q.clamp(Math.abs(n.latDeg)+(_-.5)*9,6,37),C=((n.lonDeg+(v-.5)*18)%360+360)%360;let r=-n.hemi*(10+Math.abs(S)/35*12)+(y-.5)*28;w=q.degToRad(r)}else{T=t%2==0;let e=g<.5?1:-1;if(T){let t=48+a*11;S=e*q.clamp(t+(_-.5)*12,45,67)}else S=e*(18+_*22);C=v*360,w=q.degToRad((y-.5)*44)}let E=i===`eruptive_flare`?.9+x*.65:i===`active_loop`?.45+x*.3:.22+x*.22,D=r<=0?1:s_(r-.12,r+.12,a);if(D<=.01||h<0||h>=u)return{tier:i,active:!1,epoch:m,progress:0,growth:0,opacity:0,heatSurge:0,latDeg:S,lonDeg:C,azimuthRad:w,isPolarCrown:T,phaseSeed:b,flareGain:E,activeDurationSec:u,quietDurationSec:d,solarCycleActivity:a};let O=o_(h/u),k,A,j;if(i===`eruptive_flare`){let e=s_(0,.14,O),t=O<=.16?1:Math.exp(-3.4*((O-.16)/.84))*(1-s_(.84,1,O));k=s_(0,.2,O)*(1-.4*s_(.45,1,O)),A=o_(e*t*1.2*D),j=o_(s_(.02,.12,O)*(1-s_(.16,.54,O))*(.72+.28*x))}else if(i===`active_loop`){let e=s_(0,.2,O),t=1-s_(.72,1,O);k=s_(0,.24,O)*(1-.3*s_(.75,1,O)),A=o_(e*t*D),j=o_(Math.sin(O*Math.PI)*.34)}else{let e=s_(0,.15,O),t=1-s_(.82,1,O);k=s_(0,.18,O)*(1-.22*s_(.84,1,O)),A=o_(e*t*.92*D),j=o_(Math.sin(O*Math.PI)*.15)}return{tier:i,active:A>.008,epoch:m,progress:O,growth:k,opacity:A,heatSurge:j,latDeg:S,lonDeg:C,azimuthRad:w,isPolarCrown:T,phaseSeed:b,flareGain:E,activeDurationSec:u,quietDurationSec:d,solarCycleActivity:a}}var p_=[{name:`Venus`,scale:1.032,dayColor:0xf7dca2,twilightColor:0xe89042,intensity:.56,rimPower:3.1,backlitBoost:.35,skipWhenS2Revealed:!0},{name:`Jupiter`,scale:1.024,dayColor:0xdcc49e,twilightColor:8103128,intensity:.44,rimPower:3.4,backlitBoost:.22,skipWhenS2Revealed:!1},{name:`Saturn`,scale:1.026,dayColor:0xeed9a8,twilightColor:9417940,intensity:.42,rimPower:3.5,backlitBoost:.25,skipWhenS2Revealed:!1},{name:`Uranus`,scale:1.034,dayColor:8316658,twilightColor:3839176,intensity:.56,rimPower:3,backlitBoost:.3,skipWhenS2Revealed:!1},{name:`Neptune`,scale:1.034,dayColor:4951295,twilightColor:2115768,intensity:.62,rimPower:2.9,backlitBoost:.32,skipWhenS2Revealed:!1},{name:`Pluto`,scale:1.045,dayColor:5945599,twilightColor:3506943,intensity:.58,rimPower:3.6,backlitBoost:.95,skipWhenS2Revealed:!1}];function m_(e){let t=e>>>0;return()=>(t=Math.imul(t,1664525)+0x3c6ef35f>>>0)/4294967296}var h_=class{name=`solarSystemRealism`;sun;planets;sunBaseRadius=4.65;sunCoronaPlane=null;sunCoronaMat=null;sunProminencesGroup=null;sunProminenceEntries=[];sunProminenceGeos=[];sunProminenceMat=null;sunCloseupFactor=0;activeSolarFlaresCount=0;lastSolarCycleActivity=.85;ringEntries=[];saturnRadius=9;saturnRingShadowMesh=null;saturnRingShadowMat=null;saturnBouldersPoints=null;saturnBouldersMat=null;saturnCloseupFactor=0;atmospheres=[];auroras=[];ioMesh=null;ioRadius=.28;ioLavaMesh=null;ioLavaMat=null;ioPlumesPoints=null;ioPlumesMat=null;enceladusMesh=null;enceladusRadius=.04;enceladusPlumesPoints=null;enceladusPlumesMat=null;tritonMesh=null;tritonRadius=.21;tritonHazeMesh=null;tritonHazeMat=null;elapsedRealTime=0;activeMoonEffects=[];tmpSunWorld=new G;tmpBodyWorld=new G;tmpCamWorld=new G;tmpVec=new G;tmpVec2=new G;tmpEast=new G;tmpNorth=new G;tmpArchX=new G;tmpArchZ=new G;tmpBasis=new dd;tmpInvQuat=new hl;tmpWorldQuat=new hl;tmpWorldScale=new G;constructor(e,t){this.sun=e,this.planets=t,this.initSunVfx(),this.initPlanetarySystems()}initSunVfx(){let e=this.sunBaseRadius*11.2,t=new cl(e,e,1,1);this.sunCoronaMat=new Y({uniforms:{uTime:{value:0},uCloseup:{value:0},uCutaway:{value:0},uSunRadius:{value:this.sunBaseRadius},uPlaneQuat:{value:new ml(0,0,0,1)},uCamPosLocal:{value:new G(0,0,30)}},vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        uniform vec4 uPlaneQuat;
        varying vec2 vUv;
        varying vec3 vSunLocalPos;

        vec3 qrot(vec4 q, vec3 v) {
          return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
        }

        void main() {
          vUv = uv;
          vSunLocalPos = qrot(uPlaneQuat, position);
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
        uniform float uSunRadius;
        uniform vec3 uCamPosLocal;
        varying vec2 vUv;
        varying vec3 vSunLocalPos;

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

          // Exact analytical 7/8-Sun + 3-cutaway-wall silhouette test when Sun Cutaway is active:
          // Casts the rim probe ray in Sun-local space right along the apparent solar limb (0.992 R).
          // Wherever the 7/8 sphere OR any of the 3 cutaway walls (x=0, y=0, z=0) is solid, the corona
          // stays 100% pixel-identical to the intact Sun; wherever the missing 1/8 octant opens a
          // silhouette bite into black space, the corona is sliced cleanly at the exact same edge!
          float octantKeep = 1.0;
          if (uCutaway > 0.5) {
            float R = max(1e-4, uSunRadius);
            float invR = 1.0 / R;
            vec3 C = uCamPosLocal * invR;
            float d = length(C);
            vec3 camDir = C / max(1e-4, d);
            vec3 perpDir = normalize(vSunLocalPos);
            float cosTerm = min(0.96, 1.0 / max(1.01, d));
            float sinTerm = sqrt(max(0.0, 1.0 - cosTerm * cosTerm));
            vec3 rimTarget = (camDir * cosTerm + perpDir * sinTerm) * 0.985;
            vec3 D = normalize(rimTarget - C);

            float solidMargin = -1.0;

            // 1. Intersect unit sphere (|C + t*D| = 1); solid if either hit is outside (+,+,+)
            float b = dot(C, D);
            float disc = b * b - (dot(C, C) - 1.0);
            if (disc >= 0.0) {
              float sd = sqrt(disc);
              float t1 = -b - sd;
              float t2 = -b + sd;
              if (t1 > 0.0) {
                vec3 p1 = C + D * t1;
                solidMargin = max(solidMargin, -min(min(p1.x, p1.y), p1.z));
              }
              if (t2 > 0.0) {
                vec3 p2 = C + D * t2;
                solidMargin = max(solidMargin, -min(min(p2.x, p2.y), p2.z));
              }
            }

            // 2. Intersect the 3 flat quarter-disk cutaway walls (x=0, y=0, z=0)
            if (abs(D.x) > 1e-5) {
              float tx = -C.x / D.x;
              if (tx > 0.0) {
                vec3 hx = C + D * tx;
                solidMargin = max(solidMargin, min(min(hx.y, hx.z), 1.005 - length(hx)));
              }
            }
            if (abs(D.y) > 1e-5) {
              float ty = -C.y / D.y;
              if (ty > 0.0) {
                vec3 hy = C + D * ty;
                solidMargin = max(solidMargin, min(min(hy.x, hy.z), 1.005 - length(hy)));
              }
            }
            if (abs(D.z) > 1e-5) {
              float tz = -C.z / D.z;
              if (tz > 0.0) {
                vec3 hz = C + D * tz;
                solidMargin = max(solidMargin, min(min(hz.x, hz.y), 1.005 - length(hz)));
              }
            }

            octantKeep = smoothstep(-0.010, 0.022, solidMargin);
            if (octantKeep < 0.004) discard;
          }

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

          vec3 colChromo = vec3(1.00, 0.32, 0.05);
          vec3 colInner  = vec3(1.00, 0.68, 0.24);
          vec3 colOuter  = vec3(1.00, 0.88, 0.66);

          vec3 col = colChromo * innerGlow * (0.75 + 0.50 * uCloseup)
                   + mix(colInner, colOuter, smoothstep(1.08, 3.1, rSun)) * midCorona * (0.72 + 0.78 * uCloseup);

          float alpha = clamp((innerGlow * 0.78 + midCorona * 0.78) * outsideDisk * outerFade * distStrength * octantKeep, 0.0, 0.94);
          if (alpha < 0.002) discard;
          gl_FragColor = vec4(col * alpha, alpha);
        }
      `,transparent:!0,depthWrite:!1,blending:2,side:2}),this.sunCoronaPlane=new J(t,this.sunCoronaMat),this.sunCoronaPlane.name=`SunVolumetricCorona`,this.sunCoronaPlane.raycast=()=>{},this.sunCoronaPlane.frustumCulled=!1,this.sun.add(this.sunCoronaPlane),this.sunProminencesGroup=new K,this.sunProminencesGroup.name=`SunSolarProminences`,this.sunProminencesGroup.visible=!1,this.sun.add(this.sunProminencesGroup),this.sunProminenceMat=new Y({uniforms:{uTime:{value:0},uCloseup:{value:0},uSunRadius:{value:this.sunBaseRadius},uPhase:{value:0},uFlareGain:{value:.5},uGrowth:{value:1},uLifecycle:{value:1},uHeatSurge:{value:0}},vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        uniform float uTime;
        uniform float uSunRadius;
        uniform float uPhase;
        uniform float uGrowth;
        uniform float uHeatSurge;
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        varying vec3 vRadialView;

        void main() {
          vUv = uv;
          // Radial physical eruption growth: arches emerge out of the photosphere, expand at peak
          // flare reconnection, and settle smoothly back as the plasma cools and drains.
          float rBase = uSunRadius * 0.982;
          float rOrig = length(position);
          float lift = max(0.0, rOrig - rBase);
          float growScale = mix(0.12, 1.0 + 0.24 * uHeatSurge, clamp(uGrowth, 0.0, 1.0));
          vec3 dirPos = normalize(position);
          vec3 grownPos = dirPos * (rBase + lift * growScale);

          // Subtle living MHD magnetic plasma oscillation along the arch apex (scaled for slender SDO filaments)
          float apexMask = sin(uv.x * 3.14159265);
          vec3 displaced = grownPos + normal * (sin(uv.x * 10.0 - uTime * 1.4 + uPhase * 6.2831) * 0.024 * apexMask * clamp(uGrowth, 0.15, 1.0));
          vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
          vNormalView = normalize(normalMatrix * normal);
          vRadialView = normalize(normalMatrix * dirPos);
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
        uniform float uPhase;
        uniform float uFlareGain;
        uniform float uLifecycle;
        uniform float uHeatSurge;
        varying vec2 vUv;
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
          if (uLifecycle < 0.005) discard;

          // Smooth fade at both photosphere footpoints so loops root organically into boiling plasma
          float along = vUv.x;
          float footFade = smoothstep(0.0, 0.18, along) * smoothstep(1.0, 0.82, along);

          // Real SDO / eclipse physics: prominences blaze dramatically off the solar limb and stay
          // ultra-subtle when crossing dead-on against the bright solar disk (no hard bright wires!)
          float limbWeight = smoothstep(0.14, 0.68, 1.0 - abs(dot(normalize(vRadialView), normalize(vViewDir))));

          // Feathered multi-strand plasma sheet profile (crisp luminous SDO AIA 304 Å filaments)
          float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
          float wispy = pNoise(vec2(along * 16.0 - uTime * 0.55 + uPhase * 19.0, vUv.y * 7.0 + uPhase * 5.0)) * 0.65
                      + pNoise(vec2(along * 34.0 + uTime * 0.9, vUv.y * 14.0 - uTime * 0.3)) * 0.35;
          float coreProfile = pow(clamp(ndotv, 0.0, 1.0), 1.65) * (0.48 + 0.95 * wispy);

          // Flowing magnetic plasma strands streaming along the flux tube
          float flow1 = sin(along * 14.0 - uTime * (1.1 + uFlareGain * 0.7) + uPhase * 25.0) * 0.5 + 0.5;
          float flow2 = sin(along * 29.0 + uTime * 1.6 - uPhase * 17.0) * 0.5 + 0.5;
          float filament = 0.35 + 0.65 * pow(flow1 * 0.62 + flow2 * 0.38, 1.35);

          // Impulsive solar flare heat surge + subtle real-time MHD shimmer
          float shimmer = (0.5 + 0.5 * sin(uTime * 0.85 + uPhase * 6.2831)) * 0.18 * uFlareGain;
          float flareWave = uHeatSurge * (0.85 + 0.45 * uFlareGain) + shimmer;

          vec3 colCrimson = vec3(0.98, 0.16, 0.03);
          vec3 colFlame   = vec3(1.00, 0.46, 0.08);
          vec3 colHot     = vec3(1.00, 0.93, 0.68);

          float heat = clamp(wispy * 0.52 + filament * 0.42 + flareWave * 0.62, 0.0, 1.35);
          vec3 col = heat < 0.65
            ? mix(colCrimson, colFlame, heat / 0.65)
            : mix(colFlame, colHot, clamp((heat - 0.65) / 0.55, 0.0, 1.0));

          float alpha = footFade * coreProfile * (0.14 + 0.86 * limbWeight)
                      * (0.48 + 0.42 * filament + 0.42 * flareWave) * uLifecycle * uCloseup;
          if (alpha < 0.004) discard;
          gl_FragColor = vec4(col * (0.88 + 0.68 * flareWave), clamp(alpha, 0.0, 0.92));
        }
      `,transparent:!0,depthWrite:!1,blending:2,side:2});let n=m_(20260711),r=this.sunBaseRadius,i=[{spanDeg:6.5,heightRatio:.055,tubeRatio:.011,skew:.14,lean:-.09},{spanDeg:9.5,heightRatio:.088,tubeRatio:.014,skew:-.18,lean:.14},{spanDeg:13,heightRatio:.125,tubeRatio:.016,skew:.16,lean:.12},{spanDeg:15.5,heightRatio:.145,tubeRatio:.017,skew:-.14,lean:-.16},{spanDeg:11.5,heightRatio:.175,tubeRatio:.019,skew:.2,lean:-.1},{spanDeg:18,heightRatio:.275,tubeRatio:.023,skew:-.18,lean:.16}],a=new G(0,1,0),o=new G(1,0,0),s=new G(0,0,1);for(let e of i){let t=q.degToRad(e.spanDeg),n=r*e.heightRatio,i=r*e.tubeRatio,c=[];for(let i=0;i<=9;i++){let l=i/9,u=(l-.5)*t,d=Math.sin(l*Math.PI)**.85*n,f=r*.982+d,p=a.clone().multiplyScalar(Math.cos(u)).addScaledVector(o,Math.sin(u)+e.skew*Math.sin(l*Math.PI)*.12).addScaledVector(s,e.lean*Math.sin(l*Math.PI)*.16).normalize();c.push(p.multiplyScalar(f))}let l=new du(c),u=new nu(l,32,i,8,!1);this.sunProminenceGeos.push(u)}let c=[{tier:`eruptive_flare`,geoIdx:4,minActivity:0},{tier:`eruptive_flare`,geoIdx:1,minActivity:.3},{tier:`eruptive_flare`,geoIdx:5,minActivity:.45},{tier:`eruptive_flare`,geoIdx:4,minActivity:.58},{tier:`eruptive_flare`,geoIdx:0,minActivity:.7},{tier:`eruptive_flare`,geoIdx:5,minActivity:.82},{tier:`active_loop`,geoIdx:0,minActivity:0},{tier:`active_loop`,geoIdx:1,minActivity:.25},{tier:`active_loop`,geoIdx:0,minActivity:.42},{tier:`active_loop`,geoIdx:1,minActivity:.56},{tier:`active_loop`,geoIdx:2,minActivity:.68},{tier:`active_loop`,geoIdx:0,minActivity:.8},{tier:`quiescent_prominence`,geoIdx:3,minActivity:0},{tier:`quiescent_prominence`,geoIdx:2,minActivity:0},{tier:`quiescent_prominence`,geoIdx:3,minActivity:.22},{tier:`quiescent_prominence`,geoIdx:1,minActivity:.34},{tier:`quiescent_prominence`,geoIdx:2,minActivity:.48},{tier:`quiescent_prominence`,geoIdx:1,minActivity:.6},{tier:`quiescent_prominence`,geoIdx:3,minActivity:.72},{tier:`quiescent_prominence`,geoIdx:2,minActivity:.84}];for(let e=0;e<c.length;e++){let t=c[e],r=this.sunProminenceMat.clone();r.uniforms.uPhase.value=n(),r.uniforms.uFlareGain.value=t.tier===`eruptive_flare`?1.1:t.tier===`active_loop`?.55:.28;let i=new J(this.sunProminenceGeos[t.geoIdx],r);i.raycast=()=>{},i.visible=!1,this.sunProminencesGroup.add(i),this.sunProminenceEntries.push({slotIndex:e,tier:t.tier,minActivityThreshold:t.minActivity,mesh:i,mat:r,lastEpoch:NaN,inCutawayOctant:!1})}}initPlanetarySystems(){let e=new pu(1,64,48);for(let t of this.planets){let n=t.data.name,r=t.data.radius||1,i=t.mesh.userData.planetaryRing;if(i?.userData.ringUniforms&&this.ringEntries.push({name:n,ringMesh:i,parentMesh:t.mesh,radius:r,uniforms:i.userData.ringUniforms}),n===`Saturn`&&t.data.ring&&i?.userData.ringUniforms){this.saturnRadius=r;let e=i.userData.ringUniforms;this.initSaturnRingShadow(t.mesh,r,t.data.ring.inner,t.data.ring.outer,e.uMap.value),this.initSaturnRingBoulders(t.mesh,t.data.ring.inner,t.data.ring.outer)}let a=p_.find(e=>e.name===n);if(a&&this.addAtmosphereShell(t.mesh,r,e,a),n===`Jupiter`?this.addPolarAurora(t.mesh,r,3725567,0x9b5cff,1):n===`Saturn`&&this.addPolarAurora(t.mesh,r,0xc864ff,5105407,.72),t.moons)for(let e of t.moons)this.initMoonRealism(e)}}initSaturnRingShadow(e,t,n,r,i){let a=new pu(t*1.0035,64,48);this.saturnRingShadowMat=new Y({uniforms:{uRingMap:{value:i},uSunDirLocal:{value:new G(1,.25,0).normalize()},uInnerRadius:{value:n},uOuterRadius:{value:r},uCutawayEnabled:{value:0}},vertexShader:`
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
      `,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1}),this.saturnRingShadowMesh=new J(a,this.saturnRingShadowMat),this.saturnRingShadowMesh.name=`SaturnRingShadowOverlay`,this.saturnRingShadowMesh.raycast=()=>{},e.add(this.saturnRingShadowMesh)}initSaturnRingBoulders(e,t,n){let r=2800,i=m_(0xf5ad75),a=new Float32Array(r*3),o=new Float32Array(r*3),s=new Float32Array(r*3);for(let e=0;e<r;e++){let r=.22+i()*.68;r>.56&&r<.625&&(r=i()<.5?.25+i()*.3:.635+i()*.25),Math.abs(r-.824)<.008&&(r+=.015);let c=t+r*(n-t),l=i()*Math.PI*2,u=(i()-.5)*.085,d=1.6+i()**2.6*4.8,f=.68+i()*.35,p=.065/(c/t)**1.5,m=e*3;a[m]=c,a[m+1]=l,a[m+2]=u,o[m]=d,o[m+1]=f,o[m+2]=p,s[m]=Math.cos(l)*c,s[m+1]=u,s[m+2]=Math.sin(l)*c}let c=new ld;c.setAttribute(`position`,new Z(s,3)),c.setAttribute(`aOrbit`,new Z(a,3)),c.setAttribute(`aMeta`,new Z(o,3)),this.saturnBouldersMat=new Y({uniforms:{uTime:{value:0},uFade:{value:0},uSunDirLocal:{value:new G(1,.2,0).normalize()},uCamPosLocal:{value:new G(0,10,20)},uPlanetRadius:{value:this.saturnRadius},uPixelRatio:{value:Math.min(typeof window<`u`&&window.devicePixelRatio||1,2)}},vertexShader:`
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
      `,transparent:!0,depthWrite:!1}),this.saturnBouldersPoints=new ed(c,this.saturnBouldersMat),this.saturnBouldersPoints.name=`SaturnRingIceBoulders`,this.saturnBouldersPoints.frustumCulled=!1,this.saturnBouldersPoints.visible=!1,this.saturnBouldersPoints.raycast=()=>{},e.add(this.saturnBouldersPoints)}addAtmosphereShell(e,t,n,r){let i={uSunDirLocal:{value:new G(1,0,0)},uDayColor:{value:new X(r.dayColor)},uTwilightColor:{value:new X(r.twilightColor)},uIntensity:{value:r.intensity},uRimPower:{value:r.rimPower},uCutawayEnabled:{value:0},uBacklitBoost:{value:r.backlitBoost}},a=new Y({uniforms:i,vertexShader:`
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
      `,transparent:!0,depthWrite:!1,blending:2,side:0}),o=new J(n,a);o.name=`${r.name}AtmosphereHalo`,o.scale.setScalar(t*r.scale),o.raycast=()=>{},e.add(o),this.atmospheres.push({name:r.name,mesh:o,parentMesh:e,radius:t,uniforms:i,skipWhenS2Revealed:r.skipWhenS2Revealed})}addPolarAurora(e,t,n,r,i){let a=new pu(t*1.016,48,36),o={uTime:{value:0},uOpacity:{value:0},uColorPrimary:{value:new X(n)},uColorSecondary:{value:new X(r)},uCutawayEnabled:{value:0}},s=new Y({uniforms:o,vertexShader:`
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
          // Auroral oval rings around ~68-78 deg magnetic latitude (both poles), fading smoothly before pole to avoid radial pinching
          if (absY < 0.86) discard;
          float poleCapFade = smoothstep(0.996, 0.968, absY);
          float lon = atan(sp.z, sp.x);
          // Smooth organic magnetic offset + broad flowing auroral curtains (no high-frequency spoke pinching!)
          float ovalCenter = 0.938 + 0.015 * sin(lon * 2.0 + 0.8) + 0.007 * cos(lon * 3.0 - uTime * 0.38);
          float bandDist = abs(absY - ovalCenter);
          float oval = exp(-(bandDist / 0.022) * (bandDist / 0.022)) * poleCapFade;

          float curtain = 0.56 + 0.44 * sin(lon * 5.0 + uTime * 0.85) * cos(lon * 3.0 - uTime * 0.52);
          float shimmer = 0.80 + 0.20 * sin(lon * 8.0 - uTime * 1.4);
          float intensity = oval * clamp(curtain * shimmer, 0.0, 1.15);

          vec3 col = mix(uColorSecondary, uColorPrimary, clamp(curtain, 0.0, 1.0));
          float alpha = intensity * uOpacity * ${i.toFixed(2)};
          if (alpha < 0.005) discard;
          gl_FragColor = vec4(col * 1.2, clamp(alpha, 0.0, 0.78));
        }
      `,transparent:!0,depthWrite:!1,blending:2,side:0}),c=new J(a,s);c.name=`${e.name||`Giant`}PolarAurora`,c.raycast=()=>{},c.visible=!1,e.add(c),this.auroras.push({name:e.name||(n===3725567?`Jupiter`:`Saturn`),mesh:c,parentMesh:e,radius:t,uniforms:o})}initMoonRealism(e){let t=e.data.name,n=e.data.radius||.1;if(t===`Io`){this.ioMesh=e.mesh,this.ioRadius=n;let t=new pu(n*1.005,48,36);this.ioLavaMat=new Y({uniforms:{uSunDirLocal:{value:new G(1,0,0)},uTime:{value:0},uCutawayEnabled:{value:0}},vertexShader:`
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
        `,transparent:!0,depthWrite:!1,blending:2}),this.ioLavaMesh=new J(t,this.ioLavaMat),this.ioLavaMesh.name=`IoVolcanicHotspots`,this.ioLavaMesh.raycast=()=>{},this.ioLavaMesh.visible=!1,e.mesh.add(this.ioLavaMesh);let r=m_(19790305),i=[new G(.44,.88,-.18).normalize(),new G(-.32,-.32,-.89).normalize()],a=new Float32Array(1260),o=new Float32Array(1260),s=new X(0x9ec8ff),c=new X(0xffe094),l=new X;for(let e=0;e<420;e++){let t=i[e%i.length],u=Math.abs(t.y)>.85?new G(1,0,0):new G(0,1,0),d=new G().crossVectors(u,t).normalize(),f=new G().crossVectors(t,d).normalize(),p=r(),m=r()*Math.PI*2,h=(.04+.2*p**.75)*n,g=(.01+Math.sin(p*Math.PI*.82)*.17)*n,_=t.clone().multiplyScalar(n+g).addScaledVector(d,Math.cos(m)*h).addScaledVector(f,Math.sin(m)*h);a[e*3]=_.x,a[e*3+1]=_.y,a[e*3+2]=_.z,l.copy(c).lerp(s,p),o[e*3]=l.r,o[e*3+1]=l.g,o[e*3+2]=l.b}let u=new ld;u.setAttribute(`position`,new Z(a,3)),u.setAttribute(`aColor`,new Z(o,3)),this.ioPlumesMat=this.createPlumePointsMaterial(.085),this.ioPlumesPoints=new ed(u,this.ioPlumesMat),this.ioPlumesPoints.name=`IoVolcanicPlumes`,this.ioPlumesPoints.visible=!1,this.ioPlumesPoints.raycast=()=>{},e.mesh.add(this.ioPlumesPoints)}else if(t===`Enceladus`){this.enceladusMesh=e.mesh,this.enceladusRadius=n;let t=m_(20050714),r=new Float32Array(2700),i=new Float32Array(2700),a=[new G(.14,-.985,.08).normalize(),new G(-.12,-.988,.09).normalize(),new G(.05,-.992,-.11).normalize(),new G(-.08,-.986,-.14).normalize()],o=new X(0xeef8ff),s=new X(8965375),c=new X;for(let e=0;e<900;e++){let l=a[e%a.length],u=t()**1.35,d=n*(.02+u*.92),f=n*(.02+u*.36)*Math.sqrt(t()),p=t()*Math.PI*2,m=l.clone().multiplyScalar(n+d).add(new G(Math.cos(p)*f,0,Math.sin(p)*f));r[e*3]=m.x,r[e*3+1]=m.y,r[e*3+2]=m.z,c.copy(o).lerp(s,u),i[e*3]=c.r,i[e*3+1]=c.g,i[e*3+2]=c.b}let l=new ld;l.setAttribute(`position`,new Z(r,3)),l.setAttribute(`aColor`,new Z(i,3)),this.enceladusPlumesMat=this.createPlumePointsMaterial(.55),this.enceladusPlumesPoints=new ed(l,this.enceladusPlumesMat),this.enceladusPlumesPoints.name=`EnceladusCryoPlumes`,this.enceladusPlumesPoints.visible=!1,this.enceladusPlumesPoints.raycast=()=>{},e.mesh.add(this.enceladusPlumesPoints)}else if(t===`Triton`){this.tritonMesh=e.mesh,this.tritonRadius=n;let t=new pu(n*1.038,40,32);this.tritonHazeMat=new Y({uniforms:{uSunDirLocal:{value:new G(1,0,0)},uOpacity:{value:0}},vertexShader:`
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
        `,transparent:!0,depthWrite:!1,blending:2}),this.tritonHazeMesh=new J(t,this.tritonHazeMat),this.tritonHazeMesh.name=`TritonNitrogenHaze`,this.tritonHazeMesh.visible=!1,this.tritonHazeMesh.raycast=()=>{},e.mesh.add(this.tritonHazeMesh)}}createPlumePointsMaterial(e){return new Y({uniforms:{uFade:{value:0},uTime:{value:0},uPixelRatio:{value:Math.min(typeof window<`u`&&window.devicePixelRatio||1,2)}},vertexShader:`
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
          gl_PointSize = clamp(uPixelRatio * (3.8 / (distEye + 0.08)), 1.5, 14.0);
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
          float soft = pow(1.0 - d * 2.0, 2.4);
          float alpha = soft * uFade * vTwinkle * ${e.toFixed(2)};
          if (alpha < 0.004) discard;
          gl_FragColor = vec4(vColor, alpha);
        }
      `,transparent:!0,depthWrite:!1,blending:2})}update(e){let t=Math.min(e.delta,.1);this.elapsedRealTime+=t,e.camera.getWorldPosition(this.tmpCamWorld),this.sun.getWorldPosition(this.tmpSunWorld),this.updateSun(e.camera,e.date),this.updateRingsAndSaturn(e.ambientLight?.intensity??.2),this.updateAtmospheresAndAuroras(),this.updateActiveMoons()}updateSun(e,t){if(!this.sun.visible){this.sunCoronaPlane&&(this.sunCoronaPlane.visible=!1),this.sunProminencesGroup&&(this.sunProminencesGroup.visible=!1),this.activeSolarFlaresCount=0;return}this.sun.getWorldScale(this.tmpWorldScale);let n=Math.max(1e-5,this.sunBaseRadius*this.tmpWorldScale.x),r=this.tmpCamWorld.distanceTo(this.tmpSunWorld)/n,i=q.clamp(1-(r-6.5)/22,0,1);this.sunCloseupFactor=i;let a=this.sun.userData.customUniforms;a&&(a.uRealTime&&(a.uRealTime.value=this.elapsedRealTime),a.uCloseup&&(a.uCloseup.value=i));let o=da(`sun`);if(this.sunCoronaPlane&&this.sunCoronaMat){let t=r<1800&&C.showPlanets;if(this.sunCoronaPlane.visible=t,t){this.sun.getWorldQuaternion(this.tmpWorldQuat),this.tmpInvQuat.copy(this.tmpWorldQuat).invert(),this.sunCoronaPlane.quaternion.copy(this.tmpInvQuat).multiply(e.quaternion),this.sunCoronaMat.uniforms.uTime.value=this.elapsedRealTime,this.sunCoronaMat.uniforms.uCloseup.value=i,this.sunCoronaMat.uniforms.uCutaway.value=+!!o;let t=this.sunCoronaPlane.quaternion;this.sunCoronaMat.uniforms.uPlaneQuat.value.set(t.x,t.y,t.z,t.w),this.tmpVec2.copy(this.tmpCamWorld).sub(this.tmpSunWorld).divideScalar(Math.max(1e-6,this.tmpWorldScale.x)).applyQuaternion(this.tmpInvQuat),this.sunCoronaMat.uniforms.uCamPosLocal.value.copy(this.tmpVec2)}}if(this.sunProminencesGroup&&this.sunProminenceMat){let e=q.clamp(1-(r-4)/18,0,1),n=e>.01&&C.showPlanets;if(this.sunProminencesGroup.visible=n,n){let n=t.getTime()*.001;this.lastSolarCycleActivity=u_(n).activity;let r=0;for(let t of this.sunProminenceEntries){let i=f_(n,t.slotIndex,t.tier,t.minActivityThreshold);if(i.epoch!==t.lastEpoch){t.lastEpoch=i.epoch;let e=q.degToRad(i.latDeg),n=q.degToRad(i.lonDeg);this.tmpVec.set(Math.cos(e)*Math.cos(n),Math.sin(e),Math.cos(e)*Math.sin(n)).normalize(),this.tmpEast.set(-Math.sin(n),0,Math.cos(n)).normalize(),this.tmpNorth.crossVectors(this.tmpEast,this.tmpVec).normalize();let r=Math.cos(i.azimuthRad),a=Math.sin(i.azimuthRad);this.tmpArchX.copy(this.tmpEast).multiplyScalar(r).addScaledVector(this.tmpNorth,a).normalize(),this.tmpArchZ.crossVectors(this.tmpArchX,this.tmpVec).normalize(),this.tmpBasis.makeBasis(this.tmpArchX,this.tmpVec,this.tmpArchZ),t.mesh.quaternion.setFromRotationMatrix(this.tmpBasis),t.inCutawayOctant=this.tmpVec.x>0&&this.tmpVec.y>0&&this.tmpVec.z>0,t.mat.uniforms.uPhase.value=i.phaseSeed,t.mat.uniforms.uFlareGain.value=i.flareGain}let a=i.active&&!(o&&t.inCutawayOctant);t.mesh.visible=a,a&&(r++,t.mat.uniforms.uTime.value=this.elapsedRealTime,t.mat.uniforms.uCloseup.value=e,t.mat.uniforms.uGrowth.value=i.growth,t.mat.uniforms.uLifecycle.value=i.opacity,t.mat.uniforms.uHeatSurge.value=i.heatSurge)}this.activeSolarFlaresCount=r}else this.activeSolarFlaresCount=0}}updateRingsAndSaturn(e){let t=Math.max(.03,e*.18);for(let e of this.ringEntries){if(!e.parentMesh.visible)continue;e.parentMesh.getWorldPosition(this.tmpBodyWorld),e.parentMesh.getWorldQuaternion(this.tmpWorldQuat),e.parentMesh.getWorldScale(this.tmpWorldScale);let n=Math.max(1e-6,this.tmpWorldScale.x);this.tmpInvQuat.copy(this.tmpWorldQuat).invert(),this.tmpVec.copy(this.tmpSunWorld).sub(this.tmpBodyWorld).normalize().applyQuaternion(this.tmpInvQuat),e.uniforms.uSunDirLocal.value.copy(this.tmpVec),this.tmpVec2.copy(this.tmpCamWorld).sub(this.tmpBodyWorld).divideScalar(n).applyQuaternion(this.tmpInvQuat),e.uniforms.uCamPosLocal.value.copy(this.tmpVec2);let r=this.tmpVec2.length()/Math.max(1e-5,e.radius),i=q.clamp(1-(r-3.2)/11,0,1);if(e.uniforms.uCloseup.value=i,e.uniforms.uAmbient.value=t,e.uniforms.uTime.value=this.elapsedRealTime,e.name===`Saturn`){if(this.saturnCloseupFactor=i,this.saturnRingShadowMesh&&this.saturnRingShadowMat){let e=r<160&&C.showPlanets;this.saturnRingShadowMesh.visible=e,e&&(this.saturnRingShadowMat.uniforms.uSunDirLocal.value.copy(this.tmpVec),this.saturnRingShadowMat.uniforms.uCutawayEnabled.value=+!!da(`saturn`))}if(this.saturnBouldersPoints&&this.saturnBouldersMat){let e=q.clamp(1-(r-2.6)/5.2,0,1),t=e>.01&&C.showPlanets;this.saturnBouldersPoints.visible=t,t&&(this.saturnBouldersMat.uniforms.uTime.value=this.elapsedRealTime,this.saturnBouldersMat.uniforms.uFade.value=e,this.saturnBouldersMat.uniforms.uSunDirLocal.value.copy(this.tmpVec),this.saturnBouldersMat.uniforms.uCamPosLocal.value.copy(this.tmpVec2))}}}}updateAtmospheresAndAuroras(){for(let e of this.atmospheres){if(!e.parentMesh.visible||!C.showPlanets||e.skipWhenS2Revealed&&e.parentMesh.userData.s2Globe?.getStatus().revealed){e.mesh.visible=!1;continue}e.parentMesh.getWorldPosition(this.tmpBodyWorld),e.parentMesh.getWorldScale(this.tmpWorldScale);let t=Math.max(1e-6,e.radius*this.tmpWorldScale.x),n=this.tmpCamWorld.distanceTo(this.tmpBodyWorld)/t<160;e.mesh.visible=n,n&&(e.parentMesh.getWorldQuaternion(this.tmpWorldQuat),this.tmpInvQuat.copy(this.tmpWorldQuat).invert(),this.tmpVec.copy(this.tmpSunWorld).sub(this.tmpBodyWorld).normalize().applyQuaternion(this.tmpInvQuat),e.uniforms.uSunDirLocal.value.copy(this.tmpVec),e.uniforms.uCutawayEnabled.value=+!!da(e.name))}for(let e of this.auroras){if(!e.parentMesh.visible||!C.showPlanets){e.mesh.visible=!1;continue}e.parentMesh.getWorldPosition(this.tmpBodyWorld),e.parentMesh.getWorldScale(this.tmpWorldScale);let t=Math.max(1e-6,e.radius*this.tmpWorldScale.x),n=this.tmpCamWorld.distanceTo(this.tmpBodyWorld)/t,r=q.clamp(1-(n-4)/14,0,1);e.mesh.visible=r>.01,e.mesh.visible&&(e.uniforms.uTime.value=this.elapsedRealTime,e.uniforms.uOpacity.value=r,e.uniforms.uCutawayEnabled.value=+!!da(e.name))}}updateActiveMoons(){if(this.activeMoonEffects.length=0,this.ioMesh&&this.ioMesh.visible&&C.showPlanets){this.ioMesh.getWorldPosition(this.tmpBodyWorld),this.ioMesh.getWorldScale(this.tmpWorldScale);let e=Math.max(1e-6,this.ioRadius*this.tmpWorldScale.x),t=this.tmpCamWorld.distanceTo(this.tmpBodyWorld)/e,n=q.clamp(1-(t-3.5)/16,0,1),r=n>.01;this.ioLavaMesh&&this.ioLavaMat&&(this.ioLavaMesh.visible=r,r&&(this.ioMesh.getWorldQuaternion(this.tmpWorldQuat),this.tmpInvQuat.copy(this.tmpWorldQuat).invert(),this.tmpVec.copy(this.tmpSunWorld).sub(this.tmpBodyWorld).normalize().applyQuaternion(this.tmpInvQuat),this.ioLavaMat.uniforms.uSunDirLocal.value.copy(this.tmpVec),this.ioLavaMat.uniforms.uTime.value=this.elapsedRealTime,this.ioLavaMat.uniforms.uCutawayEnabled.value=+!!da(`io`))),this.ioPlumesPoints&&this.ioPlumesMat&&(this.ioPlumesPoints.visible=r,r&&(this.ioPlumesMat.uniforms.uFade.value=n,this.ioPlumesMat.uniforms.uTime.value=this.elapsedRealTime)),r&&this.activeMoonEffects.push(`Io`)}else this.ioLavaMesh&&(this.ioLavaMesh.visible=!1),this.ioPlumesPoints&&(this.ioPlumesPoints.visible=!1);if(this.enceladusMesh&&this.enceladusMesh.visible&&C.showPlanets){this.enceladusMesh.getWorldPosition(this.tmpBodyWorld),this.enceladusMesh.getWorldScale(this.tmpWorldScale);let e=Math.max(1e-6,this.enceladusRadius*this.tmpWorldScale.x),t=this.tmpCamWorld.distanceTo(this.tmpBodyWorld)/e,n=q.clamp(1-(t-4)/34,0,1),r=n>.01;this.enceladusPlumesPoints&&this.enceladusPlumesMat&&(this.enceladusPlumesPoints.visible=r,r&&(this.enceladusPlumesMat.uniforms.uFade.value=n,this.enceladusPlumesMat.uniforms.uTime.value=this.elapsedRealTime,this.activeMoonEffects.push(`Enceladus`)))}else this.enceladusPlumesPoints&&(this.enceladusPlumesPoints.visible=!1);if(this.tritonMesh&&this.tritonMesh.visible&&C.showPlanets){this.tritonMesh.getWorldPosition(this.tmpBodyWorld),this.tritonMesh.getWorldScale(this.tmpWorldScale);let e=Math.max(1e-6,this.tritonRadius*this.tmpWorldScale.x),t=this.tmpCamWorld.distanceTo(this.tmpBodyWorld)/e,n=q.clamp(1-(t-4)/18,0,1),r=n>.01;this.tritonHazeMesh&&this.tritonHazeMat&&(this.tritonHazeMesh.visible=r,r&&(this.tritonMesh.getWorldQuaternion(this.tmpWorldQuat),this.tmpInvQuat.copy(this.tmpWorldQuat).invert(),this.tmpVec.copy(this.tmpSunWorld).sub(this.tmpBodyWorld).normalize().applyQuaternion(this.tmpInvQuat),this.tritonHazeMat.uniforms.uSunDirLocal.value.copy(this.tmpVec),this.tritonHazeMat.uniforms.uOpacity.value=n,this.activeMoonEffects.push(`Triton`)))}else this.tritonHazeMesh&&(this.tritonHazeMesh.visible=!1)}getTelemetry(){return{sunCloseupFactor:Number(this.sunCloseupFactor.toFixed(3)),sunFlaresVisible:!!this.sunProminencesGroup?.visible,activeSolarFlaresCount:this.activeSolarFlaresCount,solarCycleActivity:Number(this.lastSolarCycleActivity.toFixed(3)),sunCoronaVisible:!!this.sunCoronaPlane?.visible,saturnCloseupFactor:Number(this.saturnCloseupFactor.toFixed(3)),saturnRingBouldersVisible:!!this.saturnBouldersPoints?.visible,activeRingUniformCount:this.ringEntries.length,activeAtmospheres:this.atmospheres.filter(e=>e.mesh.visible).map(e=>e.name),activeAuroras:this.auroras.filter(e=>e.mesh.visible).map(e=>e.name),activeMoonEffects:[...this.activeMoonEffects]}}dispose(){this.sunCoronaPlane?.geometry.dispose(),this.sunCoronaMat?.dispose(),this.sunCoronaPlane?.parent?.remove(this.sunCoronaPlane);for(let e of this.sunProminenceEntries)e.mat.dispose();for(let e of this.sunProminenceGeos)e.dispose();this.sunProminenceMat?.dispose(),this.sunProminencesGroup?.parent?.remove(this.sunProminencesGroup),this.saturnRingShadowMesh?.geometry.dispose(),this.saturnRingShadowMat?.dispose(),this.saturnRingShadowMesh?.parent?.remove(this.saturnRingShadowMesh),this.saturnBouldersPoints?.geometry.dispose(),this.saturnBouldersMat?.dispose(),this.saturnBouldersPoints?.parent?.remove(this.saturnBouldersPoints);for(let e of this.atmospheres)e.mesh.material.dispose(),e.mesh.parent?.remove(e.mesh);for(let e of this.auroras)e.mesh.geometry.dispose(),e.mesh.material.dispose(),e.mesh.parent?.remove(e.mesh);this.ioLavaMesh?.geometry.dispose(),this.ioLavaMat?.dispose(),this.ioLavaMesh?.parent?.remove(this.ioLavaMesh),this.ioPlumesPoints?.geometry.dispose(),this.ioPlumesMat?.dispose(),this.ioPlumesPoints?.parent?.remove(this.ioPlumesPoints),this.enceladusPlumesPoints?.geometry.dispose(),this.enceladusPlumesMat?.dispose(),this.enceladusPlumesPoints?.parent?.remove(this.enceladusPlumesPoints),this.tritonHazeMesh?.geometry.dispose(),this.tritonHazeMat?.dispose(),this.tritonHazeMesh?.parent?.remove(this.tritonHazeMesh)}},g_=.0002959122082855911,__=Math.PI/180,e1={itokawa:{fullname:`25143 Itokawa`,kind:`an`,orbitClass:`Apollo NEO (Rubble-Pile Peanut)`,epochJd:2460600.5,elements:{a:1.3241,q:.953,e:.2802,i:1.621,om:69.08,w:162.82,ma:215.4,per:556.38}},eros:{fullname:`433 Eros`,kind:`an`,orbitClass:`Amor NEO (NEAR Shoemaker)`,epochJd:2460600.5,elements:{a:1.4581,q:1.133,e:.2229,i:10.828,om:304.29,w:178.89,ma:124.7,per:643.22}},didymos:{fullname:`65803 Didymos & Dimorphos`,kind:`an`,orbitClass:`Apollo Binary NEO (DART / Hera)`,epochJd:2460600.5,elements:{a:1.6442,q:1.013,e:.3838,i:3.408,om:73.19,w:319.32,ma:310.2,per:770.1}},ida:{fullname:`243 Ida & Dactyl`,kind:`a`,orbitClass:`Main-Belt Binary Asteroid (Galileo)`,epochJd:2460600.5,elements:{a:2.8615,q:2.741,e:.0422,i:1.132,om:324.02,w:110.48,ma:48.2,per:1768.2}},hale_bopp:{fullname:`C/1995 O1 (Hale-Bopp)`,kind:`c`,orbitClass:`Long-Period Great Comet`,epochJd:2450539.5,elements:{a:186,q:.914,e:.995086,i:89.43,om:282.47,w:130.59,ma:0,per:926e3}},neowise:{fullname:`C/2020 F3 (NEOWISE)`,kind:`c`,orbitClass:`Long-Period Comet`,epochJd:2459033.6,elements:{a:358,q:.2947,e:.99918,i:128.94,om:61.01,w:37.28,ma:0,per:247e4}},sl9:{fullname:`D/1993 F2 (Shoemaker-Levy 9)`,kind:`c`,orbitClass:`Historic Jupiter-Impacting Comet (1994)`,epochJd:2449550.5,elements:{a:5.38,q:4.91,e:.087,i:6,om:220.6,w:354.9,ma:12,per:4558}}},t1=`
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
`,n1=`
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
`,r1=`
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
`,i1=`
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
`;function a1(e){return e.getTime()/864e5+2440587.5}function o1(e,t,n,r,i,a,o,s,c,l){let u=s-o,d=n*__,f=r*__,p=i*__,m=0,h=0;if(t<.9999&&e>0){let n=Math.sqrt(g_/(e*e*e)),r=a*__+n*u;(r=(r%(2*Math.PI)+2*Math.PI)%(2*Math.PI))>Math.PI&&(r-=2*Math.PI);let i=r+t*Math.sin(r);for(let e=0;e<8;e++){let e=i-t*Math.sin(i)-r,n=1-t*Math.cos(i),a=e/Math.max(n,1e-6);if(i-=a,Math.abs(a)<1e-6)break}m=e*(Math.cos(i)-t),h=e*Math.sqrt(Math.max(0,1-t*t))*Math.sin(i)}else if(t>1.0001&&e<0){let n=-e,r=Math.sqrt(g_/(n*n*n)),i=l===void 0?a*__+r*u:r*(s-l);if(Math.abs(i)>1e5)return!1;let o=Math.asinh(i/t);for(let e=0;e<8;e++){let e=Math.sinh(o),n=Math.cosh(o),r=t*e-o-i,a=t*n-1,s=r/Math.max(Math.abs(a),1e-6);if(o-=s,Math.abs(s)<1e-6)break}m=n*(t-Math.cosh(o)),h=n*Math.sqrt(t*t-1)*Math.sinh(o)}else return!1;let g=Math.cos(f),_=Math.sin(f),v=Math.cos(p),y=Math.sin(p),b=Math.cos(d),x=Math.sin(d),S=g*v-_*y*b,C=_*v+g*y*b,w=y*x,T=-g*y-_*v*b,E=-_*y+g*v*b,D=v*x,O=S*m+T*h,k=C*m+E*h,A=w*m+D*h;return c.set(O*50,A*50,-k*50),Number.isFinite(c.x)&&Number.isFinite(c.y)&&Number.isFinite(c.z)}function s1(e,t=.16){let n=e.toLowerCase(),r=new pl(t,4),i=r.attributes.position;for(let e=0;e<i.count;e++){let r=i.getX(e)/t,a=i.getY(e)/t,o=i.getZ(e)/t,s=r,c=a,l=o;if(n.includes(`67p`)||n.includes(`churyumov`)){let e=r>.18,t=1-.68*Math.exp(-(((r-.18)/.22)**2)),n=e?.72:1.05,i=e?.28*Math.min(1,(r-.18)/.4):0,u=1+.09*Math.sin(r*7.5+a*6.2)*Math.cos(o*5.8)+.05*Math.cos(r*13-a*11);s=r*1.48,c=(a*.82*n*t+i)*u,l=o*.78*n*t*u}else if(n.includes(`bennu`)||n.includes(`ryugu`)||n.includes(`didymos`)){let e=1+.22*Math.exp(-((a/.26)**2)),t=1-.14*a*a,n=1+.06*Math.sin(r*11+o*9)*Math.cos(a*10)+.035*Math.sin(r*19-a*17);s=r*e*n,c=a*.88*t*n,l=o*e*n}else if(n.includes(`itokawa`)||n.includes(`eros`)||n.includes(`ida`)){let e=n.includes(`eros`)?.22*(r*r-.3):.08*r*r,t=n.includes(`itokawa`)?1-.34*Math.exp(-(((r-.25)/.24)**2)):1-.18*Math.exp(-((r/.32)**2)),i=1+.08*Math.sin(r*8+a*7)*Math.cos(o*6);s=r*1.75,c=(a*.62*t+e)*i,l=o*.56*t*i}else if(n.includes(`oumuamua`)||n.includes(`1i`)){let e=1+.05*Math.sin(r*10+o*6);s=r*2.6,c=a*.38*e,l=o*.44*e}else if(n.includes(`psyche`)){let e=Math.hypot(r-.4,a-.3,o-.5),t=Math.hypot(r+.5,a+.2,o+.4),n=1-.18*Math.exp(-e*e*6)-.14*Math.exp(-t*t*7),i=1+.06*Math.sin(r*7)*Math.cos(a*8+o*6);s=r*1.24*n*i,c=a*.92*n*i,l=o*1.06*n*i}else{let e=1+.12*Math.sin(r*5.2+a*4.3)*Math.cos(o*4.8)+.05*Math.cos(r*11.4-o*9.7);s=r*1.18*e,c=a*.88*e,l=o*.96*e}i.setXYZ(e,s*t,c*t,l*t)}return r.computeVertexNormals(),r}var c1=null;function l1(){if(c1)return c1;let e=document.createElement(`canvas`);e.width=64,e.height=64;let t=e.getContext(`2d`);if(t){let e=t.createRadialGradient(32,32,2,32,32,30);e.addColorStop(0,`rgba(220, 250, 255, 0.95)`),e.addColorStop(.35,`rgba(130, 225, 255, 0.45)`),e.addColorStop(1,`rgba(60, 140, 255, 0.0)`),t.fillStyle=e,t.fillRect(0,0,64,64)}return c1=new cu(e)}function u1(e){let t=new K;t.name=`CometDualTail`;let n=new ou(e*2.2,e*28,18,1,!0);n.translate(0,-e*14,0),n.rotateX(Math.PI/2);let r=new Y({vertexShader:r1,fragmentShader:i1,uniforms:{uColorHead:{value:new X(0x9beeff)},uColorTail:{value:new X(2651391)},uOpacity:{value:.65}},transparent:!0,depthWrite:!1,side:2,blending:2}),i=new J(n,r);i.frustumCulled=!1,t.add(i);let a=new ou(e*4.4,e*20,18,1,!0);a.translate(0,-e*10,0),a.rotateX(Math.PI/2);let o=new Y({vertexShader:r1,fragmentShader:i1,uniforms:{uColorHead:{value:new X(0xfff4d4)},uColorTail:{value:new X(0xffb85c)},uOpacity:{value:.48}},transparent:!0,depthWrite:!1,side:2,blending:2}),s=new J(a,o);s.rotation.y=.22,s.frustumCulled=!1,t.add(s);let c=document.createElement(`canvas`);c.width=64,c.height=64;let l=c.getContext(`2d`);if(l){let e=l.createRadialGradient(32,32,2,32,32,30);e.addColorStop(0,`rgba(220, 250, 255, 0.95)`),e.addColorStop(.35,`rgba(130, 225, 255, 0.45)`),e.addColorStop(1,`rgba(60, 140, 255, 0.0)`),l.fillStyle=e,l.fillRect(0,0,64,64)}let u=new cu(c),d=new su({map:u,transparent:!0,depthWrite:!1,blending:2,opacity:.85}),f=new hd(d);return f.scale.setScalar(e*7.5),t.add(f),{group:t,ionMat:r,dustMat:o,comaMat:d}}var d1=[{id:`churyumov_gerasimenko`,fullname:`67P/Churyumov-Gerasimenko`,wikiName:`67P/Churyumov–Gerasimenko`,kind:`comet`,badge:`Comet`,orbitClass:`Jupiter-family Comet (Rosetta / Philae)`,aliases:[`67p`,`churyumov`,`gerasimenko`,`rosetta`,`philae`,`comet`],summary:`Bilobed Jupiter-family comet explored in 2014–2016 by ESA Rosetta and lander Philae.`},{id:`halley`,fullname:`1P/Halley`,wikiName:`Halley's Comet`,kind:`comet`,badge:`Comet`,orbitClass:`Halley-type Periodic Comet (75–76 yr)`,aliases:[`1p`,`halley`,`halleys comet`,`comet`],summary:`The most famous short-period comet, returning to the inner Solar System every ~76 years.`},{id:`hale_bopp`,fullname:`C/1995 O1 (Hale-Bopp)`,wikiName:`Comet Hale–Bopp`,kind:`comet`,badge:`Great Comet`,orbitClass:`Long-Period Great Comet (1997)`,aliases:[`hale-bopp`,`hale bopp`,`c/1995 o1`,`comet`],summary:`One of the brightest and largest comets of the 20th century, visible to the naked eye for 18 months.`},{id:`neowise`,fullname:`C/2020 F3 (NEOWISE)`,wikiName:`Comet NEOWISE`,kind:`comet`,badge:`Comet`,orbitClass:`Long-Period Comet (2020)`,aliases:[`neowise`,`c/2020 f3`,`comet`],summary:`Spectacular naked-eye comet of July 2020 with twin blue ion and golden dust tails.`},{id:`tsuchinshan_atlas`,fullname:`C/2023 A3 (Tsuchinshan-ATLAS)`,wikiName:`C/2023 A3 (Tsuchinshan–ATLAS)`,kind:`comet`,badge:`Comet`,orbitClass:`Oort Cloud Comet (2024)`,aliases:[`tsuchinshan`,`atlas`,`c/2023 a3`,`comet`],summary:`Bright Oort Cloud comet that reached perihelion in September 2024 with a sweeping dust tail.`},{id:`sl9`,fullname:`D/1993 F2 (Shoemaker-Levy 9)`,wikiName:`Comet Shoemaker–Levy 9`,kind:`comet`,badge:`Comet Train`,orbitClass:`Tidal Fragment Train (1994 Jupiter Impact)`,aliases:[`shoemaker`,`levy`,`sl9`,`d/1993 f2`,`comet`],summary:`Comet torn by Jupiter’s gravity into a pearl-necklace chain of fragments that impacted Jupiter in July 1994.`},{id:`bennu`,fullname:`101955 Bennu`,wikiName:`101955 Bennu`,kind:`asteroid`,badge:`NEO Asteroid`,orbitClass:`Apollo Carbonaceous NEO (OSIRIS-REx)`,aliases:[`bennu`,`101955`,`osiris-rex`,`asteroid`],summary:`Diamond-shaped carbonaceous rubble-pile asteroid sampled by NASA’s OSIRIS-REx mission.`},{id:`ryugu`,fullname:`162173 Ryugu`,wikiName:`162173 Ryugu`,kind:`asteroid`,badge:`NEO Asteroid`,orbitClass:`Apollo Carbonaceous NEO (Hayabusa2)`,aliases:[`ryugu`,`162173`,`hayabusa2`,`asteroid`],summary:`Spinning-top carbonaceous asteroid explored and sampled by JAXA’s Hayabusa2 mission.`},{id:`psyche`,fullname:`16 Psyche`,wikiName:`16 Psyche`,kind:`asteroid`,badge:`Metallic Asteroid`,orbitClass:`M-Type Main-Belt Asteroid (NASA Psyche)`,aliases:[`psyche`,`16 psyche`,`asteroid`],summary:`Massive nickel-iron M-type asteroid—possibly the exposed core of a protoplanet—targeted by NASA’s Psyche probe.`},{id:`didymos`,fullname:`65803 Didymos & Dimorphos`,wikiName:`65803 Didymos`,kind:`binary`,badge:`Binary Asteroid`,orbitClass:`Apollo Binary NEO (NASA DART / ESA Hera)`,aliases:[`didymos`,`dimorphos`,`65803`,`dart`,`hera`,`asteroid`],summary:`Binary near-Earth asteroid whose moonlet Dimorphos was deflected by NASA’s DART kinetic impactor in 2022.`},{id:`ida`,fullname:`243 Ida & Dactyl`,wikiName:`243 Ida`,kind:`binary`,badge:`Binary Asteroid`,orbitClass:`Koronis Main-Belt Binary (Galileo)`,aliases:[`ida`,`dactyl`,`243 ida`,`asteroid`],summary:`First asteroid discovered to have a natural moon (Dactyl), imaged during Galileo’s 1993 flyby.`},{id:`itokawa`,fullname:`25143 Itokawa`,wikiName:`25143 Itokawa`,kind:`asteroid`,badge:`NEO Asteroid`,orbitClass:`Apollo Rubble-Pile NEO (Hayabusa)`,aliases:[`itokawa`,`25143`,`hayabusa`,`asteroid`],summary:`Peanut-shaped rubble-pile asteroid and first asteroid ever sampled by JAXA’s Hayabusa spacecraft.`},{id:`eros`,fullname:`433 Eros`,wikiName:`433 Eros`,kind:`asteroid`,badge:`NEO Asteroid`,orbitClass:`Amor S-Type NEO (NEAR Shoemaker)`,aliases:[`eros`,`433 eros`,`near`,`asteroid`],summary:`Elongated 34-km near-Earth asteroid orbited and landed upon by NASA’s NEAR Shoemaker spacecraft.`},{id:`apophis`,fullname:`99942 Apophis`,wikiName:`99942 Apophis`,kind:`asteroid`,badge:`NEO Asteroid`,orbitClass:`Aten Potentially Hazardous NEO (2029 Flyby)`,aliases:[`apophis`,`99942`,`osiris-apex`,`asteroid`],summary:`370-meter asteroid that will pass just 31,600 km from Earth on April 13, 2029, inside geosynchronous orbit.`},{id:`oumuamua`,fullname:`1I/ʻOumuamua`,wikiName:`ʻOumuamua`,kind:`interstellar`,badge:`Interstellar`,orbitClass:`Hyperbolic Interstellar Visitor (2017)`,aliases:[`oumuamua`,`1i`,`interstellar`,`a/2017 u1`],summary:`The first known interstellar object detected passing through our Solar System in October 2017.`},{id:`borisov`,fullname:`2I/Borisov`,wikiName:`2I/Borisov`,kind:`interstellar`,badge:`Interstellar Comet`,orbitClass:`Hyperbolic Interstellar Comet (2019)`,aliases:[`borisov`,`2i`,`c/2019 q4`,`interstellar`,`comet`],summary:`The first observed rogue interstellar comet, originating from another star system.`}],f1=null;async function p1(e,t,n){let r=f1;return r?r.focusIconicById(e,t,n):!1}var m1=class{group;loaded=!1;loading=!1;loadPromise=null;swarmMat=null;swarmPoints=null;iconicBodies=[];iconicMeshes=new Map;cometTails=new Map;binaryMoonlets=new Map;iconicGroup;lastPropagatedJd=NaN;tmpPos=new G;tmpAntiSun=new G;tmpLookTarget=new G;constructor(e){f1=this,this.group=new K,this.group.name=`SmallBodiesGroup`,this.group.visible=C.showSmallBodies,e.add(this.group),this.iconicGroup=new K,this.iconicGroup.name=`IconicSmallBodiesGroup`,this.group.add(this.iconicGroup)}getIconicBodies(){let e=[];for(let t of this.iconicBodies){let n=this.iconicMeshes.get(t.id);n&&e.push({info:t,mesh:n})}return e}async focusIconicById(e,t,n){this.setVisible(!0),window.dispatchEvent(new CustomEvent(`whiterabbit:display-sync`)),this.loaded||await this.load(),this.lastPropagatedJd=NaN,this.update(C.date);let r=this.iconicMeshes.get(e),i=this.iconicBodies.find(t=>t.id===e);if(!r||!i)return!1;let a=i.kind.startsWith(`c`)||i.orbitClass.toLowerCase().includes(`comet`),o=e.toLowerCase()===`sl9`,s={mesh:r,data:{name:i.fullname,radius:o?.72:a?.42:.24,isExoplanet:!0},type:`planet`};return ha(s,t,n,.34),!0}setVisible(e){C.showSmallBodies=e,this.group.visible=e,e&&!this.loaded&&!this.loading&&this.load()}load(){return this.loaded?Promise.resolve():(this.loadPromise||=(this.loading=!0,(async()=>{try{let e=await fetch(`/assets/data/small_bodies.json`);if(!e.ok)throw Error(`HTTP ${e.status}`);let t=await e.json();this.buildSwarm(t),this.buildIconic(t),this.loaded=!0,this.lastPropagatedJd=NaN,this.update(C.date)}catch(e){console.warn(`[SmallBodies] Failed to load small_bodies.json:`,e)}finally{this.loading=!1,this.loadPromise=null}})()),this.loadPromise)}buildSwarm(e){let t=[{list:e.mainBelt??[],color:[.68,.64,.56]},{list:e.jupiterTrojans??[],color:[.85,.68,.42]},{list:e.neos??[],color:[.42,.86,.96]}],n=t.reduce((e,t)=>e+t.list.length,0),r=2451545,i=Math.PI*2,a=new Float32Array(n*3),o=new Float32Array(n*4),s=new Float32Array(n*3),c=new Float32Array(n*3),l=new Float32Array(n*3),u=0;for(let e of t)for(let t=0;t<e.list.length;t++){let n=e.list[t],a=Math.max(.05,n[0]),d=Math.max(0,Math.min(.98,n[1])),f=n[2]*__,p=n[3]*__,m=n[4]*__,h=n[5]*__,g=n[6],_=Math.sqrt(g_/(a*a*a)),v=(h+_*(r-g))%i;v<0&&(v+=i);let y=Math.cos(p),b=Math.sin(p),x=Math.cos(m),S=Math.sin(m),C=Math.cos(f),w=Math.sin(f),T=y*x-b*S*C,E=b*x+y*S*C,D=S*w,O=Math.sqrt(Math.max(0,1-d*d)),k=(-y*S-b*x*C)*O,A=(-b*S+y*x*C)*O,j=x*w*O,M=u*4;o[M]=a*50,o[M+1]=d,o[M+2]=_,o[M+3]=v;let N=u*3;s[N]=T,s[N+1]=D,s[N+2]=-E,c[N]=k,c[N+1]=j,c[N+2]=-A;let P=n[7]??14,ee=Math.max(.45,Math.min(1.15,1.35-(P-6)*.06));l[N]=e.color[0]*ee,l[N+1]=e.color[1]*ee,l[N+2]=e.color[2]*ee,u++}let d=new ld;d.setAttribute(`position`,new Z(a,3)),d.setAttribute(`aOrb1`,new Z(o,4)),d.setAttribute(`aBasisP`,new Z(s,3)),d.setAttribute(`aBasisQ`,new Z(c,3)),d.setAttribute(`aColor`,new Z(l,3));let f=typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1;this.swarmMat=new Y({vertexShader:t1,fragmentShader:n1,uniforms:{uDaysSinceJ2000:{value:a1(C.date)-r},uPointSize:{value:2.1*f},uOpacity:{value:.78}},transparent:!0,depthWrite:!1,blending:2}),this.swarmPoints=new ed(d,this.swarmMat),this.swarmPoints.frustumCulled=!1,this.group.add(this.swarmPoints)}buildIconic(e){let t={...e.iconic??{},...e1},n=Object.entries(t);for(let[e,t]of n){let n={id:e,...t};this.iconicBodies.push(n);let r=e.toLowerCase(),i=n.kind.startsWith(`c`)||n.orbitClass.toLowerCase().includes(`comet`),a=n.elements.e>1,o=r.includes(`psyche`),s=r.includes(`bennu`)||r.includes(`ryugu`)||r.includes(`67p`),c=a?0xff70d9:i?6482175:0xffc65c,l=o?0xb8bcc4:s?6315354:r.includes(`oumuamua`)?0xb85842:i?0xaad4e6:0xb9a890,u=i?.16:.17,d=s1(e,u);d.userData.preserveCustomShape=!0;let f=new mu({color:l,roughness:o?.36:.92,metalness:o?.68:.05,emissive:i?1720148:1315086,emissiveIntensity:i?.45:.22}),p=new J(d,f);if(p.name=`SmallBody_${e}`,p.userData={smallBody:n},this.iconicGroup.add(p),this.iconicMeshes.set(e,p),r===`didymos`||r===`ida`){let t=r===`didymos`?u*.28:u*.18,n=s1(`${e}_moon`,t),i=new J(n,new mu({color:0xcfc2ae,roughness:.92,metalness:.04,emissive:1709584,emissiveIntensity:.25}));i.name=r===`didymos`?`Dimorphos`:`Dactyl`,this.iconicGroup.add(i),this.binaryMoonlets.set(e,{mesh:i,orbitRadius:r===`didymos`?u*3.4:u*4.8,periodDays:r===`didymos`?.4967:1.54})}if(r===`sl9`){let e=new pu(u*.48,12,10),t=new fu({color:0xe6f8ff}),n=l1(),r=new su({map:n,color:8120063,transparent:!0,opacity:.78,depthWrite:!1,blending:2});for(let n=-5;n<=5;n++){if(n===0)continue;let i=1-Math.abs(n)*.08,a=n*u*2.15,o=n*u*.22,s=n*u*.52+n*n*u*.04,c=new J(e,t);c.scale.setScalar(i),c.position.set(a,o,s),p.add(c);let l=new hd(r);l.scale.setScalar(u*3.8*i),l.position.set(a,o,s),p.add(l)}}if(i){let t=u1(u);this.iconicGroup.add(t.group),this.cometTails.set(e,t)}let m=[],h=n.elements;if(h.e<.9999&&h.a>0){let e=h.per??365.25*h.a**1.5,t=h.e>.9?240:160;for(let r=0;r<=t;r++){let i=n.epochJd+r/t*e,a=new G;o1(h.a,h.e,h.i,h.om,h.w,h.ma,n.epochJd,i,a)&&m.push(a)}}else if(h.e>1.0001&&h.a<0){let e=h.tp??n.epochJd;for(let t=-70;t<=70;t++){let r=e+t*35,i=new G;o1(h.a,h.e,h.i,h.om,h.w,h.ma,n.epochJd,r,i,e)&&m.push(i)}}if(m.length>2){let e=new ld().setFromPoints(m),t=new iu({color:c,transparent:!0,opacity:a?.55:.34,depthWrite:!1}),n=new fl(e,t);n.frustumCulled=!1,this.iconicGroup.add(n)}}}update(e){if(!this.group.visible)return;if(!this.loaded){this.loading||this.load();return}let t=a1(e);if(this.swarmMat&&(this.swarmMat.uniforms.uDaysSinceJ2000.value=t-2451545),!(Number.isFinite(this.lastPropagatedJd)&&Math.abs(t-this.lastPropagatedJd)<.02)){this.lastPropagatedJd=t;for(let e of this.iconicBodies){let n=this.iconicMeshes.get(e.id);if(!n)continue;let r=e.elements;if(o1(r.a,r.e,r.i,r.om,r.w,r.ma,e.epochJd,t,this.tmpPos,r.tp)){n.position.copy(this.tmpPos),n.rotation.y=t*3.1%(Math.PI*2),n.rotation.x=t*.7%(Math.PI*2);let r=this.binaryMoonlets.get(e.id);if(r){let n=(t-e.epochJd)/r.periodDays*Math.PI*2;r.mesh.position.set(this.tmpPos.x+Math.cos(n)*r.orbitRadius,this.tmpPos.y+Math.sin(n*.5)*r.orbitRadius*.12,this.tmpPos.z+Math.sin(n)*r.orbitRadius),r.mesh.rotation.y=-n}let i=this.cometTails.get(e.id);if(i){let e=this.tmpPos.length(),t=Math.max(.15,e/50),n=Math.max(.15,Math.min(2.8,3.2/t**1.15));i.group.position.copy(this.tmpPos),e>1e-4&&(this.tmpAntiSun.copy(this.tmpPos).divideScalar(e),this.tmpLookTarget.copy(this.tmpPos).add(this.tmpAntiSun),i.group.lookAt(this.tmpLookTarget)),i.group.scale.set(Math.max(.5,n*.75),Math.max(.5,n*.75),Math.max(.35,n*1.4)),i.ionMat.uniforms.uOpacity.value=Math.min(.85,.25+n*.35),i.dustMat.uniforms.uOpacity.value=Math.min(.75,.18+n*.28),i.comaMat.opacity=Math.min(.95,.35+n*.35)}}}}}},h1=`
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
`,g1=`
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
`,_1=class{root;heliosphereGroup=null;helioMats=[];oortPoints=null;elapsed=0;constructor(e){this.root=new K,this.root.name=`SolarBoundariesGroup`,e.add(this.root),this.syncVisibility()}setHeliosphereVisible(e){C.showHeliosphere=e,this.syncVisibility()}setOortCloudVisible(e){C.showOortCloud=e,this.syncVisibility()}syncVisibility(){C.showHeliosphere&&!this.heliosphereGroup&&this.buildHeliosphere(),C.showOortCloud&&!this.oortPoints&&this.buildOortCloud(),this.heliosphereGroup&&(this.heliosphereGroup.visible=C.showHeliosphere),this.oortPoints&&(this.oortPoints.visible=C.showOortCloud),this.root.visible=C.showHeliosphere||C.showOortCloud}buildHeliosphere(){let e=new K;e.name=`HeliosphereGroup`,e.rotation.order=`YXZ`,e.rotation.y=q.degToRad(-255),e.rotation.z=q.degToRad(5.2);let t=new pu(6e3,48,36),n=t.attributes.position;for(let e=0;e<n.count;e++){let t=n.getX(e),r=n.getY(e),i=n.getZ(e);if(t<0){let e=Math.abs(t)/6e3;t*=1+1.65*e**.85;let n=1+.16*Math.sin(e*Math.PI*.7);r*=n,i*=n}else t*=.96;n.setXYZ(e,t,r,i)}t.computeVertexNormals();let r=new Y({vertexShader:h1,fragmentShader:g1,uniforms:{uNoseColor:{value:new X(5171455)},uTailColor:{value:new X(3826408)},uOpacity:{value:.42},uTime:{value:0}},transparent:!0,depthWrite:!1,side:2,blending:2}),i=new J(t,r);i.frustumCulled=!1,e.add(i),this.helioMats.push(r);let a=new pu(4500,36,24),o=new Y({vertexShader:h1,fragmentShader:g1,uniforms:{uNoseColor:{value:new X(0xffb858)},uTailColor:{value:new X(0xff6a3c)},uOpacity:{value:.22},uTime:{value:0}},transparent:!0,depthWrite:!1,side:2,blending:2}),s=new J(a,o);s.frustumCulled=!1,e.add(s),this.helioMats.push(o);let c=[];for(let e=0;e<=96;e++){let t=e/96*Math.PI*2,n=Math.cos(t)*120*50,r=Math.sin(t)*120*50;c.push(new G(n<0?n*2.1:n*.96,0,r))}let l=new fl(new ld().setFromPoints(c),new iu({color:6484223,transparent:!0,opacity:.25,depthWrite:!1,blending:2}));l.frustumCulled=!1,e.add(l),this.heliosphereGroup=e,this.root.add(e)}buildOortCloud(){let e=6e3,t=new Float32Array(e*3),n=new Float32Array(e*3),r=new Float32Array(e),i=987654321,a=()=>(i=Math.imul(i,1664525)+0x3c6ef35f>>>0)/4294967296;for(let i=0;i<e;i++){let o=i<e*.32,s,c,l;if(o){s=2e3*10**a(),l=a()*Math.PI*2;let e=(a()-.5)*Math.PI*.42;c=Math.PI*.5-e}else s=18e3+a()**.72*82e3,l=a()*Math.PI*2,c=Math.acos(2*a()-1);let u=s*50,d=Math.sin(c);t[i*3]=u*d*Math.cos(l),t[i*3+1]=u*Math.cos(c),t[i*3+2]=u*d*Math.sin(l);let f=a();n[i*3]=o?.62+f*.25:.45+f*.3,n[i*3+1]=o?.84+f*.14:.72+f*.22,n[i*3+2]=1,r[i]=o?2.4+a()*1.4:1.9+a()*1.3}let o=new ld;o.setAttribute(`position`,new Z(t,3)),o.setAttribute(`color`,new Z(n,3)),o.setAttribute(`aSize`,new Z(r,1));let s=new Y({vertexShader:`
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
      `,transparent:!0,depthWrite:!1,blending:2});this.oortPoints=new ed(o,s),this.oortPoints.name=`OortCloudPoints`,this.oortPoints.frustumCulled=!1,this.root.add(this.oortPoints)}update(e){if(this.root.visible){this.elapsed+=Math.min(e,.1);for(let e of this.helioMats)e.uniforms.uTime.value=this.elapsed}}};function e0(e){let t=new au(47.5,68.5,64),n=new fu({color:65280,side:2,transparent:!0,opacity:.15,depthWrite:!1}),r=new J(t,n),i=Math.PI/180*23.4;return r.rotation.x=-Math.PI/2+i,r.visible=!1,e.add(r),r}function t0(e,t){if(!e.magneticField)return null;let{strength:n,tilt:r,color:i}=e.magneticField,a=new K;a.name=`MagneticField`;let o=new iu({color:i,transparent:!0,opacity:.3,blending:2});for(let e=0;e<16;e++){let r=e/16*Math.PI*2;for(let e=1.5;e<=3;e+=.5){let i=[],s=e/3,c=t*n*s;for(let e=0;e<=64;e++){let t=.1+e/64*(Math.PI-.2),n=c*Math.sin(t)**2,a=n*Math.sin(t)*Math.cos(r),o=n*Math.sin(t)*Math.sin(r),s=n*Math.cos(t);i.push(new G(a,s,o))}let l=new ld().setFromPoints(i),u=new fl(l,o);u.raycast=()=>{},a.add(u)}}if(r){let e=Math.PI/180*r;a.rotation.z=e}return a.visible=!1,a}function n0(e){let t=new K;t.name=`SunMagneticFieldBasic`,t.userData.timeOffset=Math.random()*1e3;let n=new fu({color:0xffffaa,transparent:!0,opacity:.9});n.onBeforeCompile=e=>{e.uniforms.uTime={value:0},t.userData.shaderUniforms=e.uniforms,e.vertexShader=`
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
      `)};let r=e=>new Promise((t,n)=>{let r=new Image;r.crossOrigin=`anonymous`,r.onload=()=>{let e=document.createElement(`canvas`);e.width=r.width,e.height=r.height;let n=e.getContext(`2d`);if(!n)return;n.drawImage(r,0,0);let i=n.getImageData(0,0,r.width,r.height);L.log(`Sun texture loaded for magnetic fields:`,r.width,r.height),t(i)},r.onerror=e=>{L.error(`Error loading sun texture:`,e),n(e)},r.src=e});return(async()=>{let e;try{e=await r(`/assets/textures/midres/sun.webp`)}catch(e){L.error(`Failed to load sun texture for magnetic fields:`,e);return}let{width:i,height:a,data:o}=e,s=new pu(5,64,64),c=.45,l=0,u=s.attributes.position,d=s.attributes.uv,f=u.count;L.log(`[MagneticFields] Starting generation. Vertices: ${f}, Threshold: ${c}`);let p=[];for(let e=0;e<f;e++){let t=d.getX(e),n=d.getY(e),r=Math.floor(t*i)%i;r<0&&(r+=i);let s=Math.floor((1-n)*a);s<0&&(s=0),s>=a&&(s=a-1);let l=(s*i+r)*4,f=(o[l]+o[l+1]+o[l+2])/765;f>=c&&p.push({index:e,pos:new G(u.getX(e),u.getY(e),u.getZ(e)),intensity:f,uv:{u:t,v:n}})}L.log(`[MagneticFields] Found ${p.length} valid seeds.`);for(let e=p.length-1;e>0;e--){let t=Math.floor(Math.random()*(e+1));[p[e],p[t]]=[p[t],p[e]]}let m=new Set,h=.5,g=e=>`${Math.floor(e.x/h)},${Math.floor(e.y/h)},${Math.floor(e.z/h)}`,_=0;for(let e=0;e<p.length&&!(l>=200);e++){let r=p[e],i=null;for(let t=1;t<50;t++){let n=p[(e+t)%p.length],a=r.pos.distanceTo(n.pos);if(a>.5&&a<2.5){i=n;break}}if(!i)continue;let a=r.pos,o=i.pos,s=a.clone().add(o).multiplyScalar(.5).normalize(),c=a.distanceTo(o)*(.5+Math.random()*.5),u=s.multiplyScalar(5+c),d=[],f=!1;for(let e=0;e<=16;e++){let t=e/16,n=a.clone().lerp(u,t),r=u.clone().lerp(o,t),i=n.lerp(r,t),s=g(i);if(m.has(s)){f=!0;break}d.push(i)}if(f){_++;continue}for(let e of d)m.add(g(e));let h=new du(d),v=.008+Math.random()*.007,y=new nu(h,16,v,4,!1),b=new J(y,n);t.add(b),l++}L.log(`[MagneticFields] Created ${l} loops. Rejected ${_} due to collision.`);let v=new iu({color:0xff3333,transparent:!0,opacity:.6}),y=new iu({color:3407667,transparent:!0,opacity:.6}),b=0,x=[...p];for(let e=x.length-1;e>0;e--){let t=Math.floor(Math.random()*(e+1));[x[e],x[t]]=[x[t],x[e]]}for(let e=0;e<x.length&&!(b>=250);e++){let n=x[e].pos,r=Math.asin(n.y/5)*(180/Math.PI);if(!(Math.abs(r)>30)&&Math.random()<.9)continue;let i=r>=0?y:v,a=[],o=5+Math.random()*10;for(let e=0;e<=20;e++){let t=e/20,r=5+t*o,i=Math.sin(t*10)*.1*t,s=n.clone().normalize(),c=new G(0,1,0);s.applyAxisAngle(c,t*.2);let l=s.multiplyScalar(r);l.x+=i,a.push(l)}let s=new ld().setFromPoints(a),c=new fl(s,i);c.raycast=()=>{},t.add(c),b++}})(),t.visible=!1,t}function r0(e){let t=new K;t.name=`MagneticField`;let n=1e4,r=new Float32Array(n*3),i=new Float32Array(n),a=new Float32Array(n);for(let e=0;e<100;e++)for(let t=0;t<100;t++){let n=e*100+t;r[n*3]=0,r[n*3+1]=0,r[n*3+2]=0,i[n]=e,a[n]=t/99}let o=new ld;o.setAttribute(`position`,new Z(r,3)),o.setAttribute(`lineIndex`,new Z(i,1)),o.setAttribute(`segmentRatio`,new Z(a,1));let s=new Y({uniforms:{uTime:{value:0},uColor:{value:new X(0xffff00)},uSunRadius:{value:5}},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2}),c=new Float32Array(59400),l=new Float32Array(19800),u=new Float32Array(19800),d=0;for(let e=0;e<100;e++)for(let t=0;t<99;t++)l[d]=e,u[d]=t/99,d++,l[d]=e,u[d]=(t+1)/99,d++;let f=new ld;f.setAttribute(`position`,new Z(c,3)),f.setAttribute(`lineIndex`,new Z(l,1)),f.setAttribute(`segmentRatio`,new Z(u,1));let p=new rl(f,s);return p.frustumCulled=!1,t.add(p),t.userData.material=s,t}function i0(e,t=null){e.userData.originPatched=!1}var a0=Math.PI/180,o0={Sun:{a0:286.13,d0:63.87,W0:84.176,Wdot:14.1844},Mercury:{a0:281.0103,aT:-.0328,d0:61.4155,dT:-.0049,W0:329.5988,Wdot:6.1385108},Venus:{a0:272.76,d0:67.16,W0:160.2,Wdot:-1.4813688},Mars:{a0:317.68143,aT:-.1061,d0:52.8865,dT:-.0609,W0:176.63,Wdot:350.89198226},Jupiter:{a0:268.056595,aT:-.006499,d0:64.495303,dT:.002413,W0:284.95,Wdot:870.536},Saturn:{a0:40.589,aT:-.036,d0:83.537,dT:-.004,W0:38.9,Wdot:810.7939024},Uranus:{a0:257.311,d0:-15.175,W0:203.81,Wdot:-501.1600928},Neptune:{a0:299.36,d0:43.46,W0:249.978,Wdot:541.1397757},Ceres:{a0:291.42744,d0:66.764,W0:170.65,Wdot:952.1532},Pluto:{a0:132.993,d0:-6.163,W0:302.695,Wdot:56.3625225},Phobos:{a0:317.68,aT:-.108,d0:52.9,dT:-.061,W0:35.06,Wdot:1128.844585},Deimos:{a0:316.65,aT:-.108,d0:53.52,dT:-.061,W0:79.41,Wdot:285.161897},Io:{a0:268.05,aT:-.009,d0:64.5,dT:.003,W0:200.39,Wdot:203.4889538},Europa:{a0:268.08,aT:-.009,d0:64.51,dT:.003,W0:36.022,Wdot:101.3747235},Ganymede:{a0:268.2,aT:-.009,d0:64.57,dT:.003,W0:44.064,Wdot:50.3176081},Callisto:{a0:268.72,aT:-.009,d0:64.83,dT:.003,W0:259.51,Wdot:21.5710715},Mimas:{a0:40.66,aT:-.036,d0:83.52,dT:-.004,W0:333.46,Wdot:381.994555},Enceladus:{a0:40.66,aT:-.036,d0:83.52,dT:-.004,W0:6.32,Wdot:262.7318996},Tethys:{a0:40.66,aT:-.036,d0:83.52,dT:-.004,W0:8.95,Wdot:190.6979085},Dione:{a0:40.589,aT:-.036,d0:83.537,dT:-.004,W0:357.6,Wdot:131.5349316},Rhea:{a0:40.38,aT:-.036,d0:83.55,dT:-.004,W0:235.16,Wdot:79.6900478},Titan:{a0:39.4827,d0:83.4279,W0:186.5855,Wdot:22.5769768},Iapetus:{a0:318.16,aT:-3.949,d0:75.03,dT:-1.143,W0:355.2,Wdot:4.5379572},Miranda:{a0:257.43,d0:-15.08,W0:30.7,Wdot:-254.6906892},Ariel:{a0:257.43,d0:-15.1,W0:156.22,Wdot:-142.8356681},Umbriel:{a0:257.43,d0:-15.1,W0:108.05,Wdot:-86.8688923},Titania:{a0:257.43,d0:-15.1,W0:77.74,Wdot:-41.3514316},Oberon:{a0:257.43,d0:-15.1,W0:6.77,Wdot:-26.7394932},Triton:{a0:299.36,d0:43.46,W0:296.53,Wdot:-61.2572637},Charon:{a0:132.993,d0:-6.163,W0:122.695,Wdot:56.3625225}},s0=new G,c0=new G,l0=new G,u0=new dd;function d0(e,t,n,r=new hl){let i=e*a0,a=t*a0,o=n*a0,s=Math.cos(i),c=Math.sin(i),l=Math.cos(a),u=Math.sin(a),d=Math.cos(o),f=Math.sin(o),p=l*s,m=l*c,h=u,g=-c,_=s,v=-u*s,y=-u*c,b=l,x=g*d+v*f,S=_*d+y*f,C=b*f,w=-g*f+v*d,T=-_*f+y*d,E=b*d;return s0.set(x,C,-S),c0.set(p,h,-m),l0.set(-w,-E,T),u0.makeBasis(s0,c0,l0),r.setFromRotationMatrix(u0)}function f0(e,t=new hl){let n=fc(e)/24*2*Math.PI,r=tl(e).rot,i=Math.cos(n),a=Math.sin(n),o=r[0][0]*i+r[0][1]*a,s=r[1][0]*i+r[1][1]*a,c=r[2][0]*i+r[2][1]*a,l=-r[0][0]*a+r[0][1]*i,u=-r[1][0]*a+r[1][1]*i,d=-r[2][0]*a+r[2][1]*i,f=r[0][2],p=r[1][2],m=r[2][2];return s0.set(o,c,-s),c0.set(f,m,-p),l0.set(-l,-d,u),u0.makeBasis(s0,c0,l0),t.setFromRotationMatrix(u0)}function p0(e,t=new hl){let n=_c(e).tt,r=n/36525,i=(125.045-.0529921*n)*a0,a=(250.089-.1059842*n)*a0,o=(260.008+13.0120009*n)*a0,s=(176.625+13.3407154*n)*a0,c=(357.529+.9856003*n)*a0,l=(311.589+26.4057084*n)*a0,u=(134.963+13.064993*n)*a0,d=(276.617+.3287146*n)*a0,f=(34.226+1.7484877*n)*a0,p=(15.134-.1589763*n)*a0,m=(119.743+.0036096*n)*a0,h=(239.961+.1643573*n)*a0,g=(25.053+12.9590088*n)*a0;return d0(269.9949+.0031*r-3.8787*Math.sin(i)-.1204*Math.sin(a)+.07*Math.sin(o)-.0172*Math.sin(s)+.0072*Math.sin(l)-.0052*Math.sin(p)+.0043*Math.sin(g),66.5392+.013*r+1.5419*Math.cos(i)+.0239*Math.cos(a)-.0278*Math.cos(o)+.0068*Math.cos(s)-.0029*Math.cos(l)+9e-4*Math.cos(u)+8e-4*Math.cos(p)-9e-4*Math.cos(g),38.3213+13.17635815*n-14e-13*n*n+3.561*Math.sin(i)+.1208*Math.sin(a)-.0642*Math.sin(o)+.0158*Math.sin(s)+.0252*Math.sin(c)-.0066*Math.sin(l)-.0047*Math.sin(u)-.0046*Math.sin(d)+.0028*Math.sin(f)+.0052*Math.sin(p)+.004*Math.sin(m)+.0019*Math.sin(h)-.0044*Math.sin(g),t)}function m0(e,t,n=new hl){if(e===`Earth`)return f0(t,n);if(e===`Moon`)return p0(t,n);let r=o0[e];if(!r)return null;let i=_c(t).tt,a=i/36525,o=r.a0+(r.aT??0)*a,s=r.d0+(r.dT??0)*a,c=r.W0+r.Wdot*i;if(e===`Neptune`){let e=(357.85+52.316*a)*a0;o+=.7*Math.sin(e),s-=.51*Math.cos(e),c-=.48*Math.sin(e)}return d0(o,s,c,n)}function h0(e,t,n=new hl){if(e===`Earth`){let e=tl(t).rot;return s0.set(e[0][0],e[2][0],-e[1][0]),c0.set(e[0][2],e[2][2],-e[1][2]),l0.set(-e[0][1],-e[2][1],e[1][1]),u0.makeBasis(s0,c0,l0),n.setFromRotationMatrix(u0)}let r=o0[e];if(!r)return null;let i=_c(t).tt/36525,a=r.a0+(r.aT??0)*i,o=r.d0+(r.dT??0)*i;if(e===`Neptune`){let e=(357.85+52.316*i)*a0;a+=.7*Math.sin(e),o-=.51*Math.cos(e)}return d0(a,o,0,n)}function g0(e,t){let n=o0[e];if(!n)return null;let r=_c(t).tt;return(n.W0+n.Wdot*r)*a0}var _0=new _u(typeof window<`u`?window.innerWidth:1280,typeof window<`u`?window.innerHeight:720);function ev(e,t){_0.set(e,t)}function tv(e,t,n,r,i){let a=i*i,o=a*i,s=2*o-3*a+1,c=o-2*a+i,l=-2*o+3*a,u=o-a;return new G(s*e.x+c*t.x+l*n.x+u*r.x,s*e.y+c*t.y+l*n.y+u*r.y,s*e.z+c*t.z+l*n.z+u*r.z)}function nv(e,t){let n=[],r=e.length-1,i=Math.ceil(t/r);for(let t=0;t<r;t++){let a=e[t],o=e[t+1],s=(o.time-a.time)/864e5,c=a.vel.clone().multiplyScalar(s),l=o.vel.clone().multiplyScalar(s),u=t===r-1?i+1:i;for(let e=0;e<u;e++){if(t>0&&e===0)continue;let r=e/i,s=tv(a.pos,c,o.pos,l,r);n.push(s.x,s.y,s.z)}}return n}function rv(e,t,n,r,i){let a=i*i,o=6*a-6*i,s=3*a-4*i+1,c=-6*a+6*i,l=3*a-2*i;return new G(o*e.x+s*t.x+c*n.x+l*r.x,o*e.y+s*t.y+c*n.y+l*r.y,o*e.z+s*t.z+c*n.z+l*r.z)}var iv=[.2369269,.4786287,.5688889,.4786287,.2369269],av=[.0469101,.2307653,.5,.7692347,.9530899];function ov(e,t,n,r,i=1){let a=0,o=i/2;for(let i=0;i<5;i++){let s=rv(e,t,n,r,o*(av[i]+1));a+=iv[i]*s.length()}return o*a}function sv(e){return!e||!e.period?null:(e.period/365.25)**(2/3)}function cv(e,t,n){let r=e.category===`largest`?48:e.category===`major`?32:24,i=new pu(e.radius,r,r),a=new mu({color:e.color||0xaaaaaa});i0(a),e.texture?y.loadTexture(e.texture,a,e.name,!0,e.category):e.name===`Moon`&&y.loadTexture(`/assets/textures/moon.jpg`,a,e.name,!0,e.category);let o=new J(i,a);if(o.castShadow=!0,o.receiveShadow=!0,o.userData.isMoon=!0,o.scale.setScalar(C.planetScale),e.axialTilt!==void 0&&!e.tidallyLocked){let t=e.axialTilt*Math.PI/180;o.rotation.z=t}let s=er(e.name);return s&&n&&(o.userData.s2Globe=new oe({planetId:s,parentMesh:o,bodyRadius:e.radius,renderer:n})),o}function lv(e,t){let n=t.radius*2.5,r=new cc;r.setPositions([0,-n,0,0,n,0]);let i=new oc({color:0xffffff,transparent:!0,opacity:.8,linewidth:3,resolution:_0}),a=new lc(r,i);a.visible=C.showAxes,a.raycast=()=>{},e.add(a),t.axisLine=a}function uv(e){let t=e.orbitLine,n=e.period||27.3,r=n*24*60*60*1e3,i=C.date.getTime()-.5*r,a=[],o=e.type===`jovian`&&e.moonIndex!==void 0||e.type===`real`&&e.body===`Moon`,s=[];if(o){for(let t=0;t<=8;t++){let n=t/8*r,a=new Date(i+n),o,c;if(e.type===`jovian`&&e.moonIndex!==void 0){let t=hc(a),n=[t.io,t.europa,t.ganymede,t.callisto][e.moonIndex];o=new G(n.x*50,n.z*50,-n.y*50),c=new G(n.vx*50,n.vz*50,-n.vy*50)}else{let e=gc(el.Moon,a),t=gc(el.Earth,a),n=e.x-t.x,r=e.y-t.y,i=e.z-t.z,s=e.vx-t.vx,l=e.vy-t.vy,u=e.vz-t.vz;o=new G(n*50,i*50,-r*50),c=new G(s*50,u*50,-l*50)}s.push({pos:o,vel:c,time:i+n})}a=nv(s,120)}else for(let t=0;t<=120;t++){let n=t/120*r,o=new Date(i+n),s,c,l;if(e.type===`jovian`&&e.moonIndex!==void 0){let t=hc(o),n=[t.io,t.europa,t.ganymede,t.callisto][e.moonIndex];s=n.x,c=n.y,l=n.z}else if(e.type===`real`&&e.body){let t=e.body in el?e.body:`Moon`,n=mc(el[t],o,!0);s=n.x,c=n.y,l=n.z}else return;a.push(s*50,l*50,-c*50)}let c=a.length/3;if(c>=8){let e=(c-1)*3,t=a[e]-a[0],n=a[e+1]-a[1],r=a[e+2]-a[2];if(t*t+n*n+r*r>1e-18){for(let e=0;e<c;e++){let i=e/(c-1),o=0;if(i<.25){let e=1-i/.25;o=.5*(e*e*e*(e*(e*6-15)+10))}else if(i>.75){let e=(i-.75)/.25;o=-.5*(e*e*e*(e*(e*6-15)+10))}if(o!==0){let i=e*3;a[i]+=t*o,a[i+1]+=n*o,a[i+2]+=r*o}}a[e]=a[0],a[e+1]=a[1],a[e+2]=a[2]}}t.geometry.setPositions(a),t.computeLineDistances(),t.userData.lastLocalPos=void 0;let l=[0],u=0;for(let e=3;e<a.length;e+=3){let t=a[e-3],n=a[e-2],r=a[e-1],i=a[e],o=a[e+1],s=a[e+2],c=i-t,d=o-n,f=s-r,p=Math.sqrt(c*c+d*d+f*f);u+=p,l.push(u)}if(t.material.uniforms.uTotalLength&&(t.material.uniforms.uTotalLength.value=u||1),!t.userData.connector){let e=new cc;e.setPositions([0,0,0,0,0,0]);let n=new oc({color:0xffffff,linewidth:2.5,resolution:_0,transparent:!0,opacity:1,blending:2,depthWrite:!1}),r=new lc(e,n);r.name=`Connector`,r.visible=!1,t.add(r),t.userData.connector=r}if(e.orbitStartMs=i,e.cumulativeDistances=l,e.totalOrbitalLength=u,e.orbitPoints=a,o&&s.length>1){let t=s.length-1,r=n/t,i=s.map(e=>({pos:e.pos,vel:e.vel.clone().multiplyScalar(r),time:e.time})),a=[];for(let e=0;e<t;e++){let t=ov(i[e].pos,i[e].vel,i[e+1].pos,i[e+1].vel,1);a.push(t)}e.hermiteControlPoints=i,e.segmentArcLengths=a}}function dv(e,t,n){let r=n-1,i=0,a=1/0;for(let n=0;n<r;n+=5){let r=n*3,o=e[r]-t.x,s=e[r+1]-t.y,c=e[r+2]-t.z,l=o*o+s*s+c*c;l<a&&(a=l,i=n)}let o=Math.max(0,i-5),s=Math.min(r-1,i+5);for(let n=o;n<=s;n++){let r=n*3,o=e[r]-t.x,s=e[r+1]-t.y,c=e[r+2]-t.z,l=o*o+s*s+c*c;l<a&&(a=l,i=n)}return i}var fv=new G,pv=new G,mv=new G,hv=new G,gv=new G,_v=new G,ey=new G,ty=new X;function ny(e,t){e.cumulativeDistances||uv(e);let n=e.orbitLine;if(!n||!n.visible||!t)return;let r=e.color||7842542;C.showPlanetColors?ty.set(r):ty.setHex(7842542),n.material.color.equals(ty)||n.material.color.copy(ty);let i=(e.period||27.3)*24*60*60*1e3,a=e;if((e.type===`jovian`&&e.moonIndex!==void 0||e.type===`real`&&e.body===`Moon`)&&a.hermiteControlPoints&&a.segmentArcLengths){let t=e.orbitStartMs??C.date.getTime(),n=(C.date.getTime()-t)/i;(n>.74||n<.26)&&uv(e)}let o=e.orbitPoints;if(!o||o.length===0)return;t.getWorldPosition(fv),pv.copy(fv),n.worldToLocal(pv);let s=n.userData.lastLocalPos;if(s&&s.distanceToSquared(pv)<1e-16)return;s?s.copy(pv):n.userData.lastLocalPos=pv.clone();let c=o.length/3,l=dv(o,pv,c),u=l-1<0?c-2:l-1,d=l+1>=c?1:l+1,f=l*3,p=u*3,m=d*3;mv.set(o[f],o[f+1],o[f+2]),hv.set(o[p],o[p+1],o[p+2]),gv.set(o[m],o[m+1],o[m+2]),_v.subVectors(gv,hv).normalize(),ey.subVectors(pv,mv);let h=ey.dot(_v),g=e.cumulativeDistances;if(g&&l>=0&&l<g.length){let r=n.material.uniforms.uTotalLength?.value||g[g.length-1]||1,i=g[l]+h;if(i<0&&(i+=r),i>r&&(i-=r),n.material.uniforms.uCenterDistance&&(n.material.uniforms.uCenterDistance.value=i),n.material.uniforms.uHeadClearance){let r=(e.radius||.005)*Math.max(t.scale.x,1e-5);n.material.uniforms.uHeadClearance.value=r*2.4}}let _=n.userData.connector;_&&_.visible&&(_.visible=!1),e.lastOrbitUpdate=C.date.getTime()}function ry(e,t){let n=[],r=(e.distance??0)*50;for(let e=0;e<=120;e++){let t=e/120*Math.PI*2;n.push(Math.cos(t)*r,0,Math.sin(t)*r)}let i=new cc;i.setPositions(n);let a=aa({color:7842542,opacity:.6,linewidth:1.5,resolution:_0}),o=new lc(i,a);o.computeLineDistances();let s=0;for(let e=3;e<n.length;e+=3){let t=n[e]-n[e-3],r=n[e+1]-n[e-2],i=n[e+2]-n[e-1];s+=Math.sqrt(t*t+r*r+i*i)}a.uniforms.uTotalLength.value=s||1,t.add(o),e.orbitLine=o,e.isSimpleScale=!0}function iy(e,t,n,r,i){let a=[];return e.moons&&e.moons.forEach(o=>{let s=cv(o,r,i);lv(s,o),t.add(s),e.name===`Earth`?s.layers.set(1):s.layers.set(0),o.type===`jovian`?function(e,t){let n=new cc,r=aa({color:7842542,opacity:.6,linewidth:2,resolution:_0}),i=new lc(n,r);t.add(i),e.orbitLine=i,ny(e)}(o,n):o.type===`simple`?ry(o,n):function(e,t){let n=new cc,r=aa({color:7842542,opacity:.6,linewidth:2,resolution:_0}),i=new lc(n,r);t.add(i),e.orbitLine=i,ny(e)}(o,n);let c=!1;(o.category===`largest`&&C.showLargestMoons||o.category===`major`&&C.showMajorMoons||o.category===`small`&&C.showSmallMoons)&&(c=!0),o.category||(c=!0),s.visible=c,o.orbitLine&&(o.orbitLine.visible=c),a.push({mesh:s,data:o})}),a}function ay(e,t,n=null){if(!e.moons)return;let r=C.planetScale*500,i=null,a=null;if(C.capMoonOrbits){i=e.data.radius*C.planetScale*1.1;let n=1/0,r=1/0,o=sv(e.data);if(o){t.forEach(t=>{if(t===e)return;let i=sv(t.data);if(!i)return;let a=i-o;if(a>0)a<n&&(n=a);else{let e=Math.abs(a);e<r&&(r=e)}});let i=Math.min(n,r);i!==1/0&&(a=i/2*50)}i&&a&&i>a&&(a=i)}let o=null,s=new Map,c=Date.UTC(2e3,0,1),l=[];e.moons.forEach(e=>{let t;if(e.data.type===`jovian`&&e.data.moonIndex!==void 0){o||=hc(C.date);let n=[o.io,o.europa,o.ganymede,o.callisto][e.data.moonIndex];t=Math.sqrt(n.x**2+n.y**2+n.z**2)*50*r}else if(e.data.type===`real`&&e.data.body){let n=e.data.body in el?e.data.body:`Moon`,i=mc(el[n],C.date,!0);s.set(e,i),t=Math.sqrt(i.x**2+i.y**2+i.z**2)*50*r}else t=(e.data.distance||0)*50*r;l.push(t)});let u=1,d=0;if(C.capMoonOrbits&&i&&a&&l.length>0){let e=Math.min(...l),t=Math.max(...l);if(t>a||e<i){let n=t-e,r=a-i;if(n>1e-4)u=r/n,d=i-e*u;else{let e=(i+a)/2;u=0,d=e}}}e.moons.forEach(t=>{let n,i,a;if(t.data.type===`jovian`&&t.data.moonIndex!==void 0&&o){let e=[o.io,o.europa,o.ganymede,o.callisto][t.data.moonIndex],s=Math.sqrt(e.x**2+e.y**2+e.z**2),c=(s*50*r*u+d)/(s*50);t.data.orbitLine&&t.data.orbitLine.scale.setScalar(c),n=e.x*50*c,a=-e.y*50*c,i=e.z*50*c}else if(t.data.type===`real`&&t.data.body){let e=s.get(t),o=Math.sqrt(e.x**2+e.y**2+e.z**2),c=(o*50*r*u+d)/(o*50);t.data.orbitLine&&t.data.orbitLine.scale.setScalar(c),n=e.x*50*c,a=-e.y*50*c,i=e.z*50*c}else{let o=t.data.distance||0,s=o*50*r*u+d,l=s/(o*50),f=s,p=h0(e.data.name,C.date),m=g0(t.data.name,C.date);if(p){t.data.orbitLine&&(t.data.orbitLine.scale.setScalar(l),t.data.orbitLine.quaternion.copy(p));let e;e=m===null?(C.date.getTime()-c)/864e5*2*Math.PI/t.data.period:m+Math.PI,pv.set(Math.cos(e)*f,0,-Math.sin(e)*f).applyQuaternion(p),n=pv.x,i=pv.y,a=pv.z}else{let e=(C.date.getTime()-c)/864e5*2*Math.PI/t.data.period;t.data.orbitLine&&t.data.orbitLine.scale.setScalar(l),n=Math.cos(e)*f,a=Math.sin(e)*f,i=0}}t.mesh.position.x=e.mesh.position.x+n,t.mesh.position.z=e.mesh.position.z+a,t.mesh.position.y=e.mesh.position.y+i;let l=m0(t.data.name,C.date);if(l)t.mesh.quaternion.copy(l);else if(t.data.tidallyLocked){let e=Math.atan2(n,a)+Math.PI;e+=-Math.PI/2,t.mesh.rotation.y=e}t.data.type!==`simple`&&t.data.orbitLine&&ny(t.data,t.mesh)})}var oy=`whiterabbit:hdr-changed`,sy=`whiterabbit_hdr_v1`,cy={enabled:!1,peakLuminance:3.2,bloomStrength:.45};function ly(e,t,n){return Math.max(t,Math.min(n,e))}function uy(e){if(typeof window<`u`)try{window.localStorage.setItem(sy,JSON.stringify(e))}catch{}}var $=function(){if(typeof window>`u`)return{...cy};try{let e=window.localStorage.getItem(sy);if(!e)return{...cy};let t=JSON.parse(e);return{enabled:typeof t.enabled==`boolean`?t.enabled:cy.enabled,peakLuminance:typeof t.peakLuminance==`number`&&Number.isFinite(t.peakLuminance)?ly(t.peakLuminance,1.5,6):cy.peakLuminance,bloomStrength:typeof t.bloomStrength==`number`&&Number.isFinite(t.bloomStrength)?ly(t.bloomStrength,0,1.5):cy.bloomStrength}}catch{return{...cy}}}(),dy=null,fy=!1,py={value:1};function my(){+!!$.enabled,py.value=$.enabled?dy?.extendedHdrActive??!1?ly(1.8+($.peakLuminance-1.5)*.28,1.8,2.95):ly(1.32+($.peakLuminance-1.5)*.08,1.32,1.68):1}my();function hy(){if(typeof window>`u`||typeof window.matchMedia!=`function`)return!1;try{return window.matchMedia(`(dynamic-range: high)`).matches}catch{return!1}}function gy(){if(!(fy||typeof window>`u`||typeof window.matchMedia!=`function`)){fy=!0;try{let e=window.matchMedia(`(dynamic-range: high)`);typeof e.addEventListener==`function`&&e.addEventListener(`change`,()=>{dy?.syncConfiguration(),_y()})}catch{}}}function _y(){typeof window<`u`&&window.dispatchEvent(new CustomEvent(oy,{detail:n2()}))}function e2(){return{...$}}function t2(){return $.enabled}function n2(){let e=hy(),t=dy?.browserSupportsFloatBackbuffer??!1,n=dy?.extendedHdrActive??!1,r=`Off`;return $.enabled&&(r=n?`Extended HDR (RGBA16F · ${$.peakLuminance.toFixed(1)}×)`:`HDR Bloom (SDR)`),{enabled:$.enabled,displaySupportsHdr:e,browserSupportsFloatBackbuffer:t,extendedHdrActive:n,peakLuminance:$.peakLuminance,bloomStrength:$.bloomStrength,modeLabel:r}}var r2=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`,i2=`
  precision highp float;
  uniform sampler2D tBg;
  uniform float uStarHdrPeak;
  varying vec2 vUv;

  vec3 srgbToLinear(vec3 c) {
    return pow(max(c, vec3(0.0)), vec3(2.2));
  }

  void main() {
    vec4 s = texture2D(tBg, vUv);
    vec3 lin = srgbToLinear(s.rgb);
    float luma = dot(lin, vec3(0.2126, 0.7152, 0.0722));
    // Lift bright star cores / spikes / bright cores into HDR without touching faint Milky Way dust
    float highlight = smoothstep(0.42, 0.96, luma);
    float boost = 1.0 + highlight * highlight * max(0.0, uStarHdrPeak - 1.0);
    gl_FragColor = vec4(lin * boost, 1.0);
  }
`,a2=`
  precision highp float;
  uniform sampler2D tSource;
  uniform vec2 uTexelSize;
  uniform float uThreshold;
  uniform float uSoftKnee;
  varying vec2 vUv;

  vec3 extractBright(vec3 c) {
    c = min(c, vec3(5.5)); // guard against NaN/Inf & single-pixel ocean specular fireflies
    float br = max(c.r, max(c.g, c.b));
    float knee = uThreshold * uSoftKnee + 1e-5;
    float soft = clamp(br - uThreshold + knee, 0.0, 2.0 * knee);
    soft = (soft * soft) / (4.0 * knee);
    float contrib = max(soft, br - uThreshold) / max(br, 1e-5);
    return c * contrib;
  }

  float karisWeight(vec3 c) {
    float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
    return 1.0 / (1.0 + luma);
  }

  void main() {
    vec2 h = uTexelSize * 0.5;
    vec3 a = extractBright(texture2D(tSource, vUv + vec2(-h.x, -h.y)).rgb);
    vec3 b = extractBright(texture2D(tSource, vUv + vec2( h.x, -h.y)).rgb);
    vec3 c = extractBright(texture2D(tSource, vUv + vec2(-h.x,  h.y)).rgb);
    vec3 d = extractBright(texture2D(tSource, vUv + vec2( h.x,  h.y)).rgb);

    float wa = karisWeight(a);
    float wb = karisWeight(b);
    float wc = karisWeight(c);
    float wd = karisWeight(d);
    vec3 sum = (a * wa + b * wb + c * wc + d * wd) / max(wa + wb + wc + wd, 1e-5);
    gl_FragColor = vec4(sum, 1.0);
  }
`,o2=`
  precision highp float;
  uniform sampler2D tSource;
  uniform vec2 uTexelSize;
  varying vec2 vUv;

  void main() {
    vec2 t = uTexelSize;
    vec3 c = texture2D(tSource, vUv).rgb * 4.0;
    c += texture2D(tSource, vUv + vec2(-t.x, -t.y)).rgb;
    c += texture2D(tSource, vUv + vec2( t.x, -t.y)).rgb;
    c += texture2D(tSource, vUv + vec2(-t.x,  t.y)).rgb;
    c += texture2D(tSource, vUv + vec2( t.x,  t.y)).rgb;
    c += texture2D(tSource, vUv + vec2(-t.x * 2.0, 0.0)).rgb * 0.5;
    c += texture2D(tSource, vUv + vec2( t.x * 2.0, 0.0)).rgb * 0.5;
    c += texture2D(tSource, vUv + vec2(0.0, -t.y * 2.0)).rgb * 0.5;
    c += texture2D(tSource, vUv + vec2(0.0,  t.y * 2.0)).rgb * 0.5;
    gl_FragColor = vec4(c * 0.1, 1.0);
  }
`,s2=`
  precision highp float;
  uniform sampler2D tSource;
  uniform vec2 uTexelSize;
  varying vec2 vUv;

  void main() {
    vec2 t = uTexelSize * 1.15;
    vec3 s = texture2D(tSource, vUv).rgb * 4.0;
    s += (texture2D(tSource, vUv + vec2(-t.x, 0.0)).rgb +
          texture2D(tSource, vUv + vec2( t.x, 0.0)).rgb +
          texture2D(tSource, vUv + vec2(0.0, -t.y)).rgb +
          texture2D(tSource, vUv + vec2(0.0,  t.y)).rgb) * 2.0;
    s += texture2D(tSource, vUv + vec2(-t.x, -t.y)).rgb +
         texture2D(tSource, vUv + vec2( t.x, -t.y)).rgb +
         texture2D(tSource, vUv + vec2(-t.x,  t.y)).rgb +
         texture2D(tSource, vUv + vec2( t.x,  t.y)).rgb;
    gl_FragColor = vec4(s / 16.0, 1.0);
  }
`,c2=`
  precision highp float;
  uniform sampler2D tScene;
  uniform sampler2D tBloom;
  uniform float uExposure;
  uniform float uBloomStrength;
  uniform float uPeakLuminance;
  uniform float uExtendedHdr;
  varying vec2 vUv;

  // Exact Three.js ACESFilmicToneMapping (Stephen Hill RRT + ODT fit) so SDR-HDR colors match 1:1
  vec3 rrtAndOdtFit(vec3 v) {
    vec3 a = v * (v + 0.0245786) - 0.000090537;
    vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081;
    return a / b;
  }

  vec3 acesFilmic(vec3 color) {
    const mat3 ACESInputMat = mat3(
      vec3(0.59719, 0.07600, 0.02840),
      vec3(0.35458, 0.90834, 0.13383),
      vec3(0.04823, 0.01566, 0.83777)
    );
    const mat3 ACESOutputMat = mat3(
      vec3( 1.60475, -0.10208, -0.00327),
      vec3(-0.53108,  1.10813, -0.07276),
      vec3(-0.07367, -0.00605,  1.07602)
    );
    color = color / 0.6;
    color = ACESInputMat * color;
    color = rrtAndOdtFit(color);
    color = ACESOutputMat * color;
    return clamp(color, 0.0, 1.0);
  }

  vec3 linearToSrgb(vec3 c) {
    vec3 lo = c * 12.92;
    vec3 hi = 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055;
    return mix(lo, hi, step(vec3(0.0031308), c));
  }

  void main() {
    vec3 sceneCol = max(texture2D(tScene, vUv).rgb, vec3(0.0));
    vec3 bloomCol = uBloomStrength > 0.001 ? max(texture2D(tBloom, vUv).rgb, vec3(0.0)) : vec3(0.0);
    vec3 hdr = (sceneCol + bloomCol * uBloomStrength) * uExposure;

    if (uExtendedHdr > 0.5) {
      // Luminance/hue-preserving soft shoulder into [0 .. uPeakLuminance] linear extended sRGB
      float peak = max(1.25, uPeakLuminance);
      float knee = 0.85;
      float luma = dot(hdr, vec3(0.2126, 0.7152, 0.0722));
      if (luma > knee) {
        float over = luma - knee;
        float head = peak - knee;
        float mapped = knee + head * (over / (over + head));
        hdr *= (mapped / max(luma, 1e-5));
      }
      // Gentle desaturation only at extreme solar peak to avoid harsh gamut clipping
      float finalLuma = dot(hdr, vec3(0.2126, 0.7152, 0.0722));
      float desat = smoothstep(peak * 0.65, peak * 1.05, finalLuma) * 0.25;
      hdr = mix(hdr, vec3(finalLuma), desat);
      gl_FragColor = vec4(max(hdr, vec3(0.0)), 1.0);
    } else {
      // Filmic SDR output with selective HDR bloom & clean highlight rolloff
      vec3 mapped = acesFilmic(hdr);
      gl_FragColor = vec4(linearToSrgb(mapped), 1.0);
    }
  }
`,l2=class{renderer;quadScene;quadCamera;quadMesh;bgLinearMat;bloomExtractMat;bloomDownMat;bloomUpMat;outputMat;bgTarget=null;sceneTarget=null;bloomMips=[];allocatedW=0;allocatedH=0;allocatedSamples=0;backbufferIsFloat=!1;browserSupportsFloatBackbuffer=!1;extendedHdrActive=!1;constructor(e){this.renderer=e,dy=this,gy(),this.browserSupportsFloatBackbuffer=this.probeFloatBackbufferSupport();let t=new ld;t.setAttribute(`position`,new il([-1,-1,0,3,-1,0,-1,3,0],3)),t.setAttribute(`uv`,new il([0,0,2,0,0,2],2)),this.bgLinearMat=new Y({vertexShader:r2,fragmentShader:i2,uniforms:{tBg:{value:null},uStarHdrPeak:{value:2.2}},depthTest:!1,depthWrite:!1}),this.bloomExtractMat=new Y({vertexShader:r2,fragmentShader:a2,uniforms:{tSource:{value:null},uTexelSize:{value:new _u(1/512,1/512)},uThreshold:{value:1.15},uSoftKnee:{value:.35}},depthTest:!1,depthWrite:!1}),this.bloomDownMat=new Y({vertexShader:r2,fragmentShader:o2,uniforms:{tSource:{value:null},uTexelSize:{value:new _u(1/256,1/256)}},depthTest:!1,depthWrite:!1}),this.bloomUpMat=new Y({vertexShader:r2,fragmentShader:s2,uniforms:{tSource:{value:null},uTexelSize:{value:new _u(1/256,1/256)}},depthTest:!1,depthWrite:!1,blending:2,transparent:!0}),this.outputMat=new Y({vertexShader:r2,fragmentShader:c2,uniforms:{tScene:{value:null},tBloom:{value:null},uExposure:{value:1},uBloomStrength:{value:.45},uPeakLuminance:{value:3.2},uExtendedHdr:{value:0}},depthTest:!1,depthWrite:!1}),this.quadCamera=new md(-1,1,1,-1,0,1),this.quadMesh=new J(t,this.outputMat),this.quadMesh.frustumCulled=!1,this.quadScene=new lu,this.quadScene.add(this.quadMesh),typeof window<`u`&&window.addEventListener(E,()=>this.syncConfiguration()),this.renderer.domElement?.addEventListener(`webglcontextrestored`,()=>{this.disposeTargets(),this.onResize()}),this.syncConfiguration()}probeFloatBackbufferSupport(){try{let e=typeof this.renderer.getContext==`function`?this.renderer.getContext():null;return!e||!this.renderer.capabilities?.isWebGL2?!1:!!(e.getExtension(`EXT_color_buffer_half_float`)||e.getExtension(`EXT_color_buffer_float`))&&typeof e.drawingBufferStorage==`function`&&`drawingBufferColorSpace`in e}catch{return!1}}syncConfiguration(){let e=$.enabled,t=typeof this.renderer.getContext==`function`?this.renderer.getContext():null,n=this.renderer.domElement??null;if(!e){if(this.disposeTargets(),this.extendedHdrActive=!1,this.backbufferIsFloat&&t&&n){try{n.configureHighDynamicRange?.({mode:`standard`}),`drawingBufferColorSpace`in t&&(t.drawingBufferColorSpace=`srgb`),typeof t.drawingBufferStorage==`function`&&t.drawingBufferStorage(t.RGBA8,t.drawingBufferWidth||n.width,t.drawingBufferHeight||n.height)}catch{}this.backbufferIsFloat=!1}return}let r=hy(),i=!1;if(r&&this.browserSupportsFloatBackbuffer&&t&&n){let e=t.drawingBufferWidth||n.width,r=t.drawingBufferHeight||n.height;if(e>0&&r>0)try{for(;t.getError()!==t.NO_ERROR;);t.drawingBufferStorage?.(t.RGBA16F,e,r),t.getError()===t.NO_ERROR&&(t.drawingBufferColorSpace=`srgb-linear`,n.configureHighDynamicRange?.({mode:`extended`}),t.getError()===t.NO_ERROR&&t.drawingBufferColorSpace===`srgb-linear`&&(i=!0,this.backbufferIsFloat=!0))}catch{i=!1}}if(!i&&this.backbufferIsFloat&&t&&n){try{n.configureHighDynamicRange?.({mode:`standard`}),`drawingBufferColorSpace`in t&&(t.drawingBufferColorSpace=`srgb`),t.drawingBufferStorage?.(t.RGBA8,t.drawingBufferWidth||n.width,t.drawingBufferHeight||n.height)}catch{}this.backbufferIsFloat=!1}this.extendedHdrActive=i,my()}onResize(){$.enabled&&(this.syncConfiguration(),this.ensureTargets())}ensureTargets(){let e=new _u;this.renderer.getDrawingBufferSize(e);let t=Math.max(1,Math.floor(e.x)),n=Math.max(1,Math.floor(e.y)),r=mt(),i=this.renderer.capabilities.isWebGL2?Math.min(4,this.renderer.capabilities.maxSamples||0):0,a=r===`performance`?0:i;if(this.sceneTarget&&this.bgTarget&&this.allocatedW===t&&this.allocatedH===n&&this.allocatedSamples===a)return!0;this.disposeTargets();let o=this.renderer.capabilities.isWebGL2?ll:sl;this.bgTarget=new ul(t,n,{type:o,format:gd,minFilter:uu,magFilter:uu,depthBuffer:!1,stencilBuffer:!1,samples:0}),this.sceneTarget=new ul(t,n,{type:o,format:gd,minFilter:uu,magFilter:uu,depthBuffer:!0,stencilBuffer:!1,samples:a}),this.bloomMips=[];let s=Math.max(2,t>>1),c=Math.max(2,n>>1);for(let e=0;e<4;e++)this.bloomMips.push(new ul(s,c,{type:o,format:gd,minFilter:uu,magFilter:uu,depthBuffer:!1,stencilBuffer:!1,samples:0})),s=Math.max(2,s>>1),c=Math.max(2,c>>1);return this.allocatedW=t,this.allocatedH=n,this.allocatedSamples=a,!0}renderQuad(e,t,n){this.quadMesh.material=e,this.renderer.setRenderTarget(t),n&&this.renderer.clear(),this.renderer.render(this.quadScene,this.quadCamera)}render(e){if(!this.ensureTargets()||!this.bgTarget||!this.sceneTarget)return;let t=this.renderer.autoClear;this.renderer.autoClear=!1,this.renderer.setRenderTarget(this.bgTarget),this.renderer.clear(),e.renderBackground(),this.bgLinearMat.uniforms.tBg.value=this.bgTarget.texture,this.bgLinearMat.uniforms.uStarHdrPeak.value=ly(1.6+($.peakLuminance-1.5)*.42,1.6,3.5),this.renderQuad(this.bgLinearMat,this.sceneTarget,!0),this.renderer.setRenderTarget(this.sceneTarget),this.renderer.clearDepth(),e.renderWorld(),e.renderForeground();let n=$.bloomStrength;if(n>.005&&this.bloomMips.length>=4){this.bloomExtractMat.uniforms.tSource.value=this.sceneTarget.texture,this.bloomExtractMat.uniforms.uTexelSize.value.set(1/this.allocatedW,1/this.allocatedH),this.renderQuad(this.bloomExtractMat,this.bloomMips[0],!0);for(let e=1;e<this.bloomMips.length;e++){let t=this.bloomMips[e-1],n=this.bloomMips[e];this.bloomDownMat.uniforms.tSource.value=t.texture,this.bloomDownMat.uniforms.uTexelSize.value.set(1/t.width,1/t.height),this.renderQuad(this.bloomDownMat,n,!0)}for(let e=this.bloomMips.length-1;e>0;e--){let t=this.bloomMips[e],n=this.bloomMips[e-1];this.bloomUpMat.uniforms.tSource.value=t.texture,this.bloomUpMat.uniforms.uTexelSize.value.set(1/t.width,1/t.height),this.renderQuad(this.bloomUpMat,n,!1)}}this.outputMat.uniforms.tScene.value=this.sceneTarget.texture,this.outputMat.uniforms.tBloom.value=this.bloomMips[0].texture,this.outputMat.uniforms.uExposure.value=this.renderer.toneMappingExposure,this.outputMat.uniforms.uBloomStrength.value=n,this.outputMat.uniforms.uPeakLuminance.value=$.peakLuminance,this.outputMat.uniforms.uExtendedHdr.value=+!!this.extendedHdrActive,this.renderQuad(this.outputMat,null,!0),this.renderer.autoClear=t}disposeTargets(){this.bgTarget?.dispose(),this.bgTarget=null,this.sceneTarget?.dispose(),this.sceneTarget=null;for(let e of this.bloomMips)e.dispose();this.bloomMips=[],this.allocatedW=0,this.allocatedH=0,this.allocatedSamples=0}};function u2(){return{hash:`8b80bf1`,builtAt:`2026-12-21T22:16:36.543Z`}}var d2=10,f2=[],p2=!1;function m2(e){let t=String(e||`Unknown error`).slice(0,220);f2.push({time:new Date().toISOString().slice(11,19),message:t}),f2.length>d2&&f2.shift()}function h2(){p2||typeof window>`u`||(p2=!0,window.addEventListener(`error`,e=>{m2(e.message||(e.error instanceof Error?e.error.message:`Script error`))}),window.addEventListener(`unhandledrejection`,e=>{let t=e.reason;m2(t instanceof Error?t.message:typeof t==`string`?t:`Unhandled promise rejection`)}))}function g2(){return f2.slice(-10)}var _2=null;function e4(e){_2=e}function t4(){return _2?_2.getSnapshot():null}function n4(e){_2?.setProfilingActive(e)}var r4=new class{audio;tracks;currentTrackIndex;isPlaying;initialized;playHistory;constructor(){this.audio=new Audio,this.tracks=[],this.currentTrackIndex=-1,this.isPlaying=!1,this.initialized=!1,this.playHistory=[],this.audio.addEventListener(`ended`,()=>this.handleTrackEnded())}async init(){if(!this.initialized)try{let e=await fetch(`assets/music/tracks.json`);this.tracks=await e.json(),this.initialized=!0,L.log(`Music system initialized with tracks:`,this.tracks),C.music.playlist.length===0&&(C.music.playlist=this.tracks.map(e=>e.id)),L.log(`Music ready. Click play button to start.`)}catch(e){L.error(`Failed to initialize music system:`,e)}}setEnabled(e){C.music.enabled=e,e?this.audio.paused&&(this.audio.src?(this.audio.play().catch(e=>L.warn(`Audio play failed:`,e)),this.isPlaying=!0):this.playNext()):(this.audio.pause(),this.isPlaying=!1)}setPlaylist(e){C.music.playlist=e,C.music.enabled&&!this.isPlaying&&e.length>0&&this.playNext()}setVolume(e){this.audio.volume=e,C.music.volume=e,e>0&&!C.music.enabled?this.setEnabled(!0):e===0&&C.music.enabled&&this.setEnabled(!1)}playNext(){if(!C.music.enabled||C.music.playlist.length===0){this.audio.pause(),this.isPlaying=!1;return}let e=this.tracks.filter(e=>C.music.playlist.includes(e.id));if(e.length===0)return;let t;if(C.music.shuffle)t=e[Math.floor(Math.random()*e.length)];else{let n=this.tracks[this.currentTrackIndex]?.id;t=e[(e.findIndex(e=>e.id===n)+1)%e.length]}if(this.currentTrackIndex!==-1){let e=this.tracks[this.currentTrackIndex];e&&(this.playHistory.push(e.id),this.playHistory.length>50&&this.playHistory.shift())}this.currentTrackIndex=this.tracks.findIndex(e=>e.id===t.id),this.currentTrackIndex!==-1&&this.loadAndPlay(this.tracks[this.currentTrackIndex],!0)}playPrevious(){if(this.playHistory.length>0){let e=this.playHistory.pop(),t=this.tracks.findIndex(t=>t.id===e);if(t!==-1){this.currentTrackIndex=t;let e=this.tracks[this.currentTrackIndex];this.loadAndPlay(e,!0);return}}L.log(`No previous track in history`)}loadAndPlay(e,t=!1){this.audio.src=`assets/music/ogg/${encodeURIComponent(e.filename)}.ogg`,this.audio.volume=C.music.volume,C.music.currentTrackName=e.title.replace(/ \[(Lyrics|Instrumental)\]/g,``),L.log(`Now playing: ${e.title}`),this.audio.play().then(()=>{this.isPlaying=!0}).catch(e=>{L.warn(`Playback failed (likely autoplay blocked):`,e),this.isPlaying=!1})}handleTrackEnded(){this.playNext()}},i4=new _u(typeof window<`u`?window.innerWidth:1280,typeof window<`u`?window.innerHeight:720);function a4(e,t){i4.set(e,t)}function o4(e,t,n,r,i){let a=i*i,o=a*i,s=2*o-3*a+1,c=o-2*a+i,l=-2*o+3*a,u=o-a;return new G(s*e.x+c*t.x+l*n.x+u*r.x,s*e.y+c*t.y+l*n.y+u*r.y,s*e.z+c*t.z+l*n.z+u*r.z)}function s4(e,t,n,r,i){let a=i*i,o=6*a-6*i,s=3*a-4*i+1,c=-6*a+6*i,l=3*a-2*i;return new G(o*e.x+s*t.x+c*n.x+l*r.x,o*e.y+s*t.y+c*n.y+l*r.y,o*e.z+s*t.z+c*n.z+l*r.z)}var c4=[.2369269,.4786287,.5688889,.4786287,.2369269],l4=[.0469101,.2307653,.5,.7692347,.9530899];function u4(e,t,n,r,i=1){let a=0,o=i/2;for(let i=0;i<5;i++){let s=s4(e,t,n,r,o*(l4[i]+1));a+=c4[i]*s.length()}return o*a}function d4(e,t){let n=[],r=e.length-1,i=Math.ceil(t/r);for(let t=0;t<r;t++){let a=e[t],o=e[t+1],s=(o.time-a.time)/864e5,c=a.vel.clone().multiplyScalar(s),l=o.vel.clone().multiplyScalar(s),u=t===r-1?i+1:i;for(let e=0;e<u;e++){if(t>0&&e===0)continue;let r=e/i,s=o4(a.pos,c,o.pos,l,r);n.push(s.x,s.y,s.z)}}return n}function f4(e,t){if(!e.body&&!e.elements)return null;let n=[],r=new Date(C.date),i=e.period||365,a=i*24*60*60*1e3,o=[];for(let t=0;t<=24;t++){let n=t/24*a,i=new Date(r.getTime()+n),s,c;if(e.body){let t=e.body,n=gc(el[t],i);s=new G(n.x*50,n.z*50,-n.y*50),c=new G(n.vx*50,n.vz*50,-n.vy*50)}else if(e.elements){let t=oo(e.elements,i);s=new G(t.x*50,t.z*50,-t.y*50);let n=6e4,r=new Date(i.getTime()+n),a=oo(e.elements,r),o=n/864e5;c=new G((a.x-t.x)/o*50,(a.z-t.z)/o*50,-(a.y-t.y)/o*50)}else continue;o.push({pos:s,vel:c,time:r.getTime()+n})}o.length>1&&(n=d4(o,720));let s=new cc;s.setPositions(n);let c=C.showPlanetColors,l=C.showDwarfPlanetColors,u=e.type===`dwarf`,d=e.name===`Tesla Roadster`,f=(u?l:c)||d,p=f&&e.color||4491519,m=aa({color:p,opacity:f?.9:.6,linewidth:2.5,resolution:i4}),h=new lc(s,m);h.name=`${e.name}_Orbit`,h.computeLineDistances();let g=[0],_=0;for(let e=3;e<n.length;e+=3){let t=n[e-3],r=n[e-2],i=n[e-1],a=n[e],o=n[e+1],s=n[e+2],c=a-t,l=o-r,u=s-i,d=Math.sqrt(c*c+l*l+u*u);_+=d,g.push(_)}m.uniforms.uTotalLength.value=_||1,e.visible===!1&&(h.visible=!1),h.userData.planetData=e,h.userData.periodDays=i,h.userData.orbitStartMs=r.getTime(),h.userData.cumulativeDistances=g,h.userData.totalLength=_,h.userData.points=n;let v=[],y=[];for(let t=0;t<=24;t++){let n=t/24*a,o=new Date(r.getTime()+n),s,c;if(e.body){let t=e.body,n=gc(el[t],o);s=new G(n.x*50,n.z*50,-n.y*50),c=new G(n.vx*50,n.vz*50,-n.vy*50)}else if(e.elements){let t=oo(e.elements,o);s=new G(t.x*50,t.z*50,-t.y*50);let n=6e4,r=new Date(o.getTime()+n),i=oo(e.elements,r),a=n/864e5;c=new G((i.x-t.x)/a*50,(i.z-t.z)/a*50,-(i.y-t.y)/a*50)}else continue;let l=i/24,u=c.clone().multiplyScalar(l);v.push({pos:s,vel:u,time:r.getTime()+n})}for(let e=0;e<24;e++){let t=u4(v[e].pos,v[e].vel,v[e+1].pos,v[e+1].vel,1);y.push(t)}h.userData.hermiteControlPoints=v,h.userData.segmentArcLengths=y;let b=new cc;b.setPositions([0,0,0,0,0,0]);let x=new oc({color:0xffffff,linewidth:2.5,resolution:i4,transparent:!0,opacity:1,blending:2,depthWrite:!1}),S=new lc(b,x);return S.name=`Connector`,S.visible=!1,h.add(S),h.userData.connector=S,t.add(h),h}function p4(e,t,n){let r=0,i=1/0,a=Math.max(1,Math.floor(n/30));for(let o=0;o<n;o+=a){let n=o*3,a=e[n]-t.x,s=e[n+1]-t.y,c=e[n+2]-t.z,l=a*a+s*s+c*c;l<i&&(i=l,r=o)}let o=Math.max(0,r-a),s=Math.min(n-1,r+a);for(let n=o;n<=s;n++){let a=n*3,o=e[a]-t.x,s=e[a+1]-t.y,c=e[a+2]-t.z,l=o*o+s*s+c*c;l<i&&(i=l,r=n)}return r}var m4=new G,h4=new G,g4=new G,_4=new G,e3=new G,t3=new G,n3=new G,r3=new X;function i3(e,t){if(e.visible)for(let n=0;n<e.children.length;n++){let r=e.children[n],i=r.userData.planetData;if(!i||!r.userData.cumulativeDistances||(i.name===`Tesla Roadster`&&(r.visible=C.showMissions.teslaRoadster),!r.visible))continue;let a=r.userData.points;if(!a)continue;let o=r.userData.cumulativeDistances,s=r.userData.planetRef;if(!s){if(!(s=t.find(e=>e.data.name===i.name)))continue;r.userData.planetRef=s}let c=r.material;if(c.uniforms?.uHeadClearance){let e=(s.data.radius||.01)*Math.max(s.mesh.scale.x,1e-5),t=!!s.data.rings;c.uniforms.uHeadClearance.value=e*(t?3.2:2.4)}let l=i.type===`dwarf`,u=i.name===`Tesla Roadster`;(l?C.showDwarfPlanetColors:C.showPlanetColors)||u?r3.set(i.color):r3.setHex(4491519),c.color.equals(r3)||c.color.copy(r3),s.mesh.getWorldPosition(m4),h4.copy(m4),r.worldToLocal(h4);let d=r.userData.lastLocalPos;if(d&&d.distanceToSquared(h4)<1e-16)continue;d?d.copy(h4):r.userData.lastLocalPos=h4.clone();let f=a.length/3,p=p4(a,h4,f),m=p*3;g4.set(a[m],a[m+1],a[m+2]);let h=p-1<0?f-2:p-1,g=p+1>=f?1:p+1,_=h*3,v=g*3;_4.set(a[_],a[_+1],a[_+2]),e3.set(a[v],a[v+1],a[v+2]),t3.subVectors(e3,_4).normalize(),n3.subVectors(h4,g4);let y=n3.dot(t3),b=r.userData.totalLength||o[o.length-1]||1,x=o[p]+y;x<0&&(x+=b),x>b&&(x-=b),c.uniforms?.uCenterDistance&&(c.uniforms.uCenterDistance.value=x);let S=r.userData.connector;S&&S.visible&&(S.visible=!1)}}function a3(){let e=new K,t={value:0},n=(e,n,r,i)=>new Y({uniforms:{uTime:t,uInnerColor:{value:e},uOuterColor:{value:n},uIntensity:{value:r},uSpeed:{value:i}},vertexShader:`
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
      `,transparent:!0,depthWrite:!1,blending:2,side:2}),r=new ou(.46,2.75,28,12,!0);r.rotateX(-Math.PI/2),r.translate(0,.02,-3.22);let i=new J(r,n(new X(5957887),new X(743679),.95,34));e.add(i);let a=new ou(.27,1.85,24,10,!0);a.rotateX(-Math.PI/2),a.translate(0,.02,-2.78);let o=new J(a,n(new X(0xffffff),new X(5171455),1.35,46));e.add(o);let s=new _l(2668799,6,6,1.6);return s.position.set(0,.02,-2.35),e.add(s),{group:e,uniformTime:t}}function o3(e){let t=new lu,n=new ru(38,window.innerWidth/Math.max(1,window.innerHeight),.1,120);n.position.set(0,0,13.5),n.lookAt(0,0,0);let r=new tu(0xfffaf0,3.1);r.position.set(6,7,10),t.add(r);let i=new tu(7391487,1.6);i.position.set(-7,5,-8),t.add(i);let a=new dl(0xd8ecff,1582653,1.05);t.add(a);let o=new K;o.visible=!1,t.add(o);let{group:s,uniformTime:c}=a3(),l=!1,u,d=()=>{let e=Math.tan(q.degToRad(n.fov*.5)),t=n.aspect,r=t=>Math.max(.5,n.position.z-t)*e,i=e=>r(e)*t,a=-13.5,o=-2.2,s=5.4,c=8.4;u=new du([new G(i(a)+6,r(a)*.78+3,a),new G(i(o)*.44,r(o)*.44,o),new G(-.3,-.05,3.2),new G(-i(s)*.72,-r(s)*.62,s),new G(-(i(c)+7.5),-(r(c)*.85+4),c)])};d();let f=new G,p=new G,m=new G(0,1,0),h=new hl,g=new G(0,0,1),_=typeof window<`u`?window.location.hash.trim().toLowerCase():``,v=_===`#farah`||_.startsWith(`#farah&`)||_.startsWith(`#farah/`)||_.startsWith(`#tour=`)||_.startsWith(`#s=`),y={active:!v,phase:v?`idle`:`delay`,startTime:performance.now()/1e3},b={initialDelay:1.8,flyDuration:4.8},x=e=>{let t=e<.5?2*e*e*(1.2-.4*e):1-(-2*e+2)**3*.5,n=Math.max(0,Math.min(.999,t));u.getPoint(n,f),u.getPoint(Math.min(1,n+.015),p),o.position.copy(f),o.up.copy(m),o.lookAt(p);let r=Math.sin(e*Math.PI)*.34-.1;h.setFromAxisAngle(g,r),o.quaternion.multiply(h)},S=e=>{d(),x(0),l?(y.active=!0,y.phase=e>0?`delay`:`fly`,y.startTime=performance.now()/1e3,o.visible=e<=0):(y.active=!0,y.phase=`delay`,y.startTime=performance.now()/1e3,o.visible=!1)},C=new uc,w=new sc;return w.setDecoderPath(`/draco/`),C.setDRACOLoader(w),C.load(`./assets/models/alice_spaceship.glb`,e=>{w.dispose();let t=e.scene;t.traverse(e=>{let t=e;if(!t.isMesh||!t.material)return;let n=Array.isArray(t.material)?t.material:[t.material];for(let e of n){let t=e;e.name===`ALICE_CanopyGlass`?(t.transparent=!0,t.opacity=.22,t.depthWrite=!1,t.roughness=.04,t.metalness=.15,t.side=0):e.name===`ALICE_GlowIon`?(t.emissive=new X(2275583),t.emissiveIntensity=2.4):e.name===`ALICE_GlowCore`&&(t.emissive=new X(0xb8f6ff),t.emissiveIntensity=3.2)}}),t.scale.setScalar(.88),o.add(t),s.scale.setScalar(.88),o.add(s),x(0),l=!0,y.active&&(y.startTime=performance.now()/1e3)},void 0,e=>{w.dispose(),L.error(`Failed to load 3D ALICE spaceship:`,e),y.active=!1,y.phase=`idle`}),window.addEventListener(`replay-alice-flyby`,()=>{S(0)}),window.addEventListener(`resize`,function(){n.aspect=window.innerWidth/Math.max(1,window.innerHeight),n.updateProjectionMatrix(),d()}),{update:e=>{if(!y.active||!l)return;let t=performance.now()/1e3,n=t-y.startTime;if(y.phase===`delay`)n>=b.initialDelay&&(y.phase=`fly`,y.startTime=t,x(0),o.visible=!0);else if(y.phase===`fly`){let t=Math.min(n/b.flyDuration,1);x(t),c.value+=Math.min(e??.016,.05);let r=.94+.09*Math.sin(c.value*28);s.scale.set(.88,.88,.88*r),t>=1&&(y.active=!1,y.phase=`idle`,o.visible=!1)}},render:()=>{y.active&&o.visible&&(e.autoClear=!1,e.clearDepth(),e.render(t,n))}}}var s3=B*500;function c3(e,t){let n=q.degToRad(e),r=q.degToRad(t),i=Math.cos(r),a=i*Math.cos(n),o=i*Math.sin(n);return[a,Math.sin(r),-o]}function l3(e){let t=document.createElement(`canvas`);t.width=64,t.height=64;let n=t.getContext(`2d`);if(n.clearRect(0,0,64,64),e===`galaxy`){let e=n.createRadialGradient(32,32,0,32,32,24);e.addColorStop(0,`rgba(130, 225, 255, 0.55)`),e.addColorStop(.5,`rgba(90, 185, 255, 0.16)`),e.addColorStop(1,`rgba(0, 0, 0, 0)`),n.fillStyle=e,n.fillRect(0,0,64,64),n.save(),n.translate(32,32),n.rotate(-.45),n.strokeStyle=`rgba(155, 232, 255, 0.9)`,n.lineWidth=2,n.beginPath(),n.ellipse(0,0,17,9,0,0,Math.PI*2),n.stroke(),n.restore()}else if(e===`nebula`){let e=n.createRadialGradient(32,32,0,32,32,26);e.addColorStop(0,`rgba(255, 130, 195, 0.55)`),e.addColorStop(.5,`rgba(220, 90, 170, 0.18)`),e.addColorStop(1,`rgba(0, 0, 0, 0)`),n.fillStyle=e,n.fillRect(0,0,64,64),n.strokeStyle=`rgba(255, 160, 210, 0.9)`,n.lineWidth=2,n.beginPath(),n.moveTo(32,18),n.lineTo(46,32),n.lineTo(32,46),n.lineTo(18,32),n.closePath(),n.stroke()}else if(e===`core`){let e=n.createRadialGradient(32,32,0,32,32,28);e.addColorStop(0,`rgba(255, 220, 130, 0.75)`),e.addColorStop(.45,`rgba(255, 170, 75, 0.25)`),e.addColorStop(1,`rgba(0, 0, 0, 0)`),n.fillStyle=e,n.fillRect(0,0,64,64),n.strokeStyle=`rgba(255, 225, 145, 0.95)`,n.lineWidth=2,n.beginPath(),n.arc(32,32,12,0,Math.PI*2),n.moveTo(12,32),n.lineTo(24,32),n.moveTo(40,32),n.lineTo(52,32),n.moveTo(32,12),n.lineTo(32,24),n.moveTo(32,40),n.lineTo(32,52),n.stroke()}else{let e=n.createRadialGradient(32,32,0,32,32,24);e.addColorStop(0,`rgba(255, 215, 125, 0.5)`),e.addColorStop(.55,`rgba(240, 185, 90, 0.14)`),e.addColorStop(1,`rgba(0, 0, 0, 0)`),n.fillStyle=e,n.fillRect(0,0,64,64),n.strokeStyle=`rgba(255, 220, 135, 0.9)`,n.lineWidth=2,n.setLineDash([4,3]),n.beginPath(),n.arc(32,32,13,0,Math.PI*2),n.stroke()}let r=new cu(t);return r.needsUpdate=!0,r}async function u3(e){let t=new K;t.name=`DeepSkyObjectsGroup`,t.renderOrder=-2,t.visible=C.showDeepSky,e.add(t);let n=[];t.userData={dsoData:n};try{let e=await fetch(`/assets/deep_sky_objects.json`);if(!e.ok)throw Error(`HTTP ${e.status}`);let r=await e.json(),i={galaxy:[],nebula:[],cluster:[],core:[]};for(let e of r){let[t,r,a]=c3(e.ra,e.dec);e.dirX=t,e.dirY=r,e.dirZ=a,n.push(e),(i[e.category]||i.cluster).push(e)}for(let[e,n]of Object.entries(i)){if(n.length===0)continue;let r=new Float32Array(n.length*3);for(let e=0;e<n.length;e++){let t=n[e];r[e*3]=(t.dirX??0)*s3,r[e*3+1]=(t.dirY??0)*s3,r[e*3+2]=(t.dirZ??0)*s3}let i=new ld;i.setAttribute(`position`,new il(r,3));let a=new al({size:e===`core`?28:20,sizeAttenuation:!1,map:l3(e),transparent:!0,opacity:.85,depthWrite:!1,blending:2}),o=new ed(i,a);o.name=`DSO_${e}`,o.frustumCulled=!1,t.add(o)}L.log(`Loaded ${n.length} Deep-Sky Objects (Messier 110 + Galactic landmarks)`)}catch(e){L.warn(`Failed to load Deep-Sky Objects:`,e)}return{group:t,data:n}}var d3=`whiterabbit:cosmic-search-updated`,f3=null;function p3(){return f3}function m3(){typeof window<`u`&&window.dispatchEvent(new CustomEvent(d3))}function h3(e,t){let n=e.toLowerCase();return n===t?100:n.startsWith(t)?70:n.includes(t)?40:0}function g3(e,t,n,r){if(!t)return 10;if(!e)return 0;let i=h3(e,t);if(!r||i===100)return i;let a=n(e);return!a||a===e?i:Math.max(i,h3(a,t))}function _3(e,t){let n=e.clone().project(t);return n.z<-1||n.z>1?null:{x:(n.x*.5+.5)*window.innerWidth,y:(-(n.y*.5)+.5)*window.innerHeight,z:n.z}}function e6(e,t,n,r,i,a){let o=(n-i)*(n-i)+(r-a)*(r-a);if(o===0)return(e-n)*(e-n)+(t-r)*(t-r);let s=((e-n)*(i-n)+(t-r)*(a-r))/o;s=Math.max(0,Math.min(1,s));let c=n+s*(i-n),l=r+s*(a-r);return(e-c)*(e-c)+(t-l)*(t-l)}function t6(e,t,n,r,i,a=20){let o=null,s=a,c=(r,i,a,c)=>{if(!r||!r.visible)return;for(let e=r.parent;e;e=e.parent)if(!e.visible)return;let l=new G;r.getWorldPosition(l);let u=_3(l,n);if(!u)return;let d=e-u.x,f=t-u.y,p=Math.sqrt(d*d+f*f);p<s&&(s=p,o={type:i,data:a,parentName:c})};return i&&c(i,`sun`,{}),r.forEach(e=>{c(e.mesh,`planet`,e.data),e.moons&&e.moons.forEach(t=>{c(t.mesh,`moon`,t.data,e.data.name)})}),o}var n6={And:`Andromeda`,Ant:`Antlia`,Aps:`Apus`,Aqr:`Aquarius`,Aql:`Aquila`,Ara:`Ara`,Ari:`Aries`,Aur:`Auriga`,Boo:`Boötes`,Cael:`Caelum`,Cam:`Camelopardalis`,Cnc:`Cancer`,CVn:`Canes Venatici`,CMa:`Canis Major`,CMi:`Canis Minor`,Cap:`Capricornus`,Car:`Carina`,Cas:`Cassiopeia`,Cen:`Centaurus`,Cep:`Cepheus`,Cet:`Cetus`,Cha:`Chamaeleon`,Cir:`Circinus`,Col:`Columba`,Com:`Coma Berenices`,CrA:`Corona Australis`,CrB:`Corona Borealis`,crv:`Corvus`,Crt:`Crater`,Cru:`Crux`,Cyg:`Cygnus`,Del:`Delphinus`,Dor:`Dorado`,Dra:`Draco`,Equ:`Equuleus`,Eri:`Eridanus`,For:`Fornax`,Gem:`Gemini`,Gru:`Grus`,Her:`Hercules`,Hor:`Horologium`,Hya:`Hydra`,Hyi:`Hydrus`,Ind:`Indus`,Lac:`Lacerta`,Leo:`Leo`,LMi:`Leo Minor`,Lep:`Lepus`,Lib:`Libra`,Lup:`Lupus`,Lyn:`Lynx`,Lyr:`Lyra`,Men:`Mensa`,Mic:`Microscopium`,Mon:`Monoceros`,Mus:`Musca`,Nor:`Norma`,Oct:`Octans`,Oph:`Ophiuchus`,Ori:`Orion`,Pav:`Pavo`,Peg:`Pegasus`,Per:`Perseus`,Phe:`Phoenix`,Pic:`Pictor`,Psc:`Pisces`,PsA:`Piscis Austrinus`,Pup:`Puppis`,Pyx:`Pyxis`,Ret:`Reticulum`,Sge:`Sagitta`,Sgr:`Sagittarius`,Sco:`Scorpius`,Scl:`Sculptor`,Sct:`Scutum`,Ser:`Serpens`,Sex:`Sextans`,Tau:`Taurus`,Tel:`Telescopium`,Tri:`Triangulum`,TrA:`Triangulum Australe`,Tuc:`Tucana`,UMa:`Ursa Major`,UMi:`Ursa Minor`,Vel:`Vela`,Vir:`Virgo`,Vol:`Volans`,Vul:`Vulpecula`},r6={name:`Sun`,type:`star`,fields:[{label:`Type`,value:`G-type Main Sequence Star (G2V)`},{label:`Radius`,value:`696,340 km (109 x Earth)`},{label:`Mass`,value:`1.989 × 10³⁰ kg (333,000 x Earth)`},{label:`Density`,value:`1.41 g/cm³`},{label:`Surface Gravity`,value:`28 g`},{label:`Surface Temp`,value:`5,500°C`},{label:`Core Temp`,value:`15,000,000°C`},{label:`Rotation`,value:`~27 days (Differential)`},{label:`Age`,value:`4.6 Billion Years`}]};function i6(e,t=2){if(!e)return`0`;let[n,r]=e.toExponential(t).split(`e`),i=parseFloat(n),a=parseInt(r,10),o={0:`⁰`,1:`¹`,2:`²`,3:`³`,4:`⁴`,5:`⁵`,6:`⁶`,7:`⁷`,8:`⁸`,9:`⁹`,"-":`⁻`,"+":``};return`${i} × 10${a.toString().split(``).map(e=>o[e]||e).join(``)}`}function a6(e){if(typeof e!=`number`)return String(e);let t=Math.abs(e);return t>=1e3?e.toLocaleString(`en-US`,{maximumFractionDigits:0}):t>=10?e.toLocaleString(`en-US`,{maximumFractionDigits:1}):e.toLocaleString(`en-US`,{maximumFractionDigits:3})}function o6(e){return e?typeof e==`string`?e:typeof e==`number`?`${(e/9.807).toFixed(2)} g`:e:`N/A`}function s6(e){if(!e.body||!el||!(e.body in el))return null;try{let t=C.date instanceof Date?C.date:new Date;if(Number.isNaN(t.getTime()))return{trueAnomaly:`Invalid Date`,velocity:`---`,distanceAU:`---`,lightTime:`---`};let n=el[e.body],r=pc(n,t),i=mc(n,t,!0),a=1/1440,o=new Date(t.getTime()-6e4),s=new Date(t.getTime()+6e4),c=pc(n,o),l=pc(n,s),u=(l.x-c.x)/(2*a),d=(l.y-c.y)/(2*a),f=(l.z-c.z)/(2*a),p=(Math.sqrt(u**2+d**2+f**2)*149597870.7/86400).toFixed(2),m=Math.sqrt(i.x**2+i.y**2+i.z**2),h=(m*499.00478/60).toFixed(2),g=new G(r.x,r.y,r.z),_=new G(u,d,f),v=new G().crossVectors(g,_),y=new G().crossVectors(_,v),b=g.length(),x=y.clone().divideScalar(.0002959122082855911),S=g.clone().divideScalar(b),w=x.sub(S),T=w.length(),E=0;if(T>1e-6){let e=w.dot(g)/(T*b);E=Math.acos(Math.max(-1,Math.min(1,e)))*180/Math.PI,g.dot(_)<0&&(E=360-E)}else E=0;return{trueAnomaly:E.toFixed(1),velocity:p,distanceAU:m.toFixed(3),lightTime:h}}catch(t){return L.warn(`Error calculating live data for ${e.name}`,t),null}}function c6(){try{let e=C.date instanceof Date?C.date:new Date,t=mc(el.Sun,e,!0),n=Math.sqrt(t.x**2+t.y**2+t.z**2),r=(n*499.00478/60).toFixed(2);return{distanceAU:n.toFixed(3),lightTime:r}}catch(e){return L.warn(`Error calculating live data for Sun`,e),null}}function l6(e,t,n=null){let r=`<div class="tooltip-container">`;if(r+=`<div class="tooltip-header">${e}</div>`,r+=`<div class="tooltip-content">`,t.length>0)for(let e of t)r+=`
        <div class="tooltip-row">
          <span class="tooltip-label">${e.label}</span>
          <span class="tooltip-value">${e.value}</span>
        </div>`;return n&&(r+=n),r+=`</div></div>`}function u6(e){let t=`<div class="tooltip-live-section"><span class="tooltip-live-title">Live Data</span>`;return e.trueAnomaly&&(t+=`<div class="tooltip-row"><span class="tooltip-label">True Anomaly</span><span class="tooltip-value">${e.trueAnomaly}°</span></div>`),e.velocity&&(t+=`<div class="tooltip-row"><span class="tooltip-label">Helio Velocity</span><span class="tooltip-value">${e.velocity} km/s</span></div>`),e.distanceAU&&(t+=`<div class="tooltip-row"><span class="tooltip-label">Dist to Earth</span><span class="tooltip-value">${e.distanceAU} AU</span></div>`),e.lightTime&&(t+=`<div class="tooltip-row"><span class="tooltip-label">Light Time</span><span class="tooltip-value">${e.lightTime} min</span></div>`),t+=`</div>`}function d6(){let e=r6.fields,t=c6();return l6(`Sun`,e,t?u6(t):null)}function f6(e){let t=`Planet`;e.type===`dwarf`?t=`Dwarf Planet`:e.category&&(t=`Planet (${e.category})`);let n=[{label:`Type`,value:t}],r=`${a6(e.radius*6371)} km`;e.name!==`Earth`&&(r+=` (${a6(e.radius)} x Earth)`);let i=``;if(e.details&&typeof e.details.mass==`number`){let t=e.details.mass/597e22;if(i=`${i6(e.details.mass)} kg`,e.name!==`Earth`){let e=`${a6(t)} x Earth`;t<.01&&(e=`${i6(t)} x Earth`),i+=` (${e})`}}e.details&&(n.push({label:`Year`,value:`${a6(e.period)} days`},{label:`Radius`,value:r},{label:`Mass`,value:i},{label:`Density`,value:e.details.density||`N/A`},{label:`Surface Gravity`,value:o6(e.details.gravity)},{label:`Albedo`,value:e.details.albedo||`N/A`},{label:`Surface Temp`,value:e.details.temp||`N/A`}),n.push({label:`Surface Pressure`,value:e.details.pressure||`N/A`}),n.push({label:`Solar Day`,value:e.details.solarDay||`N/A`},{label:`Sidereal Day`,value:e.details.siderealDay||`N/A`},{label:`Axial Tilt`,value:`${e.axialTilt}°`},{label:`Eccentricity`,value:e.details.eccentricity||`N/A`},{label:`Inclination`,value:e.details.inclination||`N/A`}));let a=s6(e),o=a?u6(a):null;return l6(e.name,n,o)}function p6(e,t){let n=[{label:`Type`,value:`Moon`},{label:`Orbiting`,value:t||`Unknown`}];if(e.diameter&&n.push({label:`Diameter`,value:`${a6(e.diameter)} km`}),e.mass){let t=typeof e.mass==`number`?i6(e.mass):e.mass;n.push({label:`Mass`,value:`${t} kg`})}return e.gravity&&n.push({label:`Surface Gravity`,value:o6(e.gravity)}),e.meanTemp&&n.push({label:`Mean Temp`,value:`${e.meanTemp} K`}),n.push({label:`Orbital Period`,value:`${e.period.toFixed(2)} days`}),e.discoveryYear&&n.push({label:`Discovered`,value:`${e.discoveryYear} (${e.discoveredBy})`}),l6(e.name,n)}function m6(e){let t=e.distance?(e.distance*3.26156).toLocaleString(`en-US`,{maximumFractionDigits:1}):`N/A`,n=e.luminosity?e.luminosity.toLocaleString(`en-US`,{maximumFractionDigits:2}):`N/A`,r=e.name;r||=e.hd?`HD ${e.hd}`:e.hip?`HIP ${e.hip}`:`HR ${e.id}`;let i=e.spectralType||`Unknown`,a=[{label:`Distance`,value:`${t} LY`},{label:`Type`,value:i},{label:`Luminosity`,value:`${n} L☉`}];if(e.constellation){let t=n6[e.constellation]||e.constellation;a.push({label:`Constellation`,value:`${t} (${e.constellation})`})}if(e.temperature&&a.push({label:`Temp`,value:`${Math.round(e.temperature).toLocaleString(`en-US`)} K`}),e.mass&&a.push({label:`Mass`,value:`${e.mass.toLocaleString(`en-US`,{maximumFractionDigits:2})} M☉`}),e.radius&&a.push({label:`Radius`,value:`${e.radius.toLocaleString(`en-US`,{maximumFractionDigits:2})} R☉`}),e.mag!==void 0)a.push({label:`Apparent Mag`,value:e.mag.toFixed(2)});else if(e.luminosity&&e.distance){let t=4.83-2.5*Math.log10(e.luminosity)+5*(Math.log10(e.distance)-1);a.push({label:`Apparent Mag (Est)`,value:t.toFixed(2)})}return e.hip&&a.push({label:`Hipparcos ID`,value:`${e.hip}`}),e.hd&&a.push({label:`HD ID`,value:`${e.hd}`}),!e.hip&&!e.hd&&a.push({label:`Catalog ID`,value:`${e.id}`}),l6(r,a)}function h6(e){let t=e.id,n=n6[t]||t,r=[{label:`Code`,value:t},{label:`Full Name`,value:n}];return e.type===`constellation`?r.push({label:`Type`,value:`Constellation Boundary`}):r.push({label:`Type`,value:`Asterism`}),l6(n,r)}function g6(e){let t=e.distLy>=1e6?`${(e.distLy/1e6).toLocaleString(`en-US`,{maximumFractionDigits:2})} MLY`:`${e.distLy.toLocaleString(`en-US`)} LY`,n=[{label:`Catalog ID`,value:e.desig?`${e.id} (${e.desig})`:e.id},{label:`Type`,value:e.type},{label:`Distance`,value:t},{label:`Apparent Mag`,value:e.mag.toFixed(1)},{label:`Angular Size`,value:`${e.sizeArcmin}'`},{label:`RA / Dec (J2000)`,value:`${e.ra.toFixed(2)}° / ${e.dec>=0?`+`:``}${e.dec.toFixed(2)}°`}];return l6(e.name&&e.name!==e.id?`${e.id} — ${e.name}`:e.id,n)}function _6(e){let t=H(ma(e.category)),n=H(e.parentBody),r=[{label:H(`Type`),value:W(t)}];if(e.surface){let t=e.country?`${n} · ${e.country}`:n;r.push({label:H(`Location`),value:W(t)}),r.push({label:H(`Coordinates`),value:W(M(e.surface.latDeg,e.surface.lonDeg))})}else r.push({label:H(`Orbit`),value:W(H(`Orbiting {body}`).replace(`{body}`,n))}),e.agency&&r.push({label:H(`Agency`),value:W(e.agency)});let i=`<div class="tooltip-live-section"><span class="tooltip-live-title">${W(H(`Click for details · Double-click to focus`))}</span></div>`;return l6(W(e.name),r,i)}function eb(e){try{let t=e.data;switch(e.type){case`sun`:return d6();case`planet`:return f6(t);case`moon`:return p6(t,e.parentName||`Unknown`);case`star`:return m6(t);case`dso`:return g6(t);case`asterism`:return h6(t);case`spacecraft`:return _6(t);default:return``}}catch(e){return L.error(`Error formatting tooltip:`,e),`Error loading data`}}var tb=10;function nb(e,t,n,a,o,s){let c=document.getElementById(`tooltip`),l=V.createWindow(`object-info`,`Object Info`,{x:20,y:20,width:`300px`,snap:{x:`left`,y:`top`},resizable:{minWidth:250,maxWidth:500,minHeight:200,corner:`bottom-right`},onClose:()=>{}});V.hideWindow(`object-info`);let u=l?.element,d=``,f=document.createElement(`button`);f.type=`button`,f.className=`wr-info-finder-btn`,f.title=`Open in Explorer`,f.innerHTML=`<span>Explorer</span><span aria-hidden="true">↗</span>`,f.style.display=`none`,f.addEventListener(`mousedown`,e=>e.stopPropagation()),f.addEventListener(`click`,e=>{e.stopPropagation(),d&&p3()?.openObjectInExplorer(d)}),l?.header&&l.closeBtn&&l.header.insertBefore(f,l.closeBtn);let p=e=>{let t=e.trim();d=t&&t!==`Object Info`?t:``,f.style.display=d?`inline-flex`:`none`},m=(e,t,n,r,i,a)=>{let o=n>=1e3?`${(n/1e3).toFixed(2)} Gly`:n>=1?`${n.toFixed(2)} Mly`:n>=.01?`${Math.round(n*1e3).toLocaleString(`en-US`)}k ly`:`${Math.round(n*1e6).toLocaleString(`en-US`)} ly`,s=i&&i>0?i>=1?`${i.toFixed(1)} Mly`:i>=.001?`${Math.round(i*1e3).toLocaleString(`en-US`)} kly`:`${Math.max(.1,i*1e6).toFixed(i*1e6>=10?0:1)} ly`:``;return`
      <div class="tooltip-header" style="margin-bottom:6px;">
        <strong style="color:#7ce8ff;font-size:13.5px;">${W(e)}</strong>
        <div style="font-size:11px;opacity:0.75;margin-top:2px;">${W(t)}</div>
      </div>
      <div style="display:grid;grid-template-columns:auto 1fr;gap:4px 10px;font-size:11.5px;margin-bottom:8px;">
        <span style="opacity:0.65;">Distance:</span><span>${W(o)}</span>
        ${s?`<span style="opacity:0.65;">Diameter:</span><span>~${W(s)}</span>`:``}
      </div>
      <div style="font-size:11.5px;line-height:1.45;opacity:0.88;">${W(r)}</div>
      ${a?`<div style="font-size:10.5px;opacity:0.6;margin-top:6px;color:#8de8ff;">${W(a)}</div>`:``}
    `},h=(e,t,n)=>{if(!l?.content)return;l.content.innerHTML=t;let r=l.header?.querySelector(`.window-title`);r&&(r.textContent=e),p(n??e)},g=(e=!1)=>{if(!l?.content)return;let n=ni();if(n){let e=null,r=`Object Info`;if(n.type===`sun`)e={type:`sun`,data:{}},r=`Sun`;else if(n.type===`planet`){let t=n.data;e={type:`planet`,data:t},r=t.name||`Planet`}else if(n.type===`moon`){let i=n.data,a;for(let e of t)if(e.moons?.some(e=>e.mesh===n.mesh||e.data.name===i.name)){a=e.data.name;break}e={type:`moon`,data:i,parentName:a},r=i.name||`Moon`}else if(n.type===`star`){let t=n.data;e={type:`star`,data:t},r=t.name||`HD ${t.id}`}else if(n.type===`probe`){let e=n.data;r=e.name||`Spacecraft`,h(r,`<div class="tooltip-container"><div class="tooltip-header">${W(r)}</div><div class="tooltip-content">${e.agency?`<div class="tooltip-row"><span class="tooltip-label">Agency</span><span class="tooltip-value">${W(e.agency)}</span></div>`:``}${e.description?`<div style="font-size:11.5px;line-height:1.45;opacity:0.88;margin-top:6px;">${W(e.description)}</div>`:``}</div></div>`);return}if(e){h(r,eb(e));return}}let r=i();r?h(r.name,m(r.name,r.kind,r.distMly,r.summary,r.diameterMly)):e&&l.content.innerHTML.trim()===``&&h(`Object Info`,`<div style="padding:12px 14px;font-size:12px;opacity:0.78;line-height:1.45;">Hover or focus any celestial body to inspect its physical &amp; orbital data.</div>`)};window.addEventListener(it,e=>{let t=e.detail?.target;t&&l?.content&&h(t.name,m(t.name,t.kind,t.distMly,t.summary,t.diameterMly))}),window.addEventListener(ro,()=>{g(!1)}),window.addEventListener(tn,e=>{let t=e.detail;t?.id===`object-info`&&t.visible&&g(!0)});let _=new rd,v=new _u,y=0,b=null;window.addEventListener(`mousemove`,i=>{v.x=i.clientX/window.innerWidth*2-1,v.y=-(i.clientY/window.innerHeight)*2+1;let d=i.clientX,f=i.clientY,g=i.target;if(g&&(g.closest(`.lil-gui`)||g.closest(`.mini-orrery-container`)||g.closest(`.ui-window`)&&C.objectInfoMode===`window`)){c&&(c.style.display=`none`),document.body.style.cursor=`default`;return}if(!c)return;if(C.objectInfoMode===`off`){c.style.display=`none`,u&&(u.style.display=`none`),document.body.style.cursor=`default`;return}let x=null;_.setFromCamera(v,e);let S=lt();if(S){let t=[S.hostMesh,...S.planets.map(e=>e.mesh)];t.forEach(e=>{e.updateWorldMatrix(!0,!1)});let n=_.intersectObjects(t,!1),r=e=>{if(e===S.hostMesh)return{type:`star`,data:{name:`${S.system.host} (${S.system.planets.length} exoplanets)`,dist:S.system.distPc,mag:S.system.vmag??void 0}};let t=S.planets.find(t=>t.mesh===e);return t?{type:`planet`,data:{name:t.rec.name,type:`Exoplanet`,radius:t.rec.radiusEarth??1,period:t.rec.periodDays,details:{temp:t.rec.eqTempK?`${Math.round(t.rec.eqTempK)} K`:void 0}}}:null};if(n.length>0&&(x=r(n[0].object)),!x){let n=20,i=new G;for(let a of t){if(a.getWorldPosition(i),i.project(e),i.z>1||i.z<-1)continue;let t=(i.x*.5+.5)*window.innerWidth,o=(-(i.y*.5)+.5)*window.innerHeight,s=Math.hypot(d-t,f-o);s<n&&(n=s,x=r(a))}}}if(!x){let t=r(d,f,e);t&&(x={type:`spacecraft`,data:{id:t.id,name:t.name,category:t.category,parentBody:t.parentBody,agency:t.agency,country:t.country,summary:t.summary,realSizeMeters:t.realSizeMeters,surface:t.surface}})}let w=e=>{for(let t=e;t;t=t.parent)if(!t.visible)return!1;return!0},T=[];if(!x){w(n)&&T.push(n),t.forEach(e=>{if(w(e.mesh)&&T.push(e.mesh),e.moons)for(let t of e.moons)w(t.mesh)&&T.push(t.mesh)});let e=_.intersectObjects(T,!1);if(e.length>0){let r=rb(e[0].object,t,n);r&&(x=r)}}if(!x){let r=t6(d,f,e,t,n);r&&(x=r)}let E=null;if(!x){let t=performance.now();t-y>=32&&(y=t,b=_i(d,f,e,20)),E=b}if(!x&&!E&&a.value?.userData?.deepSkyGroup){let t=a.value.userData.deepSkyGroup,n=t.userData?.dsoData;if(t.visible&&n&&n.length>0){let r=14,i=new G;for(let a=0;a<n.length;a++){let o=n[a];i.set((o.dirX??0)*s3,(o.dirY??0)*s3,(o.dirZ??0)*s3),i.applyMatrix4(t.matrixWorld);let s=i.project(e);if(s.z>1||s.z<-1)continue;let c=(s.x*.5+.5)*window.innerWidth,l=(-(s.y*.5)+.5)*window.innerHeight,u=Math.hypot(d-c,f-l);u<r&&(r=u,x={data:o,type:`dso`})}}}if(!x&&!E){let t=a.value;if(t){let n=t.userData.manager,r=15,i=[];if(n){let r=n.getOctrees();if(r.length>0){_.setFromCamera(v,e);let n=new dd().copy(t.matrixWorld).invert(),a=_.ray.origin.clone().applyMatrix4(n),o=new td().getNormalMatrix(n),s=_.ray.direction.clone().applyMatrix3(o).normalize(),c=new sd(a,s);for(let e of r){let t=e.queryRay(c,5e4);for(let e=0;e<t.length;e++)i.push(t[e])}}}for(let n of i){let i=n.data,a;if(!i||i.mag!==void 0&&C.magnitudeLimit!==void 0&&i.mag>C.magnitudeLimit)continue;a=n.position?n.position.clone():new G((i.x??0)*B,(i.z??0)*B,-(i.y??0)*B),a.applyMatrix4(t.matrixWorld);let o=a.clone().project(e);if(o.z>1||o.z<-1)continue;let s=(o.x*.5+.5)*window.innerWidth,c=(-(o.y*.5)+.5)*window.innerHeight,l=d-s,u=f-c,p=Math.sqrt(l*l+u*u);p<r&&(r=p,x={data:i,type:`star`})}}}if(!x){let t=[];o?.visible&&t.push(o),s?.visible&&t.push(s);let n=tb;t.forEach(t=>{t.children.forEach(t=>{if(!(t instanceof fl))return;let r=t.geometry.attributes.position,i=new G,a=new G;for(let o=0;o<r.count-1;o++){i.fromBufferAttribute(r,o),a.fromBufferAttribute(r,o+1),i.applyMatrix4(t.matrixWorld),a.applyMatrix4(t.matrixWorld);let s=i.clone().project(e),c=a.clone().project(e);if(s.z<-1||s.z>1||c.z<-1||c.z>1)continue;let l=(s.x*.5+.5)*window.innerWidth,u=(-(s.y*.5)+.5)*window.innerHeight,p=(c.x*.5+.5)*window.innerWidth,m=(-(c.y*.5)+.5)*window.innerHeight,h=e6(d,f,l,u,p,m);h<n*n&&(n=Math.sqrt(h),x={type:`asterism`,data:t.userData})}})})}if(E&&!x){document.body.style.cursor=`pointer`;let e=m(E.name,E.typeLabel,E.distMly,E.summary,E.diameterMly,`Click to select · Double-click to fly there`);if(C.objectInfoMode===`tooltip`){c.innerHTML=e,c.style.display=`block`,u&&(u.style.display=`none`);let t=c.offsetWidth,n=c.offsetHeight,r=d+15,i=f+15;r+t>window.innerWidth&&(r=d-t-15),i+n>window.innerHeight&&(i=f-n-15),c.style.left=`${Math.max(15,r)}px`,c.style.top=`${Math.max(15,i)}px`}else if(C.objectInfoMode===`window`){c.style.display=`none`;let t=V.getWindow(`object-info`);t&&t.element.style.display!==`none`&&l?.content&&h(E.name,e)}}else if(x){document.body.style.cursor=`pointer`;let e=eb(x),t=V.getWindow(`object-info`),n=!!(t&&t.element.style.display!==`none`);if(C.objectInfoMode===`tooltip`||C.objectInfoMode===`window`&&!n&&x.type===`spacecraft`){c.innerHTML=e,c.style.display=`block`,C.objectInfoMode===`tooltip`&&u&&(u.style.display=`none`);let t=c.offsetWidth,n=c.offsetHeight,r=d+15,i=f+15;r+t>window.innerWidth&&(r=d-t-15),i+n>window.innerHeight&&(i=f-n-15),r<0&&(r=15),i<0&&(i=15),c.style.left=`${r}px`,c.style.top=`${i}px`}else if(C.objectInfoMode===`window`){if(c.style.display=`none`,n)l?.content&&(l.content.innerHTML=e);else return;let t=`Object Info`;if(x.type===`planet`||x.type===`moon`)t=x.data.name;else if(x.type===`sun`)t=`Sun`;else if(x.type===`star`){let e=x.data;t=e.name||`HD ${e.id}`}else if(x.type===`dso`){let e=x.data;t=e.name&&e.name!==e.id?`${e.id} — ${e.name}`:e.id}else x.type===`asterism`?t=x.data.id:x.type===`spacecraft`&&(t=x.data.name);if(l?.header){let e=l.header.querySelector(`.window-title`);e&&(e.textContent=t)}let r=x.type===`dso`?x.data.id:t;p(r)}}else c.style.display=`none`,document.body.style.cursor=`default`})}function rb(e,t,n){if(e.userData&&e.userData.type===`asterism`)return{type:`asterism`,data:e.userData};let r=e;for(;r;){if(r===n)return{type:`sun`,data:{}};for(let e of t){if(e.mesh===r)return{type:`planet`,data:e.data,parentName:void 0};if(e.moons){for(let t of e.moons)if(t.mesh===r)return{type:`moon`,data:t.data,parentName:e.data.name}}}r=r.parent}return null}function ib(e,t){let n=new K;n.visible=C.showZodiacSigns||!1,e.add(n);let r=`/assets/zodiac_signs_sheet.webp`;return L.log(`ZodiacSigns: Loading texture from`,r),t.load(r,e=>{L.log(`ZodiacSigns: Texture loaded successfully`),e.colorSpace=ud;let t=5e3;om.forEach((r,i)=>{let a=e.clone();a.needsUpdate=!0;let o=i%4,s=2-Math.floor(i/4);a.repeat.set(.25,.333),a.offset.set(o*.25,s*.333);let c=new su({map:a,transparent:!0,opacity:.8,color:0xffffff,depthWrite:!1,blending:2}),l=new hd(c);l.scale.set(t,t,1),l.visible=!1,l.userData={zodiacIndex:i,zodiacId:sm[i]},n.add(l)}),ab(n)},void 0,e=>{L.error(`ZodiacSigns: Error loading texture`,e)}),n}async function ab(e){if(!e)return;let t=B*100,n=t*.08,r=23.44*Math.PI/180;e.children.forEach((e,i)=>{let a=e;if(!a.isSprite)return;let o=0+i*Math.PI/6+Math.PI/12,s=t*Math.cos(o),c=t*Math.sin(o),l=s,u=c*Math.cos(r)-0*Math.sin(r),d=c*Math.sin(r)+0*Math.cos(r);a.position.set(l,d,-u),a.scale.set(n,n,1),a.visible=!0}),L.log(`ZodiacSigns: Aligned signs in perfect circle on ecliptic`)}var ob=new class{dock;items;constructor(){this.dock=document.createElement(`div`),this.dock.className=`menu-dock`,this.dock.setAttribute(`role`,`toolbar`),this.dock.setAttribute(`aria-label`,`Main Controls`),document.body.appendChild(this.dock),this.items=new Map}addSeparator(){let e=document.createElement(`div`);e.className=`dock-sep`,e.setAttribute(`aria-hidden`,`true`),this.dock.appendChild(e)}addItem(e,t,n,r,i){if(this.items.has(e)){let t=this.items.get(e);t&&this.dock.removeChild(t),this.items.delete(e)}let a=document.createElement(`button`);a.type=`button`,a.className=`dock-item`,a.dataset.dockId=e,a.setAttribute(`aria-label`,n),a.innerHTML=`<span class="dock-icon" aria-hidden="true">${t}</span><span class="dock-tooltip">${n}${i?`<kbd class="dock-kbd">${i}</kbd>`:``}</span>`,a.addEventListener(`click`,()=>{r(),this.updateActiveState(e)}),this.dock.appendChild(a),this.items.set(e,a)}updateActiveState(e){}setActive(e,t){let n=this.items.get(e);n&&(n.classList.toggle(`active`,t),n.setAttribute(`aria-pressed`,String(t)))}},sb=`(max-width: 768px), (max-width: 960px) and (max-height: 500px), (pointer: coarse) and (max-height: 540px)`,cb=[`explorer-window`,`visual-tools`,`time-window`,`radar-window`,`object-info`,`music-window`,`earth-atlas-window`];function lb(e){if(typeof window>`u`||typeof document>`u`||document.getElementById(`mobile-nav-bar`))return;let t=window.matchMedia(sb),n=t.matches,r=null,i=`info`,a=!1,o=new Map,s=document.createElement(`nav`);s.id=`mobile-nav-bar`,s.className=`mobile-nav-bar`,s.setAttribute(`aria-label`,`Mobile Navigation`),s.innerHTML=`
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
  `;let u=document.createElement(`button`);u.type=`button`,u.id=`mobile-cinema-exit`,u.className=`mobile-cinema-exit`,u.textContent=`👁️ UI`,u.title=`Cinema Mode`,u.addEventListener(`click`,()=>{go(),u.classList.toggle(`visible`,document.body.classList.contains(`cinema-mode`))}),document.body.appendChild(u);let d=c.querySelector(`.msheet-title`),p=c.querySelector(`#msheet-body`),m=c.querySelector(`.msheet-header`),h=c.querySelector(`#msheet-expand-btn`),g=c.querySelector(`#msheet-close-btn`),_=c.querySelector(`#msheet-more-subtabs`),v=Array.from(s.querySelectorAll(`.mnav-btn`)),y=Array.from(_.querySelectorAll(`.msheet-subtab`)),b=()=>{let e=ar();l.querySelectorAll(`[data-cmode]`).forEach(t=>{t.classList.toggle(`active`,t.dataset.cmode===e)}),l.querySelector(`#mnav-autoorbit`)?.classList.toggle(`active`,fa()),l.querySelector(`#mnav-geolock`)?.classList.toggle(`active`,eo());let t=!!ni(),n=l.querySelector(`#mnav-geolock`);n&&(n.disabled=!t)};l.querySelectorAll(`[data-cmode]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.cmode;hn(t),b(),T()})}),l.querySelector(`#mnav-level`)?.addEventListener(`click`,()=>{tr(),T()}),l.querySelector(`#mnav-autoorbit`)?.addEventListener(`click`,()=>{f(),b()}),l.querySelector(`#mnav-geolock`)?.addEventListener(`click`,()=>{gn(!eo()),b()}),l.querySelector(`#mnav-share`)?.addEventListener(`click`,()=>{gi()}),l.querySelector(`#mnav-cinema`)?.addEventListener(`click`,()=>{T(),go(),u.classList.toggle(`visible`,document.body.classList.contains(`cinema-mode`))}),l.querySelector(`#mnav-home`)?.addEventListener(`click`,()=>{T(),e.onResetHome()});let x=()=>{for(let e of cb){let t=V.getWindow(e);if(!t)continue;t.element.classList.remove(`mobile-docked-window`);let n=o.get(e);n&&t.element.parentNode!==n.parent&&n.parent.insertBefore(t.element,n.nextSibling)}l.parentNode===p&&p.removeChild(l)},S=e=>{x();let t=V.getWindow(e);if(t){!o.has(e)&&t.element.parentElement&&o.set(e,{parent:t.element.parentElement,nextSibling:t.element.nextSibling});for(let t of cb)if(t!==e){let e=V.getWindow(t);e&&e.element.style.display!==`none`&&V.hideWindow(t)}t.element.classList.add(`mobile-docked-window`),p.appendChild(t.element),V.showWindow(e)}},C={explore:`Explorer`,visual:`Visual Tools`,time:`Time & Speed`,radar:`Radar`,more:`More`},w=()=>{if(!n||!r)c.classList.remove(`open`,`expanded`),v.forEach(e=>{e.classList.remove(`active`)});else{if(d.textContent=C[r],_.style.display=r===`more`?`flex`:`none`,v.forEach(e=>{e.classList.toggle(`active`,e.dataset.mtab===r)}),r===`explore`)S(`explorer-window`);else if(r===`visual`)S(`visual-tools`);else if(r===`time`)S(`time-window`);else if(r===`radar`)S(`radar-window`);else if(r===`more`){if(y.forEach(e=>{e.classList.toggle(`active`,e.dataset.msub===i)}),i===`info`)S(`object-info`);else if(i===`atlas`)S(`earth-atlas-window`);else if(i===`music`)S(`music-window`);else{x();for(let e of cb){let t=V.getWindow(e);t&&t.element.style.display!==`none`&&V.hideWindow(e)}l.style.display=`flex`,p.appendChild(l),b()}}c.classList.add(`open`),c.classList.toggle(`expanded`,a),h.textContent=a?`⤡`:`⤢`}},T=()=>{if(r=null,a=!1,c.classList.remove(`open`,`expanded`),v.forEach(e=>{e.classList.remove(`active`)}),x(),n)for(let e of cb){let t=V.getWindow(e);t&&t.element.style.display!==`none`&&V.hideWindow(e)}};v.forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.mtab;r===t?T():(r=t,a=!1,w())})}),y.forEach(e=>{e.addEventListener(`click`,()=>{i=e.dataset.msub,w()})}),h.addEventListener(`click`,()=>{a=!a,c.classList.toggle(`expanded`,a),h.textContent=a?`⤡`:`⤢`}),g.addEventListener(`click`,()=>T()),window.addEventListener(`whiterabbit:mobile-open-atlas`,()=>{n&&(r=`more`,i=`atlas`,a=!0,w())}),window.addEventListener(`whiterabbit:mobile-open-explore`,()=>{n&&(r=`explore`,a=!0,w())}),window.addEventListener(`whiterabbit:mobile-open-visual`,()=>{n&&(r=`visual`,a=!0,w())});let E=0;m.addEventListener(`touchstart`,e=>{e.touches.length===1&&(E=e.touches[0].clientY)},{passive:!0}),m.addEventListener(`touchend`,e=>{if(e.changedTouches.length!==1)return;let t=e.changedTouches[0].clientY-E;t<-36&&!a?(a=!0,c.classList.add(`expanded`),h.textContent=`⤡`):t>44&&(a?(a=!1,c.classList.remove(`expanded`),h.textContent=`⤢`):T())},{passive:!0}),p.addEventListener(`click`,e=>{if(!n)return;let t=e.target;t&&t.closest(`#btn-go-to-event, .tour-play-btn, .tour-card, .finder-btn-primary, .story-btn`)&&window.setTimeout(()=>{n&&r===`explore`&&T()},80)}),window.addEventListener(`whiterabbit:tour-started`,()=>{n&&(T(),document.body.classList.add(`mobile-tour-active`))}),window.addEventListener(`whiterabbit:tour-ended`,()=>{document.body.classList.remove(`mobile-tour-active`)});let D=()=>{if(n=t.matches,document.body.classList.toggle(`is-mobile`,n),!n)r=null,a=!1,c.classList.remove(`open`,`expanded`),v.forEach(e=>{e.classList.remove(`active`)}),x(),u.classList.remove(`visible`);else for(let e of cb){let t=V.getWindow(e);t&&t.element.style.display!==`none`&&V.hideWindow(e)}};t.addEventListener(`change`,D),D()}var ub=`whiterabbit_passport_v1`,db=[{id:`sun`,label:`Sun & Solar Flares`,category:`solar`,wonder:`5,500 °C boiling photosphere framed by magnetic plasma prominences and the K-corona.`,action:{kind:`sun`}},{id:`mercury`,label:`Mercury`,category:`solar`,wonder:`Cratered innermost world with a colossal iron core spanning 85% of its radius.`,action:{kind:`body`,name:`Mercury`}},{id:`venus`,label:`Venus`,category:`solar`,wonder:`Super-rotating sulfuric-acid cloud decks hiding a 462 °C volcanic greenhouse world.`,action:{kind:`body`,name:`Venus`}},{id:`earth`,label:`Earth`,category:`solar`,wonder:`Our pale blue oasis with live weather clouds, oceans, and an interactive Earth Atlas.`,action:{kind:`body`,name:`Earth`}},{id:`moon`,label:`The Moon`,category:`solar`,wonder:`High-resolution lunar highlands and maria — try landing on the surface!`,action:{kind:`body`,name:`Moon`}},{id:`mars`,label:`Mars`,category:`solar`,wonder:`Red desert canyons of Valles Marineris and Olympus Mons beneath a dusty twilight limb.`,action:{kind:`body`,name:`Mars`}},{id:`jupiter`,label:`Jupiter & Auroras`,category:`solar`,wonder:`Giant swirling cloud bands crowned by electric cyan-violet magnetic polar auroras.`,action:{kind:`body`,name:`Jupiter`}},{id:`saturn`,label:`Saturn's Rings`,category:`solar`,wonder:`Cassini-grade ringlets, sharp planet shadows, and glittering 3D orbiting ice boulders.`,action:{kind:`body`,name:`Saturn`}},{id:`uranus`,label:`Uranus (98° Tilt)`,category:`solar`,wonder:`Ice giant rolling on its side with 13 razor-thin dark rings and a bright Epsilon ring.`,action:{kind:`body`,name:`Uranus`}},{id:`pluto`,label:`Pluto's Blue Haze`,category:`solar`,wonder:`Nitrogen-ice heart Tombaugh Regio wrapped in a backlit New Horizons electric-blue haze.`,action:{kind:`body`,name:`Pluto`}},{id:`io`,label:`Io Volcanoes`,category:`moons`,wonder:`Most volcanically active world in the Solar System — glowing lava calderas on the nightside.`,action:{kind:`body`,name:`Io`}},{id:`europa`,label:`Europa`,category:`moons`,wonder:`Fractured water-ice crust hiding a deep global saltwater ocean warmed by Jupiter.`,action:{kind:`body`,name:`Europa`}},{id:`enceladus`,label:`Enceladus Geysers`,category:`moons`,wonder:`Cryovolcanic water-ice plumes erupting from Saturn moon south-polar Tiger Stripes.`,action:{kind:`body`,name:`Enceladus`}},{id:`titan`,label:`Titan's Haze`,category:`moons`,wonder:`Thick golden nitrogen-tholin atmosphere over liquid methane lakes and rivers.`,action:{kind:`body`,name:`Titan`}},{id:`triton`,label:`Triton`,category:`moons`,wonder:`Captured Kuiper Belt world orbiting Neptune backwards beneath a thin nitrogen frost veil.`,action:{kind:`body`,name:`Triton`}},{id:`m42`,label:`Orion Nebula (M42)`,category:`milkyWay`,wonder:`Nearest massive star-forming nursery (1,344 ly) sculpted by young Trapezium stars.`,action:{kind:`dso`,id:`m42`}},{id:`m1`,label:`Crab Nebula (M1)`,category:`milkyWay`,wonder:`Expanding supernova remnant from AD 1054 powered by a rapidly spinning neutron pulsar.`,action:{kind:`dso`,id:`m1`}},{id:`sirius`,label:`Sirius A & B Binary`,category:`milkyWay`,wonder:`Brightest star in Earth sky locked in a 50-year dance with dense white dwarf Sirius B.`,action:{kind:`binary`,id:`sirius`}},{id:`gaia_bh1`,label:`Gaia-BH1 Black Hole`,category:`milkyWay`,wonder:`Nearest known dormant stellar-mass black hole (1,560 ly), discovered by ESA Gaia.`,action:{kind:`binary`,id:`gaia_bh1`}},{id:`sgr_a`,label:`Sagittarius A*`,category:`milkyWay`,wonder:`4-million-solar-mass supermassive black hole at the heart of our Milky Way.`,action:{kind:`dso`,id:`sgr_a`}},{id:`m31`,label:`Andromeda (M31)`,category:`universe`,wonder:`One trillion stars 2.54 million light-years away — our grand neighbor spiral galaxy.`,action:{kind:`extragalactic`,id:`m31`}},{id:`ngc1300`,label:`NGC 1300 Barred Spiral`,category:`universe`,wonder:`Archetypal barred spiral galaxy (61 Mly) — zoom in close to fly through 14,000 3D stars!`,action:{kind:`namedGalaxy`,name:`NGC 1300`}},{id:`shapley`,label:`Shapley Supercluster`,category:`universe`,wonder:`Colossal supercluster knot at 650 Mly anchored inside the 3D Cosmic Web.`,action:{kind:`extragalactic`,id:`shapley`}},{id:`cmb_horizon`,label:`Planck CMB Horizon`,category:`universe`,wonder:`46.3-billion-light-year observable edge — ancient microwave echo 380,000 yr after Big Bang.`,action:{kind:`cmb`}}],fb=new Set(`mercury.venus.earth.moon.mars.phobos.deimos.ceres.vesta.io.europa.ganymede.callisto.titan.enceladus.mimas.tethys.dione.rhea.iapetus.miranda.ariel.umbriel.titania.oberon.triton.pluto.charon`.split(`.`));function pb(){let e=new Set;try{let t=window.localStorage.getItem(ub);if(t){let n=JSON.parse(t);if(Array.isArray(n))for(let t of n)typeof t==`string`&&e.add(t)}}catch{}return e}function mb(e){if(typeof document>`u`||typeof window>`u`||document.getElementById(`wr-quickbar`))return;let{planets:t,sun:n,camera:r,controls:a,syncTopLeftWindows:o}=e,s=pb(),c=null,l=[],u=()=>{ar()===`surface`&&hn(`orbit`),ha({type:`sun`,mesh:n,data:{name:`Sun`,radius:4.65}},r,a)},d=e=>{ar()===`surface`&&hn(`orbit`);let n=e.toLowerCase();if(n===`sun`)return u(),!0;for(let e of t){if(e.data.name.toLowerCase()===n)return ha({type:`planet`,mesh:e.mesh,data:e.data},r,a),!0;if(e.moons){for(let t of e.moons)if(t.data.name.toLowerCase()===n)return ha({type:`moon`,mesh:t.mesh,data:t.data},r,a),!0}}return!1},f=()=>{ar()===`surface`&&hn(`orbit`),na(a,!0),C.showExtragalactic=!0,C.showCmbHorizon=!0;let e=28e9/3.261563777*B,t=new G(.18,.48,.86).normalize(),n=new G(0,0,0);a.resetMomentum?.(),a.setVirtualTarget?.(n),a.syncGalacticPivot?.(n),a.setVirtualPosition?.(t.multiplyScalar(e))},p=e=>{ar()===`surface`&&hn(`orbit`),lg().then(t=>{let n=e.toLowerCase(),i=t.find(e=>e.id.toLowerCase()===n||e.name.toLowerCase().includes(n)||e.candidateId?.toLowerCase()===n),o=i_();if(i&&o){let e=o.activateSystem(i);ha(e,r,a)}})},m=e=>{ar()===`surface`&&hn(`orbit`),na(a,!0),C.showExtragalactic=!0,ua().then(t=>{let n=e.toLowerCase(),r=t.find(e=>e.name.toLowerCase()===n||e.id.toLowerCase()===n);r&&ur()?.flyToNamedGalaxy(r,a)})},h=document.createElement(`div`);h.id=`wr-discovery-toast`,h.className=`wr-discovery-toast`,h.setAttribute(`role`,`status`),h.setAttribute(`aria-live`,`polite`),document.body.appendChild(h);let g=(e,t,n=4600)=>{h.innerHTML=`<span class="wr-toast-accent">${e}</span><span class="wr-toast-text">${t}</span>`,h.classList.add(`visible`),c!==null&&window.clearTimeout(c),c=window.setTimeout(()=>{h.classList.remove(`visible`),c=null},n)},_=document.createElement(`span`);_.className=`wr-qb-count`;let v=document.createElement(`div`);v.id=`wr-passport-popover`,v.className=`wr-passport-popover`,v.setAttribute(`role`,`dialog`),v.setAttribute(`aria-label`,`Cosmic Discovery Passport`),document.body.appendChild(v);let y=()=>{let e=db.length,t=s.size;_.textContent=`${t}/${e}`;let n=Math.round(t/e*100),r=[{cat:`solar`,title:`Solar System`},{cat:`moons`,title:`Active Moons`},{cat:`milkyWay`,title:`Milky Way & Deep Sky`},{cat:`universe`,title:`Extragalactic Universe`}].map(e=>{let t=db.filter(t=>t.category===e.cat).map(e=>`<button type="button" class="wr-passport-card${s.has(e.id)?` unlocked`:``}" data-milestone-id="${e.id}" title="${e.wonder}"><span class="wr-passport-dot"></span><span class="wr-passport-name">${e.label}</span></button>`).join(``);return`<div><div class="wr-passport-group-title">${e.title}</div><div class="wr-passport-grid">${t}</div></div>`}).join(``);v.innerHTML=`
      <div class="wr-passport-header">
        <div class="wr-passport-title">${U.passport}<span>Cosmic Passport</span></div>
        <span class="wr-passport-progress">${t} / ${e} (${n}%)</span>
      </div>
      <div class="wr-passport-bar-track"><div class="wr-passport-bar-fill" style="width:${n}%"></div></div>
      <div class="wr-passport-list">${r}</div>
    `,v.querySelectorAll(`.wr-passport-card`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.milestoneId,n=db.find(e=>e.id===t);n&&(j(),ue(),S(n,!0))})})},b=(e,t=!0)=>{let n=db.find(t=>t.id===e);n&&(s.has(e)||(s.add(e),function(e){try{window.localStorage.setItem(ub,JSON.stringify([...e]))}catch{}}(s),y(),t&&g(`✦ Discovered (${s.size}/${db.length})`,`${n.label} — ${n.wonder}`,5200)))},S=(e,t=!1)=>{let n=s.has(e.id);switch(e.action.kind){case`sun`:u();break;case`body`:d(e.action.name);break;case`dso`:na(a,!0),on(e.action.id,a);break;case`binary`:p(e.action.id);break;case`extragalactic`:na(a,!0),di(e.action.id,a);break;case`namedGalaxy`:m(e.action.name);break;case`cmb`:f()}b(e.id,!0),n&&t&&g(`✦ ${e.label}`,e.wonder,4600)},w=document.createElement(`div`);w.id=`wr-quickbar`,w.className=`wr-quickbar`;let T=typeof navigator<`u`&&/Mac|iPhone|iPad/.test(navigator.platform||``)?`⌘K`:`Ctrl K`,E=document.createElement(`button`);E.type=`button`,E.className=`wr-qb-btn wr-qb-search`,E.setAttribute(`aria-label`,`Quick Search Cosmos`),E.innerHTML=`${U.search}<span class="wr-qb-search-label">Search cosmos…</span><kbd class="wr-qb-kbd">${T}</kbd>`;let D=document.createElement(`div`);D.className=`wr-qb-sep`;let O=document.createElement(`button`);O.type=`button`,O.className=`wr-qb-btn wr-qb-surprise`,O.title=`Fly to a random cosmic wonder`,O.innerHTML=`${U.sparkle}<span>Surprise Me</span>`;let k=document.createElement(`div`);k.className=`wr-qb-sep`;let A=document.createElement(`button`);A.type=`button`,A.className=`wr-qb-btn wr-qb-passport`,A.title=`Cosmic Discovery Passport`,A.innerHTML=U.passport,A.appendChild(_),w.append(E,D,O,k,A),document.body.appendChild(w);let j=()=>{v.classList.remove(`open`),A.classList.remove(`active`)};A.addEventListener(`click`,e=>{e.stopPropagation(),ue();let t=v.classList.toggle(`open`);A.classList.toggle(`active`,t),t&&y()}),O.addEventListener(`click`,e=>{if(e.stopPropagation(),j(),ue(),l.length===0){let e=db.filter(e=>!s.has(e.id)),t=e.length>0?[...e]:[...db];for(let e=t.length-1;e>0;e--){let n=Math.floor(Math.random()*(e+1));[t[e],t[n]]=[t[n],t[e]]}l=t}let t=l.pop();t&&S(t,!0)});let M=document.createElement(`div`);M.id=`wr-cmd-palette`,M.className=`wr-cmd-backdrop`,M.innerHTML=`
    <div class="wr-cmd-dialog" role="dialog" aria-label="Quick Search Cosmos">
      <div class="wr-cmd-input-row">
        ${U.search}
        <input type="text" class="wr-cmd-input" placeholder="Search planets, moons, stars, craters, probes, galaxies, tours…" autocomplete="off" spellcheck="false" />
        <kbd class="wr-qb-kbd">Esc</kbd>
      </div>
      <div class="wr-cmd-results"></div>
      <div class="wr-cmd-footer">
        <span class="wr-cmd-footer-hints">↑↓ Navigate · Enter Fly</span>
        <div class="wr-cmd-footer-right">
          <span class="wr-cmd-count"></span>
          <button type="button" class="wr-cmd-open-explorer" title="Open full Explorer catalog with photos & facts (Shift+Enter)">Open in Explorer →</button>
        </div>
      </div>
    </div>
  `,document.body.appendChild(M);let N=M.querySelector(`.wr-cmd-input`),P=M.querySelector(`.wr-cmd-results`),ee=M.querySelector(`.wr-cmd-count`),te=M.querySelector(`.wr-cmd-open-explorer`),F=[],I=0,re=e=>{ae(),ue(),e.run(),e.milestoneKey&&b(e.milestoneKey,!0)},L=e=>{let t=p3(),n=t?t.search(e,18):[],r=t?t.getDestinationCount():0;F=n,I=Math.min(I,Math.max(0,n.length-1)),ee.textContent=r>0?`${r.toLocaleString()} destinations`:``,n.length===0?P.innerHTML=`<div class="wr-cmd-empty">No matching celestial object found.</div>`:(P.innerHTML=n.map((e,t)=>`<button type="button" class="wr-cmd-item${t===I?` selected`:``}" data-idx="${t}">
            <span class="wr-cmd-item-left">
              <span class="wr-cmd-item-dot" style="background:${W(e.color)}; box-shadow:0 0 6px ${W(e.color)}88;"></span>
              <span class="wr-cmd-item-main">
                <span class="wr-cmd-item-name">${W(e.name)}</span>
                <span class="wr-cmd-item-sub">${W(e.subtitle)}</span>
              </span>
            </span>
            <span class="wr-cmd-item-tag">${W(e.badge)}</span>
          </button>`).join(``),P.querySelectorAll(`.wr-cmd-item`).forEach(e=>{e.addEventListener(`click`,()=>{let t=Number(e.dataset.idx),n=F[t];n&&re(n)})}))},ie=()=>{j(),ue(),p3()?.warmCatalogs(),M.classList.add(`open`),N.value=``,I=0,L(``),requestAnimationFrame(()=>N.focus())},ae=()=>{M.classList.remove(`open`)},oe=()=>{let e=N.value.trim();ae(),ue(),p3()?.openExplorerWithQuery(e),o()};te.addEventListener(`click`,e=>{e.stopPropagation(),oe()}),window.addEventListener(d3,()=>{M.classList.contains(`open`)&&L(N.value)}),E.addEventListener(`click`,e=>{e.stopPropagation(),ie()}),M.addEventListener(`click`,e=>{e.target===M&&ae()}),N.addEventListener(`input`,()=>{I=0,L(N.value)}),N.addEventListener(`keydown`,e=>{if(e.key===`Escape`)e.preventDefault(),e.stopPropagation(),ae();else if(e.key===`ArrowDown`)e.preventDefault(),F.length>0&&(I=(I+1)%F.length,L(N.value));else if(e.key===`ArrowUp`)e.preventDefault(),F.length>0&&(I=(I-1+F.length)%F.length,L(N.value));else if(e.key===`Enter`&&e.shiftKey)e.preventDefault(),oe();else if(e.key===`Enter`){e.preventDefault();let t=F[I];t&&re(t)}}),window.addEventListener(`keydown`,e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()===`k`)e.preventDefault(),M.classList.contains(`open`)?ae():ie();else if(e.key===`/`&&!e.ctrlKey&&!e.metaKey&&!e.altKey){let t=e.target?.tagName;if(t===`INPUT`||t===`TEXTAREA`||t===`SELECT`)return;e.preventDefault(),ie()}}),document.addEventListener(`click`,e=>{v.classList.contains(`open`)&&!v.contains(e.target)&&!A.contains(e.target)&&j()});let R=document.createElement(`div`);R.id=`wr-welcome-strip`,R.className=`wr-welcome-strip`,R.innerHTML=`
    <span class="wr-welcome-label">Explore</span>
    <button type="button" class="wr-welcome-chip" data-w="sun">${U.sun}<span>Sun Flares</span></button>
    <button type="button" class="wr-welcome-chip" data-w="saturn">${U.saturn}<span>Saturn's Rings</span></button>
    <button type="button" class="wr-welcome-chip" data-w="earth_land">${U.surface}<span>Land on Earth</span></button>
    <button type="button" class="wr-welcome-chip" data-w="tour">${U.tour}<span>Powers of Ten</span></button>
    <button type="button" class="wr-welcome-close" aria-label="Dismiss">${U.exit}</button>
  `,document.body.appendChild(R);let se=!1,ue=()=>{se||(se=!0,R.classList.add(`hidden`))};R.querySelector(`.wr-welcome-close`)?.addEventListener(`click`,e=>{e.stopPropagation(),ue()}),R.querySelectorAll(`.wr-welcome-chip`).forEach(e=>{e.addEventListener(`click`,t=>{t.stopPropagation(),ue();let n=e.dataset.w;if(n===`sun`){let e=db.find(e=>e.id===`sun`);e&&S(e,!0)}else if(n===`saturn`){let e=db.find(e=>e.id===`saturn`);e&&S(e,!0)}else n===`earth_land`?(d(`Earth`),b(`earth`,!1),window.setTimeout(()=>hn(`surface`),450)):n===`tour`&&x(`powers_of_ten`)})}),window.addEventListener(tn,e=>{e.detail?.visible&&ue()});let de=!1;window.addEventListener(`pointerdown`,e=>{de=e.target?.tagName===`CANVAS`},{passive:!0}),window.addEventListener(`pointermove`,e=>{de&&e.buttons>0&&ue()},{passive:!0}),window.addEventListener(`wheel`,e=>{e.target?.tagName===`CANVAS`&&ue()},{passive:!0});let z=document.createElement(`div`);z.id=`wr-context-bar`,z.className=`wr-context-bar`,z.setAttribute(`role`,`toolbar`),z.setAttribute(`aria-label`,`Focused Body Actions`),document.body.appendChild(z);let pe=``,me=()=>{let e=ni(),t=e?null:i(),n=ar(),s=fe().active;if(!ga().showContextBar||!e&&!t||n===`surface`||s){z.classList.remove(`visible`);return}ue();let c=e=>{let t=V.getWindow(e);return!!(t&&t.element.style.display!==`none`)},l=()=>{let e=V.getWindow(`explorer-window`);if(!e||e.element.style.display===`none`)return!1;let t=e.controller;return!t?.activeTabId||t.activeTabId===`find`},d=e=>{!document.body.classList.contains(`is-mobile`)&&l()&&pe===e?(V.hideWindow(`explorer-window`),o()):(pe=e,p3()?.openObjectInExplorer(e),o()),me()};if(t){let e=t.name.replace(/</g,`&lt;`).replace(/>/g,`&gt;`),n=t.distMly>=1e3?`${(t.distMly/1e3).toFixed(1)} Gly`:t.distMly>=1?`${t.distMly.toFixed(1)} Mly`:t.distMly>=.01?`${Math.round(t.distMly*1e3)}k ly`:`${Math.round(t.distMly*1e6).toLocaleString(`en-US`)} ly`,r=l(),i=[];t.refocus&&i.push(`<button type="button" class="wr-ctx-btn" data-ctx="refocus">${U.sparkle}<span>Fly To</span></button>`),i.push(`<button type="button" class="wr-ctx-btn${r?` active`:``}" data-ctx="info" title="Open in Explorer">${U.info}<span>Info</span></button>`),i.push(`<button type="button" class="wr-ctx-btn" data-ctx="home">${U.sun}<span>Home</span></button>`),i.push(`<button type="button" class="wr-ctx-btn wr-ctx-exit" data-ctx="exit" title="Clear Target (Esc)" aria-label="Clear Target">${U.exit}</button>`),z.innerHTML=`<span class="wr-ctx-title">${e} · ${n}</span><span class="wr-ctx-sep"></span>${i.join(``)}`,z.classList.add(`visible`),z.querySelectorAll(`[data-ctx]`).forEach(e=>{e.addEventListener(`click`,n=>{n.stopPropagation();let r=e.dataset.ctx;r===`refocus`?t.refocus?.():r===`info`?d(t.name):r===`home`?(le(),u()):r===`exit`&&le()})});return}if(!e){z.classList.remove(`visible`);return}let f=e.data&&`name`in e.data&&typeof e.data.name==`string`?e.data.name:``;if(!f){z.classList.remove(`visible`);return}b(f.toLowerCase(),!0);let p=f.toLowerCase(),m=dr(f),h=m&&da(f),g=fb.has(p)||!!er(f),_=p===`earth`,v=ts(f),y=v&&tt(f),x=_&&c(`earth-atlas-window`),S=_?V.getWindow(`visual-tools`):void 0,C=!!(_&&S&&S.element.style.display!==`none`&&S.controller?.activeTabId===`earth`),w=l(),T=[];m&&T.push(`<button type="button" class="wr-ctx-btn${h?` active`:``}" data-ctx="cutaway">${U.cutaway}<span>Cutaway</span></button>`),g&&T.push(`<button type="button" class="wr-ctx-btn" data-ctx="land">${U.surface}<span>Surface</span></button>`),_&&(T.push(`<button type="button" class="wr-ctx-btn${x?` active`:``}" data-ctx="atlas">${U.atlas}<span>Earth Atlas</span></button>`),T.push(`<button type="button" class="wr-ctx-btn${C?` active`:``}" data-ctx="visual">${U.visuals}<span>Visual</span></button>`)),v&&T.push(`<button type="button" class="wr-ctx-btn${y?` active`:``}" data-ctx="labels">${U.labels}<span>Labels</span></button>`);let E=oi();T.push(`<button type="button" class="wr-ctx-btn${E?` active`:``}" data-ctx="measure">${U.measure}<span>Measure</span></button>`),T.push(`<button type="button" class="wr-ctx-btn${w?` active`:``}" data-ctx="info" title="Open in Explorer">${U.info}<span>Info</span></button>`),T.push(`<button type="button" class="wr-ctx-btn wr-ctx-exit" data-ctx="exit" title="Exit Focus (Esc)" aria-label="Exit Focus">${U.exit}</button>`),z.innerHTML=`<span class="wr-ctx-title">${W(f)}</span><span class="wr-ctx-sep"></span>${T.join(``)}`,z.classList.add(`visible`),z.querySelectorAll(`[data-ctx]`).forEach(t=>{t.addEventListener(`click`,n=>{n.stopPropagation();let i=t.dataset.ctx;if(i===`cutaway`){let t=!da(f);if(ei(f,t),t&&e.mesh&&r&&a){e.mesh.updateWorldMatrix(!0,!1);let t=new G,n=new hl;e.mesh.getWorldPosition(t),e.mesh.getWorldQuaternion(n);let i=n.clone().invert(),o=r.position.clone().sub(t).applyQuaternion(i).normalize();if((o.x+o.y+o.z)*.57735<.55){let t=e.type===`sun`?4.65:e.data&&`radius`in e.data&&typeof e.data.radius==`number`?e.data.radius:1;is(e.mesh,t,28,-45,`${f} Interior Cutaway`,r,a,2.55)}}me()}else if(i===`land`)hn(`surface`);else if(i===`atlas`)!document.body.classList.contains(`is-mobile`)&&c(`earth-atlas-window`)?V.hideWindow(`earth-atlas-window`):nc(),me();else if(i===`visual`){let e=V.getWindow(`visual-tools`),t=e?.controller;document.body.classList.contains(`is-mobile`)?(window.dispatchEvent(new CustomEvent(`whiterabbit:mobile-open-visual`,{detail:{tab:`earth`}})),t?.selectTab?.(`earth`)):e&&e.element.style.display!==`none`&&t?.activeTabId===`earth`?V.hideWindow(`visual-tools`):(V.showWindow(`visual-tools`),t?.selectTab?.(`earth`)),me()}else i===`labels`?(at(f,!tt(f)),me()):i===`measure`?(ne(),me()):i===`info`?d(f):i===`exit`&&na(a,!1)})})},he=()=>{let e=ga();w.style.display=e.showQuickbar?``:`none`,document.body.classList.toggle(`quickbar-open`,e.showQuickbar),e.showQuickbar||j(),e.showWelcomeChips?!se&&!ni()&&R.classList.remove(`hidden`):R.classList.add(`hidden`),me()};window.addEventListener(ra,he),window.addEventListener(ro,me),window.addEventListener(it,me),window.addEventListener(dn,me),window.addEventListener(ce,me),window.addEventListener(tn,e=>{let t=e.detail?.id;(t===`explorer-window`||t===`earth-atlas-window`||t===`visual-tools`)&&me()}),window.addEventListener(`whiterabbit:display-sync`,me),y(),he()}var hb=!1,gb=240,_b=60,e8=420,t8=10,n8=8;function r8(e){if(!(e instanceof Element)||e.closest(`.dock-item`))return null;let t=null,n=e;for(;n&&n!==document.documentElement;){if(n instanceof HTMLElement){let e=n.hasAttribute(`title`),r=n.hasAttribute(`data-wr-tooltip`);if(e){let e=_n(n);!t&&e.trim()&&(t=n)}else!t&&r&&(n.getAttribute(`data-wr-tooltip`)??``).trim()&&(t=n)}n=n.parentElement}return t}function i8(){if(hb||typeof document>`u`)return;hb=!0;let e=document.createElement(`div`);e.id=`wr-ui-tooltip`,e.className=`wr-ui-tooltip`,e.setAttribute(`role`,`tooltip`),e.setAttribute(`aria-hidden`,`true`),e.setAttribute(`data-i18n-skip`,`1`),document.body.appendChild(e);let t=null,n=null,r=0,i=!1,a=()=>{n!==null&&(window.clearTimeout(n),n=null)},o=(n=!0)=>{a(),i&&n&&(r=performance.now()),i=!1,t=null,e.classList.remove(`visible`,`below`),e.setAttribute(`aria-hidden`,`true`)},s=t=>{let n=t.getBoundingClientRect();if(n.width===0&&n.height===0){o(!1);return}e.style.left=`0px`,e.style.top=`0px`;let r=e.getBoundingClientRect(),i=r.width||e.offsetWidth||120,a=r.height||e.offsetHeight||26,s=window.innerWidth,c=window.innerHeight,l=!1,u=n.top-a-n8;if(u<t8){let e=n.bottom+n8;e+a<=c-t8||e>n.top?(u=Math.min(e,c-a-t8),l=!0):u=t8}let d=n.left+n.width*.5,f=Math.max(t8,Math.min(s-i-t8,d-i*.5));e.classList.toggle(`below`,l),e.style.left=`${Math.round(f)}px`,e.style.top=`${Math.round(u)}px`},c=(c,l=!1)=>{if(!c.isConnected||document.body.classList.contains(`cinema-mode`)||!_n(c).trim()){o(!1);return}let u=()=>{if(n=null,!c.isConnected||t!==c||document.body.classList.contains(`cinema-mode`))return;let r=_n(c).trim();r?(e.textContent=r,s(c),e.classList.add(`visible`),e.setAttribute(`aria-hidden`,`false`),i=!0):o(!1)};a(),t=c;let d=i||performance.now()-r<e8;l?u():n=window.setTimeout(u,d?_b:gb)};document.addEventListener(`pointerover`,e=>{if(e.pointerType===`touch`)return;let r=r8(e.target);r?(r!==t||!i&&n===null)&&c(r,!1):t&&o(!0)},!0),document.addEventListener(`pointerout`,e=>{if(!t)return;let n=e.relatedTarget;n&&t.contains(n)||r8(n)!==t&&o(!0)},!0),document.addEventListener(`focusin`,e=>{let t=e.target;if(!(t instanceof HTMLElement))return;try{if(!t.matches(`:focus-visible`))return}catch{return}let n=r8(t);n&&c(n,!0)},!0),document.addEventListener(`focusout`,()=>{t&&o(!1)},!0);let l=()=>{(t||i||n!==null)&&o(!1)};document.addEventListener(`pointerdown`,l,!0),document.addEventListener(`wheel`,l,{passive:!0,capture:!0}),document.addEventListener(`scroll`,l,{passive:!0,capture:!0}),window.addEventListener(`blur`,l),window.addEventListener(`resize`,l),document.addEventListener(`keydown`,e=>{e.key===`Escape`&&l()},!0)}var a8=149597870.7,o8=3.261563777,s8=499.004784,c8=299792.458;function l8(e){if(!Number.isFinite(e)||e<=0)return{distanceText:`0 km`,lightTimeText:`0 s`};let t=e/50,n=e/B*o8,r,i;if(n>=1e9)r=`${(n/1e9).toFixed(2)} Gly`;else if(n>=1e6){let e=n/1e6;r=e>=100?`${Math.round(e).toLocaleString()} Mly`:`${e.toFixed(2)} Mly`}else if(n>=1e3){let e=n/1e3;r=e>=100?`${Math.round(e).toLocaleString()} kly`:`${e.toFixed(1)} kly`}else if(n>=.1)r=n>=10?`${n.toFixed(1)} ly`:`${n.toFixed(2)} ly`;else if(t>=.01)r=t>=100?`${Math.round(t).toLocaleString()} AU`:t>=10?`${t.toFixed(1)} AU`:`${t.toFixed(2)} AU`;else{let e=t*a8;r=e>=1e6?`${(e/1e6).toFixed(2)}M km`:e>=1e3?`${Math.round(e).toLocaleString()} km`:`${e.toFixed(e>=10?0:1)} km`}if(n>=1e9)i=`${(n/1e9).toFixed(2)} Gyr`;else if(n>=1e6)i=`${(n/1e6).toFixed(1)} Myr`;else if(n>=1e3)i=`${(n/1e3).toFixed(1)} kyr`;else if(n>=1)i=`${n.toFixed(2)} yr`;else{let e=t*s8;if(e>=86400)i=`${(e/86400).toFixed(1)} d`;else if(e>=3600)i=`${Math.floor(e/3600)}h ${Math.floor(e%3600/60)}m`;else if(e>=60)i=`${Math.floor(e/60)}m ${Math.floor(e%60)}s`;else if(e>=.1)i=`${e.toFixed(1)} s`;else{let e=t*a8*1e3/c8;i=e>=1?`${Math.round(e)} ms`:`<1 ms`}}return{distanceText:r,lightTimeText:i}}function u8(e){let{renderer:t,camera:n,controls:r,sun:a}=e;if(typeof document>`u`||typeof window>`u`)return{update:()=>{},capturePhoto:()=>{},toggleShortcuts:()=>{}};let o=document.createElement(`div`);o.id=`wr-telemetry-strip`,o.className=`wr-telemetry-strip`,o.setAttribute(`aria-label`,`Live Telemetry`);let s=document.createElement(`button`);s.type=`button`,s.className=`wr-tel-play`,s.title=`Pause / Resume (Space)`,s.setAttribute(`aria-label`,`Pause / Resume`);let c=document.createElement(`button`);c.type=`button`,c.className=`wr-tel-date`,c.title=`Open Time & Speed`;let l=document.createElement(`span`);l.className=`wr-tel-sep`;let u=document.createElement(`span`);u.className=`wr-tel-target`;let d=document.createElement(`span`);d.className=`wr-tel-dist`;let f=document.createElement(`span`);f.className=`wr-tel-light`,f.title=`One-way light travel time`,o.append(s,c,l,u,d,f),document.body.appendChild(o);let p=()=>{C.stop||C.simulationSpeed===0?(C.stop=!1,C.simulationSpeed===0&&(C.simulationSpeed=1)):C.stop=!0,m()},m=()=>{let e=C.stop||C.simulationSpeed===0;s.innerHTML=e?U.play:U.pause,s.classList.toggle(`paused`,e)};s.addEventListener(`click`,e=>{e.stopPropagation(),p()}),c.addEventListener(`click`,e=>{e.stopPropagation(),V.toggleWindow(`time-window`)});let h=()=>{let e=ga(),t=V.getWindow(`time-window`),n=!!(t&&t.element.style.display!==`none`),r=e.showTelemetryStrip&&!n;o.classList.toggle(`hidden`,!r)},g=document.createElement(`div`);g.id=`wr-selection-reticle`,g.className=`wr-selection-reticle`,g.innerHTML=`
    <span class="wr-ret-corner tl"></span>
    <span class="wr-ret-corner tr"></span>
    <span class="wr-ret-corner bl"></span>
    <span class="wr-ret-corner br"></span>
    <span class="wr-ret-tag"></span>
  `,document.body.appendChild(g);let _=g.querySelector(`.wr-ret-tag`),v=()=>{ot()},y=document.createElement(`div`);y.className=`wr-shutter-flash`,document.body.appendChild(y);let b=`Sun`,x=``,S=``,w=()=>{try{let e=t.domElement,n=e.width,r=e.height,i=document.createElement(`canvas`);i.width=n,i.height=r;let a=i.getContext(`2d`);if(!a)return;if(a.drawImage(e,0,0,n,r),ga().showPhotoStamp){let e=Math.max(18,Math.round(n*.018)),t=Math.max(13,Math.round(r*.016));a.save(),a.font=`600 ${t}px "Space Mono", "Courier New", monospace`;let i=`WHITE RABBIT  ·  ${b.toUpperCase()}  ·  ${S}  ·  ${x}`,o=a.measureText(i),s=Math.round(t*1.9),c=Math.round(o.width+e*1.4);a.fillStyle=`rgba(5, 8, 16, 0.56)`,a.fillRect(e,r-e-s,c,s),a.strokeStyle=`rgba(120, 215, 255, 0.32)`,a.lineWidth=1,a.strokeRect(e+.5,r-e-s+.5,c-1,s-1),a.fillStyle=`rgba(235, 246, 255, 0.92)`,a.textBaseline=`middle`,a.fillText(i,e+Math.round(e*.7),r-e-s/2),a.restore()}y.classList.remove(`active`),y.offsetWidth,y.classList.add(`active`);let o=b.toLowerCase().replace(/[^a-z0-9]+/g,`-`),s=document.createElement(`a`);s.download=`whiterabbit-${o}-${S||`snapshot`}.png`,s.href=i.toDataURL(`image/png`),s.click()}catch(e){console.warn(`[PhotoMode] Snapshot failed:`,e)}},T=document.getElementById(`wr-quickbar`);if(T){let e=document.createElement(`div`);e.className=`wr-qb-sep`;let t=document.createElement(`button`);t.type=`button`,t.className=`wr-qb-btn wr-qb-icon-only`,t.title=`Photo Snapshot (P)`,t.setAttribute(`aria-label`,`Photo Snapshot`),t.innerHTML=U.camera,t.addEventListener(`click`,e=>{e.stopPropagation(),w()});let n=document.createElement(`button`);n.type=`button`,n.className=`wr-qb-btn wr-qb-icon-only`,n.title=`Keyboard Shortcuts (?)`,n.setAttribute(`aria-label`,`Keyboard Shortcuts`),n.innerHTML=U.help,n.addEventListener(`click`,e=>{e.stopPropagation(),v()}),T.append(e,t,n)}window.addEventListener(`keydown`,e=>{let t=e.target?.tagName;t!==`INPUT`&&t!==`TEXTAREA`&&t!==`SELECT`&&(e.ctrlKey||e.metaKey||e.altKey||(e.key===`p`||e.key===`P`)&&(e.preventDefault(),w()))}),window.addEventListener(tn,e=>{e.detail?.id===`time-window`&&h()}),window.addEventListener(ra,()=>{h(),ga().showSelectionReticle||g.classList.remove(`visible`)}),window.addEventListener(it,()=>{A=0}),m(),h();let E=new G,D=new G,O=new G,k=new G,A=0;return{update:()=>{let e=ga(),t=performance.now(),s=ni(),l=s?null:i();if(e.showSelectionReticle&&(s?.mesh||l)&&ar()!==`surface`&&!document.body.classList.contains(`cinema-mode`)){let e=!1,t=1;if(s?.mesh){s.mesh.getWorldPosition(E),e=!0;let n=s.data&&`radius`in s.data&&typeof s.data.radius==`number`?s.data.radius:s.type===`sun`?4.65:1;s.mesh.getWorldScale(k),t=Math.max(1e-6,n*k.x)}else l&&(e=l.getWorldPosition(E,n),t=Math.max(.001,l.getWorldRadius()));if(e){n.getWorldPosition(D);let e=D.distanceTo(E);if(O.copy(E).project(n),O.z>-1&&O.z<1&&Math.abs(O.x)<=1.05&&Math.abs(O.y)<=1.05){let r=(O.x*.5+.5)*window.innerWidth,i=(-O.y*.5+.5)*window.innerHeight,a=n instanceof ru?q.degToRad(n.fov):Math.PI/4,o=n instanceof ru?Math.max(n.zoom||1,.001):1,s=e<=t*1.02,c=s?1:t/e,l=(s?1/0:c/Math.sqrt(Math.max(1-c*c,1e-6)))*(window.innerHeight*o/(2*Math.tan(a/2)))*2.26,u=Math.round(Math.min(window.innerWidth,window.innerHeight)*.88);if(s||l>u)g.classList.remove(`visible`);else{let e=Math.round(Math.max(40,l));g.style.width=`${e}px`,g.style.height=`${e}px`,g.style.transform=`translate3d(${Math.round(r-e/2)}px, ${Math.round(i-e/2)}px, 0)`,g.classList.add(`visible`)}}else g.classList.remove(`visible`)}else g.classList.remove(`visible`)}else g.classList.contains(`visible`)&&g.classList.remove(`visible`);if(t-A<120)return;A=t,m();let p=0,h=`Sun`;if(s?.mesh)s.mesh.getWorldPosition(E),n.getWorldPosition(D),p=D.distanceTo(E),s.data&&`name`in s.data&&typeof s.data.name==`string`&&(h=s.data.name);else if(l){h=l.name;let e=r.getVirtualPosition?.();p=e?l.getDistanceScene(e):l.distMly*1e6*(B/o8)}else{let e=r.getVirtualPosition?.();e?p=Math.hypot(e.x,e.y,e.z):(a.getWorldPosition(E),n.getWorldPosition(D),p=D.distanceTo(E))}let{distanceText:v,lightTimeText:y}=l8(p),w=C.date.toISOString().slice(0,10);if(b=h,x=v,S=w,_.textContent!==`${h} · ${v}`&&(_.textContent=`${h} · ${v}`),!e.showTelemetryStrip||o.classList.contains(`hidden`))return;c.textContent!==w&&(c.textContent=w),u.textContent!==h&&(u.textContent=h),d.textContent!==v&&(d.textContent=v);let T=`c · ${y}`;f.textContent!==T&&(f.textContent=T)},capturePhoto:w,toggleShortcuts:v}}var d8=[{type:`Total`,date:new Date(`2020-12-14T16:13:00Z`),region:`Chile · Argentina · South Atlantic`,duration:`2m 10s`,saros:142,highlight:`Swept across northern Patagonia under clear Andean skies.`},{type:`Total`,date:new Date(`2021-12-04T07:33:00Z`),region:`Antarctica · Southern Ocean`,duration:`1m 54s`,saros:152,highlight:`Rare west-to-east totality path across West Antarctica.`},{type:`Total`,date:new Date(`2023-04-20T04:17:00Z`),region:`Western Australia · Timor-Leste · Papua`,duration:`1m 16s`,saros:129,highlight:`Rare hybrid solar eclipse peaking as total over Exmouth, Australia.`},{type:`Total`,date:new Date(`2024-04-08T18:17:00Z`),region:`Mexico · United States · Eastern Canada`,duration:`4m 28s`,saros:139,highlight:`Great North American Eclipse viewed by tens of millions along totality.`},{type:`Total`,date:new Date(`2026-08-12T17:46:00Z`),region:`Greenland · Iceland · Spain · Balearics`,duration:`2m 18s`,saros:126,highlight:`First total solar eclipse visible from mainland Europe since 1999.`},{type:`Total`,date:new Date(`2027-08-02T10:07:00Z`),region:`Spain · Morocco · Egypt (Luxor) · Saudi Arabia`,duration:`6m 23s`,saros:136,highlight:`Longest totality on land of the 21st century, peaking over Luxor, Egypt.`},{type:`Total`,date:new Date(`2028-07-22T02:56:00Z`),region:`Australia (Sydney) · New Zealand`,duration:`5m 10s`,saros:146,highlight:`Totality crosses central Australia directly over downtown Sydney.`},{type:`Total`,date:new Date(`2030-11-25T06:51:00Z`),region:`Namibia · Botswana · South Africa · Australia`,duration:`3m 44s`,saros:133,highlight:`Spans southern Africa, the Indian Ocean, and southern Australia.`},{type:`Annular`,date:new Date(`2020-06-21T06:40:00Z`),region:`Central Africa · Arabian Peninsula · India · China`,duration:`0m 38s`,saros:137,highlight:`Ultra-thin summer solstice Ring of Fire covering 99.4% of the solar disc.`},{type:`Annular`,date:new Date(`2021-06-10T10:42:00Z`),region:`Canada · Greenland · North Pole · Siberia`,duration:`3m 51s`,saros:147,highlight:`Arctic Ring of Fire crossing directly over the geographic North Pole.`},{type:`Annular`,date:new Date(`2023-10-14T18:00:00Z`),region:`United States · Central America · Colombia · Brazil`,duration:`5m 17s`,saros:134,highlight:`Crossed the US Southwest, Yucatan Peninsula, and Amazon Basin.`},{type:`Annular`,date:new Date(`2024-10-02T18:45:00Z`),region:`Easter Island · Southern Chile · Argentina`,duration:`7m 25s`,saros:144,highlight:`Long Pacific Ring of Fire passing directly over Rapa Nui (Easter Island).`},{type:`Annular`,date:new Date(`2026-02-17T12:12:00Z`),region:`Antarctica · Southern Ocean`,duration:`2m 20s`,saros:121,highlight:`Remote polar annular eclipse visible over Concordia Research Station.`},{type:`Annular`,date:new Date(`2027-02-06T16:00:00Z`),region:`Chile · Argentina · South Atlantic · West Africa`,duration:`7m 51s`,saros:131,highlight:`Exceptionally long nearly-8-minute annularity across Patagonia and the Atlantic.`},{type:`Annular`,date:new Date(`2028-01-26T15:08:00Z`),region:`Galapagos · Ecuador · Brazil · Spain (Sunset)`,duration:`10m 27s`,saros:141,highlight:`One of the longest annular solar eclipses of the century (over 10 minutes).`},{type:`Annular`,date:new Date(`2030-06-01T06:28:00Z`),region:`North Africa · Greece · Turkey · Russia · Japan`,duration:`5m 21s`,saros:128,highlight:`Wide Eurasian Ring of Fire path from the Mediterranean to Hokkaido.`}];function f8(e,t,n,r){C.date=new Date(e.date),C.simulationSpeed=1;let i=window.uiState;i?.updateSpeedometer&&i.updateSpeedometer(),setTimeout(()=>{let i=r.find(e=>e.data.name===`Earth`);if(!i){L.error(`Earth not found`);return}i.mesh.updateWorldMatrix(!0,!1);let a=new G().setFromMatrixPosition(i.mesh.matrixWorld),o=i.moons?.find(e=>e.data.name===`Moon`),s,c;if(o?.mesh?(o.mesh.updateWorldMatrix(!0,!1),s=new G().setFromMatrixPosition(o.mesh.matrixWorld).sub(a)):s=i.mesh.position.clone().negate(),s.lengthSq()>1e-12){s.normalize();let e=new G(0,1,0),t=new G().crossVectors(e,s).normalize();c=s.clone().addScaledVector(t,.36).addScaledVector(e,.18).normalize()}ha({...i,type:`planet`},t,n,.72,c),L.log(`Navigating to event: ${e.type} - ${e.date.toISOString()}`)},100)}function p8(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function m8(e){let t=sa();return e.toLocaleDateString(t===`en`?`en-US`:t,{year:`numeric`,month:`short`,day:`numeric`,timeZone:`UTC`})}function h8(e,t,n,r,i){document.getElementById(`events-results-dropdown`)?.remove();let a=[...d8].sort((e,t)=>e.date.getTime()-t.date.getTime()),o=`all`,s=null,c=a,l=0,u=document.createElement(`div`);u.className=`finder-root events-root`,u.innerHTML=`
    <div class="finder-search-row">
      <span class="finder-search-icon" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/></svg>
      </span>
      <input type="text" id="events-search-input" class="finder-input" placeholder="Search year, region, Spain, USA, Total…" autocomplete="off" spellcheck="false" />
      <button type="button" class="finder-clear-btn" title="Clear search" aria-label="Clear search">×</button>
    </div>
    <div class="finder-filters" role="tablist" aria-label="Eclipse filters">
      <button type="button" class="finder-pill active" data-filter="all">All (${a.length})</button>
      <button type="button" class="finder-pill" data-filter="total">Total</button>
      <button type="button" class="finder-pill" data-filter="annular">Annular</button>
      <button type="button" class="finder-pill" data-filter="upcoming">Upcoming</button>
    </div>
    <div class="finder-body">
      <div class="finder-list events-list" role="listbox"></div>
      <div class="finder-detail events-detail" style="display:none;"></div>
    </div>
  `,e.appendChild(u);let d=u.querySelector(`#events-search-input`),f=u.querySelector(`.finder-clear-btn`),p=Array.from(u.querySelectorAll(`.finder-pill`)),m=u.querySelector(`.events-list`),h=u.querySelector(`.events-detail`);function g(){let e=d.value.trim().toLowerCase(),t=Date.now();return a.filter(n=>o===`total`&&n.type!==`Total`||o===`annular`&&n.type!==`Annular`||o===`upcoming`&&n.date.getTime()<t?!1:!e||`${n.type} ${m8(n.date)} ${n.date.getUTCFullYear()} ${n.region} ${n.highlight} saros ${n.saros}`.toLowerCase().includes(e))}function _(){m.querySelectorAll(`.finder-item`).forEach((e,t)=>{e.classList.toggle(`active`,t===l)})}function v(){if(s){m.style.display=`none`;return}if(c=g(),l=c.length>0?0:-1,m.innerHTML=``,m.style.display=`flex`,c.length===0){m.innerHTML=`<div class="finder-empty">No solar eclipses match “${p8(d.value.trim())}”</div>`;return}let e=Date.now();c.forEach((t,n)=>{let r=t.type===`Total`,i=t.date.getTime()>=e,a=document.createElement(`div`);a.className=`finder-item find-item${n===l?` active`:``}`,a.setAttribute(`role`,`option`),a.innerHTML=`
        <span class="eclipse-mini-icon ${r?`is-total`:`is-annular`}" aria-hidden="true"></span>
        <div class="finder-item-text">
          <div class="finder-item-name">${p8(m8(t.date))}${i?` <span class="event-upcoming-dot" title="Upcoming"></span>`:``}</div>
          <div class="finder-item-sub">${p8(t.region)} · ${p8(t.duration)}</div>
        </div>
        <span class="finder-item-badge ${r?`badge-total`:`badge-annular`}">${t.type}</span>
      `,a.onmouseenter=()=>{l=n,_()},a.onclick=()=>y(t),m.appendChild(a)})}function y(e){s=e;let i=e.type===`Total`,a=e.date.getTime()>=Date.now();m.style.display=`none`,h.style.display=`flex`,h.innerHTML=`
      <div class="finder-detail-topbar">
        <button type="button" class="finder-back-btn">← All Eclipses</button>
        <span class="finder-detail-badge ${i?`badge-total`:`badge-annular`}">${e.type} Solar Eclipse</span>
      </div>
      <div class="finder-hero">
        <div class="finder-media-box eclipse-visual-box">
          <div class="eclipse-hero-glyph ${i?`is-total`:`is-annular`}">
            <div class="eclipse-corona"></div>
            <div class="eclipse-moon"></div>
          </div>
        </div>
        <div class="finder-hero-info">
          <div class="finder-hero-title">${p8(m8(e.date))}</div>
          <div class="finder-hero-desc">${p8(e.highlight)}</div>
          <div class="finder-actions">
            <button type="button" id="btn-go-to-event" class="finder-btn finder-btn-primary">🌒 Jump to Eclipse</button>
            <button type="button" id="btn-toggle-shadow" class="finder-btn" title="Toggle Moon eclipse shadow: Realistic → Highlight (umbra/penumbra rings) → Off"></button>
          </div>
        </div>
      </div>
      <div class="finder-stats-grid">
        <div class="finder-stat" style="grid-column: 1 / -1;">
          <span class="finder-stat-label">Path / Region</span>
          <span class="finder-stat-value" title="${p8(e.region)}">${p8(e.region)}</span>
        </div>
        <div class="finder-stat">
          <span class="finder-stat-label">Max Duration</span>
          <span class="finder-stat-value">${p8(e.duration)}</span>
        </div>
        <div class="finder-stat">
          <span class="finder-stat-label">Greatest Eclipse</span>
          <span class="finder-stat-value">${p8(function(e){return`${e.toISOString().slice(11,16)} UTC`}(e.date))}</span>
        </div>
        <div class="finder-stat">
          <span class="finder-stat-label">Saros Cycle</span>
          <span class="finder-stat-value">Saros ${e.saros}</span>
        </div>
        <div class="finder-stat">
          <span class="finder-stat-label">Eclipse Type</span>
          <span class="finder-stat-value">${i?`Total (Umbra)`:`Annular (Ring of Fire)`}</span>
        </div>
        <div class="finder-stat">
          <span class="finder-stat-label">Timeline</span>
          <span class="finder-stat-value">${a?`Upcoming`:`Historical`}</span>
        </div>
      </div>
    `;let o=h.querySelector(`.finder-back-btn`),c=h.querySelector(`#btn-go-to-event`),l=h.querySelector(`#btn-toggle-shadow`),u=()=>{let e=C.eclipseShadowMode;e===`highlight`?(l.textContent=`🎯 Shadow: Highlight`,l.classList.add(`active`)):e===`off`?(l.textContent=`☀️ Shadow: Off`,l.classList.remove(`active`)):(l.textContent=`🌑 Shadow: Realistic`,l.classList.remove(`active`))};u(),l.onclick=()=>{let e=[`realistic`,`highlight`,`off`],t=e[(e.indexOf(C.eclipseShadowMode)+1)%e.length];C.eclipseShadowMode=t,u(),ds()},window.addEventListener(ms,()=>{document.body.contains(l)&&u()}),o.onclick=()=>{s=null,h.style.display=`none`,v()},c.onclick=()=>{t&&n&&(f8(e,t,n,r),c.textContent=`✓ Jumping to ${e.date.getUTCFullYear()}…`,setTimeout(()=>{document.body.contains(c)&&(c.textContent=`🌒 Jump to Eclipse`)},1600))}}d.addEventListener(`input`,()=>{f.style.display=d.value.length>0?`flex`:`none`,s&&(s=null,h.style.display=`none`),v()}),d.addEventListener(`keydown`,e=>{e.key===`Escape`?(d.value=``,f.style.display=`none`,s=null,h.style.display=`none`,v()):s?e.key===`Enter`&&f8(s,t,n,r):c.length!==0&&(e.key===`ArrowDown`?(e.preventDefault(),l=(l+1)%c.length,_(),m.children[l]?.scrollIntoView({block:`nearest`})):e.key===`ArrowUp`?(e.preventDefault(),l=(l-1+c.length)%c.length,_(),m.children[l]?.scrollIntoView({block:`nearest`})):e.key===`Enter`&&l>=0&&(e.preventDefault(),y(c[l])))}),f.onclick=()=>{d.value=``,f.style.display=`none`,s=null,h.style.display=`none`,v(),d.focus()},p.forEach(e=>{e.onclick=()=>{o=e.dataset.filter||`all`,p.forEach(t=>{t.classList.toggle(`active`,t===e)}),s=null,h.style.display=`none`,v()}}),u.dataset.eventCount=String(a.length),a[0]&&(u.dataset.firstEvent=function(e){let t=e.date.toLocaleDateString(`en-US`,{year:`numeric`,month:`short`,day:`numeric`});return`${e.type} Solar Eclipse — ${t}`}(a[0])),window.addEventListener(ln,()=>{document.body.contains(u)&&(s?y(s):v())}),v()}var g8=new Map,_8=new Map,ex={Sun:`Sun`,Mercury:`Mercury (planet)`,Venus:`Venus`,Earth:`Earth`,Mars:`Mars`,Jupiter:`Jupiter`,Saturn:`Saturn`,Uranus:`Uranus`,Neptune:`Neptune`,Pluto:`Pluto`,Ceres:`Ceres (dwarf planet)`,Eris:`Eris (dwarf planet)`,Haumea:`Haumea`,Makemake:`Makemake`,Sedna:`90377 Sedna`,Quaoar:`50000 Quaoar`,Gonggong:`225088 Gonggong`,Orcus:`90482 Orcus`,Chariklo:`10199 Chariklo`,Arrokoth:`486958 Arrokoth`,"Planet Nine":`Planet Nine`,Styx:`Styx (moon)`,Nix:`Nix (moon)`,Kerberos:`Kerberos (moon)`,Hydra:`Hydra (moon)`,Hiʻiaka:`Hiʻiaka (moon)`,Namaka:`Namaka (moon)`,Dysnomia:`Dysnomia (moon)`,"MK 2":`S/2015 (136472) 1`,Weywot:`Weywot`,Vanth:`Vanth (moon)`,Xiangliu:`Xiangliu (moon)`,Moon:`Moon`,"Tesla Roadster":`Elon Musk's Tesla Roadster`,"67P/Churyumov–Gerasimenko":`67P/Churyumov–Gerasimenko`,"67P/Churyumov-Gerasimenko":`67P/Churyumov–Gerasimenko`,"Halley's Comet":`Halley's Comet`,"1P/Halley":`Halley's Comet`,"Comet Hale–Bopp":`Comet Hale–Bopp`,"C/1995 O1 (Hale-Bopp)":`Comet Hale–Bopp`,"Comet NEOWISE":`Comet NEOWISE`,"C/2020 F3 (NEOWISE)":`Comet NEOWISE`,"C/2023 A3 (Tsuchinshan–ATLAS)":`C/2023 A3 (Tsuchinshan–ATLAS)`,"C/2023 A3 (Tsuchinshan-ATLAS)":`C/2023 A3 (Tsuchinshan–ATLAS)`,"Comet Shoemaker–Levy 9":`Comet Shoemaker–Levy 9`,"D/1993 F2 (Shoemaker-Levy 9)":`Comet Shoemaker–Levy 9`,"101955 Bennu":`101955 Bennu`,"162173 Ryugu":`162173 Ryugu`,"16 Psyche":`16 Psyche`,"65803 Didymos":`65803 Didymos`,"65803 Didymos & Dimorphos":`65803 Didymos`,"243 Ida":`243 Ida`,"243 Ida & Dactyl":`243 Ida`,"25143 Itokawa":`25143 Itokawa`,"433 Eros":`433 Eros`,"99942 Apophis":`99942 Apophis`,ʻOumuamua:`ʻOumuamua`,"1I/ʻOumuamua":`ʻOumuamua`,"2I/Borisov":`2I/Borisov`,"Sgr A*":`Sagittarius A*`,"Sagittarius A* (Galactic Center)":`Sagittarius A*`,"Cygnus X-1 (Black Hole Binary)":`Cygnus X-1`,"Gaia BH1 (Nearest Black Hole)":`Gaia BH1`,"Gaia BH3 (33 M☉ Black Hole)":`Gaia BH3`,"V404 Cygni (Microquasar)":`V404 Cygni`,"Crab Pulsar (PSR B0531+21)":`Crab Pulsar`,"Vela Pulsar (PSR B0833-45)":`Vela Pulsar`,"SGR 1806-20 (Magnetar)":`SGR 1806-20`,"Alpha Centauri A/B + Proxima":`Alpha Centauri`,"Sirius A + Sirius B (White Dwarf)":`Sirius`,"Eta Carinae (Homunculus Nebula)":`Eta Carinae`,"WR 104 (Wolf-Rayet Pinwheel)":`WR 104`,"Stephenson 2-18 (Red Hypergiant)":`Stephenson 2-18`,"UY Scuti (Red Supergiant)":`UY Scuti`,"Barnard 33 — Horsehead Nebula":`Horsehead Nebula`,"NGC 2237 — Rosette Nebula":`Rosette Nebula`,"NGC 6992 — Veil Nebula (Cygnus Loop)":`Veil Nebula`,"NGC 6543 — Cat's Eye Nebula":`Cat's Eye Nebula`,"30 Doradus — Tarantula Nebula (LMC)":`Tarantula Nebula`,"Laniakea Supercluster":`Laniakea Supercluster`,"3C 273 (Nearest Bright Quasar)":`3C 273`,"TON 618 (Hyperluminous Quasar)":`TON 618`,LMC:`Large Magellanic Cloud`,SMC:`Small Magellanic Cloud`,"NGC 5139":`Omega Centauri`,"ω Centauri (NGC 5139)":`Omega Centauri`,"M13 Hercules Cluster":`Messier 13`,"M13 — Great Hercules Cluster":`Messier 13`,"Andromeda Galaxy (M31)":`Andromeda Galaxy`,"Triangulum Galaxy (M33)":`Triangulum Galaxy`,"Bode's Galaxy (M81)":`Messier 81`,"Cigar Galaxy (M82)":`Messier 82`,"Centaurus A (NGC 5128)":`Centaurus A`,"Sculptor Galaxy (NGC 253)":`Sculptor Galaxy`,"Pinwheel Galaxy (M101)":`Pinwheel Galaxy`,"Whirlpool Galaxy (M51)":`Whirlpool Galaxy`,"Sombrero Galaxy (M104)":`Sombrero Galaxy`,"Virgo A (M87)":`Messier 87`,"Coma Cluster (Abell 1656)":`Coma Cluster`,"Great Attractor / Norma Cluster":`Great Attractor`,"NGC 7293 — Helix Nebula":`Helix Nebula`,"NGC 3372 — Carina Nebula":`Carina Nebula`,"Double Cluster (h & χ Persei)":`Double Cluster`,"Starbase (Boca Chica)":`SpaceX Starbase`,"Guiana Space Centre (Kourou)":`Guiana Space Centre`,"Goldstone (DSN)":`Goldstone Deep Space Communications Complex`,"Madrid (DSN)":`Madrid Deep Space Communications Complex`,"Canberra (DSN)":`Canberra Deep Space Communication Complex`,"Apollo 11 (Tranquility Base)":`Apollo 11`,"Apollo 17 (Taurus-Littrow)":`Apollo 17`,"Perseverance Rover (Jezero Crater)":`Perseverance (rover)`,"Ingenuity Helicopter (Jezero Crater)":`Ingenuity (helicopter)`,"Viking 1 Lander (Chryse Planitia)":`Viking 1`,"International Space Station (ISS)":`International Space Station`,"James Webb Space Telescope (JWST)":`James Webb Space Telescope`,"Tiangong Space Station (CSS)":`Tiangong space station`,"DSCOVR (Deep Space Climate Observatory)":`Deep Space Climate Observatory`,"MESSENGER (Mercury Orbiter)":`MESSENGER`,"Magellan (Venus Radar Mapper)":`Magellan (spacecraft)`,"Lunar Reconnaissance Orbiter (LRO)":`Lunar Reconnaissance Orbiter`,"Mars Reconnaissance Orbiter (MRO)":`Mars Reconnaissance Orbiter`,Pollux:`Pollux (star)`,Castor:`Castor (star)`,Atlas:`Atlas (star)`,Electra:`Electra (star)`,Maia:`Maia (star)`,Merope:`Merope (star)`,Taygeta:`Taygeta (star)`,Mimosa:`Beta Crucis`,Hadar:`Beta Centauri`,Polaris:`Polaris`,Rigel:`Rigel`,Sirius:`Sirius`,Vega:`Vega`,Betelgeuse:`Betelgeuse`,Antares:`Antares`,Arcturus:`Arcturus`,Capella:`Capella`,Aldebaran:`Aldebaran`,Spica:`Spica`,Altair:`Altair`,Deneb:`Deneb`,Fomalhaut:`Fomalhaut`,Procyon:`Procyon`,Regulus:`Regulus`,"Alpha Centauri":`Alpha Centauri`,"Proxima Centauri":`Proxima Centauri`,"Barnard's Star":`Barnard's Star`},tx={sun:`sun.webp`,mercury:`mercury.webp`,venus:`venus.webp`,earth:`earth.webp`,mars:`mars.webp`,jupiter:`jupiter.webp`,saturn:`saturn.webp`,uranus:`uranus.webp`,neptune:`neptune.webp`,pluto:`pluto.webp`,charon:`charon.webp`,ceres:`ceres.webp`,vesta:`vesta.webp`,eris:`eris.webp`,haumea:`haumea.webp`,makemake:`makemake.webp`,moon:`moon.webp`,io:`io.webp`,europa:`europa.webp`,ganymede:`ganymede.webp`,callisto:`callisto.webp`,titan:`titan.webp`,enceladus:`enceladus.webp`,rhea:`rhea.webp`,dione:`dione.webp`,tethys:`tethys.webp`,mimas:`mimas.webp`,iapetus:`iapetus.webp`,phoebe:`phoebe.webp`,ariel:`ariel.webp`,umbriel:`umbriel.webp`,titania:`titania.webp`,oberon:`oberon.webp`,puck:`puck.webp`,triton:`triton.webp`,proteus:`proteus.webp`,larissa:`larissa.webp`,phobos:`phobos.webp`,amalthea:`amalthea.webp`};function nx(e){switch((e||``).trim().toUpperCase()[0]){case`O`:return`#8bb4ff`;case`B`:return`#a9c8ff`;case`A`:return`#dceaff`;case`F`:return`#fff5e4`;case`G`:return`#ffe29a`;case`K`:return`#ffb469`;case`M`:return`#ff7948`;case`C`:case`S`:return`#ff6438`;default:return`#d6e6ff`}}function rx(e){let t=(e||``).toLowerCase();return t.includes(`galaxy`)?`#8fc4ff`:t.includes(`planetary`)?`#4ef2d8`:t.includes(`nebula`)||t.includes(`supernova`)||t.includes(`h ii`)?`#ff79b0`:t.includes(`globular`)?`#ffd68a`:t.includes(`cluster`)?`#9cd4ff`:t.includes(`black hole`)?`#ffbb55`:`#79c6ff`}function ix(e,t,n){if(n&&ex[n])return{primary:ex[n]};if(ex[t])return{primary:ex[t]};if(e===`dso`){let e=n||t,r=/^M(\d{1,3})$/i.exec(e.trim());if(r)return{primary:`Messier ${r[1]}`};let i=t.split(/\s+—\s+/);if(i.length>1)return{primary:i[1].trim(),fallback:i[0].trim()};let a=t.replace(/\s*\([^)]*\)\s*$/,``).trim();return a&&a!==t?{primary:a,fallback:t}:{primary:t}}return e===`moon`?{primary:`${t} (moon)`,fallback:t}:e===`dwarf`?{primary:`${t} (dwarf planet)`,fallback:t}:e===`planet`?{primary:t,fallback:`${t} (planet)`}:e===`star`?/^(HIP|HD|HR|TYC|GAIA)\s*\d+/i.test(t.trim())?null:{primary:t,fallback:`${t} (star)`}:{primary:t}}async function ax(e,t=`en`){let n=`https://${t}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(e.replace(/ /g,`_`))}`;try{let r=await fetch(n,{headers:{Accept:`application/json`}});if(!r.ok)return{result:null,isDisambiguation:!1};let i=await r.json();return i.type===`disambiguation`?{result:null,isDisambiguation:!0}:{result:{imageUrl:i.thumbnail?.source??null,extract:i.extract?sx(i.extract,t===`zh`||t===`ja`?180:420):null,pageUrl:i.content_urls?.desktop?.page??null,title:i.title??e},isDisambiguation:!1}}catch{return{result:null,isDisambiguation:!1}}}async function ox(e,t){if(t===`en`)return e;try{let n=`https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(e)}&prop=langlinks&lllang=${encodeURIComponent(t)}&redirects=1&format=json&origin=*`,r=await fetch(n);if(!r.ok)return null;let i=(await r.json()).query?.pages;if(!i)return null;for(let e of Object.values(i)){let t=e.langlinks?.[0]?.[`*`];if(t)return t}}catch{}return null}function sx(e,t){let n=e.replace(/\s+/g,` `).trim();if(n.length<=t)return n;let r=n.slice(0,t),i=Math.max(r.lastIndexOf(`. `),r.lastIndexOf(`。`));if(i>=Math.min(60,Math.floor(t*.3)))return r.slice(0,i+1);let a=n.indexOf(`. `),o=n.indexOf(`。`),s=a>0&&o>0?Math.min(a,o):Math.max(a,o);if(s>0&&s<=t+140)return n.slice(0,s+1);let c=r.lastIndexOf(` `);return`${(c>80?r.slice(0,c):r).replace(/[.,;:\s]+$/,``)}…`}function cx(e,t,n){let r=ix(e,t,n);if(!r)return Promise.resolve({imageUrl:null,extract:null,pageUrl:null,title:null});let i=sa(),a=`${i}:${e}:${r.primary}`,o=g8.get(a);if(o)return Promise.resolve(o);let s=_8.get(a);if(s)return s;let c=(async()=>{if(i!==`en`){let e=await ox(r.primary,i)??(r.fallback?await ox(r.fallback,i):null);if(e){let t=await ax(e,i);if(t.result&&t.result.extract){if(!t.result.imageUrl){let e=await ax(r.primary,`en`);e.result?.imageUrl&&(t.result.imageUrl=e.result.imageUrl)}return g8.set(a,t.result),t.result}}}let e=await ax(r.primary,`en`);if(e.result&&(e.result.imageUrl||e.result.extract))return g8.set(a,e.result),e.result;if(r.fallback){let e=await ax(r.fallback,`en`);if(e.result)return g8.set(a,e.result),e.result}let t={imageUrl:null,extract:null,pageUrl:null,title:null};return g8.set(a,t),t})().finally(()=>{_8.delete(a)});return _8.set(a,c),c}var lx=null,ux=!1,dx=null,fx=!1,px=null,mx=!1,hx=null,gx=!1;function _x(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function e5(e){let t=[],n=e.radius*6371;if(t.push({label:`Radius`,value:e.name===`Earth`?`${a6(n)} km`:`${a6(n)} km (${a6(e.radius)}× ⊕)`}),e.details&&typeof e.details.mass==`number`){let n=e.details.mass/597e22,r=e.name===`Earth`?``:` (${n<.01?i6(n):a6(n)}× ⊕)`;t.push({label:`Mass`,value:`${i6(e.details.mass)} kg${r}`})}let r=s6(e);if(r?.distanceAU&&t.push({label:`Dist to Earth`,value:`${r.distanceAU} AU`}),r?.lightTime&&t.push({label:`Light Time`,value:`${r.lightTime} min`}),e.period){let n=e.period/365.25;t.push({label:`Orbital Period`,value:n>=2?`${n.toFixed(1)} yr (${Math.round(e.period).toLocaleString()} d)`:`${a6(e.period)} days`})}return e.details?.temp&&t.push({label:`Temperature`,value:e.details.temp}),e.details?.gravity&&t.push({label:`Gravity`,value:o6(e.details.gravity)}),e.details?.solarDay?t.push({label:`Day Length`,value:e.details.solarDay}):e.details?.siderealDay&&t.push({label:`Rotation`,value:e.details.siderealDay}),t.slice(0,8)}function t5(e,t){let n=[{label:`Orbiting`,value:t}];if(e.diameter&&n.push({label:`Diameter`,value:`${a6(e.diameter)} km`}),e.period&&n.push({label:`Orbital Period`,value:`${e.period.toFixed(2)} days`}),e.mass){let t=typeof e.mass==`number`?i6(e.mass):e.mass;n.push({label:`Mass`,value:`${t} kg`})}return e.gravity&&n.push({label:`Gravity`,value:o6(e.gravity)}),e.meanTemp&&n.push({label:`Mean Temp`,value:`${e.meanTemp} K`}),e.discoveryYear&&n.push({label:`Discovered`,value:e.discoveredBy?`${e.discoveryYear} (${e.discoveredBy})`:`${e.discoveryYear}`}),n.slice(0,8)}function n5(e){let t=[];if(e.distance){let n=e.distance*3.26156;t.push({label:`Distance`,value:`${n.toLocaleString(`en-US`,{maximumFractionDigits:n<20?2:1})} ly`})}if(e.spectralType&&t.push({label:`Spectral Class`,value:e.spectralType}),e.mag!==void 0&&t.push({label:`Apparent Mag`,value:e.mag.toFixed(2)}),e.constellation){let n=n6[e.constellation]||e.constellation;t.push({label:`Constellation`,value:`${n} (${e.constellation})`})}e.luminosity&&t.push({label:`Luminosity`,value:`${e.luminosity.toLocaleString(`en-US`,{maximumFractionDigits:2})} L☉`}),e.temperature&&t.push({label:`Surface Temp`,value:`${Math.round(e.temperature).toLocaleString(`en-US`)} K`}),e.radius&&t.push({label:`Radius`,value:`${e.radius.toLocaleString(`en-US`,{maximumFractionDigits:2})} R☉`});let n=[e.hip?`HIP ${e.hip}`:``,e.hd?`HD ${e.hd}`:``].filter(Boolean).join(` · `);return n&&t.push({label:`Catalog`,value:n}),t.slice(0,8)}function r5(e){let t=e.distLy>=1e6?`${(e.distLy/1e6).toLocaleString(`en-US`,{maximumFractionDigits:2})} Mly`:`${e.distLy.toLocaleString(`en-US`)} ly`;return[{label:`Catalog`,value:e.desig?`${e.id} (${e.desig})`:e.id},{label:`Object Type`,value:e.type},{label:`Distance`,value:t},{label:`Apparent Mag`,value:e.mag.toFixed(1)},{label:`Angular Size`,value:`${e.sizeArcmin}'`},{label:`RA / Dec (J2000)`,value:`${e.ra.toFixed(1)}° / ${e.dec>=0?`+`:``}${e.dec.toFixed(1)}°`}]}var i5=[`Sun`,`Earth`,`Moon`,`Mars`,`Jupiter`,`Saturn`,`Neptune`,`Titan`,`Europa`,`Sirius`,`Betelgeuse`,`M31`,`M42`,`Sgr A*`];function a5(e,t,n,i,a,o){document.getElementById(`find-results-dropdown`)?.remove();let c=`all`,l=null,u=[],f=-1,p=0,m=document.createElement(`div`);m.className=`finder-root`,m.innerHTML=`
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
  `,e.appendChild(m);let g=m.querySelector(`#finder-search-input`),_=m.querySelector(`.finder-clear-btn`),y=Array.from(m.querySelectorAll(`.finder-pill`)),b=m.querySelector(`.finder-highlights`),w=m.querySelector(`.finder-list`),T=m.querySelector(`.finder-detail`);function E(e,t){return{id:`exo-planet:${e.host}:${t.name}`,name:t.name,wikiName:t.name,kind:`planet`,badge:`Exoplanet`,subtitle:`${e.host} · ${e.distPc.toFixed(1)} pc · ${t.periodDays?`${t.periodDays.toFixed(1)} d`:`${(t.aAu??0).toFixed(3)} AU`}`,color:`#6ce8c2`,fallbackSummary:`Confirmed exoplanet ${t.name} orbiting ${e.host} (${(e.distPc*3.26156).toFixed(1)} light-years away) at ${(t.aAu??0).toFixed(3)} AU.`,object:{mesh:n,data:{name:t.name,radius:1},type:`planet`},getFacts:()=>[{label:`Host Star`,value:e.host},{label:`Distance`,value:`${(e.distPc*3.26156).toFixed(1)} ly`},{label:`Semi-Major Axis`,value:t.aAu?`${t.aAu.toFixed(4)} AU`:`—`},{label:`Orbital Period`,value:t.periodDays?`${t.periodDays.toFixed(2)} d`:`—`},{label:`Radius`,value:t.radiusEarth?`${t.radiusEarth.toFixed(2)} R⊕`:`—`},{label:`Eq. Temp`,value:t.eqTempK?`${Math.round(t.eqTempK)} K`:`—`}],customGoTo:()=>{a&&o&&as(e,t.name,a,o)}}}function D(e){return{id:`exo:${e.host}`,name:`${e.host} (${e.planets.length} exoplanets)`,wikiName:e.host,kind:`star`,badge:`Exoplanet System`,subtitle:`${e.distPc.toFixed(1)} pc · ${e.planets.map(e=>e.name).slice(0,3).join(`, `)}`,color:`#4de0a8`,fallbackSummary:`Confirmed NASA exoplanet system ${e.host} at ${(e.distPc*3.26156).toFixed(1)} light-years hosting ${e.planets.length} known planet(s).`,object:{mesh:n,data:{name:e.host,radius:5},type:`star`},getFacts:()=>[{label:`Distance`,value:`${(e.distPc*3.26156).toFixed(1)} ly`},{label:`Planets`,value:String(e.planets.length)},{label:`Innermost a`,value:`${(e.planets[0]?.aAu??0).toFixed(3)} AU`},{label:`Eq. Temp`,value:e.planets[0]?.eqTempK?`${e.planets[0].eqTempK} K`:`—`}],customGoTo:()=>{a&&o&&s(e,a,o)}}}function k(){return{id:`sun`,name:`Sun`,wikiName:`Sun`,kind:`sun`,badge:`G2V Star`,subtitle:`Solar System Center`,color:`#ffdd66`,fallbackSummary:`Our G2V main-sequence star containing 99.86% of the Solar System’s mass, radiating energy from core nuclear fusion.`,object:{mesh:n,data:{name:`Sun`,radius:5},type:`sun`},getFacts:()=>{let e=r6.fields.slice(0,6),t=c6();return t?.distanceAU&&e.push({label:`Dist to Earth`,value:`${t.distanceAU} AU`}),t?.lightTime&&e.push({label:`Light Time`,value:`${t.lightTime} min`}),e.slice(0,8)},spectralType:`G2V`}}function A(e){var t;let n=e.data.type===`dwarf`,r=n?`Dwarf Planet`:e.data.category||`Planet`,i=e.data.period?`${(e.data.period/365.25).toFixed(1)} yr`:``,a=e.data.details?.temp?` · ${e.data.details.temp}`:``;return{id:`planet:${e.data.name}`,name:e.data.name,wikiName:e.data.name,kind:n?`dwarf`:`planet`,badge:r,subtitle:`${r}${i?` · ${i}`:``}${a}`,color:typeof(t=e.data.color)==`string`?t:typeof t==`number`?`#${t.toString(16).padStart(6,`0`)}`:`#7cc8ff`,fallbackSummary:`${e.data.name} is a ${r.toLowerCase()} in our Solar System with a radius of ${a6(e.data.radius*6371)} km.`,object:{mesh:e.mesh,data:e.data,type:`planet`},getFacts:()=>e5(e.data),planetWrapper:e}}function j(e,t){return{id:`moon:${t}:${e.data.name}`,name:e.data.name,wikiName:e.data.name,kind:`moon`,badge:`Moon of ${t}`,subtitle:`Moon of ${t}${e.data.diameter?` · ⌀ ${a6(e.data.diameter)} km`:``}`,color:`#cfd8e6`,fallbackSummary:`${e.data.name} is a natural satellite orbiting ${t} with an orbital period of ${e.data.period.toFixed(2)} days.`,object:{mesh:e.mesh,data:e.data,type:`moon`},getFacts:()=>t5(e.data,t),moonData:e.data}}let P={M31:`m31`,M33:`m33`,M13:`m13`,M51:`m51`,M81:`m81`,M82:`m82`,M87:`m87`,M101:`m101`,M104:`m104`,LMC:`lmc`,SMC:`smc`,"NGC 5128":`cen_a`,"NGC 5139":`omega_cen`,"NGC 253":`ngc253`};function F(e,t){let n=new J;n.position.set((e.dirX??0)*s3,(e.dirY??0)*s3,(e.dirZ??0)*s3);let r=e.name&&e.name!==e.id?`${e.id} — ${e.name}`:e.id,i=e.distLy>=1e6?`${(e.distLy/1e6).toFixed(1)} Mly`:`${e.distLy.toLocaleString(`en-US`)} ly`,a=rs(e.id),s=P[e.id.toUpperCase()],c={id:`dso:${e.id}`,name:r,wikiName:e.name&&e.name!==e.id?e.name:e.id,catalogId:e.id,kind:`dso`,badge:a?`${e.type||`Deep Sky`} · 3D`:e.type||`Deep Sky`,subtitle:`${e.type} · ${i} · mag ${e.mag.toFixed(1)}`,color:rx(e.type),fallbackSummary:`${r} is a ${e.type.toLowerCase()} located approximately ${i} from Earth (apparent magnitude ${e.mag.toFixed(1)}).`,object:{mesh:n,data:{name:r,radius:1},type:`star`,onSelect:()=>{t&&!t.visible&&(t.visible=!0,C.showDeepSky=!0,ds())}},getFacts:()=>r5(e),dsoType:e.type,customGoTo:()=>{o&&(a&&on(a,o)||s&&di(s,o)||(t&&(t.visible=!0),C.showDeepSky=!0,ds(),de(c),so(`Centered on ${r} (Sky Chart)`)))}};return c}function I(e){let t=typeof e.bayer==`string`?e.bayer:``,n=typeof e.constellation==`string`?e.constellation:``,r=t&&n?`${t} ${n}`:t,i=e.name||r||(e.hd?`HD ${e.hd}`:`HIP ${e.hip}`),a=(e.x??0)*B,o=(e.z??0)*B,s=-(e.y??0)*B,c=new J;c.position.set(a,o,s);let l=e.distance?e.distance*3.26156:null,u=l?`${l.toLocaleString(`en-US`,{maximumFractionDigits:+(l<20)})} ly`:``,d=n?n6[n]||n:``,f=e.spectralType||`Star`;return{id:`star:${e.id??i}`,name:i,wikiName:e.name||i,kind:`star`,badge:f,subtitle:[f,u,d].filter(Boolean).join(` · `),color:nx(e.spectralType),fallbackSummary:`${i} is a ${f} star${d?` in ${d}`:``}${u?`, located ${u} from the Solar System`:``}.`,object:{mesh:c,data:{name:i,radius:e.radius||1},type:`star`},getFacts:()=>n5(e),starData:e,spectralType:e.spectralType}}function ne(e){let t=e.kind===`black_hole`,n=e.x*B,r=e.z*B,i=-e.y*B,s=new J;s.position.set(n,r,i);let c=e.distPc*3.26156,l=`${c.toLocaleString(`en-US`,{maximumFractionDigits:c<30?2:0})} ly`,u=e.periodDays>=730?`${(e.periodDays/365.25).toFixed(1)} yr`:`${e.periodDays.toFixed(1)} d`;return{id:`dr4bin:${e.id}`,name:e.name,wikiName:e.name.replace(/\s*A\s*\/\s*B/i,``).replace(/^Gaia-BH(\d+)/i,`Gaia BH$1`),kind:`star`,badge:t?`Gaia DR4 BH (${e.secondary.mass.toFixed(1)} M☉)`:`3D Binary · DR4`,subtitle:t?`Black Hole Binary · ${l} · P=${u}`:`${e.primary.spec} + ${e.secondary.spec} · ${l} · P=${u}`,color:t?`#b68cff`:nx(e.primary.spec),fallbackSummary:e.summary,object:{mesh:s,data:{name:e.name,radius:5},type:`star`},spectralType:e.primary.spec,getFacts:()=>[{label:`Distance`,value:l},{label:`Primary`,value:`${e.primary.spec} (${e.primary.mass.toFixed(2)} M☉)`},{label:t?`Black Hole`:`Companion`,value:t?`${e.secondary.mass.toFixed(1)} M☉ (Dormant BH)`:`${e.secondary.spec} (${e.secondary.mass.toFixed(2)} M☉)`},{label:`Orbital Period`,value:u},{label:`Eccentricity`,value:e.ecc.toFixed(3)},{label:`Semi-Major Axis`,value:`${e.semiMajorAxisAU.toFixed(2)} AU`},{label:`Catalog`,value:e.catalog}],customGoTo:()=>{if(!a||!o)return;let n=i_();if(!n)return;C.enableBinaryStarOrbits=!0,ig()?.clear();let r=n.activateSystem(e);ha(r,a,o),so(t?`🕳️ ${e.name} · ${e.secondary.mass.toFixed(1)} M☉ Gaia DR4 Black Hole Binary`:`✨ ${e.name} · 3D Keplerian Binary Orbit`)}}}function L(e){let t=H(ma(e.category)),n=e.category===`launchpad`?`#bba0ff`:e.category===`dsn`?`#6ef2a8`:e.category===`lander`?`#ff9a6e`:e.category===`telescope`?`#ffdf80`:`#7ef5ff`,r=e.country??e.agency;return{id:`fleet:${e.id}`,name:e.name,wikiName:e.name.replace(/\s*\(.*?\)\s*/g,``).trim(),kind:`dso`,badge:t,subtitle:`${H(e.parentBody)} · ${r??t}`,color:n,fallbackSummary:e.summary,object:{mesh:e.mesh,data:{name:e.name,radius:1},type:`planet`},getFacts:()=>[{label:H(`Parent Body`),value:H(e.parentBody)},{label:H(`Category`),value:t},...r?[{label:e.country?H(`Location`):H(`Agency`),value:r}]:[],...e.surface?[{label:H(`Coordinates`),value:M(e.surface.latDeg,e.surface.lonDeg)}]:[],{label:H(`Size`),value:`${e.realSizeMeters} m`}],customGoTo:()=>{a&&o&&ee(e,a,o)},customLookAt:()=>{if(!a||!o)return;let t=ht(e,a);if(!t)return;oa()&&na(o);let n=o.localToWorld?.(t)??t;o.setVirtualTarget?o.setVirtualTarget(n):(o.target.copy(n),a.lookAt(n)),o.update()}}}function ie(e,r){let s=e.trim().toLowerCase(),l=[],u=sa()!==`en`,f=e=>g3(e,s,H,u);if((r===`all`||r===`stars`||r===`planets`)&&n.visible){let e=f(`Sun`);e>0&&(s.length>0||r===`planets`)&&l.push({entry:k(),rank:e+25})}if((r===`all`||r===`planets`)&&t.forEach(e=>{if(!e.mesh.visible)return;let t=Math.max(f(e.data.name),f(e.data.category||``));t>0&&l.push({entry:A(e),rank:t+(e.data.type===`dwarf`?8:20)})}),(r===`all`||r===`moons`)&&t.forEach(e=>{e.moons&&e.moons.forEach(t=>{let n=Math.max(f(t.data.name),s?f(e.data.name)*.5:0);if(n>0){let r=t.data.category===`largest`?14:t.data.category===`major`?10:6;l.push({entry:j(t,e.data.name),rank:n+r})}})}),r===`all`||r===`dso`){let e=i.value?.userData?.deepSkyGroup,t=e?.userData?.dsoData;if(t&&t.length>0){let n=0,i=r===`dso`&&!s?30:18;for(let r=0;r<t.length&&n<i;r++){let i=t[r],a=Math.max(f(i.id),f(i.name||``),f(i.desig||``),f(i.type||``));a>0&&(l.push({entry:F(i,e),rank:a+(i.mag<6?12:4)}),n++)}}}if((r===`all`||r===`stars`)&&i.value?.userData.starData){let e=i.value.userData.starData,t=0;for(let n=0;n<e.length&&t<24;n++){let r=e[n];if(!s){if(!r.name)continue;l.push({entry:I(r),rank:30-(r.mag??5)}),t++;continue}let i=r.name||``,a=typeof r.bayer==`string`?r.bayer:``,o=typeof r.constellation==`string`?r.constellation:``,c=a&&o?`${a} ${o}`:a,u=r.flamsteed?`${String(r.flamsteed)}${o?` ${o}`:``}`:``,d=r.hip?`hip ${r.hip}`:``,p=r.hd?`hd ${r.hd}`:``,m=0,h=i?f(i):0;h>0&&(m=Math.max(m,h+15)),c&&(m=Math.max(m,f(c))),u&&(m=Math.max(m,f(u))),d&&d.includes(s)&&(m=Math.max(m,50)),p&&p.includes(s)&&(m=Math.max(m,50)),(String(r.hip)===s||String(r.hd)===s)&&(m=Math.max(m,85)),m>0&&(l.push({entry:I(r),rank:m+Math.max(0,6-(r.mag??6))}),t++)}}if(r===`all`||r===`stars`){if(px){let e=0,t=!s&&r===`stars`?6:16;for(let n of px){if(e>=t)break;if(!s){(n.id===`sirius`||n.id===`alpha-centauri`||n.name===`Gaia-BH1`||n.name===`Gaia-BH2`||n.name===`Gaia-BH3`)&&(l.push({entry:ne(n),rank:n.kind===`black_hole`?42:38}),e++);continue}let r=n.kind===`black_hole`?`black hole gaia bh dark companion`:`binary double star orbit`,i=Math.max(f(n.name),f(n.id),f(n.matchStarName||``),f(n.candidateId||``),f(r)*.72);if(i>=35){let t=n.kind===`black_hole`?28:n.matchStarName?24:10;l.push({entry:ne(n),rank:i+t}),e++}}}else mx||(mx=!0,lg().then(e=>{px=e,(g.value.trim()||c===`stars`)&&R(),m3()}))}if(s&&r===`all`){let e=en(),i=0;for(let t of e){if(i>=10)break;let e=Math.max(f(t.name),f(t.id),t.country?f(t.country)*.7:0,f(t.parentBody)*.4);e>=30&&(l.push({entry:L(t),rank:e+18}),i++)}for(let e of d1){let t=Math.max(f(e.fullname),f(e.id),f(e.orbitClass),...e.aliases.map(e=>f(e)));if(t>=35){let r=e.kind===`interstellar`?`#ff70d9`:e.kind===`comet`?`#62e8ff`:`#ffc65c`;l.push({entry:{id:`smallbody:${e.id}`,name:e.fullname,wikiName:e.wikiName,kind:`dwarf`,badge:e.badge,subtitle:e.orbitClass,color:r,fallbackSummary:e.summary,object:{mesh:n,data:{name:e.fullname,radius:.25},type:`planet`},getFacts:()=>[{label:`Class`,value:e.orbitClass},{label:`Type`,value:e.badge},{label:`3D Model`,value:e.kind===`comet`?`Sculpted + Dual Tail`:`Sculpted 3D`},{label:`Orbit`,value:`Live JPL Keplerian`}],customGoTo:()=>{a&&o&&p1(e.id,a,o)}},rank:t+20})}}let s=0;for(let e of v){if(s>=6)break;let t=Math.max(f(e.name),f(e.id));if(t>=35){let r=e.distMly<1?`${Math.round(e.distMly*1e3)}k ly`:`${e.distMly.toFixed(1)} Mly`;l.push({entry:{id:`extragal:${e.id}`,name:e.name,wikiName:e.name,kind:`dso`,badge:e.tier===`supercluster`?`Supercluster`:`Extragalactic`,subtitle:`${e.kind} · ${r}`,color:`#ffb878`,fallbackSummary:e.summary,object:{mesh:n,data:{name:e.name,radius:10},type:`star`},getFacts:()=>[{label:`Distance`,value:r},{label:`Diameter`,value:`${e.diameterMly.toFixed(2)} Mly`},{label:`Class`,value:e.kind},{label:`Scale Tier`,value:e.tier}],customGoTo:()=>{o&&(rs(e.id)&&on(e.id,o)||di(e.id,o))},customLookAt:()=>{if(!a||!o)return;oa()&&na(o);let[t,n,r]=re(e.raDeg,e.decDeg,e.distMly),i=new G(t,n,r).normalize().multiplyScalar(s3);C.referencePlane===`Ecliptic`&&i.applyEuler(new gl(q.degToRad(-23.44),0,0)),o.setVirtualTarget?o.setVirtualTarget(i):(o.target.copy(i),a.lookAt(i)),o.update()}},rank:t+10}),s++}}let c=new Set(l.map(e=>e.entry.id.toUpperCase()));if(r===`all`||r===`dso`){if(hx){let e=0,t=new Set(l.map(e=>e.entry.name.toUpperCase()));for(let r of hx){if(e>=14)break;let i=Math.max(f(r.name),f(r.id),f(r.commonName||``),f(r.messier||``),f(r.hubble)*.6);if(i<40)continue;let a=r.commonName?`${r.name} (${r.commonName})`:r.name;if(t.has(r.name.toUpperCase())||t.has(a.toUpperCase()))continue;t.add(a.toUpperCase());let s=d(r.morphCode);l.push({entry:{id:`ngcgal:${r.id}`,name:a,wikiName:r.commonName||r.name,kind:`dso`,badge:`${r.hubble} · 3D Galaxy`,subtitle:`${s} · ${r.distMly.toFixed(1)} Mly · Ø ${Math.round(r.diamKly)} kly`,color:r.morphCode===2?`#ffd28a`:`#8fd4ff`,fallbackSummary:`${a} is a ${r.hubble} ${s.toLowerCase()} located ${r.distMly.toFixed(1)} million light-years away (diameter ~${Math.round(r.diamKly)}k ly, inclination ${Math.round(r.incDeg)}°).`,object:{mesh:n,data:{name:a,radius:10},type:`star`},dsoType:`Galaxy`,getFacts:()=>[{label:`Distance`,value:`${r.distMly.toFixed(1)} Mly`},{label:`Hubble Type`,value:`${r.hubble} (${s})`},{label:`Diameter`,value:`${Math.round(r.diamKly).toLocaleString(`en-US`)}k ly`},{label:`Inclination / PA`,value:`${Math.round(r.incDeg)}° / ${Math.round(r.paDeg)}°`},{label:`Apparent Mag`,value:r.mag.toFixed(1)},...r.con?[{label:`Constellation`,value:r.con}]:[],{label:`Catalog`,value:`OpenNGC + Cosmicflows-4`}],customGoTo:()=>{o&&ur()?.flyToNamedGalaxy(r,o)}},rank:i+(r.commonName?16:6)}),e++}}else gx||(gx=!0,ua().then(e=>{hx=e,g.value.trim()&&R(),m3()}))}for(let e of fo){if(e.catalogAliases.some(e=>c.has(`DSO:${e.toUpperCase()}`)))continue;let t=Math.max(f(e.name),...e.catalogAliases.map(e=>f(e)));t>=35&&l.push({entry:{id:`gal3d:${e.id}`,name:e.name,wikiName:e.name,kind:`dso`,badge:`3D Deep Sky`,subtitle:`${e.distLy.toLocaleString(`en-US`)} ly · Ø ${e.diameterLy} ly`,color:`#ff96c2`,fallbackSummary:e.summary,object:{mesh:n,data:{name:e.name,radius:1},type:`star`},getFacts:()=>[{label:`Distance`,value:`${e.distLy.toLocaleString(`en-US`)} ly`},{label:`Diameter`,value:`${e.diameterLy} ly`},{label:`RA / Dec`,value:`${e.raDeg.toFixed(1)}° / ${e.decDeg.toFixed(1)}°`},{label:`Model`,value:`3D Volumetric`}],customGoTo:()=>{o&&on(e.id,o)}},rank:t+14})}if(lx){let e=0,t=0;for(let n of lx){let r=f(n.host),i=0;for(let e of n.planets){let a=f(e.name);a>i&&(i=a);let o=Math.max(a,r>=50?r-6:0);o>=35&&t<12&&(l.push({entry:E(n,e),rank:o+(a>r?22:12)}),t++)}let a=Math.max(r,i);a>=35&&e<8&&(l.push({entry:D(n),rank:a+16}),e++)}}else ux||(ux=!0,O().then(e=>{lx=e,g.value.trim()&&R(),m3()}));if(dx){let e=0;for(let[r,i]of Object.entries(dx)){for(let s of i){if(e>=8)break;let i=f(s.n);if(i>=40){let c=r.charAt(0).toUpperCase()+r.slice(1);l.push({entry:{id:`nom:${r}:${s.n}`,name:`${s.n} (${c})`,wikiName:s.n,kind:`dso`,badge:s.t||`Surface Feature`,subtitle:`${c} · ${s.lat.toFixed(1)}°, ${s.lon.toFixed(1)}° · Ø ${Math.round(s.d)} km`,color:`#9be8ff`,fallbackSummary:`Official USGS/IAU ${s.t} on ${c} (diameter ${s.d.toFixed(1)} km at ${s.lat.toFixed(2)}°N, ${s.lon.toFixed(2)}°E).`,object:{mesh:n,data:{name:s.n,radius:1},type:`planet`},getFacts:()=>[{label:`World`,value:c},{label:`Type`,value:s.t||`Feature`},{label:`Diameter`,value:`${s.d.toFixed(1)} km`},{label:`Coords`,value:`${s.lat.toFixed(1)}°, ${s.lon.toFixed(1)}°`}],customGoTo:()=>{a&&o&&mn(c,s,t,a,o)}},rank:i+8}),e++}}if(e>=8)break}}else fx||(fx=!0,ho().then(e=>{dx=e?.bodies??null,g.value.trim()&&R(),m3()}));let u=Math.max(f(`Planck CMB Horizon`),f(`Cosmic Microwave Background`),f(`Observable Universe`),f(`Urknall`));u>=40&&l.push({entry:{id:`cmb`,name:`Planck CMB Horizon`,wikiName:`Cosmic microwave background`,kind:`dso`,badge:`Cosmology`,subtitle:`46.3 Gly Observable Universe Edge · Big Bang Echo`,color:`#ff9457`,fallbackSummary:`The Cosmic Microwave Background horizon at 46.3 billion light-years — ancient thermal radiation emitted 380,000 years after the Big Bang (ESA Planck).`,object:{mesh:n,data:{name:`Planck CMB Horizon`,radius:10},type:`star`},getFacts:()=>[{label:`Radius`,value:`46.3 Gly`},{label:`Epoch`,value:`380,000 yr post-Big Bang`},{label:`Redshift`,value:`z ≈ 1089`},{label:`Temperature`,value:`2.7255 K`}],customGoTo:()=>{ar()===`surface`&&hn(`orbit`),na(o,!0),C.showExtragalactic=!0,C.showCmbHorizon=!0;let e=28e9/3.261563777*B,t=new G(.18,.48,.86).normalize(),n=new G(0,0,0);o.resetMomentum?.(),o.setVirtualTarget?.(n),o.syncGalacticPivot?.(n),o.setVirtualPosition?.(t.multiplyScalar(e))}},rank:u+18});for(let e of te){let t=Math.max(f(e.title),f(e.subtitle),f(`Tour`)*.6);t>=40&&l.push({entry:{id:`tour:${e.id}`,name:e.title,wikiName:e.title,kind:`dso`,badge:`Tour`,subtitle:e.subtitle,color:`#ffd670`,fallbackSummary:`${e.title} — ${e.subtitle} (${e.steps.length} chapters).`,object:{mesh:n,data:{name:e.title,radius:1},type:`star`},getFacts:()=>[{label:`Type`,value:`Guided Tour`},{label:`Chapters`,value:`${e.steps.length}`}],customGoTo:()=>{x(e.id)}},rank:t+14})}}l.sort((e,t)=>t.rank-e.rank);let p=new Set,m=[];for(let e of l){let t=e.entry.name.trim().toLowerCase();if(!(p.has(e.entry.id)||p.has(t))&&(p.add(e.entry.id),p.add(t),m.push(e.entry),m.length>=32))break}return m}function ae(e){if(e===`Sun`)return k();let n=t.find(t=>t.data.name===e);if(n)return A(n);for(let n of t){let t=n.moons?.find(t=>t.data.name===e);if(t)return j(t,n.data.name)}let r=i.value?.userData?.deepSkyGroup,a=(r?.userData?.dsoData)?.find(t=>t.id===e);if(a)return F(a,r);let o=(i.value?.userData.starData)?.find(t=>t.name===e);return o?I(o):null}function oe(){b.innerHTML=``;let e=document.createElement(`div`);e.className=`finder-section-label`,e.textContent=`Quick Highlights`,b.appendChild(e);let t=document.createElement(`div`);t.className=`finder-chips`;for(let e of i5){let n=document.createElement(`button`);n.type=`button`,n.className=`finder-chip`,n.textContent=e===`M31`?`M31 Andromeda`:e===`M42`?`M42 Orion`:e===`Sgr A*`?`Sgr A*`:e,n.onclick=()=>{let t=ae(e);t&&he(t)},t.appendChild(n)}b.appendChild(t)}function R(){let e=g.value.trim(),t=!l&&e.length===0&&c===`all`;m.classList.toggle(`has-detail`,!!l),b.style.display=t?`block`:`none`,t?(oe(),w.style.display=`none`):l?w.style.display=`none`:(u=ie(e,c),f=u.length>0?0:-1,w.innerHTML=``,w.style.display=`flex`,u.length===0?w.innerHTML=`<div class="finder-empty">No celestial objects found for “${_x(e)}”</div>`:u.forEach((e,t)=>{let n=document.createElement(`div`);n.className=`finder-item find-item${t===f?` active`:``}`,n.setAttribute(`role`,`option`),n.innerHTML=`
        <span class="finder-item-dot" style="background:${e.color}; box-shadow:0 0 6px ${e.color}88;"></span>
        <div class="finder-item-text">
          <div class="finder-item-name">${_x(e.name)}</div>
          <div class="finder-item-sub">${_x(e.subtitle)}</div>
        </div>
        <span class="finder-item-badge">${_x(e.badge)}</span>
      `,n.onmouseenter=()=>{f=t,se()},n.onclick=()=>he(e),w.appendChild(n)}))}function se(){w.querySelectorAll(`.finder-item`).forEach((e,t)=>{e.classList.toggle(`active`,t===f)})}function ce(e){if(e.kind===`sun`||e.kind===`planet`||e.kind===`dwarf`||e.kind===`moon`){let t=function(e){let t=tx[e.toLowerCase()];return t?`/assets/textures/lowres/${t}`:null}(e.wikiName);if(t)return`<div class="finder-globe-fallback" style="background-image:url('${t}'); box-shadow:${e.kind===`sun`?`0 0 28px ${e.color}88`:`inset -18px -10px 24px rgba(0,0,0,0.78), 0 0 18px ${e.color}33`};"></div>`}return e.kind===`star`?`
        <div class="finder-star-fallback" style="--star-col:${nx(e.spectralType)};">
          <div class="finder-star-spike-h"></div>
          <div class="finder-star-spike-v"></div>
          <div class="finder-star-core"></div>
        </div>`:`
      <div class="finder-dso-fallback" style="--dso-col:${rx(e.dsoType)};">
        <div class="finder-dso-glow"></div>
      </div>`}function le(e){let t=e.object?.mesh;if(t){if(e.kind===`moon`){t.visible=!0,t.parent&&(t.parent.visible=!0);let n=e.object.data?.category;n===`major`?C.showMajorMoons=!0:n===`small`?C.showSmallMoons=!0:C.showLargestMoons=!0}else e.kind===`dwarf`&&(t.visible=!0,e.name===`Planet Nine`?(C.showPlanetNine=!0,t.parent&&(t.parent.visible=!0)):C.showDwarfPlanets=!0)}}function de(e){if(!a||!o)return;le(e),oa()&&na(o);let t=e.object,n=C.referencePlane===`Ecliptic`?q.degToRad(-23.44):0;if(e.kind===`star`||e.kind===`dso`){let e=t.mesh.position.clone().applyEuler(new gl(n,0,0));o.setVirtualTarget?(o.setVirtualTarget(e),o.update()):(o.target.copy(e),a.lookAt(e),o.update());return}let r=new G;if(t.mesh&&(t.mesh.getWorldPosition?t.mesh.getWorldPosition(r):r.copy(t.mesh.position)),o.setVirtualTarget){let e=o.localToWorld?.(r);e&&o.setVirtualTarget(e),o.update()}else o.target.copy(r),a.lookAt(r),o.update()}function fe(e){if(a&&o){if(le(e),e.kind===`star`&&e.starData){let t=i_();if(t&&C.enableBinaryStarOrbits!==!1&&px){let n=e.name.trim().toLowerCase(),r=e.starData.hip,i=px.find(e=>r&&e.hip===r||n&&(e.matchStarName?.toLowerCase()===n||e.name.toLowerCase()===n));if(i){ig()?.clear();let e=t.activateSystem(i);ha(e,a,o);return}}t?.clear();let n=ig();if(n){let t=n.activateStar(e.starData,e.name);ha(t,a,o);return}}i_()?.clear(),ha(e.object,a,o)}}let z=null;window.addEventListener(ms,()=>{z?.()}),window.addEventListener(dt,()=>{z?.()}),window.addEventListener(ro,()=>{z?.()}),window.addEventListener(dn,()=>{z?.()}),window.addEventListener(`whiterabbit:autoscale-changed`,()=>{z?.()});function pe(e){let r=[],i=e.object?.mesh;if(e.kind===`planet`&&e.name===`Earth`){let e=N();r.push({id:`earth-atlas-open`,icon:`🌍`,label:e>0?`Earth Atlas (${e})`:`Earth Atlas…`,title:`Open Earth Atlas: PC Globe statistics, Street/Hybrid/NASA maps, Tectonic Plates, Live Earthquakes, Volcanoes, Submarine Cables & Borders`,isActive:()=>e>0,toggle:()=>{nc()}},{id:`earth-clouds`,icon:`☁️`,label:`Clouds`,title:`Toggle Earth 8K 3D cloud deck & proxy clouds`,isActive:()=>C.earthClouds,toggle:()=>{C.earthClouds=!C.earthClouds,li(t),ds()}},{id:`earth-night-lights`,icon:`✨`,label:`Night Lights`,title:`Toggle 500m NASA Black Marble city lights on Earth night side`,isActive:()=>C.earthNightLights,toggle:()=>{C.earthNightLights=!C.earthNightLights,li(t),ds()}},{id:`earth-borders`,icon:`🗺️`,label:`Nations`,title:`Toggle 1:10m 3D country borders, country names & capitals (more levels in Earth Atlas)`,isActive:()=>C.earthBorders,toggle:()=>{C.earthBorders=!C.earthBorders,ds()}},{id:`earth-satellites`,icon:`📡`,label:`Satellites`,title:`Toggle Earth artificial satellites (260 NORAD TLE constellations + ISS, Hubble, Tiangong)`,isActive:()=>C.showEarthConstellations||me(`Earth`),toggle:()=>{let e=!(C.showEarthConstellations||me(`Earth`));C.showEarthConstellations=e,or(`Earth`,e),window.dispatchEvent(new CustomEvent(`whiterabbit:layer-toggle`,{detail:{key:`showEarthConstellations`,visible:e}})),ds()}})}else if(i&&(e.kind===`planet`||e.kind===`dwarf`||e.kind===`moon`)){let t=S(i);t?.hasAtmosphere()&&r.push({id:`s2-atmosphere`,icon:`🌫️`,label:`Atmosphere`,title:`Toggle ${e.name} atmospheric halo`,isActive:()=>t.atmosphereEnabledOverride===null?t.getAtmosphereLayer()?.atmosphereEnabled??!0:t.atmosphereEnabledOverride,toggle:()=>{let e=!(t.atmosphereEnabledOverride===null?t.getAtmosphereLayer()?.atmosphereEnabled??!0:t.atmosphereEnabledOverride);t.atmosphereEnabledOverride=e;let n=t.getAtmosphereLayer();n&&(n.atmosphereEnabled=e)}})}if(e.kind===`sun`){let e=n.parent,t=e?.getObjectByName(`SunMagneticFieldBasic`);t&&r.push({id:`sun-mag-basic`,icon:`🔆`,label:`Magnetic Field`,title:`Toggle solar coronal magnetic dipole field`,isActive:()=>t.visible,toggle:()=>{let e=!t.visible;t.visible=e,C.showSunMagneticFieldBasic=e}});let i=e?.getObjectByName(`MagneticField`);i&&r.push({id:`sun-solar-wind`,icon:`🌬️`,label:`Solar Wind`,title:`Toggle heliospheric Parker spiral magnetic field`,isActive:()=>i.visible,toggle:()=>{let e=!i.visible;i.visible=e,C.showSunMagneticField=e}});let a=n.axisLine;a&&r.push({id:`sun-axis`,icon:`🧭`,label:`Axis`,title:`Toggle Sun rotational axis`,isActive:()=>a.visible,toggle:()=>{a.visible=!a.visible}})}if(i&&(e.kind===`planet`||e.kind===`dwarf`||e.kind===`moon`)){let t=i.getObjectByName(`MagneticField`);t&&r.push({id:`body-magnetic-field`,icon:`🧲`,label:`Magnetic Field`,title:`Toggle ${e.name} magnetosphere`,isActive:()=>t.visible,toggle:()=>{t.visible=!t.visible}});let n=i.getObjectByName(`PlanetaryRing`);n&&r.push({id:`body-rings`,icon:`🪐`,label:`Rings`,title:`Toggle ${e.name} ring system`,isActive:()=>n.visible,toggle:()=>{n.visible=!n.visible}});let a=e.planetWrapper?.orbitLine??e.moonData?.orbitLine??null;if(a){let t=e.planetWrapper?.data,n=()=>t&&t.orbitVisibleOverride!==void 0?t.orbitVisibleOverride:a.visible;r.push({id:`body-orbit`,icon:`⭕`,label:`Orbit`,title:`Toggle ${e.name} orbital path`,isActive:n,toggle:()=>{let e=!n();t&&(t.orbitVisibleOverride=e),a.visible=e}})}let o=e.planetWrapper?.data.axisLine??e.moonData?.axisLine??null;o&&r.push({id:`body-axis`,icon:`🧭`,label:`Axis`,title:`Toggle ${e.name} rotational axis`,isActive:()=>o.visible,toggle:()=>{o.visible=!o.visible}}),ts(e.name)&&r.push({id:`body-surface-labels`,icon:`🏷️`,label:`Surface Labels`,title:`Toggle official USGS/IAU surface labels on ${e.name}`,isActive:()=>tt(e.name),toggle:()=>{at(e.name,!tt(e.name))}}),e.name!==`Earth`&&rn(e.name)&&r.push({id:`body-satellites`,icon:`📡`,label:`Satellites`,title:`Toggle artificial orbiters & spacecraft around ${e.name}`,isActive:()=>me(e.name),toggle:()=>{or(e.name,!me(e.name)),ds()}},{id:`body-sat-trails`,icon:`🌠`,label:`Trails`,title:`Toggle short fading orbital trails behind ${e.name} spacecraft`,isActive:()=>C.showSpacecraftTrails&&me(e.name),isDimmed:()=>!me(e.name),toggle:()=>{me(e.name)?C.showSpacecraftTrails=!C.showSpacecraftTrails:(or(e.name,!0),C.showSpacecraftTrails=!0),ds()}})}let s=e.kind===`sun`?n:i;return s&&(e.kind===`sun`||e.kind===`planet`||e.kind===`dwarf`||e.kind===`moon`)&&dr(e.name)&&(r.push({id:`body-cutaway`,icon:`🌋`,label:`Cutaway`,title:`Toggle 1/8 interior cutaway of ${e.name} (time-synced internal structure)`,isActive:()=>da(e.name),toggle:()=>{let n=!da(e.name);if(ei(e.name,n),e.name===`Earth`&&li(t),ds(),n&&a&&o&&ni()?.mesh===s){s.updateWorldMatrix(!0,!1);let t=new G,n=new hl;s.getWorldPosition(t),s.getWorldQuaternion(n);let r=n.clone().invert(),i=a.position.clone().sub(t).applyQuaternion(r).normalize();if((i.x+i.y+i.z)*.57735<.55){let t=e.kind===`sun`?4.65:e.planetWrapper?.data.radius??e.moonData?.radius??1;is(s,t,28,-45,`${e.name} Interior Cutaway`,a,o,2.55)}}}}),ts(e.name)||r.push({id:`body-interior-labels`,icon:`🏷️`,label:`Layer Labels`,title:`Toggle interior layer callouts for ${e.name} cutaway`,isActive:()=>da(e.name)&&ea(e.name),isDimmed:()=>!da(e.name),toggle:()=>{da(e.name)?mr(e.name,!ea(e.name)):(ei(e.name,!0),mr(e.name,!0)),ds()}})),r}function he(e){l=e,m.classList.add(`has-detail`),e.object.onSelect?.(),g.value=e.name,_.style.display=`flex`,b.style.display=`none`,w.style.display=`none`,T.style.display=`flex`;let t=e.getFacts().map(e=>`
        <div class="finder-stat">
          <span class="finder-stat-label">${_x(e.label)}</span>
          <span class="finder-stat-value">${_x(e.value)}</span>
        </div>`).join(``),n=pe(e),r=e.kind===`sun`||!!e.planetWrapper||!!e.moonData,i=r?`
        <div class="finder-scale-preset" title="Global Solar System scale preset for all planets, moons & Sun">
          <span class="finder-scale-label">Scale</span>
          <div class="finder-scale-segmented" role="group" aria-label="Solar System Scale Preset">
            <button type="button" class="finder-scale-btn" data-scale-preset="Artistic" title="Artistic overview scale (Planets 500×, Sun 20×)">Artistic</button>
            <button type="button" class="finder-scale-btn" data-scale-preset="Realistic" title="True 1:1 physical scale for all planets, moons & Sun">1:1 Real</button>
          </div>
        </div>`:``,s=n.length>0||r?`
      <div class="finder-toggles-section">
        <div class="finder-toggles-header">
          <div class="finder-section-label">Display Layers</div>
          ${i}
        </div>
        ${n.length>0?`<div class="finder-toggles-row"></div>`:``}
      </div>`:``,c=e.kind===`planet`||e.kind===`dwarf`||e.kind===`moon`||e.kind===`sun`,u=e.kind===`planet`||e.kind===`dwarf`||e.kind===`moon`,d=e.badge.toLowerCase().includes(`giant`),f=e.name===`Earth`?`🛰️ Geostationary`:`🛰️ Stationary`,v=e.name===`Earth`?`Lock camera to Earth's rotation (hover stationary above one location)`:`Lock camera to ${e.name}'s rotation (surface-stationary orbit)`,y=c?`<button type="button" id="btn-stationary" class="finder-btn finder-btn-stationary" title="${_x(v)}">${f}</button>`:``,x=d?`☁️ Horizon`:`🏔️ Surface`,S=d?`Hover above ${e.name}'s upper cloud deck and look around 360°`:`Land above ${e.name}'s 3D terrain and look around the horizon (WASD = glide, Drag = look)`,C=u?`<button type="button" id="btn-surface" class="finder-btn finder-btn-surface" title="${_x(S)}">${x}</button>`:``,E=u&&!d?`<button type="button" id="btn-sky-view" class="finder-btn" title="Stellarium Sky View: stand on ${_x(e.name)} and look up at the real starry sky, horizon compass & eclipses">🔭 Sky View</button>`:``;T.innerHTML=`
      <div class="finder-detail-topbar">
        <button type="button" class="finder-back-btn">← Browse</button>
        <span class="finder-detail-badge" style="border-color:${e.color}55; color:${e.color};">${_x(e.badge)}</span>
      </div>
      <div class="finder-hero">
        <div class="finder-media-box">
          ${ce(e)}
          <img class="finder-photo" alt="${_x(e.name)}" referrerpolicy="no-referrer" />
          <a class="finder-wiki-link" target="_blank" rel="noopener noreferrer" title="Open on Wikipedia" style="display:none;">↗</a>
        </div>
        <div class="finder-hero-info">
          <div class="finder-hero-title">${_x(e.name)}</div>
          <div class="finder-hero-desc">${_x(e.fallbackSummary)}</div>
          <div class="finder-actions">
            <button type="button" id="btn-look-at" class="finder-btn">👁 Look At</button>
            <button type="button" id="btn-go-to" class="finder-btn finder-btn-primary">🚀 Go To</button>
            ${y}
            ${C}
            ${E}
          </div>
        </div>
      </div>
      ${s}
      <div class="finder-stats-grid">${t}</div>
    `;let D=T.querySelector(`#btn-stationary`),O=()=>{if(!D)return;let t=eo(e.object.mesh);D.classList.toggle(`active`,t)};D&&(D.onclick=()=>{a&&o&&(le(e),nr(e.object,a,o),O())},O());let k=T.querySelector(`#btn-surface`),A=()=>{if(!k)return;let t=ti(e.object.mesh);k.classList.toggle(`active`,t)};k&&(k.onclick=()=>{a&&o&&(ti(e.object.mesh)?hn(`orbit`):(le(e),lo(e.object)),A())},A());let j=T.querySelector(`#btn-sky-view`);j&&(j.onclick=()=>{le(e),window.dispatchEvent(new CustomEvent(`whiterabbit:enter-sky-view`,{detail:{bodyName:e.name}}))});let M=T.querySelector(`.finder-toggles-row`),N=Array.from(T.querySelectorAll(`.finder-scale-btn`)),P=[];if(D&&P.push(O),k&&P.push(A),N.length>0){let e=()=>{let e=ue();for(let t of N)t.classList.toggle(`active`,t.dataset.scalePreset===e)};for(let t of N)t.onclick=()=>{let n=t.dataset.scalePreset;n&&(h(n),e())};e(),P.push(e)}if(M&&n.length>0){let e=[];for(let r of n){let n=document.createElement(`button`);n.type=`button`,n.className=`finder-toggle-pill`,n.dataset.toggleId=r.id,r.title&&(n.title=r.title),n.innerHTML=`<span class="finder-toggle-icon">${r.icon}</span><span>${_x(r.label)}</span>`,n.onclick=()=>{r.toggle(),t()},M.appendChild(n),e.push({btn:n,spec:r})}let t=()=>{for(let{btn:t,spec:n}of e)t.classList.toggle(`active`,n.isActive()),t.classList.toggle(`dimmed`,!!n.isDimmed?.())};t(),P.push(t)}z=P.length>0?()=>{document.body.contains(T)&&P.forEach(e=>{e()})}:null;let ee=T.querySelector(`.finder-back-btn`),te=T.querySelector(`#btn-look-at`),F=T.querySelector(`#btn-go-to`),I=T.querySelector(`.finder-photo`),ne=T.querySelector(`.finder-hero-desc`),re=T.querySelector(`.finder-wiki-link`);ee.onclick=()=>{l=null,g.value=``,_.style.display=`none`,T.style.display=`none`,R(),g.focus()},te.onclick=()=>{e.customLookAt?e.customLookAt():de(e)},F.onclick=()=>{e.customGoTo?e.customGoTo():fe(e)};let L=++p;cx(e.kind,e.wikiName,e.catalogId).then(t=>{L===p&&l?.id===e.id&&(t.extract&&(ne.textContent=t.extract),t.pageUrl&&(re.href=t.pageUrl,re.style.display=`flex`),t.imageUrl&&(I.onload=()=>{L===p&&I.classList.add(`loaded`)},I.src=t.imageUrl))})}g.addEventListener(`input`,()=>{let e=g.value;_.style.display=e.length>0?`flex`:`none`,l&&(l=null,T.style.display=`none`),R()}),g.addEventListener(`keydown`,e=>{e.key===`Escape`?(g.value=``,_.style.display=`none`,l=null,T.style.display=`none`,R()):l?e.key===`Enter`&&fe(l):u.length!==0&&(e.key===`ArrowDown`?(e.preventDefault(),f=(f+1)%u.length,se(),w.children[f]?.scrollIntoView({block:`nearest`})):e.key===`ArrowUp`?(e.preventDefault(),f=(f-1+u.length)%u.length,se(),w.children[f]?.scrollIntoView({block:`nearest`})):e.key===`Enter`&&f>=0&&(e.preventDefault(),he(u[f])))}),_.onclick=()=>{g.value=``,_.style.display=`none`,l=null,T.style.display=`none`,R(),g.focus()},y.forEach(e=>{e.onclick=()=>{c=e.dataset.cat||`all`,y.forEach(t=>{t.classList.toggle(`active`,t===e)}),l=null,T.style.display=`none`,R()}}),R();let ge=new rd,_e=new _u,et=new G,nt=new G,rt=new dd,it=new td,ot=new sd,st=e=>{for(let t=e;t;t=t.parent)if(!t.visible)return!1;return!0},ct=e=>{if(e===n)return k();for(let n of t){if(n.mesh===e)return A(n);if(n.moons){for(let t of n.moons)if(t.mesh===e)return j(t,n.data.name)}}return null},ut=(e,o)=>{_e.x=e/window.innerWidth*2-1,_e.y=-(o/window.innerHeight)*2+1,ge.setFromCamera(_e,a);let s=lt();if(s){let t=[s.hostMesh,...s.planets.map(e=>e.mesh)];t.forEach(e=>{e.updateWorldMatrix(!0,!1)});let n=ge.intersectObjects(t,!1);if(n.length>0){let e=n[0].object;if(e===s.hostMesh)return D(s.system);let t=s.planets.find(t=>t.mesh===e);if(t)return E(s.system,t.rec)}let r=24,i=null,c=(t,n)=>{if(t.getWorldPosition(nt),nt.project(a),nt.z>1||nt.z<-1)return;let s=(nt.x*.5+.5)*window.innerWidth,c=(-nt.y*.5+.5)*window.innerHeight,l=Math.hypot(e-s,o-c);l<r&&(r=l,i=n())};for(let e of s.planets)c(e.mesh,()=>E(s.system,e.rec));if(c(s.hostMesh,()=>D(s.system)),i)return i}let c=r(e,o,a);if(c)return L(c);let l=[];st(n)&&l.push(n);for(let e of t)if(st(e.mesh)&&l.push(e.mesh),e.moons)for(let t of e.moons)st(t.mesh)&&l.push(t.mesh);let u=ge.intersectObjects(l,!1);if(u.length>0){let e=ct(u[0].object);if(e)return e}let d=t6(e,o,a,t,n);if(d){if(d.type===`sun`)return k();if(d.type===`planet`){let e=t.find(e=>e.data===d.data);if(e)return A(e)}if(d.type===`moon`)for(let e of t){let t=e.moons?.find(e=>e.data===d.data);if(t)return j(t,e.data.name)}}let f=i.value?.userData?.deepSkyGroup,p=f?.userData?.dsoData;if(f?.visible&&p&&p.length>0){let t=14,n=null;for(let r=0;r<p.length;r++){let i=p[r];if(et.set((i.dirX??0)*s3,(i.dirY??0)*s3,(i.dirZ??0)*s3).applyMatrix4(f.matrixWorld).project(a),et.z>1||et.z<-1)continue;let s=(et.x*.5+.5)*window.innerWidth,c=(-et.y*.5+.5)*window.innerHeight,l=Math.hypot(e-s,o-c);l<t&&(t=l,n=i)}if(n)return F(n,f)}let m=i.value,h=m?.userData?.manager;if(m&&h){let t=h.getOctrees();if(t&&t.length>0){rt.copy(m.matrixWorld).invert(),ot.origin.copy(ge.ray.origin).applyMatrix4(rt),it.getNormalMatrix(rt),ot.direction.copy(ge.ray.direction).applyMatrix3(it).normalize();let n=[];for(let e of t){let t=e.queryRay(ot,5e4);for(let e=0;e<t.length;e++)n.push(t[e])}let r=14,i=null;for(let t of n){let n=t.data;if(!n||n.mag!==void 0&&C.magnitudeLimit!==void 0&&n.mag>C.magnitudeLimit||(t.position?nt.copy(t.position):nt.set((n.x??0)*B,(n.z??0)*B,-(n.y??0)*B),nt.applyMatrix4(m.matrixWorld).project(a),nt.z>1||nt.z<-1))continue;let s=(nt.x*.5+.5)*window.innerWidth,c=(-nt.y*.5+.5)*window.innerHeight,l=Math.hypot(e-s,o-c);l<r&&(r=l,i=n)}if(i)return I(i)}}return null},pt=0,mt=0,gt=!1;window.addEventListener(`mousedown`,e=>{if(e.button!==0){gt=!1;return}let t=e.target;gt=!(!t||t.tagName!==`CANVAS`||t.closest(`.ui-window`)||t.closest(`.lil-gui`)||t.closest(`.menu-dock`)||t.closest(`.mini-orrery-container`)),pt=e.clientX,mt=e.clientY}),window.addEventListener(`mouseup`,t=>{if(t.button!==0||!gt||(gt=!1,Math.hypot(t.clientX-pt,t.clientY-mt)>=5)||e.offsetParent===null)return;let n=ut(t.clientX,t.clientY);n&&he(n)}),window.addEventListener(ft,e=>{let t=e.detail;t?.entry&&(_t(),he(L(t.entry)))}),window.addEventListener(ln,()=>{l&&he(l)});let _t=()=>{document.body.classList.contains(`is-mobile`)?window.dispatchEvent(new CustomEvent(`whiterabbit:mobile-open-explore`)):V.showWindow(`explorer-window`);let e=document.querySelector(`#explorer-window .tab-button:first-child, #explorer-window [data-tab="find"]`);e&&!e.classList.contains(`active`)&&e.click()},tn=e=>{let t;return e.id===`sun`?t=`sun`:e.id===`cmb`?t=`cmb_horizon`:e.id.startsWith(`gal3d:`)?t=e.id.slice(6):e.id.startsWith(`extragal:`)?t=e.id.slice(9):e.id.startsWith(`ngcgal:`)?t=e.id.slice(7):(e.kind===`planet`||e.kind===`dwarf`||e.kind===`moon`)&&(t=e.name.toLowerCase()),{id:e.id,name:e.name,subtitle:e.subtitle,badge:e.badge,color:e.color,kind:e.kind,milestoneKey:t,run:()=>{ar()===`surface`&&!e.id.startsWith(`tour:`)&&hn(`orbit`),e.customGoTo?e.customGoTo():fe(e)},openInExplorer:()=>{_t(),he(e)}}},nn=()=>{let e=[],t=t=>{let n=ae(t);n&&e.push(n)};t(`Sun`),t(`Earth`),t(`Mars`),t(`Saturn`),t(`Jupiter`),t(`Enceladus`),t(`Pluto`);let n=ie(`M42`,`all`)[0];n&&e.push(n);let r=ie(`Andromeda Galaxy`,`all`)[0];r&&e.push(r);let i=ie(`Planck CMB Horizon`,`all`)[0];i&&e.push(i);let a=ie(`Powers of Ten`,`all`)[0];return a&&e.push(a),e.map(tn)};f3={search:(e,t=18)=>{let n=e.trim();return n?ie(n,`all`).slice(0,t).map(tn):nn().slice(0,t)},warmCatalogs:()=>{mx||(mx=!0,lg().then(e=>{px=e,m3()})),gx||(gx=!0,ua().then(e=>{hx=e,m3()})),ux||(ux=!0,O().then(e=>{lx=e,m3()})),fx||(fx=!0,ho().then(e=>{dx=e?.bodies??null,m3()}))},openExplorerWithQuery:e=>{_t(),l=null,T.style.display=`none`,c=`all`,y.forEach(e=>{e.classList.toggle(`active`,e.dataset.cat===`all`)}),g.value=e,_.classList.toggle(`visible`,e.length>0),R(),requestAnimationFrame(()=>{g.focus(),g.setSelectionRange(e.length,e.length)})},openObjectInExplorer:e=>{let t=e.trim();if(!t)return _t(),!1;let n=t.toLowerCase(),r=ae(t);if(!r){let e=ie(t,`all`);r=e.find(e=>e.name.toLowerCase()===n||e.catalogId&&e.catalogId.toLowerCase()===n)??e[0]}return r?(_t(),he(r),!0):(_t(),l=null,T.style.display=`none`,c=`all`,y.forEach(e=>{e.classList.toggle(`active`,e.dataset.cat===`all`)}),g.value=t,_.classList.toggle(`visible`,t.length>0),R(),!1)},getDestinationCount:()=>{let e=1+t.length+fo.length+v.length+d1.length+te.length+1;for(let n of t)e+=n.moons?.length??0;let n=i.value?.userData.starData;return n&&(e+=n.length),e+=en().length,e+=px?px.length:120,e+=hx?hx.length:6500,e+=lx?lx.reduce((e,t)=>e+1+t.planets.length,0):1055,e+=dx?Object.values(dx).reduce((e,t)=>e+t.length,0):1495}}}var o5=[{id:`terrestrial`,label:`Earth Orbit`,range:`0 – 1 AU`,jumpAU:.65},{id:`planetary`,label:`Planetary System`,range:`1 – 50 AU`,jumpAU:14},{id:`solar`,label:`Inner Solar System`,range:`50 – 2,500 AU`,jumpAU:320},{id:`interstellar`,label:`Outer Solar System`,range:`2,500 – 100k AU`,jumpAU:22e3},{id:`neighborhood`,label:`Solar Neighborhood`,range:`1.6 – 80 ly`,jumpAU:95e4},{id:`orionArm`,label:`Orion Arm`,range:`80 – 4,000 ly`,jumpAU:42e6},{id:`milkyWay`,label:`Milky Way Galaxy`,range:`Sgr A* • 200 kly`,jumpAU:105e8},{id:`localGroup`,label:`Local Group`,range:`0.5 – 15 Mly`,jumpAU:0,jumpMly:4.5},{id:`virgoSupercluster`,label:`Virgo Supercluster`,range:`15 – 120 Mly`,jumpAU:0,jumpMly:58},{id:`laniakea`,label:`Laniakea & Cosmic Web`,range:`120 – 750 Mly`,jumpAU:0,jumpMly:340},{id:`deepUniverse`,label:`Deep Cosmic Web & Quasars`,range:`0.75 – 12 Gly`,jumpAU:0,jumpMly:4200},{id:`observableUniverse`,label:`Observable Universe & CMB`,range:`12 – 46.3 Gly (Planck CMB)`,jumpAU:0,jumpMly:28e3}];function s5(e,t,n){e.classList.add(`mini-orrery-container`),e.style.position=`relative`,e.style.display=`flex`,e.style.flexDirection=`column`,e.style.alignItems=`center`,e.style.height=`100%`,e.style.minHeight=`0`,e.style.background=`transparent`,e.style.overflow=`hidden`;let r=null,i=null,a=0,o=null,s=!1,c=!0,l=()=>{r||i||performance.now()<a||(i=co(async()=>{let{MiniOrrery:e}=await import(`./MiniOrrery-Jb6IjnWi.js`);return{MiniOrrery:e}},__vite__mapDeps([0,1,2,3,4,5])).then(({MiniOrrery:t})=>{o&&=(o.remove(),null);let i=new t;i.init(e),i.setShowSphere(s),i.setShowGrid(c),i.setOnScaleChange(m),i.setOnSelectSolarSystem(()=>{if(!n.setVirtualPosition)return;oa()&&na(n),n.resetMomentum?.(),n.setVirtualTarget?.(new G(0,0,0));let e=new G(0,.45,.89).normalize();n.setVirtualPosition(e.multiplyScalar(700))}),i.setOnSelectExtragalacticLandmark(e=>{di(e,n)}),r=i}).catch(t=>{console.warn(`[MiniOrrery] Failed to lazy-load:`,t),i=null,a=performance.now()+8e3,o||(o=document.createElement(`div`),o.style.position=`absolute`,o.style.inset=`0`,o.style.display=`flex`,o.style.alignItems=`center`,o.style.justifyContent=`center`,o.style.padding=`16px`,o.style.textAlign=`center`,o.style.fontFamily=`'Courier New', monospace`,o.style.fontSize=`11px`,o.style.color=`rgba(140, 235, 255, 0.85)`,o.innerHTML=`<button type="button" style="background:rgba(0,220,255,0.14);border:1px solid rgba(0,220,255,0.45);color:#bdf4ff;border-radius:6px;padding:6px 12px;cursor:pointer;font-family:inherit;font-size:11px;">Update available — Reload Radar</button>`,o.querySelector(`button`)?.addEventListener(`click`,e=>{e.stopPropagation(),window.location.reload()}),e.appendChild(o))}))},u=document.createElement(`div`);u.style.position=`absolute`,u.style.top=`10px`,u.style.left=`22px`,u.style.display=`flex`,u.style.flexDirection=`column`,u.style.gap=`5px`,u.style.pointerEvents=`none`;let d=document.createElement(`div`);d.className=`mini-orrery-scale`,d.textContent=`Planetary System`,d.style.color=`#00ffff`,d.style.fontFamily=`'Courier New', monospace`,d.style.fontSize=`12px`,d.style.textShadow=`0 0 5px #00ffff`,d.style.opacity=`0.85`,u.appendChild(d);let f=document.createElement(`div`);f.className=`mini-orrery-scale-dots`,f.style.display=`flex`,f.style.alignItems=`center`,f.style.gap=`5px`,f.style.pointerEvents=`auto`;let p=new Map,m=e=>{let t=o5.find(t=>t.id===e);t&&(d.textContent=t.label);for(let t of o5){let n=p.get(t.id);if(!n)continue;let r=t.id===e;n.style.background=r?`#00ffff`:`rgba(0, 255, 255, 0.22)`,n.style.boxShadow=r?`0 0 6px rgba(0, 255, 255, 0.95)`:`none`,n.style.transform=r?`scale(1.25)`:`scale(1)`,n.setAttribute(`aria-current`,r?`true`:`false`)}};for(let e of o5){let t=document.createElement(`button`);t.type=`button`,t.title=`${e.label} (${e.range})`,t.setAttribute(`aria-label`,`${e.label} (${e.range})`),t.style.width=`6px`,t.style.height=`6px`,t.style.padding=`0`,t.style.borderRadius=`50%`,t.style.border=`1px solid rgba(0, 255, 255, 0.45)`,t.style.background=`rgba(0, 255, 255, 0.22)`,t.style.cursor=`pointer`,t.style.transition=`background 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease`,t.addEventListener(`click`,t=>{if(t.stopPropagation(),!n.setVirtualPosition)return;if(oa()&&na(n),n.resetMomentum?.(),e.id===`milkyWay`){let e=C.referencePlane===`Ecliptic`?q.degToRad(-23.44):0,t=new gl(e,0,0),r=sf().applyEuler(t),i=cf().applyEuler(t),a=r.clone().negate().normalize(),o=i.clone().multiplyScalar(.88).add(a.multiplyScalar(.47)).normalize(),s=50589.22997721286*B;n.setVirtualTarget?.(r),n.syncGalacticPivot?.(r),n.setVirtualPosition(r.clone().addScaledVector(o,s));return}if(e.jumpMly&&e.jumpMly>0){C.showExtragalactic=!0,e.id===`observableUniverse`&&(C.showCmbHorizon=!0);let t=e.jumpMly*1e6/3.261563777*B,r=e.id===`localGroup`?new G(-.35,.55,.76).normalize():e.id===`virgoSupercluster`?new G(.42,.58,.7).normalize():e.id===`laniakea`?new G(.28,.62,.73).normalize():e.id===`deepUniverse`?new G(-.22,.54,.81).normalize():new G(.18,.48,.86).normalize(),i=new G(0,0,0);n.setVirtualTarget?.(i),n.syncGalacticPivot?.(i),n.setVirtualPosition(r.multiplyScalar(t));return}let r=n.getVirtualPosition(),i=new G(r.x,r.y,r.z);i.lengthSq()<1e-6&&i.set(0,.45,.89),i.normalize().multiplyScalar(e.jumpAU*50),n.setVirtualTarget?.(new G(0,0,0)),n.setVirtualPosition(i)}),f.appendChild(t),p.set(e.id,t)}u.appendChild(f),e.appendChild(u);let h=document.createElement(`div`);h.className=`mini-orrery-toggles`,h.style.position=`absolute`,h.style.bottom=`10px`,h.style.right=`10px`,h.style.display=`flex`,h.style.gap=`4px`,h.style.zIndex=`12`;let g=(e,t,n,r)=>{let i=n,a=document.createElement(`button`);a.type=`button`,a.innerHTML=e,a.title=t,a.setAttribute(`aria-label`,t),a.setAttribute(`aria-pressed`,String(i)),a.style.width=`22px`,a.style.height=`22px`,a.style.padding=`0`,a.style.display=`flex`,a.style.alignItems=`center`,a.style.justifyContent=`center`,a.style.borderRadius=`4px`,a.style.cursor=`pointer`,a.style.transition=`all 0.15s ease`,a.style.userSelect=`none`;let o=()=>{a.style.color=i?`#00ffff`:`rgba(0, 255, 255, 0.32)`,a.style.background=i?`rgba(0, 255, 255, 0.12)`:`rgba(0, 20, 30, 0.35)`,a.style.border=i?`1px solid rgba(0, 255, 255, 0.42)`:`1px solid rgba(0, 255, 255, 0.14)`,a.setAttribute(`aria-pressed`,String(i))};return o(),a.addEventListener(`mousedown`,e=>e.stopPropagation()),a.addEventListener(`click`,e=>{e.stopPropagation(),i=!i,o(),r(i)}),a};return h.appendChild(g(`<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="8" cy="8" r="6.2"/><ellipse cx="8" cy="8" rx="2.9" ry="6.2"/><line x1="1.8" y1="8" x2="14.2" y2="8"/></svg>`,`Toggle 3D Hologram Sphere`,!1,e=>{s=e,r?.setShowSphere(e)})),h.appendChild(g(`<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="8" cy="8" r="6.2"/><circle cx="8" cy="8" r="3.1"/><line x1="8" y1="1.8" x2="8" y2="14.2"/><line x1="1.8" y1="8" x2="14.2" y2="8"/></svg>`,`Toggle Polar Grid & Labels`,!0,e=>{c=e,r?.setShowGrid(e)})),e.appendChild(h),m(`planetary`),{update:()=>{e.offsetParent!==null&&(r?r.update(t,n):l())}}}var c5=`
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
`;function l5(e,t){e.innerHTML=``,e.className=`mission-ui-container`,function(e){let t=document.createElement(`style`);t.textContent=c5,e.appendChild(t)}(e);let n=document.createElement(`div`);n.style.flexGrow=`1`,n.style.display=`flex`,n.style.flexDirection=`column`,e.appendChild(n);let r=null,i=[],a=()=>{i.forEach(e=>{e()}),i.length=0,r&&=(r.dispose(),null)},o=async(e,n)=>{let r=window,i=r.SimulationControl;if(t.showMissions[e.id]||(t.showMissions[e.id]=!0,n?.(),window.dispatchEvent(new CustomEvent(`mission-visibility-changed`,{detail:{missionId:e.id}})),r.updateMissions&&r.updateMissions()),!await fn(e.id))return;let a=_(e.id,t.date);if(!a){let n=p.getDetailedRange(e.id),o=null;if(e.timeline&&e.timeline.length>0){let t=e.timeline.slice(1).concat(e.timeline.slice(0,1)).find(e=>{let t=new Date(e.date).getTime();return Number.isNaN(t)?!1:!n||t>=n.start+864e5&&t<=n.end-864e5});t&&(o=new Date(t.date))}if(!o&&n)o=new Date((n.start+n.end)*.5);else if(!o&&e.waypoints?.length){let t=e.waypoints[Math.floor(e.waypoints.length/2)]||e.waypoints[0],n=new Date(t.date);Number.isNaN(n.getTime())||(o=n)}o&&!Number.isNaN(o.getTime())&&(i?.jumpToDate?i.jumpToDate(o,!1):t.date=o,(t.simulationSpeed===0||t.simulationSpeed>1)&&(t.simulationSpeed=1),r.updateMissions&&r.updateMissions(),a=_(e.id,t.date))}po(t.date),n?.();let o=_o(e.id);if(o&&a){let{camera:e,controls:t}=i||{};e&&t&&ha(o,e,t)}},s=`all`,c=``,l=()=>{a(),n.innerHTML=``;let e=document.createElement(`div`);e.className=`finder-root`,e.style.padding=`0 0 8px`,e.innerHTML=`
      <div class="finder-search-row">
        <span class="finder-search-icon" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/></svg>
        </span>
        <input type="text" class="finder-input mission-search-input" placeholder="Search missions, Voyager, Saturn, NASA…" autocomplete="off" spellcheck="false" />
        <button type="button" class="finder-clear-btn mission-clear-btn" title="Clear search" aria-label="Clear search">×</button>
      </div>
      <div class="finder-filters mission-filters-row">
        <button type="button" class="finder-pill${s===`all`?` active`:``}" data-mfilter="all">All (${R.length})</button>
        <button type="button" class="finder-pill${s===`visible`?` active`:``}" data-mfilter="visible">Visible</button>
        <button type="button" class="finder-pill${s===`nasa`?` active`:``}" data-mfilter="nasa">NASA</button>
        <button type="button" class="finder-pill${s===`other`?` active`:``}" data-mfilter="other">ESA / Int.</button>
        <button type="button" class="finder-pill mission-bulk-btn" style="margin-left:auto;" title="Toggle all mission trajectories"></button>
      </div>
    `,n.appendChild(e);let r=e.querySelector(`.mission-search-input`),l=e.querySelector(`.mission-clear-btn`),d=Array.from(e.querySelectorAll(`[data-mfilter]`)),f=e.querySelector(`.mission-bulk-btn`);r.value=c,l.style.display=c.length>0?`flex`:`none`;let p=document.createElement(`div`);p.className=`mission-list`,n.appendChild(p);let m=[...R].sort((e,t)=>(e.waypoints[0]?.date?new Date(e.waypoints[0].date).getTime():0)-(t.waypoints[0]?.date?new Date(t.waypoints[0].date).getTime():0)),h=()=>{let e=m.some(e=>t.showMissions[e.id]);f.textContent=e?`Hide All`:`Show All`};h();let g=()=>{for(;i.length>0;)i.pop()?.();p.innerHTML=``;let e=c.trim().toLowerCase(),n=m.filter(n=>s===`visible`&&!t.showMissions[n.id]||s===`nasa`&&!(n.agency||``).toLowerCase().includes(`nasa`)||s===`other`&&(n.agency||``).toLowerCase().includes(`nasa`)?!1:!e||`${n.name||n.id} ${n.agency||``} ${n.launchYear||``} ${n.summary||``}`.toLowerCase().includes(e));n.length===0?p.innerHTML=`<div class="finder-empty">No missions match current filter</div>`:n.forEach(e=>{let n=document.createElement(`div`);n.className=`mission-list-item mission-item`;let r=document.createElement(`button`);r.type=`button`,r.className=`mission-toggle-btn`,r.title=`Toggle trajectory visibility`;let a=document.createElement(`div`);a.className=`mission-color-dot`,r.appendChild(a);let c=()=>{if(t.showMissions[e.id]){let t=`#${(e.color||0xffffff).toString(16).padStart(6,`0`)}`;a.style.backgroundColor=t,a.style.boxShadow=`0 0 8px ${t}`,a.style.borderColor=`rgba(255,255,255,0.6)`,r.setAttribute(`aria-pressed`,`true`)}else a.style.backgroundColor=`rgba(255,255,255,0.12)`,a.style.boxShadow=`none`,a.style.borderColor=`rgba(255,255,255,0.22)`,r.setAttribute(`aria-pressed`,`false`);h()};c(),r.onclick=n=>{n.stopPropagation(),t.showMissions[e.id]=!t.showMissions[e.id],c(),window.dispatchEvent(new CustomEvent(`mission-visibility-changed`,{detail:{missionId:e.id}}));let r=window;r.updateMissions&&r.updateMissions(),s===`visible`&&g()};let l=document.createElement(`div`);l.className=`mission-list-main`;let d=document.createElement(`span`);if(d.className=`mission-list-name`,d.textContent=e.name||e.id,l.appendChild(d),e.timeline&&e.timeline.length>1){let t=document.createElement(`span`);t.className=`mission-list-inline-hint`,t.textContent=e.timeline.slice(1,4).map(e=>e.label).join(` · `),l.appendChild(t)}if(n.appendChild(r),n.appendChild(l),e.launchYear){let t=document.createElement(`span`);t.className=`mission-list-year`,t.textContent=String(e.launchYear),n.appendChild(t)}if(e.agency){let t=document.createElement(`span`);t.className=`mission-list-agency`,t.textContent=e.agency,n.appendChild(t)}let f=document.createElement(`button`);f.type=`button`,f.className=`story-btn`,f.textContent=`🛰️`,f.title=`Focus on Probe`,f.onclick=t=>{t.stopPropagation(),o(e,c)},n.appendChild(f),n.onclick=()=>{u(e)};let m=t=>{t.detail.missionId===e.id&&document.body.contains(n)&&c()};window.addEventListener(`mission-visibility-changed`,m),i.push(()=>window.removeEventListener(`mission-visibility-changed`,m)),p.appendChild(n)})};r.addEventListener(`input`,()=>{c=r.value,l.style.display=c.length>0?`flex`:`none`,g()}),l.onclick=()=>{c=``,r.value=``,l.style.display=`none`,g(),r.focus()},d.forEach(e=>{e.onclick=()=>{s=e.dataset.mfilter||`all`,d.forEach(t=>{t.classList.toggle(`active`,t===e)}),g()}}),f.onclick=()=>{let e=!m.some(e=>t.showMissions[e.id]);m.forEach(n=>{t.showMissions[n.id]=e,window.dispatchEvent(new CustomEvent(`mission-visibility-changed`,{detail:{missionId:n.id}}))});let n=window;n.updateMissions&&n.updateMissions(),h(),g()},g()},u=e=>{a(),n.innerHTML=``;let s=document.createElement(`div`);s.className=`mission-header`;let c=document.createElement(`button`);c.type=`button`,c.className=`finder-back-btn`,c.textContent=`← Missions`,c.title=`Back to Mission List`,c.onclick=()=>{l()};let u=document.createElement(`div`);u.className=`mission-color-dot`,u.title=`Toggle trajectory visibility`;let d=()=>{if(t.showMissions[e.id]){let t=`#${(e.color||0xffffff).toString(16).padStart(6,`0`)}`;u.style.backgroundColor=t,u.style.boxShadow=`0 0 8px ${t}`,u.style.borderColor=`rgba(255,255,255,0.55)`}else u.style.backgroundColor=`rgba(255,255,255,0.12)`,u.style.boxShadow=`none`,u.style.borderColor=`rgba(255,255,255,0.22)`};d(),u.onclick=()=>{t.showMissions[e.id]=!t.showMissions[e.id],d(),window.dispatchEvent(new CustomEvent(`mission-visibility-changed`,{detail:{missionId:e.id}}));let n=window;n.updateMissions&&n.updateMissions()};let f=t=>{t.detail.missionId===e.id&&d()};window.addEventListener(`mission-visibility-changed`,f),i.push(()=>window.removeEventListener(`mission-visibility-changed`,f));let p=document.createElement(`div`);p.className=`mission-title-wrap`;let m=document.createElement(`h3`);m.className=`mission-title`,m.textContent=e.name||e.id,p.appendChild(m);let h=[e.agency,e.launchYear?`Launched ${e.launchYear}`:``].filter(Boolean);if(h.length>0){let e=document.createElement(`div`);e.className=`mission-meta`,e.textContent=h.join(` · `),p.appendChild(e)}let g=document.createElement(`button`);g.type=`button`,g.className=`finder-btn finder-btn-primary`,g.style.flex=`0 0 auto`,g.style.padding=`5px 10px`,g.textContent=`🛰️ Focus Probe`,g.onclick=()=>{o(e,d)},s.appendChild(c),s.appendChild(u),s.appendChild(p),s.appendChild(g),n.appendChild(s);let _=document.createElement(`div`);_.style.animation=`fadeIn 0.3s ease`;let v=document.createElement(`div`);v.className=`mission-details-grid`,_.appendChild(v);let y=document.createElement(`div`);y.className=`overview-col`,v.appendChild(y);let b=document.createElement(`div`);if(b.className=`timeline-col`,v.appendChild(b),e.modelPath){let t=document.createElement(`div`);t.className=`mission-preview-box`,y.appendChild(t),r=new rt(t),r.loadModel(e.modelPath)}else if(e.image){let t=document.createElement(`img`);t.className=`mission-image`,t.src=e.image,t.onerror=()=>{t.style.display=`none`},y.appendChild(t)}if(e.timeline&&e.timeline.length>0){let n=document.createElement(`h4`);n.textContent=`Mission Timeline`,n.style.margin=`0 0 10px 0`,n.style.color=`#fff`,n.style.opacity=`0.8`,b.appendChild(n);let r=document.createElement(`div`);r.className=`mission-timeline`,e.timeline.forEach(n=>{let i=document.createElement(`div`);i.className=`timeline-event`;let a=n.date instanceof Date?n.date.toISOString():n.date;i.dataset.date=a,i.dataset.color=`#${(e.color||0xffffff).toString(16).padStart(6,`0`)}`;let o=document.createElement(`div`);o.className=`timeline-dot`;let s=new Date(n.date)>t.date,c=i.dataset.color;s?(o.style.backgroundColor=`transparent`,o.style.border=`2px solid transparent`,o.style.boxShadow=`inset 0 0 0 1px ${c}`):(o.style.backgroundColor=c,o.style.border=`2px solid #222`,o.style.boxShadow=`none`),i.appendChild(o);let l=document.createElement(`span`);l.className=`event-date`,l.textContent=a.split(`T`)[0],l.onclick=t=>{t.stopPropagation();let r=window.SimulationControl;r?.jumpToMissionLocation&&r.jumpToMissionLocation(e.id,n.date,!0,!1)},i.appendChild(l);let u=document.createElement(`span`);u.className=`event-label`,u.textContent=n.label,u.onclick=t=>{t.stopPropagation();let r=window.SimulationControl;r?.jumpToMissionLocation&&r.jumpToMissionLocation(e.id,n.date,!0,!0)},i.appendChild(u),r.appendChild(i)}),b.appendChild(r)}if(e.summary){let t=document.createElement(`div`);t.className=`mission-summary`,t.textContent=e.summary,t.style.marginTop=`15px`,t.style.borderTop=`1px solid rgba(255,255,255,0.1)`,t.style.paddingTop=`10px`,_.appendChild(t)}n.appendChild(_)};window.addEventListener(`mission-selected`,e=>{let t=e.detail.missionId,n=R.find(e=>e.id===t);n&&u(n)}),l()}function u5(e){let t=document.querySelectorAll(`.mission-timeline .timeline-event`);if(t.length===0)return;let n=e.date;t.forEach(e=>{let t=e,r=t.dataset.date;if(!r)return;let i=new Date(r),a=t.dataset.color||`#fff`,o=t.querySelector(`.timeline-dot`);o&&(i>n?(o.style.backgroundColor=`transparent`,o.style.border=`2px solid transparent`,o.style.boxShadow=`inset 0 0 0 1px ${a}`):(o.style.backgroundColor=a,o.style.border=`2px solid #222`,o.style.boxShadow=`none`))})}var d5=`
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
`;function f5(){if(V.getWindow(`credits-window`))return;let e=V.createWindow(`credits-window`,`Credits / Notices`,{width:`480px`,height:`520px`,x:120,y:90,resizable:{minWidth:340,maxWidth:760,minHeight:260}});e.content.style.overflowY=`auto`,e.content.innerHTML=d5,V.hideWindow(`credits-window`)}function p5(e){let t=e.getContext();if(!t)return{gpuRaw:`WebGL unavailable`,gpuShort:`WebGL unavailable`,cores:`—`,maxTex:`—`,maxAniso:`—`,deviceRam:`—`};let n=t.getExtension(`WEBGL_debug_renderer_info`),r=n?String(t.getParameter(n.UNMASKED_RENDERER_WEBGL)):`WebGL2`,i=r.match(/ANGLE\s*\([^,]+,\s*(.+?)(?:\s*\(0x|\s+Direct3D|\s+OpenGL|\s+Vulkan|\s+Metal|,|$)/i),a=i?i[1].trim():r,o=Number(t.getParameter(t.MAX_TEXTURE_SIZE))||0,s=o>=1024?`${Math.round(o/1024)}K px`:`${o} px`,c=t.getExtension(`EXT_texture_filter_anisotropic`),l=c?`${t.getParameter(c.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}×`:`—`,u=navigator.hardwareConcurrency?`${navigator.hardwareConcurrency}`:`—`,d=navigator.deviceMemory;return{gpuRaw:r,gpuShort:a,cores:u,maxTex:s,maxAniso:l,deviceRam:d?`${d} GB`:`—`}}function m5(e){return e>=1e6?`${(e/1e6).toFixed(2)}M`:e>=1e4?`${(e/1e3).toFixed(1)}K`:e.toLocaleString()}function h5(e){if(typeof document>`u`||document.getElementById(`settings-popover-root`))return;f5();let t=document.createElement(`div`);t.id=`settings-popover-root`,t.className=`settings-popover-root`;let n=document.createElement(`button`);n.type=`button`,n.className=`settings-trigger-btn`,n.title=`Settings`,n.setAttribute(`aria-label`,`Settings`),n.setAttribute(`aria-haspopup`,`dialog`),n.setAttribute(`aria-expanded`,`false`),n.innerHTML=U.settings;let r=document.createElement(`div`);r.className=`settings-popover-card`,r.setAttribute(`role`,`dialog`),r.setAttribute(`aria-label`,`Settings`);let i=document.createElement(`div`);i.className=`settings-tab-bar`;let a=[{id:`settings`,label:`Settings`},{id:`ui`,label:`UI`},{id:`system`,label:`System`},{id:`about`,label:`About`}],o=new Map,s=new Map,c=`settings`,l=null,u=()=>{l!==null&&(window.clearInterval(l),l=null),n4(!1)},d=()=>{r.classList.contains(`open`)&&c===`system`?(n4(!0),se(),l===null&&(l=window.setInterval(se,500))):u()},f=e=>{c=e;for(let[t,n]of o)n.classList.toggle(`active`,t===e);for(let[t,n]of s)n.style.display=t===e?`flex`:`none`;r.classList.toggle(`system-wide`,e===`system`),d()};for(let e of a){let t=document.createElement(`button`);t.type=`button`,t.className=`settings-tab-btn`,t.textContent=e.label,t.addEventListener(`click`,()=>f(e.id)),i.appendChild(t),o.set(e.id,t)}let p=document.createElement(`div`);p.className=`settings-panel`;let m=(e,t,n,r,i,a,o,s=p)=>{let c=document.createElement(`div`);c.className=`settings-slider-row`;let l=document.createElement(`div`);l.className=`settings-row-head`;let u=document.createElement(`span`);u.textContent=e;let d=document.createElement(`span`);d.className=`settings-val`,l.append(u,d);let f=document.createElement(`input`);f.type=`range`,f.className=`settings-range`,f.min=String(t),f.max=String(n),f.step=String(r);let m=()=>{let e=i();f.value=String(e),d.textContent=o(e)};return m(),f.addEventListener(`input`,()=>{let e=parseFloat(f.value);a(e),d.textContent=o(e)}),c.append(l,f),s.appendChild(c),m},h=(e,t,n,r=p)=>{let i=document.createElement(`label`);i.className=`settings-toggle-row`;let a=document.createElement(`span`);a.textContent=e;let o=document.createElement(`input`);o.type=`checkbox`,o.className=`settings-checkbox`;let s=()=>{o.checked=t()};return s(),o.addEventListener(`change`,()=>n(o.checked)),i.append(a,o),r.appendChild(i),s},g=[],_=document.createElement(`div`);_.className=`settings-slider-row`;let v=document.createElement(`div`);v.className=`settings-row-head`;let y=document.createElement(`span`),b=document.createElement(`span`);b.className=`settings-val`,v.append(y,b);let x=document.createElement(`div`);x.className=`settings-seg-group`;let S=[{id:`auto`,labelKey:`Auto`},{id:`performance`,labelKey:`Performance`},{id:`balanced`,labelKey:`Balanced`},{id:`ultra`,labelKey:`Ultra`}],w=new Map,T=e=>H(e===`performance`?`Performance`:e===`balanced`?`Balanced`:`Ultra`),D=()=>{let e=_t(),t=mt();y.textContent=H(`Graphics Quality`),b.textContent=e===`auto`?`${H(`Auto`)} → ${T(t)}`:T(t);for(let t of S){let n=w.get(t.id);n&&(n.textContent=H(t.labelKey),n.classList.toggle(`active`,e===t.id))}};for(let e of S){let t=document.createElement(`button`);t.type=`button`,t.className=`settings-seg-btn`,t.addEventListener(`click`,()=>{nn(e.id),D()}),w.set(e.id,t),x.appendChild(t)}if(D(),g.push(D),window.addEventListener(E,D),_.append(v,x),p.appendChild(_),e.ambientLight){let t=e.ambientLight;g.push(m(`Ambient Light`,0,5,.05,()=>t.intensity,e=>{t.intensity=e},e=>e.toFixed(2)))}g.push(m(`Gamma`,.1,5,.05,()=>C.gamma,t=>{C.gamma=t,e.renderer.toneMappingExposure=t},e=>e.toFixed(2)));let O=document.createElement(`label`);O.className=`settings-toggle-row`;let k=document.createElement(`span`);k.className=`settings-hdr-label`;let A=document.createElement(`span`);A.textContent=`HDR Mode`;let M=document.createElement(`span`);M.className=`settings-hdr-badge`,M.setAttribute(`data-i18n-skip`,`1`),k.append(A,M);let N=document.createElement(`input`);N.type=`checkbox`,N.className=`settings-checkbox`,O.append(k,N),p.appendChild(O);let P=document.createElement(`div`);P.className=`settings-hdr-sub`,p.appendChild(P);let ee=m(`HDR Peak Brightness`,1.5,6,.1,()=>e2().peakLuminance,e=>function(e){let t=ly(e,1.5,6);Math.abs($.peakLuminance-t)<1e-4||($={...$,peakLuminance:t},uy($),my(),_y())}(e),e=>`${e.toFixed(1)}×`,P),te=m(`HDR Bloom`,0,1.5,.05,()=>e2().bloomStrength,e=>function(e){let t=ly(e,0,1.5);Math.abs($.bloomStrength-t)<1e-4||($={...$,bloomStrength:t},uy($),_y())}(e),e=>`${Math.round(e*100)}%`,P),F=()=>{let e=n2();N.checked=e.enabled,P.style.display=e.enabled?`flex`:`none`,e.extendedHdrActive?(M.textContent=`HDR16F`,M.className=`settings-hdr-badge active`):e.displaySupportsHdr?(M.textContent=`HDR`,M.className=`settings-hdr-badge ready`):(M.textContent=`SDR`,M.className=`settings-hdr-badge sdr`),ee(),te()};N.addEventListener(`change`,()=>{(function(e){let t=!!e;$.enabled!==t&&($={...$,enabled:t},uy($),my(),dy?.syncConfiguration(),_y())})(N.checked),F()}),F(),g.push(F),window.addEventListener(oy,()=>{F(),r.classList.contains(`open`)&&c===`system`&&se()}),g.push(h(`HD Surface Tiles (S2)`,()=>C.enableS2Terrain,e=>{C.enableS2Terrain=e})),g.push(h(`Zoom to Cursor`,()=>hr(),e=>{nt(e)})),g.push(h(`FPS Counter`,()=>C.showFPS,e=>{C.showFPS=e}));let I=document.createElement(`div`);I.className=`settings-panel`,g.push(h(`Telemetry Strip`,()=>ga().showTelemetryStrip,e=>ri(`showTelemetryStrip`,e),I)),g.push(h(`3D Target Reticle`,()=>ga().showSelectionReticle,e=>ri(`showSelectionReticle`,e),I)),g.push(h(`Quick Search Bar`,()=>ga().showQuickbar,e=>ri(`showQuickbar`,e),I)),g.push(h(`Context Action Bar`,()=>ga().showContextBar,e=>ri(`showContextBar`,e),I)),g.push(h(`Explore Welcome Chips`,()=>ga().showWelcomeChips,e=>ri(`showWelcomeChips`,e),I)),g.push(h(`Photo Mission Stamp`,()=>ga().showPhotoStamp,e=>ri(`showPhotoStamp`,e),I)),g.push(h(`Surface Scale Bar`,()=>ga().showScaleBar,e=>ri(`showScaleBar`,e),I));let ne=document.createElement(`button`);ne.type=`button`,ne.className=`settings-reset-layout-btn`,ne.innerHTML=`${U.resetLayout}<span>Reset Window Layout</span>`,ne.addEventListener(`click`,()=>{V.resetLayout(),ne.classList.add(`done`),window.setTimeout(()=>ne.classList.remove(`done`),900)}),I.appendChild(ne),window.addEventListener(ra,()=>{for(let e of g)e()});let re=document.createElement(`div`);re.className=`settings-panel settings-sys-panel`;let L=p5(e.renderer),ie=document.createElement(`div`);ie.className=`settings-sys-live`,re.appendChild(ie);let ae=!1,oe=document.createElement(`button`);oe.type=`button`,oe.className=`settings-about-btn settings-sys-copy-btn`;let R=()=>{ae||(oe.textContent=`📋 ${H(`Copy Debug Snapshot`)}`)};R(),oe.addEventListener(`click`,()=>{let e=t4(),t={hardware:L,viewport:{width:window.innerWidth,height:window.innerHeight,dpr:Number((window.devicePixelRatio||1).toFixed(2))},diagnostics:e},n=JSON.stringify(t,null,2);navigator.clipboard?.writeText(n).then(()=>{ae=!0,oe.textContent=`✓ ${H(`Copied!`)}`,window.setTimeout(()=>{ae=!1,R()},1200)},()=>{ae=!1,R()})}),window.addEventListener(ln,()=>{D(),R(),r.classList.contains(`open`)&&c===`system`&&se()}),re.appendChild(oe);let se=()=>{let t=t4(),n=e.starsRef.value?.userData?.manager,r=n?.getCounts?n.getCounts():null,i=(window.devicePixelRatio||1).toFixed(1);if(!t){ie.innerHTML=`<div class="settings-sys-block"><div class="settings-sys-label">${W(H(`Live Monitor`))}</div><div class="settings-sys-gpu">${W(H(`Initializing…`))}</div></div>`;return}let a=t.fps>=50?`good`:t.fps>=30?`warn`:`bad`,o=16.67,s=Math.min(100,t.cpuUpdateAvgMs/o*100),c=Math.min(100-s,t.gpuSubmitAvgMs/o*100),l=t.heapUsedMB===null?L.deviceRam:`${t.heapUsedMB.toFixed(0)} / ${(t.heapTotalMB??t.heapUsedMB).toFixed(0)} MB`,u=t.heapUsedMB!==null&&t.heapLimitMB&&t.heapLimitMB>0?Math.min(100,Math.round(t.heapUsedMB/t.heapLimitMB*100)):t.heapUsedMB!==null&&t.heapTotalMB&&t.heapTotalMB>0?Math.min(100,Math.round(t.heapUsedMB/t.heapTotalMB*100)):0,d=t.s2.activeReq+t.s2.queuedReq,f=t.s2.bodies.length>0?t.s2.bodies.slice(0,3).map(e=>`${e.id.charAt(0).toUpperCase()+e.id.slice(1)} ${e.visible}/${e.loaded}`).join(` · `):H(`None active`),p=t.earthHd.cached>0||t.earthHd.inFlight>0?`${t.earthHd.visible} / ${t.earthHd.cached}${t.earthHd.inFlight>0?` · ↓${t.earthHd.inFlight}`:``}`:H(`Idle`),m=r?`${m5(r.visible)} / ${m5(r.total)}`:`${m5(t.stars.visible)} / ${m5(t.stars.total)}`,h=t.activeProcesses.length>0?t.activeProcesses.slice(0,6).map(e=>`<span class="settings-sys-pill is-${e.kind}"><strong>${W(e.label)}</strong> ${W(e.detail)}</span>`).join(``):`<span class="settings-sys-pill is-idle">${W(H(`Idle — no active downloads`))}</span>`,g=t.topSubsystems.length>0?`${H(`Top CPU`)}: ${t.topSubsystems.map(e=>`${e.name} ${e.ms.toFixed(1)}ms`).join(` · `)}`:`${H(`Top CPU`)}: —`,_=`<div class="settings-sys-subrow" title="${W(g)}">${W(g)}</div>`,v=t.activeLayers.length>0?t.activeLayers.join(` · `):`—`,y=t.errorCount>0?`<span class="settings-sys-err-badge" title="${W(t.recentErrors.map(e=>`[${e.time}] ${e.message}`).join(`
`))}">⚠ ${t.errorCount}</span>`:``,b=e.renderer.domElement.width||window.innerWidth,x=e.renderer.domElement.height||window.innerHeight,S=(e.renderer.getPixelRatio()||1).toFixed(2).replace(/\.00$/,`.0`),C=mt(),w=_t()===`auto`?`${H(`Auto`)} (${T(j())})`:T(C);ie.innerHTML=`
      <div class="settings-sys-block settings-sys-perf-hero">
        <div class="settings-sys-hero-top">
          <div class="settings-sys-fps is-${a}">${t.fps} <span>FPS</span></div>
          <div class="settings-sys-frame-ms">
            <span>${t.frameAvgMs.toFixed(1)} ms</span>
            <small>p95 ${t.frameP95Ms.toFixed(1)} ms</small>
          </div>
        </div>
        <div class="settings-sys-bar" title="Frame budget (16.7 ms = 60 FPS)">
          <div class="settings-sys-bar-cpu" style="width:${s.toFixed(1)}%"></div>
          <div class="settings-sys-bar-gpu" style="width:${c.toFixed(1)}%"></div>
        </div>
        <div class="settings-sys-bar-legend">
          <span><i class="dot-cpu"></i>CPU ${t.cpuUpdateAvgMs.toFixed(1)} ms</span>
          <span><i class="dot-gpu"></i>GPU ${t.gpuSubmitAvgMs.toFixed(1)} ms</span>
        </div>
      </div>

      <div class="settings-sys-grid">
        <div class="settings-sys-cell">
          <span>${W(H(`RAM (JS Heap)`))}</span>
          <strong>${W(l)}</strong>
          ${u>0?`<div class="settings-sys-mini-bar"><div style="width:${u}%"></div></div>`:``}
        </div>
        <div class="settings-sys-cell">
          <span>${W(H(`VRAM (Est.)`))}</span>
          <strong>~${t.estimatedVramMB} MB</strong>
        </div>
        <div class="settings-sys-cell">
          <span>${W(H(`Draw Calls`))}</span>
          <strong>${t.drawCalls.toLocaleString()}</strong>
        </div>
        <div class="settings-sys-cell">
          <span>${W(H(`Triangles`))}</span>
          <strong>${m5(t.triangles)}</strong>
        </div>
        <div class="settings-sys-cell">
          <span>${W(H(`Textures / Shaders`))}</span>
          <strong>${t.textures.toLocaleString()} · ${t.programs}</strong>
        </div>
        <div class="settings-sys-cell">
          <span>${W(H(`Geometries`))}</span>
          <strong>${t.geometries.toLocaleString()}</strong>
        </div>
      </div>

      <div class="settings-sys-block">
        <div class="settings-sys-label">${W(H(`Loaded Tiles & Catalogs`))}</div>
        <div class="settings-sys-kv">
          <span>${W(H(`S2 Terrain Tiles`))}</span>
          <strong>${t.s2.visible} / ${t.s2.loaded}${d>0?` · ↓${d}`:``}</strong>
        </div>
        <div class="settings-sys-subnote">${W(f)}</div>
        <div class="settings-sys-kv">
          <span>${W(H(`Earth HD Tiles`))}</span>
          <strong>${W(p)}</strong>
        </div>
        <div class="settings-sys-kv">
          <span>${W(H(`Visible Stars`))}</span>
          <strong>${W(m)}</strong>
        </div>
      </div>

      <div class="settings-sys-block">
        <div class="settings-sys-label-row">
          <span class="settings-sys-label">${W(H(`Active Processes`))}</span>
          ${y}
        </div>
        <div class="settings-sys-subrow settings-sys-cam" title="${W(t.cameraContext.summary)}">${W(t.cameraContext.summary)}</div>
        <div class="settings-sys-subrow" title="${W(v)}">Layers: ${W(v)}</div>
        <div class="settings-sys-pills">${h}</div>
        ${_}
      </div>

      <div class="settings-sys-block settings-sys-hw">
        <div class="settings-sys-label">${W(H(`Hardware`))} · ${W(w)} · ${W(t.buildHash)}</div>
        <div class="settings-sys-gpu" title="${W(L.gpuRaw)}">${W(L.gpuShort)}</div>
        <div class="settings-sys-subnote">${W(L.cores)} ${W(H(`cores`))} · ${b}×${x} (@${S}× / ${i}×) · ${W(H(`Max Texture`))} ${W(L.maxTex)} · ${W(L.maxAniso)}</div>
        <div class="settings-sys-subnote">${W(H(`Display`))}: ${t.hdr.displaySupportsHdr?`HDR`:`SDR`} · ${W(t.hdr.modeLabel)}</div>
      </div>
    `},ce=document.createElement(`div`);ce.className=`settings-panel settings-about-panel`,ce.innerHTML=`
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
  `,ce.querySelector(`.settings-about-logo`)?.addEventListener(`click`,()=>{window.dispatchEvent(new CustomEvent(`replay-alice-flyby`)),z()}),ce.querySelector(`#settings-open-credits`)?.addEventListener(`click`,()=>{V.toggleWindow(`credits-window`),z()});let le=ce.querySelector(`#wr-fb-send`),ue=ce.querySelector(`#wr-fb-cat`),de=ce.querySelector(`#wr-fb-msg`),fe=ce.querySelector(`#wr-fb-status`);le?.addEventListener(`click`,async()=>{let e=(de?.value||``).trim();if(e.length<3)fe&&(fe.textContent=`Please enter at least 3 characters.`);else{le&&(le.disabled=!0),fe&&(fe.textContent=`Sending…`);try{let t=await fetch(`https://whiterabbit-share-links.live-clouds-mirror.workers.dev/feedback`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({source:`human`,category:ue?.value||`suggestion`,message:e,sceneUrl:window.location.href,context:{locale:document.documentElement.lang||`en`,viewport:`${window.innerWidth}x${window.innerHeight}`,isMobile:document.body.classList.contains(`is-mobile`)}})});if(!t.ok)throw Error(`HTTP ${t.status}`);de&&(de.value=``),fe&&(fe.textContent=`✓ Saved — thank you!`)}catch{fe&&(fe.textContent=`Could not send (offline?)`)}finally{le&&(le.disabled=!1)}}}),s.set(`settings`,p),s.set(`ui`,I),s.set(`system`,re),s.set(`about`,ce),r.append(i,p,I,re,ce),f(`settings`);let z=()=>{r.classList.contains(`open`)&&(r.classList.remove(`open`),n.classList.remove(`active`),n.setAttribute(`aria-expanded`,`false`),u())};n.addEventListener(`click`,e=>{e.stopPropagation();let t=r.classList.toggle(`open`);if(n.classList.toggle(`active`,t),n.setAttribute(`aria-expanded`,String(t)),t){for(let e of g)e();d()}else u()}),r.addEventListener(`click`,e=>e.stopPropagation()),document.addEventListener(`click`,z),window.addEventListener(`keydown`,e=>{e.key===`Escape`&&z()}),window.addEventListener(ms,()=>{for(let e of g)e()}),t.append(n,r),document.body.appendChild(t)}function g5(){let e=V.createWindow(`music-window`,`Music`,{width:`256px`,x:20,y:window.innerHeight-280,onClose:()=>{}});if(!e)return;e.element.classList.add(`music-dock-popover`);let t=()=>{if(document.body.classList.contains(`is-mobile`)||e.userMoved||e.element.style.display===`none`)return;let t=document.querySelector(`.dock-item[data-dock-id="music"]`),n=e.element.offsetWidth||256,r=e.element.offsetHeight||190,i=Math.round((window.innerWidth-n)/2),a=window.innerHeight-r-76;if(t){let e=t.getBoundingClientRect();i=Math.round(e.left+e.width/2-n/2),a=Math.round(e.top-r-14)}i=Math.max(16,Math.min(window.innerWidth-n-16,i)),a=Math.max(60,Math.min(window.innerHeight-r-74,a)),V.setWindowPosition(`music-window`,i,a,`none`,`none`)};window.addEventListener(tn,e=>{let n=e.detail;n?.id===`music-window`&&n.visible&&requestAnimationFrame(t)}),window.addEventListener(`resize`,t),document.addEventListener(`mousedown`,t=>{if(document.body.classList.contains(`is-mobile`)||e.userMoved||e.element.style.display===`none`)return;let n=t.target;n&&(e.element.contains(n)||n.closest(`.dock-item[data-dock-id="music"]`)||n.closest(`.playlist-modal`)||V.hideWindow(`music-window`))});let n=e.content;n.classList.add(`music-window-content`);let r=document.createElement(`div`);r.className=`volume-container`;let i=document.createElement(`label`);i.textContent=`Volume`;let a=document.createElement(`input`);a.type=`range`,a.min=`0`,a.max=`1`,a.step=`0.01`,a.value=C.music.volume.toString(),a.className=`volume-slider`,a.oninput=e=>{r4.setVolume(parseFloat(e.target.value))},r.appendChild(i),r.appendChild(a),n.appendChild(r);let o=document.createElement(`div`);o.className=`track-display`,o.textContent=C.music.currentTrackName||`---`,n.appendChild(o),e.update=()=>{o.textContent!==C.music.currentTrackName&&(o.textContent=C.music.currentTrackName)};let s=document.createElement(`div`);s.className=`control-buttons`;let c=document.createElement(`div`);c.className=`control-btn`,c.textContent=`⏮`,c.title=`Previous Track`,c.onclick=()=>r4.playPrevious();let l=document.createElement(`div`);l.className=`control-btn`;let u=C.music.volume>0&&C.music.enabled;l.textContent=u?`⏸`:`▶`,l.title=u?`Pause`:`Play`,l.onclick=()=>{let e=!C.music.enabled;r4.setEnabled(e),l.textContent=e?`⏸`:`▶`,l.title=e?`Pause`:`Play`};let d=e.update;e.update=()=>{d&&d();let e=C.music.enabled,t=e?`⏸`:`▶`;l.textContent!==t&&(l.textContent=t,l.title=e?`Pause`:`Play`)};let f=document.createElement(`div`);f.className=`control-btn`,f.textContent=`⏭`,f.title=`Next Track`,f.onclick=()=>r4.playNext();let p=document.createElement(`div`);p.className=`control-btn`,p.innerHTML=`
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="pointer-events: none;">
      <polyline points="16 3 21 3 21 8"></polyline>
      <line x1="4" y1="20" x2="21" y2="3"></line>
      <polyline points="21 16 21 21 16 21"></polyline>
      <line x1="15" y1="15" x2="21" y2="21"></line>
      <line x1="4" y1="4" x2="9" y2="9"></line>
    </svg>
  `,p.title=C.music.shuffle?`Shuffle: ON`:`Shuffle: OFF`,C.music.shuffle&&p.classList.add(`active`),p.onclick=()=>{C.music.shuffle=!C.music.shuffle,C.music.shuffle?(p.classList.add(`active`),p.title=`Shuffle: ON`):(p.classList.remove(`active`),p.title=`Shuffle: OFF`)};let m=document.createElement(`div`);m.className=`control-btn`,m.textContent=`☰`,m.title=`Edit Playlist`,m.onclick=()=>function(){let e=document.querySelector(`.playlist-modal-overlay`);e||=(_5(),document.querySelector(`.playlist-modal-overlay`)),t7(),e&&e.classList.add(`active`)}(),s.appendChild(c),s.appendChild(l),s.appendChild(f),s.appendChild(p),s.appendChild(m),n.appendChild(s),e.x=290,V.hideWindow(`music-window`)}function _5(){let e=document.createElement(`div`);e.className=`playlist-modal-overlay`;let t=document.createElement(`div`);t.className=`playlist-modal`;let n=document.createElement(`div`);n.className=`playlist-header`,n.innerHTML=`<h2>Playlist</h2>`;let r=document.createElement(`div`);r.className=`playlist-controls`;let i=document.createElement(`button`);i.className=`playlist-btn`,i.textContent=`All`,i.onclick=()=>r7(!0);let a=document.createElement(`button`);a.className=`playlist-btn`,a.textContent=`None`,a.onclick=()=>r7(!1);let o=document.createElement(`button`);o.className=`playlist-btn`,o.textContent=`Lyrics`,o.onclick=()=>i7(`Lyrics`);let s=document.createElement(`button`);s.className=`playlist-btn`,s.textContent=`Instrumental`,s.onclick=()=>i7(`Instrumental`),r.appendChild(i),r.appendChild(a),r.appendChild(o),r.appendChild(s);let c=document.createElement(`div`);c.className=`playlist-tracks`,c.id=`playlist-tracks-container`;let l=document.createElement(`div`);l.className=`playlist-footer`;let u=document.createElement(`button`);u.className=`playlist-close-btn`,u.textContent=`Close`,u.onclick=()=>{e.classList.remove(`active`)},l.appendChild(u),t.appendChild(n),t.appendChild(r),t.appendChild(c),t.appendChild(l),e.appendChild(t),document.body.appendChild(e),e.addEventListener(`click`,t=>{t.target===e&&e.classList.remove(`active`)})}var e7=!1;function t7(){let e=document.getElementById(`playlist-tracks-container`);e&&(e.innerHTML=``,!r4.tracks||r4.tracks.length===0?e7?e.innerHTML=`<div style="padding:10px; color:#aaa;">No tracks available.</div>`:(e7=!0,e.innerHTML=`<div style="padding:10px; color:#aaa;">Loading tracks...</div>`,r4.init().then(()=>t7())):r4.tracks.forEach(t=>{let n=document.createElement(`div`);n.className=`track-item`,C.music.playlist.includes(t.id)&&n.classList.add(`selected`);let r=document.createElement(`input`);r.type=`checkbox`,r.checked=C.music.playlist.includes(t.id),r.onchange=e=>{let r=e.target.checked;n7(t.id,r),r?n.classList.add(`selected`):n.classList.remove(`selected`)};let i=document.createElement(`span`);i.className=`track-label`,i.textContent=t.title.replace(/ \[(Lyrics|Instrumental)\]/g,``),n.onclick=e=>{e.target!==r&&(r.checked=!r.checked,r.dispatchEvent(new Event(`change`)))},n.appendChild(r),n.appendChild(i),e.appendChild(n)}))}function n7(e,t){t?C.music.playlist.includes(e)||C.music.playlist.push(e):C.music.playlist=C.music.playlist.filter(t=>t!==e),r4.setPlaylist(C.music.playlist)}function r7(e){e?C.music.playlist=r4.tracks.map(e=>e.id):C.music.playlist=[],r4.setPlaylist(C.music.playlist),t7()}function i7(e){let t=r4.tracks.filter(t=>t.title.includes(`[${e}]`)).map(e=>e.id);t.every(e=>C.music.playlist.includes(e))?C.music.playlist=C.music.playlist.filter(e=>!t.includes(e)):t.forEach(e=>{C.music.playlist.includes(e)||C.music.playlist.push(e)}),r4.setPlaylist(C.music.playlist),t7()}function a7(e,t,n){e.innerHTML=``;let r=document.createElement(`div`);r.className=`system-list`,e.appendChild(r);let i=e=>{let t=document.createElement(`div`);t.className=`system-section`;let n=document.createElement(`div`);return n.className=`system-section-title`,n.textContent=e,t.appendChild(n),r.appendChild(t),t},a=(e,t,n,r,i)=>{let a=document.createElement(`div`);a.className=`system-row`;let o=document.createElement(`div`);o.className=`system-label`,o.textContent=t,a.appendChild(o);let s=document.createElement(`div`);s.className=`system-slider-container`;let c=document.createElement(`input`);c.type=`range`,c.className=`system-slider`,c.min=`0`,c.max=`1000`,c.value=n().toString();let l=document.createElement(`span`);return l.className=`system-value`,l.textContent=i(),c.addEventListener(`input`,e=>{r(parseFloat(e.target.value));let t=i();l.textContent=t}),s.appendChild(c),a.appendChild(s),a.appendChild(l),e.appendChild(a),{update:()=>{c.value=n().toString(),l.textContent=i()}}},o=i(`Settings`);a(o,`Brightness`,()=>C.starBrightness<=1?C.starBrightness*700:700+(C.starBrightness-1)/.43*300,e=>{let n;n=e<=700?e/700:1+(e-700)/300*.43,C.starBrightness=n;let r=t.value;r?.userData.manager&&r.userData.manager.setBrightness(n)},()=>`${(C.starBrightness<=1?C.starBrightness*70:70+(C.starBrightness-1)/.43*30).toFixed(0)}%`),a(o,`Saturation`,()=>(C.starSaturation||0)*1e3,e=>{let n=e/1e3;C.starSaturation=n;let r=t.value;r?.userData.manager&&r.userData.manager.setSaturation(n)},()=>`${(C.starSaturation===void 0?.3:C.starSaturation).toFixed(1)}x`);let s=()=>{let e=C.magnitudeLimit>=13?13:C.magnitudeLimit;return(Math.max(2,Math.min(13,e))-2)/11*1e3},c=e=>{C.magnitudeLimit=e;let n=t.value;n?.userData.manager&&n.userData.manager.setMagnitudeLimit(e)},l=a(o,`Limit (Mag)`,s,e=>{let t=2+e/1e3*11;c(t>=12.95?22:t)},()=>C.magnitudeLimit>=13?`All`:C.magnitudeLimit.toFixed(1)),u=document.createElement(`div`);u.className=`system-row`,u.style.gap=`4px`,u.style.justifyContent=`flex-end`;let d=[{label:`Eye 6`,mag:6,title:`Naked eye under dark sky (~5k stars)`},{label:`Binoc 8`,mag:8,title:`Binocular depth (~42k stars)`},{label:`AT-HYG 11`,mag:11,title:`Full AT-HYG v4.0 base (~860k stars)`},{label:`Gaia Max`,mag:22,title:`All AT-HYG + Deep Gaia DR3 R2 stars (up to Mag 12.8 + dwarfs)`}],f=[];for(let e of d){let t=document.createElement(`button`);t.type=`button`,t.className=`finder-toggle-pill`,t.style.fontSize=`10px`,t.style.padding=`3px 7px`,t.textContent=e.label,t.title=e.title,t.onclick=()=>{c(e.mag),l.update(),g()},u.appendChild(t),f.push({btn:t,mag:e.mag})}o.appendChild(u);let p=document.createElement(`div`);p.className=`system-row`;let m=document.createElement(`div`);m.className=`system-label`,m.textContent=`Visible Stars`;let h=document.createElement(`span`);h.className=`system-value`,h.style.width=`auto`,h.style.fontSize=`11px`,h.style.color=`#9ed8ff`,p.append(m,h),o.appendChild(p);let g=()=>{let e=t.value?.userData?.manager,n=t.value?.userData?.skyTileStreamer?.getTelemetry?.(),r=t.value?.userData?.starOctreeStreamer?.getTelemetry?.(),i=t.value?.userData?.proceduralGalaxyStars?.getTelemetry?.();if(e){let t=e.getCounts(),a=n?.active?n.starsVisible??0:0,o=r?.active?r.starsVisible??0:0,s=i?.active?i.starsVisible??0:0,c=(t.visible+a+o+s).toLocaleString(`en-US`);(t.loading??0)+(n?.loadingCount??0)+(r?.loadingCount??0)>0?h.textContent=`${c} (Streaming DR4…)`:a>0&&(n?.maxMagVisible??0)>12.8?h.textContent=`${c} (DR4 Mag ${n?.maxMagVisible?.toFixed(1)})`:s>0?h.textContent=`${c} (+${i?.region??`Galaxy`})`:o>0?h.textContent=`${c} (+3D Octree)`:h.textContent=c}else h.textContent=`—`;for(let{btn:e,mag:t}of f){let n=t>=13?C.magnitudeLimit>=13:Math.abs(C.magnitudeLimit-t)<.08;e.classList.toggle(`active`,n)}};g(),window.addEventListener(hm,g);let _=[],v=(e,t,n,r)=>{let i=document.createElement(`div`);i.className=`system-row`;let a=document.createElement(`div`);a.className=`system-label`,a.textContent=t,i.appendChild(a);let o=document.createElement(`div`);o.className=`object-toggle`;let s=()=>{let e=n();o.textContent=e?`On`:`Off`,e?o.classList.add(`active`):o.classList.remove(`active`)};s(),_.push(s),o.addEventListener(`click`,()=>{r(!n()),s(),ds()}),i.appendChild(o),e.appendChild(i)};window.addEventListener(ms,()=>{document.body.contains(r)&&_.forEach(e=>{e()})});let y=i(`Sky & Deep Space`);v(y,`Milky Way`,()=>C.showMilkyWay,e=>{C.showMilkyWay=e,t.value?.userData?.milkyWay?.setVisible(e),t.value?.userData?.milkyWay3D?.setVisible(e)}),a(y,`MW Glow`,()=>(C.milkyWayBrightness??.45)*1e3,e=>{let n=e/1e3;C.milkyWayBrightness=n,t.value?.userData?.milkyWay?.setBrightness(n),t.value?.userData?.milkyWay3D?.setBrightness(n)},()=>`${Math.round((C.milkyWayBrightness??.45)*100)}%`),v(y,`Deep Sky (Messier)`,()=>C.showDeepSky,e=>{C.showDeepSky=e;let n=t.value?.userData?.deepSkyGroup;n&&(n.visible=e)}),v(y,`Proper Motion (3D)`,()=>C.enableProperMotion,e=>{C.enableProperMotion=e,t.value?.userData?.manager?.setEpoch(C.date)});let b=i(`Gaia DR4 Streaming`);v(b,`Sky Tiles (Mag 15.2)`,()=>C.enableDr4SkyStreaming!==!1,e=>{C.enableDr4SkyStreaming=e,g()}),v(b,`Live Telescope (Mag 20)`,()=>C.enableDr4LiveCone!==!1,e=>{C.enableDr4LiveCone=e,g()}),v(b,`3D Interstellar Octree`,()=>C.enableDr4Octree!==!1,e=>{C.enableDr4Octree=e,g()}),v(b,`3D Binary & BH Orbits`,()=>C.enableBinaryStarOrbits!==!1,e=>{C.enableBinaryStarOrbits=e,e||t.value?.userData?.binaryStarOrbits?.clear?.()}),v(b,`Procedural Galaxy`,()=>C.enableProceduralGalaxyStars!==!1,e=>{C.enableProceduralGalaxyStars=e,e||t.value?.userData?.proceduralGalaxyStars?.clearAllSectors?.(),g()});let x=i(`Galaxies & Cosmic Web`);v(x,`Real Surveys (550k+)`,()=>C.showRealGalaxies!==!1,e=>{C.showRealGalaxies=e}),v(x,`Gaia DR4 Quasars`,()=>C.showGaiaQuasars!==!1,e=>{C.showGaiaQuasars=e}),v(x,`Procedural Galaxies`,()=>C.enableProceduralGalaxies!==!1,e=>{C.enableProceduralGalaxies=e,e||t.value?.userData?.proceduralUniverseGalaxies?.clearAllSectors?.()}),v(x,`Legacy Web Lines`,()=>C.showCosmicWeb,e=>{C.showCosmicWeb=e})}function o7(e,t,n,r,i,o,s){e.innerHTML=``;let c=document.createElement(`div`);c.className=`system-list`,e.appendChild(c);let u=e=>{let t=document.createElement(`div`);t.className=`system-section`;let n=document.createElement(`div`);return n.className=`system-section-title`,n.textContent=e,t.appendChild(n),c.appendChild(t),t},d=(e,t,n,r,i)=>{let a=document.createElement(`div`);a.className=`system-row`;let o=document.createElement(`div`);o.className=`system-label`,o.textContent=t,a.appendChild(o);let s=document.createElement(`select`);s.className=`system-select`,Object.entries(n).forEach(([e,t])=>{let n=document.createElement(`option`);n.value=t,n.textContent=e,t===r()&&(n.selected=!0),s.appendChild(n)}),s.addEventListener(`change`,e=>{i(e.target.value)}),a.appendChild(s),e.appendChild(a)},f=(e,t,n,r,i)=>{let a=document.createElement(`div`);a.className=`system-row`;let o=document.createElement(`div`);o.className=`system-label`,o.textContent=t,a.appendChild(o);let s=document.createElement(`div`);s.className=`system-slider-container`;let c=document.createElement(`input`);c.type=`range`,c.className=`system-slider`,c.min=`0`,c.max=`1000`,c.value=n().toString();let l=document.createElement(`span`);return l.className=`system-value`,l.textContent=i(),c.addEventListener(`input`,e=>{r(parseFloat(e.target.value));let t=i();l.textContent=t}),s.appendChild(c),a.appendChild(s),a.appendChild(l),e.appendChild(a),{update:()=>{c.value=n().toString(),l.textContent=i()}}},p=u(`Coordinate System`);d(p,`Origin`,{"Center of Mass (Barycentric)":`Barycentric`,"Earth (Geocentric)":`Geocentric`,"Earth (Tychonic)":`Tychonic`,"Sun (Heliocentric)":`Heliocentric`},()=>C.coordinateSystem,e=>{C.coordinateSystem=e,ai(i,n,r),cr(o,s,n,r)}),d(p,`Reference Plane`,{Equatorial:`Equatorial`,Ecliptic:`Ecliptic`},()=>C.referencePlane,e=>{C.referencePlane=e,l(e,i)});let m=u(`Scale`),h=()=>{let e=document.createElement(`div`);e.className=`system-row`;let n=document.createElement(`div`);n.className=`system-label`,n.textContent=`Preset`,e.appendChild(n);let r=document.createElement(`select`);return r.className=`system-select`,Object.entries({Realistic:`Realistic`,Artistic:`Artistic`,Custom:`Custom`}).forEach(([e,t])=>{let n=document.createElement(`option`);n.value=t,n.textContent=e,r.appendChild(n)}),r.value=t.scalePreset,r.addEventListener(`change`,e=>{a(),t.scalePreset=e.target.value,_(t.scalePreset)}),e.appendChild(r),m.appendChild(e),{update:()=>{r.value=t.scalePreset}}},g=!1,_=e=>{g=!0,e===`Realistic`?(b(1),E(0)):e===`Artistic`&&(b(20),E((499/2499)**(1/3)*1e3)),g=!1,ds()},v=h(),y=()=>(C.sunScale*20-1)/69*1e3,b=e=>{let t=e/20;C.sunScale=t,r.scale.setScalar(t),ut(i,t),x&&x.update()},x=f(m,`Sun Scale`,y,e=>{let n=1+e/1e3*69;b(n),!g&&t.scalePreset!==`Custom`&&(t.scalePreset=`Custom`,v.update()),g||ds()},()=>`${(C.sunScale*20).toFixed(0)}x`),S=e=>1+2499*e**3,w=e=>((e-1)/2499)**(1/3),T=()=>{let e=C.planetScale*500;return w(e)*1e3},E=e=>{let t=e/1e3,r=S(t)/500;C.planetScale=r,n.forEach(e=>{e.mesh.scale.setScalar(r),e.moons?.forEach(e=>{e.mesh.scale.setScalar(r)})}),se(n),an({},!0),D&&D.update()},D=f(m,`Planet Scale`,T,e=>{a(),E(e),!g&&t.scalePreset!==`Custom`&&(t.scalePreset=`Custom`,v.update()),g||ds()},()=>`${(C.planetScale*500).toFixed(0)}x`),O={setScalePreset:e=>{t.scalePreset=e,v.update(),_(e)}};return ci({setScalePreset:e=>O.setScalePreset(e),setCustomScale:(e,n,r)=>{g=!0,b(n*20),E(w(e*500)*1e3),t.scalePreset=r,v.update(),g=!1,ds()},getPreset:()=>t.scalePreset}),window.addEventListener(`planet-scale-changed`,()=>{D&&D.update(),t.scalePreset!==`Custom`&&(t.scalePreset=`Custom`,v&&v.update()),ds()}),O}var s7=class{id;tabOrder;tabs;activeTabId;window;tabHeader;tabList;tabContentArea;constructor(e,t,n={}){this.id=e,this.tabOrder=n.tabOrder||[],this.tabs=[],this.activeTabId=null,this.window=V.createWindow(e,t,{...n,onClose:()=>this.onClose()}),this.window.controller=this,this.setupTabStructure(),this.setupDropZone(),V.hideWindow(this.id)}setupTabStructure(){let e=this.window.content;e.innerHTML=``,this.tabHeader=document.createElement(`div`),this.tabHeader.className=`tab-header`,e.appendChild(this.tabHeader),this.tabList=document.createElement(`div`),this.tabList.className=`tab-list`,this.tabHeader.appendChild(this.tabList),this.tabContentArea=document.createElement(`div`),this.tabContentArea.className=`tab-content-area`,e.appendChild(this.tabContentArea)}addTab(e,t,n,r=``){if(this.tabs.find(t=>t.id===e))return;let i=this.tabOrder;n.classList.add(`tab-content`),this.tabContentArea.appendChild(n);let a={id:e,title:t,contentElement:n,icon:r},o=this.tabs.length,s=i.indexOf(e);if(s!==-1)for(let e=0;e<this.tabs.length;e++){let t=this.tabs[e].id,n=i.indexOf(t);if(n===-1||n>s){o=e;break}}else o=this.tabs.length;this.tabs.splice(o,0,a),this.renderTabs(),this.tabs.length===1&&this.selectTab(e)}removeTab(e){let t=this.tabs.findIndex(t=>t.id===e);if(t>-1){let n=this.tabs[t];if(n.contentElement.parentNode===this.tabContentArea&&(this.tabContentArea.removeChild(n.contentElement),n.contentElement.classList.remove(`tab-content`,`active-content`)),this.tabs.splice(t,1),this.renderTabs(),this.activeTabId===e){if(this.tabs.length>0){let e=Math.max(0,t-1);this.selectTab(this.tabs[e].id)}else this.activeTabId=null}}}selectTab(e){this.tabs.find(t=>t.id===e)&&(this.activeTabId=e,this.renderTabs(),setTimeout(()=>{let t=this.tabs.findIndex(t=>t.id===e);t>-1&&this.tabList.children[t]&&this.tabList.children[t].scrollIntoView({behavior:`smooth`,block:`nearest`,inline:`center`})},0),this.tabs.forEach(t=>{t.id===e?t.contentElement.classList.add(`active-content`):t.contentElement.classList.remove(`active-content`)}))}renderTabs(){this.tabList.innerHTML=``,this.tabs.forEach(e=>{let t=document.createElement(`div`);t.className=`tab-item`,e.id===this.activeTabId&&t.classList.add(`active`);let n=document.createElement(`span`);n.className=`tab-icon`,n.innerHTML=e.icon||``;let r=document.createElement(`span`);r.className=`tab-title`,r.textContent=e.title,t.appendChild(n),t.appendChild(r),t.title=e.title,t.addEventListener(`mousedown`,t=>this.handleTabMouseDown(t,e)),this.tabList.appendChild(t)})}handleTabMouseDown(e,t){if(e.stopPropagation(),this.tabs.length<=1)return;let n=e.clientX,r=e.clientY,i=!1,a=e=>{let a=e.clientX-n,o=e.clientY-r;!i&&(Math.abs(a)>10||Math.abs(o)>10)&&(i=!0,this.detachTab(t,e.clientX,e.clientY),s())},o=()=>{i||this.selectTab(t.id),s()},s=()=>{document.removeEventListener(`mousemove`,a),document.removeEventListener(`mouseup`,o)};document.addEventListener(`mousemove`,a),document.addEventListener(`mouseup`,o)}detachTab(e,t,n){this.removeTab(e.id);let r=`window_${e.id}`,i=V.createWindow(r,e.title,{x:t-150,y:n-20,width:`300px`,height:`auto`,onClose:()=>{this.addTab(e.id,e.title,e.contentElement,e.icon)}});i.x=t-150,i.y=n-20,i.snapState={x:`none`,y:`none`},i.element.style.transform=`translate3d(${i.x}px, ${i.y}px, 0)`,i.element.classList.add(`dockable-window`),i.element.dataset.tabId=e.id,i.element.dataset.tabTitle=e.title,i.element.dataset.tabIcon=e.icon||``,e.contentElement.classList.remove(`tab-content`,`active-content`),i.content.appendChild(e.contentElement),V.showWindow(r),V.bringToFront(r);let a=new MouseEvent(`mousedown`,{bubbles:!0,cancelable:!0,view:window,clientX:t,clientY:n});i.element.dispatchEvent(a)}setupDropZone(){document.addEventListener(`mouseup`,()=>{let e=document.querySelectorAll(`.dockable-window`),t=this.tabHeader.getBoundingClientRect();e.forEach(e=>{let n=e;if(n.style.display===`none`)return;let r=n.getBoundingClientRect();if(!(r.right<t.left||r.left>t.right||r.bottom<t.top||r.top>t.bottom)){let e=n.dataset.tabId,t=n.dataset.tabTitle,r=n.dataset.tabIcon,i=n.querySelector(`.window-content`)?.firstElementChild;e&&t&&i&&(this.addTab(e,t,i,r),V.hideWindow(n.id))}})})}onClose(){}toggle(){V.toggleWindow(this.id)}};function c7(e,t,n){let r=V.createWindow(`time-window`,`Time & Speed`,{x:20,y:window.innerHeight-280,width:`250px`,snap:{x:`left`,y:`bottom`},onClose:()=>{}});V.hideWindow(`time-window`);let i=r.content;i.classList.add(`time-window-content`);let a=document.createElement(`div`);a.className=`time-display`,a.textContent=t.date,i.appendChild(a),a.style.cursor=`pointer`,a.title=`Click to change date`,a.onclick=()=>{l7(n,t,f)};let o=document.createElement(`div`);o.className=`speedometer-container`,o.innerHTML=`
        <div class="gauge-arc"></div>
        <div class="gauge-needle"></div>
        <div class="digital-speed">0x</div>
        <div class="speedometer-interaction"></div>
    `,i.appendChild(o);let s=document.createElement(`div`);s.className=`control-buttons`,[{label:`<<`,action:`rewind`},{label:`<`,action:`reverse`},{label:`||`,action:`pause`},{label:`>`,action:`play`},{label:`>>`,action:`forward`}].forEach(e=>{let t=document.createElement(`div`);t.className=`control-btn`,t.textContent=e.label,t.dataset.action=e.action,t.onclick=()=>g(e.action),s.appendChild(t)}),i.appendChild(s);let c=o.querySelector(`.gauge-needle`),l=o.querySelector(`.digital-speed`),u=o.querySelector(`.speedometer-interaction`);function d(e){if(e===0)return`PAUSED`;let t=Math.abs(e);return t>=1e9?`${Math.round(t/1e9).toLocaleString()} b`:t>=1e6?`${Math.round(t/1e6).toLocaleString()} m`:t>=100?`${Math.round(t).toLocaleString()}x`:t>=10?`${t.toFixed(1)}x`:`${t.toFixed(2)}x`}function f(){let e=n.simulationSpeed,r=0;if(e!==0){let t=Math.sign(e);r=Math.max(0,Math.min(10,Math.log10(Math.abs(e))))/10*90*t}c.style.transform=`rotate(${r}deg)`,e===0?(l.textContent=`PAUSED`,l.style.color=`#ffaa88`):(l.textContent=d(e),l.style.color=`#aaccff`),s.querySelectorAll(`.control-btn`).forEach(t=>{t.classList.remove(`active`);let n=t.dataset.action;n===`pause`&&e===0&&t.classList.add(`active`),n===`play`&&e===1&&t.classList.add(`active`),n===`reverse`&&e===-1&&t.classList.add(`active`)}),a.textContent=`${t.date} ${t.time}`}t.updateSpeedometer=f,f();function p(e){if(e=Math.max(-90,Math.min(90,e)),Math.abs(e)<1)n.simulationSpeed=0,t.speedFactor=`0x`;else{let r=Math.sign(e)*10**(Math.abs(e)/90*10);n.simulationSpeed=r,t.speedFactor=d(r)}f()}function m(e){let t=u.getBoundingClientRect(),n=t.left+t.width/2,r=t.bottom,i=e.clientX-n,a=r-e.clientY;p(90-Math.atan2(a,i)*180/Math.PI)}let h=!1;u.addEventListener(`mousedown`,e=>{h=!0,m(e)}),window.addEventListener(`mousemove`,e=>{h&&m(e)}),window.addEventListener(`mouseup`,()=>{h=!1});function g(e){let r=n.simulationSpeed,i=r===0?0:Math.log10(Math.abs(r));switch(e){case`pause`:n.simulationSpeed=0;break;case`play`:n.simulationSpeed=1;break;case`reverse`:n.simulationSpeed=-1;break;case`forward`:if(r<0){let e=Math.floor(i)-1;n.simulationSpeed=e<0?1:-(10**e)}else n.simulationSpeed=r===0?1:10**Math.min(10,Math.floor(i)+1);break;case`rewind`:if(r>0){let e=Math.floor(i)-1;n.simulationSpeed=e<0?-1:10**e}else n.simulationSpeed=r===0?-1:-(10**Math.min(10,Math.floor(i)+1))}t.speedFactor=d(n.simulationSpeed),f()}return{dateCtrl:{updateDisplay:()=>{},domElement:{querySelector:()=>null}},timeCtrl:{updateDisplay:()=>{}},stardateCtrl:{updateDisplay:()=>{}},speedDisplay:{update:f}}}function l7(e,t,n){let r=document.querySelector(`.date-modal-overlay`);r||=(u7(e,t,n),document.querySelector(`.date-modal-overlay`));let i=r.querySelector(`input[type="datetime-local"]`);if(i){let t=new Date(e.date),n=t.getTimezoneOffset()*6e4;i.value=new Date(t.getTime()-n).toISOString().slice(0,16)}r.classList.add(`active`)}function u7(e,t,n){let r=document.createElement(`div`);r.className=`date-modal-overlay`;let i=document.createElement(`div`);i.className=`date-modal`;let a=document.createElement(`h3`);a.textContent=`Set Simulation Time`;let o=document.createElement(`input`);o.type=`datetime-local`;let s=document.createElement(`div`);s.className=`date-modal-buttons`;let c=document.createElement(`button`);c.className=`date-modal-btn`,c.textContent=`Cancel`,c.onclick=()=>{r.classList.remove(`active`)};let l=document.createElement(`button`);l.className=`date-modal-btn confirm`,l.textContent=`Set Time`,l.onclick=()=>{o.value&&(e.date=new Date(o.value),e.simulationSpeed=0,t.speedFactor=`PAUSED`,n(),r.classList.remove(`active`))},s.appendChild(c),s.appendChild(l),i.appendChild(a),i.appendChild(o),i.appendChild(s),r.appendChild(i),document.body.appendChild(r),r.addEventListener(`click`,e=>{e.target===r&&r.classList.remove(`active`)})}function d7(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g={speedExponent:0,date:``,time:``,stardate:``,speedFactor:`0x`,planetScaleDisplay:`${500 .toFixed(0)}x`,sunScaleDisplay:`${20 .toFixed(1)}x`,rotate:`Left Click + Drag`,pan:`Right Click + Drag`,zoom:`Scroll`,focusEnter:`Double Click Object`,focusExit:`Escape Key`,fullScreen:`F11`,scalePreset:`Artistic`,timeWindow:!1,objectInfo:!1,musicWindow:!1,dock:!0,visualWindow:!1,explorerWindow:!1,updateMiniOrrery:null,updateGaiaHud:null},_={setScalePreset:e=>{}},v=()=>{let e=V.getWindow(`explorer-window`),t=V.getWindow(`object-info`),n=V.getWindow(`time-window`),r=!!(n&&n.element.style.display!==`none`),i=r&&n?Math.min(n.y,n.element.getBoundingClientRect().top||n.y):window.innerHeight-78,a=r?Math.max(120,window.innerHeight-i+14):92;if(e&&!e.userMoved&&e.snapState.x===`left`&&e.snapState.y===`top`){let t=Math.max(240,Math.floor(window.innerHeight-20-a));e.element.style.maxHeight=`${t}px`}if(t&&!t.userMoved){if(e&&e.element.style.display!==`none`&&e&&e.x<340&&e.y<140){let n=e.element.offsetWidth||460,r=e.element.offsetHeight||480,i=t.element.offsetWidth||300,o=e.y+r+12,s=window.innerHeight-o-a;if(s>=190)V.setWindowPosition(`object-info`,20,o,`left`,`none`),t.element.style.maxHeight=`${Math.max(180,Math.floor(s))}px`;else{let r=Math.min(e.x+n+14,Math.max(20,window.innerWidth-i-360));V.setWindowPosition(`object-info`,r,20,`none`,`top`),t.element.style.maxHeight=`${Math.max(220,window.innerHeight-20-a)}px`}}else V.setWindowPosition(`object-info`,20,20,`left`,`top`),t.element.style.maxHeight=`${Math.max(220,window.innerHeight-20-a)}px`}},{dateCtrl:y,timeCtrl:x,stardateCtrl:S,speedDisplay:w}=c7(null,g,C),T=new s7(`visual-tools`,`Visual Tools`,{width:`320px`,height:`auto`,snap:{x:`right`,y:`top`},resizable:{minWidth:280,maxWidth:520,minHeight:240,corner:`bottom-left`},tabOrder:[`objects`,`earth`,`orbits`,`magnetic`,`guides`,`stars`,`asterisms`,`system`]}),E=(e,t,n,r)=>{let i=``,a=r;if(typeof n==`function`?(a=n,i=``):i=n,typeof a!=`function`)return;let o=document.createElement(`div`);o.style.width=`100%`,a(o),T.addTab(e,t,o,i)};E(`objects`,`Bodies`,fs.bodies,n=>cs(n,e,t)),E(`earth`,`Earth`,fs.earth,t=>ss(t,e)),E(`orbits`,`Orbits`,fs.orbits,t=>ic(t,n,e,r)),E(`magnetic`,`Magnetism`,fs.magnetic,t=>ac(t,f,e,p)),E(`guides`,`Guides`,fs.guides,n=>rc(n,t,e,d)),E(`stars`,`Stars`,fs.stars,e=>a7(e,o,s)),E(`asterisms`,`Asterisms`,fs.asterisms,e=>us(e,i,a,u,m)),E(`system`,`System`,fs.system,i=>{_=o7(i,g,e,t,p,n,r)});let D=new s7(`explorer-window`,`Explorer`,{width:`460px`,height:`460px`,snap:{x:`left`,y:`top`},resizable:{minWidth:340,maxWidth:740,minHeight:280,corner:`bottom-right`},tabOrder:[`find`,`missions`,`events`,`tours`]}),O=D.window.onClose;D.window.onClose=()=>{O?.(),v()};let k=(e,t,n,r)=>{let i=document.createElement(`div`);i.style.width=`100%`,i.style.height=`100%`,i.style.display=`flex`,i.style.flexDirection=`column`,i.style.minHeight=`0`,r(i),D.addTab(e,t,i,n)};k(`find`,`Find`,fs.find,n=>a5(n,e,t,o,c,l)),k(`missions`,`Missions`,fs.missions,e=>l5(e,C)),k(`events`,`Events`,fs.events,t=>h8(t,c,l,e,_.setScalePreset)),k(`tours`,`Tours`,fs.tours,e=>nl(e));let A=`whiterabbit_radar_size`,j=()=>Math.max(200,Math.min(540,window.innerHeight-140,window.innerWidth-60)),M=e=>Math.round(Math.max(200,Math.min(j(),e))),N=320;try{let e=Number(window.localStorage.getItem(A));Number.isFinite(e)&&e>=200&&(N=M(e))}catch{}let P=V.createWindow(`radar-window`,`Radar`,{width:`${N}px`,height:`${N}px`,snap:{x:`right`,y:`bottom`}});P.content.style.padding=`0`,P.content.style.overflow=`hidden`,P.content.style.borderRadius=`12px`;let ee=document.createElement(`div`);ee.style.width=`100%`,ee.style.height=`100%`,P.content.appendChild(ee);let{update:te}=s5(ee,e,l);g.updateMiniOrrery=te;let F=()=>{let e=V.getWindow(`visual-tools`),t=V.getWindow(`earth-atlas-window`),n=P.element.style.display!==`none`,r=P.element.offsetWidth||N,i=e=>{if(!e)return;let t=e.element.offsetWidth||320,i=P.x<e.x+t+12&&P.x+r>e.x-12,a;a=n&&i&&P.y>e.y+80?Math.max(160,Math.floor(P.y-e.y-14)):Math.max(220,Math.floor(window.innerHeight-e.y-84)),e.element.style.maxHeight=`${a}px`};if(e&&!e.userMoved&&e.snapState.x===`right`&&e.snapState.y===`top`){let t=e.element.offsetWidth||320,n=window.innerWidth-t-20;(e.x!==n||e.y!==54)&&V.setWindowPosition(`visual-tools`,n,54,`right`,`top`)}if(i(e),t&&!t.userMoved){let n=!!(e&&e.element.style.display!==`none`),r=t.element.offsetWidth||328;if(n&&e&&e.x>window.innerWidth*.5){let t=Math.max(20,e.x-r-14);V.setWindowPosition(`earth-atlas-window`,t,54,`none`,`top`)}else V.setWindowPosition(`earth-atlas-window`,window.innerWidth-r-20,54,`right`,`top`)}i(t)},I=document.createElement(`div`);I.className=`radar-resize-handle window-resize-handle`,I.title=`Resize Radar (drag corner)`,P.element.appendChild(I);let ne=document.createElement(`div`);ne.className=`radar-resize-badge`,ne.textContent=`${N} × ${N}`,P.element.appendChild(ne);let re=(e,t,n,r)=>{let i=M(e);N=i,P.element.style.width=`${i}px`,P.element.style.height=`${i}px`,ne.textContent=`${i} × ${i}`,P.snapState.x===`right`?P.x=window.innerWidth-i-20:t!==void 0&&r!==void 0&&(P.x=Math.max(8,t+(r-i))),P.snapState.y===`bottom`?P.y=window.innerHeight-i-20:n!==void 0&&r!==void 0&&(P.y=Math.max(8,n+(r-i))),P.element.style.transform=`translate3d(${P.x}px, ${P.y}px, 0)`,F()};I.addEventListener(`mousedown`,e=>{if(e.button!==0)return;e.preventDefault(),e.stopPropagation(),V.bringToFront(`radar-window`);let t=e.clientX,n=e.clientY,r=P.element.offsetWidth||N,i=P.x,a=P.y;P.element.classList.add(`is-resizing`),document.body.style.cursor=`nwse-resize`;let o=e=>{if(!(e.buttons&1)){s();return}let o=e.clientX-t,c=e.clientY-n,l=Math.round((-o-c)*.5);re(r+l,i,a,r)},s=()=>{document.removeEventListener(`mousemove`,o),document.removeEventListener(`mouseup`,s),window.removeEventListener(`blur`,s),P.element.classList.remove(`is-resizing`),document.body.style.cursor=`default`;try{window.localStorage.setItem(A,String(N))}catch{}};document.addEventListener(`mousemove`,o),document.addEventListener(`mouseup`,s),window.addEventListener(`blur`,s)}),I.addEventListener(`dblclick`,e=>{e.stopPropagation(),re(320);try{window.localStorage.setItem(A,String(N))}catch{}}),window.addEventListener(`resize`,()=>{let e=M(N);e===N?F():re(e)}),V.hideWindow(`radar-window`),F(),ob.addItem(`explorer`,ec.explorer,`Explorer & Finder`,()=>{D.toggle(),v()}),ob.addItem(`radar`,ec.radar,`Radar (Mini-Orrery)`,()=>{V.toggleWindow(`radar-window`)}),ob.addItem(`objects`,ec.objects,`Object Info`,()=>{V.toggleWindow(`object-info`),v()}),ob.addSeparator(),ob.addItem(`time`,ec.time,`Time & Speed`,()=>{V.toggleWindow(`time-window`)}),ob.addItem(`visuals`,ec.visuals,`Visual Tools`,()=>{T.toggle()}),ob.addItem(`navigation`,ec.navigation,`Navigation Panel`,()=>{let e=b();ob.setActive(`navigation`,e)}),ob.setActive(`navigation`,ta()),window.addEventListener(no,()=>{ob.setActive(`navigation`,ta())}),ob.addSeparator();let L=()=>{hn(`orbit`),oa()&&na(l,!0),ig()?.clear(),l.resetMomentum?.(),l._virtualCamera&&(l._virtualCamera.up.set(0,1,0),l._virtualCamera instanceof ru&&(l._virtualCamera.zoom=1,l._virtualCamera.updateProjectionMatrix())),l.setVirtualTarget(new G(0,0,0)),l.setVirtualPosition(new G(0,200,400)),l.update()};ob.addItem(`home`,ec.home,`Reset View`,L,`Home`),ob.addItem(`music`,ec.music,`Music`,()=>{V.toggleWindow(`music-window`)}),ob.addItem(`vr`,ec.vr,`VR Mode`,()=>{window.dispatchEvent(new CustomEvent(`toggle-vr-mode`))}),window.addEventListener(`keydown`,e=>{if(e.key!==`Home`)return;let t=e.target?.tagName;t!==`INPUT`&&t!==`TEXTAREA`&&t!==`SELECT`&&(e.preventDefault(),L())}),ob.addItem(`fullscreen`,ec.fullscreen,`Full Screen`,()=>{let e=document,t=document.documentElement,n=e;!n.fullscreenElement&&!n.webkitFullscreenElement?t.requestFullscreen?t.requestFullscreen():t.webkitRequestFullscreen&&t.webkitRequestFullscreen():n.exitFullscreen?n.exitFullscreen():n.webkitExitFullscreen&&n.webkitExitFullscreen()},`F11`);let ie={"object-info":`objects`,"time-window":`time`,"music-window":`music`,"explorer-window":`explorer`,"radar-window":`radar`,"visual-tools":`visuals`},ae=()=>{for(let[e,t]of Object.entries(ie)){let n=V.getWindow(e),r=!!(n&&n.element.style.display!==`none`);ob.setActive(t,r)}};return ae(),window.addEventListener(tn,e=>{let t=e.detail;t?.id&&ie[t.id]&&ob.setActive(ie[t.id],!!t.visible),(t?.id===`radar-window`||t?.id===`visual-tools`||t?.id===`earth-atlas-window`)&&requestAnimationFrame(()=>F()),(t?.id===`explorer-window`||t?.id===`object-info`||t?.id===`time-window`)&&requestAnimationFrame(()=>v())}),window.addEventListener(gt,()=>{requestAnimationFrame(()=>{F(),v()})}),window.addEventListener(pt,()=>{re(320),requestAnimationFrame(()=>{F(),v()})}),window.addEventListener(`whiterabbit:restore-ui-windows`,e=>{let t=e.detail?.wins;if(!Array.isArray(t))return;let n=new Set(t);for(let e of[`object-info`,`time-window`,`visual-tools`,`explorer-window`,`radar-window`])n.has(e)?V.showWindow(e):V.hideWindow(e);ae(),requestAnimationFrame(()=>F())}),document.addEventListener(`fullscreenchange`,()=>{let e=document;ob.setActive(`fullscreen`,!!(document.fullscreenElement||e.webkitFullscreenElement))}),g5(),h5({renderer:s,ambientLight:h,starsRef:o}),i8(),mb({planets:e,sun:t,camera:c,controls:l,syncTopLeftWindows:v}),g.updateGaiaHud=u8({renderer:s,camera:c,controls:l,sun:t}).update,lb({onResetHome:L}),{uiState:g,dateCtrl:y,timeCtrl:x,stardateCtrl:S,speedDisplay:w}}var f7,p7=NaN,m7=NaN,h7=``,g7=``,_7=``,e9=0;function t9(e,t){let n=C.date.getTime(),r=performance.now(),i=n!==p7,a=C.simulationSpeed!==m7;if((i||a)&&(a||r-e9>=66)){if(e9=r,p7=n,i){let r=C.date.getFullYear(),i=`${r}-${String(C.date.getMonth()+1).padStart(2,`0`)}-${String(C.date.getDate()).padStart(2,`0`)}`,a=C.date.toLocaleTimeString(),o=(r+Math.floor((n-Date.UTC(r,0,0))/864e5)/365).toFixed(2),s=!1;i!==h7&&(h7=i,e.date=i,s=!0,f7===void 0&&(f7=t.dateCtrl.domElement?.querySelector(`input`)??null),f7&&f7.value!==i&&(f7.value=i),t.dateCtrl.updateDisplay()),a!==g7&&(g7=a,e.time=a,s=!0,t.timeCtrl.updateDisplay()),s&&typeof e.updateSpeedometer==`function`&&e.updateSpeedometer(),o!==_7&&(_7=o,e.stardate=o,t.stardateCtrl.updateDisplay())}a&&(m7=C.simulationSpeed,e.speedFactor=C.simulationSpeed===0?`0x`:`${Math.round(C.simulationSpeed).toLocaleString()}x`,t.speedDisplay&&t.speedDisplay.update())}let o=V.getWindow(`time-window`);o&&(e.timeWindow=o.element.style.display!==`none`);let s=V.getWindow(`object-info`);s&&(e.objectInfo=s.element.style.display!==`none`);let c=V.getWindow(`music-window`);c&&(e.musicWindow=c.element.style.display!==`none`,e.musicWindow&&c.update&&c.update());let l=V.getWindow(`visual-tools`);l&&(e.visualWindow=l.element.style.display!==`none`),ob.dock&&(e.dock=ob.dock.style.display!==`none`);let u=V.getWindow(`explorer-window`);u&&(e.explorerWindow=u.element.style.display!==`none`,e.explorerWindow&&u5(C));let d=e.updateGaiaHud;typeof d==`function`&&d();let f=V.getWindow(`radar-window`);f&&f.element.style.display!==`none`&&typeof e.updateMiniOrrery==`function`&&e.updateMiniOrrery()}var n9=`
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
  }
`,r9=`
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

    // Plate-solved J2000 Equatorial -> ESO 0932a Panorama Galactic orthonormal 3x3 matrix
    // (Kabsch SVD fit across 10 sky anchors: M42 Orion, LMC, SMC, M31, Pleiades, Carina,
    //  Sirius, Vega, Canopus, Rigel; corrects Serge Brunier's ~2.8° mosaic shift & ~2° pole tilt
    //  to 0.18° mean residual / < 1 px on M42, Carina & M31 — det = +1.0000000000):
    vec3 gal = vec3(
      dot(eq, vec3(-0.0010577321, -0.8910838388, -0.4538374966)),
      dot(eq, vec3( 0.4795613365, -0.3986983548,  0.7817036180)),
      dot(eq, vec3(-0.8775077240, -0.2168160834,  0.4277510728))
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
`;function i9(e){let t=new pu(1e9,48,32),n={uMap:{value:null},uBrightness:{value:C.milkyWayBrightness},uDistanceFade:{value:1}},r=new Y({uniforms:n,vertexShader:n9,fragmentShader:r9,side:1,depthWrite:!1,depthTest:!1,transparent:!0,blending:2}),i=new J(t,r);i.name=`MilkyWayBackdrop`,i.renderOrder=-10,i.frustumCulled=!1,i.visible=!1,e.add(i);let a=!1,o=1,s=()=>{i.visible=a&&C.showMilkyWay&&C.milkyWayBrightness>.001&&o>.001};return new ol().load(`/assets/textures/milky_way_4k.webp`,e=>{e.wrapS=gu,e.wrapT=id,e.minFilter=cd,e.magFilter=uu,e.colorSpace=ud,e.needsUpdate=!0,n.uMap.value=e,a=!0,s(),L.log(`Milky Way 4K Galactic backdrop loaded`)},void 0,e=>{L.warn(`Failed to load Milky Way backdrop texture:`,e)}),{mesh:i,setVisible(e){C.showMilkyWay=e,s()},setBrightness(e){C.milkyWayBrightness=e,n.uBrightness.value=e,s()},setDistanceFade(e){o=Math.max(0,Math.min(1,e)),n.uDistanceFade.value=o,s()}}}var a9=Math.PI/180,o9=180/Math.PI;function s9(e){if(e.byteLength<16)throw Error(`WRST-SKY buffer too small (${e.byteLength} bytes)`);let t=new DataView(e),n=t.getUint32(0,!0);if(n!==0x594b5357)throw Error(`Invalid WRST-SKY magic: 0x${n.toString(16)}`);let r=t.getUint16(4,!0),i=t.getUint16(6,!0),a=t.getUint32(8,!0),o=t.getUint32(12,!0);if(r!==1||i!==12)throw Error(`Unsupported WRST-SKY version=${r} stride=${i}`);let s=Math.floor((e.byteLength-16)/12),c=Math.min(a,s),l=new Float32Array(c),u=new Float32Array(c),d=new Float32Array(c),f=new Float32Array(c),p=16;for(let e=0;e<c;e++){l[e]=t.getFloat32(p,!0),u[e]=t.getFloat32(p+4,!0),d[e]=t.getInt16(p+8,!0)*.001;let n=t.getInt16(p+10,!0);f[e]=n===-32768?NaN:n*.001,p+=12}return{version:r,count:c,flags:o,ras:l,decs:u,mags:d,cis:f}}function c9(e){return e>=0?.5*Math.sqrt(Math.max(0,1+3*e)):1-.5*Math.sqrt(Math.max(0,1-3*e))}function l9(e){return e>=.5?(4*e*e-1)/3:(1-4*(1-e)*(1-e))/3}function u9(e,t,n){let r=0,i=0,a=0;switch(e){case 0:r=1,i=t,a=n;break;case 1:r=-t,i=1,a=n;break;case 2:r=-t,i=-n,a=1;break;case 3:r=-1,i=-n,a=-t;break;case 4:r=n,i=-1,a=-t;break;default:r=n,i=t,a=-1}let o=1/Math.hypot(r,i,a);return[r*o,i*o,a*o]}function d9(e,t,n,r){let i=Math.abs(e),a=Math.abs(t),o=Math.abs(n),s=0,c=0,l=0;i>=a&&i>=o?e>=0?(s=0,c=t/e,l=n/e):(s=3,c=n/e,l=t/e):a>=o?t>=0?(s=1,c=-e/t,l=n/t):(s=4,c=n/t,l=-e/t):n>=0?(s=2,c=-e/n,l=-t/n):(s=5,c=-t/n,l=-e/n);let u=1<<r,d=Math.max(0,Math.min(u-1,Math.floor(c9(c)*u))),f=Math.max(0,Math.min(u-1,Math.floor(c9(l)*u)));return{face:s,z:r,x:d,y:f}}function f9(e,t,n,r){let i=1<<t,[a,o,s]=u9(e,l9((n+.5)/i),l9((r+.5)/i)),c=Math.atan2(o,a)*o9;c<0&&(c+=360);let l=Math.asin(Math.max(-1,Math.min(1,s)))*o9,u=0;for(let t of[0,1])for(let c of[0,1]){let[l,d,f]=u9(e,l9((n+t)/i),l9((r+c)/i)),p=Math.max(-1,Math.min(1,a*l+o*d+s*f)),m=Math.acos(p)*o9;m>u&&(u=m)}return{cx:a,cy:o,cz:s,raDeg:c,decDeg:l,radiusDeg:u}}function p9(e){return`z${e.z}_f${e.face}_x${e.x}_y${e.y}`}function m9(e,t,n,r,i,a=16){let o=new Map,s=Math.abs(n)<.9?0:1,c=+(Math.abs(n)<.9),l=0*n-c*t,u=c*e-s*n,d=s*t-0*e,f=Math.hypot(l,u,d)||1;l/=f,u/=f,d/=f;let p=t*d-n*u,m=n*l-e*d,h=e*u-t*l,g=i=>{let a=p9(i);if(o.has(a))return;let s=f9(i.face,i.z,i.x,i.y),c=Math.max(-1,Math.min(1,e*s.cx+t*s.cy+n*s.cz)),l=Math.acos(c)*o9;l<=r+s.radiusDeg*1.08&&o.set(a,{...i,angDistDeg:l})},_=d9(e,t,n,i);g(_);let v=1<<i;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let n=_.x+e,r=_.y+t;n>=0&&n<v&&r>=0&&r<v&&g({face:_.face,z:i,x:n,y:r})}let y=[r*.55,r*1.05];for(let r of y){let a=Math.min(Math.PI*.48,r*a9),o=Math.cos(a),s=Math.sin(a);for(let r=0;r<12;r++){let a=r*Math.PI*2/12,c=Math.cos(a),f=Math.sin(a);g(d9(e*o+(l*c+p*f)*s,t*o+(u*c+m*f)*s,n*o+(d*c+h*f)*s,i))}}return[...o.values()].sort((e,t)=>e.angDistDeg-t.angDistDeg).slice(0,a)}function h9(e,t,n){let r=1,i=1;if(e<=11){r=e<=2?1:Math.max(.22,1-(e-2)*.085);let t=-.921*e;i=t<-6?Math.max(1.25,1.8+(t+6)*.08):Math.min(12,1.8+(t+6)**1.35*.35)}else if(e<=15.2){let t=(e-11)/4.2;r=.42-t*.24,i=1.75-t*.55}else{let t=Math.min(1,(e-15.2)/4.8);r=.24-t*.13,i=1.25-t*.35}let[a,o,s]=sp(t);return n[0]=a*r,n[1]=o*r,n[2]=s*r,i}function g9(e,t){let n=e.length,r=t+1e-4;if(n===0||e[0]>r)return 0;if(e[n-1]<=r)return n;let i=0,a=n-1,o=0;for(;i<=a;){let t=i+a>>1;e[t]<=r?(o=t+1,i=t+1):a=t-1}return o}var _9=2.5,eS=35,tS=28,nS=6,rS=3.261563777,iS=class{name=`starOctreeStreamer`;group;starsRef;sharedMaterial=null;exposureBoostUniform={value:0};indexManifest=null;indexFetchPromise=null;indexFailedUntilMs=0;loadedCells=new Map;inFlight=new Map;failedUntil=new Map;frameCounter=0;lastCamDistLy=0;lastStarsVisible=0;lastNearestCluster=null;tempCamLocal=new G;tempInvEuler=new gl;constructor(e,t){this.starsRef=t,this.group=new K,this.group.name=`GaiaDr4OctreeGroup`,this.group.renderOrder=-1,this.group.visible=!1,e.add(this.group)}ensureMaterial(){if(this.sharedMaterial)return this.sharedMaterial;let e=this.starsRef.value?.userData?.manager;return e?.createLinkedStarMaterial?(this.sharedMaterial=e.createLinkedStarMaterial({exposureBoostUniform:this.exposureBoostUniform}),this.sharedMaterial):null}ensureIndexLoaded(){this.indexManifest||this.indexFetchPromise||performance.now()<this.indexFailedUntilMs||(this.indexFetchPromise=fetch(ia()).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);return e.json()}).then(e=>{this.indexManifest=e,L.log(`[GaiaDR4 Octree] Loaded octree_index.json (${e.cells.length} 3D cells, ${e.totalStars.toLocaleString()} stars)`)}).catch(e=>{this.indexFailedUntilMs=performance.now()+2e4,L.warn(`[GaiaDR4 Octree] octree_index.json unavailable:`,e)}).finally(()=>{this.indexFetchPromise=null}))}update(e){this.frameCounter++;let t=C.enableDr4Octree!==!1,n=e.virtualCamPos;if(!t||!n){this.group.visible&&(this.group.visible=!1,this.lastStarsVisible=0,this.lastNearestCluster=null,this.notifyChanged());return}let r=n.length()/B,i=r*rS;if(this.lastCamDistLy=i,i<=_9){this.group.visible&&(this.group.visible=!1,this.lastStarsVisible=0,this.lastNearestCluster=null,this.notifyChanged());return}if(!this.ensureMaterial())return;e.universeRotation?(this.group.rotation.copy(e.universeRotation),this.tempInvEuler.set(-e.universeRotation.x,-e.universeRotation.y,-e.universeRotation.z,`ZYX`),this.tempCamLocal.copy(n).applyEuler(this.tempInvEuler)):(this.group.rotation.set(0,0,0),this.tempCamLocal.copy(n)),this.group.visible=!0;let a=Math.max(0,Math.min(1,(Math.log(Math.max(i,_9))-Math.log(_9))/(Math.log(eS)-Math.log(_9)))),o=a*a*(3-2*a),s=this.lastNearestCluster===null?Math.max(0,Math.min(1,(245-r)/45)):1,c=this.lastNearestCluster===null?.52:.72;this.exposureBoostUniform.value=c*o*s;let l=this.tempCamLocal.x,u=this.tempCamLocal.y,d=this.tempCamLocal.z,f=l/B,p=-d/B,m=u/B;for(let e of this.loadedCells.values())e.points.visible&&e.points.position.set(e.centerSceneX-l,e.centerSceneY-u,e.centerSceneZ-d);if(this.frameCounter%12==0){if(this.ensureIndexLoaded(),!this.indexManifest)return;let e=[],t=null,n=1/0;for(let i of this.indexManifest.cells){if(i.kind===`neighborhood`&&r>235)continue;let a=i.centerPc[0]-f,o=i.centerPc[1]-p,s=i.centerPc[2]-m,c=Math.hypot(a,o,s);i.kind===`cluster`&&c<n&&c<=i.activateDistPc+i.radiusPc&&(n=c,t=i.name),c<=(i.kind===`neighborhood`?195:i.activateDistPc)+i.radiusPc&&e.push({meta:i,distPc:c})}e.sort((e,t)=>e.distPc-t.distPc),this.lastNearestCluster=t;let i=new Set,a=Math.min(e.length,tS);for(let t=0;t<a;t++){let n=e[t].meta;i.add(n.id);let r=this.loadedCells.get(n.id);r?(r.lastUsedFrame=this.frameCounter,r.points.visible=!0,r.points.position.set(r.centerSceneX-l,r.centerSceneY-u,r.centerSceneZ-d)):this.inFlight.size<nS&&!this.inFlight.has(n.id)&&(this.failedUntil.get(n.id)??0)<performance.now()&&this.fetchCell(n,l,u,d)}let o=0;for(let[e,t]of this.loadedCells.entries())i.has(e)?o+=t.starCount:t.points.visible=!1;this.evictLru(),o!==this.lastStarsVisible&&(this.lastStarsVisible=o,this.notifyChanged())}}fetchCell(e,t,n,r){let i=new AbortController;this.inFlight.set(e.id,i),this.notifyChanged(),fetch(ao(e.file),{signal:i.signal}).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);return e.arrayBuffer()}).then(a=>{if(i.signal.aborted)return;let o=this.ensureMaterial();if(!o)return;let s=ip(a),c=s.count,l=new Float32Array(c*3),u=new Float32Array(c*3),d=new Float32Array(c),f=[1,1,1];for(let t=0;t<c;t++){let n=t*3,r=s.rawXYZ[n],i=s.rawXYZ[n+1],a=s.rawXYZ[n+2];l[n]=r*B,l[n+1]=a*B,l[n+2]=-i*B;let o=e.kind===`cluster`?Math.max(2.8,s.mags[t]-2.4):Math.max(4.5,s.mags[t]-.8);d[t]=h9(o,s.cis[t],f),u[n]=f[0],u[n+1]=f[1],u[n+2]=f[2]}let p=new ld;p.setAttribute(`position`,new il(l,3)),p.setAttribute(`color`,new il(u,3)),p.setAttribute(`starSize`,new il(d,1)),p.setAttribute(`starMag`,new il(s.mags,1));let m=new ed(p,o);m.name=`GaiaOctreeCell_${e.id}`,m.frustumCulled=!1;let h=e.centerPc[0]*B,g=e.centerPc[2]*B,_=-e.centerPc[1]*B;m.position.set(h-t,g-n,_-r),this.group.add(m),this.loadedCells.set(e.id,{meta:e,points:m,centerSceneX:h,centerSceneY:g,centerSceneZ:_,starCount:c,lastUsedFrame:this.frameCounter}),this.evictLru(),this.recomputeVisible()}).catch(t=>{t?.name!==`AbortError`&&(this.failedUntil.set(e.id,performance.now()+2e4),L.warn(`[GaiaDR4 Octree] Failed to load cell ${e.id}:`,t))}).finally(()=>{this.inFlight.delete(e.id),this.notifyChanged()})}evictLru(){for(;this.loadedCells.size>tS;){let e=null,t=1/0;for(let[n,r]of this.loadedCells.entries())r.lastUsedFrame<t&&(t=r.lastUsedFrame,e=n);if(!e)break;let n=this.loadedCells.get(e);n&&(this.group.remove(n.points),n.points.geometry.dispose()),this.loadedCells.delete(e)}}recomputeVisible(){let e=0;for(let t of this.loadedCells.values())t.points.visible&&(e+=t.starCount);this.lastStarsVisible=e,this.notifyChanged()}notifyChanged(){typeof window<`u`&&window.dispatchEvent(new CustomEvent(hm))}getClusters(){return this.indexManifest?this.indexManifest.cells.filter(e=>e.kind===`cluster`):[]}getTelemetry(){return{enabled:C.enableDr4Octree!==!1,active:this.group.visible,indexLoaded:this.indexManifest!==null,camDistLy:Number(this.lastCamDistLy.toFixed(2)),cellsLoaded:this.loadedCells.size,loadingCount:this.inFlight.size,starsVisible:this.lastStarsVisible,nearestCluster:this.lastNearestCluster}}dispose(){for(let e of this.inFlight.values())e.abort();this.inFlight.clear();for(let e of this.loadedCells.values())this.group.remove(e.points),e.points.geometry.dispose();this.loadedCells.clear(),this.sharedMaterial?.dispose(),this.sharedMaterial=null,this.group.parent?.remove(this.group)}},aS=4.5,oS=10,sS=8,cS=3,lS=2,uS=260,dS=class{name=`starSkyTileStreamer`;group;starsRef;sharedMaterial=null;exposureBoostUniform={value:1};telescopeMagGainUniform={value:0};indexManifest=null;indexFetchPromise=null;indexFailedUntilMs=0;prepackedCache=new Map;liveCache=new Map;inFlightPrepacked=new Map;inFlightLive=new Map;failedKeysUntil=new Map;frameCounter=0;lastCamDirWorld=new G(0,0,-1);lastLivePanMs=0;lastFovDeg=60;lastEffectiveMag=6;lastStarsVisible=0;lastMaxMagVisible=0;tempDirWorld=new G;tempDirLocal=new G;tempInvEuler=new gl;constructor(e,t){this.starsRef=t,this.group=new K,this.group.name=`GaiaDr4SkyTilesGroup`,this.group.renderOrder=-1,this.group.visible=!1,e.add(this.group)}ensureMaterial(){if(this.sharedMaterial)return this.sharedMaterial;let e=this.starsRef.value?.userData?.manager;return e?.createLinkedStarMaterial?(this.sharedMaterial=e.createLinkedStarMaterial({exposureBoostUniform:this.exposureBoostUniform,telescopeMagGainUniform:this.telescopeMagGainUniform}),this.sharedMaterial):null}ensureIndexLoaded(){this.indexManifest||this.indexFetchPromise||performance.now()<this.indexFailedUntilMs||(this.indexFetchPromise=fetch(_a()).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);return e.json()}).then(e=>{for(let t of e.tiles){let e=f9(t.f,t.z,t.x,t.y);t.cx=e.cx,t.cy=e.cy,t.cz=e.cz,t.radiusDeg=e.radiusDeg}this.indexManifest=e,L.log(`[GaiaDR4 Sky] Loaded sky_index.json (${e.tileCount} tiles, ${e.totalStars.toLocaleString()} stars, V=${e.minMag}..${e.maxMag})`)}).catch(e=>{this.indexFailedUntilMs=performance.now()+2e4,L.warn(`[GaiaDR4 Sky] sky_index.json unavailable (live cone still works):`,e)}).finally(()=>{this.indexFetchPromise=null}))}update(e){this.frameCounter++;let t=C.enableDr4SkyStreaming!==!1,n=e.camera,r=typeof n.fov==`number`&&Number.isFinite(n.fov)?n.fov:60;if(this.lastFovDeg=r,!t||r>26){this.group.visible&&(this.group.visible=!1,this.lastStarsVisible=0,this.lastMaxMagVisible=0,this.abortAllInFlight(),this.notifyChanged());return}if(!this.ensureMaterial())return;this.group.visible=!0;let i=Math.max(1,26/Math.max(.15,r)),a=Math.min(7.8,3.6*Math.log10(i)+1.6),o=Math.min(20,Math.max(C.magnitudeLimit,12.6)+a);this.lastEffectiveMag=o,this.telescopeMagGainUniform.value=a,this.exposureBoostUniform.value=Math.min(4.8,1.15+Math.max(0,(25-r)/24)*3.2),n.getWorldDirection(this.tempDirWorld);let s=this.tempDirWorld.dot(this.lastCamDirWorld),c=performance.now();s<.99985&&(this.lastCamDirWorld.copy(this.tempDirWorld),this.lastLivePanMs=c),this.tempDirLocal.copy(this.tempDirWorld),e.universeRotation&&(this.tempInvEuler.set(-e.universeRotation.x,-e.universeRotation.y,-e.universeRotation.z,`ZYX`),this.tempDirLocal.applyEuler(this.tempInvEuler)),this.tempDirLocal.normalize();let l=this.tempDirLocal.x,u=-this.tempDirLocal.z,d=this.tempDirLocal.y;if(this.frameCounter%8==0){let e=Math.max(.6,r*.78);if(this.ensureIndexLoaded(),this.indexManifest&&this.updatePrepackedTiles(l,u,d,e,o),C.enableDr4LiveCone!==!1&&r<=aS){let t=c-this.lastLivePanMs>=uS;this.updateLiveConeTiles(l,u,d,r,e,o,t)}else for(let e of this.liveCache.values())e.points.visible=!1;this.recomputeVisibleTotals()}}updatePrepackedTiles(e,t,n,r,i){let a=this.indexManifest;if(!a)return;let o=[];for(let i=0;i<a.tiles.length;i++){let s=a.tiles[i],c=Math.max(-1,Math.min(1,e*(s.cx??0)+t*(s.cy??0)+n*(s.cz??0))),l=Math.acos(c)*180/Math.PI;l<=r+(s.radiusDeg??18)*1.05&&o.push({tile:s,angDeg:l})}o.sort((e,t)=>e.angDeg-t.angDeg);let s=new Set,c=Math.min(o.length,6);for(let e=0;e<c;e++){let t=o[e].tile,n=t.file;s.add(n);let r=this.prepackedCache.get(n);if(r){r.lastUsedFrame=this.frameCounter,r.points.visible=!0;let e=g9(r.mags,i);r.visibleCount=e,r.points.geometry.setDrawRange(0,e)}else this.inFlightPrepacked.size<cS&&!this.inFlightPrepacked.has(n)&&(this.failedKeysUntil.get(n)??0)<performance.now()&&this.fetchSkyTile(n,ii(t.file),!1,i)}for(let[e,t]of this.prepackedCache.entries())s.has(e)||(t.points.visible=!1,t.visibleCount=0);this.evictLru(this.prepackedCache,oS)}updateLiveConeTiles(e,t,n,r,i,a,o){let s=r<=1.8?7:6,c=this.indexManifest?Math.max(12.8,this.indexManifest.maxMag):12.8,l=m9(e,t,n,Math.min(i,2.6),s,4),u=new Set;for(let e of l){let t=`live_${p9(e)}_m${Math.round(c*10)}_200`;u.add(t);let n=this.liveCache.get(t);if(n){n.lastUsedFrame=this.frameCounter,n.points.visible=!0;let e=g9(n.mags,a);n.visibleCount=e,n.points.geometry.setDrawRange(0,e)}else if(o&&this.inFlightLive.size<lS&&!this.inFlightLive.has(t)&&(this.failedKeysUntil.get(t)??0)<performance.now()){let n=un(e.face,e.z,e.x,e.y,c,20);this.fetchSkyTile(t,n,!0,a)}}for(let[e,t]of this.liveCache.entries())u.has(e)||(t.points.visible=!1,t.visibleCount=0);this.evictLru(this.liveCache,sS)}fetchSkyTile(e,t,n,r){let i=n?this.inFlightLive:this.inFlightPrepacked,a=new AbortController;i.set(e,a),this.notifyChanged(),fetch(t,{signal:a.signal}).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);return e.arrayBuffer()}).then(t=>{if(a.signal.aborted)return;let i=this.ensureMaterial();if(!i)return;let o=s9(t),s=o.count,c=new Float32Array(s*3),l=new Float32Array(s*3),u=new Float32Array(s),d=[1,1,1];for(let e=0;e<s;e++){let t=e*3,[n,r,i]=c3(o.ras[e],o.decs[e]);c[t]=n*s3,c[t+1]=r*s3,c[t+2]=i*s3,u[e]=h9(o.mags[e],o.cis[e],d),l[t]=d[0],l[t+1]=d[1],l[t+2]=d[2]}let f=new ld;f.setAttribute(`position`,new il(c,3)),f.setAttribute(`color`,new il(l,3)),f.setAttribute(`starSize`,new il(u,1)),f.setAttribute(`starMag`,new il(o.mags,1));let p=g9(o.mags,r);f.setDrawRange(0,p);let m=new ed(f,i);m.name=`GaiaSkyTile_${e}`,m.frustumCulled=!1,this.group.add(m);let h=n?this.liveCache:this.prepackedCache;h.set(e,{key:e,isLive:n,points:m,mags:o.mags,starCount:s,visibleCount:p,lastUsedFrame:this.frameCounter,maxMag:s>0?o.mags[s-1]:0}),this.evictLru(h,n?sS:oS),this.recomputeVisibleTotals()}).catch(t=>{t?.name!==`AbortError`&&(this.failedKeysUntil.set(e,performance.now()+15e3),L.warn(`[GaiaDR4 Sky] Failed to load tile ${e}:`,t))}).finally(()=>{i.delete(e),this.notifyChanged()})}evictLru(e,t){for(;e.size>t;){let t=null,n=1/0;for(let[r,i]of e.entries())i.lastUsedFrame<n&&(n=i.lastUsedFrame,t=r);if(!t)break;let r=e.get(t);r&&(this.group.remove(r.points),r.points.geometry.dispose()),e.delete(t)}}abortAllInFlight(){for(let e of this.inFlightPrepacked.values())e.abort();for(let e of this.inFlightLive.values())e.abort();this.inFlightPrepacked.clear(),this.inFlightLive.clear()}recomputeVisibleTotals(){let e=0,t=0;for(let n of this.prepackedCache.values())if(n.points.visible&&n.visibleCount>0){e+=n.visibleCount;let r=n.mags[Math.min(n.visibleCount-1,n.mags.length-1)]??0;r>t&&(t=r)}for(let n of this.liveCache.values())if(n.points.visible&&n.visibleCount>0){e+=n.visibleCount;let r=n.mags[Math.min(n.visibleCount-1,n.mags.length-1)]??0;r>t&&(t=r)}(e!==this.lastStarsVisible||Math.abs(t-this.lastMaxMagVisible)>.1)&&(this.lastStarsVisible=e,this.lastMaxMagVisible=t,this.notifyChanged())}notifyChanged(){typeof window<`u`&&window.dispatchEvent(new CustomEvent(hm))}getTelemetry(){return{enabled:C.enableDr4SkyStreaming!==!1,liveConeEnabled:C.enableDr4LiveCone!==!1,active:this.group.visible,fovDeg:Number(this.lastFovDeg.toFixed(2)),effectiveMagLimit:Number(this.lastEffectiveMag.toFixed(2)),indexLoaded:this.indexManifest!==null,prepackedTilesLoaded:this.prepackedCache.size,liveTilesLoaded:this.liveCache.size,loadingCount:this.inFlightPrepacked.size+this.inFlightLive.size,starsVisible:this.lastStarsVisible,maxMagVisible:Number(this.lastMaxMagVisible.toFixed(2))}}dispose(){this.abortAllInFlight();for(let e of this.prepackedCache.values())this.group.remove(e.points),e.points.geometry.dispose();for(let e of this.liveCache.values())this.group.remove(e.points),e.points.geometry.dispose();this.prepackedCache.clear(),this.liveCache.clear(),this.sharedMaterial?.dispose(),this.sharedMaterial=null,this.group.parent?.remove(this.group)}},fS={Earth:[{name:`Moon`,body:`Moon`,category:`largest`,radius:.27,diameter:3474.8,color:8947848,type:`real`,period:27.3,texture:`/assets/textures/moon.jpg`,tidallyLocked:!0,axialTilt:6.7,mass:7342e19,gravity:1.62,meanTemp:220,discoveryYear:`Prehistoric`,discoveredBy:`Unknown`}],Jupiter:[{name:`Io`,category:`largest`,radius:.28,diameter:3643.2,color:0xffff00,type:`jovian`,moonIndex:0,period:1.77,texture:`/assets/textures/io.png`,tidallyLocked:!0,axialTilt:0,mass:8932e19,gravity:1.796,meanTemp:110,discoveryYear:1610,discoveredBy:`Galileo Galilei`},{name:`Europa`,category:`largest`,radius:.24,diameter:3121.6,color:0xffffff,type:`jovian`,moonIndex:1,period:3.55,texture:`/assets/textures/europa.png`,tidallyLocked:!0,axialTilt:0,mass:48e21,gravity:1.314,meanTemp:102,discoveryYear:1610,discoveredBy:`Galileo Galilei`},{name:`Ganymede`,category:`largest`,radius:.41,diameter:5268.2,color:0xdddddd,type:`jovian`,moonIndex:2,period:7.15,texture:`/assets/textures/ganymede.png`,tidallyLocked:!0,axialTilt:0,mass:1482e20,gravity:1.428,meanTemp:110,discoveryYear:1610,discoveredBy:`Galileo Galilei`,magneticField:{strength:2,tilt:176,color:65535}},{name:`Callisto`,category:`largest`,radius:.37,diameter:4820.6,color:0xaaaaaa,type:`jovian`,moonIndex:3,period:16.7,texture:`/assets/textures/callisto.png`,tidallyLocked:!0,axialTilt:0,mass:1076e20,gravity:1.235,meanTemp:134,discoveryYear:1610,discoveredBy:`Galileo Galilei`}],Saturn:[{name:`Titan`,category:`largest`,radius:.4,diameter:5150,distance:.00816,color:0xffaa00,type:`simple`,period:15.95,texture:`/assets/textures/titan.png`,tidallyLocked:!0,axialTilt:0,mass:1345e20,gravity:1.352,meanTemp:94,discoveryYear:1655,discoveredBy:`Christiaan Huygens`}],Neptune:[{name:`Triton`,category:`largest`,radius:.21,diameter:2706.8,color:0xffcccc,type:`simple`,distance:.00237,period:5.88,texture:`/assets/textures/triton.jpg`,tidallyLocked:!0,axialTilt:0,mass:214e20,gravity:.779,meanTemp:38,discoveryYear:1846,discoveredBy:`William Lassell`}]},pS={Mars:[{name:`Phobos`,category:`major`,radius:.0018,diameter:22.2,color:8947848,type:`simple`,distance:627e-7,period:.319,texture:`/assets/textures/phobos.jpg`,tidallyLocked:!0,axialTilt:0,mass:10659e12,gravity:.0057,meanTemp:233,discoveryYear:1877,discoveredBy:`Asaph Hall`},{name:`Deimos`,category:`major`,radius:98e-5,diameter:12.4,color:0x999999,type:`simple`,distance:157e-6,period:1.263,texture:`/assets/textures/deimos.jpg`,tidallyLocked:!0,axialTilt:0,mass:14762e11,gravity:.003,meanTemp:233,discoveryYear:1877,discoveredBy:`Asaph Hall`}],Saturn:[{name:`Mimas`,category:`major`,radius:.031,diameter:396.4,color:0xcccccc,type:`simple`,distance:.001239,period:.942,texture:`/assets/textures/mimas.jpg`,tidallyLocked:!0,axialTilt:0,mass:375e17,gravity:.064,meanTemp:64,discoveryYear:1789,discoveredBy:`William Herschel`},{name:`Enceladus`,category:`major`,radius:.0397,diameter:504.2,color:0xffffff,type:`simple`,distance:.00159,period:1.37,texture:`/assets/textures/enceladus.jpg`,tidallyLocked:!0,axialTilt:0,mass:108e18,gravity:.113,meanTemp:75,discoveryYear:1789,discoveredBy:`William Herschel`},{name:`Tethys`,category:`major`,radius:.0835,diameter:1062.2,color:0xdddddd,type:`simple`,distance:.00197,period:1.888,texture:`/assets/textures/tethys.jpg`,tidallyLocked:!0,axialTilt:0,mass:618e18,gravity:.146,meanTemp:86,discoveryYear:1684,discoveredBy:`Giovanni Cassini`},{name:`Dione`,category:`major`,radius:.088,diameter:1122.8,color:0xcccccc,type:`simple`,distance:.00252,period:2.737,texture:`/assets/textures/dione.jpg`,tidallyLocked:!0,axialTilt:0,mass:11e20,gravity:.232,meanTemp:87,discoveryYear:1684,discoveredBy:`Giovanni Cassini`},{name:`Rhea`,category:`major`,radius:.12,diameter:1527.6,color:0xbbbbbb,type:`simple`,distance:.00352,period:4.518,texture:`/assets/textures/rhea.jpg`,tidallyLocked:!0,axialTilt:0,mass:231e19,gravity:.264,meanTemp:76,discoveryYear:1672,discoveredBy:`Giovanni Cassini`},{name:`Iapetus`,category:`major`,radius:.115,diameter:1468.6,color:8943462,type:`simple`,distance:.0238,period:79.33,texture:`/assets/textures/iapetus.jpg`,tidallyLocked:!0,axialTilt:0,mass:181e19,gravity:.223,meanTemp:110,discoveryYear:1671,discoveredBy:`Giovanni Cassini`}],Uranus:[{name:`Miranda`,category:`major`,radius:.037,diameter:471.6,color:0xaaaaaa,type:`simple`,distance:866e-6,period:1.413,tidallyLocked:!0,axialTilt:0,mass:659e17,gravity:.079,meanTemp:60,discoveryYear:1948,discoveredBy:`Gerard Kuiper`},{name:`Ariel`,category:`major`,radius:.091,diameter:1157.8,color:0xcccccc,type:`simple`,distance:.00128,period:2.52,texture:`/assets/textures/ariel.jpg`,tidallyLocked:!0,axialTilt:0,mass:135e19,gravity:.269,meanTemp:60,discoveryYear:1851,discoveredBy:`William Lassell`},{name:`Umbriel`,category:`major`,radius:.092,diameter:1169.4,color:7829367,type:`simple`,distance:.00178,period:4.144,texture:`/assets/textures/umbriel.jpg`,tidallyLocked:!0,axialTilt:0,mass:117e19,gravity:.234,meanTemp:75,discoveryYear:1851,discoveredBy:`William Lassell`},{name:`Titania`,category:`major`,radius:.123,diameter:1577.8,color:0xddccbb,type:`simple`,distance:.00291,period:8.706,texture:`/assets/textures/titania.jpg`,tidallyLocked:!0,axialTilt:0,mass:353e19,gravity:.379,meanTemp:70,discoveryYear:1787,discoveredBy:`William Herschel`},{name:`Oberon`,category:`major`,radius:.119,diameter:1522.8,color:0xccbbaa,type:`simple`,distance:.0039,period:13.463,texture:`/assets/textures/oberon.jpg`,tidallyLocked:!0,axialTilt:0,mass:301e19,gravity:.346,meanTemp:75,discoveryYear:1787,discoveredBy:`William Herschel`}],Neptune:[{name:`Proteus`,category:`major`,radius:.033,diameter:420,color:8947848,type:`simple`,distance:787e-6,period:1.122,texture:`/assets/textures/proteus.jpg`,tidallyLocked:!0,axialTilt:0,mass:44e18,gravity:.07,meanTemp:51,discoveryYear:1989,discoveredBy:`Voyager 2`}]},mS={Jupiter:[{name:`Metis`,category:`small`,radius:.0034,diameter:43,color:0xaa8866,type:`simple`,distance:861e-6,period:.295,tidallyLocked:!0,axialTilt:0,mass:36e15,gravity:.005,discoveryYear:1979,discoveredBy:`Voyager 1`},{name:`Adrastea`,category:`small`,radius:.00129,diameter:16.4,color:0xaa8866,type:`simple`,distance:861e-6,period:.298,tidallyLocked:!0,axialTilt:0,mass:2e15,gravity:.002,discoveryYear:1979,discoveredBy:`Voyager 2`},{name:`Amalthea`,category:`small`,radius:.0166,diameter:167,color:0xdd8866,type:`simple`,distance:.00121,period:.498,texture:`/assets/textures/amalthea.jpg`,tidallyLocked:!0,axialTilt:0,mass:208e16,gravity:.02,discoveryYear:1892,discoveredBy:`Edward Barnard`},{name:`Thebe`,category:`small`,radius:.0077,diameter:98.6,color:0xaa7755,type:`simple`,distance:.00148,period:.675,tidallyLocked:!0,axialTilt:0,mass:43e16,gravity:.013,discoveryYear:1979,discoveredBy:`Voyager 1`}],Saturn:[{name:`Pan`,category:`small`,radius:.00222,diameter:28.2,color:0xcccccc,type:`simple`,distance:894e-6,period:.575,tidallyLocked:!0,axialTilt:0,mass:495e13,gravity:.006,discoveryYear:1990,discoveredBy:`Mark Showalter`},{name:`Epimetheus`,category:`small`,radius:.00907,diameter:115.2,color:0xbbbbbb,type:`simple`,distance:.001013,period:.695,tidallyLocked:!0,axialTilt:0,mass:527e15,gravity:.018,discoveryYear:1980,discoveredBy:`John Fountain, Stephen Larson`},{name:`Janus`,category:`small`,radius:.014,diameter:179.8,color:0xbbbbbb,type:`simple`,distance:.001013,period:.695,tidallyLocked:!0,axialTilt:0,mass:19e17,gravity:.027,discoveryYear:1980,discoveredBy:`Various`},{name:`Hyperion`,category:`small`,radius:.0212,diameter:270,color:13413e3,type:`simple`,distance:.00994,period:21.277,tidallyLocked:!1,axialTilt:0,mass:558e16,gravity:.04,discoveryYear:1848,discoveredBy:`William Bond`},{name:`Phoebe`,category:`small`,radius:.0168,diameter:213,color:6706500,type:`simple`,distance:.0865,period:550.48,texture:`/assets/textures/phoebe.jpg`,tidallyLocked:!1,axialTilt:0,mass:829e16,gravity:.039,discoveryYear:1899,discoveredBy:`William Pickering`}],Uranus:[{name:`Cordelia`,category:`small`,radius:.0032,diameter:40.2,color:8947848,type:`simple`,distance:334e-6,period:.335,tidallyLocked:!0,axialTilt:0,mass:45e15,gravity:.008,discoveryYear:1986,discoveredBy:`Voyager 2`},{name:`Ophelia`,category:`small`,radius:.0034,diameter:42.8,color:8947848,type:`simple`,distance:357e-6,period:.376,tidallyLocked:!0,axialTilt:0,mass:53e15,gravity:.009,discoveryYear:1986,discoveredBy:`Voyager 2`},{name:`Puck`,category:`small`,radius:.0127,diameter:162,color:7829367,type:`simple`,distance:574e-6,period:.762,texture:`/assets/textures/puck.jpg`,tidallyLocked:!0,axialTilt:0,mass:29e17,gravity:.029,discoveryYear:1985,discoveredBy:`Voyager 2`}],Neptune:[{name:`Naiad`,category:`small`,radius:.0052,diameter:66,color:8947848,type:`simple`,distance:323e-6,period:.294,tidallyLocked:!0,axialTilt:0,mass:19e16,gravity:.011,discoveryYear:1989,discoveredBy:`Voyager 2`},{name:`Thalassa`,category:`small`,radius:.0065,diameter:82,color:8947848,type:`simple`,distance:336e-6,period:.311,tidallyLocked:!0,axialTilt:0,mass:37e16,gravity:.013,discoveryYear:1989,discoveredBy:`Voyager 2`},{name:`Despina`,category:`small`,radius:.0118,diameter:150,color:8947848,type:`simple`,distance:351e-6,period:.335,tidallyLocked:!0,axialTilt:0,mass:21e17,gravity:.023,discoveryYear:1989,discoveredBy:`Voyager 2`},{name:`Galatea`,category:`small`,radius:.0138,diameter:176,color:8947848,type:`simple`,distance:413e-6,period:.429,tidallyLocked:!0,axialTilt:0,mass:212e16,gravity:.025,discoveryYear:1989,discoveredBy:`Voyager 2`},{name:`Larissa`,category:`small`,radius:.0153,diameter:194,color:7829367,type:`simple`,distance:491e-6,period:.555,texture:`/assets/textures/larissa.jpg`,tidallyLocked:!0,axialTilt:0,mass:42e17,gravity:.03,discoveryYear:1989,discoveredBy:`Voyager 2`},{name:`Nereid`,category:`small`,radius:.0268,diameter:340,color:0xaaaaaa,type:`simple`,distance:.0367,period:360.14,tidallyLocked:!1,axialTilt:0,mass:31e18,gravity:.059,discoveryYear:1949,discoveredBy:`Gerard Kuiper`}],Pluto:[{name:`Charon`,category:`major`,radius:.095,diameter:1212,color:0xb0a6a0,texture:`/assets/textures/charon.webp`,type:`simple`,distance:131e-6,period:6.387,tidallyLocked:!0,axialTilt:0,mass:1586e18,gravity:.288,meanTemp:53,discoveryYear:1978,discoveredBy:`James Christy`},{name:`Styx`,category:`small`,radius:.0011,diameter:12,color:0xd4d0ca,type:`simple`,distance:285e-6,period:20.161,tidallyLocked:!1,axialTilt:0,mass:75e14,gravity:.002,discoveryYear:2012,discoveredBy:`Hubble / Mark Showalter`},{name:`Nix`,category:`small`,radius:.0031,diameter:40,color:0xded9d2,type:`simple`,distance:325e-6,period:24.855,tidallyLocked:!1,axialTilt:0,mass:45e15,gravity:.004,discoveryYear:2005,discoveredBy:`Hubble Space Telescope`},{name:`Kerberos`,category:`small`,radius:.0012,diameter:14,color:0xc8c3bc,type:`simple`,distance:386e-6,period:32.168,tidallyLocked:!1,axialTilt:0,mass:165e14,gravity:.002,discoveryYear:2011,discoveredBy:`Hubble / Mark Showalter`},{name:`Hydra`,category:`small`,radius:.0034,diameter:43,color:0xe6e4e0,type:`simple`,distance:433e-6,period:38.202,tidallyLocked:!1,axialTilt:0,mass:48e15,gravity:.005,discoveryYear:2005,discoveredBy:`Hubble Space Telescope`}],Haumea:[{name:`Hiʻiaka`,category:`major`,radius:.025,diameter:320,color:0xe8eff5,type:`simple`,distance:333e-6,period:49.462,tidallyLocked:!1,axialTilt:0,mass:179e17,gravity:.02,discoveryYear:2005,discoveredBy:`Michael E. Brown et al.`},{name:`Namaka`,category:`small`,radius:.013,diameter:170,color:0xdce6ee,type:`simple`,distance:171e-6,period:18.278,tidallyLocked:!1,axialTilt:0,mass:179e16,gravity:.01,discoveryYear:2005,discoveredBy:`Michael E. Brown et al.`}],Eris:[{name:`Dysnomia`,category:`major`,radius:.048,diameter:615,color:9341574,type:`simple`,distance:249e-6,period:15.786,tidallyLocked:!0,axialTilt:0,mass:82e18,gravity:.03,discoveryYear:2005,discoveredBy:`Michael E. Brown et al.`}],Makemake:[{name:`MK 2`,category:`small`,radius:.014,diameter:175,color:6446424,type:`simple`,distance:14e-5,period:12.4,tidallyLocked:!1,axialTilt:0,mass:4e18,gravity:.01,discoveryYear:2016,discoveredBy:`Alex Parker / Hubble`}],Quaoar:[{name:`Weywot`,category:`small`,radius:.013,diameter:170,color:0x9c8276,type:`simple`,distance:97e-6,period:12.438,tidallyLocked:!1,axialTilt:0,mass:2e18,gravity:.01,discoveryYear:2007,discoveredBy:`Michael E. Brown`}],Orcus:[{name:`Vanth`,category:`major`,radius:.035,diameter:443,color:9404024,type:`simple`,distance:6e-5,period:9.539,tidallyLocked:!0,axialTilt:0,mass:41e18,gravity:.025,discoveryYear:2005,discoveredBy:`Michael E. Brown`}],Gonggong:[{name:`Xiangliu`,category:`small`,radius:.008,diameter:100,color:9268838,type:`simple`,distance:16e-5,period:25.22,tidallyLocked:!1,axialTilt:0,mass:1e18,gravity:.008,discoveryYear:2010,discoveredBy:`Gábor Marton / Hubble`}]};function hS(e){let t=[];return fS[e]&&t.push(...fS[e]),pS[e]&&t.push(...pS[e]),mS[e]&&t.push(...mS[e]),t}var gS=[{name:`Mercury`,category:`Terrestrial`,body:`Mercury`,radius:.38,color:0xaaaaaa,period:88,texture:`/assets/textures/mercury.jpg`,rotationPeriod:1408,axialTilt:.01,details:{mass:33e22,density:`5427 kg/m³`,gravity:`0.38 g`,albedo:`0.12`,temp:`-173°C to 427°C`,pressure:`~0 bar`,solarDay:`176 days`,siderealDay:`58.6 days`,eccentricity:`0.205`,inclination:`7.0°`},magneticField:{strength:1.5,tilt:0,color:65535}},{name:`Venus`,category:`Terrestrial`,body:`Venus`,radius:.95,color:0xffcc00,period:225,texture:`/assets/textures/venus.jpg`,rotationPeriod:5832,axialTilt:177.4,details:{mass:487e22,density:`5243 kg/m³`,gravity:`0.90 g`,albedo:`0.75`,temp:`462°C`,pressure:`92 bar`,solarDay:`116.75 days`,siderealDay:`243 days`,eccentricity:`0.007`,inclination:`3.4°`}},{name:`Earth`,category:`Terrestrial`,body:`Earth`,radius:1,color:2241535,period:365.25,texture:`/assets/textures/earth.jpg`,cloudTexture:`/assets/textures/earth_clouds.png`,rotationPeriod:24,axialTilt:23.4,details:{mass:597e22,density:`5514 kg/m³`,gravity:`1.0 g`,albedo:`0.30`,temp:`-88°C to 58°C`,pressure:`1.013 bar`,solarDay:`24 h`,siderealDay:`23h 56m`,eccentricity:`0.017`,inclination:`0.0°`},moons:hS(`Earth`),magneticField:{strength:10,tilt:11.5,color:65535}},{name:`Mars`,category:`Terrestrial`,body:`Mars`,radius:.53,color:0xff4400,period:687,texture:`/assets/textures/mars.jpg`,rotationPeriod:24.6,axialTilt:25.2,details:{mass:642e21,density:`3933 kg/m³`,gravity:`0.38 g`,albedo:`0.16`,temp:`-153°C to 20°C`,pressure:`0.006 bar`,solarDay:`24h 40m`,siderealDay:`24h 37m`,eccentricity:`0.094`,inclination:`1.85°`},moons:hS(`Mars`)},{name:`Jupiter`,category:`Gas Giant`,body:`Jupiter`,radius:11,color:0xd2b48c,period:4333,texture:`/assets/textures/jupiter.jpg`,rotationPeriod:9.9,axialTilt:3.1,details:{mass:1898e24,density:`1326 kg/m³`,gravity:`2.53 g`,albedo:`0.34`,temp:`-108°C`,pressure:`n/a`,solarDay:`9h 56m`,siderealDay:`9h 55m`,eccentricity:`0.049`,inclination:`1.3°`},moons:hS(`Jupiter`),magneticField:{strength:65,tilt:9.6,color:65535}},{name:`Saturn`,category:`Gas Giant`,body:`Saturn`,radius:9,color:0xeebb88,period:10759,texture:`/assets/textures/saturn.jpg`,rotationPeriod:10.7,axialTilt:26.7,ring:{inner:11,outer:21.2,color:0xaa8866,texture:`/assets/textures/saturn_ring.png`},details:{mass:568e24,density:`687 kg/m³`,gravity:`1.07 g`,albedo:`0.34`,temp:`-139°C`,pressure:`n/a`,solarDay:`10h 33m`,siderealDay:`10h 33m`,eccentricity:`0.057`,inclination:`2.49°`},moons:hS(`Saturn`),magneticField:{strength:20,tilt:0,color:65535}},{name:`Uranus`,category:`Ice Giant`,body:`Uranus`,radius:4,color:5230823,period:30687,texture:`/assets/textures/uranus.jpg`,rotationPeriod:17.2,axialTilt:97.8,ring:{inner:6.2,outer:8.6,color:0x99b8cc},details:{mass:868e23,density:`1271 kg/m³`,gravity:`0.89 g`,albedo:`0.30`,temp:`-197°C`,pressure:`n/a`,solarDay:`17h 14m`,siderealDay:`17h 14m`,eccentricity:`0.046`,inclination:`0.77°`},moons:hS(`Uranus`),magneticField:{strength:18,tilt:59,color:65535}},{name:`Neptune`,category:`Ice Giant`,body:`Neptune`,radius:3.9,color:4944093,period:60190,texture:`/assets/textures/neptune.jpg`,rotationPeriod:16.1,axialTilt:28.3,ring:{inner:6.5,outer:9.8,color:7838156},details:{mass:102e24,density:`1638 kg/m³`,gravity:`1.14 g`,albedo:`0.29`,temp:`-201°C`,pressure:`n/a (Gas Giant)`,solarDay:`16h 6m`,siderealDay:`16h 6m`,eccentricity:`0.011`,inclination:`1.77°`},moons:hS(`Neptune`),magneticField:{strength:24,tilt:47,color:65535}}],_S=[{name:`Ceres`,type:`dwarf`,radius:.07,color:0xaaaaaa,period:1682,texture:`/assets/textures/ceres.jpg`,rotationPeriod:9.1,axialTilt:4,elements:{a:2.767,e:.079,i:10.59,Omega:80.33,w:73.51,M:77.37},details:{mass:9e20,density:`2162 kg/m³`,gravity:`0.03 g`,albedo:`0.09`,temp:`-105°C to -38°C`,pressure:`0`,solarDay:`9h 4m`,siderealDay:`9h 4m`,eccentricity:`0.079`,inclination:`10.59°`}},{name:`Vesta`,type:`dwarf`,radius:.041,color:0xb8b2a8,period:1325.75,texture:`/assets/textures/vesta.webp`,rotationPeriod:5.342,axialTilt:29,elements:{a:2.3615,e:.0887,i:7.14,Omega:103.85,w:151.2,M:20.86},details:{mass:259e18,density:`3456 kg/m³`,gravity:`0.025 g`,albedo:`0.42`,temp:`-188°C to -18°C`,pressure:`0`,solarDay:`5h 20m`,siderealDay:`5h 20m`,eccentricity:`0.0887`,inclination:`7.14°`}},{name:`Pluto`,type:`dwarf`,body:`Pluto`,radius:.18,color:0xddaa88,period:90560,texture:`/assets/textures/pluto.png`,rotationPeriod:153.3,axialTilt:122.5,moons:hS(`Pluto`),details:{mass:13e21,density:`1860 kg/m³`,gravity:`0.06 g`,albedo:`0.5`,temp:`-240°C to -218°C`,pressure:`0.00001 bar`,solarDay:`6.39 days`,siderealDay:`6.39 days`,eccentricity:`0.248`,inclination:`17.16°`}},{name:`Haumea`,type:`dwarf`,radius:.13,color:0xeeeeee,period:103468,texture:`/assets/textures/haumea.png`,rotationPeriod:3.9,axialTilt:14,ring:{inner:.34,outer:.39,color:0xdde8f2},moons:hS(`Haumea`),elements:{a:43.18,e:.195,i:28.21,Omega:122.16,w:238.78,M:219.87},details:{mass:4e21,density:`1885 kg/m³`,gravity:`0.04 g`,albedo:`0.7`,temp:`-241°C`,pressure:`0`,solarDay:`3.9 h`,siderealDay:`3.9 h`,eccentricity:`0.195`,inclination:`28.21°`}},{name:`Makemake`,type:`dwarf`,radius:.11,color:0xddbb99,period:112897,texture:`/assets/textures/makemake.jpg`,rotationPeriod:22.5,axialTilt:0,moons:hS(`Makemake`),elements:{a:45.43,e:.161,i:28.98,Omega:79.62,w:294.84,M:200},details:{mass:3e21,density:`1700 kg/m³`,gravity:`0.05 g`,albedo:`0.7`,temp:`-243°C`,pressure:`0`,solarDay:`22.5 h`,siderealDay:`22.5 h`,eccentricity:`0.161`,inclination:`28.98°`}},{name:`Eris`,type:`dwarf`,radius:.18,color:0xffffff,period:203830,texture:`/assets/textures/eris.jpg`,rotationPeriod:25.9,axialTilt:0,moons:hS(`Eris`),elements:{a:67.86,e:.436,i:44.04,Omega:35.95,w:151.64,M:200},details:{mass:16e21,density:`2520 kg/m³`,gravity:`0.08 g`,albedo:`0.96`,temp:`-243°C to -217°C`,pressure:`0`,solarDay:`25.9 h`,siderealDay:`25.9 h`,eccentricity:`0.436`,inclination:`44.04°`}},{name:`Sedna`,type:`dwarf`,radius:.078,color:0xc85232,period:416e4,texture:``,rotationPeriod:10.27,axialTilt:12,elements:{a:506,e:.8496,i:11.93,Omega:144.25,w:311.35,M:358.12},details:{mass:`~0.001e24`,density:`~2000 kg/m³`,gravity:`0.03 g`,albedo:`0.32`,temp:`-261°C`,pressure:`0`,solarDay:`10.3 h`,siderealDay:`10.3 h`,eccentricity:`0.850`,inclination:`11.93°`}},{name:`Quaoar`,type:`dwarf`,radius:.087,color:0xb87a62,period:105490,texture:``,rotationPeriod:17.68,axialTilt:14,ring:{inner:.56,outer:.65,color:0xd8c4b2},moons:hS(`Quaoar`),elements:{a:43.69,e:.039,i:7.99,Omega:188.93,w:147.48,M:298.5},details:{mass:12e20,density:`1700 kg/m³`,gravity:`0.03 g`,albedo:`0.11`,temp:`-229°C`,pressure:`0`,solarDay:`17.7 h`,siderealDay:`17.7 h`,eccentricity:`0.039`,inclination:`7.99°`}},{name:`Gonggong`,type:`dwarf`,radius:.097,color:0xa84836,period:201780,texture:``,rotationPeriod:22.4,axialTilt:8,moons:hS(`Gonggong`),elements:{a:67.33,e:.503,i:30.74,Omega:336.86,w:207.88,M:107.1},details:{mass:175e19,density:`1740 kg/m³`,gravity:`0.03 g`,albedo:`0.14`,temp:`-243°C`,pressure:`0`,solarDay:`22.4 h`,siderealDay:`22.4 h`,eccentricity:`0.503`,inclination:`30.74°`}},{name:`Orcus`,type:`dwarf`,radius:.072,color:0x9aa4ae,period:89560,texture:``,rotationPeriod:13.19,axialTilt:15,moons:hS(`Orcus`),elements:{a:39.17,e:.227,i:20.59,Omega:268.78,w:72.31,M:180.5},details:{mass:63e19,density:`1530 kg/m³`,gravity:`0.02 g`,albedo:`0.23`,temp:`-229°C`,pressure:`0`,solarDay:`13.2 h`,siderealDay:`13.2 h`,eccentricity:`0.227`,inclination:`20.59°`}},{name:`Chariklo`,type:`dwarf`,category:`Centaur`,radius:.024,color:7563359,period:22980,texture:``,rotationPeriod:7,axialTilt:34,ring:{inner:.068,outer:.086,color:0xd9cbb8},elements:{a:15.82,e:.172,i:23.38,Omega:300.45,w:242.02,M:112.4},details:{mass:`~7e18 kg`,density:`~1000 kg/m³`,gravity:`0.003 g`,albedo:`0.04`,temp:`-203°C`,pressure:`0`,solarDay:`7.0 h`,siderealDay:`7.0 h`,eccentricity:`0.172`,inclination:`23.38°`}},{name:`Arrokoth`,type:`dwarf`,category:`Kuiper Belt Contact Binary`,radius:.016,color:10899e3,period:108700,texture:``,rotationPeriod:15.92,axialTilt:98,elements:{a:44.58,e:.042,i:2.45,Omega:158.99,w:174.4,M:317.6},details:{mass:`~7.5e14 kg`,density:`~235 kg/m³`,gravity:`0.0001 g`,albedo:`0.06`,temp:`-231°C`,pressure:`0`,solarDay:`15.9 h`,siderealDay:`15.9 h`,eccentricity:`0.042`,inclination:`2.45°`}},{name:`Planet Nine`,type:`dwarf`,category:`Hypothetical Ice Giant`,radius:2.8,color:3895016,period:408e4,texture:``,rotationPeriod:16,axialTilt:22,elements:{a:500,e:.25,i:16,Omega:98,w:150,M:175},details:{mass:`~5–6 M⊕ (hypothetical)`,density:`~2500 kg/m³`,gravity:`~0.8 g`,albedo:`~0.45`,temp:`~-226°C (47 K)`,pressure:`H₂/He envelope`,solarDay:`~16 h`,siderealDay:`~16 h`,eccentricity:`0.25`,inclination:`16.0°`},visible:!1},{name:`Tesla Roadster`,type:`dwarf`,radius:1e-5,color:0xe31937,period:557,texture:``,rotationPeriod:4,axialTilt:0,elements:{a:1.3249,e:.25855,i:1.088,Omega:317.35,w:177.32,M:355,epoch:2458164.5},details:{mass:`1250 kg`,density:`n/a`,gravity:`0 g`,albedo:`Variable`,temp:`Variable`,pressure:`0`,solarDay:`n/a`,siderealDay:`n/a`,eccentricity:`0.259`,inclination:`1.09°`},visible:!1}];function eC(e){e.uRealTime||={value:0},e.uCloseup||={value:0};let t=new Uint8Array([255,200,70,255]),n=new pd(t,1,1,gd);n.needsUpdate=!0;let r=new fu({color:0xffffff,map:n,side:0});return r.onBeforeCompile=t=>{t.uniforms.uTime=e.uTime,t.uniforms.uRealTime=e.uRealTime,t.uniforms.uCloseup=e.uCloseup,t.uniforms.uHdrBoost=py,t.vertexShader=t.vertexShader.replace(`#include <common>`,`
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
        uniform float uHdrBoost;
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

          // In HDR mode (uHdrBoost > 1.0), radiate true solar HDR luminance (> 1.0) while preserving granulation contrast
          diffuseColor.rgb = solarRgb * uHdrBoost;
        #endif
        `)},r}function tC(e,t){if(!e.ring)return;let n=e.name===`Saturn`||e.name===`Uranus`||e.name===`Neptune`?192:128,r=new au(e.ring.inner,e.ring.outer,n,4),i=r.attributes.position,a=new G,o=1/Math.max(1e-6,e.ring.outer-e.ring.inner);for(let t=0;t<i.count;t++){a.fromBufferAttribute(i,t);let n=a.length(),s=Math.max(0,Math.min(1,(n-e.ring.inner)*o)),c=(Math.atan2(a.y,a.x)+Math.PI)/(Math.PI*2);r.attributes.uv.setXY(t,s,c)}let s,c=null;if(e.name===`Saturn`||e.name===`Uranus`||e.name===`Neptune`){let t=e.name===`Saturn`?iC():e.name===`Uranus`?aC():oC(),n=e.name===`Saturn`?.902:e.name===`Uranus`?.977:.983,r=e.name===`Saturn`?.96:e.name===`Uranus`?.68:.48,i=e.name===`Saturn`?.52:e.name===`Uranus`?.32:.42,a=nC(t,e.radius||1,n,e.ring.inner,e.ring.outer,r,i);s=a.material,c=a.uniforms}else if(e.name===`Chariklo`||e.name===`Quaoar`||e.name===`Haumea`){let t=rC(e.name);s=new mu({map:t,side:2,transparent:!0,opacity:.92,roughness:.85,metalness:.1,depthWrite:!1})}else e.ring.texture?(s=new mu({side:2,transparent:!0,opacity:1,depthWrite:!1}),y.loadTexture(e.ring.texture,s,`${e.name}_Ring`)):s=new mu({color:e.ring.color,side:2,transparent:!0,opacity:.8,depthWrite:!1});let l=new J(r,s);l.name=`PlanetaryRing`,l.rotation.x=Math.PI/2,c&&(l.userData.ringUniforms=c,l.userData.bodyName=e.name,t.userData.planetaryRing=l),t.add(l)}function nC(e,t,n,r,i,a,o){let s={uMap:{value:e},uSunDirLocal:{value:new G(1,.2,0).normalize()},uCamPosLocal:{value:new G(0,20,40)},uPlanetRadius:{value:t},uOblateness:{value:n},uInnerRadius:{value:r},uOuterRadius:{value:i},uOpacity:{value:a},uAmbient:{value:.045},uCloseup:{value:0},uTime:{value:0},uForwardScatter:{value:o}};return{material:new Y({uniforms:s,vertexShader:`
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
    `,transparent:!0,side:2,depthWrite:!1}),uniforms:s}}function rC(e){let t=document.createElement(`canvas`);t.width=512,t.height=1;let n=t.getContext(`2d`),r=n.createLinearGradient(0,0,512,0);e===`Chariklo`?(r.addColorStop(0,`rgba(215, 198, 178, 0.0)`),r.addColorStop(.14,`rgba(225, 208, 186, 0.95)`),r.addColorStop(.38,`rgba(215, 198, 178, 0.92)`),r.addColorStop(.46,`rgba(40, 35, 30, 0.02)`),r.addColorStop(.66,`rgba(40, 35, 30, 0.02)`),r.addColorStop(.74,`rgba(205, 192, 176, 0.78)`),r.addColorStop(.86,`rgba(195, 182, 166, 0.72)`),r.addColorStop(1,`rgba(190, 178, 162, 0.0)`)):e===`Quaoar`?(r.addColorStop(0,`rgba(220, 196, 176, 0.0)`),r.addColorStop(.22,`rgba(224, 200, 180, 0.35)`),r.addColorStop(.48,`rgba(232, 210, 192, 0.78)`),r.addColorStop(.62,`rgba(216, 192, 174, 0.65)`),r.addColorStop(.82,`rgba(204, 180, 164, 0.25)`),r.addColorStop(1,`rgba(200, 178, 162, 0.0)`)):(r.addColorStop(0,`rgba(215, 232, 248, 0.0)`),r.addColorStop(.3,`rgba(220, 236, 250, 0.65)`),r.addColorStop(.5,`rgba(235, 246, 255, 0.85)`),r.addColorStop(.7,`rgba(220, 236, 250, 0.60)`),r.addColorStop(1,`rgba(215, 232, 248, 0.0)`)),n.fillStyle=r,n.fillRect(0,0,512,1);let i=new cu(t);return i.wrapS=id,i.wrapT=id,i}function iC(){let e=2048,t=new Uint8Array(e*4),n=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},r=(e,t,r,i=.0018)=>1-n(t-r-i,t-r,e)*(1-n(t+r,t+r+i,e));for(let i=0;i<e;i++){let e=i/2047,a=Math.sin(e*145)*.5+.5,o=Math.sin(e*410+1.3)*.5+.5,s=Math.sin(e*1120+2.7)*.5+.5,c=Math.sin(e*2650+.4)*.5+.5,l=.8+.11*a+.06*o+.04*s+.025*c,u=180,d=166,f=144,p=0;if(e<.055)p=n(.005,.055,e)*.07*(.85+.3*o),u=128,d=118,f=104;else if(e<.225)p=n(.055,.072,e)*(1-.15*n(.21,.225,e))*(.19+.14*a+.07*s),p*=r(e,.098,.0035,.0012),p*=r(e,.182,.0045,.0012),Math.abs(e-.182)<.0012&&(p=.48),u=142+o*24,d=132+o*20,f=120+o*16;else if(e<.562){let t=(e-.225)/(.562-.225),r=n(.222,.236,e)*(1-n(.556,.564,e)),i=.74+.22*Math.sin(t*Math.PI*1.15)+.09*Math.sin(t*21)+.06*Math.cos(t*57);p=Math.min(.98,r*i*l);let s=.5+.5*Math.sin(t*17+a*1.6);u=(212+s*24)*(.88+.14*o),d=(194+s*22)*(.88+.14*o),f=(162+s*18)*(.88+.14*o)}else if(e<.625){let t=.045+.025*o,r=Math.exp(-(((e-.573)/.0022)**2))*.52,i=(1-n(.56,.568,e))*.35,a=n(.618,.626,e)*.35;p=Math.min(.95,t+r+i+a),u=156+r*75,d=144+r*68,f=128+r*58}else if(e<.905){let t=(e-.625)/.28;p=n(.622,.63,e)*(1-n(.9,.907,e))*(.64+.14*Math.sin(t*Math.PI*.9)+.08*o+.04*s),p*=r(e,.824,.0055,.0012),p*=r(e,.896,.0018,7e-4);let i=.5+.5*Math.cos(t*29);u=(196+i*18)*(.9+.12*s),d=(184+i*16)*(.9+.12*s),f=(164+i*15)*(.9+.12*s)}else e<.965&&(p=Math.exp(-(((e-.942)/.0038)**2))*(.58+.22*c),u=210,d=198,f=180);let m=i*4;t[m]=Math.max(0,Math.min(255,Math.round(u))),t[m+1]=Math.max(0,Math.min(255,Math.round(d))),t[m+2]=Math.max(0,Math.min(255,Math.round(f))),t[m+3]=Math.max(0,Math.min(255,Math.round(p*255)))}let i=new pd(t,e,1,gd);return i.colorSpace=ud,i.wrapS=id,i.wrapT=id,i.magFilter=uu,i.minFilter=uu,i.needsUpdate=!0,i}function aC(){let e=1024,t=new Uint8Array(e*4),n=[[.09,.004,.2,.85],[.14,.004,.24,.88],[.19,.004,.22,.86],[.31,.006,.36,.92],[.37,.006,.38,.94],[.48,.011,.24,.86],[.54,.005,.44,.96],[.6,.006,.42,.96],[.72,.005,.18,.82],[.86,.022,.88,1.08]];for(let r=0;r<e;r++){let e=r/1023,i=.025*Math.sin(e*Math.PI),a=.82;for(let[t,r,o,s]of n){let n=(e-t)/r,c=Math.exp(-n*n);c*o>i&&(i=Math.min(.95,i+c*o),a=Math.max(a,s*(.7+.3*c)))}let o=r*4;t[o]=Math.min(255,Math.round(168*a)),t[o+1]=Math.min(255,Math.round(192*a)),t[o+2]=Math.min(255,Math.round(212*a)),t[o+3]=Math.min(255,Math.round(i*255))}let r=new pd(t,e,1,gd);return r.colorSpace=ud,r.wrapS=id,r.wrapT=id,r.magFilter=uu,r.minFilter=uu,r.needsUpdate=!0,r}function oC(){let e=1024,t=new Uint8Array(e*4),n=[[.1,.035,.18],[.44,.008,.46],[.54,.055,.16],[.68,.007,.28],[.88,.011,.68]];for(let r=0;r<e;r++){let e=r/1023,i=0;for(let[t,r,a]of n){let n=(e-t)/r;i=Math.min(.9,i+Math.exp(-n*n)*a)}let a=r*4;t[a]=152,t[a+1]=172,t[a+2]=205,t[a+3]=Math.min(255,Math.round(i*255))}let r=new pd(t,e,1,gd);return r.colorSpace=ud,r.wrapS=id,r.wrapT=id,r.magFilter=uu,r.minFilter=uu,r.needsUpdate=!0,r}var sC=Date.UTC(2e3,0,1,12,0,0),cC=new _u(typeof window<`u`?window.innerWidth:1280,typeof window<`u`?window.innerHeight:720);function lC(e,t){cC.set(e,t)}function uC(e){let t=new pu(4.65,64,64),n={uTime:{value:0}},r=eC(n);y.loadTexture(`/assets/textures/sun.jpg`,r,`Sun`);let i=new J(t,r);e.add(i),i.userData.customUniforms=n;let a=new cc;a.setPositions([0,-11.625,0,0,11.625,0]);let o=new oc({color:0xffffff,transparent:!0,opacity:.8,linewidth:3,resolution:cC}),s=new lc(a,o);return s.visible=C.showAxes,s.raycast=()=>{},i.add(s),i.axisLine=s,i}function dC(e,t,n){let r=[],i=[],a=uC(e);return[...gS,..._S].forEach(a=>{let o=new K;a.visible===!1&&(o.visible=!1),e.add(o);let s=a.radius||1,c;a.name===`Arrokoth`?(c=mC(s),c.userData.preserveCustomShape=!0):(c=new pu(s,48,36),a.name===`Haumea`&&(c.scale(1.38,.72,1.05),c.userData.preserveCustomShape=!0));let l=new mu({color:a.color,roughness:a.name===`Planet Nine`?.55:.88,metalness:.04});if(i0(l),a.texture)y.loadTexture(a.texture,l,a.name);else if(a.name!==`Tesla Roadster`){let e=hC(a.name,a.color);e&&(l.map=e,l.color.setHex(0xffffff),l.needsUpdate=!0)}let u=new J(c,l);u.castShadow=!0,u.receiveShadow=!0,o.add(u),a.name===`Tesla Roadster`&&(u.visible=!1),u.scale.setScalar(C.planetScale);let d=er(a.name);if(d&&n&&(u.userData.s2Globe=new oe({planetId:d,parentMesh:u,bodyRadius:s,renderer:n})),a.axialTilt!=null){let e=a.axialTilt*Math.PI/180;u.rotation.z=e,a.name===`Earth`&&(u.rotation.z=0)}let f=s*2.5,p=new cc;p.setPositions([0,-f,0,0,f,0]);let m=new oc({color:0xffffff,transparent:!0,opacity:.8,linewidth:3,resolution:cC}),h=new lc(p,m);if(h.visible=C.showAxes,h.raycast=()=>{},u.add(h),a.axisLine=h,a.name===`Earth`?u.layers.set(1):u.layers.set(0),a.name===`Earth`&&a.cloudTexture&&a.radius){let e=new pu(a.radius*1.008,64,64),t=new mu({color:0xf2f7ff,transparent:!0,opacity:.45,roughness:.95,metalness:0,depthWrite:!1});i0(t);let n=new J(e,t);n.name=`EarthProxyClouds`,n.visible=!1,n.layers.set(1),y.loadTexture(a.cloudTexture,t,`Earth Clouds`,!1,null,`alphaMap`,()=>{let e=u.userData.s2Globe;n&&!e?.getStatus().revealed&&(n.visible=C.showPlanets&&C.earthClouds)}),u.add(n),a.cloudMesh=n}let g=new K;o.add(g),tC(a,u);let _=f4(a,t),v={group:o,mesh:u,data:a,moons:iy(a,o,g,e,n),orbitLinesGroup:g,orbitLine:_};r.push(v),a.type===`dwarf`&&i.push(v)}),{planets:r,sun:a,dwarfPlanets:i}}var fC=``;function pC(e,t=null,n=null,r=null,i=null){let a=`${C.date.getTime()}|${C.coordinateSystem}|${C.planetScale}|${C.sunScale}|${C.capMoonOrbits}|${C.showPlanetColors}|${e.length}`;if(a===fC)return;fC=a;let o={x:0,y:0,z:0};if(C.coordinateSystem===`Geocentric`||C.coordinateSystem===`Tychonic`){let e=pc(el.Earth,C.date);o={x:e.x,y:e.y,z:e.z}}else if(C.coordinateSystem===`Barycentric`){let e=pc(el.SSB,C.date);o={x:e.x,y:e.y,z:e.z}}if(t){t.position.set(-o.x*50,-o.z*50,o.y*50),r&&r.position.copy(t.position),n&&n.position.copy(t.position);let e=(C.date.getTime()-sC)/36e5,i=e/600*2*Math.PI;t.rotation.y=i,t.userData.customUniforms&&(t.userData.customUniforms.uTime.value=e*.1%1e4)}let s=e.find(e=>e.orbitLine)?.orbitLine;if(s?.parent){let e=s.parent;t&&e.position.copy(t.position)}e.forEach(r=>{let a={x:0,y:0,z:0};if(r.data.body){let e=r.data.body;a=pc(el[e],C.date)}else r.data.elements&&(a=oo(r.data.elements,C.date));let s=a.x-o.x,c=a.y-o.y,l=a.z-o.z;if(r.mesh.position.x=s*50,r.mesh.position.z=-c*50,r.mesh.position.y=l*50,r.data.name===`Earth`&&n){n.target=r.mesh;let e=(r.data.radius||1)*C.planetScale,i=Math.max(t?r.mesh.position.distanceTo(t.position):r.mesh.position.length(),e*2),a=e*4,o=Math.min(Math.PI/3,Math.atan(a/i)*1.2);Math.abs(n.angle-o)>1e-5&&(n.angle=o,n.shadow.camera.updateProjectionMatrix())}if(!C.stop&&r.data.cloudMesh){let e=(C.date.getTime()-sC)/36e5/240*2*Math.PI;r.data.cloudMesh.rotation.y=e}r.orbitLinesGroup&&r.orbitLinesGroup.position.copy(r.mesh.position);let u=m0(r.data.name,C.date);if(u)r.mesh.quaternion.copy(u);else if(r.data.rotationPeriod){let e=(C.date.getTime()-sC)/36e5/r.data.rotationPeriod*2*Math.PI;r.mesh.rotation.y=e}let d=+(r.data.name===`Earth`);r.mesh.layers.mask!==1<<d&&r.mesh.layers.set(d),ay(r,e,i),r.moons&&r.moons.forEach(e=>{e.mesh.layers.mask!==1<<d&&e.mesh.layers.set(d)})})}function mC(e){let t=(t,n,r,i,a,o)=>{let s=new pu(e,32,24),c=s.attributes.position;for(let s=0;s<c.count;s++){let l=c.getX(s)/e,u=c.getY(s)/e,d=c.getZ(s)/e,f=1+.055*Math.sin(l*6.5+o+u*5.2)*Math.cos(d*6.1-o)+.03*Math.cos(l*13-d*11+o);c.setXYZ(s,(l*t*f+i)*e,(u*n*f+a)*e,d*r*f*e)}return s.computeVertexNormals(),s},n=t(.95,.48,.88,-.62,0,1.3),r=t(.68,.42,.66,.78,.04,4.7),i=n.attributes.position,a=n.attributes.normal,o=n.attributes.uv,s=n.index,c=r.attributes.position,l=r.attributes.normal,u=r.attributes.uv,d=r.index,f=i.count+c.count,p=new Float32Array(f*3),m=new Float32Array(f*3),h=new Float32Array(f*2);p.set(i.array,0),p.set(c.array,i.count*3),m.set(a.array,0),m.set(l.array,a.count*3),h.set(o.array,0),h.set(u.array,o.count*2);let g=new Uint32Array(s.count+d.count);g.set(s.array,0);for(let e=0;e<d.count;e++)g[s.count+e]=d.getX(e)+i.count;n.dispose(),r.dispose();let _=new ld;return _.setAttribute(`position`,new Z(p,3)),_.setAttribute(`normal`,new Z(m,3)),_.setAttribute(`uv`,new Z(h,2)),_.setIndex(new Z(g,1)),_}function hC(e,t){if(typeof document>`u`)return null;let n=document.createElement(`canvas`);n.width=512,n.height=256;let r=n.getContext(`2d`);if(!r)return null;let i=new X(t),a=Math.round(i.r*255),o=Math.round(i.g*255),s=Math.round(i.b*255),c=0x811c9dc5;for(let t=0;t<e.length;t++)c^=e.charCodeAt(t),c=Math.imul(c,16777619)>>>0;let l=()=>(c=Math.imul(c,1664525)+0x3c6ef35f>>>0)/4294967296;if(e===`Planet Nine`){let e=r.createLinearGradient(0,0,0,256);e.addColorStop(0,`#1e356e`),e.addColorStop(.22,`#2d57b0`),e.addColorStop(.42,`#4379db`),e.addColorStop(.52,`#294c9e`),e.addColorStop(.72,`#3c71d4`),e.addColorStop(1,`#192d5c`),r.fillStyle=e,r.fillRect(0,0,512,256);for(let e=0;e<42;e++){let e=l()*256,t=2+l()*10,n=.06+l()*.14;r.fillStyle=l()>.45?`rgba(170, 215, 255, ${n})`:`rgba(18, 34, 82, ${n})`,r.fillRect(0,e,512,t)}for(let e=0;e<6;e++){let e=l()*512,t=40+l()*176,n=14+l()*28,i=5+l()*9;r.fillStyle=`rgba(190, 228, 255, 0.22)`,r.beginPath(),r.ellipse(e,t,n,i,0,0,Math.PI*2),r.fill()}}else{r.fillStyle=`rgb(${a}, ${o}, ${s})`,r.fillRect(0,0,512,256);for(let e=0;e<95;e++){let e=l()*512,t=256*(.08+l()*.84),n=12+l()*48,i=Math.max(.32,Math.sin(t/256*Math.PI)),c=n/i,u=(l()-.5)*65,d=Math.max(0,Math.min(255,Math.round(a+u))),f=Math.max(0,Math.min(255,Math.round(o+u*.9))),p=Math.max(0,Math.min(255,Math.round(s+u*.85)));for(let a of[-512,0,512]){let o=e+a;if(o+c<0||o-c>512)continue;r.save(),r.translate(o,t),r.scale(1/i,1);let s=r.createRadialGradient(0,0,0,0,0,n);s.addColorStop(0,`rgba(${d}, ${f}, ${p}, 0.35)`),s.addColorStop(1,`rgba(${d}, ${f}, ${p}, 0.0)`),r.fillStyle=s,r.beginPath(),r.arc(0,0,n,0,Math.PI*2),r.fill(),r.restore()}}let t=e===`Arrokoth`?45:85;for(let e=0;e<t;e++){let e=l()*512,t=256*(.14+l()*.72),n=2+l()*13,i=n/Math.max(.28,Math.sin(t/256*Math.PI)),a=.14+l()*.16,o=.12+l()*.18;for(let s of[-512,0,512]){let c=e+s;c+i+2<0||c-i-2>512||(r.strokeStyle=`rgba(255, 245, 235, ${a})`,r.lineWidth=1.2,r.beginPath(),r.ellipse(c,t,i,n,0,0,Math.PI*2),r.stroke(),r.fillStyle=`rgba(18, 12, 10, ${o})`,r.beginPath(),r.ellipse(c,t,i*.78,n*.78,0,0,Math.PI*2),r.fill())}}if(e===`Arrokoth`){let e=r.createLinearGradient(215.04,0,296.96,0);e.addColorStop(0,`rgba(245, 224, 206, 0.0)`),e.addColorStop(.5,`rgba(245, 224, 206, 0.42)`),e.addColorStop(1,`rgba(245, 224, 206, 0.0)`),r.fillStyle=e,r.fillRect(215.04,0,81.92,256)}}let u=new cu(n);return u.colorSpace=ud,u.wrapS=gu,u.wrapT=id,u.needsUpdate=!0,u}var gC=new class{listeners=new Map;windowBridges=new Map;emitting=new Set;on(e,t){let n=this.listeners.get(e);n||(n=new Set,this.listeners.set(e,n));let r=t;if(n.add(r),typeof window<`u`&&!this.windowBridges.has(e)){let t=t=>{if(this.emitting.has(e))return;let n=t.detail,r=this.listeners.get(e);if(r)for(let e of Array.from(r))e(n)};window.addEventListener(String(e),t),this.windowBridges.set(e,t)}return()=>{if(n?.delete(r),n&&n.size===0){this.listeners.delete(e);let t=this.windowBridges.get(e);t&&typeof window<`u`&&window.removeEventListener(String(e),t),this.windowBridges.delete(e)}}}emit(e,...t){let n=t[0],r=this.listeners.get(e);if(r)for(let e of Array.from(r))e(n);if(typeof window<`u`&&typeof CustomEvent<`u`){this.emitting.add(e);try{window.dispatchEvent(n===void 0?new CustomEvent(String(e)):new CustomEvent(String(e),{detail:n}))}finally{this.emitting.delete(e)}}}clear(){if(typeof window<`u`)for(let[e,t]of this.windowBridges.entries())window.removeEventListener(String(e),t);this.windowBridges.clear(),this.listeners.clear()}listenerCount(e){if(e!==void 0)return this.listeners.get(e)?.size??0;let t=0;for(let e of this.listeners.values())t+=e.size;return t}};function _C(){let e=new lu,t=new ru(60,window.innerWidth/window.innerHeight,1e-7,1e14);t.position.set(0,200,400),t.up.set(0,1,0),t.lookAt(0,0,0);let n=new ad({antialias:!0,logarithmicDepthBuffer:!0});n.setSize(window.innerWidth,window.innerHeight),n.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),n.toneMapping=4,n.toneMappingExposure=1,n.shadowMap.enabled=!0,n.shadowMap.type=1,document.body.appendChild(n.domElement);let r=null;n.domElement.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),r||(r=document.createElement(`div`),r.id=`webgl-context-lost-banner`,Object.assign(r.style,{position:`fixed`,top:`50%`,left:`50%`,transform:`translate(-50%, -50%)`,padding:`14px 22px`,borderRadius:`12px`,background:`rgba(8, 12, 22, 0.92)`,border:`1px solid rgba(120, 195, 255, 0.35)`,color:`#e8f4ff`,fontSize:`13px`,zIndex:`100000`,backdropFilter:`blur(12px)`,pointerEvents:`none`}),r.textContent=`WebGL context paused — restoring 3D graphics…`,document.body.appendChild(r)),gC.emit(`whiterabbit:webgl-context-lost`)},!1),n.domElement.addEventListener(`webglcontextrestored`,()=>{r?.remove(),r=null,n.setSize(window.innerWidth,window.innerHeight),gC.emit(`whiterabbit:webgl-context-restored`)},!1),y.setupKTX2(n);let i=new hu(3355443,.5);i.layers.enable(1),e.add(i);let a=new _l(0xffffff,2,0,0);a.layers.set(0);let o=new fd(0xffffff,2);o.position.set(0,0,0),o.castShadow=!0,o.layers.set(1),o.shadow.mapSize.width=2048,o.shadow.mapSize.height=2048,o.shadow.bias=-1e-5,o.shadow.camera.near=.1,o.shadow.camera.far=500,o.angle=Math.PI/8,o.penumbra=.1,o.decay=0,o.distance=1e3,t.layers.enable(0),t.layers.enable(1);let s=new K;e.add(s);let c=new K;return e.add(c),{scene:e,camera:t,renderer:n,orbitGroup:s,zodiacGroup:c,sunLight:a,shadowLight:o,ambientLight:i}}function ew(e){let t=e;return t?t.tagName===`INPUT`||t.tagName===`TEXTAREA`||t.tagName===`SELECT`||!!t.isContentEditable:!1}function tw(e){let t=e.trim().toLowerCase();return t===`#farah`||t.startsWith(`#farah&`)||t.startsWith(`#farah/`)}var nw=class{deps;cleanups=[];aliceCockpit=null;farahEasterEgg=null;stellariumSky=null;vrMode=null;aliceLoading=null;farahLoading=null;stellariumLoading=null;vrLoading=null;farahKeyBuf=``;farahLastKey=0;onAliceBootstrapKey;onFarahBootstrapKey;onFarahBootstrapHash;constructor(e){this.deps=e,this.onAliceBootstrapKey=e=>{e.ctrlKey||e.metaKey||e.repeat||ew(e.target)||(e.code===`KeyK`?(e.preventDefault(),this.ensureAliceCockpit().then(e=>e?.toggleCockpit())):e.code===`KeyL`&&(e.preventDefault(),this.ensureAliceCockpit().then(e=>e?.toggleHeadlamp())))},this.onFarahBootstrapKey=e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.key.length!==1||ew(e.target))return;let t=e.key.toLowerCase();if(t<`a`||t>`z`){this.farahKeyBuf=``;return}let n=performance.now();n-this.farahLastKey>3e3&&(this.farahKeyBuf=``),this.farahLastKey=n,this.farahKeyBuf=(this.farahKeyBuf+t).slice(-5),this.farahKeyBuf===`farah`&&(this.farahKeyBuf=``,this.ensureFarahEasterEgg(!0))},this.onFarahBootstrapHash=()=>{typeof window<`u`&&tw(window.location.hash)&&this.ensureFarahEasterEgg(!0)},this.attachTriggers()}attachTriggers(){typeof window<`u`&&(window.addEventListener(`keydown`,this.onAliceBootstrapKey),window.addEventListener(`keydown`,this.onFarahBootstrapKey),window.addEventListener(`hashchange`,this.onFarahBootstrapHash),this.cleanups.push(()=>{window.removeEventListener(`keydown`,this.onAliceBootstrapKey),window.removeEventListener(`keydown`,this.onFarahBootstrapKey),window.removeEventListener(`hashchange`,this.onFarahBootstrapHash)}),tw(window.location.hash)&&this.ensureFarahEasterEgg(!1)),this.cleanups.push(gC.on(`whiterabbit:toggle-cockpit`,()=>{this.ensureAliceCockpit().then(e=>e?.toggleCockpit())}),gC.on(`whiterabbit:toggle-headlamp`,()=>{this.ensureAliceCockpit().then(e=>e?.toggleHeadlamp())}),gC.on(`whiterabbit:enter-sky-view`,e=>{e?.bodyName&&this.ensureStellariumSky().then(t=>t?.enterForBody(e.bodyName))}),gC.on(`whiterabbit:camera-mode-changed`,e=>{e?.mode===`surface`&&this.ensureStellariumSky()}),gC.on(`toggle-vr-mode`,()=>{this.ensureVRMode().then(e=>e?.toggleVR())}))}ensureAliceCockpit(){return this.aliceCockpit?Promise.resolve(this.aliceCockpit):(this.aliceLoading||=(typeof window<`u`&&window.removeEventListener(`keydown`,this.onAliceBootstrapKey),co(async()=>{let{AliceCockpitController:e}=await import(`./aliceCockpit-C5dFEGd0.js`);return{AliceCockpitController:e}},__vite__mapDeps([6,1,3,2,4,5])).then(({AliceCockpitController:e})=>(this.aliceCockpit=new e(this.deps.camera,this.deps.controls,this.deps.scene),this.deps.subsystems.register({name:`aliceCockpit`,update:()=>this.aliceCockpit?.update()}),this.aliceCockpit)).catch(e=>(L.error(`Failed to lazy-load AliceCockpitController:`,e),this.aliceLoading=null,null))),this.aliceLoading)}ensureFarahEasterEgg(e=!1){return this.farahEasterEgg?(e&&this.farahEasterEgg.trigger(),Promise.resolve(this.farahEasterEgg)):(this.farahLoading||=(typeof window<`u`&&(window.removeEventListener(`keydown`,this.onFarahBootstrapKey),window.removeEventListener(`hashchange`,this.onFarahBootstrapHash)),co(async()=>{let{FarahEasterEggController:e}=await import(`./farahEasterEgg-CZOn6NSi.js`);return{FarahEasterEggController:e}},__vite__mapDeps([7,1])).then(({FarahEasterEggController:t})=>{this.farahEasterEgg=new t(this.deps.composition.foregroundScene,this.deps.camera),this.deps.subsystems.register({name:`farahEasterEgg`,update:e=>this.farahEasterEgg?.update(e.delta)});let n=typeof window<`u`&&tw(window.location.hash);return e&&!n&&this.farahEasterEgg.trigger(),this.farahEasterEgg}).catch(e=>(L.error(`Failed to lazy-load FarahEasterEggController:`,e),this.farahLoading=null,null))),this.farahLoading)}ensureStellariumSky(){return this.stellariumSky?Promise.resolve(this.stellariumSky):(this.stellariumLoading||=co(async()=>{let{StellariumSkyController:e}=await import(`./stellariumSky-B0-65eEi.js`);return{StellariumSkyController:e}},__vite__mapDeps([8,1,3,2,4,5,9])).then(({StellariumSkyController:e})=>(this.stellariumSky=new e({worldScene:this.deps.composition.worldScene,camera:this.deps.camera,controls:this.deps.controls,planets:this.deps.planets,sun:this.deps.sun,starsRef:this.deps.starsRef,getHideableSkyGroups:this.deps.getHideableSkyGroups,onSceneSync:this.deps.onSceneSync}),this.deps.subsystems.register({name:`stellariumSky`,update:e=>this.stellariumSky?.update(e.delta)}),this.stellariumSky)).catch(e=>(L.error(`Failed to lazy-load StellariumSkyController:`,e),this.stellariumLoading=null,null)),this.stellariumLoading)}ensureVRMode(){return this.vrMode?Promise.resolve(this.vrMode):(this.vrLoading||=co(async()=>{let{VRModeController:e}=await import(`./vrMode-l4JBEfKN.js`);return{VRModeController:e}},__vite__mapDeps([10,3,2,1,4,5])).then(({VRModeController:e})=>(this.vrMode=new e({renderer:this.deps.renderer,worldScene:this.deps.composition.worldScene,camera:this.deps.camera,controls:this.deps.controls,planets:this.deps.planets,sun:this.deps.sun}),this.vrMode)).catch(e=>(L.error(`Failed to lazy-load VRModeController:`,e),this.vrLoading=null,null)),this.vrLoading)}getLoadedStatus(){return{aliceCockpit:!!this.aliceCockpit,farahEasterEgg:!!this.farahEasterEgg,stellariumSky:!!this.stellariumSky,vrMode:!!this.vrMode}}dispose(){for(let e=this.cleanups.length-1;e>=0;e--)this.cleanups[e]();this.cleanups.length=0}};function rw(e){let{sun:t,planets:n}=e;t.scale.setScalar(C.sunScale);for(let e of n){e.mesh.scale.setScalar(C.planetScale);for(let t of e.moons??[])t.mesh.scale.setScalar(C.planetScale)}e.orbitGroup&&e.relativeOrbitGroup&&(cr(e.orbitGroup,e.relativeOrbitGroup,n,t),I(e.orbitGroup,n,null),A(e.orbitGroup,e.relativeOrbitGroup,n)),e.universeGroup&&(l(C.referencePlane,e.universeGroup),ut(e.universeGroup,C.sunScale)),se(n),pe(C.showMagneticFields,e.magneticFieldsGroup,n,null);let r=t.parent,i=r?.getObjectByName(`SunMagneticFieldBasic`);i&&(i.visible=C.showSunMagneticFieldBasic);let a=r?.getObjectByName(`MagneticField`);a&&(a.visible=C.showSunMagneticField),de(C.showAxes,t,n),ie(C.showHabitableZone,e.habitableZone),k(C.showSun,t),os(C.showPlanets,n),o(C.showDwarfPlanets,n),w(C.showLargestMoons,n,`largest`),w(C.showMajorMoons,n,`major`),w(C.showSmallMoons,n,`small`),g(e.zodiacGroup,e.asterismsGroup),pi(e.constellationsGroup),ct(C.showZodiacSigns,e.zodiacSignsGroup);let s=e.starsRef.value;s?.userData.manager&&(s.userData.manager.setBrightness(C.starBrightness),s.userData.manager.setSaturation(C.starSaturation),s.userData.manager.setMagnitudeLimit(C.magnitudeLimit));let c=e.getMilkyWay(),d=e.getMilkyWay3D();c?.setVisible(C.showMilkyWay),d?.setVisible(C.showMilkyWay),c?.setBrightness(C.milkyWayBrightness??.45),d?.setBrightness(C.milkyWayBrightness??.45);let f=e.getDeepSkyGroup();f&&(f.visible=C.showDeepSky),e.renderer&&(e.renderer.toneMappingExposure=C.gamma),e.getSmallBodies()?.setVisible(C.showSmallBodies),e.getEarthConstellations()?.setVisible(C.showEarthConstellations),e.getEarthConstellations()?.setDebrisVisible(C.showEarthDebris),e.getSolarBoundaries()?.setHeliosphereVisible(C.showHeliosphere),e.getSolarBoundaries()?.setOortCloudVisible(C.showOortCloud),e.getSpacecraftFleets()?.setVisible(C.showSpacecraftFleets),e.getExoplanets()?.setVisible(C.showExoplanets),ns(),u();let p=n.find(e=>e.data.name===`Tesla Roadster`);if(p){let e=C.showMissions.teslaRoadster;p.group&&(p.group.visible=e),p.orbitLine&&(p.orbitLine.visible=e)}}var iw=new class{target;listeners=new Map;constructor(e=C){this.target=e}get(e){return this.target[e]}set(e,t,n=!1){let r=this.target[e];if(Object.is(r,t))return;this.target[e]=t;let i=this.listeners.get(e);if(i)for(let e of Array.from(i))e(t,r);n&&gC.emit(`whiterabbit:display-sync`)}patch(e,t=!0){let n=!1;for(let t of Object.keys(e)){let r=e[t];if(r===void 0)continue;let i=this.target[t];if(!Object.is(i,r)){this.target[t]=r,n=!0;let e=this.listeners.get(t);if(e)for(let t of Array.from(e))t(r,i)}}n&&t&&gC.emit(`whiterabbit:display-sync`)}subscribe(e,t){let n=this.listeners.get(e);n||(n=new Set,this.listeners.set(e,n));let r=t;return n.add(r),()=>{n?.delete(r),n&&n.size===0&&this.listeners.delete(e)}}}(C),aw=class{entries=[];timingsMs=new Map;profilingEnabled=!1;register(e){return this.entries.some(t=>t.name===e.name)||this.entries.push(e),this}unregister(e,t=!1){let n=this.entries.findIndex(t=>t.name===e);if(n===-1)return!1;let[r]=this.entries.splice(n,1);return this.timingsMs.delete(e),t&&r.dispose?.(),!0}get(e){return this.entries.find(t=>t.name===e)}listNames(){return this.entries.map(e=>e.name)}updateAll(e){let t=this.profilingEnabled&&typeof performance<`u`?performance:null;for(let n=0;n<this.entries.length;n++){let r=this.entries[n];if(t){let n=t.now();r.update(e),this.timingsMs.set(r.name,t.now()-n)}else r.update(e)}}getTimingsSnapshot(){let e={};for(let[t,n]of this.timingsMs.entries())e[t]=Number(n.toFixed(3));return e}disposeAll(){for(let e=this.entries.length-1;e>=0;e--)this.entries[e].dispose?.();this.entries.length=0,this.timingsMs.clear()}},ow=class{renderer;worldCamera;backgroundScene;worldScene;foregroundScene;backgroundCamera;foregroundCamera;hdrPipeline;lastFrameStats={totalCalls:0,totalTriangles:0,totalPoints:0,totalLines:0,bgCalls:0,worldCalls:0,fgCalls:0};constructor(e,t){this.renderer=e,this.worldCamera=t,this.backgroundScene=new lu,this.backgroundCamera=t.clone(),this.backgroundCamera.near=1e-7,this.backgroundCamera.far=1e14,this.worldScene=new lu,this.foregroundScene=new lu,this.foregroundCamera=t.clone(),this.foregroundCamera.near=1e-10,this.foregroundCamera.far=1e6,this.renderer.autoClear=!1,this.hdrPipeline=new l2(this.renderer),L.log(`CompositionManager initialized`)}updateCameras(){let e=this.worldCamera.aspect,t=this.worldCamera.fov;this.backgroundCamera.quaternion.copy(this.worldCamera.quaternion),this.backgroundCamera.position.set(0,0,0),(this.backgroundCamera.aspect!==e||this.backgroundCamera.fov!==t)&&(this.backgroundCamera.aspect=e,this.backgroundCamera.fov=t,this.backgroundCamera.updateProjectionMatrix()),this.foregroundCamera.position.set(0,0,0),this.foregroundCamera.quaternion.copy(this.worldCamera.quaternion),(this.foregroundCamera.aspect!==e||this.foregroundCamera.fov!==t)&&(this.foregroundCamera.aspect=e,this.foregroundCamera.fov=t,this.foregroundCamera.updateProjectionMatrix())}hasVisibleForegroundRenderables(){let e=this.foregroundScene.children;for(let t=0;t<e.length;t++){let n=e[t];if(n.visible&&!n.isLight&&(n.children.length!==0||n.isMesh||n.isPoints||n.isLine||n.isSprite))return!0}return!1}resize(e,t){this.renderer.setSize(e,t);let n=e/t;this.worldCamera.aspect=n,this.worldCamera.updateProjectionMatrix(),this.backgroundCamera.aspect=n,this.backgroundCamera.updateProjectionMatrix(),this.foregroundCamera.aspect=n,this.foregroundCamera.updateProjectionMatrix(),this.hdrPipeline.onResize()}render(){if(this.renderer.xr.isPresenting){this.renderer.clear(),this.renderer.render(this.backgroundScene,this.worldCamera),this.renderer.clearDepth(),this.renderer.render(this.worldScene,this.worldCamera),this.hasVisibleForegroundRenderables()&&(this.renderer.clearDepth(),this.renderer.render(this.foregroundScene,this.worldCamera));return}this.updateCameras();let e=this.renderer.info.render,t=this.lastFrameStats;if(t2()){let n=0,r=0,i=0,a=0;t.fgCalls=0,this.hdrPipeline.render({renderBackground:()=>{this.renderer.render(this.backgroundScene,this.backgroundCamera),t.bgCalls=e.calls,n+=e.calls,r+=e.triangles,i+=e.points,a+=e.lines},renderWorld:()=>{this.renderer.render(this.worldScene,this.worldCamera),t.worldCalls=e.calls,n+=e.calls,r+=e.triangles,i+=e.points,a+=e.lines},renderForeground:()=>{this.hasVisibleForegroundRenderables()&&(this.renderer.clearDepth(),this.renderer.render(this.foregroundScene,this.foregroundCamera),t.fgCalls=e.calls,n+=e.calls,r+=e.triangles,i+=e.points,a+=e.lines)}}),t.totalCalls=n,t.totalTriangles=r,t.totalPoints=i,t.totalLines=a;return}this.renderer.clear(),this.renderer.render(this.backgroundScene,this.backgroundCamera),t.bgCalls=e.calls;let n=e.calls,r=e.triangles,i=e.points,a=e.lines;this.renderer.clearDepth(),this.renderer.render(this.worldScene,this.worldCamera),t.worldCalls=e.calls,n+=e.calls,r+=e.triangles,i+=e.points,a+=e.lines,t.fgCalls=0,this.hasVisibleForegroundRenderables()&&(this.renderer.clearDepth(),this.renderer.render(this.foregroundScene,this.foregroundCamera),t.fgCalls=e.calls,n+=e.calls,r+=e.triangles,i+=e.points,a+=e.lines),t.totalCalls=n,t.totalTriangles=r,t.totalPoints=i,t.totalLines=a}},sw=class{scene;composition;camera;renderer;controls;universeGroup;skyBackdropGroup;deepSpace3DGroup;config;planets;sun;orbitGroup;relativeOrbitGroup;zodiacGroup;starsRef;milkyWay;milkyWay3D;starCloseup;skyTileStreamer;starOctreeStreamer;proceduralGalaxyStars;binaryStarOrbits;deepSkyGroup;uiControls;rabbit;cameraNavigation;nomenclature;smallBodies;solarBoundaries;earthConstellations;earthGeoLayers;earthPcGlobe;earthScienceLayers;earthAtmosphereFlow;earthMapOverlay;planetaryCutaways;planetaryMeasure;solarSystemRealism;spacecraftFleets;exoplanets;extragalactic;realGalaxyCatalog;proceduralUniverseGalaxies;galaxyCloseup3D;galacticDeepSky3D;tourEngine;clock;magneticFieldTime;shadowLight;sunLight;magneticFieldsGroup;missionGroup;cleanupMissionInteraction;stats;ambientLight;worldHeadlampLight;fgHeadlampLight;tempHeadlampDir;frameCount;currentFps;fpsAccumTime;fpsAccumFrames;frameDeltaRing;cpuUpdateRing;renderMsRing;perfRingIdx;perfRingCount;lastPerfFrameTs;perfCaptureEnabled;devHarnessActive;boundOnWindowResize;fgSunLightCache;sunFieldCache;sunFieldBasicCache;subsystems;store;lazySubsystems;cleanups;frameCtx;tempSunWorldPos;galacticCenterLocal;tempGalacticPivot;constructor(){this.scene=null,this.composition=null,this.camera=null,this.renderer=null,this.controls=null,this.universeGroup=null,this.skyBackdropGroup=null,this.deepSpace3DGroup=null,this.config=C,this.planets=[],this.sun=null,this.orbitGroup=null,this.relativeOrbitGroup=null,this.zodiacGroup=null,this.starsRef={value:null},this.milkyWay=null,this.milkyWay3D=null,this.starCloseup=null,this.skyTileStreamer=null,this.starOctreeStreamer=null,this.proceduralGalaxyStars=null,this.binaryStarOrbits=null,this.deepSkyGroup=null,this.uiControls=null,this.rabbit=null,this.cameraNavigation=null,this.nomenclature=null,this.smallBodies=null,this.solarBoundaries=null,this.earthConstellations=null,this.earthGeoLayers=null,this.earthPcGlobe=null,this.earthScienceLayers=null,this.earthAtmosphereFlow=null,this.earthMapOverlay=null,this.planetaryCutaways=null,this.planetaryMeasure=null,this.solarSystemRealism=null,this.spacecraftFleets=null,this.exoplanets=null,this.extragalactic=null,this.realGalaxyCatalog=null,this.proceduralUniverseGalaxies=null,this.galaxyCloseup3D=null,this.galacticDeepSky3D=null,this.tourEngine=null,this.clock=new nd,this.magneticFieldTime=0,this.shadowLight=null,this.sunLight=null,this.magneticFieldsGroup=null,this.missionGroup=null,this.cleanupMissionInteraction=null,this.stats=null,this.ambientLight=null,this.worldHeadlampLight=null,this.fgHeadlampLight=null,this.tempHeadlampDir=new G,this.frameCount=0,this.currentFps=0,this.fpsAccumTime=0,this.fpsAccumFrames=0,this.frameDeltaRing=new Float32Array(120),this.cpuUpdateRing=new Float32Array(120),this.renderMsRing=new Float32Array(120),this.perfRingIdx=0,this.perfRingCount=0,this.lastPerfFrameTs=0,this.perfCaptureEnabled=!1,this.devHarnessActive=!1,this.boundOnWindowResize=this.onWindowResize.bind(this),this.fgSunLightCache=null,this.sunFieldCache=null,this.sunFieldBasicCache=null,this.subsystems=new aw,this.store=iw,this.lazySubsystems=null,this.cleanups=[],this.frameCtx=null,this.tempSunWorldPos=new G,this.galacticCenterLocal=sf(),this.tempGalacticPivot=new G}applyRenderScale(){if(!this.renderer||!this.composition)return;let e=P(window.innerWidth,window.innerHeight);this.renderer.setPixelRatio(e),this.composition.resize(window.innerWidth,window.innerHeight);let t=this.starsRef.value?.userData?.manager;t?.pixelRatioUniform&&(t.pixelRatioUniform.value=e)}onWindowResize(){this.camera&&this.renderer&&this.composition&&(this.applyRenderScale(),fr(window.innerWidth,window.innerHeight),n(window.innerWidth,window.innerHeight),a4(window.innerWidth,window.innerHeight),st(window.innerWidth,window.innerHeight),ev(window.innerWidth,window.innerHeight),lC(window.innerWidth,window.innerHeight))}async init(){try{this.stats=new _d.default,this.stats.dom.style.display=`none`,this.stats.dom.id=`fps-stats`,document.body.appendChild(this.stats.dom),L.log(`White Rabbit Version: 1.3 (Class-based Init)`);let e=document.getElementById(`loading`);e&&(e.textContent=`Initializing... (Base: /)`),e&&(e.textContent=`Creating Scene...`);let{scene:t,camera:n,renderer:r,orbitGroup:i,zodiacGroup:a,sunLight:o,shadowLight:s,ambientLight:d}=_C();this.scene=t,this.camera=n,this.renderer=r,this.orbitGroup=i,this.zodiacGroup=a,this.shadowLight=s,this.sunLight=o,this.ambientLight=d,pa(r),this.composition=new ow(r,n),this.composition.worldScene=t,this.applyRenderScale();let f=()=>this.applyRenderScale();window.addEventListener(E,f),this.cleanups.push(()=>window.removeEventListener(E,f));let p=o.clone();p.name=`ForegroundSunLight`,this.composition.foregroundScene.add(p),window.scene=t,this.universeGroup=new K,this.composition.worldScene.add(this.universeGroup),this.skyBackdropGroup=new K,this.skyBackdropGroup.name=`SkyBackdropGroup`,this.composition.backgroundScene.add(this.skyBackdropGroup),this.deepSpace3DGroup=new K,this.deepSpace3DGroup.name=`DeepSpace3DGroup`,this.composition.backgroundScene.add(this.deepSpace3DGroup),this.universeGroup.add(o),this.universeGroup.add(s),this.worldHeadlampLight=new tu(0xf4f8ff,0),this.composition.worldScene.add(this.worldHeadlampLight),this.composition.worldScene.add(this.worldHeadlampLight.target),this.fgHeadlampLight=new tu(0xf4f8ff,0),this.composition.foregroundScene.add(this.fgHeadlampLight),this.composition.foregroundScene.add(this.fgHeadlampLight.target),this.universeGroup.add(i),this.deepSpace3DGroup.add(a),t&&this.universeGroup&&(this.controls=new tf(n,r.domElement,t,this.universeGroup),this.controls.update()),this.controls&&(this.controls.enableDamping=!0,this.controls.dampingFactor=.05,typeof this.controls.setGizmosVisible==`function`&&this.controls.setGizmosVisible(!1)),this.controls&&(window.controls=this.controls);let h=new K;this.deepSpace3DGroup.add(h),h.visible=C.showAsterisms,a.visible=C.showZodiacs;let g=new K;this.deepSpace3DGroup.add(g),g.visible=C.showConstellations;let _=new ol,v=ib(this.skyBackdropGroup,_),y=e0(this.universeGroup);e&&(e.textContent=`Loading Planets...`);let{planets:b,sun:x}=dC(this.universeGroup,i,r);this.planets=b,this.sun=x,this.setupMagneticFields(),this.relativeOrbitGroup=new K,this.universeGroup.add(this.relativeOrbitGroup),this.starCloseup=og(this.scene),e&&(e.textContent=`Setting up GUI...`),this.controls&&this.magneticFieldsGroup&&this.universeGroup&&(this.uiControls=d7(b,x,i,this.relativeOrbitGroup,a,h,this.starsRef,r,n,this.controls,v,y,this.magneticFieldsGroup,this.universeGroup,g,this.ambientLight),to()),nb(n,b,x,this.starsRef,a,h);let S=()=>rw({sun:x,planets:b,orbitGroup:this.orbitGroup,relativeOrbitGroup:this.relativeOrbitGroup,universeGroup:this.universeGroup,magneticFieldsGroup:this.magneticFieldsGroup,habitableZone:y,zodiacGroup:a,asterismsGroup:h,constellationsGroup:g,zodiacSignsGroup:v,starsRef:this.starsRef,renderer:this.renderer,getMilkyWay:()=>this.milkyWay,getMilkyWay3D:()=>this.milkyWay3D,getDeepSkyGroup:()=>this.deepSkyGroup,getSmallBodies:()=>this.smallBodies,getEarthConstellations:()=>this.earthConstellations,getSolarBoundaries:()=>this.solarBoundaries,getSpacecraftFleets:()=>this.spacecraftFleets,getExoplanets:()=>this.exoplanets});if(this.controls){if(mi(n,this.controls,b,x),fi(),this.cameraNavigation=new ca({camera:n,controls:this.controls,domElement:r.domElement,planets:b,sun:x,onShareStateRestored:S}),this.nomenclature=new sn(b,this.controls),this.subsystems.register({name:`nomenclature`,update:e=>this.nomenclature?.update(e.camera)}),this.universeGroup){this.smallBodies=new m1(this.universeGroup);let e=b.find(e=>e.data.name===`Earth`);e&&(this.earthConstellations=new io(this.universeGroup,e.mesh,e.data.radius||1)),this.spacecraftFleets=new D(this.universeGroup,b,x),this.solarBoundaries=new _1(this.universeGroup),this.earthGeoLayers=new ps(b,this.controls),this.earthPcGlobe=new tc(b,this.controls),this.earthScienceLayers=new gs(b,this.controls),this.earthAtmosphereFlow=new _s(b),this.earthMapOverlay=new ls(b),hs(b),this.planetaryCutaways=new hi(b,x,4.65),this.planetaryMeasure=this.renderer?new ui(this.renderer.domElement):null,this.solarSystemRealism=new h_(x,b),this.subsystems.register({name:`earthGeoLayers`,update:e=>this.earthGeoLayers?.update(e.camera)}).register({name:`earthPcGlobe`,update:e=>this.earthPcGlobe?.update(e.camera,e.delta)}).register({name:`earthScienceLayers`,update:e=>this.earthScienceLayers?.update(e.camera,e.delta)}).register({name:`earthAtmosphereFlow`,update:e=>this.earthAtmosphereFlow?.update(e.delta)}).register({name:`earthMapOverlay`,update:e=>this.earthMapOverlay?.update(e.camera,e.sun,e.ambientLight)}).register({name:`planetaryCutaways`,update:e=>this.planetaryCutaways?.update(e.camera,e.sun,e.date)}).register(this.solarSystemRealism).register({name:`planetaryMeasure`,update:e=>this.planetaryMeasure?.update(e),dispose:()=>this.planetaryMeasure?.dispose()}).register({name:`smallBodies`,update:e=>this.smallBodies?.update(e.date)}).register({name:`solarBoundaries`,update:e=>this.solarBoundaries?.update(e.delta)}).register({name:`earthConstellations`,update:e=>this.earthConstellations?.update(e.date)}).register({name:`spacecraftFleets`,update:e=>this.spacecraftFleets?.update(e.date,e.camera)})}this.deepSpace3DGroup&&(this.exoplanets=new he(this.deepSpace3DGroup,this.scene??void 0),this.subsystems.register({name:`exoplanets`,update:e=>this.exoplanets?.update(e.date,e.virtualCamPos??void 0)})),this.scene&&(this.extragalactic=new m(this.scene),this.realGalaxyCatalog=new pn(this.scene),this.proceduralUniverseGalaxies=new es(this.scene),et(this.proceduralUniverseGalaxies),this.galaxyCloseup3D=new rr(this.scene),_r(this.galaxyCloseup3D),this.galacticDeepSky3D=new pr(this.scene),this.binaryStarOrbits=new t_(this.scene),r_(this.binaryStarOrbits),this.subsystems.register(this.binaryStarOrbits).register(this.realGalaxyCatalog).register(this.proceduralUniverseGalaxies).register(this.galaxyCloseup3D).register({name:`extragalactic`,update:e=>{e.virtualCamPos&&e.universeRotation&&this.extragalactic?.update(e.camera,e.virtualCamPos,e.universeRotation)}}).register({name:`galacticDeepSky3D`,update:e=>{e.virtualCamPos&&e.universeRotation&&this.galacticDeepSky3D?.update(e.virtualCamPos,e.universeRotation,e.delta)}}),this.skyBackdropGroup&&(this.skyTileStreamer=new dS(this.skyBackdropGroup,this.starsRef),this.subsystems.register(this.skyTileStreamer)),this.composition&&(this.starOctreeStreamer=new iS(this.composition.backgroundScene,this.starsRef),this.subsystems.register(this.starOctreeStreamer),this.proceduralGalaxyStars=new dh(this.composition.backgroundScene,this.starsRef),ph(this.proceduralGalaxyStars),this.subsystems.register(this.proceduralGalaxyStars)),this.lazySubsystems=new nw({renderer:r,scene:this.scene,composition:this.composition,camera:n,controls:this.controls,planets:b,sun:x,starsRef:this.starsRef,subsystems:this.subsystems,getHideableSkyGroups:()=>[this.missionGroup,this.orbitGroup,this.relativeOrbitGroup,this.spacecraftFleets?.group,this.earthConstellations?.group,this.smallBodies?.group],onSceneSync:S}),this.cleanups.push(()=>this.lazySubsystems?.dispose())),this.universeGroup&&this.orbitGroup&&this.relativeOrbitGroup&&(this.tourEngine=new ae({camera:n,controls:this.controls,planets:b,sun:x,universeGroup:this.universeGroup,orbitGroup:this.orbitGroup,relativeOrbitGroup:this.relativeOrbitGroup,ambientLight:this.ambientLight,onSceneSync:S}),this.subsystems.register({name:`tourEngine`,update:e=>this.tourEngine?.update(e.camera,e.delta)})),this.cleanups.push(gC.on(`whiterabbit:layer-toggle`,e=>{e&&(e.key===`showSmallBodies`?this.smallBodies?.setVisible(e.visible):e.key===`showEarthConstellations`?this.earthConstellations?.setVisible(e.visible):e.key===`showEarthDebris`?this.earthConstellations?.setDebrisVisible(e.visible):e.key===`showHeliosphere`?this.solarBoundaries?.setHeliosphereVisible(e.visible):e.key===`showOortCloud`?this.solarBoundaries?.setOortCloudVisible(e.visible):e.key===`showSpacecraftFleets`?this.spacecraftFleets?.setVisible(e.visible):e.key===`showExoplanets`&&this.exoplanets?.setVisible(e.visible))}))}if(this.missionGroup=new K,this.universeGroup&&this.universeGroup.add(this.missionGroup),gr(this.missionGroup),_e(this.composition.foregroundScene),this.camera&&(this.cleanupMissionInteraction=la(this.camera,this.missionGroup,this.renderer?this.renderer.domElement:document.body)),window.updateMissions=()=>{ns(),u()},this.cleanups.push(gC.on(`mission-visibility-changed`,e=>{if(e&&e.missionId===`teslaRoadster`){let e=this.planets.find(e=>e.data.name===`Tesla Roadster`);if(e){let t=C.showMissions.teslaRoadster;e.group&&(e.group.visible=t),e.orbitLine&&(e.orbitLine.visible=t)}}})),cr(i,this.relativeOrbitGroup,b,x),this.controls&&this.magneticFieldsGroup&&this.universeGroup&&(window.SimulationControl=new ef(b,x,i,a,h,this.starsRef,n,this.controls,v,y,this.magneticFieldsGroup,this.universeGroup,this.jumpToDate)),window.addEventListener(`resize`,this.boundOnWindowResize),this.cleanups.push(()=>window.removeEventListener(`resize`,this.boundOnWindowResize)),this.onWindowResize(),this.universeGroup&&l(C.referencePlane,this.universeGroup),h2(),e4({getSnapshot:()=>this.buildSystemDiagnosticsSnapshot(),setProfilingActive:e=>{let t=e||this.devHarnessActive;this.perfCaptureEnabled=t,this.subsystems.profilingEnabled=t,t||(this.lastPerfFrameTs=0)}}),this.cleanups.push(()=>e4(null)),typeof window<`u`&&(window.location.search.includes(`debugHud=1`)||window.location.search.includes(`selftest=`))&&this.renderer&&this.camera&&this.controls&&this.sun&&this.orbitGroup&&this.relativeOrbitGroup&&this.universeGroup){this.devHarnessActive=!0,this.perfCaptureEnabled=!0,this.subsystems.profilingEnabled=!0;let e={renderer:this.renderer,camera:this.camera,controls:this.controls,planets:this.planets,sun:this.sun,shadowLight:this.shadowLight,orbitGroup:this.orbitGroup,relativeOrbitGroup:this.relativeOrbitGroup,zodiacSignsGroup:v,universeGroup:this.universeGroup,renderNow:()=>this.composition?.render(),getFrameCount:()=>this.frameCount,getFps:()=>this.currentFps,getPerfSnapshot:()=>this.getPerfSnapshot(),syncScene:S,composition:this.composition,subsystems:this.subsystems,lazySubsystems:this.lazySubsystems,getStarStreamingTelemetry:()=>({skyTiles:this.skyTileStreamer?.getTelemetry()??null,octree:this.starOctreeStreamer?.getTelemetry()??null,proceduralGalaxy:this.proceduralGalaxyStars?.getTelemetry()??null,binaryOrbits:this.binaryStarOrbits?.getTelemetry()??null,realGalaxies:this.realGalaxyCatalog?.getTelemetry()??null,proceduralGalaxies:this.proceduralUniverseGalaxies?.getTelemetry()??null,galaxyCloseup:this.galaxyCloseup3D?.getTelemetry()??null}),getSolarSystemRealismTelemetry:()=>this.solarSystemRealism?.getTelemetry()??null};co(async()=>{let{attachSimDebugHarness:e}=await import(`./debugHarness-Cbzm8FOh.js`);return{attachSimDebugHarness:e}},__vite__mapDeps([11,3,2,1,4,5])).then(({attachSimDebugHarness:t})=>{t(e)})}this.rabbit=o3(r),e&&(e.style.opacity=`0`,e.style.pointerEvents=`none`),setTimeout(()=>{r4.init()},100),this.milkyWay=i9(this.skyBackdropGroup),this.milkyWay3D=tp(this.deepSpace3DGroup);let w=u3(this.skyBackdropGroup);if(Promise.all([eh(this.deepSpace3DGroup),w]).then(([{stars:e,rawData:t,manager:n},{group:r}])=>{this.deepSkyGroup=r,e&&(e.userData.milkyWay=this.milkyWay,e.userData.milkyWay3D=this.milkyWay3D,e.userData.deepSkyGroup=r,e.userData.skyTileStreamer=this.skyTileStreamer,e.userData.starOctreeStreamer=this.starOctreeStreamer,e.userData.proceduralGalaxyStars=this.proceduralGalaxyStars,e.userData.binaryStarOrbits=this.binaryStarOrbits,e.userData.realGalaxyCatalog=this.realGalaxyCatalog,e.userData.proceduralUniverseGalaxies=this.proceduralUniverseGalaxies,e.userData.galaxyCloseup3D=this.galaxyCloseup3D,this.starsRef.value=e,window.dispatchEvent(new CustomEvent(`whiterabbit:stars-changed`)),n.setEpoch(C.date),this.camera&&n.setFov(this.camera.fov),th(a,h,t,n),nh(g),ab(v))}).catch(e=>L.error(`Error loading stars / deep-sky catalog:`,e)),r.setAnimationLoop(()=>{this.update()}),C.enableS2Terrain){let e=this.scene;setTimeout(()=>{this.renderer&&this.camera&&C.enableS2Terrain&&c(this.renderer,this.camera,e,{prioritySurfaceMode:1,priorityHasAlbedo:!1,landingDelayMs:2500,includeLanding:!0})},2500)}}catch(e){L.error(`Initialization error:`,e);let t=document.getElementById(`loading`);t&&(t.textContent=`Error loading simulation: ${e instanceof Error?e.message:`Unknown error`}`,t.style.color=`red`)}}setupMagneticFields(){if(this.magneticFieldsGroup=new K,this.magneticFieldsGroup.visible=C.showMagneticFields,this.universeGroup){if(this.universeGroup.add(this.magneticFieldsGroup),this.sun){let e=n0(this.sun);e&&(e.visible=C.showSunMagneticFieldBasic,this.universeGroup.add(e))}if(this.sun){let e=r0(this.sun);e&&(e.visible=C.showSunMagneticField,this.universeGroup.add(e))}this.planets.forEach(e=>{if(e.data.magneticField){let t=t0(e.data,e.data.radius);t&&e.mesh.add(t)}e.moons?.forEach(e=>{if(e.data.magneticField){let t=t0(e.data,e.data.radius);t&&e.mesh.add(t)}})})}}animate=()=>{requestAnimationFrame(this.animate),this.update()};update(){if(!this.scene||!this.camera||!this.renderer)return;this.stats&&(this.config.showFPS?(this.stats.dom.style.display===`none`&&(this.stats.dom.style.display=`block`),this.stats.begin()):this.stats.dom.style.display!==`none`&&(this.stats.dom.style.display=`none`));let e=this.perfCaptureEnabled?performance.now():0,t=this.clock.getDelta();if(this.frameCount++,this.fpsAccumTime+=t,this.fpsAccumFrames++,this.fpsAccumTime>=.5&&(this.currentFps=Math.round(this.fpsAccumFrames/this.fpsAccumTime),this.fpsAccumTime=0,this.fpsAccumFrames=0),!C.stop){let e=C.simulationSpeed*t;C.date.setTime(C.date.getTime()+e*1e3),this.magneticFieldTime+=t*C.simulationSpeed*25e-5}if(this.uiControls&&t9(this.uiControls.uiState,this.uiControls),this.sun&&pC(this.planets,this.sun,this.shadowLight,this.sunLight,this.camera||null),this.universeGroup&&this.sun&&ai(this.universeGroup,this.planets,this.sun),this.orbitGroup&&this.relativeOrbitGroup&&this.sun&&cr(this.orbitGroup,this.relativeOrbitGroup,this.planets,this.sun),this.orbitGroup&&i3(this.orbitGroup,this.planets),this.planets,this.rabbit?.update(t),this.lazySubsystems?.vrMode?.update(t),this.controls?.update(),this.controls&&(this.camera&&lr(this.camera,this.controls),this.cameraNavigation?.update(t),!ni())){let e=this.controls.getVirtualPosition().distanceTo(this.controls.target),t=e/B*3.261563777;if(this.universeGroup&&this.controls.target.length()/0x9d5e22*3.261563777<35e3&&!si()&&!this.galacticDeepSky3D?.isActive()){let e=Math.max(0,Math.min(1,(t-12e3)/63e3)),n=e*e*(3-2*e);this.tempGalacticPivot.copy(this.galacticCenterLocal).applyEuler(this.universeGroup.rotation).multiplyScalar(n),this.controls.applyGalacticPivot(this.tempGalacticPivot)}let n=e/50;n>25e7?this.controls.scaleFactor=1.66:n>5e6?this.controls.scaleFactor=1.56:n>1e5?this.controls.scaleFactor=1.46:n>2500?this.controls.scaleFactor=1.35:n>50?this.controls.scaleFactor=1.22:this.controls.scaleFactor=1.1}if(this.universeGroup&&(this.skyBackdropGroup&&this.skyBackdropGroup.rotation.copy(this.universeGroup.rotation),this.deepSpace3DGroup&&(this.deepSpace3DGroup.rotation.copy(this.universeGroup.rotation),this.deepSpace3DGroup.position.copy(this.universeGroup.position))),this.controls){let e=this.controls.getVirtualPosition().length()/B*3.261563777;if(this.milkyWay){let t=Math.max(0,Math.min(1,(e-1500)/12500)),n=1-t*t*(3-2*t);this.milkyWay.setDistanceFade(n)}if(this.milkyWay3D){let t=e>750&&this.universeGroup?lf(this.controls.getVirtualPosition(),this.universeGroup.rotation.x):null;this.milkyWay3D.updateDistance(e,this.renderer?.getPixelRatio()??1,t,!!this.galacticDeepSky3D?.isActive())}}if(this.starCloseup&&this.controls&&this.universeGroup&&this.starCloseup.update(t,this.controls.getVirtualPosition(),this.universeGroup.rotation,this.starsRef.value?.userData?.starData),this.sun&&this.camera){ge(this.camera,this.sun,this.ambientLight);let e=this.controls?.getVirtualPosition()??null,n=this.universeGroup?.rotation??null;if(this.frameCtx?(this.frameCtx.delta=t,this.frameCtx.date=this.config.date,this.frameCtx.camera=this.camera,this.frameCtx.sun=this.sun,this.frameCtx.ambientLight=this.ambientLight,this.frameCtx.virtualCamPos=e,this.frameCtx.universeRotation=n):this.frameCtx={delta:t,date:this.config.date,camera:this.camera,sun:this.sun,ambientLight:this.ambientLight,virtualCamPos:e,universeRotation:n},this.subsystems.updateAll(this.frameCtx),this.worldHeadlampLight&&this.fgHeadlampLight){let e=F();this.worldHeadlampLight.intensity=e.intensity*1.35,this.fgHeadlampLight.intensity=e.intensity*1.35,e.intensity>.001&&(this.worldHeadlampLight.color.copy(e.color),this.fgHeadlampLight.color.copy(e.color),this.camera.getWorldDirection(this.tempHeadlampDir),this.worldHeadlampLight.position.copy(this.tempHeadlampDir).multiplyScalar(-10),this.worldHeadlampLight.target.position.set(0,0,0),this.worldHeadlampLight.target.updateMatrixWorld(),this.fgHeadlampLight.position.copy(this.tempHeadlampDir).multiplyScalar(-10),this.fgHeadlampLight.target.position.set(0,0,0),this.fgHeadlampLight.target.updateMatrixWorld())}}this.config.coordinateSystem&&(this.missionGroup?.children.length??0)>0&&(this.scene&&an(this.scene),uo(this.config.date.getTime(),this.camera||void 0),po(this.config.date)),this.composition&&this.sun&&this.camera&&(this.fgSunLightCache||=this.composition.foregroundScene.getObjectByName(`ForegroundSunLight`)??null,this.fgSunLightCache&&(this.sun.getWorldPosition(this.tempSunWorldPos),this.fgSunLightCache.position.subVectors(this.tempSunWorldPos,this.camera.position)));let n=this.starsRef.value?.userData?.manager;n&&(n.setEpoch(C.date),this.camera&&n.setFov(this.camera.fov));let r=this.perfCaptureEnabled?performance.now():0;if(this.scene&&this.camera&&this.renderer&&this.composition&&this.composition.render(),this.updateMagneticFieldsAnimations(),this.rabbit?.render(),this.perfCaptureEnabled){let n=performance.now(),i=this.perfRingIdx,a=this.lastPerfFrameTs>0?e-this.lastPerfFrameTs:t*1e3;this.lastPerfFrameTs=e,this.frameDeltaRing[i]=a,this.cpuUpdateRing[i]=r-e,this.renderMsRing[i]=n-r,this.perfRingIdx=(i+1)%this.frameDeltaRing.length,this.perfRingCount<this.frameDeltaRing.length&&this.perfRingCount++}this.stats&&this.config.showFPS&&this.stats.end()}jumpToDate=(e,t=!0)=>{let n=new Date(e);Number.isNaN(n.getTime())?L.error(`Invalid date passed to jumpToDate:`,e):(C.date=n,t&&(C.simulationSpeed=0),this.sun&&pC(this.planets,this.sun,this.shadowLight),this.universeGroup&&this.sun&&ai(this.universeGroup,this.planets,this.sun),this.orbitGroup&&this.relativeOrbitGroup&&this.sun&&cr(this.orbitGroup,this.relativeOrbitGroup,this.planets,this.sun),this.scene&&an(this.scene,!0),this.camera&&this.controls&&lr(this.camera,this.controls),this.starsRef.value?.userData?.manager?.setEpoch(C.date),this.uiControls&&t9(this.uiControls.uiState,this.uiControls),L.log(`Jumped to date: ${n.toISOString()}`))};updateMagneticFieldsAnimations(){if(!this.universeGroup)return;this.sunFieldCache||=this.universeGroup.getObjectByName(`MagneticField`)??null;let e=this.sunFieldCache;e?.visible&&e.userData.material&&(e.userData.material.uniforms.uTime.value=this.magneticFieldTime,this.sun&&(e.rotation.y=this.sun.rotation.y)),this.sunFieldBasicCache||=this.universeGroup.getObjectByName(`SunMagneticFieldBasic`)??null;let t=this.sunFieldBasicCache;if(t?.visible){let e=this.magneticFieldTime+t.userData.timeOffset;if(t.userData.shaderUniforms){let e=(C.date.getTime()-946728e6)/36e5;t.userData.shaderUniforms.uTime.value=e,this.sun&&(t.rotation.y=this.sun.rotation.y)}let n=t.children;for(let t=0;t<n.length;t++){let r=n[t];if(r.userData.isPolar&&r.userData.basePoints){let t=r.geometry.attributes.position,n=r.userData.basePoints;for(let r=0;r<n.length;r++){let i=n[r],a=Math.sin(e*.3+r*.1)*.1;t.setXYZ(r,i.x+a,i.y,i.z+a)}t.needsUpdate=!0}}}}getPerfSnapshot(){let e=(e,t)=>{if(t===0)return{avgMs:0,p50Ms:0,p95Ms:0,maxMs:0};let n=Array.from(e.subarray(0,t)).sort((e,t)=>e-t),r=0;for(let e=0;e<t;e++)r+=n[e];let i=n[Math.min(t-1,Math.floor(t*.5))],a=n[Math.min(t-1,Math.floor(t*.95))];return{avgMs:Number((r/t).toFixed(2)),p50Ms:Number(i.toFixed(2)),p95Ms:Number(a.toFixed(2)),maxMs:Number(n[t-1].toFixed(2))}};return{samples:this.perfRingCount,frame:e(this.frameDeltaRing,this.perfRingCount),cpuUpdate:e(this.cpuUpdateRing,this.perfRingCount),gpuSubmitRender:e(this.renderMsRing,this.perfRingCount),renderPasses:this.composition?{...this.composition.lastFrameStats}:null,subsystemsMs:this.subsystems.getTimingsSnapshot()}}buildSystemDiagnosticsSnapshot(){let e=this.getPerfSnapshot(),t=this.composition?.lastFrameStats??null,n=this.renderer?.info.render,r=this.renderer?.info.memory,a=this.renderer?.info.programs?.length??0,o=performance.memory,s=o?Number((o.usedJSHeapSize/1048576).toFixed(1)):null,c=o?Number((o.totalJSHeapSize/1048576).toFixed(1)):null,l=o?Number((o.jsHeapSizeLimit/1048576).toFixed(0)):null,u=navigator.deviceMemory??null,d=0,f=0,p=0,m=0,h=[];for(let e of z()){let t=e.getStatus();(t.active||t.loaded>0||t.activeReq>0||t.queuedReq>0)&&(d+=t.visible,f+=t.loaded,p+=t.activeReq,m+=t.queuedReq,h.push({id:t.planetId,visible:t.visible,loaded:t.loaded,activeReq:t.activeReq,queuedReq:t.queuedReq}))}h.sort((e,t)=>t.visible-e.visible||t.loaded-e.loaded);let g=this.earthMapOverlay?.getStats()??{activeMode:`off`,targetZ:0,cached:0,visible:0,inFlight:0,pendingBuilds:0},_=this.starsRef.value?.userData?.manager,v=_?.getCounts?_.getCounts():{visible:0,total:0},y=this.skyTileStreamer?.getTelemetry(),b=this.starOctreeStreamer?.getTelemetry(),x=this.realGalaxyCatalog?.getTelemetry(),S=r?.textures??0,w=r?.geometries??0,E=Math.max(0,S-f*2-g.cached),D=Math.round(24+f*.55+g.cached*.35+E*.45+w*.18),O=[];if(p+m>0&&O.push({label:`S2 Tiles`,detail:`↓ ${p} active · ${m} queued`,kind:`download`}),g.inFlight+g.pendingBuilds>0&&O.push({label:`Earth HD`,detail:`↓ ${g.inFlight} net · ${g.pendingBuilds} build`,kind:`download`}),(y?.loadingCount??0)>0&&O.push({label:`Gaia Sky`,detail:`↓ ${y.loadingCount} tiles`,kind:`stream`}),(b?.loadingCount??0)>0&&O.push({label:`Gaia 3D Octree`,detail:`↓ ${b.loadingCount} cells`,kind:`stream`}),(x?.loadingCount??0)>0&&O.push({label:`Galaxy Catalog`,detail:`↓ ${x.loadingCount} chunks`,kind:`stream`}),d>0){let e=h[0];O.push({label:`S2 ${e?e.id.charAt(0).toUpperCase()+e.id.slice(1):`Globe`}`,detail:`${d} tiles active`,kind:`render`})}if(g.visible>0){let e=g.targetZ>0?` Z${g.targetZ}`:``;O.push({label:T.mapOverlay===`off`?`Earth Auto-HD${e}`:`Map ${T.mapOverlay}${e}`,detail:`${g.visible} tiles`,kind:`render`})}y?.active&&(y.starsVisible??0)>0&&O.push({label:`Gaia Sky Stream`,detail:`${(y.starsVisible??0).toLocaleString()} ★`,kind:`stream`}),b?.active&&(b.starsVisible??0)>0&&O.push({label:`Gaia 3D Octree`,detail:`${(b.starsVisible??0).toLocaleString()} ★`,kind:`stream`});let k=Object.entries(e.subsystemsMs||{}).filter(([,e])=>e>=.05).sort((e,t)=>t[1]-e[1]).slice(0,3).map(([e,t])=>({name:e,ms:Number(t.toFixed(2))})),A=(this.controls?.getVirtualPosition?.()??this.camera?.position??new G).length(),j=Number((A/50).toFixed(3)),M=Number((A/B*3.261563777).toFixed(4)),N=Number((this.camera?.fov??60).toFixed(1)),P=C.date.toISOString().slice(0,10),ee=ni(),te=ee?null:i(),F=`Free`,I=null,ne=null,re=null;if(ee){if(F=ee.data?.name||ee.type,this.camera&&this.controls){let e=cn(this.camera,this.controls);if(e&&(I=Number((e.altitudeMeters/1e3).toFixed(1)),ee.mesh)){let t=new hl;ee.mesh.getWorldQuaternion(t).invert();let n=e.surfaceNormal.clone().applyQuaternion(t).normalize();ne=Number((Math.asin(Math.max(-1,Math.min(1,n.y)))*180/Math.PI).toFixed(2)),re=Number((Math.atan2(-n.z,n.x)*180/Math.PI).toFixed(2))}}}else te&&(F=te.name);let L=e=>e>=1e4?`${(e/1e3).toFixed(0)}k km`:e>=100?`${Math.round(e)} km`:`${e.toFixed(1)} km`,ie=(e,t)=>`${Math.abs(e).toFixed(1)}°${e>=0?`N`:`S`} ${Math.abs(t).toFixed(1)}°${t>=0?`E`:`W`}`,ae;if(ee&&I!==null)ae=`${F} · Alt ${L(I)}${ne!==null&&re!==null?` · ${ie(ne,re)}`:``} · FOV ${N}°`;else if(M>=.5){let e=M>=1e6?`${(M/1e6).toFixed(1)} Mly`:M>=1e3?`${(M/1e3).toFixed(1)} kly`:`${M.toFixed(1)} ly`;ae=`${F} · ${e} · FOV ${N}°`}else ae=`${F} · ${j.toFixed(2)} AU · ${P} · FOV ${N}°`;let oe={focus:F,altitudeKm:I,latDeg:ne,lonDeg:re,distAU:j,distLy:M,fovDeg:N,simDate:P,summary:ae},R=[];if(T.pcGlobeMetric!==`none`&&R.push(`PC Globe: ${T.pcGlobeMetric} (${T.pcGlobeYear})`),T.mapOverlay!==`off`){let e=T.mapOverlay===`nasa_pop`?` ${Math.round(T.nasaPopYear)}`:``,t=g.targetZ>0?` Z${g.targetZ}`:``;R.push(`Overlay: ${T.mapOverlay}${e}${t}`)}else g.visible>0&&R.push(`Auto-HD${g.targetZ>0?` Z${g.targetZ}`:``}`);C.earthSeasons&&h.some(e=>e.id===`earth`)&&R.push(`Seasons`),C.earthClouds&&h.some(e=>e.id===`earth`)&&R.push(C.earthLiveClouds?`Live Clouds`:`Clouds`);let se=ir();se.length>0&&R.push(`Cutaway: ${se.join(`,`)}`);let ce=n2();ce.enabled&&R.push(ce.extendedHdrActive?`HDR (${ce.peakLuminance.toFixed(1)}×)`:`HDR-Bloom`);let le=u2(),ue=g2();return{timestamp:new Date().toISOString(),fps:this.currentFps,frameAvgMs:e.frame.avgMs,frameP95Ms:e.frame.p95Ms,cpuUpdateAvgMs:e.cpuUpdate.avgMs,gpuSubmitAvgMs:e.gpuSubmitRender.avgMs,drawCalls:t?.totalCalls??n?.calls??0,triangles:t?.totalTriangles??n?.triangles??0,points:t?.totalPoints??n?.points??0,lines:t?.totalLines??n?.lines??0,textures:S,geometries:w,programs:a,heapUsedMB:s,heapTotalMB:c,heapLimitMB:l,deviceRamGB:u,estimatedVramMB:D,s2:{visible:d,loaded:f,activeReq:p,queuedReq:m,bodies:h.slice(0,4)},earthHd:g,stars:{visible:v.visible,total:v.total,skyTilesLoaded:(y?.prepackedTilesLoaded??0)+(y?.liveTilesLoaded??0),skyTilesLoading:y?.loadingCount??0,octreeLoaded:b?.cellsLoaded??0,octreeLoading:b?.loadingCount??0},galaxies:{loadedChunks:x?.chunksLoaded??0,loadingCount:x?.loadingCount??0,visible:x?.galaxiesVisible??0},activeProcesses:O,topSubsystems:k,cameraContext:oe,activeLayers:R,buildHash:le.hash,buildTime:le.builtAt,hdr:ce,errorCount:ue.length,recentErrors:ue}}dispose(){this.renderer?.setAnimationLoop(null),this.subsystems.disposeAll(),this.cleanupMissionInteraction?.(),this.cleanupMissionInteraction=null;for(let e=this.cleanups.length-1;e>=0;e--)this.cleanups[e]();this.cleanups.length=0,this.renderer?.dispose(),this.stats?.dom.remove()}};window.addEventListener(`vite:preloadError`,e=>{try{let t=`wr_chunk_reload_ts`,n=Number(sessionStorage.getItem(t)||`0`),r=Date.now();r-n>15e3&&(sessionStorage.setItem(t,String(r)),e.preventDefault(),window.location.reload())}catch{}}),window.onerror=(e,t,n,r,i)=>{let a=document.getElementById(`loading`);a&&(a.textContent=`Error: ${e} at ${t}:${n}`,a.style.color=`red`)},(async()=>{await new sw().init()})();export{lf as a,ig as i,i_ as n,lg as r,r4 as t};