import{G as e,J as t,K as n,U as r,W as i,q as a}from"./engine-s2-wEj0M8Ee.js";import{b as o}from"./feature-earth-atlas-Bz2UGcCi.js";function s(s){s.innerHTML=``;let c=document.createElement(`div`);c.className=`tours-tab-wrap`;let l=document.createElement(`div`);l.className=`tours-tab-header`,l.innerHTML=`
    <span class="tours-tab-heading">Planetarium Tours</span>
    <button type="button" class="finder-toggle-pill" id="btn-stop-tour" title="Stop current tour">⏹ Stop</button>
  `,c.appendChild(l);let u=document.createElement(`div`);u.className=`tours-list`;let d=document.createElement(`div`);d.className=`tour-card tour-card-featured`,d.dataset.storyId=`orbit-to-alps`,d.innerHTML=o`
    <div class="tour-card-icon">🏔️</div>
    <div class="tour-card-body">
      <div class="tour-card-title">ALICE · From Orbit to the Alps</div>
      <div class="tour-card-sub">Continuous Space → Atmosphere → Alpine Valley → Lake Hover → Orbit</div>
      <div class="tour-card-meta">${n.length} continuous stages · Instant pilot takeover</div>
    </div>
    <button type="button" class="finder-btn finder-btn-primary tour-play-btn">▶ Fly</button>
  `;let f=d.querySelector(`.tour-play-btn`);f.onclick=e=>{e.stopPropagation(),a()},d.onclick=()=>a(),u.appendChild(d);for(let t of e){let e=document.createElement(`div`);e.className=`tour-card`,e.innerHTML=o`
      <div class="tour-card-icon">${t.icon}</div>
      <div class="tour-card-body">
        <div class="tour-card-title">${t.title}</div>
        <div class="tour-card-sub">${t.subtitle}</div>
        <div class="tour-card-meta">${t.steps.length} chapters</div>
      </div>
      <button type="button" class="finder-btn finder-btn-primary tour-play-btn">▶ Play</button>
    `;let n=e.querySelector(`.tour-play-btn`);n.onclick=e=>{e.stopPropagation(),r(t.id)},e.onclick=()=>r(t.id),u.appendChild(e)}c.appendChild(u),s.appendChild(c),l.querySelector(`#btn-stop-tour`)?.addEventListener(`click`,()=>{i(),t()})}export{s as t};