import{B as e,V as t,z as n}from"./engine-s2-CwVYiz79.js";import{d as r}from"./feature-earth-atlas-P1QgUCwF.js";function i(i){i.innerHTML=``;let a=document.createElement(`div`);a.className=`tours-tab-wrap`;let o=document.createElement(`div`);o.className=`tours-tab-header`,o.innerHTML=`
    <span class="tours-tab-heading">Planetarium Tours</span>
    <button type="button" class="finder-toggle-pill" id="btn-stop-tour" title="Stop current tour">⏹ Stop</button>
  `,a.appendChild(o);let s=document.createElement(`div`);s.className=`tours-list`;for(let e of t){let t=document.createElement(`div`);t.className=`tour-card`,t.innerHTML=r`
      <div class="tour-card-icon">${e.icon}</div>
      <div class="tour-card-body">
        <div class="tour-card-title">${e.title}</div>
        <div class="tour-card-sub">${e.subtitle}</div>
        <div class="tour-card-meta">${e.steps.length} chapters</div>
      </div>
      <button type="button" class="finder-btn finder-btn-primary tour-play-btn">▶ Play</button>
    `;let i=t.querySelector(`.tour-play-btn`);i.onclick=t=>{t.stopPropagation(),n(e.id)},t.onclick=()=>n(e.id),s.appendChild(t)}a.appendChild(s),i.appendChild(a),o.querySelector(`#btn-stop-tour`)?.addEventListener(`click`,()=>e())}export{i as t};