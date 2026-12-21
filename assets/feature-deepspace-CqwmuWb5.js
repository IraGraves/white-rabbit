import{$ as e,A as t,At as n,Cn as r,Dt as i,J as a,Mn as o,Nt as s,O as c,P as l,X as u,an as d,b as f,bn as p,c as m,ct as h,d as g,dt as _,fn as v,ft as y,gn as b,h as x,jn as S,kt as C,l as w,u as T,un as E,yn as D}from"./vendor-three-core-BTzO6H3i.js";import{Lt as O,Rt as k,c as A,i as j,m as M,r as N,u as ee}from"./engine-s2-DcC0IkZq.js";import{i as te,r as ne}from"./vendor-three-addons-tZGXO-ci.js";import{Q as re}from"./feature-earth-atlas-DrysJd4Y.js";var P=Math.PI/180,F=Math.PI*2,I=360,L=new S(typeof window<`u`?window.innerWidth:1280,typeof window<`u`?window.innerHeight:720);function ie(e,t){L.set(e,t)}function R(e,t,n,r=new o){let i=e*P,a=t*P,s=Math.cos(a),c=n*s*Math.cos(i),l=n*s*Math.sin(i),u=n*Math.sin(a);return r.set(c*O,u*O,-l*O)}function ae(e,t){let n=e??300;return n>1200?0xff6230:n>650?0xffa64d:n>=200&&n<=330?(t??1.2)<=2.2?5103784:5945599:n>330?0xe8c47a:8173823}function oe(e,t,n,r=0){let i=new x(e),a=(n??1.2)>2.4,s=(t??300)>1100,c=(t??300)>=200&&(t??300)<=340&&!a,l=s?new x(0xff5522):c?new x(5617919):a?i.clone().lerp(new x(0xffffff),.35):i.clone().lerp(new x(8965375),.45);return new v({uniforms:{uBaseColor:{value:i},uAtmoColor:{value:l},uLightDirLocal:{value:new o(-1,0,0)},uSeed:{value:r},uIsGas:{value:+!!a},uIsLava:{value:+!!s},uIsTemperate:{value:+!!c}},vertexShader:`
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
    `,transparent:!1,depthWrite:!0,depthTest:!0})}var z=null,se=null,B=null;async function V(){return z||(se||=fetch(`/assets/data/exoplanets.json`).then(e=>e.ok?e.json():null).then(e=>z=e?.systems??[]).catch(()=>[]))}function ce(e,t,n){B?.visitSystem(e,t,n)}function le(e,t,n,r){B?.visitPlanet(e,t,n,r)}function ue(){return B?.getPickerState()??null}var de=class{group;deepSpaceGroup;markerPoints=null;activeSystemGroup;activeAnchorMesh;activeSystem=null;activePlanetMeshes=[];activeHostPosLocal=new o;lastVirtualCamPos=new o;lastShowPlanetColors=k.showPlanetColors;loaded=!1;loading=!1;constructor(e,t){this.deepSpaceGroup=e,B=this,ee(()=>this.getClickTargets()),this.group=new l,this.group.name=`ExoplanetHostsGroup`,this.group.visible=k.showExoplanets,e.add(this.group),this.activeSystemGroup=new l,this.activeSystemGroup.name=`ActiveExoplanetSystemGroup`,this.activeSystemGroup.visible=!1,(t??e).add(this.activeSystemGroup),this.activeAnchorMesh=new _(new b(.6,20,20),new y({color:0xffe4b8})),this.activeAnchorMesh.name=`ExoplanetHostAnchor`,this.activeSystemGroup.add(this.activeAnchorMesh)}setVisible(e){k.showExoplanets=e,this.group.visible=e,e&&!this.loaded&&!this.loading&&this.loadMarkers()}async loadMarkers(){if(!(this.loaded||this.loading)){this.loading=!0;try{let e=await V(),t=e.length;if(t===0)return;let n=new Float32Array(t*3),r=new Float32Array(t*3),i=new o;for(let a=0;a<t;a++){let t=e[a];R(t.raDeg,t.decDeg,t.distPc,i),n[a*3]=i.x,n[a*3+1]=i.y,n[a*3+2]=i.z;let o=t.planets.some(e=>e.eqTempK!=null&&e.eqTempK>=200&&e.eqTempK<=330);r[a*3]=o?.3:.45,r[a*3+1]=o?.98:.78,r[a*3+2]=o?.75:1}let a=new T;a.setAttribute(`position`,new w(n,3)),a.setAttribute(`color`,new w(r,3));let s=new v({vertexShader:`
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
        `,transparent:!0,depthWrite:!1,blending:2});this.markerPoints=new C(a,s),this.markerPoints.frustumCulled=!1,this.group.add(this.markerPoints),this.loaded=!0}finally{this.loading=!1}}}ensureSystemBuilt(e){if(this.activeSystem===e&&this.activeSystemGroup.visible&&this.activePlanetMeshes.length>0){let t=Math.max(.05,...e.planets.map(e=>e.aAu||.1)),n=Math.max(1,Math.min(8,1.2/t))*50;return Math.max(4,t*n*.45)}for(let e=this.activeSystemGroup.children.length-1;e>=0;e--){let t=this.activeSystemGroup.children[e];if(t!==this.activeAnchorMesh){this.activeSystemGroup.remove(t);let e=t;e.geometry?.dispose(),Array.isArray(e.material)?e.material.forEach(e=>{e.dispose()}):e.material?.dispose()}}this.activePlanetMeshes=[],this.activeSystem=e;let t=R(e.raDeg,e.decDeg,e.distPc);this.activeHostPosLocal.copy(t),this.activeSystemGroup.visible=!0,this.syncCameraRelativeTransform();let n=Math.max(.05,...e.planets.map(e=>e.aAu||.1)),r=Math.max(1,Math.min(8,1.2/n))*50,i=k.showPlanetColors;return this.lastShowPlanetColors=i,e.planets.forEach((e,t)=>{let n=Math.max(2.2,(e.aAu||.1*(t+1))*r),a=ae(e.eqTempK,e.radiusEarth),o=[],s=0,c=n,l=0;for(let e=0;e<=I;e++){let t=e/I*F,r=Math.cos(t)*n,i=Math.sin(t)*n;o.push(r,0,i),e>0&&(s+=Math.hypot(r-c,i-l)),c=r,l=i}let u=new te;u.setPositions(o);let d=re({color:i?a:4491519,opacity:i?.9:.6,linewidth:2.5,resolution:L});d.uniforms.uTotalLength.value=s||1,d.uniforms.uMode.value=0;let f=new ne(u,d);f.name=`${e.name}_Orbit`,f.computeLineDistances(),f.frustumCulled=!1,this.activeSystemGroup.add(f);let p=Math.max(.18,Math.min(.85,(e.radiusEarth??1.2)**.38*.24)),m=oe(a,e.eqTempK,e.radiusEarth,t+1.37),h=new _(new b(1,32,32),m);h.name=e.name,h.scale.setScalar(p),h.userData={exoplanet:e,getVirtualPosition:()=>this.activeHostPosLocal.clone().add(h.position).applyQuaternion(this.deepSpaceGroup.quaternion)},this.activeSystemGroup.add(h),this.activePlanetMeshes.push({mesh:h,rec:e,phase0:t*1.4,orbitR:n,pRadius:p,planetColor:a,planetMaterial:m,orbitLine:f,orbitMaterial:d,totalLength:s||1})}),this.activeAnchorMesh.userData.getVirtualPosition=()=>this.activeHostPosLocal.clone().applyQuaternion(this.deepSpaceGroup.quaternion),this.update(k.date),Math.max(4,n*r*.45)}visitSystem(e,t,n){let r=this.ensureSystemBuilt(e);j({mesh:this.activeAnchorMesh,data:{name:`${e.host} (${e.planets.length} exoplanet${e.planets.length===1?``:`s`})`,radius:r},type:`star`},t,n),M(`Exoplanet System: ${e.host} (${e.distPc.toFixed(1)} pc · ${e.planets.length} planets)`)}visitPlanet(e,t,n,r){this.ensureSystemBuilt(e);let i=this.activePlanetMeshes.find(e=>e.rec.name===t);if(!i){this.visitSystem(e,n,r);return}j({mesh:i.mesh,data:{name:i.rec.name,radius:i.pRadius,isExoplanet:!0},type:`planet`},n,r);let a=i.rec.eqTempK?` · ${Math.round(i.rec.eqTempK)} K`:``,o=i.rec.radiusEarth?` · ${i.rec.radiusEarth.toFixed(2)} R⊕`:``;M(`Exoplanet: ${i.rec.name}${o}${a}`)}getClickTargets(){if(!this.activeSystem||!this.activeSystemGroup.visible)return[];let e=Math.max(.05,...this.activeSystem.planets.map(e=>e.aAu||.1)),t=Math.max(1,Math.min(8,1.2/e))*50,n=Math.max(4,e*t*.45),r=[{mesh:this.activeAnchorMesh,data:{name:`${this.activeSystem.host} (${this.activeSystem.planets.length} exoplanet${this.activeSystem.planets.length===1?``:`s`})`,radius:n},type:`star`}];for(let e of this.activePlanetMeshes)r.push({mesh:e.mesh,data:{name:e.rec.name,radius:e.pRadius,isExoplanet:!0},type:`planet`});return r}getPickerState(){return!this.activeSystem||!this.activeSystemGroup.visible?null:{system:this.activeSystem,hostMesh:this.activeAnchorMesh,planets:this.activePlanetMeshes.map(e=>({mesh:e.mesh,rec:e.rec}))}}syncCameraRelativeTransform(){if(this.activeSystemGroup.parent!==this.deepSpaceGroup){this.activeSystemGroup.quaternion.copy(this.deepSpaceGroup.quaternion);let e=this.activeHostPosLocal.clone().applyQuaternion(this.deepSpaceGroup.quaternion);this.activeSystemGroup.position.copy(e).sub(this.lastVirtualCamPos)}else this.activeSystemGroup.position.copy(this.activeHostPosLocal)}update(e,t){if(t&&this.lastVirtualCamPos.copy(t),!this.activeSystem||!this.activeSystemGroup.visible)return;this.syncCameraRelativeTransform();let n=e.getTime()/864e5,r=k.showPlanetColors,i=r!==this.lastShowPlanetColors;i&&(this.lastShowPlanetColors=r);for(let e of this.activePlanetMeshes){let t=Math.max(.5,e.rec.periodDays||30),a=e.phase0+n/t*F,o=Math.cos(a)*e.orbitR,s=Math.sin(a)*e.orbitR;e.mesh.position.set(o,0,s),e.planetMaterial.uniforms.uLightDirLocal.value.set(-Math.cos(a),0,-Math.sin(a));let c=(a%F+F)%F/F;e.orbitMaterial.uniforms.uCenterDistance.value=c*e.totalLength,e.orbitLine.visible=k.showOrbits,i&&(e.orbitMaterial.color.setHex(r?e.planetColor:4491519),e.orbitMaterial.opacity=r?.9:.6)}}},H=1/3.261563777*O,U=O*1e6,et=Math.PI/180,W=[{id:`omega_cen`,name:`ω Centauri (NGC 5139)`,tier:`halo`,kind:`globular`,raDeg:201.697,decDeg:-47.48,distMly:.017,diameterMly:2e-4,color:0xffe4aa,summary:`Largest globular cluster in the Milky Way (~10 million stars, 17,000 ly).`},{id:`m13`,name:`M13 Hercules Cluster`,tier:`halo`,kind:`globular`,raDeg:250.423,decDeg:36.46,distMly:.025,diameterMly:15e-5,color:0xffdf9e,summary:`Iconic northern globular cluster (~300,000 stars, 25,000 ly).`},{id:`lmc`,name:`Large Magellanic Cloud`,tier:`halo`,kind:`dwarf`,raDeg:80.894,decDeg:-69.756,distMly:.163,diameterMly:.032,color:0x99ccff,textureFile:`lmc.webp`,inclinationDeg:35,paDeg:122,summary:`Largest satellite galaxy of the Milky Way (163,000 ly).`},{id:`smc`,name:`Small Magellanic Cloud`,tier:`halo`,kind:`dwarf`,raDeg:13.187,decDeg:-72.829,distMly:.203,diameterMly:.019,color:0xaad4ff,textureFile:`smc.webp`,inclinationDeg:64,paDeg:45,summary:`Dwarf irregular companion galaxy (203,000 ly).`},{id:`sgr_dsph`,name:`Sagittarius Dwarf Spheroidal`,tier:`halo`,kind:`dwarf`,raDeg:283.76,decDeg:-30.48,distMly:.065,diameterMly:.01,color:0xffc88a,summary:`Satellite galaxy actively merging with the Milky Way, forming the Sagittarius Stream.`},{id:`fornax_dsph`,name:`Fornax Dwarf Galaxy`,tier:`halo`,kind:`dwarf`,raDeg:39.997,decDeg:-34.449,distMly:.46,diameterMly:.008,color:0xffd5a5,summary:`Milky Way dwarf spheroidal galaxy hosting 6 globular clusters (460,000 ly).`},{id:`m31`,name:`Andromeda Galaxy (M31)`,tier:`local`,kind:`spiral`,raDeg:10.685,decDeg:41.269,distMly:2.537,diameterMly:.22,color:0xffe4b8,textureFile:`m31.webp`,inclinationDeg:77,paDeg:38,hasDustLane:!0,summary:`Nearest major spiral galaxy (~1 trillion stars, 2.54 Mly), accompanied by satellite galaxies M32 and M110.`},{id:`m33`,name:`Triangulum Galaxy (M33)`,tier:`local`,kind:`spiral`,raDeg:23.462,decDeg:30.66,distMly:2.73,diameterMly:.06,color:0x9ed4ff,textureFile:`m33.webp`,inclinationDeg:56,paDeg:23,summary:`Third-largest member of the Local Group (2.73 Mly).`},{id:`m81`,name:`Bode's Galaxy (M81)`,tier:`local`,kind:`spiral`,raDeg:148.888,decDeg:69.065,distMly:11.8,diameterMly:.095,color:0xffdfa8,textureFile:`m81.webp`,inclinationDeg:58,paDeg:157,hasDustLane:!0,summary:`Grand-design spiral galaxy in the M81 Group (11.8 Mly).`},{id:`m82`,name:`Cigar Galaxy (M82)`,tier:`local`,kind:`spiral`,raDeg:148.968,decDeg:69.68,distMly:11.9,diameterMly:.04,color:0xff8c6e,textureFile:`m82.webp`,inclinationDeg:80,paDeg:65,edgeOnPhoto:!0,hasDustLane:!0,starburstOutflow:!0,summary:`Starburst galaxy interacting strongly with M81, driving colossal crimson H-alpha superwinds (11.9 Mly).`},{id:`cen_a`,name:`Centaurus A (NGC 5128)`,tier:`local`,kind:`elliptical`,raDeg:201.365,decDeg:-43.019,distMly:12.4,diameterMly:.065,color:0xffbe88,textureFile:`cen_a.webp`,inclinationDeg:75,paDeg:120,edgeOnPhoto:!0,hasDustLane:!0,jetColor:9226495,bipolarJet:!0,summary:`Nearest active radio galaxy with dark central dust lane and relativistic supermassive black hole jets (12.4 Mly).`},{id:`ngc253`,name:`Sculptor Galaxy (NGC 253)`,tier:`local`,kind:`spiral`,raDeg:11.888,decDeg:-25.288,distMly:11.4,diameterMly:.09,color:0xffd9a0,textureFile:`ngc253.webp`,inclinationDeg:78,paDeg:52,edgeOnPhoto:!0,hasDustLane:!0,summary:`Bright starburst spiral anchoring the Sculptor Filament (11.4 Mly).`},{id:`m101`,name:`Pinwheel Galaxy (M101)`,tier:`local`,kind:`spiral`,raDeg:210.802,decDeg:54.349,distMly:21,diameterMly:.17,color:0xb0d8ff,textureFile:`m101.webp`,inclinationDeg:18,paDeg:39,summary:`Giant face-on grand-design spiral galaxy in Ursa Major (21 Mly).`},{id:`m51`,name:`Whirlpool Galaxy (M51)`,tier:`local`,kind:`spiral`,raDeg:202.47,decDeg:47.195,distMly:27.9,diameterMly:.077,color:0xbadbff,textureFile:`m51.webp`,inclinationDeg:20,paDeg:170,summary:`Classic interacting grand-design spiral galaxy bridged to companion NGC 5195 (28 Mly).`},{id:`m104`,name:`Sombrero Galaxy (M104)`,tier:`local`,kind:`spiral`,raDeg:189.998,decDeg:-11.623,distMly:31.1,diameterMly:.05,color:0xffe2b5,textureFile:`m104.webp`,inclinationDeg:84,paDeg:90,edgeOnPhoto:!0,hasDustLane:!0,summary:`Edge-on luminous bulge spiral ringed by a razor-sharp dark equatorial dust lane (31 Mly).`},{id:`m87`,name:`Virgo A (M87)`,tier:`local`,kind:`elliptical`,raDeg:187.706,decDeg:12.391,distMly:53.5,diameterMly:.24,color:0xffcf88,textureFile:`m87.webp`,inclinationDeg:45,paDeg:110,edgeOnPhoto:!0,jetColor:7261183,bipolarJet:!1,summary:`Supergiant elliptical at the heart of the Virgo Cluster hosting the 6.5B M☉ M87* black hole and relativistic jet (53.5 Mly).`},{id:`virgo_cluster`,name:`Virgo Cluster`,tier:`supercluster`,kind:`cluster`,raDeg:186.63,decDeg:12.72,distMly:53.8,diameterMly:15,color:0xffd584,summary:`Core galaxy cluster of the Local Supercluster (~1,500 galaxies, 54 Mly).`},{id:`fornax_cluster`,name:`Fornax Cluster`,tier:`supercluster`,kind:`cluster`,raDeg:54.62,decDeg:-35.45,distMly:62,diameterMly:10,color:0xffc87a,summary:`Second-richest galaxy cluster within 100 Mly (62 Mly).`},{id:`hydra_centaurus`,name:`Hydra-Centaurus Supercluster`,tier:`supercluster`,kind:`supercluster`,raDeg:192,decDeg:-41,distMly:155,diameterMly:45,color:0xffa870,summary:`Massive supercluster wing of Laniakea toward the Great Attractor (155 Mly).`},{id:`great_attractor`,name:`Great Attractor / Norma Cluster`,tier:`supercluster`,kind:`supercluster`,raDeg:243.8,decDeg:-60.9,distMly:220,diameterMly:50,color:0xff7e60,summary:`Gravitational focal basin of the Laniakea Supercluster (220 Mly).`},{id:`perseus_pisces`,name:`Perseus-Pisces Supercluster`,tier:`supercluster`,kind:`supercluster`,raDeg:49.9,decDeg:41.5,distMly:240,diameterMly:80,color:9226495,summary:`300-Mly-long galactic wall opposite the Great Attractor (240 Mly).`},{id:`coma_cluster`,name:`Coma Cluster (Abell 1656)`,tier:`supercluster`,kind:`cluster`,raDeg:194.95,decDeg:27.98,distMly:321,diameterMly:25,color:0xffdc96,summary:`Dense rich cluster of >1,000 galaxies in the Great Wall (321 Mly).`},{id:`shapley`,name:`Shapley Supercluster`,tier:`supercluster`,kind:`supercluster`,raDeg:202,decDeg:-31.5,distMly:650,diameterMly:110,color:0xff92c2,summary:`Largest concentration of galaxies in our nearby cosmic neighborhood (650 Mly).`},{id:`laniakea`,name:`Laniakea Supercluster`,tier:`supercluster`,kind:`supercluster`,raDeg:196,decDeg:-43,distMly:250,diameterMly:260,color:0xffc478,summary:`Our home supercluster basin ("Immeasurable Heaven") spanning 520 million light-years and 100,000 galaxies flowing toward the Great Attractor.`},{id:`qso_3c273`,name:`3C 273 (Nearest Bright Quasar)`,tier:`supercluster`,kind:`quasar`,raDeg:187.2779,decDeg:2.0524,distMly:2440,diameterMly:12,color:8316671,jetColor:5425407,bipolarJet:!1,summary:`First quasar ever identified (1963) and brightest in Earth’s sky—powered by an 886-million-M☉ black hole shining 4 trillion times brighter than the Sun (2.44 Gly).`},{id:`ton_618`,name:`TON 618 (Hyperluminous Quasar)`,tier:`supercluster`,kind:`quasar`,raDeg:187.104,decDeg:26.584,distMly:10400,diameterMly:38,color:0xffd27a,jetColor:8839423,bipolarJet:!0,summary:`One of the most massive black holes ever discovered (~40–66 billion M☉), outshining the Milky Way 140 trillion times over (10.4 Gly).`}];function tt(e,t,n){let r=n/3.261563777,i=e*et,a=t*et,o=Math.cos(a);return[r*o*Math.cos(i),r*Math.sin(a),-r*o*Math.sin(i)]}function nt(){if(typeof document>`u`)return null;let e=document.createElement(`canvas`);e.width=64,e.height=64;let t=e.getContext(`2d`);if(!t)return null;let n=t.createRadialGradient(32,32,0,32,32,32);n.addColorStop(0,`rgba(255,255,255,1.0)`),n.addColorStop(.18,`rgba(255,255,255,0.88)`),n.addColorStop(.48,`rgba(210,235,255,0.24)`),n.addColorStop(1,`rgba(0,0,0,0.0)`),t.fillStyle=n,t.fillRect(0,0,64,64);let r=new g(e);return r.needsUpdate=!0,r}function G(e,t,n=1){return new v({uniforms:{uMap:{value:null},uHasMap:{value:0},uColor:{value:new x(e)},uSpiral:{value:+!!t},uOpacity:{value:n}},vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 vUv;
      varying float vFacing;
      void main() {
        vUv = uv;
        vec3 worldNormal = normalize(mat3(modelMatrix) * normal);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vec3 viewDir = normalize(cameraPosition - worldPos.xyz);
        vFacing = abs(dot(worldNormal, viewDir));
        gl_Position = projectionMatrix * viewMatrix * worldPos;
        #include <logdepthbuf_vertex>
      }
    `,fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform sampler2D uMap;
      uniform float uHasMap;
      uniform vec3 uColor;
      uniform float uSpiral;
      uniform float uOpacity;
      varying vec2 vUv;
      varying float vFacing;
      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        if (r > 1.0) discard;

        // Smoothly fade the 2D photographic plane at extreme grazing edge-on angles
        // so the true 3D volumetric bulge + dust lane takes over seamlessly!
        float edgeFade = smoothstep(0.06, 0.36, vFacing);

        if (uHasMap > 0.5) {
          vec4 tex = texture2D(uMap, vUv);
          float a = tex.a * edgeFade * uOpacity;
          if (a < 0.004) discard;
          gl_FragColor = vec4(tex.rgb * (0.95 + 0.15 * uOpacity), a);
          #include <logdepthbuf_fragment>
          return;
        }

        // Clean procedural spiral/halo fallback (clusters, superclusters, or while WebP loads)
        float core = exp(-r * r * 14.0);
        float halo = exp(-r * 3.4) * 0.55;
        float arms = 1.0;
        if (uSpiral > 0.5) {
          float ang = atan(p.y, p.x);
          float swirl = 0.5 + 0.5 * cos(ang * 2.0 - r * 7.5);
          arms = mix(0.55, 1.25, swirl) * smoothstep(1.0, 0.25, r);
        }
        float a = clamp(core + halo * arms, 0.0, 1.0) * (0.35 + 0.65 * edgeFade) * uOpacity;
        vec3 col = mix(uColor, vec3(1.0, 0.97, 0.92), core * 0.65);
        gl_FragColor = vec4(col * a, a * 0.85);
        #include <logdepthbuf_fragment>
      }
    `,transparent:!0,depthWrite:!1,blending:2,side:2})}function rt(e,t,n){return new v({uniforms:{uColor:{value:new x(e)},uElliptical:{value:+!!t},uDustLane:{value:+!!n}},vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 vLocalPos;
      varying vec3 vLocalCam;
      void main() {
        vLocalPos = position;
        vLocalCam = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        #include <logdepthbuf_vertex>
      }
    `,fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform vec3 uColor;
      uniform float uElliptical;
      uniform float uDustLane;
      varying vec3 vLocalPos;
      varying vec3 vLocalCam;

      void main() {
        vec3 ro = vLocalCam;
        vec3 rd = normalize(vLocalPos - vLocalCam);

        float b = dot(ro, rd);
        float c = dot(ro, ro) - 1.0;
        float disc = b * b - c;
        if (disc < 0.0) discard;
        float sq = sqrt(disc);
        float tNear = max(0.0, -b - sq);
        float tFar = -b + sq;
        if (tFar <= tNear) discard;

        const int STEPS = 28;
        float dt = (tFar - tNear) / float(STEPS);
        vec3 accum = vec3(0.0);
        float trans = 1.0;

        for (int i = 0; i < STEPS; i++) {
          float t = tNear + (float(i) + 0.5) * dt;
          vec3 p = ro + rd * t;
          float r = length(p);
          if (r > 0.98) continue;

          // Oblate 3D galactic bulge + thick disk profile
          float flatten = mix(2.35, 1.25, uElliptical);
          float rBulge = length(vec3(p.x, p.y * 1.45, p.z));
          float rDisk = length(vec3(p.x, p.y * flatten, p.z));

          float bulge = exp(-rBulge * rBulge * 14.0) * 1.15;
          float halo = exp(-rDisk * 3.8) * 0.28 * smoothstep(0.96, 0.45, r);
          float lum = bulge + halo;

          // Realistic dark absorbing equatorial dust lane (M31, M104 Sombrero, Centaurus A, M82)
          float dustAbsorb = 0.0;
          if (uDustLane > 0.5) {
            float rho = length(p.xz);
            float dustBandY = exp(-pow(p.y / 0.055, 2.0));
            float dustRingR = smoothstep(0.14, 0.34, rho) * smoothstep(0.92, 0.58, rho);
            dustAbsorb = dustBandY * dustRingR * 2.6;
          }

          vec3 starCol = mix(uColor, vec3(1.0, 0.96, 0.86), clamp(bulge * 0.85, 0.0, 1.0));
          accum += starCol * lum * dt * 1.45 * trans;
          trans *= exp(-dustAbsorb * dt * 2.2);
        }

        float alpha = clamp(length(accum) * 0.85 + (1.0 - trans) * 0.72, 0.0, 0.92);
        if (alpha < 0.005) discard;
        vec3 outCol = 1.0 - exp(-accum * 1.15);
        gl_FragColor = vec4(outCol, alpha);
        #include <logdepthbuf_fragment>
      }
    `,transparent:!0,depthWrite:!1,side:1})}function it(e,t,r){let i=t>>>0,a=()=>(i=i*1664525+0x3c6ef35f>>>0)/4294967296,o=e.id===`m31`?750:e.tier===`local`?420:220,s=new Float32Array(o*3),c=new Float32Array(o*3),l=new x(e.color),u=new x(0x98ceff),d=new x(0xffe4b0),f=new x(0xff7ca8),p=new x;for(let t=0;t<o;t++){let n=0,r=0,i=0;if(e.kind===`spiral`){if(t<o*.22){let e=a()*2-1,t=a()*Math.PI*2,o=.06+a()**1.6*.42,s=Math.sqrt(Math.max(0,1-e*e));n=o*s*Math.cos(t),r=o*e*.55,i=o*s*Math.sin(t),p.copy(d)}else{let e=t%2,o=.08+a()**.85*.42,s=e*Math.PI+o*7.8+(a()-.5)*(.45+o*.9),c=(a()-.5)*.055*(1.2-o);n=Math.cos(s)*o,r=c,i=Math.sin(s)*o;let d=a();p.copy(d<.12?f:d<.58?u:l)}}else{let e=a()*2-1,t=a()*Math.PI*2,o=a()**1.55*.45,s=Math.sqrt(Math.max(0,1-e*e));n=o*s*Math.cos(t),r=o*e*.72,i=o*s*Math.sin(t),p.copy(d).lerp(l,a())}s[t*3]=n,s[t*3+1]=r,s[t*3+2]=i;let m=.35+.65*a()**1.3;c[t*3]=p.r*m,c[t*3+1]=p.g*m,c[t*3+2]=p.b*m}let m=new T;m.setAttribute(`position`,new w(s,3)),m.setAttribute(`color`,new w(c,3));let h=new n({size:2.6,sizeAttenuation:!1,vertexColors:!0,map:r??void 0,transparent:!0,opacity:.78,depthWrite:!1,blending:2}),g=new C(m,h);return g.frustumCulled=!1,g}function K(e,t){let n=new l,r=t=>{let n=new f(.048,.72,16,1,!0);n.translate(0,.36,0),t<0&&n.rotateX(Math.PI);let r=new v({uniforms:{uColor:{value:new x(e)}},vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          #include <logdepthbuf_vertex>
        }
      `,fragmentShader:`
        #include <common>
        #include <logdepthbuf_pars_fragment>
        uniform vec3 uColor;
        varying vec2 vUv;
        void main() {
          // vUv.y = 1 near apex (core), 0 at far outer tip
          float along = smoothstep(0.0, 0.45, vUv.y) * smoothstep(1.0, 0.85, vUv.y);
          float knots = 0.65 + 0.35 * sin(vUv.y * 28.0);
          float a = along * knots * 0.68;
          vec3 col = mix(uColor, vec3(1.0, 0.98, 1.0), smoothstep(0.65, 0.95, vUv.y));
          gl_FragColor = vec4(col * a, a);
          #include <logdepthbuf_fragment>
        }
      `,transparent:!0,depthWrite:!1,blending:2,side:2}),i=new _(n,r);return i.frustumCulled=!1,i};return n.add(r(1)),t&&n.add(r(-1)),n}var at=null;function ot(e,t){return at?.flyToLandmark(e,t)??!1}var st=class{group;labelOverlay;labelPool=[];landmarkRecords=[];cosmicWebPoints=null;cosmicWebLines=null;cmbHorizonMesh=null;cmbHorizonMat=null;galaxyDiscs;texLoader=new r;sparkTex;texturesRequested=!1;tmpProj=new o;tmpWorld=new o;constructor(e){at=this,this.group=new l,this.group.name=`ExtragalacticUniverseGroup`,this.group.visible=!1,e.add(this.group),this.galaxyDiscs=new l,this.group.add(this.galaxyDiscs),this.sparkTex=nt(),this.labelOverlay=document.createElement(`div`),this.labelOverlay.className=`nomenclature-overlay extragalactic-overlay`,document.body.appendChild(this.labelOverlay);for(let e=0;e<W.length+1;e++){let e=document.createElement(`div`);e.className=`nomenclature-label extragalactic-label`,e.style.display=`none`,this.labelOverlay.appendChild(e),this.labelPool.push(e)}this.buildUniverseGeometry()}ensureTexturesLoaded(){if(!this.texturesRequested){this.texturesRequested=!0;for(let e of this.landmarkRecords){if(!e.lm.textureFile||e.textureLoaded)continue;e.textureLoaded=!0;let t=`/assets/dso/${e.lm.textureFile}`;this.texLoader.load(t,t=>{t.colorSpace=E,t.anisotropy=4;for(let n of e.photoMaterials)n.uniforms.uMap.value=t,n.uniforms.uHasMap.value=1})}}}buildUniverseGeometry(){let r=new i(1,1),a=new m(.96,.96,.96);for(let e=0;e<W.length;e++){let t=W[e],n=tt(t.raDeg,t.decDeg,t.distMly),i=new l;i.position.set(n[0],n[1],n[2]);let o=Math.max(.015,t.diameterMly/3.261563777*(t.tier===`supercluster`?1.4:2.35));i.scale.setScalar(o);let s=(t.inclinationDeg??e*53%80)*Math.PI/180,c=(t.paDeg??e*71%180)*Math.PI/180;i.rotation.set(s,c,0);let u=[];if(t.textureFile){if(t.edgeOnPhoto)for(let e=0;e<3;e++){let n=G(t.color,t.kind===`spiral`,e===0?1:.72),a=new _(r,n);a.rotation.y=e*Math.PI/3,a.frustumCulled=!1,i.add(a),u.push(n)}else{let e=G(t.color,t.kind===`spiral`,1.05),n=new _(r,e);n.rotation.x=-Math.PI/2,n.frustumCulled=!1,i.add(n),u.push(e)}let n=rt(t.color,t.kind===`elliptical`||t.kind===`dwarf`,!!t.hasDustLane),o=new _(a,n);if(o.scale.setScalar(t.kind===`elliptical`?.92:.76),o.frustumCulled=!1,i.add(o),i.add(it(t,9001+e*7919,this.sparkTex)),t.id===`m31`){let e=(e,t,n)=>{let r=rt(n,!0,!1),o=new _(a,r);o.position.set(e[0],e[1],e[2]),o.scale.setScalar(t),o.frustumCulled=!1,i.add(o)};e([.24,.14,.18],.16,0xfff0cc),e([-.34,-.18,-.26],.24,0xffe4be)}if(t.jetColor){let e=K(t.jetColor,!!t.bipolarJet);i.add(e)}if(t.id===`m87`){let e=new d(.032,.058,48),t=new y({color:0xffa638,transparent:!0,opacity:.92,side:2,depthWrite:!1,blending:2}),n=new _(e,t);n.position.z=.01,i.add(n)}if(t.starburstOutflow){let e=K(0xff4e6a,!0);e.scale.set(2.4,.85,2.4),i.add(e)}}else{let e=G(t.color,t.kind===`spiral`,t.kind===`quasar`?1:.92),n=new _(r,e);if(n.frustumCulled=!1,i.add(n),t.tier===`supercluster`){let t=new _(r,e);t.rotation.y=Math.PI/2,t.frustumCulled=!1,i.add(t)}if(t.kind===`quasar`){let e=K(t.jetColor??7395583,!!t.bipolarJet);e.scale.setScalar(1.35),i.add(e);let n=new _(new d(.08,.22,48),new y({color:t.color,transparent:!0,opacity:.85,side:2,depthWrite:!1,blending:2}));n.rotation.x=Math.PI*.38,i.add(n)}}this.galaxyDiscs.add(i),this.landmarkRecords.push({lm:t,mpc:n,assembly:i,photoMaterials:u,textureLoaded:!1})}let o=this.landmarkRecords.filter(e=>e.lm.tier!==`halo`&&e.lm.kind!==`quasar`),s=8500,c=new Float32Array(s*3),f=new Float32Array(s*3),p=421973,h=()=>(p=p*1664525+0x3c6ef35f>>>0)/4294967296,g=()=>(h()+h()+h()-1.5)*.85,S=o.map(e=>({pos:e.mpc,color:new x(e.lm.color)})),E=[0xffc888,9226495,0xff9ec8,0x98f0e8,0xffdc96];for(let e=0;e<36;e++){let t=80+h()**.72*340,n=Math.acos(2*h()-1),r=h()*Math.PI*2;S.push({pos:[t*Math.sin(n)*Math.cos(r),t*Math.cos(n),t*Math.sin(n)*Math.sin(r)],color:new x(E[e%E.length])})}let D=[],O=[],k=[];for(let e=0;e<S.length;e++){let t=[];for(let n=e+1;n<S.length;n++){let r=S[e].pos[0]-S[n].pos[0],i=S[e].pos[1]-S[n].pos[1],a=S[e].pos[2]-S[n].pos[2];t.push({j:n,d2:r*r+i*i+a*a})}t.sort((e,t)=>e.d2-t.d2);let n=Math.min(3,t.length);for(let r=0;r<n;r++){let n=t[r].j;D.push([e,n]),O.push(...S[e].pos,...S[n].pos),k.push(S[e].color.r*.42,S[e].color.g*.42,S[e].color.b*.42,S[n].color.r*.42,S[n].color.g*.42,S[n].color.b*.42)}}for(let e=0;e<s;e++){let[t,n]=D[e%D.length],r=S[t],i=S[n],a=h(),s=.45+.55*Math.sin(a*Math.PI),l=(t<o.length?5.2:9.5)*s;c[e*3]=r.pos[0]*(1-a)+i.pos[0]*a+g()*l,c[e*3+1]=r.pos[1]*(1-a)+i.pos[1]*a+g()*l,c[e*3+2]=r.pos[2]*(1-a)+i.pos[2]*a+g()*l;let u=r.color.clone().lerp(i.color,a),d=.28+.62*h();f[e*3]=u.r*d,f[e*3+1]=u.g*d,f[e*3+2]=u.b*d}let A=new T;A.setAttribute(`position`,new w(c,3)),A.setAttribute(`color`,new w(f,3));let j=new n({size:2.1,sizeAttenuation:!1,vertexColors:!0,transparent:!0,opacity:.65,depthWrite:!1,blending:2});this.cosmicWebPoints=new C(A,j),this.cosmicWebPoints.frustumCulled=!1,this.group.add(this.cosmicWebPoints);let M=new T;M.setAttribute(`position`,new t(O,3)),M.setAttribute(`color`,new t(k,3)),this.cosmicWebLines=new e(M,new u({vertexColors:!0,transparent:!0,opacity:.16,depthWrite:!1,blending:2})),this.cosmicWebLines.frustumCulled=!1,this.group.add(this.cosmicWebLines);let N=new b(14200,64,48);this.cmbHorizonMat=new v({uniforms:{uOpacity:{value:0}},vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          #include <logdepthbuf_vertex>
        }
      `,fragmentShader:`
        #include <logdepthbuf_pars_fragment>
        uniform float uOpacity;
        varying vec3 vDir;
        float h3(vec3 p) {
          p = fract(p * 0.3183099 + 0.1);
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }
        float n3(vec3 x) {
          vec3 i = floor(x);
          vec3 f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(h3(i+vec3(0,0,0)), h3(i+vec3(1,0,0)), f.x),
                mix(h3(i+vec3(0,1,0)), h3(i+vec3(1,1,0)), f.x), f.y),
            mix(mix(h3(i+vec3(0,0,1)), h3(i+vec3(1,0,1)), f.x),
                mix(h3(i+vec3(0,1,1)), h3(i+vec3(1,1,1)), f.x), f.y),
            f.z
          );
        }
        float fbm(vec3 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 5; i++) {
            v += a * n3(p);
            p = p * 2.15 + vec3(3.1, -1.7, 2.3);
            a *= 0.52;
          }
          return v;
        }
        void main() {
          #include <logdepthbuf_fragment>
          if (uOpacity < 0.005) discard;
          // Multi-scale Planck acoustic-peak temperature fluctuations (cold blue -> cyan -> yellow -> hot red)
          float t = clamp((fbm(vDir * 6.5) * 0.65 + fbm(vDir * 16.0) * 0.35 - 0.18) * 1.65, 0.0, 1.0);
          vec3 c0 = vec3(0.05, 0.16, 0.52);
          vec3 c1 = vec3(0.16, 0.62, 0.88);
          vec3 c2 = vec3(0.95, 0.84, 0.36);
          vec3 c3 = vec3(0.86, 0.22, 0.10);
          vec3 col = t < 0.35 ? mix(c0, c1, t / 0.35)
                   : t < 0.68 ? mix(c1, c2, (t - 0.35) / 0.33)
                              : mix(c2, c3, (t - 0.68) / 0.32);
          gl_FragColor = vec4(col * 0.55, uOpacity);
        }
      `,transparent:!0,depthWrite:!1,side:1,blending:2}),this.cmbHorizonMesh=new _(N,this.cmbHorizonMat),this.cmbHorizonMesh.name=`PlanckCmbHorizon`,this.cmbHorizonMesh.frustumCulled=!1,this.group.add(this.cmbHorizonMesh)}flyToLandmark(e,t){let n=this.landmarkRecords.find(t=>t.lm.id===e);if(!n)return!1;k.showExtragalactic||(k.showExtragalactic=!0),this.ensureTexturesLoaded(),A()&&N(t,!0);let{lm:r,mpc:i,assembly:a}=n,s=new o(i[0]*U,i[1]*U,i[2]*U),l=(r.edgeOnPhoto?new o(.28,.26,.92).normalize():new o(.35,.78,.52).normalize()).clone().applyEuler(a.rotation).normalize();if(k.referencePlane===`Ecliptic`){let e=new c(h.degToRad(-23.44),0,0);s.applyEuler(e),l.applyEuler(e).normalize()}let u=Math.max(.04,r.diameterMly*(r.tier===`supercluster`?1.85:2.15))*1e6*H,d=s.clone().addScaledVector(l,u);return t.resetMomentum?.(),t.syncGalacticPivot?.(new o(0,0,0)),t.setVirtualTarget?.(s),t.setVirtualPosition?.(d),M(`${r.name} (${r.distMly<1?`${Math.round(r.distMly*1e3)}k ly`:`${r.distMly.toFixed(1)} Mly`})`),!0}hideLabels(){for(let e=0;e<this.labelPool.length;e++)this.labelPool[e].style.display!==`none`&&(this.labelPool[e].style.display=`none`)}update(e,t,n){if(!k.showExtragalactic){this.group.visible=!1,this.hideLabels();return}let r=t.length()/H;if(r<8e3){this.group.visible=!1,this.hideLabels();return}this.group.visible=!0,this.ensureTexturesLoaded();let i=k.showCosmicWeb;if(this.cosmicWebPoints&&(this.cosmicWebPoints.visible=i),this.cosmicWebLines&&(this.cosmicWebLines.visible=i&&r>15e6),this.cmbHorizonMesh&&this.cmbHorizonMat){let e=r/1e6,t=k.showCmbHorizon?Math.max(0,Math.min(.42,(e-180)/800*.42)):0;this.cmbHorizonMesh.visible=t>.005,this.cmbHorizonMat.uniforms.uOpacity.value=t}let a=t.x/U,c=t.y/U,l=t.z/U;this.group.rotation.copy(n),this.group.scale.setScalar(1e3);let u=new s().setFromEuler(n).invert(),d=new o(a,c,l).applyQuaternion(u);if(this.group.position.copy(d).applyEuler(n).multiplyScalar(-1e3),this.group.updateMatrixWorld(!0),!k.showExtragalacticLabels||document.body.classList.contains(`cinema-mode`)){this.hideLabels();return}let f=window.innerWidth,p=window.innerHeight,m=0,h=[];r>12e4&&h.push({label:`Milky Way`,sub:`Home Galaxy`,mpc:[0,0,0],tier:`local`});for(let{lm:e,mpc:t}of this.landmarkRecords){if(e.tier===`halo`&&(r<12e3||r>35e5)||e.tier===`local`&&r<18e4||e.tier===`supercluster`&&r<6e6)continue;let n=e.distMly<1?`${Math.round(e.distMly*1e3)}k ly`:`${e.distMly.toFixed(1)} Mly`;h.push({label:e.name,sub:n,mpc:t,tier:e.tier})}let g=[];for(let t of h){if(m>=this.labelPool.length)break;if(this.tmpWorld.set(t.mpc[0],t.mpc[1],t.mpc[2]).applyMatrix4(this.group.matrixWorld),this.tmpProj.copy(this.tmpWorld).project(e),this.tmpProj.z<-1||this.tmpProj.z>1)continue;let n=(this.tmpProj.x*.5+.5)*f,r=(-this.tmpProj.y*.5+.5)*p;if(n<50||n>f-50||r<50||r>p-80)continue;let i=!1;for(let e of g)if((n-e.x)**2+(r-e.y)**2<6084){i=!0;break}if(i)continue;g.push({x:n,y:r});let a=this.labelPool[m];a.style.display=`flex`,a.style.opacity=`0.9`,a.style.transform=`translate3d(${n.toFixed(1)}px, ${r.toFixed(1)}px, 0)`,a.dataset.key!==t.label&&(a.dataset.key=t.label,a.innerHTML=`<span class="nomenclature-dot" style="background:#ffb878;box-shadow:0 0 6px #ff9248;"></span><span class="nomenclature-text">${t.label}<span class="nomenclature-type"> · ${t.sub}</span></span>`),m++}for(let e=m;e<this.labelPool.length;e++)this.labelPool[e].style.display!==`none`&&(this.labelPool[e].style.display=`none`)}},q=O*.30660139380129003,ct=Math.PI/180,J=[{id:`sgr_a`,catalogAliases:[`SGR A*`,`SGRA`,`GALACTIC CENTER`],name:`Sagittarius A* (Galactic Center)`,kind:`blackhole`,raDeg:266.4168,decDeg:-29.0078,distLy:26670,diameterLy:.12,primaryColor:0xffb347,secondaryColor:0xff5a1f,coreColor:0xfff5d6,summary:`4.3-million-solar-mass supermassive black hole at the center of the Milky Way, orbited by relativistic S-stars.`},{id:`m42`,catalogAliases:[`M42`,`NGC 1976`],name:`M42 — Orion Nebula`,kind:`emission_nebula`,raDeg:83.8221,decDeg:-5.3911,distLy:1344,diameterLy:24,textureFile:`m42.webp`,primaryColor:0xff6da8,secondaryColor:6477567,coreColor:0xe6f8ff,summary:`Closest massive star-forming H II region (1,344 ly), illuminated from within by the Trapezium OB star cluster.`},{id:`m1`,catalogAliases:[`M1`,`NGC 1952`],name:`M1 — Crab Nebula`,kind:`supernova`,raDeg:83.6331,decDeg:22.0145,distLy:6500,diameterLy:11,textureFile:`m1.webp`,primaryColor:0xff7048,secondaryColor:6863103,coreColor:0xdaf2ff,summary:`Expanding remnant of the 1054 AD supernova, powered at its core by a 30 Hz spinning neutron star pulsar.`},{id:`m16`,catalogAliases:[`M16`,`NGC 6611`],name:`M16 — Eagle Nebula (Pillars of Creation)`,kind:`emission_nebula`,raDeg:274.7,decDeg:-13.8067,distLy:5700,diameterLy:28,textureFile:`m16.webp`,primaryColor:0xe89b52,secondaryColor:5031124,coreColor:0xfff0cc,summary:`Towering interstellar gas and dust pillars sculpted by intense UV radiation from the young NGC 6611 star cluster.`},{id:`m57`,catalogAliases:[`M57`,`NGC 6720`],name:`M57 — Ring Nebula`,kind:`planetary_ring`,raDeg:283.3962,decDeg:33.0292,distLy:2567,diameterLy:2.6,primaryColor:4124882,secondaryColor:0xff5a4a,coreColor:0xc2f5ff,summary:`Iconic toroidal planetary nebula expelled by a dying sun-like star, revealing a blazing hot central white dwarf.`},{id:`ngc7293`,catalogAliases:[`NGC 7293`,`C63`,`HELIX`],name:`NGC 7293 — Helix Nebula`,kind:`planetary_helix`,raDeg:337.4106,decDeg:-20.8372,distLy:655,diameterLy:5.7,primaryColor:4774143,secondaryColor:0xff5e42,coreColor:0xd8f8ff,summary:`One of the closest bright planetary nebulae ("Eye of God", 655 ly), structured as a glowing double-ringed helix.`},{id:`m27`,catalogAliases:[`M27`,`NGC 6853`],name:`M27 — Dumbbell Nebula`,kind:`planetary_dumbbell`,raDeg:299.9015,decDeg:22.7212,distLy:1360,diameterLy:4.5,primaryColor:4384980,secondaryColor:0xff5578,coreColor:0xcdf7ff,summary:`First planetary nebula ever discovered (1764), forming a luminous bipolar hourglass shell around a massive white dwarf.`},{id:`m45`,catalogAliases:[`M45`,`PLEIADES`],name:`M45 — Pleiades (Seven Sisters)`,kind:`open_cluster`,raDeg:56.75,decDeg:24.1167,distLy:444,diameterLy:18,primaryColor:8307967,secondaryColor:3901183,coreColor:0xeaf6ff,summary:`Brilliant nearby open cluster of hot blue B-type stars passing through a wispy interstellar reflection dust cloud.`},{id:`m8`,catalogAliases:[`M8`,`NGC 6523`],name:`M8 — Lagoon Nebula`,kind:`emission_nebula`,raDeg:270.9042,decDeg:-24.3867,distLy:4100,diameterLy:45,primaryColor:0xff6498,secondaryColor:0xffb268,coreColor:0xffeef4,summary:`Giant interstellar emission cloud in Sagittarius hosting the Hourglass core and the young open cluster NGC 6530.`},{id:`ngc3372`,catalogAliases:[`NGC 3372`,`CARINA`],name:`NGC 3372 — Carina Nebula`,kind:`emission_nebula`,raDeg:161.265,decDeg:-59.868,distLy:8500,diameterLy:110,primaryColor:0xff8c52,secondaryColor:5686015,coreColor:0xfff2cc,summary:`Colossal southern star-forming complex home to the volatile hypergiant Eta Carinae and the Keyhole Nebula.`},{id:`m13`,catalogAliases:[`M13`,`NGC 6205`],name:`M13 — Great Hercules Cluster`,kind:`globular_cluster`,raDeg:250.4235,decDeg:36.4613,distLy:25100,diameterLy:145,primaryColor:0xffe2a8,secondaryColor:9356543,coreColor:0xfff8e2,summary:`Ancient spherical halo cluster of ~300,000 tightly bound stars (11.6 billion years old) in Hercules.`},{id:`omega_cen`,catalogAliases:[`NGC 5139`,`OMEGA CENTAURI`,`Ω CENTAURI`],name:`ω Centauri (NGC 5139)`,kind:`globular_cluster`,raDeg:201.697,decDeg:-47.4795,distLy:17e3,diameterLy:172,primaryColor:0xffe6b2,secondaryColor:0x99ccff,coreColor:0xfffaf0,summary:`Largest globular cluster in the Milky Way (~10 million stars), likely the stripped core of an absorbed dwarf galaxy.`},{id:`double_cluster`,catalogAliases:[`NGC 869`,`NGC 884`,`C14`],name:`Double Cluster (h & χ Persei)`,kind:`double_cluster`,raDeg:34.74,decDeg:57.13,distLy:7500,diameterLy:70,primaryColor:0x9ad0ff,secondaryColor:0xff8850,coreColor:0xf0f8ff,summary:`Twin dazzling open clusters of young blue-white and contrasting red supergiant stars in the Perseus Arm.`},{id:`cygnus_x1`,catalogAliases:[`CYGNUS X-1`,`CYG X-1`,`HDE 226868`],name:`Cygnus X-1 (Black Hole Binary)`,kind:`blackhole`,raDeg:299.5903,decDeg:35.2016,distLy:7200,diameterLy:.04,primaryColor:7259903,secondaryColor:0xff7a28,coreColor:0xe6f8ff,summary:`Famous 21-solar-mass stellar black hole siphoning superheated stellar wind from the blue supergiant HDE 226868.`},{id:`gaia_bh1`,catalogAliases:[`GAIA BH1`,`BH1`],name:`Gaia BH1 (Nearest Black Hole)`,kind:`blackhole`,raDeg:262.1712,decDeg:-.5811,distLy:1560,diameterLy:.03,primaryColor:0xffc66e,secondaryColor:0xff6228,coreColor:0xfff4d4,summary:`Closest known black hole to Earth (1,560 ly in Ophiuchus): a dormant ~9.6 M☉ black hole orbited by a Sun-like G-type star.`},{id:`gaia_bh3`,catalogAliases:[`GAIA BH3`,`BH3`],name:`Gaia BH3 (33 M☉ Black Hole)`,kind:`blackhole`,raDeg:294.8278,decDeg:14.9309,distLy:1926,diameterLy:.035,primaryColor:0xffaa44,secondaryColor:0xff4c18,coreColor:0xffe8c2,summary:`Most massive known stellar-origin black hole in the Milky Way (33 M☉), discovered in 2024 in Aquila.`},{id:`v404_cyg`,catalogAliases:[`V404 CYGNI`,`V404 CYG`],name:`V404 Cygni (Microquasar)`,kind:`blackhole`,raDeg:306.0159,decDeg:33.8672,distLy:7800,diameterLy:.04,primaryColor:7656703,secondaryColor:0xff6633,coreColor:0xffffff,summary:`Volatile 9-solar-mass black hole microquasar famous for violent relativistic plasma jets and X-ray outbursts.`},{id:`crab_pulsar`,catalogAliases:[`CRAB PULSAR`,`PSR B0531+21`,`PSR J0534+2200`],name:`Crab Pulsar (PSR B0531+21)`,kind:`pulsar`,raDeg:83.6331,decDeg:22.0145,distLy:6498.5,diameterLy:.025,primaryColor:7137535,secondaryColor:5013247,coreColor:0xffffff,summary:`20 km city-sized neutron star spinning 30.2 times per second at the heart of the Crab Nebula, sweeping twin lighthouse beams.`},{id:`vela_pulsar`,catalogAliases:[`VELA PULSAR`,`PSR B0833-45`,`PSR J0835-4510`],name:`Vela Pulsar (PSR B0833-45)`,kind:`pulsar`,raDeg:128.836,decDeg:-45.1764,distLy:936,diameterLy:.022,primaryColor:5697791,secondaryColor:7040767,coreColor:0xeaffff,summary:`One of the closest and brightest radio/gamma-ray pulsars (936 ly), rotating 11 times per second with curved X-ray jets.`},{id:`sgr_1806_20`,catalogAliases:[`SGR 1806-20`,`MAGNETAR`],name:`SGR 1806-20 (Magnetar)`,kind:`pulsar`,raDeg:272.1638,decDeg:-20.4111,distLy:28e3,diameterLy:.028,primaryColor:0xff5ce6,secondaryColor:9064447,coreColor:0xffe8ff,summary:`Extreme magnetar boasting a 10¹⁵ Gauss magnetic field—source of the brightest extra-solar gamma-ray flare ever recorded (2004).`},{id:`alpha_centauri`,catalogAliases:[`ALPHA CENTAURI`,`RIGIL KENTAURUS`,`PROXIMA`,`ALPHA CEN`],name:`Alpha Centauri A/B + Proxima`,kind:`binary_system`,raDeg:219.9021,decDeg:-60.834,distLy:4.37,diameterLy:.012,primaryColor:0xfff0b8,secondaryColor:0xffad66,coreColor:0xff5a3c,summary:`Closest star system to our Sun (4.37 ly): golden Sun-like Alpha Centauri A and orange K1V companion B orbiting every 79.9 years, accompanied by red dwarf Proxima Centauri.`},{id:`sirius_ab`,catalogAliases:[`SIRIUS A/B`,`SIRIUS B`,`SIRIUS BINARY`],name:`Sirius A + Sirius B (White Dwarf)`,kind:`binary_system`,raDeg:101.2872,decDeg:-16.7161,distLy:8.6,diameterLy:.01,primaryColor:0xd4ebff,secondaryColor:0x99d6ff,coreColor:0xffffff,summary:`Brightest star in Earth’s night sky (Sirius A, 25× solar luminosity) locked in a 50-year orbit with Earth-sized white dwarf Sirius B.`},{id:`eta_carinae`,catalogAliases:[`ETA CARINAE`,`HOMUNCULUS`],name:`Eta Carinae (Homunculus Nebula)`,kind:`homunculus`,raDeg:161.265,decDeg:-59.6844,distLy:7500,diameterLy:.72,primaryColor:0xffa652,secondaryColor:0xff5838,coreColor:0xe0f6ff,summary:`Hypermassive 100+ M☉ luminous blue variable binary shrouded in the twin dusty bipolar lobes of the 1843 Great Eruption.`},{id:`wr_104`,catalogAliases:[`WR 104`,`PINWHEEL NEBULA`],name:`WR 104 (Wolf-Rayet Pinwheel)`,kind:`pinwheel_wr`,raDeg:270.525,decDeg:-23.628,distLy:8400,diameterLy:.08,primaryColor:0xffb84d,secondaryColor:0xff4c24,coreColor:0xfff4d4,summary:`Colliding-wind Wolf-Rayet + OB star binary spinning out a glowing Archimedean carbon-dust spiral 200 AU across every 220 days.`},{id:`stephenson_2_18`,catalogAliases:[`STEPHENSON 2-18`,`ST2-18`],name:`Stephenson 2-18 (Red Hypergiant)`,kind:`hypergiant`,raDeg:279.8458,decDeg:-6.0389,distLy:19e3,diameterLy:.008,primaryColor:0xff461c,secondaryColor:0xff9b38,coreColor:0xffe49c,summary:`One of the largest known stars in the universe (~2,150 solar radii—large enough to swallow Saturn’s orbit!).`},{id:`uy_scuti`,catalogAliases:[`UY SCUTI`,`UY SCT`],name:`UY Scuti (Red Supergiant)`,kind:`hypergiant`,raDeg:276.9036,decDeg:-12.4648,distLy:5200,diameterLy:.006,primaryColor:0xff5022,secondaryColor:0xffa846,coreColor:0xffecc0,summary:`Pulsating red supergiant in Scutum (~750–1,700 R☉) shedding a vast dusty circumstellar envelope.`},{id:`horsehead`,catalogAliases:[`B33`,`BARNARD 33`,`IC 434`,`HORSEHEAD`],name:`Barnard 33 — Horsehead Nebula`,kind:`emission_nebula`,raDeg:85.2458,decDeg:-2.4583,distLy:1375,diameterLy:3.5,primaryColor:0xff3c58,secondaryColor:6035496,coreColor:0xff9eb0,summary:`Iconic dark molecular dust pillar silhouetted against the glowing crimson H-alpha wall of IC 434 in Orion.`},{id:`rosette`,catalogAliases:[`NGC 2237`,`NGC 2244`,`C49`,`ROSETTE`],name:`NGC 2237 — Rosette Nebula`,kind:`planetary_ring`,raDeg:98,decDeg:4.95,distLy:5200,diameterLy:130,primaryColor:0xff547c,secondaryColor:0xff9258,coreColor:0xb8e6ff,summary:`Vast rose-shaped H II emission wreath in Monoceros hollowed out at its center by radiation from the young NGC 2244 cluster.`},{id:`veil`,catalogAliases:[`NGC 6992`,`NGC 6960`,`C33`,`VEIL`,`CYGNUS LOOP`],name:`NGC 6992 — Veil Nebula (Cygnus Loop)`,kind:`supernova`,raDeg:313.15,decDeg:31.72,distLy:2400,diameterLy:110,primaryColor:4514559,secondaryColor:0xff4a6e,coreColor:0xe2f8ff,summary:`Delicate glowing filaments of ionized oxygen and hydrogen expanding from a massive supernova explosion ~10,000–20,000 years ago.`},{id:`cats_eye`,catalogAliases:[`NGC 6543`,`C6`,`CATS EYE`],name:`NGC 6543 — Cat's Eye Nebula`,kind:`planetary_helix`,raDeg:269.6392,decDeg:66.6332,distLy:3300,diameterLy:3,primaryColor:3732184,secondaryColor:0xff5a8a,coreColor:0xe6ffff,summary:`One of the most structurally intricate planetary nebulae known, displaying concentric gas shells, knots, and high-speed jets.`},{id:`tarantula`,catalogAliases:[`NGC 2070`,`30 DORADUS`,`TARANTULA`,`C103`],name:`30 Doradus — Tarantula Nebula (LMC)`,kind:`emission_nebula`,raDeg:84.6766,decDeg:-69.1009,distLy:16e4,diameterLy:900,primaryColor:0xff6296,secondaryColor:5953791,coreColor:0xfff4ff,summary:`Most energetic starburst complex in the entire Local Group (in the Large Magellanic Cloud), powered by monster star cluster R136.`}],Y=new Map;for(let e of J){Y.set(e.id.toUpperCase(),e.id);for(let t of e.catalogAliases)Y.set(t.toUpperCase(),e.id)}function lt(e){return Y.get(e.trim().toUpperCase())??null}function ut(e,t,n){let r=e*ct,i=t*ct,a=Math.cos(i),s=n*q;return new o(s*a*Math.cos(r),s*Math.sin(i),-s*a*Math.sin(r))}function dt(e,t){if(typeof document>`u`)return null;let n=document.createElement(`canvas`);n.width=128,n.height=128;let r=n.getContext(`2d`);if(!r)return null;let i=r.createRadialGradient(64,64,0,64,64,64);i.addColorStop(0,e),i.addColorStop(.24,t),i.addColorStop(.62,`rgba(120, 180, 255, 0.08)`),i.addColorStop(1,`rgba(0, 0, 0, 0.0)`),r.fillStyle=i,r.fillRect(0,0,128,128);let a=new g(n);return a.needsUpdate=!0,a}function en(){if(typeof document>`u`)return null;let e=document.createElement(`canvas`);e.width=64,e.height=64;let t=e.getContext(`2d`);if(!t)return null;let n=t.createRadialGradient(32,32,0,32,32,32);n.addColorStop(0,`rgba(255,255,255,1.0)`),n.addColorStop(.14,`rgba(255,255,255,0.92)`),n.addColorStop(.38,`rgba(210,235,255,0.30)`),n.addColorStop(1,`rgba(0,0,0,0.0)`),t.fillStyle=n,t.fillRect(0,0,64,64);let r=new g(e);return r.needsUpdate=!0,r}function X(e){let t=e>>>0;return()=>(t=t*1664525+0x3c6ef35f>>>0)/4294967296}var Z=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vLocalPos;
  varying vec3 vLocalCam;
  void main() {
    vLocalPos = position;
    vLocalCam = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    #include <logdepthbuf_vertex>
  }
`;function tn(){return new v({uniforms:{uTime:{value:0}},vertexShader:Z,fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform float uTime;
      varying vec3 vLocalPos;
      varying vec3 vLocalCam;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.05;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 ro = vLocalCam;
        vec3 rd = normalize(vLocalPos - vLocalCam);

        // Intersect ray with bounding sphere r = 1.0
        float b = dot(ro, rd);
        float c = dot(ro, ro) - 1.0;
        float disc = b * b - c;
        if (disc < 0.0) discard;
        float sq = sqrt(disc);
        float tNear = max(0.0, -b - sq);
        float tFar = -b + sq;
        if (tFar <= tNear) discard;

        vec3 pos = ro + rd * tNear;
        vec3 vel = rd;
        float rs = 0.16; // Event horizon radius in local unit box
        float dt = (tFar - tNear) / 68.0;

        vec3 accum = vec3(0.0);
        float alpha = 0.0;
        bool swallowed = false;

        for (int i = 0; i < 68; i++) {
          float r2 = dot(pos, pos);
          float r = sqrt(max(r2, 1e-5));
          if (r < rs) {
            swallowed = true;
            break;
          }
          if (r > 1.08 && dot(pos, vel) > 0.0) break;

          // Approximate Schwarzschild geodesic light bending: a ~ -1.5 * rs * |L|^2 / r^5 * pos
          vec3 L = cross(pos, vel);
          float L2 = dot(L, L);
          vec3 accel = -pos * (1.45 * rs * L2 / max(r2 * r2 * r, 1e-4));
          vel = normalize(vel + accel * dt);

          vec3 nextPos = pos + vel * dt;

          // Accretion disk crossing or volumetric sampling near equatorial plane (y = 0)
          float diskThick = 0.028 + 0.02 * r;
          float inDiskY = exp(-(pos.y * pos.y) / (diskThick * diskThick));
          float inDiskR = smoothstep(rs * 1.42, rs * 1.95, r) * smoothstep(0.92, 0.30, r);
          if (inDiskY * inDiskR > 0.005) {
            float ang = atan(pos.z, pos.x);
            // Keplerian differential swirl
            float swirl = ang + uTime * (1.4 / max(r, 0.18)) - r * 7.5;
            float rings = 0.55 + 0.45 * sin(r * 38.0 - uTime * 2.0);
            float turb = fbm(vec2(r * 9.0, swirl * 1.6));
            float density = inDiskY * inDiskR * (0.45 + 0.85 * turb) * (0.65 + 0.35 * rings);

            // Relativistic Doppler beaming (approaching side hotter & brighter)
            vec3 tangVel = normalize(vec3(-pos.z, 0.0, pos.x));
            float doppler = clamp(dot(tangVel, -rd), -1.0, 1.0);
            float beam = pow(1.0 + 0.42 * doppler, 2.2);

            float temp = smoothstep(0.85, rs * 1.6, r);
            vec3 hotCol = mix(vec3(1.0, 0.34, 0.08), vec3(1.0, 0.78, 0.36), temp);
            hotCol = mix(hotCol, vec3(1.0, 0.97, 0.90), smoothstep(0.55, 1.0, temp + doppler * 0.3));

            accum += hotCol * density * beam * dt * 5.8 * (1.0 - alpha);
            alpha = min(1.0, alpha + density * dt * 2.8);
          }

          // Sharp photon sphere glow right outside 1.5 * rs
          float photonBand = exp(-pow((r - rs * 1.52) / 0.032, 2.0));
          accum += vec3(1.0, 0.84, 0.52) * photonBand * dt * 1.35 * (1.0 - alpha);

          pos = nextPos;
        }

        if (swallowed) {
          // Pure black event horizon silhouette framed by accumulated foreground disk & photon ring
          alpha = 1.0;
        } else {
          alpha = clamp(alpha + length(accum) * 0.65, 0.0, 1.0);
        }

        // Tone-map fiery highlights cleanly
        vec3 col = 1.0 - exp(-accum * 1.35);
        if (alpha < 0.008) discard;
        gl_FragColor = vec4(col, alpha);
        #include <logdepthbuf_fragment>
      }
    `,transparent:!0,depthWrite:!1,side:1})}function nn(e,t,n){return new v({uniforms:{uMode:{value:e},uInnerColor:{value:new x(t)},uOuterColor:{value:new x(n)},uTime:{value:0}},vertexShader:Z,fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform float uMode;
      uniform vec3 uInnerColor;
      uniform vec3 uOuterColor;
      uniform float uTime;
      varying vec3 vLocalPos;
      varying vec3 vLocalCam;

      float hash3(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float noise3(vec3 x) {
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

      float fbm3(vec3 p) {
        float v = 0.0;
        float a = 0.55;
        for (int i = 0; i < 4; i++) {
          v += a * noise3(p);
          p = p * 2.1 + vec3(1.7, -2.3, 0.9);
          a *= 0.48;
        }
        return v;
      }

      void main() {
        vec3 ro = vLocalCam;
        vec3 rd = normalize(vLocalPos - vLocalCam);

        float b = dot(ro, rd);
        float c = dot(ro, ro) - 1.0;
        float disc = b * b - c;
        if (disc < 0.0) discard;
        float sq = sqrt(disc);
        float tNear = max(0.0, -b - sq);
        float tFar = -b + sq;
        if (tFar <= tNear) discard;

        const int STEPS = 44;
        float dt = (tFar - tNear) / float(STEPS);
        vec3 accum = vec3(0.0);
        float totalA = 0.0;

        for (int i = 0; i < STEPS; i++) {
          float t = tNear + (float(i) + 0.5) * dt;
          vec3 p = ro + rd * t;
          float r = length(p);
          if (r > 0.98) continue;

          float rho = length(p.xy);
          float z = p.z;
          float fil = fbm3(p * 4.8 + vec3(0.0, 0.0, uTime * 0.015));
          float fine = fbm3(p * 11.0);
          float density = 0.0;
          float ionGrad = 0.0;

          if (uMode < 0.5) {
            // M57 Ring Nebula: slightly prolate barrel torus with open poles + faint outer halo
            vec3 ps = vec3(p.x * 1.05, p.y * 1.22, p.z * 0.92);
            float rs = length(ps);
            float shell = exp(-pow((rs - 0.58) / 0.145, 2.0));
            // Open polar caps so face-on shows the classic dark-teal hollow ring!
            float polarPinch = smoothstep(0.08, 0.52, length(ps.xy));
            float innerFill = exp(-rs * rs * 5.2) * 0.34;
            density = (shell * (0.35 + 0.95 * polarPinch) * (0.45 + 0.95 * fil) + innerFill * (0.7 + 0.4 * fine));
            ionGrad = smoothstep(0.38, 0.72, rs + (fil - 0.5) * 0.14);
          } else if (uMode < 1.5) {
            // NGC 7293 Helix Nebula: twin tilted interwoven rings + radial cometary knots
            float ang = atan(p.y, p.x);
            float ring1 = exp(-pow((rho - 0.52) / 0.13, 2.0)) * exp(-pow((z - 0.10 * sin(ang)) / 0.19, 2.0));
            float ring2 = exp(-pow((rho - 0.68) / 0.11, 2.0)) * exp(-pow((z + 0.14 * cos(ang)) / 0.22, 2.0));
            float radialKnots = 0.55 + 0.45 * sin(ang * 26.0 + fil * 6.0);
            float coreGas = exp(-r * r * 6.5) * 0.42;
            density = (ring1 * 1.1 + ring2 * 0.85) * (0.4 + 0.8 * fil * radialKnots) + coreGas;
            ionGrad = smoothstep(0.32, 0.70, rho + (fil - 0.5) * 0.16);
          } else {
            // M27 Dumbbell Nebula: luminous bipolar hourglass + equatorial waist
            float waist = 0.28 + 0.48 * abs(z);
            float lobe = exp(-pow((rho - waist) / 0.22, 2.0)) * exp(-pow(z / 0.64, 4.0));
            float innerLobe = exp(-pow(rho / (waist + 0.08), 2.0)) * exp(-pow(z / 0.56, 2.0)) * 0.55;
            density = (lobe * (0.45 + 0.95 * fil) + innerLobe * (0.55 + 0.55 * fine));
            ionGrad = smoothstep(0.28, 0.68, r + (fil - 0.5) * 0.22);
          }

          // Smooth outer radial fade to guarantee zero bounding-sphere seam
          density *= smoothstep(0.98, 0.72, r);
          if (density > 0.002) {
            vec3 midCol = mix(uInnerColor, vec3(1.0, 0.82, 0.45), 0.45);
            vec3 col = mix(uInnerColor, midCol, smoothstep(0.18, 0.58, ionGrad));
            col = mix(col, uOuterColor, smoothstep(0.52, 0.92, ionGrad));
            float stepA = density * dt * 2.4;
            accum += col * stepA * (1.0 - totalA * 0.55);
            totalA = min(1.0, totalA + stepA * 0.75);
          }
        }

        vec3 finalCol = 1.0 - exp(-accum * 1.5);
        float outA = clamp(max(totalA, length(finalCol) * 0.75), 0.0, 1.0);
        if (outA < 0.006) discard;
        gl_FragColor = vec4(finalCol, outA);
        #include <logdepthbuf_fragment>
      }
    `,transparent:!0,depthWrite:!1,blending:2,side:1})}function rn(e,t,n,r,i){return new v({uniforms:{uPrimary:{value:new x(e)},uSecondary:{value:new x(t)},uCore:{value:new x(n)},uSeed:{value:r},uIsSnr:{value:+!!i}},vertexShader:Z,fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform vec3 uPrimary;
      uniform vec3 uSecondary;
      uniform vec3 uCore;
      uniform float uSeed;
      uniform float uIsSnr;
      varying vec3 vLocalPos;
      varying vec3 vLocalCam;

      float hash3(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float noise3(vec3 x) {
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

      float fbm3(vec3 p) {
        float v = 0.0;
        float a = 0.52;
        for (int i = 0; i < 4; i++) {
          v += a * noise3(p);
          p = p * 2.07 + vec3(2.1, -1.7, 1.3);
          a *= 0.49;
        }
        return v;
      }

      void main() {
        vec3 ro = vLocalCam;
        vec3 rd = normalize(vLocalPos - vLocalCam);
        float b = dot(ro, rd);
        float c = dot(ro, ro) - 1.0;
        float disc = b * b - c;
        if (disc < 0.0) discard;
        float sq = sqrt(disc);
        float tNear = max(0.0, -b - sq);
        float tFar = -b + sq;
        if (tFar <= tNear) discard;

        const int STEPS = 36;
        float dt = (tFar - tNear) / float(STEPS);
        vec3 accum = vec3(0.0);
        float totalA = 0.0;
        vec3 seedVec = vec3(uSeed * 3.1, uSeed * 1.7, -uSeed * 2.3);

        for (int i = 0; i < STEPS; i++) {
          float t = tNear + (float(i) + 0.5) * dt;
          vec3 p = ro + rd * t;
          float r = length(p);
          if (r > 0.98) continue;

          float n1 = fbm3(p * 3.4 + seedVec);
          float n2 = fbm3(p * 7.2 - seedVec * 0.5);
          float radial = smoothstep(0.96, 0.12, r);
          float density = 0.0;
          vec3 col = uPrimary;

          if (uIsSnr > 0.5) {
            // Supernova remnant: filamentary web shell + blue synchrotron interior
            float filWeb = pow(1.0 - abs(n2 * 2.0 - 1.0), 3.0);
            float shell = exp(-pow((r - 0.58) / 0.24, 2.0));
            float synch = exp(-r * r * 4.2) * (0.65 + 0.55 * n1);
            density = shell * filWeb * 1.45 + synch * 0.65;
            col = mix(uSecondary, uPrimary, smoothstep(0.28, 0.72, r + (filWeb - 0.4) * 0.4));
            col = mix(col, uCore, synch * 0.55);
          } else {
            // Sculpted billowing H-II cloud with dark dust veins & hot illuminated core
            float cloud = smoothstep(0.32, 0.78, n1 * 0.72 + n2 * 0.42) * radial;
            float darkDust = smoothstep(0.58, 0.80, fbm3(p * 4.5 + seedVec + vec3(4.2)));
            float coreGlow = exp(-r * r * 5.5) * (0.6 + 0.5 * n2);
            density = (cloud * (1.0 - darkDust * 0.65) + coreGlow * 0.55) * radial;
            col = mix(uPrimary, uSecondary, smoothstep(0.35, 0.75, n2));
            col = mix(col, uCore, clamp(coreGlow * 0.9, 0.0, 1.0));
          }

          if (density > 0.003) {
            float stepA = density * dt * 1.9;
            accum += col * stepA * (1.0 - totalA * 0.45);
            totalA = min(1.0, totalA + stepA * 0.7);
          }
        }

        vec3 finalCol = 1.0 - exp(-accum * 1.3);
        float outA = clamp(max(totalA, length(finalCol) * 0.65), 0.0, 1.0);
        if (outA < 0.005) discard;
        gl_FragColor = vec4(finalCol, outA * 0.85);
        #include <logdepthbuf_fragment>
      }
    `,transparent:!0,depthWrite:!1,blending:2,side:1})}function an(e,t){return new v({uniforms:{uMap:{value:e},uOpacity:{value:t}},vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 vUv;
      varying float vFacing;
      void main() {
        vUv = uv;
        vec3 worldNormal = normalize(mat3(modelMatrix) * normal);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vec3 viewDir = normalize(cameraPosition - worldPos.xyz);
        vFacing = abs(dot(worldNormal, viewDir));
        gl_Position = projectionMatrix * viewMatrix * worldPos;
        #include <logdepthbuf_vertex>
      }
    `,fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform sampler2D uMap;
      uniform float uOpacity;
      varying vec2 vUv;
      varying float vFacing;
      void main() {
        vec4 tex = texture2D(uMap, vUv);
        // Smooth grazing-angle fade prevents thin razor-edge artifacts during 360° orbit
        float angleFade = smoothstep(0.08, 0.45, vFacing);
        float a = tex.a * uOpacity * angleFade;
        if (a < 0.004) discard;
        gl_FragColor = vec4(tex.rgb * a, a);
        #include <logdepthbuf_fragment>
      }
    `,transparent:!0,depthWrite:!1,blending:2,side:2})}function Q(e,t,r,i,a,o,s){let c=X(r),l=new Float32Array(e*3),u=new Float32Array(e*3),d=new x(a),f=new x(o),p=new x(0xffffff),m=new x;for(let n=0;n<e;n++){let e=0,r=0,a=0,o=c()*2-1,s=c()*Math.PI*2,h=Math.sqrt(Math.max(0,1-o*o));if(i===`globular`){let n=t*(c()<.45?c()**1.9*.34:.25+c()**1.4*.75);e=n*h*Math.cos(s),r=n*h*Math.sin(s),a=n*o}else if(i===`double`){let i=n%2==0?-.34*t:.34*t,l=t*.46*c()**1.35;e=i+l*h*Math.cos(s),r=(n%2==0?.05:-.05)*t+l*h*Math.sin(s),a=l*o}else if(i===`trapezium`){let i=t*(n<6?.06+c()*.08:c()**1.45*.62);e=i*h*Math.cos(s),r=i*h*Math.sin(s),a=i*o}else{let i=t*(n<10?.08+c()*.32:c()**1.15*.88);e=i*h*Math.cos(s),r=i*h*Math.sin(s),a=i*o}l[n*3]=e,l[n*3+1]=r,l[n*3+2]=a;let g=c();g<.14?m.copy(f):g<.45?m.copy(p):m.copy(d).lerp(p,c()*.45);let _=n<10&&(i===`open`||i===`trapezium`)?1:.45+.55*c()**1.4;u[n*3]=m.r*_,u[n*3+1]=m.g*_,u[n*3+2]=m.b*_}let h=new T;h.setAttribute(`position`,new w(l,3)),h.setAttribute(`color`,new w(u,3));let g=new n({size:i===`globular`?3.2:4.2,sizeAttenuation:!1,vertexColors:!0,map:s??void 0,transparent:!0,opacity:.95,depthWrite:!1,blending:2}),_=new C(h,g);return _.frustumCulled=!1,_}var $=null;function on(e,t){let n=lt(e);return!n||!$?!1:$.flyTo(n,t)}var sn=class{root;texLoader=new r;sparkTex;softGlowTex;eqPositions=new Map;builtCache=new Map;activeId=null;pinnedId=null;elapsedSec=0;constructor(e){$=this,this.root=new l,this.root.name=`GalacticDeepSky3DGroup`,this.root.visible=!1,e.add(this.root),this.sparkTex=en(),this.softGlowTex=dt(`rgba(255,255,255,0.95)`,`rgba(180,225,255,0.42)`);for(let e of J)this.eqPositions.set(e.id,ut(e.raDeg,e.decDeg,e.distLy))}getVirtualPos(e){let t=(this.eqPositions.get(e.id)??new o).clone();return k.referencePlane===`Ecliptic`&&t.applyEuler(new c(h.degToRad(-23.44),0,0)),t}isActive(){return this.root.visible&&this.activeId!==null}flyTo(e,t){let n=J.find(t=>t.id===e);if(!n)return!1;A()&&N(t,!0),this.pinnedId=n.id;let r=this.getVirtualPos(n),i=n.kind===`pulsar`?2.25:n.kind===`blackhole`?1.75:n.kind===`binary_system`?1.85:1.45,a=n.diameterLy*q*i,s=n.kind===`blackhole`?new o(.15,.24,.96).normalize():n.kind===`planetary_ring`||n.kind===`planetary_helix`?new o(.28,.22,.93).normalize():new o(.32,.24,.91).normalize(),c=r.clone().addScaledVector(s,a);return t.resetMomentum?.(),t.syncGalacticPivot?.(new o(0,0,0)),t.setVirtualTarget?.(r),t.setVirtualPosition?.(c),M(`${n.name} (${n.distLy.toLocaleString(`en-US`)} ly)`),!0}getOrBuildNode(e){let t=this.builtCache.get(e.id);if(t)return t;let r=new l;r.name=`GalacticDSO_${e.id}`;let h=[],g={spec:e,group:r,timeUniforms:h},S=new m(2,2,2),O=Array.from(e.id).reduce((e,t)=>e*31+t.charCodeAt(0),1337);if(e.kind===`blackhole`){let t=tn();h.push(t.uniforms.uTime);let n=new _(S,t);n.frustumCulled=!1,r.add(n);let i=X(O),l=[];if(e.id===`cygnus_x1`||e.id===`v404_cyg`){let t=new f(.14,2.5,24,1,!0),n=new v({uniforms:{uColor:{value:new x(e.id===`v404_cyg`?8708351:5683455)}},vertexShader:`
            #include <common>
            #include <logdepthbuf_pars_vertex>
            varying vec2 vUv;
            varying float vEdge;
            void main() {
              vUv = uv;
              vec3 vn = normalize(normalMatrix * normal);
              vec3 vv = normalize(-(modelViewMatrix * vec4(position, 1.0)).xyz);
              vEdge = pow(abs(dot(vn, vv)), 1.6);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              #include <logdepthbuf_vertex>
            }
          `,fragmentShader:`
            #include <logdepthbuf_pars_fragment>
            uniform vec3 uColor;
            varying vec2 vUv;
            varying float vEdge;
            void main() {
              #include <logdepthbuf_fragment>
              float fadeTip = smoothstep(0.0, 0.85, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
              float a = fadeTip * vEdge * 0.55;
              if (a < 0.005) discard;
              gl_FragColor = vec4(uColor, a);
            }
          `,transparent:!0,depthWrite:!1,side:2,blending:2}),i=new _(t,n);i.position.y=1.25,i.rotation.x=Math.PI,r.add(i);let a=new _(t,n);a.position.y=-1.25,r.add(a)}if(e.id===`sgr_a`)for(let e=0;e<14;e++){let t=.65+i()*.85,n=t*(.45+i()*.42),d=(i()-.5)*2.4,f=(i()-.5)*2.4,m=.35+i()*.85,h=i()*Math.PI*2,g=[],_=new s().setFromEuler(new c(d,0,f));for(let e=0;e<=48;e++){let r=e/48*Math.PI*2;g.push(new o(Math.cos(r)*t,0,Math.sin(r)*n).applyQuaternion(_))}let v=new T().setFromPoints(g),y=new a(v,new u({color:e===0?0x99d8ff:5605563,transparent:!0,opacity:e===0?.35:.14,depthWrite:!1,blending:2}));r.add(y);let b=new D(new p({map:this.sparkTex??void 0,color:e%3==0?0x9fd2ff:0xfff2d6,transparent:!0,opacity:.95,depthWrite:!1,blending:2}));b.scale.setScalar(e===0?.095:.055+i()*.03),r.add(b),l.push({mesh:b,a:t,b:n,speed:m,phase:h,tiltX:d,tiltZ:f})}else{let t=e.id===`cygnus_x1`?7784703:e.id===`gaia_bh1`?0xffe49c:0xffb86c,n=e.id===`cygnus_x1`?.14:.11,i=new _(new b(n,24,24),new y({color:t}));if(this.softGlowTex){let e=new D(new p({map:this.softGlowTex,color:t,transparent:!0,opacity:.78,depthWrite:!1,blending:2}));e.scale.setScalar(n*5.2),i.add(e)}r.add(i),l.push({mesh:i,a:1.45,b:1.2,speed:.55,phase:.4,tiltX:.18,tiltZ:.08})}g.orbiters=l}else if(e.kind===`pulsar`){let t=new _(new b(.11,24,24),new y({color:e.coreColor}));if(r.add(t),this.softGlowTex){let t=new D(new p({map:this.softGlowTex,color:e.primaryColor,transparent:!0,opacity:.95,depthWrite:!1,blending:2}));t.scale.setScalar(.68),r.add(t),g.pulsarSprite=t}let n=new l,i=new l;i.rotation.z=.66,n.add(i);let s=new f(.36,2.3,28,1,!0),c=new v({uniforms:{uColor:{value:new x(e.primaryColor)},uCoreColor:{value:new x(e.coreColor)}},vertexShader:`
          #include <common>
          #include <logdepthbuf_pars_vertex>
          varying vec2 vUv;
          varying float vEdge;
          void main() {
            vUv = uv;
            vec3 vn = normalize(normalMatrix * normal);
            vec3 vv = normalize(-(modelViewMatrix * vec4(position, 1.0)).xyz);
            vEdge = pow(abs(dot(vn, vv)), 1.75);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            #include <logdepthbuf_vertex>
          }
        `,fragmentShader:`
          #include <logdepthbuf_pars_fragment>
          uniform vec3 uColor;
          uniform vec3 uCoreColor;
          varying vec2 vUv;
          varying float vEdge;
          void main() {
            #include <logdepthbuf_fragment>
            // Cone apex is vUv.y = 1.0 (near neutron star), wide rim is vUv.y = 0.0 -> fade smoothly to 0!
            float along = pow(clamp(vUv.y, 0.0, 1.0), 1.45) * smoothstep(0.0, 0.32, vUv.y);
            vec3 col = mix(uColor, uCoreColor, smoothstep(0.55, 1.0, vUv.y) * 0.7);
            float a = along * vEdge * 0.72;
            if (a < 0.005) discard;
            gl_FragColor = vec4(col, a);
          }
        `,transparent:!0,depthWrite:!1,side:2,blending:2}),d=new _(s,c);d.position.y=1.15,d.rotation.x=Math.PI,i.add(d);let m=new _(s,c);m.position.y=-1.15,i.add(m);let h=e.id===`sgr_1806_20`?16:10;for(let t=0;t<h;t++){let n=t/h*Math.PI*2,r=[],s=e.id===`sgr_1806_20`?.95:.78;for(let t=0;t<=40;t++){let i=t/40*Math.PI,a=s*Math.sin(i)*Math.sin(i),c=e.id===`sgr_1806_20`?Math.cos(i)*.65:0;r.push(new o(a*Math.sin(i)*Math.cos(n+c),a*Math.cos(i),a*Math.sin(i)*Math.sin(n+c)))}let c=new a(new T().setFromPoints(r),new u({color:t%2==0?e.secondaryColor:e.primaryColor,transparent:!0,opacity:e.id===`sgr_1806_20`?.62:.38,depthWrite:!1,blending:2}));i.add(c)}r.add(n),g.rotators=[{obj:n,speedX:0,speedY:e.id===`crab_pulsar`?4.8:e.id===`vela_pulsar`?2.6:1.4,speedZ:0}]}else if(e.kind===`binary_system`){let t=[],n=(e,t,n)=>{let r=new _(new b(e,24,24),new y({color:t}));if(this.softGlowTex){let i=new D(new p({map:this.softGlowTex,color:t,transparent:!0,opacity:.88,depthWrite:!1,blending:2}));i.scale.setScalar(e*n),r.add(i)}return r},i=(e,t,n)=>{let i=[];for(let n=0;n<=64;n++){let r=n/64*Math.PI*2;i.push(new o(Math.cos(r)*e,0,Math.sin(r)*t))}r.add(new a(new T().setFromPoints(i),new u({color:n,transparent:!0,opacity:.28,depthWrite:!1,blending:2})))},s=n(e.id===`sirius_ab`?.24:.2,e.primaryColor,5.2),c=n(e.id===`sirius_ab`?.065:.15,e.secondaryColor,5);if(r.add(s,c),i(.45,.38,e.primaryColor),i(.75,.63,e.secondaryColor),t.push({mesh:s,a:.45,b:.38,speed:.55,phase:0,tiltX:0,tiltZ:0},{mesh:c,a:.75,b:.63,speed:.55,phase:Math.PI,tiltX:0,tiltZ:0}),e.id===`alpha_centauri`){let a=n(.06,e.coreColor,5.8);r.add(a),i(1.38,1.32,0xff5a3c),t.push({mesh:a,a:1.38,b:1.32,speed:.14,phase:1.1,tiltX:.22,tiltZ:.12})}g.orbiters=t}else if(e.kind===`hypergiant`){let t=new v({uniforms:{uTime:{value:0},uCol1:{value:new x(e.primaryColor)},uCol2:{value:new x(e.secondaryColor)},uCore:{value:new x(e.coreColor)}},vertexShader:`
          #include <common>
          #include <logdepthbuf_pars_vertex>
          varying vec3 vPos;
          varying vec3 vNorm;
          varying vec3 vView;
          void main() {
            vPos = normalize(position);
            vNorm = normalize(normalMatrix * normal);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vView = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
            #include <logdepthbuf_vertex>
          }
        `,fragmentShader:`
          #include <logdepthbuf_pars_fragment>
          uniform float uTime;
          uniform vec3 uCol1;
          uniform vec3 uCol2;
          uniform vec3 uCore;
          varying vec3 vPos;
          varying vec3 vNorm;
          varying vec3 vView;
          void main() {
            #include <logdepthbuf_fragment>
            float n1 = sin(vPos.x * 7.5 + uTime * 0.45) * cos(vPos.y * 6.8 - uTime * 0.35) * sin(vPos.z * 7.2 + uTime * 0.28);
            float n2 = cos(vPos.x * 16.0 - vPos.z * 14.0 + uTime * 0.7) * 0.5;
            float cell = clamp(0.5 + 0.42 * n1 + 0.22 * n2, 0.0, 1.0);
            float limb = pow(clamp(dot(vNorm, vView), 0.0, 1.0), 0.55);
            vec3 col = mix(uCol1 * 0.45, uCol2, cell);
            col = mix(col, uCore, smoothstep(0.65, 1.0, cell) * limb);
            col *= 0.45 + 0.75 * limb;
            gl_FragColor = vec4(col, 1.0);
          }
        `});h.push(t.uniforms.uTime);let n=new _(new b(.68,48,48),t);if(r.add(n),this.softGlowTex){let t=new D(new p({map:this.softGlowTex,color:e.primaryColor,transparent:!0,opacity:.62,depthWrite:!1,blending:2}));t.scale.setScalar(2.6),r.add(t)}g.rotators=[{obj:n,speedX:0,speedY:.08,speedZ:0}]}else if(e.kind===`pinwheel_wr`){let t=new l,i=2400,a=new Float32Array(i*3),o=new Float32Array(i*3),s=X(O),c=new x(e.coreColor),u=new x(e.primaryColor),d=new x(e.secondaryColor),f=new x;for(let e=0;e<i;e++){let t=e/i,n=t*Math.PI*5.2,r=.08+t*.96+(s()-.5)*(.04+t*.14),l=(s()-.5)*(.04+t*.18);a[e*3]=Math.cos(n)*r,a[e*3+1]=l,a[e*3+2]=Math.sin(n)*r,f.copy(c).lerp(u,Math.min(1,t*1.6)).lerp(d,Math.max(0,t*1.4-.4));let p=1-t*.62;o[e*3]=f.r*p,o[e*3+1]=f.g*p,o[e*3+2]=f.b*p}let m=new T;m.setAttribute(`position`,new w(a,3)),m.setAttribute(`color`,new w(o,3));let h=new n({size:5.5,sizeAttenuation:!1,vertexColors:!0,map:this.softGlowTex??void 0,transparent:!0,opacity:.85,depthWrite:!1,blending:2});if(t.add(new C(m,h)),this.sparkTex){let e=new D(new p({map:this.sparkTex,color:0xffffff,transparent:!0,opacity:1,depthWrite:!1,blending:2}));e.scale.setScalar(.28),t.add(e)}r.add(t),g.rotators=[{obj:t,speedX:0,speedY:.45,speedZ:0}]}else if(e.kind===`homunculus`){let t=nn(2,e.primaryColor,e.secondaryColor);h.push(t.uniforms.uTime);let n=new _(S,t);n.rotation.z=.55,n.frustumCulled=!1,r.add(n);let i=new d(.16,.72,48),a=new y({color:e.secondaryColor,transparent:!0,opacity:.24,side:2,depthWrite:!1,blending:2}),o=new _(i,a);if(o.rotation.x=Math.PI/2,o.rotation.y=.55,r.add(o),this.sparkTex){let t=new D(new p({map:this.sparkTex,color:e.coreColor,transparent:!0,opacity:1,depthWrite:!1,blending:2}));t.scale.setScalar(.32),r.add(t)}}else if(e.kind===`planetary_ring`||e.kind===`planetary_helix`||e.kind===`planetary_dumbbell`){let t=nn(e.kind===`planetary_ring`?0:e.kind===`planetary_helix`?1:2,e.primaryColor,e.secondaryColor);h.push(t.uniforms.uTime);let n=new _(S,t);if(n.frustumCulled=!1,r.add(n),this.sparkTex){let t=new D(new p({map:this.sparkTex,color:e.coreColor,transparent:!0,opacity:1,depthWrite:!1,blending:2}));t.scale.setScalar(.14),r.add(t)}r.add(Q(90,1.35,O+17,`open`,0xd8ecff,0xffe4b8,this.sparkTex))}else if(e.kind===`emission_nebula`||e.kind===`supernova`){let t=e.kind===`supernova`,n=rn(e.primaryColor,e.secondaryColor,e.coreColor,O%97*.13,t),a=new _(S,n);if(a.frustumCulled=!1,r.add(a),e.textureFile){let t=`/assets/dso/${e.textureFile}`;this.texLoader.load(t,e=>{e.colorSpace=E,e.anisotropy=4;let t=new i(1.85,1.85),n=[[0,0,0,0,.88],[.12,Math.PI*.34,.22,.08,.52],[-.18,-Math.PI*.34,-.15,-.08,.52],[Math.PI*.44,.18,.3,0,.38]];for(let[i,a,o,s,c]of n){let n=new _(t,an(e,c));n.rotation.set(i,a,o),n.position.z=s,n.frustumCulled=!1,r.add(n)}})}if(t){if(this.sparkTex){let e=new D(new p({map:this.sparkTex,color:0xd0f4ff,transparent:!0,opacity:1,depthWrite:!1,blending:2}));e.scale.setScalar(.16),r.add(e),g.pulsarSprite=e}r.add(Q(75,1.35,O+5,`open`,0xd6ecff,0xffd2a8,this.sparkTex))}else{let t=e.id===`m42`?220:e.id===`ngc3372`?320:180;if(r.add(Q(t,.85,O+29,`trapezium`,0xbce0ff,0xffe6b8,this.sparkTex)),this.sparkTex){let t=X(O+101),n=e.id===`m42`?6:4;for(let i=0;i<n;i++){let n=new D(new p({map:this.sparkTex,color:e.id===`ngc3372`&&i===0?0xffd580:0xcce8ff,transparent:!0,opacity:.96,depthWrite:!1,blending:2}));n.position.set((t()-.5)*.18,(t()-.5)*.18,(t()-.5)*.18),n.scale.setScalar(i===0?.22:.12+t()*.06),r.add(n)}}}}else if(e.kind===`open_cluster`||e.kind===`double_cluster`){let t=e.kind===`double_cluster`;if(e.id===`m45`){let e=rn(5023999,9360639,0xe6f4ff,4.2,!1),t=new _(S,e);t.scale.setScalar(.88),t.frustumCulled=!1,r.add(t)}if(r.add(Q(t?900:360,.95,O+7,t?`double`:`open`,e.primaryColor,e.secondaryColor,this.sparkTex)),this.sparkTex){let e=X(O+41),n=t?16:9;for(let i=0;i<n;i++){let a=t&&i%4==0,o=new D(new p({map:this.sparkTex,color:a?0xff9258:0xbce2ff,transparent:!0,opacity:1,depthWrite:!1,blending:2}));if(t){let t=i%2==0?-.34:.34;o.position.set(t+(e()-.5)*.32,(e()-.5)*.32,(e()-.5)*.32)}else{let t=i/n*Math.PI*2+.4,r=.14+i%3*.14+e()*.08;o.position.set(Math.cos(t)*r,Math.sin(t)*r*.72,(e()-.5)*.28)}o.scale.setScalar(.14+e()*.08),r.add(o)}}}else if(e.kind===`globular_cluster`){let t=e.id===`omega_cen`?4500:3400;if(r.add(Q(t,.95,O+53,`globular`,e.primaryColor,e.secondaryColor,this.sparkTex)),this.softGlowTex){let t=new D(new p({map:this.softGlowTex,color:e.coreColor,transparent:!0,opacity:.72,depthWrite:!1,blending:2}));t.scale.setScalar(.85),r.add(t)}}return this.builtCache.set(e.id,g),g}update(e,t,n){if(this.elapsedSec+=Math.min(n,.1),e.length()/q<1.5){this.root.visible&&(this.root.visible=!1),this.pinnedId=null;return}let r=null,i=1/0,a=null;if(this.pinnedId){let t=J.find(e=>e.id===this.pinnedId)??null;if(t){let n=this.getVirtualPos(t),o=e.distanceTo(n);o<Math.max(t.diameterLy*28,35)*q&&(r=t,i=o,a=n)}}if(!r)for(let t of J){let n=this.getVirtualPos(t),o=e.distanceTo(n);o<Math.max(t.diameterLy*28,35)*q&&o<i&&(i=o,r=t,a=n)}if(!r||!a){this.pinnedId=null,this.root.visible&&(this.root.visible=!1);return}if(this.activeId!==r.id){for(;this.root.children.length>0;)this.root.remove(this.root.children[0]);let e=this.getOrBuildNode(r);this.root.add(e.group),this.activeId=r.id}let o=this.builtCache.get(r.id);if(!o)return;this.root.visible=!0;let l=r.diameterLy*.5*q,u=16/Math.max(l,1e-6),d=(a.x-e.x)*u,f=(a.y-e.y)*u,p=(a.z-e.z)*u;o.group.position.set(d,f,p),o.group.scale.setScalar(16),o.group.rotation.copy(t);for(let e of o.timeUniforms)e.value=this.elapsedSec;if(o.orbiters){let e=new s,t=new c;for(let n of o.orbiters){let r=this.elapsedSec*n.speed+n.phase;t.set(n.tiltX,0,n.tiltZ),e.setFromEuler(t),n.mesh.position.set(Math.cos(r)*n.a,0,Math.sin(r)*n.b).applyQuaternion(e)}}if(o.rotators)for(let e of o.rotators)e.obj.rotation.x=this.elapsedSec*e.speedX,e.obj.rotation.y=this.elapsedSec*e.speedY,e.obj.rotation.z=this.elapsedSec*e.speedZ;if(o.pulsarSprite){let e=.8+.35*Math.sin(this.elapsedSec*14);o.pulsarSprite.scale.setScalar(.62*e)}this.pinnedId}};export{W as a,tt as c,ce as d,ue as f,lt as i,de as l,ie as m,on as n,st as o,V as p,J as r,ot as s,sn as t,le as u};