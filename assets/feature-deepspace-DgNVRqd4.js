import{Mn as e,P as t,dt as n,fn as r,ft as i,gn as a,h as o,jn as s,kt as c,l,u}from"./vendor-three-core-BTzO6H3i.js";import{i as d,r as f}from"./vendor-three-addons-tZGXO-ci.js";import{i as p,m,nn as h,rn as g,u as _}from"./engine-s2-BRkeFBoS.js";import{$ as v}from"./feature-earth-atlas-DyHsDUyk.js";var y=Math.PI/180,b=Math.PI*2,x=360,S=new s(typeof window<`u`?window.innerWidth:1280,typeof window<`u`?window.innerHeight:720);function C(e,t){S.set(e,t)}function w(t,n,r,i=new e){let a=t*y,o=n*y,s=Math.cos(o),c=r*s*Math.cos(a),l=r*s*Math.sin(a),u=r*Math.sin(o);return i.set(c*h,u*h,-l*h)}function T(e,t){let n=e??300;return n>1200?0xff6230:n>650?0xffa64d:n>=200&&n<=330?(t??1.2)<=2.2?5103784:5945599:n>330?0xe8c47a:8173823}function E(t,n,i,a=0){let s=new o(t),c=(i??1.2)>2.4,l=(n??300)>1100,u=(n??300)>=200&&(n??300)<=340&&!c,d=l?new o(0xff5522):u?new o(5617919):c?s.clone().lerp(new o(0xffffff),.35):s.clone().lerp(new o(8965375),.45);return new r({uniforms:{uBaseColor:{value:s},uAtmoColor:{value:d},uLightDirLocal:{value:new e(-1,0,0)},uSeed:{value:a},uIsGas:{value:+!!c},uIsLava:{value:+!!l},uIsTemperate:{value:+!!u}},vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 vObjNormal;
      varying vec3 vViewNormal;
      varying vec3 vViewPos;
      void main() {
        vObjNormal = normalize(position);
        vViewNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        gl_Position = projectionMatrix * mv;
        #include <logdepthbuf_vertex>
      }
    `,fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform vec3 uBaseColor;
      uniform vec3 uAtmoColor;
      uniform vec3 uLightDirLocal;
      uniform float uSeed;
      uniform float uIsGas;
      uniform float uIsLava;
      uniform float uIsTemperate;
      varying vec3 vObjNormal;
      varying vec3 vViewNormal;
      varying vec3 vViewPos;

      float hash3(vec3 p) {
        p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }
      float vnoise(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash3(i + vec3(0,0,0)), hash3(i + vec3(1,0,0)), f.x),
              mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
              mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
          f.z
        );
      }
      float fbm(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * vnoise(p);
          p = p * 2.05 + vec3(7.1, 3.7, 5.3);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        #include <logdepthbuf_fragment>
        vec3 n = normalize(vObjNormal);
        vec3 lDir = normalize(uLightDirLocal);
        float ndotl = dot(n, lDir);
        float diff = smoothstep(-0.12, 0.85, ndotl);

        // Procedural planetary surface (gas bands, temperate continents/clouds, or rocky/lava terrain)
        vec3 p = n * (uIsGas > 0.5 ? vec3(2.0, 9.5, 2.0) : vec3(3.4)) + vec3(uSeed * 13.7);
        float f = fbm(p);
        float f2 = fbm(p * 2.3 + vec3(4.2));
        vec3 albedo = uBaseColor;
        if (uIsGas > 0.5) {
          float bands = sin(n.y * 18.0 + f * 3.8) * 0.5 + 0.5;
          albedo = mix(uBaseColor * 0.62, uBaseColor * 1.25 + vec3(0.08), bands * 0.7 + f2 * 0.3);
        } else if (uIsTemperate > 0.5) {
          float land = smoothstep(0.46, 0.58, f);
          vec3 ocean = vec3(0.06, 0.24, 0.48);
          vec3 continent = mix(uBaseColor * 0.85, vec3(0.55, 0.52, 0.36), f2);
          float clouds = smoothstep(0.56, 0.78, fbm(n * 4.8 + vec3(uSeed * 5.1, 1.4, 2.9)));
          float ice = smoothstep(0.76, 0.92, abs(n.y) + (f - 0.5) * 0.14);
          albedo = mix(ocean, continent, land);
          albedo = mix(albedo, vec3(0.92, 0.95, 0.98), max(clouds * 0.65, ice));
        } else {
          albedo = mix(uBaseColor * 0.55, uBaseColor * 1.18, f * 0.75 + f2 * 0.25);
        }

        // Day/night host-star illumination + night-side lava cracks for molten worlds
        vec3 col = albedo * (0.045 + diff * 1.12);
        if (uIsLava > 0.5) {
          float magma = smoothstep(0.62, 0.78, f2) * (1.0 - diff * 0.55);
          col += vec3(1.0, 0.34, 0.06) * magma * 1.1;
        }

        // Subtle Rayleigh/atmospheric Fresnel limb glow on the sunlit crescent
        vec3 vn = normalize(vViewNormal);
        vec3 vd = normalize(vViewPos);
        float fresnel = pow(1.0 - max(dot(vn, vd), 0.0), 3.2);
        float sunRim = smoothstep(-0.25, 0.35, ndotl);
        col += uAtmoColor * fresnel * (0.12 + 0.55 * sunRim);

        gl_FragColor = vec4(col, 1.0);
      }
    `,transparent:!1,depthWrite:!0,depthTest:!0})}var D=null,O=null,k=null;async function A(){return D||(O||=fetch(`/assets/data/exoplanets.json`).then(e=>e.ok?e.json():null).then(e=>D=e?.systems??[]).catch(()=>[]))}function j(e,t,n){k?.visitSystem(e,t,n)}function M(e,t,n,r){k?.visitPlanet(e,t,n,r)}function N(){return k?.getPickerState()??null}var P=class{group;deepSpaceGroup;markerPoints=null;activeSystemGroup;activeAnchorMesh;activeSystem=null;activePlanetMeshes=[];activeHostPosLocal=new e;lastVirtualCamPos=new e;lastShowPlanetColors=g.showPlanetColors;loaded=!1;loading=!1;constructor(e,r){this.deepSpaceGroup=e,k=this,_(()=>this.getClickTargets()),this.group=new t,this.group.name=`ExoplanetHostsGroup`,this.group.visible=g.showExoplanets,e.add(this.group),this.activeSystemGroup=new t,this.activeSystemGroup.name=`ActiveExoplanetSystemGroup`,this.activeSystemGroup.visible=!1,(r??e).add(this.activeSystemGroup),this.activeAnchorMesh=new n(new a(.6,20,20),new i({color:0xffe4b8})),this.activeAnchorMesh.name=`ExoplanetHostAnchor`,this.activeSystemGroup.add(this.activeAnchorMesh)}setVisible(e){g.showExoplanets=e,this.group.visible=e,e&&!this.loaded&&!this.loading&&this.loadMarkers()}async loadMarkers(){if(!(this.loaded||this.loading)){this.loading=!0;try{let t=await A(),n=t.length;if(n===0)return;let i=new Float32Array(n*3),a=new Float32Array(n*3),o=new e;for(let e=0;e<n;e++){let n=t[e];w(n.raDeg,n.decDeg,n.distPc,o),i[e*3]=o.x,i[e*3+1]=o.y,i[e*3+2]=o.z;let r=n.planets.some(e=>e.eqTempK!=null&&e.eqTempK>=200&&e.eqTempK<=330);a[e*3]=r?.3:.45,a[e*3+1]=r?.98:.78,a[e*3+2]=r?.75:1}let s=new u;s.setAttribute(`position`,new l(i,3)),s.setAttribute(`color`,new l(a,3));let d=new r({vertexShader:`
          attribute vec3 color;
          varying vec3 vColor;
          void main() {
            vColor = color;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = 11.0;
          }
        `,fragmentShader:`
          varying vec3 vColor;
          void main() {
            vec2 p = gl_PointCoord - vec2(0.5);
            float r = length(p);
            float ring = smoothstep(0.46, 0.38, r) * smoothstep(0.24, 0.32, r);
            if (ring < 0.02) discard;
            gl_FragColor = vec4(vColor, ring * 0.88);
          }
        `,transparent:!0,depthWrite:!1,blending:2});this.markerPoints=new c(s,d),this.markerPoints.frustumCulled=!1,this.group.add(this.markerPoints),this.loaded=!0}finally{this.loading=!1}}}ensureSystemBuilt(e){if(this.activeSystem===e&&this.activeSystemGroup.visible&&this.activePlanetMeshes.length>0){let t=Math.max(.05,...e.planets.map(e=>e.aAu||.1)),n=Math.max(1,Math.min(8,1.2/t))*50;return Math.max(4,t*n*.45)}for(let e=this.activeSystemGroup.children.length-1;e>=0;e--){let t=this.activeSystemGroup.children[e];if(t!==this.activeAnchorMesh){this.activeSystemGroup.remove(t);let e=t;e.geometry?.dispose(),Array.isArray(e.material)?e.material.forEach(e=>{e.dispose()}):e.material?.dispose()}}this.activePlanetMeshes=[],this.activeSystem=e;let t=w(e.raDeg,e.decDeg,e.distPc);this.activeHostPosLocal.copy(t),this.activeSystemGroup.visible=!0,this.syncCameraRelativeTransform();let r=Math.max(.05,...e.planets.map(e=>e.aAu||.1)),i=Math.max(1,Math.min(8,1.2/r))*50,o=g.showPlanetColors;return this.lastShowPlanetColors=o,e.planets.forEach((e,t)=>{let r=Math.max(2.2,(e.aAu||.1*(t+1))*i),s=T(e.eqTempK,e.radiusEarth),c=[],l=0,u=r,p=0;for(let e=0;e<=x;e++){let t=e/x*b,n=Math.cos(t)*r,i=Math.sin(t)*r;c.push(n,0,i),e>0&&(l+=Math.hypot(n-u,i-p)),u=n,p=i}let m=new d;m.setPositions(c);let h=v({color:o?s:4491519,opacity:o?.9:.6,linewidth:2.5,resolution:S});h.uniforms.uTotalLength.value=l||1,h.uniforms.uMode.value=0;let g=new f(m,h);g.name=`${e.name}_Orbit`,g.computeLineDistances(),g.frustumCulled=!1,this.activeSystemGroup.add(g);let _=Math.max(.18,Math.min(.85,(e.radiusEarth??1.2)**.38*.24)),y=E(s,e.eqTempK,e.radiusEarth,t+1.37),C=new n(new a(1,32,32),y);C.name=e.name,C.scale.setScalar(_),C.userData={exoplanet:e,getVirtualPosition:()=>this.activeHostPosLocal.clone().add(C.position).applyQuaternion(this.deepSpaceGroup.quaternion)},this.activeSystemGroup.add(C),this.activePlanetMeshes.push({mesh:C,rec:e,phase0:t*1.4,orbitR:r,pRadius:_,planetColor:s,planetMaterial:y,orbitLine:g,orbitMaterial:h,totalLength:l||1})}),this.activeAnchorMesh.userData.getVirtualPosition=()=>this.activeHostPosLocal.clone().applyQuaternion(this.deepSpaceGroup.quaternion),this.update(g.date),Math.max(4,r*i*.45)}visitSystem(e,t,n){let r=this.ensureSystemBuilt(e);p({mesh:this.activeAnchorMesh,data:{name:`${e.host} (${e.planets.length} exoplanet${e.planets.length===1?``:`s`})`,radius:r},type:`star`},t,n),m(`Exoplanet System: ${e.host} (${e.distPc.toFixed(1)} pc · ${e.planets.length} planets)`)}visitPlanet(e,t,n,r){this.ensureSystemBuilt(e);let i=this.activePlanetMeshes.find(e=>e.rec.name===t);if(!i){this.visitSystem(e,n,r);return}p({mesh:i.mesh,data:{name:i.rec.name,radius:i.pRadius,isExoplanet:!0},type:`planet`},n,r);let a=i.rec.eqTempK?` · ${Math.round(i.rec.eqTempK)} K`:``,o=i.rec.radiusEarth?` · ${i.rec.radiusEarth.toFixed(2)} R⊕`:``;m(`Exoplanet: ${i.rec.name}${o}${a}`)}getClickTargets(){if(!this.activeSystem||!this.activeSystemGroup.visible)return[];let e=Math.max(.05,...this.activeSystem.planets.map(e=>e.aAu||.1)),t=Math.max(1,Math.min(8,1.2/e))*50,n=Math.max(4,e*t*.45),r=[{mesh:this.activeAnchorMesh,data:{name:`${this.activeSystem.host} (${this.activeSystem.planets.length} exoplanet${this.activeSystem.planets.length===1?``:`s`})`,radius:n},type:`star`}];for(let e of this.activePlanetMeshes)r.push({mesh:e.mesh,data:{name:e.rec.name,radius:e.pRadius,isExoplanet:!0},type:`planet`});return r}getPickerState(){return!this.activeSystem||!this.activeSystemGroup.visible?null:{system:this.activeSystem,hostMesh:this.activeAnchorMesh,planets:this.activePlanetMeshes.map(e=>({mesh:e.mesh,rec:e.rec}))}}syncCameraRelativeTransform(){if(this.activeSystemGroup.parent!==this.deepSpaceGroup){this.activeSystemGroup.quaternion.copy(this.deepSpaceGroup.quaternion);let e=this.activeHostPosLocal.clone().applyQuaternion(this.deepSpaceGroup.quaternion);this.activeSystemGroup.position.copy(e).sub(this.lastVirtualCamPos)}else this.activeSystemGroup.position.copy(this.activeHostPosLocal)}update(e,t){if(t&&this.lastVirtualCamPos.copy(t),!this.activeSystem||!this.activeSystemGroup.visible)return;this.syncCameraRelativeTransform();let n=e.getTime()/864e5,r=g.showPlanetColors,i=r!==this.lastShowPlanetColors;i&&(this.lastShowPlanetColors=r);for(let e of this.activePlanetMeshes){let t=Math.max(.5,e.rec.periodDays||30),a=e.phase0+n/t*b,o=Math.cos(a)*e.orbitR,s=Math.sin(a)*e.orbitR;e.mesh.position.set(o,0,s),e.planetMaterial.uniforms.uLightDirLocal.value.set(-Math.cos(a),0,-Math.sin(a));let c=(a%b+b)%b/b;e.orbitMaterial.uniforms.uCenterDistance.value=c*e.totalLength,e.orbitLine.visible=g.showOrbits,i&&(e.orbitMaterial.color.setHex(r?e.planetColor:4491519),e.orbitMaterial.opacity=r?.9:.6)}}};export{A as a,N as i,M as n,C as o,j as r,P as t};