import{I as e,L as t,R as n}from"./engine-s2-6qWmhKhy.js";import{d as r}from"./feature-earth-atlas-CYlgyb4q.js";function i(i){i.innerHTML=``;let a=document.createElement(`div`);a.className=`tours-tab-wrap`;let o=document.createElement(`div`);o.className=`tours-tab-header`,o.innerHTML=`
    <span class="tours-tab-heading">Planetarium Tours</span>
    <button type="button" class="finder-toggle-pill" id="btn-stop-tour" title="Stop current tour">⏹ Stop</button>
  `,a.appendChild(o);let s=document.createElement(`div`);s.className=`tours-list`;for(let t of n){let n=document.createElement(`div`);n.className=`tour-card`,n.innerHTML=r`
      <div class="tour-card-icon">${t.icon}</div>
      <div class="tour-card-body">
        <div class="tour-card-title">${t.title}</div>
        <div class="tour-card-sub">${t.subtitle}</div>
        <div class="tour-card-meta">${t.steps.length} chapters</div>
      </div>
      <button type="button" class="finder-btn finder-btn-primary tour-play-btn">▶ Play</button>
    `;let i=n.querySelector(`.tour-play-btn`);i.onclick=n=>{n.stopPropagation(),e(t.id)},n.onclick=()=>e(t.id),s.appendChild(n)}a.appendChild(s),i.appendChild(a),o.querySelector(`#btn-stop-tour`)?.addEventListener(`click`,()=>t())}export{i as t};