import{Mn as e,St as t,vn as n}from"./vendor-three-core-BTzO6H3i.js";import{a as r,m as i,o as a,rn as o}from"./engine-s2-BS_ZWvY7.js";import{y as s}from"./feature-tours-DtUtJs1O.js";var c=`whiterabbit:cockpit-changed`,l=class{camera;controls;cockpitActive=!1;headlampActive=!1;overlayEl;leftReadout;rightReadout;reticleEl;headlampLight;headlampTarget;lastHudMs=0;constructor(e,r,i){this.camera=e,this.controls=r,this.headlampLight=new n(0xeef6ff,0,200,Math.PI*.24,.55,1.2),this.headlampLight.position.set(0,0,0),this.headlampTarget=new t,this.headlampTarget.position.set(0,0,-10),this.headlampLight.target=this.headlampTarget,this.headlampLight.visible=!1,e.add(this.headlampLight),e.add(this.headlampTarget),e.parent||i.add(e),this.overlayEl=document.createElement(`div`),this.overlayEl.className=`alice-cockpit-overlay`,this.overlayEl.innerHTML=`
      <svg class="alice-canopy-frame" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
        <path d="M 0 110 L 185 38 L 1415 38 L 1600 110" fill="none" stroke="rgba(110,210,255,0.22)" stroke-width="2" />
        <path d="M 0 760 L 240 835 L 1360 835 L 1600 760" fill="none" stroke="rgba(110,210,255,0.18)" stroke-width="1.8" />
        <line x1="185" y1="38" x2="105" y2="795" stroke="rgba(110,210,255,0.10)" stroke-width="1.5" />
        <line x1="1415" y1="38" x2="1495" y2="795" stroke="rgba(110,210,255,0.10)" stroke-width="1.5" />
      </svg>
      <div class="alice-reticle">
        <div class="alice-reticle-ring"></div>
        <div class="alice-reticle-dot"></div>
      </div>
      <div class="alice-panel alice-panel-left"></div>
      <div class="alice-panel alice-panel-right"></div>
    `,document.body.appendChild(this.overlayEl),this.leftReadout=this.overlayEl.querySelector(`.alice-panel-left`),this.rightReadout=this.overlayEl.querySelector(`.alice-panel-right`),this.reticleEl=this.overlayEl.querySelector(`.alice-reticle`),window.addEventListener(`keydown`,e=>{if(e.ctrlKey||e.metaKey||e.repeat)return;let t=e.target?.tagName;t!==`INPUT`&&t!==`TEXTAREA`&&t!==`SELECT`&&(e.code===`KeyK`?(e.preventDefault(),this.toggleCockpit()):e.code===`KeyL`&&(e.preventDefault(),this.toggleHeadlamp()))})}isCockpitActive(){return this.cockpitActive}isHeadlampActive(){return this.headlampActive}toggleCockpit(){return this.cockpitActive=!this.cockpitActive,this.overlayEl.classList.toggle(`visible`,this.cockpitActive),i(this.cockpitActive?`ALICE Cockpit ON (K · L = Headlamp)`:`ALICE Cockpit OFF`),window.dispatchEvent(new CustomEvent(c,{detail:{active:this.cockpitActive,headlamp:this.headlampActive}})),this.cockpitActive}toggleHeadlamp(){return this.headlampActive=!this.headlampActive,this.headlampLight.visible=this.headlampActive,this.headlampLight.intensity=this.headlampActive?2.6:0,i(this.headlampActive?`ALICE Headlamp ON (L)`:`ALICE Headlamp OFF`),window.dispatchEvent(new CustomEvent(c,{detail:{active:this.cockpitActive,headlamp:this.headlampActive}})),this.headlampActive}update(){if(this.headlampActive){let e=a(this.camera,this.controls),t=e?Math.max(.05,(e.altitudeScene+e.visualRadius*1.5)*3.5):120;this.headlampLight.distance=t,this.headlampLight.intensity=2.8}if(!this.cockpitActive)return;let t=performance.now();if(t-this.lastHudMs<110)return;this.lastHudMs=t;let n=r(),i=n?n.data.name||`Target`:`Deep Space`,c=a(this.camera,this.controls),l=c?c.altitudeMeters<1e3?`${Math.round(c.altitudeMeters)} m`:`${Math.round(c.altitudeMeters/1e3).toLocaleString(`en-US`)} km`:`${((this.controls.getVirtualPosition?.().length()??0)/50).toFixed(2)} AU`,u=s().toUpperCase(),d=this.headlampActive?`ON`:`OFF`;this.leftReadout.innerHTML=`
      <div class="alice-tag">ALICE · FLIGHT TELEMETRY</div>
      <div class="alice-kv"><span>MODE</span><strong>${u}</strong></div>
      <div class="alice-kv"><span>TARGET</span><strong>${i}</strong></div>
      <div class="alice-kv"><span>ALT / DIST</span><strong>${l}</strong></div>
      <div class="alice-kv"><span>HEADLAMP (L)</span><strong>${d}</strong></div>
    `;let f=o.date.toISOString().replace(`T`,` `).slice(0,19),p=o.simulationSpeed===0?`PAUSED`:`${o.simulationSpeed}×`;this.rightReadout.innerHTML=`
      <div class="alice-tag">EPHEMERIS · NAV</div>
      <div class="alice-kv"><span>UTC</span><strong>${f}</strong></div>
      <div class="alice-kv"><span>TIME WARP</span><strong>${p}</strong></div>
      <div class="alice-kv"><span>FRAME</span><strong>${o.coordinateSystem}</strong></div>
      <div class="alice-kv"><span>COCKPIT</span><strong>K TO EXIT</strong></div>
    `;let m=this.controls.getVirtualOrientation?.()??this.camera.quaternion,h=new e(0,0,-1).applyQuaternion(m),g=Math.max(-28,Math.min(28,h.y*32));this.reticleEl.style.transform=`translate(-50%, calc(-50% + ${g.toFixed(1)}px))`}};export{l as AliceCockpitController};