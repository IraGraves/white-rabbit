import{At as e,Cn as t,Dt as n,J as r,Mn as i,Nt as a,O as o,P as s,X as c,an as l,b as u,bn as d,c as f,ct as p,d as m,dt as h,fn as g,ft as _,gn as v,h as y,jn as b,kt as x,l as S,u as C,un as w,yn as T}from"./vendor-three-core-BTzO6H3i.js";import{$t as E,Qt as D,c as O,i as k,m as A,r as ee,u as te}from"./engine-s2-BU5lbAFJ.js";import{i as ne,r as re}from"./vendor-three-addons-tZGXO-ci.js";import{$ as ie}from"./feature-earth-atlas-Ut8v_45c.js";var j=Math.PI/180,M=Math.PI*2,N=360,P=new b(typeof window<`u`?window.innerWidth:1280,typeof window<`u`?window.innerHeight:720);function F(e,t){P.set(e,t)}function I(e,t,n,r=new i){let a=e*j,o=t*j,s=Math.cos(o),c=n*s*Math.cos(a),l=n*s*Math.sin(a),u=n*Math.sin(o);return r.set(c*D,u*D,-l*D)}function L(e,t){let n=e??300;return n>1200?0xff6230:n>650?0xffa64d:n>=200&&n<=330?(t??1.2)<=2.2?5103784:5945599:n>330?0xe8c47a:8173823}function R(e,t,n,r=0){let a=new y(e),o=(n??1.2)>2.4,s=(t??300)>1100,c=(t??300)>=200&&(t??300)<=340&&!o,l=s?new y(0xff5522):c?new y(5617919):o?a.clone().lerp(new y(0xffffff),.35):a.clone().lerp(new y(8965375),.45);return new g({uniforms:{uBaseColor:{value:a},uAtmoColor:{value:l},uLightDirLocal:{value:new i(-1,0,0)},uSeed:{value:r},uIsGas:{value:+!!o},uIsLava:{value:+!!s},uIsTemperate:{value:+!!c}},vertexShader:`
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
    `,transparent:!1,depthWrite:!0,depthTest:!0})}var z=null,B=null,V=null;async function H(){return z||(B||=fetch(`/assets/data/exoplanets.json`).then(e=>e.ok?e.json():null).then(e=>z=e?.systems??[]).catch(()=>[]))}function ae(e,t,n){V?.visitSystem(e,t,n)}function oe(e,t,n,r){V?.visitPlanet(e,t,n,r)}function se(){return V?.getPickerState()??null}var ce=class{group;deepSpaceGroup;markerPoints=null;activeSystemGroup;activeAnchorMesh;activeSystem=null;activePlanetMeshes=[];activeHostPosLocal=new i;lastVirtualCamPos=new i;lastShowPlanetColors=E.showPlanetColors;loaded=!1;loading=!1;constructor(e,t){this.deepSpaceGroup=e,V=this,te(()=>this.getClickTargets()),this.group=new s,this.group.name=`ExoplanetHostsGroup`,this.group.visible=E.showExoplanets,e.add(this.group),this.activeSystemGroup=new s,this.activeSystemGroup.name=`ActiveExoplanetSystemGroup`,this.activeSystemGroup.visible=!1,(t??e).add(this.activeSystemGroup),this.activeAnchorMesh=new h(new v(.6,20,20),new _({color:0xffe4b8})),this.activeAnchorMesh.name=`ExoplanetHostAnchor`,this.activeSystemGroup.add(this.activeAnchorMesh)}setVisible(e){E.showExoplanets=e,this.group.visible=e,e&&!this.loaded&&!this.loading&&this.loadMarkers()}async loadMarkers(){if(!(this.loaded||this.loading)){this.loading=!0;try{let e=await H(),t=e.length;if(t===0)return;let n=new Float32Array(t*3),r=new Float32Array(t*3),a=new i;for(let i=0;i<t;i++){let t=e[i];I(t.raDeg,t.decDeg,t.distPc,a),n[i*3]=a.x,n[i*3+1]=a.y,n[i*3+2]=a.z;let o=t.planets.some(e=>e.eqTempK!=null&&e.eqTempK>=200&&e.eqTempK<=330);r[i*3]=o?.3:.45,r[i*3+1]=o?.98:.78,r[i*3+2]=o?.75:1}let o=new C;o.setAttribute(`position`,new S(n,3)),o.setAttribute(`color`,new S(r,3));let s=new g({vertexShader:`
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
        `,transparent:!0,depthWrite:!1,blending:2});this.markerPoints=new x(o,s),this.markerPoints.frustumCulled=!1,this.group.add(this.markerPoints),this.loaded=!0}finally{this.loading=!1}}}ensureSystemBuilt(e){if(this.activeSystem===e&&this.activeSystemGroup.visible&&this.activePlanetMeshes.length>0){let t=Math.max(.05,...e.planets.map(e=>e.aAu||.1)),n=Math.max(1,Math.min(8,1.2/t))*50;return Math.max(4,t*n*.45)}for(let e=this.activeSystemGroup.children.length-1;e>=0;e--){let t=this.activeSystemGroup.children[e];if(t!==this.activeAnchorMesh){this.activeSystemGroup.remove(t);let e=t;e.geometry?.dispose(),Array.isArray(e.material)?e.material.forEach(e=>{e.dispose()}):e.material?.dispose()}}this.activePlanetMeshes=[],this.activeSystem=e;let t=I(e.raDeg,e.decDeg,e.distPc);this.activeHostPosLocal.copy(t),this.activeSystemGroup.visible=!0,this.syncCameraRelativeTransform();let n=Math.max(.05,...e.planets.map(e=>e.aAu||.1)),r=Math.max(1,Math.min(8,1.2/n))*50,i=E.showPlanetColors;return this.lastShowPlanetColors=i,e.planets.forEach((e,t)=>{let n=Math.max(2.2,(e.aAu||.1*(t+1))*r),a=L(e.eqTempK,e.radiusEarth),o=[],s=0,c=n,l=0;for(let e=0;e<=N;e++){let t=e/N*M,r=Math.cos(t)*n,i=Math.sin(t)*n;o.push(r,0,i),e>0&&(s+=Math.hypot(r-c,i-l)),c=r,l=i}let u=new ne;u.setPositions(o);let d=ie({color:i?a:4491519,opacity:i?.9:.6,linewidth:2.5,resolution:P});d.uniforms.uTotalLength.value=s||1,d.uniforms.uMode.value=0;let f=new re(u,d);f.name=`${e.name}_Orbit`,f.computeLineDistances(),f.frustumCulled=!1,this.activeSystemGroup.add(f);let p=Math.max(.18,Math.min(.85,(e.radiusEarth??1.2)**.38*.24)),m=R(a,e.eqTempK,e.radiusEarth,t+1.37),g=new h(new v(1,32,32),m);g.name=e.name,g.scale.setScalar(p),g.userData={exoplanet:e,getVirtualPosition:()=>this.activeHostPosLocal.clone().add(g.position).applyQuaternion(this.deepSpaceGroup.quaternion)},this.activeSystemGroup.add(g),this.activePlanetMeshes.push({mesh:g,rec:e,phase0:t*1.4,orbitR:n,pRadius:p,planetColor:a,planetMaterial:m,orbitLine:f,orbitMaterial:d,totalLength:s||1})}),this.activeAnchorMesh.userData.getVirtualPosition=()=>this.activeHostPosLocal.clone().applyQuaternion(this.deepSpaceGroup.quaternion),this.update(E.date),Math.max(4,n*r*.45)}visitSystem(e,t,n){let r=this.ensureSystemBuilt(e);k({mesh:this.activeAnchorMesh,data:{name:`${e.host} (${e.planets.length} exoplanet${e.planets.length===1?``:`s`})`,radius:r},type:`star`},t,n),A(`Exoplanet System: ${e.host} (${e.distPc.toFixed(1)} pc · ${e.planets.length} planets)`)}visitPlanet(e,t,n,r){this.ensureSystemBuilt(e);let i=this.activePlanetMeshes.find(e=>e.rec.name===t);if(!i){this.visitSystem(e,n,r);return}k({mesh:i.mesh,data:{name:i.rec.name,radius:i.pRadius,isExoplanet:!0},type:`planet`},n,r);let a=i.rec.eqTempK?` · ${Math.round(i.rec.eqTempK)} K`:``,o=i.rec.radiusEarth?` · ${i.rec.radiusEarth.toFixed(2)} R⊕`:``;A(`Exoplanet: ${i.rec.name}${o}${a}`)}getClickTargets(){if(!this.activeSystem||!this.activeSystemGroup.visible)return[];let e=Math.max(.05,...this.activeSystem.planets.map(e=>e.aAu||.1)),t=Math.max(1,Math.min(8,1.2/e))*50,n=Math.max(4,e*t*.45),r=[{mesh:this.activeAnchorMesh,data:{name:`${this.activeSystem.host} (${this.activeSystem.planets.length} exoplanet${this.activeSystem.planets.length===1?``:`s`})`,radius:n},type:`star`}];for(let e of this.activePlanetMeshes)r.push({mesh:e.mesh,data:{name:e.rec.name,radius:e.pRadius,isExoplanet:!0},type:`planet`});return r}getPickerState(){return!this.activeSystem||!this.activeSystemGroup.visible?null:{system:this.activeSystem,hostMesh:this.activeAnchorMesh,planets:this.activePlanetMeshes.map(e=>({mesh:e.mesh,rec:e.rec}))}}syncCameraRelativeTransform(){if(this.activeSystemGroup.parent!==this.deepSpaceGroup){this.activeSystemGroup.quaternion.copy(this.deepSpaceGroup.quaternion);let e=this.activeHostPosLocal.clone().applyQuaternion(this.deepSpaceGroup.quaternion);this.activeSystemGroup.position.copy(e).sub(this.lastVirtualCamPos)}else this.activeSystemGroup.position.copy(this.activeHostPosLocal)}update(e,t){if(t&&this.lastVirtualCamPos.copy(t),!this.activeSystem||!this.activeSystemGroup.visible)return;this.syncCameraRelativeTransform();let n=e.getTime()/864e5,r=E.showPlanetColors,i=r!==this.lastShowPlanetColors;i&&(this.lastShowPlanetColors=r);for(let e of this.activePlanetMeshes){let t=Math.max(.5,e.rec.periodDays||30),a=e.phase0+n/t*M,o=Math.cos(a)*e.orbitR,s=Math.sin(a)*e.orbitR;e.mesh.position.set(o,0,s),e.planetMaterial.uniforms.uLightDirLocal.value.set(-Math.cos(a),0,-Math.sin(a));let c=(a%M+M)%M/M;e.orbitMaterial.uniforms.uCenterDistance.value=c*e.totalLength,e.orbitLine.visible=E.showOrbits,i&&(e.orbitMaterial.color.setHex(r?e.planetColor:4491519),e.orbitMaterial.opacity=r?.9:.6)}}},U=D*.30660139380129003,W=Math.PI/180,G=[{id:`sgr_a`,catalogAliases:[`SGR A*`,`SGRA`,`GALACTIC CENTER`],name:`Sagittarius A* (Galactic Center)`,kind:`blackhole`,raDeg:266.4168,decDeg:-29.0078,distLy:26670,diameterLy:.12,primaryColor:0xffb347,secondaryColor:0xff5a1f,coreColor:0xfff5d6,summary:`4.3-million-solar-mass supermassive black hole at the center of the Milky Way, orbited by relativistic S-stars.`},{id:`m42`,catalogAliases:[`M42`,`NGC 1976`],name:`M42 — Orion Nebula`,kind:`emission_nebula`,raDeg:83.8221,decDeg:-5.3911,distLy:1344,diameterLy:24,textureFile:`m42.webp`,primaryColor:0xff6da8,secondaryColor:6477567,coreColor:0xe6f8ff,summary:`Closest massive star-forming H II region (1,344 ly), illuminated from within by the Trapezium OB star cluster.`},{id:`m1`,catalogAliases:[`M1`,`NGC 1952`],name:`M1 — Crab Nebula`,kind:`supernova`,raDeg:83.6331,decDeg:22.0145,distLy:6500,diameterLy:11,textureFile:`m1.webp`,primaryColor:0xff7048,secondaryColor:6863103,coreColor:0xdaf2ff,summary:`Expanding remnant of the 1054 AD supernova, powered at its core by a 30 Hz spinning neutron star pulsar.`},{id:`m16`,catalogAliases:[`M16`,`NGC 6611`],name:`M16 — Eagle Nebula (Pillars of Creation)`,kind:`emission_nebula`,raDeg:274.7,decDeg:-13.8067,distLy:5700,diameterLy:28,textureFile:`m16.webp`,primaryColor:0xe89b52,secondaryColor:5031124,coreColor:0xfff0cc,summary:`Towering interstellar gas and dust pillars sculpted by intense UV radiation from the young NGC 6611 star cluster.`},{id:`m57`,catalogAliases:[`M57`,`NGC 6720`],name:`M57 — Ring Nebula`,kind:`planetary_ring`,raDeg:283.3962,decDeg:33.0292,distLy:2567,diameterLy:2.6,primaryColor:4124882,secondaryColor:0xff5a4a,coreColor:0xc2f5ff,summary:`Iconic toroidal planetary nebula expelled by a dying sun-like star, revealing a blazing hot central white dwarf.`},{id:`ngc7293`,catalogAliases:[`NGC 7293`,`C63`,`HELIX`],name:`NGC 7293 — Helix Nebula`,kind:`planetary_helix`,raDeg:337.4106,decDeg:-20.8372,distLy:655,diameterLy:5.7,primaryColor:4774143,secondaryColor:0xff5e42,coreColor:0xd8f8ff,summary:`One of the closest bright planetary nebulae ("Eye of God", 655 ly), structured as a glowing double-ringed helix.`},{id:`m27`,catalogAliases:[`M27`,`NGC 6853`],name:`M27 — Dumbbell Nebula`,kind:`planetary_dumbbell`,raDeg:299.9015,decDeg:22.7212,distLy:1360,diameterLy:4.5,primaryColor:4384980,secondaryColor:0xff5578,coreColor:0xcdf7ff,summary:`First planetary nebula ever discovered (1764), forming a luminous bipolar hourglass shell around a massive white dwarf.`},{id:`m45`,catalogAliases:[`M45`,`PLEIADES`],name:`M45 — Pleiades (Seven Sisters)`,kind:`open_cluster`,raDeg:56.75,decDeg:24.1167,distLy:444,diameterLy:18,primaryColor:8307967,secondaryColor:3901183,coreColor:0xeaf6ff,summary:`Brilliant nearby open cluster of hot blue B-type stars passing through a wispy interstellar reflection dust cloud.`},{id:`m8`,catalogAliases:[`M8`,`NGC 6523`],name:`M8 — Lagoon Nebula`,kind:`emission_nebula`,raDeg:270.9042,decDeg:-24.3867,distLy:4100,diameterLy:45,primaryColor:0xff6498,secondaryColor:0xffb268,coreColor:0xffeef4,summary:`Giant interstellar emission cloud in Sagittarius hosting the Hourglass core and the young open cluster NGC 6530.`},{id:`ngc3372`,catalogAliases:[`NGC 3372`,`CARINA`],name:`NGC 3372 — Carina Nebula`,kind:`emission_nebula`,raDeg:161.265,decDeg:-59.868,distLy:8500,diameterLy:110,primaryColor:0xff8c52,secondaryColor:5686015,coreColor:0xfff2cc,summary:`Colossal southern star-forming complex home to the volatile hypergiant Eta Carinae and the Keyhole Nebula.`},{id:`m13`,catalogAliases:[`M13`,`NGC 6205`],name:`M13 — Great Hercules Cluster`,kind:`globular_cluster`,raDeg:250.4235,decDeg:36.4613,distLy:25100,diameterLy:145,primaryColor:0xffe2a8,secondaryColor:9356543,coreColor:0xfff8e2,summary:`Ancient spherical halo cluster of ~300,000 tightly bound stars (11.6 billion years old) in Hercules.`},{id:`omega_cen`,catalogAliases:[`NGC 5139`,`OMEGA CENTAURI`,`Ω CENTAURI`],name:`ω Centauri (NGC 5139)`,kind:`globular_cluster`,raDeg:201.697,decDeg:-47.4795,distLy:17e3,diameterLy:172,primaryColor:0xffe6b2,secondaryColor:0x99ccff,coreColor:0xfffaf0,summary:`Largest globular cluster in the Milky Way (~10 million stars), likely the stripped core of an absorbed dwarf galaxy.`},{id:`double_cluster`,catalogAliases:[`NGC 869`,`NGC 884`,`C14`],name:`Double Cluster (h & χ Persei)`,kind:`double_cluster`,raDeg:34.74,decDeg:57.13,distLy:7500,diameterLy:70,primaryColor:0x9ad0ff,secondaryColor:0xff8850,coreColor:0xf0f8ff,summary:`Twin dazzling open clusters of young blue-white and contrasting red supergiant stars in the Perseus Arm.`},{id:`cygnus_x1`,catalogAliases:[`CYGNUS X-1`,`CYG X-1`,`HDE 226868`],name:`Cygnus X-1 (Black Hole Binary)`,kind:`blackhole`,raDeg:299.5903,decDeg:35.2016,distLy:7200,diameterLy:.04,primaryColor:7259903,secondaryColor:0xff7a28,coreColor:0xe6f8ff,summary:`Famous 21-solar-mass stellar black hole siphoning superheated stellar wind from the blue supergiant HDE 226868.`},{id:`gaia_bh1`,catalogAliases:[`GAIA BH1`,`BH1`],name:`Gaia BH1 (Nearest Black Hole)`,kind:`blackhole`,raDeg:262.1712,decDeg:-.5811,distLy:1560,diameterLy:.03,primaryColor:0xffc66e,secondaryColor:0xff6228,coreColor:0xfff4d4,summary:`Closest known black hole to Earth (1,560 ly in Ophiuchus): a dormant ~9.6 M☉ black hole orbited by a Sun-like G-type star.`},{id:`gaia_bh3`,catalogAliases:[`GAIA BH3`,`BH3`],name:`Gaia BH3 (33 M☉ Black Hole)`,kind:`blackhole`,raDeg:294.8278,decDeg:14.9309,distLy:1926,diameterLy:.035,primaryColor:0xffaa44,secondaryColor:0xff4c18,coreColor:0xffe8c2,summary:`Most massive known stellar-origin black hole in the Milky Way (33 M☉), discovered in 2024 in Aquila.`},{id:`v404_cyg`,catalogAliases:[`V404 CYGNI`,`V404 CYG`],name:`V404 Cygni (Microquasar)`,kind:`blackhole`,raDeg:306.0159,decDeg:33.8672,distLy:7800,diameterLy:.04,primaryColor:7656703,secondaryColor:0xff6633,coreColor:0xffffff,summary:`Volatile 9-solar-mass black hole microquasar famous for violent relativistic plasma jets and X-ray outbursts.`},{id:`crab_pulsar`,catalogAliases:[`CRAB PULSAR`,`PSR B0531+21`,`PSR J0534+2200`],name:`Crab Pulsar (PSR B0531+21)`,kind:`pulsar`,raDeg:83.6331,decDeg:22.0145,distLy:6498.5,diameterLy:.025,primaryColor:7137535,secondaryColor:5013247,coreColor:0xffffff,summary:`20 km city-sized neutron star spinning 30.2 times per second at the heart of the Crab Nebula, sweeping twin lighthouse beams.`},{id:`vela_pulsar`,catalogAliases:[`VELA PULSAR`,`PSR B0833-45`,`PSR J0835-4510`],name:`Vela Pulsar (PSR B0833-45)`,kind:`pulsar`,raDeg:128.836,decDeg:-45.1764,distLy:936,diameterLy:.022,primaryColor:5697791,secondaryColor:7040767,coreColor:0xeaffff,summary:`One of the closest and brightest radio/gamma-ray pulsars (936 ly), rotating 11 times per second with curved X-ray jets.`},{id:`sgr_1806_20`,catalogAliases:[`SGR 1806-20`,`MAGNETAR`],name:`SGR 1806-20 (Magnetar)`,kind:`pulsar`,raDeg:272.1638,decDeg:-20.4111,distLy:28e3,diameterLy:.028,primaryColor:0xff5ce6,secondaryColor:9064447,coreColor:0xffe8ff,summary:`Extreme magnetar boasting a 10¹⁵ Gauss magnetic field—source of the brightest extra-solar gamma-ray flare ever recorded (2004).`},{id:`alpha_centauri`,catalogAliases:[`ALPHA CENTAURI`,`RIGIL KENTAURUS`,`PROXIMA`,`ALPHA CEN`],name:`Alpha Centauri A/B + Proxima`,kind:`binary_system`,raDeg:219.9021,decDeg:-60.834,distLy:4.37,diameterLy:.012,primaryColor:0xfff0b8,secondaryColor:0xffad66,coreColor:0xff5a3c,summary:`Closest star system to our Sun (4.37 ly): golden Sun-like Alpha Centauri A and orange K1V companion B orbiting every 79.9 years, accompanied by red dwarf Proxima Centauri.`},{id:`sirius_ab`,catalogAliases:[`SIRIUS A/B`,`SIRIUS B`,`SIRIUS BINARY`],name:`Sirius A + Sirius B (White Dwarf)`,kind:`binary_system`,raDeg:101.2872,decDeg:-16.7161,distLy:8.6,diameterLy:.01,primaryColor:0xd4ebff,secondaryColor:0x99d6ff,coreColor:0xffffff,summary:`Brightest star in Earth’s night sky (Sirius A, 25× solar luminosity) locked in a 50-year orbit with Earth-sized white dwarf Sirius B.`},{id:`eta_carinae`,catalogAliases:[`ETA CARINAE`,`HOMUNCULUS`],name:`Eta Carinae (Homunculus Nebula)`,kind:`homunculus`,raDeg:161.265,decDeg:-59.6844,distLy:7500,diameterLy:.72,primaryColor:0xffa652,secondaryColor:0xff5838,coreColor:0xe0f6ff,summary:`Hypermassive 100+ M☉ luminous blue variable binary shrouded in the twin dusty bipolar lobes of the 1843 Great Eruption.`},{id:`wr_104`,catalogAliases:[`WR 104`,`PINWHEEL NEBULA`],name:`WR 104 (Wolf-Rayet Pinwheel)`,kind:`pinwheel_wr`,raDeg:270.525,decDeg:-23.628,distLy:8400,diameterLy:.08,primaryColor:0xffb84d,secondaryColor:0xff4c24,coreColor:0xfff4d4,summary:`Colliding-wind Wolf-Rayet + OB star binary spinning out a glowing Archimedean carbon-dust spiral 200 AU across every 220 days.`},{id:`stephenson_2_18`,catalogAliases:[`STEPHENSON 2-18`,`ST2-18`],name:`Stephenson 2-18 (Red Hypergiant)`,kind:`hypergiant`,raDeg:279.8458,decDeg:-6.0389,distLy:19e3,diameterLy:.008,primaryColor:0xff461c,secondaryColor:0xff9b38,coreColor:0xffe49c,summary:`One of the largest known stars in the universe (~2,150 solar radii—large enough to swallow Saturn’s orbit!).`},{id:`uy_scuti`,catalogAliases:[`UY SCUTI`,`UY SCT`],name:`UY Scuti (Red Supergiant)`,kind:`hypergiant`,raDeg:276.9036,decDeg:-12.4648,distLy:5200,diameterLy:.006,primaryColor:0xff5022,secondaryColor:0xffa846,coreColor:0xffecc0,summary:`Pulsating red supergiant in Scutum (~750–1,700 R☉) shedding a vast dusty circumstellar envelope.`},{id:`horsehead`,catalogAliases:[`B33`,`BARNARD 33`,`IC 434`,`HORSEHEAD`],name:`Barnard 33 — Horsehead Nebula`,kind:`emission_nebula`,raDeg:85.2458,decDeg:-2.4583,distLy:1375,diameterLy:3.5,primaryColor:0xff3c58,secondaryColor:6035496,coreColor:0xff9eb0,summary:`Iconic dark molecular dust pillar silhouetted against the glowing crimson H-alpha wall of IC 434 in Orion.`},{id:`rosette`,catalogAliases:[`NGC 2237`,`NGC 2244`,`C49`,`ROSETTE`],name:`NGC 2237 — Rosette Nebula`,kind:`planetary_ring`,raDeg:98,decDeg:4.95,distLy:5200,diameterLy:130,primaryColor:0xff547c,secondaryColor:0xff9258,coreColor:0xb8e6ff,summary:`Vast rose-shaped H II emission wreath in Monoceros hollowed out at its center by radiation from the young NGC 2244 cluster.`},{id:`veil`,catalogAliases:[`NGC 6992`,`NGC 6960`,`C33`,`VEIL`,`CYGNUS LOOP`],name:`NGC 6992 — Veil Nebula (Cygnus Loop)`,kind:`supernova`,raDeg:313.15,decDeg:31.72,distLy:2400,diameterLy:110,primaryColor:4514559,secondaryColor:0xff4a6e,coreColor:0xe2f8ff,summary:`Delicate glowing filaments of ionized oxygen and hydrogen expanding from a massive supernova explosion ~10,000–20,000 years ago.`},{id:`cats_eye`,catalogAliases:[`NGC 6543`,`C6`,`CATS EYE`],name:`NGC 6543 — Cat's Eye Nebula`,kind:`planetary_helix`,raDeg:269.6392,decDeg:66.6332,distLy:3300,diameterLy:3,primaryColor:3732184,secondaryColor:0xff5a8a,coreColor:0xe6ffff,summary:`One of the most structurally intricate planetary nebulae known, displaying concentric gas shells, knots, and high-speed jets.`},{id:`tarantula`,catalogAliases:[`NGC 2070`,`30 DORADUS`,`TARANTULA`,`C103`],name:`30 Doradus — Tarantula Nebula (LMC)`,kind:`emission_nebula`,raDeg:84.6766,decDeg:-69.1009,distLy:16e4,diameterLy:900,primaryColor:0xff6296,secondaryColor:5953791,coreColor:0xfff4ff,summary:`Most energetic starburst complex in the entire Local Group (in the Large Magellanic Cloud), powered by monster star cluster R136.`}],K=new Map;for(let e of G){K.set(e.id.toUpperCase(),e.id);for(let t of e.catalogAliases)K.set(t.toUpperCase(),e.id)}function q(e){return K.get(e.trim().toUpperCase())??null}function le(e,t,n){let r=e*W,a=t*W,o=Math.cos(a),s=n*U;return new i(s*o*Math.cos(r),s*Math.sin(a),-s*o*Math.sin(r))}function ue(e,t){if(typeof document>`u`)return null;let n=document.createElement(`canvas`);n.width=128,n.height=128;let r=n.getContext(`2d`);if(!r)return null;let i=r.createRadialGradient(64,64,0,64,64,64);i.addColorStop(0,e),i.addColorStop(.24,t),i.addColorStop(.62,`rgba(120, 180, 255, 0.08)`),i.addColorStop(1,`rgba(0, 0, 0, 0.0)`),r.fillStyle=i,r.fillRect(0,0,128,128);let a=new m(n);return a.needsUpdate=!0,a}function de(){if(typeof document>`u`)return null;let e=document.createElement(`canvas`);e.width=64,e.height=64;let t=e.getContext(`2d`);if(!t)return null;let n=t.createRadialGradient(32,32,0,32,32,32);n.addColorStop(0,`rgba(255,255,255,1.0)`),n.addColorStop(.14,`rgba(255,255,255,0.92)`),n.addColorStop(.38,`rgba(210,235,255,0.30)`),n.addColorStop(1,`rgba(0,0,0,0.0)`),t.fillStyle=n,t.fillRect(0,0,64,64);let r=new m(e);return r.needsUpdate=!0,r}function J(e){let t=e>>>0;return()=>(t=t*1664525+0x3c6ef35f>>>0)/4294967296}var Y=`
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
`;function et(){return new g({uniforms:{uTime:{value:0}},vertexShader:Y,fragmentShader:`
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
    `,transparent:!0,depthWrite:!1,side:1})}function X(e,t,n){return new g({uniforms:{uMode:{value:e},uInnerColor:{value:new y(t)},uOuterColor:{value:new y(n)},uTime:{value:0}},vertexShader:Y,fragmentShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,side:1})}function Z(e,t,n,r,i){return new g({uniforms:{uPrimary:{value:new y(e)},uSecondary:{value:new y(t)},uCore:{value:new y(n)},uSeed:{value:r},uIsSnr:{value:+!!i}},vertexShader:Y,fragmentShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,side:1})}function tt(e,t){return new g({uniforms:{uMap:{value:e},uOpacity:{value:t}},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,side:2})}function Q(t,n,r,i,a,o,s){let c=J(r),l=new Float32Array(t*3),u=new Float32Array(t*3),d=new y(a),f=new y(o),p=new y(0xffffff),m=new y;for(let e=0;e<t;e++){let t=0,r=0,a=0,o=c()*2-1,s=c()*Math.PI*2,h=Math.sqrt(Math.max(0,1-o*o));if(i===`globular`){let e=n*(c()<.45?c()**1.9*.34:.25+c()**1.4*.75);t=e*h*Math.cos(s),r=e*h*Math.sin(s),a=e*o}else if(i===`double`){let i=e%2==0?-.34*n:.34*n,l=n*.46*c()**1.35;t=i+l*h*Math.cos(s),r=(e%2==0?.05:-.05)*n+l*h*Math.sin(s),a=l*o}else if(i===`trapezium`){let i=n*(e<6?.06+c()*.08:c()**1.45*.62);t=i*h*Math.cos(s),r=i*h*Math.sin(s),a=i*o}else{let i=n*(e<10?.08+c()*.32:c()**1.15*.88);t=i*h*Math.cos(s),r=i*h*Math.sin(s),a=i*o}l[e*3]=t,l[e*3+1]=r,l[e*3+2]=a;let g=c();g<.14?m.copy(f):g<.45?m.copy(p):m.copy(d).lerp(p,c()*.45);let _=e<10&&(i===`open`||i===`trapezium`)?1:.45+.55*c()**1.4;u[e*3]=m.r*_,u[e*3+1]=m.g*_,u[e*3+2]=m.b*_}let h=new C;h.setAttribute(`position`,new S(l,3)),h.setAttribute(`color`,new S(u,3));let g=new e({size:i===`globular`?3.2:4.2,sizeAttenuation:!1,vertexColors:!0,map:s??void 0,transparent:!0,opacity:.95,depthWrite:!1,blending:2}),_=new x(h,g);return _.frustumCulled=!1,_}var $=null;function nt(e,t){let n=q(e);return!n||!$?!1:$.flyTo(n,t)}var rt=class{root;texLoader=new t;sparkTex;softGlowTex;eqPositions=new Map;builtCache=new Map;activeId=null;pinnedId=null;elapsedSec=0;constructor(e){$=this,this.root=new s,this.root.name=`GalacticDeepSky3DGroup`,this.root.visible=!1,e.add(this.root),this.sparkTex=de(),this.softGlowTex=ue(`rgba(255,255,255,0.95)`,`rgba(180,225,255,0.42)`);for(let e of G)this.eqPositions.set(e.id,le(e.raDeg,e.decDeg,e.distLy))}getVirtualPos(e){let t=(this.eqPositions.get(e.id)??new i).clone();return E.referencePlane===`Ecliptic`&&t.applyEuler(new o(p.degToRad(-23.44),0,0)),t}isActive(){return this.root.visible&&this.activeId!==null}flyTo(e,t){let n=G.find(t=>t.id===e);if(!n)return!1;O()&&ee(t,!0),this.pinnedId=n.id;let r=this.getVirtualPos(n),a=n.kind===`pulsar`?2.25:n.kind===`blackhole`?1.75:n.kind===`binary_system`?1.85:1.45,o=n.diameterLy*U*a,s=n.kind===`blackhole`?new i(.15,.24,.96).normalize():n.kind===`planetary_ring`||n.kind===`planetary_helix`?new i(.28,.22,.93).normalize():new i(.32,.24,.91).normalize(),c=r.clone().addScaledVector(s,o);return t.resetMomentum?.(),t.syncGalacticPivot?.(new i(0,0,0)),t.setVirtualTarget?.(r),t.setVirtualPosition?.(c),A(`${n.name} (${n.distLy.toLocaleString(`en-US`)} ly)`),!0}getOrBuildNode(t){let p=this.builtCache.get(t.id);if(p)return p;let m=new s;m.name=`GalacticDSO_${t.id}`;let b=[],E={spec:t,group:m,timeUniforms:b},D=new f(2,2,2),O=Array.from(t.id).reduce((e,t)=>e*31+t.charCodeAt(0),1337);if(t.kind===`blackhole`){let e=et();b.push(e.uniforms.uTime);let n=new h(D,e);n.frustumCulled=!1,m.add(n);let s=J(O),l=[];if(t.id===`cygnus_x1`||t.id===`v404_cyg`){let e=new u(.14,2.5,24,1,!0),n=new g({uniforms:{uColor:{value:new y(t.id===`v404_cyg`?8708351:5683455)}},vertexShader:`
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
          `,transparent:!0,depthWrite:!1,side:2,blending:2}),r=new h(e,n);r.position.y=1.25,r.rotation.x=Math.PI,m.add(r);let i=new h(e,n);i.position.y=-1.25,m.add(i)}if(t.id===`sgr_a`)for(let e=0;e<14;e++){let t=.65+s()*.85,n=t*(.45+s()*.42),u=(s()-.5)*2.4,f=(s()-.5)*2.4,p=.35+s()*.85,h=s()*Math.PI*2,g=[],_=new a().setFromEuler(new o(u,0,f));for(let e=0;e<=48;e++){let r=e/48*Math.PI*2;g.push(new i(Math.cos(r)*t,0,Math.sin(r)*n).applyQuaternion(_))}let v=new C().setFromPoints(g),y=new r(v,new c({color:e===0?0x99d8ff:5605563,transparent:!0,opacity:e===0?.35:.14,depthWrite:!1,blending:2}));m.add(y);let b=new T(new d({map:this.sparkTex??void 0,color:e%3==0?0x9fd2ff:0xfff2d6,transparent:!0,opacity:.95,depthWrite:!1,blending:2}));b.scale.setScalar(e===0?.095:.055+s()*.03),m.add(b),l.push({mesh:b,a:t,b:n,speed:p,phase:h,tiltX:u,tiltZ:f})}else{let e=t.id===`cygnus_x1`?7784703:t.id===`gaia_bh1`?0xffe49c:0xffb86c,n=t.id===`cygnus_x1`?.14:.11,r=new h(new v(n,24,24),new _({color:e}));if(this.softGlowTex){let t=new T(new d({map:this.softGlowTex,color:e,transparent:!0,opacity:.78,depthWrite:!1,blending:2}));t.scale.setScalar(n*5.2),r.add(t)}m.add(r),l.push({mesh:r,a:1.45,b:1.2,speed:.55,phase:.4,tiltX:.18,tiltZ:.08})}E.orbiters=l}else if(t.kind===`pulsar`){let e=new h(new v(.11,24,24),new _({color:t.coreColor}));if(m.add(e),this.softGlowTex){let e=new T(new d({map:this.softGlowTex,color:t.primaryColor,transparent:!0,opacity:.95,depthWrite:!1,blending:2}));e.scale.setScalar(.68),m.add(e),E.pulsarSprite=e}let n=new s,a=new s;a.rotation.z=.66,n.add(a);let o=new u(.36,2.3,28,1,!0),l=new g({uniforms:{uColor:{value:new y(t.primaryColor)},uCoreColor:{value:new y(t.coreColor)}},vertexShader:`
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
        `,transparent:!0,depthWrite:!1,side:2,blending:2}),f=new h(o,l);f.position.y=1.15,f.rotation.x=Math.PI,a.add(f);let p=new h(o,l);p.position.y=-1.15,a.add(p);let b=t.id===`sgr_1806_20`?16:10;for(let e=0;e<b;e++){let n=e/b*Math.PI*2,o=[],s=t.id===`sgr_1806_20`?.95:.78;for(let e=0;e<=40;e++){let r=e/40*Math.PI,a=s*Math.sin(r)*Math.sin(r),c=t.id===`sgr_1806_20`?Math.cos(r)*.65:0;o.push(new i(a*Math.sin(r)*Math.cos(n+c),a*Math.cos(r),a*Math.sin(r)*Math.sin(n+c)))}let l=new r(new C().setFromPoints(o),new c({color:e%2==0?t.secondaryColor:t.primaryColor,transparent:!0,opacity:t.id===`sgr_1806_20`?.62:.38,depthWrite:!1,blending:2}));a.add(l)}m.add(n),E.rotators=[{obj:n,speedX:0,speedY:t.id===`crab_pulsar`?4.8:t.id===`vela_pulsar`?2.6:1.4,speedZ:0}]}else if(t.kind===`binary_system`){let e=[],n=(e,t,n)=>{let r=new h(new v(e,24,24),new _({color:t}));if(this.softGlowTex){let i=new T(new d({map:this.softGlowTex,color:t,transparent:!0,opacity:.88,depthWrite:!1,blending:2}));i.scale.setScalar(e*n),r.add(i)}return r},a=(e,t,n)=>{let a=[];for(let n=0;n<=64;n++){let r=n/64*Math.PI*2;a.push(new i(Math.cos(r)*e,0,Math.sin(r)*t))}m.add(new r(new C().setFromPoints(a),new c({color:n,transparent:!0,opacity:.28,depthWrite:!1,blending:2})))},o=n(t.id===`sirius_ab`?.24:.2,t.primaryColor,5.2),s=n(t.id===`sirius_ab`?.065:.15,t.secondaryColor,5);if(m.add(o,s),a(.45,.38,t.primaryColor),a(.75,.63,t.secondaryColor),e.push({mesh:o,a:.45,b:.38,speed:.55,phase:0,tiltX:0,tiltZ:0},{mesh:s,a:.75,b:.63,speed:.55,phase:Math.PI,tiltX:0,tiltZ:0}),t.id===`alpha_centauri`){let r=n(.06,t.coreColor,5.8);m.add(r),a(1.38,1.32,0xff5a3c),e.push({mesh:r,a:1.38,b:1.32,speed:.14,phase:1.1,tiltX:.22,tiltZ:.12})}E.orbiters=e}else if(t.kind===`hypergiant`){let e=new g({uniforms:{uTime:{value:0},uCol1:{value:new y(t.primaryColor)},uCol2:{value:new y(t.secondaryColor)},uCore:{value:new y(t.coreColor)}},vertexShader:`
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
        `});b.push(e.uniforms.uTime);let n=new h(new v(.68,48,48),e);if(m.add(n),this.softGlowTex){let e=new T(new d({map:this.softGlowTex,color:t.primaryColor,transparent:!0,opacity:.62,depthWrite:!1,blending:2}));e.scale.setScalar(2.6),m.add(e)}E.rotators=[{obj:n,speedX:0,speedY:.08,speedZ:0}]}else if(t.kind===`pinwheel_wr`){let n=new s,r=2400,i=new Float32Array(r*3),a=new Float32Array(r*3),o=J(O),c=new y(t.coreColor),l=new y(t.primaryColor),u=new y(t.secondaryColor),f=new y;for(let e=0;e<r;e++){let t=e/r,n=t*Math.PI*5.2,s=.08+t*.96+(o()-.5)*(.04+t*.14),d=(o()-.5)*(.04+t*.18);i[e*3]=Math.cos(n)*s,i[e*3+1]=d,i[e*3+2]=Math.sin(n)*s,f.copy(c).lerp(l,Math.min(1,t*1.6)).lerp(u,Math.max(0,t*1.4-.4));let p=1-t*.62;a[e*3]=f.r*p,a[e*3+1]=f.g*p,a[e*3+2]=f.b*p}let p=new C;p.setAttribute(`position`,new S(i,3)),p.setAttribute(`color`,new S(a,3));let h=new e({size:5.5,sizeAttenuation:!1,vertexColors:!0,map:this.softGlowTex??void 0,transparent:!0,opacity:.85,depthWrite:!1,blending:2});if(n.add(new x(p,h)),this.sparkTex){let e=new T(new d({map:this.sparkTex,color:0xffffff,transparent:!0,opacity:1,depthWrite:!1,blending:2}));e.scale.setScalar(.28),n.add(e)}m.add(n),E.rotators=[{obj:n,speedX:0,speedY:.45,speedZ:0}]}else if(t.kind===`homunculus`){let e=X(2,t.primaryColor,t.secondaryColor);b.push(e.uniforms.uTime);let n=new h(D,e);n.rotation.z=.55,n.frustumCulled=!1,m.add(n);let r=new l(.16,.72,48),i=new _({color:t.secondaryColor,transparent:!0,opacity:.24,side:2,depthWrite:!1,blending:2}),a=new h(r,i);if(a.rotation.x=Math.PI/2,a.rotation.y=.55,m.add(a),this.sparkTex){let e=new T(new d({map:this.sparkTex,color:t.coreColor,transparent:!0,opacity:1,depthWrite:!1,blending:2}));e.scale.setScalar(.32),m.add(e)}}else if(t.kind===`planetary_ring`||t.kind===`planetary_helix`||t.kind===`planetary_dumbbell`){let e=X(t.kind===`planetary_ring`?0:t.kind===`planetary_helix`?1:2,t.primaryColor,t.secondaryColor);b.push(e.uniforms.uTime);let n=new h(D,e);if(n.frustumCulled=!1,m.add(n),this.sparkTex){let e=new T(new d({map:this.sparkTex,color:t.coreColor,transparent:!0,opacity:1,depthWrite:!1,blending:2}));e.scale.setScalar(.14),m.add(e)}m.add(Q(90,1.35,O+17,`open`,0xd8ecff,0xffe4b8,this.sparkTex))}else if(t.kind===`emission_nebula`||t.kind===`supernova`){let e=t.kind===`supernova`,r=Z(t.primaryColor,t.secondaryColor,t.coreColor,O%97*.13,e),i=new h(D,r);if(i.frustumCulled=!1,m.add(i),t.textureFile){let e=`/assets/dso/${t.textureFile}`;this.texLoader.load(e,e=>{e.colorSpace=w,e.anisotropy=4;let t=new n(1.85,1.85),r=[[0,0,0,0,.88],[.12,Math.PI*.34,.22,.08,.52],[-.18,-Math.PI*.34,-.15,-.08,.52],[Math.PI*.44,.18,.3,0,.38]];for(let[n,i,a,o,s]of r){let r=new h(t,tt(e,s));r.rotation.set(n,i,a),r.position.z=o,r.frustumCulled=!1,m.add(r)}})}if(e){if(this.sparkTex){let e=new T(new d({map:this.sparkTex,color:0xd0f4ff,transparent:!0,opacity:1,depthWrite:!1,blending:2}));e.scale.setScalar(.16),m.add(e),E.pulsarSprite=e}m.add(Q(75,1.35,O+5,`open`,0xd6ecff,0xffd2a8,this.sparkTex))}else{let e=t.id===`m42`?220:t.id===`ngc3372`?320:180;if(m.add(Q(e,.85,O+29,`trapezium`,0xbce0ff,0xffe6b8,this.sparkTex)),this.sparkTex){let e=J(O+101),n=t.id===`m42`?6:4;for(let r=0;r<n;r++){let n=new T(new d({map:this.sparkTex,color:t.id===`ngc3372`&&r===0?0xffd580:0xcce8ff,transparent:!0,opacity:.96,depthWrite:!1,blending:2}));n.position.set((e()-.5)*.18,(e()-.5)*.18,(e()-.5)*.18),n.scale.setScalar(r===0?.22:.12+e()*.06),m.add(n)}}}}else if(t.kind===`open_cluster`||t.kind===`double_cluster`){let e=t.kind===`double_cluster`;if(t.id===`m45`){let e=Z(5023999,9360639,0xe6f4ff,4.2,!1),t=new h(D,e);t.scale.setScalar(.88),t.frustumCulled=!1,m.add(t)}if(m.add(Q(e?900:360,.95,O+7,e?`double`:`open`,t.primaryColor,t.secondaryColor,this.sparkTex)),this.sparkTex){let t=J(O+41),n=e?16:9;for(let r=0;r<n;r++){let i=e&&r%4==0,a=new T(new d({map:this.sparkTex,color:i?0xff9258:0xbce2ff,transparent:!0,opacity:1,depthWrite:!1,blending:2}));if(e){let e=r%2==0?-.34:.34;a.position.set(e+(t()-.5)*.32,(t()-.5)*.32,(t()-.5)*.32)}else{let e=r/n*Math.PI*2+.4,i=.14+r%3*.14+t()*.08;a.position.set(Math.cos(e)*i,Math.sin(e)*i*.72,(t()-.5)*.28)}a.scale.setScalar(.14+t()*.08),m.add(a)}}}else if(t.kind===`globular_cluster`){let e=t.id===`omega_cen`?4500:3400;if(m.add(Q(e,.95,O+53,`globular`,t.primaryColor,t.secondaryColor,this.sparkTex)),this.softGlowTex){let e=new T(new d({map:this.softGlowTex,color:t.coreColor,transparent:!0,opacity:.72,depthWrite:!1,blending:2}));e.scale.setScalar(.85),m.add(e)}}return this.builtCache.set(t.id,E),E}update(e,t,n){if(this.elapsedSec+=Math.min(n,.1),e.length()/U<1.5){this.root.visible&&(this.root.visible=!1),this.pinnedId=null;return}let r=null,i=1/0,s=null;if(this.pinnedId){let t=G.find(e=>e.id===this.pinnedId)??null;if(t){let n=this.getVirtualPos(t),a=e.distanceTo(n);a<Math.max(t.diameterLy*28,35)*U&&(r=t,i=a,s=n)}}if(!r)for(let t of G){let n=this.getVirtualPos(t),a=e.distanceTo(n);a<Math.max(t.diameterLy*28,35)*U&&a<i&&(i=a,r=t,s=n)}if(!r||!s){this.pinnedId=null,this.root.visible&&(this.root.visible=!1);return}if(this.activeId!==r.id){for(;this.root.children.length>0;)this.root.remove(this.root.children[0]);let e=this.getOrBuildNode(r);this.root.add(e.group),this.activeId=r.id}let c=this.builtCache.get(r.id);if(!c)return;this.root.visible=!0;let l=r.diameterLy*.5*U,u=16/Math.max(l,1e-6),d=(s.x-e.x)*u,f=(s.y-e.y)*u,p=(s.z-e.z)*u;c.group.position.set(d,f,p),c.group.scale.setScalar(16),c.group.rotation.copy(t);for(let e of c.timeUniforms)e.value=this.elapsedSec;if(c.orbiters){let e=new a,t=new o;for(let n of c.orbiters){let r=this.elapsedSec*n.speed+n.phase;t.set(n.tiltX,0,n.tiltZ),e.setFromEuler(t),n.mesh.position.set(Math.cos(r)*n.a,0,Math.sin(r)*n.b).applyQuaternion(e)}}if(c.rotators)for(let e of c.rotators)e.obj.rotation.x=this.elapsedSec*e.speedX,e.obj.rotation.y=this.elapsedSec*e.speedY,e.obj.rotation.z=this.elapsedSec*e.speedZ;if(c.pulsarSprite){let e=.8+.35*Math.sin(this.elapsedSec*14);c.pulsarSprite.scale.setScalar(.62*e)}this.pinnedId}};export{ce as a,se as c,q as i,H as l,nt as n,oe as o,G as r,ae as s,rt as t,F as u};