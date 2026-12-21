import{$ as e,A as t,J as n,Mn as r,Nt as i,P as a,Q as o,Sn as s,Tt as c,X as l,an as u,bn as d,ct as f,d as p,dt as m,et as h,f as g,fn as _,ft as v,gn as y,h as b,in as x,jn as S,kt as C,l as w,nn as T,p as E,s as D,tt as ee,u as O,un as te,vt as k,w as A,yn as ne,zt as re}from"./vendor-three-core-BTzO6H3i.js";import{Ft as ie,Kt as ae,Nt as oe,Rt as se,Ut as ce,Wt as j,Yt as le,a as M,gt as N,ht as P,i as ue,ot as de,rn as F,u as et,x as tt,zt as I}from"./engine-s2-Dz8IIEFz.js";import{a as nt,c as rt,s as L}from"./vendor-three-addons-tZGXO-ci.js";var it={value:F.orbitTrailLength};function at(e){let t=new nt({color:e.color,linewidth:e.linewidth||3,dashed:!0,transparent:!0,depthWrite:!1,depthTest:!0,worldUnits:!1,resolution:e.resolution||new S(window.innerWidth,window.innerHeight),opacity:e.opacity??.8});return t.transparent=!0,t.depthWrite=!1,t.dashSize=1e10,t.gapSize=0,t.uniforms.uTotalLength={value:1},t.uniforms.uCenterDistance={value:.5},t.uniforms.uTrailLength={value:.5},t.uniforms.uTrailFraction=it,t.uniforms.uMode={value:0},t.uniforms.uDistanceOffset={value:0},t.onBeforeCompile=e=>{e.uniforms.uTotalLength=t.uniforms.uTotalLength,e.uniforms.uCenterDistance=t.uniforms.uCenterDistance,e.uniforms.uTrailLength=t.uniforms.uTrailLength,e.uniforms.uTrailFraction=it,e.uniforms.uMode=t.uniforms.uMode,e.uniforms.uDistanceOffset=t.uniforms.uDistanceOffset,t.userData.shader=e,e.vertexShader=`
      uniform float uTotalLength;
      uniform float uCenterDistance;
      uniform float uTrailLength;
      uniform float uTrailFraction;
      uniform float uMode;
      uniform float uDistanceOffset; // Declare new uniform
      ${e.vertexShader}
    `,e.fragmentShader=`
      uniform float uTotalLength;
      uniform float uCenterDistance;
      uniform float uTrailLength;
      uniform float uTrailFraction;
      uniform float uMode;
      ${e.fragmentShader}
    `,e.vertexShader=e.vertexShader.replace(/vLineDistance\s*=\s*[^;]+;/g,`$&
 vLineDistance += uDistanceOffset;`),e.fragmentShader=e.fragmentShader.replace(`gl_FragColor = vec4( diffuseColor.rgb, alpha );`,`
      #ifdef USE_DASH
      // --- CUSTOM ORBIT LOGIC ---
      
      // Calculate signed distance from "current" position
      // negative = past, positive = future
      float dist = vLineDistance - uCenterDistance;
      
      float alphaFade = 0.0;
      float glow = 0.0;
      
      float trailFrac = clamp(uTrailFraction, 0.05, 1.0);

      if (uMode < 0.5) { 
          // --- MODE 0: LOOP (Heliocentric) ---
          
          // Wrapping logic
          if (dist > 0.0) dist -= uTotalLength;
          if (dist < -uTotalLength) dist += uTotalLength;
          
          // Debug / Safety
          if (dist > 0.0) {
              alphaFade = 0.0;
          } else if (trailFrac >= 0.995) {
              // Full 360-deg closed orbit with gentle tail dimming into glowing head
              float pastProg = 1.0 - (abs(dist) / max(uTotalLength, 0.0001));
              alphaFade = mix(0.22, 1.0, pow(clamp(pastProg, 0.0, 1.0), 0.65));
          } else {
              // Adjustable fading comet arc from 5% to 99% of orbit
              float span = max(uTotalLength * trailFrac, 0.0001);
              float pastProg = 1.0 - (abs(dist) / span);
              alphaFade = pow(max(0.0, pastProg), 0.72);
          }
          
          if (dist <= 0.0) {
              float span = max(uTotalLength * trailFrac, 0.0001);
              float decay = 10.0 / (span + 0.0001) + 0.05;
              glow = exp(-abs(dist) * decay);
          }
          
      } else {
          // --- MODE 1: SLIDING WINDOW (Geocentric) ---
          
          // Strict cut-off for future (no wrapping)
          if (dist > 0.0) {
              alphaFade = 0.0;
              glow = 0.0;
          } else {
              float pastDist = abs(dist);
              float effTrail = max(uTrailLength * trailFrac, 0.001);
              
              // Smooth fade over adjusted trail length
              float fadeMetric = 1.0 - (pastDist / effTrail);
              alphaFade = pow(clamp(fadeMetric, 0.0, 1.0), 0.75);
              
              // Proportional head glow
              float glowDecay = 40.0 / (effTrail + 1.0) + 0.02;
              glow = exp(-pastDist * glowDecay);
          }
      }
       
      glow = max(0.0, glow);

      // Apply base opacity
      alpha *= alphaFade;
      
      // Mix glow
      if (alphaFade > 0.0 || glow > 0.0) {
         diffuseColor.rgb += vec3(0.5) * glow; 
         alpha += glow * 0.5;
      }
      
      // Max alpha clamp
      alpha = min(alpha, 1.0);
      #endif
      
      // Final Output
      gl_FragColor = vec4( diffuseColor.rgb, alpha );
    `)},t}function ot(e,t,n){let r=Array.isArray(e)?e[0]:e;r&&(r.color&&typeof r.color.set==`function`?r.color.set(t):r.uniforms?.uColor?.value&&r.uniforms.uColor.value.set(t),typeof r.opacity==`number`&&(r.opacity=n),r.uniforms?.uOpacity&&(r.uniforms.uOpacity.value=n))}function st(e,t){let n=F.showZodiacs,r=F.showAsterisms;if(e){e.visible=n||r;let t=n?7842542:0xbbccee;e.children.forEach(e=>{let r=e;r.material&&ot(r.material,t,n?.45:.35)})}t&&(t.visible=r)}function ct(e,t,n){t.axisLine&&(t.axisLine.visible=e),n.forEach(t=>{t.data.axisLine&&(t.data.axisLine.visible=e),t.moons?.forEach(t=>{t.data.axisLine&&(t.data.axisLine.visible=e)})})}function lt(e){e&&(e.visible=F.showConstellations)}function ut(e,t){t.forEach(t=>{t.data.type===`dwarf`&&t.data.name!==`Tesla Roadster`&&t.data.name!==`Planet Nine`&&(t.group&&(t.group.visible=e),t.orbitLine&&(t.orbitLine.visible=e&&F.showDwarfPlanetOrbits))})}function dt(e,t){t&&(t.visible=e)}function en(e){let t=F.planetScale*500,n=1;F.capMagneticFields&&t>100&&(n=100/t),e.forEach(e=>{let t=e.mesh.getObjectByName(`MagneticField`);t&&t.scale.setScalar(n),(e.moons??[]).forEach(e=>{let t=e.mesh.getObjectByName(`MagneticField`);t&&t.scale.setScalar(n)})})}function tn(e,t,n,r){t&&(t.visible=e,n.forEach(t=>{t.mesh.children.forEach(t=>{t.type===`Group`&&t.children.length>0&&t.children[0].type===`Line`&&(t.visible=e)}),t.moons?.forEach(t=>{t.mesh.children.forEach(t=>{t.type===`Group`&&t.children.length>0&&t.children[0].type===`Line`&&(t.visible=e)})})})),r&&(e?r.show():r.hide())}function nn(e,t,n){t.forEach(t=>{(t.moons??[]).forEach(t=>{t.data.category===n&&(t.mesh.visible=e,t.data.orbitLine&&(t.data.orbitLine.visible=e&&F.showMoonOrbits))})})}function rn(e,t,n){let r=F.showPlanetColors,i=F.showDwarfPlanetColors,a=7842542;e.children.forEach(e=>{let t=e.name.replace(`_Orbit`,``),o=n.find(e=>e.data.name===t);if(o){let t=o.data.type===`dwarf`?i:r,n=t&&o.data.color||a,s=t?.9:.7,c=e;ot(c.material,n,s);let l=c.material;`uniforms`in l&&l.uniforms?.uGlowIntensity&&(l.uniforms.uGlowIntensity.value=t?.4:.2)}}),t.children.forEach(e=>{let t=e.name.replace(`_Trail`,``);if(t===`Sun`)return;let o=n.find(e=>e.data.name===t);if(o){let t=o.data.type===`dwarf`?i:r,n=t&&o.data.color||a,s=t?.9:.7,c=e;ot(c.material,n,s);let l=c.material;`uniforms`in l&&l.uniforms?.uGlowIntensity&&(l.uniforms.uGlowIntensity.value=t?.4:.2)}})}function an(e,t,n){t.forEach(e=>{e.data.orbitVisibleOverride=void 0,e.data.type===`dwarf`?e.orbitLine&&e.data.name===`Planet Nine`?e.orbitLine.visible=F.showDwarfPlanetOrbits&&F.showPlanetNine:e.orbitLine&&e.data.name!==`Tesla Roadster`&&(e.orbitLine.visible=F.showDwarfPlanetOrbits&&F.showDwarfPlanets):e.orbitLine&&(e.orbitLine.visible=F.showPlanetOrbits&&F.showPlanets),e.moons?.forEach(e=>{if(e.data.orbitLine){let t=!1;(e.data.category===`largest`&&F.showLargestMoons||e.data.category===`major`&&F.showMajorMoons||e.data.category===`small`&&F.showSmallMoons)&&(t=!0),e.data.category||(t=!0),e.data.orbitLine.visible=F.showMoonOrbits&&t}})}),n&&(n.domElement.style.display=F.showMoonOrbits?``:`none`),window.dispatchEvent(new CustomEvent(`whiterabbit:display-changed`))}function R(e){let t=e.find(e=>e.data.name===`Earth`);if(!t)return;let n=!!t.mesh.userData.s2Globe?.getStatus?.().revealed;t.data.cloudMesh&&(t.data.cloudMesh.visible=F.showPlanets&&F.earthClouds&&!n)}function on(e,t){t.forEach(t=>{if(t.data.type!==`dwarf`){if(t.mesh.visible=e,t.data.cloudMesh){let n=!!t.mesh.userData.s2Globe?.getStatus?.().revealed;t.data.cloudMesh.visible=e&&F.earthClouds&&!n}t.orbitLine&&(t.orbitLine.visible=e&&F.showPlanetOrbits),t.group?.children.forEach(n=>{n!==t.mesh&&n!==t.orbitLinesGroup&&n.type===`Mesh`&&(n.userData.isMoon||(n.visible=e))})}})}function sn(e,t){if(t){if(e===`Ecliptic`){let e=f.degToRad(23.43928);t.rotation.x=-e}else t.rotation.x=0}}function cn(e,t){if(!e)return;let n=e.children.find(e=>e.name===`SunMagneticFieldBasic`);n&&n.scale.setScalar(t);let r=e.children.find(e=>e.name===`MagneticField`);r&&r.scale.setScalar(1)}function ln(e,t){t.visible=e}function un(e,t){t&&(t.visible=e)}function dn(e,t,n){let r=F,i=[{configKey:`showSun`,label:`Sun`,icon:`☀️`,updateFn:e=>ln(e,n)},{configKey:`showPlanets`,label:`Planets`,icon:`🪐`,updateFn:e=>on(e,t)},{configKey:`showDwarfPlanets`,label:`Dwarf Planets`,icon:`🪨`,updateFn:e=>ut(e,t)},{configKey:`showLargestMoons`,label:`Largest Moons`,icon:`🌕`,updateFn:e=>nn(e,t,`largest`)},{configKey:`showMajorMoons`,label:`Major Moons`,icon:`🌖`,updateFn:e=>nn(e,t,`major`)},{configKey:`showSmallMoons`,label:`Small Moons`,icon:`🥔`,updateFn:e=>nn(e,t,`small`)}],a=document.createElement(`div`);a.className=`object-list`;let o=[];i.forEach(e=>{let t=document.createElement(`div`);t.className=`object-item`,r[e.configKey]&&t.classList.add(`active`),t.innerHTML=`
        <div class="object-icon">${e.icon}</div>
        <div class="object-label">${e.label}</div>
    `,t.addEventListener(`click`,()=>{r[e.configKey]=!r[e.configKey];let n=r[e.configKey];n?t.classList.add(`active`):t.classList.remove(`active`),e.updateFn(n)}),o.push({el:t,key:e.configKey}),a.appendChild(t)}),window.addEventListener(`whiterabbit:display-sync`,()=>{let e=r;for(let t of o)t.el.classList.toggle(`active`,!!e[t.key])}),e.appendChild(a)}function er(e,t,n,r,i){let a=F,o=[{configKey:`showConstellations`,label:`Constellations`,icon:`🌐`,updateFn:()=>lt(i)},{configKey:`showAsterisms`,label:`Asterisms`,icon:`☆`,updateFn:()=>st(t,n)},{configKey:`showZodiacs`,label:`Zodiacs`,icon:`⁂`,updateFn:()=>st(t,n)},{configKey:`showZodiacSigns`,label:`Zodiac Signs`,icon:`🦁`,updateFn:e=>un(e,r)}],s=document.createElement(`div`);s.className=`object-list`;let c=[];o.forEach(e=>{let t=document.createElement(`div`);t.className=`object-item`,a[e.configKey]&&t.classList.add(`active`),t.innerHTML=`
        <div class="object-icon">${e.icon}</div>
        <div class="object-label">${e.label}</div>
    `,t.addEventListener(`click`,()=>{a[e.configKey]=!a[e.configKey];let n=a[e.configKey];n?t.classList.add(`active`):t.classList.remove(`active`),e.updateFn(n)}),c.push({el:t,key:e.configKey}),s.appendChild(t)}),window.addEventListener(`whiterabbit:display-sync`,()=>{let e=a;for(let t of c)t.el.classList.toggle(`active`,!!e[t.key])}),e.appendChild(s)}function tr(e,t,n,r){let i=F,a=[{configKey:`showSunOrbits`,label:`Sun`,icon:`☀️`,updateFn:()=>an(t,n,null)},{configKey:`showPlanetOrbits`,label:`Planets`,icon:`🪐`,updateFn:()=>an(t,n,null),childToggle:{configKey:`showPlanetColors`,label:`Colors`,updateFn:()=>rn(t,r,n)}},{configKey:`showDwarfPlanetOrbits`,label:`Dwarf Planets`,icon:`🪨`,updateFn:()=>an(t,n,null),childToggle:{configKey:`showDwarfPlanetColors`,label:`Colors`,updateFn:()=>rn(t,r,n)}},{configKey:`showMoonOrbits`,label:`Moons`,icon:`🌕`,updateFn:()=>an(t,n,null),childToggle:{configKey:`capMoonOrbits`,label:`Cap`,updateFn:()=>{}}}],o=document.createElement(`div`);o.className=`object-list`,a.forEach(e=>{let t=document.createElement(`div`);t.className=`object-item`,i[e.configKey]&&t.classList.add(`active`);let n=document.createElement(`div`);n.style.display=`flex`,n.style.alignItems=`center`,n.style.flexGrow=`1`,n.innerHTML=`
        <div class="object-icon">${e.icon}</div>
        <div class="object-label">${e.label}</div>
    `,t.appendChild(n);let r=null;e.childToggle&&(r=document.createElement(`div`),r.className=`object-toggle`,i[e.childToggle.configKey]&&r.classList.add(`active`),r.textContent=e.childToggle.label,r.style.display=i[e.configKey]?`flex`:`none`,r.addEventListener(`click`,t=>{if(t.stopPropagation(),!e.childToggle)return;i[e.childToggle.configKey]=!i[e.childToggle.configKey];let n=i[e.childToggle.configKey];r&&(n?r.classList.add(`active`):r.classList.remove(`active`)),e.childToggle.updateFn&&e.childToggle.updateFn()}),t.appendChild(r)),n.addEventListener(`click`,()=>{i[e.configKey]=!i[e.configKey];let n=i[e.configKey];n?(t.classList.add(`active`),r&&(r.style.display=`flex`)):(t.classList.remove(`active`),r&&(r.style.display=`none`)),e.updateFn(n)}),o.appendChild(t)});let s=document.createElement(`div`);s.className=`system-row`,s.style.marginTop=`8px`,s.style.paddingTop=`8px`,s.style.borderTop=`1px solid rgba(255, 255, 255, 0.08)`;let c=document.createElement(`div`);c.className=`system-label`,c.textContent=`Trail Length`,s.appendChild(c);let l=document.createElement(`div`);l.className=`system-slider-container`;let u=document.createElement(`input`);u.type=`range`,u.className=`system-slider`,u.min=`5`,u.max=`100`,u.step=`1`,u.value=Math.round(F.orbitTrailLength*100).toString();let d=document.createElement(`span`);d.className=`system-value`;let f=e=>e>=100?`Full`:`${e}%`;d.textContent=f(Math.round(F.orbitTrailLength*100)),u.addEventListener(`input`,e=>{let t=parseInt(e.target.value,10);(function(e){let t=Math.max(.05,Math.min(1,e));F.orbitTrailLength=t,it.value=t})(t/100),d.textContent=f(t)}),l.appendChild(u),l.appendChild(d),s.appendChild(l),o.appendChild(s),e.appendChild(o)}function nr(e,t,n,r){let i=F,a=[{configKey:`showSunMagneticFieldBasic`,label:`Sun`,icon:`🔆`,updateFn:()=>{if(r){let e=r.children.find(e=>e.name===`SunMagneticFieldBasic`);e&&(e.visible=F.showSunMagneticFieldBasic)}}},{configKey:`showSunMagneticField`,label:`Solar Wind`,icon:`🌬️`,updateFn:()=>{if(r){let e=r.children.find(e=>e.name===`MagneticField`);e&&(e.visible=F.showSunMagneticField)}},childToggle:{configKey:`showSunMagneticFieldBasic`,label:`Basic`,updateFn:()=>{if(r){let e=r.children.find(e=>e.name===`SunMagneticFieldBasic`);e&&(e.visible=i.showSunMagneticFieldBasic)}}}},{configKey:`showMagneticFields`,label:`Planets, Moons`,icon:`🧲`,updateFn:()=>tn(F.showMagneticFields,t,n,null),childToggle:{configKey:`capMagneticFields`,label:`Cap`,updateFn:()=>en(n)}}],o=document.createElement(`div`);o.className=`object-list`,a.forEach(e=>{let t=document.createElement(`div`);t.className=`object-item`,i[e.configKey]&&t.classList.add(`active`);let n=document.createElement(`div`);n.style.display=`flex`,n.style.alignItems=`center`,n.style.flexGrow=`1`,n.innerHTML=`
        <div class="object-icon">${e.icon}</div>
        <div class="object-label">${e.label}</div>
    `,t.appendChild(n);let r=null;e.childToggle&&(r=document.createElement(`div`),r.className=`object-toggle`,i[e.childToggle.configKey]&&r.classList.add(`active`),r.textContent=e.childToggle.label,r.style.display=i[e.configKey]?`flex`:`none`,r.addEventListener(`click`,t=>{if(t.stopPropagation(),!e.childToggle)return;i[e.childToggle.configKey]=!i[e.childToggle.configKey];let n=i[e.childToggle.configKey];r&&(n?r.classList.add(`active`):r.classList.remove(`active`)),e.childToggle.updateFn&&e.childToggle.updateFn()}),t.appendChild(r)),n.addEventListener(`click`,()=>{i[e.configKey]=!i[e.configKey];let n=i[e.configKey];n?(t.classList.add(`active`),r&&(r.style.display=`flex`)):(t.classList.remove(`active`),r&&(r.style.display=`none`)),e.updateFn(n)}),o.appendChild(t)}),e.appendChild(o)}function rr(e,t,n,r){let i=F,a=(e,t)=>{window.dispatchEvent(new CustomEvent(`whiterabbit:layer-toggle`,{detail:{key:e,visible:t}}))},o=[{configKey:`showAxes`,label:`Axes`,icon:`📏`,updateFn:e=>ct(e,t,n)},{configKey:`showHabitableZone`,label:`Habitable Zone`,icon:`🟢`,updateFn:e=>dt(e,r)},{configKey:`showPlanetNine`,label:`Planet Nine (Hyp.)`,icon:`🔵`,updateFn:e=>function(e,t){let n=t.find(e=>e.data.name===`Planet Nine`);n&&(n.group&&(n.group.visible=e),n.orbitLine&&(n.orbitLine.visible=e&&F.showDwarfPlanetOrbits))}(e,n)},{configKey:`showHeliosphere`,label:`Heliosphere (~120 AU)`,icon:`🛡️`,updateFn:e=>a(`showHeliosphere`,e)},{configKey:`showOortCloud`,label:`Oort Cloud`,icon:`❄️`,updateFn:e=>a(`showOortCloud`,e)},{configKey:`showEarthDebris`,label:`LEO Space Debris`,icon:`🛰️`,updateFn:e=>a(`showEarthDebris`,e)},{configKey:`showNomenclature`,label:`Surface Labels (IAU)`,icon:`🏷️`,updateFn:()=>se()},{configKey:`showSpacecraftFleets`,label:`Spacecraft & DSN`,icon:`🛰️`,updateFn:e=>a(`showSpacecraftFleets`,e)},{configKey:`showEarthConstellations`,label:`Earth Satellites`,icon:`📡`,updateFn:e=>a(`showEarthConstellations`,e)},{configKey:`showSpacecraftTrails`,label:`Satellite Trails`,icon:`🌠`,updateFn:()=>{}},{configKey:`showSmallBodies`,label:`Asteroids & Comets`,icon:`☄️`,updateFn:e=>a(`showSmallBodies`,e)},{configKey:`showExoplanets`,label:`Exoplanets (404)`,icon:`🪐`,updateFn:e=>a(`showExoplanets`,e)},{configKey:`showExtragalactic`,label:`Galaxies & Superclusters`,icon:`🌌`,updateFn:()=>{}},{configKey:`showExtragalacticLabels`,label:`Galaxy Labels`,icon:`🏷️`,updateFn:()=>{}}],s=document.createElement(`div`);s.className=`object-list`;let c=[];o.forEach(e=>{let t=document.createElement(`div`);t.className=`object-item`,i[e.configKey]&&t.classList.add(`active`),t.innerHTML=`
        <div class="object-icon">${e.icon}</div>
        <div class="object-label">${e.label}</div>
    `,t.addEventListener(`click`,()=>{i[e.configKey]=!i[e.configKey];let n=i[e.configKey];n?t.classList.add(`active`):t.classList.remove(`active`),e.updateFn(n)}),c.push({el:t,key:e.configKey}),s.appendChild(t)}),window.addEventListener(`whiterabbit:display-sync`,()=>{let e=i;for(let t of c)t.el.classList.toggle(`active`,!!e[t.key])});let l=document.createElement(`div`);l.className=`object-item`,l.innerHTML=`<div class="object-icon">🛸</div><div class="object-label">ALICE Cockpit (K)</div>`,l.onclick=()=>window.dispatchEvent(new CustomEvent(`whiterabbit:toggle-cockpit`)),s.appendChild(l);let u=document.createElement(`div`);u.className=`object-item`,u.innerHTML=`<div class="object-icon">🔦</div><div class="object-label">Ship Headlamp (L)</div>`,u.onclick=()=>window.dispatchEvent(new CustomEvent(`whiterabbit:toggle-headlamp`)),s.appendChild(u),window.addEventListener(`whiterabbit:cockpit-changed`,e=>{let t=e.detail;t&&(l.classList.toggle(`active`,!!t.active),u.classList.toggle(`active`,!!t.headlamp))}),e.appendChild(s)}var ir=`whiterabbit:display-changed`;function z(){window.dispatchEvent(new CustomEvent(ir))}function ar(e,t){let n=F,r=[{configKey:`earthClouds`,label:`Clouds`,icon:`☁️`,updateFn:()=>R(t),childToggle:{configKey:`earthCloudShadows`,label:`Shadows`,updateFn:()=>R(t)}},{configKey:`earthLiveClouds`,label:`Live Weather`,icon:`🛰️`,updateFn:e=>{e&&!F.earthClouds&&(F.earthClouds=!0),R(t)}},{configKey:`earthSeasons`,label:`Seasons`,icon:`🍂`,updateFn:()=>R(t)},{configKey:`earthNightLights`,label:`Night Lights`,icon:`✨`,updateFn:()=>R(t)},{configKey:`earthAtmosphere`,label:`Atmosphere`,icon:`🔵`,updateFn:()=>R(t)},{configKey:`earthBorders`,label:`Nations & Borders`,icon:`🗺️`,updateFn:()=>{}},{configKey:`earthSubNations`,label:`States & Cities`,icon:`🏛️`,updateFn:()=>{}},{configKey:`earthDistricts`,label:`Districts & Towns`,icon:`🏘️`,updateFn:()=>{}},{configKey:`earthCapitalFlags`,label:`Capital Flags`,icon:`🚩`,updateFn:()=>{F.earthCapitalFlags&&!F.earthBorders&&(F.earthBorders=!0)}},{configKey:`earthCutaway`,label:`Interior Cutaway (1/8)`,icon:`🌋`,updateFn:()=>R(t)}],i=document.createElement(`div`);i.className=`object-list`;let a=[];r.forEach(e=>{let t=document.createElement(`div`);t.className=`object-item`;let r=document.createElement(`div`);r.style.display=`flex`,r.style.alignItems=`center`,r.style.flexGrow=`1`,r.innerHTML=`
        <div class="object-icon">${e.icon}</div>
        <div class="object-label">${e.label}</div>
    `,t.appendChild(r);let o=null;e.childToggle&&(o=document.createElement(`div`),o.className=`object-toggle`,o.textContent=e.childToggle.label,o.addEventListener(`click`,t=>{t.stopPropagation(),e.childToggle&&(n[e.childToggle.configKey]=!n[e.childToggle.configKey],e.childToggle.updateFn?.(),z())}),t.appendChild(o));let s=()=>{let r=!!n[e.configKey];t.classList.toggle(`active`,r),o&&e.childToggle&&(o.style.display=r?`flex`:`none`,o.classList.toggle(`active`,!!n[e.childToggle.configKey]))};s(),a.push(s),r.addEventListener(`click`,()=>{n[e.configKey]=!n[e.configKey],e.updateFn(!!n[e.configKey]),z()}),i.appendChild(t)});let o=document.createElement(`div`);o.className=`object-item`;let s=document.createElement(`div`);s.style.display=`flex`,s.style.alignItems=`center`,s.style.flexGrow=`1`;let c=document.createElement(`div`);c.className=`object-icon`;let l=document.createElement(`div`);l.className=`object-label`,l.textContent=`Eclipse Shadow`,s.appendChild(c),s.appendChild(l);let u=document.createElement(`div`);u.className=`object-toggle`,u.style.display=`flex`,o.appendChild(s),o.appendChild(u);let d=()=>{let e=F.eclipseShadowMode;o.classList.toggle(`active`,e!==`off`),u.classList.toggle(`active`,e===`highlight`),e===`highlight`?(c.textContent=`🎯`,u.textContent=`Highlight`):e===`off`?(c.textContent=`☀️`,u.textContent=`Off`):(c.textContent=`🌑`,u.textContent=`Realistic`)};d(),a.push(d),o.addEventListener(`click`,()=>{let e=[`realistic`,`highlight`,`off`];F.eclipseShadowMode=e[(e.indexOf(F.eclipseShadowMode)+1)%e.length],z()}),i.appendChild(o),e.appendChild(i),window.addEventListener(ir,()=>{a.forEach(e=>{e()})})}var or=6371,sr=398600.4418,B=Math.PI/180;function cr(e,t,n,r){try{let i=parseInt(t.slice(18,20).trim(),10),a=parseFloat(t.slice(20,32).trim()),o=i>=57?1900+i:2e3+i,s=Date.UTC(o,0,1,0,0,0)+(a-1)*86400*1e3,c=parseFloat(n.slice(8,16).trim()),l=parseFloat(n.slice(17,25).trim()),u=parseFloat(`0.${n.slice(26,33).trim()}`),d=parseFloat(n.slice(34,42).trim()),f=parseFloat(n.slice(43,51).trim()),p=parseFloat(n.slice(52,63).trim());if(!Number.isFinite(p)||p<=0)return null;let m=p*2*Math.PI/86400,h=Math.cbrt(sr/(m*m));return{name:e.trim(),group:r,epochMs:s,incRad:c*B,raanRad:l*B,ecc:u,argpRad:d*B,maRad:f*B,meanMotionRadPerSec:m,semiMajorAxisKm:h}}catch{return null}}function lr(e,t,n){let r=(t-e.epochMs)*.001,i=e.maRad+e.meanMotionRadPerSec*r;i=(i%(2*Math.PI)+2*Math.PI)%(2*Math.PI);let a=e.ecc>.8?Math.PI*.5:i+e.ecc*Math.sin(i);for(let t=0;t<8;t++){let t=(a-e.ecc*Math.sin(a)-i)/Math.max(1-e.ecc*Math.cos(a),1e-6);if(a-=t,Math.abs(t)<1e-11)break}let o=e.semiMajorAxisKm/or,s=o*(Math.cos(a)-e.ecc),c=o*Math.sqrt(Math.max(0,1-e.ecc*e.ecc))*Math.sin(a),l=Math.cos(e.raanRad),u=Math.sin(e.raanRad),d=Math.cos(e.argpRad),f=Math.sin(e.argpRad),p=Math.cos(e.incRad),m=Math.sin(e.incRad),h=(l*d-u*f*p)*s+(-l*f-u*d*p)*c,g=(u*d+l*f*p)*s+(-u*f+l*d*p)*c,_=f*m*s+d*m*c;n.set(h,_,-g)}var ur={gps:[.28,.92,.56],galileo:[.35,.72,1],glonass:[1,.62,.3],geo:[1,.86,.36],stations:[.75,.98,1]},dr=14,ei=class{group;earthMesh;earthBaseRadius;loaded=!1;loading=!1;sats=[];points=null;trailSegments=null;geoRing=null;debrisPoints=null;debrisTimeUniform=null;lastSatsDateMs=NaN;lastSatsShowTrails=!1;tmpPos=new r;tmpPrev=new r;constructor(e,t,n){this.earthMesh=t,this.earthBaseRadius=n,this.group=new a,this.group.name=`EarthConstellationsGroup`,this.group.visible=F.showEarthConstellations||F.showEarthDebris,e.add(this.group)}setVisible(e){F.showEarthConstellations=e,this.syncVisibility()}setDebrisVisible(e){F.showEarthDebris=e,e&&!this.debrisPoints&&this.buildDebrisBelt(),this.syncVisibility()}syncVisibility(){let e=F.showEarthConstellations,t=F.showEarthDebris;this.group.visible=e||t,this.points&&(this.points.visible=e),this.geoRing&&(this.geoRing.visible=e),this.trailSegments&&(this.trailSegments.visible=e&&F.showSpacecraftTrails),this.debrisPoints&&(this.debrisPoints.visible=t),e&&!this.loaded&&!this.loading&&this.load()}buildDebrisBelt(){let e=2400,t=new Float32Array(e*3),n=new Float32Array(e*4),r=new Float32Array(e),i=new Float32Array(e*3),a=new Float32Array(e),o=133791,s=()=>(o=Math.imul(o,1664525)+0x3c6ef35f>>>0)/4294967296;for(let t=0;t<e;t++){let e=s(),o,c,l,u,d;e<.62?(o=450+s()**.75*750,c=e<.36?96+(s()-.5)*8:51+(s()-.5)*32,l=1,u=.42+s()*.25,d=.28+s()*.18):e<.84?(o=1200+s()*19e3,c=20+s()*65,l=1,u=.68,d=.35):(o=35750+s()*650,c=(s()-.5)*14,l=1,u=.85,d=.45);let f=(or+o)/or,p=or+o,m=Math.sqrt(sr/(p*p*p));n[t*4]=f,n[t*4+1]=c*B,n[t*4+2]=s()*Math.PI*2,n[t*4+3]=s()*Math.PI*2,r[t]=m,i[t*3]=l,i[t*3+1]=u,i[t*3+2]=d,a[t]=o<1200?2.6+s()*1.4:2.1+s()*1}let c=new O;c.setAttribute(`position`,new w(t,3)),c.setAttribute(`aOrb1`,new w(n,4)),c.setAttribute(`aOmega`,new w(r,1)),c.setAttribute(`color`,new w(i,3)),c.setAttribute(`aSize`,new w(a,1));let l={value:0},u=-23.439*B,d=new _({uniforms:{uTimeSec:l,uCosO:{value:Math.cos(u)},uSinO:{value:Math.sin(u)}},vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        attribute vec4 aOrb1;   // (rEarth, inc, raan, u0)
        attribute float aOmega; // rad/s
        attribute vec3 color;
        attribute float aSize;
        uniform float uTimeSec;
        uniform float uCosO;
        uniform float uSinO;
        varying vec3 vColor;
        void main() {
          vColor = color;
          float r = aOrb1.x;
          float inc = aOrb1.y;
          float raan = aOrb1.z;
          float u = mod(aOrb1.w + aOmega * uTimeSec, 6.28318530718);
          float cosU = cos(u);
          float sinU = sin(u);
          float cosR = cos(raan);
          float sinR = sin(raan);
          float cosI = cos(inc);
          float sinI = sin(inc);
          float xe = r * (cosR * cosU - sinR * sinU * cosI);
          float ye = r * (sinR * cosU + cosR * sinU * cosI);
          float ze = r * (sinU * sinI);
          // Equatorial -> Ecliptic Y-up + Earth 23.44 deg axial obliquity
          vec3 pos = vec3(xe * uCosO - ze * uSinO, xe * uSinO + ze * uCosO, -ye);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = aSize;
          #include <logdepthbuf_vertex>
        }
      `,fragmentShader:`
        #include <common>
        #include <logdepthbuf_pars_fragment>
        varying vec3 vColor;
        void main() {
          #include <logdepthbuf_fragment>
          vec2 p = gl_PointCoord - vec2(0.5);
          float r = length(p) * 2.0;
          if (r > 1.0) discard;
          float a = exp(-r * r * 5.0) * 0.72;
          gl_FragColor = vec4(vColor, a);
        }
      `,transparent:!0,depthWrite:!1,blending:2});this.debrisTimeUniform=l,this.debrisPoints=new C(c,d),this.debrisPoints.frustumCulled=!1,this.debrisPoints.visible=F.showEarthDebris,this.group.add(this.debrisPoints)}async load(){if(!(this.loaded||this.loading)){this.loading=!0;try{let e=await fetch(`/assets/data/earth_constellations.json`);if(!e.ok)throw Error(`HTTP ${e.status}`);let t=await e.json(),n=[];for(let[e,r]of Object.entries(t.groups??{}))for(let t of r){let r=cr(t.name,t.line1,t.line2,e);r&&n.push(r)}this.sats=n,this.buildVisuals(),this.loaded=!0,this.update(F.date)}catch(e){console.warn(`[EarthConstellations] Failed to load:`,e)}finally{this.loading=!1}}}buildVisuals(){let t=this.sats.length,n=new Float32Array(t*3),i=new Float32Array(t*3),a=new Float32Array(t);for(let e=0;e<t;e++){let t=this.sats[e].group,n=ur[t]??[.8,.9,1];i[e*3]=n[0],i[e*3+1]=n[1],i[e*3+2]=n[2],a[e]=t===`stations`?7.5:t===`geo`?5.2:6}let s=new O;s.setAttribute(`position`,new w(n,3)),s.setAttribute(`color`,new w(i,3)),s.setAttribute(`aSize`,new w(a,1));let c=new _({vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        attribute vec3 color;
        attribute float aSize;
        varying vec3 vColor;
        void main() {
          vColor = color;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = aSize;
          #include <logdepthbuf_vertex>
        }
      `,fragmentShader:`
        #include <common>
        #include <logdepthbuf_pars_fragment>
        varying vec3 vColor;
        void main() {
          #include <logdepthbuf_fragment>
          vec2 p = gl_PointCoord - vec2(0.5);
          float r = length(p) * 2.0;
          if (r > 1.0) discard;
          float core = exp(-r * r * 10.0);
          float halo = exp(-r * 3.0) * 0.45;
          vec3 col = mix(vColor, vec3(1.0), core * 0.75);
          float alpha = clamp(core + halo, 0.0, 1.0);
          gl_FragColor = vec4(col, alpha * 0.92);
        }
      `,transparent:!0,depthWrite:!1,blending:2});this.points=new C(s,c),this.points.frustumCulled=!1,this.group.add(this.points);let u=new Float32Array(t*28*3),d=new Float32Array(t*28*3),f=new Float32Array(t*28);for(let e=0;e<t;e++){let t=ur[this.sats[e].group]??[.8,.9,1],n=e*28;for(let e=0;e<dr;e++){let r=(1-e/dr)**1.7,i=(1-(e+1)/dr)**1.7,a=n+e*2,o=a+1;f[a]=r,f[o]=i,d[a*3]=t[0],d[a*3+1]=t[1],d[a*3+2]=t[2],d[o*3]=t[0],d[o*3+1]=t[1],d[o*3+2]=t[2]}}let p=new O;p.setAttribute(`position`,new w(u,3)),p.setAttribute(`color`,new w(d,3)),p.setAttribute(`aAlpha`,new w(f,1));let m=new _({vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        attribute vec3 color;
        attribute float aAlpha;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vColor = color;
          vAlpha = aAlpha;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          #include <logdepthbuf_vertex>
        }
      `,fragmentShader:`
        #include <common>
        #include <logdepthbuf_pars_fragment>
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          #include <logdepthbuf_fragment>
          vec3 col = mix(vColor, vec3(1.0), pow(vAlpha, 3.5) * 0.55);
          gl_FragColor = vec4(col, vAlpha * 0.56);
        }
      `,transparent:!0,depthWrite:!1,blending:2});this.trailSegments=new e(p,m),this.trailSegments.frustumCulled=!1,this.trailSegments.visible=F.showSpacecraftTrails,this.group.add(this.trailSegments);let h=[],g=42164/or;for(let e=0;e<128;e++){let t=e/128*Math.PI*2;h.push(new r(Math.cos(t)*g,0,Math.sin(t)*g))}let v=new O().setFromPoints(h),y=new l({color:0xffd260,transparent:!0,opacity:.16,depthWrite:!1});this.geoRing=new o(v,y),this.geoRing.rotation.z=-23.439*B,this.group.add(this.geoRing)}update(e){if(!F.showEarthConstellations&&!F.showEarthDebris){this.group.visible=!1;return}this.group.visible=!0,F.showEarthDebris&&!this.debrisPoints&&this.buildDebrisBelt(),this.debrisPoints&&(this.debrisPoints.visible=F.showEarthDebris),this.group.position.copy(this.earthMesh.position);let t=this.earthBaseRadius*F.planetScale;this.group.scale.setScalar(t);let n=-23.439*B,r=Math.cos(n),i=Math.sin(n),a=e.getTime();if(F.showEarthDebris&&this.debrisTimeUniform&&(this.debrisTimeUniform.value=(a-946728e6)*.001),!F.showEarthConstellations){this.points&&(this.points.visible=!1),this.geoRing&&(this.geoRing.visible=!1),this.trailSegments&&(this.trailSegments.visible=!1);return}if(!this.loaded){this.loading||this.load();return}if(!this.points)return;this.points.visible=!0,this.geoRing&&(this.geoRing.visible=!0);let o=F.showSpacecraftTrails&&!!this.trailSegments;if(this.trailSegments&&(this.trailSegments.visible=o),a===this.lastSatsDateMs&&o===this.lastSatsShowTrails)return;this.lastSatsDateMs=a,this.lastSatsShowTrails=o;let s=this.points.geometry.getAttribute(`position`),c=s.array,l=o&&this.trailSegments?this.trailSegments.geometry.getAttribute(`position`).array:null;for(let e=0;e<this.sats.length;e++){let t=this.sats[e];lr(t,a,this.tmpPos);let n=this.tmpPos.x*r-this.tmpPos.y*i,o=this.tmpPos.x*i+this.tmpPos.y*r,s=this.tmpPos.z;if(c[e*3]=n,c[e*3+1]=o,c[e*3+2]=s,l){let c=2*Math.PI/t.meanMotionRadPerSec*1e3*(t.group===`geo`?.032:t.group===`stations`?.11:.062);this.tmpPrev.set(n,o,s);let u=e*28;for(let e=1;e<=dr;e++){lr(t,a-e/dr*c,this.tmpPos);let n=this.tmpPos.x*r-this.tmpPos.y*i,o=this.tmpPos.x*i+this.tmpPos.y*r,s=this.tmpPos.z,d=(u+(e-1)*2)*3;l[d]=this.tmpPrev.x,l[d+1]=this.tmpPrev.y,l[d+2]=this.tmpPrev.z,l[d+3]=n,l[d+4]=o,l[d+5]=s,this.tmpPrev.set(n,o,s)}}}s.needsUpdate=!0,o&&this.trailSegments&&(this.trailSegments.geometry.getAttribute(`position`).needsUpdate=!0)}},ti=new r(0,1,0),V=50/149597870.7,ni=Math.PI/180,ri={Earth:6371,Moon:1737.4,Mars:3389.5,Mercury:2439.7,Venus:6051.8,Jupiter:69911,Ceres:469.7},ii={iss:{file:`iss.glb`,name:`International Space Station (ISS)`,summary:`Crewed modular research laboratory orbiting Earth at ~420 km altitude (real NORAD TLE).`,cat:`station`,sizeM:109},hubble:{file:`hubble.glb`,name:`Hubble Space Telescope`,summary:`2.4 m optical/UV space observatory in 535 km Low Earth Orbit since 1990 (real NORAD TLE).`,cat:`telescope`,sizeM:13.2},tiangong:{file:`iss.glb`,name:`Tiangong Space Station (CSS)`,summary:`Chinese modular space station orbiting Earth at ~390 km altitude (real NORAD TLE).`,cat:`station`,sizeM:55},chandra:{file:`chandra.glb`,name:`Chandra X-ray Observatory`,summary:`High-energy X-ray telescope in a highly elliptical 64-hour Earth orbit (real NORAD TLE).`,cat:`telescope`,sizeM:13.8},jwst:{file:`jwst.glb`,name:`James Webb Space Telescope (JWST)`,summary:`6.5 m infrared observatory orbiting the Sun-Earth L2 point 1.5 million km beyond Earth.`,cat:`telescope`,sizeM:21.2},soho:{file:`soho.glb`,name:`SOHO Solar Observatory`,summary:`ESA/NASA solar telescope stationed in a halo orbit around the Sun-Earth L1 point.`,cat:`telescope`,sizeM:4.3},dscovr:{file:`dscovr.glb`,name:`DSCOVR (Deep Space Climate Observatory)`,summary:`Space weather & Earth EPIC full-disc observatory orbiting Sun-Earth L1.`,cat:`telescope`,sizeM:2.3},tess:{file:`tess.glb`,name:`TESS Exoplanet Hunter`,summary:`Transiting Exoplanet Survey Satellite in a 2:1 lunar-resonant Earth orbit.`,cat:`telescope`,sizeM:3.7},messenger:{file:`messenger.glb`,name:`MESSENGER (Mercury Orbiter)`,summary:`First spacecraft to orbit Mercury (2011–2015), mapping its entire surface & magnetic field.`,cat:`orbiter`,sizeM:3},magellan:{file:`magellan.glb`,name:`Magellan (Venus Radar Mapper)`,summary:`NASA SAR radar orbiter that mapped 98% of Venus through its thick sulfuric-acid clouds.`,cat:`orbiter`,sizeM:6.4}},H=null,ai=null;function oi(){if(ai)return ai;if(typeof document>`u`)return null;let e=document.createElement(`canvas`);e.width=64,e.height=64;let t=e.getContext(`2d`);if(!t)return null;let n=t.createRadialGradient(32,32,0,32,32,32);return n.addColorStop(0,`rgba(255, 255, 255, 1.0)`),n.addColorStop(.16,`rgba(255, 255, 255, 0.92)`),n.addColorStop(.36,`rgba(210, 240, 255, 0.42)`),n.addColorStop(.68,`rgba(150, 215, 255, 0.10)`),n.addColorStop(1,`rgba(120, 200, 255, 0.0)`),t.fillStyle=n,t.fillRect(0,0,64,64),ai=new p(e),ai.needsUpdate=!0,ai}var si=96;function ci(e,t){let n=Math.PI*2,r=e%n;r>Math.PI?r-=n:r<-Math.PI&&(r+=n);let i=t>.8?Math.sign(r||1)*Math.PI*.5:r+t*Math.sin(r);for(let e=0;e<8;e++){let e=i-t*Math.sin(i)-r,n=1-t*Math.cos(i),a=e/Math.max(n,1e-6);if(i-=a,Math.abs(a)<1e-11)break}return i}function li(e){let t=new Float32Array(291),r=new Float32Array(97);for(let e=0;e<=si;e++){let t=1-e/si;r[e]=t**1.75}let i=new O;i.setAttribute(`position`,new w(t,3)),i.setAttribute(`aAlpha`,new w(r,1));let a=new _({uniforms:{uColor:{value:new b(e)},uOpacity:{value:.78}},vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      attribute float aAlpha;
      varying float vAlpha;
      void main() {
        vAlpha = aAlpha;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        #include <logdepthbuf_vertex>
      }
    `,fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vAlpha;
      void main() {
        #include <logdepthbuf_fragment>
        // Bright sunlit head boost matching Solar System OrbitLineMaterial
        vec3 col = mix(uColor, vec3(1.0), pow(vAlpha, 4.0) * 0.65);
        gl_FragColor = vec4(col, vAlpha * uOpacity);
      }
    `,transparent:!0,depthWrite:!1,blending:2}),o=new n(i,a);return o.frustumCulled=!1,o.visible=!1,o}function ui(){return H?.getEntries()??[]}function di(){return H?.getVisibleEntries()??[]}function ea(e,t,n){H?.focusEntry(e,t,n)}function ta(e,t,n=new r){return H?.getEntryWorldPosition(e,t,n)??null}var na=new Set([`earth`,`moon`,`mars`,`mercury`,`venus`,`ceres`]),ra=new Map;function ia(e){let t=e.trim().toLowerCase();return na.has(t)?!0:H?H.getEntries().some(e=>e.parentBody.toLowerCase()===t):!1}function U(e){let t=e.trim().toLowerCase(),n=ra.get(t);return n===void 0?F.showSpacecraftFleets:n}function aa(e,t){let n=e.trim().toLowerCase();ra.set(n,t),H&&H.refreshGroupVisibility(),window.dispatchEvent(new CustomEvent(`whiterabbit:display-sync`))}function oa(){let e=[];for(let t of na)U(t)&&e.push(t);return e.sort()}var sa=class{group;planets;sun;entries=[];bodyLookup=new Map;gltfLoader;loaded=!1;loading=!1;highlightedSurfaceId=null;tmpVec=new r;tmpVec2=new r;tmpLocalParent=new r;tmpQuat=new i;tmpInvGroupQuat=new i;tmpTrailPt=new r;constructor(e,t,n){this.planets=t,this.sun=n,H=this,et(()=>this.getClickTargets()),this.group=new a,this.group.name=`SpacecraftFleetsGroup`,this.group.visible=F.showSpacecraftFleets,e.add(this.group),this.gltfLoader=new L;let r=new rt;r.setDecoderPath(`/draco/`),this.gltfLoader.setDRACOLoader(r),this.rebuildBodyLookup(),this.loadCatalogs()}rebuildBodyLookup(){this.bodyLookup.clear();for(let e of this.planets){this.bodyLookup.set(e.data.name,{mesh:e.mesh,radius:e.data.radius||1,data:e.data,type:`planet`});for(let t of e.moons??[])this.bodyLookup.set(t.data.name,{mesh:t.mesh,radius:t.data.radius||.27,data:t.data,type:`moon`})}}ensureParentVisible(e){if(e.type===`moon`){e.mesh.visible=!0,e.mesh.parent&&(e.mesh.parent.visible=!0);let t=e.data.category;t===`major`?F.showMajorMoons=!0:t===`small`?F.showSmallMoons=!0:F.showLargestMoons=!0}else e.data.type===`dwarf`&&(e.mesh.visible=!0,F.showDwarfPlanets=!0)}getEntryWorldPosition(e,t,n=new r){let i=this.bodyLookup.get(e.parentBody);return i?(this.ensureParentVisible(i),U(e.parentBody)||aa(e.parentBody,!0),this.group.visible||this.refreshGroupVisibility(),this.update(F.date,t,e.id),e.mesh.updateWorldMatrix(!0,!1),e.mesh.getWorldPosition(n),n):null}getEntries(){return this.entries}getVisibleEntries(){return!this.group.visible||!this.loaded?[]:this.entries.filter(e=>e.mesh.visible)}getClickTargets(){if(!this.group.visible||!this.loaded)return[];let e=[];for(let t of this.entries)t.mesh.visible&&e.push({mesh:t.mesh,data:{name:t.name,radius:Math.max(t.mesh.scale.x*1.4,2e-7)/Math.max(F.planetScale,1e-6),requiresRealScale:t.requiresRealScale,isExoplanet:!0},type:`planet`});return e}refreshGroupVisibility(){let e=Array.from(ra.values()).some(Boolean);this.group.visible=F.showSpacecraftFleets||e}setVisible(e){F.showSpacecraftFleets=e,ra.clear(),this.group.visible=e,window.dispatchEvent(new CustomEvent(`whiterabbit:display-sync`))}async loadCatalogs(){if(!(this.loaded||this.loading)){this.loading=!0;try{let[e,t]=await Promise.all([fetch(`/assets/spacecraft_ephemeris.json`),fetch(`/assets/data/orbital_fleets.json`)]),n=e.ok?await e.json():{},r=t.ok?await t.json():{},i=new Set,a=new y(.5,10,10),o=new v({visible:!1}),s=new u(.62,1,28);s.rotateX(-Math.PI/2);let c=oi(),l=e=>{if(i.has(e.id))return;i.add(e.id);let t=e.category===`station`?8320511:e.category===`telescope`?0xffdf80:e.category===`lander`?0xff9a6e:e.category===`dsn`?7271080:e.category===`launchpad`?0xbba0ff:0x9cd4ff,n=new m(a,o),r,l,u;if(n.name=`Fleet_${e.id}`,e.surface){if(l=new m(s,new v({color:t,transparent:!0,opacity:.85,side:2,depthWrite:!1,blending:2})),n.add(l),c){let e=new d({map:c,color:t,transparent:!0,opacity:.92,depthWrite:!1,blending:2,sizeAttenuation:!0});(r=new ne(e)).scale.setScalar(1.35),n.add(r)}}else{if(c){let e=new d({map:c,color:t,transparent:!0,opacity:.92,depthWrite:!1,blending:2,sizeAttenuation:!0});(r=new ne(e)).scale.setScalar(2.4),n.add(r)}u=li(t),this.group.add(u)}let f={...e,mesh:n,beaconSprite:r,surfaceRing:l,trailLine:u,trailColor:t,modelLoaded:!1,modelLoading:!1};n.userData={fleetEntry:f},this.group.add(n),this.entries.push(f)};for(let[e,t]of Object.entries(n.tles??{})){let n=cr(t.name,t.line1,t.line2,`tle`);if(!n)continue;let r=ii[e];l({id:e,name:r?.name??t.name,category:r?.cat??`station`,parentBody:`Earth`,summary:r?.summary??`Live Earth-orbiting spacecraft (NORAD ${t.noradId}).`,modelFile:r?.file,realSizeMeters:r?.sizeM??15,requiresRealScale:!0,tle:n})}for(let[e,t]of Object.entries(n.lagrangeOrbits??{})){let n=ii[e];l({id:e,name:n?.name??e.toUpperCase(),category:`telescope`,parentBody:`Earth`,summary:n?.summary??`Space observatory at Sun-Earth ${t.point}.`,modelFile:n?.file,realSizeMeters:t.realSizeMeters??n?.sizeM??10,requiresRealScale:!0,lagrange:{point:t.point,haloSemiAxesKm:t.haloSemiAxesKm,periodDays:t.periodDays,sunShieldFacesSun:t.sunShieldFacesSun}})}let f=0;for(let e of r.moonOrbiters??[])l({id:e.id,name:e.name,category:`orbiter`,parentBody:`Moon`,agency:e.agency,summary:e.summary??`Lunar orbiter (${e.agency??`International`}).`,modelFile:e.model,realSizeMeters:e.realSizeMeters??3.5,requiresRealScale:!0,kepler:{semiMajorAxisKm:e.semiMajorAxisKm,eccentricity:e.eccentricity,inclinationDeg:e.inclinationDeg,raanDeg:e.raanDeg??f*42,argPeriDeg:e.argPeriDeg??270,periodMinutes:e.periodMinutes,phaseOffsetRad:f++*1.1}});for(let e of r.marsOrbiters??[])l({id:e.id,name:e.name,category:`orbiter`,parentBody:`Mars`,agency:e.agency,summary:e.summary??`Mars orbiter (${e.agency??`International`}).`,modelFile:e.model,realSizeMeters:e.realSizeMeters??5,requiresRealScale:!0,kepler:{semiMajorAxisKm:e.semiMajorAxisKm,eccentricity:e.eccentricity,inclinationDeg:e.inclinationDeg,raanDeg:e.raanDeg??f*38,argPeriDeg:e.argPeriDeg??270,periodMinutes:e.periodMinutes,phaseOffsetRad:f++*.95}});for(let[e,t]of Object.entries(n.planetaryOrbiters??{})){if(i.has(e))continue;let n=ii[e];l({id:e,name:n?.name??e.toUpperCase(),category:n?.cat??`orbiter`,parentBody:t.parentBody,summary:n?.summary??`Planetary orbiter around ${t.parentBody}.`,modelFile:n?.file,realSizeMeters:t.realSizeMeters??n?.sizeM??4,requiresRealScale:!0,kepler:{semiMajorAxisKm:t.semiMajorAxisKm,eccentricity:t.eccentricity,inclinationDeg:t.inclinationDeg,raanDeg:f*55,argPeriDeg:270,periodMinutes:t.periodMinutes,phaseOffsetRad:f++*1.3}})}for(let[e,t]of Object.entries(n.surfaceLandmarks??{}))l({id:e,name:t.name,category:`lander`,parentBody:t.parentBody,summary:`Surface landmark on ${t.parentBody} (${t.latDeg.toFixed(2)}°N, ${t.lonDeg.toFixed(2)}°E).`,modelFile:t.model,realSizeMeters:t.realSizeMeters??5,requiresRealScale:!1,surface:{latDeg:t.latDeg,lonDeg:t.lonDeg}});for(let e of r.launchSites??[])l({id:`launch_${e.id}`,name:e.name,category:`launchpad`,parentBody:`Earth`,summary:`Orbital Spaceport (${e.country}) — ${e.latDeg.toFixed(2)}°N, ${e.lonDeg.toFixed(2)}°E.`,realSizeMeters:150,requiresRealScale:!1,surface:{latDeg:e.latDeg,lonDeg:e.lonDeg}});for(let e of r.dsnStations??[])l({id:`dsn_${e.id}`,name:e.name,category:`dsn`,parentBody:`Earth`,summary:`NASA Deep Space Network 70m Antenna Complex (${e.country}) — ${e.latDeg.toFixed(2)}°N, ${e.lonDeg.toFixed(2)}°E.`,realSizeMeters:70,requiresRealScale:!1,surface:{latDeg:e.latDeg,lonDeg:e.lonDeg}});this.loaded=!0,window.dispatchEvent(new CustomEvent(`whiterabbit:fleets-loaded`))}catch(e){console.warn(`[SpacecraftFleets] Failed to load catalogs:`,e)}finally{this.loading=!1}}}ensureModelLoaded(e){if(e.modelLoaded||e.modelLoading||!e.modelFile)return;e.modelLoading=!0;let t=`/assets/models/${e.modelFile}`;this.gltfLoader.load(t,t=>{let n=t.scene,i=new D().setFromObject(n),a=new r,o=new r;i.getSize(a),i.getCenter(o);let s=1/Math.max(a.x,a.y,a.z,1e-4);n.position.copy(o).multiplyScalar(-s),n.scale.setScalar(s),e.mesh.add(n),e.modelLoaded=!0,e.modelLoading=!1},void 0,()=>{e.modelLoading=!1})}focusEntry(e,t,n){let i=this.bodyLookup.get(e.parentBody),a;if(!i)return;if(this.ensureParentVisible(i),U(e.parentBody)||aa(e.parentBody,!0),this.group.visible||this.refreshGroupVisibility(),e.surface&&!e.modelFile){this.highlightedSurfaceId=e.id,this.update(F.date,t,e.id),ue({mesh:i.mesh,data:i.data,type:i.type},t,n),I(i.mesh,i.radius,e.surface.latDeg,e.surface.lonDeg,e.name,t,n,1.22),this.update(F.date,t,e.id);return}if(this.highlightedSurfaceId=null,e.requiresRealScale&&le(e.name),this.ensureModelLoaded(e),this.update(F.date,t,e.id),e.mesh.updateWorldMatrix(!0,!1),e.surface){i.mesh.updateWorldMatrix(!0,!1),i.mesh.getWorldQuaternion(this.tmpQuat);let t=j(e.surface.latDeg,e.surface.lonDeg,new r).applyQuaternion(this.tmpQuat).normalize(),n=new r(0,1,0).applyQuaternion(this.tmpQuat).normalize(),o=new r().crossVectors(n,t);o.lengthSq()<1e-6&&o.set(1,0,0),o.normalize(),a=t.multiplyScalar(.82).addScaledVector(o,.57).normalize()}let o=Math.max(e.mesh.scale.x*1.4,2e-7),s={mesh:e.mesh,data:{name:e.name,radius:o/Math.max(F.planetScale,1e-6),requiresRealScale:e.requiresRealScale,isExoplanet:!0},type:`planet`};ue(s,t,n,.35,a)}computeKeplerPosAtE(e,t,n,r,i,a){let o=Math.max(1.06,e.semiMajorAxisKm/i),s=o*(Math.cos(t)-e.eccentricity),c=o*Math.sqrt(Math.max(0,1-e.eccentricity*e.eccentricity))*Math.sin(t),l=e.inclinationDeg*ni,u=e.raanDeg*ni,d=e.argPeriDeg*ni,f=Math.cos(u),p=Math.sin(u),m=Math.cos(d),h=Math.sin(d),g=Math.cos(l),_=Math.sin(l),v=(f*m-p*h*g)*s+(-f*h-p*m*g)*c,y=(p*m+f*h*g)*s+(-p*h+f*m*g)*c,b=h*_*s+m*_*c;a.set(n.x+v*r,n.y+b*r,n.z-y*r)}computeOrbitalPos(e,t,n,r,i,a){if(e.tle){lr(e.tle,t,this.tmpVec);let i=-23.439*ni,o=Math.cos(i),s=Math.sin(i),c=this.tmpVec.x*o-this.tmpVec.y*s,l=this.tmpVec.x*s+this.tmpVec.y*o;return a.set(n.x+c*r,n.y+l*r,n.z+this.tmpVec.z*r),!0}if(e.lagrange){this.tmpVec.subVectors(n,this.sun.position);let r=this.tmpVec.length();if(r<=1e-6)return!1;this.tmpVec.divideScalar(r);let i=15e5*V,o=e.lagrange.point===`L2`?1:-1,s=t/864e5/Math.max(e.lagrange.periodDays,1)*Math.PI*2,c=-this.tmpVec.z,l=this.tmpVec.x,u=Math.hypot(c,l)||1,[d,f,p]=e.lagrange.haloSemiAxesKm;return a.set(n.x+this.tmpVec.x*(o*i+Math.cos(s)*d*V)+c/u*Math.sin(s)*f*V,n.y+this.tmpVec.y*(o*i+Math.cos(s)*d*V)+Math.sin(s)*p*V,n.z+this.tmpVec.z*(o*i+Math.cos(s)*d*V)+l/u*Math.sin(s)*f*V),!0}if(e.kepler){let o=e.kepler,s=2*Math.PI/(Math.max(o.periodMinutes,1)*60),c=ci(t*.001*s+o.phaseOffsetRad,o.eccentricity);return this.computeKeplerPosAtE(o,c,n,r,i,a),!0}return!1}update(e,t,n){if(!this.group.visible||!this.loaded)return;let r=e.getTime(),i=M(),a=t.position,o=F.showSpacecraftTrails;this.group.updateWorldMatrix(!0,!1),this.group.getWorldQuaternion(this.tmpInvGroupQuat).invert();for(let e=0;e<this.entries.length;e++){let t=this.entries[e],s=this.bodyLookup.get(t.parentBody),c=n!==void 0&&t.id===n||!!(i&&i.mesh===t.mesh),l=U(t.parentBody);if(!s||!s.mesh.visible||!l&&!c){t.mesh.visible=!1,t.trailLine&&(t.trailLine.visible=!1);continue}let u=s.radius*F.planetScale,d=ri[t.parentBody]??6371;s.mesh.updateWorldMatrix(!0,!1);let f=this.tmpVec2;s.mesh.getWorldPosition(f);let p=a.distanceTo(f),m=this.highlightedSurfaceId===t.id&&!!(i&&i.mesh===s.mesh),h=c,g=t.surface?p<u*4.2:t.lagrange?p<22.5:p<u*18;if(t.mesh.visible=h||m||g,!t.mesh.visible){t.trailLine&&(t.trailLine.visible=!1);continue}if(this.tmpLocalParent.copy(f),this.group.worldToLocal(this.tmpLocalParent),t.surface){s.mesh.getWorldQuaternion(this.tmpQuat),this.tmpQuat.premultiply(this.tmpInvGroupQuat),j(t.surface.latDeg,t.surface.lonDeg,this.tmpVec),this.tmpVec.applyQuaternion(this.tmpQuat).normalize();let e=t.parentBody===`Earth`&&!t.modelFile?1.0085:1.003;t.mesh.position.copy(this.tmpLocalParent).addScaledVector(this.tmpVec,u*e),t.mesh.quaternion.setFromUnitVectors(ti,this.tmpVec)}else this.computeOrbitalPos(t,r,this.tmpLocalParent,u,d,t.mesh.position),t.lagrange?.sunShieldFacesSun&&t.mesh.lookAt(this.sun.position);let _=Math.max(t.realSizeMeters*.001/d*u,u*.0025),v=h?Math.max(_,1e-6):m?Math.max(_,u*.014):t.surface?Math.max(_,u*.0065):Math.max(_,u*.0068);if(t.mesh.scale.setScalar(v),t.beaconSprite&&(t.beaconSprite.visible=!(t.modelLoaded&&h)),t.trailLine){if(!o)t.trailLine.visible=!1;else{let e=t.trailLine.userData,n=t.kepler?Math.max(t.kepler.periodMinutes,1)*6e4:t.tle?2*Math.PI/t.tle.meanMotionRadPerSec*1e3:t.lagrange?Math.max(t.lagrange.periodDays,1)*864e5:0,i=Math.max(250,n*5e-4);if(!t.trailLine.visible||e.lastScale!==u||Math.abs((e.lastDateMs??NaN)-r)>=i||Math.abs((e.lastPx??NaN)-this.tmpLocalParent.x)>u*1e-4||Math.abs((e.lastPy??NaN)-this.tmpLocalParent.y)>u*1e-4||Math.abs((e.lastPz??NaN)-this.tmpLocalParent.z)>u*1e-4){if(t.kepler){let n=t.kepler,i=2*Math.PI/(Math.max(n.periodMinutes,1)*60),a=ci(r*.001*i+n.phaseOffsetRad,n.eccentricity),o=t.trailLine.geometry.getAttribute(`position`),s=o.array;for(let e=0;e<=si;e++){let t=a-e/si*1.12;this.computeKeplerPosAtE(n,t,this.tmpLocalParent,u,d,this.tmpTrailPt),s[e*3]=this.tmpTrailPt.x,s[e*3+1]=this.tmpTrailPt.y,s[e*3+2]=this.tmpTrailPt.z}o.needsUpdate=!0,t.trailLine.visible=!0,e.lastDateMs=r,e.lastScale=u,e.lastPx=this.tmpLocalParent.x,e.lastPy=this.tmpLocalParent.y,e.lastPz=this.tmpLocalParent.z}else if(n>0){let i=n*(t.lagrange?.18:.16),a=t.trailLine.geometry.getAttribute(`position`),o=a.array;for(let e=0;e<=si;e++){let n=r-e/si*i;this.computeOrbitalPos(t,n,this.tmpLocalParent,u,d,this.tmpTrailPt),o[e*3]=this.tmpTrailPt.x,o[e*3+1]=this.tmpTrailPt.y,o[e*3+2]=this.tmpTrailPt.z}a.needsUpdate=!0,t.trailLine.visible=!0,e.lastDateMs=r,e.lastScale=u,e.lastPx=this.tmpLocalParent.x,e.lastPy=this.tmpLocalParent.y,e.lastPz=this.tmpLocalParent.z}else t.trailLine.visible=!1}}}t.modelFile&&!t.modelLoaded&&!t.modelLoading&&(h||p<u*3.5)&&this.ensureModelLoaded(t)}}},W=`whiterabbit:earth-atlas-changed`,ca=`whiterabbit_earth_auto_hd`,la=`whiterabbit_earth_hd_source`,ua=new Set([`sat_esri`,`sat_sentinel2`,`sat_swisstopo`,`sat_ign_fr`,`sat_usgs`]),G={pcGlobeMetric:`none`,pcGlobeYear:2023,pcGlobeOpacity:.72,pcGlobePalette:`thermal`,showTectonicPlates:!1,showVolcanoes:!1,showEarthquakes:!1,showSubmarineCables:!1,showImpactCraters:!1,showAuroraOval:!1,showGlobalWinds:!1,showOceanCurrents:!1,mapOverlay:`off`,mapOpacity:.88,mapAutoFadeOnZoom:!1,autoHdSatellite:function(){if(typeof window>`u`)return!0;try{let e=window.localStorage.getItem(ca);if(e===`0`||e===`false`)return!1}catch{}return!0}(),hdSatelliteSource:function(){if(typeof window>`u`)return`sat_esri`;try{let e=window.localStorage.getItem(la);if(e&&ua.has(e))return e}catch{}return`sat_esri`}()};function da(){K({pcGlobeMetric:`none`,pcGlobeYear:2023,pcGlobeOpacity:.72,pcGlobePalette:`thermal`,showTectonicPlates:!1,showVolcanoes:!1,showEarthquakes:!1,showSubmarineCables:!1,showImpactCraters:!1,showAuroraOval:!1,showGlobalWinds:!1,showOceanCurrents:!1,mapOverlay:`off`,mapOpacity:.88,mapAutoFadeOnZoom:!1})}function K(e){if(Object.assign(G,e),typeof window<`u`){try{e.autoHdSatellite!==void 0&&window.localStorage.setItem(ca,e.autoHdSatellite?`1`:`0`),e.hdSatelliteSource!==void 0&&window.localStorage.setItem(la,e.hdSatelliteSource)}catch{}window.dispatchEvent(new CustomEvent(W,{detail:G}))}}function eo(){let e=0;return G.pcGlobeMetric!==`none`&&e++,G.showTectonicPlates&&e++,G.showVolcanoes&&e++,G.showEarthquakes&&e++,G.showSubmarineCables&&e++,G.showImpactCraters&&e++,G.showAuroraOval&&e++,G.showGlobalWinds&&e++,G.showOceanCurrents&&e++,G.mapOverlay!==`off`&&e++,e}var to=`https://services.swpc.noaa.gov/json/ovation_aurora_latest.json`,no=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vUnitPos;
  void main() {
    vUnitPos = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    #include <logdepthbuf_vertex>
  }
`,ro=`
  #include <logdepthbuf_pars_fragment>
  uniform sampler2D uAuroraTex;
  uniform float uHeightFrac; // 0.0 (lower ~100 km) -> 1.0 (upper ~300 km)
  uniform float uTime;
  uniform float uCutawayEnabled;
  uniform float uGain;

  varying vec3 vUnitPos;

  void main() {
    #include <logdepthbuf_fragment>
    vec3 dir = normalize(vUnitPos);
    if (uCutawayEnabled > 0.5 && dir.x > 0.0 && dir.y > 0.0 && dir.z > 0.0) {
      discard;
    }

    float lon = atan(-dir.z, dir.x); // -pi .. +pi
    float lat = asin(clamp(dir.y, -1.0, 1.0)); // -pi/2 .. +pi/2
    float lonDeg = mod(lon * 57.2957795 + 360.0, 360.0); // 0..360 matching NOAA OVATION
    float u = lonDeg / 360.0;
    float v = (lat * 57.2957795 + 90.0) / 180.0; // 0 = -90 S, 1 = +90 N

    float rawProb = texture2D(uAuroraTex, vec2(u, v)).r;
    float strength = smoothstep(0.035, 0.55, rawProb * uGain);
    if (strength < 0.01) discard;

    // Animated vertical geomagnetic curtain folds & rippling rays
    float fold1 = 0.55 + 0.45 * sin(lon * 22.0 + uTime * 0.95 + sin(lat * 14.0) * 2.2);
    float fold2 = 0.60 + 0.40 * sin(lon * 47.0 - uTime * 1.45 + uHeightFrac * 2.4);
    float rays = mix(0.65, 1.25, fold1 * fold2);

    // Physical altitude emission spectrum:
    // Lower edge (~105 km): intense Oxygen 557.7 nm emerald green
    // Mid curtain (~180 km): cyan-emerald shimmer
    // Upper tips (~260-310 km): Nitrogen/Oxygen 630 nm violet-magenta glow
    vec3 colGreen = vec3(0.08, 1.0, 0.52);
    vec3 colCyan  = vec3(0.14, 0.92, 0.96);
    vec3 colViolet = vec3(0.72, 0.24, 1.0);
    vec3 colCrimson = vec3(1.0, 0.22, 0.62);

    vec3 col = mix(colGreen, colCyan, smoothstep(0.20, 0.58, uHeightFrac));
    col = mix(col, colViolet, smoothstep(0.45, 0.85, uHeightFrac));
    col = mix(col, colCrimson, smoothstep(0.75, 1.0, uHeightFrac) * smoothstep(0.45, 0.95, strength));

    // Vertical bell profile: bright crisp lower edge, softly tapering upper curtain
    float altEnvelope = smoothstep(0.0, 0.14, uHeightFrac + 0.06) * (1.0 - smoothstep(0.28, 1.02, uHeightFrac));
    float alpha = strength * rays * altEnvelope * 0.42;
    if (alpha < 0.008) discard;

    gl_FragColor = vec4(col * (1.0 + strength * 0.45), clamp(alpha, 0.0, 0.82));
  }
`,io=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  attribute vec3 aColor;
  attribute float aFlowT;    // 0..1 progress along streamline
  attribute float aSeed;     // per-streamline random phase offset
  attribute float aSpeed;    // normalized flow speed multiplier
  varying vec3 vColor;
  varying float vFlowT;
  varying float vSeed;
  varying float vSpeed;
  varying vec3 vUnitPos;
  void main() {
    vColor = aColor;
    vFlowT = aFlowT;
    vSeed = aSeed;
    vSpeed = aSpeed;
    vUnitPos = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    #include <logdepthbuf_vertex>
  }
`,ao=`
  #include <logdepthbuf_pars_fragment>
  uniform float uTime;
  uniform float uOpacity;
  uniform float uPulseFreq;
  uniform float uCutawayEnabled;
  varying vec3 vColor;
  varying float vFlowT;
  varying float vSeed;
  varying float vSpeed;
  varying vec3 vUnitPos;
  void main() {
    #include <logdepthbuf_fragment>
    if (uCutawayEnabled > 0.5 && vUnitPos.x > 0.0 && vUnitPos.y > 0.0 && vUnitPos.z > 0.0) {
      discard;
    }
    // Directional flowing luminous comet pulses moving forward along the streamline
    float phase = fract(vFlowT * uPulseFreq - uTime * (0.28 + vSpeed * 0.42) + vSeed);
    // Sharp glowing head near phase=1, long fading tail toward phase=0
    float comet = pow(phase, 3.2);
    float baseLine = 0.14;
    float edgeFade = smoothstep(0.0, 0.08, vFlowT) * smoothstep(1.0, 0.92, vFlowT);
    float intensity = (baseLine + comet * 0.92) * edgeFade;
    vec3 col = mix(vColor, vec3(1.0, 0.98, 0.95), comet * 0.42);
    gl_FragColor = vec4(col, intensity * uOpacity);
  }
`;function oo(e,t){let n=e*Math.PI/180,r=t*Math.PI/180,i=Math.abs(e),a=e>=0?1:-1,o=-.95*Math.exp(-(((i-13)/13)**2)),s=2.45*Math.exp(-(((e-42-6*Math.sin(r*4+.6))/10.5)**2)),c=2.65*Math.exp(-(((e+47+5*Math.sin(r*5-.8))/11)**2)),l=-.65*Math.exp(-(((i-74)/9)**2)),u=o+s+c+l,d=-a*.28*Math.exp(-(((i-12)/12)**2))+.58*Math.cos(r*4+(a>0?.6:-.8))*Math.exp(-(((i-44)/16)**2)),f=Math.max(.22,Math.cos(n)),p=Math.hypot(u,d);return{dLon:u/f,dLat:d,speed:p}}function so(e,t){let n=Math.max(0,Math.min(1,(e-.3)/2.2));if(n<.35)t.setRGB(.18+n*.4,.78+n*.35,.98);else if(n<.7){let e=(n-.35)/.35;t.setRGB(.32+e*.68,.9+e*.02,.98-e*.68)}else{let e=(n-.7)/.3;t.setRGB(1,.92-e*.52,.3+e*.55)}return t}var co=[{name:`Gulf Stream`,warm:!0,pts:[[24,-81],[29,-79],[35,-74],[39,-65],[43,-48],[50,-32],[58,-14],[66,4]]},{name:`North Equatorial (Atlantic)`,warm:!0,pts:[[14,-22],[15,-38],[16,-54],[19,-68],[23,-80]]},{name:`Brazil Current`,warm:!0,pts:[[-8,-32],[-16,-37],[-24,-42],[-34,-50],[-42,-55]]},{name:`Kuroshio Current`,warm:!0,pts:[[16,125],[23,124],[30,131],[35,141],[39,155],[42,174]]},{name:`North Pacific Drift`,warm:!0,pts:[[42,-178],[44,-162],[45,-144],[43,-129]]},{name:`North Equatorial (Pacific)`,warm:!0,pts:[[13,-110],[13,-135],[13,-165],[14,170],[15,145],[16,126]]},{name:`East Australian Current`,warm:!0,pts:[[-14,150],[-22,154],[-30,154],[-38,151],[-43,149]]},{name:`Agulhas Current`,warm:!0,pts:[[-14,43],[-22,37],[-30,32],[-36,23],[-39,18]]},{name:`South Equatorial (Indian)`,warm:!0,pts:[[-13,108],[-13,88],[-14,66],[-15,48]]},{name:`Labrador Current`,warm:!1,pts:[[66,-60],[58,-58],[50,-52],[44,-50],[41,-60]]},{name:`Canary Current`,warm:!1,pts:[[43,-12],[35,-14],[26,-17],[17,-20]]},{name:`Benguela Current`,warm:!1,pts:[[-35,16],[-26,12],[-16,9],[-7,4]]},{name:`California Current`,warm:!1,pts:[[45,-127],[37,-125],[29,-119],[20,-111]]},{name:`Humboldt (Peru) Current`,warm:!1,pts:[[-48,-79],[-36,-76],[-24,-74],[-13,-79],[-4,-84]]},{name:`Oyashio Current`,warm:!1,pts:[[56,165],[48,155],[42,147],[37,143]]},{name:`West Australian Current`,warm:!1,pts:[[-40,108],[-32,111],[-22,110],[-14,112]]},{name:`Antarctic Circumpolar (West)`,warm:!1,pts:[[-54,-175],[-56,-135],[-58,-90],[-56,-50],[-52,-10]]},{name:`Antarctic Circumpolar (East)`,warm:!1,pts:[[-52,-8],[-50,35],[-52,85],[-54,135],[-54,175]]}],lo=null,uo=class{earthMesh=null;earthRadius=1;rootGroup;auroraGroup=null;auroraTex=null;auroraData=new Uint8Array(260640);auroraMaterials=[];auroraSummary={status:`idle`,forecastTime:``,maxProb:0,activeCells:0,updatedAt:0};windsObj=null;currentsObj=null;elapsed=0;boundOnStateChange;constructor(e){lo=this,this.rootGroup=new a,this.rootGroup.name=`EarthAtmosphereFlow`;let t=e.find(e=>e.data.name===`Earth`);t&&(this.earthMesh=t.mesh,this.earthRadius=t.data.radius||1,this.earthMesh.add(this.rootGroup)),this.boundOnStateChange=()=>this.syncFromState(),window.addEventListener(W,this.boundOnStateChange)}getAuroraSummary(){return this.auroraSummary}fillFallbackAurora(){let e=j(80.65,-72.68),t=j(-80.65,107.32),n=new r;for(let r=0;r<181;r++){let i=r-90;for(let a=0;a<360;a++){j(i,a,n);let o=Math.acos(Math.max(-1,Math.min(1,n.dot(e))))*(180/Math.PI),s=Math.acos(Math.max(-1,Math.min(1,n.dot(t))))*(180/Math.PI),c=Math.exp(-(((o-22)/4.2)**2)),l=Math.exp(-(((s-21.5)/4.2)**2)),u=Math.round(Math.max(c,l)*185),d=(r*360+a)*4;this.auroraData[d]=u,this.auroraData[d+1]=u,this.auroraData[d+2]=u,this.auroraData[d+3]=255}}this.auroraTex&&(this.auroraTex.needsUpdate=!0)}ensureAuroraGroup(){if(this.auroraGroup)return;this.auroraTex=new A(this.auroraData,360,181,re),this.auroraTex.minFilter=h,this.auroraTex.magFilter=h,this.auroraTex.wrapS=x,this.auroraTex.wrapT=E,this.auroraTex.needsUpdate=!0,this.fillFallbackAurora();let e=new a;e.name=`EarthAuroraCurtains`;for(let t=0;t<7;t++){let n=t/6,r=this.earthRadius*(P.AURORA_BASE+n*P.AURORA_SPAN),i=new y(r,96,48),a=new _({vertexShader:no,fragmentShader:ro,uniforms:{uAuroraTex:{value:this.auroraTex},uHeightFrac:{value:n},uTime:{value:0},uCutawayEnabled:{value:0},uGain:{value:1.45}},transparent:!0,depthWrite:!1,side:2,blending:2}),o=new m(i,a);o.renderOrder=N.EARTH_AURORA_BASE+t,e.add(o),this.auroraMaterials.push(a)}e.visible=!1,this.rootGroup.add(e),this.auroraGroup=e}async ensureAuroraLoaded(){this.ensureAuroraGroup();let e=Date.now();if(!(this.auroraSummary.status===`loading`||this.auroraSummary.status===`ready`&&e-this.auroraSummary.updatedAt<6e5)){this.auroraSummary={...this.auroraSummary,status:`loading`};try{let t=await fetch(to);if(!t.ok)throw Error(`HTTP ${t.status}`);let n=await t.json(),r=n.coordinates??[];if(r.length<1e3)throw Error(`Incomplete NOAA grid`);this.auroraData.fill(0);let i=0,a=0;for(let[,,e]of r)e>i&&(i=e),e>=5&&a++;let o=i>0?255/Math.max(22,Math.min(75,i*1.15)):3;for(let[e,t,n]of r){let r=(Math.round(e)%360+360)%360,i=Math.max(0,Math.min(180,Math.round(t+90))),a=Math.max(0,Math.min(255,Math.round(n*o))),s=(i*360+r)*4;this.auroraData[s]=a,this.auroraData[s+1]=a,this.auroraData[s+2]=a,this.auroraData[s+3]=255}this.auroraTex&&(this.auroraTex.needsUpdate=!0),this.auroraSummary={status:`ready`,forecastTime:String(n[`Forecast Time`]??``),maxProb:i,activeCells:a,updatedAt:e},window.dispatchEvent(new CustomEvent(W,{detail:G}))}catch{this.fillFallbackAurora(),this.auroraSummary={status:`fallback`,forecastTime:`Geomagnetic Model`,maxProb:35,activeCells:2400,updatedAt:e},window.dispatchEvent(new CustomEvent(W,{detail:G}))}}}ensureWindsBuilt(){if(this.windsObj)return;let n=[],i=[],a=[],o=[],s=[],c=987654321,l=()=>(c=c*1664525+0x3c6ef35f>>>0)/4294967296,u=this.earthRadius*P.GLOBAL_WINDS,d=new r,f=new r,p=new b;for(let e=0;e<440;e++){let e=Math.asin(2*l()-1)*180/Math.PI;e=Math.max(-80,Math.min(80,e));let t=l()*360-180,r=l();for(let c=0;c<26;c++){let l=oo(e,t),m=2.4,h=Math.max(-84,Math.min(84,e+l.dLat*m)),g=t+l.dLon*m;if(g>180&&(g-=360),g<-180&&(g+=360),Math.abs(g-t)<60){j(e,t,d).multiplyScalar(u),j(h,g,f).multiplyScalar(u),so(l.speed,p);let m=c/26,_=(c+1)/26,v=Math.min(1.8,l.speed*.65);n.push(d.x,d.y,d.z,f.x,f.y,f.z),i.push(p.r,p.g,p.b,p.r,p.g,p.b),a.push(m,_),o.push(r,r),s.push(v,v)}e=h,t=g}}let m=new O;m.setAttribute(`position`,new t(n,3)),m.setAttribute(`aColor`,new t(i,3)),m.setAttribute(`aFlowT`,new t(a,1)),m.setAttribute(`aSeed`,new t(o,1)),m.setAttribute(`aSpeed`,new t(s,1));let h=new _({vertexShader:io,fragmentShader:ao,uniforms:{uTime:{value:0},uOpacity:{value:.85},uPulseFreq:{value:2},uCutawayEnabled:{value:0}},transparent:!0,depthWrite:!1,blending:2}),g=new e(m,h);g.frustumCulled=!1,g.renderOrder=N.EARTH_WIND_STREAMLINES,g.visible=!1,this.rootGroup.add(g),this.windsObj={mesh:g,material:h}}ensureCurrentsBuilt(){if(this.currentsObj)return;let n=[],r=[],i=[],a=[],o=[],s=this.earthRadius*P.OCEAN_CURRENTS,c=new b(`#ff6e36`),l=new b(`#ffd166`),u=new b(`#00d8ff`),d=new b(`#5a98ff`),f=new b;co.forEach((e,t)=>{for(let p of[-.9,0,.9]){let m=e.pts.map(([e,t])=>j(e+p,t+p*.6).multiplyScalar(s)),h=new g(m).getPoints(48),_=((t*.173+(p+1)*.29)%1+1)%1;for(let t=0;t<h.length-1;t++){let p=h[t].clone().normalize().multiplyScalar(s),m=h[t+1].clone().normalize().multiplyScalar(s),g=t/(h.length-1),v=(t+1)/(h.length-1);e.warm?f.copy(c).lerp(l,g*.6):f.copy(u).lerp(d,g*.55),n.push(p.x,p.y,p.z,m.x,m.y,m.z),r.push(f.r,f.g,f.b,f.r,f.g,f.b),i.push(g,v),a.push(_,_),o.push(.75,.75)}}});let p=new O;p.setAttribute(`position`,new t(n,3)),p.setAttribute(`aColor`,new t(r,3)),p.setAttribute(`aFlowT`,new t(i,1)),p.setAttribute(`aSeed`,new t(a,1)),p.setAttribute(`aSpeed`,new t(o,1));let m=new _({vertexShader:io,fragmentShader:ao,uniforms:{uTime:{value:0},uOpacity:{value:.92},uPulseFreq:{value:3},uCutawayEnabled:{value:0}},transparent:!0,depthWrite:!1,blending:2}),h=new e(p,m);h.frustumCulled=!1,h.renderOrder=N.EARTH_OCEAN_CURRENTS,h.visible=!1,this.rootGroup.add(h),this.currentsObj={mesh:h,material:m}}syncFromState(){G.showAuroraOval&&this.ensureAuroraLoaded(),this.auroraGroup&&(this.auroraGroup.visible=G.showAuroraOval),G.showGlobalWinds&&this.ensureWindsBuilt(),this.windsObj&&(this.windsObj.mesh.visible=G.showGlobalWinds),G.showOceanCurrents&&this.ensureCurrentsBuilt(),this.currentsObj&&(this.currentsObj.mesh.visible=G.showOceanCurrents)}update(e){if(!(G.showAuroraOval||G.showGlobalWinds||G.showOceanCurrents))return;this.elapsed+=Math.min(.1,Math.max(.001,e));let t=+!!F.earthCutaway;if(G.showAuroraOval&&this.auroraMaterials.length>0)for(let e of this.auroraMaterials)e.uniforms.uTime.value=this.elapsed,e.uniforms.uCutawayEnabled.value=t;G.showGlobalWinds&&this.windsObj&&(this.windsObj.material.uniforms.uTime.value=this.elapsed,this.windsObj.material.uniforms.uCutawayEnabled.value=t),G.showOceanCurrents&&this.currentsObj&&(this.currentsObj.material.uniforms.uTime.value=this.elapsed,this.currentsObj.material.uniforms.uCutawayEnabled.value=t)}dispose(){window.removeEventListener(W,this.boundOnStateChange),this.earthMesh&&this.earthMesh.remove(this.rootGroup),this.auroraGroup&&this.auroraGroup.traverse(e=>{e.geometry&&e.geometry.dispose()});for(let e of this.auroraMaterials)e.dispose();this.auroraTex?.dispose(),this.windsObj?.mesh.geometry.dispose(),this.windsObj?.material.dispose(),this.currentsObj?.mesh.geometry.dispose(),this.currentsObj?.material.dispose()}},es={"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`};function q(e){return e==null?``:String(e).replace(/[&<>"']/g,e=>es[e]??e)}function ts(e){return{__rawHtml:e}}function ns(e){return typeof e==`object`&&!!e&&`__rawHtml`in e&&typeof e.__rawHtml==`string`}function J(e,...t){let n=e[0]??``;for(let r=0;r<t.length;r++){let i=t[r];if(Array.isArray(i))for(let e of i)n+=ns(e)?e.__rawHtml:q(e);else ns(i)?n+=i.__rawHtml:n+=q(i);n+=e[r+1]??``}return n}var rs=0x57524231,is=0x57524232,as=0x57524432,os=42;function ss(e,t){return new _({uniforms:{uColor:{value:new b(e)},uOpacity:{value:t},uCutawayEnabled:{value:0}},vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 vUnitPos;
      void main() {
        vUnitPos = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        #include <logdepthbuf_vertex>
      }
    `,fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uCutawayEnabled;
      varying vec3 vUnitPos;
      void main() {
        if (uCutawayEnabled > 0.5 && vUnitPos.x > 0.0 && vUnitPos.y > 0.0 && vUnitPos.z > 0.0) {
          discard;
        }
        if (uOpacity < 0.01) discard;
        gl_FragColor = vec4(uColor, uOpacity);
        #include <logdepthbuf_fragment>
      }
    `,transparent:!0,depthWrite:!1,depthTest:!0})}function cs(e,t,n,i,a,o){let s=new Float32Array(n*3),c=new r,l=t*2,u=0;for(let t=0;t<n;t++){let n=e[l+t*2]*a,r=e[l+t*2+1]*o;j(n,r,c).multiplyScalar(i),s[u++]=c.x,s[u++]=c.y,s[u++]=c.z}let d=new O;return d.setAttribute(`position`,new w(s,3)),d}var ls=class{earthMesh;earthRadius;controls;bordersGroup;landLinesMat=null;coastLinesMat=null;stateLinesMat=null;districtLinesMat=null;overlay;pool=[];loaded=!1;loading=!1;districtsLoaded=!1;districtsLoading=!1;items=[];districtItems=[];flagsMeta=null;flagAtlasUrl;tmpEarthPos=new r;tmpQuat=new i;tmpWorldNormal=new r;tmpWorldPt=new r;tmpToCam=new r;tmpProj=new r;tmpScale=new r;constructor(e,t){this.controls=t;let n=e.find(e=>e.data.name===`Earth`);this.earthMesh=n?.mesh??null,this.earthRadius=n?.data.radius??1,this.flagAtlasUrl=`/assets/data/earth_flags_atlas.webp`,this.bordersGroup=new a,this.bordersGroup.name=`EarthBordersGroup`,this.bordersGroup.visible=!1,this.earthMesh&&this.earthMesh.add(this.bordersGroup),this.overlay=document.createElement(`div`),this.overlay.className=`earth-geo-overlay`,document.body.appendChild(this.overlay);for(let e=0;e<os;e++){let e=document.createElement(`div`);e.className=`earth-geo-label`,e.style.display=`none`,this.overlay.appendChild(e),this.pool.push(e)}}async ensureLoaded(){if(!(this.loaded||this.loading)){this.loading=!0;try{let[t,n]=await Promise.all([fetch(`/assets/data/earth_borders.bin`),fetch(`/assets/data/earth_geography.json`)]);if(t.ok&&this.earthMesh){let n=await t.arrayBuffer(),r=new Uint32Array(n,0,4),i=r[0];if(i===is||i===rs){let t=i===is?1/360:1/150,a=i===is?1/180:1/150,o=r[1],s=r[2],c=r[3],l=new Int16Array(n,16),u=cs(l,0,o,this.earthRadius*P.LAND_BORDERS,t,a);this.landLinesMat=ss(8975615,.78);let d=new e(u,this.landLinesMat);d.frustumCulled=!1,d.renderOrder=N.EARTH_BORDERS,this.bordersGroup.add(d);let f=cs(l,o,s,this.earthRadius*P.COAST_BORDERS,t,a);this.coastLinesMat=ss(5032166,.36);let p=new e(f,this.coastLinesMat);p.frustumCulled=!1,p.renderOrder=N.EARTH_BORDERS,this.bordersGroup.add(p);let m=cs(l,o+s,c,this.earthRadius*P.STATE_BORDERS,t,a);this.stateLinesMat=ss(0xe6b97a,0);let h=new e(m,this.stateLinesMat);h.frustumCulled=!1,h.renderOrder=N.EARTH_BORDERS,this.bordersGroup.add(h)}}if(n.ok){let e=await n.json();this.flagsMeta=e.flags;let t=[];for(let n of e.capitals)t.push({key:`cap:${n.cc}:${n.n}`,name:n.n,sub:n.c,cc:n.cc,tier:`capital`,lat:n.lat,lon:n.lon,priority:1e3+Math.log10(Math.max(n.pop,1e3))*20,localUnit:j(n.lat,n.lon,new r)});for(let n of e.countries)t.push({key:`ctry:${n.cc}:${n.n}`,name:n.n,cc:n.cc,tier:`country`,lat:n.lat,lon:n.lon,priority:820+Math.log10(Math.max(n.pop,1e3))*24-(n.r??4)*6,localUnit:j(n.lat,n.lon,new r)});for(let n of e.states){let e=n.cc===`DE`||n.cc===`US`?28:0;t.push({key:`state:${n.cc}:${n.n}`,name:n.n,cc:n.cc,tier:`state`,lat:n.lat,lon:n.lon,priority:520+e,localUnit:j(n.lat,n.lon,new r)})}for(let n of e.cities)t.push({key:`city:${n.cc}:${n.n}`,name:n.n,sub:n.c,cc:n.cc,tier:`city`,lat:n.lat,lon:n.lon,priority:620+Math.log10(Math.max(n.pop,1e3))*18,localUnit:j(n.lat,n.lon,new r)});t.sort((e,t)=>t.priority-e.priority),this.items=t}this.loaded=!0}catch{}finally{this.loading=!1}}}async ensureDistrictsLoaded(){if(!(this.districtsLoaded||this.districtsLoading)){this.districtsLoading=!0;try{let[t,n]=await Promise.all([fetch(`/assets/data/earth_districts.bin`),fetch(`/assets/data/earth_towns.json`)]);if(t.ok&&this.earthMesh){let n=await t.arrayBuffer(),r=new Uint32Array(n,0,2);if(r[0]===as){let t=r[1],i=cs(new Int16Array(n,8),0,t,this.earthRadius*P.DISTRICT_BORDERS,1/360,1/180);this.districtLinesMat=ss(0xb49cff,0);let a=new e(i,this.districtLinesMat);a.frustumCulled=!1,a.renderOrder=N.EARTH_BORDERS,this.bordersGroup.add(a)}}if(n.ok){let e=await n.json(),t=[];for(let n of e.towns)t.push({key:`town:${n.cc}:${n.n}`,name:n.n,cc:n.cc,tier:`town`,lat:n.lat,lon:n.lon,priority:410+Math.log10(Math.max(n.pop,1e3))*16,localUnit:j(n.lat,n.lon,new r)});for(let n of e.districts)t.push({key:`dist:${n.cc}:${n.n}`,name:n.n,cc:n.cc,tier:`district`,lat:n.lat,lon:n.lon,priority:360,localUnit:j(n.lat,n.lon,new r)});t.sort((e,t)=>t.priority-e.priority),this.districtItems=t}this.districtsLoaded=!0}catch{}finally{this.districtsLoading=!1}}}hideLabels(){for(let e=0;e<this.pool.length;e++)this.pool[e].style.display!==`none`&&(this.pool[e].style.display=`none`)}buildFlagBadgeHtml(e){if(!F.earthCapitalFlags||!this.flagsMeta||!e)return``;let t=this.flagsMeta.map[e.toUpperCase()];if(!t)return``;let[n,r]=t,i=this.flagsMeta.cols*18,a=this.flagsMeta.rows*12,o=-n*18,s=-r*12;return`<span class="earth-flag-icon" style="background-image:url('${this.flagAtlasUrl}');background-size:${i}px ${a}px;background-position:${o}px ${s}px;"></span>`}update(e){if(!(F.earthBorders||F.earthSubNations||F.earthDistricts||F.earthCapitalFlags)||!this.earthMesh||!this.earthMesh.visible){this.bordersGroup.visible=!1,this.hideLabels();return}if((F.earthBorders||F.earthSubNations||F.earthCapitalFlags)&&!this.loaded&&this.ensureLoaded(),F.earthDistricts&&!this.districtsLoaded&&this.ensureDistrictsLoaded(),!this.loaded&&!this.districtsLoaded)return;this.earthMesh.updateWorldMatrix(!0,!1),this.earthMesh.getWorldPosition(this.tmpEarthPos),this.tmpScale.setFromMatrixScale(this.earthMesh.matrixWorld);let t=this.earthRadius*Math.max(this.tmpScale.x,1e-12),n=e.position.distanceTo(this.tmpEarthPos)/Math.max(t,1e-12),r=+!!F.earthCutaway,i=F.earthBorders&&n<8.5,a=F.earthSubNations&&n<2.35,o=F.earthDistricts&&n<1.62;if(this.bordersGroup.visible=i||a||o,this.bordersGroup.visible){let e=i?Math.max(0,Math.min(1,(8.5-n)/2.2)):0;if(this.landLinesMat&&(this.landLinesMat.uniforms.uOpacity.value=.78*e,this.landLinesMat.uniforms.uCutawayEnabled.value=r),this.coastLinesMat&&(this.coastLinesMat.uniforms.uOpacity.value=.34*e,this.coastLinesMat.uniforms.uCutawayEnabled.value=r),this.stateLinesMat){let e=a?Math.max(0,Math.min(1,(2.35-n)/.65)):0;this.stateLinesMat.uniforms.uOpacity.value=.42*e,this.stateLinesMat.uniforms.uCutawayEnabled.value=r}if(this.districtLinesMat){let e=o?Math.max(0,Math.min(1,(1.62-n)/.32)):0;this.districtLinesMat.uniforms.uOpacity.value=.34*e,this.districtLinesMat.uniforms.uCutawayEnabled.value=r}}if(n>5.8||document.body.classList.contains(`cinema-mode`)){this.hideLabels();return}this.earthMesh.getWorldQuaternion(this.tmpQuat);let s=window.innerWidth,c=window.innerHeight,l=F.earthBorders||F.earthCapitalFlags,u=F.earthBorders&&n>1.22,d=F.earthSubNations&&n<2.3,f=F.earthSubNations&&n<2.15,p=F.earthDistricts&&n<1.56,m=F.earthDistricts&&n<1.42,h=n>3.6?14:n>2.3?24:n>1.5?32:os,g=n>2.8?84:n>1.7?68:54,_=Math.max(0,Math.min(1,(5.8-n)/1.1)),v=[],y=0,b=[this.items];(p||m)&&b.push(this.districtItems);for(let n of b)for(let r=0;r<n.length&&y<h;r++){let i=n[r];if(i.tier===`capital`&&!l||i.tier===`country`&&!u||i.tier===`state`&&!d||i.tier===`city`&&!f||i.tier===`town`&&!p||i.tier===`district`&&!m||F.earthCutaway&&i.localUnit.x>0&&i.localUnit.y>0&&i.localUnit.z>0)continue;this.tmpWorldNormal.copy(i.localUnit).applyQuaternion(this.tmpQuat).normalize(),this.tmpWorldPt.copy(this.tmpEarthPos).addScaledVector(this.tmpWorldNormal,t*1.003),this.tmpToCam.subVectors(e.position,this.tmpWorldPt);let a=this.tmpToCam.length();if(a<1e-12)continue;let o=this.tmpWorldNormal.dot(this.tmpToCam)/a;if(o<.18||(this.tmpProj.copy(this.tmpWorldPt).project(e),this.tmpProj.z<-1||this.tmpProj.z>1))continue;let h=(this.tmpProj.x*.5+.5)*s,b=(-this.tmpProj.y*.5+.5)*c;if(h<40||h>s-40||b<44||b>c-74)continue;let x=!1;for(let e=0;e<v.length;e++){let t=h-v[e].x,n=b-v[e].y;if(t*t+n*n<g*g){x=!0;break}}if(x)continue;v.push({x:h,y:b});let S=this.pool[y],C=_*Math.min(1,(o-.18)/.25);S.style.display=`inline-flex`,S.style.opacity=C.toFixed(2),S.style.transform=`translate3d(${h.toFixed(1)}px, ${b.toFixed(1)}px, 0)`;let w=`${i.key}|f:${+!!F.earthCapitalFlags}`;if(S.dataset.key!==w){if(S.dataset.key=w,S.className=`earth-geo-label earth-geo-${i.tier}`,i.tier===`capital`){let e=this.buildFlagBadgeHtml(i.cc);S.innerHTML=`${e}${e?``:`<span class="earth-geo-cap-dot"></span>`}<span class="earth-geo-name">${q(i.name)}</span>`}else S.innerHTML=i.tier===`country`||i.tier===`state`||i.tier===`district`?`<span class="earth-geo-name">${q(i.name)}</span>`:i.tier===`town`?`<span class="earth-geo-town-dot"></span><span class="earth-geo-name">${q(i.name)}</span>`:`<span class="earth-geo-city-dot"></span><span class="earth-geo-name">${q(i.name)}</span>`;S.onclick=t=>{if(t.stopPropagation(),this.controls&&this.earthMesh){let t=i.tier===`country`?1.55:i.tier===`state`?1.32:i.tier===`district`||i.tier===`town`?1.12:1.2;I(this.earthMesh,this.earthRadius,i.lat,i.lon,i.name,e,this.controls,t)}}}y++}for(let e=y;e<this.pool.length;e++)this.pool[e].style.display!==`none`&&(this.pool[e].style.display=`none`)}},us=`2025-11-15`,ds=`2025-07-04`,ec=[`sat_esri`,`sat_sentinel2`,`sat_swisstopo`,`sat_ign_fr`,`sat_usgs`],Y={sat_esri:{id:`sat_esri`,label:`Esri World Imagery`,minZoom:2,maxZoom:18,isSatellite:!0,resolutionLabel:`30–50 cm`,regionLabel:`Global`,attribution:`© Esri, Maxar, Earthstar Geographics, USDA, USGS, AeroGRID, IGN`,tileUrl:(e,t,n)=>`https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${e}/${n}/${t}`},sat_sentinel2:{id:`sat_sentinel2`,label:`EOX Sentinel-2 Cloudless`,minZoom:2,maxZoom:14,isSatellite:!0,resolutionLabel:`10 m`,regionLabel:`Global`,attribution:`Sentinel-2 cloudless 2024 by EOX IT Services GmbH (Copernicus)`,tileUrl:(e,t,n)=>`https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/GoogleMapsCompatible/${e}/${n}/${t}.jpg`},sat_swisstopo:{id:`sat_swisstopo`,label:`Swisstopo SwissImage`,minZoom:7,maxZoom:18,isSatellite:!0,resolutionLabel:`10 cm`,regionLabel:`CH`,bounds:{minLat:45.78,maxLat:47.82,minLon:5.92,maxLon:10.5},fallbackId:`sat_esri`,attribution:`© swisstopo SwissImage 10 cm (Esri fallback outside CH)`,tileUrl:(e,t,n)=>`https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissimage/default/current/3857/${e}/${t}/${n}.jpeg`},sat_ign_fr:{id:`sat_ign_fr`,label:`IGN France Orthophotos`,minZoom:6,maxZoom:18,isSatellite:!0,resolutionLabel:`20 cm`,regionLabel:`FR`,bounds:{minLat:41.3,maxLat:51.1,minLon:-5.2,maxLon:9.6},fallbackId:`sat_esri`,attribution:`© IGN-F / Géoportail BD ORTHO 20 cm (Esri fallback outside FR)`,tileUrl:(e,t,n)=>`https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&FORMAT=image/jpeg&TILEMATRIXSET=PM&TILEMATRIX=${e}&TILEROW=${n}&TILECOL=${t}`},sat_usgs:{id:`sat_usgs`,label:`USGS National Map`,minZoom:4,maxZoom:16,isSatellite:!0,resolutionLabel:`30–60 cm`,regionLabel:`US`,bounds:{minLat:24.3,maxLat:49.5,minLon:-125,maxLon:-66.5},fallbackId:`sat_esri`,attribution:`USGS The National Map: Orthoimagery (Esri fallback outside US)`,tileUrl:(e,t,n)=>`https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/${e}/${n}/${t}`},hybrid:{id:`hybrid`,label:`Hybrid Roads & Labels`,minZoom:2,maxZoom:15,attribution:`© Esri / HERE / Garmin / OSM`,tileUrl:(e,t,n)=>`https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/${e}/${n}/${t}`},streets:{id:`streets`,label:`Street Map (Esri)`,minZoom:2,maxZoom:16,attribution:`© Esri World Street Map`,tileUrl:(e,t,n)=>`https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${e}/${n}/${t}`},dark:{id:`dark`,label:`Dark Atlas Map`,minZoom:2,maxZoom:15,attribution:`© Esri Dark Gray Canvas`,tileUrl:(e,t,n)=>`https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/${e}/${n}/${t}`},topo:{id:`topo`,label:`Topographic Map`,minZoom:2,maxZoom:15,attribution:`© Esri World Topographic Map`,tileUrl:(e,t,n)=>`https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/${e}/${n}/${t}`},nasa_sst:{id:`nasa_sst`,label:`NASA Sea Surface Temp`,minZoom:2,maxZoom:7,attribution:`NASA GIBS / JPL MUR SST`,tileUrl:(e,t,n)=>`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/GHRSST_L4_MUR_Sea_Surface_Temperature/default/${us}/GoogleMapsCompatible_Level7/${e}/${n}/${t}.png`},nasa_ndvi:{id:`nasa_ndvi`,label:`NASA Vegetation (NDVI)`,minZoom:2,maxZoom:8,attribution:`NASA GIBS / MODIS Terra`,tileUrl:(e,t,n)=>`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_NDVI_8Day/default/${ds}/GoogleMapsCompatible_Level9/${e}/${n}/${t}.png`},nasa_snow:{id:`nasa_snow`,label:`NASA Snow & Sea Ice`,minZoom:2,maxZoom:7,attribution:`NASA GIBS / MODIS Terra`,tileUrl:(e,t,n)=>`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_NDSI_Snow_Cover/default/${us}/GoogleMapsCompatible_Level8/${e}/${n}/${t}.png`}},tc=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  varying vec3 vUnitPos;
  void main() {
    vUv = uv;
    vUnitPos = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    #include <logdepthbuf_vertex>
  }
`,nc=`
  #include <logdepthbuf_pars_fragment>
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uCutawayEnabled;
  uniform float uUseLighting;
  uniform float uFadeNight;
  uniform float uAmbientIntensity;
  uniform vec3 uSunDirLocal;
  uniform float uColorSat;
  uniform float uColorGamma;
  uniform float uFeatherEnabled;
  uniform vec3 uFocusDirLocal;
  uniform float uFeatherInnerCos;
  uniform float uFeatherOuterCos;
  varying vec2 vUv;
  varying vec3 vUnitPos;
  void main() {
    #include <logdepthbuf_fragment>
    if (uCutawayEnabled > 0.5 && vUnitPos.x > 0.0 && vUnitPos.y > 0.0 && vUnitPos.z > 0.0) {
      discard;
    }
    vec4 tex = texture2D(uMap, vUv);
    vec3 rgb = tex.rgb;
    float a = tex.a * uOpacity;
    if (uUseLighting > 0.5) {
      vec3 n = normalize(vUnitPos);
      float ndotl = dot(n, normalize(uSunDirLocal));
      // Match S2HeightmapMaterial PBR Lambertian irradiance (sunIntensity=2.0 / PI ≈ 0.637)
      // so Sentinel-2 & Esri/Swisstopo tiles blend seamlessly in brightness with earth_z6!
      float sunDiff = max(0.0, ndotl) * 0.65;
      float amb = max(0.025, uAmbientIntensity * 0.55);
      float luma = dot(rgb, vec3(0.2126, 0.7152, 0.0722));
      vec3 graded = mix(vec3(luma), rgb, uColorSat);
      rgb = pow(max(graded, vec3(0.0)), vec3(uColorGamma)) * (sunDiff + amb);
      if (uFadeNight > 0.5) {
        float dayMask = smoothstep(-0.12, 0.08, ndotl);
        float ambOverride = smoothstep(0.32, 0.75, uAmbientIntensity);
        a *= max(dayMask, ambOverride);
      }
    }
    if (uFeatherEnabled > 0.5) {
      float cosAng = dot(normalize(vUnitPos), normalize(uFocusDirLocal));
      a *= smoothstep(uFeatherOuterCos, uFeatherInnerCos, cosAng);
    }
    if (a < 0.015) discard;
    gl_FragColor = vec4(rgb, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;function rc(e){let t=Math.PI*(1-2*e);return Math.atan(Math.sinh(t))*180/Math.PI}function ic(e,t){let n=Math.max(-85.0511,Math.min(85.0511,e))*Math.PI/180,r=1<<t,i=(1-Math.log(Math.tan(n)+1/Math.cos(n))/Math.PI)*.5*r;return Math.max(0,Math.min(r-1,Math.floor(i)))}function ac(e,t){let n=1<<t;return(Math.floor((e+180)/360*n)%n+n)%n}function oc(e,t,n,r){if(t<e.minZoom||t>e.maxZoom)return!1;if(!e.bounds)return!0;let{lat:i,lon:a}=function(e,t,n){let r=1<<e;return{lat:rc((n+.5)/r),lon:(t+.5)/r*360-180}}(t,n,r),o=e.bounds;return i>=o.minLat&&i<=o.maxLat&&a>=o.minLon&&a<=o.maxLon}function sc(e,t,n,i,a,o){let s=1<<e,c=e<=3?28:e<=5?16:e<=8?10:12,l=(c+1)*(c+1),u=new Float32Array(l*3),d=new Float32Array(l*2),f=[],p=new r,m=!!(a&&a.meanRadius>1e3),h=m&&a?i/a.meanRadius:1,g=m&&a?a.ellipsoidRadii.x:6378137,_=m&&a?a.ellipsoidRadii.y:6356752.3,v=m&&a?a.ellipsoidRadii.z:6378137,y=e>=9?Math.max(22,1100/1.65**(e-9)):0,b=0,x=0;for(let r=0;r<=c;r++){let l=r/c,f=rc((n+l)/s);for(let n=0;n<=c;n++){let r=n/c,S=(t+r)/s*360-180,C;if(j(f,S,p),m&&a){let t=Math.hypot(p.x*g,p.y*_,p.z*v);if(o||e>=9){let e=a.sampleSurfaceHeightMeters(p,8e4)??0;C=(t+Math.max(0,e)+y)*h}else C=(t*P.GLOBAL_MAP_OVERLAY+e*80)*h}else C=o||e>=9?i*(1.0012+Math.max(0,e-9)*2e-5):i*(1.0105+e*4e-5);u[b++]=p.x*C,u[b++]=p.y*C,u[b++]=p.z*C,d[x++]=r,d[x++]=1-l}}let S=c+1;for(let e=0;e<c;e++)for(let t=0;t<c;t++){let n=e*S+t,r=n+1,i=n+S,a=i+1;f.push(n,i,r,r,i,a)}let C=new O;return C.setAttribute(`position`,new w(u,3)),C.setAttribute(`uv`,new w(d,2)),C.setIndex(f),C}var cc=480,lc=24,uc=.068,dc=13,el=280,X=new r,tl=new r,nl=new r,rl=new r(1,0,0),il=new r,al=new r,ol=new r,sl=new r,Z=new r,cl=class{earthMesh=null;earthRadius=1;rootGroup;activeSessionKey=`off`;tiles=new Map;inFlight=0;frameCounter=0;boundOnStateChange;constructor(e){this.rootGroup=new a,this.rootGroup.name=`EarthMapOverlay`,this.rootGroup.visible=!1;let t=e.find(e=>e.data.name===`Earth`);t&&(this.earthMesh=t.mesh,this.earthRadius=t.data.radius||1,this.earthMesh.add(this.rootGroup)),this.boundOnStateChange=()=>this.syncFromState(),window.addEventListener(W,this.boundOnStateChange),this.syncFromState()}computeSessionKey(){return G.mapOverlay===`off`?G.autoHdSatellite?`autohd:${G.hdSatelliteSource}`:`off`:`overlay:${G.mapOverlay}`}syncFromState(){let e=this.computeSessionKey();e!==this.activeSessionKey&&(this.clearAllTiles(),this.activeSessionKey=e),this.activeSessionKey===`off`&&(this.rootGroup.visible=!1)}clearAllTiles(){for(let e of this.tiles.values())e.mesh&&(this.rootGroup.remove(e.mesh),e.mesh.geometry.dispose()),e.material?.dispose(),e.texture?.dispose();this.tiles.clear(),this.inFlight=0}resolveTileProvider(e,t,n,r,i){if(i&&t<dc)return{provider:Y.sat_sentinel2,fallback:Y.sat_esri};let a=e.fallbackId?Y[e.fallbackId]:null;return oc(e,t,n,r)?{provider:e,fallback:a}:a&&t>=a.minZoom&&t<=a.maxZoom?{provider:a,fallback:null}:{provider:e,fallback:a}}requestTile(e,t,n,r,i,a){let o=`${this.activeSessionKey}:${t}/${n}/${r}`,c=this.tiles.get(o);if(c)return c.lastUsed=this.frameCounter,c;let l={key:o,z:t,x:n,y:r,state:`loading`,readyAtMs:0,mesh:null,material:null,texture:null,lastUsed:this.frameCounter};if(this.inFlight>=lc)return l;let{provider:u,fallback:d}=this.resolveTileProvider(e,t,n,r,a);this.tiles.set(o,l),this.inFlight++;let f=this.activeSessionKey,p=!1,g=(e,c)=>{let u=new Image;u.crossOrigin=`anonymous`,u.onload=()=>{if(this.inFlight=Math.max(0,this.inFlight-1),this.activeSessionKey!==f||!this.tiles.has(o))return;let e=new s(u);e.colorSpace=te,e.minFilter=ee,e.magFilter=h,e.wrapS=E,e.wrapT=E,e.anisotropy=8,e.needsUpdate=!0;let c=de(this.earthMesh),d=c?.isS2Active()?c.getTileset():null,p=sc(t,n,r,this.earthRadius,d,i),g=new _({vertexShader:tc,fragmentShader:nc,uniforms:{uMap:{value:e},uOpacity:{value:G.mapOpacity},uCutawayEnabled:{value:+!!F.earthCutaway},uUseLighting:{value:+!!i},uFadeNight:{value:+!!i},uAmbientIntensity:{value:.12},uSunDirLocal:{value:rl.clone()},uColorSat:{value:1.06},uColorGamma:{value:1.06},uFeatherEnabled:{value:+!!a},uFocusDirLocal:{value:Z.clone()},uFeatherInnerCos:{value:.99},uFeatherOuterCos:{value:.98}},transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),v=new m(p,g);v.renderOrder=i?N.AUTO_HD_TILE_BASE+t*.01:N.GLOBAL_MAP_OVERLAY_BASE+Math.min(18,t)*.05,v.visible=!1,this.rootGroup.add(v),l.texture=e,l.material=g,l.mesh=v,l.readyAtMs=performance.now(),l.state=`ready`},u.onerror=()=>{c&&!p&&d&&t>=d.minZoom&&t<=d.maxZoom&&this.activeSessionKey===f&&this.tiles.has(o)?(p=!0,g(d.tileUrl(t,n,r),!1)):(this.inFlight=Math.max(0,this.inFlight-1),l.state=`error`)},u.src=e};return g(u.tileUrl(t,n,r),!!d),l}update(e,t,n){if(!this.earthMesh)return;if(this.activeSessionKey===`off`){this.rootGroup.visible=!1;return}let r=G.mapOverlay,i=r===`off`,a=Y[i?G.hdSatelliteSource:r];if(!a)return;this.frameCounter++,this.earthMesh.updateWorldMatrix(!0,!1),this.earthMesh.getWorldScale(tl);let o=this.earthRadius*Math.max(tl.x,tl.y,tl.z);if(o<=0){this.rootGroup.visible=!1;return}X.copy(e.position),this.earthMesh.worldToLocal(X);let s=X.length(),l=Math.max(1e-6,s/Math.max(this.earthRadius,1e-6)-1),u;if(i){if(l>=uc){this.rootGroup.visible=!1;return}let e=Math.max(0,Math.min(1,(uc-l)/.04000000000000001));u=e*e*(3-2*e)}else{if(l>14){this.rootGroup.visible=!1;return}if(u=G.mapOpacity,G.mapAutoFadeOnZoom){let e=Math.max(0,Math.min(1,(1.8-l)/1.45));u*=e}}if(u<.015){this.rootGroup.visible=!1;return}this.rootGroup.visible=!0,t?(t.getWorldPosition(nl),rl.copy(nl),this.earthMesh.worldToLocal(rl).normalize()):rl.set(1,.15,0).normalize();let d=Math.min(1,(n?.intensity??.05)*.65+.05),p=l;Z.copy(X).normalize(),e.getWorldDirection(il),al.copy(e.position).addScaledVector(il,o*.5),ol.copy(al),this.earthMesh.worldToLocal(ol),sl.copy(ol).sub(X).normalize();let m=X.dot(sl),h=X.lengthSq()-this.earthRadius*this.earthRadius,g=m*m-h;if(g>=0){let e=-m-Math.sqrt(g);e>0&&e<s*1.35&&(Z.copy(X).addScaledVector(sl,e).normalize(),p=Math.max(l,Math.min(l*2.5,e/Math.max(this.earthRadius,1e-6))))}let _=Math.asin(Math.max(-1,Math.min(1,Z.y)))*180/Math.PI,v=Math.atan2(-Z.z,Z.x)*180/Math.PI,y=a.fallbackId?Y[a.fallbackId]:null,b=!a.bounds||_>=a.bounds.minLat&&_<=a.bounds.maxLat&&v>=a.bounds.minLon&&v<=a.bounds.maxLon||!y?a.maxZoom:y.maxZoom,x=i?8:y?Math.min(a.minZoom,y.minZoom):a.minZoom,S=e instanceof c?f.degToRad(e.fov):f.degToRad(45),C=e instanceof c&&e.aspect>.2?e.aspect:16/9,w=Math.tan(f.degToRad(22.5))/Math.max(.05,Math.tan(S*.5)),T=Math.round(4.05-Math.log2(Math.max(1e-6,p/Math.max(.5,w)))),E=Math.max(x,Math.min(b,T));for(let e of this.tiles.values())e.mesh&&(e.mesh.visible=!1);let D=+!!F.earthCutaway,ee=+!!i,O=+!!i,te=i||!!(a.isSatellite&&E>=9),k=performance.now(),A=Math.max(0,Math.min(1,(l-.004)/.024)),ne=1+.08*A,re=1+.08*A,ie=1<<E,ae=p*Math.tan(S*.5),oe=ae*C,se=Math.hypot(oe,ae),ce=Math.max(.28,Math.cos(_*Math.PI/180)),j=2*Math.PI/ie*ce,le=Math.ceil(oe*1.24/Math.max(1e-6,j)),M=Math.ceil(ae*1.24/Math.max(1e-6,j)),N=E<=4?3:Math.max(4,Math.min(13,le)),P=E<=4?3:Math.max(3,Math.min(7,M)),ue=(Math.hypot(N,P)+.25)*j,de=Math.max(se*1.06,(Math.min(N,P)+.15)*j),et=Math.min(Math.PI*.48,Math.min(ue,de*1.18)),tt=Math.min(de,et*.88),I=Math.cos(et),nt=Math.cos(tt),rt=(e,t=1)=>{if(!e.mesh||!e.material)return;let n=i&&e.readyAtMs>0?Math.max(0,Math.min(1,(k-e.readyAtMs)/el)):1,r=u*n*t;r<.015||(e.mesh.visible=!0,e.material.uniforms.uOpacity.value=r,e.material.uniforms.uCutawayEnabled.value=D,e.material.uniforms.uUseLighting.value=ee,e.material.uniforms.uFadeNight.value=O,e.material.uniforms.uAmbientIntensity.value=d,e.material.uniforms.uSunDirLocal.value.copy(rl),e.material.uniforms.uColorSat.value=ne,e.material.uniforms.uColorGamma.value=re,e.material.uniforms.uFeatherEnabled.value=+!!i,e.material.uniforms.uFocusDirLocal.value.copy(Z),e.material.uniforms.uFeatherInnerCos.value=nt,e.material.uniforms.uFeatherOuterCos.value=I)},L=x;if(!i&&E<=L+1){let e=1<<L;for(let t=0;t<e;t++)for(let n=0;n<e;n++){let e=this.requestTile(a,L,n,t,!1,!1);e.state===`ready`&&rt(e)}}if(i||E>L){let e=ie,t=ac(v,E),n=ic(_,E),r=new Set,o=[];for(let e=-P;e<=P;e++)for(let t=-N;t<=N;t++){let n=t/Math.max(1,N),r=e/Math.max(1,P);E>4&&n*n+r*r>2.15||o.push({dx:t,dy:e,d2:t*t+e*e})}o.sort((e,t)=>e.d2-t.d2);for(let{dx:s,dy:c}of o){let o=n+c;if(o<0||o>=e)continue;let l=((t+s)%e+e)%e,u=this.requestTile(a,E,l,o,te,i),d=i&&u.state===`ready`&&k-u.readyAtMs<el;if(u.state===`ready`&&rt(u),u.state!==`ready`||d){let e=E-1,t=l>>1,n=o>>1,a=!1,s=i?Math.max(8,E-3):L;for(;e>=s;){let i=`${this.activeSessionKey}:${e}/${t}/${n}`,o=this.tiles.get(i);if(o&&o.state===`ready`){o.lastUsed=this.frameCounter,rt(o),a=!0;break}e===s&&u.state!==`ready`&&r.add(`${e}/${t}/${n}`),e--,t>>=1,n>>=1}!a&&!i&&E===L&&u.state!==`ready`&&r.add(`${L}/${l}/${o}`)}}for(let e of r){let[t,n,r]=e.split(`/`).map(Number);this.requestTile(a,t,n,r,te,i)}}if(this.tiles.size>cc){let e=Array.from(this.tiles.values()).sort((e,t)=>e.lastUsed-t.lastUsed),t=this.tiles.size-cc,n=0;for(let r of e){if(n>=t)break;!i&&r.z===L||r.state===`loading`||(r.mesh&&(this.rootGroup.remove(r.mesh),r.mesh.geometry.dispose()),r.material?.dispose(),r.texture?.dispose(),this.tiles.delete(r.key),n++)}}}dispose(){window.removeEventListener(W,this.boundOnStateChange),this.clearAllTiles(),this.earthMesh&&this.earthMesh.remove(this.rootGroup)}},ll={thermal:[[0,[24,34,88]],[.28,[34,128,178]],[.55,[86,206,124]],[.8,[252,202,56]],[1,[242,62,52]]],viridis:[[0,[58,15,92]],[.25,[59,82,139]],[.5,[33,145,140]],[.75,[94,201,98]],[1,[253,231,37]]],ocean:[[0,[14,38,74]],[.33,[20,108,158]],[.66,[44,198,212]],[1,[206,252,245]]],neon:[[0,[28,18,72]],[.33,[120,32,186]],[.66,[245,58,148]],[1,[255,224,102]]]};function ul(e,t){let n=Math.max(0,Math.min(1,t)),r=ll[e]??ll.thermal;for(let e=0;e<r.length-1;e++){let[t,i]=r[e],[a,o]=r[e+1];if(n>=t&&n<=a){let e=(n-t)/Math.max(1e-6,a-t);return[Math.round(i[0]+(o[0]-i[0])*e),Math.round(i[1]+(o[1]-i[1])*e),Math.round(i[2]+(o[2]-i[2])*e)]}}return r[r.length-1][1]}function dl(e){return`linear-gradient(90deg, ${(ll[e]??ll.thermal).map(([e,[t,n,r]])=>`rgb(${t},${n},${r}) ${Math.round(e*100)}%`).join(`, `)})`}function Q(e,t){return Number.isFinite(t)?e===`pop`?t>=1e9?`${(t/1e9).toFixed(2)} B`:t>=1e6?`${(t/1e6).toFixed(1)} M`:t>=1e3?`${(t/1e3).toFixed(1)} K`:`${Math.round(t)}`:e===`gdp`?`$${Math.round(t).toLocaleString()}`:e===`density`?`${t>=100?Math.round(t).toLocaleString():t.toFixed(1)} /km²`:e===`life`?`${t.toFixed(1)} yrs`:e===`renew`||e===`forest`||e===`internet`?`${t.toFixed(1)}%`:e===`co2`?`${t.toFixed(1)} t`:t.toFixed(1):`—`}function eu(e,t,n){let r=e.series[t];if(!r)return null;let i=Object.keys(r).map(Number).filter(Number.isFinite).sort((e,t)=>e-t);if(i.length===0)return null;if(n<=i[0])return r[String(i[0])];if(n>=i[i.length-1])return r[String(i[i.length-1])];for(let e=0;e<i.length-1;e++){let t=i[e],a=i[e+1];if(n>=t&&n<=a){let e=(n-t)/Math.max(1,a-t);return r[String(t)]*(1-e)+r[String(a)]*e}}return r[String(i[i.length-1])]}var tu=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vUnitPos;
  void main() {
    vUnitPos = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    #include <logdepthbuf_vertex>
  }
`,nu=`
  #include <common>
  #include <logdepthbuf_pars_fragment>
  uniform sampler2D uCountryIdMap;
  uniform sampler2D uLutPrev;
  uniform sampler2D uLutCurr;
  uniform float uMix;
  uniform float uOpacity;
  uniform float uHoverId;
  uniform float uMode; // 0 = off, 1 = country choropleth, 2 = solar time zones
  uniform float uCutawayEnabled;
  uniform float uTime;

  varying vec3 vUnitPos;

  void main() {
    #include <logdepthbuf_fragment>
    vec3 dir = normalize(vUnitPos);
    if (uCutawayEnabled > 0.5 && dir.x > 0.0 && dir.y > 0.0 && dir.z > 0.0) {
      discard;
    }
    if (uMode < 0.5 || uOpacity <= 0.005) discard;

    float lon = atan(-dir.z, dir.x); // -pi .. +pi
    float lat = asin(clamp(dir.y, -1.0, 1.0)); // -pi/2 .. +pi/2
    float u = (lon + 3.14159265359) / 6.28318530718;
    float v = (1.57079632679 - lat) / 3.14159265359;

    if (uMode > 1.5) {
      // Analytical 24 Solar Time-Zone Bands (15 deg each, centered on Greenwich 0 deg)
      float lonDeg = lon * 57.2957795;
      float band = floor((lonDeg + 7.5) / 15.0);
      float bandFrac = fract((lonDeg + 7.5) / 15.0);
      float parity = mod(band + 24.0, 2.0);
      vec3 cEven = vec3(0.08, 0.42, 0.78);
      vec3 cOdd  = vec3(0.14, 0.68, 0.86);
      vec3 col = mix(cEven, cOdd, parity);
      float edgeLine = smoothstep(0.018, 0.0, min(bandFrac, 1.0 - bandFrac));
      // Highlight Prime Meridian (UTC 0) in gold & International Date Line (180 deg) in magenta
      float primeGlow = smoothstep(0.75, 0.0, abs(lonDeg));
      float idlGlow = smoothstep(0.95, 0.0, abs(abs(lonDeg) - 180.0));
      col = mix(col, vec3(0.85, 0.96, 1.0), edgeLine * 0.55);
      col = mix(col, vec3(1.0, 0.86, 0.30), primeGlow * 0.9);
      col = mix(col, vec3(1.0, 0.35, 0.72), idlGlow * 0.85);
      float alpha = uOpacity * (0.28 + edgeLine * 0.36 + max(primeGlow, idlGlow) * 0.55);
      gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.9));
      return;
    }

    float cidNorm = texture2D(uCountryIdMap, vec2(u, v)).r;
    float cid = floor(cidNorm * 255.0 + 0.5);
    if (cid < 0.5) discard;

    float lutU = (cid + 0.5) / 256.0;
    vec4 c0 = texture2D(uLutPrev, vec2(lutU, 0.5));
    vec4 c1 = texture2D(uLutCurr, vec2(lutU, 0.5));
    vec4 col = mix(c0, c1, uMix);
    if (col.a < 0.02) discard;

    // Crisp hover highlight on the country currently under the cursor
    if (uHoverId > 0.5 && abs(cid - uHoverId) < 0.4) {
      float pulse = 0.78 + 0.22 * sin(uTime * 5.0);
      col.rgb = mix(col.rgb, vec3(1.0, 0.98, 0.82), 0.46 * pulse);
      col.a = min(1.0, col.a + 0.25);
    }

    gl_FragColor = vec4(col.rgb, col.a * uOpacity);
  }
`,ru=`whiterabbit:pcglobe-country-selected`,iu=null;function au(){return iu?.getSelectedCountry()??null}function ou(e){iu?.setSelectedCountry(e)}function su(e){iu?.flyToCountry(e)}function cu(e){if(!e||e.length!==2)return`🏳️`;let t=e.toUpperCase(),n=t.charCodeAt(0),r=t.charCodeAt(1);return n<65||n>90||r<65||r>90?`🏳️`:String.fromCodePoint(127462+(n-65),127462+(r-65))}var lu=class{earthMesh=null;earthRadius=1;controls;camera=null;mesh=null;material=null;countryIdTex=null;countryIdPixels=null;countryIdW=0;countryIdH=0;lutPrevData=new Uint8Array(1024);lutCurrData=new Uint8Array(1024);lutPrevTex;lutCurrTex;dataset=null;countryById=new Map;loading=!1;loaded=!1;mixProgress=1;elapsed=0;lastLegend=null;hoverId=0;selectedCountry=null;downX=0;downY=0;hoverCard;raycaster=new T;pointerNdc=new S;lastPointerMove=0;boundOnStateChange;boundOnPointerMove;boundOnPointerDown;boundOnPointerUp;constructor(e,t){this.controls=t,iu=this;let n=e.find(e=>e.data.name===`Earth`);n&&(this.earthMesh=n.mesh,this.earthRadius=n.data.radius||1),this.lutPrevTex=new A(this.lutPrevData,256,1,re),this.lutPrevTex.minFilter=k,this.lutPrevTex.magFilter=k,this.lutPrevTex.needsUpdate=!0,this.lutCurrTex=new A(this.lutCurrData,256,1,re),this.lutCurrTex.minFilter=k,this.lutCurrTex.magFilter=k,this.lutCurrTex.needsUpdate=!0,this.hoverCard=document.createElement(`div`),this.hoverCard.className=`pcglobe-hover-card`,this.hoverCard.style.display=`none`,document.body.appendChild(this.hoverCard),this.boundOnStateChange=()=>this.syncFromState(),this.boundOnPointerMove=e=>this.onPointerMove(e),this.boundOnPointerDown=e=>{this.downX=e.clientX,this.downY=e.clientY},this.boundOnPointerUp=e=>this.onPointerUp(e),window.addEventListener(W,this.boundOnStateChange),window.addEventListener(`pointermove`,this.boundOnPointerMove,{passive:!0}),window.addEventListener(`pointerdown`,this.boundOnPointerDown,{passive:!0}),window.addEventListener(`pointerup`,this.boundOnPointerUp,{passive:!0})}getLegendInfo(){return this.lastLegend}getCountries(){return this.dataset?.countries??[]}getSelectedCountry(){return this.selectedCountry}setSelectedCountry(e){this.selectedCountry=e,window.dispatchEvent(new CustomEvent(ru,{detail:{country:e}}))}flyToCountry(e){this.earthMesh&&this.camera&&I(this.earthMesh,this.earthRadius,e.lat,e.lon,e.name,this.camera,this.controls,1.75)}ensureMesh(){if(this.mesh||!this.earthMesh)return;let e=new y(this.earthRadius*P.PC_GLOBE,128,64),t=new A(new Uint8Array([0,0,0,255]),1,1,re);t.needsUpdate=!0,this.material=new _({vertexShader:tu,fragmentShader:nu,uniforms:{uCountryIdMap:{value:this.countryIdTex??t},uLutPrev:{value:this.lutPrevTex},uLutCurr:{value:this.lutCurrTex},uMix:{value:1},uOpacity:{value:G.pcGlobeOpacity},uHoverId:{value:0},uMode:{value:0},uCutawayEnabled:{value:0},uTime:{value:0}},transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1}),this.mesh=new m(e,this.material),this.mesh.name=`EarthPcGlobeChoropleth`,this.mesh.renderOrder=N.EARTH_PC_GLOBE,this.mesh.visible=!1,this.earthMesh.add(this.mesh)}async ensureLoaded(){if(!(this.loaded||this.loading)){this.loading=!0;try{let[e,t]=await Promise.all([fetch(`./assets/data/earth_pcglobe.json`).then(e=>e.ok?e.json():null),new Promise((e,t)=>{let n=new Image;n.crossOrigin=`anonymous`,n.onload=()=>e(n),n.onerror=t,n.src=`./assets/data/earth_country_ids.png`})]);if(e){this.dataset=e,this.countryById.clear();for(let e of this.dataset.countries)this.countryById.set(e.id,e)}let n=document.createElement(`canvas`);n.width=t.naturalWidth,n.height=t.naturalHeight;let r=n.getContext(`2d`,{willReadFrequently:!0});if(r){r.drawImage(t,0,0);let e=r.getImageData(0,0,n.width,n.height);this.countryIdPixels=e.data,this.countryIdW=n.width,this.countryIdH=n.height}let i=new s(t);i.flipY=!1,i.minFilter=k,i.magFilter=k,i.generateMipmaps=!1,i.wrapS=x,i.wrapT=E,i.needsUpdate=!0,this.countryIdTex=i,this.ensureMesh(),this.material&&(this.material.uniforms.uCountryIdMap.value=i),this.loaded=!0,this.rebuildLut(),window.dispatchEvent(new CustomEvent(W,{detail:G}))}catch{}finally{this.loading=!1}}}syncFromState(){let e=G.pcGlobeMetric;e===`none`?(this.mesh&&(this.mesh.visible=!1),this.hoverCard.style.display=`none`,this.lastLegend=null):(this.ensureMesh(),this.mesh&&(this.mesh.visible=!0),this.material&&(this.material.uniforms.uOpacity.value=G.pcGlobeOpacity,this.material.uniforms.uMode.value=e===`timezones`?2:1),e===`timezones`?this.lastLegend={metricLabel:`Solar Time Zones (UTC −12 … +12)`,unit:`UTC`,minLabel:`UTC−12`,midLabel:`UTC 0 (Greenwich)`,maxLabel:`UTC+12`,gradientCss:`linear-gradient(90deg, #146bc7 0%, #24addb 48%, #ffdb4d 50%, #24addb 52%, #ff59b8 100%)`,topCountries:[]}:this.loaded?this.rebuildLut():this.ensureLoaded())}rebuildLut(){if(!this.dataset)return;let e=G.pcGlobeMetric;if(e===`none`||e===`timezones`)return;let t=this.dataset.metrics.find(t=>t.id===e),n=G.pcGlobeYear,r=G.pcGlobePalette,i=t?.scale===`log`;this.lutPrevData.set(this.lutCurrData),this.lutPrevTex.needsUpdate=!0,this.lutCurrData.fill(0);let a=[];for(let t of this.dataset.countries){let r=eu(t,e,n);r!==null&&Number.isFinite(r)&&(!i||r>0)&&a.push({country:t,value:r})}if(a.length===0)return;a.sort((e,t)=>e.value-t.value);let o=Math.floor(a.length*.02),s=Math.min(a.length-1,Math.floor(a.length*.98)),c=a[o].value,l=Math.max(a[s].value,c+1e-6),u=e=>{if(i){let t=Math.log10(Math.max(c,.001)),n=Math.log10(Math.max(l,.01));return Math.max(0,Math.min(1,(Math.log10(Math.max(e,.001))-t)/Math.max(1e-6,n-t)))}return Math.max(0,Math.min(1,(e-c)/(l-c)))};for(let{country:e,value:t}of a){let[n,i,a]=ul(r,u(t)),o=e.id*4;this.lutCurrData[o]=n,this.lutCurrData[o+1]=i,this.lutCurrData[o+2]=a,this.lutCurrData[o+3]=240}for(let e of this.dataset.countries){let t=e.id*4;this.lutCurrData[t+3]===0&&(this.lutCurrData[t]=68,this.lutCurrData[t+1]=82,this.lutCurrData[t+2]=104,this.lutCurrData[t+3]=115)}this.lutCurrTex.needsUpdate=!0,this.mixProgress=0;let d=i?Math.sqrt(c*l):.5*(c+l),f=[...a].sort((e,t)=>t.value-e.value);this.lastLegend={metricLabel:`${t?.label??e} (${n})`,unit:t?.unit??``,minLabel:Q(e,c),midLabel:Q(e,d),maxLabel:Q(e,l),gradientCss:dl(r),topCountries:f.slice(0,6).map((t,n)=>({country:t.country,value:t.value,formatted:Q(e,t.value),rank:n+1}))}}pickCountryAtClientPos(e,t){if(!this.mesh||!this.mesh.visible||!this.camera||!this.countryIdPixels)return null;this.pointerNdc.x=e/window.innerWidth*2-1,this.pointerNdc.y=-(t/window.innerHeight)*2+1,this.raycaster.setFromCamera(this.pointerNdc,this.camera);let n=this.raycaster.intersectObject(this.mesh,!1);if(n.length===0)return null;let r=this.mesh.worldToLocal(n[0].point.clone()).normalize();if(F.earthCutaway&&r.x>0&&r.y>0&&r.z>0)return null;let i=Math.atan2(-r.z,r.x),a=Math.asin(Math.max(-1,Math.min(1,r.y))),o=(i+Math.PI)/(2*Math.PI),s=(Math.PI*.5-a)/Math.PI,c=Math.max(0,Math.min(this.countryIdW-1,Math.floor(o*this.countryIdW))),l=Math.max(0,Math.min(this.countryIdH-1,Math.floor(s*this.countryIdH))),u=this.countryIdPixels[(l*this.countryIdW+c)*4];return u?this.countryById.get(u)??null:null}onPointerUp(e){if(!this.mesh||!this.mesh.visible||G.pcGlobeMetric===`none`||G.pcGlobeMetric===`timezones`)return;let t=e.target;if(t&&t.tagName!==`CANVAS`||Math.hypot(e.clientX-this.downX,e.clientY-this.downY)>6)return;let n=this.pickCountryAtClientPos(e.clientX,e.clientY);n&&this.setSelectedCountry(n)}onPointerMove(e){if(!this.mesh||!this.mesh.visible||!this.camera||!this.countryIdPixels||G.pcGlobeMetric===`none`||G.pcGlobeMetric===`timezones`){this.hoverCard.style.display=`none`,this.hoverId=0;return}let t=e.target;if(t&&t.tagName!==`CANVAS`){this.hoverCard.style.display=`none`,this.hoverId=0;return}let n=performance.now();if(n-this.lastPointerMove<45)return;this.lastPointerMove=n;let r=this.pickCountryAtClientPos(e.clientX,e.clientY);if(!r){this.hoverCard.style.display=`none`,this.hoverId=0;return}this.hoverId=r.id;let i=G.pcGlobeMetric,a=G.pcGlobeYear,o=eu(r,i,a),s=this.dataset?.metrics.find(e=>e.id===i);this.hoverCard.innerHTML=J`
      <div class="pcglobe-hc-head">
        <strong>${cu(r.iso2)} ${r.name}</strong>
        <span class="pcglobe-hc-code">${r.iso3}</span>
      </div>
      <div class="pcglobe-hc-sub">${r.capital?`${r.capital} · `:``}${r.region||r.continent}</div>
      <div class="pcglobe-hc-val">
        <span>${s?.label??i} (${a})</span>
        <strong>${o===null?`No data`:Q(i,o)}</strong>
      </div>
    `,this.hoverCard.style.display=`block`;let c=Math.min(window.innerWidth-230,e.clientX+16),l=Math.min(window.innerHeight-105,e.clientY+14);this.hoverCard.style.transform=`translate3d(${c}px, ${l}px, 0)`}update(e,t){if(this.camera=e,!this.mesh||!this.mesh.visible||!this.material)return;let n=Math.min(.1,Math.max(.001,t));this.elapsed+=n,this.mixProgress<1&&(this.mixProgress=Math.min(1,this.mixProgress+n*2.6)),this.material.uniforms.uMix.value=this.mixProgress,this.material.uniforms.uOpacity.value=G.pcGlobeOpacity,this.material.uniforms.uHoverId.value=this.hoverId||this.selectedCountry?.id||0,this.material.uniforms.uCutawayEnabled.value=+!!F.earthCutaway,this.material.uniforms.uTime.value=this.elapsed}dispose(){window.removeEventListener(W,this.boundOnStateChange),window.removeEventListener(`pointermove`,this.boundOnPointerMove),window.removeEventListener(`pointerdown`,this.boundOnPointerDown),window.removeEventListener(`pointerup`,this.boundOnPointerUp),this.hoverCard.remove(),this.mesh&&this.earthMesh&&this.earthMesh.remove(this.mesh),this.mesh?.geometry.dispose(),this.material?.dispose(),this.countryIdTex?.dispose(),this.lutPrevTex.dispose(),this.lutCurrTex.dispose()}},uu=`https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson`;function du(e){return new _({uniforms:{uOpacity:{value:e},uCutawayEnabled:{value:0}},vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      attribute vec3 aColor;
      varying vec3 vColor;
      varying vec3 vUnitPos;
      void main() {
        vColor = aColor;
        vUnitPos = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        #include <logdepthbuf_vertex>
      }
    `,fragmentShader:`
      #include <logdepthbuf_pars_fragment>
      uniform float uOpacity;
      uniform float uCutawayEnabled;
      varying vec3 vColor;
      varying vec3 vUnitPos;
      void main() {
        #include <logdepthbuf_fragment>
        if (uCutawayEnabled > 0.5 && vUnitPos.x > 0.0 && vUnitPos.y > 0.0 && vUnitPos.z > 0.0) {
          discard;
        }
        gl_FragColor = vec4(vColor, uOpacity);
      }
    `,transparent:!0,depthWrite:!1,blending:2})}function ed(){return new _({uniforms:{uTime:{value:0},uCutawayEnabled:{value:0},uPixelRatio:{value:Math.min(window.devicePixelRatio||1,2)}},vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vPhase;
      varying vec3 vUnitPos;
      void main() {
        vColor = aColor;
        vPhase = fract(uTime * 0.55 + aPhase);
        vUnitPos = normalize(position);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
        float dist = max(0.25, -mvPos.z);
        gl_PointSize = clamp((aSize * 28.0 / dist) * uPixelRatio, 5.0, 44.0);
        #include <logdepthbuf_vertex>
      }
    `,fragmentShader:`
      #include <logdepthbuf_pars_fragment>
      uniform float uCutawayEnabled;
      varying vec3 vColor;
      varying float vPhase;
      varying vec3 vUnitPos;
      void main() {
        #include <logdepthbuf_fragment>
        if (uCutawayEnabled > 0.5 && vUnitPos.x > 0.0 && vUnitPos.y > 0.0 && vUnitPos.z > 0.0) {
          discard;
        }
        vec2 uv = gl_PointCoord * 2.0 - 1.0;
        float r = length(uv);
        if (r > 1.0) discard;
        // Bright epicenter core + expanding seismic ripple ring
        float core = exp(-r * r * 26.0);
        float ringR = 0.22 + vPhase * 0.72;
        float ring = smoothstep(0.11, 0.0, abs(r - ringR)) * (1.0 - vPhase);
        float alpha = clamp(core * 0.95 + ring * 0.85, 0.0, 1.0);
        vec3 col = mix(vColor, vec3(1.0, 0.98, 0.92), core * 0.65);
        gl_FragColor = vec4(col, alpha);
      }
    `,transparent:!0,depthWrite:!1,blending:2})}function td(n,i,a,o,s){let c=[],l=[],u=new r,d=new r,f=new b;for(let e of n){if(o&&e.col)try{f.set(e.col),f.lerp(new b(6746367),.35)}catch{f.copy(a)}else f.copy(a);let t=e.c;for(let e=0;e<t.length-1;e++){let[n,r]=t[e],[a,o]=t[e+1];Math.abs(a-n)>120||(j(r,n,u).multiplyScalar(i),j(o,a,d).multiplyScalar(i),c.push(u.x,u.y,u.z,d.x,d.y,d.z),l.push(f.r,f.g,f.b,f.r,f.g,f.b))}}let p=new O;p.setAttribute(`position`,new t(c,3)),p.setAttribute(`aColor`,new t(l,3));let m=du(s),h=new e(p,m);return h.frustumCulled=!1,h.renderOrder=N.EARTH_SCIENCE_LINES,{mesh:h,material:m}}var nd=null,rd=[{n:`Vredefort`,country:`South Africa`,lat:-27,lon:27.5,diamKm:160,ageMa:`2,023 Ma`},{n:`Chicxulub`,country:`Mexico`,lat:21.33,lon:-89.5,diamKm:150,ageMa:`66 Ma`},{n:`Sudbury`,country:`Canada`,lat:46.6,lon:-81.18,diamKm:130,ageMa:`1,849 Ma`},{n:`Popigai`,country:`Russia`,lat:71.65,lon:111.18,diamKm:90,ageMa:`35.7 Ma`},{n:`Acraman`,country:`Australia`,lat:-32.02,lon:135.45,diamKm:90,ageMa:`580 Ma`},{n:`Manicouagan`,country:`Canada`,lat:51.38,lon:-68.7,diamKm:85,ageMa:`214 Ma`},{n:`Morokweng`,country:`South Africa`,lat:-26.47,lon:23.53,diamKm:70,ageMa:`145 Ma`},{n:`Kara`,country:`Russia`,lat:69.1,lon:64.15,diamKm:65,ageMa:`70.3 Ma`},{n:`Siljan`,country:`Sweden`,lat:61.03,lon:14.87,diamKm:52,ageMa:`377 Ma`},{n:`Chesapeake Bay`,country:`USA`,lat:37.28,lon:-76.02,diamKm:40,ageMa:`35.5 Ma`},{n:`Nördlinger Ries`,country:`Germany`,lat:48.88,lon:10.62,diamKm:24,ageMa:`14.8 Ma`},{n:`Gosses Bluff`,country:`Australia`,lat:-23.82,lon:132.32,diamKm:22,ageMa:`142 Ma`},{n:`Bosumtwi`,country:`Ghana`,lat:6.5,lon:-1.42,diamKm:10.5,ageMa:`1.07 Ma`},{n:`Pingualuit`,country:`Canada`,lat:61.28,lon:-73.66,diamKm:3.4,ageMa:`1.4 Ma`},{n:`Roter Kamm`,country:`Namibia`,lat:-27.77,lon:16.3,diamKm:2.5,ageMa:`3.7 Ma`},{n:`Lonar`,country:`India`,lat:19.98,lon:76.51,diamKm:1.8,ageMa:`0.05 Ma`},{n:`Barringer (Meteor Crater)`,country:`USA`,lat:35.03,lon:-111.02,diamKm:1.2,ageMa:`0.05 Ma`},{n:`Wolfe Creek`,country:`Australia`,lat:-19.17,lon:127.8,diamKm:.9,ageMa:`0.12 Ma`}];function id(e,t,n){nd?.flyToLatLon(e,t,n)}var ad=class{earthMesh=null;earthRadius=1;controls;camera=null;rootGroup;platesObj=null;cablesObj=null;volcanoesObj=null;quakesObj=null;cratersObj=null;scienceData=null;loadingStatic=!1;quakesSummary={status:`idle`,count:0,strongest:null,topQuakes:[],updatedAt:0};elapsed=0;boundOnStateChange;constructor(e,t){this.controls=t,nd=this,this.rootGroup=new a,this.rootGroup.name=`EarthScienceLayers`;let n=e.find(e=>e.data.name===`Earth`);n&&(this.earthMesh=n.mesh,this.earthRadius=n.data.radius||1,this.earthMesh.add(this.rootGroup)),this.boundOnStateChange=()=>this.syncFromState(),window.addEventListener(W,this.boundOnStateChange)}getEarthquakeSummary(){return this.quakesSummary}getVolcanoes(){return this.scienceData?.volcanoes??[]}flyToLatLon(e,t,n){this.earthMesh&&this.camera&&I(this.earthMesh,this.earthRadius,e,t,n,this.camera,this.controls,1.5)}async ensureStaticLoaded(){if(!(this.scienceData||this.loadingStatic)){this.loadingStatic=!0;try{let e=await fetch(`./assets/data/earth_science.json`);if(!e.ok)return;this.scienceData=await e.json(),this.buildStaticMeshes(),this.syncFromState(),window.dispatchEvent(new CustomEvent(W,{detail:G}))}catch{}finally{this.loadingStatic=!1}}}buildStaticMeshes(){if(this.scienceData&&(!this.platesObj&&this.scienceData.plates.length>0&&(this.platesObj=td(this.scienceData.plates,this.earthRadius*P.TECTONIC_PLATES,new b(`#ff8c38`),!1,.85),this.platesObj.mesh.visible=G.showTectonicPlates,this.rootGroup.add(this.platesObj.mesh)),!this.cablesObj&&this.scienceData.cables.length>0&&(this.cablesObj=td(this.scienceData.cables,this.earthRadius*P.SUBMARINE_CABLES,new b(`#00e5ff`),!0,.62),this.cablesObj.mesh.visible=G.showSubmarineCables,this.rootGroup.add(this.cablesObj.mesh)),!this.volcanoesObj&&this.scienceData.volcanoes.length>0)){let e=this.scienceData.volcanoes.length,t=new Float32Array(e*3),n=new Float32Array(e*3),i=new Float32Array(e),a=new Float32Array(e),o=new r,s=new b(`#ff4d24`),c=new b(`#ff9d2e`);for(let r=0;r<e;r++){let e=this.scienceData.volcanoes[r];j(e.lat,e.lon,o).multiplyScalar(this.earthRadius*P.VOLCANOES),t[r*3]=o.x,t[r*3+1]=o.y,t[r*3+2]=o.z;let l=e.el>3500?s:c;n[r*3]=l.r,n[r*3+1]=l.g,n[r*3+2]=l.b,i[r]=.85+Math.min(1,e.el/6e3)*.55,a[r]=r*.137%1}let l=new O;l.setAttribute(`position`,new w(t,3)),l.setAttribute(`aColor`,new w(n,3)),l.setAttribute(`aSize`,new w(i,1)),l.setAttribute(`aPhase`,new w(a,1));let u=ed(),d=new C(l,u);d.frustumCulled=!1,d.renderOrder=N.EARTH_VOLCANO_POINTS,d.visible=G.showVolcanoes,this.rootGroup.add(d),this.volcanoesObj={points:d,material:u}}}async ensureQuakesLoaded(){let e=Date.now();if(!(this.quakesSummary.status===`loading`||this.quakesSummary.status===`ready`&&e-this.quakesSummary.updatedAt<3e5)){this.quakesSummary={...this.quakesSummary,status:`loading`};try{let t=await fetch(uu);if(!t.ok)throw Error(`HTTP ${t.status}`);let n=await t.json(),r=[];for(let t of n.features??[]){let n=t.geometry?.coordinates,i=Number(t.properties?.mag);n&&Number.isFinite(i)&&r.push({id:String(t.id??r.length),mag:i,place:String(t.properties?.place??`Unknown`),lon:n[0],lat:n[1],depthKm:Number.isFinite(n[2])?n[2]:10,timeMs:Number(t.properties?.time??e)})}r.sort((e,t)=>t.mag-e.mag),this.quakesSummary={status:`ready`,count:r.length,strongest:r[0]??null,topQuakes:r.slice(0,6),updatedAt:e},this.buildQuakesMesh(r.slice(0,500)),window.dispatchEvent(new CustomEvent(W,{detail:G}))}catch{this.quakesSummary={...this.quakesSummary,status:`error`}}}}buildQuakesMesh(e){if(this.quakesObj&&=(this.rootGroup.remove(this.quakesObj.points),this.quakesObj.points.geometry.dispose(),this.quakesObj.material.dispose(),null),e.length===0)return;let t=e.length,n=new Float32Array(t*3),i=new Float32Array(t*3),a=new Float32Array(t),o=new Float32Array(t),s=new r,c=new b(`#ffe066`),l=new b(`#ff8822`),u=new b(`#ff2244`);for(let r=0;r<t;r++){let t=e[r];j(t.lat,t.lon,s).multiplyScalar(this.earthRadius*P.EARTHQUAKES),n[r*3]=s.x,n[r*3+1]=s.y,n[r*3+2]=s.z;let d=t.mag>=5.5?u:t.mag>=4.2?l:c;i[r*3]=d.r,i[r*3+1]=d.g,i[r*3+2]=d.b,a[r]=.55+Math.max(0,t.mag-2.5)*.42,o[r]=r*.213%1}let d=new O;d.setAttribute(`position`,new w(n,3)),d.setAttribute(`aColor`,new w(i,3)),d.setAttribute(`aSize`,new w(a,1)),d.setAttribute(`aPhase`,new w(o,1));let f=ed(),p=new C(d,f);p.frustumCulled=!1,p.renderOrder=N.EARTH_QUAKE_POINTS,p.visible=G.showEarthquakes,this.rootGroup.add(p),this.quakesObj={points:p,material:f}}ensureCratersBuilt(){if(this.cratersObj||!this.earthMesh)return;let n=rd.length,i=new Float32Array(n*3),a=new Float32Array(n*3),o=new Float32Array(n),s=new Float32Array(n),c=[],l=[],u=new b(`#ff70ff`),d=new b(`#ffd055`),f=new r,p=new r(0,1,0),m=new r,h=new r,g=new r,_=new r,v=this.earthRadius*P.IMPACT_CRATERS;for(let e=0;e<n;e++){let t=rd[e];j(t.lat,t.lon,f),i[e*3]=f.x*v,i[e*3+1]=f.y*v,i[e*3+2]=f.z*v;let n=t.diamKm>=60?u:d;a[e*3]=n.r,a[e*3+1]=n.g,a[e*3+2]=n.b,o[e]=t.diamKm>=100?1.45:t.diamKm>=20?1.1:.85,s[e]=e*.17%1,m.crossVectors(p,f),m.lengthSq()<1e-4&&m.set(1,0,0),m.normalize(),h.crossVectors(f,m).normalize();let r=Math.max(.012,Math.min(.055,t.diamKm/6371*1.9+.012));for(let e=0;e<28;e++){let t=e/28*Math.PI*2,i=(e+1)/28*Math.PI*2;g.copy(f).addScaledVector(m,Math.cos(t)*r).addScaledVector(h,Math.sin(t)*r).normalize().multiplyScalar(v),_.copy(f).addScaledVector(m,Math.cos(i)*r).addScaledVector(h,Math.sin(i)*r).normalize().multiplyScalar(v),c.push(g.x,g.y,g.z,_.x,_.y,_.z),l.push(n.r,n.g,n.b,n.r,n.g,n.b)}}let y=new O;y.setAttribute(`position`,new t(c,3)),y.setAttribute(`aColor`,new t(l,3));let x=du(.88),S=new e(y,x);S.frustumCulled=!1,S.renderOrder=N.EARTH_CRATER_RINGS,S.visible=G.showImpactCraters,this.rootGroup.add(S);let T=new O;T.setAttribute(`position`,new w(i,3)),T.setAttribute(`aColor`,new w(a,3)),T.setAttribute(`aSize`,new w(o,1)),T.setAttribute(`aPhase`,new w(s,1));let E=ed(),D=new C(T,E);D.frustumCulled=!1,D.renderOrder=N.EARTH_QUAKE_POINTS,D.visible=G.showImpactCraters,this.rootGroup.add(D),this.cratersObj={rings:S,ringMat:x,points:D,pointMat:E}}syncFromState(){(G.showTectonicPlates||G.showSubmarineCables||G.showVolcanoes)&&!this.scienceData&&this.ensureStaticLoaded(),G.showEarthquakes&&this.ensureQuakesLoaded(),G.showImpactCraters&&this.ensureCratersBuilt(),this.platesObj&&(this.platesObj.mesh.visible=G.showTectonicPlates),this.cablesObj&&(this.cablesObj.mesh.visible=G.showSubmarineCables),this.volcanoesObj&&(this.volcanoesObj.points.visible=G.showVolcanoes),this.quakesObj&&(this.quakesObj.points.visible=G.showEarthquakes),this.cratersObj&&(this.cratersObj.rings.visible=G.showImpactCraters,this.cratersObj.points.visible=G.showImpactCraters)}update(e,t){if(this.camera=e,!(G.showTectonicPlates||G.showSubmarineCables||G.showVolcanoes||G.showEarthquakes||G.showImpactCraters))return;this.elapsed+=Math.min(.1,Math.max(.001,t));let n=+!!F.earthCutaway;this.platesObj&&(this.platesObj.material.uniforms.uCutawayEnabled.value=n),this.cablesObj&&(this.cablesObj.material.uniforms.uCutawayEnabled.value=n),this.volcanoesObj&&(this.volcanoesObj.material.uniforms.uCutawayEnabled.value=n,this.volcanoesObj.material.uniforms.uTime.value=this.elapsed*.6),this.quakesObj&&(this.quakesObj.material.uniforms.uCutawayEnabled.value=n,this.quakesObj.material.uniforms.uTime.value=this.elapsed),this.cratersObj&&(this.cratersObj.ringMat.uniforms.uCutawayEnabled.value=n,this.cratersObj.pointMat.uniforms.uCutawayEnabled.value=n,this.cratersObj.pointMat.uniforms.uTime.value=this.elapsed*.45)}dispose(){window.removeEventListener(W,this.boundOnStateChange),this.earthMesh&&this.earthMesh.remove(this.rootGroup),this.platesObj?.mesh.geometry.dispose(),this.platesObj?.material.dispose(),this.cablesObj?.mesh.geometry.dispose(),this.cablesObj?.material.dispose(),this.volcanoesObj?.points.geometry.dispose(),this.volcanoesObj?.material.dispose(),this.quakesObj?.points.geometry.dispose(),this.quakesObj?.material.dispose(),this.cratersObj?.rings.geometry.dispose(),this.cratersObj?.ringMat.dispose(),this.cratersObj?.points.geometry.dispose(),this.cratersObj?.pointMat.dispose()}},$=(e,t=18)=>`<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${e}</svg>`,od={explorer:$(`<circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/><path d="M11 8v6M8 11h6" stroke-width="1.4" opacity="0.7"/>`),radar:$(`<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5" opacity="0.6"/><line x1="12" y1="3" x2="12" y2="21" opacity="0.45"/><line x1="3" y1="12" x2="21" y2="12" opacity="0.45"/><path d="M12 12l5.2-5.2" stroke-width="2"/>`),objects:$(`<circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="11"/><circle cx="12" cy="8" r="0.8" fill="currentColor" stroke="none"/>`),time:$(`<circle cx="12" cy="13" r="8"/><polyline points="12 9 12 13 15 15"/><line x1="9.5" y1="2.5" x2="14.5" y2="2.5"/><line x1="12" y1="2.5" x2="12" y2="5"/>`),visuals:$(`<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>`),navigation:$(`<polygon points="12 3 19.5 20 12 16.2 4.5 20 12 3"/><line x1="12" y1="3" x2="12" y2="16.2" opacity="0.5"/>`),home:$(`<path d="M3.5 11L12 3.8l8.5 7.2"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5.5h4V20"/>`),music:$(`<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>`),vr:$(`<rect x="2.5" y="7" width="19" height="10" rx="3"/><path d="M9.5 17l1.8-2.6a1 1 0 0 1 1.4 0L14.5 17"/><circle cx="8" cy="12" r="1.4"/><circle cx="16" cy="12" r="1.4"/>`),fullscreen:$(`<polyline points="4 9 4 4 9 4"/><polyline points="20 9 20 4 15 4"/><polyline points="4 15 4 20 9 20"/><polyline points="20 15 20 20 15 20"/>`)},sd={search:$(`<circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/>`,14),sparkle:$(`<path d="M12 2l2.1 6.4L20.5 10.5l-6.4 2.1L12 19l-2.1-6.4L3.5 10.5l6.4-2.1L12 2z"/>`,14),passport:$(`<circle cx="12" cy="12" r="9"/><polygon points="12 6.8 13.5 10.2 17.2 10.5 14.4 12.9 15.3 16.5 12 14.5 8.7 16.5 9.6 12.9 6.8 10.5 10.5 10.2 12 6.8" stroke-width="1.4"/>`,14),cutaway:$(`<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5V12h8.5"/><circle cx="12" cy="12" r="3" opacity="0.65"/>`,14),surface:$(`<path d="M3 18.5c3-2.2 6-3.2 9-3.2s6 1 9 3.2"/><path d="M12 4v8"/><polyline points="8.5 8.5 12 12 15.5 8.5"/>`,14),atlas:$(`<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><line x1="3" y1="12" x2="21" y2="12"/>`,14),labels:$(`<path d="M20.5 11.5l-8.5 8.5a2 2 0 0 1-2.8 0L3.5 14.3a2 2 0 0 1 0-2.8L12 3h6.5a2 2 0 0 1 2 2v6.5z"/><circle cx="16.2" cy="7.8" r="1.2" fill="currentColor" stroke="none"/>`,14),measure:$(`<path d="M3.5 16.5l13-13 4 4-13 13-4-4z"/><line x1="8" y1="12" x2="10.2" y2="14.2"/><line x1="11.5" y1="8.5" x2="13.2" y2="10.2"/><line x1="15" y1="5" x2="17.2" y2="7.2"/>`,14),info:$(`<circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="11"/><circle cx="12" cy="8" r="0.8" fill="currentColor" stroke="none"/>`,14),exit:$(`<line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>`,13),sun:$(`<circle cx="12" cy="12" r="4.2"/><line x1="12" y1="2.5" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="21.5"/><line x1="2.5" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="21.5" y2="12"/><line x1="5.3" y1="5.3" x2="7.1" y2="7.1"/><line x1="16.9" y1="16.9" x2="18.7" y2="18.7"/><line x1="18.7" y1="5.3" x2="16.9" y2="7.1"/><line x1="7.1" y1="16.9" x2="5.3" y2="18.7"/>`,14),saturn:$(`<circle cx="12" cy="12" r="4.8"/><ellipse cx="12" cy="12" rx="10.2" ry="3.4" transform="rotate(-24 12 12)"/>`,14),tour:$(`<polygon points="7 5 19 12 7 19 7 5"/>`,13),settings:$(`<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>`,16),resetLayout:$(`<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>`,14),camera:$(`<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>`,14),help:$(`<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 1c0 1.8-2.5 2.3-2.5 3.8"/><circle cx="12" cy="17.2" r="0.8" fill="currentColor" stroke="none"/>`,14),play:$(`<polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/>`,11),pause:$(`<rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/>`,11)},cd={bodies:$(`<circle cx="12" cy="12" r="4.8"/><ellipse cx="12" cy="12" rx="10.2" ry="3.4" transform="rotate(-22 12 12)"/>`,15),earth:$(`<circle cx="12" cy="12" r="8.8"/><ellipse cx="12" cy="12" rx="4.2" ry="8.8"/><line x1="3.2" y1="12" x2="20.8" y2="12"/>`,15),orbits:$(`<ellipse cx="12" cy="12" rx="9.5" ry="4.5" transform="rotate(-24 12 12)"/><circle cx="12" cy="12" r="2.2"/><circle cx="18.6" cy="8.8" r="1.4" fill="currentColor" stroke="none"/>`,15),magnetic:$(`<path d="M6 4v7a6 6 0 0 0 12 0V4"/><line x1="4" y1="7" x2="8" y2="7"/><line x1="16" y1="7" x2="20" y2="7"/>`,15),guides:$(`<circle cx="12" cy="12" r="8.5" stroke-dasharray="2.5 2.5"/><line x1="12" y1="2.5" x2="12" y2="21.5"/><line x1="2.5" y1="12" x2="21.5" y2="12"/>`,15),stars:$(`<path d="M12 2.5l2 5.8 5.8 2-5.8 2-2 5.8-2-5.8-5.8-2 5.8-2 2-5.8z"/><circle cx="19" cy="18.5" r="1.1" fill="currentColor" stroke="none"/>`,15),asterisms:$(`<circle cx="5" cy="17" r="1.6"/><circle cx="10.5" cy="9.5" r="1.6"/><circle cx="16.5" cy="12" r="1.6"/><circle cx="19.5" cy="5.5" r="1.6"/><path d="M6.2 15.6l3.3-4.6M12 10.2l3.1 1.2M17.3 10.6l1.6-3.7" stroke-width="1.4"/>`,15),system:$(`<circle cx="12" cy="12" r="4"/><line x1="12" y1="2.5" x2="12" y2="5.2"/><line x1="12" y1="18.8" x2="12" y2="21.5"/><line x1="2.5" y1="12" x2="5.2" y2="12"/><line x1="18.8" y1="12" x2="21.5" y2="12"/><line x1="5.3" y1="5.3" x2="7.2" y2="7.2"/><line x1="16.8" y1="16.8" x2="18.7" y2="18.7"/><line x1="18.7" y1="5.3" x2="16.8" y2="7.2"/><line x1="7.2" y1="16.8" x2="5.3" y2="18.7"/>`,15),find:$(`<circle cx="11" cy="11" r="6.8"/><line x1="20" y1="20" x2="15.8" y2="15.8"/>`,15),missions:$(`<path d="M14.5 4.5c2.6-.5 4.8-.3 5.2.1.4.4.6 2.6.1 5.2-1 3.5-4.3 6.8-7.8 7.8l-3.6-3.6c1-3.5 4.3-6.8 6.1-9.5z"/><path d="M8.4 14l-3.2.8-.8 3.2 3.2-.8.8-3.2z"/><circle cx="15" cy="9" r="1.3"/>`,15),events:$(`<rect x="3.5" y="5" width="17" height="15.5" rx="2.2"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="16" y1="3" x2="16" y2="7"/><line x1="3.5" y1="10" x2="20.5" y2="10"/>`,15),tours:$(`<rect x="3" y="5" width="18" height="14" rx="2.5"/><polygon points="10 9 15.8 12 10 15 10 9"/>`,15),pcglobe:$(`<line x1="4" y1="19" x2="20" y2="19"/><rect x="5.5" y="11.5" width="3" height="7.5" rx="0.6"/><rect x="10.5" y="7" width="3" height="12" rx="0.6"/><rect x="15.5" y="9.5" width="3" height="9.5" rx="0.6"/>`,14),maps:$(`<polygon points="3.5 6.5 9 4 15 6.5 20.5 4 20.5 17.5 15 20 9 17.5 3.5 20 3.5 6.5"/><line x1="9" y1="4" x2="9" y2="17.5"/><line x1="15" y1="6.5" x2="15" y2="20"/>`,14),science:$(`<path d="M9.5 3.5h5"/><path d="M10.5 3.5v5.5L5.2 18.2A1.6 1.6 0 0 0 6.6 20.5h10.8a1.6 1.6 0 0 0 1.4-2.3L13.5 9V3.5"/>`,14),borders:$(`<path d="M4 6h16M4 12h16M4 18h16" stroke-dasharray="3 2"/><circle cx="12" cy="12" r="2.2"/>`,14)},ld=`earth-atlas-window`,ud=!1;function dd(e){document.body.classList.contains(`is-mobile`)?window.dispatchEvent(new CustomEvent(`whiterabbit:mobile-open-atlas`,{detail:{tab:e}})):tt.showWindow(ld),e&&tt.windows.get(ld)?.controller?.selectTab?.(e)}function ef(e){if(ud)return;ud=!0;let t=tt.createWindow(ld,`Earth Atlas`,{width:`328px`,snap:{x:`right`,y:`top`},resizable:{minWidth:290,maxWidth:540,minHeight:260,corner:`bottom-left`}});tt.hideWindow(ld);let n=document.createElement(`div`);n.className=`earth-atlas-root`;let r=document.createElement(`div`);r.className=`ea-tabs`;let i=[{id:`pcglobe`,icon:cd.pcglobe,label:`PC Globe`},{id:`maps`,icon:cd.maps,label:`Maps`},{id:`science`,icon:cd.science,label:`Science`},{id:`borders`,icon:cd.borders,label:`Borders`}],a=new Map,o=new Map,s=`pcglobe`,c=null,l=()=>{c!==null&&(window.clearInterval(c),c=null)},u=e=>{s=e||`pcglobe`;for(let[e,t]of o)t.classList.toggle(`active`,e===s);for(let[e,t]of a)t.style.display=e===s?`flex`:`none`};t.controller={selectTab:u};for(let e of i){let t=document.createElement(`button`);t.type=`button`,t.className=`ea-tab-btn`,t.innerHTML=`<span class="ea-tab-ico" aria-hidden="true">${e.icon}</span><span>${e.label}</span>`,t.addEventListener(`click`,()=>u(e.id)),r.appendChild(t),o.set(e.id,t)}let d=document.createElement(`div`);d.className=`ea-panel`,d.innerHTML=`
    <div class="ea-field">
      <label class="ea-label">Thematic Dataset</label>
      <select id="ea-pc-metric" class="ea-select">
        <option value="none">Off</option>
        <option value="pop">Population (1960–2023)</option>
        <option value="density">Population Density (/km²)</option>
        <option value="gdp">GDP per Capita (USD)</option>
        <option value="life">Life Expectancy (years)</option>
        <option value="renew">Renewable Energy (%)</option>
        <option value="forest">Forest Cover (%)</option>
        <option value="co2">CO₂ per Capita (t)</option>
        <option value="internet">Internet Access (%)</option>
        <option value="timezones">Solar Time Zones (UTC)</option>
      </select>
    </div>
    <div class="ea-field" id="ea-year-row">
      <div class="ea-row-between">
        <label class="ea-label">Year: <strong id="ea-year-val">2023</strong></label>
        <button type="button" id="ea-year-play" class="ea-mini-btn">▶ Time-Lapse</button>
      </div>
      <input type="range" id="ea-year-slider" class="ea-slider" min="1960" max="2023" step="1" value="2023">
    </div>
    <div class="ea-field">
      <div class="ea-row-between">
        <label class="ea-label">Overlay Opacity</label>
        <span id="ea-pc-op-val" class="ea-val">72%</span>
      </div>
      <input type="range" id="ea-pc-op" class="ea-slider" min="15" max="95" step="1" value="72">
    </div>
    <div class="ea-field">
      <label class="ea-label">Color Shader Palette</label>
      <div class="ea-pill-row" id="ea-palette-row">
        <button type="button" class="ea-pill" data-pal="thermal">Thermal</button>
        <button type="button" class="ea-pill" data-pal="viridis">Viridis</button>
        <button type="button" class="ea-pill" data-pal="ocean">Ocean</button>
        <button type="button" class="ea-pill" data-pal="neon">Neon</button>
      </div>
    </div>
    <div id="ea-pc-legend" class="ea-legend-box" style="display:none;"></div>
    <div id="ea-pc-inspector" class="ea-legend-box ea-inspector-box" style="display:none;"></div>
    <div class="ea-hint">Hover any country on 3D Earth for live stats. Click a country to inspect trends &amp; compare!</div>
  `,a.set(`pcglobe`,d);let f=document.createElement(`div`);f.className=`ea-panel`,f.innerHTML=`
    <div class="ea-field">
      <div class="ea-row-between">
        <label class="ea-label">🛰️ High-Res Satellite (Sub-Meter)</label>
        <button type="button" id="ea-hd-preview" class="ea-mini-btn" title="Show selected HD satellite across full globe">🌍 Full Globe</button>
      </div>
      <select id="ea-hd-source" class="ea-select">${ec.map(e=>{let t=Y[e],n=[t.resolutionLabel,t.regionLabel].filter(Boolean).join(` · `);return`<option value="${e}">${t.label}${n?` (${n})`:``}</option>`}).join(``)}</select>
      <label class="ea-check-row">
        <input type="checkbox" id="ea-auto-hd">
        <span>Auto HD Satellite on close-up (&lt; 180 km)</span>
      </label>
    </div>
    <div class="ea-divider"></div>
    <div class="ea-field">
      <label class="ea-label">Map &amp; NASA GIBS Overlay (Zoom up to Street Level)</label>
      <div class="ea-grid" id="ea-map-grid">${[{id:`off`,label:`🛰️ Satellite Only`},{id:`hybrid`,label:`🛣️ Hybrid Roads & Labels`},{id:`streets`,label:`🗺️ Street Map`},{id:`dark`,label:`🌑 Dark Atlas`},{id:`topo`,label:`⛰️ Topographic`},{id:`nasa_sst`,label:`🌡️ NASA Sea Temp`},{id:`nasa_ndvi`,label:`🌿 NASA Vegetation`},{id:`nasa_snow`,label:`❄️ NASA Snow & Ice`}].map(e=>`<button type="button" class="ea-grid-btn" data-map="${e.id}">${e.label}</button>`).join(``)}</div>
    </div>
    <div class="ea-field">
      <div class="ea-row-between">
        <label class="ea-label">Map Opacity</label>
        <span id="ea-map-op-val" class="ea-val">88%</span>
      </div>
      <input type="range" id="ea-map-op" class="ea-slider" min="15" max="100" step="1" value="88">
    </div>
    <label class="ea-check-row">
      <input type="checkbox" id="ea-map-autofade">
      <span>Auto-fade map in only when zooming closer</span>
    </label>
    <div id="ea-map-attr" class="ea-hint"></div>
    <div class="ea-divider"></div>
    <div class="ea-field">
      <label class="ea-label">Earth Satellite Base</label>
      <div class="ea-grid" id="ea-base-grid"></div>
    </div>
  `,a.set(`maps`,f);let p=document.createElement(`div`);p.className=`ea-panel`,p.innerHTML=`
    <div class="ea-field">
      <label class="ea-label">Geoscience & Global Infrastructure Layers</label>
      <div class="ea-stack" id="ea-sci-toggles">
        <button type="button" class="ea-toggle-row" data-sci="aurora">
          <span>🌌 Live Aurora Oval (NOAA Real-Time)</span><span class="ea-state">OFF</span>
        </button>
        <button type="button" class="ea-toggle-row" data-sci="winds">
          <span>💨 Global Winds &amp; Jetstream (GPU)</span><span class="ea-state">OFF</span>
        </button>
        <button type="button" class="ea-toggle-row" data-sci="currents">
          <span>🌊 Ocean Currents (Warm / Cold)</span><span class="ea-state">OFF</span>
        </button>
        <button type="button" class="ea-toggle-row" data-sci="plates">
          <span>🌋 Tectonic Plate Boundaries (PB2002)</span><span class="ea-state">OFF</span>
        </button>
        <button type="button" class="ea-toggle-row" data-sci="volcanoes">
          <span>🔥 Active Volcanoes · Ring of Fire</span><span class="ea-state">OFF</span>
        </button>
        <button type="button" class="ea-toggle-row" data-sci="quakes">
          <span>🔴 Live Earthquakes (USGS 7-Day M2.5+)</span><span class="ea-state">OFF</span>
        </button>
        <button type="button" class="ea-toggle-row" data-sci="cables">
          <span>🌐 Global Submarine Fiber Cables</span><span class="ea-state">OFF</span>
        </button>
        <button type="button" class="ea-toggle-row" data-sci="craters">
          <span>☄️ Major Impact Craters (18)</span><span class="ea-state">OFF</span>
        </button>
        <button type="button" class="ea-toggle-row" data-sci="debris">
          <span>🛰️ LEO Space Debris Belt</span><span class="ea-state">OFF</span>
        </button>
      </div>
    </div>
    <div id="ea-sci-aurora-box" class="ea-legend-box" style="display:none;"></div>
    <div id="ea-sci-quakes-box" class="ea-legend-box" style="display:none;"></div>
    <div id="ea-sci-volc-box" class="ea-legend-box" style="display:none;"></div>
    <div id="ea-sci-craters-box" class="ea-legend-box" style="display:none;"></div>
  `,a.set(`science`,p);let m=document.createElement(`div`);m.className=`ea-panel`,m.innerHTML=`
    <div class="ea-field">
      <label class="ea-label">Cartography, Labels & Interior</label>
      <div class="ea-stack" id="ea-borders-stack"></div>
    </div>
  `,a.set(`borders`,m),n.append(r,d,f,p,m),t.content.appendChild(n);let h=d.querySelector(`#ea-pc-metric`),g=d.querySelector(`#ea-year-slider`),_=d.querySelector(`#ea-year-val`),v=d.querySelector(`#ea-year-play`),y=d.querySelector(`#ea-year-row`),b=d.querySelector(`#ea-pc-op`),x=d.querySelector(`#ea-pc-op-val`),S=d.querySelector(`#ea-pc-legend`),C=d.querySelector(`#ea-pc-inspector`),w=0,T=(e,t,n)=>{let r=e.series[t];if(!r)return``;let i=Object.entries(r).map(([e,t])=>({y:Number(e),v:t})).filter(e=>Number.isFinite(e.y)&&Number.isFinite(e.v)).sort((e,t)=>e.y-t.y);if(i.length<2)return``;let a=Math.min(...i.map(e=>e.v)),o=Math.max(...i.map(e=>e.v)),s=Math.max(1e-6,o-a),c=i[0].y,l=i[i.length-1].y,u=Math.max(1,l-c),d=e=>4+(e-c)/u*242,f=e=>37-(e-a)/s*32,p=i.map((e,t)=>`${t===0?`M`:`L`}${d(e.y).toFixed(1)},${f(e.v).toFixed(1)}`).join(` `),m=`${p} L${d(l).toFixed(1)},37 L${d(c).toFixed(1)},37 Z`,h=eu(e,t,n),g=h===null?``:`<circle cx="${d(Math.max(c,Math.min(l,n))).toFixed(1)}" cy="${f(h).toFixed(1)}" r="3.4" fill="#ffd86b" stroke="#081224" stroke-width="1.2"/>`;return`
      <div class="ea-spark-wrap">
        <div class="ea-spark-meta">
          <span>${c}: ${Q(t,i[0].v)}</span>
          <span>${l}: ${Q(t,i[i.length-1].v)}</span>
        </div>
        <svg viewBox="0 0 250 42" class="ea-spark-svg" preserveAspectRatio="none">
          <defs>
            <linearGradient id="eaSparkGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#00e5ff" stop-opacity="0.38"/>
              <stop offset="100%" stop-color="#00e5ff" stop-opacity="0.02"/>
            </linearGradient>
          </defs>
          <path d="${m}" fill="url(#eaSparkGrad)"/>
          <path d="${p}" fill="none" stroke="#00e5ff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          ${g}
        </svg>
      </div>
    `},E=()=>{let e=au();if(!e||G.pcGlobeMetric===`none`){C.style.display=`none`;return}let t=G.pcGlobeYear,n=G.pcGlobeMetric,r=[...iu?.getCountries()??[]].sort((e,t)=>e.name.localeCompare(t.name)),i=w?r.find(e=>e.id===w)??null:null,a=[{id:`pop`,label:`Population`},{id:`density`,label:`Density`},{id:`gdp`,label:`GDP / Cap`},{id:`life`,label:`Life Exp.`},{id:`renew`,label:`Renewables`},{id:`forest`,label:`Forest`},{id:`co2`,label:`CO₂ / Cap`},{id:`internet`,label:`Internet`}],o=n===`timezones`?``:T(e,n,t),s=``;if(i&&i.id!==e.id){let n=a.map(n=>{let r=eu(e,n.id,t),a=eu(i,n.id,t),o=Math.max(Math.abs(r??0),Math.abs(a??0),1e-6),s=r===null?0:Math.max(4,Math.min(100,Math.abs(r)/o*100)),c=a===null?0:Math.max(4,Math.min(100,Math.abs(a)/o*100));return`
            <div class="ea-cmp-row">
              <div class="ea-cmp-lbl">${n.label}</div>
              <div class="ea-cmp-bars">
                <div class="ea-cmp-line"><span class="ea-cmp-bar-a" style="width:${s.toFixed(0)}%"></span><em>${r===null?`—`:Q(n.id,r)}</em></div>
                <div class="ea-cmp-line"><span class="ea-cmp-bar-b" style="width:${c.toFixed(0)}%"></span><em>${a===null?`—`:Q(n.id,a)}</em></div>
              </div>
            </div>
          `}).join(``);s=`
        <div class="ea-cmp-head">
          <span class="ea-cmp-tag-a">${cu(e.iso2)} ${e.name}</span>
          <span>vs</span>
          <span class="ea-cmp-tag-b">${cu(i.iso2)} ${i.name}</span>
        </div>
        <div class="ea-cmp-table">${n}</div>
      `}else s=`<div class="ea-stat-grid">${a.map(r=>{let i=eu(e,r.id,t);return`<div class="ea-stat-cell${r.id===n?` active`:``}"><span>${r.label}</span><strong>${i===null?`—`:Q(r.id,i)}</strong></div>`}).join(``)}</div>`;let c=`<option value="0">⚔️ Compare with another country…</option>`+r.filter(t=>t.id!==e.id).map(e=>J`<option value="${e.id}"${ts(e.id===w?` selected`:``)}>${cu(e.iso2)} ${e.name}</option>`).join(``);C.style.display=`flex`,C.innerHTML=J`
      <div class="ea-row-between">
        <div class="ea-insp-title">${cu(e.iso2)} <strong>${e.name}</strong> <span class="ea-insp-sub">${e.capital||e.region}</span></div>
        <div class="ea-insp-actions">
          <button type="button" class="ea-mini-btn" id="ea-insp-fly" title="Fly to country">✈</button>
          <button type="button" class="ea-mini-btn" id="ea-insp-close" title="Close">×</button>
        </div>
      </div>
      ${ts(o)}
      ${ts(s)}
      <select id="ea-cmp-select" class="ea-select ea-cmp-select">${ts(c)}</select>
    `,C.querySelector(`#ea-insp-fly`)?.addEventListener(`click`,()=>su(e)),C.querySelector(`#ea-insp-close`)?.addEventListener(`click`,()=>{w=0,ou(null)}),C.querySelector(`#ea-cmp-select`)?.addEventListener(`change`,e=>{w=Number(e.target.value)||0,E()})};h.addEventListener(`change`,()=>{l(),K({pcGlobeMetric:h.value})}),g.addEventListener(`input`,()=>{let e=Number(g.value);_.textContent=String(e),K({pcGlobeYear:e})}),v.addEventListener(`click`,()=>{c===null?((G.pcGlobeMetric===`none`||G.pcGlobeMetric===`timezones`)&&K({pcGlobeMetric:`life`}),G.pcGlobeYear>=2023&&K({pcGlobeYear:1960}),v.textContent=`⏸ Pause`,c=window.setInterval(()=>{let e=G.pcGlobeYear+1;e>2023?(l(),v.textContent=`▶ Time-Lapse`):K({pcGlobeYear:e})},260)):(l(),v.textContent=`▶ Time-Lapse`)}),b.addEventListener(`input`,()=>{let e=Number(b.value);x.textContent=`${e}%`,K({pcGlobeOpacity:e/100})}),d.querySelectorAll(`[data-pal]`).forEach(e=>{e.addEventListener(`click`,()=>{K({pcGlobePalette:e.dataset.pal})})});let D=f.querySelector(`#ea-hd-source`),ee=f.querySelector(`#ea-auto-hd`),O=f.querySelector(`#ea-hd-preview`),te=f.querySelector(`#ea-map-op`),k=f.querySelector(`#ea-map-op-val`),A=f.querySelector(`#ea-map-autofade`),ne=f.querySelector(`#ea-map-attr`),re=f.querySelector(`#ea-base-grid`);D.addEventListener(`change`,()=>{let e=D.value;K(ec.includes(G.mapOverlay)?{hdSatelliteSource:e,mapOverlay:e}:{hdSatelliteSource:e})}),ee.addEventListener(`change`,()=>{K({autoHdSatellite:ee.checked})}),O.addEventListener(`click`,()=>{K({mapOverlay:G.mapOverlay===G.hdSatelliteSource?`off`:G.hdSatelliteSource})}),f.querySelectorAll(`[data-map]`).forEach(e=>{e.addEventListener(`click`,()=>{K({mapOverlay:e.dataset.map})})}),te.addEventListener(`input`,()=>{let e=Number(te.value);k.textContent=`${e}%`,K({mapOpacity:e/100})}),A.addEventListener(`change`,()=>{K({mapAutoFadeOnZoom:A.checked})});let se=[{label:`☁️ Clouds`,isActive:()=>F.earthClouds,toggle:()=>{F.earthClouds=!F.earthClouds,R(e),z()}},{label:`🌤️ Shadows`,isActive:()=>F.earthClouds&&F.earthCloudShadows,toggle:()=>{F.earthCloudShadows=!F.earthCloudShadows,F.earthCloudShadows&&(F.earthClouds=!0),R(e),z()}},{label:`🛰️ Live Weather`,isActive:()=>F.earthClouds&&F.earthLiveClouds,toggle:()=>{F.earthLiveClouds=!F.earthLiveClouds,F.earthLiveClouds&&(F.earthClouds=!0),R(e),z()}},{label:`🍂 Seasons`,isActive:()=>F.earthSeasons,toggle:()=>{F.earthSeasons=!F.earthSeasons,R(e),z()}},{label:`✨ Night Lights`,isActive:()=>F.earthNightLights,toggle:()=>{F.earthNightLights=!F.earthNightLights,R(e),z()}},{label:`🔵 Atmosphere`,isActive:()=>F.earthAtmosphere,toggle:()=>{F.earthAtmosphere=!F.earthAtmosphere,R(e),z()}}],j=[];for(let e of se){let t=document.createElement(`button`);t.type=`button`,t.className=`ea-grid-btn`,t.textContent=e.label,t.addEventListener(`click`,()=>{e.toggle(),I()}),re.appendChild(t),j.push({btn:t,isActive:e.isActive})}let le=p.querySelector(`#ea-sci-aurora-box`),M=p.querySelector(`#ea-sci-quakes-box`),N=p.querySelector(`#ea-sci-volc-box`),P=p.querySelector(`#ea-sci-craters-box`);p.querySelectorAll(`[data-sci]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.sci;if(t===`aurora`)K({showAuroraOval:!G.showAuroraOval});else if(t===`winds`)K({showGlobalWinds:!G.showGlobalWinds});else if(t===`currents`)K({showOceanCurrents:!G.showOceanCurrents});else if(t===`plates`)K({showTectonicPlates:!G.showTectonicPlates});else if(t===`volcanoes`)K({showVolcanoes:!G.showVolcanoes});else if(t===`quakes`)K({showEarthquakes:!G.showEarthquakes});else if(t===`cables`)K({showSubmarineCables:!G.showSubmarineCables});else if(t===`craters`)K({showImpactCraters:!G.showImpactCraters});else if(t===`debris`){let e=!F.showEarthDebris;F.showEarthDebris=e,window.dispatchEvent(new CustomEvent(`whiterabbit:layer-toggle`,{detail:{key:`showEarthDebris`,visible:e}})),z()}})});let ue=m.querySelector(`#ea-borders-stack`),de=[{label:`🗺️ Nations, Borders & Capitals`,isActive:()=>F.earthBorders,toggle:()=>{F.earthBorders=!F.earthBorders,z()}},{label:`🏛️ States / Provinces & Cities`,isActive:()=>F.earthSubNations,toggle:()=>{F.earthSubNations=!F.earthSubNations,z()}},{label:`🏘️ Districts / Counties & Towns`,isActive:()=>F.earthDistricts,toggle:()=>{F.earthDistricts=!F.earthDistricts,z()}},{label:`🚩 National Capital Flags`,isActive:()=>F.earthCapitalFlags,toggle:()=>{F.earthCapitalFlags=!F.earthCapitalFlags,F.earthCapitalFlags&&(F.earthBorders=!0),z()}},{label:`🏷️ Surface Geographic Labels`,isActive:()=>ce(`Earth`),toggle:()=>{ae(`Earth`,!ce(`Earth`)),z()}},{label:`📡 Artificial Satellites & ISS`,isActive:()=>F.showEarthConstellations||U(`Earth`),toggle:()=>{let e=!(F.showEarthConstellations||U(`Earth`));F.showEarthConstellations=e,aa(`Earth`,e),window.dispatchEvent(new CustomEvent(`whiterabbit:layer-toggle`,{detail:{key:`showEarthConstellations`,visible:e}})),z()}},{label:`🌠 Satellite Orbital Trails`,isActive:()=>F.showSpacecraftTrails,toggle:()=>{F.showSpacecraftTrails=!F.showSpacecraftTrails,z()}},{label:`🍰 3D Interior Cutaway (Core & Mantle)`,isActive:()=>oe(`Earth`),toggle:()=>{ie(`Earth`,!oe(`Earth`)),z()}}],et=[];for(let e of de){let t=document.createElement(`button`);t.type=`button`,t.className=`ea-toggle-row`;let n=document.createElement(`span`);n.textContent=e.label;let r=document.createElement(`span`);r.className=`ea-state`,t.append(n,r),t.addEventListener(`click`,()=>{e.toggle(),I()}),ue.appendChild(t),et.push({btn:t,stateEl:r,isActive:e.isActive})}let I=()=>{h.value=G.pcGlobeMetric,g.value=String(G.pcGlobeYear),_.textContent=String(G.pcGlobeYear),y.style.display=G.pcGlobeMetric===`none`||G.pcGlobeMetric===`timezones`?`none`:`flex`;let e=Math.round(G.pcGlobeOpacity*100);b.value=String(e),x.textContent=`${e}%`,d.querySelectorAll(`[data-pal]`).forEach(e=>{e.classList.toggle(`active`,e.dataset.pal===G.pcGlobePalette)});let t=iu?.getLegendInfo()??null;if(t&&G.pcGlobeMetric!==`none`){if(S.style.display=`flex`,S.innerHTML=J`
        <div class="ea-legend-title">${t.metricLabel}</div>
        <div class="ea-legend-bar" style="background:${t.gradientCss};"></div>
        <div class="ea-legend-ticks">
          <span>${t.minLabel}</span>
          <span>${t.midLabel}</span>
          <span>${t.maxLabel}</span>
        </div>
      `,t.topCountries.length>0){let e=document.createElement(`div`);e.className=`ea-rank-list`;for(let n of t.topCountries){let t=document.createElement(`button`);t.type=`button`,t.className=`ea-rank-row`,t.innerHTML=J`<span>#${n.rank} ${cu(n.country.iso2)} ${n.country.name}</span><strong>${n.formatted}</strong>`,t.addEventListener(`click`,()=>{ou(n.country),su(n.country)}),e.appendChild(t)}S.appendChild(e)}}else S.style.display=`none`;E(),D.value=G.hdSatelliteSource,ee.checked=G.autoHdSatellite;let n=G.mapOverlay===G.hdSatelliteSource;O.classList.toggle(`active`,n),f.querySelectorAll(`[data-map]`).forEach(e=>{e.classList.toggle(`active`,e.dataset.map===G.mapOverlay)});let r=Math.round(G.mapOpacity*100);if(te.value=String(r),k.textContent=`${r}%`,A.checked=G.mapAutoFadeOnZoom,G.mapOverlay!==`off`)ne.textContent=`Source: ${Y[G.mapOverlay].attribution}`;else if(G.autoHdSatellite){let e=Y[G.hdSatelliteSource];ne.textContent=`Native S2 globe + Auto-HD (< 180 km): ${e.attribution}`}else ne.textContent=`Showing native White Rabbit HD S2 satellite globe.`;for(let e of j)e.btn.classList.toggle(`active`,e.isActive());let i={aurora:G.showAuroraOval,winds:G.showGlobalWinds,currents:G.showOceanCurrents,plates:G.showTectonicPlates,volcanoes:G.showVolcanoes,quakes:G.showEarthquakes,cables:G.showSubmarineCables,craters:G.showImpactCraters,debris:F.showEarthDebris};if(p.querySelectorAll(`[data-sci]`).forEach(e=>{let t=!!i[e.dataset.sci||``];e.classList.toggle(`active`,t);let n=e.querySelector(`.ea-state`);n&&(n.textContent=t?`ON`:`OFF`)}),G.showAuroraOval){let e=lo?.getAuroraSummary()??{status:`idle`,forecastTime:``,maxProb:0,activeCells:0,updatedAt:0};le.style.display=`flex`;let t=e.status===`ready`?`🌌 NOAA Live Aurora · Peak ${e.maxProb}%`:e.status===`loading`?`🌌 Loading NOAA SWPC OVATION feed…`:`🌌 Geomagnetic Aurora Oval (Offline Model)`;le.innerHTML=J`
        <div class="ea-legend-title">${t}</div>
        <div class="ea-pill-row">
          <button type="button" class="ea-pill" id="ea-fly-borealis">🧭 Aurora Borealis (North)</button>
          <button type="button" class="ea-pill" id="ea-fly-australis">🧭 Aurora Australis (South)</button>
        </div>
      `,le.querySelector(`#ea-fly-borealis`)?.addEventListener(`click`,()=>id(72,-30,`Aurora Borealis`)),le.querySelector(`#ea-fly-australis`)?.addEventListener(`click`,()=>id(-72,120,`Aurora Australis`))}else le.style.display=`none`;if(G.showEarthquakes){let e=nd?.getEarthquakeSummary()??{status:`idle`,count:0,strongest:null,topQuakes:[],updatedAt:0};if(M.style.display=`flex`,e.status===`loading`)M.innerHTML=`<div class="ea-legend-title">Loading live USGS feed…</div>`;else if(e.status===`error`)M.innerHTML=`<div class="ea-legend-title">USGS feed unavailable (offline?)</div>`;else if(e.topQuakes.length>0){M.innerHTML=`<div class="ea-legend-title">🔴 ${e.count} Quakes (Past 7 Days · Strongest)</div>`;let t=document.createElement(`div`);t.className=`ea-rank-list`;for(let n of e.topQuakes.slice(0,5)){let e=document.createElement(`button`);e.type=`button`,e.className=`ea-rank-row`,e.innerHTML=J`<span>M${n.mag.toFixed(1)} · ${n.place}</span><strong>${Math.round(n.depthKm)} km</strong>`,e.addEventListener(`click`,()=>id(n.lat,n.lon,`M${n.mag.toFixed(1)} ${n.place}`)),t.appendChild(e)}M.appendChild(t)}}else M.style.display=`none`;if(G.showVolcanoes){let e=nd?.getVolcanoes()??[];if(e.length>0){N.style.display=`flex`,N.innerHTML=`<div class="ea-legend-title">🔥 Famous Active Volcanoes (${e.length} total)</div>`;let t=document.createElement(`div`);t.className=`ea-pill-row`;for(let n of[`Mount Etna`,`Mount Fuji`,`Kilauea`,`Popocatépetl`,`Mount Merapi`,`Eyjafjallajökull`]){let r=e.find(e=>e.n===n);if(!r)continue;let i=document.createElement(`button`);i.type=`button`,i.className=`ea-pill`,i.textContent=r.n.replace(/^Mount /,``),i.addEventListener(`click`,()=>id(r.lat,r.lon,`${r.n} (${r.el} m)`)),t.appendChild(i)}N.appendChild(t)}}else N.style.display=`none`;if(G.showImpactCraters){let e=rd;P.style.display=`flex`,P.innerHTML=`<div class="ea-legend-title">☄️ Famous Impact Craters (${e.length} total)</div>`;let t=document.createElement(`div`);t.className=`ea-pill-row`;for(let n of[`Chicxulub`,`Nördlinger Ries`,`Vredefort`,`Barringer (Meteor Crater)`,`Manicouagan`,`Popigai`]){let r=e.find(e=>e.n===n);if(!r)continue;let i=document.createElement(`button`);i.type=`button`,i.className=`ea-pill`,i.textContent=r.n.replace(` (Meteor Crater)`,``),i.addEventListener(`click`,()=>id(r.lat,r.lon,`${r.n} (${r.diamKm} km · ${r.ageMa})`)),t.appendChild(i)}P.appendChild(t)}else P.style.display=`none`;for(let e of et){let t=e.isActive();e.btn.classList.toggle(`active`,t),e.stateEl.textContent=t?`ON`:`OFF`}};window.addEventListener(W,I),window.addEventListener(ru,()=>{E(),au()&&s!==`pcglobe`&&u(`pcglobe`)}),window.addEventListener(ir,I),u(`pcglobe`),I()}export{at as $,z as A,ut as B,ta as C,aa as D,U as E,dn as F,nn as G,dt as H,tr as I,on as J,rn as K,st as L,ar as M,rr as N,ei as O,nr as P,un as Q,ct as R,ui as S,ia as T,en as U,R as V,tn as W,cn as X,sn as Y,ln as Z,da as _,sd as a,ea as b,cl as c,J as d,ts as f,eo as g,G as h,cd as i,er as j,ir as k,ls as l,W as m,ef as n,ad as o,uo as p,an as q,od as r,lu as s,dd as t,q as u,K as v,di as w,oa as x,sa as y,lt as z};