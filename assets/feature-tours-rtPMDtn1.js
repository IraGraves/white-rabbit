import{G as e,J as t,K as n,W as r,Y as i,q as a}from"./engine-s2-D4yMnoEH.js";import{b as o}from"./feature-earth-atlas-Ds6sVTCt.js";function s(s){s.innerHTML=``;let c=document.createElement(`div`);c.className=`tours-tab-wrap`;let l=document.createElement(`div`);l.className=`tours-tab-header`,l.innerHTML=`
    <span class="tours-tab-heading">Planetarium Tours</span>
    <button type="button" class="finder-toggle-pill" id="btn-stop-tour" title="Stop current tour">⏹ Stop</button>
  `,c.appendChild(l);let u=document.createElement(`div`);u.className=`tours-list`;let d=document.createElement(`div`);d.className=`tour-card tour-card-featured`,d.dataset.storyId=`orbit-to-alps`,d.innerHTML=o`
    <div class="tour-card-icon">🏔️</div>
    <div class="tour-card-body">
      <div class="tour-card-title">ALICE · From Orbit to the Alps</div>
      <div class="tour-card-sub">Continuous Space → Atmosphere → Alpine Valley → Lake Hover → Orbit</div>
      <div class="tour-card-meta">${a.length} continuous stages · Instant pilot takeover</div>
    </div>
    <button type="button" class="finder-btn finder-btn-primary tour-play-btn">▶ Fly</button>
  `;let f=d.querySelector(`.tour-play-btn`);f.onclick=e=>{e.stopPropagation(),t()},d.onclick=()=>t(),u.appendChild(d);for(let e of n){let t=document.createElement(`div`);t.className=`tour-card`,t.innerHTML=o`
      <div class="tour-card-icon">${e.icon}</div>
      <div class="tour-card-body">
        <div class="tour-card-title">${e.title}</div>
        <div class="tour-card-sub">${e.subtitle}</div>
        <div class="tour-card-meta">${e.steps.length} chapters</div>
      </div>
      <button type="button" class="finder-btn finder-btn-primary tour-play-btn">▶ Play</button>
    `;let n=t.querySelector(`.tour-play-btn`);n.onclick=t=>{t.stopPropagation(),r(e.id)},t.onclick=()=>r(e.id),u.appendChild(t)}c.appendChild(u),s.appendChild(c),l.querySelector(`#btn-stop-tour`)?.addEventListener(`click`,()=>{e(),i()})}export{s as t};