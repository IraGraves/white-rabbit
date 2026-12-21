import{a as e,c as t,i as n,l as r,n as i,o as a,r as o,s}from"./vendor-three-addons-CN_35a3b.js";import{A as c,C as l,D as u,Dt as d,E as f,Et as p,Fn as m,Ft as h,I as g,L as _,Ln as v,M as y,Mt as b,N as x,Nn as S,O as C,P as w,Pn as T,Q as E,Sn as D,T as O,Tn as k,Tt as A,Vt as j,X as M,an as N,c as P,d as F,dt as ee,et as te,f as ne,fn as re,ft as I,g as L,gt as ie,ht as ae,i as oe,in as se,jt as ce,kn as le,kt as ue,l as de,m as fe,mn as R,mt as pe,nt as me,on as he,p as ge,pn as _e,pt as z,r as ve,rn as ye,rt as be,sn as xe,tt as Se,u as B,ut as V,vn as Ce,vt as we,wn as Te,x as Ee,xn as et}from"./vendor-three-core-DqP5MPLf.js";import{g as tt,h as nt,i as rt,t as it}from"./vendor-astronomy-QRevoaDx.js";var H=0x9d5e22,U={speedExponent:0,simulationSpeed:1,planetScale:1,sunScale:1,capMoonOrbits:!0,capMagneticFields:!0,starBrightness:.6,starSaturation:.3,magnitudeLimit:6,showMilkyWay:!0,milkyWayBrightness:.45,showDeepSky:!1,enableProperMotion:!0,gamma:1,showOrbits:!0,showSunOrbits:!0,showPlanetOrbits:!0,showDwarfPlanetOrbits:!0,showMoonOrbits:!0,orbitTrailLength:.62,showAxes:!1,objectInfoMode:`window`,coordinateSystem:`Heliocentric`,referencePlane:`Ecliptic`,showZodiacs:!1,showConstellations:!1,showAsterisms:!1,showZodiacSigns:!1,showHabitableZone:!1,showMagneticFields:!1,showSunMagneticFieldBasic:!1,showSunMagneticField:!1,showPlanetColors:!1,showDwarfPlanetColors:!1,showSun:!0,showPlanets:!0,showLargestMoons:!0,showMajorMoons:!1,showSmallMoons:!1,showDwarfPlanets:!1,enableS2Terrain:!0,earthClouds:!0,earthCloudShadows:!0,earthLiveClouds:!1,earthSeasons:!0,earthNightLights:!0,earthAtmosphere:!0,earthBorders:!1,earthSubNations:!1,earthDistricts:!1,earthCapitalFlags:!1,earthCutaway:!1,eclipseShadowMode:`realistic`,showNomenclature:!1,showSmallBodies:!1,showEarthConstellations:!1,showExoplanets:!1,showSpacecraftFleets:!1,showSpacecraftTrails:!0,showExtragalactic:!0,showExtragalacticLabels:!1,showPlanetNine:!1,showHeliosphere:!1,showOortCloud:!1,showEarthDebris:!1,showCosmicWeb:!1,showRealGalaxies:!0,showGaiaQuasars:!0,enableProceduralGalaxies:!0,showCmbHorizon:!0,enableDr4SkyStreaming:!0,enableDr4LiveCone:!0,enableDr4Octree:!0,enableBinaryStarOrbits:!0,enableProceduralGalaxyStars:!0,showFPS:!1,showMissions:{voyager1:!1,voyager2:!1,pioneer10:!1,pioneer11:!1,galileo:!1,cassini:!1,newHorizons:!1,parkerSolarProbe:!1,juno:!1,rosetta:!1,ulysses:!1,teslaRoadster:!1,europaClipper:!1,juice:!1,psyche:!1,bepiColombo:!1,lucy:!1,osirisApex:!1,hera:!1,solarOrbiter:!1,apollo11:!1,dawn:!1,messenger:!1,hayabusa2:!1},date:new Date,stop:!1,music:{enabled:!1,volume:.5,playlist:[],currentTrackName:`---`,shuffle:!1},debug:!1},at={"67P":{a:3.46,e:.641,i:7.04,Omega:50.1,w:12.7,M:303.7},Ulysses:{a:3.37,e:.603,i:79.1,Omega:337.2,w:22.4,M:0},Arrokoth:{a:44.58,e:.042,i:2.45,Omega:293,w:323,M:0},Gaspra:{a:2.21,e:.173,i:4.11,Omega:252.99,w:129.88,M:173.1,epoch:2460200.5},Ida:{a:2.861,e:.0444,i:1.13,Omega:323.59,w:113.88,M:205.36,epoch:2460200.5},Steins:{a:2.363,e:.146,i:9.94,Omega:55.37,w:251.08,M:182.24,epoch:2458200.5},Lutetia:{a:2.436,e:.164,i:3.06,Omega:80.84,w:250.3,M:38.89,epoch:2460200.5},"Tesla Roadster":{a:1.3249,e:.25855,i:1.088,Omega:317.35,w:177.32,M:355,epoch:2458164.5},Psyche:{a:2.923,e:.134,i:3.096,Omega:150.03,w:228.05,M:192.4,epoch:2460600.5},Bennu:{a:1.1264,e:.2037,i:6.035,Omega:2.06,w:66.22,M:101.7,epoch:2458455.5},Apophis:{a:.9224,e:.1912,i:3.331,Omega:204.45,w:126.4,M:238.1,epoch:2460600.5},Ryugu:{a:1.1896,e:.1903,i:5.884,Omega:251.62,w:211.43,M:255.1,epoch:2458296.5},Didymos:{a:1.6442,e:.3838,i:3.408,Omega:73.19,w:319.32,M:310.2,epoch:2460600.5},Eurybates:{a:5.195,e:.089,i:8.05,Omega:43.55,w:27.14,M:155,epoch:2460600.5},Vesta:{a:2.3615,e:.0887,i:7.14,Omega:103.85,w:151.2,M:20.9,epoch:2455758.5},Ceres:{a:2.7675,e:.0758,i:10.59,Omega:80.33,w:72.59,M:95.99,epoch:2457087.5},SolarOrbiter:{a:.65,e:.56,i:24,Omega:132,w:80,M:40,epoch:2460600.5}},ot=[{id:`voyager1`,name:`Voyager 1`,launchYear:1977,agency:`NASA`,color:65535,summary:`Launched in 1977, Voyager 1 is the farthest human-made object from Earth. After visiting Jupiter and Saturn, it crossed the heliopause in 2012, becoming the first spacecraft to enter interstellar space.`,image:`assets/missions/voyager.jpg`,modelPath:`assets/models/voyager.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Voyager_1`,exit:{ra:17.2,dec:12.1},timeline:[{date:`1977-09-05T13:59:25Z`,label:`Launch`},{date:`1979-03-05`,label:`Jupiter Flyby`},{date:`1980-11-12`,label:`Saturn Flyby`},{date:`1990-02-14`,label:`Pale Blue Dot`},{date:`2012-08-25`,label:`Interstellar Space`}],waypoints:[{date:`1977-09-05T13:59:25Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`1979-03-05`,body:`Jupiter`,offset:{x:.0028,y:.001,z:0}},{date:`1980-11-12`,body:`Saturn`,offset:{x:.0012,y:5e-4,z:2e-4}},{date:`1990-02-14`,dist:40.11,label:`Pale Blue Dot`},{date:`2004-12-16`,dist:94,label:`Termination Shock`},{date:`2012-08-25`,dist:121,label:`Heliopause`},{date:`2024-01-01`,dist:162,label:`Current`},{date:`2050-01-01`,dist:255,label:`Future`}]},{id:`voyager2`,name:`Voyager 2`,launchYear:1977,agency:`NASA`,color:0xff00ff,summary:`Voyager 2 is the only spacecraft to have visited Uranus and Neptune. Launched shortly before Voyager 1, it completed the "Grand Tour" of the outer solar system and entered interstellar space in 2018.`,image:`assets/missions/voyager.jpg`,modelPath:`assets/models/voyager.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Voyager_2`,exit:{ra:20,dec:-60},timeline:[{date:`1977-08-20T15:32:33Z`,label:`Launch`},{date:`1979-07-09`,label:`Jupiter Flyby`},{date:`1981-08-25`,label:`Saturn Flyby`},{date:`1986-01-24`,label:`Uranus Flyby`},{date:`1989-08-25`,label:`Neptune Flyby`},{date:`2018-11-05`,label:`Interstellar Space`}],waypoints:[{date:`1977-08-20T15:32:33Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`1979-07-09`,body:`Jupiter`,offset:{x:.005,y:0,z:0}},{date:`1981-08-25`,body:`Saturn`,offset:{x:0,y:.0011,z:5e-4}},{date:`1986-01-24`,body:`Uranus`,offset:{x:.001,y:5e-4,z:0}},{date:`1989-08-25`,body:`Neptune`,offset:{x:5e-4,y:2e-4,z:0}},{date:`2007-08-30`,dist:84,label:`Termination Shock`},{date:`2018-11-05`,dist:119,label:`Heliopause`},{date:`2024-01-01`,dist:136,label:`Current`},{date:`2050-01-01`,dist:215,label:`Future`}]},{id:`pioneer10`,name:`Pioneer 10`,launchYear:1972,agency:`NASA`,color:0xffa500,summary:`Pioneer 10 was the first spacecraft to travel through the asteroid belt and visit Jupiter. It sent back the first close-up images of the giant planet and carried a famous golden plaque with a message for extraterrestrial life.`,image:`assets/missions/pioneer.jpg`,modelPath:`assets/models/pioneer_10.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Pioneer_10`,exit:{ra:5.2,dec:26},timeline:[{date:`1972-03-03T02:04:43Z`,label:`Launch`},{date:`1973-12-04`,label:`Jupiter Flyby`},{date:`1983-06-13`,label:`Neptune Orbit`},{date:`2003-01-23`,label:`End of Mission (Signal Lost)`}],waypoints:[{date:`1972-03-03T02:04:43Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`1973-12-04`,body:`Jupiter`,offset:{x:9e-4,y:0,z:0}},{date:`1976-01-01`,dist:9.5,label:`Saturn Orbit`},{date:`1983-06-13`,dist:30.1,label:`Neptune Orbit`},{date:`2003-01-23`,dist:80,label:`End of Comms`},{date:`2024-01-01`,dist:135,label:`Current`},{date:`2050-01-01`,dist:200,label:`Future`}]},{id:`pioneer11`,name:`Pioneer 11`,launchYear:1973,agency:`NASA`,color:65280,summary:`Pioneer 11 was the second mission to investigate Jupiter and the outer solar system and the first to explore Saturn and its main rings.`,image:`assets/missions/pioneer.jpg`,modelPath:`assets/models/pioneer_10.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Pioneer_11`,exit:{ra:18.8,dec:-8},timeline:[{date:`1973-04-06T02:25:45Z`,label:`Launch`},{date:`1974-12-02`,label:`Jupiter Flyby`},{date:`1979-09-01`,label:`Saturn Flyby`},{date:`1995-11-24`,label:`End of Mission (Signal Lost)`}],waypoints:[{date:`1973-04-06T02:25:45Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`1974-12-02`,body:`Jupiter`,offset:{x:28e-5,y:4e-4,z:0}},{date:`1979-09-01`,body:`Saturn`,offset:{x:14e-5,y:1e-4,z:1e-4}},{date:`1995-11-24`,dist:44,label:`End of Comms`},{date:`2024-01-01`,dist:113,label:`Current`},{date:`2050-01-01`,dist:175,label:`Future`}]},{id:`galileo`,name:`Galileo`,launchYear:1989,agency:`NASA`,color:0xffd700,summary:`Galileo was an unmanned spacecraft that studied the planet Jupiter and its moons, as well as several other Solar System bodies. It was the first spacecraft to orbit an outer planet.`,image:`assets/missions/galileo.jpg`,modelPath:`assets/models/Galileo.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Galileo_(spacecraft)`,timeline:[{date:`1989-10-19T01:29:34Z`,label:`Launch`},{date:`1990-02-10`,label:`Venus Flyby`},{date:`1990-12-08`,label:`Earth Flyby 1`},{date:`1991-10-29`,label:`Gaspra Flyby`},{date:`1992-12-08`,label:`Earth Flyby 2`},{date:`1993-08-28`,label:`Ida Flyby`},{date:`1995-12-07`,label:`Jupiter Arrival`},{date:`2003-09-21`,label:`Impact into Jupiter`}],waypoints:[{date:`1989-10-19T01:29:34Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`1990-02-10`,body:`Venus`,offset:{x:11e-5,y:0,z:0}},{date:`1990-12-08`,body:`Earth`,offset:{x:5e-5,y:0,z:0}},{date:`1991-10-29`,customBody:`Gaspra`,label:`Gaspra`},{date:`1992-12-08`,body:`Earth`,offset:{x:45e-6,y:0,z:1e-5}},{date:`1993-08-28`,customBody:`Ida`,label:`Ida`},{date:`1995-12-07`,body:`Jupiter`,offset:{x:.003,y:0,z:0}},{date:`2003-09-21`,body:`Jupiter`,label:`Impact`}]},{id:`cassini`,name:`Cassini`,launchYear:1997,agency:`NASA/ESA/ASI`,color:35071,summary:`Cassini-Huygens was a collaboration between NASA, ESA, and ASI to send a probe to study the planet Saturn and its system, including its rings and natural satellites.`,image:`assets/missions/cassini.jpg`,modelPath:`assets/models/cassini.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Cassini%E2%80%93Huygens`,timeline:[{date:`1997-10-15T09:27:12Z`,label:`Launch`},{date:`1998-04-26`,label:`Venus Flyby 1`},{date:`1999-06-24`,label:`Venus Flyby 2`},{date:`1999-08-18`,label:`Earth Flyby`},{date:`2000-12-30`,label:`Jupiter Flyby`},{date:`2004-07-01`,label:`Saturn Arrival`},{date:`2017-09-15`,label:`Grand Finale`}],waypoints:[{date:`1997-10-15T09:27:12Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`1998-04-26`,body:`Venus`,offset:{x:42e-6,y:1e-5,z:0}},{date:`1999-06-24`,body:`Venus`,offset:{x:44e-6,y:1e-5,z:0}},{date:`1999-08-18`,body:`Earth`,offset:{x:5e-5,y:1e-5,z:0}},{date:`2000-12-30`,body:`Jupiter`,offset:{x:.065,y:.01,z:0}},{date:`2004-07-01`,body:`Saturn`,offset:{x:5e-4,y:0,z:0}},{date:`2017-09-15`,body:`Saturn`,label:`Grand Finale`}]},{id:`newHorizons`,name:`New Horizons`,launchYear:2006,agency:`NASA`,color:0xffffff,summary:`New Horizons performed the first flyby of Pluto in 2015 and the first flyby of a Kuiper Belt object (Arrokoth) in 2019.`,image:`assets/missions/new_horizons.jpg`,wikiUrl:`https://en.wikipedia.org/wiki/New_Horizons`,exit:{ra:19.9,dec:-20},timeline:[{date:`2006-01-19T19:51:19Z`,label:`Launch`},{date:`2007-02-28`,label:`Jupiter Flyby`},{date:`2015-07-14`,label:`Pluto Flyby`},{date:`2019-01-01`,label:`Arrokoth Flyby`}],waypoints:[{date:`2006-01-19T19:51:19Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`2007-02-28`,body:`Jupiter`,offset:{x:.002,y:0,z:0}},{date:`2015-07-14`,body:`Pluto`,offset:{x:1e-4,y:0,z:0}},{date:`2019-01-01`,customBody:`Arrokoth`},{date:`2024-01-01`,dist:58,label:`Current`},{date:`2050-01-01`,dist:140,label:`Future`}]},{id:`parkerSolarProbe`,name:`Parker Solar Probe`,launchYear:2018,agency:`NASA`,color:0xff4500,summary:`Parker Solar Probe is a NASA robotic spacecraft launched in 2018, with the mission of making observations of the outer corona of the Sun.`,image:`assets/missions/parker.jpg`,modelPath:`assets/models/parker_solar_probe.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Parker_Solar_Probe`,timeline:[{date:`2018-08-12T08:16:24Z`,label:`Launch`},{date:`2018-10-03`,label:`Venus Flyby 1`},{date:`2018-11-06`,label:`First Perihelion`},{date:`2024-12-24`,label:`Closest Approach`}],waypoints:[{date:`2018-08-12T08:16:24Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`2018-10-03`,body:`Venus`},{date:`2018-11-06`,label:`Perihelion 1`,pos:new T(.16,0,0)},{date:`2019-12-26`,body:`Venus`},{date:`2020-07-11`,body:`Venus`},{date:`2021-02-20`,body:`Venus`},{date:`2021-10-16`,body:`Venus`},{date:`2023-08-21`,body:`Venus`},{date:`2024-11-06`,body:`Venus`},{date:`2024-12-24`,label:`Closest`,pos:new T(.04,0,0)}]},{id:`juno`,name:`Juno`,launchYear:2011,agency:`NASA`,color:0xff69b4,summary:`Juno is a NASA space probe orbiting the planet Jupiter. It was built by Lockheed Martin and is operated by NASA's Jet Propulsion Laboratory.`,image:`assets/missions/juno.jpg`,wikiUrl:`https://en.wikipedia.org/wiki/Juno_(spacecraft)`,timeline:[{date:`2011-08-05T17:19:13Z`,label:`Launch`},{date:`2013-10-09`,label:`Earth Flyby`},{date:`2016-07-04`,label:`Jupiter Arrival`},{date:`2021-06-07`,label:`Ganymede Flyby`},{date:`2022-09-29`,label:`Europa Flyby`}],waypoints:[{date:`2011-08-05T17:19:13Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`2013-10-09`,body:`Earth`,offset:{x:46e-6,y:0,z:1e-5}},{date:`2016-07-04`,body:`Jupiter`},{date:`2021-06-07`,body:`Jupiter`,label:`Ganymede Flyby`},{date:`2022-09-29`,body:`Jupiter`,label:`Europa Flyby`},{date:`2023-12-30`,body:`Jupiter`,label:`Io Flyby`},{date:`2024-01-01`,body:`Jupiter`}]},{id:`rosetta`,name:`Rosetta`,launchYear:2004,agency:`ESA`,color:9055202,summary:`Rosetta was a space probe built by the European Space Agency which performed a detailed study of comet 67P/Churyumov–Gerasimenko.`,image:`assets/missions/rosetta.jpg`,modelPath:`assets/models/ibex.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Rosetta_(spacecraft)`,timeline:[{date:`2004-03-02T09:27:00Z`,label:`Launch`},{date:`2005-03-04`,label:`Earth Flyby 1`},{date:`2007-02-25`,label:`Mars Flyby`},{date:`2007-11-13`,label:`Earth Flyby 2`},{date:`2008-09-05`,label:`Steins Flyby`},{date:`2009-11-13`,label:`Earth Flyby 3`},{date:`2010-07-10`,label:`Lutetia Flyby`},{date:`2014-08-06`,label:`Comet Arrival`},{date:`2016-09-30`,label:`End of Mission`}],waypoints:[{date:`2004-03-02T09:27:00Z`,body:`Earth`,lat:5.2,lon:-52.7},{date:`2005-03-04`,body:`Earth`,offset:{x:55e-6,y:0,z:0}},{date:`2007-02-25`,body:`Mars`,offset:{x:25e-6,y:0,z:0}},{date:`2007-11-13`,body:`Earth`,offset:{x:78e-6,y:0,z:0}},{date:`2008-09-05`,customBody:`Steins`},{date:`2009-11-13`,body:`Earth`,offset:{x:59e-6,y:0,z:0}},{date:`2010-07-10`,customBody:`Lutetia`},{date:`2014-08-06`,customBody:`67P`},{date:`2016-09-30`,customBody:`67P`}]},{id:`ulysses`,name:`Ulysses`,launchYear:1990,agency:`NASA/ESA`,color:0xffff00,summary:`Ulysses was a robotic space probe designed to study the Sun at all latitudes. It used a gravity assist from Jupiter to leave the ecliptic plane.`,image:`assets/missions/ulysses.jpg`,modelPath:`assets/models/Ulysses.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Ulysses_(spacecraft)`,timeline:[{date:`1990-10-06T19:05:00Z`,label:`Launch`},{date:`1992-02-08`,label:`Jupiter Flyby`},{date:`1994-06-26`,label:`South Pole Pass 1`},{date:`1995-06-19`,label:`North Pole Pass 1`},{date:`2009-06-30`,label:`End of Mission`}],waypoints:[{date:`1990-10-06T19:05:00Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`1992-02-08`,body:`Jupiter`,offset:{x:.0025,y:.001,z:.001}},{date:`1994-06-26`,customBody:`Ulysses`},{date:`1995-06-19`,customBody:`Ulysses`},{date:`2000-09-08`,customBody:`Ulysses`},{date:`2001-08-31`,customBody:`Ulysses`},{date:`2007-02-07`,customBody:`Ulysses`},{date:`2008-01-14`,customBody:`Ulysses`},{date:`2009-06-30`,customBody:`Ulysses`}]},{id:`teslaRoadster`,name:`Tesla Roadster`,launchYear:2018,agency:`SpaceX`,color:0xe31937,summary:`Elon Musk's personal Tesla Roadster, served as the dummy payload for the February 2018 Falcon Heavy test flight and is now an artificial satellite of the Sun. 'Starman', a mannequin dressed in a spacesuit, occupies the driver's seat.`,image:`assets/missions/tesla_roadster.jpg`,modelPath:`assets/models/tesla_roadster.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Elon_Musk%27s_Tesla_Roadster`,timeline:[{date:`2018-02-06T20:45:00Z`,label:`Launch`},{date:`2018-02-08`,label:`Moon Flyby`},{date:`2020-10-07`,label:`Mars Flyby`},{date:`2035-04-22`,label:`Mars Flyby`},{date:`2047-01-11`,label:`Earth Flyby`},{date:`2050-03-19`,label:`Earth Flyby`},{date:`2052-09-05`,label:`Mars Flyby`},{date:`2067-04-15`,label:`Mars Flyby`},{date:`2084-09-17`,label:`Mars Flyby`},{date:`2085-01-01`,label:`Earth Flyby`},{date:`2088-03-09`,label:`Earth Flyby`}],waypoints:[{date:`2018-02-06T20:45:00Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`2018-02-08`,body:`Moon`,offset:{x:9e-4,y:1e-4,z:0}},{date:`2020-10-07`,body:`Mars`,offset:{x:.05,y:0,z:0}},{date:`2024-01-01`,dist:1.5,label:`Current`}]},{id:`europaClipper`,name:`Europa Clipper`,launchYear:2024,agency:`NASA`,color:3725823,summary:`Launched in October 2024 on a Falcon Heavy, NASA’s largest planetary science spacecraft will arrive at Jupiter in April 2030 to conduct nearly 50 close flybys of the icy ocean moon Europa.`,image:`assets/missions/galileo.jpg`,modelPath:`assets/models/juno.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Europa_Clipper`,timeline:[{date:`2024-10-14T16:06:00Z`,label:`Launch`},{date:`2025-03-01`,label:`Mars Gravity Assist`},{date:`2026-12-03`,label:`Earth Gravity Assist`},{date:`2030-04-11`,label:`Jupiter Orbit Insertion`},{date:`2034-06-01`,label:`Europa Flyby Campaign`}],waypoints:[{date:`2024-10-14T16:06:00Z`,body:`Earth`,lat:28.5,lon:-80.6},{date:`2025-03-01`,body:`Mars`,offset:{x:5e-4,y:2e-4,z:0}},{date:`2026-12-03`,body:`Earth`,offset:{x:3e-4,y:1e-4,z:0}},{date:`2030-04-11`,body:`Jupiter`,offset:{x:.0045,y:5e-4,z:0}},{date:`2034-06-01`,body:`Jupiter`,offset:{x:.0045,y:0,z:.002}}]},{id:`juice`,name:`ESA JUICE`,launchYear:2023,agency:`ESA`,color:5679359,summary:`ESA’s Jupiter Icy Moons Explorer (JUICE) is en route to Jupiter via Venus and Earth flybys to study Ganymede, Callisto, and Europa—and become the first spacecraft to orbit a moon other than Earth’s.`,image:`assets/missions/rosetta.jpg`,modelPath:`assets/models/juno.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Jupiter_Icy_Moons_Explorer`,timeline:[{date:`2023-04-14T12:14:00Z`,label:`Launch`},{date:`2024-08-20`,label:`Lunar-Earth Flyby`},{date:`2025-08-31`,label:`Venus Flyby`},{date:`2026-09-29`,label:`Earth Flyby 2`},{date:`2029-01-18`,label:`Earth Flyby 3`},{date:`2031-07-21`,label:`Jupiter Arrival`},{date:`2034-12-01`,label:`Ganymede Orbit`}],waypoints:[{date:`2023-04-14T12:14:00Z`,body:`Earth`,lat:5.2,lon:-52.8},{date:`2024-08-20`,body:`Earth`,offset:{x:3e-4,y:1e-4,z:0}},{date:`2025-08-31`,body:`Venus`,offset:{x:4e-4,y:1e-4,z:0}},{date:`2026-09-29`,body:`Earth`,offset:{x:4e-4,y:0,z:2e-4}},{date:`2029-01-18`,body:`Earth`,offset:{x:3e-4,y:1e-4,z:0}},{date:`2031-07-21`,body:`Jupiter`,offset:{x:.0072,y:6e-4,z:0}},{date:`2035-09-01`,body:`Jupiter`,offset:{x:.0072,y:0,z:.001}}]},{id:`psyche`,name:`Psyche`,launchYear:2023,agency:`NASA`,color:0xffb347,summary:`NASA’s Psyche mission is traveling via solar-electric propulsion to the metal-rich asteroid 16 Psyche—believed to be the exposed nickel-iron core of a protoplanet.`,image:`assets/missions/new_horizons.jpg`,modelPath:`assets/models/dawn.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Psyche_(spacecraft)`,timeline:[{date:`2023-10-13T14:19:00Z`,label:`Launch`},{date:`2026-05-23`,label:`Mars Gravity Assist`},{date:`2029-08-15`,label:`16 Psyche Arrival`},{date:`2031-11-01`,label:`Prime Science Phase`}],waypoints:[{date:`2023-10-13T14:19:00Z`,body:`Earth`,lat:28.5,lon:-80.6},{date:`2026-05-23`,body:`Mars`,offset:{x:4e-4,y:1e-4,z:0}},{date:`2029-08-15`,customBody:`Psyche`},{date:`2031-11-01`,customBody:`Psyche`}]},{id:`bepiColombo`,name:`BepiColombo`,launchYear:2018,agency:`ESA/JAXA`,color:0xd8d8e8,summary:`Joint ESA/JAXA dual-orbiter mission to Mercury executing nine planetary flybys before entering Mercury orbit in late 2026.`,image:`assets/missions/parker.jpg`,modelPath:`assets/models/messenger.glb`,wikiUrl:`https://en.wikipedia.org/wiki/BepiColombo`,timeline:[{date:`2018-10-20T01:45:00Z`,label:`Launch`},{date:`2020-04-10`,label:`Earth Flyby`},{date:`2020-10-15`,label:`Venus Flyby 1`},{date:`2021-08-10`,label:`Venus Flyby 2`},{date:`2021-10-01`,label:`Mercury Flyby 1`},{date:`2025-01-08`,label:`Mercury Flyby 6`},{date:`2026-11-25`,label:`Mercury Orbit Insertion`}],waypoints:[{date:`2018-10-20T01:45:00Z`,body:`Earth`,lat:5.2,lon:-52.8},{date:`2020-04-10`,body:`Earth`,offset:{x:2e-4,y:1e-4,z:0}},{date:`2020-10-15`,body:`Venus`,offset:{x:3e-4,y:0,z:0}},{date:`2021-08-10`,body:`Venus`,offset:{x:2e-4,y:1e-4,z:0}},{date:`2021-10-01`,body:`Mercury`,offset:{x:2e-4,y:0,z:0}},{date:`2025-01-08`,body:`Mercury`,offset:{x:2e-4,y:1e-4,z:0}},{date:`2026-11-25`,body:`Mercury`,offset:{x:15e-5,y:0,z:0}},{date:`2029-05-01`,body:`Mercury`,offset:{x:15e-5,y:1e-4,z:0}}]},{id:`lucy`,name:`Lucy`,launchYear:2021,agency:`NASA`,color:0xffd166,summary:`First spacecraft ever sent to explore the Jupiter Trojan asteroids—primordial fossils of the early Solar System orbiting at Jupiter’s L4 and L5 Lagrange points.`,image:`assets/missions/juno.jpg`,modelPath:`assets/models/juno.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Lucy_(spacecraft)`,timeline:[{date:`2021-10-16T09:34:00Z`,label:`Launch`},{date:`2022-10-16`,label:`Earth Gravity Assist 1`},{date:`2024-12-13`,label:`Earth Gravity Assist 2`},{date:`2027-08-12`,label:`Eurybates (L4 Trojan)`},{date:`2033-03-02`,label:`Patroclus-Menoetius (L5)`}],waypoints:[{date:`2021-10-16T09:34:00Z`,body:`Earth`,lat:28.5,lon:-80.6},{date:`2022-10-16`,body:`Earth`,offset:{x:2e-4,y:1e-4,z:0}},{date:`2024-12-13`,body:`Earth`,offset:{x:2e-4,y:0,z:1e-4}},{date:`2027-08-12`,customBody:`Eurybates`},{date:`2030-12-26`,body:`Earth`,offset:{x:3e-4,y:0,z:0}},{date:`2033-03-02`,body:`Jupiter`,offset:{x:-2.4,y:.2,z:-2.2}}]},{id:`osirisApex`,name:`OSIRIS-REx / APEX`,launchYear:2016,agency:`NASA`,color:5036456,summary:`Collected pristine regolith samples from asteroid 101955 Bennu, delivered them to Utah in 2023, and continued as OSIRIS-APEX to rendezvous with asteroid 99942 Apophis right after its 2029 Earth close pass.`,image:`assets/missions/rosetta.jpg`,modelPath:`assets/models/osiris_rex.glb`,wikiUrl:`https://en.wikipedia.org/wiki/OSIRIS-REx`,timeline:[{date:`2016-09-08T23:05:00Z`,label:`Launch`},{date:`2018-12-03`,label:`Bennu Arrival`},{date:`2020-10-20`,label:`TAG Sample Collection`},{date:`2023-09-24`,label:`Earth Sample Return`},{date:`2029-04-21`,label:`Apophis Rendezvous`}],waypoints:[{date:`2016-09-08T23:05:00Z`,body:`Earth`,lat:28.5,lon:-80.6},{date:`2018-12-03`,customBody:`Bennu`},{date:`2021-05-10`,customBody:`Bennu`},{date:`2023-09-24`,body:`Earth`,offset:{x:2e-4,y:0,z:0}},{date:`2029-04-21`,customBody:`Apophis`},{date:`2030-10-01`,customBody:`Apophis`}]},{id:`hera`,name:`ESA Hera (DART Follow-Up)`,launchYear:2024,agency:`ESA`,color:0xff7b72,summary:`ESA’s planetary defense detective mission, arriving at binary asteroid 65803 Didymos & Dimorphos in late 2026 to inspect the crater carved by NASA’s DART impactor.`,image:`assets/missions/rosetta.jpg`,modelPath:`assets/models/osiris_rex.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Hera_(space_mission)`,timeline:[{date:`2024-10-07T14:52:00Z`,label:`Launch`},{date:`2025-03-12`,label:`Mars & Deimos Flyby`},{date:`2026-12-28`,label:`Didymos / Dimorphos Arrival`}],waypoints:[{date:`2024-10-07T14:52:00Z`,body:`Earth`,lat:28.5,lon:-80.6},{date:`2025-03-12`,body:`Mars`,offset:{x:3e-4,y:1e-4,z:0}},{date:`2026-12-28`,customBody:`Didymos`},{date:`2028-06-01`,customBody:`Didymos`}]},{id:`solarOrbiter`,name:`Solar Orbiter`,launchYear:2020,agency:`ESA/NASA`,color:0xffaa22,summary:`ESA/NASA Sun-observing spacecraft using repeated Venus gravity assists to climb out of the ecliptic plane and capture the first-ever close-up images of the Sun’s poles.`,image:`assets/missions/parker.jpg`,modelPath:`assets/models/parker_solar_probe.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Solar_Orbiter`,timeline:[{date:`2020-02-10T04:03:00Z`,label:`Launch`},{date:`2020-12-27`,label:`Venus Flyby 1`},{date:`2025-02-18`,label:`High-Inclination Phase`},{date:`2029-07-01`,label:`33° Solar Polar Views`}],waypoints:[{date:`2020-02-10T04:03:00Z`,body:`Earth`,lat:28.5,lon:-80.6},{date:`2020-12-27`,body:`Venus`,offset:{x:3e-4,y:1e-4,z:0}},{date:`2022-03-26`,customBody:`SolarOrbiter`},{date:`2025-02-18`,body:`Venus`,offset:{x:2e-4,y:2e-4,z:0}},{date:`2029-07-01`,customBody:`SolarOrbiter`}]},{id:`apollo11`,name:`Apollo 11`,launchYear:1969,agency:`NASA`,color:0xf4f8ff,summary:`Humanity’s first crewed Moon landing (Neil Armstrong, Buzz Aldrin, Michael Collins). Launched July 16, 1969 from Kennedy Space Center, landed at Tranquility Base on July 20, and splashed down July 24.`,image:`assets/missions/voyager.jpg`,modelPath:`assets/models/apollo_lm.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Apollo_11`,timeline:[{date:`1969-07-16T13:32:00Z`,label:`Saturn V Launch`},{date:`1969-07-19T17:21:00Z`,label:`Lunar Orbit Insertion`},{date:`1969-07-20T20:17:40Z`,label:`Eagle Touchdown`},{date:`1969-07-21T17:54:00Z`,label:`Lunar Liftoff`},{date:`1969-07-24T16:50:35Z`,label:`Pacific Splashdown`}],waypoints:[{date:`1969-07-16T13:32:00Z`,body:`Earth`,lat:28.6,lon:-80.6},{date:`1969-07-18T00:00:00Z`,body:`Earth`,offset:{x:.0012,y:2e-4,z:6e-4}},{date:`1969-07-19T17:21:00Z`,body:`Moon`,offset:{x:3e-5,y:1e-5,z:0}},{date:`1969-07-20T20:17:40Z`,body:`Moon`,offset:{x:12e-6,y:0,z:6e-6}},{date:`1969-07-21T17:54:00Z`,body:`Moon`,offset:{x:2e-5,y:1e-5,z:0}},{date:`1969-07-24T16:50:35Z`,body:`Earth`,lat:13.3,lon:-169.1}]},{id:`dawn`,name:`Dawn (Vesta & Ceres)`,launchYear:2007,agency:`NASA`,color:8118527,summary:`First spacecraft to orbit two extraterrestrial bodies—mapping giant asteroid Vesta (2011–2012) and dwarf planet Ceres (2015–2018) with ion thrusters.`,image:`assets/missions/new_horizons.jpg`,modelPath:`assets/models/dawn.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Dawn_(spacecraft)`,timeline:[{date:`2007-09-27T11:34:00Z`,label:`Launch`},{date:`2009-02-17`,label:`Mars Gravity Assist`},{date:`2011-07-16`,label:`Vesta Orbit`},{date:`2015-03-06`,label:`Ceres Orbit`},{date:`2018-11-01`,label:`End of Mission`}],waypoints:[{date:`2007-09-27T11:34:00Z`,body:`Earth`,lat:28.5,lon:-80.6},{date:`2009-02-17`,body:`Mars`,offset:{x:2e-4,y:1e-4,z:0}},{date:`2011-07-16`,customBody:`Vesta`},{date:`2012-09-05`,customBody:`Vesta`},{date:`2015-03-06`,customBody:`Ceres`},{date:`2018-11-01`,customBody:`Ceres`}]},{id:`messenger`,name:`MESSENGER`,launchYear:2004,agency:`NASA`,color:0xb8c8e8,summary:`First spacecraft to orbit Mercury (2011–2015), mapping 100% of the innermost planet and discovering water ice in permanently shadowed polar craters.`,image:`assets/missions/parker.jpg`,modelPath:`assets/models/messenger.glb`,wikiUrl:`https://en.wikipedia.org/wiki/MESSENGER`,timeline:[{date:`2004-08-03T06:15:00Z`,label:`Launch`},{date:`2006-10-24`,label:`Venus Flyby 1`},{date:`2008-01-14`,label:`Mercury Flyby 1`},{date:`2011-03-18`,label:`Mercury Orbit Insertion`},{date:`2015-04-30`,label:`Mercury Impact`}],waypoints:[{date:`2004-08-03T06:15:00Z`,body:`Earth`,lat:28.5,lon:-80.6},{date:`2005-08-02`,body:`Earth`,offset:{x:2e-4,y:0,z:0}},{date:`2006-10-24`,body:`Venus`,offset:{x:2e-4,y:0,z:0}},{date:`2008-01-14`,body:`Mercury`,offset:{x:15e-5,y:0,z:0}},{date:`2011-03-18`,body:`Mercury`,offset:{x:12e-5,y:5e-5,z:0}},{date:`2015-04-30`,body:`Mercury`,offset:{x:2e-5,y:0,z:0}}]},{id:`hayabusa2`,name:`Hayabusa2`,launchYear:2014,agency:`JAXA`,color:0xa2f5ff,summary:`JAXA sample-return mission that explored diamond-shaped asteroid 162173 Ryugu, deployed MINERVA/MASCOT landers, created an artificial crater, and returned samples to Australia in 2020.`,image:`assets/missions/rosetta.jpg`,modelPath:`assets/models/osiris_rex.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Hayabusa2`,timeline:[{date:`2014-12-03T04:22:00Z`,label:`Launch`},{date:`2018-06-27`,label:`Ryugu Arrival`},{date:`2019-04-05`,label:`Artificial Crater Impact`},{date:`2020-12-05`,label:`Earth Sample Return`}],waypoints:[{date:`2014-12-03T04:22:00Z`,body:`Earth`,lat:30.4,lon:130.97},{date:`2018-06-27`,customBody:`Ryugu`},{date:`2019-11-13`,customBody:`Ryugu`},{date:`2020-12-05`,body:`Earth`,lat:-30.9,lon:136.5}]}],W={log:(...e)=>{U.debug&&console.log(...e)},warn:(...e)=>{U.debug&&console.warn(...e)},error:(...e)=>{console.error(...e)},info:(...e)=>{U.debug&&console.info(...e)}},st=null,ct=null,lt=!1,ut=!0,dt=1.05/500;function ft(e){st=e}function pt(){return st?st.getPreset():U.planetScale<=dt?`Realistic`:`Artistic`}function mt(e){_t(),st&&(st.setScalePreset(e),Q(e===`Realistic`?`Scale: Realistic (1:1)`:`Scale: Artistic (500×)`))}function ht(e){return!ut||!st||U.planetScale<=dt?!1:!lt&&(ct={planetScale:U.planetScale,sunScale:U.sunScale,preset:st.getPreset()},lt=!0,st.setScalePreset(`Realistic`),Q(e?`1:1 Real Scale (${e})`:`1:1 Real Scale (Auto)`),window.dispatchEvent(new CustomEvent(`whiterabbit:autoscale-changed`,{detail:{active:!0}})),!0)}function gt(e=!1){if(!lt||!ct||!st)return!1;let t=ct;return ct=null,lt=!1,t.preset===`Artistic`||t.preset===`Realistic`?st.setScalePreset(t.preset):st.setCustomScale?st.setCustomScale(t.planetScale,t.sunScale,t.preset):st.setScalePreset(`Artistic`),e||Q(`Restored ${t.preset} Scale`),window.dispatchEvent(new CustomEvent(`whiterabbit:autoscale-changed`,{detail:{active:!1}})),!0}function _t(){lt&&(lt=!1,ct=null,window.dispatchEvent(new CustomEvent(`whiterabbit:autoscale-changed`,{detail:{active:!1}})))}function vt(e){e?e.type===`probe`||e.data?.requiresRealScale?ht(e.data?.name||`Spacecraft`):lt&&gt(!0):lt&&gt(!1)}var yt=!1;function bt(){yt||typeof window>`u`||(yt=!0,window.addEventListener(wx,()=>{vt($())}))}var xt=new class{queue;textureLoader;ktx2Loader;maxConcurrent;activeRequests;priorityBodies;registry;manifest;manifestLoading;ktx2Cache;constructor(){this.queue=[],this.textureLoader=new k,this.ktx2Loader=new r,this.ktx2Loader.setTranscoderPath(`/basis/`),this.ktx2Loader.setWorkerLimit(Math.min(typeof navigator<`u`&&navigator.hardwareConcurrency||4,6)),this.maxConcurrent=6,this.activeRequests=0,this.priorityBodies=[`Sun`,`Jupiter`,`Saturn`,`Neptune`,`Earth`],this.registry={},this.manifest=null,this.manifestLoading=!1,this.ktx2Cache=new Map,this.loadManifest()}setupKTX2(e){this.ktx2Loader.detectSupport(e),W.log(`TextureManager: KTX2Loader initialized with renderer support`)}async loadManifest(){if(!this.manifestLoading){this.manifestLoading=!0;try{let e=await fetch(`assets/textures.json`);if(!e.ok)throw Error(`Manifest not found`);let t=await e.json();this.manifest=new Set(t),W.log(`TextureManager: Loaded manifest with ${this.manifest.size} files`)}catch(e){W.warn(`TextureManager: Failed to load texture manifest, falling back to trial-and-error`,e),this.manifest=null}finally{this.manifestLoading=!1,this.processQueue()}}}loadTexture(e,t,n,r=!1,i=null,a=`map`,o){if(e.toLowerCase().endsWith(`.ktx2`)){this.loadKTX2Direct(e,t,a,o);return}let s=100,c=this.priorityBodies.indexOf(n);c===-1?r&&i===`largest`&&(s=10):s=c,this.registry[n]={originalPath:e,material:t,priority:s,mapType:a,onLoad:o},this.addToQueue(e,t,0,s,a,o),r&&i!==`largest`||this.addToQueue(e,t,1,s,a,o),this.processQueue()}loadKTX2Direct(e,t,n,r){if(this.ktx2Cache.has(e)){let i=this.ktx2Cache.get(e);this.assignTextureToMaterial(i,t,n),W.log(`TextureManager: [CACHE HIT] Reusing KTX2 ${e}`),r&&r()}else W.log(`TextureManager: [START] Loading KTX2 Direct: ${e}`),this.ktx2Loader.load(e,i=>{W.log(`TextureManager: [SUCCESS] Loaded KTX2 ${e} (${i.image.width}x${i.image.height})`),i.wrapS=he,i.wrapT=fe,i.minFilter=me,i.magFilter=me,this.ktx2Cache.set(e,i),this.assignTextureToMaterial(i,t,n),t.needsUpdate=!0,r&&r()},void 0,t=>{W.error(`TextureManager: Failed to load KTX2 ${e}`,t),console.error(`TextureManager: Failed to load KTX2 ${e}`,t)})}assignTextureToMaterial(e,t,n){`uniforms`in t&&t.uniforms[n]?t.uniforms[n].value=e:t[n]=e,t.needsUpdate=!0}loadHighRes(e){let t=this.registry[e];t&&(this.addToQueue(t.originalPath,t.material,2,t.priority,t.mapType,t.onLoad),this.processQueue())}addToQueue(e,t,n,r,i=`map`,a){this.queue.push({originalPath:e,material:t,stage:n,priority:r,mapType:i,onLoad:a}),this.queue.sort((e,t)=>e.stage===2&&t.stage!==2?-1:t.stage===2&&e.stage!==2?1:e.stage===t.stage?e.priority-t.priority:e.stage-t.stage)}processQueue(){if(this.manifestLoading||this.activeRequests>=this.maxConcurrent||this.queue.length===0)return;let e=this.queue.shift();if(!e)return;this.activeRequests++;let t=[];e.stage===0?(t.push(this.getPathForStage(e.originalPath,`lowres`,`webp`)),t.push(this.getPathForStage(e.originalPath,`lowres`))):e.stage===1?(t.push(this.getPathForStage(e.originalPath,`midres`,`webp`)),t.push(this.getPathForStage(e.originalPath,`midres`))):e.stage===2?(t.push(this.getPathForStage(e.originalPath,`highres`,`webp`)),t.push(this.getPathForStage(e.originalPath,`highres`))):t.push(e.originalPath),this.tryLoadTexture(t,e),this.processQueue()}tryLoadTexture(e,t){let n=e;if(this.manifest){let t=this.manifest;(n=e.filter(e=>{let n=e.startsWith(`/`)?e.slice(1):e;return t.has(n)})).length===0&&e.length}if(n.length===0){this.activeRequests--,this.processQueue();return}let r=n.shift();r&&this.textureLoader.load(r,e=>{if(W.log(`TextureManager: Loaded ${r} successfully`),!t.material.userData.currentStage||t.stage>=t.material.userData.currentStage){e.wrapS=he,e.wrapT=fe;let n=t.material,i=n[t.mapType];i instanceof Te&&i!==e&&i.dispose(),n[t.mapType]=e;let a=t.material;a.color?.setHex&&a.color.setHex(0xffffff),t.material.needsUpdate=!0,t.material.userData.currentStage=t.stage,W.log(`TextureManager: Applied ${r} to material`),t.onLoad&&t.onLoad()}else e.dispose(),W.log(`TextureManager: Skipped applying ${r} (current stage ${t.material.userData.currentStage} >= ${t.stage})`);this.activeRequests--,this.processQueue()},void 0,e=>{W.warn(`TextureManager: Failed to load ${r}`,e),this.tryLoadTexture(n,t)})}getPathForStage(e,t,n=null){let r=e.lastIndexOf(`/`);if(r===-1)return e;let i=e.substring(0,r),a=e.substring(r+1);if(n){let e=a.lastIndexOf(`.`);e!==-1&&(a=`${a.substring(0,e)}.${n}`)}return`${i}/${t}/${a}`}},St=28,Ct={earth:`earth`,moon:`moon`,mars:`mars`,mercury:`mercury`,venus:`venus`,ceres:`ceres`,vesta:`vesta`,phobos:`phobos`,io:`io`,europa:`europa`,ganymede:`ganymede`,callisto:`callisto`,mimas:`mimas`,enceladus:`enceladus`,tethys:`tethys`,dione:`dione`,rhea:`rhea`,iapetus:`iapetus`,pluto:`pluto`,charon:`charon`};function wt(e,t,n=new T){let r=e*Math.PI/180,i=t*Math.PI/180,a=Math.cos(r);return n.set(a*Math.cos(i),Math.sin(r),-a*Math.sin(i))}var Tt=null,Et=null,en=new Map;function tn(e){return!!Ct[e.trim().toLowerCase()]}function nn(e){let t=Ct[e.trim().toLowerCase()];if(!t)return!1;let n=en.get(t);return n===void 0?U.showNomenclature:n}function rn(e,t){let n=Ct[e.trim().toLowerCase()];n&&(en.set(n,t),typeof window<`u`&&window.dispatchEvent(new CustomEvent(`whiterabbit:display-sync`)))}function an(){en.clear(),typeof window<`u`&&window.dispatchEvent(new CustomEvent(`whiterabbit:display-sync`))}function on(){let e=new Set,t=new Set(Object.values(Ct));for(let n of t){let t=en.get(n);(t===void 0?U.showNomenclature:t)&&e.add(n)}return Array.from(e).sort()}var sn={moon:[{n:`Tycho`,t:`Crater`,lat:-43.31,lon:-11.36,d:85.3},{n:`Copernicus`,t:`Crater`,lat:9.62,lon:-20.08,d:93},{n:`Shackleton`,t:`Crater`,lat:-89.67,lon:129.78,d:20.9},{n:`Aristarchus`,t:`Crater`,lat:23.73,lon:-47.49,d:40},{n:`Tranquility Base (Apollo 11)`,t:`Landing Site`,lat:.674,lon:23.473,d:1}],mars:[{n:`Jezero`,t:`Crater`,lat:18.38,lon:77.58,d:45},{n:`Gale`,t:`Crater`,lat:-5.4,lon:137.8,d:154}]};async function cn(){return Tt||(Et||=fetch(`/assets/data/planetary_nomenclature.json`).then(e=>e.ok?e.json():null).then(e=>{if(e?.bodies)for(let[t,n]of Object.entries(sn)){let r=e.bodies[t]??[],i=new Set(r.map(e=>e.n.toLowerCase()));for(let e of n)i.has(e.n.toLowerCase())||r.push(e);e.bodies[t]=r}return Tt=e,e}).catch(()=>null))}var ln=class{container;pool=[];bodyFeatures=new Map;loaded=!1;loading=!1;planets;controls=null;tmpBodyPos=new T;tmpScale=new T;tmpWorldPt=new T;tmpWorldNormal=new T;tmpToCam=new T;tmpQuat=new h;tmpProj=new T;constructor(e,t){this.planets=e,this.controls=t??null,this.container=document.createElement(`div`),this.container.className=`nomenclature-overlay`,document.body.appendChild(this.container);for(let e=0;e<St;e++){let e=document.createElement(`div`);e.className=`nomenclature-label`,e.style.display=`none`,this.container.appendChild(e),this.pool.push(e)}}ensureLoaded(){this.loaded||this.loading||(this.loading=!0,cn().then(e=>{if(this.loading=!1,e?.bodies){for(let[t,n]of Object.entries(e.bodies)){let e=[...n].sort((e,t)=>(t.d||0)-(e.d||0)).map(e=>({...e,localUnit:wt(e.lat,e.lon,new T)}));this.bodyFeatures.set(t.toLowerCase(),e)}this.loaded=!0}}))}hideAll(){for(let e=0;e<this.pool.length;e++)this.pool[e].style.display!==`none`&&(this.pool[e].style.display=`none`)}resolveTargetMesh(){let e=$();if(e&&(e.type===`planet`||e.type===`moon`)){let t=Ct[(e.data.name||``).toLowerCase()];if(t){let n=e.data.radius||1;return{key:t,mesh:e.mesh,radius:n}}}return null}update(e){if(document.body.classList.contains(`cinema-mode`)){this.hideAll();return}let t=this.resolveTargetMesh();if(!t||!nn(t.key)){this.hideAll();return}t.mesh.updateWorldMatrix(!0,!1),this.tmpBodyPos.setFromMatrixPosition(t.mesh.matrixWorld),this.tmpScale.setFromMatrixScale(t.mesh.matrixWorld);let n=t.radius*Math.max(this.tmpScale.x,1e-12),r=e.position.distanceTo(this.tmpBodyPos)/Math.max(n,1e-12);if(r>5.2){this.hideAll();return}if(this.ensureLoaded(),!this.loaded)return;let i=this.bodyFeatures.get(t.key);if(!i||i.length===0){this.hideAll();return}t.mesh.getWorldQuaternion(this.tmpQuat);let a=window.innerWidth,o=window.innerHeight,s=r>3.2?10:r>2?16:r>1.35?22:St,c=r>2.5?92:74,l=[],u=0,d=Math.max(0,Math.min(1,(5.2-r)/1.2));for(let r=0;r<i.length&&u<s;r++){let s=i[r];if(gn(t.key)&&s.localUnit.x>0&&s.localUnit.y>0&&s.localUnit.z>0)continue;this.tmpWorldNormal.copy(s.localUnit).applyQuaternion(this.tmpQuat).normalize(),this.tmpWorldPt.copy(this.tmpBodyPos).addScaledVector(this.tmpWorldNormal,n*1.004),this.tmpToCam.subVectors(e.position,this.tmpWorldPt);let f=this.tmpToCam.length();if(f<1e-12)continue;let p=this.tmpWorldNormal.dot(this.tmpToCam)/f;if(p<.16||(this.tmpProj.copy(this.tmpWorldPt).project(e),this.tmpProj.z<-1||this.tmpProj.z>1))continue;let m=(this.tmpProj.x*.5+.5)*a,h=(-this.tmpProj.y*.5+.5)*o;if(m<40||m>a-40||h<44||h>o-74)continue;let g=!1;for(let e=0;e<l.length;e++){let t=m-l[e].x,n=h-l[e].y;if(t*t+n*n<c*c){g=!0;break}}if(g)continue;l.push({x:m,y:h});let _=this.pool[u],v=d*Math.min(1,(p-.16)/.25);_.style.display=`flex`,_.style.opacity=v.toFixed(2),_.style.transform=`translate3d(${m.toFixed(1)}px, ${h.toFixed(1)}px, 0)`;let y=`${t.key}:${s.n}`;if(_.dataset.key!==y){_.dataset.key=y;let n=s.t&&s.t!==`Crater`?` · ${s.t}`:``;_.innerHTML=`<span class="nomenclature-dot"></span><span class="nomenclature-text">${s.n}<span class="nomenclature-type">${n}</span></span>`,_.onclick=n=>{n.stopPropagation(),this.controls&&un(t.mesh,t.radius,s.lat,s.lon,s.n,e,this.controls)}}u++}for(let e=u;e<this.pool.length;e++)this.pool[e].style.display!==`none`&&(this.pool[e].style.display=`none`)}getPlanets(){return this.planets}};function un(e,t,n,r,i,a,o,s=1.45){e.updateWorldMatrix(!0,!1);let c=new T().setFromMatrixScale(e.matrixWorld),l=t*Math.max(c.x,1e-12),u=new h;e.getWorldQuaternion(u);let d=new T;e.getWorldPosition(d);let f=o.localToWorld?o.localToWorld(d):d,p=Number.isFinite(n)?n:0,m=Number.isFinite(r)?r:0,g=Number.isFinite(s)&&s>1.0001?s:1.45,_=wt(p,m).applyQuaternion(u).normalize(),v=new T(0,1,0).applyQuaternion(u).normalize(),y=f.clone().addScaledVector(_,l*g);if(!Number.isFinite(y.x)||!Number.isFinite(y.y)||!Number.isFinite(y.z))return;let b=_.clone().negate(),x=new T().crossVectors(b,v);x.lengthSq()<1e-8&&x.set(1,0,0),x.normalize();let S=new T().crossVectors(x,b).normalize(),C=new I().makeBasis(x,S,b.clone().negate()),w=new h().setFromRotationMatrix(C).normalize();s7(o),o.resetMomentum?.(),o.setVirtualPose?o.setVirtualPose(y,w,f,S):(o.setVirtualTarget?.(f),o.setVirtualPosition?.(y)),Q(`${i} (${n.toFixed(1)}°, ${r.toFixed(1)}°)`)}function dn(e,t,n,r,i){let a=e.toLowerCase();for(let e of n){if(e.data.name.toLowerCase()===a){e.data.type===`dwarf`&&(e.mesh.visible=!0,U.showDwarfPlanets=!0),S5({mesh:e.mesh,data:e.data,type:`planet`},r,i),un(e.mesh,e.data.radius||1,t.lat,t.lon,t.n,r,i);return}for(let n of e.moons??[])if(n.data.name.toLowerCase()===a){n.mesh.visible=!0,n.mesh.parent&&(n.mesh.parent.visible=!0);let e=n.data?.category;e===`major`?U.showMajorMoons=!0:e===`small`?U.showSmallMoons=!0:U.showLargestMoons=!0,S5({mesh:n.mesh,data:n.data,type:`moon`},r,i),un(n.mesh,n.data.radius||.27,t.lat,t.lon,t.n,r,i);return}}}var fn={sun:{id:`sun`,name:`Sun`,protrudingCoreR:.25,coreColorInner:0xffffff,coreColorOuter:0xd8f0ff,coreFlowStyle:1,layers:[{rMax:.25,colorInner:0xffffff,colorOuter:0xdcf2ff,colorAccent:0xffffff,flowStyle:1,selfGlow:1,label:`Fusion Core`,sub:`~15M K · H → He Plasma`},{rMax:.7,colorInner:0xfff5c0,colorOuter:0xffc438,colorAccent:0xfff8dc,flowStyle:1,selfGlow:1,label:`Radiative Zone`,sub:`7–2M K · Photon Diffusion`},{rMax:.985,colorInner:0xff9a1a,colorOuter:0xff5a08,colorAccent:0xffe066,flowStyle:2,selfGlow:1,label:`Convective Zone`,sub:`2M–5,800 K · Boiling Plasma`},{rMax:1,colorInner:0xffcc44,colorOuter:0xffe488,colorAccent:0xffffff,flowStyle:2,selfGlow:1,label:`Photosphere`,sub:`5,778 K · Visible Surface`}]},mercury:{id:`mercury`,name:`Mercury`,protrudingCoreR:.36,coreColorInner:0xfff4d6,coreColorOuter:0xffc85a,coreFlowStyle:1,layers:[{rMax:.36,colorInner:0xfff5d8,colorOuter:0xffcf64,colorAccent:0xffffff,flowStyle:1,selfGlow:.95,label:`Solid Inner Core`,sub:`~900 km · Solid Fe-Ni`},{rMax:.83,colorInner:0xffba38,colorOuter:0xe86414,colorAccent:0xffe288,flowStyle:1,selfGlow:.85,label:`Molten Outer Core`,sub:`~85% of Radius · Liquid Fe-S`},{rMax:.975,colorInner:8008736,colorOuter:5387818,colorAccent:0xa64e2c,flowStyle:0,selfGlow:.28,label:`Thin Silicate Mantle`,sub:`~400 km · Rocky Silicate`},{rMax:1,colorInner:4867394,colorOuter:6446424,colorAccent:7893612,flowStyle:0,selfGlow:.12,label:`Cratered Crust`,sub:`~35 km · Basaltic`}]},venus:{id:`venus`,name:`Venus`,protrudingCoreR:.21,coreColorInner:0xfff6d8,coreColorOuter:0xffcd5c,coreFlowStyle:1,layers:[{rMax:.21,colorInner:0xfff7dc,colorOuter:0xffd268,colorAccent:0xffffff,flowStyle:1,selfGlow:.96,label:`Inner Core`,sub:`~1,250 km · Fe-Ni (Inferred)`},{rMax:.52,colorInner:0xffd04c,colorOuter:0xf06e14,colorAccent:0xffe890,flowStyle:1,selfGlow:.88,label:`Liquid Outer Core`,sub:`~1,900 km · Molten Fe-Ni`},{rMax:.972,colorInner:0xc83a0e,colorOuter:8003084,colorAccent:0xff6e20,flowStyle:2,selfGlow:.52,label:`Silicate Mantle`,sub:`~2,750 km · Hot Convective`},{rMax:1,colorInner:4993056,colorOuter:6834222,colorAccent:8543804,flowStyle:0,selfGlow:.16,label:`Basaltic Crust`,sub:`~50–70 km · Volcanic Plains`}]},earth:{id:`earth`,name:`Earth`,protrudingCoreR:.194,coreColorInner:0xfffce8,coreColorOuter:0xffd55c,coreFlowStyle:1,layers:[{rMax:.194,colorInner:0xfffce8,colorOuter:0xffd55c,colorAccent:0xffffff,flowStyle:1,selfGlow:1,label:`Inner Core`,sub:`1,220 km · Solid Fe-Ni`},{rMax:.546,colorInner:0xffea78,colorOuter:0xff8c18,colorAccent:0xfff2a8,flowStyle:1,selfGlow:.92,label:`Outer Core`,sub:`2,260 km · Liquid Fe-Ni Dynamo`},{rMax:.895,colorInner:0xd9440e,colorOuter:9181192,colorAccent:0xff6e18,flowStyle:2,selfGlow:.58,label:`Lower Mantle`,sub:`2,230 km · Silicate Plumes`},{rMax:.98,colorInner:0xc2320a,colorOuter:7215112,colorAccent:0xff5a14,flowStyle:2,selfGlow:.42,label:`Upper Mantle`,sub:`660 km · Asthenosphere`},{rMax:1,colorInner:3875352,colorOuter:2761762,colorAccent:5388332,flowStyle:0,selfGlow:.12,label:`Crust`,sub:`~35 km · Lithosphere`}]},moon:{id:`moon`,name:`Moon`,protrudingCoreR:.15,coreColorInner:0xffe6b2,coreColorOuter:0xd88838,coreFlowStyle:1,layers:[{rMax:.15,colorInner:0xffe8b8,colorOuter:0xd88838,colorAccent:0xfff2cc,flowStyle:1,selfGlow:.78,label:`Solid Inner Core`,sub:`~240 km · Dense Iron`},{rMax:.21,colorInner:0xe87a24,colorOuter:0xb84612,colorAccent:0xffaa48,flowStyle:1,selfGlow:.68,label:`Fluid Outer Core`,sub:`~90 km · Molten Fe-S`},{rMax:.29,colorInner:0xa63414,colorOuter:7218196,colorAccent:0xe85a20,flowStyle:2,selfGlow:.48,label:`Partial Melt Zone`,sub:`~150 km · Basal Magma`},{rMax:.968,colorInner:6048320,colorOuter:4736066,colorAccent:7234136,flowStyle:0,selfGlow:.16,label:`Silicate Mantle`,sub:`~1,180 km · Rigid Olivine`},{rMax:1,colorInner:8157816,colorOuter:0x9c9a96,colorAccent:0xb5b3af,flowStyle:0,selfGlow:.1,label:`Lunar Crust`,sub:`~50 km · Anorthosite`}]},mars:{id:`mars`,name:`Mars`,protrudingCoreR:.24,coreColorInner:0xffe896,coreColorOuter:0xf0821c,coreFlowStyle:1,layers:[{rMax:.54,colorInner:0xffe27a,colorOuter:0xe06414,colorAccent:0xffcc58,flowStyle:1,selfGlow:.85,label:`Liquid Fe-Ni-S Core`,sub:`~1,830 km · InSight Discovery`},{rMax:.59,colorInner:0xd84612,colorOuter:0x9c260e,colorAccent:0xff7024,flowStyle:2,selfGlow:.62,label:`Molten Basal Layer`,sub:`~150 km · Liquid Silicate`},{rMax:.972,colorInner:8794136,colorOuter:6695450,colorAccent:0xb24822,flowStyle:0,selfGlow:.24,label:`Silicate Mantle`,sub:`~1,350 km · Fe-Rich Rock`},{rMax:1,colorInner:7878690,colorOuter:0x9c5032,colorAccent:0xb86442,flowStyle:0,selfGlow:.12,label:`Basaltic Crust`,sub:`~50–70 km · Iron Oxide`}]},jupiter:{id:`jupiter`,name:`Jupiter`,protrudingCoreR:.22,coreColorInner:0xfff8f0,coreColorOuter:0x9cd4ff,coreFlowStyle:1,layers:[{rMax:.38,colorInner:0xfff5e6,colorOuter:8304880,colorAccent:0xd8f0ff,flowStyle:1,selfGlow:.9,label:`Dilute Fuzzy Core`,sub:`Juno · Heavy Elements + H`},{rMax:.78,colorInner:7256319,colorOuter:2910408,colorAccent:0xb8e6ff,flowStyle:1,selfGlow:.78,label:`Metallic Hydrogen`,sub:`~28,000 km · Conducting Dynamo`},{rMax:.985,colorInner:3889288,colorOuter:0x9c7856,colorAccent:0xc29e74,flowStyle:3,selfGlow:.35,label:`Molecular H₂ & He`,sub:`~14,000 km · Supercritical Fluid`},{rMax:1,colorInner:0xc49c72,colorOuter:0xdcc29e,colorAccent:0xf0dcc0,flowStyle:0,selfGlow:.18,label:`Cloud Deck`,sub:`~100 km · Ammonia & Water`}]},saturn:{id:`saturn`,name:`Saturn`,protrudingCoreR:.24,coreColorInner:0xfff4dc,coreColorOuter:0xa4c8e8,coreFlowStyle:1,layers:[{rMax:.45,colorInner:0xfff0d4,colorOuter:8037580,colorAccent:0xd6ecff,flowStyle:1,selfGlow:.84,label:`Diffuse Rock-Ice Core`,sub:`Cassini · ~60% Fuzzy Transition`},{rMax:.63,colorInner:6861032,colorOuter:3962552,colorAccent:0xb4e0ff,flowStyle:1,selfGlow:.72,label:`Metallic Hydrogen`,sub:`~10,500 km · Dynamo Layer`},{rMax:.985,colorInner:7239816,colorOuter:0xc4a472,colorAccent:0xe2c896,flowStyle:3,selfGlow:.34,label:`Molecular H₂ & He`,sub:`~21,000 km · Liquid Fluid`},{rMax:1,colorInner:0xd4bc8c,colorOuter:0xe8d4a8,colorAccent:0xf5e8c6,flowStyle:0,selfGlow:.18,label:`Ammonia Clouds`,sub:`~200 km · Golden Haze`}]},uranus:{id:`uranus`,name:`Uranus`,protrudingCoreR:.22,coreColorInner:0xd4c2aa,coreColorOuter:7892068,coreFlowStyle:0,layers:[{rMax:.24,colorInner:0xbca890,colorOuter:7102554,colorAccent:0xd8c8b4,flowStyle:0,selfGlow:.42,label:`Silicate-Iron Core`,sub:`~6,000 km · Rocky Core`},{rMax:.8,colorInner:1990824,colorOuter:2529476,colorAccent:7268095,flowStyle:3,selfGlow:.65,label:`Superionic Ice Mantle`,sub:`H₂O · NH₃ · CH₄ Ionic Ocean`},{rMax:1,colorInner:5814476,colorOuter:0x98e4ec,colorAccent:0xc8f6fa,flowStyle:3,selfGlow:.28,label:`H₂-He-CH₄ Atmosphere`,sub:`~5,000 km · Methane Cyan`}]},neptune:{id:`neptune`,name:`Neptune`,protrudingCoreR:.24,coreColorInner:0xd8c4aa,coreColorOuter:7365726,coreFlowStyle:0,layers:[{rMax:.28,colorInner:0xc4ae92,colorOuter:7102038,colorAccent:0xe0ccb4,flowStyle:0,selfGlow:.48,label:`Silicate-Iron Core`,sub:`~6,800 km · ~1.2 Earth Masses`},{rMax:.82,colorInner:1456284,colorOuter:2123992,colorAccent:7127295,flowStyle:3,selfGlow:.68,label:`Superionic Ice Mantle`,sub:`Hot Pressurized H₂O-NH₃-CH₄`},{rMax:1,colorInner:2778828,colorOuter:4753640,colorAccent:8567039,flowStyle:3,selfGlow:.3,label:`H₂-He-CH₄ Atmosphere`,sub:`~4,400 km · Supersonic Winds`}]},io:{id:`io`,name:`Io`,protrudingCoreR:.24,coreColorInner:0xfff0b0,coreColorOuter:0xf0821c,coreFlowStyle:1,layers:[{rMax:.52,colorInner:0xffe480,colorOuter:0xe06814,colorAccent:0xfff2a8,flowStyle:1,selfGlow:.88,label:`Fe-FeS Core`,sub:`~950 km · Molten Metallic Core`},{rMax:.965,colorInner:0xd83c0c,colorOuter:0x9c2808,colorAccent:0xffaa18,flowStyle:2,selfGlow:.72,label:`Tidal Magma Mantle`,sub:`~800 km · Partially Molten`},{rMax:1,colorInner:0xb88622,colorOuter:0xd8b842,colorAccent:0xf4dc68,flowStyle:0,selfGlow:.18,label:`Sulfur-Silicate Crust`,sub:`~40 km · Active Volcanoes`}]},europa:{id:`europa`,name:`Europa`,protrudingCoreR:.22,coreColorInner:0xd8a878,coreColorOuter:9066552,coreFlowStyle:0,layers:[{rMax:.38,colorInner:0xd89c62,colorOuter:8145452,colorAccent:0xf0b878,flowStyle:1,selfGlow:.52,label:`Metallic Core`,sub:`~600 km · Fe-Ni`},{rMax:.905,colorInner:6443078,colorOuter:5129792,colorAccent:7891036,flowStyle:0,selfGlow:.18,label:`Rocky Silicate Mantle`,sub:`~820 km · Hydrothermal Floor`},{rMax:.98,colorInner:673940,colorOuter:2001112,colorAccent:7135487,flowStyle:3,selfGlow:.58,label:`Subsurface Ocean`,sub:`~100 km · Liquid Salty Water`},{rMax:1,colorInner:0xbce6f4,colorOuter:0xe6f4f8,colorAccent:0xffffff,flowStyle:0,selfGlow:.14,label:`Water-Ice Shell`,sub:`~25 km · Fractured Ice`}]},ganymede:{id:`ganymede`,name:`Ganymede`,protrudingCoreR:.2,coreColorInner:0xffe49c,coreColorOuter:0xe07820,coreFlowStyle:1,layers:[{rMax:.3,colorInner:0xffe290,colorOuter:0xd86e18,colorAccent:0xfff0b4,flowStyle:1,selfGlow:.8,label:`Liquid Iron Core`,sub:`~800 km · Intrinsic Magnetosphere`},{rMax:.68,colorInner:6968392,colorOuter:5392452,colorAccent:8547422,flowStyle:0,selfGlow:.22,label:`Silicate Mantle`,sub:`~1,000 km · Rocky Layer`},{rMax:.86,colorInner:2511992,colorOuter:1468584,colorAccent:6476031,flowStyle:3,selfGlow:.45,label:`High-Pressure Ice & Ocean`,sub:`Stacked Liquid Water & Ice VI`},{rMax:.94,colorInner:1337524,colorOuter:2660572,colorAccent:8054527,flowStyle:3,selfGlow:.54,label:`Subsurface Ocean`,sub:`~100 km · Global Brine`},{rMax:1,colorInner:0x9ab4c4,colorOuter:0xc2d0d8,colorAccent:0xe2ecf0,flowStyle:0,selfGlow:.12,label:`Outer Ice Crust`,sub:`~150 km · Water Ice`}]},titan:{id:`titan`,name:`Titan`,protrudingCoreR:.22,coreColorInner:8154724,coreColorOuter:5787724,coreFlowStyle:0,layers:[{rMax:.78,colorInner:7628380,colorOuter:5393480,colorAccent:9075824,flowStyle:0,selfGlow:.18,label:`Hydrous Silicate Core`,sub:`~2,000 km · Hydrated Rock`},{rMax:.86,colorInner:3891320,colorOuter:5406872,colorAccent:8041676,flowStyle:0,selfGlow:.24,label:`High-Pressure Ice VI`,sub:`~200 km · Dense Ice`},{rMax:.96,colorInner:1070220,colorOuter:2397384,colorAccent:7529727,flowStyle:3,selfGlow:.54,label:`Water-Ammonia Ocean`,sub:`~250 km · Cassini Gravity`},{rMax:1,colorInner:0xa68c64,colorOuter:0xc8a468,colorAccent:0xe0c088,flowStyle:0,selfGlow:.14,label:`Ice Crust & Organics`,sub:`~100 km · Hydrocarbon Lakes`}]},enceladus:{id:`enceladus`,name:`Enceladus`,protrudingCoreR:.22,coreColorInner:9332816,coreColorOuter:6050380,coreFlowStyle:0,layers:[{rMax:.72,colorInner:9068100,colorOuter:5656138,colorAccent:0xc47e48,flowStyle:2,selfGlow:.32,label:`Hydrothermal Core`,sub:`~180 km · Porous Rock Vents`},{rMax:.89,colorInner:1072296,colorOuter:2663656,colorAccent:8842495,flowStyle:3,selfGlow:.62,label:`Global Liquid Ocean`,sub:`~40 km · Feeds South-Pole Plumes`},{rMax:1,colorInner:0xc6ebf6,colorOuter:0xf0f8fc,colorAccent:0xffffff,flowStyle:0,selfGlow:.14,label:`Water-Ice Shell`,sub:`~25 km · Tiger Stripes`}]},pluto:{id:`pluto`,name:`Pluto`,protrudingCoreR:.22,coreColorInner:8022108,coreColorOuter:5524036,coreFlowStyle:0,layers:[{rMax:.7,colorInner:7627350,colorOuter:5392452,colorAccent:9205866,flowStyle:0,selfGlow:.22,label:`Hydrated Rocky Core`,sub:`~850 km · Silicate Rock`},{rMax:.85,colorInner:1066622,colorOuter:2260664,colorAccent:7133439,flowStyle:3,selfGlow:.48,label:`Subsurface Ocean`,sub:`~150 km · Ammonia-Water (Inferred)`},{rMax:1,colorInner:0x9ab0bc,colorOuter:0xd0c2b2,colorAccent:0xeae0d4,flowStyle:0,selfGlow:.14,label:`Water & N₂ Ice Shell`,sub:`~180 km · Sputnik Planitia`}]},ceres:{id:`ceres`,name:`Ceres`,protrudingCoreR:.22,coreColorInner:6972510,coreColorOuter:5131336,coreFlowStyle:0,layers:[{rMax:.74,colorInner:6446680,colorOuter:4736580,colorAccent:8156782,flowStyle:0,selfGlow:.16,label:`Rocky Mantle/Core`,sub:`~350 km · Hydrated Silicates`},{rMax:.91,colorInner:2508888,colorOuter:3566204,colorAccent:6468812,flowStyle:3,selfGlow:.34,label:`Brine-Rich Layer`,sub:`~80 km · Dawn Salt Brines`},{rMax:1,colorInner:6841956,colorOuter:8815744,colorAccent:0xa2a09c,flowStyle:0,selfGlow:.12,label:`Ice-Rock Crust`,sub:`~40 km · Salts & Clay`}]}},pn=new Set,mn=new Set;function hn(e){return!!fn[e.trim().toLowerCase()]}function gn(e){let t=e.trim().toLowerCase();return t===`earth`?U.earthCutaway:pn.has(t)}function _n(e,t){let n=e.trim().toLowerCase();fn[n]&&(n===`earth`&&(U.earthCutaway=t),t?pn.add(n):pn.delete(n),window.dispatchEvent(new CustomEvent(`whiterabbit:display-sync`)))}function vn(e){let t=e.trim().toLowerCase();return nn(e)?!0:mn.has(t)}function yn(e,t){let n=e.trim().toLowerCase();t?mn.add(n):mn.delete(n),window.dispatchEvent(new CustomEvent(`whiterabbit:display-sync`))}function bn(){let e=new Set(pn);return U.earthCutaway?e.add(`earth`):e.delete(`earth`),Array.from(e).sort()}function xn(){return Array.from(mn).sort()}function Sn(){U.earthCutaway=!1,pn.clear(),mn.clear()}function Cn(e){let t=[{geo:new Ce(e,96,36,0,Math.PI*2,Math.PI/2,Math.PI/2),uOff:0,uScale:1,vOff:0,vScale:.5},{geo:new Ce(e,24,36,0,Math.PI/2,0,Math.PI/2),uOff:0,uScale:.25,vOff:.5,vScale:.5},{geo:new Ce(e,48,36,Math.PI,Math.PI,0,Math.PI/2),uOff:.5,uScale:.5,vOff:.5,vScale:.5}],n=0,r=0;for(let e of t)n+=e.geo.getAttribute(`position`).count,r+=e.geo.getIndex()?.count??0;let i=new Float32Array(n*3),a=new Float32Array(n*3),o=new Float32Array(n*2),s=new Uint32Array(r),c=0,l=0;for(let e of t){let t=e.geo.getAttribute(`position`),n=e.geo.getAttribute(`normal`),r=e.geo.getAttribute(`uv`),u=e.geo.getIndex();i.set(t.array,c*3),a.set(n.array,c*3);for(let t=0;t<r.count;t++)o[(c+t)*2]=e.uOff+r.getX(t)*e.uScale,o[(c+t)*2+1]=e.vOff+r.getY(t)*e.vScale;if(u){let e=u.array;for(let t=0;t<e.length;t++)s[l+t]=e[t]+c;l+=e.length}c+=t.count,e.geo.dispose()}let u=new F;return u.setAttribute(`position`,new B(i,3)),u.setAttribute(`normal`,new B(a,3)),u.setAttribute(`uv`,new B(o,2)),u.setIndex(new B(s,1)),u.userData.isCutawayGeo=!0,u}var wn=`
  float hash31(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
          mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
          mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      v += a * noise3(p);
      p = p * 2.08 + vec3(1.7, -2.3, 1.1);
      a *= 0.48;
    }
    return v;
  }
`;function Tn(e){let t=[],n=[],r=[],i=[],a=[],o=[];for(let s=0;s<5;s++){let c=e.layers[Math.min(s,e.layers.length-1)];t.push(s<e.layers.length?c.rMax:2),n.push(new L(c.colorInner)),r.push(new L(c.colorOuter)),i.push(new L(c.colorAccent)),a.push(c.flowStyle),o.push(c.selfGlow)}return new R({uniforms:{uFlowTime:{value:0},uSunDirLocal:{value:new T(1,.2,.3).normalize()},uLayerCount:{value:e.layers.length},uRMax:{value:t},uColIn:{value:n},uColOut:{value:r},uColAcc:{value:i},uStyle:{value:a},uGlow:{value:o}},vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 vUnitPos;
      varying vec3 vLocalNormal;
      void main() {
        vUnitPos = position;
        vLocalNormal = normalize(normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        #include <logdepthbuf_vertex>
      }
    `,fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform float uFlowTime;
      uniform vec3 uSunDirLocal;
      uniform int uLayerCount;
      uniform float uRMax[5];
      uniform vec3 uColIn[5];
      uniform vec3 uColOut[5];
      uniform vec3 uColAcc[5];
      uniform float uStyle[5];
      uniform float uGlow[5];
      varying vec3 vUnitPos;
      varying vec3 vLocalNormal;

      ${wn}

      void main() {
        float r = length(vUnitPos);
        if (r > 1.001) discard;
        vec3 dir = vUnitPos / max(r, 1e-4);
        float t = uFlowTime;

        // Subtle 3D shading across the 3 orthogonal 90° cutaway walls + crease ambient occlusion
        float sunWrap = 0.66 + 0.34 * clamp(dot(vLocalNormal, normalize(uSunDirLocal)), -0.35, 1.0);
        float edgeDist = min(min(abs(vUnitPos.x), abs(vUnitPos.y)), abs(vUnitPos.z));
        float cornerAo = 0.84 + 0.16 * smoothstep(0.0, 0.085, edgeDist);

        // Identify active concentric shell
        int idx = 0;
        float rPrev = 0.0;
        for (int i = 0; i < 5; i++) {
          if (i >= uLayerCount) break;
          if (r <= uRMax[i] || i == uLayerCount - 1) {
            idx = i;
            break;
          }
          rPrev = uRMax[i];
        }

        float rCurr = uRMax[idx];
        float frac = clamp((r - rPrev) / max(rCurr - rPrev, 1e-4), 0.0, 1.0);
        vec3 cIn = uColIn[idx];
        vec3 cOut = uColOut[idx];
        vec3 cAcc = uColAcc[idx];
        float style = uStyle[idx];
        float selfGlow = uGlow[idx];

        vec3 col = mix(cIn, cOut, smoothstep(0.0, 1.0, frac));

        if (style > 0.5 && style < 1.5) {
          // Style 1: Helical geodynamo / liquid metallic swirl
          float ca = cos(t * 0.42);
          float sa = sin(t * 0.42);
          vec3 p = vUnitPos * 6.5;
          vec3 sw = vec3(p.x * ca - p.z * sa, p.y - t * 0.30, p.x * sa + p.z * ca);
          float n = fbm3(sw + vec3(fbm3(sw * 1.4) * 0.82));
          col *= 0.84 + 0.36 * n;
          col = mix(col, cAcc, smoothstep(0.56, 0.84, n) * 0.52);
        } else if (style > 1.5 && style < 2.5) {
          // Style 2: Rising thermal plumes (silicate mantle / solar convection / volcanic Io)
          vec3 mf = vUnitPos * 5.2 - dir * (t * 0.22);
          float pl = fbm3(mf + vec3(fbm3(mf * 1.7 + vec3(2.4)) * 0.72));
          float fine = fbm3(vUnitPos * 14.0 - dir * (t * 0.32));
          col = mix(col, cAcc, smoothstep(0.46, 0.78, pl) * 0.62);
          col *= 0.82 + 0.28 * fine;
        } else if (style > 2.5) {
          // Style 3: Shimmering subsurface ocean / superionic fluid currents
          float ca = cos(t * 0.24);
          float sa = sin(t * 0.24);
          vec3 p = vUnitPos * 8.0;
          vec3 fl = vec3(p.x * ca - p.z * sa, p.y + sin(t * 0.3) * 0.15, p.x * sa + p.z * ca);
          float wave = fbm3(fl + vec3(fbm3(fl * 1.8) * 0.55));
          col *= 0.86 + 0.28 * wave;
          col = mix(col, cAcc, smoothstep(0.58, 0.86, wave) * 0.46);
        } else {
          // Style 0: Solid rocky / icy crust texture
          float grain = fbm3(vUnitPos * 15.0);
          col *= 0.82 + 0.34 * grain;
          col = mix(col, cAcc, smoothstep(0.62, 0.85, grain) * 0.25);
        }

        // Crisp subtle boundary rings between physical layers
        for (int i = 0; i < 4; i++) {
          if (i >= uLayerCount - 1) break;
          float bLine = exp(-pow((r - uRMax[i]) / 0.0042, 2.0));
          col += (uColAcc[i] * 0.22) * bLine;
        }

        float shade = mix(sunWrap, 1.0, selfGlow * 0.68) * cornerAo;
        col *= shade;
        gl_FragColor = vec4(col, 1.0);
        #include <logdepthbuf_fragment>
      }
    `,side:2})}function En(e){return new R({uniforms:{uFlowTime:{value:0},uColIn:{value:new L(e.coreColorInner)},uColOut:{value:new L(e.coreColorOuter)},uRotate:{value:+(e.coreFlowStyle>0)}},vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 vNormalLocal;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        vNormalLocal = normalize(normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
        #include <logdepthbuf_vertex>
      }
    `,fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform float uFlowTime;
      uniform vec3 uColIn;
      uniform vec3 uColOut;
      uniform float uRotate;
      varying vec3 vNormalLocal;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      ${wn}

      void main() {
        float ang = uFlowTime * 0.28 * uRotate;
        float ca = cos(ang);
        float sa = sin(ang);
        vec3 p = vec3(
          vNormalLocal.x * ca - vNormalLocal.z * sa,
          vNormalLocal.y,
          vNormalLocal.x * sa + vNormalLocal.z * ca
        );
        float tex = fbm3(p * 6.5);
        float ndv = clamp(dot(normalize(vNormalView), normalize(vViewDir)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndv, 2.2);

        vec3 col = mix(uColOut, uColIn, 0.42 + 0.48 * ndv);
        col *= 0.90 + 0.18 * tex;
        col += uColOut * (fresnel * 0.35);

        gl_FragColor = vec4(col, 1.0);
        #include <logdepthbuf_fragment>
      }
    `})}var er=class{targets=new Map;calloutOverlay;simFlowTime=0;sunFlowTime=0;lastSimMs=null;tmpWorldPos=new T;tmpBodyPos=new T;tmpSunPos=new T;tmpInvQuat=new h;tmpQuat=new h;tmpScale=new T;tmpProj=new T;tmpCamLocal=new T;constructor(e,t,n){this.calloutOverlay=document.createElement(`div`),this.calloutOverlay.className=`earth-cutaway-overlay`,document.body.appendChild(this.calloutOverlay),fn.sun&&this.targets.set(`sun`,{key:`sun`,spec:fn.sun,mesh:t,radius:n,built:!1,usingCutGeo:!1});for(let t of e){let e=t.data.name.toLowerCase();fn[e]&&this.targets.set(e,{key:e,spec:fn[e],mesh:t.mesh,radius:t.data.radius||1,built:!1,usingCutGeo:!1});for(let e of t.moons??[]){let t=e.data.name.toLowerCase();fn[t]&&this.targets.set(t,{key:t,spec:fn[t],mesh:e.mesh,radius:e.data.radius||.27,built:!1,usingCutGeo:!1})}}}ensureBuilt(e){if(e.built)return;e.built=!0;let t=e.spec,n=new g;n.name=`InteriorCutaway_${t.id}`,n.visible=!1,n.scale.setScalar(e.radius);let r=Tn(t),i=Math.max(.001,t.protrudingCoreR-.006),a=new xe(i,1.0005,64,1,0,Math.PI/2),o=new z(a,r);o.frustumCulled=!1,n.add(o);let s=a.clone();s.rotateY(-Math.PI/2);let c=new z(s,r);c.frustumCulled=!1,n.add(c);let l=a.clone();l.rotateX(Math.PI/2);let u=new z(l,r),d;if(u.frustumCulled=!1,n.add(u),t.protrudingCoreR>.02){d=En(t);let e=new z(new Ce(t.protrudingCoreR,44,32),d);e.frustumCulled=!1,n.add(e)}e.mesh.add(n),e.group=n,e.wallMat=r,e.coreMat=d;let f=[],p=[],m=0;for(let e=0;e<t.layers.length;e++){let n=t.layers[e],r=e===0&&t.protrudingCoreR>.05?t.protrudingCoreR*.72:.5*(m+n.rMax),i;if(m=n.rMax,e===0){let e=r/Math.sqrt(3);i=new T(e,e,e)}else i=e%3==1?new T(r*.82,.015,r*.57):e%3==2?new T(r*.78,r*.62,.015):new T(.015,r*.74,r*.67);p.push(i);let a=document.createElement(`div`);a.className=`earth-cutaway-label`,a.style.display=`none`,a.innerHTML=`<span class="earth-cutaway-dot"></span><span class="earth-cutaway-title">${n.label}</span><span class="earth-cutaway-sub">${n.sub}</span>`,this.calloutOverlay.appendChild(a),f.push(a)}e.calloutEls=f,e.calloutPositions=p}syncOuterGeometryCut(e,t){t?(e.cutGeo||=Cn(e.radius),e.mesh.geometry!==e.cutGeo&&(e.originalGeo=e.mesh.geometry,e.mesh.geometry=e.cutGeo,e.usingCutGeo=!0)):e.usingCutGeo&&e.originalGeo&&(e.mesh.geometry===e.cutGeo&&(e.mesh.geometry=e.originalGeo),e.usingCutGeo=!1)}hideCallouts(e){if(e.calloutEls)for(let t=0;t<e.calloutEls.length;t++)e.calloutEls[t].style.display!==`none`&&(e.calloutEls[t].style.display=`none`)}update(e,t,n){let r=n.getTime();if(this.lastSimMs!==null&&!U.stop){let e=(r-this.lastSimMs)*.001;if(Math.abs(e)>1e-6){let t=e>=0?1:-1,n=Math.abs(e),r=n/86400,i=r<.002?r*2.5:.005+Math.log1p((r-.002)*18)*.012;this.simFlowTime+=t*Math.min(i,.042);let a=n/3600,o=a<.015?a*.65:.00975+Math.log1p((a-.015)*8)*.014;this.sunFlowTime+=t*Math.min(o,.055)}}this.lastSimMs=r,t.getWorldPosition(this.tmpSunPos);let i=window.innerWidth,a=window.innerHeight,o=document.body.classList.contains(`cinema-mode`);for(let t of this.targets.values()){if(!(gn(t.key)&&t.mesh.visible)){t.group&&(t.group.visible=!1),t.usingCutGeo&&this.syncOuterGeometryCut(t,!1),this.hideCallouts(t);continue}this.ensureBuilt(t),this.syncOuterGeometryCut(t,!0),t.group&&(t.group.visible=!0);let n=t.key===`sun`?this.sunFlowTime:this.simFlowTime;if(t.wallMat&&(t.wallMat.uniforms.uFlowTime.value=n),t.coreMat&&(t.coreMat.uniforms.uFlowTime.value=n),t.mesh.updateWorldMatrix(!0,!1),t.mesh.getWorldPosition(this.tmpBodyPos),t.mesh.getWorldQuaternion(this.tmpQuat),this.tmpInvQuat.copy(this.tmpQuat).invert(),t.wallMat&&(t.key===`sun`?t.wallMat.uniforms.uSunDirLocal.value.set(1,1,1).normalize():t.wallMat.uniforms.uSunDirLocal.value.copy(this.tmpSunPos).sub(this.tmpBodyPos).applyQuaternion(this.tmpInvQuat).normalize()),!vn(t.spec.name)||o){this.hideCallouts(t);continue}this.tmpScale.setFromMatrixScale(t.mesh.matrixWorld);let r=t.radius*Math.max(this.tmpScale.x,1e-12),s=e.position.distanceTo(this.tmpBodyPos)/Math.max(r,1e-12);this.tmpCamLocal.copy(e.position).sub(this.tmpBodyPos).applyQuaternion(this.tmpInvQuat).normalize();let c=(this.tmpCamLocal.x+this.tmpCamLocal.y+this.tmpCamLocal.z)*.57735;if(s>11.5||s<1.12||c<.06){this.hideCallouts(t);continue}let l=Math.max(0,Math.min(1,(11.5-s)/2.2))*Math.max(0,Math.min(1,(c-.06)/.22)),u=t.calloutEls??[],d=t.calloutPositions??[],f=[];for(let t=0;t<u.length;t++){let n=u[t];if(this.tmpWorldPos.copy(d[t]).multiplyScalar(r).applyQuaternion(this.tmpQuat).add(this.tmpBodyPos),this.tmpProj.copy(this.tmpWorldPos).project(e),this.tmpProj.z<-1||this.tmpProj.z>1){n.style.display=`none`;continue}let o=(this.tmpProj.x*.5+.5)*i,s=(-this.tmpProj.y*.5+.5)*a;if(o<40||o>i-40||s<40||s>a-70)n.style.display=`none`;else{for(let e=0;e<5;e++){let e=!1;for(let t=0;t<f.length;t++)Math.abs(f[t].x-o)<130&&Math.abs(f[t].y-s)<22&&(s=f[t].y+23,e=!0);if(!e)break}f.push({x:o,y:s}),n.style.display=`inline-flex`,n.style.opacity=l.toFixed(2),n.style.transform=`translate3d(${o.toFixed(1)}px, ${s.toFixed(1)}px, 0)`}}}}},tr=[{id:`mercury`,label:`Mercury`,folder:`mercury_z6`},{id:`venus`,label:`Venus`,folder:`venus_z4`},{id:`earth`,label:`Earth`,folder:`earth_z6`},{id:`moon`,label:`Moon (Earth)`,folder:`moon_z6`},{id:`mars`,label:`Mars`,folder:`mars_z7`},{id:`phobos`,label:`Phobos (Mars)`,folder:`phobos_z3`},{id:`deimos`,label:`Deimos (Mars)`,folder:`deimos_z4`},{id:`vesta`,label:`Vesta`,folder:`vesta_z5`},{id:`ceres`,label:`Ceres`,folder:`ceres_z5`},{id:`io`,label:`Io (Jupiter)`,folder:`io_z4`},{id:`europa`,label:`Europa (Jupiter)`,folder:`europa_z4`},{id:`ganymede`,label:`Ganymede (Jupiter)`,folder:`ganymede_z4`},{id:`callisto`,label:`Callisto (Jupiter)`,folder:`callisto_z4`},{id:`mimas`,label:`Mimas (Saturn)`,folder:`mimas_z3`},{id:`enceladus`,label:`Enceladus (Saturn)`,folder:`enceladus_z5`},{id:`tethys`,label:`Tethys (Saturn)`,folder:`tethys_z3`},{id:`dione`,label:`Dione (Saturn)`,folder:`dione_z4`},{id:`rhea`,label:`Rhea (Saturn)`,folder:`rhea_z4`},{id:`titan`,label:`Titan (Saturn)`,folder:`titan_z4`},{id:`iapetus`,label:`Iapetus (Saturn)`,folder:`iapetus_z3`},{id:`miranda`,label:`Miranda (Uranus)`,folder:`miranda_z4`},{id:`ariel`,label:`Ariel (Uranus)`,folder:`ariel_z4`},{id:`umbriel`,label:`Umbriel (Uranus)`,folder:`umbriel_z3`},{id:`titania`,label:`Titania (Uranus)`,folder:`titania_z3`},{id:`oberon`,label:`Oberon (Uranus)`,folder:`oberon_z3`},{id:`triton`,label:`Triton (Neptune)`,folder:`triton_z4`},{id:`pluto`,label:`Pluto`,folder:`pluto_z4`},{id:`charon`,label:`Charon (Pluto)`,folder:`charon_z4`}],nr={moon:`moon_z6`,mars:`mars_z7`,mercury:`mercury_z6`,venus:`venus_z4`,earth:`earth_z6`,ceres:`ceres_z5`,vesta:`vesta_z5`,pluto:`pluto_z4`,charon:`charon_z4`,phobos:`phobos_z3`,deimos:`deimos_z4`,io:`io_z4`,europa:`europa_z4`,ganymede:`ganymede_z4`,callisto:`callisto_z4`,mimas:`mimas_z3`,enceladus:`enceladus_z5`,tethys:`tethys_z3`,dione:`dione_z4`,rhea:`rhea_z4`,titan:`titan_z4`,iapetus:`iapetus_z3`,miranda:`miranda_z4`,ariel:`ariel_z4`,umbriel:`umbriel_z3`,titania:`titania_z3`,oberon:`oberon_z3`,triton:`triton_z4`};function rr(e){return typeof e==`string`&&e in nr}var ir={Moon:`moon`,Mars:`mars`,Mercury:`mercury`,Venus:`venus`,Earth:`earth`,Ceres:`ceres`,Vesta:`vesta`,Pluto:`pluto`,Charon:`charon`,Phobos:`phobos`,Deimos:`deimos`,Io:`io`,Europa:`europa`,Ganymede:`ganymede`,Callisto:`callisto`,Mimas:`mimas`,Enceladus:`enceladus`,Tethys:`tethys`,Dione:`dione`,Rhea:`rhea`,Titan:`titan`,Iapetus:`iapetus`,Miranda:`miranda`,Ariel:`ariel`,Umbriel:`umbriel`,Titania:`titania`,Oberon:`oberon`,Triton:`triton`};function ar(e){if(ir[e])return ir[e];let t=e.trim().toLowerCase();return rr(t)?t:null}function or(e){let t=nr[e];return`${`https://tiles.whiterabbit.vision`.replace(/\/+$/,``)}/${t}`}function sr(e){return`${`https://tiles.whiterabbit.vision`.replace(/\/+$/,``)}/stars/${e}`}function cr(){return`${`https://tiles.whiterabbit.vision`.replace(/\/+$/,``)}/stars/dr4/sky/sky_index.json`}function lr(e){return`${`https://tiles.whiterabbit.vision`.replace(/\/+$/,``)}/stars/dr4/sky/${e}`}function ur(){return`${`https://tiles.whiterabbit.vision`.replace(/\/+$/,``)}/stars/dr4/octree/octree_index.json`}function dr(e){return`${`https://tiles.whiterabbit.vision`.replace(/\/+$/,``)}/stars/dr4/octree/${e}`}var fr=`https://whiterabbit-share-links.live-clouds-mirror.workers.dev/gaia-cone`;function pr(){return`${`https://tiles.whiterabbit.vision`.replace(/\/+$/,``)}/galaxies/galaxies_manifest.json`}function mr(e){return`${`https://tiles.whiterabbit.vision`.replace(/\/+$/,``)}/galaxies/${e}`}function hr(e,t,n,r,i,a){return`${fr.replace(/\/+$/,``)}?face=${e}&z=${t}&x=${n}&y=${r}&minMag=${i.toFixed(1)}&maxMag=${a.toFixed(1)}`}function gr(e,t,n,r){let i=e=>e>=.5?1/3*(4*e*e-1):1/3*(1-4*(1-e)**2),a=i(t),o=i(n),s=0,c=0,l=0;switch(e){case 0:s=1,c=a,l=o;break;case 1:s=-a,c=1,l=o;break;case 2:s=-a,c=-o,l=1;break;case 3:s=-1,c=-o,l=-a;break;case 4:s=o,c=-1,l=-a;break;case 5:s=o,c=a,l=-1}let u=Math.sqrt(s*s+c*c+l*l);return r.set(s/u,l/u,-c/u),r}var _r={faceUvToXyz:gr,getTileBounds:function(e,t,n,r,i,a,o){if(r===0){if(e===2){let e=new T;typeof o==`number`?e.set(o,o,o):Array.isArray(o)?e.set(o[0],o[1]||o[0],o[2]||o[0]):e.copy(o);let t=new P,n=Math.max(e.x,e.z)+a,r=e.y*Math.sin(35*Math.PI/180)+i;return t.min.set(-n,r,-n),t.max.set(n,e.y+a,n),t}if(e===5){let e=new T;typeof o==`number`?e.set(o,o,o):Array.isArray(o)?e.set(o[0],o[1]||o[0],o[2]||o[0]):e.copy(o);let t=new P,n=Math.max(e.x,e.z)+a,r=e.y*Math.sin(-35*Math.PI/180)+a;return t.min.set(-n,-e.y+i,-n),t.max.set(n,r,n),t}}let s=new T;typeof o==`number`?s.set(o,o,o):Array.isArray(o)?s.set(o[0],o[1]||o[0],o[2]||o[0]):s.copy(o);let c=1/(1<<r),l=t*c,u=n*c,d=new P,f=new T;for(let t=0;t<=4;t++)for(let n=0;n<=4;n++){gr(e,l+t/4*c,u+n/4*c,f);let r=f.clone();r.x*=s.x+i,r.y*=s.y+i,r.z*=s.z+i,d.expandByPoint(r);let o=f.clone();o.x*=s.x+a,o.y*=s.y+a,o.z*=s.z+a,d.expandByPoint(o)}let p=Math.max(s.x,s.y,s.z);return d.expandByScalar(p*.05)},getTileOBB:function(e,t,n,r,i,o,s){let c=new a,l=new T;typeof s==`number`?l.set(s,s,s):Array.isArray(s)?l.set(s[0],s[1]||s[0],s[2]||s[0]):l.copy(s);let u=1/(1<<r),d=(t+.5)*u,f=(n+.5)*u,p=new T;gr(e,d,f,p);let m=(i+o)/2;c.center.copy(p).multiply(l).addScaledVector(p,m);let h=p.clone().normalize(),g=new T(0,0,1);Math.abs(h.z)>.99&&g.set(1,0,0);let _=new T().crossVectors(g,h).normalize(),v=new T().crossVectors(h,_).normalize(),y=new ee;y.set(_.x,v.x,h.x,_.y,v.y,h.y,_.z,v.z,h.z),c.rotation.copy(y);let b=[{u:t*u,v:n*u},{u:(t+1)*u,v:n*u},{u:t*u,v:(n+1)*u},{u:(t+1)*u,v:(n+1)*u}],x=0,S=0,C=1/0,w=-1/0,E=new T,D=y.clone().transpose(),O=p.clone().multiply(l).addScaledVector(p,o);O.sub(c.center).applyMatrix3(D),C=Math.min(C,O.z),w=Math.max(w,O.z);for(let t of b){gr(e,t.u,t.v,E);let n=E.clone();n.x*=l.x+o,n.y*=l.y+o,n.z*=l.z+o;let r=E.clone();r.x*=l.x+i,r.y*=l.y+i,r.z*=l.z+i;let a=n.sub(c.center).applyMatrix3(D),s=r.sub(c.center).applyMatrix3(D);x=Math.max(x,Math.abs(a.x),Math.abs(s.x)),S=Math.max(S,Math.abs(a.y),Math.abs(s.y)),C=Math.min(C,a.z,s.z),w=Math.max(w,a.z,s.z)}let k=(C+w)/2,A=w-C,j=h.clone().multiplyScalar(k);c.center.add(j);let M=A/2;return c.halfSize.set(x*1.05,S*1.05,M+100),c}},vr=class{buffer;header;json;binaryChunk;tileAvailability=null;contentAvailability=null;childSubtreeAvailability=null;constructor(){}async parse(e){if(this.buffer=e,this.header=this.parseHeader(e),this.header.magic!==`subt`){console.error(`Invalid Subtree Magic:`,this.header.magic,`Ascii codes:`,this.header.magic.split(``).map(e=>e.charCodeAt(0)),`Buffer length:`,e.byteLength);let t=new TextDecoder().decode(new Uint8Array(e).slice(0,20));throw console.error(`Buffer Preview (Text):`,t),Error(`Invalid Subtree Magic`)}if(24+this.header.jsonByteLength>e.byteLength)throw console.error(`[SubtreeParser] Buffer too small for JSON chunk`,{header:this.header,bufferSize:e.byteLength}),Error(`Buffer too small for JSON chunk`);let t=24+this.header.jsonByteLength,n=new Uint8Array(e,24,this.header.jsonByteLength),r=new TextDecoder().decode(n);this.json=JSON.parse(r);let i=t;this.binaryChunk=new DataView(e,i,this.header.binaryByteLength),this.tileAvailability=this.createBitstream(this.json.tileAvailability);let a=Array.isArray(this.json.contentAvailability)?this.json.contentAvailability[0]:this.json.contentAvailability;if(this.contentAvailability=this.createBitstream(a),this.childSubtreeAvailability=this.createBitstream(this.json.childSubtreeAvailability),this.json.propertyTables)for(let e of this.json.propertyTables)e.class===`tileMetadata`&&(this.tileMetadataTable=new xr(this.buffer,this.binaryChunk,this.json.bufferViews,e))}parseHeader(e){let t=new DataView(e);return{magic:String.fromCharCode(t.getUint8(0),t.getUint8(1),t.getUint8(2),t.getUint8(3)),version:t.getUint32(4,!0),jsonByteLength:Number(t.getBigUint64(8,!0)),binaryByteLength:Number(t.getBigUint64(16,!0))}}createBitstream(e){if(!e)return null;if(typeof e.constant==`number`)return new yr(e.constant===1);if(typeof e.bitstream==`number`){let t=this.json.bufferViews[e.bitstream],n=t.byteOffset||0,r=t.byteLength;return new br(new Uint8Array(this.buffer,this.binaryChunk.byteOffset+n,r))}return null}tileMetadataTable=null;getTileMetadata(e){return this.tileMetadataTable?this.tileMetadataTable.getProperties(e):null}getTileAvailable(e){return this.tileAvailability?this.tileAvailability.get(e):!1}getContentAvailable(e){return this.contentAvailability?this.contentAvailability.get(e):!1}getChildSubtreeAvailable(e){return this.childSubtreeAvailability?this.childSubtreeAvailability.get(e):!1}},yr=class{value;constructor(e){this.value=e}get(e){return this.value}},br=class{data;constructor(e){this.data=e}get(e){let t=Math.floor(e/8),n=e%8;return t>=this.data.length?!1:(this.data[t]>>n&1)==1}},xr=class{properties={};count;constructor(e,t,n,r){this.count=r.count;for(let[i,a]of Object.entries(r.properties)){let r=a;if(typeof r.values==`number`){let a=n[r.values],o=a.byteOffset||0,s=a.byteLength,c=t.byteOffset+o,l=new DataView(e,c,s);i===`minHeight`||i===`maxHeight`?this.properties[i]={type:`SCALAR`,view:l}:i===`occPoint`&&(this.properties[i]={type:`VEC3`,view:l})}}}getProperties(e){if(e>=this.count)return console.warn(`[PropertyTable] Index ${e} out of range (count=${this.count})`),null;let t={};if(this.properties.minHeight&&(t.minHeight=this.properties.minHeight.view.getFloat32(e*4,!0)),this.properties.maxHeight&&(t.maxHeight=this.properties.maxHeight.view.getFloat32(e*4,!0)),this.properties.occPoint){let n=this.properties.occPoint.view,r=e*12;try{let i=n.getFloat32(r,!0),a=n.getFloat32(r+4,!0),o=n.getFloat32(r+8,!0);Number.isNaN(i)||Number.isNaN(a)||Number.isNaN(o)?console.error(`[PropertyTable] NaN detected at index ${e}:`,{rawX:i,rawY:a,rawZ:o}):t.occPoint=new T(i,o,-a)}catch(t){console.error(`[PropertyTable] Error reading occPoint at index ${e}, offset ${r}:`,t)}}return t}},Sr=class e{static getMortonIndex(t,n,r){let i=0;for(let e=0;e<t;e++)i+=4**e;let a=e.morton2D(n,r);return i+a}static morton2D(e,t){return e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}},Cr=`
        float unpackHeight(vec4 color) {
          if (uHeightEncoding == 1) {
            return (color.r * 65280.0 + color.g * 255.0) / 65535.0;
          }
          return color.r;
        }

        // Deterministic periodic procedural 3D landing terrain (mirrors CPU S2TerrainHeight.ts)
        #if defined(USE_LANDING_DETAIL) || defined(USE_EARTH_OCEAN)
        float procHash21(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }

        vec2 procHash22(vec2 p) {
          return vec2(procHash21(p), procHash21(p + vec2(127.1, 311.7)));
        }

        float procValueNoise(vec2 g, float seed) {
          vec2 i = floor(g);
          vec2 f = g - i;
          vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

          vec2 i0 = mod(i, 4096.0) + seed;
          vec2 i1 = mod(i + 1.0, 4096.0) + seed;

          float n00 = procHash21(vec2(i0.x, i0.y));
          float n10 = procHash21(vec2(i1.x, i0.y));
          float n01 = procHash21(vec2(i0.x, i1.y));
          float n11 = procHash21(vec2(i1.x, i1.y));

          return mix(mix(n00, n10, u.x), mix(n01, n11, u.x), u.y) * 2.0 - 1.0;
        }

        vec2 procGridCoord(float oct, float zoom, float tx, float ty, float uvX, float uvY) {
          float shift = oct - zoom;
          float scale = exp2(shift);
          vec2 base = (shift >= 0.0)
            ? vec2(mod(tx * scale, 4096.0), mod(ty * scale, 4096.0))
            : vec2(tx * scale, ty * scale);
          return base + vec2(uvX, uvY) * scale;
        }
        #endif

        #if defined(USE_LANDING_DETAIL) && defined(USE_PROC_CRATERS)
        float procCraterOctave(vec2 g, float seed, float depthMeters, float density) {
          vec2 i = floor(g);
          vec2 f = g - i;
          float h = 0.0;
          for (int dy = -1; dy <= 1; dy++) {
            for (int dx = -1; dx <= 1; dx++) {
              vec2 off = vec2(float(dx), float(dy));
              vec2 cell = mod(i + off, 4096.0);
              vec2 c = cell + seed;

              // Fast reject ~80%+ empty cells BEFORE regional cluster check
              float prob = procHash21(c + vec2(19.3, 73.7));
              if (prob > density) continue;

              // Cell-local 8x8 regional clustering (1 hash instead of 4-hash value noise -> fast D3D11 FXC compile, zero seams)
              float clusterVal = procHash21(floor(cell * 0.125) + vec2(5.0, 17.0));
              float effDensity = density * (0.45 + 0.55 * smoothstep(0.32, 0.78, clusterVal));
              if (prob > effDensity) continue;

              vec2 rnd = procHash22(c);
              vec2 center = off + vec2(0.18) + rnd * 0.64;
              float rRnd = procHash21(c + vec2(53.1, 91.7));
              float r = 0.10 + 0.30 * (rRnd * rRnd);
              float ageRaw = procHash21(c + vec2(131.7, 47.3));
              float age = 0.25 + 0.75 * (ageRaw * ageRaw);

              float ecc = 0.92 + 0.16 * procHash21(c + vec2(211.3, 17.9));
              vec2 diff = f - center;
              vec2 scaledDiff = vec2(diff.x * ecc, diff.y / ecc);
              float qRaw = length(scaledDiff) / r;
              if (qRaw >= 1.92) continue;

              float ang = atan(scaledDiff.y, scaledDiff.x);
              float ph1 = rnd.x * 6.2831853;
              float ph2 = rnd.y * 6.2831853;
              float wobble = (0.045 * cos(3.0 * ang + ph1) + 0.03 * cos(5.0 * ang - ph2)) * smoothstep(0.15, 0.75, qRaw);
              float q = qRaw * (1.0 + wobble);
              if (q >= 1.75) continue;

              // Physically authentic lunar simple-crater profile (Pike 1977 / Melosh 1989):
              // Clean parabolic inner bowl meeting a gently decaying concave ejecta apron via smooth-min.
              // Isotropic rocky irregularity comes from the multi-octave warped FBM & regolith detail map
              // (no polar ang/q coupling, avoiding any spiral/swirl artifacts inside crater bowls).
              float hRim = 0.13 * age * age;
              float bowl = (1.0 + hRim) * (q * q) - 1.0;
              float ejecta;
              if (q < 1.0) {
                ejecta = hRim - (4.0 * hRim) * (q - 1.0);
              } else {
                float tOut = clamp((q - 1.0) / 0.75, 0.0, 1.0);
                float omt = 1.0 - tOut;
                ejecta = hRim * omt * omt * omt;
              }
              float k = 0.07 + 0.26 * (1.0 - age);
              float s = clamp(0.5 + 0.5 * (ejecta - bowl) / k, 0.0, 1.0);
              float profile = mix(ejecta, bowl, s) - k * s * (1.0 - s);

              float sizeScale = (r / 0.32) * (0.45 + 0.55 * age);
              h += profile * depthMeters * sizeScale;
            }
          }
          return h;
        }
        #endif

        #ifdef USE_LANDING_DETAIL
        float procOctMask(float oct, float realSourceZoom) {
          return smoothstep(realSourceZoom + 6.0, realSourceZoom + 7.2, oct);
        }

        float evalProceduralLandingHeight(
          float zoom,
          float tx,
          float ty,
          float uvX,
          float uvY,
          float localDistMeters,
          float strength,
          float realSourceZoom,
          float radiusScale,
          float craterWeight
        ) {
          float eqDist = localDistMeters / max(radiusScale, 1e-4);
          if (strength <= 0.001 || eqDist >= 115000.0) return 0.0;

          float total = 0.0;
          vec2 warp = vec2(0.0);

          float wMeso = (1.0 - smoothstep(22000.0, 115000.0, eqDist)) * strength * procOctMask(13.0, realSourceZoom);
          if (wMeso > 0.0005) {
            vec2 g13 = procGridCoord(13.0, zoom, tx, ty, uvX, uvY);
            warp = vec2(procValueNoise(g13, 7.0), procValueNoise(g13, 19.0));
            float n13 = procValueNoise(g13 + warp * 0.55, 23.0);
            total += n13 * 13.5 * wMeso;
            #ifdef USE_PROC_CRATERS
            if (craterWeight > 0.001) total += procCraterOctave(g13, 67.0, 24.0, 0.22) * wMeso * craterWeight;
            #endif
          }

          float wBroad = (1.0 - smoothstep(12000.0, 55000.0, eqDist)) * strength * procOctMask(14.0, realSourceZoom);
          if (wBroad > 0.0005) {
            vec2 g14 = procGridCoord(14.0, zoom, tx, ty, uvX, uvY);
            float n14 = procValueNoise(g14 + vec2(warp.y, -warp.x) * 0.65, 11.0);
            total += n14 * 6.8 * wBroad;
            #ifdef USE_PROC_CRATERS
            if (craterWeight > 0.001) total += procCraterOctave(g14, 89.0, 14.0, 0.21) * wBroad * craterWeight;
            #endif
            warp = vec2(n14, procValueNoise(g14, 29.0));
          }

          float wMedCrater = (1.0 - smoothstep(6000.0, 32000.0, eqDist)) * strength * procOctMask(15.0, realSourceZoom);
          if (wMedCrater > 0.0005) {
            vec2 g15 = procGridCoord(15.0, zoom, tx, ty, uvX, uvY);
            float n15 = procValueNoise(g15 + warp * 0.6, 43.0);
            total += n15 * 3.1 * wMedCrater;
            #ifdef USE_PROC_CRATERS
            if (craterWeight > 0.001) total += procCraterOctave(g15, 113.0, 6.2, 0.16) * wMedCrater * craterWeight;
            #endif
            warp.x = n15;
          }

          float wMid = (1.0 - smoothstep(2200.0, 16000.0, eqDist)) * strength * procOctMask(16.0, realSourceZoom);
          if (wMid > 0.0005) {
            vec2 g16 = procGridCoord(16.0, zoom, tx, ty, uvX, uvY);
            float n16 = procValueNoise(g16 + vec2(warp.y, warp.x) * 0.55, 37.0);
            total += n16 * 1.35 * wMid;
            #ifdef USE_PROC_CRATERS
            if (craterWeight > 0.001) total += procCraterOctave(g16, 173.0, 2.5, 0.13) * wMid * craterWeight;
            #endif
          }

          float wSmallCrater = (1.0 - smoothstep(1200.0, 7500.0, eqDist)) * strength * procOctMask(17.0, realSourceZoom);
          if (wSmallCrater > 0.0005) {
            vec2 g17 = procGridCoord(17.0, zoom, tx, ty, uvX, uvY);
            float n17 = procValueNoise(g17 + vec2(warp.x, -warp.y) * 0.5, 53.0);
            total += n17 * 0.65 * wSmallCrater;
            #ifdef USE_PROC_CRATERS
            if (craterWeight > 0.001) total += procCraterOctave(g17, 229.0, 1.15, 0.16) * wSmallCrater * craterWeight;
            #endif
            warp.y = n17;
          }

          float wFine = (1.0 - smoothstep(250.0, 3500.0, eqDist)) * strength * procOctMask(18.0, realSourceZoom);
          if (wFine > 0.0005) {
            vec2 g18 = procGridCoord(18.0, zoom, tx, ty, uvX, uvY);
            total += procValueNoise(g18 + warp * 0.45, 71.0) * 0.42 * wFine;
          }

          float wMicroCrater = (1.0 - smoothstep(200.0, 2200.0, eqDist)) * strength * procOctMask(19.0, realSourceZoom);
          if (wMicroCrater > 0.0005) {
            vec2 g19 = procGridCoord(19.0, zoom, tx, ty, uvX, uvY);
            total += procValueNoise(g19 + vec2(warp.y, warp.x) * 0.4, 97.0) * 0.16 * wMicroCrater;
            #ifdef USE_PROC_CRATERS
            if (craterWeight > 0.001) total += procCraterOctave(g19, 353.0, 0.28, 0.20) * wMicroCrater * craterWeight;
            #endif
          }

          float wTouchdown = (1.0 - smoothstep(35.0, 450.0, eqDist)) * strength * procOctMask(20.0, realSourceZoom);
          if (wTouchdown > 0.0005) {
            vec2 g20 = procGridCoord(20.0, zoom, tx, ty, uvX, uvY);
            total += procValueNoise(g20, 137.0) * 0.06 * wTouchdown;
            #ifdef USE_PROC_CRATERS
            if (craterWeight > 0.001) total += procCraterOctave(g20, 509.0, 0.09, 0.20) * wTouchdown * craterWeight;
            #endif
          }

          return total * radiusScale;
        }
        #endif

        #ifdef USE_EARTH_OCEAN
        // Earth water classifier in linear RGB + ETOPO elevation:
        // In NASA Blue Marble NG, ALL oceans/seas (including shallow greenish-teal seas like the
        // English Channel, Irish Sea, North Sea & Biscay where G > B!) have near-zero Red (sRGB R <= 5)
        // and B/R >> 2, whereas ALL land (Netherlands, Death Valley, Qattara, dark forests) has R >= B (B/R < 0.85).
        // Relying on B/R + dark-sea rescue (instead of B/G) eliminates 100% of shallow-sea ETC1S black blocks!
        float evalEarthWaterMask(vec3 linRgb, float elevMeters) {
          float bSafe = max(linRgb.b, 0.0);
          float maxCh = max(linRgb.r, max(linRgb.g, bSafe));
          float blueOverRed = smoothstep(1.12, 1.85, bSafe / max(linRgb.r, 0.00025));
          float notBrightLand = smoothstep(0.14, 0.032, linRgb.r);
          float isBlueOrTealWater = blueOverRed * notBrightLand;
          // Rescue shallow turquoise/teal coastal shoals (e.g. Gulf of Gabes, Kerkennah, Bahamas, English Channel)
          // and silty coastal river plumes (Congo/Amazon mouths). Above sea level (+4m), require non-leaf-green
          // B/G so dark lowland rainforest stays dry; below sea level (<-2m), silty green water stays 100% water!
          float notForestGreen = smoothstep(0.45, 0.72, bSafe / max(linRgb.g, 0.00025));
          float landGreenGuard = mix(1.0, notForestGreen, smoothstep(-2.0, 4.0, elevMeters));
          float isTealShoal =
            smoothstep(0.88, 1.30, bSafe / max(linRgb.r, 0.00025)) *
            landGreenGuard *
            smoothstep(0.050, 0.014, linRgb.r) *
            smoothstep(12.0, -2.0, elevMeters);
          // Rescue ETC1S-quantized & sand-blended dark/shallow sea pixels right along bright desert coasts
          // (where bright sand Red bleeds into adjacent dark sea pixels). Dry below-sea-level basins on Earth
          // (Netherlands lin R ~0.07, Death Valley ~0.36, Qattara ~0.46, Caspian ~0.20) stay >2x brighter.
          float isShallowSea =
            smoothstep(0.032, 0.008, linRgb.r) *
            smoothstep(2.0, -5.0, elevMeters);
          float isDarkCoastWater =
            smoothstep(0.014, 0.0035, maxCh) *
            landGreenGuard *
            smoothstep(10.0, -2.0, elevMeters);
          float isDarkSea = max(max(isShallowSea, isDarkCoastWater), isTealShoal);
          // Wide regional elevation gate prevents steep coastal cliffs (Andes/Norway) in 1.85 km ETOPO
          // cells from carving blocky steps into the 500 m Blue Marble shoreline.
          float seaGate = smoothstep(180.0, 12.0, elevMeters);
          // Inland lakes (Victoria, Tanganyika, Malawi, Albert, Kivu, Baikal, Superior, Titicaca):
          // In Blue Marble NG every lake has near-zero Red (sRGB R <= 2, lin R < 0.0022) and dark maxCh
          // (< 0.010), whereas even the darkest Congo/Amazon rainforest has lin R >= 0.006 & maxCh >= 0.015.
          float isDarkInlandLake = smoothstep(0.0024, 0.0006, linRgb.r) * smoothstep(0.011, 0.0045, maxCh);
          float isBlueInlandLake =
            smoothstep(1.35, 2.20, bSafe / max(linRgb.r, 0.00025)) *
            smoothstep(0.040, 0.010, linRgb.r);
          float isDeepLake = max(isDarkInlandLake, isBlueInlandLake);
          return clamp(max(max(isBlueOrTealWater * seaGate, isDarkSea), isDeepLake), 0.0, 1.0);
        }
        #endif
`,wr=class extends R{constructor(e={},t={}){let n={uHeightMap:{value:e.uHeightMap?.value??null},uColorMap:{value:e.uColorMap?.value??null},uAlbedoMap:{value:e.uAlbedoMap?.value??null},uHasAlbedo:{value:e.uHasAlbedo?.value??!1},uMinHeight:{value:e.uMinHeight?.value??0},uMaxHeight:{value:e.uMaxHeight?.value??0},uHeightMapSize:{value:e.uHeightMapSize?.value??259},uDemUvExact:{value:e.uDemUvExact?.value??!0},uRadii:{value:e.uRadii?.value??new T(1737400,1737400,1737400)},uTileParams:{value:e.uTileParams?.value??new m(0,0,0,0)},uSunDirWorld:{value:e.uSunDirWorld?.value??new T(1,1,1).normalize()},uSunIntensity:{value:e.uSunIntensity?.value??2.2},uAmbientIntensity:{value:e.uAmbientIntensity?.value??.008},uHeadlampIntensity:{value:e.uHeadlampIntensity?.value??0},uHeadlampColor:{value:e.uHeadlampColor?.value??new L(0xf4f8ff)},uOpacity:{value:e.uOpacity?.value??1},uDisableHeightmap:{value:e.uDisableHeightmap?.value??!1},uHeightEncoding:{value:e.uHeightEncoding?.value??0},uShowNormals:{value:e.uShowNormals?.value??!1},uColorByLevel:{value:e.uColorByLevel?.value??!1},uLevelColor:{value:e.uLevelColor?.value??new L(1,1,1)},uEnablePanSharpening:{value:e.uEnablePanSharpening?.value??!0},uPolarUvMode:{value:e.uPolarUvMode?.value??0},uColorUvTransform:{value:e.uColorUvTransform?.value??new S(1,0)},uAlbedoUvTransform:{value:e.uAlbedoUvTransform?.value??new S(1,0)},uColorMapSize:{value:e.uColorMapSize?.value??256},uAlbedoMapSize:{value:e.uAlbedoMapSize?.value??1024},uColorSmoothness:{value:e.uColorSmoothness?.value??2},uRoughness:{value:e.uRoughness?.value??.95},uRegolithFactor:{value:e.uRegolithFactor?.value??.35},uReliefStrength:{value:e.uReliefStrength?.value??1},uNormalSharpness:{value:e.uNormalSharpness?.value??.88},uMicroBumpStrength:{value:e.uMicroBumpStrength?.value??.34},uSelfShadowStrength:{value:e.uSelfShadowStrength?.value??.85},uDetailMap:{value:e.uDetailMap?.value??null},uHasDetailMap:{value:e.uHasDetailMap?.value??!1},uDetailStrength:{value:e.uDetailStrength?.value??.75},uSourceUvRect:{value:e.uSourceUvRect?.value??new m(0,0,1,0)},uProceduralStrength:{value:e.uProceduralStrength?.value??1},uSurfaceMode:{value:e.uSurfaceMode?.value??0},uTime:{value:e.uTime?.value??0},uNightLightsMap:{value:e.uNightLightsMap?.value??null},uHasNightLights:{value:e.uHasNightLights?.value??!1},uHasPerTileNightLights:{value:e.uHasPerTileNightLights?.value??!1},uNightLightsIntensity:{value:e.uNightLightsIntensity?.value??1},uCloudMap:{value:e.uCloudMap?.value??null},uHasCloudMap:{value:e.uHasCloudMap?.value??!1},uLiveCloudMap:{value:e.uLiveCloudMap?.value??null},uUseLiveClouds:{value:e.uUseLiveClouds?.value??!1},uCloudDrift:{value:e.uCloudDrift?.value??0},uCloudShadowStrength:{value:e.uCloudShadowStrength?.value??.88},uSeasonsMap:{value:e.uSeasonsMap?.value??null},uHasSeasonsMap:{value:e.uHasSeasonsMap?.value??!1},uSeasonMonth:{value:e.uSeasonMonth?.value??6},uEclipseOccluder:{value:e.uEclipseOccluder?.value??new m(0,0,0,0)},uEclipseSunDirLocal:{value:e.uEclipseSunDirLocal?.value??new T(1,0,0)},uEclipseParams:{value:e.uEclipseParams?.value??new T(.00465,0,0)},uCutawayEnabled:{value:e.uCutawayEnabled?.value??0}},r=t.landingDetail??!0,i={};n.uSurfaceMode.value===1&&(i.USE_EARTH_OCEAN=1),r&&(i.USE_LANDING_DETAIL=1),r&&n.uSurfaceMode.value===0&&(i.USE_PROC_CRATERS=1),n.uHasAlbedo.value&&n.uSurfaceMode.value!==1&&(i.USE_HAS_ALBEDO=1),super({defines:i,uniforms:n,vertexShader:`
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_vertex>
        attribute float aSkirt;
        uniform sampler2D uHeightMap;
        uniform sampler2D uColorMap;
        uniform vec2 uColorUvTransform;
        uniform sampler2D uAlbedoMap;
        uniform bool uHasAlbedo;
        uniform vec2 uAlbedoUvTransform;
        uniform vec4 uTileParams; // [face, zoom, tx, ty]
        uniform float uMinHeight;
        uniform float uMaxHeight;
        uniform float uHeightMapSize;
        uniform bool uDemUvExact;
        uniform vec3 uRadii;
        uniform vec3 uSunDirWorld;
        uniform bool uDisableHeightmap;
        uniform int uHeightEncoding; // 0=Float/8-bit, 1=RG16
        uniform vec4 uSourceUvRect; // [subOffX, subOffY, invSub, sourceZoom]
        uniform float uProceduralStrength;
        uniform int uSurfaceMode;
        uniform float uCutawayEnabled;

          varying vec3 vViewSunDir;
          varying vec2 vUv;
          varying vec2 vFaceUv;
          varying vec3 vTangentU;
          varying vec3 vTangentV;
          varying vec3 vRadialDir;
          varying vec3 vViewPosition;
          varying float vLocalDist;
          varying vec3 vLocalSurfacePos;
          varying vec3 vSpherePos;
          varying float vSkirt;

        // Quadratic S2 Warping & analytical derivative d(s2StToUv)/ds
        float s2StToUv(float s) {
          if (s >= 0.5) return (1.0 / 3.0) * (4.0 * s * s - 1.0);
          return (1.0 / 3.0) * (1.0 - 4.0 * (1.0 - s) * (1.0 - s));
        }

        float s2StToUvDeriv(float s) {
          if (s >= 0.5) return (8.0 / 3.0) * s;
          return (8.0 / 3.0) * (1.0 - s);
        }

        void faceUvToXyzAndDerivs(int face, float u, float v, out vec3 sOut, out vec3 dsDuOut, out vec3 dsDvOut) {
          float su = s2StToUv(u);
          float sv = s2StToUv(v);
          float dsu = s2StToUvDeriv(u);
          float dsv = s2StToUvDeriv(v);

          vec3 xyz;
          vec3 dxyzDu;
          vec3 dxyzDv;
          if (face == 0) {
            xyz = vec3(1.0, su, sv);
            dxyzDu = vec3(0.0, dsu, 0.0);
            dxyzDv = vec3(0.0, 0.0, dsv);
          } else if (face == 1) {
            xyz = vec3(-su, 1.0, sv);
            dxyzDu = vec3(-dsu, 0.0, 0.0);
            dxyzDv = vec3(0.0, 0.0, dsv);
          } else if (face == 2) {
            xyz = vec3(-su, -sv, 1.0);
            dxyzDu = vec3(-dsu, 0.0, 0.0);
            dxyzDv = vec3(0.0, -dsv, 0.0);
          } else if (face == 3) {
            xyz = vec3(-1.0, -sv, -su);
            dxyzDu = vec3(0.0, 0.0, -dsu);
            dxyzDv = vec3(0.0, -dsv, 0.0);
          } else if (face == 4) {
            xyz = vec3(sv, -1.0, -su);
            dxyzDu = vec3(0.0, 0.0, -dsu);
            dxyzDv = vec3(dsv, 0.0, 0.0);
          } else {
            xyz = vec3(sv, su, -1.0);
            dxyzDu = vec3(0.0, dsu, 0.0);
            dxyzDv = vec3(dsv, 0.0, 0.0);
          }

          float r = length(xyz);
          vec3 n = xyz / r;
          vec3 dnDu = (dxyzDu - n * dot(dxyzDu, n)) / r;
          vec3 dnDv = (dxyzDv - n * dot(dxyzDv, n)) / r;

          // Proper-rotation swizzle ECEF(x, y, z) -> GLTF(x, z, -y)
          sOut = vec3(n.x, n.z, -n.y);
          dsDuOut = vec3(dnDu.x, dnDu.z, -dnDu.y);
          dsDvOut = vec3(dnDv.x, dnDv.z, -dnDv.y);
        }

        ${Cr}

        // Smooth C2 Cubic B-Spline heightmap upsampling for virtual landing sub-tiles
        #ifdef USE_LANDING_DETAIL
        float sampleHeightBicubic(sampler2D tex, vec2 uv, float texSize) {
          vec2 tc = uv * texSize - 0.5;
          vec2 f = fract(tc);
          vec2 tcBase = tc - f;
          vec2 f2 = f * f;
          vec2 f3 = f2 * f;

          vec2 w0 = (1.0 / 6.0) * (1.0 - f) * (1.0 - f) * (1.0 - f);
          vec2 w1 = (1.0 / 6.0) * (3.0 * f3 - 6.0 * f2 + 4.0);
          vec2 w2 = (1.0 / 6.0) * (-3.0 * f3 + 3.0 * f2 + 3.0 * f + 1.0);
          vec2 w3 = (1.0 / 6.0) * f3;

          vec2 s0 = w0 + w1;
          vec2 s1 = w2 + w3;
          vec2 t0 = -1.0 + w1 / s0;
          vec2 t1 =  1.0 + w3 / s1;

          vec2 uv0 = (tcBase + 0.5 + t0) / texSize;
          vec2 uv1 = (tcBase + 0.5 + t1) / texSize;

          float h00 = unpackHeight(texture2D(tex, vec2(uv0.x, uv0.y)));
          float h10 = unpackHeight(texture2D(tex, vec2(uv1.x, uv0.y)));
          float h01 = unpackHeight(texture2D(tex, vec2(uv0.x, uv1.y)));
          float h11 = unpackHeight(texture2D(tex, vec2(uv1.x, uv1.y)));

          return (h00 * s0.x + h10 * s1.x) * s0.y + (h01 * s0.x + h11 * s1.x) * s1.y;
        }
        #endif

        void main() {
          vUv = uv;
          int face = int(uTileParams.x + 0.5);
          float zoom = uTileParams.y;
          float tx = uTileParams.z;
          float ty = uTileParams.w;

          float tileUVSize = 1.0 / pow(2.0, zoom);
          float hRange = uMaxHeight - uMinHeight;
          float hDim = max(uHeightMapSize, 4.0);
          float hSpan = max(hDim - 3.0, 1.0);
          float realSourceZoom = uSourceUvRect.w;
          // Exact sub-pixel DEMs (demUvLayout="exact_259" and all Z7-Z12 ROIs) map [0..1] to pixel 1..257 (UV 1.5/259..257.5/259);
          // legacy pre-fix Z0-Z6 tiles resampled an integer-rounded 260-px DEM window into 259 texels (UV 2.5/259..257.5/259).
          bool isIntPaddedDem = !uDemUvExact && realSourceZoom <= 6.5;
          float hInner = isIntPaddedDem ? (hSpan * (hDim / (hDim + 1.0))) : hSpan;

          // 1. DISPLACEMENT (Real DEM + seamless C2 upsampling & staggered procedural 3D craters on close landing approach)
          float u = tx * tileUVSize + uv.x * tileUVSize;
          float v = ty * tileUVSize + uv.y * tileUVSize;
          vFaceUv = vec2(u, v);
          vec3 spherePos;
          vec3 dsDu;
          vec3 dsDv;
          faceUvToXyzAndDerivs(face, u, v, spherePos, dsDu, dsDv);

          vec2 srcUv = uSourceUvRect.xy + vUv * uSourceUvRect.z;
          vec2 hUv = isIntPaddedDem
            ? (vec2(srcUv.x, 1.0 - srcUv.y) * (hDim - 4.0) + 2.5) / hDim
            : (vec2(srcUv.x, 1.0 - srcUv.y) * hSpan + 1.5) / hDim;

          float hNorm = 0.0;
          float h = 0.0;
          if (!uDisableHeightmap) {
            hNorm = unpackHeight(texture2D(uHeightMap, hUv));
            h = uMinHeight + hNorm * hRange;
          }

          float worldScale = length(modelViewMatrix[0].xyz);
          vec4 baseViewPos = modelViewMatrix * vec4(spherePos * (uRadii + h), 1.0);
          float baseLocalDist = length(baseViewPos.xyz) / max(worldScale, 1e-12);

          float rAvg = (uRadii.x + uRadii.y + uRadii.z) / 3.0;
          float radiusScale = max(rAvg / 1737400.0, 1e-4);
          #ifdef USE_LANDING_DETAIL
          // Blend smoothly from bilinear DEM to C2 Cubic B-Spline scaled by real DEM resolution.
          // On sparse Z7..Z12 lunar NAC ROIs (uHasAlbedo == true), uAlbedoMap.a carries the per-pixel
          // procedural gate (0.0 inside ROI -> 1.0 outside ROI). On global Z7+ non-albedo worlds
          // (e.g. Mars Z7), realSourceZoom applies directly across the entire globe (gate = 0.0).
          float procRoiGate = 0.0;
          if (uHasAlbedo && realSourceZoom > 6.5) {
            vec2 albUvV = vec2(srcUv.x, 1.0 - srcUv.y) * uAlbedoUvTransform.x + uAlbedoUvTransform.y;
            procRoiGate = texture2D(uAlbedoMap, albUvV).a;
          }
          float effectiveSourceZoom = mix(realSourceZoom, 6.0, procRoiGate);
          float resScale = exp2(clamp(6.0 - effectiveSourceZoom, -8.0, 4.0));
          if (!uDisableHeightmap && zoom >= 5.5 && baseLocalDist < 90000.0 * resScale * radiusScale) {
            float hBicubic = sampleHeightBicubic(uHeightMap, hUv, hDim);
            float bicubicMix = 1.0 - smoothstep(35000.0 * resScale * radiusScale, 85000.0 * resScale * radiusScale, baseLocalDist);
            // Fade out 4x4 bicubic near S2 cube-face borders (0 or 1) so the outer tap never
            // crosses the bent grid kink into the adjacent cube face's gutter.
            float srcTileUvSize = 1.0 / pow(2.0, realSourceZoom);
            float faceTexelUv = srcTileUvSize / hInner;
            float faceEdgeDist = min(min(u, 1.0 - u), min(v, 1.0 - v));
            bicubicMix *= smoothstep(0.5 * faceTexelUv, 2.0 * faceTexelUv, faceEdgeDist);
            h = uMinHeight + mix(hNorm, hBicubic, bicubicMix) * hRange;
          }
          #endif

          float vWaterMask = 0.0;
          #ifdef USE_EARTH_OCEAN
          if (!uDisableHeightmap) {
            vec2 colorUvV = vec2(srcUv.x, 1.0 - srcUv.y) * uColorUvTransform.x + uColorUvTransform.y;
            vec3 cV = texture2D(uColorMap, colorUvV).rgb;
            vWaterMask = evalEarthWaterMask(cV, h);
            // Flatten negative ocean bathymetry up to 0m sea level, while keeping high-altitude
            // inland lakes (Victoria +1135m, Titicaca +3812m) at their true elevation!
            h = mix(h, max(h, 0.0), vWaterMask);
          }
          #endif

          #ifdef USE_LANDING_DETAIL
          if (!uDisableHeightmap && uProceduralStrength > 0.001 && baseLocalDist < 115000.0 * radiusScale && vWaterMask < 0.99) {
            // Airless Moon gets full sharp lunar crater depth (1.0); weathered/non-albedo worlds (e.g. Mars)
            // get softer wind-eroded craters (0.52) blended into organic rocky terrain instead of punch-out holes.
            float craterWeightV = (uSurfaceMode == 0) ? (uHasAlbedo ? 1.0 : 0.52) : 0.0;
            h += evalProceduralLandingHeight(zoom, tx, ty, vUv.x, vUv.y, baseLocalDist, uProceduralStrength, effectiveSourceZoom, radiusScale, craterWeightV) * (1.0 - vWaterMask);
          }
          #endif

          // Skirt vertices drop radially inward (1.2% of tile arc width, scaled cleanly to body size) to seal
          // any hairline crack even across Z10<->Z12 LOD transitions on steep cliffs.
          // When the 1/8 interior cutaway is active, suppress skirts along the 3 cutaway planes
          // (x=0, y=0, z=0) so radial skirts never lie coplanar & Z-fight with the cutaway walls.
          float cutawaySkirtMask =
            (uCutawayEnabled > 0.5 && spherePos.x > -0.002 && spherePos.y > -0.002 && spherePos.z > -0.002)
              ? 0.0
              : 1.0;
          float skirtDrop = aSkirt * cutawaySkirtMask * max(tileUVSize * rAvg * 0.012, 8.0 * radiusScale);
          vec4 localPos = vec4(spherePos * (uRadii + h - skirtDrop), 1.0);
          vLocalSurfacePos = spherePos * (uRadii + h);
          vSkirt = aSkirt;
          vec4 vPosition = modelViewMatrix * localPos;
          vViewPosition = -vPosition.xyz;
          vLocalDist = length(vPosition.xyz) / max(worldScale, 1e-12);
          gl_Position = projectionMatrix * vPosition;
          #include <logdepthbuf_vertex>

          // 2. PASS EXACT ANALYTICAL S2 TANGENT BASIS TO FRAGMENT SHADER (meters per heightmap texel)
          // Extract pure unit-scale view-space rotation (column-normalized mat3(modelViewMatrix)) instead of
          // Three.js normalMatrix: in Main Sim where S2 globes are scaled by ~1e-9 (meters -> AU scene units),
          // normalMatrix has magnitude ~1e9, causing cross(dPu, dPv) and detS (~1e51) to overflow float32!
          mat3 mvRot = mat3(
            normalize(modelViewMatrix[0].xyz),
            normalize(modelViewMatrix[1].xyz),
            normalize(modelViewMatrix[2].xyz)
          );
          float uStep = tileUVSize / hInner;
          vec3 rEff = uRadii + h;
          vTangentU = mvRot * ((dsDu * uStep) * rEff);
          vTangentV = mvRot * ((dsDv * uStep) * rEff);
          vRadialDir = mvRot * spherePos;
          vSpherePos = spherePos;

          vViewSunDir = (viewMatrix * vec4(uSunDirWorld, 0.0)).xyz;
        }
      `,fragmentShader:`
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>
        uniform sampler2D uHeightMap;
        uniform sampler2D uColorMap;
        uniform sampler2D uAlbedoMap;
        uniform bool uHasAlbedo;
        uniform float uMinHeight;
        uniform float uMaxHeight;
        uniform float uHeightMapSize;
        uniform bool uDemUvExact;
        uniform bool uDisableHeightmap;
        uniform int uHeightEncoding;
        uniform vec4 uTileParams; // [face, zoom, tx, ty]
        uniform float uPolarUvMode; // 0-8: UV transformations for polar faces
        uniform float uSunIntensity;
        uniform float uAmbientIntensity;
        uniform float uHeadlampIntensity;
        uniform vec3 uHeadlampColor;
        uniform float uOpacity;
        uniform bool uShowNormals;
        uniform bool uColorByLevel;
        uniform vec3 uLevelColor;
        uniform bool uEnablePanSharpening;
        uniform vec2 uColorUvTransform;
        uniform vec2 uAlbedoUvTransform;
        uniform float uColorMapSize;
        uniform float uAlbedoMapSize;
        uniform float uColorSmoothness;
        uniform float uRoughness;
        uniform float uRegolithFactor;
        uniform float uReliefStrength;
        uniform float uNormalSharpness;
        uniform float uMicroBumpStrength;
        uniform float uSelfShadowStrength;
        uniform vec3 uRadii;
        uniform sampler2D uDetailMap;
        uniform bool uHasDetailMap;
        uniform float uDetailStrength;
        uniform vec4 uSourceUvRect;
        uniform float uProceduralStrength;
        uniform int uSurfaceMode;
        uniform float uTime;
        uniform vec4 uEclipseOccluder;
        uniform vec3 uEclipseSunDirLocal;
        uniform vec3 uEclipseParams;
        uniform float uCutawayEnabled;
        #ifdef USE_EARTH_OCEAN
        uniform sampler2D uNightLightsMap;
        uniform bool uHasNightLights;
        uniform bool uHasPerTileNightLights;
        uniform float uNightLightsIntensity;
        uniform sampler2D uCloudMap;
        uniform bool uHasCloudMap;
        uniform sampler2D uLiveCloudMap;
        uniform bool uUseLiveClouds;
        uniform float uCloudDrift;
        uniform float uCloudShadowStrength;
        uniform sampler2D uSeasonsMap;
        uniform bool uHasSeasonsMap;
        uniform float uSeasonMonth;
        #endif

        varying vec3 vViewSunDir;
        varying vec2 vUv;
        varying vec2 vFaceUv;
        varying vec3 vTangentU;
        varying vec3 vTangentV;
        varying vec3 vRadialDir;
        varying vec3 vViewPosition;
        varying float vLocalDist;
        varying vec3 vLocalSurfacePos;
        varying vec3 vSpherePos;
        varying float vSkirt;

        ${Cr}

        #ifdef USE_EARTH_OCEAN
        // Samples a single month cell (mIdx in 0..11) from the 4x3 padded 4096x2048 NASA BMNG seasonal atlas.
        // Each 1024x512 cell has a 4-px periodic/clamped gutter (inner 1016x504) -> zero seam or cross-month bleed!
        vec3 sampleEarthSeason(float mIdx, float eqU, float eqV) {
          float col = mod(mIdx, 4.0);
          float row = floor(mIdx * 0.25);
          vec2 px = vec2(col * 1024.0 + 4.5 + eqU * 1015.0, row * 512.0 + 4.5 + eqV * 503.0);
          return texture2D(uSeasonsMap, px / vec2(4096.0, 2048.0)).rgb;
        }
        #endif

        // Fast 4-tap GPU Cubic B-Spline texture filter (Sigg & Hadwiger 2005)
        vec4 sampleBicubicBSpline(sampler2D tex, vec2 uv, float texSize) {
          vec2 tc = uv * texSize - 0.5;
          vec2 f = fract(tc);
          vec2 tcBase = tc - f;

          vec2 f2 = f * f;
          vec2 f3 = f2 * f;

          vec2 w0 = (1.0 / 6.0) * (1.0 - f) * (1.0 - f) * (1.0 - f);
          vec2 w1 = (1.0 / 6.0) * (3.0 * f3 - 6.0 * f2 + 4.0);
          vec2 w2 = (1.0 / 6.0) * (-3.0 * f3 + 3.0 * f2 + 3.0 * f + 1.0);
          vec2 w3 = (1.0 / 6.0) * f3;

          vec2 s0 = w0 + w1;
          vec2 s1 = w2 + w3;
          vec2 t0 = -1.0 + w1 / s0;
          vec2 t1 =  1.0 + w3 / s1;

          vec2 uv0 = (tcBase + 0.5 + t0) / texSize;
          vec2 uv1 = (tcBase + 0.5 + t1) / texSize;

          vec4 c00 = texture2D(tex, vec2(uv0.x, uv0.y));
          vec4 c10 = texture2D(tex, vec2(uv1.x, uv0.y));
          vec4 c01 = texture2D(tex, vec2(uv0.x, uv1.y));
          vec4 c11 = texture2D(tex, vec2(uv1.x, uv1.y));

          return (c00 * s0.x + c10 * s1.x) * s0.y + (c01 * s0.x + c11 * s1.x) * s1.y;
        }

        // Smooth color sampling:
        // 0.0      -> standard hardware bilinear
        // 0.0..1.0 -> blend toward C2 Cubic B-Spline
        // 1.0..3.0 -> wider shift-invariant de-blocking filter (melts 4x4 ETC1S blocks inside 4px gutter)
        vec4 sampleColorSmooth(sampler2D tex, vec2 uv, float texSize, float smoothness) {
          vec4 result = texture2D(tex, uv);
          if (smoothness > 0.001) {
            vec4 cubic = sampleBicubicBSpline(tex, uv, texSize);
            if (smoothness < 1.0) {
              result = mix(result, cubic, smoothness);
            } else {
              float extra = min(smoothness - 1.0, 2.0);
              float r = extra * 1.25 / texSize;
              // 4 diagonal hardware-bilinear taps match an 8-tap ring at 33% lower texture bandwidth
              vec4 ring = (
                texture2D(tex, uv + vec2( r,  r)) +
                texture2D(tex, uv + vec2(-r,  r)) +
                texture2D(tex, uv + vec2( r, -r)) +
                texture2D(tex, uv + vec2(-r, -r))
              ) * 0.25;
              result = mix(cubic, ring, min(extra * 0.65, 0.8));
            }
          }
          return result;
        }

        // Seamless power-of-2 detail octave sample (RG = tangent normal XY, B = zero-mean grain).
        // Because scale = 2^(oct - zoom) is an exact integer >= 4 across every tile,
        // both unrotated and 90-deg-rotated UVs match seamlessly across all tile and LOD borders
        // while preserving full float32 precision down to centimeter landing altitudes.
        void sampleRegolithOctave(
          vec2 baseUv,
          float oct,
          float zoom,
          float parity,
          vec3 tU,
          vec3 tV,
          out vec3 nPerturb,
          out float grain
        ) {
          float scale = exp2(clamp(oct - zoom, 0.0, 12.0));
          vec2 p = baseUv * scale;
          bool rot90 = parity > 0.5;
          vec2 uv = rot90 ? vec2(p.y, -p.x) : p;
          vec3 d = texture2D(uDetailMap, uv).rgb * 2.0 - 1.0;

          // Match tangent-space derivative rotation exactly so sunlight stays physically aligned
          float du = rot90 ? -d.y : d.x;
          float dv = rot90 ?  d.x : d.y;
          nPerturb = -(tU * du + tV * dv);
          grain = d.z;
        }

        void main() {
          #include <logdepthbuf_fragment>
          if (uCutawayEnabled > 0.5) {
            if (vSpherePos.x > 0.0 && vSpherePos.y > 0.0 && vSpherePos.z > 0.0) {
              discard;
            }
            if (vSkirt > 0.001 && vSpherePos.x > -0.002 && vSpherePos.y > -0.002 && vSpherePos.z > -0.002) {
              discard;
            }
          }

          // Map tile-local vUv into real source tile UV space (identity for real tiles)
          vec2 srcUv = uSourceUvRect.xy + vUv * uSourceUvRect.z;

          // Face-specific UV transformation for polar faces (computed once for albedo + color)
          int face = int(uTileParams.x + 0.5);
          int polarMode = int(uPolarUvMode + 0.5);
          vec2 texUv = vec2(srcUv.x, 1.0 - srcUv.y);
          vec2 detailUv = vec2(vUv.x, 1.0 - vUv.y);

          if (face == 2 || face == 5) {
            if (polarMode == 0) texUv = vec2(srcUv.x, 1.0 - srcUv.y);
            else if (polarMode == 1) texUv = vec2(srcUv.x, srcUv.y);
            else if (polarMode == 2) texUv = vec2(1.0 - srcUv.x, srcUv.y);
            else if (polarMode == 3) texUv = vec2(1.0 - srcUv.x, 1.0 - srcUv.y);
            else if (polarMode == 4) texUv = vec2(srcUv.y, srcUv.x);
            else if (polarMode == 5) texUv = vec2(1.0 - srcUv.y, srcUv.x);
            else if (polarMode == 6) texUv = vec2(srcUv.y, 1.0 - srcUv.x);
            else if (polarMode == 7) texUv = vec2(1.0 - srcUv.y, 1.0 - srcUv.x);
            else if (polarMode == 8) {
              gl_FragColor = vec4(vUv.x, vUv.y, 0.0, 1.0);
              return;
            }
          }

          // Fetch albedo once (shared by ROI procedural gate + pan-sharpening to avoid duplicate fetch)
          vec2 albedoUv = texUv * uAlbedoUvTransform.x + uAlbedoUvTransform.y;
          vec4 albedoSample = uHasAlbedo ? texture2D(uAlbedoMap, albedoUv) : vec4(1.0);

          // 1. PER-FRAGMENT CRISP HYBRID DEM NORMALS (Half-Texel + 3x3 Scharr) + S2 CUBE-EDGE CONTINUITY
          vec3 normal;
          float fHDim = max(uHeightMapSize, 4.0);
          float fHSpan = max(fHDim - 3.0, 1.0);
          float fRealSourceZoom = uSourceUvRect.w;
          bool fIsIntPaddedDem = !uDemUvExact && fRealSourceZoom <= 6.5;
          float fHInner = fIsIntPaddedDem ? (fHSpan * (fHDim / (fHDim + 1.0))) : fHSpan;
          vec2 fHUv = fIsIntPaddedDem
            ? (vec2(srcUv.x, 1.0 - srcUv.y) * (fHDim - 4.0) + 2.5) / fHDim
            : (vec2(srcUv.x, 1.0 - srcUv.y) * fHSpan + 1.5) / fHDim;
          float fTs = 1.0 / fHDim;
          float fHRange = uMaxHeight - uMinHeight;
          float fBaseHeightMeters = 0.0;
          float fCurvContrast = 1.0;

          if (uDisableHeightmap) {
            normal = normalize(cross(vTangentU, vTangentV));
          } else {
            float hDim = fHDim;
            float hInner = fHInner;
            float realSourceZoomF = fRealSourceZoom;
            vec2 hUv = fHUv;
            float ts = fTs;
            float hRange = fHRange;
            float hCenterNorm = unpackHeight(texture2D(uHeightMap, hUv));
            fBaseHeightMeters = uMinHeight + hCenterNorm * hRange;

            // Note: +u is +ts in hUv.x; +v (higher vUv.y) is -ts in hUv.y
            float h_mu_pv = unpackHeight(texture2D(uHeightMap, hUv + vec2(-ts, -ts)));
            float h_0_pv  = unpackHeight(texture2D(uHeightMap, hUv + vec2(0.0, -ts)));
            float h_pu_pv = unpackHeight(texture2D(uHeightMap, hUv + vec2( ts, -ts)));

            float h_mu_0  = unpackHeight(texture2D(uHeightMap, hUv + vec2(-ts, 0.0)));
            float h_pu_0  = unpackHeight(texture2D(uHeightMap, hUv + vec2( ts, 0.0)));

            float h_mu_mv = unpackHeight(texture2D(uHeightMap, hUv + vec2(-ts,  ts)));
            float h_0_mv  = unpackHeight(texture2D(uHeightMap, hUv + vec2(0.0,  ts)));
            float h_pu_mv = unpackHeight(texture2D(uHeightMap, hUv + vec2( ts,  ts)));

            // Smooth 3x3 Scharr slope (2-texel span)
            float duScharr = ((3.0 * h_pu_mv + 10.0 * h_pu_0 + 3.0 * h_pu_pv) -
                              (3.0 * h_mu_mv + 10.0 * h_mu_0 + 3.0 * h_mu_pv)) * (hRange / 32.0) * uSourceUvRect.z;
            float dvScharr = ((3.0 * h_mu_pv + 10.0 * h_0_pv + 3.0 * h_pu_pv) -
                              (3.0 * h_mu_mv + 10.0 * h_0_mv + 3.0 * h_pu_mv)) * (hRange / 32.0) * uSourceUvRect.z;

            // Tight Half-Texel central difference (+/-0.5 texel = 1-texel span) + zero-fetch DEM Slope Unsharp Mask:
            // (duHalf - duScharr) isolates real high-frequency crater rims, terrace steps & central peaks directly
            // from LOLA/MOLA elevation data while staying 0 on flat plains!
            float du = duScharr;
            float dv = dvScharr;
            float srcTileUvSizeF = 1.0 / pow(2.0, realSourceZoomF);
            float faceTexelUvF = srcTileUvSizeF / hInner;
            float faceEdgeC = min(min(vFaceUv.x, 1.0 - vFaceUv.x), min(vFaceUv.y, 1.0 - vFaceUv.y));
            float curvEdgeAtten = smoothstep(0.0, 2.0 * faceTexelUvF, faceEdgeC);
            if (uNormalSharpness > 0.001) {
              float hs = 0.5 * ts;
              float h_pu_h = unpackHeight(texture2D(uHeightMap, hUv + vec2( hs, 0.0)));
              float h_mu_h = unpackHeight(texture2D(uHeightMap, hUv + vec2(-hs, 0.0)));
              float h_pv_h = unpackHeight(texture2D(uHeightMap, hUv + vec2(0.0, -hs)));
              float h_mv_h = unpackHeight(texture2D(uHeightMap, hUv + vec2(0.0,  hs)));
              float duHalf = (h_pu_h - h_mu_h) * hRange * uSourceUvRect.z;
              float dvHalf = (h_pv_h - h_mv_h) * hRange * uSourceUvRect.z;
              float sharp = clamp(uNormalSharpness, 0.0, 1.0);
              float unsharp = sharp * 0.52 * curvEdgeAtten;
              du = mix(duScharr, duHalf, sharp) + (duHalf - duScharr) * unsharp;
              dv = mix(dvScharr, dvHalf, sharp) + (dvHalf - dvScharr) * unsharp;
            }

            // S2 CUBE-FACE BOUNDARY CONTINUITY (Exact Gram-Schmidt Identity):
            // Across any S2 cube-face edge (vFaceUv.x or .y near 0 or 1), the two faces' cross-edge
            // tangents bend symmetrically: T_vA = T_perp + k*T_u and T_vB = T_perp - k*T_u, so the
            // centered height difference across the shared gutter lies strictly along T_perp = 0.5*(T_vA + T_vB)!
            // Orthogonalizing the cross-edge tangent to the edge tangent within ~1.2 source texels of
            // each cube-face edge makes dPu, dPv, and normal 100% mathematically identical on both faces
            // with ZERO extra texture fetches and ZERO curvature lag across crater rims.
            float wFaceU = clamp(1.0 - min(vFaceUv.x, 1.0 - vFaceUv.x) / faceTexelUvF, 0.0, 1.0);
            float wFaceV = clamp(1.0 - min(vFaceUv.y, 1.0 - vFaceUv.y) / faceTexelUvF, 0.0, 1.0);
            vec3 effTanU = vTangentU;
            vec3 effTanV = vTangentV;
            if (wFaceV > 0.001) {
              float uu = max(dot(vTangentU, vTangentU), 1e-12);
              vec3 tanVPerp = vTangentV - vTangentU * (dot(vTangentV, vTangentU) / uu);
              effTanV = mix(vTangentV, tanVPerp, wFaceV);
            }
            if (wFaceU > 0.001) {
              float vv = max(dot(vTangentV, vTangentV), 1e-12);
              vec3 tanUPerp = vTangentU - vTangentV * (dot(vTangentU, vTangentV) / vv);
              effTanU = mix(vTangentU, tanUPerp, wFaceU);
            }

            // Add exact zoom-invariant physical slopes from 3D procedural hills & micro-craters on close landing approach
            #ifdef USE_LANDING_DETAIL
            float fragRadiusScale = max(((uRadii.x + uRadii.y + uRadii.z) / 3.0) / 1737400.0, 1e-4);
            if (uProceduralStrength > 0.001 && vLocalDist < 115000.0 * fragRadiusScale) {
              float zoom = uTileParams.y;
              float tx = uTileParams.z;
              float ty = uTileParams.w;

              // Compute physical meters per tile-texel (scale-invariant via vRadialDir) so finite-difference
              // normals match seamlessly across L6, L7, L8..L11 with zero subdivision pop!
              float radialLen = max(length(vRadialDir), 1e-12);
              float texelMetersU = max(length(vTangentU) / radialLen, 0.01 * fragRadiusScale);
              float texelMetersV = max(length(vTangentV) / radialLen, 0.01 * fragRadiusScale);
              float stepMeters = clamp(vLocalDist * 0.0005, 0.35 * fragRadiusScale, 16.0 * fragRadiusScale);
              float stepTexU = stepMeters / texelMetersU;
              float stepTexV = stepMeters / texelMetersV;
              float epsU = stepTexU / hInner;
              float epsV = stepTexV / hInner;

              float realSourceZoom = uSourceUvRect.w;
              float procRoiGateF = (uHasAlbedo && realSourceZoom > 6.5) ? albedoSample.a : 0.0;
              float effectiveSourceZoom = mix(realSourceZoom, 6.0, procRoiGateF);
              float craterWeightF = (uSurfaceMode == 0) ? (uHasAlbedo ? 1.0 : 0.52) : 0.0;
              // 3-tap forward difference (25% smaller FXC IR & faster fragment cost than 4-tap central diff)
              if (effectiveSourceZoom < 11.5 || vLocalDist < 2200.0 * fragRadiusScale) {
                float hp_0  = evalProceduralLandingHeight(zoom, tx, ty, vUv.x, vUv.y, vLocalDist, uProceduralStrength, effectiveSourceZoom, fragRadiusScale, craterWeightF);
                float hp_pu = evalProceduralLandingHeight(zoom, tx, ty, vUv.x + epsU, vUv.y, vLocalDist, uProceduralStrength, effectiveSourceZoom, fragRadiusScale, craterWeightF);
                float hp_pv = evalProceduralLandingHeight(zoom, tx, ty, vUv.x, vUv.y + epsV, vLocalDist, uProceduralStrength, effectiveSourceZoom, fragRadiusScale, craterWeightF);
                du += (hp_pu - hp_0) / stepTexU;
                dv += (hp_pv - hp_0) / stepTexV;
                // Note: do NOT add procedural crater depth into fBaseHeightMeters for uHeightMap-only
                // raymarch selfShadow, because uHeightMap doesn't contain procedural bowls (which would
                // cast false shadows across sunlit crater floors).
              }
            }
            #endif

            vec3 dPu = effTanU + vRadialDir * (du * uReliefStrength);
            vec3 dPv = effTanV + vRadialDir * (dv * uReliefStrength);
            normal = normalize(cross(dPu, dPv));

            // Subtle zoom-invariant Crater Rim Curvature & Cavity AO (0 extra texture fetches!):
            // Convex crater rims catch slightly more light; concave wall toes / bowl floors darken slightly.
            float radialLenC = max(length(vRadialDir), 1e-12);
            float srcTexelMeters = max(
              0.5 * (length(vTangentU) + length(vTangentV)) / (radialLenC * max(uSourceUvRect.z, 1e-4)),
              1.0
            );
            float laplacianM = (hCenterNorm - 0.25 * (h_pu_0 + h_mu_0 + h_0_pv + h_0_mv)) * hRange;
            float curvNorm = clamp(laplacianM / max(srcTexelMeters * 0.20, 1.5), -1.0, 1.0);
            fCurvContrast = 1.0 + curvNorm * 0.22 * curvEdgeAtten;
          }

          // 2. COLOR & ALBEDO PAN-SHARPENING (+ LUMINANCE MICRO-BUMP & ZOOM-ADAPTIVE CHROMA DE-BLOCKING)
          const vec3 W = vec3(0.2126, 0.7152, 0.0722);
          vec2 colorUv = texUv * uColorUvTransform.x + uColorUvTransform.y;
          float zoomOversample = 1.0 / max(uSourceUvRect.z, 1e-4);
          bool isLunarAlbedo = uHasAlbedo && (uSurfaceMode == 0);
          float effSmooth = isLunarAlbedo ? uColorSmoothness : min(uColorSmoothness * 0.25, 0.75);

          // Compute Earth water mask FIRST on unwarped colorUv so coastlines stay geographically exact!
          // Uses a compact 4-tap (2x2) C1 Hermite filter on 4x4 ETC1S block centers + full-res 1x1
          // luminance pinning: identical silky-smooth shorelines with 5x faster D3D11/ANGLE shader compile!
          float waterMask = 0.0;
          #ifdef USE_EARTH_OCEAN
          {
            float texSz = max(uColorMapSize, 64.0);
            float step4 = 4.0 / texSz;
            vec2 bc4 = (colorUv * texSz) / 4.0 - 0.5;
            vec2 i4 = floor(bc4);
            vec2 f4 = fract(bc4);
            vec2 s4 = f4 * f4 * (3.0 - 2.0 * f4); // C1 smoothstep Hermite weights
            vec2 uv00 = (i4 + 0.5) * step4;

            float b00 = evalEarthWaterMask(texture2D(uColorMap, uv00).rgb, fBaseHeightMeters);
            float b10 = evalEarthWaterMask(texture2D(uColorMap, uv00 + vec2(step4, 0.0)).rgb, fBaseHeightMeters);
            float b01 = evalEarthWaterMask(texture2D(uColorMap, uv00 + vec2(0.0, step4)).rgb, fBaseHeightMeters);
            float b11 = evalEarthWaterMask(texture2D(uColorMap, uv00 + vec2(step4, step4)).rgb, fBaseHeightMeters);
            float maskBlock = mix(mix(b00, b10, s4.x), mix(b01, b11, s4.x), s4.y);

            vec3 linRgbCenter = texture2D(uColorMap, colorUv).rgb;
            float maskFine = evalEarthWaterMask(linRgbCenter, fBaseHeightMeters);
            float coarseWeight = smoothstep(1.1, 4.0, zoomOversample);
            float maskAvg = mix(maskFine, maskBlock, coarseWeight);

            // Pin shoreline cleanly using full-res 1x1 luminance AND eliminate dark ocean-contaminated
            // shoreline fringes (where bright desert sand bleeds Red into dark ocean pixels in ETC1S/bilinear).
            float lum1x1 = dot(linRgbCenter, W);
            float lumWater = smoothstep(0.062, 0.014, lum1x1);
            float nearCoastSea = smoothstep(0.02, 0.25, max(maskBlock, maskFine)) * smoothstep(35.0, 2.0, fBaseHeightMeters);
            float inCoastBand = smoothstep(0.02, 0.35, maskAvg) * (1.0 - smoothstep(0.65, 0.98, maskAvg));
            float combinedMask = mix(maskAvg, lumWater, inCoastBand * 0.62 * coarseWeight);
            // Any dark pixel (lum < ~0.045) immediately adjacent to sea at coastal elevation is ocean,
            // preventing pitch-black jagged outlines around desert coastlines & islands (e.g. Kerkennah/Djerba).
            combinedMask = max(combinedMask, lumWater * nearCoastSea);

            float coastWobble = 0.0;
            if (zoomOversample > 2.0 && inCoastBand > 0.01) {
              vec2 cw1 = procGridCoord(12.0, uTileParams.y, uTileParams.z, uTileParams.w, vUv.x, vUv.y);
              coastWobble = procValueNoise(cw1, 41.0) * 0.04 * smoothstep(2.0, 8.0, zoomOversample);
            }
            waterMask = smoothstep(0.20, 0.72, combinedMask + coastWobble);
          }
          #endif

          // Mid-frequency Fractal UV Domain Warping on deep virtual zoom (L7-L11, non-albedo worlds & Earth land):
          // Organically breaks up blurry coarse biome/geology color borders into natural fractal edges using
          // real neighboring terrain colors so color transitions match the crispness of the micro-detail!
          vec2 sampleColorUv = colorUv;
          float midFbm = 0.0;
          #if defined(USE_LANDING_DETAIL) && !defined(USE_HAS_ALBEDO)
          if (zoomOversample > 1.35 && waterMask < 0.02) {
            float warpFade = smoothstep(1.35, 5.5, zoomOversample);
            float faceEdgeW = min(min(vFaceUv.x, 1.0 - vFaceUv.x), min(vFaceUv.y, 1.0 - vFaceUv.y));
            float tileEdgeW = min(min(srcUv.x, 1.0 - srcUv.x), min(srcUv.y, 1.0 - srcUv.y));
            float safeWarp = warpFade * smoothstep(0.0, 0.0025, faceEdgeW) * smoothstep(0.0, 0.015, tileEdgeW);
            #ifdef USE_EARTH_OCEAN
            safeWarp *= (1.0 - smoothstep(0.0, 0.02, waterMask));
            #endif
            if (safeWarp > 0.001) {
              float zWarp = uTileParams.y;
              float txW = uTileParams.z;
              float tyW = uTileParams.w;
              float baseOct = uSourceUvRect.w + 7.0;
              vec2 gW1 = procGridCoord(baseOct, zWarp, txW, tyW, vUv.x, vUv.y);
              vec2 gW2 = procGridCoord(baseOct + 2.0, zWarp, txW, tyW, vUv.x, vUv.y);
              float wx1 = procValueNoise(gW1, 13.0);
              float wy1 = procValueNoise(gW1, 29.0);
              float wx2 = procValueNoise(gW2 + vec2(wx1, wy1) * 0.45, 57.0);
              float wy2 = procValueNoise(gW2 + vec2(-wy1, wx1) * 0.45, 83.0);
              vec2 warpVec = vec2(wx1 * 0.68 + wx2 * 0.32, wy1 * 0.68 + wy2 * 0.32);
              midFbm = wx2 * 0.6 + wy1 * 0.4;
              float maxDispUv = 0.95 / max(uColorMapSize, 64.0);
              sampleColorUv = clamp(
                colorUv + warpVec * (maxDispUv * safeWarp),
                vec2(uColorUvTransform.y),
                vec2(uColorUvTransform.y + uColorUvTransform.x)
              );
            }
          }
          #endif

          vec4 texColor = sampleColorSmooth(uColorMap, sampleColorUv, uColorMapSize, effSmooth);
          vec3 finalColor = texColor.rgb;
          #ifdef USE_EARTH_OCEAN
          if (waterMask > 0.001) {
            float shoreRim = smoothstep(0.02, 0.40, waterMask) * (1.0 - smoothstep(0.40, 0.85, waterMask));
            finalColor *= (1.0 + shoreRim * 0.85);
          }
          #endif

          #ifdef USE_HAS_ALBEDO
            if (uEnablePanSharpening) {
              vec4 albedo = albedoSample;
              float lumC = dot(finalColor, W);
              float lumA = dot(albedo.rgb, W);

              // At ultra-close landing altitudes (<45 km), gently suppress upscaled 8K ETC1S chroma blotches
              // and lean more on the high-res linear albedo to keep L6 parent borders clean.
              float closeBlend = 1.0 - smoothstep(5000.0, 45000.0, vLocalDist);
              finalColor = mix(finalColor, vec3(lumC), closeBlend * 0.45);

              // Albedo is linear reflectance (0..1); compress dynamic range gently and transfer detail to color
              float detailedLuma = pow(max(lumA, 0.0), 0.55);
              float ratio = detailedLuma / max(lumC, 0.002);
              float panMix = mix(0.65, 0.85, closeBlend);
              ratio = mix(1.0, ratio, panMix);
              ratio = clamp(ratio, 0.5, 2.2);
              finalColor *= ratio;
            }

            // High-frequency micro-bump + zero-fetch Unsharp Mask from 512px LRO WAC albedo (2x sharper than DEM!)
            if (uMicroBumpStrength > 0.001) {
              float aStep = 0.65 / max(uAlbedoMapSize, 64.0);
              float a_pu = dot(texture2D(uAlbedoMap, albedoUv + vec2( aStep, 0.0)).rgb, W);
              float a_mu = dot(texture2D(uAlbedoMap, albedoUv + vec2(-aStep, 0.0)).rgb, W);
              float a_pv = dot(texture2D(uAlbedoMap, albedoUv + vec2(0.0, -aStep)).rgb, W);
              float a_mv = dot(texture2D(uAlbedoMap, albedoUv + vec2(0.0,  aStep)).rgb, W);

              // Attenuate right on S2 cube-face boundaries (~2 source texels) AND tile borders (~1.5 color texels)
              // so independent 4x4 KTX2/ETC1S block borders never get amplified into a faint hairline seam!
              float srcTileUvSizeA = 1.0 / pow(2.0, fRealSourceZoom);
              float faceTexelUvA = srcTileUvSizeA / max(uAlbedoMapSize - 8.0, 64.0);
              float faceEdgeMin = min(min(vFaceUv.x, 1.0 - vFaceUv.x), min(vFaceUv.y, 1.0 - vFaceUv.y));
              float tileEdgeMinA = min(min(srcUv.x, 1.0 - srcUv.x), min(srcUv.y, 1.0 - srcUv.y));
              float edgeAtten =
                smoothstep(0.0, 2.0 * faceTexelUvA, faceEdgeMin) *
                smoothstep(0.0, 1.5 / max(uAlbedoMapSize, 64.0), tileEdgeMinA);
              float dAu = (a_pu - a_mu) * uMicroBumpStrength * edgeAtten;
              float dAv = (a_pv - a_mv) * uMicroBumpStrength * edgeAtten;
              normal = normalize(normal - normalize(vTangentU) * dAu - normalize(vTangentV) * dAv);

              // Subtle real-albedo unsharp mask (0 extra texture fetches!): sharpens crater-wall terraces & rays
              float lumCenterA = dot(albedoSample.rgb, W);
              float lumAvgA = 0.25 * (a_pu + a_mu + a_pv + a_mv);
              float aSharp = clamp((lumCenterA - lumAvgA) * 1.45 * edgeAtten, -0.18, 0.22);
              finalColor *= (1.0 + aSharp);
            }
          #else
            // Non-Moon planetary bodies:
            // 1. Zoom-adaptive Chroma De-Blocking melts 4x4 ETC1S color blotches on close virtual zoom (L7-L11)
            //    while keeping luminance structure razor-sharp!
            if (zoomOversample > 1.25 && uColorSmoothness > 0.25) {
              float chromaBlend = smoothstep(1.25, 4.5, zoomOversample) * 0.88;
              float rC = clamp(log2(zoomOversample) * 1.15, 0.8, 3.2) / max(uColorMapSize, 64.0);
              vec3 cRing = (
                texture2D(uColorMap, sampleColorUv + vec2( rC,  rC)).rgb +
                texture2D(uColorMap, sampleColorUv + vec2(-rC,  rC)).rgb +
                texture2D(uColorMap, sampleColorUv + vec2( rC, -rC)).rgb +
                texture2D(uColorMap, sampleColorUv + vec2(-rC, -rC)).rgb
              ) * 0.25;
              float lumSharp = dot(finalColor, W);
              float lumRing = dot(cRing, W);
              vec3 chromaSharp = finalColor - vec3(lumSharp);
              vec3 chromaSmooth = cRing - vec3(lumRing);
              finalColor = max(vec3(0.0), vec3(lumSharp) + mix(chromaSharp, chromaSmooth, chromaBlend));
            }

            // 2. High-frequency Luminance Micro-Bump + Unsharp Mask from 512px uColorMap (brings Mars,
            //    Mercury, Ceres, Vesta, Phobos & all moons up to lunar crispness!)
            // On Earth, fade micro-bump cleanly out before the shoreline so land-vs-water contrast never
            // creates an artificial embossed rim along beaches.
            float landWeight = (uSurfaceMode == 1) ? smoothstep(0.35, 0.0, waterMask) : (1.0 - waterMask);
            if (uMicroBumpStrength > 0.001 && landWeight > 0.01) {
              float cStep = 0.65 / max(uColorMapSize, 64.0);
              float c_pu = dot(texture2D(uColorMap, sampleColorUv + vec2( cStep, 0.0)).rgb, W);
              float c_mu = dot(texture2D(uColorMap, sampleColorUv + vec2(-cStep, 0.0)).rgb, W);
              float c_pv = dot(texture2D(uColorMap, sampleColorUv + vec2(0.0, -cStep)).rgb, W);
              float c_mv = dot(texture2D(uColorMap, sampleColorUv + vec2(0.0,  cStep)).rgb, W);

              // Attenuate cleanly within ~2 source texels of S2 cube-face boundaries (avoiding wide
              // 26-texel blur bands at Z7) and ~1.5 texels of each tile border so ETC1S 4x4 block edges
              // are never amplified by micro-bump/unsharp-mask into a faint hairline tile seam!
              float srcTileUvSizeC = 1.0 / pow(2.0, fRealSourceZoom);
              float faceTexelUvC = srcTileUvSizeC / max(uColorMapSize - 8.0, 64.0);
              float faceEdgeMin = min(min(vFaceUv.x, 1.0 - vFaceUv.x), min(vFaceUv.y, 1.0 - vFaceUv.y));
              float tileEdgeMinC = min(min(srcUv.x, 1.0 - srcUv.x), min(srcUv.y, 1.0 - srcUv.y));
              float edgeAtten =
                smoothstep(0.0, 2.0 * faceTexelUvC, faceEdgeMin) *
                smoothstep(0.0, 1.5 / max(uColorMapSize, 64.0), tileEdgeMinC) *
                landWeight;
              // Gently soften color micro-bump only at deep virtual oversampling so real L6/L5 details stay razor-sharp
              float oversampleAtten = 1.0 - smoothstep(5.0, 22.0, zoomOversample) * 0.42;
              float dCu = (c_pu - c_mu) * uMicroBumpStrength * edgeAtten * oversampleAtten;
              float dCv = (c_pv - c_mv) * uMicroBumpStrength * edgeAtten * oversampleAtten;
              normal = normalize(normal - normalize(vTangentU) * dCu - normalize(vTangentV) * dCv);

              float lumCenterC = dot(texColor.rgb, W);
              float lumAvgC = 0.25 * (c_pu + c_mu + c_pv + c_mv);
              float cSharp = clamp((lumCenterC - lumAvgC) * 1.55 * edgeAtten * oversampleAtten, -0.18, 0.24);
              finalColor *= (1.0 + cSharp);
            }
          #endif

          // 2b. ALTITUDE-ADAPTIVE MULTI-OCTAVE PROCEDURAL MICRO-DETAIL (masked off Earth oceans!)
          if (uHasDetailMap && uDetailStrength > 0.001 && waterMask < 0.99) {
            float viewDist = vLocalDist;
            float planetR = (uRadii.x + uRadii.y + uRadii.z) / 3.0;
            float relDist = viewDist / max(planetR, 1.0);
            vec3 rHatD = normalize(vRadialDir);
            float wallSlope = sqrt(max(0.0, 1.0 - pow(clamp(dot(normal, rHatD), -1.0, 1.0), 2.0)));
            float slopeBoost = smoothstep(0.14, 0.42, wallSlope);

            // Base detail ramps in smoothly as imagery texels approach screen resolution;
            // scale fade distance for global Z7+ worlds so real 81m/px imagery stays pristine twice as close.
            float detailResScale = exp2(-clamp(uSourceUvRect.w - 6.0, 0.0, 4.0));
            float baseFade = 1.0 - smoothstep(0.018 * detailResScale, 0.15 * detailResScale, relDist);
            float wallFade = (1.0 - smoothstep(0.03 * detailResScale, 0.22 * detailResScale, relDist)) * slopeBoost;
            float detailFade = max(baseFade, wallFade * 0.75) * (1.0 - waterMask);

            if (detailFade > 0.001) {
              float zoom = uTileParams.y;
              float faceArc = planetR * 1.5707963;
              // For non-albedo rocky worlds & Earth land, match crisp pixel-scale detail (~2.2x finer)
              // so L7-L11 virtual views stay razor-crisp instead of clamping to coarse tile scale!
              float freqDistMult = (!isLunarAlbedo && uSurfaceMode <= 1) ? 0.18 : 0.44;
              float logFreq = clamp(log2(faceArc / max(viewDist * freqDistMult, 1.8)), 8.0, 22.0);

              float octIdx = floor(logFreq * 0.5);
              float octFrac = fract(logFreq * 0.5);
              float octA = octIdx * 2.0;
              float octB = octA + 2.0;
              float octC = octA + 4.0;

              float wA = (1.0 - octFrac) * 0.58;
              float wB = 0.42;
              float wC = octFrac * 0.22;

              float pA = mod(octIdx, 2.0);
              float pB = 1.0 - pA;
              float pC = pA;

              vec3 tU = normalize(vTangentU);
              vec3 tV = normalize(vTangentV);

              vec3 nA; float gA;
              vec3 nB; float gB;
              vec3 nC; float gC;

              sampleRegolithOctave(detailUv, octA, zoom, pA, tU, tV, nA, gA);
              sampleRegolithOctave(detailUv, octB, zoom, pB, tU, tV, nB, gB);
              sampleRegolithOctave(detailUv, octC, zoom, pC, tU, tV, nC, gC);

              vec3 detailNorm = nA * wA + nB * wB + nC * wC;
              float detailGrain = gA * wA + gB * wB + gC * wC;

              // Craterless volcanic/ice worlds (Io, Europa, Venus) use subtler grain weighting;
              // rocky worlds & Earth land blend fine micro-relief smoothly with the domain-warped color.
              float modeScale = (uSurfaceMode == 0) ? 1.0 : ((uSurfaceMode == 1) ? 0.72 : 0.65);
              float virtualCrisp = (!isLunarAlbedo && uSurfaceMode <= 1)
                ? mix(1.0, (uSurfaceMode == 1) ? 1.18 : 1.45, smoothstep(1.3, 5.5, zoomOversample))
                : 1.0;
              float effDetail = detailFade * uDetailStrength * modeScale * virtualCrisp * (1.0 + 0.30 * slopeBoost);
              float normGain = (!isLunarAlbedo && uSurfaceMode <= 1) ? ((uSurfaceMode == 1) ? 0.16 : 0.28) : 0.21;
              float grainGain = (!isLunarAlbedo && uSurfaceMode <= 1) ? ((uSurfaceMode == 1) ? 0.11 : 0.17) : 0.11;
              normal = normalize(normal + detailNorm * (normGain * effDetail));
              // Couple fine grain with mid-frequency fBm soil/biome variation so detail never looks
              // like flat grey noise pasted over smooth color blobs!
              float combinedGrain = detailGrain * (grainGain * effDetail) + midFbm * (0.065 * detailFade);
              finalColor *= clamp(1.0 + combinedGrain, 0.80, 1.24);
              // Subtle natural chroma richness in micro-shadows on Earth land (avoids washed-out grey grain)
              if (uSurfaceMode == 1) {
                float lumG = dot(finalColor, W);
                float satLift = clamp(1.0 - combinedGrain * 0.85, 0.90, 1.14);
                finalColor = max(vec3(0.0), mix(vec3(lumG), finalColor, satLift));
              }
            }
          }

          // Apply subtle DEM curvature rim contrast & cavity AO (suppressed on Earth ocean!)
          finalColor *= mix(fCurvContrast, 1.0, waterMask);

          // 2c. EARTH 12-MONTH NASA BLUE MARBLE SEASONAL CYCLE (Snowpack, Tundra & Vegetation Greening)
          // Transfers real monthly MODIS color & winter snow cover onto our crisp 500m July base (world.200407)
          // while preserving 100% of 500m coastlines, rivers, conifer forests & alpine ridges!
          #ifdef USE_EARTH_OCEAN
          vec3 earthSp = normalize(vSpherePos);
          // GLTF(x, y, z) = ECEF(x, z, -y) -> lon = atan(-z, x), lat = asin(y)
          float earthEqU = atan(-earthSp.z, earthSp.x) * (0.5 / PI) + 0.5;
          // KTX2 flipY=false: row 0 (+90N) sits at v=0.0, South Pole (-90S) at v=1.0
          float earthEqV = 0.5 - asin(clamp(earthSp.y, -1.0, 1.0)) / PI;

          if (uHasSeasonsMap && waterMask < 0.99) {
            float sm = mod(uSeasonMonth, 12.0);
            float distFromJuly = min(abs(sm - 6.0), 12.0 - abs(sm - 6.0));
            if (distFromJuly > 0.005) {
              float m0 = floor(sm);
              float m1 = mod(m0 + 1.0, 12.0);
              float mf = sm - m0;
              vec3 cTarget = mix(
                sampleEarthSeason(m0, earthEqU, earthEqV),
                sampleEarthSeason(m1, earthEqU, earthEqV),
                mf
              );
              vec3 cBase = sampleEarthSeason(6.0, earthEqU, earthEqV);

              float lumBase = dot(cBase, W);
              float lumTarget = dot(cTarget, W);
              // Ignore coarse-atlas ocean texels along narrow islands/peninsulas so 500m coasts stay pristine
              float validAtlasLand = smoothstep(0.004, 0.014, max(lumBase, lumTarget));

              // 1. Vegetation / soil seasonal hue & brightness shift (preserves 100% of 500m land detail)
              vec3 safeBase = max(cBase, vec3(0.016));
              vec3 colorRatio = clamp(cTarget / safeBase, vec3(0.38), vec3(2.65));
              vec3 vegShifted = finalColor * colorRatio;

              // 2. Winter snowpack accumulation (neutral-bright increase over dark forests/tundra)
              float maxT = max(cTarget.r, max(cTarget.g, cTarget.b));
              float minT = min(cTarget.r, min(cTarget.g, cTarget.b));
              float satTarget = (maxT - minT) / max(maxT, 0.01);
              float snowCover =
                smoothstep(0.055, 0.34, lumTarget - lumBase) *
                (1.0 - smoothstep(0.18, 0.44, satTarget));
              // Modulate winter snow with 500m underlying canopy/ridge texture so boreal forests & peaks stay crisp
              float fineLandLuma = dot(finalColor, W);
              float snowRelief = clamp(0.74 + 0.36 * smoothstep(0.005, 0.060, fineLandLuma), 0.70, 1.08);
              vec3 snowAlbedo = max(cTarget, vec3(0.24, 0.27, 0.32)) * snowRelief;
              vec3 seasonalLand = mix(vegShifted, snowAlbedo, snowCover);

              // 3. Southern-hemisphere summer snowmelt (where July had winter snow in Andes/Patagonia/NZ)
              float maxB = max(cBase.r, max(cBase.g, cBase.b));
              float minB = min(cBase.r, min(cBase.g, cBase.b));
              float satBase = (maxB - minB) / max(maxB, 0.01);
              float meltCover =
                smoothstep(0.08, 0.36, lumBase - lumTarget) *
                (1.0 - smoothstep(0.18, 0.44, satBase));
              if (meltCover > 0.001) {
                vec3 meltedAlbedo = cTarget * clamp(fineLandLuma / max(lumBase, 0.04), 0.58, 1.42);
                seasonalLand = mix(seasonalLand, meltedAlbedo, meltCover);
              }

              // Smoothly dissolve the coarse (~40 km/px) monthly seasonal snow atlas between 2,200 km and 550 km
              // BEFORE Auto-HD satellite tiles begin (~560 km), preventing blurry winter patches or a cloud-like
              // snow fade when zooming down into mountain terrain!
              float seasonDistFade = smoothstep(550000.0, 2200000.0, vLocalDist);
              float landWeightS = (1.0 - waterMask) * validAtlasLand * seasonDistFade;
              finalColor = mix(finalColor, seasonalLand, landWeightS);
            }
          }
          #endif

          // Earth ocean surface: replace underwater seabed normals with smooth spherical ocean + fine waves
          vec3 rHat = normalize(vRadialDir);
          #ifdef USE_EARTH_OCEAN
          if (waterMask > 0.001) {
            // Physical Beer-Lambert optical absorption in seawater: sunlight only subtly illuminates
            // very shallow coastal waters/reefs (0..~30 m) and decays smoothly & exponentially long
            // before the ~200 m continental-shelf drop-off (no sharp artificial shelf outline from orbit!).
            float depthM = max(0.0, -fBaseHeightMeters);
            float shallow = exp(-depthM / 28.0);
            vec3 shallowTint = vec3(0.008, 0.042, 0.068);
            vec3 deepOcean = mix(finalColor * vec3(0.76, 0.88, 1.08), vec3(0.0035, 0.015, 0.052), 0.48);
            vec3 oceanAlbedo = mix(deepOcean, mix(deepOcean, shallowTint, 0.28), shallow);
            finalColor = mix(finalColor, oceanAlbedo, waterMask);

            // Seamless orbital-to-LEO ocean ripples: pure smooth spherical water from high orbit (zero LOD seams),
            // fading in continuous tile-coherent wave swells as camera descends into Low Earth Orbit (<700 km).
            float waveAmp = smoothstep(700000.0, 35000.0, vLocalDist) * 0.028;
            vec3 waterNormal = rHat;
            if (waveAmp > 0.0002) {
              vec3 tUw = normalize(vTangentU);
              vec3 tVw = normalize(vTangentV);
              float wZoom = uTileParams.y;
              float wTx = uTileParams.z;
              float wTy = uTileParams.w;
              vec2 wpA = procGridCoord(15.0, wZoom, wTx, wTy, vUv.x, vUv.y) + vec2(uTime * 0.04, -uTime * 0.03);
              vec2 wpB = procGridCoord(17.0, wZoom, wTx, wTy, vUv.x, vUv.y) + vec2(-uTime * 0.07, uTime * 0.05);
              float wx = procValueNoise(wpA, 3.0) * 0.65 + procValueNoise(wpB, 17.0) * 0.35;
              float wy = procValueNoise(wpA + vec2(11.3, 5.7), 9.0) * 0.65 + procValueNoise(wpB + vec2(4.1, 9.2), 23.0) * 0.35;
              float faceEdgeW = min(min(vFaceUv.x, 1.0 - vFaceUv.x), min(vFaceUv.y, 1.0 - vFaceUv.y));
              float edgeAttenW = smoothstep(0.0, 0.002, faceEdgeW);
              waterNormal = normalize(rHat + (tUw * wx + tVw * wy) * (waveAmp * edgeAttenW));
            }
            normal = normalize(mix(normal, waterNormal, waterMask));
          }
          #endif

          // Show Normals Debug Mode (after micro-bump so debug reflects exact shading normal)
          if (uShowNormals) {
            gl_FragColor = vec4(normal * 0.5 + 0.5, 1.0);
            return;
          }

          vec4 color = vec4(finalColor, texColor.a);
          if (uColorByLevel) {
            color.rgb = mix(color.rgb, uLevelColor, 0.65);
          }

          // 3. PHYSICAL LUNAR REGOLITH LIGHTING (Oren-Nayar + Lommel-Seeliger backscatter)
          vec3 lightDir = normalize(vViewSunDir);
          vec3 viewDir = normalize(vViewPosition);

          float NdotL = max(dot(normal, lightDir), 0.0);
          float NdotV = max(dot(normal, viewDir), 0.0);

          // Oren-Nayar rough diffuse (dusty regolith / rocky planets)
          float sigma2 = uRoughness * uRoughness;
          float A = 1.0 - 0.5 * (sigma2 / (sigma2 + 0.33));
          float B = 0.45 * (sigma2 / (sigma2 + 0.09));

          vec3 L_perp = lightDir - normal * NdotL;
          vec3 V_perp = viewDir - normal * NdotV;
          float lenL2 = dot(L_perp, L_perp);
          float lenV2 = dot(V_perp, V_perp);
          float cosPhi = (lenL2 > 1e-6 && lenV2 > 1e-6)
            ? max(0.0, dot(L_perp * inversesqrt(lenL2), V_perp * inversesqrt(lenV2)))
            : 0.0;

          float minDot = min(NdotL, NdotV);
          float maxDot = max(NdotL, NdotV);
          float sinAlpha = sqrt(max(0.0, 1.0 - minDot * minDot));
          float tanBeta = sqrt(max(0.0, 1.0 - maxDot * maxDot)) / max(maxDot, 0.001);
          float orenNayar = NdotL * (A + B * cosPhi * sinAlpha * tanBeta);

          // Lommel-Seeliger backscatter (authentic bright full-disk lunar regolith + sharp terminator)
          float lommelSeeliger = (NdotL > 0.0) ? (2.0 * NdotL / max(NdotL + NdotV, 0.08)) : 0.0;

          // Smooth horizon self-shadow attenuation using geometric sphere normal so steep craters on the night side stay dark
          float geomNdotL = dot(rHat, lightDir);
          float terminatorMask = smoothstep(-0.08, 0.04, geomNdotL);

          // 3b. PHYSICAL HEIGHTMAP CRATER SELF-SHADOWING (8-step tangent-space raymarch; skipped on Earth oceans!)
          float selfShadow = 1.0;
          if (!uDisableHeightmap && uSelfShadowStrength > 0.001 && waterMask < 0.95 && NdotL > 0.002 && geomNdotL > 0.005 && geomNdotL < 0.72) {
            float radialLenS = max(length(vRadialDir), 1e-12);
            // Scale tile-space tangents into source-heightmap texel steps (for virtual L7-L11 sub-tiles)
            vec3 tUsrc = vTangentU / max(uSourceUvRect.z, 1e-4);
            vec3 tVsrc = vTangentV / max(uSourceUvRect.z, 1e-4);
            float uuS = dot(tUsrc, tUsrc);
            float vvS = dot(tVsrc, tVsrc);
            float uvS = dot(tUsrc, tVsrc);
            float detS = max(uuS * vvS - uvS * uvS, 1e-12);
            vec3 lTan = lightDir - rHat * geomNdotL;
            float luS = dot(lTan, tUsrc);
            float lvS = dot(lTan, tVsrc);
            // Source heightmap texels moved per unit of lightDir (note: +v is -hUv.y)
            vec2 rayTexDir = vec2(
              (vvS * luS - uvS * lvS) / detS,
              (uuS * lvS - uvS * luS) / detS
            );
            float texSpeed = max(length(rayTexDir) * radialLenS, 1e-9);
            vec2 rayDirNorm = rayTexDir / max(length(rayTexDir), 1e-12);
            vec2 stepDirUv = vec2(rayDirNorm.x, -rayDirNorm.y) * fTs;
            float dhPerTexel = geomNdotL / texSpeed; // meters of ray climb per 1 source heightmap texel

            // Symmetric Z6-tile-border reach limit:
            // Both sides of any shared tile boundary have identical distance (dEdgeU, dEdgeV) to that edge.
            // Smoothly tapering long raymarch steps that would cross out of the tile's own heightmap ensures
            // selfShadow is 100% C0-continuous across every tile boundary (zero straight shadow cutoffs!).
            float dEdgeU = min(srcUv.x, 1.0 - srcUv.x) * fHInner;
            float dEdgeV = min(srcUv.y, 1.0 - srcUv.y) * fHInner;
            float maxSymU = dEdgeU / max(abs(rayDirNorm.x), 1e-4);
            float maxSymV = dEdgeV / max(abs(rayDirNorm.y), 1e-4);
            float maxSymTex = min(maxSymU, maxSymV);

            // 8 exponentially spaced steps covering 0.9 .. 12.5 source heightmap texels (~150 m .. 2 km at Z6)
            float maxOcc = 0.0;
            float dTex = 0.9;
            float minUv = 1.5 * fTs;
            float maxUv = 1.0 - 1.5 * fTs;
            for (int si = 0; si < 8; si++) {
              vec2 sUv = fHUv + stepDirUv * dTex;
              if (sUv.x < minUv || sUv.x > maxUv || sUv.y < minUv || sUv.y > maxUv) break;
              float symWeight = smoothstep(dTex * 0.55, dTex * 1.35 + 1.0, maxSymTex);
              if (symWeight > 0.001) {
                float hSample = uMinHeight + unpackHeight(texture2D(uHeightMap, sUv)) * fHRange;
                float hRay = fBaseHeightMeters + dhPerTexel * dTex;
                float penumbra = 7.0 + dTex * 5.0;
                float occ = clamp((hSample - hRay - 3.0) / penumbra, 0.0, 1.0) * symWeight;
                maxOcc = max(maxOcc, occ);
              }
              dTex *= 1.46;
            }
            // Gently fade out near high sun so transition at 46 deg is invisible
            float elevFade = 1.0 - smoothstep(0.55, 0.72, geomNdotL);
            selfShadow = 1.0 - clamp(maxOcc, 0.0, 1.0) * clamp(uSelfShadowStrength, 0.0, 1.0) * elevFade;
          }

          // 3b2. ANALYTICAL PHYSICAL ECLIPSE SHADOW (Umbra / Antumbra / Penumbra + Highlight Overlay)
          // Casts exact real-time Moon shadow on Earth (solar eclipses) & Earth shadow on Moon (Blood Moon)!
          float eclipseFactor = 1.0;
          float bloodMoonGlow = 0.0;
          vec3 eclipseHighlightOverlay = vec3(0.0);
          if (uEclipseOccluder.w > 0.0 && geomNdotL > -0.05) {
            vec3 toOcc = uEclipseOccluder.xyz - vLocalSurfacePos;
            float tProj = dot(toOcc, uEclipseSunDirLocal);
            if (tProj > 0.0) {
              float perp2 = max(dot(toOcc, toOcc) - tProj * tProj, 0.0);
              float sepAng = sqrt(perp2) / tProj;
              float occAng = uEclipseOccluder.w / tProj;
              float sunAng = max(uEclipseParams.x, 1e-5);
              float outerAng = sunAng + occAng;
              float hl = clamp(uEclipseParams.z, 0.0, 1.0);
              if (sepAng < outerAng * 1.04) {
                float innerAng = abs(occAng - sunAng);
                float pen = clamp((sepAng - innerAng) / max(outerAng - innerAng, 1e-6), 0.0, 1.0);
                float penSmooth = pen * pen * (3.0 - 2.0 * pen);
                float coreVis = (occAng >= sunAng)
                  ? 0.0
                  : clamp(1.0 - (occAng * occAng) / (sunAng * sunAng), 0.0, 1.0);
                eclipseFactor = mix(coreVis, 1.0, penSmooth);

                // Highlight Mode: amplify shadow visibility + crisp scientific umbra/penumbra rings!
                if (hl > 0.01 && uEclipseParams.y < 0.5) {
                  float boostedShadow = pow(clamp(eclipseFactor, 0.0, 1.0), 2.1);
                  // Deepen core shadow spot so even annular/thin paths stand out dramatically from orbit
                  float coreSpot = 1.0 - smoothstep(max(innerAng, outerAng * 0.08), outerAng * 0.24, sepAng);
                  eclipseFactor = mix(eclipseFactor, boostedShadow * (1.0 - 0.72 * coreSpot), hl);

                  // Crisp warm golden-amber ring marking the exact totality / annularity core
                  float umbraRingR = max(innerAng, outerAng * 0.10);
                  float umbraRingW = max(outerAng * 0.032, 0.00025);
                  float umbraRing = 1.0 - smoothstep(0.0, umbraRingW, abs(sepAng - umbraRingR));
                  // Subtle outer cyan penumbra boundary ring
                  float penRingW = max(outerAng * 0.022, 0.00022);
                  float penRing = 1.0 - smoothstep(0.0, penRingW, abs(sepAng - outerAng));
                  eclipseHighlightOverlay =
                    (vec3(1.0, 0.62, 0.14) * (umbraRing * 1.15) + vec3(0.22, 0.78, 1.0) * (penRing * 0.42)) *
                    hl * terminatorMask;
                }

                if (uEclipseParams.y > 0.01) {
                  bloodMoonGlow = (1.0 - eclipseFactor) * smoothstep(occAng * 1.08, occAng * 0.45, sepAng) * uEclipseParams.y;
                }
              }
            }
          }

          // 3b3. EARTH PARALLAX CLOUD SHADOWS (cast by 8K NASA or live satellite cloud deck onto continents & oceans!)
          float cloudShadow = 1.0;
          #ifdef USE_EARTH_OCEAN
          if (uHasCloudMap && uCloudShadowStrength > 0.005 && geomNdotL > 0.01) {
            // Project ray from surface up to cloud deck altitude (1.0032 R) along local Sun direction
            float sunCosC = max(dot(earthSp, uEclipseSunDirLocal), 0.24);
            vec3 cloudHitSp = normalize(earthSp + uEclipseSunDirLocal * (0.0032 / sunCosC));
            float baseHitU = atan(-cloudHitSp.z, cloudHitSp.x) * (0.5 / PI) + 0.5;
            // Rely on hardware RepeatWrapping for uCloudDrift (no extra fract() wrap seam across globe!)
            float shadowU = baseHitU + uCloudDrift;
            float shadowV = 0.5 - asin(clamp(cloudHitSp.y, -1.0, 1.0)) / PI;
            float wrapJumpC = step(0.35, fwidth(baseHitU));
            // Hardware Lanczos4 mipmap LOD bias +2.0 gives a silky-soft cloud shadow penumbra in 1 tap!
            float cloudDens = texture2D(uCloudMap, vec2(shadowU, shadowV), mix(2.0, -5.0, wrapJumpC)).r;
            if (uUseLiveClouds) {
              float polarBlendC = smoothstep(0.82, 0.91, abs(cloudHitSp.y));
              if (polarBlendC < 0.999) {
                // Live JPEG has flipY=true (+90N at v=1.0), so invert shadowV
                float rawLiveS = texture2D(uLiveCloudMap, vec2(baseHitU, 1.0 - shadowV), mix(1.6, -5.0, wrapJumpC)).r;
                float normLiveS = clamp((rawLiveS - 0.30) / 0.70, 0.0, 1.0);
                float liveDens = pow(normLiveS, 3.0) * 0.82;
                cloudDens = mix(liveDens, cloudDens, polarBlendC);
              }
            }
            float shadowMask = smoothstep(0.055, 0.86, cloudDens);
            float cloudShadowFade = smoothstep(0.01, 0.14, geomNdotL);
            cloudShadow = 1.0 - shadowMask * clamp(uCloudShadowStrength, 0.0, 1.0) * 0.54 * cloudShadowFade;
          }
          #endif

          float effRegolith = uRegolithFactor * (1.0 - waterMask);
          float effSelfShadow = mix(selfShadow, 1.0, waterMask);
          float diffuse = mix(orenNayar, lommelSeeliger, effRegolith) * terminatorMask * effSelfShadow * eclipseFactor * cloudShadow * uSunIntensity;
          float ambient = uAmbientIntensity;
          #ifdef USE_EARTH_OCEAN
          // Keep Earth's unlit night side authentically deep dark at default ambient,
          // while allowing explicit ambient boosts (e.g. Planetarium Tour lighting) to reveal dark terrain.
          float nightKeep = mix(0.18, 1.0, smoothstep(0.05, 0.25, uAmbientIntensity));
          ambient *= mix(nightKeep, 1.0, smoothstep(-0.18, 0.10, geomNdotL));
          #endif

          vec3 litColor = color.rgb * (diffuse + ambient) + eclipseHighlightOverlay;
          if (uHeadlampIntensity > 0.001) {
            // Soft camera-aligned Planetarium Headlamp: sculpts 3D terrain relief even on pitch-black night sides & shadowed polar craters
            float hNdotV = max(dot(normal, viewDir), 0.0);
            float headlampDiffuse = pow(hNdotV * 0.78 + 0.22, 1.15) * uHeadlampIntensity;
            litColor += color.rgb * uHeadlampColor * headlampDiffuse;
          }
          if (bloodMoonGlow > 0.001) {
            // Refracted solar light through Earth's atmosphere during total lunar eclipse (copper-red Blood Moon)
            litColor += color.rgb * vec3(0.11, 0.022, 0.006) * (bloodMoonGlow * NdotL * terminatorMask * uSunIntensity);
          }

          // 3c. EARTH PHYSICAL OCEAN SUN GLINT + FRESNEL SKY REFLECTION + SUBTLE AERIAL RAYLEIGH HAZE
          #ifdef USE_EARTH_OCEAN
          {
            float sunlit = smoothstep(-0.06, 0.20, geomNdotL);
            float fresnel = pow(1.0 - clamp(dot(rHat, viewDir), 0.0, 1.0), 4.8);

            if (waterMask > 0.001) {
              vec3 halfVec = normalize(lightDir + viewDir);
              float NdotH = max(dot(normal, halfVec), 0.0);
              // Subtle photographic DSCOVR/Apollo ocean sun glint (never a blinding white blob)
              // with smooth distance fade-in so glint never pops on abruptly at the S2 activation boundary!
              float glintDistFade = smoothstep(82.0 * uRadii.x, 22.0 * uRadii.x, vLocalDist);
              float specTight = pow(NdotH, 110.0) * 0.24;
              float specBroad = pow(NdotH, 24.0) * 0.042;
              float glint = (specTight + specBroad) * glintDistFade * terminatorMask * eclipseFactor * mix(0.12, 1.0, cloudShadow) * uSunIntensity;
              vec3 sunGlintColor = vec3(1.0, 0.96, 0.90) * glint;

              // Schlick Fresnel reflection of Earth's sunlit Rayleigh blue sky at grazing angles
              float waterFresnel = 0.02 + 0.98 * pow(1.0 - NdotV, 5.0);
              vec3 skyReflect = vec3(0.14, 0.34, 0.76) * waterFresnel * (0.14 * sunlit * mix(0.22, 1.0, eclipseFactor) * mix(0.55, 1.0, cloudShadow) * uSunIntensity);
              litColor += (sunGlintColor + skyReflect) * waterMask;
            }

            // Subtle realistic Rayleigh aerial perspective on sunlit Earth limb (pure sky-blue, no terminator stripe)
            float limbSun = smoothstep(0.02, 0.36, geomNdotL);
            vec3 limbColor = vec3(0.16, 0.38, 0.92);
            litColor += limbColor * (fresnel * 0.045 * limbSun * uSunIntensity);

            // 3d. EARTH NIGHT SIDE: 500m PER-TILE NASA BLACK MARBLE (uAlbedoMap) OR 8K GLOBAL FALLBACK
            bool hasTileNight = uHasAlbedo;
            bool useGlobalNight = !hasTileNight && !uHasPerTileNightLights && uHasNightLights;
            if (uNightLightsIntensity > 0.001 && geomNdotL < 0.06 && (hasTileNight || useGlobalNight)) {
              vec3 nightTex;
              float nightTexelsPerPx = 2.0;
              if (hasTileNight) {
                float aTexSz = max(uAlbedoMapSize, 64.0);
                nightTexelsPerPx = max(fwidth(albedoUv.x), fwidth(albedoUv.y)) * aTexSz;
                // Trigger organic domain warp + C2 Cubic B-Spline whenever 500m VIIRS texels magnify on screen
                // (works across ALL zoom levels Z0..Z11, eliminating square villages & blocky edges!)
                float magFade = 1.0 - smoothstep(0.55, 1.65, nightTexelsPerPx);
                vec2 sampleNightUv = albedoUv;
                if (magFade > 0.005) {
                  float nZoom = uTileParams.y;
                  float nTx = uTileParams.z;
                  float nTy = uTileParams.w;
                  vec2 wG1 = procGridCoord(13.0, nZoom, nTx, nTy, vUv.x, vUv.y);
                  vec2 wG2 = procGridCoord(14.0, nZoom, nTx, nTy, vUv.x, vUv.y);
                  vec2 wG2d = vec2(wG2.x + wG2.y, wG2.x - wG2.y);
                  vec2 nWarp = vec2(
                    procValueNoise(wG1, 13.0) * 0.65 + procValueNoise(wG2d, 29.0) * 0.35,
                    procValueNoise(wG1, 41.0) * 0.65 + procValueNoise(wG2d, 59.0) * 0.35
                  );
                  float warpAmp = (1.15 / aTexSz) * smoothstep(0.05, 0.85, magFade);
                  sampleNightUv = clamp(
                    albedoUv + nWarp * warpAmp,
                    vec2(uAlbedoUvTransform.y),
                    vec2(uAlbedoUvTransform.y + uAlbedoUvTransform.x)
                  );
                }
                nightTex = texture2D(uAlbedoMap, sampleNightUv).rgb;
                if (magFade > 0.005) {
                  vec3 nightCubic = sampleBicubicBSpline(uAlbedoMap, sampleNightUv, aTexSz).rgb;
                  nightTex = mix(nightTex, nightCubic, magFade);
                }
              } else {
                // Fallback for earth_z5 tilesets without per-tile night lights: 8K global Black Marble KTX2
                // Cancel coarse-mip spike across the 1-pixel +/-180 deg anti-meridian wrap column
                float wrapJump = step(0.35, fwidth(earthEqU));
                vec2 nightUv = vec2(earthEqU, earthEqV);
                nightTexelsPerPx = fwidth(earthEqU) * 8192.0;
                nightTex = texture2D(uNightLightsMap, nightUv, -5.0 * wrapJump).rgb;

                // In Low Earth Orbit (<1600 km), blend smoothly into 4-tap C2 Cubic B-Spline
                // upsampling (8192x4096) to melt bilinear texel squares into organic urban footprints!
                float bicubicNightFade = smoothstep(1700000.0, 750000.0, vLocalDist) * (1.0 - wrapJump);
                if (bicubicNightFade > 0.005) {
                  vec2 nSize = vec2(8192.0, 4096.0);
                  vec2 tc = nightUv * nSize - 0.5;
                  vec2 f = fract(tc);
                  vec2 tcBase = tc - f;
                  vec2 f2 = f * f;
                  vec2 f3 = f2 * f;
                  vec2 w0 = (1.0 / 6.0) * (1.0 - f) * (1.0 - f) * (1.0 - f);
                  vec2 w1 = (1.0 / 6.0) * (3.0 * f3 - 6.0 * f2 + 4.0);
                  vec2 w2 = (1.0 / 6.0) * (-3.0 * f3 + 3.0 * f2 + 3.0 * f + 1.0);
                  vec2 w3 = (1.0 / 6.0) * f3;
                  vec2 s0 = w0 + w1;
                  vec2 s1 = w2 + w3;
                  vec2 t0 = -1.0 + w1 / s0;
                  vec2 t1 =  1.0 + w3 / s1;
                  vec2 uv0 = (tcBase + 0.5 + t0) / nSize;
                  vec2 uv1 = (tcBase + 0.5 + t1) / nSize;
                  vec3 nc00 = texture2D(uNightLightsMap, vec2(uv0.x, uv0.y)).rgb;
                  vec3 nc10 = texture2D(uNightLightsMap, vec2(uv1.x, uv0.y)).rgb;
                  vec3 nc01 = texture2D(uNightLightsMap, vec2(uv0.x, uv1.y)).rgb;
                  vec3 nc11 = texture2D(uNightLightsMap, vec2(uv1.x, uv1.y)).rgb;
                  vec3 nightCubic = (nc00 * s0.x + nc10 * s1.x) * s0.y + (nc01 * s0.x + nc11 * s1.x) * s1.y;
                  nightTex = mix(nightTex, nightCubic, bicubicNightFade);
                }
              }

              float cityCore = pow(nightTex.r, 1.65);
              float cityGlow = pow(nightTex.g, 1.55);
              float cityPeak = nightTex.b;

              // ISS-grade multi-scale urban street-grid & pinpoint synthesis when zooming into cities:
              // Activates smoothly whenever 500m VIIRS pixels magnify beyond screen resolution (below ~600 km),
              // transforming flat cream blobs & square towns into dark roof blocks, glowing arterial boulevards,
              // and sparkling sodium/LED streetlamp pinpoints (while preserving smooth atmospheric cityGlow!).
              float distLeoFade = hasTileNight
                ? smoothstep(550000.0, 95000.0, vLocalDist)
                : smoothstep(1600000.0, 260000.0, vLocalDist);
              float magLeoFade = 1.0 - smoothstep(0.28, 1.05, nightTexelsPerPx);
              float leoFade = max(distLeoFade, magLeoFade * 0.85);
              if (leoFade > 0.002 && (cityCore > 0.003 || cityPeak > 0.003)) {
                float cZoom = uTileParams.y;
                float cTx = uTileParams.z;
                float cTy = uTileParams.w;
                // Physically scaled for Earth's 10,000 km S2 face:
                //   oct 13 (~1.2 km): major boulevards, ring roads & dark city parks
                //   oct 15 (~300 m):  neighborhood avenues & dark rooftop blocks
                //   oct 17 (~75 m):   crisp sparkling streetlamp & intersection clusters
                vec2 cpAve = procGridCoord(13.0, cZoom, cTx, cTy, vUv.x, vUv.y);
                vec2 cpStr = procGridCoord(15.0, cZoom, cTx, cTy, vUv.x, vUv.y);
                vec2 cpLmp = procGridCoord(17.0, cZoom, cTx, cTy, vUv.x, vUv.y);
                // Exact integer lattice rotations (45 deg & 26.5 deg) preserve 100% seamless S2 tile borders!
                vec2 cpAveDiag = vec2(cpAve.x + cpAve.y, cpAve.x - cpAve.y);
                vec2 cpStrSkew = vec2(2.0 * cpStr.x + cpStr.y, cpStr.x - 2.0 * cpStr.y);
                vec2 cpLmpDiag = vec2(cpLmp.x + cpLmp.y, cpLmp.x - cpLmp.y);

                // Gently curve arterial avenues so street webs look organic rather than rigid checkerboards
                vec2 aveWarp = vec2(procValueNoise(cpAve * 0.5, 7.0), procValueNoise(cpAve * 0.5, 11.0)) * 0.42;
                float nAveA = procValueNoise(cpAve + aveWarp, 19.0);
                float nAveB = procValueNoise(cpAveDiag + aveWarp * 0.85, 23.0);
                float nStrA = procValueNoise(cpStr + aveWarp * 1.4, 31.0);
                float nStrB = procValueNoise(cpStrSkew, 47.0);
                float nLmp  = procValueNoise(cpLmpDiag, 61.0) * 0.5 + 0.5;
                float nLmp2 = procValueNoise(cpLmp, 79.0) * 0.5 + 0.5;

                // Dark unlit parks / industrial zones / river corridors inside dense metro cores
                float darkParks = smoothstep(-0.35, 0.25, procValueNoise(cpAve * 0.85, 97.0));
                // Glowing arterial highways / boulevards (sharp, distinct golden veins)
                float artery = max(pow(1.0 - abs(nAveA), 6.5), pow(1.0 - abs(nAveB), 7.5));
                // Neighborhood street web separating dark unlit rooftops
                float streets = max(pow(1.0 - abs(nStrA), 4.8), pow(1.0 - abs(nStrB), 5.2)) * 0.72;
                // Crisp pinpoint streetlamp & commercial intersection sparkles
                float lamps = pow(clamp(nLmp * 0.52 + nLmp2 * 0.48, 0.0, 1.0), 4.2) * 3.2;

                // Carve authentic dark gaps between glowing roads while making arteries & pinpoints blaze!
                float roadField = (0.06 + 1.15 * artery + 0.82 * streets) * mix(0.28, 1.0, darkParks) + 0.95 * lamps;
                float urbanMask = clamp(roadField, 0.04, 2.85);
                float coreMask = clamp(0.08 + 1.25 * artery + 0.58 * streets * darkParks + 1.15 * lamps, 0.05, 2.75);

                // Keep warm atmospheric urban skyglow halo smooth underneath the crisp road web
                cityGlow = max(cityGlow, cityCore * 0.52 * leoFade);
                cityCore *= mix(1.0, urbanMask, leoFade * 0.92);
                cityPeak *= mix(1.0, coreMask, leoFade * 0.90);
              }

              // Physical astronomical twilight fade: downtown megacity cores emerge softly in late dusk,
              // suburban highways & skyglow emerge into true astronomical night
              float coreNight = smoothstep(0.03, -0.14, geomNdotL);
              float fullNight = smoothstep(-0.02, -0.20, geomNdotL);

              // Subtle, photographic sodium-amber -> warm-gold ramp (clearly dimmer than sunlit clouds;
              // gently dark-adapts up when descending into Low Earth Orbit over the night hemisphere,
              // then fades out cleanly below ~35 km so Surface / Stellarium Sky View has a realistic dark night ground)
              float eyeAdapt = mix(1.0, 1.45, smoothstep(2600000.0, 650000.0, vLocalDist));
              float surfaceNightFade = smoothstep(3500.0, 35000.0, vLocalDist);
              vec3 amberCol = mix(vec3(1.0, 0.38, 0.08), vec3(1.0, 0.66, 0.24), smoothstep(0.05, 0.78, cityCore));
              vec3 peakCol = vec3(1.0, 0.86, 0.62);
              vec3 glowCol = vec3(0.90, 0.38, 0.09);

              // Subtle atmospheric extinction & reddening of city lights seen near the grazing Earth limb
              float horizonAtten = mix(0.50, 1.0, smoothstep(0.0, 0.42, NdotV));
              vec3 horizonTint = mix(vec3(1.0, 0.72, 0.48), vec3(1.0), smoothstep(0.0, 0.36, NdotV));

              vec3 cityEmit =
                (amberCol * (cityCore * 0.28 * fullNight) +
                 peakCol * (cityPeak * 0.26 * coreNight) +
                 glowCol * (cityGlow * 0.032 * fullNight)) *
                horizonAtten * horizonTint * eyeAdapt * surfaceNightFade * uNightLightsIntensity;

              litColor += cityEmit;
            }
          }
          #endif

          gl_FragColor = vec4(litColor, uOpacity);

          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,side:0,transparent:!1,depthWrite:!0,depthTest:!0})}},G={UNLOADED:0,LOADING:1,LOADED:2,FAILED:3},Tr=class e{static HITBOX_GEO=new de(1,1,1);static HITBOX_MAT=new pe({visible:!1});static TEXT_DECODER=new TextDecoder(`utf-8`);tileset;parent;face;zoom;x;y;boundingBox;obb;geometricError;occPoint;minHeight;maxHeight;state=G.UNLOADED;sceneObject=null;isCurrentlyRefined=!1;children=[];userData={};mortonIndex;lastVisitedFrame=0;subtreeParser=null;loadedFrame=-1;isSubtreeRoot=!1;isVirtual=!1;virtualSourceTile=null;lastFailedTime=0;heightData=null;heightDim=0;useHorizonCulling=!0;isFallbackOccPoint=!1;subtreeLoading=!1;abortController=null;lastShowNormals=!1;lastShowOcc=!1;lastColorByLevel=!1;lastUniformVersion=-1;lastWireframe=!1;constructor(e,t,n,r,i,a,o,s=-1e4,c=1e4,l=null){this.tileset=e,this.parent=t,this.face=n,this.zoom=r,this.x=i,this.y=a,this.geometricError=o,this.maxHeight=c,this.minHeight=s;let u=this.tileset.ellipsoidRadii;if(this.boundingBox=_r.getTileBounds(n,i,a,r,s,c,u),this.obb=_r.getTileOBB(n,i,a,r,s,c,u),this.mortonIndex=0,l&&l.lengthSq()>1)this.occPoint=l,this.useHorizonCulling=!0,this.isFallbackOccPoint=!1;else{let e=Math.max(0,this.maxHeight),t=this.obb.center.clone().normalize(),n=t.clone().multiply(u);this.occPoint=n.addScaledVector(t,e),this.useHorizonCulling=!0,this.isFallbackOccPoint=!0}}get id(){return`${this.face}_${this.zoom}_${this.x}_${this.y}`}loadSubtree(){let e=`${this.tileset.baseUrl}/subtrees/face${this.face}_${this.zoom}_${this.x}_${this.y}.subtree${this.tileset.tileCacheQuery}`;return this.subtreeLoading||this.subtreeParser?Promise.resolve():(this.subtreeLoading=!0,fetch(e).then(t=>{if(!t.ok)throw Error(`Failed to load subtree ${e}`);return t.arrayBuffer()}).then(async e=>{let t=new vr;await t.parse(e),this.subtreeParser=t;let n=this.subtreeParser.getTileMetadata(0);if(n&&n.minHeight!==void 0){let e=this.tileset.ellipsoidRadii,t=n.minHeight,r=n.maxHeight;n.occPoint&&n.occPoint.lengthSq()>1?(this.occPoint=n.occPoint,this.useHorizonCulling=!0,this.isFallbackOccPoint=!1):n.occPoint&&console.warn(`[${this.id}] Ignoring Zero-length OccPoint from Subtree`),this.minHeight=t,this.maxHeight=r,this.boundingBox=_r.getTileBounds(this.face,this.x,this.y,this.zoom,this.minHeight,this.maxHeight,e),this.obb=_r.getTileOBB(this.face,this.x,this.y,this.zoom,t,r,e)}this.subtreeLoading=!1}).catch(e=>{this.subtreeLoading=!1,console.error(`[${this.id}] Failed to load subtree`,e)}))}checkChildAvailability(e,t,n){if(!this.subtreeParser&&this.parent)return this.parent.checkChildAvailability(e,t,n);if(this.subtreeParser){let r=n-this.zoom,i=2**r,a=this.x*i,o=this.y*i,s=e-a,c=t-o,l=Sr.getMortonIndex(r,s,c);return this.subtreeParser.getTileAvailable(l)}return!1}checkContentAvailability(){if(this.isVirtual)return!0;let e=this;for(;e&&!e.subtreeParser&&(!e.isSubtreeRoot||e.subtreeParser);)e=e.parent;if(e&&e.subtreeParser){let t=this.zoom-e.zoom,n=2**t,r=e.x*n,i=e.y*n,a=this.x-r,o=this.y-i,s=Sr.getMortonIndex(t,a,o);return e.subtreeParser.getContentAvailable(s)}return!0}checkNewSubtreeAvailability(e,t,n){let r=this;for(;r&&!r.subtreeParser;){if(r.isSubtreeRoot&&!r.subtreeParser)return!1;r=r.parent}if(r&&r.subtreeParser){let i=2**(n-r.zoom),a=r.x*i,o=r.y*i,s=e-a,c=t-o,l=Sr.morton2D(s,c);return r.subtreeParser.getChildSubtreeAvailable(l)}return!1}getChildMetadata(e,t,n){let r=this;for(;r&&!r.subtreeParser;){if(r.isSubtreeRoot&&!r.subtreeParser)return null;r=r.parent}if(r&&r.subtreeParser){let i=n-r.zoom,a=2**i,o=r.x*a,s=r.y*a,c=e-o,l=t-s,u=Sr.getMortonIndex(i,c,l);return r.subtreeParser.getTileMetadata(u)}return null}async loadContent(){if(this.state!==G.UNLOADED)return;this.state=G.LOADING;let e=new AbortController;this.abortController=e;let t=e.signal;try{let n=this.getContentUrl(),r=await this.tileset.fetchTileBuffer(n,t);if(t.aborted||this.abortController!==e){this.abortController===e&&(this.state=G.UNLOADED);return}if(this.tileset.tileFormat===`proprietary_heightmap`&&this.tileset.templateGeometry){if(await this.tryHandleProprietaryGlbDirect(r,e))return;if(t.aborted||this.abortController!==e){this.abortController===e&&(this.state=G.UNLOADED);return}}let i=await this.tileset.parseGltfBuffer(r,t);if(t.aborted||this.abortController!==e){this.abortController===e&&(this.state=G.UNLOADED);return}await this.handleLoadedGltf(i,e)}catch(n){if(this.abortController!==e)return;if(n instanceof Error&&(n.name===`AbortError`||n.message===`Aborted`)||t.aborted){this.state=G.UNLOADED;return}console.error(`Failed to load tile ${this.id}`,n),this.state=G.FAILED,this.lastFailedTime=performance.now()}finally{this.abortController===e&&(this.abortController=null)}}async decodeHeightmapBuffer(e,t,n=0,r=e.byteLength-n){let i=0,a=null;if(t===`image/x-s2-heightmap-deflate`){let t=new DataView(e,n,r),o=t.getUint16(0,!0),s=t.getUint8(2),c=t.getUint8(3);i=t.getUint16(4,!0);let l=Math.max(1,t.getUint16(6,!0)),u=t.getUint32(8,!0);if(o!==12883||s!==1||c!==1&&c!==2||i<2)throw Error(`Unsupported compressed heightmap header: magic=0x${o.toString(16)} v=${s} m=${c} dim=${i}`);let d=new Uint8Array(e,n+12,u),f=new DecompressionStream(`deflate`),p=f.writable.getWriter(),m=p.write(d).then(()=>p.close()),h=await new Response(f.readable).arrayBuffer();await m;let g=i*i,_=new Uint8Array(h);if(_.byteLength<g*2)throw Error(`Decompressed heightmap too small: got ${_.byteLength}, expected ${g*2}`);let v=new Uint16Array(g),y=1/l;a=new Float32Array(g);{let e=_[0]<<8|_[g],t=(e>>>1^-(e&1))&65535;v[0]=t,a[0]=t*y;for(let e=1;e<i;e++){let t=_[e]<<8|_[g+e],n=t>>>1^-(t&1),r=v[e-1]+n&65535;v[e]=r,a[e]=r*y}}if(c===2)for(let e=1;e<i;e++){let t=e*i,n=t-i,r=_[t]<<8|_[g+t],o=v[n]+(r>>>1^-(r&1))&65535;v[t]=o,a[t]=o*y;let s=o,c=v[n];for(let e=1;e<i;e++){let r=t+e,i=v[n+e],o=_[r]<<8|_[g+r],l=o>>>1^-(o&1),u=s>i?s:i,d=s<i?s:i,f=(c>=u?d:c<=d?u:s+i-c)+l&65535;v[r]=f,a[r]=f*y,s=f,c=i}}else for(let e=1;e<i;e++){let t=e*i,n=t-i,r=_[t]<<8|_[g+t],o=v[n]+(r>>>1^-(r&1))&65535;v[t]=o,a[t]=o*y;let s=o;for(let e=1;e<i;e++){let r=t+e,i=_[r]<<8|_[g+r],o=i>>>1^-(i&1),c=(s+v[n+e]>>>1)+o&65535;v[r]=c,a[r]=c*y,s=c}}}else{let t=Math.floor(r/2);i=Math.floor(Math.sqrt(t));let o=i*i;if(t>=o&&t<=o+2){let t=new Uint16Array(e,n,o);a=new Float32Array(o);for(let e=0;e<o;e++)a[e]=t[e]/65535}else console.error(`[S2Tile] Non-square height buffer: ${t} shorts (Dim=${i}, Req=${o})`)}if(!a||i<=0)return null;let o=new O(a,i,i,N,x);return o.wrapS=fe,o.wrapT=fe,o.minFilter=me,o.magFilter=me,o.needsUpdate=!0,this.heightData=a,this.heightDim=i,o}sampleBaseHeightMeters(e,t){if(!this.heightData||this.heightDim<4)return null;let n=this.heightDim,r=n-3,i=!this.tileset.demUvExact&&this.zoom<=6,a=i?(e*(n-4)+2.5)/n:(e*r+1.5)/n,o=i?((1-t)*(n-4)+2.5)/n:((1-t)*r+1.5)/n,s=Math.max(0,Math.min(n-1.001,a*n-.5)),c=Math.max(0,Math.min(n-1.001,o*n-.5)),l=Math.floor(s),u=Math.floor(c),d=Math.min(n-1,l+1),f=Math.min(n-1,u+1),p=s-l,m=c-u,h=this.heightData[u*n+l],g=this.heightData[u*n+d],_=this.heightData[f*n+l],v=this.heightData[f*n+d],y=(h+(g-h)*p)*(1-m)+(_+(v-_)*p)*m;return this.minHeight+y*(this.maxHeight-this.minHeight)}buildVirtualSceneObject(){if(!this.isVirtual||this.state===G.LOADED)return!1;let t=this.virtualSourceTile;if(!t||t.state!==G.LOADED||!t.sceneObject||!this.tileset.templateGeometry)return!1;let n=t.sceneObject.material;if(!n?.uniforms)return!1;let r=this.zoom-t.zoom,i=1/2**r,a=(this.x-(t.x<<r))*i,o=(this.y-(t.y<<r))*i;this.minHeight=t.minHeight,this.maxHeight=t.maxHeight;let s=this.tileset.ellipsoidRadii;this.boundingBox=_r.getTileBounds(this.face,this.x,this.y,this.zoom,this.minHeight-20,this.maxHeight+20,s),this.obb=_r.getTileOBB(this.face,this.x,this.y,this.zoom,this.minHeight-20,this.maxHeight+20,s);let c=this.obb.center.clone().normalize(),l=c.clone().multiply(s);this.occPoint=l.addScaledVector(c,Math.max(0,this.maxHeight+20));let u=new wr({uHeightMap:{value:n.uniforms.uHeightMap.value},uColorMap:{value:n.uniforms.uColorMap.value},uAlbedoMap:{value:n.uniforms.uAlbedoMap.value},uHasAlbedo:{value:n.uniforms.uHasAlbedo.value},uMinHeight:{value:t.minHeight},uMaxHeight:{value:t.maxHeight},uHeightMapSize:{value:n.uniforms.uHeightMapSize?.value??259},uDemUvExact:{value:this.tileset.demUvExact},uHeightEncoding:{value:n.uniforms.uHeightEncoding.value},uEnablePanSharpening:{value:this.tileset.debug.enablePanSharpening},uPolarUvMode:{value:this.tileset.debug.polarUvMode},uColorUvTransform:{value:n.uniforms.uColorUvTransform.value.clone()},uAlbedoUvTransform:{value:n.uniforms.uAlbedoUvTransform.value.clone()},uColorMapSize:{value:n.uniforms.uColorMapSize.value},uAlbedoMapSize:{value:n.uniforms.uAlbedoMapSize.value},uColorSmoothness:{value:this.tileset.debug.colorSmoothness},uRoughness:{value:this.tileset.shading.roughness},uRegolithFactor:{value:this.tileset.shading.regolithFactor},uReliefStrength:{value:this.tileset.shading.reliefStrength},uNormalSharpness:{value:this.tileset.shading.normalSharpness},uMicroBumpStrength:{value:this.tileset.shading.microBumpStrength},uSelfShadowStrength:{value:this.tileset.shading.selfShadowStrength},uDetailMap:{value:this.tileset.detailMap},uHasDetailMap:{value:!!this.tileset.detailMap},uDetailStrength:{value:this.tileset.shading.detailStrength},uSurfaceMode:{value:this.tileset.shading.surfaceMode},uTime:{value:this.tileset.elapsedTime},uNightLightsMap:{value:this.tileset.nightLightsMap},uHasNightLights:{value:!!this.tileset.nightLightsMap},uHasPerTileNightLights:{value:this.tileset.hasPerTileNightLights},uNightLightsIntensity:{value:this.tileset.nightLightsIntensity},uCloudMap:{value:this.tileset.earthCloudMap},uHasCloudMap:{value:!!this.tileset.earthCloudMap},uLiveCloudMap:{value:this.tileset.earthLiveCloudMap},uUseLiveClouds:{value:this.tileset.useLiveClouds&&!!this.tileset.earthLiveCloudMap},uCloudDrift:{value:this.tileset.cloudDriftCycles},uCloudShadowStrength:{value:this.tileset.cloudShadowStrength},uSeasonsMap:{value:this.tileset.earthSeasonsMap},uHasSeasonsMap:{value:!!this.tileset.earthSeasonsMap},uSeasonMonth:{value:this.tileset.seasonsEnabled?this.tileset.seasonMonth:6},uEclipseOccluder:{value:this.tileset.eclipseOccluder.clone()},uEclipseSunDirLocal:{value:this.tileset.eclipseSunDirLocal.clone()},uEclipseParams:{value:this.tileset.eclipseParams.clone()},uCutawayEnabled:{value:+!!this.tileset.cutawayEnabled},uSourceUvRect:{value:new m(a,o,i,t.zoom)},uProceduralStrength:{value:this.tileset.virtualLanding.enabled?this.tileset.virtualLanding.displacementStrength:0},uRadii:{value:this.tileset.ellipsoidRadii.clone()},uTileParams:{value:new m(this.face,this.zoom,this.x,this.y)}},{landingDetail:this.tileset.shading.surfaceMode!==1}),d=new z(this.tileset.virtualTemplateGeometry??this.tileset.templateGeometry,u);if(d.frustumCulled=!1,this.sceneObject=d,this.obb){let t=new z(e.HITBOX_GEO,e.HITBOX_MAT);t.userData.tile=this,t.position.copy(this.obb.center),t.scale.set(this.obb.halfSize.x*2,this.obb.halfSize.y*2,this.obb.halfSize.z*2);let n=new I().setFromMatrix3(this.obb.rotation);t.setRotationFromMatrix(n),d.add(t),d.userData.hitBox=t}return this.sceneObject.userData.tile=this,this.lastUniformVersion=-1,this.state=G.LOADED,this.loadedFrame=this.tileset.frameCount,this.tileset.onTileLoaded(this),this.updateDebugVisuals(!0),!0}async tryHandleProprietaryGlbDirect(t,n){if(t.byteLength<28)return!1;let r=new DataView(t);if(r.getUint32(0,!0)!==0x46546c67||r.getUint32(4,!0)!==2)return!1;let i=r.getUint32(12,!0);if(r.getUint32(16,!0)!==0x4e4f534a||20+i>t.byteLength)return!1;let a=20+i;if(a+8>t.byteLength)return!1;let o=r.getUint32(a,!0);if(r.getUint32(a+4,!0)!==5130562)return!1;let s=a+8;if(s+o>t.byteLength)return!1;let c=e.TEXT_DECODER.decode(new Uint8Array(t,20,i)),l=JSON.parse(c),u=l.images,d=l.bufferViews;if(!Array.isArray(u)||!Array.isArray(d))return!1;let f=null,p=null,m=null,h=[];for(let e of u)if((e.mimeType===`image/x-s2-heightmap-deflate`||e.mimeType===`image/x-s2-heightmap`)&&e.bufferView!==void 0)m=e;else if(e.mimeType===`image/ktx2`&&e.bufferView!==void 0){h.push(e);let t=(e.name||``).toLowerCase();t===`color`?f=e:t===`albedo`&&(p=e)}if(!f&&h.length>=1&&(f=h[0]),!p&&h.length>=2&&(p=h.find(e=>e!==f)??null),!m||!f)return!1;let g=e=>{let n=d[e];if(!n||n.byteLength===void 0)return null;let r=s+(n.byteOffset??0);return t.slice(r,r+n.byteLength)},_=g(f.bufferView),v=p?g(p.bufferView):null,y=d[m.bufferView];if(!_||!y)return!1;let b=n.signal,x=s+(y.byteOffset??0),S=y.byteLength,[C,w,T]=await Promise.all([this.tileset.transcodeKtx2(_,b),v?this.tileset.transcodeKtx2(v,b):Promise.resolve(null),this.decodeHeightmapBuffer(t,m.mimeType,x,S)]);if(b.aborted||this.abortController!==n)return T?.dispose(),C?.dispose(),w?.dispose(),!0;if(!T)return C?.dispose(),w?.dispose(),!1;C.colorSpace=re;let E=l.extras;return E&&(this.userData.extras||(this.userData.extras={}),Object.assign(this.userData.extras,E)),this.applyElevationMetadata(E),this.buildProprietarySceneObject(T,C,w,E),!0}applyElevationMetadata(e){let t=this.isSubtreeRoot?this.subtreeParser?.getTileMetadata(0)??null:this.parent?this.parent.getChildMetadata(this.x,this.y,this.zoom):null,n=t?.minHeight,r=t?.maxHeight;e?.minHeight!==void 0&&(n=e.minHeight),e?.maxHeight!==void 0&&(r=e.maxHeight),n!==void 0&&(this.minHeight=n),r!==void 0&&(this.maxHeight=r);let i=this.tileset.ellipsoidRadii;if(this.boundingBox=_r.getTileBounds(this.face,this.x,this.y,this.zoom,this.minHeight,this.maxHeight,i),this.obb=_r.getTileOBB(this.face,this.x,this.y,this.zoom,this.minHeight,this.maxHeight,i),e?.occPoint!==void 0){let t=e.occPoint;if(Array.isArray(t)&&t.length===3){let e=new T(t[0],t[2],-t[1]);this.isFallbackOccPoint&&e.lengthSq()>1&&(this.occPoint=e,this.useHorizonCulling=!0,this.isFallbackOccPoint=!1)}}if(this.isFallbackOccPoint){let e=this.obb.center.clone().normalize(),t=e.clone().multiply(i);this.occPoint=t.addScaledVector(e,Math.max(0,this.maxHeight))}return{minH:n??-1e4,maxH:r??1e4}}buildProprietarySceneObject(t,n,r,i){for(let e of[n,r])if(e){let t=Array.isArray(e.mipmaps)&&e.mipmaps.length>1;e.wrapS=fe,e.wrapT=fe,e.minFilter=t?be:me,e.magFilter=me,t&&(e.anisotropy=4),e.needsUpdate=!0}r&&(r.colorSpace=``,r.needsUpdate=!0,this.tileset.shading.surfaceMode===1&&!this.tileset.hasPerTileNightLights&&(this.tileset.hasPerTileNightLights=!0)),this.tileset.preUploadTextures(t,n,r);let a=Number(i?.texturePadding??0),o=(e,t)=>{let n=e?.image,r=e?.mipmaps?.[0];return n?.width||r?.width||t},s=(e,t)=>{if(!a||a<=0)return new S(1,0);let n=o(e,t);return n<=2*a?new S(1,0):new S((n-2*a)/n,a/n)},c=o(t,259),l=o(n,256),u=o(r,1024),d=s(n,256),f=s(r,1024),p=new wr({uHeightMap:{value:t},uColorMap:{value:n},uAlbedoMap:{value:r},uHasAlbedo:{value:!!r},uMinHeight:{value:this.minHeight},uMaxHeight:{value:this.maxHeight},uHeightMapSize:{value:c},uDemUvExact:{value:this.tileset.demUvExact},uHeightEncoding:{value:0},uEnablePanSharpening:{value:this.tileset.debug.enablePanSharpening},uPolarUvMode:{value:this.tileset.debug.polarUvMode},uColorUvTransform:{value:d},uAlbedoUvTransform:{value:f},uColorMapSize:{value:l},uAlbedoMapSize:{value:u},uColorSmoothness:{value:this.tileset.debug.colorSmoothness},uRoughness:{value:this.tileset.shading.roughness},uRegolithFactor:{value:this.tileset.shading.regolithFactor},uReliefStrength:{value:this.tileset.shading.reliefStrength},uNormalSharpness:{value:this.tileset.shading.normalSharpness},uMicroBumpStrength:{value:this.tileset.shading.microBumpStrength},uSelfShadowStrength:{value:this.tileset.shading.selfShadowStrength},uDetailMap:{value:this.tileset.detailMap},uHasDetailMap:{value:!!this.tileset.detailMap},uDetailStrength:{value:this.tileset.shading.detailStrength},uSurfaceMode:{value:this.tileset.shading.surfaceMode},uTime:{value:this.tileset.elapsedTime},uNightLightsMap:{value:this.tileset.nightLightsMap},uHasNightLights:{value:!!this.tileset.nightLightsMap},uHasPerTileNightLights:{value:this.tileset.hasPerTileNightLights},uNightLightsIntensity:{value:this.tileset.nightLightsIntensity},uCloudMap:{value:this.tileset.earthCloudMap},uHasCloudMap:{value:!!this.tileset.earthCloudMap},uLiveCloudMap:{value:this.tileset.earthLiveCloudMap},uUseLiveClouds:{value:this.tileset.useLiveClouds&&!!this.tileset.earthLiveCloudMap},uCloudDrift:{value:this.tileset.cloudDriftCycles},uCloudShadowStrength:{value:this.tileset.cloudShadowStrength},uSeasonsMap:{value:this.tileset.earthSeasonsMap},uHasSeasonsMap:{value:!!this.tileset.earthSeasonsMap},uSeasonMonth:{value:this.tileset.seasonsEnabled?this.tileset.seasonMonth:6},uEclipseOccluder:{value:this.tileset.eclipseOccluder.clone()},uEclipseSunDirLocal:{value:this.tileset.eclipseSunDirLocal.clone()},uEclipseParams:{value:this.tileset.eclipseParams.clone()},uCutawayEnabled:{value:+!!this.tileset.cutawayEnabled},uSourceUvRect:{value:new m(0,0,1,this.zoom)},uProceduralStrength:{value:this.tileset.virtualLanding.enabled?this.tileset.virtualLanding.displacementStrength:0},uRadii:{value:this.tileset.ellipsoidRadii.clone()},uTileParams:{value:new m(this.face,this.zoom,this.x,this.y)}},{landingDetail:this.zoom>=5&&this.tileset.shading.surfaceMode!==1}),h=this.tileset.shading.surfaceMode===1&&this.tileset.earthTemplateGeometry?this.tileset.earthTemplateGeometry:this.tileset.templateGeometry,g=new z(h,p);if(g.frustumCulled=!1,this.sceneObject=g,this.obb){let t=new z(e.HITBOX_GEO,e.HITBOX_MAT);t.userData.tile=this,t.position.copy(this.obb.center),t.scale.set(this.obb.halfSize.x*2,this.obb.halfSize.y*2,this.obb.halfSize.z*2);let n=new I().setFromMatrix3(this.obb.rotation);t.setRotationFromMatrix(n),g.add(t),g.userData.hitBox=t}this.sceneObject.userData.tile=this,this.lastUniformVersion=-1,this.state=G.LOADED,this.loadedFrame=this.tileset.frameCount,this.tileset.onTileLoaded(this),this.updateDebugVisuals(!0)}async handleLoadedGltf(t,n){t.parser?.json?.extensionsUsed||t.userData?.extensionsUsed;let r=t.scene,i=this.tileset.tileFormat===`proprietary_heightmap`,a=null,o=null,s=this.isSubtreeRoot?this.subtreeParser?.getTileMetadata(0)??null:this.parent?this.parent.getChildMetadata(this.x,this.y,this.zoom):null,c=s?.minHeight,l=s?.maxHeight,u=t.parser?.json?.extras;u?.minHeight!==void 0&&(c=u.minHeight),u?.maxHeight!==void 0&&(l=u.maxHeight),c!==void 0&&(this.minHeight=c),l!==void 0&&(this.maxHeight=l);let d=this.tileset.ellipsoidRadii;if(this.boundingBox=_r.getTileBounds(this.face,this.x,this.y,this.zoom,this.minHeight,this.maxHeight,d),this.obb=_r.getTileOBB(this.face,this.x,this.y,this.zoom,this.minHeight,this.maxHeight,d),u?.occPoint!==void 0){let e=u.occPoint;if(Array.isArray(e)&&e.length===3){let t=new T(e[0],e[2],-e[1]);this.isFallbackOccPoint&&t.lengthSq()>1&&(this.occPoint=t,this.useHorizonCulling=!0,this.isFallbackOccPoint=!1,console.log(`[${this.id}] Recovered OccPoint from GLB Extras:`,this.occPoint))}}if(this.isFallbackOccPoint){let e=this.obb.center.clone().normalize(),t=e.clone().multiply(d);this.occPoint=t.addScaledVector(e,Math.max(0,this.maxHeight))}let f=Promise.resolve(null),p=t.parser?.json?.textures,h=-1;if(p&&Array.isArray(p)){this.tileset.debug.consoleOutput&&(this.zoom===0||this.zoom===1)&&console.log(`[S2Tile] Inspecting Textures for ${this.id}:`,p.map(e=>e.name)),this.tileset.debug.consoleOutput&&this.zoom===0&&(console.groupCollapsed(`[S2Tile] Deep Debug ${this.id}`),console.log(`Textures:`,t.parser?.json?.textures),console.log(`Images:`,t.parser?.json?.images),console.groupEnd());for(let e=0;e<p.length;e++)if((p[e].name||``).toLowerCase()===`albedo`){h=e;break}if(h===-1&&p.length>0){let e=[];for(let n=0;n<p.length;n++){let r=p[n].source;if(r===void 0&&p[n].extensions?.KHR_texture_basisu&&(r=p[n].extensions.KHR_texture_basisu.source),r!==void 0){let i=t.parser?.json?.images?.[r];i&&i.mimeType!==`image/x-s2-heightmap`&&i.mimeType!==`image/x-s2-heightmap-deflate`&&e.push(n)}}e.length>=2&&(h=e[1])}h>=0&&(f=t.parser.getDependency(`texture`,h).catch(e=>(console.error(`[S2Tile] Failed to load albedo dependency for ${this.id}`,e),null)))}let g=t.parser?.json?.images;if(g&&Array.isArray(g))for(let e=0;e<g.length;e++){let n=g[e];if((n.mimeType===`image/x-s2-heightmap`||n.mimeType===`image/x-s2-heightmap-deflate`)&&n.bufferView!==void 0)try{let e=await t.parser.getDependency(`bufferView`,n.bufferView);if(a=await this.decodeHeightmapBuffer(e,n.mimeType)){i=!0;break}}catch(t){console.error(`[S2Tile] Failed to load height buffer from Image ${e}`,t)}}r.traverse(e=>{if(e.isMesh){(e.userData?.extras?.proprietary_format===`s2_heightmap_v1`||e.material?.userData?.extras?.proprietary_format===`s2_heightmap_v1`)&&(i=!0),t.parser?.json?.extras&&(this.userData.extras||(this.userData.extras={}),Object.assign(this.userData.extras,t.parser.json.extras));let n=e.material;n&&(!a&&n.emissiveMap&&(a=n.emissiveMap),n.map&&(o=n.map),n.userData?.extras?.height_encoding)}});let _=await f;if(n.signal.aborted||this.abortController!==n)a?.dispose(),o?.dispose(),_?.dispose();else{if(_&&this.tileset.debug.consoleOutput&&(this.zoom===0||this.zoom===1)){let e=_?.image;console.log(`[S2Tile] Loaded ALBEDO (Index ${h}) for ${this.id}`,{valid:!!_,image:e?{width:e.width,height:e.height,src:typeof e.src}:`MISSING`,format:_?.format,type:_?.type})}if(i&&this.tileset.templateGeometry){this.tileset.debug.consoleOutput&&_&&(this.zoom===0||this.zoom===1)&&console.log(`[S2Tile] Assigning uHasAlbedo=TRUE to shader for ${this.id}`);for(let e of[o,_])if(e){let t=Array.isArray(e.mipmaps)&&e.mipmaps.length>1;e.wrapS=fe,e.wrapT=fe,e.minFilter=t?be:me,e.magFilter=me,t&&(e.anisotropy=4),e.needsUpdate=!0}_&&(_.colorSpace=``,_.needsUpdate=!0);let t=Number(u?.texturePadding??0),n=(e,t)=>{let n=e?.image,r=e?.mipmaps?.[0];return n?.width||r?.width||t},r=(e,r)=>{if(!t||t<=0)return new S(1,0);let i=n(e,r);return i<=2*t?new S(1,0):new S((i-2*t)/i,t/i)},i=n(o,256),s=n(_,1024),d=r(o,256),f=r(_,1024),p=new wr({uHeightMap:{value:a},uColorMap:{value:o},uAlbedoMap:{value:_},uHasAlbedo:{value:!!_},uMinHeight:{value:c??-1e4},uMaxHeight:{value:l??1e4},uDemUvExact:{value:this.tileset.demUvExact},uHeightEncoding:{value:0},uColorUvTransform:{value:d},uAlbedoUvTransform:{value:f},uColorMapSize:{value:i},uAlbedoMapSize:{value:s},uColorSmoothness:{value:this.tileset.debug.colorSmoothness},uRoughness:{value:this.tileset.shading.roughness},uRegolithFactor:{value:this.tileset.shading.regolithFactor},uReliefStrength:{value:this.tileset.shading.reliefStrength},uNormalSharpness:{value:this.tileset.shading.normalSharpness},uMicroBumpStrength:{value:this.tileset.shading.microBumpStrength},uSelfShadowStrength:{value:this.tileset.shading.selfShadowStrength},uDetailMap:{value:this.tileset.detailMap},uHasDetailMap:{value:!!this.tileset.detailMap},uDetailStrength:{value:this.tileset.shading.detailStrength},uSurfaceMode:{value:this.tileset.shading.surfaceMode},uTime:{value:this.tileset.elapsedTime},uNightLightsMap:{value:this.tileset.nightLightsMap},uHasNightLights:{value:!!this.tileset.nightLightsMap},uHasPerTileNightLights:{value:this.tileset.hasPerTileNightLights},uNightLightsIntensity:{value:this.tileset.nightLightsIntensity},uCloudMap:{value:this.tileset.earthCloudMap},uHasCloudMap:{value:!!this.tileset.earthCloudMap},uLiveCloudMap:{value:this.tileset.earthLiveCloudMap},uUseLiveClouds:{value:this.tileset.useLiveClouds&&!!this.tileset.earthLiveCloudMap},uCloudDrift:{value:this.tileset.cloudDriftCycles},uCloudShadowStrength:{value:this.tileset.cloudShadowStrength},uSeasonsMap:{value:this.tileset.earthSeasonsMap},uHasSeasonsMap:{value:!!this.tileset.earthSeasonsMap},uSeasonMonth:{value:this.tileset.seasonsEnabled?this.tileset.seasonMonth:6},uEclipseOccluder:{value:this.tileset.eclipseOccluder.clone()},uEclipseSunDirLocal:{value:this.tileset.eclipseSunDirLocal.clone()},uEclipseParams:{value:this.tileset.eclipseParams.clone()},uCutawayEnabled:{value:+!!this.tileset.cutawayEnabled},uRadii:{value:this.tileset.ellipsoidRadii.clone()},uTileParams:{value:new m(this.face,this.zoom,this.x,this.y)}},{landingDetail:this.zoom>=5}),h=new z(this.tileset.templateGeometry,p);if(h.frustumCulled=!1,this.sceneObject=h,this.obb){let t=new z(e.HITBOX_GEO,e.HITBOX_MAT);t.userData.tile=this,t.position.copy(this.obb.center),t.scale.set(this.obb.halfSize.x*2,this.obb.halfSize.y*2,this.obb.halfSize.z*2);let n=new I().setFromMatrix3(this.obb.rotation);t.setRotationFromMatrix(n),h.add(t),h.userData.hitBox=t}}else{let e=this.tileset.debug.globalContentScale??1;r.scale.set(e,e,e),r.updateMatrix(),r.updateMatrixWorld(!0),this.sceneObject=r}this.sceneObject&&(this.sceneObject.userData.tile=this,this.state=G.LOADED,this.loadedFrame=this.tileset.frameCount,i||this.sceneObject.traverse(e=>{e.isMesh&&e.material&&(e.material.side=2)})),this.tileset.onTileLoaded(this),this.updateDebugVisuals(!0)}}static getLevelHexColor(e){return[0xff4444,4521796,4491519,0xffff44,0xff44ff,4521983,0xff8844,8978244,4521898,0xaa66ff,0xff66aa,6737151][e]??0xffffff}updateDebugVisuals(t=!1){let n=this.tileset.debug.showNormals,r=this.tileset.debug.showOccPoints,i=this.tileset.debug.colorByLevel;if(this.zoom<=2&&r&&console.log(`[Debug LowLvl] ${this.id} updateDebugVisuals. Force=${t}, Show=${r}, Last=${this.lastShowOcc}, OccPoint=${this.occPoint?JSON.stringify(this.occPoint):`null`}`),t||n!==this.lastShowNormals||r!==this.lastShowOcc||i!==this.lastColorByLevel){if(this.lastShowNormals=n,this.lastShowOcc=r,this.lastColorByLevel=i,this.sceneObject){let t=this.sceneObject.userData?.hitBox;this.sceneObject.traverse(r=>{if(r.isMesh&&r.material){if(t&&r===t)return;let a=r.material;if(a.uniforms&&a.uniforms.uShowNormals!==void 0)a.uniforms.uShowNormals.value=n,a.uniforms.uColorByLevel!==void 0&&(a.uniforms.uColorByLevel.value=i),a.uniforms.uLevelColor!==void 0&&a.uniforms.uLevelColor.value.setHex(e.getLevelHexColor(this.zoom)),a.uniforms.uPolarUvMode!==void 0&&(a.uniforms.uPolarUvMode.value=this.tileset.debug.polarUvMode);else{r.userData.originalMaterial||(r.userData.originalMaterial=r.material),n?(r.userData.normalMaterial||(r.userData.normalMaterial=new ae({side:2,flatShading:!1})),r.material=r.userData.normalMaterial):r.material=r.userData.originalMaterial;let t=Array.isArray(r.material)?r.material:[r.material];for(let n of t)n&&n.color&&typeof n.color.setHex==`function`&&(n.userData.originalColor||(n.userData.originalColor=n.color.clone()),i?n.color.setHex(e.getLevelHexColor(this.zoom)):n.color.copy(n.userData.originalColor))}}})}if(r){if(!this.userData.occHelper&&this.occPoint){console.warn(`[Debug] VISIBLE: creating OccHelper Sphere for ${this.id}`);let e=this.occPoint.length()*.02,t=new Ce(e,8,8),n=new pe({color:0xff0000,wireframe:!0}),r=new z(t,n);r.position.copy(this.occPoint),this.tileset.scene.add(r),this.userData.occHelper=r}}else if(this.userData.occHelper){this.tileset.scene.remove(this.userData.occHelper);let e=this.userData.occHelper;e.geometry&&e.geometry.dispose(),e.material&&e.material.dispose(),this.userData.occHelper=void 0}}}abortLoad(){this.state===G.LOADING&&(this.abortController&&=(this.abortController.abort(),null),this.state=G.UNLOADED)}dispose(){this.abortLoad(),this.sceneObject&&=(this.sceneObject.traverse(t=>{t.geometry&&t.geometry!==this.tileset.templateGeometry&&t.geometry!==this.tileset.virtualTemplateGeometry&&t.geometry!==this.tileset.earthTemplateGeometry&&t.geometry!==e.HITBOX_GEO&&t.geometry.dispose(),t.material&&(Array.isArray(t.material)?t.material:[t.material]).forEach(t=>{t!==e.HITBOX_MAT&&(!this.isVirtual&&t.uniforms&&(t.uniforms.uHeightMap?.value?.dispose?.(),t.uniforms.uColorMap?.value?.dispose?.(),t.uniforms.uAlbedoMap?.value?.dispose?.()),t.dispose())})}),this.sceneObject.parent&&this.sceneObject.parent.remove(this.sceneObject),null),this.userData.debugFrame&&(this.userData.debugFrame.parent&&this.userData.debugFrame.parent.remove(this.userData.debugFrame),this.userData.debugFrame.dispose?.(),this.userData.debugFrame=void 0),this.userData.occHelper&&(this.userData.occHelper.parent&&this.userData.occHelper.parent.remove(this.userData.occHelper),this.userData.occHelper.geometry?.dispose?.(),this.userData.occHelper.material?.dispose?.(),this.userData.occHelper=void 0),this.heightData=null,this.heightDim=0,this.state=G.UNLOADED}update(){if(!this.sceneObject)return;let e=this.tileset.uniformVersion;if(this.lastUniformVersion===e){if(this.tileset.shading.surfaceMode===1){let e=this.sceneObject.material;e?.uniforms?.uTime&&(e.uniforms.uTime.value=this.tileset.elapsedTime),e?.uniforms?.uCloudDrift&&(e.uniforms.uCloudDrift.value=this.tileset.cloudDriftCycles)}}else if(this.lastUniformVersion=e,this.updateDebugVisuals(),this.sceneObject&&this.sceneObject.material){let e=this.sceneObject.material;if(e.uniforms){e.uniforms.uSunDirWorld&&e.uniforms.uSunDirWorld.value.copy(this.tileset.sunDirection),e.uniforms.uSunIntensity&&(e.uniforms.uSunIntensity.value=this.tileset.sunIntensity),e.uniforms.uAmbientIntensity&&(e.uniforms.uAmbientIntensity.value=this.tileset.ambientIntensity),e.uniforms.uHeadlampIntensity&&(e.uniforms.uHeadlampIntensity.value=this.tileset.headlampIntensity),e.uniforms.uHeadlampColor&&e.uniforms.uHeadlampColor.value.copy(this.tileset.headlampColor);let t=this.tileset.revealOpacity,n=t<.999;e.uniforms.uOpacity&&(e.uniforms.uOpacity.value=t),e.transparent!==n&&(e.transparent=n,e.depthWrite=!n,e.polygonOffset=n,n&&(e.polygonOffsetFactor=-2,e.polygonOffsetUnits=-4));let r=+!!n;if(this.sceneObject.renderOrder!==r&&(this.sceneObject.renderOrder=r),e.uniforms.uDisableHeightmap&&(e.uniforms.uDisableHeightmap.value=this.tileset.debug.disableHeightmap),e.uniforms.uColorSmoothness&&(e.uniforms.uColorSmoothness.value=this.tileset.debug.colorSmoothness),e.uniforms.uEnablePanSharpening&&(e.uniforms.uEnablePanSharpening.value=this.tileset.debug.enablePanSharpening),e.uniforms.uPolarUvMode&&(e.uniforms.uPolarUvMode.value=this.tileset.debug.polarUvMode),e.uniforms.uRoughness&&(e.uniforms.uRoughness.value=this.tileset.shading.roughness),e.uniforms.uRegolithFactor&&(e.uniforms.uRegolithFactor.value=this.tileset.shading.regolithFactor),e.uniforms.uReliefStrength&&(e.uniforms.uReliefStrength.value=this.tileset.shading.reliefStrength),e.uniforms.uNormalSharpness&&(e.uniforms.uNormalSharpness.value=this.tileset.shading.normalSharpness),e.uniforms.uMicroBumpStrength&&(e.uniforms.uMicroBumpStrength.value=this.tileset.shading.microBumpStrength),e.uniforms.uSelfShadowStrength&&(e.uniforms.uSelfShadowStrength.value=this.tileset.shading.selfShadowStrength),e.uniforms.uDetailMap&&e.uniforms.uDetailMap.value!==this.tileset.detailMap&&(e.uniforms.uDetailMap.value=this.tileset.detailMap),e.uniforms.uHasDetailMap&&(e.uniforms.uHasDetailMap.value=!!this.tileset.detailMap),e.uniforms.uDetailStrength&&(e.uniforms.uDetailStrength.value=this.tileset.shading.detailStrength),e.uniforms.uSurfaceMode&&(e.uniforms.uSurfaceMode.value=this.tileset.shading.surfaceMode),e.uniforms.uTime&&(e.uniforms.uTime.value=this.tileset.elapsedTime),e.uniforms.uNightLightsMap&&e.uniforms.uNightLightsMap.value!==this.tileset.nightLightsMap&&(e.uniforms.uNightLightsMap.value=this.tileset.nightLightsMap),e.uniforms.uHasNightLights&&(e.uniforms.uHasNightLights.value=!!this.tileset.nightLightsMap),e.uniforms.uHasPerTileNightLights&&(e.uniforms.uHasPerTileNightLights.value=this.tileset.hasPerTileNightLights),e.uniforms.uNightLightsIntensity&&(e.uniforms.uNightLightsIntensity.value=this.tileset.nightLightsIntensity),e.uniforms.uCloudMap&&e.uniforms.uCloudMap.value!==this.tileset.earthCloudMap&&(e.uniforms.uCloudMap.value=this.tileset.earthCloudMap),e.uniforms.uHasCloudMap&&(e.uniforms.uHasCloudMap.value=!!this.tileset.earthCloudMap),e.uniforms.uLiveCloudMap&&e.uniforms.uLiveCloudMap.value!==this.tileset.earthLiveCloudMap&&(e.uniforms.uLiveCloudMap.value=this.tileset.earthLiveCloudMap),e.uniforms.uUseLiveClouds&&(e.uniforms.uUseLiveClouds.value=this.tileset.useLiveClouds&&!!this.tileset.earthLiveCloudMap),e.uniforms.uCloudDrift&&(e.uniforms.uCloudDrift.value=this.tileset.cloudDriftCycles),e.uniforms.uCloudShadowStrength&&(e.uniforms.uCloudShadowStrength.value=this.tileset.cloudShadowStrength),e.uniforms.uSeasonsMap&&e.uniforms.uSeasonsMap.value!==this.tileset.earthSeasonsMap&&(e.uniforms.uSeasonsMap.value=this.tileset.earthSeasonsMap),e.uniforms.uHasSeasonsMap&&(e.uniforms.uHasSeasonsMap.value=!!this.tileset.earthSeasonsMap),e.uniforms.uSeasonMonth&&(e.uniforms.uSeasonMonth.value=this.tileset.seasonsEnabled?this.tileset.seasonMonth:6),e.uniforms.uCutawayEnabled&&(e.uniforms.uCutawayEnabled.value=+!!this.tileset.cutawayEnabled),e.uniforms.uEclipseOccluder&&e.uniforms.uEclipseOccluder.value.copy(this.tileset.eclipseOccluder),e.uniforms.uEclipseSunDirLocal&&e.uniforms.uEclipseSunDirLocal.value.copy(this.tileset.eclipseSunDirLocal),e.uniforms.uEclipseParams&&e.uniforms.uEclipseParams.value.copy(this.tileset.eclipseParams),e.uniforms.uProceduralStrength&&(e.uniforms.uProceduralStrength.value=this.tileset.virtualLanding.enabled?this.tileset.virtualLanding.displacementStrength:0),e.uniforms.uHeightEncoding){let t=+(this.userData.extras?.height_encoding===`rg16`);e.uniforms.uHeightEncoding.value=t}}}}getContentUrl(){return`${this.tileset.baseUrl}/content/${this.face}/${this.zoom}_${this.x}_${this.y}.glb${this.tileset.tileCacheQuery}`}},Er=class extends g{constructor(e,t=0xffff00){super();let n=e.obb,r=new de(1,1,1),i=new C(r);r.dispose();let a=new E({color:t}),o=new Se(i,a);o.position.copy(n.center);let s=new I().setFromMatrix3(n.rotation);if(o.setRotationFromMatrix(s),o.scale.set(n.halfSize.x*2,n.halfSize.y*2,n.halfSize.z*2),this.add(o),e.occPoint){let t=new Ce(n.halfSize.x*.1,8,8),r=new pe({color:0xff0000,wireframe:!1}),i=new z(t,r);i.position.copy(e.occPoint),this.add(i)}this.userData.tileId=e.id}dispose(){this.traverse(e=>{let t=e;t.geometry?.dispose?.(),t.material&&(Array.isArray(t.material)?t.material:[t.material]).forEach(e=>{e.dispose()})}),this.clear()}},ei=class{queue=new Map;activeRequests=new Map;wantedThisFrame=new Set;nextToken=0;maxActiveRequests=16;cancellationMinZoom=2;debugMode=!1;batching=!1;constructor(e=16){this.maxActiveRequests=e}beginBatch(){this.batching=!0,this.queue.clear(),this.wantedThisFrame.clear()}flush(){this.batching=!1;for(let[e,t]of this.activeRequests)!this.wantedThisFrame.has(e)&&(t.tile.zoom??99)>this.cancellationMinZoom&&(t.tile.abortLoad(),this.activeRequests.delete(e));this.process()}setLimit(e){this.maxActiveRequests=e,this.process()}schedule(e,t){if(this.wantedThisFrame.add(e.id),this.activeRequests.has(e.id))return;let n=this.queue.get(e.id);n?t>n.priority&&(n.priority=t):this.queue.set(e.id,{tile:e,priority:t}),this.batching||this.process()}cancel(e){this.queue.delete(e.id),this.activeRequests.has(e.id)&&(e.abortLoad(),this.activeRequests.delete(e.id),this.process())}clear(){this.queue.clear();for(let e of this.activeRequests.values())e.tile.abortLoad();this.activeRequests.clear()}process(){for(;this.queue.size>0;){let e=null,t=-1;for(let[n,r]of this.queue)r.priority>t&&(t=r.priority,e=n);if(!e)break;let n=this.queue.get(e);if(!n){this.queue.delete(e);continue}let r=n.priority>=3e6?this.maxActiveRequests+4:this.maxActiveRequests;if(this.activeRequests.size>=r)break;let i=n.priority<=1;if(i){let e=0;for(let t of this.activeRequests.values())t.isGuard||e++;let t=e>0?Math.max(4,Math.floor(this.maxActiveRequests/3)):Math.max(6,Math.floor(this.maxActiveRequests*.7));if(this.activeRequests.size>=t)break}this.queue.delete(e);let a=++this.nextToken;this.activeRequests.set(e,{token:a,tile:n.tile,isGuard:i}),this.debugMode&&console.log(`[Scheduler] Dispatching ${e} (Queue: ${this.queue.size}, Active: ${this.activeRequests.size}, Priority: ${n.priority})`),n.tile.loadContent().then(()=>{this.debugMode&&console.log(`[Scheduler] Finished ${e}`)}).catch(t=>{console.warn(`[Scheduler] Failed ${e}:`,t)}).finally(()=>{e&&this.activeRequests.get(e)?.token===a&&this.activeRequests.delete(e),this.process()})}}get stats(){let e=0;for(let t of this.activeRequests.values())t.isGuard||e++;let t=0;for(let e of this.queue.values())e.priority>1&&t++;return{queued:this.queue.size,active:this.activeRequests.size,onScreenQueued:t,onScreenActive:e}}};function ti(e){return e-Math.floor(e)}function ni(e,t,n){return e<t?t:e>n?n:e}function ri(e,t,n){let r=ni((n-e)/(t-e),0,1);return r*r*(3-2*r)}function ii(e){return(e%4096+4096)%4096}function ai(e,t){let n=Math.fround,r=n(ti(n(n(e)*n(.1031)))),i=n(ti(n(n(t)*n(.103)))),a=n(ti(n(n(e)*n(.0973)))),o=n(n(r*n(i+n(33.33)))+n(i*n(a+n(33.33)))+n(a*n(r+n(33.33)))),s=n(r+o),c=n(i+o),l=n(a+o);return n(ti(n(n(s+c)*l)))}function oi(e,t){return[ai(e,t),ai(e+127.1,t+311.7)]}function si(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=e-r,o=t-i,s=a*a*a*(a*(a*6-15)+10),c=o*o*o*(o*(o*6-15)+10),l=ii(r)+n,u=ii(i)+n,d=ii(r+1)+n,f=ii(i+1)+n,p=ai(l,u),m=ai(d,u),h=ai(l,f),g=ai(d,f),_=p+(m-p)*s;return(_+(h+(g-h)*s-_)*c)*2-1}function ci(e,t,n,r,i){let a=Math.floor(e),o=Math.floor(t),s=e-a,c=t-o,l=0;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let u=ii(a+t),d=ii(o+e),f=u+n,p=d+n,m=ai(f+19.3,p+73.7);if(m>i||m>i*(.45+.55*ri(-.35,.55,si(u*.125,d*.125,5))))continue;let[h,g]=oi(f,p),_=t+.18+h*.64,v=e+.18+g*.64,y=ai(f+53.1,p+91.7),b=.1+y*y*.3,x=ai(f+131.7,p+47.3),S=.25+x*x*.75,C=.92+.16*ai(f+211.3,p+17.9),w=(s-_)*C,T=(c-v)/C,E=Math.hypot(w,T)/b;if(E>=1.92)continue;let D=Math.atan2(T,w),O=h*6.2831853,k=g*6.2831853,A=E*(1+(.045*Math.cos(3*D+O)+.03*Math.cos(5*D-k))*ri(.15,.75,E));if(A>=1.75)continue;let j=.13*S*S,M=(1+j)*(A*A)-1,N;if(A<1)N=j-4*j*(A-1);else{let e=1-ni((A-1)/.75,0,1);N=j*e*e*e}let P=.07+.26*(1-S),F=ni(.5+.5*(N-M)/P,0,1),ee=N*(1-F)+M*F-P*F*(1-F),te=b/.32*(.45+.55*S);l+=ee*r*te}return l}function li(e,t,n,r,i,a,o,s=6,c=1){let l=Math.max(c,1e-4),u=a/l;if(o<=.001||u>=115e3)return 0;let d=e=>ri(s+6,s+7.2,e),f=a=>{let o=a-e,s=2**o,c=o>=0?ii(t*s):t*s,l=o>=0?ii(n*s):n*s;return[c+r*s,l+i*s]},p=0,m=0,h=0,g=(1-ri(22e3,115e3,u))*o*d(13);if(g>5e-4){let[e,t]=f(13);m=si(e,t,7),h=si(e,t,19);let n=si(e+m*.55,t+h*.55,23);p+=n*13.5*g,p+=ci(e,t,67,24,.22)*g}let _=(1-ri(12e3,55e3,u))*o*d(14);if(_>5e-4){let[e,t]=f(14),n=si(e+h*.65,t-m*.65,11);p+=n*6.8*_,p+=ci(e,t,89,14,.21)*_,m=n,h=si(e,t,29)}let v=(1-ri(6e3,32e3,u))*o*d(15);if(v>5e-4){let[e,t]=f(15),n=si(e+m*.6,t+h*.6,43);p+=n*3.1*v,p+=ci(e,t,113,6.2,.16)*v,m=n}let y=(1-ri(2200,16e3,u))*o*d(16);if(y>5e-4){let[e,t]=f(16),n=si(e+h*.55,t+m*.55,37);p+=n*1.35*y,p+=ci(e,t,173,2.5,.13)*y}let b=(1-ri(1200,7500,u))*o*d(17);if(b>5e-4){let[e,t]=f(17),n=si(e+m*.5,t-h*.5,53);p+=n*.65*b,p+=ci(e,t,229,1.15,.16)*b,h=n}let x=(1-ri(250,3500,u))*o*d(18);if(x>5e-4){let[e,t]=f(18);p+=si(e+m*.45,t+h*.45,71)*.42*x}let S=(1-ri(200,2200,u))*o*d(19);if(S>5e-4){let[e,t]=f(19);p+=si(e+h*.4,t+m*.4,97)*.16*S,p+=ci(e,t,353,.28,.2)*S}let C=(1-ri(35,450,u))*o*d(20);if(C>5e-4){let[e,t]=f(20);p+=si(e,t,137)*.06*C,p+=ci(e,t,509,.09,.2)*C}return p*l}function ui(e){let t=e.x,n=-e.z,r=e.y,i=Math.abs(t),a=Math.abs(n),o=Math.abs(r);if(i===0&&a===0&&o===0)return{face:0,u:.5,v:.5};let s=0,c=0,l=0;i>=a&&i>=o?t>=0?(s=0,c=n/t,l=r/t):(s=3,c=r/t,l=n/t):a>=i&&a>=o?n>=0?(s=1,c=-t/n,l=r/n):(s=4,c=r/n,l=-t/n):r>=0?(s=2,c=-t/r,l=-n/r):(s=5,c=-n/r,l=-t/r);let u=e=>{let t=ni(e,-1,1);return t>=0?.5*Math.sqrt(1+3*t):1-.5*Math.sqrt(1-3*t)};return{face:s,u:ni(u(c),0,1),v:ni(u(l),0,1)}}var di={performance:{tier:`performance`,maxRenderPixels:155e4,maxDpr:1,s2SseThreshold:50,s2MaxCacheSize:240,s2ColorSmoothness:0,fastEarthClouds:!0},balanced:{tier:`balanced`,maxRenderPixels:25e5,maxDpr:1.5,s2SseThreshold:44,s2MaxCacheSize:420,s2ColorSmoothness:1,fastEarthClouds:!1},ultra:{tier:`ultra`,maxRenderPixels:9e6,maxDpr:2,s2SseThreshold:38,s2MaxCacheSize:800,s2ColorSmoothness:2,fastEarthClouds:!1}},fi=`whiterabbit:quality-changed`,pi=`whiterabbit_graphics_quality`,mi=`whiterabbit_resolution_scale`,hi=`whiterabbit_idle_superres`,gi=function(){if(typeof window>`u`)return`auto`;try{let e=window.localStorage.getItem(pi);if(e===`auto`||e===`performance`||e===`balanced`||e===`ultra`)return e}catch{}return`auto`}(),_i=function(){if(typeof window>`u`)return null;try{let e=window.localStorage.getItem(mi);if(!e||e===`auto`)return null;let t=Number(e);if(Number.isFinite(t)&&t>=.5&&t<=1)return Number(t.toFixed(2))}catch{}return null}(),vi=function(){if(typeof window>`u`)return!0;try{let e=window.localStorage.getItem(hi);if(e===`0`||e===`false`)return!1}catch{}return!0}(),yi=`ultra`;function bi(e,t=2073600,n){let r=e.toLowerCase();if(/swiftshader|llvmpipe|software|microsoft basic render/i.test(r)||typeof n==`number`&&n>0&&n<=4)return`performance`;let i=/\b(rtx|gtx|titan|quadro|tesla|l40|a100|a6000|a4000)\b/i.test(r),a=/\b(rx\s*[4-9]\d{2,3}|r9\s|r7\s|pro\s*w|firepro|vega\s*(56|64)|radeon\s*vii)\b/i.test(r),o=/\barc\s*[ab]\d{3}\b/i.test(r),s=/\bapple\s+m[1-9]\s+(pro|max|ultra)\b/i.test(r);return i||a||o||s?`ultra`:/\b(intel|uhd|iris|hd graphics|radeon|vega\s*[3-9]|vega\s*1[01]|mali|adreno|powervr|apple gpu|apple m[1-9])\b/i.test(r)?/\b(apple\s+m[1-9]|iris\s*xe|780m|880m|890m|680m)\b/i.test(r)&&t<=26e5?`balanced`:t>24e5?`performance`:`balanced`:`ultra`}function xi(e){let t=e.getContext(),n=`WebGL2`;if(t){let e=t.getExtension(`WEBGL_debug_renderer_info`);e&&(n=String(t.getParameter(e.UNMASKED_RENDERER_WEBGL)||`WebGL2`))}let r=typeof window<`u`?Math.max(1,window.innerWidth)*Math.max(1,window.innerHeight):2073600,i=typeof navigator<`u`?navigator.deviceMemory:void 0;return yi=bi(n,r,i)}function Si(){return gi}function Ci(){return yi}function wi(){return gi===`auto`?yi:gi}function Ti(){return di[wi()]}function Ei(e){if(gi!==e&&(gi=e,typeof window<`u`)){try{window.localStorage.setItem(pi,e)}catch{}window.dispatchEvent(new CustomEvent(fi,{detail:{mode:e,resolved:wi()}}))}}function ea(){return _i}function ta(e){let t=e===null?null:Number(Math.max(.5,Math.min(1,e)).toFixed(2));if(_i!==t&&(_i=t,typeof window<`u`)){try{t===null?window.localStorage.removeItem(mi):window.localStorage.setItem(mi,String(t))}catch{}window.dispatchEvent(new CustomEvent(fi,{detail:{mode:gi,resolved:wi(),resolutionScale:t}}))}}function na(){return vi}function ra(e){let t=!!e;if(vi!==t&&(vi=t,typeof window<`u`)){try{window.localStorage.setItem(hi,t?`1`:`0`)}catch{}window.dispatchEvent(new CustomEvent(fi,{detail:{mode:gi,resolved:wi(),idleSuperRes:t}}))}}function ia(e,t,n=typeof window<`u`&&window.devicePixelRatio||1){let r=Ti(),i=Math.max(n,1);if(_i!==null){let e=Math.min(i,Math.max(r.maxDpr,1));return Math.max(.5,Math.min(2,Number((e*_i).toFixed(3))))}let a=Math.min(i,r.maxDpr),o=Math.max(e,1),s=Math.max(t,1);if(o*s*a*a<=r.maxRenderPixels)return a;let c=Math.sqrt(r.maxRenderPixels/(o*s));return Math.max(.5,Math.min(a,Number(c.toFixed(3))))}function aa(e,t,n=typeof window<`u`&&window.devicePixelRatio||1){let r=ia(e,t,n);if(!vi)return r;let i=Ti(),a=Math.min(Math.max(n,1),i.maxDpr),o=Math.max(e,1),s=Math.max(t,1),c=Math.max(i.maxRenderPixels*3.6,55e5),l=o*s*a*a<=c?a:Math.max(r,Math.min(a,Number(Math.sqrt(c/(o*s)).toFixed(3))));return Math.max(r,l)}var oa=`whiterabbit:hdr-changed`,sa=`whiterabbit_hdr_v1`,ca={enabled:!1,peakLuminance:3.2,bloomStrength:.45};function la(e,t,n){return Math.max(t,Math.min(n,e))}function ua(e){if(typeof window<`u`)try{window.localStorage.setItem(sa,JSON.stringify(e))}catch{}}var K=function(){if(typeof window>`u`)return{...ca};try{let e=window.localStorage.getItem(sa);if(!e)return{...ca};let t=JSON.parse(e);return{enabled:typeof t.enabled==`boolean`?t.enabled:ca.enabled,peakLuminance:typeof t.peakLuminance==`number`&&Number.isFinite(t.peakLuminance)?la(t.peakLuminance,1.5,6):ca.peakLuminance,bloomStrength:typeof t.bloomStrength==`number`&&Number.isFinite(t.bloomStrength)?la(t.bloomStrength,0,1.5):ca.bloomStrength}}catch{return{...ca}}}(),da=null,fa=!1,pa={value:1},ma={value:0};function ha(){ma.value=+!!(K.enabled||da?.usesReversedDepthFloatTarget),pa.value=K.enabled?da?.extendedHdrActive??!1?la(1.8+(K.peakLuminance-1.5)*.28,1.8,2.95):la(1.32+(K.peakLuminance-1.5)*.08,1.32,1.68):1}ha();function ga(){if(typeof window>`u`||typeof window.matchMedia!=`function`)return!1;try{return window.matchMedia(`(dynamic-range: high)`).matches}catch{return!1}}function _a(){if(!(fa||typeof window>`u`||typeof window.matchMedia!=`function`)){fa=!0;try{let e=window.matchMedia(`(dynamic-range: high)`);typeof e.addEventListener==`function`&&e.addEventListener(`change`,()=>{da?.syncConfiguration(),va()})}catch{}}}function va(){typeof window<`u`&&window.dispatchEvent(new CustomEvent(oa,{detail:wa()}))}function ya(){return{...K}}function ba(){return K.enabled}function xa(e){let t=!!e;K.enabled!==t&&(K={...K,enabled:t},ua(K),ha(),da?.syncConfiguration(),va())}function Sa(e){let t=la(e,1.5,6);Math.abs(K.peakLuminance-t)<1e-4||(K={...K,peakLuminance:t},ua(K),ha(),va())}function Ca(e){let t=la(e,0,1.5);Math.abs(K.bloomStrength-t)<1e-4||(K={...K,bloomStrength:t},ua(K),va())}function wa(){let e=ga(),t=da?.browserSupportsFloatBackbuffer??!1,n=da?.extendedHdrActive??!1,r=`Off`;return K.enabled&&(r=n?`Extended HDR (RGBA16F · ${K.peakLuminance.toFixed(1)}×)`:`HDR Bloom (SDR)`),{enabled:K.enabled,displaySupportsHdr:e,browserSupportsFloatBackbuffer:t,extendedHdrActive:n,peakLuminance:K.peakLuminance,bloomStrength:K.bloomStrength,modeLabel:r}}var Ta=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`,Ea=`
  precision highp float;
  uniform sampler2D tBg;
  uniform float uStarHdrPeak;
  varying vec2 vUv;

  vec3 srgbToLinearExact(vec3 c) {
    vec3 lo = c / 12.92;
    vec3 hi = pow((c + 0.055) / 1.055, vec3(2.4));
    return mix(lo, hi, step(vec3(0.04045), c));
  }

  float agxSigmoidScalar(float x) {
    float x2 = x * x;
    float x4 = x2 * x2;
    return + 15.5 * x4 * x2
           - 40.14 * x4 * x
           + 31.96 * x4
           - 6.868 * x2 * x
           + 0.4298 * x2
           + 0.1191 * x
           - 0.00232;
  }

  // Exact monotonic inverse of Three.js AgX neutral luminance curve (8-step bisection -> <0.2% error)
  float invAgxChannel(float y) {
    if (y <= 1e-5) return 0.0;
    float yc = clamp(y, 0.0, 0.90);
    float targetSig = pow(yc, 1.0 / 2.2);
    float lo = 0.0;
    float hi = 1.0;
    for (int i = 0; i < 8; i++) {
      float mid = 0.5 * (lo + hi);
      if (agxSigmoidScalar(mid) < targetSig) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    float t = 0.5 * (lo + hi);
    float ev = mix(-12.47393, 4.026069, t);
    return exp2(ev) * smoothstep(0.0, 0.0018, yc);
  }

  vec3 invAgxLumaPreserving(vec3 lin) {
    float luma = dot(lin, vec3(0.2126, 0.7152, 0.0722));
    if (luma < 1e-5) return vec3(0.0);
    float target = invAgxChannel(luma);
    return lin * (target / luma);
  }

  void main() {
    vec3 raw = max(texture2D(tBg, vUv).rgb, vec3(0.0));
    vec3 baseSrgb = min(raw, vec3(1.0));
    vec3 overshoot = max(raw - vec3(1.0), vec3(0.0));

    vec3 lin = srgbToLinearExact(baseSrgb);
    vec3 preAgx = invAgxLumaPreserving(lin);

    float hdrGain = max(0.0, uStarHdrPeak - 1.0);
    if (hdrGain > 0.001) {
      float srgbLuma = dot(baseSrgb, vec3(0.2126, 0.7152, 0.0722));
      float coreMask = smoothstep(0.76, 0.99, srgbLuma);
      float starLift = 1.0 + coreMask * coreMask * hdrGain * 0.42;
      vec3 hdrExcess = overshoot / (vec3(1.0) + overshoot * 0.85) * (hdrGain * 0.55);
      gl_FragColor = vec4(preAgx * starLift + hdrExcess, 1.0);
    } else {
      gl_FragColor = vec4(preAgx, 1.0);
    }
  }
`,eo=`
  precision highp float;
  uniform sampler2D tSource;
  uniform vec2 uTexelSize;
  uniform float uThreshold;
  uniform float uSoftKnee;
  varying vec2 vUv;

  vec3 extractBright(vec3 c) {
    c = min(c, vec3(3.2)); // prevent single-pixel star/glint fireflies from forming giant bloom balls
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
`,to=`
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
`,no=`
  precision highp float;
  uniform sampler2D tSource;
  uniform vec2 uTexelSize;
  uniform float uWeight;
  varying vec2 vUv;

  void main() {
    vec2 t = uTexelSize * 0.92;
    vec3 s = texture2D(tSource, vUv).rgb * 4.0;
    s += (texture2D(tSource, vUv + vec2(-t.x, 0.0)).rgb +
          texture2D(tSource, vUv + vec2( t.x, 0.0)).rgb +
          texture2D(tSource, vUv + vec2(0.0, -t.y)).rgb +
          texture2D(tSource, vUv + vec2(0.0,  t.y)).rgb) * 2.0;
    s += texture2D(tSource, vUv + vec2(-t.x, -t.y)).rgb +
         texture2D(tSource, vUv + vec2( t.x, -t.y)).rgb +
         texture2D(tSource, vUv + vec2(-t.x,  t.y)).rgb +
         texture2D(tSource, vUv + vec2( t.x,  t.y)).rgb;
    gl_FragColor = vec4((s / 16.0) * uWeight, 1.0);
  }
`,ro=`
  precision highp float;
  uniform sampler2D tScene;
  uniform sampler2D tBloom;
  uniform float uExposure;
  uniform float uBloomStrength;
  uniform float uPeakLuminance;
  uniform float uExtendedHdr;
  varying vec2 vUv;

  const mat3 WR_REC2020_TO_SRGB = mat3(
    vec3( 1.6605, -0.1246, -0.0182 ),
    vec3( -0.5876,  1.1329, -0.1006 ),
    vec3( -0.0728, -0.0083,  1.1187 )
  );
  const mat3 WR_SRGB_TO_REC2020 = mat3(
    vec3( 0.6274,  0.0691,  0.0164 ),
    vec3( 0.3293,  0.9195,  0.0880 ),
    vec3( 0.0433,  0.0113,  0.8956 )
  );

  vec3 wrAgxContrastApprox(vec3 x) {
    vec3 x2 = x * x;
    vec3 x4 = x2 * x2;
    return + 15.5 * x4 * x2
           - 40.14 * x4 * x
           + 31.96 * x4
           - 6.868 * x2 * x
           + 0.4298 * x2
           + 0.1191 * x
           - 0.00232;
  }

  vec3 wrAgxToneMapping(vec3 color) {
    const mat3 AgXInsetMatrix = mat3(
      vec3( 0.856627153315983,  0.137318972929847,  0.11189821299995 ),
      vec3( 0.0951212405381588, 0.761241990602591,  0.0767994186031903 ),
      vec3( 0.0482516061458583, 0.101439036467562,  0.811302368396859 )
    );
    const mat3 AgXOutsetMatrix = mat3(
      vec3(  1.1271005818144368,  -0.1413297634984383,  -0.14132976349843826 ),
      vec3( -0.11060664309660323,  1.157823702216272,   -0.11060664309660294 ),
      vec3( -0.016493938717834573, -0.016493938717834257, 1.2519364065950405 )
    );
    const float AgxMinEv = -12.47393;
    const float AgxMaxEv = 4.026069;

    color = WR_SRGB_TO_REC2020 * color;
    color = AgXInsetMatrix * color;
    color = max(color, 1e-10);
    color = log2(color);
    color = (color - AgxMinEv) / (AgxMaxEv - AgxMinEv);
    color = clamp(color, 0.0, 1.0);
    color = wrAgxContrastApprox(color);
    color = AgXOutsetMatrix * color;
    color = pow(max(vec3(0.0), color), vec3(2.2));
    color = WR_REC2020_TO_SRGB * color;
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
      // Filmic AgX-HDR ODT:
      // 1) Preserves exact SDR AgX shadows, dark planet/Moon night sides, rich Earth ocean blues,
      //    and refined icy-blue orbit lines across [0 .. 0.65] for 1:1 SDR<->HDR parity.
      // 2) Smoothly expands true HDR emitters (Sun photosphere, corona, bright star cores, specular
      //    glints, nebula cores) above SDR white up to uPeakLuminance with clean AgX hue rolloff.
      vec3 base = wrAgxToneMapping(hdr);
      float peak = max(1.25, uPeakLuminance);
      float lumaIn = dot(hdr, vec3(0.2126, 0.7152, 0.0722));
      float lumaBase = dot(base, vec3(0.2126, 0.7152, 0.0722));
      float over = max(0.0, lumaIn - 0.65);
      float head = max(0.05, peak - 0.85);
      float extra = head * (over / (over + head * 1.15));
      float liftWeight = smoothstep(0.65, 1.45, lumaIn);
      float targetLuma = lumaBase + extra * liftWeight;
      vec3 outHdr = base * (targetLuma / max(lumaBase, 1e-5));
      float desat = smoothstep(peak * 0.72, peak * 1.08, targetLuma) * 0.18;
      outHdr = mix(outHdr, vec3(targetLuma), desat);
      gl_FragColor = vec4(max(outHdr, vec3(0.0)), 1.0);
    } else {
      vec3 mapped = wrAgxToneMapping(hdr);
      gl_FragColor = vec4(linearToSrgb(mapped), 1.0);
    }
  }
`,io=class{renderer;quadScene;quadCamera;quadMesh;bgLinearMat;bloomExtractMat;bloomDownMat;bloomUpMat;outputMat;bgTarget=null;sceneTarget=null;bloomMips=[];allocatedW=0;allocatedH=0;allocatedSamples=0;allocatedWithBloom=!1;backbufferIsFloat=!1;browserSupportsFloatBackbuffer=!1;extendedHdrActive=!1;usesReversedDepthFloatTarget=!1;constructor(e){this.renderer=e,da=this,_a(),this.browserSupportsFloatBackbuffer=this.probeFloatBackbufferSupport(),this.usesReversedDepthFloatTarget=!!(this.renderer.capabilities?.isWebGL2&&this.renderer.capabilities?.reversedDepthBuffer);let t=new F;t.setAttribute(`position`,new y([-1,-1,0,3,-1,0,-1,3,0],3)),t.setAttribute(`uv`,new y([0,0,2,0,0,2],2)),this.bgLinearMat=new R({vertexShader:Ta,fragmentShader:Ea,uniforms:{tBg:{value:null},uStarHdrPeak:{value:2.2}},depthTest:!1,depthWrite:!1}),this.bloomExtractMat=new R({vertexShader:Ta,fragmentShader:eo,uniforms:{tSource:{value:null},uTexelSize:{value:new S(1/512,1/512)},uThreshold:{value:1.38},uSoftKnee:{value:.22}},depthTest:!1,depthWrite:!1}),this.bloomDownMat=new R({vertexShader:Ta,fragmentShader:to,uniforms:{tSource:{value:null},uTexelSize:{value:new S(1/256,1/256)}},depthTest:!1,depthWrite:!1}),this.bloomUpMat=new R({vertexShader:Ta,fragmentShader:no,uniforms:{tSource:{value:null},uTexelSize:{value:new S(1/256,1/256)},uWeight:{value:.65}},depthTest:!1,depthWrite:!1,blending:2,transparent:!0}),this.outputMat=new R({vertexShader:Ta,fragmentShader:ro,uniforms:{tScene:{value:null},tBloom:{value:null},uExposure:{value:1},uBloomStrength:{value:.45},uPeakLuminance:{value:3.2},uExtendedHdr:{value:0}},depthTest:!1,depthWrite:!1}),this.quadCamera=new p(-1,1,1,-1,0,1),this.quadMesh=new z(t,this.outputMat),this.quadMesh.frustumCulled=!1,this.quadScene=new _e,this.quadScene.add(this.quadMesh),typeof window<`u`&&window.addEventListener(fi,()=>this.syncConfiguration()),this.renderer.domElement?.addEventListener(`webglcontextrestored`,()=>{this.disposeTargets(),this.onResize()}),this.syncConfiguration()}probeFloatBackbufferSupport(){try{let e=typeof this.renderer.getContext==`function`?this.renderer.getContext():null;return!e||!this.renderer.capabilities?.isWebGL2?!1:!!(e.getExtension(`EXT_color_buffer_half_float`)||e.getExtension(`EXT_color_buffer_float`))&&typeof e.drawingBufferStorage==`function`&&`drawingBufferColorSpace`in e}catch{return!1}}syncConfiguration(){let e=K.enabled,t=typeof this.renderer.getContext==`function`?this.renderer.getContext():null,n=this.renderer.domElement??null;if(!e){if(!this.usesReversedDepthFloatTarget)this.disposeTargets();else if(this.bloomMips.length>0){for(let e of this.bloomMips)e.dispose();this.bloomMips=[],this.allocatedWithBloom=!1}if(this.extendedHdrActive=!1,this.backbufferIsFloat&&t&&n){try{n.configureHighDynamicRange?.({mode:`standard`}),`drawingBufferColorSpace`in t&&(t.drawingBufferColorSpace=`srgb`),typeof t.drawingBufferStorage==`function`&&t.drawingBufferStorage(t.RGBA8,t.drawingBufferWidth||n.width,t.drawingBufferHeight||n.height)}catch{}this.backbufferIsFloat=!1}ha();return}let r=ga(),i=!1;if(r&&this.browserSupportsFloatBackbuffer&&t&&n){let e=t.drawingBufferWidth||n.width,r=t.drawingBufferHeight||n.height;if(e>0&&r>0)try{for(;t.getError()!==t.NO_ERROR;);t.drawingBufferStorage?.(t.RGBA16F,e,r),t.getError()===t.NO_ERROR&&(t.drawingBufferColorSpace=`srgb-linear`,n.configureHighDynamicRange?.({mode:`extended`}),t.getError()===t.NO_ERROR&&t.drawingBufferColorSpace===`srgb-linear`&&(i=!0,this.backbufferIsFloat=!0))}catch{i=!1}}if(!i&&this.backbufferIsFloat&&t&&n){try{n.configureHighDynamicRange?.({mode:`standard`}),`drawingBufferColorSpace`in t&&(t.drawingBufferColorSpace=`srgb`),t.drawingBufferStorage?.(t.RGBA8,t.drawingBufferWidth||n.width,t.drawingBufferHeight||n.height)}catch{}this.backbufferIsFloat=!1}this.extendedHdrActive=i,ha()}onResize(){(K.enabled||this.usesReversedDepthFloatTarget)&&(this.syncConfiguration(),this.ensureTargets(K.enabled))}ensureTargets(e){let t=new S;this.renderer.getDrawingBufferSize(t);let n=Math.max(1,Math.floor(t.x)),r=Math.max(1,Math.floor(t.y)),i=wi(),a=this.renderer.capabilities.isWebGL2?Math.min(4,this.renderer.capabilities.maxSamples||0):0,o=i===`performance`?0:a;if(this.sceneTarget&&this.bgTarget&&this.allocatedW===n&&this.allocatedH===r&&this.allocatedSamples===o&&(!e||this.allocatedWithBloom))return!0;this.disposeTargets();let s=this.renderer.capabilities.isWebGL2?_:le;this.bgTarget=new v(n,r,{type:s,format:j,minFilter:me,magFilter:me,depthBuffer:!1,stencilBuffer:!1,samples:0});let c={type:s,format:j,minFilter:me,magFilter:me,depthBuffer:!0,stencilBuffer:!1,samples:o,resolveDepthBuffer:!1,resolveStencilBuffer:!1};if(this.usesReversedDepthFloatTarget&&(c.depthTexture=new f(n,r,x)),this.sceneTarget=new v(n,r,c),this.bloomMips=[],e){let e=Math.max(2,n>>1),t=Math.max(2,r>>1);for(let n=0;n<4;n++)this.bloomMips.push(new v(e,t,{type:s,format:j,minFilter:me,magFilter:me,depthBuffer:!1,stencilBuffer:!1,samples:0})),e=Math.max(2,e>>1),t=Math.max(2,t>>1)}return this.allocatedW=n,this.allocatedH=r,this.allocatedSamples=o,this.allocatedWithBloom=e,!0}renderQuad(e,t,n){this.quadMesh.material=e,this.renderer.setRenderTarget(t),n&&this.renderer.clear(),this.renderer.render(this.quadScene,this.quadCamera)}render(e){let t=K.enabled,n=t?K.bloomStrength:0,r=t&&n>.005;if(!this.ensureTargets(r)||!this.bgTarget||!this.sceneTarget)return;let i=this.renderer.autoClear;if(this.renderer.autoClear=!1,this.renderer.setRenderTarget(this.bgTarget),this.renderer.clear(),e.renderBackground(),this.bgLinearMat.uniforms.tBg.value=this.bgTarget.texture,this.bgLinearMat.uniforms.uStarHdrPeak.value=t?la(1.6+(K.peakLuminance-1.5)*.42,1.6,3.5):1,this.renderQuad(this.bgLinearMat,this.sceneTarget,!0),this.renderer.setRenderTarget(this.sceneTarget),this.renderer.clearDepth(),e.renderWorld(),e.renderForeground(),r&&this.bloomMips.length>=4){this.bloomExtractMat.uniforms.tSource.value=this.sceneTarget.texture,this.bloomExtractMat.uniforms.uTexelSize.value.set(1/this.allocatedW,1/this.allocatedH),this.renderQuad(this.bloomExtractMat,this.bloomMips[0],!0);for(let e=1;e<this.bloomMips.length;e++){let t=this.bloomMips[e-1],n=this.bloomMips[e];this.bloomDownMat.uniforms.tSource.value=t.texture,this.bloomDownMat.uniforms.uTexelSize.value.set(1/t.width,1/t.height),this.renderQuad(this.bloomDownMat,n,!0)}let e=[.85,.68,.42];for(let t=this.bloomMips.length-1;t>0;t--){let n=this.bloomMips[t],r=this.bloomMips[t-1];this.bloomUpMat.uniforms.tSource.value=n.texture,this.bloomUpMat.uniforms.uTexelSize.value.set(1/n.width,1/n.height),this.bloomUpMat.uniforms.uWeight.value=e[t-1]??.55,this.renderQuad(this.bloomUpMat,r,!1)}}this.outputMat.uniforms.tScene.value=this.sceneTarget.texture,this.outputMat.uniforms.tBloom.value=this.bloomMips[0]?.texture??this.sceneTarget.texture,this.outputMat.uniforms.uExposure.value=this.renderer.toneMappingExposure,this.outputMat.uniforms.uBloomStrength.value=r?n*.65:0,this.outputMat.uniforms.uPeakLuminance.value=K.peakLuminance,this.outputMat.uniforms.uExtendedHdr.value=t&&this.extendedHdrActive?1:0,this.renderQuad(this.outputMat,null,!0),this.renderer.autoClear=i}disposeTargets(){this.bgTarget?.dispose(),this.bgTarget=null,this.sceneTarget&&=(this.sceneTarget.depthTexture?.dispose(),this.sceneTarget.dispose(),null);for(let e of this.bloomMips)e.dispose();this.bloomMips=[],this.allocatedW=0,this.allocatedH=0,this.allocatedSamples=0,this.allocatedWithBloom=!1}},ao={SKY_DOME:-100,SKY_EQ_GRID:-96,SKY_ALTAZ_GRID:-95,SKY_ECLIPTIC_LINE:-94,SKY_EXTRAS:-85,MILKY_WAY_BACKDROP:-10,MILKY_WAY_NEBULA:-6,MILKY_WAY_STARS:-5,DEEP_SKY_SHELL:-2,STARFIELD:-1,AUTO_HD_TILE_BASE:1,S2_CLOUDS:2,S2_ATMOSPHERE_LIMB:3,S2_ATMOSPHERE_HALO:4,GLOBAL_MAP_OVERLAY_BASE:5,EARTH_PC_GLOBE:8,EARTH_BORDERS:9,EARTH_SCIENCE_LINES:10,EARTH_OCEAN_CURRENTS:12,EARTH_CRATER_RINGS:12,EARTH_VOLCANO_POINTS:12,EARTH_WIND_STREAMLINES:13,EARTH_QUAKE_POINTS:13,EARTH_CRATER_POINTS:13,EARTH_AURORA_BASE:14,FARAH_EASTER_EGG:40,ECLIPSE_CORONA_BILLBOARD:60},oo={COAST_BORDERS:1.0025,DISTRICT_BORDERS:1.00255,STATE_BORDERS:1.0026,LAND_BORDERS:1.0027,S2_CLOUDS:1.0032,GLOBAL_MAP_OVERLAY:1.0036,PC_GLOBE:1.0038,SUBMARINE_CABLES:1.0046,TECTONIC_PLATES:1.0052,VOLCANOES:1.0062,EARTHQUAKES:1.0066,IMPACT_CRATERS:1.0068,OCEAN_CURRENTS:1.0102,GLOBAL_WINDS:1.0125,AURORA_BASE:1.014,AURORA_SPAN:.036},so={earth:{dayColor:[.16,.4,.95],sunsetColor:[.16,.26,.54],intensity:.44,haloScale:1.018,hasClouds:!0,cloudOpacity:.88,cloudAltitudeScale:1.0032},mars:{dayColor:[.88,.56,.36],sunsetColor:[.44,.56,.82],intensity:.42,haloScale:1.028,hasClouds:!1,cloudOpacity:0,cloudAltitudeScale:1.004},venus:{dayColor:[.96,.84,.58],sunsetColor:[.92,.56,.24],intensity:.55,haloScale:1.032,hasClouds:!1,cloudOpacity:0,cloudAltitudeScale:1.006},titan:{dayColor:[.92,.66,.24],sunsetColor:[.76,.36,.12],intensity:.62,haloScale:1.045,hasClouds:!1,cloudOpacity:0,cloudAltitudeScale:1.01}};function co(e){return so[e]??null}var lo=null;function uo(){if(lo)return lo;let e=new k().load(`/assets/textures/midres/earth_clouds.webp`);return e.wrapS=he,e.wrapT=fe,e.anisotropy=8,e.colorSpace=re,lo=e,e}var fo=class{group;preset;cloudsEnabled;cloudOpacity;cloudDriftSpeed=22e-5;atmosphereEnabled=!0;atmosphereIntensity;cutawayEnabled=!1;revealFade=1;cloudMesh=null;cloudMat=null;haloMesh;haloMat;limbMesh;limbMat;sharedGeo;radii=new T(6378137,6356752,6378137);invWorldMatrix=new I;localCamPos=new T;localSunDir=new T(1,0,0);constructor(e,t){let n=co(e);if(!n)throw Error(`No atmosphere preset defined for ${e}`);if(this.preset=n,this.cloudsEnabled=n.hasClouds,this.cloudOpacity=n.cloudOpacity,this.atmosphereIntensity=n.intensity,this.group=new g,this.group.name=`s2-atmosphere-${e}`,this.sharedGeo=new Ce(1,96,64),n.hasClouds){let e=uo();this.cloudMat=new R({uniforms:{uCloudMap:{value:e},uCloudIsKtx2:{value:0},uLiveCloudMap:{value:e},uUseLiveClouds:{value:0},uSunDirLocal:{value:new T(1,0,0)},uSunIntensity:{value:2},uAmbientIntensity:{value:.015},uOpacity:{value:n.cloudOpacity},uDrift:{value:0},uCloseFade:{value:1},uCloudRadii:{value:new T(6378137,6356752,6378137)},uEclipseOccluder:{value:new m(0,0,0,0)},uEclipseSunAngRad:{value:.00465},uEclipseHighlight:{value:0},uCutawayEnabled:{value:0},uFastClouds:{value:0},uHdrActive:ma},vertexShader:`
          #include <common>
          #include <logdepthbuf_pars_vertex>
          varying vec2 vUv;
          varying vec3 vNormalLocal;
          varying vec3 vPosLocal;
          void main() {
            vUv = uv;
            vNormalLocal = normalize(normal);
            vPosLocal = position;
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mvPosition;
            #include <logdepthbuf_vertex>
          }
        `,fragmentShader:`
          precision highp float;
          #include <common>
          #include <logdepthbuf_pars_fragment>

          uniform sampler2D uCloudMap;
          uniform float uCloudIsKtx2;
          uniform sampler2D uLiveCloudMap;
          uniform float uUseLiveClouds;
          uniform vec3 uSunDirLocal;
          uniform float uSunIntensity;
          uniform float uAmbientIntensity;
          uniform float uOpacity;
          uniform float uDrift;
          uniform float uCloseFade;
          uniform vec3 uCloudRadii;
          uniform vec4 uEclipseOccluder;
          uniform float uEclipseSunAngRad;
          uniform float uEclipseHighlight;
          uniform float uCutawayEnabled;
          uniform float uFastClouds;
          uniform float uHdrActive;

          varying vec2 vUv;
          varying vec3 vNormalLocal;
          varying vec3 vPosLocal;

          float hash31(vec3 p) {
            p = fract(p * 0.1031);
            p += dot(p, p.yzx + 33.33);
            return fract((p.x + p.y) * p.z);
          }

          float noise3(vec3 p) {
            vec3 i = floor(p);
            vec3 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
            float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
            float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
            float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
            float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
            float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
            float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
            float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
            float nx00 = mix(n000, n100, f.x);
            float nx10 = mix(n010, n110, f.x);
            float nx01 = mix(n001, n101, f.x);
            float nx11 = mix(n011, n111, f.x);
            return mix(mix(nx00, nx10, f.y), mix(nx01, nx11, f.y), f.z);
          }

          // Fast 4-tap C2 Cubic B-Spline texture filter on 8192x4096 clouds: eliminates bilinear diamonds
          // in Low Earth Orbit while letting hardware RepeatWrapping handle horizontal wrap seamlessly!
          vec3 sampleCloudBicubic(vec2 uv) {
            vec2 texSz = vec2(8192.0, 4096.0);
            vec2 tc = uv * texSz - 0.5;
            vec2 f = fract(tc);
            vec2 tcBase = tc - f;
            vec2 f2 = f * f;
            vec2 f3 = f2 * f;
            vec2 w0 = (1.0 / 6.0) * (1.0 - f) * (1.0 - f) * (1.0 - f);
            vec2 w1 = (1.0 / 6.0) * (3.0 * f3 - 6.0 * f2 + 4.0);
            vec2 w2 = (1.0 / 6.0) * (-3.0 * f3 + 3.0 * f2 + 3.0 * f + 1.0);
            vec2 w3 = (1.0 / 6.0) * f3;
            vec2 s0 = w0 + w1;
            vec2 s1 = w2 + w3;
            vec2 t0 = -1.0 + w1 / s0;
            vec2 t1 =  1.0 + w3 / s1;
            vec2 uv0 = (tcBase + 0.5 + t0) / texSz;
            vec2 uv1 = (tcBase + 0.5 + t1) / texSz;
            vec3 c00 = texture2D(uCloudMap, vec2(uv0.x, clamp(uv0.y, 0.001, 0.999)), -4.0).rgb;
            vec3 c10 = texture2D(uCloudMap, vec2(uv1.x, clamp(uv0.y, 0.001, 0.999)), -4.0).rgb;
            vec3 c01 = texture2D(uCloudMap, vec2(uv0.x, clamp(uv1.y, 0.001, 0.999)), -4.0).rgb;
            vec3 c11 = texture2D(uCloudMap, vec2(uv1.x, clamp(uv1.y, 0.001, 0.999)), -4.0).rgb;
            return (c00 * s0.x + c10 * s1.x) * s0.y + (c01 * s0.x + c11 * s1.x) * s1.y;
          }

          float sampleLiveCloudClean(vec2 uv, float lodBias) {
            // Rely on hardware RepeatWrapping for uv.x (NEVER fract() -> avoids 1-px mipmap seam line!)
            vec2 wUv = vec2(uv.x, clamp(uv.y, 0.001, 0.999));
            float rawIr = texture2D(uLiveCloudMap, wUv, lodBias).r;
            // Convert compressed thermal-IR brightness temperature into natural visible-light optical thickness
            // (matches NASA MODIS visible cloud translucency ~0.22 mean without chalk-white clipping!)
            float normIr = clamp((rawIr - 0.30) / 0.70, 0.0, 1.0);
            return pow(normIr, 3.0) * 0.82;
          }

          float sampleCloudHeightAt(vec2 nasaUv, vec2 liveUv, float polarBlend) {
            vec2 wNasa = vec2(nasaUv.x, clamp(nasaUv.y, 0.001, 0.999));
            // Mipmap LOD bias +1.4 gives a hardware-smoothed cloud-top relief heightfield in 1 tap
            float hNasa = texture2D(uCloudMap, wNasa, 1.4).r;
            float h = hNasa;
            if (uUseLiveClouds > 0.5 && polarBlend < 0.999) {
              float hLive = sampleLiveCloudClean(liveUv, 1.2);
              h = mix(hLive, hNasa, polarBlend);
            }
            return pow(max(h, 0.0), 0.82);
          }

          void main() {
            #include <logdepthbuf_fragment>
            vec3 sp = normalize(vPosLocal);
            if (uCutawayEnabled > 0.5 && sp.x > 0.0 && sp.y > 0.0 && sp.z > 0.0) discard;
            // KTX2 textures use flipY=false (+90N at v=0); WebP fallback uses flipY=true (+90N at v=1)
            float vCoord = mix(vUv.y, 1.0 - vUv.y, uCloudIsKtx2);
            // Continuous unwrapped U (hardware RepeatWrapping wraps seamlessly with zero meridian seam!)
            vec2 cuv = vec2(vUv.x + uDrift, vCoord);
            vec3 cTex = texture2D(uCloudMap, cuv).rgb;
            // Blend into C2 Cubic B-Spline ONLY when magnifying in Low Earth Orbit (skipped in Performance mode)
            if (uCloudIsKtx2 > 0.5 && uFastClouds < 0.5) {
              float texelsPerPx = fwidth(cuv.x) * 8192.0;
              float bicubicWeight = 1.0 - smoothstep(0.75, 1.85, texelsPerPx);
              if (bicubicWeight > 0.005) {
                cTex = mix(cTex, sampleCloudBicubic(cuv), bicubicWeight);
              }
            }
            float baseCloud = cTex.r;
            // Geostationary live satellites cover +/-60 deg cleanly; blend seamlessly into NASA 8K polar clouds above +/-56 deg
            float polarBlend = smoothstep(0.82, 0.91, abs(sp.y));
            vec2 liveUv = vec2(vUv.x, vUv.y);
            if (uUseLiveClouds > 0.5 && polarBlend < 0.999) {
              float liveCloud = sampleLiveCloudClean(liveUv, 0.0);
              baseCloud = mix(liveCloud, baseCloud, polarBlend);
            }
            float baseHeight = uFastClouds < 0.5 ? sampleCloudHeightAt(cuv, liveUv, polarBlend) : baseCloud;

            // Subtle 3D spherical wispy turbulence (skipped in Performance mode to save 16 hash31/px!)
            float cloud = baseCloud;
            if (uFastClouds < 0.5) {
              float wispDrift = mix(uDrift, 0.0, uUseLiveClouds);
              float wisp =
                noise3(sp * 56.0 + vec3(wispDrift * 14.0, wispDrift * 4.0, 0.0)) * 0.62 +
                noise3(sp * 132.0 - vec3(wispDrift * 26.0, 0.0, wispDrift * 6.0)) * 0.38;
              float wispAmp = mix(0.22, 0.13, uCloudIsKtx2);
              cloud = clamp(baseCloud + (wisp - 0.5) * wispAmp * smoothstep(0.06, 0.52, baseCloud), 0.0, 1.0);
            }
            cloud = smoothstep(0.045, 0.92, cloud);

            float alpha = cloud * uOpacity * uCloseFade;
            if (alpha < 0.004) discard;

            vec3 n = normalize(vNormalLocal);
            vec3 sunDir = normalize(uSunDirLocal);
            float NdotL = dot(n, sunDir);
            float dayTerm = smoothstep(-0.20, 0.26, NdotL);
            float lit = max(NdotL, 0.0);

            // 3D Cloud-Top Relief & Directional Self-Shadowing (skipped in Performance mode)
            float sunwardBoost = 0.0;
            float selfOcc = 0.0;
            float reliefFade = smoothstep(-0.08, 0.16, NdotL);
            if (uFastClouds < 0.5 && reliefFade > 0.001) {
              vec3 eastRaw = vec3(sp.z, 0.0, -sp.x);
              float cosLat = length(eastRaw);
              vec3 tanEast = (cosLat > 1e-4) ? (eastRaw / cosLat) : vec3(0.0, 0.0, -1.0);
              vec3 tanNorth = normalize(cross(sp, tanEast));
              float sunE = dot(sunDir, tanEast);
              float sunN = dot(sunDir, tanNorth);
              // Northward motion decreases v in KTX2 (v=0 at North Pole) and increases v in JPEG/WebP (v=1 at North Pole)
              float vSignNasa = mix(1.0, -1.0, uCloudIsKtx2);
              float uScale = 0.5 / max(cosLat, 0.30);
              vec2 sunUvNasa = vec2(sunE * uScale, sunN * vSignNasa);
              vec2 sunUvLive = vec2(sunE * uScale, sunN);
              float sunUvLen = length(sunUvNasa);
              if (sunUvLen > 0.01) {
                sunUvNasa /= sunUvLen;
                sunUvLive /= max(length(sunUvLive), 0.01);
                float stepBase = mix(0.0012, 0.00058, uCloudIsKtx2);
                float h1 = sampleCloudHeightAt(cuv + sunUvNasa * stepBase, liveUv + sunUvLive * stepBase, polarBlend);
                float h2 = sampleCloudHeightAt(cuv + sunUvNasa * (stepBase * 2.5), liveUv + sunUvLive * (stepBase * 2.5), polarBlend);
                float lowSunRelief = mix(1.55, 0.60, smoothstep(0.06, 0.72, lit)) * reliefFade;
                selfOcc = clamp((max(h1 - baseHeight, 0.0) * 1.10 + max(h2 - baseHeight, 0.0) * 0.70) * lowSunRelief, 0.0, 0.62);
                sunwardBoost = clamp(max(baseHeight - h1, 0.0) * 0.62 * lowSunRelief, 0.0, 0.24);
              }
            }

            // Analytical Moon eclipse shadow across Earth's cloud deck (exact match with S2 surface shadow!)
            float cloudEclipse = 1.0;
            if (uEclipseOccluder.w > 0.0 && NdotL > -0.05) {
              vec3 cloudPosM = vPosLocal * uCloudRadii;
              vec3 toOcc = uEclipseOccluder.xyz - cloudPosM;
              float tProj = dot(toOcc, sunDir);
              if (tProj > 0.0) {
                float perp2 = max(dot(toOcc, toOcc) - tProj * tProj, 0.0);
                float sepAng = sqrt(perp2) / tProj;
                float occAng = uEclipseOccluder.w / tProj;
                float sunAng = max(uEclipseSunAngRad, 1e-5);
                float outerAng = sunAng + occAng;
                if (sepAng < outerAng) {
                  float innerAng = abs(occAng - sunAng);
                  float pen = clamp((sepAng - innerAng) / max(outerAng - innerAng, 1e-6), 0.0, 1.0);
                  float penSmooth = pen * pen * (3.0 - 2.0 * pen);
                  float coreVis = (occAng >= sunAng)
                    ? 0.0
                    : clamp(1.0 - (occAng * occAng) / (sunAng * sunAng), 0.0, 1.0);
                  cloudEclipse = mix(coreVis, 1.0, penSmooth);
                  if (uEclipseHighlight > 0.01) {
                    float coreSpot = 1.0 - smoothstep(max(innerAng, outerAng * 0.08), outerAng * 0.24, sepAng);
                    cloudEclipse = mix(cloudEclipse, pow(cloudEclipse, 2.1) * (1.0 - 0.72 * coreSpot), uEclipseHighlight);
                  }
                }
              }
            }

            // Continuous C2-smooth atmospheric twilight wrap (zero kink at NdotL=0, zero dark-grey shelf!)
            float wrapLit = clamp((NdotL + 0.12) / 1.12, 0.0, 1.0);
            float wrapEase = wrapLit * wrapLit * (3.0 - 2.0 * wrapLit);
            float solarCurve = mix(wrapEase * wrapEase, pow(wrapLit, 1.05), smoothstep(0.04, 0.42, wrapLit));

            // Subtle photographic dusk warmth on grazing high-altitude cloud tops + cool sky-blue self-shadows
            float twilight = smoothstep(-0.10, 0.06, NdotL) * (1.0 - smoothstep(0.06, 0.34, NdotL));
            vec3 cloudCol = mix(vec3(0.96, 0.98, 1.0), vec3(0.94, 0.85, 0.76), twilight * 0.30);
            vec3 shadedCloudCol = mix(cloudCol, cloudCol * vec3(0.76, 0.84, 0.98), selfOcc * 0.72);

            // Soft forward scatter + 3D relief self-shading on day side, smoothly melting into subtle night veil
            float reliefLit = (1.0 - selfOcc * 0.50) + sunwardBoost * (0.55 + 0.45 * cloud);
            float diffuse = solarCurve * reliefLit * cloudEclipse * uSunIntensity;
            vec3 nightTint = vec3(0.025, 0.04, 0.075) * (uAmbientIntensity * 0.22);
            vec3 finalRgb = shadedCloudCol * diffuse + mix(nightTint, shadedCloudCol * (uAmbientIntensity * 0.55), dayTerm);
            float effAlpha = alpha * mix(0.32, 1.0, dayTerm);
            // Compensate linear-space alpha blending in RGBA16F HDR (where linear a=0.25 over dark ocean
            // displays as sRGB 0.56 -> 2x thicker wisps!) so cloud coverage matches SDR 1:1.
            if (uHdrActive > 0.5) {
              effAlpha = pow(clamp(effAlpha, 0.0, 1.0), 1.85);
            }

            // Subtle 8-bit display anti-banding dither across smooth twilight gradients
            float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
            finalRgb = max(finalRgb + dither, vec3(0.0));

            gl_FragColor = vec4(finalRgb, effAlpha);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,transparent:!0,depthWrite:!1,side:0}),this.cloudMesh=new z(this.sharedGeo,this.cloudMat),this.cloudMesh.renderOrder=ao.S2_CLOUDS,this.cloudMesh.frustumCulled=!1,this.group.add(this.cloudMesh)}this.limbMat=new R({uniforms:{uSunDirLocal:{value:new T(1,0,0)},uDayColor:{value:new L(...n.dayColor)},uSunsetColor:{value:new L(...n.sunsetColor)},uIntensity:{value:n.intensity},uSunIntensity:{value:2},uNightAirglow:{value:+(e===`earth`)},uCutawayEnabled:{value:0},uHdrActive:ma},vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        varying vec3 vNormalLocal;
        void main() {
          vNormalLocal = normalize(normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mvPos.xyz);
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
          #include <logdepthbuf_vertex>
        }
      `,fragmentShader:`
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>

        uniform vec3 uSunDirLocal;
        uniform vec3 uDayColor;
        uniform vec3 uSunsetColor;
        uniform float uIntensity;
        uniform float uSunIntensity;
        uniform float uCutawayEnabled;
        uniform float uHdrActive;

        varying vec3 vNormalView;
        varying vec3 vViewDir;
        varying vec3 vNormalLocal;

        void main() {
          #include <logdepthbuf_fragment>
          if (uCutawayEnabled > 0.5 && vNormalLocal.x > 0.0 && vNormalLocal.y > 0.0 && vNormalLocal.z > 0.0) discard;
          vec3 nV = normalize(vNormalView);
          vec3 vD = normalize(vViewDir);
          float rim = pow(1.0 - max(dot(nV, vD), 0.0), 4.8);

          float NdotL = dot(normalize(vNormalLocal), normalize(uSunDirLocal));
          float sunlit = smoothstep(-0.08, 0.30, NdotL);
          float twilight = smoothstep(-0.10, 0.04, NdotL) * (1.0 - smoothstep(0.04, 0.28, NdotL));

          vec3 col = mix(uDayColor, uSunsetColor, twilight * 0.45);
          // In SDR, AdditiveBlending adds sRGB-encoded values; in Linear RGBA16F HDR, compensate linear strength
          // so Earth's Rayleigh blue atmospheric rim matches SDR vibrancy seamlessly.
          float hdrComp = mix(1.0, 2.35, uHdrActive);
          float strength = rim * sunlit * uIntensity * min(uSunIntensity, 2.2) * 0.22 * hdrComp;
          if (strength < 0.002) discard;

          gl_FragColor = vec4(col * strength, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,transparent:!0,blending:2,depthWrite:!1,side:0}),this.limbMesh=new z(this.sharedGeo,this.limbMat),this.limbMesh.renderOrder=ao.S2_ATMOSPHERE_LIMB,this.limbMesh.frustumCulled=!1,this.group.add(this.limbMesh),this.haloMat=new R({uniforms:{uSunDirLocal:{value:new T(1,0,0)},uDayColor:{value:new L(...n.dayColor)},uSunsetColor:{value:new L(...n.sunsetColor)},uIntensity:{value:n.intensity},uSunIntensity:{value:2},uNightAirglow:{value:+(e===`earth`)},uCutawayEnabled:{value:0},uHdrActive:ma},vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        varying vec3 vNormalLocal;
        void main() {
          vNormalLocal = normalize(normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mvPos.xyz);
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
          #include <logdepthbuf_vertex>
        }
      `,fragmentShader:`
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>

        uniform vec3 uSunDirLocal;
        uniform vec3 uDayColor;
        uniform vec3 uSunsetColor;
        uniform float uIntensity;
        uniform float uSunIntensity;
        uniform float uNightAirglow;
        uniform float uCutawayEnabled;
        uniform float uHdrActive;

        varying vec3 vNormalView;
        varying vec3 vViewDir;
        varying vec3 vNormalLocal;

        void main() {
          #include <logdepthbuf_fragment>
          if (uCutawayEnabled > 0.5 && vNormalLocal.x > 0.0 && vNormalLocal.y > 0.0 && vNormalLocal.z > 0.0) discard;
          // BackSide shell: normal faces outward, so -dot(nV, vD) peaks near the inner planet edge and fades smoothly to 0 at outer rim
          float edge = clamp(-dot(normalize(vNormalView), normalize(vViewDir)), 0.0, 1.0);
          float halo = pow(edge, 6.8) * smoothstep(0.0, 0.28, edge);

          float NdotL = dot(normalize(vNormalLocal), normalize(uSunDirLocal));
          float sunlit = smoothstep(-0.10, 0.28, NdotL);
          float twilight = smoothstep(-0.12, 0.04, NdotL) * (1.0 - smoothstep(0.04, 0.28, NdotL));

          vec3 col = mix(uDayColor, uSunsetColor, twilight * 0.40);
          float hdrComp = mix(1.0, 1.95, uHdrActive);
          vec3 outCol = col * (halo * sunlit * uIntensity * min(uSunIntensity, 2.2) * 0.46 * hdrComp);

          // Ultra-delicate ISS upper-atmosphere oxygen airglow (557.7 nm) kissing Earth's night limb
          if (uNightAirglow > 0.01) {
            float nightLimb = 1.0 - smoothstep(-0.18, 0.04, NdotL);
            float thinAirglow = pow(edge, 11.0) * smoothstep(0.0, 0.22, edge);
            vec3 airglowCol = vec3(0.08, 0.28, 0.22);
            outCol += airglowCol * (thinAirglow * nightLimb * uNightAirglow * 0.09);
          }

          if (max(outCol.r, max(outCol.g, outCol.b)) < 0.0018) discard;

          gl_FragColor = vec4(outCol, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,transparent:!0,blending:2,depthWrite:!1,side:1}),this.haloMesh=new z(this.sharedGeo,this.haloMat),this.haloMesh.renderOrder=ao.S2_ATMOSPHERE_HALO,this.haloMesh.frustumCulled=!1,this.group.add(this.haloMesh),t?this.setEllipsoidRadii(t):this.setEllipsoidRadii(this.radii)}setEllipsoidRadii(e){this.radii.copy(e),this.cloudMesh&&(this.cloudMesh.scale.copy(e).multiplyScalar(this.preset.cloudAltitudeScale),this.cloudMat&&this.cloudMat.uniforms.uCloudRadii.value.copy(e).multiplyScalar(this.preset.cloudAltitudeScale)),this.limbMesh.scale.copy(e).multiplyScalar(1.0026),this.haloMesh.scale.copy(e).multiplyScalar(this.preset.haloScale)}setCloudTexture(e,t=!0){if(!this.cloudMat)return;let n=e??uo(),r=e?+!!t:0;this.cloudMat.uniforms.uCloudMap.value!==n&&(this.cloudMat.uniforms.uCloudMap.value=n),this.cloudMat.uniforms.uCloudIsKtx2.value=r}setLiveCloudTexture(e,t){this.cloudMat&&(e&&this.cloudMat.uniforms.uLiveCloudMap.value!==e&&(this.cloudMat.uniforms.uLiveCloudMap.value=e),this.cloudMat.uniforms.uUseLiveClouds.value=t&&e?1:0)}setEclipseOccluder(e,t,n=0){this.cloudMat&&(this.cloudMat.uniforms.uEclipseOccluder.value.copy(e),this.cloudMat.uniforms.uEclipseSunAngRad.value=t,this.cloudMat.uniforms.uEclipseHighlight.value=n)}update(e,t,n,r,i,a){this.group.updateWorldMatrix(!0,!1),this.invWorldMatrix.copy(this.group.matrixWorld).invert(),this.localSunDir.copy(t).transformDirection(this.invWorldMatrix).normalize(),this.localCamPos.setFromMatrixPosition(e.matrixWorld).applyMatrix4(this.invWorldMatrix);let o=(this.radii.x+this.radii.y+this.radii.z)/3,s=this.localCamPos.length()-o,c=o*(this.preset.cloudAltitudeScale-1);if(this.cloudMesh&&this.cloudMat){let e=this.cloudsEnabled&&this.cloudOpacity>.005;if(this.cloudMesh.visible=e,e){let e=V.smoothstep(s,c*3.6,c*13);this.cloudMat.uniforms.uSunDirLocal.value.copy(this.localSunDir),this.cloudMat.uniforms.uSunIntensity.value=n,this.cloudMat.uniforms.uAmbientIntensity.value=r,this.cloudMat.uniforms.uOpacity.value=this.cloudOpacity*this.revealFade;let t=a===void 0?i*this.cloudDriftSpeed:a;this.cloudMat.uniforms.uDrift.value=(t%1+1)%1,this.cloudMat.uniforms.uCloseFade.value=e,this.cloudMat.uniforms.uCutawayEnabled.value=+!!this.cutawayEnabled,this.cloudMat.uniforms.uFastClouds.value=+!!Ti().fastEarthClouds}}let l=this.atmosphereEnabled&&this.atmosphereIntensity>.005;if(this.limbMesh.visible=l,this.haloMesh.visible=l,l){let e=V.smoothstep(s,o*.004,o*.04),t=this.atmosphereIntensity*e*this.revealFade;this.limbMat.uniforms.uSunDirLocal.value.copy(this.localSunDir),this.limbMat.uniforms.uIntensity.value=t,this.limbMat.uniforms.uSunIntensity.value=n,this.limbMat.uniforms.uCutawayEnabled.value=+!!this.cutawayEnabled,this.haloMat.uniforms.uSunDirLocal.value.copy(this.localSunDir),this.haloMat.uniforms.uIntensity.value=t,this.haloMat.uniforms.uSunIntensity.value=n,this.haloMat.uniforms.uCutawayEnabled.value=+!!this.cutawayEnabled}}dispose(){this.group.parent&&this.group.parent.remove(this.group),this.sharedGeo.dispose(),this.cloudMat?.dispose(),this.limbMat.dispose(),this.haloMat.dispose()}},po=[{id:`orbital_albedo_rock`,surfaceMode:0,hasAlbedo:!0,landingDetail:!1},{id:`orbital_rock`,surfaceMode:0,hasAlbedo:!1,landingDetail:!1},{id:`orbital_earth`,surfaceMode:1,hasAlbedo:!1,landingDetail:!1},{id:`orbital_smooth`,surfaceMode:2,hasAlbedo:!1,landingDetail:!1}],mo=[{id:`landing_albedo_rock`,surfaceMode:0,hasAlbedo:!0,landingDetail:!0},{id:`landing_rock`,surfaceMode:0,hasAlbedo:!1,landingDetail:!0},{id:`landing_earth`,surfaceMode:1,hasAlbedo:!1,landingDetail:!0},{id:`landing_smooth`,surfaceMode:2,hasAlbedo:!1,landingDetail:!0}],ho=new WeakMap;function go(e){let t=ho.get(e);return t||(t={anchorScene:new _e,dummyGeo:function(){let e=new F,t=new Float32Array([0,0,0,1,0,0,0,1,0]),n=new Float32Array([0,0,1,0,0,1]),r=new Float32Array([0,0,0]);return e.setAttribute(`position`,new B(t,3)),e.setAttribute(`uv`,new B(n,2)),e.setAttribute(`aSkirt`,new B(r,1)),e}(),dummyTex:function(){let e=new O(new Uint8Array([128,128,128,255]),1,1,j);return e.needsUpdate=!0,e}(),atmosphereAnchor:null,compiledIds:new Set,started:!1,generation:1,orbitalDone:!1,landingDone:!1,totalCompileMs:0},ho.set(e,t)),t}function _o(){return new Promise(e=>{typeof requestAnimationFrame==`function`?requestAnimationFrame(()=>e()):setTimeout(e,16)})}async function vo(e,t,n,r){let i=performance.now(),a=e.compileAsync;return typeof a==`function`?await a.call(e,t,n,r??void 0):e.compile(t,n,r??void 0),performance.now()-i}function yo(e,t,n){return t===void 0?[...e]:[...e].sort((e,r)=>{let i=(e.surfaceMode===t?2:0)+ +(n!==void 0&&e.hasAlbedo===n);return(r.surfaceMode===t?2:0)+ +(n!==void 0&&r.hasAlbedo===n)-i})}function bo(e,t,n,r={}){let i=go(e);if(i.started)return Promise.resolve();i.started=!0;let a=i.generation,{prioritySurfaceMode:o,priorityHasAlbedo:s,landingDelayMs:c=900,includeLanding:l=!0}=r,u=async r=>{if(i.generation!==a||i.compiledIds.has(r.id))return;let o=new wr({uHeightMap:{value:i.dummyTex},uColorMap:{value:i.dummyTex},uAlbedoMap:{value:r.hasAlbedo?i.dummyTex:null},uHasAlbedo:{value:r.hasAlbedo},uDetailMap:{value:i.dummyTex},uHasDetailMap:{value:!0},uSurfaceMode:{value:r.surfaceMode},uNightLightsMap:{value:r.surfaceMode===1?i.dummyTex:null},uHasNightLights:{value:!1}},{landingDetail:r.landingDetail}),s=new z(i.dummyGeo,o);s.name=`s2_shader_anchor_${r.id}`,s.frustumCulled=!1;let c=new _e;c.add(s);try{let l=await vo(e,c,t,n);if(i.generation!==a){o.dispose();return}i.anchorScene.add(s),i.compiledIds.add(r.id),i.totalCompileMs+=l}catch(e){o.dispose(),console.warn(`[S2ShaderCache] Warmup failed for ${r.id}:`,e)}},d=async()=>{if(!(i.generation!==a||i.compiledIds.has(`atmosphere`)))try{let r=new fo(`earth`),o=new _e;o.add(r.group);let s=await vo(e,o,t,n);if(i.generation!==a){r.dispose();return}i.atmosphereAnchor=r,i.anchorScene.add(r.group),i.compiledIds.add(`atmosphere`),i.totalCompileMs+=s}catch(e){console.warn(`[S2ShaderCache] Atmosphere warmup failed:`,e)}};return(async()=>{if(await _o(),i.generation!==a)return;let e=yo(po,o,s);for(let t of e){if(i.generation!==a)return;await u(t),await _o()}if(await d(),i.generation!==a||(i.orbitalDone=!0,!l)||(c>0&&await function(e){return new Promise(t=>setTimeout(t,e))}(c),i.generation!==a))return;let t=yo(mo,o,s);for(let e of t){if(i.generation!==a)return;await u(e),await _o(),await _o()}i.generation===a&&(i.landingDone=!0)})()}var xo=new WeakMap;function So(e){let n=xo.get(e);if(!n){let r=new t;r.setDecoderPath(`/draco/`);let i=xt.ktx2Loader;i.setTranscoderPath(`/basis/`),i.detectSupport(e),n={dracoLoader:r,ktx2Loader:i,templateGeometry:null,virtualTemplateGeometry:null,earthTemplateGeometry:null,detailMap:null,detailMapLoading:!1,detailListeners:[],nightLightsMap:null,nightLightsLoading:!1,nightLightsListeners:[],earthCloudMap:null,earthCloudLoading:!1,earthCloudListeners:[],earthLiveCloudMap:null,earthLiveCloudLoading:!1,earthLiveCloudListeners:[],earthSeasonsMap:null,earthSeasonsLoading:!1,earthSeasonsListeners:[]},xo.set(e,n)}return n}function Co(e){let t=xo.get(e);t&&(t.templateGeometry=null,t.virtualTemplateGeometry=null,t.earthTemplateGeometry=null,t.detailMap=null,t.detailMapLoading=!1,t.detailListeners=[],t.nightLightsMap=null,t.nightLightsLoading=!1,t.nightLightsListeners=[],t.earthCloudMap=null,t.earthCloudLoading=!1,t.earthCloudListeners=[],t.earthLiveCloudMap=null,t.earthLiveCloudLoading=!1,t.earthLiveCloudListeners=[],t.earthSeasonsMap=null,t.earthSeasonsLoading=!1,t.earthSeasonsListeners=[],t.ktx2Loader.detectSupport(e)),function(e){let t=ho.get(e);t&&t.generation++,ho.delete(e)}(e)}var wo=class e{rootTiles=[];baseUrl;scene;camera;sunDirection=new T(1,1,1).normalize();sunIntensity=2.2;ambientIntensity=.008;headlampIntensity=0;headlampColor=new L(0xf4f8ff);shading={roughness:.95,regolithFactor:.35,reliefStrength:1,normalSharpness:.88,microBumpStrength:.34,selfShadowStrength:.85,detailStrength:.75,surfaceMode:0};elapsedTime=0;virtualLanding={enabled:!0,maxZoom:11,displacementStrength:1};virtualBuildsThisFrame=0;maxVirtualBuildsPerFrame=24;uniformVersion=1;lastUniformSig=``;detailMap=null;nightLightsMap=null;hasPerTileNightLights=!1;nightLightsIntensity=1;earthCloudMap=null;earthLiveCloudMap=null;useLiveClouds=!1;cloudDriftCycles=0;cloudShadowStrength=.88;earthSeasonsMap=null;seasonMonth=6;seasonsEnabled=!0;cutawayEnabled=!1;eclipseOccluder=new m(0,0,0,0);eclipseSunDirLocal=new T(1,0,0);eclipseParams=new T(.00465,0,0);tilesetJsonLoaded=!1;scheduler;renderer;gltfLoader;dracoLoader;ktx2Loader;disposed=!1;paused=!1;pausedMaxZoom=0;faceMaxZoom=[6,6,6,6,6,6];faceSubtreeLevels=[5,5,5,5,5,5];maxScreenSpaceError=38;maxScreenSpaceErrorHysteresis=1.2;revealOpacity=1;stats={loaded:0,visible:0,refined:0,memory:0,culledHorizon:0,culledFrustum:0,culledSSE:0};tileFormat=`standard`;demUvExact=!1;tileCacheQuery=``;templateGeometry=null;virtualTemplateGeometry=null;earthTemplateGeometry=null;currentAltitudeMeters=1/0;frustum=new w;guardFrustum=new w;projScreenMatrix=new I;guardProjMatrix=new I;guardViewProjMatrix=new I;invWorldMatrix=new I;localViewMatrix=new I;localCamPos=new T;tempVec3=new T;tempClosestPoint=new T;debug={showBoundingBoxes:!1,wireframe:!1,globalContentScale:1,colorByLevel:!1,showNormals:!1,showOccPoints:!1,consoleOutput:!1,enableHorizonCulling:!0,horizonCullSafetyFactor:1.05,disableHeightmap:!1,enablePanSharpening:!0,colorSmoothness:2,polarUvMode:0,cacheBust:!1};persistence={priorityLoadLevel:0,cancellationThreshold:0,unloadThreshold:2};ellipsoidRadii=new T(1738140,1735970,1738140);meanRadius=1737400;onLoaded;performance={maxActiveDownloads:16,maxCacheSize:typeof window<`u`&&(window.innerWidth<=768||(navigator.deviceMemory??8)<=4)?320:800,unloadTimeFrames:360,guardFrustumRatio:1.25};patchScoreCache=new Map;constructor(e,t,n,r){this.scene=e,this.camera=t,this.baseUrl=n,this.renderer=r,this.scheduler=new ei(this.performance.maxActiveDownloads);let i=So(r);this.gltfLoader=new s,this.dracoLoader=i.dracoLoader,this.ktx2Loader=i.ktx2Loader,this.gltfLoader.setDRACOLoader(this.dracoLoader),this.gltfLoader.setKTX2Loader(this.ktx2Loader),this.gltfLoader.register(e=>({name:`S2_heightmap_extension`,loadTexture:async t=>{let n=e.json,r=n.textures?.[t];if(!r)return null;let i=n.images?.[r.source];if(!i)return null;if(i.mimeType===`image/x-s2-heightmap`||i.mimeType===`image/x-s2-heightmap-deflate`){let e=new O(new Uint8Array([0,0,0,255]),1,1,j);return e.needsUpdate=!0,e}return null}})),this.loadDetailTexture(),this.loadTileset()}loadDetailTexture(){let e=So(this.renderer);e.detailMap?this.detailMap=e.detailMap:(e.detailListeners.push(e=>{this.disposed||(this.detailMap=e)}),e.detailMapLoading||(e.detailMapLoading=!0,new k().load(`/assets/textures/regolith_detail.webp`,t=>{t.wrapS=he,t.wrapT=he,t.minFilter=be,t.magFilter=me,t.generateMipmaps=!0,t.anisotropy=8,t.colorSpace=``,t.needsUpdate=!0,e.detailMap=t,e.detailMapLoading=!1;let n=e.detailListeners.splice(0);for(let e of n)e(t)},void 0,t=>{e.detailMapLoading=!1,e.detailListeners.length=0,console.warn(`S2Tileset: Optional regolith detail texture unavailable`,t)})))}ensureNightLightsTexture(){if(this.nightLightsMap||this.disposed)return;let e=So(this.renderer);if(e.nightLightsMap){this.nightLightsMap=e.nightLightsMap;return}let t=e=>{this.disposed||(this.nightLightsMap=e)};e.nightLightsListeners.includes(t)||e.nightLightsListeners.push(t),e.nightLightsLoading||(e.nightLightsLoading=!0,e.ktx2Loader.load(`/assets/textures/highres/earth_lights_8k.ktx2`,t=>{t.wrapS=he,t.wrapT=fe,t.minFilter=be,t.magFilter=me,t.anisotropy=8,t.colorSpace=``,t.flipY=!1,t.needsUpdate=!0,e.nightLightsMap=t,e.nightLightsLoading=!1;let n=e.nightLightsListeners.splice(0);for(let e of n)e(t)},void 0,t=>{e.nightLightsLoading=!1,e.nightLightsListeners.length=0,console.warn(`S2Tileset: Optional 8K Earth night-lights KTX2 unavailable`,t)}))}ensureEarthCloudTexture(){if(this.earthCloudMap||this.disposed)return;let e=So(this.renderer);if(e.earthCloudMap){this.earthCloudMap=e.earthCloudMap;return}let t=e=>{this.disposed||(this.earthCloudMap=e)};e.earthCloudListeners.includes(t)||e.earthCloudListeners.push(t),e.earthCloudLoading||(e.earthCloudLoading=!0,e.ktx2Loader.load(`/assets/textures/highres/earth_clouds_8k.ktx2`,t=>{t.wrapS=he,t.wrapT=fe,t.minFilter=be,t.magFilter=me,t.anisotropy=8,t.colorSpace=``,t.flipY=!1,t.needsUpdate=!0,e.earthCloudMap=t,e.earthCloudLoading=!1;let n=e.earthCloudListeners.splice(0);for(let e of n)e(t)},void 0,t=>{e.earthCloudLoading=!1,e.earthCloudListeners.length=0,console.warn(`S2Tileset: Optional 8K Earth clouds KTX2 unavailable`,t)}))}ensureEarthLiveCloudTexture(){if(this.earthLiveCloudMap||this.disposed)return;let e=So(this.renderer);if(e.earthLiveCloudMap){this.earthLiveCloudMap=e.earthLiveCloudMap;return}let t=e=>{this.disposed||(this.earthLiveCloudMap=e)};if(e.earthLiveCloudListeners.includes(t)||e.earthLiveCloudListeners.push(t),e.earthLiveCloudLoading)return;e.earthLiveCloudLoading=!0;let n=`https://tiles.whiterabbit.vision/live/earth_clouds_live.jpg?t=${Math.floor(Date.now()/18e5)}`,r=new k;r.setCrossOrigin(`anonymous`),r.load(n,t=>{t.wrapS=he,t.wrapT=fe,t.minFilter=be,t.magFilter=me,t.generateMipmaps=!0,t.anisotropy=8,t.colorSpace=``,t.flipY=!0,t.needsUpdate=!0,e.earthLiveCloudMap=t,e.earthLiveCloudLoading=!1;let n=e.earthLiveCloudListeners.splice(0);for(let e of n)e(t)},void 0,t=>{e.earthLiveCloudLoading=!1,e.earthLiveCloudListeners.length=0,console.warn(`S2Tileset: Live mirrored Earth clouds unavailable, keeping NASA 8K clouds`,t)})}ensureEarthSeasonsTexture(){if(this.earthSeasonsMap||this.disposed)return;let e=So(this.renderer);if(e.earthSeasonsMap){this.earthSeasonsMap=e.earthSeasonsMap;return}let t=e=>{this.disposed||(this.earthSeasonsMap=e)};e.earthSeasonsListeners.includes(t)||e.earthSeasonsListeners.push(t),e.earthSeasonsLoading||(e.earthSeasonsLoading=!0,e.ktx2Loader.load(`/assets/textures/highres/earth_seasons_12m.ktx2`,t=>{t.wrapS=fe,t.wrapT=fe,t.minFilter=me,t.magFilter=me,t.generateMipmaps=!1,t.colorSpace=re,t.flipY=!1,t.needsUpdate=!0,e.earthSeasonsMap=t,e.earthSeasonsLoading=!1;let n=e.earthSeasonsListeners.splice(0);for(let e of n)e(t)},void 0,t=>{e.earthSeasonsLoading=!1,e.earthSeasonsListeners.length=0,console.warn(`S2Tileset: Optional 12-month Earth seasons KTX2 unavailable`,t)}))}async loadTileset(){try{let t=await fetch(`${this.baseUrl}/tileset.json`),n=t.headers.get(`content-type`)||``;if(!t.ok||n.includes(`text/html`))return;let r=await t.json();if(this.disposed)return;this.tilesetJsonLoaded=!0,r.asset?.extras?.hasPerTileNightLights&&(this.hasPerTileNightLights=!0);let i=r.asset?.extras?.ellipsoidRadii;if(Array.isArray(i)&&i.length===3){let[e,t,n]=i.map(Number);e>1e3&&t>1e3&&n>1e3&&(this.ellipsoidRadii.set(e,n,t),this.meanRadius=(e+t+n)/3)}this.demUvExact=r.asset?.extras?.demUvLayout===`exact_259`;let a=r.asset?.extras?.buildStamp;if(this.tileCacheQuery=a?`?v=${a}`:this.demUvExact?`?v=exact259`:``,r.asset?.extras?.tileFormat===`proprietary_heightmap`){this.tileFormat=`proprietary_heightmap`;let t=So(this.renderer);t.templateGeometry||=e.createTemplateGeometryWithSkirts(128),t.virtualTemplateGeometry||=e.createTemplateGeometryWithSkirts(64),t.earthTemplateGeometry||=e.createTemplateGeometryWithSkirts(32),this.templateGeometry=t.templateGeometry,this.virtualTemplateGeometry=t.virtualTemplateGeometry,this.earthTemplateGeometry=t.earthTemplateGeometry}let o=r.root.children;if(!o||o.length===0){console.error(`Invalid tileset.json: No children found`);return}for(let e of o){let t=e.content.uri.match(/content\/(\d)\//);if(!t)continue;let n=parseInt(t[1]),r=e.implicitTiling;r&&(typeof r.availableLevels==`number`&&r.availableLevels>=1&&(this.faceMaxZoom[n]=r.availableLevels-1),typeof r.subtreeLevels==`number`&&r.subtreeLevels>=1&&(this.faceSubtreeLevels[n]=r.subtreeLevels));let i=e.geometricError,a=-1e4,o=1e4;e.boundingVolume?.region?.length>=6&&(a=e.boundingVolume.region[4],o=e.boundingVolume.region[5]);let s=null;if(e.extras?.occPoint){let[t,n,r]=e.extras.occPoint;s=new T(t,r,-n)}else console.warn(`[Debug Roots] Face ${n} MISSING occPoint in extras!`);let c=new Tr(this,null,n,0,0,0,i,a,o,s);c.isSubtreeRoot=!0,this.rootTiles.push(c)}this.rootTiles.sort((e,t)=>e.face-t.face);for(let e of this.rootTiles)e.loadSubtree();this.onLoaded?.(this)}catch(e){console.warn(`S2Tileset unavailable at ${this.baseUrl}:`,e)}}static createTemplateGeometryWithSkirts(e){let t=new ue(1,1,e,e),n=e+1,r=n*n,i=r+4*n,a=t.attributes.position.array,o=t.attributes.uv.array,s=t.index.array,c=new Float32Array(i*3),l=new Float32Array(i*2),u=new Float32Array(i);c.set(a,0),l.set(o,0);let d=[],f=r,p=(e,t)=>{let n=f;for(let t=0;t<e.length;t++){let n=e[t];c[f*3]=a[n*3],c[f*3+1]=a[n*3+1],c[f*3+2]=a[n*3+2],l[f*2]=o[n*2],l[f*2+1]=o[n*2+1],u[f]=1,f++}for(let r=0;r<e.length-1;r++){let i=e[r],a=e[r+1],o=n+r,s=n+r+1;t?d.push(i,o,a,a,o,s):d.push(i,a,o,a,s,o)}},m=[],h=[],g=[],_=[];for(let t=0;t<n;t++)m.push(t),h.push(e*n+t),g.push(t*n),_.push(t*n+e);p(m,!1),p(h,!0),p(g,!0),p(_,!1);let v=new Uint32Array(s.length+d.length);v.set(s,0),v.set(d,s.length);let y=new F;return y.setAttribute(`position`,new B(c,3)),y.setAttribute(`uv`,new B(l,2)),y.setAttribute(`aSkirt`,new B(u,1)),y.setIndex(new B(v,1)),t.dispose(),y}handleContextRestore(){console.warn(`S2Tileset: WebGL Context Restored. Clearing state...`),this.scheduler.clear(),this.rootTiles=[],this.lruCache.clear(),this.detailMap=null,this.nightLightsMap=null,this.earthCloudMap=null,this.earthLiveCloudMap=null,this.earthSeasonsMap=null,this.templateGeometry=null,this.virtualTemplateGeometry=null,this.earthTemplateGeometry=null,Co(this.renderer),this.stats.loaded=0,this.stats.visible=0,this.stats.memory=0,this.loadDetailTexture(),this.loadTileset()}frameCount=0;lruCache=new Set;update(){if(this.disposed)return;this.paused=!1,this.frameCount++,this.virtualBuildsThisFrame=0,this.patchScoreCache.clear(),this.stats.visible=0,this.stats.refined=0,this.stats.culledHorizon=0,this.stats.culledFrustum=0,this.stats.culledSSE=0,this.elapsedTime=performance.now()*.001;let e=Ti();this.maxScreenSpaceError=e.s2SseThreshold,this.performance.maxCacheSize=e.s2MaxCacheSize,this.debug.colorSmoothness=e.s2ColorSmoothness,this.shading.surfaceMode===1&&(this.earthCloudMap||this.ensureEarthCloudTexture(),this.useLiveClouds&&!this.earthLiveCloudMap&&this.ensureEarthLiveCloudTexture(),this.earthSeasonsMap||this.ensureEarthSeasonsTexture(),this.tilesetJsonLoaded&&!this.hasPerTileNightLights&&!this.nightLightsMap&&this.ensureNightLightsTexture()),this.scene.updateWorldMatrix(!0,!1),this.camera.updateWorldMatrix(!0,!1),this.invWorldMatrix.copy(this.scene.matrixWorld).invert(),this.eclipseSunDirLocal.copy(this.sunDirection).transformDirection(this.invWorldMatrix).normalize();let t=`${this.sunDirection.x.toFixed(5)},${this.sunDirection.y.toFixed(5)},${this.sunDirection.z.toFixed(5)}|${this.sunIntensity}|${this.ambientIntensity}|${this.headlampIntensity.toFixed(3)}|${this.headlampColor.getHexString()}|${this.debug.disableHeightmap}|${this.debug.colorSmoothness}|${this.debug.enablePanSharpening}|${this.debug.polarUvMode}|${this.debug.showNormals}|${this.debug.showOccPoints}|${this.debug.colorByLevel}|${this.shading.roughness}|${this.shading.regolithFactor}|${this.shading.reliefStrength}|${this.shading.normalSharpness}|${this.shading.microBumpStrength}|${this.shading.selfShadowStrength}|${this.shading.detailStrength}|${this.shading.surfaceMode}|${+!!this.detailMap}|${+!!this.nightLightsMap}|${+!!this.hasPerTileNightLights}|${this.nightLightsIntensity}|${+!!this.earthCloudMap}|${this.useLiveClouds&&this.earthLiveCloudMap?1:0}|${this.cloudShadowStrength.toFixed(3)}|${+!!this.earthSeasonsMap}|${this.seasonsEnabled?this.seasonMonth.toFixed(3):`6.000`}|${this.eclipseSunDirLocal.x.toFixed(4)},${this.eclipseSunDirLocal.y.toFixed(4)},${this.eclipseSunDirLocal.z.toFixed(4)}|${this.eclipseOccluder.w>0?`${this.eclipseOccluder.x.toFixed(0)},${this.eclipseOccluder.y.toFixed(0)},${this.eclipseOccluder.z.toFixed(0)},${this.eclipseOccluder.w.toFixed(0)}|${this.eclipseParams.x.toFixed(5)},${this.eclipseParams.y.toFixed(2)},${this.eclipseParams.z.toFixed(2)}`:`0`}|${this.virtualLanding.enabled?this.virtualLanding.displacementStrength:0}|${+!!this.cutawayEnabled}`;t!==this.lastUniformSig&&(this.lastUniformSig=t,this.uniformVersion++),this.localCamPos.setFromMatrixPosition(this.camera.matrixWorld).applyMatrix4(this.invWorldMatrix),this.currentAltitudeMeters=Math.max(0,this.localCamPos.length()-this.meanRadius),this.localViewMatrix.multiplyMatrices(this.camera.matrixWorldInverse,this.scene.matrixWorld),this.projScreenMatrix.multiplyMatrices(this.camera.projectionMatrix,this.localViewMatrix),this.frustum.setFromProjectionMatrix(this.projScreenMatrix);let n=this.performance.guardFrustumRatio;this.guardProjMatrix.copy(this.camera.projectionMatrix),n!==1&&(this.guardProjMatrix.elements[0]/=n,this.guardProjMatrix.elements[5]/=n),this.guardViewProjMatrix.multiplyMatrices(this.guardProjMatrix,this.localViewMatrix),this.guardFrustum.setFromProjectionMatrix(this.guardViewProjMatrix),this.scheduler.beginBatch();for(let e of this.rootTiles)this.traverse(e,0,!0,-1);this.scheduler.flush(),this.frameCount%120,this.frameCount%30==0&&this.cleanup()}cleanup(){let e=[],t=this.frameCount-this.performance.unloadTimeFrames,n=e=>{for(let t of e.children)if(t.isVirtual&&(t.state===G.LOADED||n(t)))return!0;return!1};for(let r of this.lruCache)r.zoom<=this.persistence.unloadThreshold||r.sceneObject&&r.sceneObject.visible||(r.isVirtual||!n(r))&&r.lastVisitedFrame<t&&e.push(r);let r=this.stats.loaded-e.length-this.performance.maxCacheSize;if(r>0){let t=new Set(e);for(let i of this.lruCache){if(r<=0)break;t.has(i)||i.zoom<=this.persistence.unloadThreshold||i.sceneObject&&i.sceneObject.visible||!i.isVirtual&&n(i)||i.lastVisitedFrame>=this.frameCount||(e.push(i),t.add(i),r--)}}for(let t of e)this.scheduler.cancel(t),t.state===G.LOADED&&this.stats.loaded--,t.dispose(),this.lruCache.delete(t)}hasInitialCoverage(){if(this.rootTiles.length<6)return!1;let e=!1;for(let t of this.rootTiles)if(!this.isHorizonOccluded(t)&&this.isInFrustum(t,this.frustum)&&(e=!0,!this.isBranchReady(t)))return!1;return e}setAllTilesVisible(e){for(let t of this.rootTiles)this.setTileVisible(t,e,!0)}pauseAndTrimFineTiles(e=this.persistence.unloadThreshold){this.paused=!0,this.pausedMaxZoom=e,this.scheduler.beginBatch(),this.scheduler.flush();for(let e of this.rootTiles)this.setTileVisible(e,!1,!0);let t=0,n=r=>{for(let e of r.children)n(e);r.zoom>e?(this.scheduler.cancel(r),r.dispose(),this.lruCache.delete(r)):r.state===G.LOADED&&t++};for(let e of this.rootTiles)n(e);for(let t of Array.from(this.lruCache))t.zoom>e&&(this.scheduler.cancel(t),t.dispose(),this.lruCache.delete(t));this.stats.loaded=t}pauseAndTrimToRoot(){this.pauseAndTrimFineTiles(0)}unloadAllTiles(){this.pauseAndTrimFineTiles(-1)}sampleSurfaceHeightMeters(e,t=0,n,r){if(this.rootTiles.length<6)return null;let{face:i,u:a,v:o}=ui(e),s=this.rootTiles.find(e=>e.face===i);if(!s)return null;let c=this.faceMaxZoom[i]??6,l=!s.isVirtual&&s.heightData?s:null;for(;s&&s.children.length>0;){let e=s.zoom+1;if(e>c)break;let t=2**e,n=Math.min(t-1,Math.floor(a*t)),r=Math.min(t-1,Math.floor(o*t)),i=s.children.find(e=>!e.isVirtual&&e.x===n&&e.y===r);if(!i)break;s=i,i.heightData&&(l=i)}if(!l)return null;let u=2**l.zoom,d=Math.max(0,Math.min(1,a*u-l.x)),f=Math.max(0,Math.min(1,o*u-l.y)),p=l.sampleBaseHeightMeters(d,f);if(p===null)return null;let m=n!==void 0&&r!==void 0?Math.max(0,n-(r+p)):Math.max(0,t-p),h=this.virtualLanding.enabled?this.virtualLanding.displacementStrength:0;return p+li(l.zoom,l.x,l.y,d,f,m,h,l.zoom,this.meanRadius/1737400)}dispose(){this.disposed=!0,this.scheduler.clear();for(let e of this.rootTiles)this.disposeRecursive(e);this.rootTiles=[],this.lruCache.clear(),this.detailMap=null,this.nightLightsMap=null,this.earthCloudMap=null,this.earthLiveCloudMap=null,this.earthSeasonsMap=null,this.templateGeometry=null,this.virtualTemplateGeometry=null,this.earthTemplateGeometry=null,this.stats.loaded=0,this.stats.visible=0}disposeRecursive(e){for(let t of e.children)this.disposeRecursive(t);e.dispose()}computeCenterBoost(e){this.tempVec3.copy(e.obb.center).applyMatrix4(this.projScreenMatrix);let t=Math.hypot(this.tempVec3.x,this.tempVec3.y);return 1+.5*Math.max(0,1-Math.min(1,t))}computeGuardPriority(e,t=.49){this.tempVec3.copy(e.obb.center).applyMatrix4(this.projScreenMatrix);let n=Math.hypot(this.tempVec3.x,this.tempVec3.y),r=1/(1+Math.max(0,n-.8));return Math.max(.05,Math.min(t,t*r))}preUploadTextures(...e){for(let t of e)t&&this.renderer.initTexture(t)}computePatchPriorityBonus(e){if(e.zoom<5)return 0;let t=e.zoom>=6?5:4,n=e.parent;for(;n&&n.zoom>t;)n=n.parent;if(!n)return 0;let r=this.patchScoreCache.get(n);if(r!==void 0)return r;let i=0,a=0,o=e=>{if(!this.isHorizonOccluded(e)&&this.isInFrustum(e,this.frustum)){if(e.children.length===0)i++,e.state===G.LOADED&&e.sceneObject&&a++;else for(let t of e.children)o(t)}};o(n);let s=i>0?a/i:0,c=Math.round(this.computeCenterBoost(n)*20)*1e4+Math.round(s*4e5);return this.patchScoreCache.set(n,c),c}canVirtualRefineTile(e){if(!this.virtualLanding.enabled||this.tileFormat!==`proprietary_heightmap`)return!1;let t=this.faceMaxZoom[e.face]??6;if(this.shading.surfaceMode===1)return this.currentAltitudeMeters<45e3&&e.zoom<t+1;let n=115e3*Math.max(this.meanRadius/1737400,.05);if(this.currentAltitudeMeters>=n)return!1;let r=e.isVirtual&&e.virtualSourceTile?e.virtualSourceTile.zoom:e.zoom,i=Math.max(this.virtualLanding.maxZoom,r+5);return e.zoom<i}isBranchReady(e){if(this.isHorizonOccluded(e)||!this.isInFrustum(e,this.frustum)||!e.checkContentAvailability())return!0;let t=this.computeScreenSpaceError(e),n=e.isCurrentlyRefined?this.maxScreenSpaceError/this.maxScreenSpaceErrorHysteresis:this.maxScreenSpaceError,r=this.faceMaxZoom[e.face]??6,i=e.isVirtual||e.zoom>=r?this.canVirtualRefineTile(e):!0;return t>n&&i?e.children.length>0&&e.children.every(e=>this.isBranchReady(e))?!0:e.state===G.LOADED&&!!e.sceneObject:!!(e.state===G.LOADED&&e.sceneObject||e.children.length>0&&e.children.every(e=>this.isBranchReady(e)))}traverse(e,t=0,n=!0,r=-1){let i=e.isCurrentlyRefined;if(e.isCurrentlyRefined=!1,e.lastVisitedFrame=this.frameCount,this.lruCache.delete(e),this.lruCache.add(e),e.isSubtreeRoot&&!e.subtreeParser&&e.loadSubtree(),t>100)return console.warn(`S2Tileset: Max recursion depth reached`),!0;if(this.isHorizonOccluded(e))return this.setTileVisible(e,!1,!0),this.stats.culledHorizon++,e.zoom>this.persistence.cancellationThreshold&&this.scheduler.cancel(e),!0;let a=this.isInFrustum(e,this.frustum);if(!(a||this.isInFrustum(e,this.guardFrustum)))return this.setTileVisible(e,!1,!0),this.stats.culledFrustum++,e.zoom>this.persistence.cancellationThreshold&&this.scheduler.cancel(e),!0;let o=this.computeScreenSpaceError(e),s=i?this.maxScreenSpaceError/this.maxScreenSpaceErrorHysteresis:this.maxScreenSpaceError,c=this.faceMaxZoom[e.face]??6,l=e.isVirtual||e.zoom>=c?this.canVirtualRefineTile(e):!0,u=o>s&&l,d=e.state===G.LOADED&&!!e.sceneObject,f=d?Math.max(r,e.zoom):r;if(u){let i=this.isSubtreeReady(e);e.children.length===0&&i&&this.createChildren(e);let s=i&&e.children.length===0;if(e.isVirtual)!d&&a&&this.virtualBuildsThisFrame<this.maxVirtualBuildsPerFrame&&e.buildVirtualSceneObject()&&this.virtualBuildsThisFrame++;else if((e.state===G.UNLOADED||e.state===G.LOADING)&&e.checkContentAvailability()){if(e.zoom===0){let t=a?1e7+o*this.computeCenterBoost(e):this.computeGuardPriority(e,.99);this.scheduler.schedule(e,t)}else if(s){if(a||r>=4){let t=a?1e6+this.computePatchPriorityBonus(e)+o*this.computeCenterBoost(e):this.computeGuardPriority(e,.49);this.scheduler.schedule(e,t)}}else if(e.zoom===1&&r<1){let t=a?65e5+o*this.computeCenterBoost(e):this.computeGuardPriority(e,.985);this.scheduler.schedule(e,t)}else if(e.zoom===2&&r<2){let t=a?5e6+o*this.computeCenterBoost(e):this.computeGuardPriority(e,.98);this.scheduler.schedule(e,t)}else if(e.zoom===3&&r<3){let t=a?38e5+o*this.computeCenterBoost(e):this.computeGuardPriority(e,.97);this.scheduler.schedule(e,t)}else if(e.zoom===4&&r<4){let t=a?3e6+o*this.computeCenterBoost(e):this.computeGuardPriority(e,.96);this.scheduler.schedule(e,t)}else if(e.zoom===5&&r<5){let t=a?22e5+o*this.computeCenterBoost(e):this.computeGuardPriority(e,.92);this.scheduler.schedule(e,t)}else if(e.zoom===6&&r<6){let t=a?18e5+o*this.computeCenterBoost(e):this.computeGuardPriority(e,.75);this.scheduler.schedule(e,t)}else e.zoom===8&&r<8&&a?this.scheduler.schedule(e,15e5+o*this.computeCenterBoost(e)):e.zoom===10&&r<10&&a?this.scheduler.schedule(e,13e5+o*this.computeCenterBoost(e)):!i&&r<0&&a&&this.scheduler.schedule(e,2e6+o*this.computeCenterBoost(e))}if(e.children.length>0){let r=!0;if(n){for(let t of e.children)if(!this.isBranchReady(t)){r=!1;break}}let i=n&&r,o=!0;for(let n of e.children){let e=this.traverse(n,t+1,i,f);i&&!e&&(o=!1)}if(i&&o)return this.setTileVisible(e,!1,!1),e.isCurrentlyRefined=!0,d&&this.stats.refined++,!0;d&&this.renderTile(e,n,0);for(let t of e.children)this.setTileVisible(t,!1,!0);return d||!a}return d&&this.renderTile(e,n,0),d||!a}if(d){let t=this.renderTile(e,n,o);for(let t of e.children)this.setTileVisible(t,!1,!0),(!this.isInFrustum(t,this.guardFrustum)||this.isHorizonOccluded(t))&&this.scheduler.cancel(t);return t||this.stats.culledSSE++,!0}{if(e.isVirtual)return a&&this.virtualBuildsThisFrame<this.maxVirtualBuildsPerFrame&&e.buildVirtualSceneObject()?(this.virtualBuildsThisFrame++,this.renderTile(e,n,o)||this.stats.culledSSE++,!0):!a;let i=a||e.zoom<=5||r>=4,s=a?(e.zoom===0?1e7:1e6)+this.computePatchPriorityBonus(e)+o*this.computeCenterBoost(e):this.computeGuardPriority(e,e.zoom<=5?.92:.49);if(e.state===G.FAILED&&performance.now()-e.lastFailedTime>4e3&&(e.state=G.UNLOADED),i&&(e.state===G.UNLOADED||e.state===G.LOADING)&&e.checkContentAvailability()&&this.scheduler.schedule(e,s),e.children.length>0&&(!n||e.children.every(e=>this.isBranchReady(e)))){let r=!0;for(let i of e.children){let e=this.traverse(i,t+1,n,f);n&&!e&&(r=!1)}if(n&&r)return e.isCurrentlyRefined=!0,!0}return!a}}isSubtreeReady(e){if(e.isVirtual)return this.canVirtualRefineTile(e);let t=this.faceMaxZoom[e.face]??6;if(e.zoom>=t)return this.canVirtualRefineTile(e);let n=e;for(;n;){if(n.isSubtreeRoot)return!!n.subtreeParser;n=n.parent}return!0}createVirtualChild(e,t,n,r,i,a){let o=new Tr(this,e,e.face,n,r,i,a,t.minHeight-20,t.maxHeight+20,null);return o.isVirtual=!0,o.virtualSourceTile=t,o}createChildren(e){let t=e.zoom+1,n=e.x*2,r=e.y*2,i=e.geometricError/2,a=this.faceMaxZoom[e.face]??6,o=this.virtualLanding.enabled&&this.tileFormat===`proprietary_heightmap`;if(e.isVirtual||e.zoom>=a){if(!this.canVirtualRefineTile(e))return;let a=e.isVirtual?e.virtualSourceTile:e;if(!a||a.state!==G.LOADED||!a.sceneObject)return;for(let o=0;o<4;o++){let s=n+o%2,c=r+Math.floor(o/2);e.children.push(this.createVirtualChild(e,a,t,s,c,i))}return}let s=t%(this.faceSubtreeLevels[e.face]??5)===0,c=[!1,!1,!1,!1],l=0;for(let i=0;i<4;i++){let a=n+i%2,o=r+Math.floor(i/2),u=s?e.checkNewSubtreeAvailability(a,o,t):e.checkChildAvailability(a,o,t);c[i]=u,u&&l++}if(l===0){if(!o||e.state!==G.LOADED||!e.sceneObject)return;let a=Math.max(this.virtualLanding.maxZoom,e.zoom+5);if(e.zoom>=a)return;for(let a=0;a<4;a++){let o=n+a%2,s=r+Math.floor(a/2);e.children.push(this.createVirtualChild(e,e,t,o,s,i))}}else if(!(l<4&&(!o||e.state!==G.LOADED||!e.sceneObject)))for(let a=0;a<4;a++){let o=n+a%2,l=r+Math.floor(a/2);if(c[a]){let n=s?null:e.getChildMetadata(o,l,t),r=-1e4,a=1e4,c=null;n&&(n.minHeight!==void 0&&(r=n.minHeight),n.maxHeight!==void 0&&(a=n.maxHeight),n.occPoint&&(c=n.occPoint));let u=new Tr(this,e,e.face,t,o,l,i,r,a,c);s&&(u.isSubtreeRoot=!0),e.children.push(u)}else e.children.push(this.createVirtualChild(e,e,t,o,l,i))}}renderTile(e,t=!0,n=0){if(!e.checkContentAvailability())return!1;if(e.state===G.UNLOADED)return this.scheduler.schedule(e,n),!1;if(e.state===G.LOADED&&(this.setTileVisible(e,t,!t),e.sceneObject&&(e.sceneObject.renderOrder=e.zoom),t)){if(this.stats.visible++,this.stats.visible>5e3)throw Error(`S2Tileset Loop runaway: >5000 visible tiles`);return e.update(),!0}return!1}setTileVisible(e,t,n=!1){if(!t&&n)for(let t of e.children)this.setTileVisible(t,!1,!0);if(e.sceneObject){e.sceneObject.visible!==t&&(e.sceneObject.visible=t);let n=this.debug.wireframe;e.lastWireframe!==n&&(e.lastWireframe=n,e.sceneObject.traverse(e=>{if(e.isMesh&&e.material){let t=e.material;Array.isArray(t)?t.forEach(e=>{e.wireframe=n}):t.wireframe=n}})),t&&!e.sceneObject.parent?this.scene.add(e.sceneObject):!t&&e.sceneObject.parent&&this.scene.remove(e.sceneObject)}if(this.debug.showBoundingBoxes&&t){if(!e.userData.debugFrame){let t=new Er(e);this.scene.add(t),e.userData.debugFrame=t}}else e.userData.debugFrame&&(this.scene.remove(e.userData.debugFrame),e.userData.debugFrame.dispose?.(),e.userData.debugFrame=void 0)}findTile(e,t,n,r){let i=a=>{for(let o of a){if(o.face===e&&o.zoom===t&&o.x===n&&o.y===r)return o;let a=i(o.children);if(a)return a}return null},a=i(this.rootTiles);if(a)return{tile:a};let o=this.rootTiles.find(t=>t.face===e);if(!o)return{tile:null,reason:`Face root not loaded`};for(let e=o.zoom;e<t;e++){if(this.isHorizonOccluded(o))return{tile:null,closest:o,reason:`Clipped at L${e} (Horizon)`};if(!this.isInFrustum(o,this.frustum))return{tile:null,closest:o,reason:`Clipped at L${e} (Frustum)`};if(!(this.computeScreenSpaceError(o)>(o.isCurrentlyRefined?this.maxScreenSpaceError/this.maxScreenSpaceErrorHysteresis:this.maxScreenSpaceError)))return{tile:null,closest:o,reason:`Stopped at L${e} (SSE Met)`};let i=t-e-1,a=n>>i&1,s=r>>i&1,c=o.children.find(e=>{let t=e.x%2,n=e.y%2;return t===a&&n===s});if(!c)return{tile:null,closest:o,reason:`Not created at L${e+1} (Refinement Pending)`};o=c}return{tile:null,closest:o,reason:`Traversed but not found`}}getTileStatus(e){let t=this.meanRadius,n=this.localCamPos.lengthSq(),r=Math.sqrt(n),i=e.occPoint?e.occPoint.length():0,a=Math.acos(t/Math.max(t,r)),o=e.occPoint?Math.acos(Math.min(1,t/Math.max(.1,i))):0,s=a+o,c=e.occPoint?this.localCamPos.dot(e.occPoint):0,l=r*i>0?c/(r*i):0,u=Math.acos(Math.min(1,Math.max(-1,l))),d=this.isInFrustum(e,this.frustum),f=this.isHorizonOccluded(e),p=this.computeScreenSpaceError(e),m=p<=(e.isCurrentlyRefined?this.maxScreenSpaceError/this.maxScreenSpaceErrorHysteresis:this.maxScreenSpaceError),h=`Visible / Active`;return f?h=`HORIZON`:d?m?h=`SSE MET (STOP)`:e.state===G.LOADING?h=`LOADING...`:e.state===G.FAILED?h=`FAILED (CHECK 404/NETWORK)`:e.state===G.UNLOADED&&(h=`UNLOADED (WAITING)`):h=`FRUSTUM`,{id:`${e.face}/${e.zoom}/${e.x}/${e.y}`,frustumCulled:!d,horizonCulled:f,sse:p.toFixed(2),sseThreshold:this.maxScreenSpaceError,sseMet:m,reason:h,distCam:r.toFixed(0),distOcc:i.toFixed(0),angleCamDeg:(a*180/Math.PI).toFixed(2),angleOccDeg:(o*180/Math.PI).toFixed(2),limitAngleDeg:(s*180/Math.PI).toFixed(2),thetaDeg:(u*180/Math.PI).toFixed(2),isLoaded:e.state===G.LOADED,hasMesh:!!e.sceneObject,numChildren:e.children.length,sceneVisible:e.sceneObject?e.sceneObject.visible:!1,isRefined:e.children.some(e=>e.sceneObject!==null||e.children.length>0)}}isHorizonOccluded(e){if(!this.debug.enableHorizonCulling||!e.occPoint||!e.useHorizonCulling)return!1;let t=Math.max(this.ellipsoidRadii.x,100),n=Math.max(this.ellipsoidRadii.y,100),r=Math.max(this.ellipsoidRadii.z,100),i=Math.min(t,n,r),a=Math.min(.08,12e3/i),o=1/(t*(1-a)),s=1/(n*(1-a)),c=1/(r*(1-a)),l=this.localCamPos.x*o,u=this.localCamPos.y*s,d=this.localCamPos.z*c,f=l*l+u*u+d*d;if(f<=1)return!1;let p=e.occPoint.x*o,m=e.occPoint.y*s,h=e.occPoint.z*c,g=p*p+m*m+h*h;if(g<=1e-12)return!1;let _=Math.sqrt(f),v=Math.sqrt(g);if(Number.isNaN(_)||Number.isNaN(v))return!1;let y=Math.acos(1/_),b=Math.acos(Math.min(1,1/v)),x=1/(i*(1-a)),S=e.obb.halfSize.length()*x,C=this.debug.horizonCullSafetyFactor,w=Math.asin(Math.min(1,S/v))*C,T=y+b+w;return Number.isNaN(T)||T>=Math.PI?!1:(l*p+u*m+d*h)/(_*v)<Math.cos(T)}isInFrustum(e,t){let n=t.planes,r=e.obb.center,i=e.obb.halfSize,a=e.obb.rotation.elements,o=a[0],s=a[1],c=a[2],l=a[3],u=a[4],d=a[5],f=a[6],p=a[7],m=a[8];for(let e=0;e<6;e++){let t=n[e],a=t.normal,h=Math.abs((a.x*o+a.y*s+a.z*c)*i.x)+Math.abs((a.x*l+a.y*u+a.z*d)*i.y)+Math.abs((a.x*f+a.y*p+a.z*m)*i.z);if(t.distanceToPoint(r)+h*1.12<0)return!1}return!0}computeScreenSpaceError(e){e.obb.clampPoint(this.localCamPos,this.tempClosestPoint);let t=this.tempClosestPoint.distanceTo(this.localCamPos);if(t<=0)return 999999;if(!(this.camera instanceof d))return 0;let n=Math.min(this.renderer.getPixelRatio()||1,2),r=this.renderer.domElement.clientHeight||window.innerHeight||900,i=Math.max(r,this.renderer.domElement.height||r*n),a=e.geometricError*i/(2*t*Math.tan(V.degToRad(this.camera.fov)/2));if(e.zoom>=1){this.tempVec3.copy(e.obb.center).applyMatrix4(this.projScreenMatrix);let t=Math.hypot(this.tempVec3.x,this.tempVec3.y);if(t<.55){let e=1-t/.55;a*=1+.18*e}else if(e.zoom>=3){let e=Math.min(1,(t-.55)/.85);a*=1-.38*e}}return a}async fetchTileBuffer(e,t){if(t?.aborted)throw Error(`Aborted`);let n=this.debug.cacheBust?`${e}${e.includes(`?`)?`&`:`?`}t=${Date.now()}`:e,r=await fetch(n,{signal:t});if(!r.ok)throw Error(`HTTP ${r.status} loading ${n}`);let i=await r.arrayBuffer();if(t?.aborted)throw Error(`Aborted`);return i}parseGltfBuffer(e,t){return new Promise((n,r)=>{let i=()=>r(Error(`Aborted`));if(t?.aborted)return i();t?.addEventListener(`abort`,i,{once:!0}),this.gltfLoader.parse(e,``,e=>{t?.removeEventListener(`abort`,i),n(e)},e=>{t?.removeEventListener(`abort`,i),r(e)})})}transcodeKtx2(e,t){return new Promise((n,r)=>{let i=()=>r(Error(`Aborted`));if(t?.aborted)return i();t?.addEventListener(`abort`,i,{once:!0}),this.ktx2Loader.parse(e,e=>{t?.removeEventListener(`abort`,i),t?.aborted?(e.dispose(),r(Error(`Aborted`))):n(e)},e=>{t?.removeEventListener(`abort`,i),r(e)})})}async loadTileContent(e,t){let n=await this.fetchTileBuffer(e,t);return this.parseGltfBuffer(n,t)}onTileLoaded(e){this.disposed||this.paused&&e.zoom>this.pausedMaxZoom?(e.dispose(),this.lruCache.delete(e)):(this.stats.loaded++,this.debug.consoleOutput&&console.log(`Loaded tile`,e.id))}checkSeams(){console.log(`--- Seam Check Started (Brute Force Closest Edge) ---`);let e=Array.from(this.lruCache).filter(e=>e.state===G.LOADED&&e.sceneObject);console.log(`Checking ${e.length} loaded tiles...`);let t={};e.forEach(e=>{t[`${e.face}_${e.zoom}_${e.x}_${e.y}`]=e});let n=0,r=0,i=e=>e>=.5?1/3*(4*e*e-1):1/3*(1-4*(1-e)*(1-e)),a=(e,t,n)=>{let r=i(t),a=i(n),o;o=e===0?new T(1,r,a):e===1?new T(-r,1,a):e===2?new T(-r,-a,1):e===3?new T(-1,-a,-r):e===4?new T(a,-1,-r):new T(a,r,-1);let s=o.length();return new T(o.x/s,o.z/s,-o.y/s)},o=(e,t)=>{let n=e.sceneObject;if(!n?.material)return{pos:[],minR:0,maxR:0,avgR:0};let r=n.material.uniforms;if(!r?.uHeightMap?.value||!r?.uTileParams?.value)return{pos:[],minR:0,maxR:0,avgR:0};let i=r.uHeightMap.value,o=r.uTileParams.value,s=r.uMinHeight?.value??0,c=r.uMaxHeight?.value??1e4,l=r.uRadii?.value??this.ellipsoidRadii,u=Math.floor(o.x),d=o.y,f=o.z,p=o.w,m=1/2**d,h=c-s,g=i.image?.data,_=i.image?.width??259;if(!g)return{pos:[],minR:0,maxR:0,avgR:0};let v=[],y=1/0,b=-1/0,x=0;for(let e=0;e<=32;e++){let n=e/32,r=0,i=0;t===`left`?(r=0,i=n):t===`right`?(r=1,i=n):t===`top`?(r=n,i=0):(r=n,i=1);let o=f*m+r*m,c=p*m+i*m,d=(r*256+1.5)/259,S=((1-i)*256+1.5)/259,C=Math.floor(d*_),w=s+(g[Math.floor(S*_)*_+C]??.5)*h,E=a(u,o,c),D=new T(E.x*(l.x+w),E.y*(l.y+w),E.z*(l.z+w));v.push(D);let O=D.length();O<y&&(y=O),O>b&&(b=O),x+=O}return{pos:v,minR:y,maxR:b,avgR:v.length>0?x/v.length:0}},s=e=>{let t=e.sceneObject;return t?.material?!!t.material.uniforms?.uHeightMap?.value:!1},c=(e,t,i)=>{e.sceneObject.updateMatrixWorld(!0),t.sceneObject.updateMatrixWorld(!0);let a=(e,t,n,r)=>{let i={},a=1/0,o=-1/0,s=0;e.sceneObject.traverse(e=>{if(e.isMesh){let a=e,o=a.geometry.attributes.position,s=a.geometry.attributes.uv;if(!s)return;for(let e=0;e<o.count;e++){let c=s.getX(e),l=s.getY(e),u=.001,d=0,f=``,p=!1;if(r===`eq`?(p=Math.abs(c-t)<u,d=Math.abs(c-t),f=Math.round(l*1e3).toString()):(p=Math.abs(l-n)<u,d=Math.abs(l-n),f=Math.round(c*1e3).toString()),p){let t=new T().fromBufferAttribute(o,e).clone().applyMatrix4(a.matrixWorld),n=t.length(),r=i[f];(!r||d<r.edgeDist-1e-4||Math.abs(d-r.edgeDist)<1e-4&&n>r.r)&&(i[f]={pos:t.clone(),r:n,edgeDist:d})}}}});let c=Object.values(i);return c.forEach(e=>{e.r<a&&(a=e.r),e.r>o&&(o=e.r),s+=e.r}),{pos:c.map(e=>e.pos),minR:a,maxR:o,avgR:c.length>0?s/c.length:0}},c={pos:[],avgR:0,minR:0,maxR:0},l={pos:[],avgR:0,minR:0,maxR:0},u=s(e),d=s(t);i===`H`?(c=u?o(e,`right`):a(e,1,-1,`eq`),l=d?o(t,`left`):a(t,0,-1,`eq`)):(c=u?o(e,`bottom`):a(e,-1,0,`ignore`),l=d?o(t,`top`):a(t,-1,1,`ignore`));let f=c.pos,p=l.pos;if(f.length===0||p.length===0)return;r++;let m=0,h=0,g=0,_=0;for(let e of f){let t=1/0,n=null;for(let r of p){let i=e.x-r.x,a=e.y-r.y,o=e.z-r.z,s=i*i+a*a+o*o;s<t&&(t=s,n=r)}if(n){let r=Math.sqrt(t);r>m&&(m=r),h+=r;let i=e.length(),a=n.length(),o=Math.abs(i-a);g+=o;let s=Math.sqrt(Math.max(0,r*r-o*o));_+=s}}let v=f.length,y=h/v,b=g/v,x=_/v,S=(c.avgR+l.avgR)/2;console.log(`Seam ${e.id} <-> ${t.id} (${i}): Max=${m.toFixed(2)}, Avg=${y.toFixed(2)} [H=${b.toFixed(2)}, Lat=${x.toFixed(2)}] (n=${v}, Rad=${S.toFixed(0)})`),console.log(`  R1: [${c.minR.toFixed(0)} - ${c.maxR.toFixed(0)}], R2: [${l.minR.toFixed(0)} - ${l.maxR.toFixed(0)}]`),m>n&&(n=m),r++};for(let n of e){let e=`${n.face}_${n.zoom}_${n.x+1}_${n.y}`;t[e]&&c(n,t[e],`H`);let r=`${n.face}_${n.zoom}_${n.x}_${n.y+1}`;t[r]&&c(n,t[r],`V`)}console.log(`--- Seam Check Complete ---`),console.log(`Checked ${r} seams. Max Global Gap: ${n.toFixed(5)} m`)}logHeightmapStats(){console.log(`--- Heightmap Pixel Analysis ---`);let e=Array.from(this.lruCache).filter(e=>e.state===G.LOADED&&e.sceneObject).filter(e=>e.face===5&&e.zoom===3).slice(0,2);if(e.length===0){console.log(`No F5/L3 tiles found to analyze.`);return}let t=document.createElement(`canvas`),n=t.getContext(`2d`);n&&(e.forEach(e=>{let r=e.sceneObject.material.uniforms.uHeightMap.value;if(!r||!r.image){console.log(`Tile ${e.id}: No image data.`);return}console.log(`
Tile ${e.id}:`),console.log(`  MinH: ${e.minHeight.toFixed(2)}, MaxH: ${e.maxHeight.toFixed(2)}, Range: ${(e.maxHeight-e.minHeight).toFixed(2)}`);let i=r.image;t.width=i.width,t.height=i.height,n.drawImage(i,0,0);let a=i.width,o=i.height,s=n.getImageData(Math.floor(a/2),Math.floor(o/2),1,1).data,c=n.getImageData(0,0,1,1).data,l=n.getImageData(a-1,0,1,1).data,u=n.getImageData(0,o-1,1,1).data,d=n.getImageData(a-1,o-1,1,1).data;console.log(`  Texture: ${a}x${o}, Format: ${r.format}, Type: ${r.type}`),console.log(`  Sample [Center]: R=${s[0]}, G=${s[1]}, B=${s[2]}, A=${s[3]}`),console.log(`  Sample [0,0]:    R=${c[0]}`),console.log(`  Sample [${a-1},0]:  R=${l[0]}`),console.log(`  Sample [0,${o-1}]:  R=${u[0]}`),console.log(`  Sample [${a-1},${o-1}]: R=${d[0]}`)}),console.log(`--------------------------------`))}},To={moon:{defaultMeanRadiusMeters:1737400,roughness:.95,regolithFactor:.35,reliefStrength:1,microBumpStrength:.34,detailStrength:.75,sunIntensity:2.2,surfaceMode:0},mars:{defaultMeanRadiusMeters:3389500,roughness:.95,regolithFactor:.2,reliefStrength:1,microBumpStrength:.34,detailStrength:1.05,sunIntensity:2,surfaceMode:0},mercury:{defaultMeanRadiusMeters:2439700,roughness:.96,regolithFactor:.34,reliefStrength:1,microBumpStrength:.3,detailStrength:.72,sunIntensity:2.2,surfaceMode:0},venus:{defaultMeanRadiusMeters:6051800,roughness:.9,regolithFactor:.12,reliefStrength:1,microBumpStrength:.2,detailStrength:.45,sunIntensity:1.9,surfaceMode:2},earth:{defaultMeanRadiusMeters:6371e3,roughness:.82,regolithFactor:.02,reliefStrength:1.85,microBumpStrength:.34,detailStrength:.88,sunIntensity:2,surfaceMode:1},ceres:{defaultMeanRadiusMeters:469700,roughness:.94,regolithFactor:.26,reliefStrength:1,microBumpStrength:.28,detailStrength:.7,sunIntensity:2.1,surfaceMode:0},vesta:{defaultMeanRadiusMeters:262700,roughness:.92,regolithFactor:.24,reliefStrength:1,microBumpStrength:.26,detailStrength:.68,sunIntensity:2.1,surfaceMode:0},pluto:{defaultMeanRadiusMeters:1188300,roughness:.74,regolithFactor:.08,reliefStrength:1,microBumpStrength:.24,detailStrength:.5,sunIntensity:2,surfaceMode:0},charon:{defaultMeanRadiusMeters:606e3,roughness:.82,regolithFactor:.14,reliefStrength:1,microBumpStrength:.26,detailStrength:.58,sunIntensity:2,surfaceMode:0},phobos:{defaultMeanRadiusMeters:11267,roughness:.96,regolithFactor:.32,reliefStrength:1,microBumpStrength:.32,detailStrength:.68,sunIntensity:2.1,surfaceMode:0},io:{defaultMeanRadiusMeters:1821600,roughness:.88,regolithFactor:.1,reliefStrength:1,microBumpStrength:.22,detailStrength:.42,sunIntensity:2,surfaceMode:2},europa:{defaultMeanRadiusMeters:1560800,roughness:.48,regolithFactor:.04,reliefStrength:1,microBumpStrength:.2,detailStrength:.38,sunIntensity:2,surfaceMode:2},ganymede:{defaultMeanRadiusMeters:2634100,roughness:.76,regolithFactor:.12,reliefStrength:1,microBumpStrength:.24,detailStrength:.52,sunIntensity:2,surfaceMode:0},callisto:{defaultMeanRadiusMeters:2410300,roughness:.86,regolithFactor:.22,reliefStrength:1,microBumpStrength:.26,detailStrength:.62,sunIntensity:2.1,surfaceMode:0},mimas:{defaultMeanRadiusMeters:198200,roughness:.72,regolithFactor:.16,reliefStrength:1,microBumpStrength:.28,detailStrength:.55,sunIntensity:2,surfaceMode:0},enceladus:{defaultMeanRadiusMeters:252100,roughness:.44,regolithFactor:.04,reliefStrength:1,microBumpStrength:.22,detailStrength:.4,sunIntensity:1.9,surfaceMode:0},tethys:{defaultMeanRadiusMeters:531100,roughness:.58,regolithFactor:.1,reliefStrength:1,microBumpStrength:.24,detailStrength:.48,sunIntensity:2,surfaceMode:0},dione:{defaultMeanRadiusMeters:561400,roughness:.64,regolithFactor:.12,reliefStrength:1,microBumpStrength:.24,detailStrength:.5,sunIntensity:2,surfaceMode:0},rhea:{defaultMeanRadiusMeters:763800,roughness:.76,regolithFactor:.18,reliefStrength:1,microBumpStrength:.26,detailStrength:.56,sunIntensity:2,surfaceMode:0},iapetus:{defaultMeanRadiusMeters:734500,roughness:.84,regolithFactor:.18,reliefStrength:1,microBumpStrength:.26,detailStrength:.55,sunIntensity:2,surfaceMode:0},deimos:{defaultMeanRadiusMeters:6200,roughness:.96,regolithFactor:.34,reliefStrength:1,microBumpStrength:.32,detailStrength:.66,sunIntensity:2.1,surfaceMode:0},titan:{defaultMeanRadiusMeters:2574700,roughness:.72,regolithFactor:.08,reliefStrength:1,microBumpStrength:.2,detailStrength:.42,sunIntensity:2,surfaceMode:2},miranda:{defaultMeanRadiusMeters:235800,roughness:.74,regolithFactor:.14,reliefStrength:1.15,microBumpStrength:.28,detailStrength:.58,sunIntensity:2,surfaceMode:0},ariel:{defaultMeanRadiusMeters:578900,roughness:.68,regolithFactor:.12,reliefStrength:1.05,microBumpStrength:.25,detailStrength:.52,sunIntensity:2,surfaceMode:0},umbriel:{defaultMeanRadiusMeters:584700,roughness:.88,regolithFactor:.22,reliefStrength:1,microBumpStrength:.26,detailStrength:.56,sunIntensity:2.1,surfaceMode:0},titania:{defaultMeanRadiusMeters:788400,roughness:.78,regolithFactor:.16,reliefStrength:1,microBumpStrength:.26,detailStrength:.54,sunIntensity:2,surfaceMode:0},oberon:{defaultMeanRadiusMeters:761400,roughness:.82,regolithFactor:.18,reliefStrength:1,microBumpStrength:.26,detailStrength:.55,sunIntensity:2,surfaceMode:0},triton:{defaultMeanRadiusMeters:1353400,roughness:.54,regolithFactor:.06,reliefStrength:1,microBumpStrength:.22,detailStrength:.44,sunIntensity:2,surfaceMode:0}};function Eo(e){return To[e]}var es=48,ts=68,ns=85,rs=115,is=[],as=2,os=[];function ss(e){let t=os.indexOf(e);for(t!==-1&&os.splice(t,1),os.push(e);os.length>as;){let e=os.shift();e&&!e.isS2Active()&&e.evictInactiveTiles()}}function cs(e){let t=os.indexOf(e);t!==-1&&os.splice(t,1)}var ls=new WeakMap,us=new T,ds=new T,fs=new T,ps=new T,ms=new T,hs=new T,gs=new T,_s=new T,vs=new I,ys=new T,bs=new T,xs=.004654,Ss=new I,Cs=new T,ws=new T,Ts=new T,Es=class e{planetId;parentMesh;bodyRadius;group;renderer;preset;tileset=null;atmosphereLayer=null;isActive=!1;isRevealed=!1;revealStartMs=0;static REVEAL_DURATION_MS=520;atmosphereEnabledOverride=null;constructor(e){this.planetId=e.planetId,this.parentMesh=e.parentMesh,this.bodyRadius=e.bodyRadius,this.renderer=e.renderer,this.preset=To[e.planetId],this.group=new g,this.group.name=`S2BodyGlobe_${e.planetId}`,this.group.visible=!1,this.group.scale.setScalar(this.bodyRadius/this.preset.defaultMeanRadiusMeters),this.parentMesh.add(this.group),is.push(this),ls.set(this.parentMesh,this)}ensureTileset(e){if(this.tileset)return this.tileset.camera=e,this.tileset;let t=or(this.planetId),n=new wo(this.group,e,t,this.renderer),r=this.group;for(;r.parent;)r=r.parent;let i=r.isScene?r:null;return bo(this.renderer,e,i,{prioritySurfaceMode:this.preset.surfaceMode,priorityHasAlbedo:this.planetId===`moon`,landingDelayMs:1200,includeLanding:!0}),n.shading.roughness=this.preset.roughness,n.shading.regolithFactor=this.preset.regolithFactor,n.shading.reliefStrength=this.preset.reliefStrength,n.shading.microBumpStrength=this.preset.microBumpStrength,n.shading.detailStrength=this.preset.detailStrength,n.shading.surfaceMode=this.preset.surfaceMode,n.shading.selfShadowStrength=this.planetId===`earth`?0:.85,n.sunIntensity=this.preset.sunIntensity,!this.atmosphereLayer&&co(this.planetId)&&(this.atmosphereLayer=new fo(this.planetId,n.ellipsoidRadii),this.group.add(this.atmosphereLayer.group)),n.onLoaded=e=>{e.meanRadius>1e3&&this.group.scale.setScalar(this.bodyRadius/e.meanRadius),this.atmosphereLayer?.setEllipsoidRadii(e.ellipsoidRadii)},this.tileset=n,n}setProxyVisible(e){let t=this.parentMesh.material;if(Array.isArray(t))for(let n of t)n.visible=e;else t&&(t.visible=e);if(this.atmosphereLayer?.preset.hasClouds||this.planetId===`earth`){let t=this.parentMesh.getObjectByName(`EarthProxyClouds`);t&&(t.visible=e&&U.earthClouds)}}deactivate(){(this.isActive||this.isRevealed)&&(this.isActive=!1,this.isRevealed=!1,this.revealStartMs=0,this.tileset&&(this.tileset.revealOpacity=1),this.atmosphereLayer&&(this.atmosphereLayer.revealFade=1),this.group.visible=!1,this.setProxyVisible(!0),this.tileset?.pauseAndTrimToRoot(),ss(this))}evictInactiveTiles(){this.isActive||this.tileset?.unloadAllTiles()}isS2Active(){return this.isActive&&this.isRevealed}getTileset(){return this.tileset}getAtmosphereLayer(){return this.atmosphereLayer}hasAtmosphere(){return co(this.planetId)!==null}sampleSurfaceRadiusMultiplier(e){if(!this.tileset||!this.isRevealed)return null;this.group.updateWorldMatrix(!0,!1),Ss.copy(this.group.matrixWorld).invert(),e.getWorldPosition(Cs).applyMatrix4(Ss);let t=Cs.length();if(t<=.001)return null;ws.copy(Cs).divideScalar(t);let n=Ts.copy(ws).multiply(this.tileset.ellipsoidRadii).length(),r=this.tileset.sampleSurfaceHeightMeters(ws,t-n,t,n);return r===null?null:{surfaceMult:(n+r)/this.tileset.meanRadius,meanRadiusMeters:this.tileset.meanRadius}}update(t,n,r){if(!U.enableS2Terrain||!this.parentMesh.visible||this.parentMesh.parent&&!this.parentMesh.parent.visible){this.deactivate();return}this.parentMesh.updateWorldMatrix(!0,!1),us.setFromMatrixPosition(this.parentMesh.matrixWorld),ds.setFromMatrixScale(this.parentMesh.matrixWorld);let i=this.bodyRadius*Math.max(ds.x,1e-12);t.getWorldPosition(fs);let a=fs.distanceTo(us)/Math.max(i,1e-12),o=$(),s=!!o&&o?.mesh!==this.parentMesh&&o?.mesh?.parent!==this.parentMesh.parent,c=s?12:this.planetId===`earth`?ns:es,l=s?16:this.planetId===`earth`?rs:ts;if(!this.isActive){if(a>c)return;this.isActive=!0,this.isRevealed=!1,cs(this)}else if(a>l){this.deactivate();return}let u=this.ensureTileset(t);if(ms.subVectors(n,us),ms.lengthSq()>1e-12&&(ms.normalize(),u.sunDirection.copy(ms)),r){let e=r.intensity,t=e<=1.2?e*.016:.0192+(e-1.2)*.16;u.ambientIntensity=Math.min(.85,Math.max(.004,t))}u.headlampIntensity=ec,u.headlampColor.copy(tc),this.updateEclipseShadow(u,n);let d=gn(this.planetId);u.cutawayEnabled=d,this.atmosphereLayer&&(this.atmosphereLayer.cutawayEnabled=d);let f=0;if(this.planetId===`earth`){let e=U.date.getUTCFullYear(),t=Date.UTC(e,0,1),n=Date.UTC(e+1,0,1);u.seasonMonth=(((U.date.getTime()-t)/Math.max(n-t,1)*12-.5)%12+12)%12;let r=Date.UTC(2e3,0,1,12,0,0);f=-((U.date.getTime()-r)/36e5)/240,u.cloudDriftCycles=(f%1+1)%1,u.useLiveClouds=U.earthLiveClouds,u.seasonsEnabled=U.earthSeasons,u.nightLightsIntensity=+!!U.earthNightLights,this.atmosphereLayer&&(this.atmosphereLayer.cloudsEnabled=U.earthClouds,this.atmosphereLayer.atmosphereEnabled=U.earthAtmosphere),u.cloudShadowStrength=this.atmosphereLayer&&U.earthClouds&&U.earthCloudShadows?this.atmosphereLayer.cloudOpacity:0}else this.atmosphereLayer&&this.atmosphereEnabledOverride!==null&&(this.atmosphereLayer.atmosphereEnabled=this.atmosphereEnabledOverride);!this.isRevealed&&u.hasInitialCoverage()&&(this.isRevealed=!0,this.revealStartMs=performance.now());let p=1;if(this.isRevealed){let t=performance.now()-this.revealStartMs,n=Math.min(1,Math.max(0,t/e.REVEAL_DURATION_MS)),r=n*n*(3-2*n);p=r>=.999?1:Math.max(.001,r),u.revealOpacity=p}else u.revealOpacity=.001;u.update(),this.isRevealed&&(this.group.visible=!0,this.setProxyVisible(p<.999)),this.atmosphereLayer&&this.isRevealed&&(this.atmosphereLayer.revealFade=p,this.planetId===`earth`&&u.earthCloudMap&&this.atmosphereLayer.setCloudTexture(u.earthCloudMap,!0),this.planetId===`earth`&&this.atmosphereLayer.setLiveCloudTexture(u.earthLiveCloudMap,u.useLiveClouds),this.atmosphereLayer.setEclipseOccluder(u.eclipseOccluder,u.eclipseParams.x,u.eclipseParams.z),this.atmosphereLayer.update(t,u.sunDirection,u.sunIntensity,u.ambientIntensity,u.elapsedTime,f))}updateEclipseShadow(e,t){if(U.eclipseShadowMode===`off`){e.eclipseOccluder.set(0,0,0,0),e.eclipseParams.z=0;return}let n=this.planetId===`earth`?`moon`:this.planetId===`moon`?`earth`:null;if(!n){e.eclipseOccluder.set(0,0,0,0);return}let r=is.find(e=>e.planetId===n);if(!r){e.eclipseOccluder.set(0,0,0,0);return}this.group.updateWorldMatrix(!0,!1),r.parentMesh.updateWorldMatrix(!0,!1),hs.setFromMatrixPosition(r.parentMesh.matrixWorld),gs.setFromMatrixScale(r.parentMesh.matrixWorld);let i=r.bodyRadius*Math.max(gs.x,1e-12);vs.copy(this.group.matrixWorld).invert(),ys.setFromMatrixScale(this.group.matrixWorld);let a=Math.max(ys.x,1e-12);_s.copy(hs).applyMatrix4(vs);let o=i/a;bs.copy(e.sunDirection).transformDirection(vs).normalize();let s=_s.length(),c=s>.001?o/s:0,l=this.planetId===`moon`,u=Math.min(l?Math.max(xs,c*.28):Math.max(xs,c*.72),.12);e.eclipseOccluder.set(_s.x,_s.y,_s.z,o),e.eclipseSunDirLocal.copy(bs),e.eclipseParams.set(u,+!!l,+(U.eclipseShadowMode===`highlight`))}getStatus(){return{planetId:this.planetId,active:this.isActive,revealed:this.isRevealed,loaded:this.tileset?.stats.loaded??0,visible:this.tileset?.stats.visible??0,activeReq:this.tileset?.scheduler.stats.active??0,queuedReq:this.tileset?.scheduler.stats.queued??0}}getDetailedStats(e){let t=this.tileset,n=this.getStatus();if(!t)return{...n,tilesetLoaded:!1};let r={},i=0,a=0,o=0,s=0,c=99,l=-1,u=e=>{if(e.state===1?o++:e.state===3&&s++,e.sceneObject?.visible){let t=String(e.zoom);r[t]=(r[t]||0)+1,e.isVirtual?i++:a++,e.zoom<c&&(c=e.zoom),e.zoom>l&&(l=e.zoom)}for(let t of e.children)u(t)};for(let e of t.rootTiles)u(e);let d=this.isActive?this.sampleSurfaceRadiusMultiplier(e):null;this.parentMesh.updateWorldMatrix(!0,!1);let f=new T().setFromMatrixPosition(this.parentMesh.matrixWorld),p=new T().setFromMatrixScale(this.parentMesh.matrixWorld),m=new T;e.getWorldPosition(m);let h=Math.max(this.bodyRadius*p.x,1e-12),g=m.distanceTo(f)/h,_=d?.meanRadiusMeters??t.meanRadius,v=d?.surfaceMult??1,y=Math.max(0,(g-v)*_);return{...n,tilesetUrl:t.baseUrl,faceMaxZoom:[...t.faceMaxZoom],faceSubtreeLevels:[...t.faceSubtreeLevels],virtualLanding:{...t.virtualLanding},visibleByZoom:r,minVisibleZoom:c===99?null:c,maxVisibleZoom:l===-1?null:l,realVisible:a,virtualVisible:i,loading:o,failed:s,meanRadiusMeters:Math.round(_),surfaceHeightMeters:d?Math.round((d.surfaceMult-1)*_):null,altitudeMeters:Math.round(y),distInRadii:Number(g.toFixed(5))}}dispose(){this.deactivate(),this.atmosphereLayer?.dispose(),this.atmosphereLayer=null,this.tileset?.dispose(),this.tileset=null,this.group.parent&&this.group.parent.remove(this.group);let e=is.indexOf(this);e!==-1&&is.splice(e,1),ls.delete(this.parentMesh)}},ec=0,tc=new L(0xf4f8ff);function nc(e,t){if(ec=Number.isFinite(e)?Math.max(0,Math.min(3,e)):0,t!==void 0)try{tc.set(t)}catch{tc.set(0xf4f8ff)}else ec===0&&tc.set(0xf4f8ff)}function rc(){return{intensity:ec,color:tc}}function ic(e){return e?ls.get(e)??null:null}function ac(){return is}function oc(e,t,n){if(is.length!==0){t.updateWorldMatrix(!0,!1),t.getWorldPosition(ps);for(let t of is)t.update(e,ps,n)}}var sc=1/3.261563777*H,cc=H*1e6,lc=Math.PI/180,uc=[{id:`omega_cen`,name:`ω Centauri (NGC 5139)`,tier:`halo`,kind:`globular`,raDeg:201.697,decDeg:-47.48,distMly:.017,diameterMly:2e-4,color:0xffe4aa,summary:`Largest globular cluster in the Milky Way (~10 million stars, 17,000 ly).`},{id:`m13`,name:`M13 Hercules Cluster`,tier:`halo`,kind:`globular`,raDeg:250.423,decDeg:36.46,distMly:.025,diameterMly:15e-5,color:0xffdf9e,summary:`Iconic northern globular cluster (~300,000 stars, 25,000 ly).`},{id:`lmc`,name:`Large Magellanic Cloud`,tier:`halo`,kind:`dwarf`,raDeg:80.894,decDeg:-69.756,distMly:.163,diameterMly:.032,color:0x99ccff,textureFile:`lmc.webp`,inclinationDeg:35,paDeg:122,summary:`Largest satellite galaxy of the Milky Way (163,000 ly).`},{id:`smc`,name:`Small Magellanic Cloud`,tier:`halo`,kind:`dwarf`,raDeg:13.187,decDeg:-72.829,distMly:.203,diameterMly:.019,color:0xaad4ff,textureFile:`smc.webp`,inclinationDeg:64,paDeg:45,summary:`Dwarf irregular companion galaxy (203,000 ly).`},{id:`sgr_dsph`,name:`Sagittarius Dwarf Spheroidal`,tier:`halo`,kind:`dwarf`,raDeg:283.76,decDeg:-30.48,distMly:.065,diameterMly:.01,color:0xffc88a,summary:`Satellite galaxy actively merging with the Milky Way, forming the Sagittarius Stream.`},{id:`fornax_dsph`,name:`Fornax Dwarf Galaxy`,tier:`halo`,kind:`dwarf`,raDeg:39.997,decDeg:-34.449,distMly:.46,diameterMly:.008,color:0xffd5a5,summary:`Milky Way dwarf spheroidal galaxy hosting 6 globular clusters (460,000 ly).`},{id:`m31`,name:`Andromeda Galaxy (M31)`,tier:`local`,kind:`spiral`,raDeg:10.685,decDeg:41.269,distMly:2.537,diameterMly:.22,color:0xffe4b8,textureFile:`m31.webp`,inclinationDeg:77,paDeg:38,hasDustLane:!0,summary:`Nearest major spiral galaxy (~1 trillion stars, 2.54 Mly), accompanied by satellite galaxies M32 and M110.`},{id:`m33`,name:`Triangulum Galaxy (M33)`,tier:`local`,kind:`spiral`,raDeg:23.462,decDeg:30.66,distMly:2.73,diameterMly:.06,color:0x9ed4ff,textureFile:`m33.webp`,inclinationDeg:56,paDeg:23,summary:`Third-largest member of the Local Group (2.73 Mly).`},{id:`m81`,name:`Bode's Galaxy (M81)`,tier:`local`,kind:`spiral`,raDeg:148.888,decDeg:69.065,distMly:11.8,diameterMly:.095,color:0xffdfa8,textureFile:`m81.webp`,inclinationDeg:58,paDeg:157,hasDustLane:!0,summary:`Grand-design spiral galaxy in the M81 Group (11.8 Mly).`},{id:`m82`,name:`Cigar Galaxy (M82)`,tier:`local`,kind:`spiral`,raDeg:148.968,decDeg:69.68,distMly:11.9,diameterMly:.04,color:0xff8c6e,textureFile:`m82.webp`,inclinationDeg:80,paDeg:65,edgeOnPhoto:!0,hasDustLane:!0,starburstOutflow:!0,summary:`Starburst galaxy interacting strongly with M81, driving colossal crimson H-alpha superwinds (11.9 Mly).`},{id:`cen_a`,name:`Centaurus A (NGC 5128)`,tier:`local`,kind:`elliptical`,raDeg:201.365,decDeg:-43.019,distMly:12.4,diameterMly:.065,color:0xffbe88,textureFile:`cen_a.webp`,inclinationDeg:75,paDeg:120,edgeOnPhoto:!0,hasDustLane:!0,jetColor:9226495,bipolarJet:!0,summary:`Nearest active radio galaxy with dark central dust lane and relativistic supermassive black hole jets (12.4 Mly).`},{id:`ngc253`,name:`Sculptor Galaxy (NGC 253)`,tier:`local`,kind:`spiral`,raDeg:11.888,decDeg:-25.288,distMly:11.4,diameterMly:.09,color:0xffd9a0,textureFile:`ngc253.webp`,inclinationDeg:78,paDeg:52,edgeOnPhoto:!0,hasDustLane:!0,summary:`Bright starburst spiral anchoring the Sculptor Filament (11.4 Mly).`},{id:`m101`,name:`Pinwheel Galaxy (M101)`,tier:`local`,kind:`spiral`,raDeg:210.802,decDeg:54.349,distMly:21,diameterMly:.17,color:0xb0d8ff,textureFile:`m101.webp`,inclinationDeg:18,paDeg:39,summary:`Giant face-on grand-design spiral galaxy in Ursa Major (21 Mly).`},{id:`m51`,name:`Whirlpool Galaxy (M51)`,tier:`local`,kind:`spiral`,raDeg:202.47,decDeg:47.195,distMly:27.9,diameterMly:.077,color:0xbadbff,textureFile:`m51.webp`,inclinationDeg:20,paDeg:170,summary:`Classic interacting grand-design spiral galaxy bridged to companion NGC 5195 (28 Mly).`},{id:`m104`,name:`Sombrero Galaxy (M104)`,tier:`local`,kind:`spiral`,raDeg:189.998,decDeg:-11.623,distMly:31.1,diameterMly:.05,color:0xffe2b5,textureFile:`m104.webp`,inclinationDeg:84,paDeg:90,edgeOnPhoto:!0,hasDustLane:!0,summary:`Edge-on luminous bulge spiral ringed by a razor-sharp dark equatorial dust lane (31 Mly).`},{id:`m87`,name:`Virgo A (M87)`,tier:`local`,kind:`elliptical`,raDeg:187.706,decDeg:12.391,distMly:53.5,diameterMly:.24,color:0xffcf88,textureFile:`m87.webp`,inclinationDeg:45,paDeg:110,edgeOnPhoto:!0,jetColor:7261183,bipolarJet:!1,summary:`Supergiant elliptical at the heart of the Virgo Cluster hosting the 6.5B M☉ M87* black hole and relativistic jet (53.5 Mly).`},{id:`m64`,name:`Black Eye Galaxy (M64)`,tier:`local`,kind:`spiral`,raDeg:194.1821,decDeg:21.6828,distMly:17.3,diameterMly:.054,color:0xffd8a8,textureFile:`m64.webp`,inclinationDeg:58,paDeg:115,hasDustLane:!0,summary:`Dramatic spiral galaxy in Coma Berenices (17.3 Mly) famous for its dark absorbing dust band and counter-rotating outer gas disk.`},{id:`m63`,name:`Sunflower Galaxy (M63)`,tier:`local`,kind:`spiral`,raDeg:198.9554,decDeg:42.0294,distMly:29.3,diameterMly:.098,color:0xffe0b2,textureFile:`m63.webp`,inclinationDeg:55,paDeg:105,summary:`Archetypal flocculent spiral galaxy (29.3 Mly) whose countless short feathery arms bloom like sunflower petals around a golden core.`},{id:`m74`,name:`Phantom Galaxy (M74)`,tier:`local`,kind:`spiral`,raDeg:24.1739,decDeg:15.7836,distMly:32,diameterMly:.095,color:0xd8e8ff,textureFile:`m74.webp`,inclinationDeg:7,paDeg:25,summary:`Textbook face-on grand-design spiral galaxy in Pisces (32 Mly) showcasing symmetric star-forming arms winding out from its bright core.`},{id:`antennae`,name:`Antennae Galaxies (NGC 4038/39)`,tier:`local`,kind:`interacting`,raDeg:180.4708,decDeg:-18.8675,distMly:45,diameterMly:.16,color:0xffa8c8,textureFile:`antennae.webp`,inclinationDeg:24,paDeg:40,summary:`Closest major galactic collision (45 Mly in Corvus): two merging spirals igniting billions of new stars in fiery pink starburst knots.`},{id:`ngc1300`,name:`NGC 1300 (Barred Spiral)`,tier:`local`,kind:`spiral`,raDeg:49.921,decDeg:-19.4112,distMly:61.3,diameterMly:.11,color:0xd4e2ff,textureFile:`ngc1300.webp`,inclinationDeg:35,paDeg:106,summary:`Prototypical barred spiral galaxy in Eridanus (61 Mly) whose luminous central bar funnels gas into a miniature grand-design inner spiral.`},{id:`stephans_quintet`,name:`Stephan's Quintet (HCG 92)`,tier:`local`,kind:`interacting`,raDeg:338.9896,decDeg:33.9597,distMly:290,diameterMly:.45,color:0xffc688,textureFile:`stephans_quintet.webp`,inclinationDeg:18,paDeg:15,summary:`Famous compact group of five galaxies in Pegasus (290 Mly) locked in a gravitational cosmic dance generating giant intergalactic shockwaves.`},{id:`cartwheel`,name:`Cartwheel Galaxy (ESO 350-40)`,tier:`local`,kind:`ring`,raDeg:9.4333,decDeg:-33.7128,distMly:500,diameterMly:.15,color:0x9ed4ff,textureFile:`cartwheel.webp`,inclinationDeg:38,paDeg:22,summary:`Rare collisional ring galaxy (500 Mly in Sculptor) forged when a smaller intruder plunged straight through its center, triggering an expanding starburst ring.`},{id:`hoags_object`,name:`Hoag's Object (Ring Galaxy)`,tier:`local`,kind:`ring`,raDeg:229.3094,decDeg:21.5854,distMly:612,diameterMly:.121,color:0xb8d8ff,textureFile:`hoags_object.webp`,inclinationDeg:12,paDeg:0,summary:`Enigmatic near-perfect ring of hot young blue stars encircling an ancient golden spheroidal core (612 Mly in Serpens).`},{id:`virgo_cluster`,name:`Virgo Cluster`,tier:`supercluster`,kind:`cluster`,raDeg:186.63,decDeg:12.72,distMly:53.8,diameterMly:15,color:0xffd584,summary:`Core galaxy cluster of the Local Supercluster (~1,500 galaxies, 54 Mly).`},{id:`fornax_cluster`,name:`Fornax Cluster`,tier:`supercluster`,kind:`cluster`,raDeg:54.62,decDeg:-35.45,distMly:62,diameterMly:10,color:0xffc87a,summary:`Second-richest galaxy cluster within 100 Mly (62 Mly).`},{id:`hydra_centaurus`,name:`Hydra-Centaurus Supercluster`,tier:`supercluster`,kind:`supercluster`,raDeg:192,decDeg:-41,distMly:155,diameterMly:45,color:0xffa870,summary:`Massive supercluster wing of Laniakea toward the Great Attractor (155 Mly).`},{id:`great_attractor`,name:`Great Attractor / Norma Cluster`,tier:`supercluster`,kind:`supercluster`,raDeg:243.8,decDeg:-60.9,distMly:220,diameterMly:50,color:0xff7e60,summary:`Gravitational focal basin of the Laniakea Supercluster (220 Mly).`},{id:`perseus_pisces`,name:`Perseus-Pisces Supercluster`,tier:`supercluster`,kind:`supercluster`,raDeg:49.9,decDeg:41.5,distMly:240,diameterMly:80,color:9226495,summary:`300-Mly-long galactic wall opposite the Great Attractor (240 Mly).`},{id:`coma_cluster`,name:`Coma Cluster (Abell 1656)`,tier:`supercluster`,kind:`cluster`,raDeg:194.95,decDeg:27.98,distMly:321,diameterMly:25,color:0xffdc96,summary:`Dense rich cluster of >1,000 galaxies in the Great Wall (321 Mly).`},{id:`shapley`,name:`Shapley Supercluster`,tier:`supercluster`,kind:`supercluster`,raDeg:202,decDeg:-31.5,distMly:650,diameterMly:110,color:0xff92c2,summary:`Largest concentration of galaxies in our nearby cosmic neighborhood (650 Mly).`},{id:`laniakea`,name:`Laniakea Supercluster`,tier:`supercluster`,kind:`supercluster`,raDeg:196,decDeg:-43,distMly:250,diameterMly:260,color:0xffc478,summary:`Our home supercluster basin ("Immeasurable Heaven") spanning 520 million light-years and 100,000 galaxies flowing toward the Great Attractor.`},{id:`qso_3c273`,name:`3C 273 (Nearest Bright Quasar)`,tier:`supercluster`,kind:`quasar`,raDeg:187.2779,decDeg:2.0524,distMly:2440,diameterMly:12,color:8316671,jetColor:5425407,bipolarJet:!1,summary:`First quasar ever identified (1963) and brightest in Earth’s sky—powered by an 886-million-M☉ black hole shining 4 trillion times brighter than the Sun (2.44 Gly).`},{id:`ton_618`,name:`TON 618 (Hyperluminous Quasar)`,tier:`supercluster`,kind:`quasar`,raDeg:187.104,decDeg:26.584,distMly:10400,diameterMly:38,color:0xffd27a,jetColor:8839423,bipolarJet:!0,summary:`One of the most massive black holes ever discovered (~40–66 billion M☉), outshining the Milky Way 140 trillion times over (10.4 Gly).`}];function dc(e,t,n){let r=n/3.261563777,i=e*lc,a=t*lc,o=Math.cos(a);return[r*o*Math.cos(i),r*Math.sin(a),-r*o*Math.sin(i)]}function fc(){if(typeof document>`u`)return null;let e=document.createElement(`canvas`);e.width=64,e.height=64;let t=e.getContext(`2d`);if(!t)return null;let n=t.createRadialGradient(32,32,0,32,32,32);n.addColorStop(0,`rgba(255,255,255,1.0)`),n.addColorStop(.18,`rgba(255,255,255,0.88)`),n.addColorStop(.48,`rgba(210,235,255,0.24)`),n.addColorStop(1,`rgba(0,0,0,0.0)`),t.fillStyle=n,t.fillRect(0,0,64,64);let r=new ne(e);return r.needsUpdate=!0,r}function pc(e,t,n=1){return new R({uniforms:{uMap:{value:null},uHasMap:{value:0},uColor:{value:new L(e)},uSpiral:{value:+!!t},uOpacity:{value:n}},vertexShader:`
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
        // Always use (1.0 - smoothstep(lo, hi, r)) — inverted smoothstep(hi, lo, r) is GLSL UB!
        float radialEdge = 1.0 - smoothstep(0.18, 0.98, r);
        float core = exp(-r * r * 14.0) * radialEdge;
        float halo = exp(-r * 3.8) * 0.48 * radialEdge * radialEdge;
        float arms = 1.0;
        if (uSpiral > 0.5) {
          float ang = atan(p.y, p.x);
          float swirl = 0.5 + 0.5 * cos(ang * 2.0 - r * 7.5);
          arms = mix(0.55, 1.25, swirl);
        }
        float a = clamp(core + halo * arms, 0.0, 1.0) * edgeFade * uOpacity;
        vec3 col = mix(uColor, vec3(1.0, 0.97, 0.92), core * 0.65);
        gl_FragColor = vec4(col * a, a * 0.85);
        #include <logdepthbuf_fragment>
      }
    `,transparent:!0,depthWrite:!1,blending:2,side:2})}function mc(e,t,n){return new R({uniforms:{uColor:{value:new L(e)},uElliptical:{value:+!!t},uDustLane:{value:+!!n}},vertexShader:`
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

          float sphereFade = 1.0 - smoothstep(0.36, 0.95, r);
          float bulge = exp(-rBulge * rBulge * 14.0) * 1.15 * sphereFade;
          float halo = exp(-rDisk * 3.8) * 0.28 * sphereFade * sphereFade;
          float lum = bulge + halo;

          // Realistic dark absorbing equatorial dust lane (M31, M104 Sombrero, Centaurus A, M82)
          float dustAbsorb = 0.0;
          if (uDustLane > 0.5) {
            float rho = length(p.xz);
            float dustBandY = exp(-pow(p.y / 0.055, 2.0));
            float dustRingR = smoothstep(0.14, 0.34, rho) * (1.0 - smoothstep(0.58, 0.92, rho));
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
    `,transparent:!0,depthWrite:!1,side:1})}function hc(e,t,n){let r=t>>>0,i=()=>(r=r*1664525+0x3c6ef35f>>>0)/4294967296,a=e.id===`m31`?750:e.tier===`local`?420:220,o=new Float32Array(a*3),s=new Float32Array(a*3),c=new L(e.color),l=new L(0x98ceff),u=new L(0xffe4b0),d=new L(0xff7ca8),f=new L;for(let t=0;t<a;t++){let n=0,r=0,p=0;if(e.kind===`spiral`){if(t<a*.22){let e=i()*2-1,t=i()*Math.PI*2,a=.06+i()**1.6*.42,o=Math.sqrt(Math.max(0,1-e*e));n=a*o*Math.cos(t),r=a*e*.55,p=a*o*Math.sin(t),f.copy(u)}else{let e=t%2,a=.08+i()**.85*.42,o=e*Math.PI+a*7.8+(i()-.5)*(.45+a*.9),s=(i()-.5)*.055*(1.2-a);n=Math.cos(o)*a,r=s,p=Math.sin(o)*a;let u=i();f.copy(u<.12?d:u<.58?l:c)}}else{let e=i()*2-1,t=i()*Math.PI*2,a=i()**1.55*.45,o=Math.sqrt(Math.max(0,1-e*e));n=a*o*Math.cos(t),r=a*e*.72,p=a*o*Math.sin(t),f.copy(u).lerp(c,i())}o[t*3]=n,o[t*3+1]=r,o[t*3+2]=p;let m=.35+.65*i()**1.3;s[t*3]=f.r*m,s[t*3+1]=f.g*m,s[t*3+2]=f.b*m}let p=new F;p.setAttribute(`position`,new B(o,3)),p.setAttribute(`color`,new B(s,3));let m=new b({size:2.6,sizeAttenuation:!1,vertexColors:!0,map:n??void 0,transparent:!0,opacity:.78,depthWrite:!1,blending:2}),h=new ce(p,m);return h.frustumCulled=!1,h}function gc(e,t){let n=new g,r=t=>{let n=new Ee(.048,.72,16,1,!0);n.translate(0,.36,0),t<0&&n.rotateX(Math.PI);let r=new R({uniforms:{uColor:{value:new L(e)}},vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        void main() {
          vUv = uv;
          vNormalView = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
          #include <logdepthbuf_vertex>
        }
      `,fragmentShader:`
        #include <common>
        #include <logdepthbuf_pars_fragment>
        uniform vec3 uColor;
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        void main() {
          // vUv.y = 1 near apex (core), 0 at far outer tip (GLSL-safe ascending smoothstep edges)
          float along = smoothstep(0.0, 0.52, vUv.y) * (1.0 - smoothstep(0.72, 1.0, vUv.y));
          // Volumetric cylindrical Fresnel softening so jet edges never look like hard paper triangles!
          float radialSoft = pow(abs(dot(normalize(vNormalView), normalize(vViewDir))), 2.2);
          float knots = 0.68 + 0.32 * sin(vUv.y * 26.0);
          float a = along * radialSoft * knots * 0.78;
          if (a < 0.004) discard;
          vec3 col = mix(uColor, vec3(1.0, 0.98, 1.0), smoothstep(0.58, 0.92, vUv.y) * radialSoft);
          gl_FragColor = vec4(col * a, a);
          #include <logdepthbuf_fragment>
        }
      `,transparent:!0,depthWrite:!1,blending:2,side:2}),i=new z(n,r);return i.frustumCulled=!1,i};return n.add(r(1)),t&&n.add(r(-1)),n}var _c=`whiterabbit:deepspace-focus`,vc=null;function yc(){return vc}function bc(e){vc=e,typeof window<`u`&&window.dispatchEvent(new CustomEvent(_c,{detail:{target:e}}))}function xc(){vc&&bc(null)}var Sc=null,Cc=null;function wc(){Sc!==null&&(cancelAnimationFrame(Sc),Sc=null),Cc&&=(Cc(),null)}function Tc(){return Sc!==null}function Ec(e,t,n,r=1350){wc(),e.resetMomentum?.(),e.syncGalacticPivot?.(new T(0,0,0));let i=e.getVirtualPosition?.()?.clone()??n.clone(),a=e.getVirtualTarget?.()?.clone()??new T(0,0,0);if(typeof window>`u`||typeof requestAnimationFrame!=`function`||r<=0){e.setVirtualTarget?.(t),e.setVirtualPosition?.(n);return}let o=i.distanceTo(n),s=new T().subVectors(n,t),c=Math.max(s.length(),.001);if(o<c*.05){e.setVirtualTarget?.(t),e.setVirtualPosition?.(n);return}let l=o>c*3.5,u=s.clone().normalize(),d=Math.min(Math.max(o*.25,c*3.5),c*45),f=t.clone().addScaledVector(u,d),p=new T,m=new T,h=performance.now(),g=e=>{e.target?.tagName===`CANVAS`&&wc()};window.addEventListener(`pointerdown`,g,{passive:!0}),window.addEventListener(`wheel`,g,{passive:!0}),window.addEventListener(`touchstart`,g,{passive:!0}),Cc=()=>{window.removeEventListener(`pointerdown`,g),window.removeEventListener(`wheel`,g),window.removeEventListener(`touchstart`,g)};let _=()=>{let o=Math.min(1,(performance.now()-h)/r);if(l){if(o<.46){let e=o/.46,n=e*e*(3-2*e);p.lerpVectors(i,f,n),m.lerpVectors(a,t,Math.min(1,n*1.35))}else{let e=1-(1-(o-.46)/.54)**3,n=d*(c/d)**e;p.copy(t).addScaledVector(u,n),m.copy(t)}}else{let e=o<.5?4*o*o*o:1-(-2*o+2)**3/2;p.lerpVectors(i,n,e),m.lerpVectors(a,t,e)}e.setVirtualTarget?.(m),e.setVirtualPosition?.(p),o>=1?(e.syncGalacticPivot?.(new T(0,0,0)),wc()):Sc=requestAnimationFrame(_)};Sc=requestAnimationFrame(_)}var el=null;function tl(e,t){return el?.flyToLandmark(e,t)??!1}function nl(e,t){return el?.selectLandmark(e,t)??!1}function rl(){return el?.group.visible?(el.group.updateMatrixWorld(!1),el.group.matrixWorld):null}function il(e,t,n,r=28){return el?.pickLandmarkAtScreen(e,t,n,r)??null}function al(e){switch(e){case`spiral`:return`Spiral Galaxy`;case`elliptical`:return`Elliptical Galaxy`;case`ring`:return`Ring Galaxy`;case`interacting`:return`Interacting Galaxies`;case`dwarf`:return`Dwarf Galaxy`;case`globular`:return`Globular Cluster`;case`cluster`:return`Galaxy Cluster`;case`supercluster`:return`Supercluster`;case`quasar`:return`Quasar (AGN)`}}var ol=class{group;labelOverlay;labelPool=[];landmarkRecords=[];cosmicWebPoints=null;cosmicWebLines=null;cmbHorizonMesh=null;cmbHorizonMat=null;galaxyDiscs;texLoader=new k;sparkTex;texturesRequested=!1;tmpProj=new T;tmpWorld=new T;constructor(e){el=this,typeof window<`u`&&window.addEventListener(wx,()=>{$()&&(wc(),xc())}),this.group=new g,this.group.name=`ExtragalacticUniverseGroup`,this.group.visible=!1,e.add(this.group),this.galaxyDiscs=new g,this.group.add(this.galaxyDiscs),this.sparkTex=fc(),this.labelOverlay=document.createElement(`div`),this.labelOverlay.className=`nomenclature-overlay extragalactic-overlay`,document.body.appendChild(this.labelOverlay);for(let e=0;e<uc.length+1;e++){let e=document.createElement(`div`);e.className=`nomenclature-label extragalactic-label`,e.style.display=`none`,this.labelOverlay.appendChild(e),this.labelPool.push(e)}this.buildUniverseGeometry()}ensureTexturesLoaded(){if(!this.texturesRequested){this.texturesRequested=!0;for(let e of this.landmarkRecords){if(!e.lm.textureFile||e.textureLoaded)continue;e.textureLoaded=!0;let t=`/assets/dso/${e.lm.textureFile}`;this.texLoader.load(t,t=>{t.colorSpace=re,t.anisotropy=4;for(let n of e.photoMaterials)n.uniforms.uMap.value=t,n.uniforms.uHasMap.value=1})}}}buildUniverseGeometry(){let e=new ue(1,1),t=new de(.96,.96,.96);for(let n=0;n<uc.length;n++){let r=uc[n],i=dc(r.raDeg,r.decDeg,r.distMly),a=new g;a.position.set(i[0],i[1],i[2]);let o=r.tier===`halo`?.0022:.015,s=r.tier===`supercluster`||r.tier===`halo`?1.35:2.35,c=Math.max(o,r.diameterMly/3.261563777*s);a.scale.setScalar(c);let l=(r.inclinationDeg??n*53%80)*Math.PI/180,u=(r.paDeg??n*71%180)*Math.PI/180;a.rotation.set(l,u,0);let d=[];if(r.textureFile){if(r.edgeOnPhoto)for(let t=0;t<3;t++){let n=pc(r.color,r.kind===`spiral`,t===0?1:.72),i=new z(e,n);i.rotation.y=t*Math.PI/3,i.frustumCulled=!1,a.add(i),d.push(n)}else{let t=pc(r.color,r.kind===`spiral`,1.05),n=new z(e,t);n.rotation.x=-Math.PI/2,n.frustumCulled=!1,a.add(n),d.push(t)}if(r.kind!==`ring`&&r.kind!==`interacting`){let e=mc(r.color,r.kind===`elliptical`||r.kind===`dwarf`,!!r.hasDustLane),n=new z(t,e);n.scale.setScalar(r.kind===`elliptical`?.92:.76),n.frustumCulled=!1,a.add(n)}if(a.add(hc(r,9001+n*7919,this.sparkTex)),r.id===`m31`){let e=(e,n,r)=>{let i=mc(r,!0,!1),o=new z(t,i);o.position.set(e[0],e[1],e[2]),o.scale.setScalar(n),o.frustumCulled=!1,a.add(o)};e([.24,.14,.18],.16,0xfff0cc),e([-.34,-.18,-.26],.24,0xffe4be)}if(r.jetColor){let e=gc(r.jetColor,!!r.bipolarJet);a.add(e)}if(r.id===`m87`){let e=new ue(.16,.16),t=new R({vertexShader:`
              #include <common>
              #include <logdepthbuf_pars_vertex>
              varying vec2 vUv;
              void main() {
                vUv = uv * 2.0 - 1.0;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                #include <logdepthbuf_vertex>
              }
            `,fragmentShader:`
              #include <common>
              #include <logdepthbuf_pars_fragment>
              varying vec2 vUv;
              void main() {
                #include <logdepthbuf_fragment>
                float r = length(vUv);
                if (r > 1.0) discard;
                // Smooth Event Horizon Telescope photon ring (Gaussian ring + subtle southern Doppler beaming)
                float ring = exp(-pow((r - 0.38) / 0.14, 2.0));
                float halo = exp(-pow((r - 0.38) / 0.34, 2.0)) * 0.32 * (1.0 - smoothstep(0.55, 1.0, r));
                float doppler = 0.72 + 0.42 * clamp(-vUv.y / max(r, 0.05), -1.0, 1.0);
                float lum = (ring + halo) * doppler;
                if (lum < 0.01) discard;
                vec3 col = mix(vec3(0.95, 0.32, 0.04), vec3(1.0, 0.86, 0.48), clamp(ring * doppler, 0.0, 1.0));
                gl_FragColor = vec4(col * lum, clamp(lum, 0.0, 0.95));
              }
            `,transparent:!0,depthWrite:!1,side:2,blending:2}),n=new z(e,t);n.position.z=.01,a.add(n)}if(r.starburstOutflow){let e=gc(0xff4e6a,!0);e.scale.set(2.4,.85,2.4),a.add(e)}}else{let t=r.kind===`quasar`?1:r.tier===`supercluster`?.42:.65,i=pc(r.color,r.kind===`spiral`,t),o=new z(e,i);if(o.frustumCulled=!1,a.add(o),r.tier===`supercluster`){let t=new z(e,i);t.rotation.y=Math.PI/2,t.frustumCulled=!1,a.add(t),a.add(hc(r,19001+n*6133,this.sparkTex))}else(r.kind===`dwarf`||r.kind===`globular`)&&a.add(hc(r,17001+n*5231,this.sparkTex));if(r.kind===`quasar`){let e=gc(r.jetColor??7395583,!!r.bipolarJet);e.scale.setScalar(1.35),a.add(e);let t=new z(new xe(.08,.22,48),new pe({color:r.color,transparent:!0,opacity:.85,side:2,depthWrite:!1,blending:2}));t.rotation.x=Math.PI*.38,a.add(t)}}this.galaxyDiscs.add(a),this.landmarkRecords.push({lm:r,mpc:i,assembly:a,photoMaterials:d,textureLoaded:!1})}let n=this.landmarkRecords.filter(e=>e.lm.tier!==`halo`&&e.lm.kind!==`quasar`),r=8500,i=new Float32Array(r*3),a=new Float32Array(r*3),o=421973,s=()=>(o=o*1664525+0x3c6ef35f>>>0)/4294967296,c=()=>(s()+s()+s()-1.5)*.85,l=n.map(e=>({pos:e.mpc,color:new L(e.lm.color)})),u=[0xffc888,9226495,0xff9ec8,0x98f0e8,0xffdc96];for(let e=0;e<36;e++){let t=80+s()**.72*340,n=Math.acos(2*s()-1),r=s()*Math.PI*2;l.push({pos:[t*Math.sin(n)*Math.cos(r),t*Math.cos(n),t*Math.sin(n)*Math.sin(r)],color:new L(u[e%u.length])})}let d=[],f=[],p=[];for(let e=0;e<l.length;e++){let t=[];for(let n=e+1;n<l.length;n++){let r=l[e].pos[0]-l[n].pos[0],i=l[e].pos[1]-l[n].pos[1],a=l[e].pos[2]-l[n].pos[2];t.push({j:n,d2:r*r+i*i+a*a})}t.sort((e,t)=>e.d2-t.d2);let n=Math.min(3,t.length);for(let r=0;r<n;r++){let n=t[r].j;d.push([e,n]),f.push(...l[e].pos,...l[n].pos),p.push(l[e].color.r*.42,l[e].color.g*.42,l[e].color.b*.42,l[n].color.r*.42,l[n].color.g*.42,l[n].color.b*.42)}}for(let e=0;e<r;e++){let[t,r]=d[e%d.length],o=l[t],u=l[r],f=s(),p=.45+.55*Math.sin(f*Math.PI),m=(t<n.length?5.2:9.5)*p;i[e*3]=o.pos[0]*(1-f)+u.pos[0]*f+c()*m,i[e*3+1]=o.pos[1]*(1-f)+u.pos[1]*f+c()*m,i[e*3+2]=o.pos[2]*(1-f)+u.pos[2]*f+c()*m;let h=o.color.clone().lerp(u.color,f),g=.28+.62*s();a[e*3]=h.r*g,a[e*3+1]=h.g*g,a[e*3+2]=h.b*g}let m=new F;m.setAttribute(`position`,new B(i,3)),m.setAttribute(`color`,new B(a,3));let h=new b({size:2.1,sizeAttenuation:!1,vertexColors:!0,transparent:!0,opacity:.65,depthWrite:!1,blending:2});this.cosmicWebPoints=new ce(m,h),this.cosmicWebPoints.frustumCulled=!1,this.group.add(this.cosmicWebPoints);let _=new F;_.setAttribute(`position`,new y(f,3)),_.setAttribute(`color`,new y(p,3)),this.cosmicWebLines=new Se(_,new E({vertexColors:!0,transparent:!0,opacity:.16,depthWrite:!1,blending:2})),this.cosmicWebLines.frustumCulled=!1,this.group.add(this.cosmicWebLines);let v=new Ce(14200,64,48);this.cmbHorizonMat=new R({uniforms:{uOpacity:{value:0}},vertexShader:`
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
      `,transparent:!0,depthWrite:!1,side:1,blending:2}),this.cmbHorizonMesh=new z(v,this.cmbHorizonMat),this.cmbHorizonMesh.name=`PlanckCmbHorizon`,this.cmbHorizonMesh.frustumCulled=!1,this.group.add(this.cmbHorizonMesh)}flyToLandmark(e,t){let n=this.landmarkRecords.find(t=>t.lm.id===e);if(!n)return!1;U.showExtragalactic||=!0,this.ensureTexturesLoaded(),l7()&&t7(t,!0);let{lm:r,mpc:i,assembly:a}=n,o=new T(i[0]*cc,i[1]*cc,i[2]*cc),s=(r.edgeOnPhoto?new T(.28,.26,.92).normalize():new T(.35,.78,.52).normalize()).clone().applyEuler(a.rotation).normalize();if(U.referencePlane===`Ecliptic`){let e=new c(V.degToRad(-23.44),0,0);o.applyEuler(e),s.applyEuler(e).normalize()}let l=Math.max(.04,r.diameterMly*(r.tier===`supercluster`?1.85:2.15))*1e6*sc,u=o.clone().addScaledVector(s,l),d=Math.max(.015,r.diameterMly/3.261563777*(r.tier===`supercluster`?1.4:2.35)),f=o.clone();return bc({id:`extragal:${r.id}`,name:r.name,kind:al(r.kind),distMly:r.distMly,diameterMly:r.diameterMly,summary:r.summary,getWorldPosition:e=>this.group.visible?(a.getWorldPosition(e),!0):!1,getWorldRadius:()=>d*1e3*.42,getDistanceScene:e=>e.distanceTo(f),refocus:()=>{this.flyToLandmark(r.id,t)}}),Ec(t,o,u,1350),Q(`🌌 ${r.name} · ${al(r.kind)} · ${r.distMly<1?`${Math.round(r.distMly*1e3)}k ly`:`${r.distMly.toFixed(1)} Mly`}`),!0}selectLandmark(e,t){let n=this.landmarkRecords.find(t=>t.lm.id===e);if(!n)return!1;let{lm:r,mpc:i,assembly:a}=n,o=new T(i[0]*cc,i[1]*cc,i[2]*cc);U.referencePlane===`Ecliptic`&&o.applyEuler(new c(V.degToRad(-23.44),0,0));let s=Math.max(.015,r.diameterMly/3.261563777*(r.tier===`supercluster`?1.4:2.35));return l7()&&t7(t,!0),bc({id:`extragal:${r.id}`,name:r.name,kind:al(r.kind),distMly:r.distMly,diameterMly:r.diameterMly,summary:r.summary,getWorldPosition:(e,t)=>this.group.visible?(a.getWorldPosition(e),!0):(e.set(i[0],i[1],i[2]),U.referencePlane===`Ecliptic`&&e.applyEuler(new c(V.degToRad(-23.44),0,0)),e.lengthSq()<1e-9?!1:(e.normalize().multiplyScalar(500),t&&e.add(t.position),!0)),getWorldRadius:()=>this.group.visible?s*1e3*.42:16,getDistanceScene:e=>e.distanceTo(o),refocus:()=>{this.flyToLandmark(r.id,t)}}),!0}pickLandmarkAtScreen(e,t,n,r=28){if(!U.showExtragalactic)return null;let i=window.innerWidth,a=window.innerHeight,o=null,s=1/0,l=!this.group.visible;if(l&&U.showMilkyWay===!1&&!U.showDeepSky)return null;let u=new Set([`lmc`,`smc`,`m31`,`m33`]),f=l&&U.referencePlane===`Ecliptic`?new c(V.degToRad(-23.44),0,0):null;for(let c=0;c<this.landmarkRecords.length;c++){let p=this.landmarkRecords[c];if(l){if(p.lm.tier===`supercluster`||(this.tmpWorld.set(p.mpc[0],p.mpc[1],p.mpc[2]),f&&this.tmpWorld.applyEuler(f),this.tmpWorld.lengthSq()<1e-9))continue;this.tmpWorld.normalize().multiplyScalar(500).add(n.position)}else p.assembly.getWorldPosition(this.tmpWorld);if(this.tmpProj.copy(this.tmpWorld).project(n),this.tmpProj.z<-1||this.tmpProj.z>1)continue;let m=(this.tmpProj.x*.5+.5)*i,h=(-this.tmpProj.y*.5+.5)*a,g=Math.hypot(e-m,t-h),_=l&&u.has(p.lm.id)?Math.max(r,38):l?Math.min(r,22):r;if(l&&n instanceof d){let e=a/(2*Math.tan(V.degToRad(n.fov*.5))),t=Math.atan(p.lm.diameterMly*.55/Math.max(p.lm.distMly,1e-4));_=Math.max(_,Math.min(90,t*e*1.25))}g<=_&&g<s&&(s=g,o=p.lm)}return o}hideLabels(){for(let e=0;e<this.labelPool.length;e++)this.labelPool[e].style.display!==`none`&&(this.labelPool[e].style.display=`none`)}update(e,t,n){if(!U.showExtragalactic){this.group.visible=!1,this.hideLabels();return}let r=t.length()/sc;if(r<8e3){this.group.visible=!1,this.hideLabels();return}this.group.visible=!0,this.ensureTexturesLoaded();let i=U.showCosmicWeb;if(this.cosmicWebPoints&&(this.cosmicWebPoints.visible=i),this.cosmicWebLines&&(this.cosmicWebLines.visible=i&&r>15e6),this.cmbHorizonMesh&&this.cmbHorizonMat){let e=r/1e6,t=U.showCmbHorizon?Math.max(0,Math.min(.42,(e-180)/800*.42)):0;this.cmbHorizonMesh.visible=t>.005,this.cmbHorizonMat.uniforms.uOpacity.value=t}let a=t.x/cc,o=t.y/cc,s=t.z/cc;this.group.rotation.copy(n),this.group.scale.setScalar(1e3);let c=new h().setFromEuler(n).invert(),l=new T(a,o,s).applyQuaternion(c);if(this.group.position.copy(l).applyEuler(n).multiplyScalar(-1e3),this.group.updateMatrixWorld(!0),!U.showExtragalacticLabels||document.body.classList.contains(`cinema-mode`)){this.hideLabels();return}let u=window.innerWidth,d=window.innerHeight,f=0,p=[];r>12e4&&p.push({label:`Milky Way`,sub:`Home Galaxy`,mpc:[0,0,0],tier:`local`});for(let{lm:e,mpc:t}of this.landmarkRecords){if(e.tier===`halo`&&(r<12e3||r>35e5)||e.tier===`local`&&r<18e4||e.tier===`supercluster`&&r<6e6)continue;let n=e.distMly<1?`${Math.round(e.distMly*1e3)}k ly`:`${e.distMly.toFixed(1)} Mly`;p.push({label:e.name,sub:n,mpc:t,tier:e.tier})}let m=[];for(let t of p){if(f>=this.labelPool.length)break;if(this.tmpWorld.set(t.mpc[0],t.mpc[1],t.mpc[2]).applyMatrix4(this.group.matrixWorld),this.tmpProj.copy(this.tmpWorld).project(e),this.tmpProj.z<-1||this.tmpProj.z>1)continue;let n=(this.tmpProj.x*.5+.5)*u,r=(-this.tmpProj.y*.5+.5)*d;if(n<50||n>u-50||r<50||r>d-80)continue;let i=!1;for(let e of m)if((n-e.x)**2+(r-e.y)**2<6084){i=!0;break}if(i)continue;m.push({x:n,y:r});let a=this.labelPool[f];a.style.display=`flex`,a.style.opacity=`0.9`,a.style.transform=`translate3d(${n.toFixed(1)}px, ${r.toFixed(1)}px, 0)`,a.dataset.key!==t.label&&(a.dataset.key=t.label,a.innerHTML=`<span class="nomenclature-dot" style="background:#ffb878;box-shadow:0 0 6px #ff9248;"></span><span class="nomenclature-text">${t.label}<span class="nomenclature-type"> · ${t.sub}</span></span>`),f++}for(let e=f;e<this.labelPool.length;e++)this.labelPool[e].style.display!==`none`&&(this.labelPool[e].style.display=`none`)}},sl=`
vec2 wrErf2(vec2 x) {
  vec2 s = sign(x);
  vec2 a = abs(x);
  vec2 t = 1.0 / (1.0 + 0.3275911 * a);
  vec2 y = 1.0 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * exp(-a * a);
  return s * y;
}

float wrErfBox2D(vec2 pPx, float sigmaPx) {
  float inv = 0.70710678 / max(sigmaPx, 0.05);
  vec2 d = 0.5 * (wrErf2((pPx + 0.5) * inv) - wrErf2((pPx - 0.5) * inv));
  return max(0.0, d.x * d.y);
}
`,q=function(e){return e[e.Spiral=0]=`Spiral`,e[e.BarredSpiral=1]=`BarredSpiral`,e[e.Elliptical=2]=`Elliptical`,e[e.Lenticular=3]=`Lenticular`,e[e.Irregular=4]=`Irregular`,e[e.Quasar=5]=`Quasar`,e}({});function cl(e){if(e.byteLength<16)throw Error(`WRGX buffer too small (${e.byteLength} bytes)`);let t=new DataView(e),n=t.getUint32(0,!0);if(n!==0x58475257)throw Error(`Invalid WRGX magic: 0x${n.toString(16)}`);let r=t.getUint16(4,!0),i=t.getUint16(6,!0),a=t.getUint32(8,!0),o=t.getUint32(12,!0);if(r!==1||i!==20)throw Error(`Unsupported WRGX version=${r} stride=${i}`);let s=Math.floor((e.byteLength-16)/20),c=Math.min(a,s),l=new Float32Array(c*3),u=new Float32Array(c),d=new Uint8Array(c),f=new Float32Array(c),p=new Float32Array(c),m=16;for(let e=0;e<c;e++){let n=e*3;l[n]=t.getFloat32(m,!0),l[n+1]=t.getFloat32(m+4,!0),l[n+2]=t.getFloat32(m+8,!0),u[e]=t.getFloat32(m+12,!0),d[e]=t.getUint8(m+16),f[e]=t.getInt8(m+17)*.02,p[e]=t.getInt16(m+18,!0)*.01,m+=20}return{version:r,count:c,flags:o,posMpc:l,sizeKpc:u,morphs:d,colorIdx:f,absMags:p}}function ll(e,t){if(e===5){let e=Math.max(0,Math.min(1,(t+.3)/1.2));return[.48+.42*e,.84-.16*e,1]}if(e===2||e===3){let e=Math.max(0,Math.min(1,(t-.6)/.8));return[1,.86-.14*e,.64-.22*e]}if(e===4)return[.68,.86,1];let n=Math.max(0,Math.min(1,(t-.35)/.85));return[.72+.28*n,.85+.03*n,1-.34*n]}function ul(e){switch(e){case 0:return`Spiral Galaxy`;case 1:return`Barred Spiral`;case 2:return`Elliptical Galaxy`;case 3:return`Lenticular (S0)`;case 4:return`Irregular / Dwarf`;case 5:return`Quasar (AGN)`;default:return`Galaxy`}}var dl=3.5,fl=13200;function pl(e,t,n){let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)}function ml(e,t,n,r){let i=e*0x9e3779b1^0x517cc1b7;return i=Math.imul(i^(t|0),0x85ebca6b),i^=i>>>16,i=Math.imul(i^(n|0),0xc2b2ae35),i^=i>>>15,i=Math.imul(i^(r|0),668265263),(i^=i>>>13)>>>0||1}function hl(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}function gl(e,t,n){let r=ml(77,e,t,n),i=Math.imul(r^0x9e3779b9,0x85ebca6b)>>>0,a=Math.imul(i^0xc2b2ae35,668265263)>>>0,o=1/4294967296;return[e+.1+r*o*.8,t+.1+i*o*.8,n+.1+a*o*.8]}function _l(e,t,n){let r=Math.hypot(e,t,n);if(r<=3.5)return{density:0,clusterNode:0,filament:0,wall:0,envLabel:`Local Group`};if(r>=13200)return{density:0,clusterNode:0,filament:0,wall:0,envLabel:`Cosmic Void`};let i=pl(dl,18,r),a=1-pl(fl*.78,fl,r),o=1/68,s=e*o,c=t*o,l=n*o,u=Math.floor(s),d=Math.floor(c),f=Math.floor(l),p=1e9,m=1e9,h=1e9;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++)for(let n=-1;n<=1;n++){let[r,i,a]=gl(u+e,d+t,f+n),o=Math.hypot(s-r,c-i,l-a);o<p?(h=m,m=p,p=o):o<m?(h=m,m=o):o<h&&(h=o)}let g=m-p,_=h-p,v=Math.exp(-((g/.17)**2)),y=Math.exp(-((_/.28)**2))*Math.exp(-((g/.22)**2)),b=Math.exp(-((_/.14)**2))*Math.exp(-((g/.11)**2)),x=(.04+v*.48+y*1.15+b*1.65)*i*a,S=`Cosmic Void`;return r>2200?S=`High-z Epoch`:b>.38?S=`Supercluster Node`:y>.35?S=`Cosmic Filament`:v>.42&&(S=`Cosmic Sheet`),{density:x,clusterNode:b,filament:y,wall:v,envLabel:S}}function vl(e,t,n,r){let i=e(),a=n>1100?Math.min(.24,(n-1100)/5500*.24):.004,o,s,c,l,u;if(i<a)o=q.Quasar,s=`QSO`,c=-.15+e()*.45,l=32+e()*26,u=-24.5-e()*3.5;else{let n=.14+t.clusterNode*.42+t.filament*.08,i=.1+t.clusterNode*.16,a=.26*(1-t.clusterNode*.5),d=r?.04:.1*(1-t.clusterNode*.7),f=e();if(f<n)o=q.Elliptical,s=`E${Math.floor(e()*6)}`,c=.88+e()*.34,l=r?42+e()*68:22+e()*65,u=r?-21.2-e()*2.4:-19.2-e()*3.4;else if(f<n+i)o=q.Lenticular,s=e()<.4?`SB0`:`S0`,c=.78+e()*.26,l=r?32+e()*44:18+e()*42,u=r?-20.6-e()*1.9:-18.8-e()*2.6;else if(f<n+i+a){o=q.BarredSpiral;let t=[`SBa`,`SBab`,`SBb`,`SBbc`,`SBc`];s=t[Math.floor(e()*t.length)],c=.42+e()*.42,l=r?34+e()*52:20+e()*48,u=r?-20.5-e()*2.1:-18.6-e()*3}else if(f>1-d)o=q.Irregular,s=e()<.5?`Irr`:`Sm`,c=.22+e()*.32,l=10+e()*18,u=-16.8-e()*2.4;else{o=q.Spiral;let t=[`Sa`,`Sab`,`Sb`,`Sbc`,`Sc`,`Sd`];s=t[Math.floor(e()*t.length)],c=.34+e()*.44,l=r?32+e()*55:18+e()*50,u=r?-20.4-e()*2.2:-18.4-e()*3.1}}let d=Number((Math.acos(e())*180/Math.PI).toFixed(1)),f=Number((e()*180).toFixed(1));return{morphCode:o,hubble:s,sizeKpc:Number(l.toFixed(1)),colorIdx:Number(c.toFixed(2)),absMag:Number(u.toFixed(2)),incDeg:d,paDeg:f}}function yl(e,t,n,r,i,a){return`${a===q.Quasar?`WRQ`:a===q.Elliptical?`WRE`:`WRX`}-${((ml(e,t,n,r)^Math.imul(i+1,0x9e3779b1))>>>0).toString(36).toUpperCase().slice(0,6).padStart(6,`0`)}`}var bl=1/3.261563777*H,xl=H*1e6,Sl=1e3,Cl=3.261563777,wl=180/Math.PI,Tl=.8,El=[{tier:0,cellSizeMpc:65,gridRadius:1,baseGalaxiesAtUnitDensity:1150,maxGalaxiesPerCell:2800,brightOnly:!1,fadeStartMpc:65,fadeEndMpc:120,maxLruCells:30},{tier:1,cellSizeMpc:320,gridRadius:1,baseGalaxiesAtUnitDensity:1450,maxGalaxiesPerCell:3400,brightOnly:!0,fadeStartMpc:300,fadeEndMpc:560,maxLruCells:30}],eu=`
  #include <common>
  #include <logdepthbuf_pars_vertex>

  attribute vec3 aColor;
  attribute float aSizeKpc;
  attribute float aMorph;
  attribute float aLum;

  uniform float uPixelRatio;
  uniform float uOpacity;
  uniform float uFadeStartRender;
  uniform float uFadeEndRender;

  varying vec3 vColor;
  varying float vMorph;
  varying float vAlpha;
  varying float vDesiredPt;
  varying float vRenderPt;

  void main() {
    vColor = aColor;
    vMorph = aMorph;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>

    float distRender = length(mvPos.xyz);
    float horizonFade = 1.0 - smoothstep(uFadeStartRender, uFadeEndRender, distRender);
    if (horizonFade < 0.005) {
      gl_PointSize = 0.0;
      vAlpha = 0.0;
      vDesiredPt = 1.0;
      vRenderPt = 5.2;
      return;
    }

    float angularPx = (aSizeKpc * 500.0) / max(distRender, 0.4);
    float baseMin = aMorph > 4.5 ? 2.0 : (1.45 + aLum * 0.9);
    float desiredPt = clamp(max(baseMin, angularPx), 1.25, 17.5) * uPixelRatio;
    float renderPt = max(desiredPt, 5.2);
    vDesiredPt = desiredPt;
    vRenderPt = renderPt;
    gl_PointSize = renderPt;
    vAlpha = uOpacity * horizonFade * (0.42 + 0.58 * aLum);
  }
`,tu=`
  #include <logdepthbuf_pars_fragment>

  varying vec3 vColor;
  varying float vMorph;
  varying float vAlpha;
  varying float vDesiredPt;
  varying float vRenderPt;

  ${sl}

  void main() {
    #include <logdepthbuf_fragment>
    if (vAlpha < 0.005) discard;
    vec2 p = gl_PointCoord - vec2(0.5);
    float r2Quad = dot(p, p);
    if (r2Quad > 0.25) discard;

    float edgeFade = 1.0 - smoothstep(0.16, 0.25, r2Quad);
    vec2 pPx = p * vRenderPt;
    float optPt = max(vDesiredPt, 5.2);
    float optGain = pow(clamp(vDesiredPt / optPt, 0.01, 1.0), 1.55);
    vec2 pOpt = pPx / optPt;
    float r2 = dot(pOpt, pOpt);

    float psf = 0.0;
    vec3 col = vColor;
    if (vMorph > 4.5) {
      float sLin = (vDesiredPt * inversesqrt(112.0)) * 0.67419986;
      float linCore = wrErfBox2D(pPx, max(sLin, 0.34)) * (6.2831853 * sLin * sLin);
      float sHalo = (vDesiredPt * 0.175) * 0.67419986;
      float linHalo = wrErfBox2D(pPx, max(sHalo, 0.72)) * (6.2831853 * sHalo * sHalo) * 0.148;
      float core = pow(max(linCore, 0.0), 0.454545);
      float sp = (exp(-abs(pOpt.y) * 26.0) * exp(-abs(pOpt.x) * 7.5) + exp(-abs(pOpt.x) * 26.0) * exp(-abs(pOpt.y) * 7.5)) * 0.26 * optGain;
      psf = pow(max((linCore + linHalo) * edgeFade, 0.0), 0.454545) + sp * edgeFade;
      col = mix(vColor, vec3(0.95, 0.99, 1.0), core * 0.7);
    } else if (vMorph > 1.5 && vMorph < 3.5) {
      float r = sqrt(r2);
      float sLin = (vDesiredPt * inversesqrt(72.0)) * 0.67419986;
      float linCore = wrErfBox2D(pPx, max(sLin, 0.36)) * (6.2831853 * sLin * sLin) * 0.24;
      float linHalo = pow(max(exp(-r * 6.4) * 1.1 * optGain, 0.0), 2.2);
      psf = pow(max((linCore + linHalo) * edgeFade, 0.0), 0.454545);
      col = mix(vColor, vec3(1.0, 0.96, 0.86), exp(-r2 * 32.0) * 0.55);
    } else {
      vec2 ep = vec2(pOpt.x, pOpt.y * 1.36);
      float er2 = dot(ep, ep);
      float sLin = (vDesiredPt * inversesqrt(84.0)) * 0.67419986;
      float linCore = wrErfBox2D(pPx, max(sLin, 0.36)) * (6.2831853 * sLin * sLin) * 0.83;
      float linDisk = pow(max(exp(-er2 * 11.5) * 0.56 * optGain, 0.0), 2.2);
      float core = pow(max(linCore, 0.0), 0.454545);
      psf = pow(max((linCore + linDisk) * edgeFade, 0.0), 0.454545);
      col = mix(vColor, vec3(1.0, 0.94, 0.82), core * 0.5);
    }

    float a = clamp(psf * vAlpha, 0.0, 1.0);
    if (a < 0.004) discard;
    gl_FragColor = vec4(col * psf * vAlpha, a);
  }
`,nu=class{name=`proceduralUniverseGalaxies`;group;tierMaterials;tierCaches=[new Map,new Map];frameCounter=0;lastCamDistMly=0;lastLocalEnv=`Local Group`;lastGalaxiesVisible=0;tempInvQuat=new h;tempCamLocalMpc=new T;pickMat=new I;constructor(e){this.group=new g,this.group.name=`ProceduralUniverseGalaxiesGroup`,this.group.visible=!1,e.add(this.group);let t=typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1,n=e=>new R({uniforms:{uPixelRatio:{value:t},uOpacity:{value:.78},uFadeStartRender:{value:e.fadeStartMpc*Sl},uFadeEndRender:{value:e.fadeEndMpc*Sl}},vertexShader:eu,fragmentShader:tu,transparent:!0,depthWrite:!1,blending:2});this.tierMaterials=[n(El[0]),n(El[1])]}clearAllSectors(){for(let e of this.tierCaches){for(let t of e.values())this.group.remove(t.points),t.points.geometry.dispose();e.clear()}this.group.visible=!1,this.lastGalaxiesVisible=0}update(e){this.frameCounter++;let t=U.showExtragalactic&&U.enableProceduralGalaxies!==!1,n=e.virtualCamPos;if(!t){(this.group.visible||this.tierCaches[0].size>0||this.tierCaches[1].size>0)&&this.clearAllSectors();return}if(!n)return;let r=n.length()/bl/1e6;if(this.lastCamDistMly=r,r<Tl){this.group.visible&&(this.group.visible=!1,this.lastGalaxiesVisible=0,this.lastLocalEnv=`Local Group`);return}let i=n.x/xl,a=n.y/xl,o=n.z/xl,s=e.universeRotation;s?(this.group.rotation.copy(s),this.tempInvQuat.setFromEuler(s).invert(),this.tempCamLocalMpc.set(i,a,o).applyQuaternion(this.tempInvQuat)):(this.group.rotation.set(0,0,0),this.tempCamLocalMpc.set(i,a,o));let c=this.tempCamLocalMpc.x,l=this.tempCamLocalMpc.y,u=this.tempCamLocalMpc.z;if(Math.hypot(c,l,u)>13200*1.15){this.group.visible=!1;return}this.group.visible=!0;let d=Math.max(0,Math.min(1,(r-Tl)/4.5));this.tierMaterials[0].uniforms.uOpacity.value=.78*d,this.tierMaterials[1].uniforms.uOpacity.value=.72*d;for(let e=0;e<2;e++)for(let t of this.tierCaches[e].values())t.points.visible&&t.points.position.set((t.centerMpcX-c)*Sl,(t.centerMpcY-l)*Sl,(t.centerMpcZ-u)*Sl);if(this.frameCounter%5==0){let e=_l(c,l,u);this.lastLocalEnv=e.envLabel;let t=2,n=0;for(let e of El){let r=this.tierCaches[e.tier],i=this.tierMaterials[e.tier],a=Math.floor(c/e.cellSizeMpc),o=Math.floor(l/e.cellSizeMpc),s=Math.floor(u/e.cellSizeMpc),d=new Set,f=[],p=e.gridRadius;for(let t=-p;t<=p;t++)for(let i=-p;i<=p;i++)for(let m=-p;m<=p;m++){let p=a+t,h=o+i,g=s+m,_=`${e.tier}:${p},${h},${g}`;d.add(_);let v=r.get(_);v?(v.lastUsedFrame=this.frameCounter,v.points.visible=v.count>0,v.points.position.set((v.centerMpcX-c)*Sl,(v.centerMpcY-l)*Sl,(v.centerMpcZ-u)*Sl),n+=v.count):f.push({ix:p,iy:h,iz:g,dist2:t*t+i*i+m*m,key:_})}if(f.length>0&&t>0){f.sort((e,t)=>e.dist2-t.dist2);for(let a=0;a<f.length&&t>0;a++){let o=f[a],s=this.buildSector(e,o.ix,o.iy,o.iz,o.key,i,c,l,u);r.set(o.key,s),n+=s.count,t--}}for(let[e,t]of r.entries())d.has(e)||(t.points.visible=!1);this.evictLru(r,e.maxLruCells)}this.lastGalaxiesVisible=n}}buildSector(e,t,n,r,i,a,o,s,c){let l=(t+.5)*e.cellSizeMpc,u=(n+.5)*e.cellSizeMpc,d=(r+.5)*e.cellSizeMpc,f=e.cellSizeMpc*.5,p=[],m=0,h=f*.5;for(let e of[-h,h])for(let t of[-h,h])for(let n of[-h,h]){let r=_l(l+e,u+t,d+n);p.push({ox:e,oy:t,oz:n,web:r}),m+=r.density}m/=8;let g=m<.015?0:Math.min(e.maxGalaxiesPerCell,Math.round(m*e.baseGalaxiesAtUnitDensity)),_=hl(ml(e.tier,t,n,r)),v=new Float32Array(g*3),b=new Float32Array(g*3),x=new Float32Array(g),S=new Float32Array(g),C=new Float32Array(g),w=e.tier===0&&g>0,T=w?new Float32Array(g*3):void 0,E=w?new Uint8Array(g):void 0,D=w?new Float32Array(g):void 0,O=w?new Float32Array(g):void 0,k=w?new Float32Array(g):void 0,A=w?[]:void 0,j=0,M=g*4;for(let t=0;t<M&&j<g;t++){let t=(_()*2-1)*f,n=(_()*2-1)*f,r=(_()*2-1)*f,i=l+t,a=u+n,o=d+r,s=_l(i,a,o);if(s.density<=.01||_()>Math.min(1,s.density*.55))continue;let c=vl(_,s,Math.hypot(i,a,o),e.brightOnly),[p,m,h]=ll(c.morphCode,c.colorIdx),g=j*3;v[g]=t*Sl,v[g+1]=n*Sl,v[g+2]=r*Sl,b[g]=p,b[g+1]=m,b[g+2]=h,x[j]=c.sizeKpc,S[j]=c.morphCode,C[j]=Math.max(.16,Math.min(1,(-c.absMag-15)/8)),w&&T&&E&&D&&O&&k&&A&&(T[g]=t,T[g+1]=n,T[g+2]=r,E[j]=c.morphCode,D[j]=c.incDeg,O[j]=c.paDeg,k[j]=c.absMag,A.push(c.hubble)),j++}let N=new F;N.setAttribute(`position`,new y(v.subarray(0,j*3),3)),N.setAttribute(`aColor`,new y(b.subarray(0,j*3),3)),N.setAttribute(`aSizeKpc`,new y(x.subarray(0,j),1)),N.setAttribute(`aMorph`,new y(S.subarray(0,j),1)),N.setAttribute(`aLum`,new y(C.subarray(0,j),1));let P=new ce(N,a);return P.name=`ProcUniverseSector_${i}`,P.frustumCulled=!1,P.visible=j>0,P.position.set((l-o)*Sl,(u-s)*Sl,(d-c)*Sl),this.group.add(P),{key:i,tier:e.tier,ix:t,iy:n,iz:r,centerMpcX:l,centerMpcY:u,centerMpcZ:d,relMpcXYZ:T?.subarray(0,j*3),sizeKpc:w?x.subarray(0,j):void 0,morphs:E?.subarray(0,j),incDeg:D?.subarray(0,j),paDeg:O?.subarray(0,j),absMags:k?.subarray(0,j),hubbles:A,points:P,count:j,lastUsedFrame:this.frameCounter}}evictLru(e,t){for(;e.size>t;){let t=null,n=1/0;for(let[r,i]of e.entries())i.lastUsedFrame<n&&(n=i.lastUsedFrame,t=r);if(!t)break;let r=e.get(t);r&&(this.group.remove(r.points),r.points.geometry.dispose()),e.delete(t)}}findNearestProceduralGalaxy(e,t,n,r=1.6){if(!this.group.visible||U.enableProceduralGalaxies===!1)return null;let i=r*r,a=null,o=-1;for(let r of this.tierCaches[0].values()){if(!r.points.visible||!r.relMpcXYZ)continue;let s=r.centerMpcX-e,c=r.centerMpcY-t,l=r.centerMpcZ-n;if(s*s+c*c+l*l>3844)continue;let u=r.relMpcXYZ;for(let s=0;s<r.count;s++){let c=s*3,l=r.centerMpcX+u[c]-e,d=r.centerMpcY+u[c+1]-t,f=r.centerMpcZ+u[c+2]-n,p=l*l+d*d+f*f;p<i&&(i=p,a=r,o=s)}}if(!a||o<0||!a.relMpcXYZ||!a.sizeKpc||!a.morphs||!a.incDeg||!a.paDeg||!a.absMags||!a.hubbles)return null;let s=o*3,c=a.centerMpcX+a.relMpcXYZ[s],l=a.centerMpcY+a.relMpcXYZ[s+1],u=a.centerMpcZ+a.relMpcXYZ[s+2],d=Math.max(.1,Math.hypot(c,l,u)),f=c,p=-u,m=l,h=Math.atan2(p,f)*wl;h<0&&(h+=360);let g=Math.asin(Math.max(-1,Math.min(1,m/d)))*wl,_=a.morphs[o],v=yl(a.tier,a.ix,a.iy,a.iz,o,_),y=a.absMags[o]+5*Math.log10(d*1e5);return{id:v.toLowerCase(),name:v,hubble:a.hubbles[o]||`Sb`,morphCode:_,ra:h,dec:g,distMly:d*Cl,diamKly:a.sizeKpc[o]*Cl,incDeg:a.incDeg[o],paDeg:a.paDeg[o],mag:Number(y.toFixed(1))}}pickGalaxyAtScreen(e,t,n,r=20){if(!this.group.visible||U.enableProceduralGalaxies===!1||typeof window>`u`)return null;this.group.updateMatrixWorld(!1);let i=window.innerWidth*.5,a=window.innerHeight*.5,o=r*r,s=1/0,c=r,l=null,u=-1;for(let r of this.tierCaches[0].values()){if(!r.points.visible||!r.relMpcXYZ)continue;r.points.updateMatrixWorld(!1),this.pickMat.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this.pickMat.multiply(r.points.matrixWorld);let d=this.pickMat.elements,f=d[0],p=d[1],m=d[3],h=d[4],g=d[5],_=d[7],v=d[8],y=d[9],b=d[11],x=d[12],S=d[13],C=d[15],w=r.relMpcXYZ,T=r.count;for(let n=0;n<T;n++){let d=n*3,T=w[d],E=w[d+1],D=w[d+2],O=m*T+_*E+b*D+C;if(O<=.001)continue;let k=1/O,A=(f*T+h*E+v*D+x)*k;if(A<-1.05||A>1.05)continue;let j=(p*T+g*E+y*D+S)*k;if(j<-1.05||j>1.05)continue;let M=(A+1)*i,N=(1-j)*a,P=e-M,F=t-N,ee=P*P+F*F;if(ee>o)continue;let te=Math.sqrt(ee)+Math.log10(1+O*.001)*2;te<s&&(s=te,c=Math.sqrt(ee),l=r,u=n)}}if(!l||u<0||!l.relMpcXYZ||!l.sizeKpc||!l.morphs||!l.incDeg||!l.paDeg||!l.absMags||!l.hubbles)return null;let d=u*3,f=l.centerMpcX+l.relMpcXYZ[d],p=l.centerMpcY+l.relMpcXYZ[d+1],m=l.centerMpcZ+l.relMpcXYZ[d+2],h=Math.max(.1,Math.hypot(f,p,m)),g=f,_=-m,v=p,y=Math.atan2(_,g)*wl;y<0&&(y+=360);let b=Math.asin(Math.max(-1,Math.min(1,v/h)))*wl,x=l.morphs[u],S=yl(l.tier,l.ix,l.iy,l.iz,u,x),C=l.absMags[u]+5*Math.log10(h*1e5);return{record:{id:S.toLowerCase(),name:S,hubble:l.hubbles[u]||`Sb`,morphCode:x,ra:y,dec:b,distMly:h*Cl,diamKly:l.sizeKpc[u]*Cl,incDeg:l.incDeg[u],paDeg:l.paDeg[u],mag:Number(C.toFixed(1))},mpc:[f,p,m],screenDistPx:c}}getTelemetry(){return{enabled:U.enableProceduralGalaxies!==!1,active:this.group.visible,camDistMly:Number(this.lastCamDistMly.toFixed(2)),localEnv:this.lastLocalEnv,sectorsLoaded:this.tierCaches[0].size+this.tierCaches[1].size,galaxiesVisible:this.lastGalaxiesVisible}}dispose(){this.clearAllSectors(),this.tierMaterials[0].dispose(),this.tierMaterials[1].dispose(),this.group.parent?.remove(this.group)}},ru=null;function iu(e){ru=e}function au(){return ru}var ou=1/3.261563777*H,su=H*1e6,cu=1e3,lu=14e4,uu=`
  #include <common>
  #include <logdepthbuf_pars_vertex>

  attribute vec3 aColor;
  attribute float aSizeKpc;
  attribute float aMorph;
  attribute float aLum;

  uniform float uPixelRatio;
  uniform float uOpacity;
  uniform float uDistBoost;

  varying vec3 vColor;
  varying float vMorph;
  varying float vAlpha;
  varying float vDesiredPt;
  varying float vRenderPt;

  void main() {
    vColor = aColor;
    vMorph = aMorph;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>

    float distRender = max(-mvPos.z, 0.5);
    // Physical diameter in render units: 1 kpc = 0.001 Mpc = 1.0 render unit!
    float angularPx = (aSizeKpc * 520.0) / distRender;
    // Luminous galaxies & quasars stay crisply visible across hundreds of Mpc without sub-pixel flicker
    float baseMin = aMorph > 4.5 ? 2.1 : (1.55 + aLum * 0.95);
    float desiredPt = clamp(max(baseMin, angularPx * uDistBoost), 1.3, 18.0) * uPixelRatio;
    float renderPt = max(desiredPt, 5.2);
    vDesiredPt = desiredPt;
    vRenderPt = renderPt;
    gl_PointSize = renderPt;

    // Gentle distance attenuation so nearby Virgo/Laniakea filaments pop cleanly without white-out
    float nearBoost = clamp(180000.0 / (distRender + 35000.0), 0.38, 1.35);
    vAlpha = uOpacity * (0.42 + 0.58 * aLum) * nearBoost;
  }
`,du=`
  #include <logdepthbuf_pars_fragment>

  varying vec3 vColor;
  varying float vMorph;
  varying float vAlpha;
  varying float vDesiredPt;
  varying float vRenderPt;

  ${sl}

  void main() {
    #include <logdepthbuf_fragment>
    vec2 p = gl_PointCoord - vec2(0.5);
    float r2Quad = dot(p, p);
    if (r2Quad > 0.25) discard;

    float edgeFade = 1.0 - smoothstep(0.16, 0.25, r2Quad);
    vec2 pPx = p * vRenderPt;
    float optPt = max(vDesiredPt, 5.2);
    float optGain = pow(clamp(vDesiredPt / optPt, 0.01, 1.0), 1.55);
    vec2 pOpt = pPx / optPt;
    float r2 = dot(pOpt, pOpt);

    float psf = 0.0;
    vec3 col = vColor;

    if (vMorph > 4.5) {
      // Quasar (AGN): analytical erf sub-pixel nucleus + soft halo + delicate 4-ray diffraction glint
      float sLin = (vDesiredPt * inversesqrt(116.0)) * 0.67419986;
      float linCore = wrErfBox2D(pPx, max(sLin, 0.34)) * (6.2831853 * sLin * sLin);
      float sHalo = (vDesiredPt * 0.175) * 0.67419986;
      float linHalo = wrErfBox2D(pPx, max(sHalo, 0.72)) * (6.2831853 * sHalo * sHalo) * 0.173;
      float core = pow(max(linCore, 0.0), 0.454545);
      float sp = (exp(-abs(pOpt.y) * 26.0) * exp(-abs(pOpt.x) * 7.5) + exp(-abs(pOpt.x) * 26.0) * exp(-abs(pOpt.y) * 7.5)) * 0.28 * optGain;
      psf = pow(max((linCore + linHalo) * edgeFade, 0.0), 0.454545) + sp * edgeFade;
      col = mix(vColor, vec3(0.95, 0.99, 1.0), core * 0.7);
    } else if (vMorph > 1.5 && vMorph < 3.5) {
      // Elliptical / Lenticular: warm golden de Vaucouleurs core + smooth halo
      float r = sqrt(r2);
      float sLin = (vDesiredPt * inversesqrt(76.0)) * 0.67419986;
      float linCore = wrErfBox2D(pPx, max(sLin, 0.36)) * (6.2831853 * sLin * sLin) * 0.27;
      float linHalo = pow(max(exp(-r * 6.5) * 1.15 * optGain, 0.0), 2.2);
      psf = pow(max((linCore + linHalo) * edgeFade, 0.0), 0.454545);
      col = mix(vColor, vec3(1.0, 0.96, 0.86), exp(-r2 * 34.0) * 0.55);
    } else {
      // Spiral / Barred Spiral / Irregular: bright galactic nucleus + soft extended star-forming disk
      vec2 ep = vec2(pOpt.x * 1.0, pOpt.y * 1.38);
      float er2 = dot(ep, ep);
      float sLin = (vDesiredPt * inversesqrt(88.0)) * 0.67419986;
      float linCore = wrErfBox2D(pPx, max(sLin, 0.36)) * (6.2831853 * sLin * sLin) * 0.89;
      float linDisk = pow(max(exp(-er2 * 11.5) * 0.58 * optGain, 0.0), 2.2);
      float core = pow(max(linCore, 0.0), 0.454545);
      psf = pow(max((linCore + linDisk) * edgeFade, 0.0), 0.454545);
      col = mix(vColor, vec3(1.0, 0.94, 0.82), core * 0.52);
    }

    float a = clamp(psf * vAlpha, 0.0, 1.0);
    if (a < 0.004) discard;
    gl_FragColor = vec4(col * psf * vAlpha, a);
  }
`,fu=null,pu=180/Math.PI,mu=3.261563777;function hu(e){return e>=5?{morph:q.Quasar,hubble:`QSO`}:e===4?{morph:q.Irregular,hubble:`Irr`}:e===3?{morph:q.Lenticular,hubble:`S0`}:e===2?{morph:q.Elliptical,hubble:`E`}:e===1?{morph:q.BarredSpiral,hubble:`SBb`}:{morph:q.Spiral,hubble:`Sb`}}var gu=class{name=`realGalaxyCatalog`;group;material;quasarMaterial;manifest=null;manifestPromise=null;manifestFailedUntil=0;loadedChunks=new Map;loadingIds=new Set;failedUntil=new Map;frameCounter=0;lastCamDistMly=0;lastGalaxiesVisible=0;lastQuasarsVisible=0;tempInvQuat=new h;tempCamLocalMpc=new T;pickMat=new I;constructor(e){fu=this,this.group=new g,this.group.name=`RealGalaxySurveysGroup`,this.group.visible=!1,e.add(this.group);let t=typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1;this.material=new R({uniforms:{uPixelRatio:{value:t},uOpacity:{value:.88},uDistBoost:{value:1}},vertexShader:uu,fragmentShader:du,transparent:!0,depthWrite:!1,blending:2}),this.quasarMaterial=new R({uniforms:{uPixelRatio:{value:t},uOpacity:{value:.92},uDistBoost:{value:1}},vertexShader:uu,fragmentShader:du,transparent:!0,depthWrite:!1,blending:2})}ensureManifestLoaded(){this.manifest||this.manifestPromise||performance.now()<this.manifestFailedUntil||(this.manifestPromise=fetch(pr()).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);return e.json()}).then(e=>{this.manifest=e,W.log(`[RealGalaxies] Loaded galaxies_manifest.json (${e.chunks.length} surveys, ${e.totalGalaxies.toLocaleString()} real galaxies & quasars)`)}).catch(e=>{this.manifestFailedUntil=performance.now()+2e4,W.warn(`[RealGalaxies] galaxies_manifest.json unavailable:`,e)}).finally(()=>{this.manifestPromise=null}))}fetchChunk(e){this.loadedChunks.has(e.id)||this.loadingIds.has(e.id)||(this.failedUntil.get(e.id)??0)>performance.now()||(this.loadingIds.add(e.id),fetch(mr(e.file)).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);return e.arrayBuffer()}).then(t=>{let n=cl(t),r=n.count,i=new Float32Array(r*3),a=new Float32Array(r),o=new Float32Array(r);for(let e=0;e<r;e++){let t=e*3,r=n.morphs[e],[s,c,l]=ll(r,n.colorIdx[e]);i[t]=s,i[t+1]=c,i[t+2]=l,a[e]=r,o[e]=Math.max(.15,Math.min(1,(-n.absMags[e]-15)/8))}let s=new F;s.setAttribute(`position`,new y(n.posMpc,3)),s.setAttribute(`aColor`,new y(i,3)),s.setAttribute(`aSizeKpc`,new y(n.sizeKpc,1)),s.setAttribute(`aMorph`,new y(a,1)),s.setAttribute(`aLum`,new y(o,1));let c=!!(e.isQuasar||n.flags&1),l=new ce(s,c?this.quasarMaterial:this.material);l.name=`RealGalaxyChunk_${e.id}`,l.frustumCulled=!1,this.group.add(l),this.loadedChunks.set(e.id,{meta:e,points:l,count:r}),W.log(`[RealGalaxies] Streamed ${e.name}: ${r.toLocaleString()} objects`)}).catch(t=>{this.failedUntil.set(e.id,performance.now()+2e4),W.warn(`[RealGalaxies] Failed to stream ${e.id}:`,t)}).finally(()=>{this.loadingIds.delete(e.id)}))}update(e){this.frameCounter++;let t=U.showExtragalactic&&U.showRealGalaxies!==!1,n=e.virtualCamPos;if(!t||!n){this.group.visible&&(this.group.visible=!1,this.lastGalaxiesVisible=0,this.lastQuasarsVisible=0);return}let r=n.length()/ou;if(this.lastCamDistMly=r/1e6,r<lu){this.group.visible&&(this.group.visible=!1,this.lastGalaxiesVisible=0,this.lastQuasarsVisible=0);return}this.group.visible=!0;let i=n.x/su,a=n.y/su,o=n.z/su,s=e.universeRotation;s?(this.group.rotation.copy(s),this.tempInvQuat.setFromEuler(s).invert(),this.tempCamLocalMpc.set(i,a,o).applyQuaternion(this.tempInvQuat),this.group.position.copy(this.tempCamLocalMpc).applyEuler(s).multiplyScalar(-1e3)):(this.group.rotation.set(0,0,0),this.group.position.set(-i*cu,-a*cu,-o*cu)),this.group.scale.setScalar(cu);let c=Math.max(0,Math.min(1,(r-lu)/36e4));if(this.material.uniforms.uOpacity.value=.88*c,this.quasarMaterial.uniforms.uOpacity.value=.92*c,this.frameCounter%15==0){this.ensureManifestLoaded();let e=U.showGaiaQuasars!==!1,t=0,n=0;if(this.manifest)for(let r of this.manifest.chunks){let i=!!r.isQuasar,a=(!i||e)&&this.lastCamDistMly>=r.minCamMly,o=this.loadedChunks.get(r.id);o?(o.points.visible=a,a&&(i?n+=o.count:t+=o.count)):a&&this.fetchChunk(r)}this.lastGalaxiesVisible=t,this.lastQuasarsVisible=n}}getTelemetry(){return{enabled:U.showRealGalaxies!==!1,quasarsEnabled:U.showGaiaQuasars!==!1,active:this.group.visible,manifestLoaded:this.manifest!==null,chunksLoaded:this.loadedChunks.size,loadingCount:this.loadingIds.size,galaxiesVisible:this.lastGalaxiesVisible,quasarsVisible:this.lastQuasarsVisible,camDistMly:Number(this.lastCamDistMly.toFixed(2))}}pickGalaxyAtScreen(e,t,n,r=20){if(!this.group.visible||this.loadedChunks.size===0||typeof window>`u`)return null;this.group.updateMatrixWorld(!1),this.pickMat.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this.pickMat.multiply(this.group.matrixWorld);let i=this.pickMat.elements,a=i[0],o=i[1],s=i[3],c=i[4],l=i[5],u=i[7],d=i[8],f=i[9],p=i[11],m=i[12],h=i[13],g=i[15],_=window.innerWidth*.5,v=window.innerHeight*.5,y=r*r,b=1/0,x=r,S=null,C=-1;for(let n of this.loadedChunks.values()){if(!n.points.visible)continue;let r=n.points.geometry.getAttribute(`position`),i=n.points.geometry.getAttribute(`aLum`);if(!r)continue;let w=r.array,T=i?.array,E=n.count;for(let r=0;r<E;r++){let i=r*3,E=w[i],D=w[i+1],O=w[i+2],k=s*E+u*D+p*O+g;if(k<=.001)continue;let A=1/k,j=(a*E+c*D+d*O+m)*A;if(j<-1.05||j>1.05)continue;let M=(o*E+l*D+f*O+h)*A;if(M<-1.05||M>1.05)continue;let N=(j+1)*_,P=(1-M)*v,F=e-N,ee=t-P,te=F*F+ee*ee;if(te>y)continue;let ne=T?T[r]:.5,re=Math.log10(1+k*5e-4)*2.2,I=Math.sqrt(te)+re-ne*2.4;I<b&&(b=I,x=Math.sqrt(te),S=n,C=r)}}if(!S||C<0)return null;let w=S.points.geometry.getAttribute(`position`).array,T=S.points.geometry.getAttribute(`aSizeKpc`),E=S.points.geometry.getAttribute(`aMorph`),D=S.points.geometry.getAttribute(`aLum`),O=C*3,k=w[O],A=w[O+1],j=w[O+2],M=Math.max(.1,Math.hypot(k,A,j)),N=M*mu,P=k,F=-j,ee=A,te=Math.atan2(F,P)*pu;te<0&&(te+=360);let ne=Math.asin(Math.max(-1,Math.min(1,ee/M)))*pu,{morph:re,hubble:I}=hu(E?Math.round(E.array[C]):0),L=T?T.array[C]:22,ie=D?D.array[C]:.6,ae=`${S.meta.isQuasar?`Gaia QSO`:S.meta.id.startsWith(`cf4`)?`CF4`:S.meta.id.startsWith(`glade`)?`GLADE+`:`SDSS`} #${C+1}`,oe=Math.max(12,Math.min(420,L*3.261563777)),se=Math.max(8,22-ie*8),ce=22+C*53%62,le=C*97%180;return{record:{id:`${S.meta.id}:${C}`,name:ae,ra:te,dec:ne,distMly:N,morphCode:re,hubble:I,diamKly:oe,mag:se,incDeg:ce,paDeg:le},mpc:[k,A,j],surveyName:S.meta.name,screenDistPx:x}}dispose(){fu===this&&(fu=null);for(let e of this.loadedChunks.values())this.group.remove(e.points),e.points.geometry.dispose();this.loadedChunks.clear(),this.material.dispose(),this.quasarMaterial.dispose(),this.group.parent?.remove(this.group)}},_u=H*.30660139380129003,vu=Math.PI/180,yu=[{id:`sgr_a`,catalogAliases:[`SGR A*`,`SGRA`,`GALACTIC CENTER`],name:`Sagittarius A* (Galactic Center)`,kind:`blackhole`,raDeg:266.4168,decDeg:-29.0078,distLy:26670,diameterLy:.12,primaryColor:0xffb347,secondaryColor:0xff5a1f,coreColor:0xfff5d6,summary:`4.3-million-solar-mass supermassive black hole at the center of the Milky Way, orbited by relativistic S-stars.`},{id:`m42`,catalogAliases:[`M42`,`NGC 1976`],name:`M42 — Orion Nebula`,kind:`emission_nebula`,raDeg:83.8221,decDeg:-5.3911,distLy:1344,diameterLy:24,textureFile:`m42.webp`,primaryColor:0xff6da8,secondaryColor:6477567,coreColor:0xe6f8ff,summary:`Closest massive star-forming H II region (1,344 ly), illuminated from within by the Trapezium OB star cluster.`},{id:`m1`,catalogAliases:[`M1`,`NGC 1952`],name:`M1 — Crab Nebula`,kind:`supernova`,raDeg:83.6331,decDeg:22.0145,distLy:6500,diameterLy:11,textureFile:`m1.webp`,primaryColor:0xff7048,secondaryColor:6863103,coreColor:0xdaf2ff,summary:`Expanding remnant of the 1054 AD supernova, powered at its core by a 30 Hz spinning neutron star pulsar.`},{id:`m16`,catalogAliases:[`M16`,`NGC 6611`],name:`M16 — Eagle Nebula (Pillars of Creation)`,kind:`emission_nebula`,raDeg:274.7,decDeg:-13.8067,distLy:5700,diameterLy:28,textureFile:`m16.webp`,primaryColor:0xe89b52,secondaryColor:5031124,coreColor:0xfff0cc,summary:`Towering interstellar gas and dust pillars sculpted by intense UV radiation from the young NGC 6611 star cluster.`},{id:`m57`,catalogAliases:[`M57`,`NGC 6720`],name:`M57 — Ring Nebula`,kind:`planetary_ring`,raDeg:283.3962,decDeg:33.0292,distLy:2567,diameterLy:2.6,textureFile:`m57.webp`,primaryColor:4124882,secondaryColor:0xff5a4a,coreColor:0xc2f5ff,summary:`Iconic toroidal planetary nebula expelled by a dying sun-like star, revealing a blazing hot central white dwarf.`},{id:`ngc7293`,catalogAliases:[`NGC 7293`,`C63`,`HELIX`],name:`NGC 7293 — Helix Nebula`,kind:`planetary_helix`,raDeg:337.4106,decDeg:-20.8372,distLy:655,diameterLy:5.7,textureFile:`ngc7293.webp`,primaryColor:4774143,secondaryColor:0xff5e42,coreColor:0xd8f8ff,summary:`One of the closest bright planetary nebulae ("Eye of God", 655 ly), structured as a glowing double-ringed helix.`},{id:`m27`,catalogAliases:[`M27`,`NGC 6853`],name:`M27 — Dumbbell Nebula`,kind:`planetary_dumbbell`,raDeg:299.9015,decDeg:22.7212,distLy:1360,diameterLy:4.5,textureFile:`m27.webp`,primaryColor:4384980,secondaryColor:0xff5578,coreColor:0xcdf7ff,summary:`First planetary nebula ever discovered (1764), forming a luminous bipolar hourglass shell around a massive white dwarf.`},{id:`m45`,catalogAliases:[`M45`,`PLEIADES`],name:`M45 — Pleiades (Seven Sisters)`,kind:`open_cluster`,raDeg:56.75,decDeg:24.1167,distLy:444,diameterLy:18,textureFile:`m45.webp`,primaryColor:8307967,secondaryColor:3901183,coreColor:0xeaf6ff,summary:`Brilliant nearby open cluster of hot blue B-type stars passing through a wispy interstellar reflection dust cloud.`},{id:`m8`,catalogAliases:[`M8`,`NGC 6523`],name:`M8 — Lagoon Nebula`,kind:`emission_nebula`,raDeg:270.9042,decDeg:-24.3867,distLy:4100,diameterLy:45,textureFile:`m8.webp`,primaryColor:0xff6498,secondaryColor:0xffb268,coreColor:0xffeef4,summary:`Giant interstellar emission cloud in Sagittarius hosting the Hourglass core and the young open cluster NGC 6530.`},{id:`ngc3372`,catalogAliases:[`NGC 3372`,`CARINA`],name:`NGC 3372 — Carina Nebula`,kind:`emission_nebula`,raDeg:161.265,decDeg:-59.868,distLy:8500,diameterLy:110,textureFile:`ngc3372.webp`,primaryColor:0xff8c52,secondaryColor:5686015,coreColor:0xfff2cc,summary:`Colossal southern star-forming complex home to the volatile hypergiant Eta Carinae and the Keyhole Nebula.`},{id:`m13`,catalogAliases:[`M13`,`NGC 6205`],name:`M13 — Great Hercules Cluster`,kind:`globular_cluster`,raDeg:250.4235,decDeg:36.4613,distLy:25100,diameterLy:145,primaryColor:0xffe2a8,secondaryColor:9356543,coreColor:0xfff8e2,summary:`Ancient spherical halo cluster of ~300,000 tightly bound stars (11.6 billion years old) in Hercules.`},{id:`omega_cen`,catalogAliases:[`NGC 5139`,`OMEGA CENTAURI`,`Ω CENTAURI`],name:`ω Centauri (NGC 5139)`,kind:`globular_cluster`,raDeg:201.697,decDeg:-47.4795,distLy:17e3,diameterLy:172,primaryColor:0xffe6b2,secondaryColor:0x99ccff,coreColor:0xfffaf0,summary:`Largest globular cluster in the Milky Way (~10 million stars), likely the stripped core of an absorbed dwarf galaxy.`},{id:`double_cluster`,catalogAliases:[`NGC 869`,`NGC 884`,`C14`],name:`Double Cluster (h & χ Persei)`,kind:`double_cluster`,raDeg:34.74,decDeg:57.13,distLy:7500,diameterLy:70,primaryColor:0x9ad0ff,secondaryColor:0xff8850,coreColor:0xf0f8ff,summary:`Twin dazzling open clusters of young blue-white and contrasting red supergiant stars in the Perseus Arm.`},{id:`cygnus_x1`,catalogAliases:[`CYGNUS X-1`,`CYG X-1`,`HDE 226868`],name:`Cygnus X-1 (Black Hole Binary)`,kind:`blackhole`,raDeg:299.5903,decDeg:35.2016,distLy:7200,diameterLy:.04,primaryColor:7259903,secondaryColor:0xff7a28,coreColor:0xe6f8ff,summary:`Famous 21-solar-mass stellar black hole siphoning superheated stellar wind from the blue supergiant HDE 226868.`},{id:`gaia_bh1`,catalogAliases:[`GAIA BH1`,`BH1`],name:`Gaia BH1 (Nearest Black Hole)`,kind:`blackhole`,raDeg:262.1712,decDeg:-.5811,distLy:1560,diameterLy:.03,primaryColor:0xffc66e,secondaryColor:0xff6228,coreColor:0xfff4d4,summary:`Closest known black hole to Earth (1,560 ly in Ophiuchus): a dormant ~9.6 M☉ black hole orbited by a Sun-like G-type star.`},{id:`gaia_bh3`,catalogAliases:[`GAIA BH3`,`BH3`],name:`Gaia BH3 (33 M☉ Black Hole)`,kind:`blackhole`,raDeg:294.8278,decDeg:14.9309,distLy:1926,diameterLy:.035,primaryColor:0xffaa44,secondaryColor:0xff4c18,coreColor:0xffe8c2,summary:`Most massive known stellar-origin black hole in the Milky Way (33 M☉), discovered in 2024 in Aquila.`},{id:`v404_cyg`,catalogAliases:[`V404 CYGNI`,`V404 CYG`],name:`V404 Cygni (Microquasar)`,kind:`blackhole`,raDeg:306.0159,decDeg:33.8672,distLy:7800,diameterLy:.04,primaryColor:7656703,secondaryColor:0xff6633,coreColor:0xffffff,summary:`Volatile 9-solar-mass black hole microquasar famous for violent relativistic plasma jets and X-ray outbursts.`},{id:`crab_pulsar`,catalogAliases:[`CRAB PULSAR`,`PSR B0531+21`,`PSR J0534+2200`],name:`Crab Pulsar (PSR B0531+21)`,kind:`pulsar`,raDeg:83.6331,decDeg:22.0145,distLy:6498.5,diameterLy:.025,primaryColor:7137535,secondaryColor:5013247,coreColor:0xffffff,summary:`20 km city-sized neutron star spinning 30.2 times per second at the heart of the Crab Nebula, sweeping twin lighthouse beams.`},{id:`vela_pulsar`,catalogAliases:[`VELA PULSAR`,`PSR B0833-45`,`PSR J0835-4510`],name:`Vela Pulsar (PSR B0833-45)`,kind:`pulsar`,raDeg:128.836,decDeg:-45.1764,distLy:936,diameterLy:.022,primaryColor:5697791,secondaryColor:7040767,coreColor:0xeaffff,summary:`One of the closest and brightest radio/gamma-ray pulsars (936 ly), rotating 11 times per second with curved X-ray jets.`},{id:`sgr_1806_20`,catalogAliases:[`SGR 1806-20`,`MAGNETAR`],name:`SGR 1806-20 (Magnetar)`,kind:`pulsar`,raDeg:272.1638,decDeg:-20.4111,distLy:28e3,diameterLy:.028,primaryColor:0xff5ce6,secondaryColor:9064447,coreColor:0xffe8ff,summary:`Extreme magnetar boasting a 10¹⁵ Gauss magnetic field—source of the brightest extra-solar gamma-ray flare ever recorded (2004).`},{id:`alpha_centauri`,catalogAliases:[`ALPHA CENTAURI`,`RIGIL KENTAURUS`,`PROXIMA`,`ALPHA CEN`],name:`Alpha Centauri A/B + Proxima`,kind:`binary_system`,raDeg:219.9021,decDeg:-60.834,distLy:4.37,diameterLy:.012,primaryColor:0xfff0b8,secondaryColor:0xffad66,coreColor:0xff5a3c,summary:`Closest star system to our Sun (4.37 ly): golden Sun-like Alpha Centauri A and orange K1V companion B orbiting every 79.9 years, accompanied by red dwarf Proxima Centauri.`},{id:`sirius_ab`,catalogAliases:[`SIRIUS A/B`,`SIRIUS B`,`SIRIUS BINARY`],name:`Sirius A + Sirius B (White Dwarf)`,kind:`binary_system`,raDeg:101.2872,decDeg:-16.7161,distLy:8.6,diameterLy:.01,primaryColor:0xd4ebff,secondaryColor:0x99d6ff,coreColor:0xffffff,summary:`Brightest star in Earth’s night sky (Sirius A, 25× solar luminosity) locked in a 50-year orbit with Earth-sized white dwarf Sirius B.`},{id:`eta_carinae`,catalogAliases:[`ETA CARINAE`,`HOMUNCULUS`],name:`Eta Carinae (Homunculus Nebula)`,kind:`homunculus`,raDeg:161.265,decDeg:-59.6844,distLy:7500,diameterLy:.72,textureFile:`eta_carinae.webp`,primaryColor:0xffa652,secondaryColor:0xff5838,coreColor:0xe0f6ff,summary:`Hypermassive 100+ M☉ luminous blue variable binary shrouded in the twin dusty bipolar lobes of the 1843 Great Eruption.`},{id:`wr_104`,catalogAliases:[`WR 104`,`PINWHEEL NEBULA`],name:`WR 104 (Wolf-Rayet Pinwheel)`,kind:`pinwheel_wr`,raDeg:270.525,decDeg:-23.628,distLy:8400,diameterLy:.08,primaryColor:0xffb84d,secondaryColor:0xff4c24,coreColor:0xfff4d4,summary:`Colliding-wind Wolf-Rayet + OB star binary spinning out a glowing Archimedean carbon-dust spiral 200 AU across every 220 days.`},{id:`stephenson_2_18`,catalogAliases:[`STEPHENSON 2-18`,`ST2-18`],name:`Stephenson 2-18 (Red Hypergiant)`,kind:`hypergiant`,raDeg:279.8458,decDeg:-6.0389,distLy:19e3,diameterLy:.008,primaryColor:0xff461c,secondaryColor:0xff9b38,coreColor:0xffe49c,summary:`One of the largest known stars in the universe (~2,150 solar radii—large enough to swallow Saturn’s orbit!).`},{id:`uy_scuti`,catalogAliases:[`UY SCUTI`,`UY SCT`],name:`UY Scuti (Red Supergiant)`,kind:`hypergiant`,raDeg:276.9036,decDeg:-12.4648,distLy:5200,diameterLy:.006,primaryColor:0xff5022,secondaryColor:0xffa846,coreColor:0xffecc0,summary:`Pulsating red supergiant in Scutum (~750–1,700 R☉) shedding a vast dusty circumstellar envelope.`},{id:`horsehead`,catalogAliases:[`B33`,`BARNARD 33`,`IC 434`,`HORSEHEAD`],name:`Barnard 33 — Horsehead Nebula`,kind:`emission_nebula`,raDeg:85.2458,decDeg:-2.4583,distLy:1375,diameterLy:3.5,textureFile:`horsehead.webp`,primaryColor:0xff3c58,secondaryColor:6035496,coreColor:0xff9eb0,summary:`Iconic dark molecular dust pillar silhouetted against the glowing crimson H-alpha wall of IC 434 in Orion.`},{id:`rosette`,catalogAliases:[`NGC 2237`,`NGC 2244`,`C49`,`ROSETTE`],name:`NGC 2237 — Rosette Nebula`,kind:`planetary_ring`,raDeg:98,decDeg:4.95,distLy:5200,diameterLy:130,textureFile:`rosette.webp`,primaryColor:0xff547c,secondaryColor:0xff9258,coreColor:0xb8e6ff,summary:`Vast rose-shaped H II emission wreath in Monoceros hollowed out at its center by radiation from the young NGC 2244 cluster.`},{id:`veil`,catalogAliases:[`NGC 6992`,`NGC 6960`,`C33`,`VEIL`,`CYGNUS LOOP`],name:`NGC 6992 — Veil Nebula (Cygnus Loop)`,kind:`supernova`,raDeg:313.15,decDeg:31.72,distLy:2400,diameterLy:110,textureFile:`veil.webp`,primaryColor:4514559,secondaryColor:0xff4a6e,coreColor:0xe2f8ff,summary:`Delicate glowing filaments of ionized oxygen and hydrogen expanding from a massive supernova explosion ~10,000–20,000 years ago.`},{id:`cats_eye`,catalogAliases:[`NGC 6543`,`C6`,`CATS EYE`],name:`NGC 6543 — Cat's Eye Nebula`,kind:`planetary_helix`,raDeg:269.6392,decDeg:66.6332,distLy:3300,diameterLy:3,textureFile:`cats_eye.webp`,primaryColor:3732184,secondaryColor:0xff5a8a,coreColor:0xe6ffff,summary:`One of the most structurally intricate planetary nebulae known, displaying concentric gas shells, knots, and high-speed jets.`},{id:`tarantula`,catalogAliases:[`NGC 2070`,`30 DORADUS`,`TARANTULA`,`C103`],name:`30 Doradus — Tarantula Nebula (LMC)`,kind:`emission_nebula`,raDeg:84.6766,decDeg:-69.1009,distLy:16e4,diameterLy:900,textureFile:`tarantula.webp`,primaryColor:0xff6296,secondaryColor:5953791,coreColor:0xfff4ff,summary:`Most energetic starburst complex in the entire Local Group (in the Large Magellanic Cloud), powered by monster star cluster R136.`},{id:`ngc2024`,catalogAliases:[`NGC 2024`,`FLAME NEBULA`,`SH2-277`],name:`NGC 2024 — Flame Nebula`,kind:`emission_nebula`,raDeg:85.425,decDeg:-1.85,distLy:1350,diameterLy:12,textureFile:`ngc2024.webp`,primaryColor:0xff9b48,secondaryColor:6993151,coreColor:0xfff0d4,summary:`Fiery emission nebula glowing right beside Alnitak in Orion’s Belt, bisected by a dramatic dark lane of cosmic dust.`},{id:`ngc1977`,catalogAliases:[`NGC 1977`,`RUNNING MAN`,`SH2-279`],name:`NGC 1977 — Running Man Nebula`,kind:`emission_nebula`,raDeg:83.8167,decDeg:-4.8667,distLy:1500,diameterLy:18,textureFile:`ngc1977.webp`,primaryColor:8435967,secondaryColor:0xc270ff,coreColor:0xeaf4ff,summary:`Luminous blue-violet reflection nebula perched directly north of the Great Orion Nebula (M42), sculpted by hot young stars.`},{id:`m20`,catalogAliases:[`M20`,`NGC 6514`,`TRIFID`],name:`M20 — Trifid Nebula`,kind:`emission_nebula`,raDeg:270.675,decDeg:-22.9717,distLy:4100,diameterLy:42,textureFile:`m20.webp`,primaryColor:0xff6296,secondaryColor:5421311,coreColor:0xfff0f6,summary:`Tri-lobed star-forming region in Sagittarius combining a pink H II emission nebula, a blue reflection cloud, and dark dust lanes.`},{id:`m17`,catalogAliases:[`M17`,`NGC 6618`,`OMEGA NEBULA`,`SWAN NEBULA`],name:`M17 — Omega Nebula (Swan Nebula)`,kind:`emission_nebula`,raDeg:275.1958,decDeg:-16.1767,distLy:5500,diameterLy:40,textureFile:`m17.webp`,primaryColor:0xffa65c,secondaryColor:0xff6082,coreColor:0xfff5e0,summary:`One of the brightest and most massive star-forming H II regions in the Milky Way, harboring over 800 newly born stars.`},{id:`ngc7000`,catalogAliases:[`NGC 7000`,`C20`,`NORTH AMERICA NEBULA`],name:`NGC 7000 — North America Nebula`,kind:`emission_nebula`,raDeg:314.75,decDeg:44.3333,distLy:2590,diameterLy:140,textureFile:`ngc7000.webp`,primaryColor:0xff3b58,secondaryColor:0xff8064,coreColor:0xffd4dc,summary:`Vast crimson emission nebula near Deneb in Cygnus whose dark dust gulf strikingly traces the outline of North America.`},{id:`ngc1499`,catalogAliases:[`NGC 1499`,`SH2-220`,`CALIFORNIA NEBULA`],name:`NGC 1499 — California Nebula`,kind:`emission_nebula`,raDeg:60.8083,decDeg:36.425,distLy:1e3,diameterLy:100,textureFile:`ngc1499.webp`,primaryColor:0xff7038,secondaryColor:4106495,coreColor:0xffe4c4,summary:`Sweeping 100-light-year ribbon of glowing hydrogen in Perseus energized by the runaway blue supergiant Menkib (ξ Persei).`},{id:`ic1805`,catalogAliases:[`IC 1805`,`SH2-190`,`HEART NEBULA`],name:`IC 1805 — Heart Nebula`,kind:`emission_nebula`,raDeg:38.175,decDeg:61.45,distLy:7500,diameterLy:200,textureFile:`ic1805.webp`,primaryColor:0xff5a3c,secondaryColor:5023999,coreColor:0xffe0c8,summary:`Colossal heart-shaped cloud of glowing plasma and dark cosmic dust in Cassiopeia sculpted by the young Melotte 15 star cluster.`},{id:`ngc7635`,catalogAliases:[`NGC 7635`,`C11`,`BUBBLE NEBULA`],name:`NGC 7635 — Bubble Nebula`,kind:`emission_nebula`,raDeg:350.1958,decDeg:61.2017,distLy:7100,diameterLy:7,textureFile:`ngc7635.webp`,primaryColor:5424383,secondaryColor:0xffa852,coreColor:0xe6f8ff,summary:`Luminous 7-light-year spherical shell blown into interstellar gas by the ferocious stellar wind of a 45-solar-mass O-type star.`},{id:`ngc6302`,catalogAliases:[`NGC 6302`,`C69`,`BUTTERFLY NEBULA`,`BUG NEBULA`],name:`NGC 6302 — Butterfly Nebula`,kind:`planetary_dumbbell`,raDeg:258.435,decDeg:-37.1039,distLy:3400,diameterLy:3.2,textureFile:`ngc6302.webp`,primaryColor:0xff78a8,secondaryColor:0xff9848,coreColor:0xfff0ff,summary:`Spectacular bipolar planetary nebula in Scorpius whose central white dwarf exceeds 250,000 K—one of the hottest stars known.`},{id:`ngc3132`,catalogAliases:[`NGC 3132`,`C74`,`SOUTHERN RING`,`EIGHT-BURST`],name:`NGC 3132 — Southern Ring Nebula`,kind:`planetary_ring`,raDeg:151.7575,decDeg:-40.4367,distLy:2500,diameterLy:.8,textureFile:`ngc3132.webp`,primaryColor:4909276,secondaryColor:0xff9c38,coreColor:0xe6ffff,summary:`Expanding concentric shells of ionized gas in Vela imaged by JWST & Hubble, sculpted by an orbiting binary star at its center.`},{id:`ngc104`,catalogAliases:[`NGC 104`,`47 TUCANAE`,`47 TUC`,`C106`],name:`47 Tucanae (NGC 104)`,kind:`globular_cluster`,raDeg:6.0236,decDeg:-72.0813,distLy:14500,diameterLy:120,textureFile:`ngc104.webp`,primaryColor:0xffe8ba,secondaryColor:0xa6d0ff,coreColor:0xfffcf0,summary:`Second-brightest globular cluster in the sky (~13 billion years old, millions of stars), shining right beside the Small Magellanic Cloud.`},{id:`m78`,catalogAliases:[`M78`,`NGC 2068`,`CASPER NEBULA`],name:`M78 — Reflection Nebula in Orion`,kind:`emission_nebula`,raDeg:86.6875,decDeg:.08,distLy:1350,diameterLy:10,textureFile:`m78.webp`,primaryColor:5816575,secondaryColor:0xff9a56,coreColor:0xe6f8ff,summary:`Brightest diffuse reflection nebula in the night sky, where sapphire starlight scatters off dense dark dust lanes in Orion.`}],bu=new Map;for(let e of yu){bu.set(e.id.toUpperCase(),e.id);for(let t of e.catalogAliases)bu.set(t.toUpperCase(),e.id)}function xu(e){return bu.get(e.trim().toUpperCase())??null}function Su(e,t,n){let r=e*vu,i=t*vu,a=Math.cos(i),o=n*_u;return new T(o*a*Math.cos(r),o*Math.sin(i),-o*a*Math.sin(r))}function Cu(e,t){if(typeof document>`u`)return null;let n=document.createElement(`canvas`);n.width=128,n.height=128;let r=n.getContext(`2d`);if(!r)return null;let i=r.createRadialGradient(64,64,0,64,64,64);i.addColorStop(0,e),i.addColorStop(.24,t),i.addColorStop(.62,`rgba(120, 180, 255, 0.08)`),i.addColorStop(1,`rgba(0, 0, 0, 0.0)`),r.fillStyle=i,r.fillRect(0,0,128,128);let a=new ne(n);return a.needsUpdate=!0,a}function wu(){if(typeof document>`u`)return null;let e=document.createElement(`canvas`);e.width=64,e.height=64;let t=e.getContext(`2d`);if(!t)return null;let n=t.createRadialGradient(32,32,0,32,32,32);n.addColorStop(0,`rgba(255,255,255,1.0)`),n.addColorStop(.14,`rgba(255,255,255,0.92)`),n.addColorStop(.38,`rgba(210,235,255,0.30)`),n.addColorStop(1,`rgba(0,0,0,0.0)`),t.fillStyle=n,t.fillRect(0,0,64,64);let r=new ne(e);return r.needsUpdate=!0,r}function Tu(e){let t=e>>>0;return()=>(t=t*1664525+0x3c6ef35f>>>0)/4294967296}var Eu=`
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
`;function ed(){return new R({uniforms:{uTime:{value:0}},vertexShader:Eu,fragmentShader:`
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
          float inDiskR = smoothstep(rs * 1.42, rs * 1.95, r) * (1.0 - smoothstep(0.30, 0.92, r));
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

            float temp = 1.0 - smoothstep(rs * 1.6, 0.85, r);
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
    `,transparent:!0,depthWrite:!1,side:1})}function td(e,t,n){return new R({uniforms:{uMode:{value:e},uInnerColor:{value:new L(t)},uOuterColor:{value:new L(n)},uTime:{value:0}},vertexShader:Eu,fragmentShader:`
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
          density *= 1.0 - smoothstep(0.72, 0.98, r);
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
    `,transparent:!0,depthWrite:!1,blending:2,side:1})}function nd(e,t,n,r,i){return new R({uniforms:{uPrimary:{value:new L(e)},uSecondary:{value:new L(t)},uCore:{value:new L(n)},uSeed:{value:r},uIsSnr:{value:+!!i}},vertexShader:Eu,fragmentShader:`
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
          float radial = 1.0 - smoothstep(0.12, 0.96, r);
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
    `,transparent:!0,depthWrite:!1,blending:2,side:1})}function rd(e,t){return new R({uniforms:{uMap:{value:e},uOpacity:{value:t}},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,side:2})}function id(e,t,n,r,i,a,o){let s=Tu(n),c=new Float32Array(e*3),l=new Float32Array(e*3),u=new L(i),d=new L(a),f=new L(0xffffff),p=new L;for(let n=0;n<e;n++){let e=0,i=0,a=0,o=s()*2-1,m=s()*Math.PI*2,h=Math.sqrt(Math.max(0,1-o*o));if(r===`globular`){let n=t*(s()<.45?s()**1.9*.34:.25+s()**1.4*.75);e=n*h*Math.cos(m),i=n*h*Math.sin(m),a=n*o}else if(r===`double`){let r=n%2==0?-.34*t:.34*t,c=t*.46*s()**1.35;e=r+c*h*Math.cos(m),i=(n%2==0?.05:-.05)*t+c*h*Math.sin(m),a=c*o}else if(r===`trapezium`){let r=t*(n<6?.06+s()*.08:s()**1.45*.62);e=r*h*Math.cos(m),i=r*h*Math.sin(m),a=r*o}else{let r=t*(n<10?.08+s()*.32:s()**1.15*.88);e=r*h*Math.cos(m),i=r*h*Math.sin(m),a=r*o}c[n*3]=e,c[n*3+1]=i,c[n*3+2]=a;let g=s();g<.14?p.copy(d):g<.45?p.copy(f):p.copy(u).lerp(f,s()*.45);let _=n<10&&(r===`open`||r===`trapezium`)?1:.45+.55*s()**1.4;l[n*3]=p.r*_,l[n*3+1]=p.g*_,l[n*3+2]=p.b*_}let m=new F;m.setAttribute(`position`,new B(c,3)),m.setAttribute(`color`,new B(l,3));let h=new b({size:r===`globular`?3.2:4.2,sizeAttenuation:!1,vertexColors:!0,map:o??void 0,transparent:!0,opacity:.95,depthWrite:!1,blending:2}),g=new ce(m,h);return g.frustumCulled=!1,g}var ad=null;function od(e,t){let n=xu(e);return!n||!ad?!1:ad.flyTo(n,t)}function sd(e,t){let n=xu(e);return!n||!ad?!1:ad.selectDso(n,t)}function cd(e,t,n,r=28){return ad?.pickAtScreen(e,t,n,r)??null}function ld(e){switch(e){case`emission_nebula`:return`Emission Nebula`;case`supernova`:return`Supernova Remnant`;case`planetary_ring`:case`planetary_helix`:case`planetary_dumbbell`:return`Planetary Nebula`;case`open_cluster`:return`Open Star Cluster`;case`double_cluster`:return`Double Open Cluster`;case`globular_cluster`:return`Globular Star Cluster`;case`blackhole`:return`Black Hole`;case`pulsar`:return`Pulsar`;case`binary_system`:return`Binary Star System`;case`hypergiant`:return`Hypergiant Star`;case`pinwheel_wr`:return`Wolf-Rayet Pinwheel`;case`homunculus`:return`Bipolar Nebula`}}var ud=new Set([`m42`,`m45`,`m8`,`m16`,`m17`,`m20`,`m78`,`ngc3372`,`rosette`,`ngc7000`,`ngc1499`,`ic1805`,`horsehead`,`ngc2024`,`ngc1977`,`veil`,`tarantula`,`ngc104`]),dd=class{root;texLoader=new k;sparkTex;softGlowTex;eqPositions=new Map;builtCache=new Map;activeId=null;pinnedId=null;elapsedSec=0;lastVirtualCam=new T;tmpDir=new T;tmpProj=new T;constructor(e){ad=this,this.root=new g,this.root.name=`GalacticDeepSky3DGroup`,this.root.visible=!1,e.add(this.root),this.sparkTex=wu(),this.softGlowTex=Cu(`rgba(255,255,255,0.95)`,`rgba(180,225,255,0.42)`);for(let e of yu)this.eqPositions.set(e.id,Su(e.raDeg,e.decDeg,e.distLy))}getVirtualPos(e){let t=(this.eqPositions.get(e.id)??new T).clone();return U.referencePlane===`Ecliptic`&&t.applyEuler(new c(V.degToRad(-23.44),0,0)),t}isActive(){return this.root.visible&&this.activeId!==null}buildDeepSpaceTarget(e,t){let n=this.getVirtualPos(e);return{id:`galacticdso:${e.id}`,name:e.name,kind:ld(e.kind),distMly:e.distLy/1e6,diameterMly:e.diameterLy/1e6,summary:e.summary,getWorldPosition:(t,n)=>{if(this.root.visible&&this.activeId===e.id){let n=this.builtCache.get(e.id);if(n)return n.group.getWorldPosition(t),!0}let r=this.getVirtualPos(e);return t.copy(r).sub(this.lastVirtualCam),t.lengthSq()<1e-9?!1:(t.normalize().multiplyScalar(500),n&&t.add(n.position),!0)},getWorldRadius:()=>this.root.visible&&this.activeId===e.id?12:ud.has(e.id)?14:9,getDistanceScene:e=>e.distanceTo(n),refocus:()=>{this.flyTo(e.id,t)}}}selectDso(e,t){let n=yu.find(t=>t.id===e);return n?(l7()&&t7(t,!0),bc(this.buildDeepSpaceTarget(n,t)),!0):!1}pickAtScreen(e,t,n,r=28){if(this.lastVirtualCam.length()/_u>45e3||U.showMilkyWay===!1&&!U.showDeepSky&&!this.root.visible)return null;let i=window.innerWidth,a=window.innerHeight,o=null,s=1/0;for(let c=0;c<yu.length;c++){let l=yu[c];if(this.root.visible&&this.activeId===l.id){let e=this.builtCache.get(l.id);if(e)e.group.getWorldPosition(this.tmpDir);else continue}else{let e=this.getVirtualPos(l);if(this.tmpDir.copy(e).sub(this.lastVirtualCam),this.tmpDir.lengthSq()<1e-9)continue;this.tmpDir.normalize().multiplyScalar(500).add(n.position)}if(this.tmpProj.copy(this.tmpDir).project(n),this.tmpProj.z<-1||this.tmpProj.z>1)continue;let u=(this.tmpProj.x*.5+.5)*i,f=(-this.tmpProj.y*.5+.5)*a,p=Math.hypot(e-u,t-f),m=ud.has(l.id)?Math.max(r,36):r;if(!this.root.visible&&ud.has(l.id)&&n instanceof d){let e=a/(2*Math.tan(V.degToRad(n.fov*.5))),t=Math.atan(l.diameterLy*.65/Math.max(l.distLy,1));m=Math.max(m,Math.min(75,t*e*1.45))}p<=m&&p<s&&(s=p,o=l)}return o}flyTo(e,t){let n=yu.find(t=>t.id===e);if(!n)return!1;l7()&&t7(t,!0),this.pinnedId=n.id;let r=this.getVirtualPos(n),i=n.kind===`pulsar`?2.25:n.kind===`blackhole`?1.75:n.kind===`binary_system`?1.85:1.45,a=n.diameterLy*_u*i,o=n.kind===`blackhole`?new T(.15,.24,.96).normalize():n.kind===`pinwheel_wr`?new T(.22,.88,.42).normalize():n.kind===`planetary_ring`||n.kind===`planetary_helix`?new T(.28,.22,.93).normalize():new T(.32,.24,.91).normalize(),s=r.clone().addScaledVector(o,a);return bc(this.buildDeepSpaceTarget(n,t)),Ec(t,r,s,1350),Q(`✨ ${n.name} · ${ld(n.kind)} · ${n.distLy.toLocaleString(`en-US`)} ly`),!0}attachPhotoSlices(e,t,n=1.85,r=.88){if(!t)return;let i=`/assets/dso/${t}`;this.texLoader.load(i,t=>{t.colorSpace=re,t.anisotropy=4;let i=new ue(n,n),a=[[0,0,0,0,r],[.12,Math.PI*.34,.22,.08,r*.59],[-.18,-Math.PI*.34,-.15,-.08,r*.59],[Math.PI*.44,.18,.3,0,r*.43]];for(let[n,r,o,s,c]of a){let a=new z(i,rd(t,c));a.rotation.set(n,r,o),a.position.z=s,a.frustumCulled=!1,e.add(a)}})}getOrBuildNode(e){let t=this.builtCache.get(e.id);if(t)return t;let n=new g;n.name=`GalacticDSO_${e.id}`;let r=[],i={spec:e,group:n,timeUniforms:r},a=new de(2,2,2),o=Array.from(e.id).reduce((e,t)=>e*31+t.charCodeAt(0),1337);if(e.kind===`blackhole`){let t=ed();r.push(t.uniforms.uTime);let s=new z(a,t);s.frustumCulled=!1,n.add(s);let l=Tu(o),u=[];if(e.id===`cygnus_x1`||e.id===`v404_cyg`){let t=new Ee(.14,2.5,24,1,!0),r=new R({uniforms:{uColor:{value:new L(e.id===`v404_cyg`?8708351:5683455)}},vertexShader:`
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
              float fadeTip = smoothstep(0.0, 0.82, vUv.y) * (1.0 - smoothstep(0.65, 1.0, vUv.y));
              float a = fadeTip * vEdge * 0.52;
              if (a < 0.005) discard;
              gl_FragColor = vec4(uColor, a);
            }
          `,transparent:!0,depthWrite:!1,side:2,blending:2}),i=new z(t,r);i.position.y=1.54,i.rotation.x=Math.PI,n.add(i);let a=new z(t,r);a.position.y=-1.54,n.add(a)}if(e.id===`sgr_a`)for(let e=0;e<14;e++){let t=.65+l()*.85,r=t*(.45+l()*.42),i=(l()-.5)*2.4,a=(l()-.5)*2.4,o=.35+l()*.85,s=l()*Math.PI*2,d=[],f=new h().setFromEuler(new c(i,0,a));for(let e=0;e<=48;e++){let n=e/48*Math.PI*2;d.push(new T(Math.cos(n)*t,0,Math.sin(n)*r).applyQuaternion(f))}let p=new F().setFromPoints(d),m=new M(p,new E({color:e===0?0x99d8ff:5605563,transparent:!0,opacity:e===0?.35:.14,depthWrite:!1,blending:2}));n.add(m);let g=new et(new D({map:this.sparkTex??void 0,color:e%3==0?0x9fd2ff:0xfff2d6,transparent:!0,opacity:.95,depthWrite:!1,blending:2}));g.scale.setScalar(e===0?.095:.055+l()*.03),n.add(g),u.push({mesh:g,a:t,b:r,speed:o,phase:s,tiltX:i,tiltZ:a})}else{let t=e.id===`cygnus_x1`?7784703:e.id===`gaia_bh1`?0xffe49c:0xffb86c,r=e.id===`cygnus_x1`?.14:.11,i=new R({uniforms:{uCoreColor:{value:new L(t).lerp(new L(0xffffff),.45)},uLimbColor:{value:new L(t)}},vertexShader:`
            #include <common>
            #include <logdepthbuf_pars_vertex>
            varying vec3 vN;
            varying vec3 vV;
            void main() {
              vN = normalize(normalMatrix * normal);
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vV = normalize(-mv.xyz);
              gl_Position = projectionMatrix * mv;
              #include <logdepthbuf_vertex>
            }
          `,fragmentShader:`
            #include <common>
            #include <logdepthbuf_pars_fragment>
            uniform vec3 uCoreColor;
            uniform vec3 uLimbColor;
            varying vec3 vN;
            varying vec3 vV;
            void main() {
              #include <logdepthbuf_fragment>
              float mu = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
              float limb = 0.42 + 0.58 * pow(mu, 0.55);
              vec3 col = mix(uLimbColor, uCoreColor, pow(mu, 0.7)) * limb * 1.15;
              gl_FragColor = vec4(col, 1.0);
            }
          `}),a=new z(new Ce(r,28,28),i);if(this.softGlowTex){let e=new et(new D({map:this.softGlowTex,color:t,transparent:!0,opacity:.78,depthWrite:!1,blending:2}));e.scale.setScalar(r*5.2),a.add(e)}n.add(a),u.push({mesh:a,a:1.45,b:1.2,speed:.55,phase:.4,tiltX:.18,tiltZ:.08})}i.orbiters=u}else if(e.kind===`pulsar`){let t=new R({uniforms:{uCoreColor:{value:new L(e.coreColor)},uPrimaryColor:{value:new L(e.primaryColor)}},vertexShader:`
          #include <common>
          #include <logdepthbuf_pars_vertex>
          varying vec3 vLocalN;
          varying vec3 vViewN;
          varying vec3 vViewDir;
          void main() {
            vLocalN = normalize(position);
            vViewN = normalize(normalMatrix * normal);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vViewDir = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
            #include <logdepthbuf_vertex>
          }
        `,fragmentShader:`
          #include <logdepthbuf_pars_fragment>
          uniform vec3 uCoreColor;
          uniform vec3 uPrimaryColor;
          varying vec3 vLocalN;
          varying vec3 vViewN;
          varying vec3 vViewDir;
          void main() {
            #include <logdepthbuf_fragment>
            float mu = clamp(dot(normalize(vViewN), normalize(vViewDir)), 0.0, 1.0);
            float polarCap = smoothstep(0.62, 0.96, abs(vLocalN.y));
            float limb = 0.38 + 0.62 * pow(mu, 0.6);
            vec3 col = mix(uPrimaryColor, uCoreColor, clamp(pow(mu, 0.65) * 0.72 + polarCap * 0.65, 0.0, 1.0));
            col *= limb * (1.05 + polarCap * 0.35);
            gl_FragColor = vec4(col, 1.0);
          }
        `}),r=new z(new Ce(.11,32,32),t);if(n.add(r),this.softGlowTex){let t=new et(new D({map:this.softGlowTex,color:e.primaryColor,transparent:!0,opacity:.95,depthWrite:!1,blending:2}));t.scale.setScalar(.68),n.add(t),i.pulsarSprite=t}let a=new g,o=new g;o.rotation.z=.66,a.add(o);let s=new Ee(.36,2.3,28,1,!0),c=new R({uniforms:{uColor:{value:new L(e.primaryColor)},uCoreColor:{value:new L(e.coreColor)}},vertexShader:`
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
        `,transparent:!0,depthWrite:!1,side:2,blending:2}),l=new z(s,c);l.position.y=1.15,l.rotation.x=Math.PI,o.add(l);let u=new z(s,c);u.position.y=-1.15,o.add(u);let d=e.id===`sgr_1806_20`?16:10;for(let t=0;t<d;t++){let n=t/d*Math.PI*2,r=[],i=e.id===`sgr_1806_20`?.95:.78;for(let t=0;t<=40;t++){let a=t/40*Math.PI,o=i*Math.sin(a)*Math.sin(a),s=e.id===`sgr_1806_20`?Math.cos(a)*.65:0;r.push(new T(o*Math.sin(a)*Math.cos(n+s),o*Math.cos(a),o*Math.sin(a)*Math.sin(n+s)))}let a=new M(new F().setFromPoints(r),new E({color:t%2==0?e.secondaryColor:e.primaryColor,transparent:!0,opacity:e.id===`sgr_1806_20`?.62:.38,depthWrite:!1,blending:2}));o.add(a)}n.add(a),i.rotators=[{obj:a,speedX:0,speedY:e.id===`crab_pulsar`?4.8:e.id===`vela_pulsar`?2.6:1.4,speedZ:0}]}else if(e.kind===`binary_system`){let t=[],a=(e,t,n,i)=>{let a=new L(t),o=a.clone().lerp(new L(0xffffff),.48),s=new R({uniforms:{uTime:{value:0},uCoreColor:{value:o},uLimbColor:{value:a},uSeed:{value:i}},vertexShader:`
            #include <common>
            #include <logdepthbuf_pars_vertex>
            varying vec3 vPos;
            varying vec3 vN;
            varying vec3 vV;
            void main() {
              vPos = normalize(position);
              vN = normalize(normalMatrix * normal);
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vV = normalize(-mv.xyz);
              gl_Position = projectionMatrix * mv;
              #include <logdepthbuf_vertex>
            }
          `,fragmentShader:`
            #include <logdepthbuf_pars_fragment>
            uniform float uTime;
            uniform vec3 uCoreColor;
            uniform vec3 uLimbColor;
            uniform float uSeed;
            varying vec3 vPos;
            varying vec3 vN;
            varying vec3 vV;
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
            void main() {
              #include <logdepthbuf_fragment>
              float mu = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
              vec3 p = vPos * 9.5 + vec3(uSeed, uTime * 0.14, -uSeed * 0.7);
              float gran = 0.55 * n3(p) + 0.30 * n3(p * 2.2) + 0.15 * n3(p * 4.6);
              float limb = 0.36 + 0.64 * pow(mu, 0.58);
              vec3 col = mix(uLimbColor * 0.78, uCoreColor, clamp(pow(mu, 0.62) * 0.75 + (gran - 0.35) * 0.55, 0.0, 1.0));
              col *= limb * (0.95 + 0.25 * gran);
              gl_FragColor = vec4(col, 1.0);
            }
          `});r.push(s.uniforms.uTime);let c=new z(new Ce(e,32,32),s);if(this.softGlowTex){let r=new et(new D({map:this.softGlowTex,color:t,transparent:!0,opacity:.78,depthWrite:!1,blending:2}));r.scale.setScalar(e*n),c.add(r)}return c},o=(e,t,r,i=0,a=0)=>{let o=[],s=new h().setFromEuler(new c(i,0,a));for(let n=0;n<=96;n++){let r=n/96*Math.PI*2;o.push(new T(Math.cos(r)*e,0,Math.sin(r)*t).applyQuaternion(s))}n.add(new M(new F().setFromPoints(o),new E({color:r,transparent:!0,opacity:.32,depthWrite:!1,blending:2})))},s=a(e.id===`sirius_ab`?.24:.2,e.primaryColor,5.2,1.7),l=a(e.id===`sirius_ab`?.065:.15,e.secondaryColor,5,4.3);if(n.add(s,l),o(.45,.38,e.primaryColor),o(.75,.63,e.secondaryColor),t.push({mesh:s,a:.45,b:.38,speed:.55,phase:0,tiltX:0,tiltZ:0},{mesh:l,a:.75,b:.63,speed:.55,phase:Math.PI,tiltX:0,tiltZ:0}),e.id===`alpha_centauri`){let r=a(.06,e.coreColor,5.8,7.9);n.add(r),o(1.38,1.32,0xff5a3c,.22,.12),t.push({mesh:r,a:1.38,b:1.32,speed:.14,phase:1.1,tiltX:.22,tiltZ:.12})}i.orbiters=t}else if(e.kind===`hypergiant`){let t=new R({uniforms:{uTime:{value:0},uCol1:{value:new L(e.primaryColor)},uCol2:{value:new L(e.secondaryColor)},uCore:{value:new L(e.coreColor)}},vertexShader:`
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
              p = p * 2.08 + vec3(1.9, -1.4, 2.3);
              a *= 0.5;
            }
            return v;
          }

          void main() {
            #include <logdepthbuf_fragment>
            // Boiling multi-scale convective supergranulation (VLT/Betelgeuse-grade red hypergiant surface)
            vec3 drift = vec3(uTime * 0.06, -uTime * 0.04, uTime * 0.05);
            vec3 warp = vec3(
              fbm(vPos * 3.8 + drift),
              fbm(vPos * 3.8 + vec3(4.1, -2.7, 1.3) - drift * 0.7),
              fbm(vPos * 3.8 + vec3(-1.8, 3.2, -4.4) + drift * 0.5)
            );
            float superCell = fbm(vPos * 5.2 + warp * 1.45);
            float fineGran = fbm(vPos * 15.0 - warp * 0.8 + drift * 1.6);
            // Dark cool magnetic convection lanes + blazing upwelling plasma plumes
            float lanes = smoothstep(0.26, 0.72, superCell * 0.72 + fineGran * 0.34);
            float hotspots = smoothstep(0.64, 0.92, superCell * 0.65 + fineGran * 0.45);

            float mu = clamp(dot(normalize(vNorm), normalize(vView)), 0.0, 1.0);
            float limb = pow(mu, 0.52);
            float chromoRim = pow(1.0 - mu, 3.2) * (0.55 + 0.45 * fineGran);

            vec3 darkSpot = uCol1 * 0.22;
            vec3 col = mix(darkSpot, uCol1, smoothstep(0.05, 0.55, lanes));
            col = mix(col, uCol2, smoothstep(0.42, 0.85, lanes));
            col = mix(col, uCore, hotspots * (0.45 + 0.55 * limb));
            col *= 0.38 + 0.82 * limb;
            // Fiery chromospheric limb glow
            col += mix(uCol1, uCol2, 0.5) * chromoRim * 0.85;
            gl_FragColor = vec4(col, 1.0);
          }
        `});r.push(t.uniforms.uTime);let a=new z(new Ce(.68,64,64),t);if(n.add(a),this.softGlowTex){let t=new et(new D({map:this.softGlowTex,color:e.primaryColor,transparent:!0,opacity:.56,depthWrite:!1,blending:2}));t.scale.setScalar(2.65),n.add(t)}i.rotators=[{obj:a,speedX:0,speedY:.06,speedZ:0}]}else if(e.kind===`pinwheel_wr`){let t=new g,r=3200,a=new Float32Array(r*3),s=new Float32Array(r*3),c=Tu(o),l=new L(e.coreColor),u=new L(e.primaryColor),d=new L(e.secondaryColor),f=new L;for(let e=0;e<r;e++){let t=e/r,n=t*Math.PI*5.6,i=.06+t*.96+(c()-.5)*(.03+t*.12),o=(c()-.5)*(.03+t*.14);a[e*3]=Math.cos(n)*i,a[e*3+1]=o,a[e*3+2]=Math.sin(n)*i,f.copy(l).lerp(u,Math.min(1,t*1.55)).lerp(d,Math.max(0,t*1.35-.35));let p=1-t*.55;s[e*3]=f.r*p,s[e*3+1]=f.g*p,s[e*3+2]=f.b*p}let p=new F;p.setAttribute(`position`,new B(a,3)),p.setAttribute(`color`,new B(s,3));let m=new b({size:7,sizeAttenuation:!1,vertexColors:!0,map:this.softGlowTex??void 0,transparent:!0,opacity:.88,depthWrite:!1,blending:2});if(t.add(new ce(p,m)),this.sparkTex){let e=new et(new D({map:this.sparkTex,color:0xffffff,transparent:!0,opacity:1,depthWrite:!1,blending:2}));e.scale.setScalar(.28),t.add(e)}n.add(t),i.rotators=[{obj:t,speedX:0,speedY:.45,speedZ:0}]}else if(e.kind===`homunculus`){if(e.textureFile)this.attachPhotoSlices(n,e.textureFile,1.85,.94);else{let t=td(2,e.primaryColor,e.secondaryColor);r.push(t.uniforms.uTime);let i=new z(a,t);i.rotation.z=.55,i.frustumCulled=!1,n.add(i);let o=new xe(.16,.72,48),s=new pe({color:e.secondaryColor,transparent:!0,opacity:.24,side:2,depthWrite:!1,blending:2}),c=new z(o,s);c.rotation.x=Math.PI/2,c.rotation.y=.55,n.add(c)}if(this.sparkTex){let t=new et(new D({map:this.sparkTex,color:e.coreColor,transparent:!0,opacity:1,depthWrite:!1,blending:2}));t.scale.setScalar(.24),n.add(t)}}else if(e.kind===`planetary_ring`||e.kind===`planetary_helix`||e.kind===`planetary_dumbbell`){if(e.textureFile)this.attachPhotoSlices(n,e.textureFile,1.88,.94);else{let t=td(e.kind===`planetary_ring`?0:e.kind===`planetary_helix`?1:2,e.primaryColor,e.secondaryColor);r.push(t.uniforms.uTime);let i=new z(a,t);i.frustumCulled=!1,n.add(i)}if(this.sparkTex){let t=new et(new D({map:this.sparkTex,color:e.coreColor,transparent:!0,opacity:1,depthWrite:!1,blending:2}));t.scale.setScalar(.14),n.add(t)}n.add(id(90,1.35,o+17,`open`,0xd8ecff,0xffe4b8,this.sparkTex))}else if(e.kind===`emission_nebula`||e.kind===`supernova`){let t=e.kind===`supernova`,r=nd(e.primaryColor,e.secondaryColor,e.coreColor,o%97*.13,t),s=new z(a,r);if(s.frustumCulled=!1,n.add(s),this.attachPhotoSlices(n,e.textureFile,1.85,.88),t){if(this.sparkTex){let e=new et(new D({map:this.sparkTex,color:0xd0f4ff,transparent:!0,opacity:1,depthWrite:!1,blending:2}));e.scale.setScalar(.16),n.add(e),i.pulsarSprite=e}n.add(id(75,1.35,o+5,`open`,0xd6ecff,0xffd2a8,this.sparkTex))}else{let t=e.id===`m42`?220:e.id===`ngc3372`?320:180;if(n.add(id(t,.85,o+29,`trapezium`,0xbce0ff,0xffe6b8,this.sparkTex)),this.sparkTex){let t=Tu(o+101),r=e.id===`m42`?6:4;for(let i=0;i<r;i++){let r=new et(new D({map:this.sparkTex,color:e.id===`ngc3372`&&i===0?0xffd580:0xcce8ff,transparent:!0,opacity:.96,depthWrite:!1,blending:2}));r.position.set((t()-.5)*.18,(t()-.5)*.18,(t()-.5)*.18),r.scale.setScalar(i===0?.22:.12+t()*.06),n.add(r)}}}}else if(e.kind===`open_cluster`||e.kind===`double_cluster`){let t=e.kind===`double_cluster`;if(e.id===`m45`){let e=nd(5023999,9360639,0xe6f4ff,4.2,!1),t=new z(a,e);t.scale.setScalar(.88),t.frustumCulled=!1,n.add(t)}if(this.attachPhotoSlices(n,e.textureFile,1.85,.72),n.add(id(t?900:360,.95,o+7,t?`double`:`open`,e.primaryColor,e.secondaryColor,this.sparkTex)),this.sparkTex){let e=Tu(o+41),r=t?16:9;for(let i=0;i<r;i++){let a=t&&i%4==0,o=new et(new D({map:this.sparkTex,color:a?0xff9258:0xbce2ff,transparent:!0,opacity:1,depthWrite:!1,blending:2}));if(t){let t=i%2==0?-.34:.34;o.position.set(t+(e()-.5)*.32,(e()-.5)*.32,(e()-.5)*.32)}else{let t=i/r*Math.PI*2+.4,n=.14+i%3*.14+e()*.08;o.position.set(Math.cos(t)*n,Math.sin(t)*n*.72,(e()-.5)*.28)}o.scale.setScalar(.14+e()*.08),n.add(o)}}}else if(e.kind===`globular_cluster`){let t=e.id===`omega_cen`?4500:3400;if(n.add(id(t,.95,o+53,`globular`,e.primaryColor,e.secondaryColor,this.sparkTex)),this.attachPhotoSlices(n,e.textureFile,1.65,.55),this.softGlowTex){let t=new et(new D({map:this.softGlowTex,color:e.coreColor,transparent:!0,opacity:.72,depthWrite:!1,blending:2}));t.scale.setScalar(.85),n.add(t)}}return this.builtCache.set(e.id,i),i}update(e,t,n){if(this.elapsedSec+=Math.min(n,.1),this.lastVirtualCam.copy(e),e.length()/_u<1.5){this.root.visible&&(this.root.visible=!1),this.pinnedId=null;return}let r=null,i=1/0,a=null;if(this.pinnedId){let t=yu.find(e=>e.id===this.pinnedId)??null;if(t){let n=this.getVirtualPos(t),o=e.distanceTo(n);o<Math.max(t.diameterLy*28,35)*_u&&(r=t,i=o,a=n)}}if(!r)for(let t of yu){let n=this.getVirtualPos(t),o=e.distanceTo(n);o<Math.max(t.diameterLy*28,35)*_u&&o<i&&(i=o,r=t,a=n)}if(!r||!a){Tc()||(this.pinnedId=null),this.root.visible&&(this.root.visible=!1);return}if(this.activeId!==r.id){for(;this.root.children.length>0;)this.root.remove(this.root.children[0]);let e=this.getOrBuildNode(r);this.root.add(e.group),this.activeId=r.id}let o=this.builtCache.get(r.id);if(!o)return;this.root.visible=!0;let s=r.diameterLy*.5*_u,l=16/Math.max(s,1e-6),u=(a.x-e.x)*l,d=(a.y-e.y)*l,f=(a.z-e.z)*l;o.group.position.set(u,d,f),o.group.scale.setScalar(16),o.group.rotation.copy(t);for(let e of o.timeUniforms)e.value=this.elapsedSec;if(o.orbiters){let e=new h,t=new c;for(let n of o.orbiters){let r=this.elapsedSec*n.speed+n.phase;t.set(n.tiltX,0,n.tiltZ),e.setFromEuler(t),n.mesh.position.set(Math.cos(r)*n.a,0,Math.sin(r)*n.b).applyQuaternion(e)}}if(o.rotators)for(let e of o.rotators)e.obj.rotation.x=this.elapsedSec*e.speedX,e.obj.rotation.y=this.elapsedSec*e.speedY,e.obj.rotation.z=this.elapsedSec*e.speedZ;if(o.pulsarSprite){let e=.8+.35*Math.sin(this.elapsedSec*14);o.pulsarSprite.scale.setScalar(.62*e)}this.pinnedId}},fd=1/3.261563777*H,pd=H*1e6,md=1e3,hd=null,gd=null,_d=null;function vd(){return hd?Promise.resolve(hd):_d||=fetch(`/assets/data/galaxies_named.json`).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);return e.json()}).then(e=>{hd=e.galaxies||[];let t=new Float32Array(hd.length*3);for(let e=0;e<hd.length;e++){let n=hd[e],[r,i,a]=dc(n.ra,n.dec,n.distMly),o=e*3;t[o]=r,t[o+1]=i,t[o+2]=a}return gd=t,hd}).catch(e=>(W.warn(`[GalaxyCloseup3D] Failed to load galaxies_named.json:`,e),_d=null,[]))}var yd=new I,J=new T,bd=new c(V.degToRad(-23.44),0,0);function xd(e,t){return typeof window>`u`||(J.set(e[0],e[1],e[2]),U.referencePlane===`Ecliptic`&&J.applyEuler(bd),J.lengthSq()<1e-12)||(J.normalize().multiplyScalar(500).add(t.position).project(t),J.z<-1||J.z>1)?null:{sx:(J.x*.5+.5)*window.innerWidth,sy:(-J.y*.5+.5)*window.innerHeight}}function Sd(e,t,n,r=16){if(!U.showExtragalactic||U.showMilkyWay===!1&&!U.showDeepSky||rl()||!hd||!gd||hd.length===0||typeof window>`u`)return null;let i=window.innerWidth*.5,a=window.innerHeight*.5,o=r*r,s=U.referencePlane===`Ecliptic`,c=1/0,l=r,u=e,d=t,f=-1,p=hd.length;for(let r=0;r<p;r++){let p=hd[r];if(p.mag>10.5)continue;let m=r*3;if(J.set(gd[m],gd[m+1],gd[m+2]),s&&J.applyEuler(bd),J.lengthSq()<1e-12||(J.normalize().multiplyScalar(500).add(n.position).project(n),J.z<-1||J.z>1)||J.x<-1.05||J.x>1.05||J.y<-1.05||J.y>1.05)continue;let h=(J.x+1)*i,g=(1-J.y)*a,_=e-h,v=t-g,y=_*_+v*v;if(y>o)continue;let b=Math.sqrt(y)+p.mag*.5-(p.commonName?2.5:0);b<c&&(c=b,l=Math.sqrt(y),u=h,d=g,f=r)}if(f<0)return null;let m=hd[f],h=f*3,g=m.commonName?`${m.name} (${m.commonName})`:m.name,_=Math.max(.02,m.diamKly/1e3);return{kind:`named`,name:g,typeLabel:m.hubble?`Galaxy (${m.hubble})`:`Galaxy`,distMly:m.distMly,diameterMly:_,summary:`${g} is a real cataloged ${m.hubble||``} galaxy located ~${m.distMly.toFixed(1)} million light-years away (apparent mag ${m.mag.toFixed(1)}).`,record:m,mpc:[gd[h],gd[h+1],gd[h+2]],screenDistPx:l,screenX:u,screenY:d}}function Cd(e,t,n,r=22){if(!hd||!gd||hd.length===0)return null;let i=rl();if(!i||typeof window>`u`)return null;yd.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),yd.multiply(i);let a=yd.elements,o=a[0],s=a[1],c=a[3],l=a[4],u=a[5],d=a[7],f=a[8],p=a[9],m=a[11],h=a[12],g=a[13],_=a[15],v=window.innerWidth*.5,y=window.innerHeight*.5,b=r*r,x=1/0,S=r,C=e,w=t,T=-1,E=hd.length;for(let n=0;n<E;n++){let r=n*3,i=gd[r],a=gd[r+1],E=gd[r+2],D=c*i+d*a+m*E+_;if(D<=.001)continue;let O=1/D,k=(o*i+l*a+f*E+h)*O;if(k<-1.05||k>1.05)continue;let A=(s*i+u*a+p*E+g)*O;if(A<-1.05||A>1.05)continue;let j=(k+1)*v,M=(1-A)*y,N=e-j,P=t-M,F=N*N+P*P;if(F>b)continue;let ee=hd[n],te=Math.sqrt(F)+Math.log10(1+D*5e-4)*2-(ee.commonName?2.5:0);te<x&&(x=te,S=Math.sqrt(F),C=j,w=M,T=n)}if(T<0)return null;let D=hd[T],O=T*3,k=D.commonName?`${D.name} (${D.commonName})`:D.name,A=Math.max(.02,D.diamKly/1e3);return{kind:`named`,name:k,typeLabel:D.hubble?`Galaxy (${D.hubble})`:`Galaxy`,distMly:D.distMly,diameterMly:A,summary:`${k} is a real cataloged ${D.hubble||``} galaxy located ~${D.distMly.toFixed(1)} million light-years away (apparent mag ${D.mag.toFixed(1)}).`,record:D,mpc:[gd[O],gd[O+1],gd[O+2]],screenDistPx:S,screenX:C,screenY:w}}function wd(e,t,n,r=22){let i=cd(e,t,n,Math.max(r,28));if(i){let r=dc(i.raDeg,i.decDeg,i.distLy/1e6),a=xd(r,n);return{kind:`galacticDso`,name:i.name,typeLabel:ld(i.kind),distMly:i.distLy/1e6,diameterMly:i.diameterLy/1e6,summary:i.summary,dsoId:i.id,mpc:r,screenDistPx:a?Math.hypot(e-a.sx,t-a.sy):0,screenX:a?.sx,screenY:a?.sy}}if(!U.showExtragalactic)return null;let a=il(e,t,n,Math.max(r,24));if(a){let r=dc(a.raDeg,a.decDeg,a.distMly),i=rl(),o=null;return i&&typeof window<`u`?(J.set(r[0],r[1],r[2]).applyMatrix4(i).project(n),J.z>=-1&&J.z<=1&&(o={sx:(J.x*.5+.5)*window.innerWidth,sy:(-J.y*.5+.5)*window.innerHeight})):o=xd(r,n),{kind:`landmark`,name:a.name,typeLabel:a.kind.toUpperCase(),distMly:a.distMly,diameterMly:a.diameterMly,summary:a.summary,landmarkId:a.id,mpc:r,screenDistPx:o?Math.hypot(e-o.sx,t-o.sy):0,screenX:o?.sx,screenY:o?.sy}}let o=Cd(e,t,n,r);if(o)return o;let s=fu?.pickGalaxyAtScreen(e,t,n,r);if(s){let e=s.record,t=e.morphCode===q.Quasar;return{kind:`realSurvey`,name:e.name,typeLabel:t?`Gaia DR4 Quasar (AGN)`:`${s.surveyName} (${e.hubble})`,distMly:e.distMly,diameterMly:Math.max(.02,e.diamKly/1e3),summary:t?`Real distant quasar from the ${s.surveyName} catalog at ~${e.distMly>=1e3?`${(e.distMly/1e3).toFixed(2)} Gly`:`${e.distMly.toFixed(0)} Mly`}.`:`Real ${e.hubble} galaxy from the ${s.surveyName} 3D survey (~${e.distMly>=1e3?`${(e.distMly/1e3).toFixed(2)} Gly`:`${e.distMly.toFixed(1)} Mly`}, diameter ~${Math.round(e.diamKly)} kly).`,record:e,mpc:s.mpc,screenDistPx:s.screenDistPx}}let c=au()?.pickGalaxyAtScreen(e,t,n,r);if(c){let e=c.record;return{kind:`procedural`,name:e.name,typeLabel:`Cosmic Web Galaxy (${e.hubble})`,distMly:e.distMly,diameterMly:Math.max(.02,e.diamKly/1e3),summary:`Deterministic Voronoi cosmic-web ${e.hubble} galaxy at ~${e.distMly>=1e3?`${(e.distMly/1e3).toFixed(2)} Gly`:`${e.distMly.toFixed(1)} Mly`} (diameter ~${Math.round(e.diamKly)} kly).`,record:e,mpc:c.mpc,screenDistPx:c.screenDistPx}}return null}function Td(e,t){if(e.kind===`galacticDso`&&e.dsoId)return sd(e.dsoId,t);if(e.kind===`landmark`&&e.landmarkId)return nl(e.landmarkId,t);if(!e.record)return!1;l7()&&t7(t,!0);let[n,r,i]=e.mpc,a=new T(n*pd,r*pd,i*pd);U.referencePlane===`Ecliptic`&&a.applyEuler(new c(V.degToRad(-23.44),0,0));let o=Math.max(.015,e.diameterMly/3.261563777*.5)*md;return bc({id:`pickedgal:${e.record.id}`,name:e.name,kind:e.typeLabel,distMly:e.distMly,diameterMly:e.diameterMly,summary:e.summary,getWorldPosition:(e,t)=>{let a=rl();return a?(e.set(n,r,i).applyMatrix4(a),!0):(e.set(n,r,i),U.referencePlane===`Ecliptic`&&e.applyEuler(bd),e.lengthSq()<1e-12?!1:(e.normalize().multiplyScalar(500),t&&e.add(t.position),!0))},getWorldRadius:()=>rl()?o:10,getDistanceScene:e=>e.distanceTo(a),refocus:()=>{Ed(e,t)}}),!0}function Ed(e,t){return e.kind===`galacticDso`&&e.dsoId?od(e.dsoId,t):e.kind===`landmark`&&e.landmarkId?tl(e.landmarkId,t):e.record?ff()?.flyToNamedGalaxy(e.record,t)??!1:!1}function ef(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}function tf(e){let t=0x811c9dc5;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619);return t>>>0}var nf=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aAlpha;
  uniform float uPixelRatio;
  uniform float uScaleRender;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vAlpha = aAlpha;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>
    float dist = max(-mvPos.z, 0.2);
    float pt = (aSize * uScaleRender * 420.0 / dist) * uPixelRatio;
    gl_PointSize = clamp(pt, 1.4 * uPixelRatio, 84.0 * uPixelRatio);
  }
`,rf=`
  #include <logdepthbuf_pars_fragment>
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    #include <logdepthbuf_fragment>
    vec2 p = gl_PointCoord - vec2(0.5);
    float r2 = dot(p, p);
    if (r2 > 0.25) discard;
    float falloff = exp(-r2 * 13.5) * (1.0 - smoothstep(0.16, 0.25, r2));
    gl_FragColor = vec4(vColor * falloff * vAlpha, falloff * vAlpha);
  }
`,af=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>
  }
`,of=`
  #include <logdepthbuf_pars_fragment>
  uniform vec3 uCoreColor;
  uniform vec3 uHaloColor;
  uniform float uOpacity;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  void main() {
    #include <logdepthbuf_fragment>
    float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    float glow = pow(ndotv, 2.8);
    vec3 col = mix(uHaloColor, uCoreColor, pow(ndotv, 4.2));
    gl_FragColor = vec4(col * glow * uOpacity, glow * uOpacity);
  }
`,sf=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  attribute vec3 aColor;
  attribute float aSize;
  uniform float uPixelRatio;
  uniform float uFade;
  varying vec3 vColor;
  varying float vFade;
  varying float vDesiredPt;
  varying float vRenderPt;

  void main() {
    vColor = aColor;
    vFade = uFade;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>
    float dist = max(-mvPos.z, 0.05);
    float desiredPt = clamp(aSize * (16.0 / (dist + 2.5)), 1.1, 8.5) * uPixelRatio;
    float renderPt = max(desiredPt, 5.2);
    vDesiredPt = desiredPt;
    vRenderPt = renderPt;
    gl_PointSize = renderPt;
  }
`,cf=`
  #include <logdepthbuf_pars_fragment>
  varying vec3 vColor;
  varying float vFade;
  varying float vDesiredPt;
  varying float vRenderPt;

  ${sl}

  void main() {
    #include <logdepthbuf_fragment>
    if (vFade < 0.005) discard;
    vec2 p = gl_PointCoord - vec2(0.5);
    float r2Quad = dot(p, p);
    if (r2Quad > 0.25) discard;

    float edgeFade = 1.0 - smoothstep(0.16, 0.25, r2Quad);
    vec2 pPx = p * vRenderPt;
    float sLin = (vDesiredPt * inversesqrt(88.0)) * 0.67419986;
    float linCore = wrErfBox2D(pPx, max(sLin, 0.34)) * (6.2831853 * sLin * sLin);
    float sHalo = (vDesiredPt * 0.18) * 0.67419986;
    float linHalo = wrErfBox2D(pPx, max(sHalo, 0.72)) * (6.2831853 * sHalo * sHalo) * 0.148;

    float core = pow(max(linCore, 0.0), 0.454545);
    float psf = clamp(pow(max((linCore + linHalo) * edgeFade, 0.0), 0.454545), 0.0, 1.35);
    vec3 col = mix(vColor, vec3(1.0), core * 0.45);
    gl_FragColor = vec4(col * psf * vFade, clamp(psf * vFade, 0.0, 1.0));
  }
`,lf=class{name=`galaxyCloseup3D`;group;assembly;bulgeMesh;bulgeUniforms={uCoreColor:{value:new L(0xfff5db)},uHaloColor:{value:new L(0xffc77a)},uOpacity:{value:.9}};starCloud=null;interiorStars=null;interiorStarCount=0;cloudMaterial;interiorMaterial;activeGalaxy=null;activeMpc=[0,0,0];activeRadiusMpc=.02;proximityCounter=0;tempInvQuat=new h;tempCamLocalMpc=new T;constructor(e){this.group=new g,this.group.name=`GalaxyCloseup3DGroup`,this.group.visible=!1,e.add(this.group),typeof window<`u`&&window.setTimeout(()=>{vd()},2800),this.assembly=new g,this.assembly.name=`GalaxyCloseupAssembly`,this.group.add(this.assembly),this.bulgeMesh=new z(new Ce(1,32,24),new R({uniforms:this.bulgeUniforms,vertexShader:af,fragmentShader:of,transparent:!0,depthWrite:!1,blending:2})),this.bulgeMesh.frustumCulled=!1,this.assembly.add(this.bulgeMesh);let t=typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1;this.cloudMaterial=new R({uniforms:{uPixelRatio:{value:t},uScaleRender:{value:10}},vertexShader:nf,fragmentShader:rf,transparent:!0,depthWrite:!1,blending:2}),this.interiorMaterial=new R({uniforms:{uPixelRatio:{value:t},uFade:{value:0}},vertexShader:sf,fragmentShader:cf,transparent:!0,depthWrite:!1,blending:2})}rebuildVolumetricCloud(e){this.starCloud&&=(this.assembly.remove(this.starCloud),this.starCloud.geometry.dispose(),null),this.interiorStars&&(this.assembly.remove(this.interiorStars),this.interiorStars.geometry.dispose(),this.interiorStars=null,this.interiorStarCount=0);let t=ef(tf(e.id+e.name)),n=()=>{let e=Math.max(1e-6,t());return Math.sqrt(-2*Math.log(e))*Math.cos(2*Math.PI*t())},r=4200,i=new Float32Array(r*3),a=new Float32Array(r*3),o=new Float32Array(r),s=new Float32Array(r),c=e.morphCode,[l,u,d]=ll(c,c===q.Elliptical?1:.45),f=new L(0xfff4d8),p=new L(0xffc980),m=new L(l,u,d),h=new L(0xff6b9e),g=new L,_=c===q.BarredSpiral,v=c===q.Elliptical,b=c===q.Lenticular,x=c===q.Irregular,S=e.hubble.includes(`c`)||e.hubble.includes(`d`)?4:2,C=_?2.8:3.4;for(let e=0;e<r;e++){let r=0,c=0,l=0,u=.05,d=.35,y=t();if(v){let n=Math.min(1.05,t()**1.9),i=Math.acos(2*t()-1),a=t()*Math.PI*2;r=n*Math.sin(i)*Math.cos(a)*1.15,c=n*Math.sin(i)*Math.sin(a)*.82,l=n*Math.cos(i)*.72,g.copy(p).lerp(f,Math.exp(-n*2.5)),u=e<650?.16+.14*(1-n):.025+.03*t(),d=e<650?.1+.12*Math.exp(-n*2):.45+.35*(1-n)}else if(x){let i=Math.floor(t()*7),a=i*1.9,o=.25+i%3*.22;r=Math.cos(a)*o+n()*.24,c=Math.sin(a)*o+n()*.22,l=n()*.14;let s=t()<.18;g.copy(s?h:m).lerp(f,t()*.35),u=e<550?.14+.12*t():.028+.035*t(),d=e<550?.14:.55}else if(b){let i=Math.min(1,t()**1.35),a=t()*Math.PI*2;r=Math.cos(a)*i,c=Math.sin(a)*i,l=n()*(.04+.14*Math.exp(-i*3)),g.copy(p).lerp(f,Math.exp(-i*2.2)),u=e<600?.13:.025,d=e<600?.11:.45}else if(y<(_?.24:.14)){let i=t()**1.6*(_?.42:.28),a=t()*Math.PI*2;r=Math.cos(a)*i*(_?1.55:1),c=Math.sin(a)*i*(_?.36:1),l=n()*(.08+.09*Math.exp(-i*4)),g.copy(p).lerp(f,Math.exp(-i*4)),u=e<650?.14:.026,d=e<650?.14:.52}else{let i=Math.floor(t()*S),a=t()**.78,o=_?.28:.12,s=o+a*(1-o),f=i*Math.PI*2/S+Math.log(s/o)*C,v=.16+.22*a,y=f+n()*v;r=Math.cos(y)*s+n()*.04,c=Math.sin(y)*s+n()*.04,l=n()*(.028+.032*a);let b=t()<.09&&a>.12;b?g.copy(h):g.copy(m).lerp(p,Math.exp(-a*2.4)*.65);let x=e<1100;u=x?b?.13:.21+.1*a:.032+.035*t(),d=x?(b?.28:.19)*(1-a*.42):(.72+.35*t())*(1-a*.38)}let w=e*3;i[w]=r,i[w+1]=c,i[w+2]=l,a[w]=g.r,a[w+1]=g.g,a[w+2]=g.b,o[e]=u,s[e]=d}let w=new F;w.setAttribute(`position`,new y(i,3)),w.setAttribute(`aColor`,new y(a,3)),w.setAttribute(`aSize`,new y(o,1)),w.setAttribute(`aAlpha`,new y(s,1)),this.starCloud=new ce(w,this.cloudMaterial),this.starCloud.frustumCulled=!1,this.assembly.add(this.starCloud),v?(this.bulgeMesh.scale.set(.55,.42,.38),this.bulgeUniforms.uHaloColor.value.setHex(0xffc675),this.bulgeUniforms.uOpacity.value=.85):x?(this.bulgeMesh.scale.set(.22,.18,.14),this.bulgeUniforms.uHaloColor.value.setHex(8965375),this.bulgeUniforms.uOpacity.value=.55):(this.bulgeMesh.scale.set(_?.32:.22,_?.15:.22,.13),this.bulgeUniforms.uHaloColor.value.setHex(0xffca78),this.bulgeUniforms.uOpacity.value=.88)}ensureInteriorStars(e){if(this.interiorStars)return;let t=ef(tf(`interior:${e.id}:${e.name}`)),n=()=>{let e=Math.max(1e-6,t());return Math.sqrt(-2*Math.log(e))*Math.cos(2*Math.PI*t())},r=14e3,i=new Float32Array(r*3),a=new Float32Array(r*3),o=new Float32Array(r),s=e.morphCode,c=s===q.BarredSpiral,l=s===q.Elliptical,u=s===q.Irregular,d=e.hubble.includes(`c`)||e.hubble.includes(`d`)?4:2,f=c?2.8:3.4,p=new L(0x9ecaff),m=new L(0xf6f9ff),h=new L(0xffd280),g=new L(0xff9a52),_=new L;for(let e=0;e<r;e++){let r=0,s=0,v=0;if(l){let e=t()**1.85,n=Math.acos(2*t()-1),i=t()*Math.PI*2;r=e*Math.sin(n)*Math.cos(i)*1.12,s=e*Math.sin(n)*Math.sin(i)*.82,v=e*Math.cos(n)*.7,_.copy(t()<.65?h:g).lerp(m,t()*.25)}else if(u){let e=Math.floor(t()*7),i=e*1.9,a=.22+e%3*.22;r=Math.cos(i)*a+n()*.25,s=Math.sin(i)*a+n()*.22,v=n()*.14,_.copy(t()<.55?p:m).lerp(h,t()*.3)}else if(t()<(c?.26:.16)){let e=t()**1.6*(c?.42:.28),i=t()*Math.PI*2;r=Math.cos(i)*e*(c?1.55:1),s=Math.sin(i)*e*(c?.36:1),v=n()*(.06+.08*Math.exp(-e*4)),_.copy(t()<.7?h:g).lerp(m,t()*.35)}else{let e=Math.floor(t()*d),i=t()**.75,a=c?.26:.12,o=a+i*(1.02-a),l=e*Math.PI*2/d+Math.log(o/a)*f+n()*(.18+.24*i);r=Math.cos(l)*o+n()*.04,s=Math.sin(l)*o+n()*.04,v=n()*(.025+.03*i);let u=t();u<.35?_.copy(p):u<.65?_.copy(m):u<.88?_.copy(h):_.copy(g)}let y=e*3;i[y]=r,i[y+1]=s,i[y+2]=v,a[y]=_.r,a[y+1]=_.g,a[y+2]=_.b,o[e]=1+t()**2.4*2.8}let v=new F;v.setAttribute(`position`,new y(i,3)),v.setAttribute(`aColor`,new y(a,3)),v.setAttribute(`aSize`,new y(o,1)),this.interiorStars=new ce(v,this.interiorMaterial),this.interiorStars.name=`ForeignGalaxyInteriorStars`,this.interiorStars.frustumCulled=!1,this.interiorStars.visible=!1,this.interiorStarCount=r,this.assembly.add(this.interiorStars)}materializeGalaxy(e){this.activeGalaxy=e,this.activeMpc=dc(e.ra,e.dec,e.distMly);let t=Math.max(.025,Math.min(.35,e.diamKly/1e3*.5));this.activeRadiusMpc=t/3.261563777,this.rebuildVolumetricCloud(e);let n=new T(this.activeMpc[0],this.activeMpc[1],this.activeMpc[2]);this.assembly.position.copy(n),this.assembly.lookAt(0,0,0),this.assembly.rotateZ(V.degToRad(e.paDeg||0)),this.assembly.rotateX(V.degToRad(e.incDeg||45)),this.assembly.scale.setScalar(this.activeRadiusMpc),this.cloudMaterial.uniforms.uScaleRender.value=this.activeRadiusMpc*md,this.group.visible=!0}findMatchingHeroLandmark(e){let t=new Set([e.name,e.messier,e.commonName].filter(e=>typeof e==`string`&&e.trim().length>0).map(e=>e.toLowerCase().replace(/[^a-z0-9]/g,``)));return uc.find(n=>{let r=n.id.toLowerCase().replace(/[^a-z0-9]/g,``),i=n.name.toLowerCase().replace(/[^a-z0-9]/g,``);if(t.has(r))return!0;let a=Math.min(Math.abs(e.ra-n.raDeg),360-Math.abs(e.ra-n.raDeg)),o=Math.abs(e.dec-n.decDeg);for(let e of t)if(e.length>=3&&(i.includes(e)||e===i)&&a<2.5&&o<2.5)return!0;let s=Math.abs(e.distMly-n.distMly)/Math.max(.5,n.distMly);return a<.6&&o<.6&&s<.35})}flyToNamedGalaxy(e,t){U.showExtragalactic||=!0;let n=this.findMatchingHeroLandmark(e);if(n)return this.group.visible=!1,this.activeGalaxy=null,tl(n.id,t);l7()&&t7(t,!0),this.materializeGalaxy(e);let r=this.activeRadiusMpc*3.261563777,i=new T(this.activeMpc[0]*pd,this.activeMpc[1]*pd,this.activeMpc[2]*pd),a=new T(.32,.62,.72).normalize().applyEuler(this.assembly.rotation).normalize();if(U.referencePlane===`Ecliptic`){let e=new c(V.degToRad(-23.44),0,0);i.applyEuler(e),a.applyEuler(e).normalize()}let o=Math.max(.06,r*4.2)*1e6*fd,s=i.clone().addScaledVector(a,o),l=e.commonName?`${e.name} (${e.commonName})`:e.name,u=i.clone(),d=this.activeRadiusMpc*md*.45;return bc({id:`namedgal:${e.name}`,name:l,kind:e.hubble?`Galaxy (${e.hubble})`:`Galaxy`,distMly:e.distMly,diameterMly:r*2,summary:`${l} is a ${e.hubble||`distant`} galaxy located approximately ${e.distMly.toFixed(1)} million light-years away.`,getWorldPosition:e=>this.group.visible?(this.assembly.getWorldPosition(e),!0):!1,getWorldRadius:()=>d,getDistanceScene:e=>e.distanceTo(u),refocus:()=>{this.flyToNamedGalaxy(e,t)}}),Ec(t,i,s,1350),Q(`🌌 ${l} · ${e.hubble} · ${e.distMly.toFixed(1)} Mly`),!0}clear(){this.activeGalaxy=null,this.group.visible=!1}update(e){if(!U.showExtragalactic||!e.virtualCamPos){this.group.visible=!1;return}let t=e.virtualCamPos.x/pd,n=e.virtualCamPos.y/pd,r=e.virtualCamPos.z/pd,i=e.universeRotation;i?(this.tempInvQuat.setFromEuler(i).invert(),this.tempCamLocalMpc.set(t,n,r).applyQuaternion(this.tempInvQuat)):this.tempCamLocalMpc.set(t,n,r);let a=this.tempCamLocalMpc,o=Math.hypot(a.x,a.y,a.z);if(o>.35&&!hd&&!_d&&vd(),!this.activeGalaxy&&o>.5&&++this.proximityCounter%24==0){let e=au()?.findNearestProceduralGalaxy(a.x,a.y,a.z,1.5);e&&this.materializeGalaxy(e)}if(!this.activeGalaxy){this.group.visible=!1;return}i?(this.group.rotation.copy(i),this.group.position.copy(a).applyEuler(i).multiplyScalar(-1e3)):(this.group.rotation.set(0,0,0),this.group.position.set(-t*md,-n*md,-r*md)),this.group.scale.setScalar(md);let s=Math.hypot(a.x-this.activeMpc[0],a.y-this.activeMpc[1],a.z-this.activeMpc[2]),c=Math.max(8,this.activeRadiusMpc*380);if(s>c){this.group.visible=!1,s>c*1.6&&(this.activeGalaxy=null);return}this.group.visible=!0;let l=this.activeRadiusMpc*5.8;if(U.enableProceduralGalaxyStars!==!1&&s<l){if(this.ensureInteriorStars(this.activeGalaxy),this.interiorStars){let e=Math.max(0,Math.min(1,1-(s-this.activeRadiusMpc*.9)/(this.activeRadiusMpc*4.9)));this.interiorStars.visible=e>.01,this.interiorMaterial.uniforms.uFade.value=e*.95}}else this.interiorStars&&(this.interiorStars.visible=!1,this.interiorMaterial.uniforms.uFade.value=0)}getTelemetry(){return{catalogLoaded:hd!==null,namedCatalogCount:hd?.length??0,activeGalaxyId:this.activeGalaxy?.id??null,activeGalaxyName:this.activeGalaxy?.name??null,visible:this.group.visible,insideForeignStarsVisible:!!this.interiorStars?.visible,interiorStarCount:this.interiorStars?.visible?this.interiorStarCount:0}}dispose(){this.starCloud&&=(this.assembly.remove(this.starCloud),this.starCloud.geometry.dispose(),null),this.interiorStars&&=(this.assembly.remove(this.interiorStars),this.interiorStars.geometry.dispose(),null),this.bulgeMesh.geometry.dispose(),this.bulgeMesh.material.dispose(),this.cloudMaterial.dispose(),this.interiorMaterial.dispose(),this.group.parent?.remove(this.group)}},uf=null;function df(e){uf=e}function ff(){return uf}var pf=H*500;function mf(e,t){let n=V.degToRad(e),r=V.degToRad(t),i=Math.cos(r),a=i*Math.cos(n),o=i*Math.sin(n);return[a,Math.sin(r),-o]}function hf(e){let t=document.createElement(`canvas`);t.width=64,t.height=64;let n=t.getContext(`2d`);if(n.clearRect(0,0,64,64),e===`galaxy`){let e=n.createRadialGradient(32,32,0,32,32,24);e.addColorStop(0,`rgba(130, 225, 255, 0.55)`),e.addColorStop(.5,`rgba(90, 185, 255, 0.16)`),e.addColorStop(1,`rgba(0, 0, 0, 0)`),n.fillStyle=e,n.fillRect(0,0,64,64),n.save(),n.translate(32,32),n.rotate(-.45),n.strokeStyle=`rgba(155, 232, 255, 0.9)`,n.lineWidth=2,n.beginPath(),n.ellipse(0,0,17,9,0,0,Math.PI*2),n.stroke(),n.restore()}else if(e===`nebula`){let e=n.createRadialGradient(32,32,0,32,32,26);e.addColorStop(0,`rgba(255, 130, 195, 0.55)`),e.addColorStop(.5,`rgba(220, 90, 170, 0.18)`),e.addColorStop(1,`rgba(0, 0, 0, 0)`),n.fillStyle=e,n.fillRect(0,0,64,64),n.strokeStyle=`rgba(255, 160, 210, 0.9)`,n.lineWidth=2,n.beginPath(),n.moveTo(32,18),n.lineTo(46,32),n.lineTo(32,46),n.lineTo(18,32),n.closePath(),n.stroke()}else if(e===`core`){let e=n.createRadialGradient(32,32,0,32,32,28);e.addColorStop(0,`rgba(255, 220, 130, 0.75)`),e.addColorStop(.45,`rgba(255, 170, 75, 0.25)`),e.addColorStop(1,`rgba(0, 0, 0, 0)`),n.fillStyle=e,n.fillRect(0,0,64,64),n.strokeStyle=`rgba(255, 225, 145, 0.95)`,n.lineWidth=2,n.beginPath(),n.arc(32,32,12,0,Math.PI*2),n.moveTo(12,32),n.lineTo(24,32),n.moveTo(40,32),n.lineTo(52,32),n.moveTo(32,12),n.lineTo(32,24),n.moveTo(32,40),n.lineTo(32,52),n.stroke()}else{let e=n.createRadialGradient(32,32,0,32,32,24);e.addColorStop(0,`rgba(255, 215, 125, 0.5)`),e.addColorStop(.55,`rgba(240, 185, 90, 0.14)`),e.addColorStop(1,`rgba(0, 0, 0, 0)`),n.fillStyle=e,n.fillRect(0,0,64,64),n.strokeStyle=`rgba(255, 220, 135, 0.9)`,n.lineWidth=2,n.setLineDash([4,3]),n.beginPath(),n.arc(32,32,13,0,Math.PI*2),n.stroke()}let r=new ne(t);return r.needsUpdate=!0,r}async function gf(e){let t=new g;t.name=`DeepSkyObjectsGroup`,t.renderOrder=-2,t.visible=U.showDeepSky,e.add(t);let n=[];t.userData={dsoData:n};try{let e=await fetch(`/assets/deep_sky_objects.json`);if(!e.ok)throw Error(`HTTP ${e.status}`);let r=await e.json(),i={galaxy:[],nebula:[],cluster:[],core:[]};for(let e of r){let[t,r,a]=mf(e.ra,e.dec);e.dirX=t,e.dirY=r,e.dirZ=a,n.push(e),(i[e.category]||i.cluster).push(e)}for(let[e,n]of Object.entries(i)){if(n.length===0)continue;let r=new Float32Array(n.length*3);for(let e=0;e<n.length;e++){let t=n[e];r[e*3]=(t.dirX??0)*pf,r[e*3+1]=(t.dirY??0)*pf,r[e*3+2]=(t.dirZ??0)*pf}let i=new F;i.setAttribute(`position`,new y(r,3));let a=new b({size:e===`core`?28:20,sizeAttenuation:!1,map:hf(e),transparent:!0,opacity:.85,depthWrite:!1,blending:2}),o=new ce(i,a);o.name=`DSO_${e}`,o.frustumCulled=!1,t.add(o)}W.log(`Loaded ${n.length} Deep-Sky Objects (Messier 110 + Galactic landmarks)`)}catch(e){W.warn(`Failed to load Deep-Sky Objects:`,e)}return{group:t,data:n}}var _f=-32768,vf=Date.UTC(2e3,0,1,12,0,0),yf=315576e5;function bf(e){let t=new DataView(e);if(e.byteLength>=16&&t.getUint32(0,!0)===0x54535257){let n=t.getUint16(4,!0),r=t.getUint16(6,!0),i=t.getUint32(8,!0),a=t.getUint32(12,!0),o=!!(a&1);if(n!==2||r!==(o?24:16))throw Error(`Unsupported WRST star binary version=${n} stride=${r} flags=${a}`);let s=Math.floor((e.byteLength-16)/r),c=Math.min(i,s),l=new Float32Array(c*3),u=new Float32Array(c),d=new Float32Array(c),f=o?new Float32Array(c*3):void 0,p=16;for(let e=0;e<c;e++){let n=e*3;l[n]=t.getFloat32(p,!0),l[n+1]=t.getFloat32(p+4,!0),l[n+2]=t.getFloat32(p+8,!0),u[e]=t.getInt16(p+12,!0)*.001;let i=t.getInt16(p+14,!0);d[e]=i===-32768?NaN:i*.001,f&&(f[n]=t.getInt16(p+16,!0)*.1,f[n+1]=t.getInt16(p+18,!0)*.1,f[n+2]=t.getInt16(p+20,!0)*.1),p+=r}return{version:2,count:c,rawXYZ:l,mags:u,cis:d,velocitiesKmS:f}}let n=new Float32Array(e),r=Math.floor(n.length/11),i=new Float32Array(r*3),a=new Float32Array(r),o=new Float32Array(r),s=new Float32Array(r*3),c=new Float32Array(r*4);for(let e=0;e<r;e++){let t=e*11,r=e*3,l=e*4;i[r]=n[t],i[r+1]=n[t+1],i[r+2]=n[t+2],s[r]=n[t+3],s[r+1]=n[t+4],s[r+2]=n[t+5],c[l]=n[t+6],c[l+1]=n[t+7],c[l+2]=n[t+8],c[l+3]=n[t+9],a[e]=n[t+10],o[e]=NaN}return{version:1,count:r,rawXYZ:i,mags:a,cis:o,legacyRGB:s,legacyPhysics:c}}function xf(e){if(!e)return new Uint8Array;let t=atob(e),n=new Uint8Array(t.length);for(let e=0;e<t.length;e++)n[e]=t.charCodeAt(e);return n}function Sf(e){if(!e)return .65;let t=e.trim().toUpperCase();if(!t)return .65;if(t.startsWith(`D`))return .1;let n=t.match(/([OBAFGKM])\s*([0-9](?:\.[0-9])?)?/);if(!n)return .65;let r=n[1],i=(n[2]===void 0?5:Math.min(9.9,Math.max(0,parseFloat(n[2]))))/10,[a,o]={O:[-.33,-.3],B:[-.3,-.02],A:[-.02,.28],F:[.3,.56],G:[.58,.8],K:[.81,1.38],M:[1.4,2.05]}[r]??[.58,.8],s=a+(o-a)*i;return(r===`G`||r===`K`||r===`M`)&&(t.includes(`I`)||t.includes(`III`))&&(t.includes(`IA`)||t.includes(`IB`)||/\bI\b/.test(t)?s+=.25:(t.includes(`III`)||t.includes(`II`))&&(s+=.12)),Math.max(-.35,Math.min(2.2,s))}function Cf(e){let t=Number.isFinite(e)?e:.65;t<-.4&&(t=-.4),t>2&&(t=2);let n=1,r=1,i=1;if(t<0){let e=(t+.4)/.4;n=.62+.34*e,r=.74+.24*e,i=1}else if(t<.4){let e=t/.4;n=.96+.04*e,r=.98+.02*e,i=1-.04*e}else if(t<.85){let e=(t-.4)/.45;n=1,r=1-.12*e,i=.96-.36*e}else{let e=Math.min(1,(t-.85)/1.15);n=1,r=.88-.44*e,i=.6-.56*e}return[n,r,i]}function wf(e){let t=Number.isFinite(e)?Math.max(-.35,Math.min(2.15,e)):.65;return 4600*(1/(.92*t+1.7)+1/(.92*t+.62))}function Tf(e){let t=Math.log10(Math.max(2400,Math.min(45e3,e)));if(t>=3.9){let e=t-3.9;return-.1-3*e-4.2*e*e}if(t>=3.7){let e=t-3.81;return-.02-2.4*e*e}let n=3.7-t;return-.25-4.8*n-16*n*n}function Ef(e,t,n,r){let i=Math.max(t,.1),a=e-5*(Math.log10(i)-1),o=wf(Number.isFinite(n)?n:Sf(r)),s=10**((4.74-(a+Tf(o)))/2.5),c=10**((4.83-a)/2.5),l=5778/o,u=Math.sqrt(Math.max(s,1e-8))*l*l,d=(r||``).trim().toUpperCase(),f;return f=d.startsWith(`D`)&&u<.08?.6:d.includes(`IA`)||d.includes(`IB`)||/\bI\b/.test(d)||s>2e3&&o<6500?Math.min(45,Math.max(5,s**.25*1.15)):d.includes(`III`)||d.includes(`II`)||u>5&&o<6e3?Math.min(12,Math.max(.85,s**.26)):s<.03?(s/.23)**(1/2.3):s<16?s**.25:s<32e3?(s/1.4)**(1/3.5):Math.min(80,(s/3200)**.5*20),{distancePc:i,absMag:a,luminosity:Number.isFinite(s)?s:c,temperature:o,radius:Number.isFinite(u)?u:1,mass:Math.max(.075,Math.min(120,Number.isFinite(f)?f:1))}}var ep=null,tp=null;function np(){return ep?Promise.resolve(ep):tp||=fetch(`/assets/data/gaia_dr4_binaries.json`).then(e=>{if(!e.ok)throw Error(`HTTP ${e.status}`);return e.json()}).then(e=>ep=e.systems||[]).catch(e=>(W.warn(`[BinaryStarOrbits] Failed to load gaia_dr4_binaries.json:`,e),tp=null,[]))}function rp(){return ep||[]}function ip(e,t,n,r,i,a,o){let s=Math.max(0,Math.min(.96,n)),c=e%(Math.PI*2);c>Math.PI&&(c-=Math.PI*2),c<-Math.PI&&(c+=Math.PI*2);let l=c+s*Math.sin(c);for(let e=0;e<6;e++){let e=l-s*Math.sin(l)-c,t=1-s*Math.cos(l),n=e/Math.max(1e-6,t);if(l-=n,Math.abs(n)<1e-7)break}let u=t*(Math.cos(l)-s),d=t*Math.sqrt(Math.max(0,1-s*s))*Math.sin(l),f=V.degToRad(r),p=V.degToRad(i),m=V.degToRad(a),h=Math.cos(m),g=Math.sin(m),_=Math.cos(p),v=Math.sin(p),y=Math.cos(f),b=Math.sin(f),x=h*_-g*v*y,S=g*_+h*v*y,C=v*b,w=-h*v-g*_*y,T=-g*v+h*_*y,E=_*b;return o.set(u*x+d*w,u*C+d*E,-(u*S+d*T))}var ap=`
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
`,op=`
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
`,sp=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float scaleX = length(modelMatrix[0].xyz);
    mvCenter.xy += position.xy * scaleX;
    gl_Position = projectionMatrix * mvCenter;
  }
`,cp=`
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
`,lp=`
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
`;function up(e){let t=new g;t.name=e;let n={uTime:{value:0},uCoreColor:{value:new L(0xffffff)},uMidColor:{value:new L(0xffd268)},uLimbColor:{value:new L(0xf27b18)},uCellFreq:{value:10}},r=new z(new Ce(1,48,48),new R({uniforms:n,vertexShader:ap,fragmentShader:op}));r.frustumCulled=!1,t.add(r);let i={uColor:{value:new L(0xffaa38)},uOpacity:{value:.85}},a=new z(new ue(6.8,6.8),new R({uniforms:i,vertexShader:sp,fragmentShader:lp,transparent:!0,blending:2,depthWrite:!1}));return a.frustumCulled=!1,a.raycast=()=>{},t.add(a),{group:t,sphere:r,halo:a,starUniforms:n,haloUniforms:i}}function dp(e,t){let n=t.isWhiteDwarf?{coreColor:new L(0xffffff),midColor:new L(0xd2e8ff),limbColor:new L(7189759),spotColor:new L(4885472),coronaColor:new L(9817343),cellFreq:16,spotStrength:.05,boilSpeed:.45,limbPower:1.4,defaultSolarRadii:.35}:vh(t.spec,t.tempK);return e.starUniforms.uCoreColor.value.copy(n.coreColor),e.starUniforms.uMidColor.value.copy(n.midColor),e.starUniforms.uLimbColor.value.copy(n.limbColor),e.starUniforms.uCellFreq.value=n.cellFreq,e.haloUniforms.uColor.value.copy(n.coronaColor),n}var fp=class{name=`binaryStarOrbits`;group;barycenterAnchor;primaryPair;secondaryPair;bhBillboard;bhUniforms={uTime:{value:0}};orbitLine1;orbitLine2;activeSystem=null;hasBeenApproached=!1;baryLocalEq=new T;baryWorldPos=new T;lastUniverseRot=new c;tempRelAu=new T;orbitVisualScale=50;primarySceneRadius=6;secondarySceneRadius=4;constructor(e){this.group=new g,this.group.name=`BinaryStarOrbitsGroup`,this.group.visible=!1,e.add(this.group),this.barycenterAnchor=new z(new Ce(1,8,8),new pe({visible:!1})),this.barycenterAnchor.name=`BinaryBarycenterAnchor`,this.barycenterAnchor.userData.getVirtualPosition=()=>this.baryLocalEq.clone().applyEuler(this.lastUniverseRot),this.group.add(this.barycenterAnchor),this.primaryPair=up(`BinaryPrimary`),this.secondaryPair=up(`BinarySecondary`),this.group.add(this.primaryPair.group),this.group.add(this.secondaryPair.group),this.bhBillboard=new z(new ue(5.5,5.5),new R({uniforms:this.bhUniforms,vertexShader:sp,fragmentShader:cp,transparent:!0,depthWrite:!1})),this.bhBillboard.name=`GaiaBlackHoleLens`,this.bhBillboard.frustumCulled=!1,this.bhBillboard.visible=!1,this.group.add(this.bhBillboard);let t=e=>{let t=new F;t.setAttribute(`position`,new B(new Float32Array(384),3));let n=new E({color:e,transparent:!0,opacity:.42,depthWrite:!1}),r=new te(t,n);return r.frustumCulled=!1,r};this.orbitLine1=t(8177919),this.orbitLine2=t(0xffb86c),this.group.add(this.orbitLine1),this.group.add(this.orbitLine2)}activateSystem(e){this.activeSystem=e,this.hasBeenApproached=!1,this.baryLocalEq.set(e.x*H,e.z*H,-e.y*H);let t=dp(this.primaryPair,e.primary),n=!!(e.secondary.isBlackHole||e.kind===`black_hole`),r=Math.max(.25,e.semiMajorAxisAU||2),i=r<=30?Math.max(85,r*50):(30+(r-30)**.65*6.5)*50;this.orbitVisualScale=i/r;let a=i*Math.max(.14,1-e.ecc),o=Math.max(12,a*.28),s=i*.068,c=Math.max(s,6*Math.max(U.sunScale,.5)),l=Math.max(.65,Math.min(2.4,Math.max(.1,e.primary.radius||t.defaultSolarRadii)**.32));if(this.primarySceneRadius=Math.min(o,c*l),this.primaryPair.group.scale.setScalar(this.primarySceneRadius),n)this.secondaryPair.group.visible=!1,this.bhBillboard.visible=!0,this.secondarySceneRadius=Math.min(Math.max(o*1.45,i*.14),i*.22),this.bhBillboard.scale.setScalar(this.secondarySceneRadius),this.orbitLine1.material.color.setHex(9228543),this.orbitLine2.material.color.setHex(0xb48cff);else{this.bhBillboard.visible=!1,this.secondaryPair.group.visible=!0;let t=dp(this.secondaryPair,e.secondary),n=e.secondary.isWhiteDwarf?this.primarySceneRadius*.42:c*Math.max(.55,Math.min(2.2,Math.max(.1,e.secondary.radius||t.defaultSolarRadii)**.32));this.secondarySceneRadius=Math.min(o,Math.max(i*.032,n)),this.secondaryPair.group.scale.setScalar(this.secondarySceneRadius),this.orbitLine1.material.color.setHex(8177919),this.orbitLine2.material.color.setHex(0xffb86c)}this.rebuildOrbitEllipses(e),this.group.visible=U.enableBinaryStarOrbits!==!1;let u=Math.max(i*.52,this.primarySceneRadius*3.5);return{mesh:this.barycenterAnchor,data:{name:e.name,radius:u},type:`star`}}tryActivateForStar(e,t){if(U.enableBinaryStarOrbits===!1)return!1;let n=rp();if(n.length===0)return!1;let r=(e||``).trim().toLowerCase(),i=n.find(e=>t&&e.hip===t||r&&(e.matchStarName?.toLowerCase()===r||e.name.toLowerCase()===r||e.id===r));return i?(this.activateSystem(i),!0):!1}clear(){this.activeSystem=null,this.hasBeenApproached=!1,this.group.visible=!1}rebuildOrbitEllipses(e){let t=Math.max(.08,e.primary.mass),n=Math.max(.08,e.secondary.mass),r=t+n,i=n/r,a=t/r,o=this.orbitLine1.geometry.getAttribute(`position`),s=this.orbitLine2.geometry.getAttribute(`position`),c=o.count,l=new T;for(let t=0;t<c;t++){ip(t/c*Math.PI*2,e.semiMajorAxisAU,e.ecc,e.incDeg,e.omegaDeg,e.OmegaDeg,l);let n=l.x*this.orbitVisualScale,r=l.y*this.orbitVisualScale,u=l.z*this.orbitVisualScale;o.setXYZ(t,-n*i,-r*i,-u*i),s.setXYZ(t,n*a,r*a,u*a)}o.needsUpdate=!0,s.needsUpdate=!0}update(e){if(e.universeRotation&&this.lastUniverseRot.copy(e.universeRotation),!this.activeSystem||U.enableBinaryStarOrbits===!1||!e.virtualCamPos){this.group.visible=!1;return}this.baryWorldPos.copy(this.baryLocalEq),e.universeRotation&&(this.baryWorldPos.applyEuler(e.universeRotation),this.group.rotation.copy(e.universeRotation)),this.group.position.subVectors(this.baryWorldPos,e.virtualCamPos);let t=this.group.position.length(),n=Math.max(this.activeSystem.semiMajorAxisAU*this.orbitVisualScale*45,17500);if(t>n){this.group.visible=!1,this.hasBeenApproached&&t>n*6&&(this.activeSystem=null,this.hasBeenApproached=!1);return}this.hasBeenApproached=!0,this.group.visible=!0;let r=this.activeSystem,i=2e3+(e.date.getTime()-vf)/yf,a=Math.max(.01,r.periodDays/365.25);ip((i-r.tPeriYear)/a*Math.PI*2,r.semiMajorAxisAU,r.ecc,r.incDeg,r.omegaDeg,r.OmegaDeg,this.tempRelAu);let o=Math.max(.08,r.primary.mass),s=Math.max(.08,r.secondary.mass),c=o+s,l=s/c,u=o/c,d=this.tempRelAu.x*this.orbitVisualScale,f=this.tempRelAu.y*this.orbitVisualScale,p=this.tempRelAu.z*this.orbitVisualScale;if(this.primaryPair.group.position.set(-d*l,-f*l,-p*l),r.secondary.isBlackHole||r.kind===`black_hole`?this.bhBillboard.position.set(d*u,f*u,p*u):this.secondaryPair.group.position.set(d*u,f*u,p*u),!U.stop&&U.simulationSpeed!==0){let t=Math.min(e.delta,.1),n=t*(.35+.25*Math.log10(1+Math.abs(U.simulationSpeed)));this.primaryPair.starUniforms.uTime.value+=n,this.secondaryPair.starUniforms.uTime.value+=n,this.bhUniforms.uTime.value+=t*1.1}}getTelemetry(){return{catalogLoaded:ep!==null,catalogCount:ep?.length??0,activeSystemId:this.activeSystem?.id??null,activeSystemName:this.activeSystem?.name??null,activeKind:this.activeSystem?.kind??null,visible:this.group.visible}}dispose(){this.primaryPair.sphere.geometry.dispose(),this.primaryPair.sphere.material.dispose(),this.primaryPair.halo.geometry.dispose(),this.primaryPair.halo.material.dispose(),this.secondaryPair.sphere.geometry.dispose(),this.secondaryPair.sphere.material.dispose(),this.secondaryPair.halo.geometry.dispose(),this.secondaryPair.halo.material.dispose(),this.bhBillboard.geometry.dispose(),this.bhBillboard.material.dispose(),this.orbitLine1.geometry.dispose(),this.orbitLine1.material.dispose(),this.orbitLine2.geometry.dispose(),this.orbitLine2.material.dispose(),this.barycenterAnchor.geometry.dispose(),this.barycenterAnchor.material.dispose(),this.group.parent?.remove(this.group)}},pp=null;function mp(e){pp=e}function hp(){return pp}var Y=H/3.261563777,gp=26670,_p=[-.0548755604,-.8734370902,-.4838350155],vp=[.4941094279,-.44482963,.7469822445],yp=[-.867666149,-.1980763734,.4559837762];function bp(){let e=gp,t=e*_p[0]+-65*yp[0],n=e*_p[1]+-65*yp[1],r=e*_p[2]+-65*yp[2];return new T(t*Y,r*Y,-n*Y)}function xp(){return new T(yp[0],yp[2],-yp[1]).normalize()}function Sp(e,t){let n=Math.cos(-t),r=Math.sin(-t),i=e.x,a=e.y*n-e.z*r,o=e.y*r+e.z*n,s=i/Y,c=-o/Y,l=a/Y,u=s*_p[0]+c*_p[1]+l*_p[2],d=s*vp[0]+c*vp[1]+l*vp[2],f=s*yp[0]+c*yp[1]+l*yp[2];return{gx:u-gp,gy:d,gz:f+65}}function Cp(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}function wp(e){let t=Math.max(1e-7,e()),n=e();return Math.sqrt(-2*Math.log(t))*Math.cos(2*Math.PI*n)}function Tp(e,t,n,r,i){let a=e+gp,o=t,s=n-65,c=a*_p[0]+o*vp[0]+s*yp[0],l=a*_p[1]+o*vp[1]+s*yp[1],u=a*_p[2]+o*vp[2]+s*yp[2];r[i]=c*Y,r[i+1]=u*Y,r[i+2]=-l*Y}function Ep(e,t,n,r,i,a,o,s){let c=e/24*Math.PI*2,l=V.degToRad(t),u=Math.cos(l)*Math.cos(c)*n+r,d=Math.cos(l)*Math.sin(c)*n+i,f=Math.sin(l)*n+a;o[s]=u*Y,o[s+1]=f*Y,o[s+2]=-d*Y}var em=`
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
`,tm=`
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
`,nm=`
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
`,rm=`
  varying vec3 vColor;
  varying float vAlpha;
  varying float vDesiredPt;
  varying float vRenderPt;

  ${sl}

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
`;function im(e,t,n){let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)}function am(e){let t=new g;t.name=`MilkyWay3D`,t.visible=!1,e.add(t);let n=Cp(421984),r=new L(0xfff4d6),i=new L(0xffc97a),a=new L(0xbcd8ff),o=new L(7186687),s=new L(0xff6b9d),c=new L(0x9fc2ff),l=new L,u=V.degToRad(28),d=Math.cos(u),f=Math.sin(u),p=e=>{let t=n();if(t<.14){let t=n()**1.75*14e3,a=n()*Math.PI*2,o=Math.cos(a)*t*1.6,s=Math.sin(a)*t*.54,c=o*d-s*f,u=o*f+s*d,p=1100+2500*Math.exp(-t/5500),m=wp(n)*p*.55,h=Math.exp(-t/4800);return l.copy(i).lerp(r,h),{x:c,y:u,z:m,col:l,alpha:e?.03+.052*h:.24+.34*h,sizeLy:e?3800+4200*(1-h*.45):1.3+1.4*h}}if(t<.2){let t=wp(n)*.42,r=Math.PI-t*.58,i=gp*Math.exp((Math.PI-r)/3.65),c=wp(n)*1250,u=Math.max(12e3,i+c),d=Math.cos(r)*u,f=Math.sin(r)*u,p=wp(n)*420,m=n()<.09,h=Math.exp(-t*t*1.4);return l.copy(m?s:a).lerp(o,n()*.35),{x:d,y:f,z:p,col:l,alpha:e?(m?.075:.042)*h:(.35+n()*.45)*h,sizeLy:e?m?2100:3800:1.2+n()*1.3}}if(t<.94){let t=Math.floor(n()*4),r=t===0||t===2,c=n()**.72,d=6800+c*48200,f=Math.PI*.5*t+u+.15-Math.log(d/6800)*3.65,p=(.095+.165*c)*(r?.88:1.1),m=wp(n)*p,h=wp(n)*(950+2300*c),g=Math.max(4800,d+h),_=Math.cos(f+m)*g,v=Math.sin(f+m)*g,y=wp(n)*(400+580*c),b=n()<.08&&c>.1&&c<.88;if(b)l.copy(s);else{let e=Math.exp(-c*2.1);l.copy(o).lerp(a,.52).lerp(i,e*.68)}let x=r?1:.78,S=1-im(.68,1,c)*.68;return{x:_,y:v,z:y,col:l,alpha:e?(b?.165:.105)*x*S:(.48+.78*n())*x*S,sizeLy:e?b?2200:4600+3800*c:1.2+1.8*n()**1.8}}let c=n()**.7*56e3,p=n()*Math.PI*2,m=Math.cos(p)*c,h=Math.sin(p)*c,g=wp(n)*(1600+4500*Math.exp(-c/2e4));return l.copy(i).lerp(o,Math.min(1,c/42e3)),{x:m,y:h,z:g,col:l,alpha:e?.032:.25+.4*n(),sizeLy:e?7200:1.1+n()*.9}},m=4400,h=4750,_=new Float32Array(h*3),v=new Float32Array(h*3),y=new Float32Array(h),b=new Float32Array(h);for(let e=0;e<m;e++){let t=p(!0);Tp(t.x,t.y,t.z,_,e*3),v[e*3]=t.col.r,v[e*3+1]=t.col.g,v[e*3+2]=t.col.b,y[e]=t.sizeLy*Y,b[e]=t.alpha}for(let e=0;e<230;e++){let t=m+e,r=e<16,i=r?1200:3800;Ep(5.39,-69.76,163e3,wp(n)*i,wp(n)*i,wp(n)*i*.65,_,t*3);let a=r?s:c;v[t*3]=a.r,v[t*3+1]=a.g,v[t*3+2]=a.b,y[t]=(r?2200:4e3)*Y,b[t]=r?.14:.095}for(let e=0;e<120;e++){let t=4630+e;Ep(.88,-72.83,2e5,wp(n)*2300,wp(n)*2300,wp(n)*1600,_,t*3),v[t*3]=c.r,v[t*3+1]=c.g,v[t*3+2]=c.b,y[t]=3300*Y,b[t]=.088}let x=new F;x.setAttribute(`position`,new B(_,3)),x.setAttribute(`aColor`,new B(v,3)),x.setAttribute(`aSize`,new B(y,1)),x.setAttribute(`aAlpha`,new B(b,1));let S={uFade:{value:0},uBrightness:{value:U.milkyWayBrightness},uPixelRatio:{value:Math.min(window.devicePixelRatio||1,2)},uScalePx:{value:780}},C=new R({uniforms:S,vertexShader:em,fragmentShader:tm,transparent:!0,depthWrite:!1,depthTest:!1,blending:2}),w=new ce(x,C);w.name=`MilkyWay3DNebulae`,w.frustumCulled=!1,w.renderOrder=-6,t.add(w);let T=52e3,E=55e3,D=new Float32Array(E*3),O=new Float32Array(E*3),k=new Float32Array(E),A=new Float32Array(E);for(let e=0;e<T;e++){let t=p(!1);Tp(t.x,t.y,t.z,D,e*3),O[e*3]=t.col.r,O[e*3+1]=t.col.g,O[e*3+2]=t.col.b,k[e]=t.sizeLy,A[e]=t.alpha}for(let e=0;e<2e3;e++){let t=T+e;Ep(5.39,-69.76,163e3,wp(n)*4200,wp(n)*4200,wp(n)*2600,D,t*3);let r=n()<.08?s:c;O[t*3]=r.r,O[t*3+1]=r.g,O[t*3+2]=r.b,k[t]=1.2+n()*1.3,A[t]=.55+n()*.65}for(let e=0;e<1e3;e++){let t=54e3+e;Ep(.88,-72.83,2e5,wp(n)*2400,wp(n)*2400,wp(n)*1600,D,t*3),O[t*3]=c.r,O[t*3+1]=c.g,O[t*3+2]=c.b,k[t]=1.15+n()*1.2,A[t]=.5+n()*.6}let j=new F;j.setAttribute(`position`,new B(D,3)),j.setAttribute(`aColor`,new B(O,3)),j.setAttribute(`aSize`,new B(k,1)),j.setAttribute(`aAlpha`,new B(A,1));let M={uFade:{value:0},uBrightness:{value:U.milkyWayBrightness},uPixelRatio:{value:Math.min(window.devicePixelRatio||1,2)}},N=new R({uniforms:M,vertexShader:nm,fragmentShader:rm,transparent:!0,depthWrite:!1,depthTest:!1,blending:2}),P=new ce(j,N);P.name=`MilkyWay3DStars`,P.frustumCulled=!1,P.renderOrder=-5,t.add(P);let ee=0,te=()=>{t.visible=U.showMilkyWay&&U.milkyWayBrightness>.001&&ee>.001};return{group:t,updateDistance(e,t,n,r=!1){ee=im(800,12e3,e);let i=1;if(n){let e=Math.abs(n.gz),t=Math.hypot(n.gx,n.gy),r=im(900,8500,e),a=im(42e3,68e3,t);i=.09+.91*Math.max(r,a)}r&&(i=Math.min(i,.08));let a=Math.min(t||1,2);S.uFade.value=ee*i,S.uPixelRatio.value=a,S.uScalePx.value=Math.max(window.innerHeight*1.15,620),M.uFade.value=ee*(r?.42:1),M.uPixelRatio.value=a,te()},setVisible(e){U.showMilkyWay=e,te()},setBrightness(e){U.milkyWayBrightness=e,S.uBrightness.value=e,M.uBrightness.value=e,te()}}}var om=26670,sm=1050,cm=28*Math.PI/180,lm=Math.cos(cm),um=Math.sin(cm),dm=3.65,fm=6800;function pm(e,t,n){let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)}function mm(e,t,n,r){let i=e*0x9e3779b1^0x85ebca6b;return i=Math.imul(i^(t|0),0xc2b2ae35),i^=i>>>16,i=Math.imul(i^(n|0),668265263),i^=i>>>15,i=Math.imul(i^(r|0),374761393),(i^=i>>>13)>>>0||1}function hm(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}function gm(e,t,n){let r=e+om,i=t,a=n-65,o=Math.hypot(r,i,a);if(o<=540)return{density:0,bulgeWeight:0,armWeight:0,diskWeight:0,haloWeight:0,sunExclusion:0};let s=pm(540,sm,o),c=Math.hypot(e,t),l=Math.hypot(c,n),u=Math.abs(n);if(l>76e3||u>36e3)return{density:0,bulgeWeight:0,armWeight:0,diskWeight:0,haloWeight:0,sunExclusion:s};let d=e*lm+t*um,f=-e*um+t*lm,p=Math.hypot(d/13200,f/4600,n/2900),m=Math.exp(-p*1.85)*1.45,h=Math.hypot(c/4200,n/2600),g=m+Math.exp(-h*1.6)*2.1,_=1-pm(46e3,62e3,c),v=Math.exp(-c/14500)*Math.exp(-u/580)*.65*_+Math.exp(-c/18500)*Math.exp(-u/2100)*.22*_,y=0;if(c>4500&&c<58e3&&u<2400){let n=Math.atan2(t,e),r=Math.log(c/fm)*dm,i=Math.exp(-u/380),a=pm(4500,8200,c)*(1-pm(42e3,57e3,c))*Math.exp(-(c-8e3)/28e3),o=0;for(let e=0;e<4;e++){let t=e===0||e===2,i=(n-(Math.PI*.5*e+cm+.15-r))%(Math.PI*2);i>Math.PI&&(i-=Math.PI*2),i<-Math.PI&&(i+=Math.PI*2);let a=t?.24:.29,s=t?1.15:.85,c=Math.exp(-(i*i)/(2*a*a))*s;c>o&&(o=c)}let s=(n-Math.PI)%(Math.PI*2);if(s>Math.PI&&(s-=Math.PI*2),s<-Math.PI&&(s+=Math.PI*2),Math.abs(s)<.7){let e=c-om*Math.exp(-s/dm),t=Math.exp(-(e*e)/512e4)*Math.exp(-(s*s)/(.56*.28))*.72;t>o&&(o=t)}y=o*i*a*1.15}let b=1-pm(52e3,74e3,l),x=.065/(1+(l/14e3)**2.4)*b,S=g+y+v+x;if(S<1e-4)return{density:0,bulgeWeight:0,armWeight:0,diskWeight:0,haloWeight:0,sunExclusion:s};let C=1/S;return{density:S*s,bulgeWeight:g*C,armWeight:y*C,diskWeight:v*C,haloWeight:x*C,sunExclusion:s}}function _m(e,t,n){let r=e(),i=Math.min(9,Math.floor(e()*10)),a,o,s,c=e(),l=c<t.armWeight,u=!l&&c<t.armWeight+t.bulgeWeight,d=!l&&!u&&c>1-t.haloWeight;n?l?r<.04?(a=`O${Math.max(4,i)}Ia`,o=-.31+e()*.06,s=-6.2+e()*1.4):r<.28?(a=`B${i}V`,o=-.26+i/10*.24,s=-3.4+i/10*2.8+(e()-.5)*.7):r<.62?(a=`A${i}V`,o=-.01+i/10*.29,s=.2+i/10*2+(e()-.5)*.6):r<.84?(a=`F${i}V`,o=.3+i/10*.26,s=2.1+i/10*1.4+(e()-.5)*.5):r<.96?(a=`K${i}III`,o=.95+i/10*.55,s=-.3+e()*1.5):(a=`M${Math.min(5,i)}Ib`,o=1.65+e()*.35,s=-5.2+e()*1.5):u||d?r<.56?(a=`K${i}III`,o=.92+i/10*.58,s=-.4+e()*1.6):r<.78?(a=`M${Math.min(6,i)}III`,o=1.45+e()*.45,s=-1.2+e()*1.4):r<.93?(a=`G${i}III`,o=.68+i/10*.24,s=.4+e()*1.2):(a=`A${i}III`,o=.02+e()*.22,s=.3+e()*1.1):r<.24?(a=`A${i}V`,o=0+i/10*.28,s=.4+i/10*1.9):r<.55?(a=`F${i}V`,o=.3+i/10*.26,s=2.1+i/10*1.4):r<.88?(a=`K${i}III`,o=.9+i/10*.55,s=-.2+e()*1.4):(a=`G${i}III`,o=.65+i/10*.25,s=.5+e()*1):l&&r<.14?(a=r<.03?`B${i}V`:`A${i}V`,o=r<.03?-.24+i/10*.22:-.01+i/10*.29,s=r<.03?-2.2+e()*2.2:.6+e()*1.8):(u||d)&&r<.28?(a=r<.2?`K${i}III`:`M${Math.min(5,i)}III`,o=r<.2?.95+i/10*.5:1.48+e()*.42,s=-.5+e()*1.8):r<.24?(a=`F${i}V`,o=.3+i/10*.26,s=2.4+i/10*1.8):r<.52?(a=`G${i}V`,o=.58+i/10*.22,s=4.2+i/10*1.6):r<.82?(a=`K${i}V`,o=.82+i/10*.54,s=5.8+i/10*2.2):r<.97?(a=`M${Math.min(6,i)}V`,o=1.4+i/10*.55,s=8.2+e()*3.5):(a=`DA${Math.max(1,i)}`,o=.02+e()*.22,s=10.5+e()*2.2);let f=Ef(s,10,o,a);return{absMag:s,bv:o,spectralType:a,tempK:wf(o),radiusSolar:f.radius,massSolar:f.mass}}function vm(e,t,n,r,i,a){return`${a.bulgeWeight>=.45?`Sgr-Core`:a.armWeight>=.38?`MW-Arm`:a.haloWeight>=.45?`MW-Halo`:`MW-Disk`} WRG-${((mm(e,t,n,r)^i*0x9e3779b1)>>>0).toString(36).toUpperCase().slice(0,5).padStart(5,`0`)}`}var ym=[{name:`Aries`,index:0},{name:`Taurus`,index:1},{name:`Gemini`,index:2},{name:`Cancer`,index:3},{name:`Leo`,index:4},{name:`Virgo`,index:5},{name:`Libra`,index:6},{name:`Scorpio`,index:7},{name:`Sagittarius`,index:8},{name:`Capricorn`,index:9},{name:`Aquarius`,index:10},{name:`Pisces`,index:11}],bm=[`Ari`,`Tau`,`Gem`,`Cnc`,`Leo`,`Vir`,`Lib`,`Sco`,`Sgr`,`Cap`,`Aqr`,`Psc`],xm=new P,Sm=class e{bounds;capacity;points;children;divided;constructor(e,t=64){this.bounds=e,this.capacity=t,this.points=[],this.children=null,this.divided=!1}insert(e){return this.bounds.containsPoint(e.position)?this.points.length<this.capacity&&!this.divided?(this.points.push(e),!0):(this.divided||this.subdivide(),this.children?this.children[0].insert(e)||this.children[1].insert(e)||this.children[2].insert(e)||this.children[3].insert(e)||this.children[4].insert(e)||this.children[5].insert(e)||this.children[6].insert(e)||this.children[7].insert(e):!1):!1}subdivide(){let t=this.bounds.min,n=this.bounds.max,r=new T().addVectors(t,n).multiplyScalar(.5),i=[new P(t,r),new P(new T(r.x,t.y,t.z),new T(n.x,r.y,r.z)),new P(new T(t.x,t.y,r.z),new T(r.x,r.y,n.z)),new P(new T(r.x,t.y,r.z),new T(n.x,r.y,n.z)),new P(new T(t.x,r.y,t.z),new T(r.x,n.y,r.z)),new P(new T(r.x,r.y,t.z),new T(n.x,n.y,r.z)),new P(new T(t.x,r.y,r.z),new T(r.x,n.y,n.z)),new P(r,n)];this.children=i.map(t=>new e(t,this.capacity)),this.divided=!0;for(let e of this.points)for(let t of this.children)if(t.insert(e))break;this.points=[]}queryRay(e,t=0,n=[]){if(t>0){if(xm.copy(this.bounds).expandByScalar(t),!e.intersectsBox(xm))return n}else if(!e.intersectsBox(this.bounds))return n;if(this.points.length>0)for(let e of this.points)n.push(e);if(this.children)for(let r of this.children)r.queryRay(e,t,n);return n}},Cm=1022712165e-15*H;function wm(e){return`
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
      float desiredPt = clamp(starSize * uSizeScale * fovFactor * uPixelRatio, 0.48, 26.0 * uPixelRatio);
      float renderPt = max(desiredPt, 5.2);
      vDesiredPt = desiredPt;
      vRenderPt = renderPt;
      gl_PointSize = renderPt;
    }
  `}var Tm=`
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

  ${sl}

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

    // Preserve bimodal saturation pop on bright stars while keeping faint K/M dwarfs naturally crisp & neutral
    vec3 col = vColor * uBrightness * uExposureBoost;
    float satWeight = 1.0 - smoothstep(5.5, 10.5, vMag) * 0.85;
    float effSat = uSaturation * satWeight;
    if (effSat > 0.03) {
      float bias = col.r - col.b;
      float biasWeight = smoothstep(0.015, 0.20, abs(bias));
      float strength = effSat * 0.5 * biasWeight;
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
      col = mix(vec3(lum), col, 1.0 + effSat * 0.3);
      float oldMax = max(orig.r, max(orig.g, orig.b));
      float newMax = max(col.r, max(col.g, col.b));
      if (newMax > 0.001) {
        col *= (oldMax / newMax);
      }
      col *= (1.0 + 0.08 * satWeight);
    }

    // White-hot saturation in the very center of bright stars (realistic sensor/eye blooming)
    vec3 finalRgb = mix(col, max(col, vec3(1.0) * uBrightness * 0.75 * min(uExposureBoost, 1.0)), core * 0.55 * brightFactor);
    if (vAtmoRedden > 0.005) {
      finalRgb *= mix(vec3(1.0), vec3(1.12, 0.86, 0.62), vAtmoRedden);
    }
    gl_FragColor = vec4(finalRgb * psf * vAtmoAtten, uOpacity * clamp(psf * vAtmoAtten, 0.0, 1.0));
  }
`,Em=`
  attribute vec3 velocity;
  uniform float uDeltaYears;

  void main() {
    vec3 displaced = position + velocity * uDeltaYears;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`,eh=`
  uniform vec3 uColor;
  uniform float uOpacity;

  void main() {
    gl_FragColor = vec4(uColor, uOpacity);
  }
`,th=`whiterabbit:stars-changed`,nh=[{id:0,file:`stars_data_0.bin`,meta:`stars_meta_0.json`,minMagTrigger:-1/0,pickable:!0},{id:1,file:`stars_data_1.bin`,meta:`stars_meta_1.json`,minMagTrigger:6.5,pickable:!0},{id:2,file:`stars_data_2.bin`,meta:`stars_meta_2.json`,minMagTrigger:8,pickable:!0},{id:3,file:`stars_data_3.bin`,meta:`stars_meta_3.json`,minMagTrigger:9.5,pickable:!1},{id:4,file:`stars_data_4.bin`,meta:`stars_meta_4.json`,minMagTrigger:10.5,pickable:!1},{id:5,file:`stars_data_5.bin`,minMagTrigger:11,pickable:!1,remote:!0},{id:6,file:`stars_data_6.bin`,minMagTrigger:11.6,pickable:!1,remote:!0},{id:7,file:`stars_data_7.bin`,minMagTrigger:12.1,pickable:!1,remote:!0},{id:8,file:`stars_data_8.bin`,minMagTrigger:12.5,pickable:!1,remote:!0}],rh=class{scene;starsGroup;chunks;allStarData;brightness;currentBrightness;currentLimit;saturation;brightnessUniform;opacityUniform;sizeScaleUniform;saturationUniform;fovScaleUniform;pixelRatioUniform;deltaYearsUniform;skyZenithUniform;skyAtmoStrengthUniform;skyBortleUniform;skyTimeUniform;telescopeMagGainUniform;exposureBoostUniform;lastFov=60;lastEpochMs=NaN;lastProperMotionEnabled=!0;loadingChunks;hydratedMetaChunks;constructor(e){this.scene=e,this.starsGroup=new g,this.starsGroup.name=`StarsGroup`,this.starsGroup.renderOrder=-1,this.scene.add(this.starsGroup),this.chunks=new Map,this.allStarData=[],this.starsGroup.userData={starData:this.allStarData,manager:this},this.brightness=U.starBrightness,this.currentBrightness=this.brightness,this.currentLimit=U.magnitudeLimit??6,this.saturation=U.starSaturation===void 0?1:U.starSaturation,this.brightnessUniform={value:1.2},this.opacityUniform={value:.9},this.sizeScaleUniform={value:1},this.saturationUniform={value:this.saturation},this.fovScaleUniform={value:1},this.pixelRatioUniform={value:typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1},this.deltaYearsUniform={value:0},this.skyZenithUniform={value:new T(0,1,0)},this.skyAtmoStrengthUniform={value:0},this.skyBortleUniform={value:3},this.skyTimeUniform={value:0},this.telescopeMagGainUniform={value:0},this.exposureBoostUniform={value:1},this.applyBrightness(this.currentBrightness),this.setEpoch(U.date),this.loadingChunks=new Set,this.hydratedMetaChunks=new Set}setEpoch(e){let t=U.enableProperMotion!==!1,n=e.getTime();(t!==this.lastProperMotionEnabled||n!==this.lastEpochMs)&&(this.lastProperMotionEnabled=t,this.lastEpochMs=n,this.deltaYearsUniform.value=t?(n-vf)/yf:0)}setFov(e){if(Math.abs(e-this.lastFov)<.05)return;this.lastFov=e;let t=Math.tan(V.degToRad(30)),n=Math.tan(V.degToRad(Math.max(5,Math.min(120,e))*.5)),r=(t/Math.max(n,.02))**.25;this.fovScaleUniform.value=Math.max(.55,Math.min(1.65,r))}setSkyAtmosphereParams(e,t,n,r){e&&this.skyZenithUniform.value.copy(e),this.skyAtmoStrengthUniform.value=Math.max(0,Math.min(1,t)),this.skyBortleUniform.value=Math.max(1,Math.min(9,n)),this.skyTimeUniform.value=r}applyMetaToChunkData(e,t,n){if(n){if(!Array.isArray(n)&&n.v===2){let r=n,i=Math.min(r.count,e.length),a=r.conTable||[``],o=r.specTable||[``];if(r.conB64){let t=xf(r.conB64),n=Math.min(i,t.length);for(let r=0;r<n;r++){let n=a[t[r]];n&&(e[r].constellation=n)}}if(r.specB64){let n=xf(r.specB64),a=new Uint16Array(n.buffer,n.byteOffset,Math.floor(n.byteLength/2)),s=Math.min(i,a.length);for(let n=0;n<s;n++){let r=o[a[n]];if(r){let i=e[n];if(i.spectralType=r,Number.isNaN(t[n])||r.includes(`I`)||r.startsWith(`D`)){let e=Ef(i.mag,i.distance??10,t[n],r);i.luminosity=e.luminosity,i.radius=e.radius,i.mass=e.mass,i.temperature=e.temperature}}}}else if(r.specSparse){let n=r.specSparse;for(let r=0;r+1<n.length;r+=2){let a=n[r],s=o[n[r+1]];if(a<i&&s){let n=e[a];if(n.spectralType=s,Number.isNaN(t[a])||s.includes(`I`)||s.startsWith(`D`)){let e=Ef(n.mag,n.distance??10,t[a],s);n.luminosity=e.luminosity,n.radius=e.radius,n.mass=e.mass,n.temperature=e.temperature}}}}if(r.hipPairsB64){let t=xf(r.hipPairsB64),n=new Uint32Array(t.buffer,t.byteOffset,Math.floor(t.byteLength/4));for(let t=0;t+1<n.length;t+=2){let r=n[t];r<i&&(e[r].hip=n[t+1])}}if(r.hdPairsB64){let t=xf(r.hdPairsB64),n=new Uint32Array(t.buffer,t.byteOffset,Math.floor(t.byteLength/4));for(let t=0;t+1<n.length;t+=2){let r=n[t];r<i&&(e[r].hd=n[t+1])}}if(r.named)for(let t=0;t<r.named.length;t++){let n=r.named[t],a=n[0];if(a>=i)continue;let o=e[a],s=n[1];s&&(o.id=s),n[2]&&(o.name=n[2]),n[3]&&(o.bayer=n[3]),n[4]&&(o.flamsteed=n[4])}}else if(Array.isArray(n)){let t=Math.min(n.length,e.length);for(let r=0;r<t;r++){let[t,i,a,o,s,c,l,u]=n[r],d=e[r];d.id=t,d.name=i,d.bayer=a,d.flamsteed=o,d.hip=s,d.hd=c,d.spectralType=l||`Unknown`,d.constellation=u}}}}async hydrateChunkMeta(e){if(this.hydratedMetaChunks.has(e))return;let t=this.chunks.get(e),n=nh[e];if(t&&n&&t.data.length!==0){this.hydratedMetaChunks.add(e);try{let e=await(await fetch(`/assets/${n.meta}`)).json();this.applyMetaToChunkData(t.data,t.cis,e)}catch(t){this.hydratedMetaChunks.delete(e),W.warn(`Failed to hydrate star metadata for chunk ${e}:`,t)}}}async loadChunk(e){if(this.chunks.has(e)||this.loadingChunks.has(e))return;this.loadingChunks.add(e),typeof window<`u`&&window.dispatchEvent(new CustomEvent(th));let t=nh[e];if(!t)this.loadingChunks.delete(e);else try{W.log(`Loading star chunk ${e}${t.remote?` (Cloudflare R2 Gaia DR3)`:``}...`);let n=e===0&&!!t.meta,r=t.remote?sr(t.file):`/assets/${t.file}`,i=fetch(r),a=n?fetch(`/assets/${t.meta}`).then(e=>e.json()):Promise.resolve(null),[o,s]=await Promise.all([a,i]);if(!s.ok)throw Error(`HTTP ${s.status} loading ${r}`);let c=bf(await s.arrayBuffer()),l=c.count,u=new Float32Array(l*3),d=new Float32Array(l*3),f=new Float32Array(l),p=t.pickable,m=p?Array(l):[],{rawXYZ:h,mags:g,cis:_,velocitiesKmS:v,legacyRGB:b,legacyPhysics:x}=c,S=v?new Float32Array(l*3):null;for(let t=0;t<l;t++){let n=t*3,r=h[n],i=h[n+1],a=h[n+2],o=g[t],s=_[t],c=-.921*o,l=1,y=1;if(o>2&&(y=o<=11?Math.max(.085,1-(o-2)*.095):Math.max(.024,.085*.66**(o-11))),c<-6){l=1.15+(c+6)*.08;let e=o>11?.58:.7;l<e&&(l=e)}else l=1.15+(c+6)**1.48*.42;l=Math.min(l,14),f[t]=l,u[n]=r*H,u[n+1]=a*H,u[n+2]=-i*H;let C=0,w=0,T=0,E,D,O;if(v&&S&&(C=v[n],w=v[n+1],T=v[n+2],S[n]=C*Cm,S[n+1]=T*Cm,S[n+2]=-w*Cm),b?(E=b[n],D=b[n+1],O=b[n+2]):[E,D,O]=Cf(s),d[n]=E*y,d[n+1]=D*y,d[n+2]=O*y,p){let n=Math.max(Math.hypot(r,i,a),.1),c,l,u,d;if(x){let e=t*4;c=x[e],l=x[e+1],u=x[e+2],d=x[e+3]}else{let e=Ef(o,n,s);c=e.luminosity,l=e.radius,u=e.mass,d=e.temperature}m[t]={id:e*1e6+t,name:``,bayer:``,flamsteed:``,spectralType:`Unknown`,constellation:``,luminosity:c,radius:l,mass:u,temperature:d,mag:o,ci:Number.isNaN(s)?void 0:s,distance:n,x:r,y:i,z:a,vx:C,vy:w,vz:T}}}o&&p&&(this.applyMetaToChunkData(m,_,o),this.hydratedMetaChunks.add(e));let C=new F;C.setAttribute(`position`,new y(u,3)),C.setAttribute(`color`,new y(d,3)),C.setAttribute(`starSize`,new y(f,1)),C.setAttribute(`starMag`,new y(g,1)),S&&C.setAttribute(`velocity`,new y(S,3));let w=new R({uniforms:{uBrightness:this.brightnessUniform,uOpacity:this.opacityUniform,uSizeScale:this.sizeScaleUniform,uSaturation:this.saturationUniform,uFovScale:this.fovScaleUniform,uPixelRatio:this.pixelRatioUniform,uDeltaYears:this.deltaYearsUniform,uSkyZenith:this.skyZenithUniform,uSkyAtmoStrength:this.skyAtmoStrengthUniform,uSkyBortle:this.skyBortleUniform,uSkyTime:this.skyTimeUniform,uTelescopeMagGain:this.telescopeMagGainUniform,uExposureBoost:this.exposureBoostUniform},vertexShader:wm(!!S),fragmentShader:Tm,transparent:!0,depthWrite:!1,blending:2}),T=new ce(C,w);T.frustumCulled=!1,this.starsGroup.add(T);let E=p?this.buildOctree(m):null;if(this.chunks.set(e,{points:T,octree:E,data:m,mags:g,cis:_,starCount:l}),p&&this.updateAllStarData(),!n&&p){let t=window.requestIdleCallback;typeof t==`function`?t(()=>void this.hydrateChunkMeta(e)):setTimeout(()=>void this.hydrateChunkMeta(e),2e3)}this.setMagnitudeLimit(this.currentLimit)}catch(t){W.error(`Failed to load chunk ${e}`,t)}finally{this.loadingChunks.delete(e),typeof window<`u`&&window.dispatchEvent(new CustomEvent(th))}}createLinkedStarMaterial(e){return new R({uniforms:{uBrightness:this.brightnessUniform,uOpacity:this.opacityUniform,uSizeScale:this.sizeScaleUniform,uSaturation:this.saturationUniform,uFovScale:this.fovScaleUniform,uPixelRatio:this.pixelRatioUniform,uDeltaYears:this.deltaYearsUniform,uSkyZenith:this.skyZenithUniform,uSkyAtmoStrength:this.skyAtmoStrengthUniform,uSkyBortle:this.skyBortleUniform,uSkyTime:this.skyTimeUniform,uTelescopeMagGain:e?.telescopeMagGainUniform??this.telescopeMagGainUniform,uExposureBoost:e?.exposureBoostUniform??this.exposureBoostUniform},vertexShader:wm(!1),fragmentShader:Tm,transparent:!0,depthWrite:!1,blending:2})}unloadChunk(e){if(!this.chunks.has(e))return;let t=this.chunks.get(e);t&&(this.starsGroup.remove(t.points),t.points.geometry.dispose(),Array.isArray(t.points.material)?t.points.material.forEach(e=>{e.dispose()}):t.points.material.dispose()),this.chunks.delete(e),this.updateAllStarData()}buildOctree(e){let t=1/0,n=1/0,r=1/0,i=-1/0,a=-1/0,o=-1/0;for(let s=0;s<e.length;s++){let c=e[s],l=(c.x??0)*H,u=(c.z??0)*H,d=-(c.y??0)*H;l<t&&(t=l),u<n&&(n=u),d<r&&(r=d),l>i&&(i=l),u>a&&(a=u),d>o&&(o=d)}let s=new Sm(new P(new T(t-100,n-100,r-100),new T(i+100,a+100,o+100)),64);for(let t=0;t<e.length;t++){let n=e[t],r=(n.x??0)*H,i=(n.z??0)*H,a=-(n.y??0)*H;s.insert({position:new T(r,i,a),data:n,index:t})}return s}updateAllStarData(){this.allStarData.length=0,this.chunks.forEach(e=>{let t=e.data;for(let e=0;e<t.length;e++)this.allStarData.push(t[e])}),this.starsGroup.userData.starData=this.allStarData}getOctrees(){let e=[];return this.chunks.forEach(t=>{t.octree&&e.push(t.octree)}),e}visibleCount=0;setMagnitudeLimit(e){this.currentLimit=e;for(let t=1;t<nh.length;t++)e>nh[t].minMagTrigger&&this.loadChunk(nh[t].id);let t=0;this.chunks.forEach(n=>{let r=n.mags,i=r.length;if(i===0)return;let a=0;if(r[0]>e)a=0;else if(r[i-1]<=e)a=i;else{let t=0,n=i-1;for(;t<=n;){let i=t+n>>1;r[i]<=e?(a=i+1,t=i+1):n=i-1}}t+=a,n.points?.geometry&&n.points.geometry.setDrawRange(0,a)}),this.visibleCount=t,typeof window<`u`&&window.dispatchEvent(new CustomEvent(th))}getCounts(){let e=0;return this.chunks.forEach(t=>{e+=t.starCount}),{total:e,visible:this.visibleCount,loading:this.loadingChunks.size}}setBrightness(e){this.brightness=e,this.applyBrightness(e)}applyBrightness(e){let t=e??.5;this.currentBrightness=t;let n=0,r=0,i=1;if(t<=.5){let e=t/.5;r=.65+e*.25,n=.6+e*.6,i=.95}else if(t<=1){let e=(t-.5)/.5;r=.9+e*.1,n=1.2+e*3.2,i=.95+e*.45}else{let e=(t-1)/.43;r=1,n=4.4+e*2.8,i=1.4+e*.45}this.brightnessUniform.value=n,this.opacityUniform.value=r,this.sizeScaleUniform.value=i}setSaturation(e){this.saturation=e,this.saturationUniform.value=e}};async function ih(e){let t=new rh(e);return await t.loadChunk(0),{stars:t.starsGroup,rawData:t.allStarData,manager:t}}async function ah(e,t,n,r){try{let i=await(await fetch(`/assets/asterisms_lines_all.json`)).json(),a=new Map;n.forEach(e=>{let t=(e.x??0)*H,n=(e.z??0)*H,r=-(e.y??0)*H,i=(e.vx??0)*Cm,o=(e.vz??0)*Cm,s=-(e.vy??0)*Cm;a.set(e.id,{pos:new T(t,n,r),vel:new T(i,o,s)})});let o=r?r.deltaYearsUniform:{value:0},s=new R({uniforms:{uColor:{value:new L(7842542)},uOpacity:{value:.45},uDeltaYears:o},vertexShader:Em,fragmentShader:eh,transparent:!0,blending:2,depthWrite:!1}),c=new R({uniforms:{uColor:{value:new L(0xbbccee)},uOpacity:{value:.35},uDeltaYears:o},vertexShader:Em,fragmentShader:eh,transparent:!0,blending:2,depthWrite:!1}),l=0,u=0;for(let[n,r]of Object.entries(i)){let i=bm.includes(n),o=i?e:t,d=i?s:c;for(let e of r){let t=[],r=[],i=!1;for(let n of e){let e=a.get(n);e?(t.push(e.pos),r.push(e.vel.x,e.vel.y,e.vel.z)):i=!0}if(!i&&t.length>=2){let e=new F().setFromPoints(t);e.setAttribute(`velocity`,new y(r,3));let i=new M(e,d);i.frustumCulled=!1,i.userData={type:`asterism`,id:n},o.add(i)}}i?l++:u++}W.log(`Created ${l} zodiacs and ${u} other asterisms (GPU proper motion enabled).`)}catch(e){W.error(`Error creating asterisms`,e)}}async function oh(e){try{let t=await fetch(`/assets/constellations.bounds.geojson`);if(!t.ok)throw Error(`Failed to fetch constellation boundaries`);let n=await t.json(),r=new E({color:5596791,transparent:!0,opacity:.4,blending:2,depthWrite:!1}),i=H*100;n.features.forEach(t=>{if(!t.geometry)return;let n=t.geometry.type,a=[];n===`Polygon`?a.push(...t.geometry.coordinates):n===`MultiPolygon`&&t.geometry.coordinates.forEach(e=>{a.push(...e)}),a.forEach(n=>{let a=[];n.forEach(([e,t])=>{let n=V.degToRad(e),r=V.degToRad(t),o=i*Math.cos(r)*Math.cos(n),s=i*Math.cos(r)*Math.sin(n),c=i*Math.sin(r);a.push(new T(o,c,-s))});let o=new F().setFromPoints(a),s=new M(o,r);s.userData={type:`constellation`,id:t.id||t.properties?.id},e.add(s)})}),W.log(`Created constellation boundaries from GeoJSON`)}catch(e){W.error(`Failed to load constellations`,e)}}var sh=3.261563777,ch=420,lh=88e3,uh=[{tier:0,cellSizeLy:240,gridRadius:1,maxStarsPerCell:2800,baseStarsAtUnitDensity:1200,brightGiantsOnly:!1,fadeStartLy:230,fadeEndLy:420,maxLruCells:32},{tier:1,cellSizeLy:1100,gridRadius:1,maxStarsPerCell:3600,baseStarsAtUnitDensity:1650,brightGiantsOnly:!0,fadeStartLy:1050,fadeEndLy:1850,maxLruCells:32}],dh=`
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
`,fh=`
  uniform float uBrightness;
  uniform float uOpacity;
  uniform float uSaturation;

  varying vec3 vColor;
  varying float vAppMag;
  varying float vDistFade;
  varying float vDesiredPt;
  varying float vRenderPt;

  ${sl}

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
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    // Gentle Purkinje scotopic desaturation for faint field stars so cool K/M dwarfs don't tint the Milky Way yellow
    float scotopicDesat = smoothstep(4.5, 9.2, vAppMag) * 0.58;
    col = mix(col, vec3(lum), scotopicDesat);
    if (uSaturation > 0.05) {
      float lum2 = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(vec3(lum2), col, 1.0 + uSaturation * 0.35 * (1.0 - scotopicDesat * 0.7));
    }
    vec3 finalRgb = mix(col, max(col, vec3(1.0) * uBrightness * 0.72), core * 0.5 * brightFactor);
    float alpha = uOpacity * clamp(psf * vDistFade, 0.0, 1.0);
    gl_FragColor = vec4(finalRgb * psf * vDistFade, alpha);
  }
`;function ph(e,t,n){let r=e+gp,i=t,a=n-65;return[r*_p[0]+i*vp[0]+a*yp[0],r*_p[1]+i*vp[1]+a*yp[1],r*_p[2]+i*vp[2]+a*yp[2]]}function mh(e,t,n){let r=e*_p[0]+t*_p[1]+n*_p[2],i=e*vp[0]+t*vp[1]+n*vp[2],a=e*yp[0]+t*yp[1]+n*yp[2];return[r-gp,i,a+65]}var hh=class{name=`proceduralGalaxyStars`;group;starsRef;tierMaterials=[null,null];tierCaches=[new Map,new Map];frameCounter=0;lastCamDistSunLy=0;lastCamDistGcLy=gp;lastLocalDensity=0;lastRegion=`Solar Neighborhood`;lastStarsVisible=0;tempCamLocal=new T;tempInvEuler=new c;constructor(e,t){this.starsRef=t,this.group=new g,this.group.name=`ProceduralGalaxyStarsGroup`,this.group.renderOrder=-1,this.group.visible=!1,e.add(this.group)}ensureMaterial(e){let t=this.tierMaterials[e];if(t)return t;let n=this.starsRef.value?.userData?.manager;if(!n?.brightnessUniform)return null;let r=uh[e],i=new R({uniforms:{uBrightness:n.brightnessUniform,uOpacity:n.opacityUniform??{value:.9},uSizeScale:n.sizeScaleUniform??{value:1},uSaturation:n.saturationUniform??{value:.3},uFovScale:n.fovScaleUniform??{value:1},uPixelRatio:n.pixelRatioUniform??{value:1},uFadeStartScene:{value:r.fadeStartLy*Y},uFadeEndScene:{value:r.fadeEndLy*Y},uParsecToScene:{value:H}},vertexShader:dh,fragmentShader:fh,transparent:!0,depthWrite:!1,blending:2});return this.tierMaterials[e]=i,i}clearAllSectors(){for(let e of this.tierCaches){for(let t of e.values())this.group.remove(t.points),t.points.geometry.dispose();e.clear()}this.group.visible=!1,this.lastStarsVisible=0,this.notifyChanged()}update(e){this.frameCounter++;let t=U.enableProceduralGalaxyStars!==!1,n=e.virtualCamPos;if(!t){(this.group.visible||this.tierCaches[0].size>0||this.tierCaches[1].size>0)&&this.clearAllSectors();return}if(!n)return;let r=n.length()/H*sh;if(this.lastCamDistSunLy=r,r<ch){this.group.visible&&(this.group.visible=!1,this.lastStarsVisible=0,this.lastRegion=`Solar Neighborhood`,this.notifyChanged());return}e.universeRotation?(this.group.rotation.copy(e.universeRotation),this.tempInvEuler.set(-e.universeRotation.x,-e.universeRotation.y,-e.universeRotation.z,`ZYX`),this.tempCamLocal.copy(n).applyEuler(this.tempInvEuler)):(this.group.rotation.set(0,0,0),this.tempCamLocal.copy(n));let i=this.tempCamLocal.x,a=this.tempCamLocal.y,o=this.tempCamLocal.z,[s,c,l]=mh(i/Y,-o/Y,a/Y),u=Math.hypot(s,c,l);if(this.lastCamDistGcLy=u,u>lh){this.group.visible&&(this.group.visible=!1,this.lastStarsVisible=0,this.lastRegion=`Extragalactic Space`,this.notifyChanged());return}let d=this.ensureMaterial(0),f=this.ensureMaterial(1);if(d&&f){this.group.visible=!0;for(let e=0;e<2;e++)for(let t of this.tierCaches[e].values())t.points.visible&&t.points.position.set(t.centerSceneX-i,t.centerSceneY-a,t.centerSceneZ-o);if(this.frameCounter%4==0){let e=gm(s,c,l);this.lastLocalDensity=e.density,this.lastRegion=e.density<.002?r<1350?`Solar Neighborhood (Real Gaia DR4)`:`Outer Galactic Halo`:e.bulgeWeight>=.45?`Galactic Core / Bar`:e.armWeight>=.36?`Spiral Arm`:e.haloWeight>=.45?`Galactic Halo`:`Milky Way Disk`;let t=2,n=0;for(let e of uh){let r=this.tierCaches[e.tier],u=e.tier===0?d:f,p=Math.floor(s/e.cellSizeLy),m=Math.floor(c/e.cellSizeLy),h=Math.floor(l/e.cellSizeLy),g=new Set,_=[],v=e.gridRadius;for(let t=-v;t<=v;t++)for(let s=-v;s<=v;s++)for(let c=-v;c<=v;c++){let l=p+t,u=m+s,d=h+c,f=`${e.tier}:${l},${u},${d}`;g.add(f);let v=r.get(f);v?(v.lastUsedFrame=this.frameCounter,v.points.visible=v.starCount>0,v.points.position.set(v.centerSceneX-i,v.centerSceneY-a,v.centerSceneZ-o),n+=v.starCount):_.push({ix:l,iy:u,iz:d,dist2:t*t+s*s+c*c,key:f})}if(_.length>0&&t>0){_.sort((e,t)=>e.dist2-t.dist2);for(let s=0;s<_.length&&t>0;s++){let c=_[s],l=this.buildSector(e,c.ix,c.iy,c.iz,c.key,u,i,a,o);r.set(c.key,l),n+=l.starCount,t--}}for(let[e,t]of r.entries())g.has(e)||(t.points.visible=!1);this.evictLru(r,e.maxLruCells)}n!==this.lastStarsVisible&&(this.lastStarsVisible=n,this.notifyChanged())}}}buildSector(e,t,n,r,i,a,o,s,c){let l=(t+.5)*e.cellSizeLy,u=(n+.5)*e.cellSizeLy,d=(r+.5)*e.cellSizeLy,f=gm(l,u,d),[p,m,h]=ph(l,u,d),g=p*Y,_=h*Y,v=-m*Y,b=p/sh,x=m/sh,S=h/sh,C=Math.round(f.density*e.baseStarsAtUnitDensity),w=C<3?0:Math.min(e.maxStarsPerCell,C),T=hm(mm(e.tier,t,n,r)),E=new Float32Array(w*3),D=new Float32Array(w*3),O=new Float32Array(w),k=e.tier===0&&w>0?new Float32Array(w*3):void 0,A=e.tier===0&&w>0?new Float32Array(w):void 0,j=e.cellSizeLy*.5,M=0;for(let t=0;t<w;t++){let t=(T()*2-1)*j,n=(T()*2-1)*j,r=(T()*2-1)*j,i=l+t,a=u+n,o=d+r;if(Math.hypot(i+26670,a,o-65)<=700)continue;let s=_m(T,f,e.brightGiantsOnly),c=t*_p[0]+n*vp[0]+r*yp[0],p=t*_p[1]+n*vp[1]+r*yp[1],m=t*_p[2]+n*vp[2]+r*yp[2],h=M*3;E[h]=c*Y,E[h+1]=m*Y,E[h+2]=-p*Y;let[g,_,v]=Cf(s.bv);D[h]=g,D[h+1]=_,D[h+2]=v,O[M]=s.absMag,k&&A&&(k[h]=c/sh,k[h+1]=p/sh,k[h+2]=m/sh,A[M]=s.bv),M++}let N=new F;N.setAttribute(`position`,new y(E.subarray(0,M*3),3)),N.setAttribute(`aColor`,new y(D.subarray(0,M*3),3)),N.setAttribute(`aAbsMag`,new y(O.subarray(0,M),1));let P=new ce(N,a);return P.name=`ProcGalSector_${i}`,P.frustumCulled=!1,P.visible=M>0,P.position.set(g-o,_-s,v-c),this.group.add(P),{key:i,tier:e.tier,ix:t,iy:n,iz:r,centerSceneX:g,centerSceneY:_,centerSceneZ:v,centerPcX:b,centerPcY:x,centerPcZ:S,relPcXYZ:k?.subarray(0,M*3),absMags:M>0?O.subarray(0,M):void 0,bvs:A?.subarray(0,M),popSample:f,points:P,starCount:M,lastUsedFrame:this.frameCounter}}evictLru(e,t){for(;e.size>t;){let t=null,n=1/0;for(let[r,i]of e.entries())i.lastUsedFrame<n&&(n=i.lastUsedFrame,t=r);if(!t)break;let r=e.get(t);r&&(this.group.remove(r.points),r.points.geometry.dispose()),e.delete(t)}}findNearestProceduralStar(e,t,n,r=.008){if(!this.group.visible||U.enableProceduralGalaxyStars===!1)return null;let i=r*r,a=null,o=-1;for(let r of this.tierCaches[0].values()){if(!r.points.visible||!r.relPcXYZ||!r.absMags||!r.bvs)continue;let s=r.centerPcX-e,c=r.centerPcY-t,l=r.centerPcZ-n;if(s*s+c*c+l*l>5625)continue;let u=r.relPcXYZ,d=r.starCount;for(let s=0;s<d;s++){let c=s*3,l=r.centerPcX+u[c]-e,d=r.centerPcY+u[c+1]-t,f=r.centerPcZ+u[c+2]-n,p=l*l+d*d+f*f;p<i&&(i=p,a=r,o=s)}}if(!a||o<0||!a.relPcXYZ||!a.absMags||!a.bvs)return null;let s=o*3,c=a.centerPcX+a.relPcXYZ[s],l=a.centerPcY+a.relPcXYZ[s+1],u=a.centerPcZ+a.relPcXYZ[s+2],d=a.absMags[o],f=a.bvs[o],p=Math.max(1,Math.hypot(c,l,u)),m=d+5*(Math.log10(p)-1),h=vm(a.tier,a.ix,a.iy,a.iz,o,a.popSample),g=4600*(1/(.92*f+1.7)+1/(.92*f+.62)),_=g>=28e3?`O5V`:g>=1e4?`B5V`:g>=7500?`A2V`:g>=6e3?`F5V`:g>=5200?`G2V`:g>=3800?`K2V`:`M2V`;return{id:-1-o,name:h,mag:m,ci:f,spectralType:d<.5&&g<5600?`${_.slice(0,2)}III`:_,temperature:g,distance:p,x:c,y:l,z:u}}notifyChanged(){typeof window<`u`&&window.dispatchEvent(new CustomEvent(th))}getTelemetry(){return{enabled:U.enableProceduralGalaxyStars!==!1,active:this.group.visible,camDistSunLy:Number(this.lastCamDistSunLy.toFixed(1)),camDistGcLy:Number(this.lastCamDistGcLy.toFixed(1)),localDensity:Number(this.lastLocalDensity.toFixed(3)),region:this.lastRegion,sectorsLoaded:this.tierCaches[0].size+this.tierCaches[1].size,starsVisible:this.lastStarsVisible}}dispose(){this.clearAllSectors(),this.tierMaterials[0]?.dispose(),this.tierMaterials[1]?.dispose(),this.tierMaterials[0]=null,this.tierMaterials[1]=null,this.group.parent?.remove(this.group)}},gh=null;function _h(e){gh=e}function vh(e,t){let n=(e||``).trim().toUpperCase(),r=n[0]||``;if(!`OBAFGKM`.includes(r)){let e=t||5800;r=e>=3e4?`O`:e>=1e4?`B`:e>=7500?`A`:e>=6e3?`F`:e>=5200?`G`:e>=3700?`K`:`M`}let i=/IA|IB|II(?!I)/.test(n),a=!i&&/III/.test(n),o;switch(r){case`O`:o={coreColor:new L(0xf4f9ff),midColor:new L(0x9ec4ff),limbColor:new L(3898367),spotColor:new L(2643656),coronaColor:new L(6136063),cellFreq:14,spotStrength:.12,boilSpeed:.42,limbPower:1.5,defaultSolarRadii:12};break;case`B`:o={coreColor:new L(0xf7fbff),midColor:new L(0xbcd8ff),limbColor:new L(5609215),spotColor:new L(3829462),coronaColor:new L(8042751),cellFreq:13,spotStrength:.14,boilSpeed:.36,limbPower:1.6,defaultSolarRadii:5.5};break;case`A`:o={coreColor:new L(0xffffff),midColor:new L(0xe2eeff),limbColor:new L(9289215),spotColor:new L(7116492),coronaColor:new L(0xaed4ff),cellFreq:12.5,spotStrength:.16,boilSpeed:.3,limbPower:1.75,defaultSolarRadii:2};break;case`F`:o={coreColor:new L(0xfffdf6),midColor:new L(0xfff0d4),limbColor:new L(0xffca7a),spotColor:new L(0xc28a42),coronaColor:new L(0xffe0a8),cellFreq:11.5,spotStrength:.24,boilSpeed:.26,limbPower:1.9,defaultSolarRadii:1.4};break;case`G`:o={coreColor:new L(0xfffbe0),midColor:new L(0xffd268),limbColor:new L(0xf27b18),spotColor:new L(7218952),coronaColor:new L(0xffaa38),cellFreq:10.5,spotStrength:.36,boilSpeed:.22,limbPower:2.1,defaultSolarRadii:1};break;case`K`:o={coreColor:new L(0xffe8b8),midColor:new L(0xff9b38),limbColor:new L(0xc93c08),spotColor:new L(4657412),coronaColor:new L(0xff7722),cellFreq:8.5,spotStrength:.48,boilSpeed:.19,limbPower:2.25,defaultSolarRadii:.82};break;default:o={coreColor:new L(0xffd296),midColor:new L(0xf05a1a),limbColor:new L(9180164),spotColor:new L(2622722),coronaColor:new L(0xe84818),cellFreq:6.2,spotStrength:.62,boilSpeed:.16,limbPower:2.4,defaultSolarRadii:.42}}return i?(o.cellFreq*=.42,o.spotStrength=Math.min(.82,o.spotStrength+.18),o.boilSpeed*=.75,o.defaultSolarRadii=Math.max(o.defaultSolarRadii,r===`M`?600:75)):a&&(o.cellFreq*=.68,o.spotStrength=Math.min(.75,o.spotStrength+.1),o.defaultSolarRadii=Math.max(o.defaultSolarRadii,18)),o}var yh=`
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
`,bh=`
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
`,xh=`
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
`,Sh=`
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
`,Ch=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    // Camera-facing billboard in view space
    vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float scaleX = length(modelMatrix[0].xyz);
    mvCenter.xy += position.xy * scaleX;
    gl_Position = projectionMatrix * mvCenter;
  }
`,wh=`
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
`,Th=null;function Eh(){return Th}function eg(e,t){let n=e.radius&&e.radius>0?e.radius:t.defaultSolarRadii,r=4.65*Math.max(U.sunScale,.35),i=n<=5?Math.max(.25,n):5+(n-5)**.58*1.45;return Math.min(i*r,400)}function tg(e){let t=new g;t.name=`StarCloseupGroup`,t.visible=!1,e.add(t);let n={uTime:{value:0},uCellFreq:{value:10.5},uSpotStrength:{value:.35},uLimbPower:{value:2},uCoreColor:{value:new L(0xfffbe0)},uMidColor:{value:new L(0xffd268)},uLimbColor:{value:new L(0xf27b18)},uSpotColor:{value:new L(7218952)}},r=new Ce(1,64,64),i=new R({uniforms:n,vertexShader:yh,fragmentShader:bh,depthWrite:!0,depthTest:!0}),a=new z(r,i);a.name=`StarCloseupPhotosphere`,a.frustumCulled=!1,t.add(a);let o={uTime:{value:0},uCoronaColor:{value:new L(0xffaa38)},uCoreColor:{value:new L(0xfffbe0)},uOpacity:{value:.9}},s=new Ce(1.42,48,48),l=new R({uniforms:o,vertexShader:xh,fragmentShader:Sh,transparent:!0,side:1,blending:2,depthWrite:!1}),u=new z(s,l);u.frustumCulled=!1,u.raycast=()=>{},t.add(u);let d={uCoronaColor:{value:new L(0xffaa38)},uCoreColor:{value:new L(0xfffbe0)},uOpacity:{value:.85}},f=new ue(7.5,7.5),p=new R({uniforms:d,vertexShader:Ch,fragmentShader:wh,transparent:!0,blending:2,depthWrite:!1,depthTest:!0}),m=new z(f,p);m.frustumCulled=!1,m.raycast=()=>{},t.add(m);let h=null,_=4.65,v=.25,y=0,b=new T,x=new T,S=new T,C=new c,w=new c;a.userData.getVirtualPosition=()=>b.clone().applyEuler(w);let E={group:t,photosphereMesh:a,activateStar(e,r){h=e;let i=vh(e.spectralType,e.temperature);return _=eg(e,i),v=i.boilSpeed,b.set((e.x??0)*H,(e.z??0)*H,-(e.y??0)*H),n.uCellFreq.value=i.cellFreq,n.uSpotStrength.value=i.spotStrength,n.uLimbPower.value=i.limbPower,n.uCoreColor.value.copy(i.coreColor),n.uMidColor.value.copy(i.midColor),n.uLimbColor.value.copy(i.limbColor),n.uSpotColor.value.copy(i.spotColor),o.uCoronaColor.value.copy(i.coronaColor),o.uCoreColor.value.copy(i.coreColor),d.uCoronaColor.value.copy(i.coronaColor),d.uCoreColor.value.copy(i.coreColor),t.scale.setScalar(_),t.visible=!0,a.visible=!0,{mesh:a,data:{name:r,radius:_},type:`star`}},clear(){h=null,t.visible=!1},update(e,r,i,s){if(w.copy(i),hp()?.getTelemetry().activeSystemId){h&&(h=null,t.visible=!1);return}if(!h&&s&&s.length>0&&++y%20==0&&r.length()>618795){C.set(-i.x,-i.y,-i.z),S.copy(r).applyEuler(C);let e=S.x/H,t=-S.z/H,n=S.y/H,a=null,o=25e-6;for(let r=0;r<s.length;r++){let i=s[r];if(i.x===void 0||i.y===void 0||i.z===void 0)continue;let c=i.x-e,l=i.y-t,u=i.z-n,d=c*c+l*l+u*u;d<o&&(o=d,a=i)}(a||=gh?.findNearestProceduralStar(e,t,n,.008)??null)&&E.activateStar(a,a.name||`HIP ${a.hip}`)}if(!h){t.visible=!1;return}x.copy(b).applyEuler(i),t.position.subVectors(x,r);let c=t.position.length(),l=Math.max(_*3500,4e3);if(c>l){t.visible=!1,c>l*4&&(h=null);return}t.visible=!0;let u=1-V.smoothstep(c,l*.45,l);if(o.uOpacity.value=.88*u,d.uOpacity.value=.82*u,!U.stop&&U.simulationSpeed!==0){let t=Math.min(e,.1),r=U.simulationSpeed,i=Math.sign(r),s=.18+.32*Math.log10(1+Math.abs(r)),c=t*v*s*i;n.uTime.value+=c,o.uTime.value+=c;let l=t*r*(Math.PI*2/216e4);a.rotation.y+=V.clamp(l,-t*3.5,t*3.5)}}};return Th=E,E}var ng={And:`Andromeda`,Ant:`Antlia`,Aps:`Apus`,Aqr:`Aquarius`,Aql:`Aquila`,Ara:`Ara`,Ari:`Aries`,Aur:`Auriga`,Boo:`Boötes`,Cael:`Caelum`,Cam:`Camelopardalis`,Cnc:`Cancer`,CVn:`Canes Venatici`,CMa:`Canis Major`,CMi:`Canis Minor`,Cap:`Capricornus`,Car:`Carina`,Cas:`Cassiopeia`,Cen:`Centaurus`,Cep:`Cepheus`,Cet:`Cetus`,Cha:`Chamaeleon`,Cir:`Circinus`,Col:`Columba`,Com:`Coma Berenices`,CrA:`Corona Australis`,CrB:`Corona Borealis`,crv:`Corvus`,Crt:`Crater`,Cru:`Crux`,Cyg:`Cygnus`,Del:`Delphinus`,Dor:`Dorado`,Dra:`Draco`,Equ:`Equuleus`,Eri:`Eridanus`,For:`Fornax`,Gem:`Gemini`,Gru:`Grus`,Her:`Hercules`,Hor:`Horologium`,Hya:`Hydra`,Hyi:`Hydrus`,Ind:`Indus`,Lac:`Lacerta`,Leo:`Leo`,LMi:`Leo Minor`,Lep:`Lepus`,Lib:`Libra`,Lup:`Lupus`,Lyn:`Lynx`,Lyr:`Lyra`,Men:`Mensa`,Mic:`Microscopium`,Mon:`Monoceros`,Mus:`Musca`,Nor:`Norma`,Oct:`Octans`,Oph:`Ophiuchus`,Ori:`Orion`,Pav:`Pavo`,Peg:`Pegasus`,Per:`Perseus`,Phe:`Phoenix`,Pic:`Pictor`,Psc:`Pisces`,PsA:`Piscis Austrinus`,Pup:`Puppis`,Pyx:`Pyxis`,Ret:`Reticulum`,Sge:`Sagitta`,Sgr:`Sagittarius`,Sco:`Scorpius`,Scl:`Sculptor`,Sct:`Scutum`,Ser:`Serpens`,Sex:`Sextans`,Tau:`Taurus`,Tel:`Telescopium`,Tri:`Triangulum`,TrA:`Triangulum Australe`,Tuc:`Tucana`,UMa:`Ursa Major`,UMi:`Ursa Minor`,Vel:`Vela`,Vir:`Virgo`,Vol:`Volans`,Vul:`Vulpecula`},rg={M31:`m31`,M33:`m33`,M51:`m51`,M63:`m63`,M64:`m64`,M74:`m74`,M81:`m81`,M82:`m82`,M87:`m87`,M101:`m101`,M104:`m104`,M13:`m13`,LMC:`lmc`,SMC:`smc`,"NGC 5139":`omega_cen`},ig=new se,ag=new S,og=new I,sg=new ee,cg=new ye,lg=new T,ug=new T,dg=new c(V.degToRad(-23.44),0,0);function fg(e){let t=typeof e.bayer==`string`?e.bayer:``,n=typeof e.constellation==`string`?e.constellation:``,r=t&&n?`${t} ${n}`:t;return e.name||r||(e.hd?`HD ${e.hd}`:`HIP ${e.hip??e.id??`Star`}`)}function pg(e){return e.name&&e.name!==e.id?`${e.id} — ${e.name}`:e.id}function mg(e,t,n,r,i,a=22){let o=(r?.value)?.userData?.deepSkyGroup,s=o?.userData?.dsoData;if(!o||!s||s.length===0||typeof window>`u`)return null;let c=i?.getVirtualPosition?.();if(c&&c.length()/_u>45e3||!o.visible&&rl())return null;let l=U.showMilkyWay!==!1;if(!o.visible&&!l)return null;let u=window.innerWidth,f=window.innerHeight,p=n instanceof d?f/(2*Math.tan(V.degToRad(n.fov*.5))):f,m=1/0,h=null;for(let r=0;r<s.length;r++){let i=s[r];if(!o.visible&&i.mag>10.5&&(i.sizeArcmin??0)<6||(lg.set((i.dirX??0)*pf,(i.dirY??0)*pf,(i.dirZ??0)*pf).applyMatrix4(o.matrixWorld),ug.copy(lg).project(n),ug.z>1||ug.z<-1))continue;let c=(ug.x*.5+.5)*u,l=(-ug.y*.5+.5)*f,d=Math.hypot(e-c,t-l),g=(i.sizeArcmin??10)/60*(Math.PI/180)*.5*p;if(d>Math.max(a,Math.min(48,g*1.25)))continue;let _=d+Math.max(0,i.mag-4)*.4;_<m&&(m=_,h={dso:i,dsoGroup:o,displayName:pg(i),screenX:c,screenY:l,screenDistPx:d})}return h}function hg(e,t,n,r,i,a=16){let o=r?.value,s=o?.userData?.manager;if(!o||!o.visible||!s||typeof window>`u`)return null;let c=i?.getVirtualPosition?.();if(c&&c.length()/_u>1e5||!c&&rl())return null;let l=s.getOctrees();if(!l||l.length===0)return null;let u=window.innerWidth,d=window.innerHeight;ag.x=e/u*2-1,ag.y=-(t/d)*2+1,ig.setFromCamera(ag,n),og.copy(o.matrixWorld).invert(),cg.origin.copy(ig.ray.origin).applyMatrix4(og),sg.getNormalMatrix(og),cg.direction.copy(ig.ray.direction).applyMatrix3(sg).normalize();let f=[];for(let e=0;e<l.length;e++){let t=l[e].queryRay(cg,5e4);for(let e=0;e<t.length;e++)f.push(t[e])}let p=1/0,m=null;for(let r=0;r<f.length;r++){let i=f[r],s=i.data;if(!s||s.mag!==void 0&&U.magnitudeLimit!==void 0&&s.mag>U.magnitudeLimit||(i.position?lg.copy(i.position):lg.set((s.x??0)*H,(s.z??0)*H,-(s.y??0)*H),lg.applyMatrix4(o.matrixWorld),ug.copy(lg).project(n),ug.z>1||ug.z<-1))continue;let c=(ug.x*.5+.5)*u,l=(-ug.y*.5+.5)*d,h=Math.hypot(e-c,t-l);if(h>a)continue;let g=Math.max(0,(s.mag??6)+1.5)*.45,_=s.name?2:0,v=h+g-_;v<p&&(p=v,m={star:s,starsGroup:o,displayName:fg(s),screenX:c,screenY:l,screenDistPx:h})}return m}function gg(e,t,n){let{star:r,starsGroup:i,displayName:a}=e;l7()&&t7(n,!0);let o=(r.x??0)*H,s=(r.z??0)*H,c=-(r.y??0)*H,l=e=>(e.set(o,s,c),U.referencePlane===`Ecliptic`&&e.applyEuler(dg),e),u=r.distance?r.distance*3.261563777:0,d=typeof r.constellation==`string`?r.constellation:``,f=d?ng[d]||d:``,p=r.spectralType?`${r.spectralType} Star`:`Catalog Star`,m=r.mag===void 0?``:`mag ${r.mag.toFixed(2)}`,h=u>0?`${u.toLocaleString(`en-US`,{maximumFractionDigits:+(u<20)})} ly`:``,g=[`${a} is a ${p}`,f?`in ${f}`:``,h?`located ~${h} from the Solar System`:``,m?`(${m})`:``].filter(Boolean),_=new T;return bc({id:`star:${r.id??a}`,name:a,kind:p,distMly:u/1e6,summary:`${g.join(` `)}. Double-click or press Fly To to visit in 3D.`,getWorldPosition:(e,t)=>{if(e.set(o,s,c).applyMatrix4(i.matrixWorld),t){if(e.sub(t.position),e.lengthSq()<1e-9)return!1;e.normalize().multiplyScalar(500).add(t.position)}return!0},getWorldRadius:()=>7.5,getDistanceScene:e=>e.distanceTo(l(_)),refocus:()=>{_g(e,t,n)}}),!0}function _g(e,t,n){let{star:r,displayName:i}=e;xc();let a=hp(),o=rp();if(a&&U.enableBinaryStarOrbits!==!1&&o.length>0){let e=i.trim().toLowerCase(),s=r.hip,c=o.find(t=>s&&t.hip===s||e&&(t.matchStarName?.toLowerCase()===e||t.name.toLowerCase()===e));if(c)return Eh()?.clear(),S5(a.activateSystem(c),t,n),!0}a?.clear();let s=Eh();return s?(S5(s.activateStar(r,i),t,n),!0):!1}function vg(e,t,n){let{dso:r,dsoGroup:i,displayName:a}=e,o=xu(r.id);if(o&&sd(o,n))return!0;let s=rg[r.id.toUpperCase()];if(s&&nl(s,n))return!0;l7()&&t7(n,!0);let c=Math.max(r.distLy||3e3,10),l=Su(r.ra,r.dec,c),u=e=>(e.copy(l),U.referencePlane===`Ecliptic`&&e.applyEuler(dg),e),d=c>=1e6?`${(c/1e6).toFixed(1)} Mly`:`${Math.round(c).toLocaleString(`en-US`)} ly`,f=new T;return bc({id:`dso:${r.id}`,name:a,kind:r.type||`Deep-Sky Object`,distMly:c/1e6,summary:`${a}${r.desig&&r.desig!==r.id?` (${r.desig})`:``} is a ${r.type.toLowerCase()} located ~${d} from Earth (apparent mag ${r.mag.toFixed(1)}).`,getWorldPosition:(e,t)=>{let a=n.getVirtualPosition?.();return a?u(e).sub(a):(e.set((r.dirX??0)*pf,(r.dirY??0)*pf,(r.dirZ??0)*pf).applyMatrix4(i.matrixWorld),t&&e.sub(t.position)),e.lengthSq()<1e-9?!1:(e.normalize().multiplyScalar(500),t&&e.add(t.position),!0)},getWorldRadius:()=>Math.min(18,Math.max(9,(r.sizeArcmin??15)*.2)),getDistanceScene:e=>e.distanceTo(u(f)),refocus:()=>{yg(e,t,n)}}),!0}function yg(e,t,n){let{dso:r}=e,i=xu(r.id);if(i&&od(i,n))return!0;let a=rg[r.id.toUpperCase()];if(a&&tl(a,n))return!0;if(r.category===`galaxy`){let e=hd||[],t=r.id.replace(/\s+/g,``).toUpperCase(),i=(r.desig||``).replace(/\s+/g,``).toUpperCase(),a=e.find(e=>{let n=e.name.replace(/\s+/g,``).toUpperCase();return n===t||i&&n===i});if(a&&ff()?.flyToNamedGalaxy(a,n))return!0}vg(e,t,n);let o=Math.max(r.distLy||3e3,50),s=Su(r.ra,r.dec,o);U.referencePlane===`Ecliptic`&&s.applyEuler(dg);let c=Math.max(8,Math.min(180,o*Math.tan((r.sizeArcmin??20)/60*(Math.PI/180)*.5)))*2.6*_u,l=s.lengthSq()>1e-6?s.clone().normalize().negate():new T(0,.25,1).normalize();return Ec(n,s,s.clone().addScaledVector(l,c),1400),!0}var bg=`modulepreload`,xg=function(e){return`/`+e},Sg={},Cg={},wg=function(e){return e.pathname.endsWith(`.css`)},Tg=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},Eg=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=xg(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=wg(i);return Tg(Sg,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?Cg[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:bg,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete Cg[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(Cg[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},e_=[{code:`en`,native:`English`,english:`English`,short:`EN`,dir:`ltr`},{code:`de`,native:`Deutsch`,english:`German`,short:`DE`,dir:`ltr`},{code:`nl`,native:`Nederlands`,english:`Dutch`,short:`NL`,dir:`ltr`},{code:`fr`,native:`Français`,english:`French`,short:`FR`,dir:`ltr`},{code:`es`,native:`Español`,english:`Spanish`,short:`ES`,dir:`ltr`},{code:`pt`,native:`Português`,english:`Portuguese`,short:`PT`,dir:`ltr`},{code:`ru`,native:`Русский`,english:`Russian`,short:`RU`,dir:`ltr`},{code:`ar`,native:`العربية`,english:`Arabic`,short:`AR`,dir:`rtl`},{code:`zh`,native:`中文`,english:`Chinese`,short:`ZH`,dir:`ltr`},{code:`ja`,native:`日本語`,english:`Japanese`,short:`JA`,dir:`ltr`}],t_=`whiterabbit:locale-changed`,n_=`whiterabbit_locale`,r_=new Map([[`en`,{}]]),i_=`en`,X={},a_=!1,o_=null,s_=!1,c_=!1,l_=new WeakMap,u_=new WeakMap,d_=[`title`,`data-wr-tooltip`,`placeholder`,`aria-label`],f_={de:()=>Eg(()=>import(`./de-B-Tx-zIg.js`),[]),nl:()=>Eg(()=>import(`./nl-ya4jpX-N.js`),[]),fr:()=>Eg(()=>import(`./fr-jMddUKKx.js`),[]),es:()=>Eg(()=>import(`./es-LY5QeS5-.js`),[]),pt:()=>Eg(()=>import(`./pt-DpDC_zAG.js`),[]),ru:()=>Eg(()=>import(`./ru-CH1hlMXA.js`),[]),ar:()=>Eg(()=>import(`./ar-t8iBVYbq.js`),[]),zh:()=>Eg(()=>import(`./zh-CM3cmJGY.js`),[]),ja:()=>Eg(()=>import(`./ja-DvMCr0_T.js`),[])};function p_(){return i_}function m_(e=i_){return e_.find(t=>t.code===e)??e_[0]}var h_=`https://whiterabbit-share-links.live-clouds-mirror.workers.dev/geo`;function g_(){if(typeof window>`u`)return null;try{let e=window.localStorage.getItem(n_);if(e&&e_.some(t=>t.code===e))return e}catch{}return null}function __(){if(typeof navigator>`u`)return null;let e=[...navigator.languages??[],navigator.language].filter(Boolean);for(let t of e){let e=t.toLowerCase().split(`-`)[0];if(e_.some(t=>t.code===e))return e}return null}async function v_(){try{let e=new AbortController,t=window.setTimeout(()=>e.abort(),2500),n=await fetch(h_,{signal:e.signal});if(window.clearTimeout(t),n.ok){let e=await n.json();if(e.locale&&e_.some(t=>t.code===e.locale))return e.locale}}catch{}return`en`}async function y_(e){let t=r_.get(e);if(t)return t;if(e===`en`)return{};let n=(await f_[e]()).default??{};return r_.set(e,n),n}function b_(e){if(!e||i_===`en`)return e;let t=e.match(/^\s*/)?.[0]??``,n=e.match(/\s*$/)?.[0]??``,r=e.trim();if(!r)return e;let i=X[r];if(i)return`${t}${i}${n}`;let a=r.match(/^([^\w\u00C0-\u024F]+\s+)(.+)$/);if(a){let[,e,r]=a,i=X[r];if(i)return`${t}${e}${i}${n}`}let o=r.match(/^Moon of (.+)$/);if(o){let e=X[`Moon of {body}`],r=X[o[1]]??o[1];if(e)return`${t}${e.replace(`{body}`,r)}${n}`}let s=r.match(/^All \((\d+)\)$/);if(s&&X.All)return`${t}${X.All} (${s[1]})${n}`;let c=r.match(/^(\d+) chapters$/);if(c&&X.chapters)return`${t}${c[1]} ${X.chapters}${n}`;let l=r.match(/^(.+?)\s*·\s*(\d+m\s*\d+s)$/);if(l){let e=X[l[1]];if(e)return`${t}${e} · ${l[2]}${n}`}let u=r.match(/^(.+?)\s*·\s*Launched (\d{4})$/);if(u&&X.Launched)return`${t}${u[1]} · ${X.Launched} ${u[2]}${n}`;let d=r.match(/^Launched (\d{4})$/);if(d&&X.Launched)return`${t}${X.Launched} ${d[1]}${n}`;let f=r.match(/^([A-Za-z][A-Za-z0-9\s'-]+?)\s*·\s*(.+)$/);if(f){if(r.includes(` · `)){let e=r.split(` · `),i=!1,a=e.map(e=>{let t=X[e];return t?(i=!0,t):e});if(i)return`${t}${a.join(` · `)}${n}`}let e=X[f[1]];if(e)return`${t}${e} · ${f[2]}${n}`}let p=r.match(/^(Restored View|Focused on|Looking at|Orbiting):\s*(.+)$/);if(p){let e=X[p[1]],r=X[p[2]]??p[2];if(e)return`${t}${e}: ${r}${n}`}let m=r.match(/^Short Share Link copied!\s*(\(#s=[a-z0-9]+\))$/i);if(m){let e=X[`Short Share Link copied!`];if(e)return`${t}${e} ${m[1]}${n}`}let h=r.match(/^Toggle (.+) orbital path$/);if(h){let e=X[h[1]]??h[1],r=X[`Toggle {body} orbital path`];if(r)return`${t}${r.replace(`{body}`,e)}${n}`}let g=r.match(/^Toggle 1\/8 interior cutaway of (.+) \(time-synced internal structure\)$/);if(g){let e=X[g[1]]??g[1],r=X[`Toggle 1/8 interior cutaway of {body}`];if(r)return`${t}${r.replace(`{body}`,e)}${n}`}return e}function x_(e){let t=e.tagName;return!!(t===`SCRIPT`||t===`STYLE`||t===`CANVAS`||t===`SVG`||t===`NOSCRIPT`||e.hasAttribute(`data-i18n-skip`))}function S_(e){if(e.nodeType===Node.TEXT_NODE){let t=e,n=t.parentElement;if(!n||x_(n))return;let r=t.nodeValue??``;if(!r.trim())return;let i=l_.get(t);i===void 0&&(i=r,l_.set(t,i));let a=i_===`en`?i:b_(i);a!==r&&(t.nodeValue=a);return}if(e.nodeType!==Node.ELEMENT_NODE)return;let t=e;if(!x_(t)){for(let e of d_){let n=t.getAttribute(e);if(!n)continue;let r=u_.get(t);r||(r={},u_.set(t,r)),r[e]===void 0&&(r[e]=n);let i=i_===`en`?r[e]:b_(r[e]);i!==n&&t.setAttribute(e,i)}for(let e=t.firstChild;e;e=e.nextSibling)S_(e)}}function C_(e){let t=e.getAttribute(`title`);if(t){let n=u_.get(e),r=n?.title??t;s_=!0;try{e.setAttribute(`data-wr-tooltip`,t),e.removeAttribute(`title`);let i=n??{};i[`data-wr-tooltip`]=r,delete i.title,u_.set(e,i)}finally{o_?.takeRecords(),s_=!1}return t}return e.getAttribute(`data-wr-tooltip`)??``}function w_(e=document.body){if(typeof document<`u`&&e){s_=!0;try{S_(e)}finally{o_?.takeRecords(),s_=!1}}}function T_(){if(a_||typeof document>`u`||typeof MutationObserver>`u`)return;a_=!0;let e=new MutationObserver(e=>{if(s_)return;let t=!1;for(let n of e){if(n.type===`childList`){for(let e of n.addedNodes)if(!(e.nodeType===Node.ELEMENT_NODE&&x_(e))){t=!0;break}}else if(n.type===`characterData`){let e=n.target,r=e.parentElement;if(r&&!x_(r)){let n=e.nodeValue??``;n.trim()&&(l_.set(e,n),t=!0)}}else if(n.type===`attributes`&&n.attributeName){let e=n.target;if(!x_(e)){let r=e.getAttribute(n.attributeName);if(r){let i=u_.get(e);i||(i={},u_.set(e,i)),i[n.attributeName]=r,t=!0}}}if(t)break}t&&i_!==`en`&&(c_||typeof document>`u`||(c_=!0,queueMicrotask(()=>{c_=!1,i_!==`en`&&document.body&&w_(document.body)})))});o_=e,e.observe(document.body,{childList:!0,subtree:!0,characterData:!0,attributes:!0,attributeFilter:[`title`,`data-wr-tooltip`,`placeholder`,`aria-label`]})}async function E_(e,t=!0){let n=m_(e),r=await y_(n.code);if(i_=n.code,X=r,typeof document<`u`&&(document.documentElement.lang=n.code,document.documentElement.dir=n.dir,w_(document.body)),t&&typeof window<`u`)try{window.localStorage.setItem(n_,n.code)}catch{}n1(),typeof window<`u`&&window.dispatchEvent(new CustomEvent(t_,{detail:{locale:n.code}}))}var e1=null,t1=null;function n1(){if(!e1)return;let e=m_(i_);if(e1.innerHTML=`<span class="lang-globe">🌐</span><span class="lang-code">${e.short}</span>`,t1)for(let e of t1.querySelectorAll(`.lang-option`))e.classList.toggle(`active`,e.dataset.locale===i_)}function r1(){if(typeof document>`u`||document.getElementById(`lang-switcher`))return;let e=document.createElement(`div`);e.id=`lang-switcher`,e.className=`lang-switcher`,e.setAttribute(`data-i18n-skip`,`true`);let t=document.createElement(`button`);t.type=`button`,t.className=`lang-switcher-btn`,t.title=`Language / Sprache`,t.setAttribute(`aria-label`,`Language`),t.setAttribute(`aria-haspopup`,`menu`),t.setAttribute(`aria-expanded`,`false`);let n=document.createElement(`div`);n.className=`lang-switcher-menu`,n.setAttribute(`role`,`menu`),n.setAttribute(`data-i18n-skip`,`true`);for(let e of e_){let r=document.createElement(`button`);r.type=`button`,r.className=`lang-option`,r.dataset.locale=e.code,r.setAttribute(`role`,`menuitem`),r.innerHTML=`<span class="lang-opt-native">${e.native}</span><span class="lang-opt-code">${e.short}</span>`,r.addEventListener(`click`,r=>{r.stopPropagation(),n.classList.remove(`open`),t.setAttribute(`aria-expanded`,`false`),E_(e.code,!0)}),n.appendChild(r)}t.addEventListener(`click`,e=>{e.stopPropagation();let r=n.classList.toggle(`open`);t.setAttribute(`aria-expanded`,String(r))}),document.addEventListener(`click`,()=>{n.classList.contains(`open`)&&(n.classList.remove(`open`),t.setAttribute(`aria-expanded`,`false`))}),e.append(t,n),document.body.appendChild(e),e1=t,t1=n,n1()}async function i1(){if(typeof document>`u`)return;r1(),T_();let e=g_()??__()??await v_();e===`en`?(document.documentElement.lang=`en`,document.documentElement.dir=`ltr`,n1()):await E_(e,!1)}var a1=`whiterabbit:ui-prefs-changed`,o1=`whiterabbit_ui_prefs_v1`,s1={showTelemetryStrip:!0,showSelectionReticle:!0,showQuickbar:!0,showWelcomeChips:!0,showContextBar:!0,showPhotoStamp:!0,showScaleBar:!0},c1=null;function l1(){let e={...s1};try{if(typeof window<`u`&&window.localStorage){let t=window.localStorage.getItem(o1);if(t){let n=JSON.parse(t);for(let t of Object.keys(s1))typeof n[t]==`boolean`&&(e[t]=n[t])}}}catch{}return e}function u1(){return c1||=l1()}function d1(e,t){let n=u1();if(n[e]!==t){n[e]=t;try{typeof window<`u`&&window.localStorage&&window.localStorage.setItem(o1,JSON.stringify(n))}catch{}typeof window<`u`&&window.dispatchEvent(new CustomEvent(a1,{detail:{key:e,value:t,prefs:{...n}}}))}}var f1=6371,p1=398600.4418,m1=Math.PI/180;function h1(e,t,n,r){try{let i=parseInt(t.slice(18,20).trim(),10),a=parseFloat(t.slice(20,32).trim()),o=i>=57?1900+i:2e3+i,s=Date.UTC(o,0,1,0,0,0)+(a-1)*86400*1e3,c=parseFloat(n.slice(8,16).trim()),l=parseFloat(n.slice(17,25).trim()),u=parseFloat(`0.${n.slice(26,33).trim()}`),d=parseFloat(n.slice(34,42).trim()),f=parseFloat(n.slice(43,51).trim()),p=parseFloat(n.slice(52,63).trim());if(!Number.isFinite(p)||p<=0)return null;let m=p*2*Math.PI/86400,h=Math.cbrt(p1/(m*m));return{name:e.trim(),group:r,epochMs:s,incRad:c*m1,raanRad:l*m1,ecc:u,argpRad:d*m1,maRad:f*m1,meanMotionRadPerSec:m,semiMajorAxisKm:h}}catch{return null}}function g1(e,t,n){let r=(t-e.epochMs)*.001,i=e.maRad+e.meanMotionRadPerSec*r;i=(i%(2*Math.PI)+2*Math.PI)%(2*Math.PI);let a=e.ecc>.8?Math.PI*.5:i+e.ecc*Math.sin(i);for(let t=0;t<8;t++){let t=(a-e.ecc*Math.sin(a)-i)/Math.max(1-e.ecc*Math.cos(a),1e-6);if(a-=t,Math.abs(t)<1e-11)break}let o=e.semiMajorAxisKm/f1,s=o*(Math.cos(a)-e.ecc),c=o*Math.sqrt(Math.max(0,1-e.ecc*e.ecc))*Math.sin(a),l=Math.cos(e.raanRad),u=Math.sin(e.raanRad),d=Math.cos(e.argpRad),f=Math.sin(e.argpRad),p=Math.cos(e.incRad),m=Math.sin(e.incRad),h=(l*d-u*f*p)*s+(-l*f-u*d*p)*c,g=(u*d+l*f*p)*s+(-u*f+l*d*p)*c,_=f*m*s+d*m*c;n.set(h,_,-g)}var _1={gps:[.28,.92,.56],galileo:[.35,.72,1],glonass:[1,.62,.3],geo:[1,.86,.36],stations:[.75,.98,1]},v1=14,y1=class{group;earthMesh;earthBaseRadius;loaded=!1;loading=!1;sats=[];points=null;trailSegments=null;geoRing=null;debrisPoints=null;debrisTimeUniform=null;lastSatsDateMs=NaN;lastSatsShowTrails=!1;tmpPos=new T;tmpPrev=new T;constructor(e,t,n){this.earthMesh=t,this.earthBaseRadius=n,this.group=new g,this.group.name=`EarthConstellationsGroup`,this.group.visible=U.showEarthConstellations||U.showEarthDebris,e.add(this.group)}setVisible(e){U.showEarthConstellations=e,this.syncVisibility()}setDebrisVisible(e){U.showEarthDebris=e,e&&!this.debrisPoints&&this.buildDebrisBelt(),this.syncVisibility()}syncVisibility(){let e=U.showEarthConstellations,t=U.showEarthDebris;this.group.visible=e||t,this.points&&(this.points.visible=e),this.geoRing&&(this.geoRing.visible=e),this.trailSegments&&(this.trailSegments.visible=e&&U.showSpacecraftTrails),this.debrisPoints&&(this.debrisPoints.visible=t),e&&!this.loaded&&!this.loading&&this.load()}buildDebrisBelt(){let e=2400,t=new Float32Array(e*3),n=new Float32Array(e*4),r=new Float32Array(e),i=new Float32Array(e*3),a=new Float32Array(e),o=133791,s=()=>(o=Math.imul(o,1664525)+0x3c6ef35f>>>0)/4294967296;for(let t=0;t<e;t++){let e=s(),o,c,l,u,d;e<.62?(o=450+s()**.75*750,c=e<.36?96+(s()-.5)*8:51+(s()-.5)*32,l=1,u=.42+s()*.25,d=.28+s()*.18):e<.84?(o=1200+s()*19e3,c=20+s()*65,l=1,u=.68,d=.35):(o=35750+s()*650,c=(s()-.5)*14,l=1,u=.85,d=.45);let f=(f1+o)/f1,p=f1+o,m=Math.sqrt(p1/(p*p*p));n[t*4]=f,n[t*4+1]=c*m1,n[t*4+2]=s()*Math.PI*2,n[t*4+3]=s()*Math.PI*2,r[t]=m,i[t*3]=l,i[t*3+1]=u,i[t*3+2]=d,a[t]=o<1200?2.6+s()*1.4:2.1+s()*1}let c=new F;c.setAttribute(`position`,new B(t,3)),c.setAttribute(`aOrb1`,new B(n,4)),c.setAttribute(`aOmega`,new B(r,1)),c.setAttribute(`color`,new B(i,3)),c.setAttribute(`aSize`,new B(a,1));let l={value:0},u=-23.439*m1,d=new R({uniforms:{uTimeSec:l,uCosO:{value:Math.cos(u)},uSinO:{value:Math.sin(u)}},vertexShader:`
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
      `,transparent:!0,depthWrite:!1,blending:2});this.debrisTimeUniform=l,this.debrisPoints=new ce(c,d),this.debrisPoints.frustumCulled=!1,this.debrisPoints.visible=U.showEarthDebris,this.group.add(this.debrisPoints)}async load(){if(!(this.loaded||this.loading)){this.loading=!0;try{let e=await fetch(`/assets/data/earth_constellations.json`);if(!e.ok)throw Error(`HTTP ${e.status}`);let t=await e.json(),n=[];for(let[e,r]of Object.entries(t.groups??{}))for(let t of r){let r=h1(t.name,t.line1,t.line2,e);r&&n.push(r)}this.sats=n,this.buildVisuals(),this.loaded=!0,this.update(U.date)}catch(e){console.warn(`[EarthConstellations] Failed to load:`,e)}finally{this.loading=!1}}}buildVisuals(){let e=this.sats.length,t=new Float32Array(e*3),n=new Float32Array(e*3),r=new Float32Array(e);for(let t=0;t<e;t++){let e=this.sats[t].group,i=_1[e]??[.8,.9,1];n[t*3]=i[0],n[t*3+1]=i[1],n[t*3+2]=i[2],r[t]=e===`stations`?7.5:e===`geo`?5.2:6}let i=new F;i.setAttribute(`position`,new B(t,3)),i.setAttribute(`color`,new B(n,3)),i.setAttribute(`aSize`,new B(r,1));let a=new R({vertexShader:`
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
      `,transparent:!0,depthWrite:!1,blending:2});this.points=new ce(i,a),this.points.frustumCulled=!1,this.group.add(this.points);let o=new Float32Array(e*28*3),s=new Float32Array(e*28*3),c=new Float32Array(e*28);for(let t=0;t<e;t++){let e=_1[this.sats[t].group]??[.8,.9,1],n=t*28;for(let t=0;t<v1;t++){let r=(1-t/v1)**1.7,i=(1-(t+1)/v1)**1.7,a=n+t*2,o=a+1;c[a]=r,c[o]=i,s[a*3]=e[0],s[a*3+1]=e[1],s[a*3+2]=e[2],s[o*3]=e[0],s[o*3+1]=e[1],s[o*3+2]=e[2]}}let l=new F;l.setAttribute(`position`,new B(o,3)),l.setAttribute(`color`,new B(s,3)),l.setAttribute(`aAlpha`,new B(c,1));let u=new R({vertexShader:`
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
      `,transparent:!0,depthWrite:!1,blending:2});this.trailSegments=new Se(l,u),this.trailSegments.frustumCulled=!1,this.trailSegments.visible=U.showSpacecraftTrails,this.group.add(this.trailSegments);let d=[],f=42164/f1;for(let e=0;e<128;e++){let t=e/128*Math.PI*2;d.push(new T(Math.cos(t)*f,0,Math.sin(t)*f))}let p=new F().setFromPoints(d),m=new E({color:0xffd260,transparent:!0,opacity:.16,depthWrite:!1});this.geoRing=new te(p,m),this.geoRing.rotation.z=-23.439*m1,this.group.add(this.geoRing)}update(e){if(!U.showEarthConstellations&&!U.showEarthDebris){this.group.visible=!1;return}this.group.visible=!0,U.showEarthDebris&&!this.debrisPoints&&this.buildDebrisBelt(),this.debrisPoints&&(this.debrisPoints.visible=U.showEarthDebris),this.group.position.copy(this.earthMesh.position);let t=this.earthBaseRadius*U.planetScale;this.group.scale.setScalar(t);let n=-23.439*m1,r=Math.cos(n),i=Math.sin(n),a=e.getTime();if(U.showEarthDebris&&this.debrisTimeUniform&&(this.debrisTimeUniform.value=(a-946728e6)*.001),!U.showEarthConstellations){this.points&&(this.points.visible=!1),this.geoRing&&(this.geoRing.visible=!1),this.trailSegments&&(this.trailSegments.visible=!1);return}if(!this.loaded){this.loading||this.load();return}if(!this.points)return;this.points.visible=!0,this.geoRing&&(this.geoRing.visible=!0);let o=U.showSpacecraftTrails&&!!this.trailSegments;if(this.trailSegments&&(this.trailSegments.visible=o),a===this.lastSatsDateMs&&o===this.lastSatsShowTrails)return;this.lastSatsDateMs=a,this.lastSatsShowTrails=o;let s=this.points.geometry.getAttribute(`position`),c=s.array,l=o&&this.trailSegments?this.trailSegments.geometry.getAttribute(`position`).array:null;for(let e=0;e<this.sats.length;e++){let t=this.sats[e];g1(t,a,this.tmpPos);let n=this.tmpPos.x*r-this.tmpPos.y*i,o=this.tmpPos.x*i+this.tmpPos.y*r,s=this.tmpPos.z;if(c[e*3]=n,c[e*3+1]=o,c[e*3+2]=s,l){let c=2*Math.PI/t.meanMotionRadPerSec*1e3*(t.group===`geo`?.032:t.group===`stations`?.11:.062);this.tmpPrev.set(n,o,s);let u=e*28;for(let e=1;e<=v1;e++){g1(t,a-e/v1*c,this.tmpPos);let n=this.tmpPos.x*r-this.tmpPos.y*i,o=this.tmpPos.x*i+this.tmpPos.y*r,s=this.tmpPos.z,d=(u+(e-1)*2)*3;l[d]=this.tmpPrev.x,l[d+1]=this.tmpPrev.y,l[d+2]=this.tmpPrev.z,l[d+3]=n,l[d+4]=o,l[d+5]=s,this.tmpPrev.set(n,o,s)}}}s.needsUpdate=!0,o&&this.trailSegments&&(this.trailSegments.geometry.getAttribute(`position`).needsUpdate=!0)}},b1=new T(0,1,0),x1=50/149597870.7,S1=Math.PI/180,C1={Earth:6371,Moon:1737.4,Mars:3389.5,Mercury:2439.7,Venus:6051.8,Jupiter:69911,Ceres:469.7},w1={iss:{file:`iss.glb`,name:`International Space Station (ISS)`,summary:`Crewed modular research laboratory orbiting Earth at ~420 km altitude (real NORAD TLE).`,cat:`station`,sizeM:109},hubble:{file:`hubble.glb`,name:`Hubble Space Telescope`,summary:`2.4 m optical/UV space observatory in 535 km Low Earth Orbit since 1990 (real NORAD TLE).`,cat:`telescope`,sizeM:13.2},tiangong:{file:`iss.glb`,name:`Tiangong Space Station (CSS)`,summary:`Chinese modular space station orbiting Earth at ~390 km altitude (real NORAD TLE).`,cat:`station`,sizeM:55},chandra:{file:`chandra.glb`,name:`Chandra X-ray Observatory`,summary:`High-energy X-ray telescope in a highly elliptical 64-hour Earth orbit (real NORAD TLE).`,cat:`telescope`,sizeM:13.8},jwst:{file:`jwst.glb`,name:`James Webb Space Telescope (JWST)`,summary:`6.5 m infrared observatory orbiting the Sun-Earth L2 point 1.5 million km beyond Earth.`,cat:`telescope`,sizeM:21.2},soho:{file:`soho.glb`,name:`SOHO Solar Observatory`,summary:`ESA/NASA solar telescope stationed in a halo orbit around the Sun-Earth L1 point.`,cat:`telescope`,sizeM:4.3},dscovr:{file:`dscovr.glb`,name:`DSCOVR (Deep Space Climate Observatory)`,summary:`Space weather & Earth EPIC full-disc observatory orbiting Sun-Earth L1.`,cat:`telescope`,sizeM:2.3},tess:{file:`tess.glb`,name:`TESS Exoplanet Hunter`,summary:`Transiting Exoplanet Survey Satellite in a 2:1 lunar-resonant Earth orbit.`,cat:`telescope`,sizeM:3.7},messenger:{file:`messenger.glb`,name:`MESSENGER (Mercury Orbiter)`,summary:`First spacecraft to orbit Mercury (2011–2015), mapping its entire surface & magnetic field.`,cat:`orbiter`,sizeM:3},magellan:{file:`magellan.glb`,name:`Magellan (Venus Radar Mapper)`,summary:`NASA SAR radar orbiter that mapped 98% of Venus through its thick sulfuric-acid clouds.`,cat:`orbiter`,sizeM:6.4}},T1=null,E1=null;function e0(){if(E1)return E1;if(typeof document>`u`)return null;let e=document.createElement(`canvas`);e.width=64,e.height=64;let t=e.getContext(`2d`);if(!t)return null;let n=t.createRadialGradient(32,32,0,32,32,32);return n.addColorStop(0,`rgba(255, 255, 255, 1.0)`),n.addColorStop(.16,`rgba(255, 255, 255, 0.92)`),n.addColorStop(.36,`rgba(210, 240, 255, 0.42)`),n.addColorStop(.68,`rgba(150, 215, 255, 0.10)`),n.addColorStop(1,`rgba(120, 200, 255, 0.0)`),t.fillStyle=n,t.fillRect(0,0,64,64),E1=new ne(e),E1.needsUpdate=!0,E1}var t0=96;function n0(e,t){let n=Math.PI*2,r=e%n;r>Math.PI?r-=n:r<-Math.PI&&(r+=n);let i=t>.8?Math.sign(r||1)*Math.PI*.5:r+t*Math.sin(r);for(let e=0;e<8;e++){let e=i-t*Math.sin(i)-r,n=1-t*Math.cos(i),a=e/Math.max(n,1e-6);if(i-=a,Math.abs(a)<1e-11)break}return i}function r0(e){let t=new Float32Array(291),n=new Float32Array(97);for(let e=0;e<=t0;e++){let t=1-e/t0;n[e]=t**1.75}let r=new F;r.setAttribute(`position`,new B(t,3)),r.setAttribute(`aAlpha`,new B(n,1));let i=new R({uniforms:{uColor:{value:new L(e)},uOpacity:{value:.78}},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2}),a=new M(r,i);return a.frustumCulled=!1,a.visible=!1,a}var i0=`whiterabbit:inspect-fleet-entry`;function a0(e){switch(e){case`launchpad`:return`Orbital Spaceport`;case`dsn`:return`Deep Space Network (DSN)`;case`lander`:return`Surface Lander / Rover`;case`station`:return`Space Station`;case`telescope`:return`Space Telescope`;default:return`Orbital Spacecraft`}}function o0(e,t){return`${Math.abs(e).toFixed(2)}° ${e>=0?`N`:`S`}, ${Math.abs(t).toFixed(2)}° ${t>=0?`E`:`W`}`}function s0(){return T1?.getEntries()??[]}function c0(e,t,n){return T1?.pickVisibleEntryAtScreen(e,t,n)??null}function l0(e,t,n){T1?.focusEntry(e,t,n)}function u0(e,t,n=new T){return T1?.getEntryWorldPosition(e,t,n)??null}var d0=new Set([`earth`,`moon`,`mars`,`mercury`,`venus`,`ceres`]),f0=new Map;function p0(e){let t=e.trim().toLowerCase();return d0.has(t)?!0:T1?T1.getEntries().some(e=>e.parentBody.toLowerCase()===t):!1}function m0(e){let t=e.trim().toLowerCase(),n=f0.get(t);return n===void 0?U.showSpacecraftFleets:n}function h0(e,t){let n=e.trim().toLowerCase();f0.set(n,t),T1&&T1.refreshGroupVisibility(),window.dispatchEvent(new CustomEvent(`whiterabbit:display-sync`))}function g0(){let e=[];for(let t of d0)m0(t)&&e.push(t);return e.sort()}var _0=class{group;planets;sun;entries=[];bodyLookup=new Map;gltfLoader;loaded=!1;loading=!1;highlightedSurfaceId=null;tmpVec=new T;tmpVec2=new T;tmpLocalParent=new T;tmpQuat=new h;tmpInvGroupQuat=new h;tmpTrailPt=new T;constructor(e,n,r){this.planets=n,this.sun=r,T1=this,_5(()=>this.getClickTargets()),g5((e,t,n,r,i)=>{let a=this.pickVisibleEntryAtScreen(e,t,n);return a?(i===`focus`?this.focusEntry(a,n,r):window.dispatchEvent(new CustomEvent(i0,{detail:{entry:a}})),!0):!1}),this.group=new g,this.group.name=`SpacecraftFleetsGroup`,this.group.visible=U.showSpacecraftFleets,e.add(this.group),this.gltfLoader=new s;let i=new t;i.setDecoderPath(`/draco/`),this.gltfLoader.setDRACOLoader(i),this.rebuildBodyLookup(),this.loadCatalogs()}rebuildBodyLookup(){this.bodyLookup.clear();for(let e of this.planets){this.bodyLookup.set(e.data.name,{mesh:e.mesh,radius:e.data.radius||1,data:e.data,type:`planet`});for(let t of e.moons??[])this.bodyLookup.set(t.data.name,{mesh:t.mesh,radius:t.data.radius||.27,data:t.data,type:`moon`})}}ensureParentVisible(e){if(e.type===`moon`){e.mesh.visible=!0,e.mesh.parent&&(e.mesh.parent.visible=!0);let t=e.data.category;t===`major`?U.showMajorMoons=!0:t===`small`?U.showSmallMoons=!0:U.showLargestMoons=!0}else e.data.type===`dwarf`&&(e.mesh.visible=!0,U.showDwarfPlanets=!0)}getEntryWorldPosition(e,t,n=new T){let r=this.bodyLookup.get(e.parentBody);return r?(this.ensureParentVisible(r),m0(e.parentBody)||h0(e.parentBody,!0),this.group.visible||this.refreshGroupVisibility(),this.update(U.date,t,e.id),e.mesh.updateWorldMatrix(!0,!1),e.mesh.getWorldPosition(n),n):null}getEntries(){return this.entries}getVisibleEntries(){return!this.group.visible||!this.loaded?[]:this.entries.filter(e=>e.mesh.visible)}pickVisibleEntryAtScreen(e,t,n){let r=this.getVisibleEntries();if(r.length===0)return null;let i=Math.max(window.innerWidth||1,1),a=Math.max(window.innerHeight||1,1),o=n instanceof d?n.fov:45,s=Math.tan(o*.5*S1),c=n.position,l=new T,u=new T,f=new T,p=new T,m=new T,h=new T,g=new T,_=new T,v=null,y=1/0;for(let o of r){o.mesh.updateWorldMatrix(!0,!1),o.mesh.getWorldPosition(l);let r=this.bodyLookup.get(o.parentBody);if(r&&r.mesh.visible){r.mesh.updateWorldMatrix(!0,!1),r.mesh.getWorldPosition(f);let e=r.radius*U.planetScale;if(o.surface){if(p.subVectors(l,f),m.subVectors(c,l),p.lengthSq()>1e-18&&m.lengthSq()>1e-18&&(p.normalize(),m.normalize(),p.dot(m)<-.02))continue}else{h.subVectors(l,c);let t=h.lengthSq();if(t>1e-18){g.subVectors(f,c);let n=V.clamp(g.dot(h)/t,0,1);if(n>0&&n<1&&(_.copy(c).addScaledVector(h,n),_.distanceTo(f)<e*.985))continue}}}if(u.copy(l).project(n),u.z<-1||u.z>1)continue;let d=(u.x*.5+.5)*i,b=(-u.y*.5+.5)*a,x=Math.hypot(e-d,t-b),S=c.distanceTo(l),C=o.mesh.scale.x,w=S>1e-12&&s>1e-6?C/(2*S*s)*a:0,T=Math.max(18,Math.min(64,w+9));if(x<=T){let e=x/T;e<y&&(y=e,v=o)}}return v}getClickTargets(){if(!this.group.visible||!this.loaded)return[];let e=[];for(let t of this.entries)t.mesh.visible&&e.push({mesh:t.mesh,data:{name:t.name,radius:Math.max(t.mesh.scale.x*1.4,2e-7)/Math.max(U.planetScale,1e-6),requiresRealScale:t.requiresRealScale,isExoplanet:!0},type:`planet`});return e}refreshGroupVisibility(){let e=Array.from(f0.values()).some(Boolean);this.group.visible=U.showSpacecraftFleets||e}setVisible(e){U.showSpacecraftFleets=e,f0.clear(),this.group.visible=e,window.dispatchEvent(new CustomEvent(`whiterabbit:display-sync`))}async loadCatalogs(){if(!(this.loaded||this.loading)){this.loading=!0;try{let[e,t]=await Promise.all([fetch(`/assets/spacecraft_ephemeris.json`),fetch(`/assets/data/orbital_fleets.json`)]),n=e.ok?await e.json():{},r=t.ok?await t.json():{},i=new Set,a=new Ce(.5,10,10),o=new pe({visible:!1}),s=new xe(.76,1,36);s.rotateX(-Math.PI/2);let c=e0(),l=e=>{if(i.has(e.id))return;i.add(e.id);let t=e.category===`station`?8320511:e.category===`telescope`?0xffdf80:e.category===`lander`?0xff9a6e:e.category===`dsn`?7271080:e.category===`launchpad`?0xbba0ff:0x9cd4ff,n=new z(a,o),r,l,u;if(n.name=`Fleet_${e.id}`,e.surface){if(l=new z(s,new pe({color:t,transparent:!0,opacity:.78,side:2,depthWrite:!1,blending:2})),n.add(l),c){let e=new D({map:c,color:t,transparent:!0,opacity:.9,depthWrite:!1,blending:2,sizeAttenuation:!0});(r=new et(e)).scale.setScalar(.95),n.add(r)}}else{if(c){let e=new D({map:c,color:t,transparent:!0,opacity:.92,depthWrite:!1,blending:2,sizeAttenuation:!0});(r=new et(e)).scale.setScalar(2.4),n.add(r)}u=r0(t),this.group.add(u)}let d={...e,mesh:n,beaconSprite:r,surfaceRing:l,trailLine:u,trailColor:t,modelLoaded:!1,modelLoading:!1};n.userData={fleetEntry:d},this.group.add(n),this.entries.push(d)};for(let[e,t]of Object.entries(n.tles??{})){let n=h1(t.name,t.line1,t.line2,`tle`);if(!n)continue;let r=w1[e];l({id:e,name:r?.name??t.name,category:r?.cat??`station`,parentBody:`Earth`,summary:r?.summary??`Live Earth-orbiting spacecraft (NORAD ${t.noradId}).`,modelFile:r?.file,realSizeMeters:r?.sizeM??15,requiresRealScale:!0,tle:n})}for(let[e,t]of Object.entries(n.lagrangeOrbits??{})){let n=w1[e];l({id:e,name:n?.name??e.toUpperCase(),category:`telescope`,parentBody:`Earth`,summary:n?.summary??`Space observatory at Sun-Earth ${t.point}.`,modelFile:n?.file,realSizeMeters:t.realSizeMeters??n?.sizeM??10,requiresRealScale:!0,lagrange:{point:t.point,haloSemiAxesKm:t.haloSemiAxesKm,periodDays:t.periodDays,sunShieldFacesSun:t.sunShieldFacesSun}})}let u=0;for(let e of r.moonOrbiters??[])l({id:e.id,name:e.name,category:`orbiter`,parentBody:`Moon`,agency:e.agency,summary:e.summary??`Lunar orbiter (${e.agency??`International`}).`,modelFile:e.model,realSizeMeters:e.realSizeMeters??3.5,requiresRealScale:!0,kepler:{semiMajorAxisKm:e.semiMajorAxisKm,eccentricity:e.eccentricity,inclinationDeg:e.inclinationDeg,raanDeg:e.raanDeg??u*42,argPeriDeg:e.argPeriDeg??270,periodMinutes:e.periodMinutes,phaseOffsetRad:u++*1.1}});for(let e of r.marsOrbiters??[])l({id:e.id,name:e.name,category:`orbiter`,parentBody:`Mars`,agency:e.agency,summary:e.summary??`Mars orbiter (${e.agency??`International`}).`,modelFile:e.model,realSizeMeters:e.realSizeMeters??5,requiresRealScale:!0,kepler:{semiMajorAxisKm:e.semiMajorAxisKm,eccentricity:e.eccentricity,inclinationDeg:e.inclinationDeg,raanDeg:e.raanDeg??u*38,argPeriDeg:e.argPeriDeg??270,periodMinutes:e.periodMinutes,phaseOffsetRad:u++*.95}});for(let[e,t]of Object.entries(n.planetaryOrbiters??{})){if(i.has(e))continue;let n=w1[e];l({id:e,name:n?.name??e.toUpperCase(),category:n?.cat??`orbiter`,parentBody:t.parentBody,summary:n?.summary??`Planetary orbiter around ${t.parentBody}.`,modelFile:n?.file,realSizeMeters:t.realSizeMeters??n?.sizeM??4,requiresRealScale:!0,kepler:{semiMajorAxisKm:t.semiMajorAxisKm,eccentricity:t.eccentricity,inclinationDeg:t.inclinationDeg,raanDeg:u*55,argPeriDeg:270,periodMinutes:t.periodMinutes,phaseOffsetRad:u++*1.3}})}for(let[e,t]of Object.entries(n.surfaceLandmarks??{}))l({id:e,name:t.name,category:`lander`,parentBody:t.parentBody,summary:`Surface landmark on ${t.parentBody} (${t.latDeg.toFixed(2)}°N, ${t.lonDeg.toFixed(2)}°E).`,modelFile:t.model,realSizeMeters:t.realSizeMeters??5,requiresRealScale:!1,surface:{latDeg:t.latDeg,lonDeg:t.lonDeg}});for(let e of r.launchSites??[])l({id:`launch_${e.id}`,name:e.name,category:`launchpad`,parentBody:`Earth`,country:e.country,summary:`Orbital Spaceport (${e.country}) — ${o0(e.latDeg,e.lonDeg)}.`,realSizeMeters:150,requiresRealScale:!1,surface:{latDeg:e.latDeg,lonDeg:e.lonDeg}});for(let e of r.dsnStations??[])l({id:`dsn_${e.id}`,name:e.name,category:`dsn`,parentBody:`Earth`,country:e.country,summary:`NASA Deep Space Network 70m Antenna Complex (${e.country}) — ${o0(e.latDeg,e.lonDeg)}.`,realSizeMeters:70,requiresRealScale:!1,surface:{latDeg:e.latDeg,lonDeg:e.lonDeg}});this.loaded=!0,window.dispatchEvent(new CustomEvent(`whiterabbit:fleets-loaded`))}catch(e){console.warn(`[SpacecraftFleets] Failed to load catalogs:`,e)}finally{this.loading=!1}}}ensureModelLoaded(e){if(e.modelLoaded||e.modelLoading||!e.modelFile)return;e.modelLoading=!0;let t=`/assets/models/${e.modelFile}`;this.gltfLoader.load(t,t=>{let n=t.scene,r=new P().setFromObject(n),i=new T,a=new T;r.getSize(i),r.getCenter(a);let o=1/Math.max(i.x,i.y,i.z,1e-4);n.position.copy(a).multiplyScalar(-o),n.scale.setScalar(o),e.mesh.add(n),e.modelLoaded=!0,e.modelLoading=!1},void 0,()=>{e.modelLoading=!1})}focusEntry(e,t,n){let r=this.bodyLookup.get(e.parentBody),i;if(!r)return;if(this.ensureParentVisible(r),m0(e.parentBody)||h0(e.parentBody,!0),this.group.visible||this.refreshGroupVisibility(),e.surface&&!e.modelFile){this.highlightedSurfaceId=e.id,this.update(U.date,t,e.id),S5({mesh:r.mesh,data:r.data,type:r.type},t,n),un(r.mesh,r.radius,e.surface.latDeg,e.surface.lonDeg,e.name,t,n,1.22),this.update(U.date,t,e.id);return}if(this.highlightedSurfaceId=null,e.requiresRealScale&&ht(e.name),this.ensureModelLoaded(e),this.update(U.date,t,e.id),e.mesh.updateWorldMatrix(!0,!1),e.surface){r.mesh.updateWorldMatrix(!0,!1),r.mesh.getWorldQuaternion(this.tmpQuat);let t=wt(e.surface.latDeg,e.surface.lonDeg,new T).applyQuaternion(this.tmpQuat).normalize(),n=new T(0,1,0).applyQuaternion(this.tmpQuat).normalize(),a=new T().crossVectors(n,t);a.lengthSq()<1e-6&&a.set(1,0,0),a.normalize(),i=t.multiplyScalar(.82).addScaledVector(a,.57).normalize()}let a=Math.max(e.mesh.scale.x*1.4,2e-7);S5({mesh:e.mesh,data:{name:e.name,radius:a/Math.max(U.planetScale,1e-6),requiresRealScale:e.requiresRealScale,isExoplanet:!0},type:`planet`},t,n,.35,i)}computeKeplerPosAtE(e,t,n,r,i,a){let o=Math.max(1.06,e.semiMajorAxisKm/i),s=o*(Math.cos(t)-e.eccentricity),c=o*Math.sqrt(Math.max(0,1-e.eccentricity*e.eccentricity))*Math.sin(t),l=e.inclinationDeg*S1,u=e.raanDeg*S1,d=e.argPeriDeg*S1,f=Math.cos(u),p=Math.sin(u),m=Math.cos(d),h=Math.sin(d),g=Math.cos(l),_=Math.sin(l),v=(f*m-p*h*g)*s+(-f*h-p*m*g)*c,y=(p*m+f*h*g)*s+(-p*h+f*m*g)*c,b=h*_*s+m*_*c;a.set(n.x+v*r,n.y+b*r,n.z-y*r)}computeOrbitalPos(e,t,n,r,i,a){if(e.tle){g1(e.tle,t,this.tmpVec);let i=-23.439*S1,o=Math.cos(i),s=Math.sin(i),c=this.tmpVec.x*o-this.tmpVec.y*s,l=this.tmpVec.x*s+this.tmpVec.y*o;return a.set(n.x+c*r,n.y+l*r,n.z+this.tmpVec.z*r),!0}if(e.lagrange){this.tmpVec.subVectors(n,this.sun.position);let r=this.tmpVec.length();if(r<=1e-6)return!1;this.tmpVec.divideScalar(r);let i=15e5*x1,o=e.lagrange.point===`L2`?1:-1,s=t/864e5/Math.max(e.lagrange.periodDays,1)*Math.PI*2,c=-this.tmpVec.z,l=this.tmpVec.x,u=Math.hypot(c,l)||1,[d,f,p]=e.lagrange.haloSemiAxesKm;return a.set(n.x+this.tmpVec.x*(o*i+Math.cos(s)*d*x1)+c/u*Math.sin(s)*f*x1,n.y+this.tmpVec.y*(o*i+Math.cos(s)*d*x1)+Math.sin(s)*p*x1,n.z+this.tmpVec.z*(o*i+Math.cos(s)*d*x1)+l/u*Math.sin(s)*f*x1),!0}if(e.kepler){let o=e.kepler,s=2*Math.PI/(Math.max(o.periodMinutes,1)*60),c=n0(t*.001*s+o.phaseOffsetRad,o.eccentricity);return this.computeKeplerPosAtE(o,c,n,r,i,a),!0}return!1}update(e,t,n){if(!this.group.visible||!this.loaded)return;let r=e.getTime(),i=$(),a=t.position,o=U.showSpacecraftTrails;this.group.updateWorldMatrix(!0,!1),this.group.getWorldQuaternion(this.tmpInvGroupQuat).invert();for(let e=0;e<this.entries.length;e++){let s=this.entries[e],c=this.bodyLookup.get(s.parentBody),l=n!==void 0&&s.id===n||!!(i&&i.mesh===s.mesh),u=m0(s.parentBody);if(!c||!c.mesh.visible||!u&&!l){s.mesh.visible=!1,s.trailLine&&(s.trailLine.visible=!1);continue}let f=c.radius*U.planetScale,p=C1[s.parentBody]??6371;c.mesh.updateWorldMatrix(!0,!1);let m=this.tmpVec2;c.mesh.getWorldPosition(m);let h=a.distanceTo(m),g=this.highlightedSurfaceId===s.id&&!!(i&&i.mesh===c.mesh),_=l,v=s.surface?h<f*4.2:s.lagrange?h<22.5:h<f*18;if(s.mesh.visible=_||g||v,!s.mesh.visible){s.trailLine&&(s.trailLine.visible=!1);continue}if(this.tmpLocalParent.copy(m),this.group.worldToLocal(this.tmpLocalParent),s.surface){c.mesh.getWorldQuaternion(this.tmpQuat),this.tmpQuat.premultiply(this.tmpInvGroupQuat),wt(s.surface.latDeg,s.surface.lonDeg,this.tmpVec),this.tmpVec.applyQuaternion(this.tmpQuat).normalize();let e=1.003;s.parentBody===`Earth`&&!s.modelFile&&(e=1.0012+V.clamp((h/Math.max(f,1e-12)-1.12)/.33,0,1)*(1.0085-1.0012)),s.mesh.position.copy(this.tmpLocalParent).addScaledVector(this.tmpVec,f*e),s.mesh.quaternion.setFromUnitVectors(b1,this.tmpVec)}else this.computeOrbitalPos(s,r,this.tmpLocalParent,f,p,s.mesh.position),s.lagrange?.sunShieldFacesSun&&s.mesh.lookAt(this.sun.position);let y=Math.max(s.realSizeMeters*.001/p*f,f*12e-5),b;if(_)b=Math.max(y,1e-6);else if(s.surface&&!s.modelFile){this.tmpTrailPt.copy(s.mesh.position),this.group.localToWorld(this.tmpTrailPt);let e=a.distanceTo(this.tmpTrailPt),n=t instanceof d?t.fov:45,r=Math.max(window.innerHeight||900,1),i=2*e*Math.tan(n*.5*S1)/r,o=(g?20:13)*i,c=f*(g?.012:.0058);b=Math.max(y,Math.min(c,o))}else{let e=Math.max(y,f*.0025);b=g?Math.max(e,f*.014):s.surface?Math.max(e,f*.0065):Math.max(e,f*.0068)}if(s.mesh.scale.setScalar(b),s.beaconSprite&&(s.beaconSprite.visible=!(s.modelLoaded&&_)),s.trailLine){if(!o)s.trailLine.visible=!1;else{let e=s.trailLine.userData,t=s.kepler?Math.max(s.kepler.periodMinutes,1)*6e4:s.tle?2*Math.PI/s.tle.meanMotionRadPerSec*1e3:s.lagrange?Math.max(s.lagrange.periodDays,1)*864e5:0,n=Math.max(250,t*5e-4);if(!s.trailLine.visible||e.lastScale!==f||Math.abs((e.lastDateMs??NaN)-r)>=n||Math.abs((e.lastPx??NaN)-this.tmpLocalParent.x)>f*1e-4||Math.abs((e.lastPy??NaN)-this.tmpLocalParent.y)>f*1e-4||Math.abs((e.lastPz??NaN)-this.tmpLocalParent.z)>f*1e-4){if(s.kepler){let t=s.kepler,n=2*Math.PI/(Math.max(t.periodMinutes,1)*60),i=n0(r*.001*n+t.phaseOffsetRad,t.eccentricity),a=s.trailLine.geometry.getAttribute(`position`),o=a.array;for(let e=0;e<=t0;e++){let n=i-e/t0*1.12;this.computeKeplerPosAtE(t,n,this.tmpLocalParent,f,p,this.tmpTrailPt),o[e*3]=this.tmpTrailPt.x,o[e*3+1]=this.tmpTrailPt.y,o[e*3+2]=this.tmpTrailPt.z}a.needsUpdate=!0,s.trailLine.visible=!0,e.lastDateMs=r,e.lastScale=f,e.lastPx=this.tmpLocalParent.x,e.lastPy=this.tmpLocalParent.y,e.lastPz=this.tmpLocalParent.z}else if(t>0){let n=t*(s.lagrange?.18:.16),i=s.trailLine.geometry.getAttribute(`position`),a=i.array;for(let e=0;e<=t0;e++){let t=r-e/t0*n;this.computeOrbitalPos(s,t,this.tmpLocalParent,f,p,this.tmpTrailPt),a[e*3]=this.tmpTrailPt.x,a[e*3+1]=this.tmpTrailPt.y,a[e*3+2]=this.tmpTrailPt.z}i.needsUpdate=!0,s.trailLine.visible=!0,e.lastDateMs=r,e.lastScale=f,e.lastPx=this.tmpLocalParent.x,e.lastPy=this.tmpLocalParent.y,e.lastPz=this.tmpLocalParent.z}else s.trailLine.visible=!1}}}s.modelFile&&!s.modelLoaded&&!s.modelLoading&&(_||h<f*3.5)&&this.ensureModelLoaded(s)}}};function v0(e,t,n){let r=Array.isArray(e)?e[0]:e;r&&(r.color&&typeof r.color.set==`function`?r.color.set(t):r.uniforms?.uColor?.value&&r.uniforms.uColor.value.set(t),typeof r.opacity==`number`&&(r.opacity=n),r.uniforms?.uOpacity&&(r.uniforms.uOpacity.value=n))}function y0(e,t){let n=U.showZodiacs,r=U.showAsterisms;if(e){e.visible=n||r;let t=n?7842542:0xbbccee;e.children.forEach(e=>{let r=e;r.material&&v0(r.material,t,n?.45:.35)})}t&&(t.visible=r)}function b0(e,t,n){t.axisLine&&(t.axisLine.visible=e),n.forEach(t=>{t.data.axisLine&&(t.data.axisLine.visible=e),t.moons?.forEach(t=>{t.data.axisLine&&(t.data.axisLine.visible=e)})})}function x0(e){e&&(e.visible=U.showConstellations)}function S0(e,t){t.forEach(t=>{t.data.type===`dwarf`&&t.data.name!==`Tesla Roadster`&&t.data.name!==`Planet Nine`&&(t.group&&(t.group.visible=e),t.orbitLine&&(t.orbitLine.visible=e&&U.showDwarfPlanetOrbits))})}function C0(e,t){let n=t.find(e=>e.data.name===`Planet Nine`);n&&(n.group&&(n.group.visible=e),n.orbitLine&&(n.orbitLine.visible=e&&U.showDwarfPlanetOrbits))}function w0(e,t){t&&(t.visible=e)}function T0(e){let t=U.planetScale*500,n=1;U.capMagneticFields&&t>100&&(n=100/t),e.forEach(e=>{let t=e.mesh.getObjectByName(`MagneticField`);t&&t.scale.setScalar(n),(e.moons??[]).forEach(e=>{let t=e.mesh.getObjectByName(`MagneticField`);t&&t.scale.setScalar(n)})})}function E0(e,t,n,r){t&&(t.visible=e,n.forEach(t=>{t.mesh.children.forEach(t=>{t.type===`Group`&&t.children.length>0&&t.children[0].type===`Line`&&(t.visible=e)}),t.moons?.forEach(t=>{t.mesh.children.forEach(t=>{t.type===`Group`&&t.children.length>0&&t.children[0].type===`Line`&&(t.visible=e)})})})),r&&(e?r.show():r.hide())}function ev(e,t,n){t.forEach(t=>{(t.moons??[]).forEach(t=>{t.data.category===n&&(t.mesh.visible=e,t.data.orbitLine&&(t.data.orbitLine.visible=e&&U.showMoonOrbits))})})}function tv(e,t,n){let r=U.showPlanetColors,i=U.showDwarfPlanetColors,a=7842542;e.children.forEach(e=>{let t=e.name.replace(`_Orbit`,``),o=n.find(e=>e.data.name===t);if(o){let t=o.data.type===`dwarf`?i:r,n=t&&o.data.color||a,s=t?.9:.7,c=e;v0(c.material,n,s);let l=c.material;`uniforms`in l&&l.uniforms?.uGlowIntensity&&(l.uniforms.uGlowIntensity.value=t?.4:.2)}}),t.children.forEach(e=>{let t=e.name.replace(`_Trail`,``);if(t===`Sun`)return;let o=n.find(e=>e.data.name===t);if(o){let t=o.data.type===`dwarf`?i:r,n=t&&o.data.color||a,s=t?.9:.7,c=e;v0(c.material,n,s);let l=c.material;`uniforms`in l&&l.uniforms?.uGlowIntensity&&(l.uniforms.uGlowIntensity.value=t?.4:.2)}})}function nv(e,t,n){t.forEach(e=>{e.data.orbitVisibleOverride=void 0,e.data.type===`dwarf`?e.orbitLine&&e.data.name===`Planet Nine`?e.orbitLine.visible=U.showDwarfPlanetOrbits&&U.showPlanetNine:e.orbitLine&&e.data.name!==`Tesla Roadster`&&(e.orbitLine.visible=U.showDwarfPlanetOrbits&&U.showDwarfPlanets):e.orbitLine&&(e.orbitLine.visible=U.showPlanetOrbits&&U.showPlanets),e.moons?.forEach(e=>{if(e.data.orbitLine){let t=!1;(e.data.category===`largest`&&U.showLargestMoons||e.data.category===`major`&&U.showMajorMoons||e.data.category===`small`&&U.showSmallMoons)&&(t=!0),e.data.category||(t=!0),e.data.orbitLine.visible=U.showMoonOrbits&&t}})}),n&&(n.domElement.style.display=U.showMoonOrbits?``:`none`),window.dispatchEvent(new CustomEvent(`whiterabbit:display-changed`))}function rv(e){let t=e.find(e=>e.data.name===`Earth`);if(!t)return;let n=!!t.mesh.userData.s2Globe?.getStatus?.().revealed;t.data.cloudMesh&&(t.data.cloudMesh.visible=U.showPlanets&&U.earthClouds&&!n)}function iv(e,t){t.forEach(t=>{if(t.data.type!==`dwarf`){if(t.mesh.visible=e,t.data.cloudMesh){let n=!!t.mesh.userData.s2Globe?.getStatus?.().revealed;t.data.cloudMesh.visible=e&&U.earthClouds&&!n}t.orbitLine&&(t.orbitLine.visible=e&&U.showPlanetOrbits),t.group?.children.forEach(n=>{n!==t.mesh&&n!==t.orbitLinesGroup&&n.type===`Mesh`&&(n.userData.isMoon||(n.visible=e))})}})}function av(e,t){if(t){if(e===`Ecliptic`){let e=V.degToRad(23.43928);t.rotation.x=-e}else t.rotation.x=0}}function ov(e,t){if(!e)return;let n=e.children.find(e=>e.name===`SunMagneticFieldBasic`);n&&n.scale.setScalar(t);let r=e.children.find(e=>e.name===`MagneticField`);r&&r.scale.setScalar(1)}function sv(e,t){t.visible=e}function cv(e,t){t&&(t.visible=e)}var lv=2991957.414,uv=H/3.261563777,dv=[`Sun`,`Mercury`,`Venus`,`Earth`,`Mars`,`Jupiter`,`Saturn`,`Uranus`,`Neptune`,`Moon`];function fv(e){let t=e;if(!t)return!1;let n=t.tagName;return n===`INPUT`||n===`TEXTAREA`||n===`SELECT`||!!t.isContentEditable}function pv(e){if(!Number.isFinite(e)||e<0)return`0 m`;if(e<1e3)return`${Math.round(e)} m`;let t=e/1e3;if(t<100)return`${t.toFixed(1)} km`;if(t<1e6)return`${Math.round(t).toLocaleString(`en-US`)} km`;let n=t/149597870.7;return n<1e3?`${n.toFixed(2)} AU`:`${(n*50/uv).toFixed(2)} ly`}function mv(e){let t=e*lv;if(t<1)return`${Math.round(t*1e3)} m/s`;if(t<1e3)return`${t.toFixed(1)} km/s`;let n=t/299792.458;if(n<.05)return`${Math.round(t).toLocaleString(`en-US`)} km/s`;if(n<100)return`${n.toFixed(2)} c`;let r=e/50;return r<1e3?`${r.toFixed(1)} AU/s`:`${(e/uv).toFixed(2)} ly/s`}function hv(e,t,n){let r=e.clone().normalize(),i=new T().crossVectors(r,t);if(i.lengthSq()<1e-10){let e=Math.abs(r.y)<.9?new T(0,1,0):new T(1,0,0);i.crossVectors(r,e)}i.normalize();let a=new T().crossVectors(i,r).normalize(),o=new I().makeBasis(i,a,r.clone().negate());return n.setFromRotationMatrix(o).normalize()}var gv=`https://whiterabbit-share-links.live-clouds-mirror.workers.dev`,_v=`https://tiles.whiterabbit.vision/shares`,vv=`whiterabbit:camera-mode-changed`,yv=`whiterabbit:flight-hud-changed`,bv=null,xv=`whiterabbit_zoom_to_cursor`,Sv=(()=>{try{let e=window.localStorage.getItem(xv);return e===null||e!==`0`&&e!==`false`}catch{return!0}})();function Cv(){return Sv}function wv(e){Sv=!!e;try{window.localStorage.setItem(xv,Sv?`1`:`0`)}catch{}}function Tv(){return bv?.getMode()??`orbit`}function Ev(e){bv?.setMode(e)}function ey(e){bv?.landOnObject(e)}function ty(e,t,n,r){return bv?.landOnLatLon(e,t,n,r)??!1}function ny(e){bv?.pointSurfaceCameraToward(e)}function ry(){return bv?.getSurfaceFovDeg()??60}function iy(e){bv?.setSurfaceFovDeg(e)}function ay(){bv?.resetSurfaceFov()}function oy(e){if(!bv||bv.getMode()!==`surface`)return!1;let t=$();return!(!t||e&&t.mesh!==e)}function sy(){bv?.alignNorth()}function cy(){bv?.toggleCinemaMode()}function ly(){bv?.toggleHelpOverlay()}function uy(){return bv?.isHudVisible()??!1}function dy(e){bv?.setHudVisible(e)}function fy(){return bv?.toggleHudVisible()??!1}function py(){bv?.toggleAutoOrbit()}function my(){return bv?.isAutoOrbitActive()??!1}async function hy(){return await bv?.copyShareableViewLink()??``}var gy=class{deps;mode=`orbit`;autoOrbit=!1;sunLock=!1;turntableNorth=!1;lastSunDirToFocused=new T;hasLastSunDir=!1;cinemaMode=!1;helpVisible=!1;hudVisible=!1;pressedKeys=new Set;lastNonZeroSimSpeed=1;freeFlySpeed=12;freeFlyVelocity=new T;freeFlyAngVel=new S;surfaceAltScene=.008;surfacePitch=.07;surfaceYawVel=0;surfacePitchVel=0;surfaceGlideVel=new S;surfaceHadStationaryBefore=!1;surfaceBaseFov=60;surfaceTargetFov=60;landingAnim=null;isPointerDragging=!1;lastPointerX=0;lastPointerY=0;isEnteringSurface=!1;surfaceTargetMesh=null;alignAnim=null;hudEl=null;hudModeBtns=new Map;hudTelemetryEl=null;hudAutoOrbitBtn=null;hudSunLockBtn=null;hudTurntableBtn=null;hudCinemaExitBtn=null;helpOverlayEl=null;lastHudUpdateMs=0;tmpVecA=new T;tmpVecB=new T;tmpVecC=new T;tmpVecD=new T;tmpQuatA=new h;tmpQuatB=new h;constructor(e){this.deps=e,bv=this,this.createHud(),this.createHelpOverlay(),this.bindEvents(),this.syncHudState(),typeof window<`u`&&((window.location.hash.startsWith(`#s=`)||window.location.hash.startsWith(`#view=`))&&window.setTimeout(()=>void this.applyUrlHashBookmark(window.location.hash),600),window.addEventListener(`hashchange`,()=>{(window.location.hash.startsWith(`#s=`)||window.location.hash.startsWith(`#view=`))&&this.applyUrlHashBookmark(window.location.hash)}))}getMode(){return this.mode}emitModeChange(){window.dispatchEvent(new CustomEvent(vv,{detail:{mode:this.mode}})),this.syncHudState()}setMode(e,t=!1){if(e===this.mode&&!this.landingAnim)return;if(e===`surface`){let e=$();if(e&&(e.type===`planet`||e.type===`moon`))this.landOnObject(e,t);else{let e=this.deps.planets.find(e=>e.data.name===`Earth`);e?this.landOnObject({mesh:e.mesh,data:e.data,type:`planet`},t):Q(`Focus a planet or moon first for Surface Mode`)}return}let n=this.mode;if(this.landingAnim=null,this.alignAnim=null,this.isPointerDragging=!1,this.freeFlyVelocity.set(0,0,0),this.freeFlyAngVel.set(0,0),this.surfaceYawVel=0,this.surfacePitchVel=0,this.surfaceGlideVel.set(0,0),n===`surface`){this.applyCameraFov(this.surfaceBaseFov),this.surfaceTargetFov=this.surfaceBaseFov;let t=$();if(t&&!this.surfaceHadStationaryBefore&&w5(!1,!0),t&&e===`orbit`){let e=c7(this.deps.camera,this.deps.controls);if(e){let t=this.getCamPos(),n=e.localSurfaceRadius+e.visualRadius*.02,r=t.clone().sub(e.bodyCenter),i=r.length();if(i<n&&i>1e-12){r.multiplyScalar(n/i);let t=e.bodyCenter.clone().add(r);this.deps.controls.setVirtualTarget?.(e.bodyCenter),this.deps.controls.setVirtualPosition?.(t)}else this.deps.controls.setVirtualTarget?.(e.bodyCenter)}}}if(this.mode=e,e===`orbit`){if(a7(!1),$()){let e=c7(this.deps.camera,this.deps.controls);e&&this.deps.controls.setVirtualTarget?.(e.bodyCenter)}else{let e=this.getCamPos(),t=new T(0,0,-1).applyQuaternion(this.getCamQuat()),n=Math.max(.5,Math.min(e.length(),this.freeFlySpeed*2.5)),r=e.clone().addScaledVector(t,n);this.deps.controls.setVirtualPose?.(e,this.getCamQuat(),r)}this.deps.controls.resetMomentum?.(),this.deps.controls.enabled=!0,t||Q(`Orbit Mode`)}else e===`freefly`&&(this.autoOrbit=!1,s7(this.deps.controls),a7(!0),this.deps.controls.resetMomentum?.(),this.deps.controls.enabled=!1,this.initFreeFlySpeed(),t||Q(`Free-Fly Mode (WASD + Drag · Wheel = Speed)`));this.emitModeChange()}landOnLatLon(e,t,n,r={}){let i=this.findBodyByName(e);if(!i||i.type!==`planet`&&i.type!==`moon`)return!1;let{camera:a,controls:o}=this.deps;this.autoOrbit=!1,this.alignAnim=null,this.landingAnim=null,this.isPointerDragging=!1,this.surfaceYawVel=0,this.surfacePitchVel=0,this.surfaceGlideVel.set(0,0),this.isEnteringSurface=!0,this.surfaceTargetMesh=i.mesh;try{let e=$();!e||e.mesh!==i.mesh?(this.surfaceHadStationaryBefore=!1,S5(i,a,o)):this.mode!==`surface`&&(this.surfaceHadStationaryBefore=C5(i.mesh)),s7(o),w5(!0,!0)}finally{this.isEnteringSurface=!1}this.mode!==`surface`&&this.deps.camera instanceof d?(this.surfaceBaseFov=this.deps.camera.fov,this.surfaceTargetFov=this.surfaceBaseFov):r.skyView&&(this.surfaceTargetFov=this.surfaceBaseFov,this.applyCameraFov(this.surfaceBaseFov)),a7(!0),o.resetMomentum?.(),o.enabled=!1,this.mode=`surface`;let s=c7(a,o);if(!s)return!1;let c=V.degToRad(t),l=V.degToRad(n),u=new T(Math.cos(c)*Math.cos(l),Math.sin(c),-Math.cos(c)*Math.sin(l)).normalize();i.mesh.updateWorldMatrix(!0,!1);let f=new h;i.mesh.getWorldQuaternion(f);let p=u.clone().applyQuaternion(f).normalize(),m=new T(0,1,0).applyQuaternion(f).normalize(),g=m.clone().addScaledVector(p,-m.dot(p));g.lengthSq()<1e-6&&(g=new T(1,0,0).applyQuaternion(f)).addScaledVector(p,-g.dot(p)),g.normalize();let _=new T().crossVectors(g,p).normalize(),v=V.degToRad(r.azimuthDeg??180),y=V.degToRad(r.pitchDeg??(r.skyView?24:8));this.surfacePitch=Math.max(-1.36,Math.min(1.55,y));let b=g.clone().multiplyScalar(Math.cos(v)).addScaledVector(_,Math.sin(v)).normalize(),x=r.altMeters??(r.skyView?120:1200);this.surfaceAltScene=Math.max(25/Math.max(s.meanRadiusMeters,1)*s.visualRadius,x/Math.max(s.meanRadiusMeters,1)*s.visualRadius);let S=s.bodyCenter.clone().addScaledVector(p,s.visualRadius+this.surfaceAltScene),C=b.clone().multiplyScalar(Math.cos(this.surfacePitch)).addScaledVector(p,Math.sin(this.surfacePitch)).normalize(),w=hv(C,p,this.tmpQuatB),E=S.clone().addScaledVector(C,Math.max(s.visualRadius*.2,1e-4));return o.setVirtualPose?.(S,w,E,p),this.syncHudState(),this.emitModeChange(),r.label&&Q(`🔭 ${r.label}`),!0}applyCameraFov(e){let t=V.clamp(e,.35,115);this.deps.camera instanceof d&&(this.deps.camera.fov=t,this.deps.camera.updateProjectionMatrix()),this.deps.controls.object instanceof d&&this.deps.controls.object!==this.deps.camera&&(this.deps.controls.object.fov=t,this.deps.controls.object.updateProjectionMatrix())}getSurfaceFovDeg(){return this.deps.camera instanceof d?this.deps.camera.fov:this.surfaceTargetFov}setSurfaceFovDeg(e){this.surfaceTargetFov=V.clamp(e,.35,115)}resetSurfaceFov(){this.surfaceTargetFov=this.surfaceBaseFov}pointSurfaceCameraToward(e){if(this.mode!==`surface`)return;let t=c7(this.deps.camera,this.deps.controls);if(!t)return;let n=e.clone().normalize(),r=t.surfaceNormal.clone().normalize(),i=Math.max(-.96,Math.min(.995,n.dot(r)));this.surfacePitch=Math.max(-1.36,Math.min(1.55,Math.asin(i)));let a=n.clone().addScaledVector(r,-i);if(a.lengthSq()<1e-8)return;a.normalize();let o=this.getCamPos(),s=a.multiplyScalar(Math.cos(this.surfacePitch)).addScaledVector(r,Math.sin(this.surfacePitch)).normalize(),c=hv(s,r,this.tmpQuatB),l=o.clone().addScaledVector(s,Math.max(t.visualRadius*.2,1e-4));this.deps.controls.setVirtualPose?.(o,c,l,r)}landOnObject(e,t=!1){if(e.type!==`planet`&&e.type!==`moon`){Q(`Surface Mode is available for planets and moons`);return}let{camera:n,controls:r}=this.deps,i=$(),a=!!(i&&i.mesh===e.mesh);this.autoOrbit=!1,this.alignAnim=null,this.isPointerDragging=!1,this.surfaceYawVel=0,this.surfacePitchVel=0,this.surfaceGlideVel.set(0,0),this.isEnteringSurface=!0,this.surfaceTargetMesh=e.mesh;try{a?(this.mode!==`surface`&&(this.surfaceHadStationaryBefore=C5(e.mesh)),s7(r)):(this.surfaceHadStationaryBefore=!1,S5(e,n,r),s7(r)),w5(!0,!0)}finally{this.isEnteringSurface=!1}this.mode!==`surface`&&this.deps.camera instanceof d&&(this.surfaceBaseFov=this.deps.camera.fov,this.surfaceTargetFov=this.surfaceBaseFov),a7(!0),r.resetMomentum?.(),r.enabled=!1,this.mode=`surface`;let o=c7(n,r);if(!o){this.setMode(`orbit`,!0);return}e.mesh.updateWorldMatrix(!0,!1);let s=new h;e.mesh.getWorldQuaternion(s);let c=s.clone().invert(),l=this.getCamPos(),u=this.getCamQuat(),f=l.clone().sub(o.bodyCenter),p=f.length(),m;if(a&&p<o.visualRadius*12&&p>1e-12)m=f.clone().divideScalar(p);else{let e=new T;this.deps.sun.getWorldPosition(e);let t=(r.localToWorld?r.localToWorld(e):e).sub(o.bodyCenter);t.lengthSq()<1e-10&&t.set(1,0,0),t.normalize();let n=new T(0,1,0).applyQuaternion(s).normalize(),i=new T().crossVectors(n,t);i.lengthSq()<1e-8&&i.set(0,0,1),i.normalize(),m=t.clone().multiplyScalar(.76).addScaledVector(i,.45).addScaledVector(n,.42).normalize()}let g=Math.min(.008,a&&o.altitudeScene>0?Math.max(4e-4,o.altitudeScene/o.visualRadius*.65):.008);this.surfaceAltScene=Math.max(35/Math.max(o.meanRadiusMeters,1)*o.visualRadius,o.visualRadius*g),this.surfacePitch=.06;let _=new T(0,1,0).applyQuaternion(s).normalize(),v=_.clone().addScaledVector(m,-_.dot(m));v.lengthSq()<1e-6&&(v=new T(1,0,0).applyQuaternion(s).addScaledVector(m,-m.x)),v.normalize();let y=p>o.visualRadius*14?o.bodyCenter.clone().addScaledVector(m,o.visualRadius*3.2):l.clone(),b=p>o.visualRadius*14?hv(m.clone().negate(),_,new h):u.clone();this.landingAnim={startTime:performance.now(),duration:1350,startPos:y,startQuat:b,targetNormalLocal:m.clone().applyQuaternion(c).normalize(),targetAltRatio:g,targetHeadingLocal:v.clone().applyQuaternion(c).normalize()};let x=e.data.name||`Surface`;t||Q(`Surface Mode: ${x} (Drag = Look · WASD = Glide · Wheel = Alt)`),this.emitModeChange()}alignNorth(){if(this.landingAnim)return;let e=$(),t=new T(0,1,0);if(e&&e.type!==`star`&&e.type!==`probe`&&(e.mesh.updateWorldMatrix(!0,!1),e.mesh.getWorldQuaternion(this.tmpQuatA),t.set(0,1,0).applyQuaternion(this.tmpQuatA).normalize()),this.mode===`surface`){let e=c7(this.deps.camera,this.deps.controls);if(!e)return;let n=e.surfaceNormal,r=new T(0,0,-1).applyQuaternion(this.getCamQuat()),i=r.clone().addScaledVector(n,-r.dot(n));if(i.lengthSq()<1e-8)return;i.normalize();let a=t.clone().addScaledVector(n,-t.dot(n));if(a.lengthSq()<1e-8){Q(`At Pole — Horizon leveled`),this.surfacePitch=.06;return}a.normalize(),this.alignAnim={startTime:performance.now(),duration:450,startQuat:this.getCamQuat(),endQuat:this.getCamQuat(),isSurface:!0,startYawVec:i,endYawVec:a,startPitch:this.surfacePitch,endPitch:.06},Q(`Aligned North & Horizon`);return}let n=this.getCamQuat(),r=hv(new T(0,0,-1).applyQuaternion(n).normalize(),t,new h);n.dot(r)<0&&r.set(-r.x,-r.y,-r.z,-r.w),this.deps.controls.resetMomentum?.(),this.alignAnim={startTime:performance.now(),duration:420,startQuat:n,endQuat:r,isSurface:!1},Q(e?`Aligned to North Pole`:`Aligned to Ecliptic North`)}isAutoOrbitActive(){return this.autoOrbit}toggleAutoOrbit(){this.mode!==`orbit`&&this.setMode(`orbit`,!0),this.autoOrbit=!this.autoOrbit,this.autoOrbit&&(this.sunLock=!1),this.syncHudState(),Q(this.autoOrbit?`Auto-Orbit ON`:`Auto-Orbit OFF`)}toggleSunLock(){let e=$();if(!e||e.type===`sun`||e.type===`star`){Q(`Focus a planet or moon for Sun/Terminator Lock`);return}this.mode!==`orbit`&&this.setMode(`orbit`,!0),this.sunLock=!this.sunLock,this.hasLastSunDir=!1,this.sunLock&&(this.autoOrbit=!1),this.syncHudState();let t=e.data.name||`Target`;Q(this.sunLock?`Sun / Terminator Lock: ${t}`:`Sun Lock OFF`)}toggleTurntableNorth(){this.mode!==`orbit`&&this.setMode(`orbit`,!0),this.turntableNorth=!this.turntableNorth,this.turntableNorth&&this.alignNorth(),this.syncHudState(),Q(this.turntableNorth?`North-Locked Turntable ON`:`Free Arcball Orbit`)}collectBodyOverrides(){let e={};for(let t of this.deps.planets){let n={},r=t.mesh.getObjectByName(`MagneticField`);r&&r.visible!==U.showMagneticFields&&(n.mag=r.visible);let i=t.mesh.getObjectByName(`PlanetaryRing`);i&&!i.visible&&(n.rings=!1);let a=t.data.axisLine;a&&a.visible!==U.showAxes&&(n.axis=a.visible),t.data.orbitVisibleOverride!==void 0&&(n.orbit=t.data.orbitVisibleOverride),Object.keys(n).length>0&&(e[t.data.name]=n)}let t=this.deps.sun.axisLine;return t&&t.visible!==U.showAxes&&(e.Sun={axis:t.visible}),e}applyBodyOverrides(e){for(let[t,n]of Object.entries(e)){if(t===`Sun`){let e=this.deps.sun.axisLine;e&&typeof n.axis==`boolean`&&(e.visible=n.axis);continue}let e=this.deps.planets.find(e=>e.data.name===t);if(e){if(typeof n.mag==`boolean`){let t=e.mesh.getObjectByName(`MagneticField`);t&&(t.visible=n.mag)}if(typeof n.rings==`boolean`){let t=e.mesh.getObjectByName(`PlanetaryRing`);t&&(t.visible=n.rings)}typeof n.axis==`boolean`&&e.data.axisLine&&(e.data.axisLine.visible=n.axis),typeof n.orbit==`boolean`&&e.orbitLine&&(e.data.orbitVisibleOverride=n.orbit,e.orbitLine.visible=n.orbit)}}}collectOpenUiWindows(){if(typeof document>`u`)return[];let e=[`object-info`,`time-window`,`visual-tools`,`explorer-window`,`radar-window`],t=[];for(let n of e){let e=document.getElementById(n);e&&e.style.display!==`none`&&t.push(n)}return t}buildSharePayload(){let e=$(),t=e&&e.data.name||``,n=this.getCamPos(),r=this.getCamQuat(),i=c7(this.deps.camera,this.deps.controls),a=i?n.clone().sub(i.bodyCenter):n,o=Object.entries(U.showMissions).filter(([,e])=>!!e).map(([e])=>e),s=this.collectBodyOverrides(),c={v:1,m:this.mode,f:t,p:[Number(a.x.toPrecision(6)),Number(a.y.toPrecision(6)),Number(a.z.toPrecision(6))],q:[Number(r.x.toFixed(5)),Number(r.y.toFixed(5)),Number(r.z.toFixed(5)),Number(r.w.toFixed(5))],d:U.date.toISOString(),s:U.simulationSpeed,se:U.speedExponent,pa:U.stop,sc:pt()===`Realistic`?`Realistic`:`Artistic`,ps:Number(U.planetScale.toPrecision(5)),ss:Number(U.sunScale.toPrecision(5)),mg:Number(U.magnitudeLimit.toFixed(1)),sky:{sb:Number(U.starBrightness.toFixed(3)),sat:Number(U.starSaturation.toFixed(3)),g:Number(U.gamma.toFixed(2)),mw:U.showMilkyWay,mwb:Number((U.milkyWayBrightness??.45).toFixed(3)),dso:U.showDeepSky,exo:U.showExoplanets,eg:U.showExtragalactic,egl:U.showExtragalacticLabels,z:U.showZodiacs,c:U.showConstellations,a:U.showAsterisms,zs:U.showZodiacSigns},sys:{cs:U.coordinateSystem,rp:U.referencePlane,os:U.showSunOrbits,op:U.showPlanetOrbits,od:U.showDwarfPlanetOrbits,om:U.showMoonOrbits,ot:Number((U.orbitTrailLength??.62).toFixed(2)),pc:U.showPlanetColors,dc:U.showDwarfPlanetColors,ax:U.showAxes,hz:U.showHabitableZone,mf:U.showMagneticFields,smfb:U.showSunMagneticFieldBasic,smf:U.showSunMagneticField,sb:U.showSmallBodies,dp:U.showDwarfPlanets,lm:U.showLargestMoons,mm:U.showMajorMoons,sm:U.showSmallMoons,su:U.showSun,pl:U.showPlanets,s2:U.enableS2Terrain,ecl:U.eclipseShadowMode,...o.length>0?{mis:o}:{}},earth:{cl:U.earthClouds,cs:U.earthCloudShadows,lc:U.earthLiveClouds,se:U.earthSeasons,nl:U.earthNightLights,at:U.earthAtmosphere,bo:U.earthBorders,sn:U.earthSubNations,di:U.earthDistricts,fl:U.earthCapitalFlags},cut:bn(),ilbl:xn(),slbl:on(),sat:g0(),tr:U.showSpacecraftTrails,ec:U.showEarthConstellations,...Object.keys(s).length>0?{bov:s}:{},ui:{cin:this.cinemaMode,hud:this.hudVisible,wins:this.collectOpenUiWindows()}};return e&&C5(e.mesh)&&(c.st=!0),c}async copyShareableViewLink(){let e=this.buildSharePayload(),t=`${window.location.origin}${window.location.pathname}`,n=``,r=!1;try{let t=new AbortController,i=window.setTimeout(()=>t.abort(),4500),a=await fetch(`${gv}/share`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify(e),signal:t.signal});if(window.clearTimeout(i),a.ok){let e=await a.json();e.id&&/^[a-z0-9]{6,12}$/i.test(e.id)&&(n=`#s=${e.id}`,r=!0)}}catch{}n||=`#view=${btoa(JSON.stringify(e)).replace(/\+/g,`-`).replace(/\//g,`_`).replace(/=+$/,``)}`;try{window.history.replaceState(null,``,n)}catch{}let i=`${t}${n}`;return navigator.clipboard?.writeText&&navigator.clipboard.writeText(i).catch(()=>{}),Q(r?`Short Share Link copied! (${n})`:`Shareable View Link copied to clipboard!`),i}async fetchShortSharePayload(e){if(!/^[a-z0-9]{6,12}$/i.test(e))return null;let t=e.toLowerCase(),n=[`${_v}/${t}.json`,`${gv}/share/${t}`];for(let e of n)try{let t=await fetch(e);if(t.ok)return await t.json()}catch{}return null}async applyUrlHashBookmark(e){try{let t=null;if(e.startsWith(`#s=`)){let n=e.slice(3).split(`&`)[0].trim();t=await this.fetchShortSharePayload(n)}else if(e.startsWith(`#view=`)){let n=e.replace(/^#view=/,``).replace(/-/g,`+`).replace(/_/g,`/`),r=n.length%4==0?``:`=`.repeat(4-n.length%4);t=JSON.parse(atob(n+r))}if(!t)return;if(t.d){let e=new Date(t.d);Number.isNaN(e.getTime())||U.date.setTime(e.getTime())}if(typeof t.s==`number`&&Number.isFinite(t.s)&&(U.simulationSpeed=t.s),typeof t.se==`number`&&Number.isFinite(t.se)&&(U.speedExponent=t.se),typeof t.pa==`boolean`&&(U.stop=t.pa),(t.sc===`Artistic`||t.sc===`Realistic`)&&mt(t.sc),typeof t.ps==`number`&&Number.isFinite(t.ps)&&t.ps>0&&(U.planetScale=t.ps),typeof t.ss==`number`&&Number.isFinite(t.ss)&&t.ss>0&&(U.sunScale=t.ss),typeof t.mg==`number`&&Number.isFinite(t.mg)&&(U.magnitudeLimit=t.mg),t.sky){let e=t.sky;typeof e.sb==`number`&&Number.isFinite(e.sb)&&(U.starBrightness=e.sb),typeof e.sat==`number`&&Number.isFinite(e.sat)&&(U.starSaturation=e.sat),typeof e.g==`number`&&Number.isFinite(e.g)&&(U.gamma=e.g),typeof e.mw==`boolean`&&(U.showMilkyWay=e.mw),typeof e.mwb==`number`&&Number.isFinite(e.mwb)&&(U.milkyWayBrightness=e.mwb),typeof e.dso==`boolean`&&(U.showDeepSky=e.dso),typeof e.exo==`boolean`&&(U.showExoplanets=e.exo),typeof e.eg==`boolean`&&(U.showExtragalactic=e.eg),typeof e.egl==`boolean`&&(U.showExtragalacticLabels=e.egl),typeof e.z==`boolean`&&(U.showZodiacs=e.z),typeof e.c==`boolean`&&(U.showConstellations=e.c),typeof e.a==`boolean`&&(U.showAsterisms=e.a),typeof e.zs==`boolean`&&(U.showZodiacSigns=e.zs)}if(t.sys){let e=t.sys;(e.cs===`Heliocentric`||e.cs===`Geocentric`||e.cs===`Barycentric`||e.cs===`Tychonic`)&&(U.coordinateSystem=e.cs),(e.rp===`Ecliptic`||e.rp===`Equatorial`)&&(U.referencePlane=e.rp),typeof e.os==`boolean`&&(U.showSunOrbits=e.os),typeof e.op==`boolean`&&(U.showPlanetOrbits=e.op),typeof e.od==`boolean`&&(U.showDwarfPlanetOrbits=e.od),typeof e.om==`boolean`&&(U.showMoonOrbits=e.om),typeof e.ot==`number`&&Number.isFinite(e.ot)&&(U.orbitTrailLength=e.ot),typeof e.pc==`boolean`&&(U.showPlanetColors=e.pc),typeof e.dc==`boolean`&&(U.showDwarfPlanetColors=e.dc),typeof e.ax==`boolean`&&(U.showAxes=e.ax),typeof e.hz==`boolean`&&(U.showHabitableZone=e.hz),typeof e.mf==`boolean`&&(U.showMagneticFields=e.mf),typeof e.smfb==`boolean`&&(U.showSunMagneticFieldBasic=e.smfb),typeof e.smf==`boolean`&&(U.showSunMagneticField=e.smf),typeof e.sb==`boolean`&&(U.showSmallBodies=e.sb),typeof e.dp==`boolean`&&(U.showDwarfPlanets=e.dp),typeof e.lm==`boolean`&&(U.showLargestMoons=e.lm),typeof e.mm==`boolean`&&(U.showMajorMoons=e.mm),typeof e.sm==`boolean`&&(U.showSmallMoons=e.sm),typeof e.su==`boolean`&&(U.showSun=e.su),typeof e.pl==`boolean`&&(U.showPlanets=e.pl),typeof e.s2==`boolean`&&(U.enableS2Terrain=e.s2),(e.ecl===`off`||e.ecl===`realistic`||e.ecl===`highlight`)&&(U.eclipseShadowMode=e.ecl);let n=new Set(Array.isArray(e.mis)?e.mis:[]);for(let e of Object.keys(U.showMissions))U.showMissions[e]=n.has(e)}if(t.earth){let e=t.earth;typeof e.cl==`boolean`&&(U.earthClouds=e.cl),typeof e.cs==`boolean`&&(U.earthCloudShadows=e.cs),typeof e.lc==`boolean`&&(U.earthLiveClouds=e.lc),typeof e.se==`boolean`&&(U.earthSeasons=e.se),typeof e.nl==`boolean`&&(U.earthNightLights=e.nl),typeof e.at==`boolean`&&(U.earthAtmosphere=e.at),typeof e.bo==`boolean`&&(U.earthBorders=e.bo),typeof e.sn==`boolean`&&(U.earthSubNations=e.sn),typeof e.di==`boolean`&&(U.earthDistricts=e.di),typeof e.fl==`boolean`&&(U.earthCapitalFlags=e.fl)}if(Array.isArray(t.cut)){Sn();for(let e of t.cut)typeof e==`string`&&_n(e,!0)}if(Array.isArray(t.ilbl))for(let e of t.ilbl)typeof e==`string`&&yn(e,!0);if(Array.isArray(t.slbl)){U.showNomenclature=!1,an();for(let e of t.slbl)typeof e==`string`&&rn(e,!0)}if(Array.isArray(t.sat)){let e=new Set(t.sat.map(e=>e.toLowerCase()));for(let t of[`earth`,`moon`,`mars`,`mercury`,`venus`,`ceres`])h0(t,e.has(t))}if(typeof t.tr==`boolean`&&(U.showSpacecraftTrails=t.tr),typeof t.ec==`boolean`&&(U.showEarthConstellations=t.ec),typeof t.dso==`boolean`&&(U.showDeepSky=t.dso),typeof t.exo==`boolean`&&(U.showExoplanets=t.exo),typeof t.orb==`boolean`&&(U.showOrbits=t.orb),(t.ecl===`off`||t.ecl===`realistic`||t.ecl===`highlight`)&&(U.eclipseShadowMode=t.ecl),this.deps.onShareStateRestored?.(),t.bov&&this.applyBodyOverrides(t.bov),rv(this.deps.planets),window.dispatchEvent(new CustomEvent(`whiterabbit:display-sync`)),t.ui&&(typeof t.ui.hud==`boolean`&&this.setHudVisible(t.ui.hud),typeof t.ui.cin==`boolean`&&t.ui.cin!==this.cinemaMode&&(this.cinemaMode=t.ui.cin,document.body.classList.toggle(`cinema-mode`,this.cinemaMode),this.cinemaMode&&this.setHelpOverlayVisible(!1),this.syncHudState()),Array.isArray(t.ui.wins)&&window.dispatchEvent(new CustomEvent(`whiterabbit:restore-ui-windows`,{detail:{wins:t.ui.wins}}))),t.f){let e=this.findBodyByName(t.f);e&&(S5(e,this.deps.camera,this.deps.controls),s7(this.deps.controls),t.st&&w5(!0))}if(t.p&&t.q){let e=c7(this.deps.camera,this.deps.controls),n=new T(t.p[0],t.p[1],t.p[2]),r=e?e.bodyCenter.clone().add(n):n,i=new h(t.q[0],t.q[1],t.q[2],t.q[3]).normalize(),a=e?e.bodyCenter:r.clone().add(new T(0,0,-10).applyQuaternion(i));this.deps.controls.setVirtualPose?.(r,i,a)}t.m&&t.m!==`orbit`&&this.setMode(t.m,!0),Q(t.f?`Restored View: ${t.f}`:`Restored Shared View`)}catch{}}findBodyByName(e){let t=e.toLowerCase();if(t===`sun`)return{mesh:this.deps.sun,data:{name:`Sun`,radius:4.65},type:`sun`};for(let e of this.deps.planets){if(e.data.name.toLowerCase()===t)return{mesh:e.mesh,data:e.data,type:`planet`};for(let n of e.moons??[])if(n.data.name.toLowerCase()===t)return{mesh:n.mesh,data:n.data,type:`moon`}}for(let e of s0())if(e.name.toLowerCase()===t||e.id.toLowerCase()===t)return{mesh:e.mesh,data:{name:e.name,radius:Math.max(e.mesh.scale.x*1.4,2e-7)/Math.max(U.planetScale,1e-6),requiresRealScale:e.requiresRealScale,isExoplanet:!0},type:`planet`};return null}toggleCinemaMode(){this.cinemaMode=!this.cinemaMode,document.body.classList.toggle(`cinema-mode`,this.cinemaMode),this.cinemaMode?(this.setHelpOverlayVisible(!1),Q(`Cinema Mode — press H to restore UI`)):Q(`UI Restored`),this.syncHudState()}toggleHelpOverlay(){this.setHelpOverlayVisible(!this.helpVisible)}setHelpOverlayVisible(e){this.helpVisible=e,this.helpOverlayEl&&this.helpOverlayEl.classList.toggle(`visible`,e)}isHudVisible(){return this.hudVisible}setHudVisible(e){this.hudVisible=e,this.syncHudState(),e&&this.updateTelemetryThrottled(!0),window.dispatchEvent(new CustomEvent(yv,{detail:{visible:this.hudVisible}}))}toggleHudVisible(){return this.setHudVisible(!this.hudVisible),this.hudVisible}initFreeFlySpeed(){let e=c7(this.deps.camera,this.deps.controls);if(e){let t=Math.max(e.altitudeScene*.45,e.visualRadius*.003);this.freeFlySpeed=Math.max(1e-7,t);return}let t=this.getCamPos(),n=Math.max(1,t.distanceTo(this.deps.controls.target));this.freeFlySpeed=Math.max(.05,n*.35)}getCamPos(){return this.deps.controls.getVirtualPosition?this.deps.controls.getVirtualPosition():this.deps.camera.position.clone()}getCamQuat(){return this.deps.controls.getVirtualOrientation?this.deps.controls.getVirtualOrientation():this.deps.camera.quaternion.clone()}update(e){let t=Math.min(Math.max(e,1e-4),.1);this.mode===`surface`&&!$()&&this.setMode(`orbit`,!0),this.landingAnim?(this.updateLandingAnimation(),this.updateTelemetryThrottled()):(this.alignAnim&&this.updateAlignAnimation(),this.mode===`freefly`?this.updateFreeFly(t):this.mode===`surface`?this.updateSurfaceMode(t):this.updateOrbitEnhancements(t),this.updateTelemetryThrottled())}updateLandingAnimation(){let e=this.landingAnim,t=$();if(!e||!t){this.landingAnim=null;return}let n=c7(this.deps.camera,this.deps.controls);if(!n){this.landingAnim=null;return}let r=performance.now()-e.startTime,i=Math.min(1,r/e.duration),a=i<.5?16*i*i*i*i*i:1-(-2*i+2)**5/2;t.mesh.updateWorldMatrix(!0,!1),t.mesh.getWorldQuaternion(this.tmpQuatA);let o=e.targetNormalLocal.clone().applyQuaternion(this.tmpQuatA).normalize(),s=e.targetHeadingLocal.clone().applyQuaternion(this.tmpQuatA).normalize();s.addScaledVector(o,-s.dot(o)).normalize();let c=Math.max(35/Math.max(n.meanRadiusMeters,1)*n.visualRadius,n.visualRadius*e.targetAltRatio),l=n.localSurfaceRadius+c,u=e.startPos.clone().sub(n.bodyCenter),d=Math.max(u.length(),l),f=u.clone().divideScalar(Math.max(d,1e-12)).clone().lerp(o,a).normalize(),p=d*(l/d)**+a,m=n.bodyCenter.clone().addScaledVector(f,p),g=hv(s.clone().multiplyScalar(Math.cos(this.surfacePitch)).addScaledVector(o,Math.sin(this.surfacePitch)).normalize(),o,new h),_=e.startQuat.clone().slerp(g,a).normalize(),v=m.clone().addScaledVector(new T(0,0,-1).applyQuaternion(_),Math.max(n.visualRadius*.2,1e-4));this.deps.controls.setVirtualPose?.(m,_,v,f),i>=1&&(this.surfaceAltScene=c,this.landingAnim=null)}updateAlignAnimation(){let e=this.alignAnim;if(!e)return;let t=Math.min(1,(performance.now()-e.startTime)/e.duration),n=1-(1-t)**3;if(e.isSurface&&e.startYawVec&&e.endYawVec){let t=c7(this.deps.camera,this.deps.controls);if(t){let r=t.surfaceNormal,i=e.startYawVec.clone().lerp(e.endYawVec,n).addScaledVector(r,0);if(i.addScaledVector(r,-i.dot(r)),i.lengthSq()>1e-10){i.normalize();let a=(e.startPitch??.06)+((e.endPitch??.06)-(e.startPitch??.06))*n;this.surfacePitch=a;let o=i.clone().multiplyScalar(Math.cos(a)).addScaledVector(r,Math.sin(a)).normalize(),s=hv(o,r,this.tmpQuatB),c=this.getCamPos(),l=c.clone().addScaledVector(o,Math.max(t.visualRadius*.2,1e-4));this.deps.controls.setVirtualPose?.(c,s,l,r)}}}else{let t=e.startQuat.clone().slerp(e.endQuat,n).normalize(),r=this.getCamPos(),i=this.deps.controls.getVirtualTarget?this.deps.controls.getVirtualTarget():this.deps.controls.target.clone();this.deps.controls.setVirtualPose?.(r,t,i)}t>=1&&(this.alignAnim=null)}updateOrbitEnhancements(e){if(o7())return;let t=+!!this.pressedKeys.has(`KeyW`)-!!this.pressedKeys.has(`KeyS`),n=+!!this.pressedKeys.has(`KeyA`)-!!this.pressedKeys.has(`KeyD`),r=+!!this.pressedKeys.has(`KeyR`)-!!this.pressedKeys.has(`KeyF`),i=+!!this.pressedKeys.has(`KeyQ`)-!!this.pressedKeys.has(`KeyE`),a=t!==0||n!==0||r!==0||i!==0,o=(this.deps.controls._state??0)!==0;if(this.sunLock){let e=$(),t=c7(this.deps.camera,this.deps.controls);if(!e||!t||e.type===`sun`||e.type===`star`)this.sunLock=!1,this.hasLastSunDir=!1,this.syncHudState();else{let e=new T;this.deps.sun.getWorldPosition(e);let n=(this.deps.controls.localToWorld?this.deps.controls.localToWorld(e):e).sub(t.bodyCenter).normalize();if(this.hasLastSunDir&&Math.max(-1,Math.min(1,this.lastSunDirToFocused.dot(n)))<.99999999){let e=new h().setFromUnitVectors(this.lastSunDirToFocused,n);this.deps.controls.rotateVirtualCameraAroundTarget?.(e,t.bodyCenter)}this.lastSunDirToFocused.copy(n),this.hasLastSunDir=!0}}if(this.turntableNorth&&i===0&&!this.alignAnim){let t=$(),n=new T(0,1,0);t&&t.type!==`star`&&t.type!==`probe`&&(t.mesh.updateWorldMatrix(!0,!1),t.mesh.getWorldQuaternion(this.tmpQuatA),n.set(0,1,0).applyQuaternion(this.tmpQuatA).normalize());let r=this.getCamQuat(),i=new T(0,0,-1).applyQuaternion(r).normalize();if(Math.abs(i.dot(n))<.985){let t=hv(i,n,this.tmpQuatB);r.dot(t)<0&&t.set(-t.x,-t.y,-t.z,-t.w);let a=o?1-Math.exp(-6*e):1-Math.exp(-10*e);r.slerp(t,a).normalize();let s=this.getCamPos(),c=this.deps.controls.getVirtualTarget?this.deps.controls.getVirtualTarget():this.deps.controls.target.clone();this.deps.controls.setVirtualPose?.(s,r,c)}}if(!a&&(!this.autoOrbit||o))return;let s=this.pressedKeys.has(`ShiftLeft`)||this.pressedKeys.has(`ShiftRight`)?3:this.pressedKeys.has(`AltLeft`)||this.pressedKeys.has(`AltRight`)?.25:1,c=this.getCamPos(),l=this.getCamQuat(),u=this.deps.controls.getVirtualTarget?this.deps.controls.getVirtualTarget():this.deps.controls.target.clone(),d=this.tmpVecA.subVectors(c,u),f=d.length();if(f<1e-12)return;let p=this.tmpVecB.set(1,0,0).applyQuaternion(l).normalize(),m=this.tmpVecC.set(0,1,0).applyQuaternion(l).normalize(),g=Math.max(.002,Math.min(1,this.deps.controls.rotateSpeed??.5)),_=1.1*g*s,v=n*_*e;!a&&this.autoOrbit&&!o&&(v=.11*Math.max(.15,g)*e);let y=this.tmpQuatA.identity();if(Math.abs(v)>1e-8){let e=!a&&this.autoOrbit&&$()?new T(0,1,0).applyQuaternion($().mesh.getWorldQuaternion(new h)).normalize():m;this.tmpQuatB.setFromAxisAngle(e,v),y.premultiply(this.tmpQuatB)}if(r!==0&&(this.tmpQuatB.setFromAxisAngle(p,-r*_*e),y.premultiply(this.tmpQuatB)),d.applyQuaternion(y),l.premultiply(y).normalize(),i!==0){let t=new T(0,0,-1).applyQuaternion(l).normalize();this.tmpQuatB.setFromAxisAngle(t,-i*1.15*s*e),l.premultiply(this.tmpQuatB).normalize()}if(t!==0){let n=c7(this.deps.camera,this.deps.controls),r=Math.max(this.deps.controls.minDistance??0,1e-10);if(n&&f<n.visualRadius*3){let i=Math.max(f-r,n.visualRadius*15e-5)*1.35*s*e*t;f=Math.max(r,f-i)}else{let n=Math.exp(-t*1.25*s*e);f=Math.max(r,f*n)}d.normalize().multiplyScalar(f)}let b=u.clone().add(d),x=new T(0,1,0).applyQuaternion(l).normalize();a&&this.deps.controls.resetMomentum?.(),this.deps.controls.setVirtualPose?.(b,l,u,x)}updateFreeFly(e){let t=this.getCamPos(),n=this.getCamQuat(),r=this.pressedKeys.has(`ShiftLeft`)||this.pressedKeys.has(`ShiftRight`)?4:this.pressedKeys.has(`AltLeft`)||this.pressedKeys.has(`AltRight`)?.2:1,i=+!!this.pressedKeys.has(`KeyQ`)-!!this.pressedKeys.has(`KeyE`),a=Math.exp(-14*e);if(this.freeFlyAngVel.multiplyScalar(a),Math.abs(this.freeFlyAngVel.x)>1e-6||Math.abs(this.freeFlyAngVel.y)>1e-6||i!==0){let t=new T(0,1,0).applyQuaternion(n).normalize(),a=new T(1,0,0).applyQuaternion(n).normalize(),o=new T(0,0,-1).applyQuaternion(n).normalize();Math.abs(this.freeFlyAngVel.x)>1e-6&&(this.tmpQuatA.setFromAxisAngle(t,this.freeFlyAngVel.x*e),n.premultiply(this.tmpQuatA)),Math.abs(this.freeFlyAngVel.y)>1e-6&&(this.tmpQuatA.setFromAxisAngle(a,this.freeFlyAngVel.y*e),n.premultiply(this.tmpQuatA)),i!==0&&(this.tmpQuatA.setFromAxisAngle(o,-i*1.3*r*e),n.premultiply(this.tmpQuatA)),n.normalize()}let o=+!!this.pressedKeys.has(`KeyW`)-!!this.pressedKeys.has(`KeyS`),s=+!!this.pressedKeys.has(`KeyD`)-!!this.pressedKeys.has(`KeyA`),c=+!!this.pressedKeys.has(`KeyR`)-!!this.pressedKeys.has(`KeyF`),l=this.tmpVecA.set(0,0,-1).applyQuaternion(n).normalize(),u=this.tmpVecB.set(1,0,0).applyQuaternion(n).normalize(),d=this.tmpVecC.set(0,1,0).applyQuaternion(n).normalize(),f=this.tmpVecD.set(0,0,0);(o!==0||s!==0||c!==0)&&(f.addScaledVector(l,o).addScaledVector(u,s).addScaledVector(d,c),f.lengthSq()>1&&f.normalize(),f.multiplyScalar(this.freeFlySpeed*r));let p=1-Math.exp(-10*e);if(this.freeFlyVelocity.lerp(f,p),this.freeFlyVelocity.lengthSq()>1e-24){t.addScaledVector(this.freeFlyVelocity,e);let n=c7(this.deps.camera,this.deps.controls);if(n){let e=n.localSurfaceRadius+20/Math.max(n.meanRadiusMeters,1)*n.visualRadius,r=t.clone().sub(n.bodyCenter),i=r.length();i<e&&i>1e-12&&t.copy(n.bodyCenter).addScaledVector(r.divideScalar(i),e)}}let m=t.clone().addScaledVector(l,Math.max(1e-4,this.freeFlySpeed*2));this.deps.controls.setVirtualPose?.(t,n,m,d)}updateSurfaceMode(e){let t=c7(this.deps.camera,this.deps.controls);if(!t)return;let n=this.pressedKeys.has(`ShiftLeft`)||this.pressedKeys.has(`ShiftRight`)?4:this.pressedKeys.has(`AltLeft`)||this.pressedKeys.has(`AltRight`)?.2:1,r=this.getCamPos(),i=this.getCamQuat(),a=t.surfaceNormal.clone(),o=new T(0,0,-1).applyQuaternion(i).normalize(),s=o.clone().addScaledVector(a,-o.dot(a));if(s.lengthSq()<1e-8){let e=new T(1,0,0).applyQuaternion(i);s=new T().crossVectors(a,e)}s.normalize();let c=Math.exp(-15*e);if(this.surfaceYawVel*=c,this.surfacePitchVel*=c,Math.abs(this.surfaceYawVel)>1e-6&&s.applyAxisAngle(a,this.surfaceYawVel*e).normalize(),Math.abs(this.surfacePitchVel)>1e-6&&(this.surfacePitch=Math.max(-1.36,Math.min(1.55,this.surfacePitch+this.surfacePitchVel*e))),this.deps.camera instanceof d){let t=this.deps.camera.fov;if(Math.abs(this.surfaceTargetFov-t)>.002){let n=1-Math.exp(-14*e);this.applyCameraFov(t+(this.surfaceTargetFov-t)*n)}}let l=+!!this.pressedKeys.has(`KeyR`)-!!this.pressedKeys.has(`KeyF`),u=Math.max(25/Math.max(t.meanRadiusMeters,1)*t.visualRadius,t.visualRadius*1e-5),f=t.visualRadius*.85;l!==0&&(this.surfaceAltScene*=Math.exp(l*1.45*n*e)),this.surfaceAltScene=Math.max(u,Math.min(f,this.surfaceAltScene));let p=+!!this.pressedKeys.has(`KeyW`)-!!this.pressedKeys.has(`KeyS`),m=+!!this.pressedKeys.has(`KeyD`)-!!this.pressedKeys.has(`KeyA`),g=Math.max(this.surfaceAltScene*1.15,t.visualRadius*25e-5)*n,_=p*g,v=m*g,y=1-Math.exp(-10*e);this.surfaceGlideVel.x+=(_-this.surfaceGlideVel.x)*y,this.surfaceGlideVel.y+=(v-this.surfaceGlideVel.y)*y;let b=new T().crossVectors(s,a).normalize(),x=r.clone();if(this.surfaceGlideVel.lengthSq()>1e-24){let n=s.clone().multiplyScalar(this.surfaceGlideVel.x*e).addScaledVector(b,this.surfaceGlideVel.y*e),r=t.localSurfaceRadius+this.surfaceAltScene,i=a.clone().multiplyScalar(r).add(n).clone().normalize(),o=new h().setFromUnitVectors(a,i);s.applyQuaternion(o).normalize(),a=i}let S=t.localSurfaceRadius+this.surfaceAltScene;x.copy(t.bodyCenter).addScaledVector(a,S);let C=s.clone().multiplyScalar(Math.cos(this.surfacePitch)).addScaledVector(a,Math.sin(this.surfacePitch)).normalize(),w=hv(C,a,this.tmpQuatB),E=x.clone().addScaledVector(C,Math.max(t.visualRadius*.2,1e-4));if(this.deps.controls.setVirtualPose?.(x,w,E,a),this.deps.camera instanceof d){let e=this.surfaceAltScene>0&&this.surfaceAltScene<1e-4?Math.max(1e-11,this.surfaceAltScene*.08):1e-7;Math.abs(this.deps.camera.near-e)>e*.25&&(this.deps.camera.near=e,this.deps.camera.updateProjectionMatrix())}}adjustSimSpeed(e){let t=U.simulationSpeed;if(e===`togglePause`)t===0?(U.simulationSpeed=this.lastNonZeroSimSpeed||1,Q(`Time Resumed (${this.formatSimSpeed(U.simulationSpeed)})`)):(this.lastNonZeroSimSpeed=t,U.simulationSpeed=0,Q(`Time Paused`));else if(e===`reverse`)U.simulationSpeed=t===0?-1:-t,Q(`Time Reversed (${this.formatSimSpeed(U.simulationSpeed)})`);else if(e===`faster`)U.simulationSpeed=t===0?1:Math.sign(t)*10**Math.min(10,Math.floor(Math.log10(Math.abs(t))+1e-6)+1),Q(`Time Speed: ${this.formatSimSpeed(U.simulationSpeed)}`);else{if(t===0)U.simulationSpeed=-1;else{let e=Math.sign(t),n=Math.ceil(Math.log10(Math.abs(t))-1e-6)-1;U.simulationSpeed=n<0?0:e*10**n}Q(U.simulationSpeed===0?`Time Paused`:`Time Speed: ${this.formatSimSpeed(U.simulationSpeed)}`)}}formatSimSpeed(e){if(e===0)return`PAUSED`;let t=e<0?`-`:``,n=Math.abs(e);return n>=1e9?`${t}${Math.round(n/1e9)}b×`:n>=1e6?`${t}${Math.round(n/1e6)}m×`:n>=1e3?`${t}${Math.round(n).toLocaleString(`en-US`)}×`:`${t}${n}×`}quickFocusBody(e){let t=dv[e];if(!t)return;if(this.mode===`surface`&&this.setMode(`orbit`,!0),t===`Sun`){S5({mesh:this.deps.sun,data:{name:`Sun`,radius:4.65},type:`sun`},this.deps.camera,this.deps.controls);return}if(t===`Moon`){let e=this.deps.planets.find(e=>e.data.name===`Earth`)?.moons?.find(e=>e.data.name===`Moon`);e&&S5({mesh:e.mesh,data:e.data,type:`moon`},this.deps.camera,this.deps.controls);return}let n=this.deps.planets.find(e=>e.data.name===t);n&&S5({mesh:n.mesh,data:n.data,type:`planet`},this.deps.camera,this.deps.controls)}applyOrbitZoomToCursor(e){if(!Sv||e.deltaY>=0||e.ctrlKey||e.metaKey||e.shiftKey)return;let{camera:t,controls:n,domElement:r}=this.deps;if(!n.enabled||o7())return;let i=Math.abs(e.deltaY);if(i<1e-4)return;let a=e.deltaMode===1?i*28:e.deltaMode===2?i*300:i,o=V.clamp(a/100,.05,2.5),s=Math.min(.28,o*.14),c=r.getBoundingClientRect();if(c.width<=0||c.height<=0)return;let l=(e.clientX-c.left)/c.width*2-1,u=-((e.clientY-c.top)/c.height)*2+1;if(Math.abs(l)>1.05||Math.abs(u)>1.05)return;t.updateMatrixWorld();let d=new T(l,u,.5).unproject(t).sub(t.position).normalize();if(!Number.isFinite(d.x)||d.lengthSq()<.5)return;if($()){let e=c7(t,n);if(!e||!n.rotateVirtualCameraAroundTarget)return;let r=n.getVirtualPosition?n.getVirtualPosition():t.position.clone(),i=e.bodyCenter,a=Math.max(e.localSurfaceRadius,e.visualRadius,1e-12),o=r.clone().sub(i),c=o.lengthSq();if(c<=a*a*1.0001)return;let l=o.dot(d),u=c-a*a,f=l*l-u;if(f<0)return;let p=-l-Math.sqrt(f);if(p<=0)return;let m=r.clone().addScaledVector(d,p),g=o.clone().normalize(),_=m.sub(i).normalize();if(V.clamp(g.dot(_),-1,1)>.999999)return;let v=new h().setFromUnitVectors(g,_),y=new h().slerp(v,s);n.rotateVirtualCameraAroundTarget(y,i);return}if(n.enablePan===!1||!n.offsetVirtualCamera)return;let f=n.getVirtualPosition?n.getVirtualPosition():t.position.clone(),p=n.getVirtualOrientation?n.getVirtualOrientation():t.quaternion.clone(),m=n.getVirtualTarget?n.getVirtualTarget():n.target.clone(),g=m.clone().sub(f),_=g.length();if(_<=1e-9||!Number.isFinite(_))return;let v=2500;if(_>=5e3)return;let y=_<=v?1:1-(_-v)/2500,b=new T(0,0,-1).applyQuaternion(p).normalize(),x=d.dot(b);if(x<=.08)return;let S=g.dot(b)/x;if(S<=0||!Number.isFinite(S))return;let C=f.clone().addScaledVector(d,S).sub(m).multiplyScalar(s*.65*y),w=_*.35;C.length()>w&&C.setLength(w),C.lengthSq()>1e-18&&n.offsetVirtualCamera(C)}bindEvents(){let e=this.deps.domElement;e.addEventListener(`pointerdown`,e=>{this.mode===`orbit`?this.alignAnim=null:(e.button===0||e.button===2)&&(this.landingAnim=null,this.alignAnim=null,this.isPointerDragging=!0,this.lastPointerX=e.clientX,this.lastPointerY=e.clientY)}),window.addEventListener(`pointermove`,e=>{if(!this.isPointerDragging||this.mode===`orbit`)return;let t=e.clientX-this.lastPointerX,n=e.clientY-this.lastPointerY;this.lastPointerX=e.clientX,this.lastPointerY=e.clientY;let r=this.mode===`surface`?.042:.038;if(this.mode===`surface`){let e=this.deps.camera instanceof d?this.deps.camera.fov:60,i=V.clamp(e/60,.012,1.4);this.surfaceYawVel+=t*r*i,this.surfacePitchVel+=n*r*i}else this.mode===`freefly`&&(this.freeFlyAngVel.x+=t*r,this.freeFlyAngVel.y+=n*r)}),window.addEventListener(`pointerup`,()=>{this.isPointerDragging=!1}),e.addEventListener(`contextmenu`,e=>{this.mode!==`orbit`&&e.preventDefault()}),e.addEventListener(`wheel`,e=>{if(this.mode===`orbit`){this.applyOrbitZoomToCursor(e);return}e.preventDefault(),e.stopPropagation();let t=Math.sign(e.deltaY);if(t!==0){if(this.mode===`freefly`){let e=t<0?1.32:1/1.32;this.freeFlySpeed=Math.max(1e-8,Math.min(5e11,this.freeFlySpeed*e)),this.updateTelemetryThrottled(!0)}else if(this.mode===`surface`){if(this.landingAnim=null,e.altKey){let e=t>0?1.24:1/1.24;this.surfaceAltScene*=e}else{let e=t>0?1.16:1/1.16;this.surfaceTargetFov=V.clamp(this.surfaceTargetFov*e,.35,115)}this.updateTelemetryThrottled(!0)}}},{passive:!1}),window.addEventListener(`keydown`,e=>{if(e.ctrlKey||e.metaKey||fv(e.target))return;let t=e.code;if(t===`KeyW`||t===`KeyA`||t===`KeyS`||t===`KeyD`||t===`KeyQ`||t===`KeyE`||t===`KeyR`||t===`KeyF`||t===`ShiftLeft`||t===`ShiftRight`||t===`AltLeft`||t===`AltRight`)this.pressedKeys.add(t),this.landingAnim&&t!==`ShiftLeft`&&t!==`ShiftRight`&&(this.landingAnim=null),this.autoOrbit&&(t===`KeyW`||t===`KeyA`||t===`KeyS`||t===`KeyD`)&&(this.autoOrbit=!1,this.syncHudState());else if(!e.repeat){if(e.key===`Escape`){if(this.helpVisible){e.preventDefault(),this.setHelpOverlayVisible(!1);return}if(this.cinemaMode){e.preventDefault(),this.toggleCinemaMode();return}this.mode!==`orbit`&&(e.preventDefault(),this.setMode(`orbit`))}else if(e.key===`?`||e.key===`F1`)e.preventDefault(),this.toggleHelpOverlay();else if(t===`KeyH`)e.preventDefault(),this.toggleCinemaMode();else if(t===`KeyN`)e.preventDefault(),this.alignNorth();else if(t===`KeyC`){e.preventDefault();let t=this.mode===`orbit`?`freefly`:this.mode===`freefly`?`surface`:`orbit`;this.setMode(t)}else if(t===`KeyO`)e.preventDefault(),this.toggleAutoOrbit();else if(t===`KeyT`)e.preventDefault(),this.toggleSunLock();else if(t===`KeyU`)e.preventDefault(),this.toggleTurntableNorth();else if(t===`KeyB`)e.preventDefault(),this.copyShareableViewLink();else if(t===`KeyG`){let t=$();t&&(t.type===`planet`||t.type===`moon`||t.type===`sun`)&&(e.preventDefault(),w5(!C5(t.mesh)))}else if(t===`Space`)e.preventDefault(),this.adjustSimSpeed(`togglePause`);else if(e.key===`+`||e.key===`=`||e.key===`.`)e.preventDefault(),this.adjustSimSpeed(`faster`);else if(e.key===`-`||e.key===`,`)e.preventDefault(),this.adjustSimSpeed(`slower`);else if(e.key===`Backspace`)e.preventDefault(),this.adjustSimSpeed(`reverse`);else if(/^Digit[0-9]$/.test(t)){let n=Number(t.replace(`Digit`,``));e.preventDefault(),this.quickFocusBody(n)}}}),window.addEventListener(`keyup`,e=>{this.pressedKeys.delete(e.code)}),window.addEventListener(`blur`,()=>{this.pressedKeys.clear(),this.isPointerDragging=!1}),window.addEventListener(wx,()=>{if(!this.isEnteringSurface&&this.mode===`surface`){let e=$();if(!e||e.mesh!==this.surfaceTargetMesh){this.landingAnim=null,this.surfaceTargetMesh=null,this.mode=`orbit`,a7(!1),this.emitModeChange();return}}this.syncHudState(),this.updateTelemetryThrottled(!0)}),window.addEventListener(`keydown`,e=>{e.key===`Home`&&!fv(e.target)&&this.mode!==`orbit`&&this.setMode(`orbit`,!0)})}createHud(){let e=document.createElement(`div`);e.className=`flight-hud`,e.setAttribute(`aria-label`,`Camera Navigation Controls`);let t=document.createElement(`div`);t.className=`flight-hud-modes`;for(let e of[{id:`orbit`,label:`Orbit`,title:`Orbit Camera (Arcball + WASD glide · C to cycle)`},{id:`freefly`,label:`Free-Fly`,title:`6-DOF Free-Fly Spaceship Mode (WASD + Drag · Wheel = Speed)`},{id:`surface`,label:`Surface`,title:`Land & Look Around over 3D S2 Terrain (Drag = Look · WASD = Glide)`}]){let n=document.createElement(`button`);n.type=`button`,n.className=`flight-hud-mode-btn`,n.textContent=e.label,n.title=e.title,n.dataset.mode=e.id,n.onclick=()=>{n.blur(),this.setMode(e.id)},t.appendChild(n),this.hudModeBtns.set(e.id,n)}let n=document.createElement(`span`);n.className=`flight-hud-divider`;let r=document.createElement(`span`);r.className=`flight-hud-telemetry`,r.textContent=`Solar System`,this.hudTelemetryEl=r;let i=document.createElement(`span`);i.className=`flight-hud-divider`;let a=document.createElement(`div`);a.className=`flight-hud-actions`;let o=(e,t,n)=>{let r=document.createElement(`button`);return r.type=`button`,r.className=`flight-hud-icon-btn`,r.textContent=e,r.title=t,r.onclick=()=>{r.blur(),n()},r},s=o(`N`,`Align North / Level Horizon (N)`,()=>this.alignNorth()),c=o(`⊥`,`North-Locked Turntable Orbit (U)`,()=>this.toggleTurntableNorth()),l=o(`☀`,`Sun / Terminator Lock (T)`,()=>this.toggleSunLock()),u=o(`↻`,`Toggle Cinematic Auto-Orbit (O)`,()=>this.toggleAutoOrbit()),d=o(`🔗`,`Copy Shareable View Link (B)`,()=>this.copyShareableViewLink()),f=o(`🎬`,`Cinema Mode / Hide UI (H)`,()=>this.toggleCinemaMode()),p=o(`?`,`Keyboard & Mouse Controls (?)`,()=>this.toggleHelpOverlay());this.hudTurntableBtn=c,this.hudSunLockBtn=l,this.hudAutoOrbitBtn=u,a.append(s,c,l,u,d,f,p),e.append(t,n,r,i,a),document.body.appendChild(e),this.hudEl=e;let m=document.createElement(`button`);m.type=`button`,m.className=`cinema-restore-pill`,m.textContent=`Exit Cinema (H)`,m.onclick=()=>this.toggleCinemaMode(),document.body.appendChild(m),this.hudCinemaExitBtn=m}createHelpOverlay(){let e=document.createElement(`div`);e.className=`controls-help-overlay`,e.innerHTML=`
      <div class="controls-help-card" role="dialog" aria-label="Navigation Controls">
        <div class="controls-help-header">
          <div class="controls-help-title">Navigation &amp; Controls</div>
          <button type="button" class="controls-help-close" title="Close (Esc)">×</button>
        </div>
        <div class="controls-help-grid">
          <div class="controls-help-section">
            <div class="controls-help-section-title">Camera Modes</div>
            <div class="controls-help-row"><kbd>C</kbd><span>Cycle Orbit / Free-Fly / Surface</span></div>
            <div class="controls-help-row"><kbd>N</kbd><span>Align North Pole / Level Horizon</span></div>
            <div class="controls-help-row"><kbd>U</kbd><span>North-Locked Turntable Orbit</span></div>
            <div class="controls-help-row"><kbd>T</kbd><span>Sun / Terminator Lock</span></div>
            <div class="controls-help-row"><kbd>O</kbd><span>Toggle Cinematic Auto-Orbit</span></div>
            <div class="controls-help-row"><kbd>B</kbd><span>Copy Shareable View Link</span></div>
            <div class="controls-help-row"><kbd>G</kbd><span>Toggle Geostationary / Stationary Lock</span></div>
            <div class="controls-help-row"><kbd>Home</kbd><span>Reset Solar System Overview</span></div>
            <div class="controls-help-row"><kbd>Esc</kbd><span>Exit Mode / Exit Focus</span></div>
          </div>
          <div class="controls-help-section">
            <div class="controls-help-section-title">Flight &amp; Movement</div>
            <div class="controls-help-row"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>Zoom / Orbit Glide / Fly / Surface Glide</span></div>
            <div class="controls-help-row"><kbd>R</kbd> / <kbd>F</kbd><span>Pitch / Climb / Descend</span></div>
            <div class="controls-help-row"><kbd>Q</kbd> / <kbd>E</kbd><span>Roll Camera Left / Right</span></div>
            <div class="controls-help-row"><kbd>Shift</kbd> / <kbd>Alt</kbd><span>Boost (3–4×) / Fine Precision</span></div>
            <div class="controls-help-row"><kbd>Wheel</kbd><span>Zoom · Free-Fly Speed · Surface Alt</span></div>
            <div class="controls-help-row"><kbd>2× Click</kbd><span>Focus Celestial Body</span></div>
          </div>
          <div class="controls-help-section">
            <div class="controls-help-section-title">Time &amp; Interface</div>
            <div class="controls-help-row"><kbd>Ctrl K</kbd> / <kbd>/</kbd><span>Quick Search Cosmos</span></div>
            <div class="controls-help-row"><kbd>Space</kbd><span>Pause / Resume Time</span></div>
            <div class="controls-help-row"><kbd>+</kbd> / <kbd>-</kbd><span>Faster / Slower Simulation</span></div>
            <div class="controls-help-row"><kbd>⌫</kbd><span>Reverse Time Direction</span></div>
            <div class="controls-help-row"><kbd>P</kbd><span>Photo Mode Snapshot (PNG)</span></div>
            <div class="controls-help-row"><kbd>H</kbd><span>Cinema Mode (Hide / Restore UI)</span></div>
            <div class="controls-help-row"><kbd>?</kbd><span>Toggle This Controls Guide</span></div>
          </div>
          <div class="controls-help-section">
            <div class="controls-help-section-title">Quick Focus Jumps</div>
            <div class="controls-help-row"><kbd>0</kbd><span>Sun</span></div>
            <div class="controls-help-row"><kbd>1</kbd>–<kbd>4</kbd><span>Mercury · Venus · Earth · Mars</span></div>
            <div class="controls-help-row"><kbd>5</kbd>–<kbd>8</kbd><span>Jupiter · Saturn · Uranus · Neptune</span></div>
            <div class="controls-help-row"><kbd>9</kbd><span>Earth's Moon</span></div>
          </div>
        </div>
      </div>
    `,e.addEventListener(`click`,t=>{t.target===e&&this.setHelpOverlayVisible(!1)}),e.querySelector(`.controls-help-close`)?.addEventListener(`click`,()=>this.setHelpOverlayVisible(!1)),document.body.appendChild(e),this.helpOverlayEl=e}syncHudState(){for(let[e,t]of this.hudModeBtns.entries())t.classList.toggle(`active`,e===this.mode);this.hudAutoOrbitBtn?.classList.toggle(`active`,this.autoOrbit),this.hudSunLockBtn?.classList.toggle(`active`,this.sunLock),this.hudTurntableBtn?.classList.toggle(`active`,this.turntableNorth),this.hudEl&&(this.hudEl.dataset.mode=this.mode,this.hudEl.classList.toggle(`visible`,this.hudVisible)),document.body.classList.toggle(`flight-hud-open`,this.hudVisible),this.hudCinemaExitBtn&&(this.hudCinemaExitBtn.style.display=this.cinemaMode?`block`:`none`)}updateTelemetryThrottled(e=!1){let t=performance.now();if(!e&&t-this.lastHudUpdateMs<120||(this.lastHudUpdateMs=t,!this.hudTelemetryEl))return;let n=$(),r=n?n.data.name||`Target`:null,i=c7(this.deps.camera,this.deps.controls);if(this.mode===`freefly`){let e=r?`${r} · `:``;if(i&&i.altitudeScene<i.visualRadius*12){let t=this.freeFlySpeed/Math.max(i.visualRadius,1e-12)*(i.meanRadiusMeters/1e3),n=t<1?`${Math.round(t*1e3)} m/s`:t<100?`${t.toFixed(1)} km/s`:`${Math.round(t).toLocaleString(`en-US`)} km/s`;this.hudTelemetryEl.textContent=`${e}${n}`}else this.hudTelemetryEl.textContent=`${e}${mv(this.freeFlySpeed)}`;return}if(r&&i){let e=pv(i.altitudeMeters),t=C5()&&this.mode===`orbit`?` · 🛰️`:``;this.hudTelemetryEl.textContent=`${r} · ${e}${t}`;return}if(r){this.hudTelemetryEl.textContent=r;return}let a=this.getCamPos().length(),o=a/50;if(o<1e3)this.hudTelemetryEl.textContent=`Solar System · ${o.toFixed(1)} AU`;else{let e=a/uv;e<1e3?this.hudTelemetryEl.textContent=`Deep Space · ${e.toFixed(1)} ly`:e<1e6?this.hudTelemetryEl.textContent=`Milky Way · ${(e/1e3).toFixed(1)} kly`:e<1e9?this.hudTelemetryEl.textContent=`Local Universe · ${(e/1e6).toFixed(1)} Mly`:this.hudTelemetryEl.textContent=`Observable Universe · ${(e/1e9).toFixed(1)} Gly`}}},_y=new T;function vy(e,t,n){let r=U.coordinateSystem,i=_y.set(0,0,0);if(r===`Geocentric`||r===`Tychonic`){let e=t.find(e=>e.data.name===`Earth`);e&&i.copy(e.mesh.position)}else if(r===`Barycentric`){let e=rt(it.SSB,U.date);i.set(e.x*50,e.z*50,-e.y*50)}else i.copy(n.position);i.applyQuaternion(e.quaternion),e.position.copy(i).negate()}var yy={value:U.orbitTrailLength};function by(e){let t=Math.max(.05,Math.min(1,e));U.orbitTrailLength=t,yy.value=t}function xy(t){let n=new e({color:t.color,linewidth:t.linewidth||3,dashed:!0,transparent:!0,depthWrite:!1,depthTest:!0,worldUnits:!1,resolution:t.resolution||new S(window.innerWidth,window.innerHeight),opacity:t.opacity??.8});return n.transparent=!0,n.depthWrite=!1,n.dashSize=1e10,n.gapSize=0,n.uniforms.uTotalLength={value:1},n.uniforms.uCenterDistance={value:.5},n.uniforms.uTrailLength={value:.5},n.uniforms.uTrailFraction=yy,n.uniforms.uMode={value:0},n.uniforms.uDistanceOffset={value:0},n.uniforms.uHeadClearance={value:0},n.uniforms.uHdrActive=ma,n.onBeforeCompile=e=>{e.uniforms.uTotalLength=n.uniforms.uTotalLength,e.uniforms.uCenterDistance=n.uniforms.uCenterDistance,e.uniforms.uTrailLength=n.uniforms.uTrailLength,e.uniforms.uTrailFraction=yy,e.uniforms.uMode=n.uniforms.uMode,e.uniforms.uDistanceOffset=n.uniforms.uDistanceOffset,e.uniforms.uHeadClearance=n.uniforms.uHeadClearance,e.uniforms.uHdrActive=ma,n.userData.shader=e,e.vertexShader=`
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
      uniform float uHeadClearance;
      uniform float uHdrActive;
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
      
      // Max alpha clamp & clean proximity fade around the planet / ring system
      alpha = min(alpha, 1.0);
      if (uHeadClearance > 0.0001 && dist <= 0.0) {
        float clearFade = smoothstep(uHeadClearance * 0.65, uHeadClearance * 1.55, abs(dist));
        alpha *= clearFade;
      }
      #endif

      // Linear-space HDR alpha-blending parity:
      // In SDR, LineMaterial applies ACESFilmic + sRGB BEFORE alpha-blending over black space.
      // In linear RGBA16F HDR, blending alpha before ACES causes ACES's dark toe to crush the weak
      // red channel on blue orbits (0x4488ff -> neon blue) and makes faded tails overly bright.
      if (uHdrActive > 0.5) {
        float lum = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(max(lum * 1.25, 0.28)), 0.36);
        alpha = pow(clamp(alpha, 0.0, 1.0), 1.75);
      }

      // Final Output
      gl_FragColor = vec4( diffuseColor.rgb, alpha );
    `)},n}function Sy(e,t){let n=e;for(let r=0;r<10;r++){let r=(n-t*Math.sin(n)-e)/(1-t*Math.cos(n));if(n-=r,Math.abs(r)<1e-6)break}return n}function Cy(e,t){let n=new Date(`2000-01-01T12:00:00Z`).getTime();e.epoch&&(n=typeof e.epoch==`number`?(e.epoch-2440587.5)*864e5:new Date(e.epoch).getTime());let r=(t.getTime()-n)/864e5,i=.9856076686/e.a**1.5,a=e.M+i*r;(a%=360)<0&&(a+=360);let o=Math.PI/180,s=e.a,c=e.e,l=e.i*o,u=e.Omega*o,d=e.w*o,f=Sy(a*o,c),p=s*(Math.cos(f)-c),m=s*Math.sqrt(1-c*c)*Math.sin(f),h=Math.cos(u),g=Math.sin(u),_=Math.cos(d),v=Math.sin(d),y=Math.cos(l),b=Math.sin(l),x=p*(h*_-g*v*y)-m*(h*v+g*_*y),S=p*(g*_+h*v*y)+m*(h*_*y-g*v),C=v*b*p+_*b*m,w=Math.PI/180*23.4392911,T=Math.cos(w),E=Math.sin(w);return{x,y:S*T-C*E,z:S*E+C*T}}var wy=new T,Ty=new T,Ey=new T,e2=5e4,t2=new Float32Array(e2*3),n2=new Map,r2={value:``},i2=4e4,a2=new Map;function o2(e,t){if(a2.size>=i2){let e=0;for(let t of a2.keys())if(a2.delete(t),++e>=1e4)break}a2.set(e,t.clone())}var s2=new S(typeof window<`u`?window.innerWidth:1280,typeof window<`u`?window.innerHeight:720),c2=0;function l2(e,t){s2.set(e,t)}function u2(e,t,n){if(e.body){let r=rt(it[e.body],t);n.set(r.x,r.y,r.z)}else if(e.elements){let r=Cy(e.elements,t);n.set(r.x,r.y,r.z)}else n.set(0,0,0);return n}function d2(e,t,n,r,i,a){let o=new Date(t);if(e.name===`Sun`)Ty.set(0,0,0);else if(a){for(;t>a.t2;)a.t1=a.t2,a.p1.copy(a.p2),a.t2+=a.coarseStep,u2(e,new Date(a.t2),a.p2);for(;t<a.t1;)a.t2=a.t1,a.p2.copy(a.p1),a.t1-=a.coarseStep,u2(e,new Date(a.t1),a.p1);let n=(t-a.t1)/a.coarseStep;Ty.lerpVectors(a.p1,a.p2,n)}else u2(e,o,Ty);if(n===`Geocentric`||n===`Tychonic`){let e=!1;if(i&&i.has(t)&&(Ey.copy(i.get(t)),e=!0),!e){let e=r.find(e=>e.name===`Earth`);e&&(u2(e,o,Ey),i&&o2(t,Ey))}}else{let e=rt(it.SSB,o);Ey.set(e.x,e.y,e.z)}return wy.subVectors(Ty,Ey),{x:wy.x*50,y:wy.z*50,z:-wy.y*50,t}}function f2(e,t,n,r,i,a,o){let s=[],c=Math.floor(r/a)*a,l=c-i,u=e.period||365.25,d=Math.max(a/864e5,u/360)*24*60*60*1e3,f;if(d>a*1.5&&e.name!==`Sun`){let t=Math.floor(l/d)*d,n=new T,r=new T;u2(e,new Date(t),n),u2(e,new Date(t+d),r),f={t1:t,t2:t+d,p1:n,p2:r,coarseStep:d}}for(let r=l;r<=c;r+=a)s.push(d2(e,r,t,n,o,f));return{points:s,lastUpdateTime:c,sampler:f}}function p2(e,t,n,r,i,a,o,s){let c=e.points[e.points.length-1].t,l=i-c;if(Math.abs(l)>o*2e3)return f2(t,n,r,i,a,o,s);let u=e.sampler;if(l>0){let a=c+o,l=0;for(;a<=i&&(e.points.push(d2(t,a,n,r,s,u)),a+=o,!(++l>2e3)););}else if(l<-o){for(;e.points.length>0&&e.points[e.points.length-1].t>i;)e.points.pop();if(e.points.length>0){let c=e.points[0].t,l=i-a,d=c-o,f=0;for(;d>=l&&(e.points.unshift(d2(t,d,n,r,s,u)),d-=o,!(++f>2e3)););}}let d=i-a,f=0;for(let t=0;t<e.points.length&&e.points[t].t<d;t++)f++;return f>0&&e.points.splice(0,f),e.lastUpdateTime=i,e}function m2(e,t){let n=e.name===`Sun`,r=U.showPlanetColors,i=U.showDwarfPlanetColors,a=e.type===`dwarf`,o=e.name===`Tesla Roadster`?!0:a?i:r,s=n?e.color||0xffff00:o&&e.color||4491519,c=n?.8:.9;if(t){let e=t.material,n=new L(s);return e.color&&!e.color.equals(n)&&e.color.copy(n),e.uniforms?.uMode&&(e.uniforms.uMode.value=1),e.userData&&e.userData.shader&&e.userData.shader.uniforms,e}return xy({color:s,opacity:c,linewidth:n?3.5:2.5,resolution:s2})}function h2(e,t,r,i){let a=U.coordinateSystem;if(t.parent&&t.parent===e.parent?t.rotation.set(0,0,0):e.parent&&t.rotation.copy(e.parent.rotation),a!==r2.value&&(n2.clear(),t.traverse(e=>{let t=e;t.geometry?.dispose?.(),t.material&&(Array.isArray(t.material)?t.material:[t.material]).forEach(e=>{e.dispose()})}),t.clear(),r2.value=a),a===`Heliocentric`){e.visible=!0,t.visible=!1,e.children.forEach(e=>{let t=r.find(t=>e.name===`${t.data.name}_Orbit`);if(e.name===`Tesla Roadster_Orbit`)e.visible=U.showMissions.teslaRoadster;else if(t){let n=t.data.type===`dwarf`,r=n?U.showDwarfPlanets:U.showPlanets,i=n?U.showDwarfPlanetOrbits:U.showPlanetOrbits;e.visible=(t.data.orbitVisibleOverride===void 0?i:t.data.orbitVisibleOverride)&&r}else e.visible=!0});return}e.visible=!1,t.visible=!0;let s=r.map(e=>e.data),c=[...r];a===`Geocentric`||a===`Tychonic`?c.push({data:{name:`Sun`,body:`Sun`,color:0xffff00,period:365.25}}):a===`Barycentric`&&c.push({data:{name:`Sun`,body:`Sun`,color:0xffff00,period:4383}});let l=U.date.getTime(),u=a2,d=4500,f=d;c2++,c.sort((e,t)=>(e.data.period||365.25)-(t.data.period||365.25)),c.forEach((e,r)=>{let i=e.data,c=!0;c=i.name===`Tesla Roadster`?U.showMissions.teslaRoadster:i.type===`dwarf`?(i.orbitVisibleOverride===void 0?U.showDwarfPlanetOrbits:i.orbitVisibleOverride)&&U.showDwarfPlanets:i.name===`Sun`?U.showSunOrbits&&U.showSun:(i.orbitVisibleOverride===void 0?U.showPlanetOrbits:i.orbitVisibleOverride)&&U.showPlanets,(a===`Geocentric`||a===`Tychonic`)&&i.name===`Earth`&&(c=!1),a===`Tychonic`&&i.name!==`Sun`&&(c=!1);let p=t.getObjectByName(`${i.name}_Trail`),m=t.getObjectByName(`${i.name}_Head`);if(!c){p&&(p.visible=!1),m&&(m.visible=!1);return}let h=i.period||365.25,g=2;h>5e4?g=6:h>2e4&&(g=4);let _=h/3600,v=Math.max(g,_),y=v*24*60*60*1e3,b=h*24*60*60*1e3,x=`${i.name}_${a}`,S=n2.get(x),C=!1;if(S){let e=Math.abs(l-S.lastUpdateTime),t=(c2+r)%2==0,n=e>y*4;e>y&&(t||n)&&(S=p2(S,i,a,s,l,b,y,u),n2.set(x,S),C=!0)}else{let e=Math.ceil(h/v);if(f<e&&f<d)return;f-=e,S=f2(i,a,s,l,b,y,u),n2.set(x,S),C=!0}let w=t.getObjectByName(`${i.name}_Trail`),T=t.getObjectByName(`${i.name}_Head`);if(w)m2(i,w);else{let e=m2(i,null);e.uniforms&&e.uniforms.uMode&&(e.uniforms.uMode.value=1),w=new o(new n,e),w.name=`${i.name}_Trail`,t.add(w),C=!0}if(T)m2(i,T);else{let e=m2(i,null);e.uniforms&&e.uniforms.uMode&&(e.uniforms.uMode.value=1);let r=new n;r.setPositions([0,0,0,0,0,0]),(T=new o(r,e)).computeLineDistances(),T.frustumCulled=!1,T.name=`${i.name}_Head`,t.add(T)}if(w.visible=!0,T.visible=!0,!C&&S.lastRenderTime===l)return;if(w.userData.worldLen===void 0&&(w.userData.worldLen=0),C){let e=0;for(let t=0;t<S.points.length;t++){let n=S.points[t],r=e*3;if(t2[r]=n.x,t2[r+1]=n.y,t2[r+2]=n.z,++e>=e2)break}if(e>=2){w.geometry.setPositions(t2.subarray(0,e*3)),w.computeLineDistances();let t=0;for(let n=1;n<e;n++){let e=n*3,r=(n-1)*3,i=t2[e]-t2[r],a=t2[e+1]-t2[r+1],o=t2[e+2]-t2[r+2];t+=Math.sqrt(i*i+a*a+o*o)}w.userData.worldLen=t}else w.visible=!1}let E=d2(i,l,a,s,u);if(S.points.length>0){let e=S.points[S.points.length-1],t=E.x-e.x,n=E.y-e.y,r=E.z-e.z,i=Math.sqrt(t*t+n*n+r*r),a=T.geometry.getAttribute(`instanceStart`),o=T.geometry.getAttribute(`instanceDistanceStart`);if(a&&o){let t=a.data.array;t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=E.x,t[4]=E.y,t[5]=E.z,a.data.needsUpdate=!0;let n=o.data.array;n[0]=0,n[1]=i,o.data.needsUpdate=!0}let s=w.userData.worldLen+i,c=(e,t,n)=>{let r=e.material;r.uniforms&&(r.uniforms.uTotalLength&&(r.uniforms.uTotalLength.value=n),r.uniforms.uCenterDistance&&(r.uniforms.uCenterDistance.value=n),r.uniforms.uTrailLength&&(r.uniforms.uTrailLength.value=n),r.uniforms.uDistanceOffset&&(r.uniforms.uDistanceOffset.value=t))};c(w,0,s),c(T,w.userData.worldLen,s),S.lastRenderTime=l}else T.visible=!1}),a===`Tychonic`&&(e.visible=!0,t.visible=!0)}var g2=`whiterabbit:window-visibility-changed`,_2=`whiterabbit:window-layout-changed`,v2=`whiterabbit:window-layout-reset`,y2=new class{windows;zIndexCounter;container;constructor(){this.windows=new Map,this.zIndexCounter=1e3,this.container=typeof document<`u`?document.body:null,typeof window<`u`&&window.addEventListener(`resize`,()=>this._handleResize())}createWindow(e,t,n={}){if(this.windows.has(e))return this.windows.get(e);let r=document.createElement(`div`);r.id=e,r.className=`ui-window`,r.style.zIndex=this.zIndexCounter+++``;let i=n.x||100,a=n.y||100,o=`none`,s=`none`;if(n.snap){if(n.snap.x===`right`){let e=300;n.width&&typeof n.width==`string`&&n.width.endsWith(`px`)&&(e=parseInt(n.width,10)),i=window.innerWidth-e-20,o=`right`}else n.snap.x===`left`&&(i=20,o=`left`);if(n.snap.y===`bottom`){let e=400;n.height&&typeof n.height==`string`&&n.height.endsWith(`px`)&&(e=parseInt(n.height,10)),a=window.innerHeight-e-20,s=`bottom`}else n.snap.y===`top`&&(a=o===`right`?54:20,s=`top`)}if(r.style.transform=`translate3d(${i}px, ${a}px, 0)`,n.width&&(r.style.width=n.width),n.height&&(r.style.height=n.height),r.innerHTML=`
      <div class="window-header">
        <span class="window-title">${t||``}</span>
        <div class="window-drag-handle" title="Drag to move"></div>
        <div class="window-close" title="Close">×</div>
      </div>
      <div class="window-content"></div>
    `,this.container.appendChild(r),s===`bottom`){let e=r.getBoundingClientRect();a=window.innerHeight-e.height-20,r.style.transform=`translate3d(${i}px, ${a}px, 0)`}if(o===`right`){let e=r.getBoundingClientRect();i=window.innerWidth-e.width-20,r.style.transform=`translate3d(${i}px, ${a}px, 0)`}let c=n.resizable===!0?{}:n.resizable&&typeof n.resizable==`object`?n.resizable:void 0,l={id:e,element:r,header:r.querySelector(`.window-header`),content:r.querySelector(`.window-content`),closeBtn:r.querySelector(`.window-close`),x:i,y:a,snapState:{x:o,y:s},defaultWidth:n.width,defaultHeight:n.height,defaultSnap:n.snap?{...n.snap}:void 0,defaultX:n.x,defaultY:n.y,resizeConfig:c,onClose:n.onClose};return this.windows.set(e,l),this._setupInteractions(l),c&&this._setupResizable(l,c),l}getWindow(e){return this.windows.get(e)}toggleWindow(e){let t=this.windows.get(e);t&&(t.element.style.display===`none`?this.showWindow(e):this.hideWindow(e))}showWindow(e){let t=this.windows.get(e);t&&(t.element.style.display=`flex`,this.bringToFront(e),window.dispatchEvent(new CustomEvent(g2,{detail:{id:e,visible:!0}})))}hideWindow(e){let t=this.windows.get(e);t&&(t.element.style.display=`none`,t.onClose&&t.onClose(),window.dispatchEvent(new CustomEvent(g2,{detail:{id:e,visible:!1}})))}bringToFront(e){let t=this.windows.get(e);t&&(t.element.style.zIndex=++this.zIndexCounter+``)}setWindowPosition(e,t,n,r=`none`,i=`none`){let a=this.windows.get(e);a&&(a.x=t,a.y=n,a.snapState={x:r,y:i},a.element.style.transform=`translate3d(${t}px, ${n}px, 0)`)}resetLayout(){for(let e of this.windows.values()){e.userMoved=!1,e.userResized=!1;try{window.localStorage.removeItem(`whiterabbit_win_size_${e.id}`)}catch{}e.defaultWidth?e.element.style.width=e.defaultWidth:e.element.style.width=``,e.defaultHeight?e.element.style.height=e.defaultHeight:e.element.style.height=``;let t=e.defaultSnap?.x??`none`,n=e.defaultSnap?.y??`none`,r=e.defaultX??100,i=e.defaultY??100,a=e.element.offsetWidth||parseInt(e.defaultWidth||`300`,10)||300,o=e.element.offsetHeight||parseInt(e.defaultHeight||`400`,10)||400;t===`right`?r=window.innerWidth-a-20:t===`left`&&(r=20),n===`bottom`?i=window.innerHeight-o-20:n===`top`&&(i=t===`right`?54:20),this.setWindowPosition(e.id,r,i,t,n)}try{window.localStorage.removeItem(`whiterabbit_radar_size`)}catch{}window.dispatchEvent(new CustomEvent(v2)),window.dispatchEvent(new CustomEvent(_2,{detail:{id:`all`}}))}_setupResizable(e,t){let n=t.corner??(e.snapState.x===`right`?`bottom-left`:`bottom-right`),r=t.minWidth??260,i=t.minHeight??200,a=t.persist!==!1,o=`whiterabbit_win_size_${e.id}`,s=e=>Math.round(Math.max(r,Math.min(t.maxWidth??Math.max(r,window.innerWidth-80),e))),c=e=>Math.round(Math.max(i,Math.min(t.maxHeight??Math.max(i,window.innerHeight-120),e)));if(a)try{let t=window.localStorage.getItem(o);if(t){let n=JSON.parse(t);typeof n.w==`number`&&Number.isFinite(n.w)&&(e.element.style.width=`${s(n.w)}px`,e.userResized=!0),typeof n.h==`number`&&Number.isFinite(n.h)&&(e.element.style.height=`${c(n.h)}px`,e.userResized=!0)}}catch{}let l=document.createElement(`div`);l.className=`wm-resize-handle wm-resize-${n} window-resize-handle`,l.title=`Drag corner to resize (double-click to reset)`,e.element.appendChild(l);let u=document.createElement(`div`);u.className=`wm-resize-badge`,e.element.appendChild(u),l.addEventListener(`mousedown`,t=>{if(t.button!==0)return;t.preventDefault(),t.stopPropagation(),this.bringToFront(e.id);let l=t.clientX,d=t.clientY,f=e.element.offsetWidth||r,p=e.element.offsetHeight||i,m=e.x;e.element.classList.add(`is-resizing`),document.body.style.cursor=n===`bottom-left`?`nesw-resize`:`nwse-resize`,u.textContent=`${Math.round(f)} × ${Math.round(p)}`;let h=t=>{if(!(t.buttons&1)){g();return}let r=t.clientX-l,i=t.clientY-d,a=s(n===`bottom-left`?f-r:f+r),o=c(p+i);e.element.style.width=`${a}px`,e.element.style.height=`${o}px`,e.userResized=!0,n===`bottom-left`&&(e.x=e.snapState.x===`right`?window.innerWidth-a-20:Math.max(8,m+(f-a)),e.element.style.transform=`translate3d(${e.x}px, ${e.y}px, 0)`),u.textContent=`${a} × ${o}`,window.dispatchEvent(new CustomEvent(_2,{detail:{id:e.id}}))},g=()=>{if(document.removeEventListener(`mousemove`,h),document.removeEventListener(`mouseup`,g),window.removeEventListener(`blur`,g),e.element.classList.remove(`is-resizing`),document.body.style.cursor=`default`,a)try{window.localStorage.setItem(o,JSON.stringify({w:Math.round(e.element.offsetWidth),h:Math.round(e.element.offsetHeight)}))}catch{}window.dispatchEvent(new CustomEvent(_2,{detail:{id:e.id}}))};document.addEventListener(`mousemove`,h),document.addEventListener(`mouseup`,g),window.addEventListener(`blur`,g)}),l.addEventListener(`dblclick`,t=>{if(t.stopPropagation(),e.userResized=!1,e.element.style.width=e.defaultWidth??``,e.element.style.height=e.defaultHeight??``,a)try{window.localStorage.removeItem(o)}catch{}window.dispatchEvent(new CustomEvent(_2,{detail:{id:e.id}}))})}_setupInteractions(e){let t=!1,n=!1,r=0,i=0,a=0,o=0,s=s=>{if(s.button!==0)return;let c=s.target;c&&c!==e.closeBtn&&(c.closest(`.window-drag-handle`)||!c.closest(`button, input, select, textarea, a, label, canvas, .mini-orrery-container, .control-btn, .speedometer-interaction, .object-item, .object-toggle, .system-row, .system-slider-container, .tab-button, .window-tab, .lil-gui, .find-item, .mission-item, .mission-card, .track-item, .playlist-item, .model-preview, .window-resize-handle`))&&(t=!0,n=!1,r=s.clientX,i=s.clientY,a=e.x,o=e.y,this.bringToFront(e.id))},c=s=>{if(!t)return;if(!(s.buttons&1)){t=!1,n=!1,e.element.classList.remove(`is-dragging`),document.body.style.cursor=`default`;return}let c=s.clientX-r,l=s.clientY-i;if(!n){if(Math.hypot(c,l)<5)return;n=!0,e.element.classList.add(`is-dragging`),document.body.style.cursor=`grabbing`}if(n){let t=a+c,n=o+l,r=e.element.offsetWidth,i=e.element.offsetHeight,u=window.innerWidth,d=window.innerHeight,f=`none`,p=`none`;Math.abs(t-20)<20?(t=20,f=`left`):Math.abs(t-(u-r-20))<20&&(t=u-r-20,f=`right`);let m=f===`right`?54:20;Math.abs(n-m)<20?(n=m,p=`top`):Math.abs(n-(d-i-20))<20&&(n=d-i-20,p=`bottom`),e.x=t,e.y=n,e.userMoved=!0,e.snapState={x:f,y:p},e.element.style.transform=`translate3d(${e.x}px, ${e.y}px, 0)`,s.preventDefault()}},l=()=>{n&&(document.body.style.cursor=`default`,window.dispatchEvent(new CustomEvent(_2,{detail:{id:e.id}}))),e.element.classList.remove(`is-dragging`),t=!1,n=!1};e.element.addEventListener(`mousedown`,s),document.addEventListener(`mousemove`,c),document.addEventListener(`mouseup`,l),document.addEventListener(`pointercancel`,l),window.addEventListener(`blur`,l),e.closeBtn.addEventListener(`click`,t=>{t.stopPropagation(),this.hideWindow(e.id)}),e.element.addEventListener(`mousedown`,()=>{this.bringToFront(e.id)}),this._setupResizeObserver(e)}_setupResizeObserver(e){let t=new ResizeObserver(t=>{for(let n of t){let t=e.element.offsetWidth,n=e.element.offsetHeight,r=window.innerWidth,i=window.innerHeight,a=!1;e.snapState.x===`right`&&(e.x=r-t-20,a=!0),e.snapState.y===`bottom`?(e.y=i-n-20,a=!0):e.snapState.y===`top`&&e.snapState.x===`right`&&(e.y=54,a=!0),a&&(e.element.style.transform=`translate3d(${e.x}px, ${e.y}px, 0)`)}});t.observe(e.element),e.resizeObserver=t}_handleResize(){let e=window.innerWidth,t=window.innerHeight;for(let n of this.windows.values()){let r=!1,i=n.element.offsetWidth,a=n.element.offsetHeight;n.snapState.x===`right`&&(n.x=e-i-20,r=!0),n.snapState.y===`bottom`?(n.y=t-a-20,r=!0):n.snapState.y===`top`&&n.snapState.x===`right`&&(n.y=54,r=!0),r&&(n.element.style.transform=`translate3d(${n.x}px, ${n.y}px, 0)`)}}},b2=`whiterabbit:earth-atlas-changed`,x2=`whiterabbit_earth_auto_hd`,S2=`whiterabbit_earth_hd_source`,C2=new Set([`sat_esri`,`sat_sentinel2`,`sat_swisstopo`,`sat_ign_fr`,`sat_usgs`]),w2={pcGlobeMetric:`none`,pcGlobeYear:2023,pcGlobeOpacity:.72,pcGlobePalette:`thermal`,showTectonicPlates:!1,showVolcanoes:!1,showEarthquakes:!1,showSubmarineCables:!1,showImpactCraters:!1,showAuroraOval:!1,showGlobalWinds:!1,showOceanCurrents:!1,mapOverlay:`off`,mapOpacity:.88,mapAutoFadeOnZoom:!1,nasaPopYear:2020,autoHdSatellite:function(){if(typeof window>`u`)return!0;try{let e=window.localStorage.getItem(x2);if(e===`0`||e===`false`)return!1}catch{}return!0}(),hdSatelliteSource:function(){if(typeof window>`u`)return`sat_esri`;try{let e=window.localStorage.getItem(S2);if(e&&C2.has(e))return e}catch{}return`sat_esri`}()};function T2(){E2({pcGlobeMetric:`none`,pcGlobeYear:2023,pcGlobeOpacity:.72,pcGlobePalette:`thermal`,showTectonicPlates:!1,showVolcanoes:!1,showEarthquakes:!1,showSubmarineCables:!1,showImpactCraters:!1,showAuroraOval:!1,showGlobalWinds:!1,showOceanCurrents:!1,mapOverlay:`off`,mapOpacity:.88,mapAutoFadeOnZoom:!1,nasaPopYear:2020})}function E2(e){if(Object.assign(w2,e),typeof window<`u`){try{e.autoHdSatellite!==void 0&&window.localStorage.setItem(x2,e.autoHdSatellite?`1`:`0`),e.hdSatelliteSource!==void 0&&window.localStorage.setItem(S2,e.hdSatelliteSource)}catch{}window.dispatchEvent(new CustomEvent(b2,{detail:w2}))}}function e4(){let e=0;return w2.pcGlobeMetric!==`none`&&e++,w2.showTectonicPlates&&e++,w2.showVolcanoes&&e++,w2.showEarthquakes&&e++,w2.showSubmarineCables&&e++,w2.showImpactCraters&&e++,w2.showAuroraOval&&e++,w2.showGlobalWinds&&e++,w2.showOceanCurrents&&e++,w2.mapOverlay!==`off`&&e++,e}var t4={radar:`#radar-window`,orrery:`#radar-window`,finder:`#finder-window`,explorer:`#finder-window`,time:`#time-window`,visual:`#visual-tools`,visuals:`#visual-tools`,info:`#object-info-window`,"object-info":`#object-info-window`,dock:`.menu-dock`,nav:`#navigation-window`,navigation:`#navigation-window`,settings:`#settings-popover-root`,lang:`#lang-switcher`,language:`#lang-switcher`,music:`#music-window`,hud:`.flight-hud`},n4=new T,r4=new T,i4=new T,a4=new h,o4=new T,s4=new T(0,1,0);function c4(e){if(!e||typeof e!=`string`)return`#00e5ff`;let t=e.trim();return/^#[0-9a-fA-F]{3,8}$/.test(t)?t:`#00e5ff`}var l4=class{planets;sun;overlayRoot;active=[];elapsed=0;constructor(e,t){this.planets=e,this.sun=t,this.overlayRoot=document.createElement(`div`),this.overlayRoot.className=`tour-highlights-layer`,document.body.appendChild(this.overlayRoot)}findBodyMesh(e){if(!e)return null;let t=e.trim().toLowerCase();if(t===`sun`)return{mesh:this.sun,radius:4.65};for(let e of this.planets){if(e.data.name.toLowerCase()===t)return{mesh:e.mesh,radius:e.data.radius||1};for(let n of e.moons??[])if(n.data.name.toLowerCase()===t)return{mesh:n.mesh,radius:n.data.radius||.27}}return null}createCalloutBadge(e,t,n=`#00e5ff`){if(!e&&!t)return null;let r=document.createElement(`div`);r.className=`tour-hl-badge`,r.style.setProperty(`--hl-color`,n);let i=document.createElement(`div`);if(i.className=`tour-hl-badge-title`,i.textContent=e||``,r.appendChild(i),t){let e=document.createElement(`div`);e.className=`tour-hl-badge-sub`,e.textContent=t,r.appendChild(e)}return this.overlayRoot.appendChild(r),r}setHighlights(e,t){if(this.clear(),Array.isArray(e)&&e.length!==0)for(let n of e.slice(0,8)){if(!n||typeof n!=`object`)continue;let e=c4(n.color),r=n.style??(n.kind===`surface`?`beacon`:n.kind===`ui`?`spotlight`:`reticle`);if(n.kind===`surface`){let i=this.findBodyMesh(n.target??t);if(!i||typeof n.lat!=`number`||typeof n.lon!=`number`)continue;this.addSurfaceHighlight(i.mesh,i.radius,n.lat,n.lon,r,e,n.label,n.sublabel)}else if(n.kind===`body`){let i=this.findBodyMesh(n.target??t);if(!i)continue;this.addReticleHighlight(`body`,i.mesh,i.radius,void 0,r,e,n.label,n.sublabel)}else if(n.kind===`spacecraft`){let t=(n.target??``).trim().toLowerCase();if(!t)continue;let i=s0(),a=i.find(e=>e.id.toLowerCase()===t||e.name.toLowerCase()===t)??i.find(e=>e.name.toLowerCase().includes(t));if(!a)continue;this.addReticleHighlight(`spacecraft`,void 0,.02,a,r,e,n.label??a.name,n.sublabel)}else if(n.kind===`ui`){let t=(n.selector??n.target??``).trim();if(!t)continue;let r=t4[t.toLowerCase()]??t,i=null;try{i=document.querySelector(r)}catch{i=null}if(!i)continue;this.addUiHighlight(i,e,n.label,n.sublabel)}}}addSurfaceHighlight(e,t,n,r,i,a,o,s){let c=wt(n,r).normalize(),u=c.clone().multiplyScalar(t*1.006),d=new g;d.name=`TourSurfaceHighlight`,d.position.copy(u),d.quaternion.setFromUnitVectors(s4,c);let f=new L(a),p=[],m=t*.045,h=new xe(m*.72,m,48);h.rotateX(-Math.PI/2);let _=new pe({color:f,side:2,transparent:!0,opacity:.92,depthTest:!1}),v=new z(h,_);v.renderOrder=25,d.add(v),p.push(h,_);let y=new xe(m*.85,m*1.15,48);y.rotateX(-Math.PI/2);let b=new pe({color:f,side:2,transparent:!0,opacity:.65,depthTest:!1}),x=new z(y,b);x.renderOrder=25,d.add(x),p.push(y,b);let S,C=i===`beacon`?t*.24:t*.08;if(i===`beacon`||i===`reticle`){let e=new l(m*.06,m*.16,C,12,1,!0);e.translate(0,C*.5,0);let t=new pe({color:f,side:2,transparent:!0,opacity:.72,depthTest:!1});S=new z(e,t),S.renderOrder=25,d.add(S),p.push(e,t)}e.add(d);let w=c.clone().multiplyScalar(t*1.006+C),T=this.createCalloutBadge(o,s,a);this.active.push({kind:`surface`,parentMesh:e,group3D:d,ringMesh:v,pulseRingMesh:x,beaconMesh:S,tipLocal:w,normalLocal:c.clone(),badgeEl:T,disposeList:p})}addReticleHighlight(e,t,n,r,i,a,o,s){let c=document.createElement(`div`);if(c.className=`tour-hl-reticle style-${i}`,c.style.setProperty(`--hl-color`,a),c.innerHTML=`
      <div class="tour-hl-ring"></div>
      <div class="tour-hl-corners"><span></span><span></span><span></span><span></span></div>
    `,o||s){let e=document.createElement(`div`);e.className=`tour-hl-reticle-label`,e.innerHTML=`<strong></strong>${s?`<small></small>`:``}`,e.querySelector(`strong`).textContent=o||``,s&&(e.querySelector(`small`).textContent=s),c.appendChild(e)}this.overlayRoot.appendChild(c),this.active.push({kind:e,targetMesh:t,bodyRadius:n,spacecraftEntry:r,style:i,el:c})}addUiHighlight(e,t,n,r){let i=document.createElement(`div`);if(i.className=`tour-hl-ui-spotlight`,i.style.setProperty(`--hl-color`,t),n||r){let e=document.createElement(`div`);e.className=`tour-hl-ui-label`,e.innerHTML=`<strong></strong>${r?`<small></small>`:``}`,e.querySelector(`strong`).textContent=n||``,r&&(e.querySelector(`small`).textContent=r),i.appendChild(e)}this.overlayRoot.appendChild(i),this.active.push({kind:`ui`,targetEl:e,el:i})}update(e,t){if(this.active.length===0)return;this.elapsed+=Math.min(.1,Math.max(.001,t));let n=window.innerWidth,r=window.innerHeight,i=this.elapsed*.85%1,a=e,o=V.degToRad(a.fov||45),s=Math.tan(o*.5);for(let t of this.active)if(t.kind===`surface`){let a=1+i*2.1;if(t.pulseRingMesh.scale.setScalar(a),t.pulseRingMesh.material.opacity=(1-i)*.7,t.badgeEl){t.parentMesh.updateWorldMatrix(!0,!1),n4.copy(t.tipLocal).applyMatrix4(t.parentMesh.matrixWorld),t.parentMesh.getWorldQuaternion(a4),r4.copy(t.normalLocal).applyQuaternion(a4).normalize(),i4.copy(e.position).sub(n4).normalize();let i=r4.dot(i4)>-.15;n4.project(e);let a=n4.z>-1&&n4.z<1;if(i&&a){let e=(n4.x*.5+.5)*n,i=(-n4.y*.5+.5)*r;t.badgeEl.style.display=`block`,t.badgeEl.style.transform=`translate3d(${e.toFixed(1)}px, ${(i-14).toFixed(1)}px, 0) translate(-50%, -100%)`}else t.badgeEl.style.display=`none`}}else if(t.kind===`body`||t.kind===`spacecraft`){let i=!1,a=t.bodyRadius;if(t.kind===`body`&&t.targetMesh?(t.targetMesh.updateWorldMatrix(!0,!1),t.targetMesh.getWorldPosition(n4),t.targetMesh.getWorldScale(o4),a=t.bodyRadius*Math.max(o4.x,o4.y,o4.z),i=!0):t.kind===`spacecraft`&&t.spacecraftEntry&&(i=u0(t.spacecraftEntry,e,n4)!==null,a=.004),!i){t.el.style.display=`none`;continue}let o=e.position.distanceTo(n4);if(r4.copy(n4).project(e),!(r4.z>-1&&r4.z<1)||o<=1e-6){t.el.style.display=`none`;continue}let c=(r4.x*.5+.5)*n,l=(-r4.y*.5+.5)*r,u=a/(o*s)*(r*.5),d=Math.max(44,Math.min(Math.min(n,r)*.68,u*2.28));t.el.style.display=`block`,t.el.style.width=`${d.toFixed(0)}px`,t.el.style.height=`${d.toFixed(0)}px`,t.el.style.transform=`translate3d(${c.toFixed(1)}px, ${l.toFixed(1)}px, 0) translate(-50%, -50%)`}else if(t.kind===`ui`){let e=t.targetEl.getBoundingClientRect();if(e.width<2||e.height<2){t.el.style.display=`none`;continue}t.el.style.display=`block`,t.el.style.left=`${(e.left-5).toFixed(1)}px`,t.el.style.top=`${(e.top-5).toFixed(1)}px`,t.el.style.width=`${(e.width+10).toFixed(1)}px`,t.el.style.height=`${(e.height+10).toFixed(1)}px`}}clear(){for(let e of this.active)if(e.kind===`surface`){e.parentMesh.remove(e.group3D);for(let t of e.disposeList)t.dispose();e.badgeEl?.remove()}else e.el.remove();this.active=[]}dispose(){this.clear(),this.overlayRoot.remove()}},u4=Math.PI/180,d4=Math.PI*2,f4=360,p4=new S(typeof window<`u`?window.innerWidth:1280,typeof window<`u`?window.innerHeight:720);function m4(e,t){p4.set(e,t)}function h4(e,t,n,r=new T){let i=e*u4,a=t*u4,o=Math.cos(a),s=n*o*Math.cos(i),c=n*o*Math.sin(i),l=n*Math.sin(a);return r.set(s*H,l*H,-c*H)}function g4(e,t){let n=e??300;return n>1200?0xff6230:n>650?0xffa64d:n>=200&&n<=330?(t??1.2)<=2.2?5103784:5945599:n>330?0xe8c47a:8173823}function _4(e,t,n,r=0){let i=new L(e),a=(n??1.2)>2.4,o=(t??300)>1100,s=(t??300)>=200&&(t??300)<=340&&!a,c=o?new L(0xff5522):s?new L(5617919):a?i.clone().lerp(new L(0xffffff),.35):i.clone().lerp(new L(8965375),.45);return new R({uniforms:{uBaseColor:{value:i},uAtmoColor:{value:c},uLightDirLocal:{value:new T(-1,0,0)},uSeed:{value:r},uIsGas:{value:+!!a},uIsLava:{value:+!!o},uIsTemperate:{value:+!!s}},vertexShader:`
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
    `,transparent:!1,depthWrite:!0,depthTest:!0})}var v4=null,y4=null,b4=null;async function x4(){return v4||(y4||=fetch(`/assets/data/exoplanets.json`).then(e=>e.ok?e.json():null).then(e=>v4=e?.systems??[]).catch(()=>[]))}function S4(e,t,n){b4?.visitSystem(e,t,n)}function C4(e,t,n,r){b4?.visitPlanet(e,t,n,r)}function w4(){return b4?.getPickerState()??null}var T4=class{group;deepSpaceGroup;markerPoints=null;activeSystemGroup;activeAnchorMesh;activeSystem=null;activePlanetMeshes=[];activeHostPosLocal=new T;lastVirtualCamPos=new T;lastShowPlanetColors=U.showPlanetColors;loaded=!1;loading=!1;constructor(e,t){this.deepSpaceGroup=e,b4=this,_5(()=>this.getClickTargets()),this.group=new g,this.group.name=`ExoplanetHostsGroup`,this.group.visible=U.showExoplanets,e.add(this.group),this.activeSystemGroup=new g,this.activeSystemGroup.name=`ActiveExoplanetSystemGroup`,this.activeSystemGroup.visible=!1,(t??e).add(this.activeSystemGroup),this.activeAnchorMesh=new z(new Ce(.6,20,20),new pe({color:0xffe4b8})),this.activeAnchorMesh.name=`ExoplanetHostAnchor`,this.activeSystemGroup.add(this.activeAnchorMesh)}setVisible(e){U.showExoplanets=e,this.group.visible=e,e&&!this.loaded&&!this.loading&&this.loadMarkers()}async loadMarkers(){if(!(this.loaded||this.loading)){this.loading=!0;try{let e=await x4(),t=e.length;if(t===0)return;let n=new Float32Array(t*3),r=new Float32Array(t*3),i=new T;for(let a=0;a<t;a++){let t=e[a];h4(t.raDeg,t.decDeg,t.distPc,i),n[a*3]=i.x,n[a*3+1]=i.y,n[a*3+2]=i.z;let o=t.planets.some(e=>e.eqTempK!=null&&e.eqTempK>=200&&e.eqTempK<=330);r[a*3]=o?.3:.45,r[a*3+1]=o?.98:.78,r[a*3+2]=o?.75:1}let a=new F;a.setAttribute(`position`,new B(n,3)),a.setAttribute(`color`,new B(r,3));let o=new R({vertexShader:`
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
        `,transparent:!0,depthWrite:!1,blending:2});this.markerPoints=new ce(a,o),this.markerPoints.frustumCulled=!1,this.group.add(this.markerPoints),this.loaded=!0}finally{this.loading=!1}}}ensureSystemBuilt(e){if(this.activeSystem===e&&this.activeSystemGroup.visible&&this.activePlanetMeshes.length>0){let t=Math.max(.05,...e.planets.map(e=>e.aAu||.1)),n=Math.max(1,Math.min(8,1.2/t))*50;return Math.max(4,t*n*.45)}for(let e=this.activeSystemGroup.children.length-1;e>=0;e--){let t=this.activeSystemGroup.children[e];if(t!==this.activeAnchorMesh){this.activeSystemGroup.remove(t);let e=t;e.geometry?.dispose(),Array.isArray(e.material)?e.material.forEach(e=>{e.dispose()}):e.material?.dispose()}}this.activePlanetMeshes=[],this.activeSystem=e;let t=h4(e.raDeg,e.decDeg,e.distPc);this.activeHostPosLocal.copy(t),this.activeSystemGroup.visible=!0,this.syncCameraRelativeTransform();let r=Math.max(.05,...e.planets.map(e=>e.aAu||.1)),i=Math.max(1,Math.min(8,1.2/r))*50,a=U.showPlanetColors;return this.lastShowPlanetColors=a,e.planets.forEach((e,t)=>{let r=Math.max(2.2,(e.aAu||.1*(t+1))*i),s=g4(e.eqTempK,e.radiusEarth),c=[],l=0,u=r,d=0;for(let e=0;e<=f4;e++){let t=e/f4*d4,n=Math.cos(t)*r,i=Math.sin(t)*r;c.push(n,0,i),e>0&&(l+=Math.hypot(n-u,i-d)),u=n,d=i}let f=new n;f.setPositions(c);let p=xy({color:a?s:4491519,opacity:a?.9:.6,linewidth:2.5,resolution:p4});p.uniforms.uTotalLength.value=l||1,p.uniforms.uMode.value=0;let m=new o(f,p);m.name=`${e.name}_Orbit`,m.computeLineDistances(),m.frustumCulled=!1,this.activeSystemGroup.add(m);let h=Math.max(.18,Math.min(.85,(e.radiusEarth??1.2)**.38*.24)),g=_4(s,e.eqTempK,e.radiusEarth,t+1.37),_=new z(new Ce(1,32,32),g);_.name=e.name,_.scale.setScalar(h),_.userData={exoplanet:e,getVirtualPosition:()=>this.activeHostPosLocal.clone().add(_.position).applyQuaternion(this.deepSpaceGroup.quaternion)},this.activeSystemGroup.add(_),this.activePlanetMeshes.push({mesh:_,rec:e,phase0:t*1.4,orbitR:r,pRadius:h,planetColor:s,planetMaterial:g,orbitLine:m,orbitMaterial:p,totalLength:l||1})}),this.activeAnchorMesh.userData.getVirtualPosition=()=>this.activeHostPosLocal.clone().applyQuaternion(this.deepSpaceGroup.quaternion),this.update(U.date),Math.max(4,r*i*.45)}visitSystem(e,t,n){let r=this.ensureSystemBuilt(e);S5({mesh:this.activeAnchorMesh,data:{name:`${e.host} (${e.planets.length} exoplanet${e.planets.length===1?``:`s`})`,radius:r},type:`star`},t,n),Q(`Exoplanet System: ${e.host} (${e.distPc.toFixed(1)} pc · ${e.planets.length} planets)`)}visitPlanet(e,t,n,r){this.ensureSystemBuilt(e);let i=this.activePlanetMeshes.find(e=>e.rec.name===t);if(!i){this.visitSystem(e,n,r);return}S5({mesh:i.mesh,data:{name:i.rec.name,radius:i.pRadius,isExoplanet:!0},type:`planet`},n,r);let a=i.rec.eqTempK?` · ${Math.round(i.rec.eqTempK)} K`:``,o=i.rec.radiusEarth?` · ${i.rec.radiusEarth.toFixed(2)} R⊕`:``;Q(`Exoplanet: ${i.rec.name}${o}${a}`)}getClickTargets(){if(!this.activeSystem||!this.activeSystemGroup.visible)return[];let e=Math.max(.05,...this.activeSystem.planets.map(e=>e.aAu||.1)),t=Math.max(1,Math.min(8,1.2/e))*50,n=Math.max(4,e*t*.45),r=[{mesh:this.activeAnchorMesh,data:{name:`${this.activeSystem.host} (${this.activeSystem.planets.length} exoplanet${this.activeSystem.planets.length===1?``:`s`})`,radius:n},type:`star`}];for(let e of this.activePlanetMeshes)r.push({mesh:e.mesh,data:{name:e.rec.name,radius:e.pRadius,isExoplanet:!0},type:`planet`});return r}getPickerState(){return!this.activeSystem||!this.activeSystemGroup.visible?null:{system:this.activeSystem,hostMesh:this.activeAnchorMesh,planets:this.activePlanetMeshes.map(e=>({mesh:e.mesh,rec:e.rec}))}}syncCameraRelativeTransform(){if(this.activeSystemGroup.parent!==this.deepSpaceGroup){this.activeSystemGroup.quaternion.copy(this.deepSpaceGroup.quaternion);let e=this.activeHostPosLocal.clone().applyQuaternion(this.deepSpaceGroup.quaternion);this.activeSystemGroup.position.copy(e).sub(this.lastVirtualCamPos)}else this.activeSystemGroup.position.copy(this.activeHostPosLocal)}update(e,t){if(t&&this.lastVirtualCamPos.copy(t),!this.activeSystem||!this.activeSystemGroup.visible)return;this.syncCameraRelativeTransform();let n=e.getTime()/864e5,r=U.showPlanetColors,i=r!==this.lastShowPlanetColors;i&&(this.lastShowPlanetColors=r);for(let e of this.activePlanetMeshes){let t=Math.max(.5,e.rec.periodDays||30),a=e.phase0+n/t*d4,o=Math.cos(a)*e.orbitR,s=Math.sin(a)*e.orbitR;e.mesh.position.set(o,0,s),e.planetMaterial.uniforms.uLightDirLocal.value.set(-Math.cos(a),0,-Math.sin(a));let c=(a%d4+d4)%d4/d4;e.orbitMaterial.uniforms.uCenterDistance.value=c*e.totalLength,e.orbitLine.visible=U.showOrbits,i&&(e.orbitMaterial.color.setHex(r?e.planetColor:4491519),e.orbitMaterial.opacity=r?.9:.6)}}},E4=[{id:`powers_of_ten`,title:`Powers of Ten — Cosmic Zoom`,subtitle:`From Earth's blue horizon across the Solar System to Andromeda and Laniakea.`,icon:`🌌`,steps:[{title:`Chapter 1 · Pale Blue Home`,narration:`Our journey begins above Earth — 12,742 km wide, wrapped in living clouds and liquid oceans.`,durationSec:7,targetBody:`Earth`,simSpeed:120},{title:`Chapter 2 · Earth's Companion`,narration:`384,400 kilometers outward orbits the Moon, preserving four billion years of impact history.`,durationSec:7,targetBody:`Moon`,simSpeed:600},{title:`Chapter 3 · The Outer Giants`,narration:`At 1.4 billion kilometers from the Sun, Saturn's icy rings span 280,000 kilometers across space.`,durationSec:7,targetBody:`Saturn`,simSpeed:1200},{title:`Chapter 4 · Andromeda Galaxy (M31)`,narration:`2.54 million light-years beyond our Milky Way lies Andromeda — a trillion stars bound to merge with us.`,durationSec:8,extragalacticId:`m31`},{title:`Chapter 5 · Virgo & Laniakea`,narration:`At 54 to 220 million light-years, thousands of galaxies trace the cosmic filaments toward the Great Attractor.`,durationSec:8,extragalacticId:`virgo_cluster`}]},{id:`planetary_interiors`,title:`Inside the Worlds — Planetary Cutaways`,subtitle:`Slice open Earth, the Moon, Mars, Jupiter, and the Sun to inspect their glowing internal layers.`,icon:`🌋`,steps:[{title:`Earth · Iron Dynamo & Silicate Mantle`,narration:`Beneath a paper-thin crust, Earth hides a churning silicate mantle and a liquid iron outer core generating our magnetic shield.`,durationSec:9,targetBody:`Earth`,simSpeed:120,visuals:{cutaway:!0,interiorLabels:!0,surfaceLabels:!0,earthClouds:!1}},{title:`Moon · Ancient Frozen Core`,narration:`Inside the Moon lies a thick anorthosite crust, a cooled rocky mantle, and a tiny iron-rich core just 350 kilometers wide.`,durationSec:8,targetBody:`Moon`,simSpeed:120,visuals:{cutaway:!0,interiorLabels:!0,surfaceLabels:!0}},{title:`Mars · Liquid Iron-Sulfur Heart`,narration:`NASA InSight seismic data revealed that Mars harbors a surprisingly large liquid iron-alloy core beneath a stagnant mantle.`,durationSec:9,targetBody:`Mars`,simSpeed:120,visuals:{cutaway:!0,interiorLabels:!0,surfaceLabels:!0}},{title:`Jupiter · Liquid Metallic Hydrogen`,narration:`Deep inside Jupiter, crushing pressures squeeze hydrogen into a glowing electrical conductor surrounding a fuzzy heavy-element core.`,durationSec:9,targetBody:`Jupiter`,simSpeed:300,visuals:{cutaway:!0,interiorLabels:!0,surfaceLabels:!0}},{title:`The Sun · 15-Million-Kelvin Fusion Core`,narration:`At the center of our star, hydrogen fuses into helium at 15 million Kelvin — photons take over 100,000 years to fight their way out.`,durationSec:9,targetBody:`Sun`,simSpeed:1e3,visuals:{cutaway:!0,interiorLabels:!0,surfaceLabels:!0}}]},{id:`pale_blue_dot`,title:`Pale Blue Dot (14 Feb 1990)`,subtitle:`Carl Sagan's iconic Valentine's Day 1990 portrait from 6 billion km away.`,icon:`🔵`,steps:[{title:`14 February 1990 · Voyager 1 Turns Back`,narration:`On Valentine's Day 1990, Voyager 1 turned its camera one final time toward the inner Solar System.`,durationSec:7,targetBody:`Earth`,jumpToDate:`1990-02-14T04:48:00Z`,simSpeed:1,visuals:{missions:[`voyager1`]}},{title:`Out Beyond Neptune`,narration:`From 40 astronomical units out, all of human history fits on a single mote of dust suspended in a sunbeam.`,durationSec:8,targetBody:`Neptune`,simSpeed:100},{title:`Return to the Sun`,narration:`A reminder of our responsibility to cherish and preserve the only home we have ever known.`,durationSec:7,targetBody:`Sun`,simSpeed:1e3}]},{id:`voyager_grand_tour`,title:`The Voyager Grand Tour`,subtitle:`Relive the once-in-176-years alignment of Jupiter, Saturn, Uranus, and Neptune.`,icon:`🛰️`,steps:[{title:`1979 · Jupiter Encounter`,narration:`Voyager 1 & 2 revealed active sulfur volcanoes on Io and cracked ice shells across Europa.`,durationSec:7,targetBody:`Jupiter`,jumpToDate:`1979-03-05T12:00:00Z`,simSpeed:500,visuals:{missions:[`voyager1`,`voyager2`]}},{title:`1980 · Saturn & Titan`,narration:`Intricate ring spokes, shepherd moons, and Titan's thick golden nitrogen haze came into sharp view.`,durationSec:7,targetBody:`Saturn`,jumpToDate:`1980-11-12T23:46:00Z`,simSpeed:500},{title:`1986 · Tilted Ice Giant Uranus`,narration:`Voyager 2 remains the only spacecraft ever to visit Uranus, rolling sideways at 98 degrees.`,durationSec:7,targetBody:`Uranus`,jumpToDate:`1986-01-24T17:59:00Z`,simSpeed:500},{title:`1989 · Neptune & Triton`,narration:`Supersonic 2,100 km/h winds and nitrogen geysers on captured Kuiper Belt moon Triton.`,durationSec:7,targetBody:`Neptune`,jumpToDate:`1989-08-25T03:56:00Z`,simSpeed:500}]},{id:`worldviews`,title:`Changing Worldviews`,subtitle:`Copernicus vs. Ptolemy vs. Tycho Brahe — watch Mars trace retrograde loops live.`,icon:`🧭`,steps:[{title:`Copernicus · Heliocentric System`,narration:`With the Sun at the center, every planetary orbit resolves into a clean Keplerian ellipse.`,durationSec:8,targetBody:`Sun`,coordinateSystem:`Heliocentric`,simSpeed:1e6,visuals:{showPlanetOrbits:!0,showPlanetColors:!0}},{title:`Ptolemy · Geocentric Epicycles`,narration:`Locking the reference frame to Earth turns the outer planets into sweeping retrograde loops across the sky.`,durationSec:9,targetBody:`Earth`,coordinateSystem:`Geocentric`,simSpeed:1e6},{title:`Tycho Brahe · Geo-Heliocentric Hybrid`,narration:`In Tycho's 1588 model, the Sun orbits Earth while all other planets orbit the moving Sun.`,durationSec:8,targetBody:`Mars`,coordinateSystem:`Tychonic`,simSpeed:1e6},{title:`Back to Heliocentric Frame`,narration:`Same physical universe — completely transformed geometry depending on your observer frame.`,durationSec:6,targetBody:`Earth`,coordinateSystem:`Heliocentric`,simSpeed:1}]},{id:`apollo_to_artemis`,title:`Back to the Moon — Apollo to Artemis`,subtitle:`Fly over Tranquility Base, Tycho's central peak, and the sunlit Artemis South Pole.`,icon:`🌕`,steps:[{title:`Mare Tranquillitatis · Apollo 11`,narration:`0.67° N, 23.47° E — Where Eagle touched down on July 20, 1969, opening humanity's first footsteps beyond Earth.`,durationSec:8,targetBody:`Moon`,surfaceLatLon:{lat:.674,lon:23.473,altMult:1.5},simSpeed:1,highlights:[{kind:`surface`,target:`Moon`,lat:.674,lon:23.473,style:`beacon`,label:`Tranquility Base`,sublabel:`Apollo 11 · 20 Jul 1969`,color:`#ffd166`}]},{title:`Tycho Crater · 85 km Impact`,narration:`Only 108 million years old, Tycho's bright ejecta rays stretch more than 1,500 kilometers across the highlands.`,durationSec:8,targetBody:`Moon`,surfaceLatLon:{lat:-43.31,lon:-11.36,altMult:1.45},highlights:[{kind:`surface`,target:`Moon`,lat:-43.31,lon:-11.36,style:`beacon`,label:`Tycho Crater`,sublabel:`85 km diameter · 4.8 km deep`,color:`#00e5ff`}]},{title:`South Pole · Shackleton & Artemis`,narration:`Near the Lunar South Pole, crater rims catch near-eternal sunlight right next to permanently shadowed water ice.`,durationSec:8,targetBody:`Moon`,surfaceLatLon:{lat:-89.6,lon:129.8,altMult:1.55},lighting:{headlamp:.45},highlights:[{kind:`surface`,target:`Moon`,lat:-89.6,lon:129.8,style:`beacon`,label:`Shackleton Crater`,sublabel:`Artemis South Pole Target`,color:`#7df9ff`}]}]},{id:`eclipses_2026_2027`,title:`Century Eclipses 2026 & 2027`,subtitle:`Watch the Moon's shadow race across Europe, Spain, and Egypt in real 3D.`,icon:`🌑`,steps:[{title:`12 August 2026 · Total Solar Eclipse (Europe)`,narration:`The Moon's umbra sweeps from the Arctic across Iceland and Northern Spain — Europe's first totality since 1999.`,durationSec:9,targetBody:`Earth`,jumpToDate:`2026-08-12T17:47:00Z`,eclipseShadowMode:`highlight`,simSpeed:300},{title:`2 August 2027 · Great Luxor Eclipse (6m 23s)`,narration:`One of the longest total solar eclipses of the 21st century crosses Gibraltar, North Africa, and Luxor, Egypt.`,durationSec:9,targetBody:`Earth`,jumpToDate:`2027-08-02T10:07:00Z`,eclipseShadowMode:`highlight`,simSpeed:300}]},{id:`ocean_worlds_exoplanets`,title:`Ocean Worlds & Alien Suns`,subtitle:`Follow liquid water from Earth to Europa, Enceladus, Proxima b, and TRAPPIST-1.`,icon:`🌊`,steps:[{title:`Earth · Surface Ocean Biosphere`,narration:`Liquid water covers 71% of our world — powered by sunlight and a protective magnetic shield.`,durationSec:7,targetBody:`Earth`,simSpeed:100},{title:`Europa · Subsurface Global Ocean`,narration:`Beneath Jupiter's moon Europa lies a salty ocean holding twice the liquid water of all Earth's seas combined.`,durationSec:7,targetBody:`Europa`,simSpeed:100},{title:`Enceladus · Cryovolcanic Plumes`,narration:`Saturn's tiny icy moon vents hydrothermal water plumes directly from a warm seafloor into space.`,durationSec:7,targetBody:`Enceladus`,simSpeed:100},{title:`TRAPPIST-1 · Seven Earth-Sized Worlds`,narration:`40 light-years away, seven temperate rocky planets orbit an ultra-cool red dwarf star in resonant harmony.`,durationSec:9,exoplanetHost:`TRAPPIST-1`,showExoplanets:!0,simSpeed:5e4}]}];function e3(e){if(!e||typeof e!=`object`||Array.isArray(e))return null;let t=e,n=typeof t.title==`string`?t.title.trim().slice(0,120):``;if(!n||!Array.isArray(t.steps)||t.steps.length===0||t.steps.length>30)return null;let r=[];for(let e of t.steps){if(!e||typeof e!=`object`||Array.isArray(e))continue;let t=e,n=typeof t.title==`string`?t.title.trim().slice(0,120):`Chapter ${r.length+1}`,i=typeof t.narration==`string`?t.narration.trim().slice(0,800):``,a=typeof t.durationSec==`number`&&Number.isFinite(t.durationSec)?Math.max(2,Math.min(120,t.durationSec)):8,o={...t,title:n,narration:i,durationSec:a};r.push(o)}return r.length===0?null:{id:typeof t.id==`string`&&t.id.trim().length>0?t.id.trim().slice(0,64):`custom_${Date.now().toString(36)}`,title:n,subtitle:typeof t.subtitle==`string`?t.subtitle.trim().slice(0,220):`Custom Planetarium Tour`,icon:typeof t.icon==`string`&&t.icon.trim().length>0?t.icon.trim().slice(0,6):`✨`,author:typeof t.author==`string`?t.author.trim().slice(0,80):void 0,voiceByDefault:typeof t.voiceByDefault==`boolean`?t.voiceByDefault:void 0,cinemaMode:typeof t.cinemaMode==`boolean`?t.cinemaMode:void 0,restoreOnEnd:typeof t.restoreOnEnd!=`boolean`||t.restoreOnEnd,steps:r}}var t3=`https://whiterabbit-share-links.live-clouds-mirror.workers.dev`,n3=`https://tiles.whiterabbit.vision/tours`,r3=[`earth`,`moon`,`mars`,`mercury`,`venus`,`ceres`],i3=null;function a3(e){let t=E4.find(t=>t.id===e);return!t||!i3?!1:(i3.start(t),!0)}async function o3(e){if(!i3)return!1;let t=e.trim();if(!t)return!1;let n=E4.find(e=>e.id.toLowerCase()===t.toLowerCase());if(n)return i3.start(n),!0;let r=t.toLowerCase();if(!/^[a-z0-9]{6,16}$/.test(r))return!1;let i=[`${n3}/${r}.json`,`${t3}/tour/${r}`];for(let e of i)try{let t=await fetch(e,{cache:`default`});if(!t.ok)continue;let n=e3(await t.json());if(n)return i3.start(n),!0}catch{}return Q(`Tour not found: ${t}`),!1}function s3(){return i3?.getState()??{active:!1,tourId:null,title:null,stepIndex:0,totalSteps:0,paused:!1}}function c3(){i3?.stop()}function l3(e,t){if(e===void 0)return null;if(e===!1)return{action:`clear`,bodies:[]};if(e===!0)return t?{action:`set`,bodies:[t]}:{action:`clear`,bodies:[]};if(typeof e==`string`)return{action:`set`,bodies:[e]};if(Array.isArray(e)){let t=e.filter(e=>typeof e==`string`&&e.trim().length>0);return t.length>0?{action:`set`,bodies:t}:{action:`clear`,bodies:[]}}return null}var u3={finder:`finder-window`,explorer:`finder-window`,visual:`visual-tools`,visuals:`visual-tools`,time:`time-window`,info:`object-info-window`,"object-info":`object-info-window`,nav:`navigation-window`,navigation:`navigation-window`,music:`music-window`,credits:`credits-window`,atlas:`earth-atlas-window`,"earth-atlas":`earth-atlas-window`};function d3(e){return u3[e.trim().toLowerCase()]??e.trim()}var f3=class{deps;highlights;activeTour=null;preSnapshot=null;stepIdx=0;paused=!1;voiceEnabled=!1;stepTimer=null;barEl;titleEl;textEl;counterEl;pauseBtn;voiceBtn;constructor(e){if(this.deps=e,i3=this,this.highlights=new l4(e.planets,e.sun),this.barEl=document.createElement(`div`),this.barEl.className=`tour-player-bar`,this.barEl.innerHTML=`
      <div class="tour-player-top">
        <div class="tour-player-title"></div>
        <div class="tour-player-controls">
          <span class="tour-player-counter"></span>
          <button type="button" class="tour-btn" data-act="prev" title="Previous Chapter">⏮</button>
          <button type="button" class="tour-btn" data-act="pause" title="Pause / Resume">⏸</button>
          <button type="button" class="tour-btn" data-act="next" title="Next Chapter">⏭</button>
          <button type="button" class="tour-btn" data-act="voice" title="Toggle Voice Narration">🔊</button>
          <button type="button" class="tour-btn" data-act="share" title="Copy Shareable Tour Link">🔗</button>
          <button type="button" class="tour-btn tour-btn-close" data-act="stop" title="Exit Tour">×</button>
        </div>
      </div>
      <div class="tour-player-narration"></div>
    `,document.body.appendChild(this.barEl),this.titleEl=this.barEl.querySelector(`.tour-player-title`),this.textEl=this.barEl.querySelector(`.tour-player-narration`),this.counterEl=this.barEl.querySelector(`.tour-player-counter`),this.pauseBtn=this.barEl.querySelector(`[data-act="pause"]`),this.voiceBtn=this.barEl.querySelector(`[data-act="voice"]`),this.barEl.querySelector(`[data-act="prev"]`)?.addEventListener(`click`,()=>this.goToStep(this.stepIdx-1)),this.barEl.querySelector(`[data-act="next"]`)?.addEventListener(`click`,()=>this.goToStep(this.stepIdx+1)),this.pauseBtn.addEventListener(`click`,()=>this.togglePause()),this.voiceBtn.addEventListener(`click`,()=>{if(this.voiceEnabled=!this.voiceEnabled,this.voiceBtn.classList.toggle(`active`,this.voiceEnabled),!this.voiceEnabled)window.speechSynthesis?.cancel();else if(this.activeTour){let e=this.activeTour.steps[this.stepIdx];this.speak(e?.narration??``,!!e?.waitForSpeech)}}),this.barEl.querySelector(`[data-act="share"]`)?.addEventListener(`click`,()=>{this.shareCurrentTour()}),this.barEl.querySelector(`[data-act="stop"]`)?.addEventListener(`click`,()=>this.stop()),typeof window<`u`){let e=()=>{if(window.location.hash.startsWith(`#tour=`)){let e=window.location.hash.slice(6).split(`&`)[0].trim();e&&o3(e)}};window.location.hash.startsWith(`#tour=`)&&window.setTimeout(e,900),window.addEventListener(`hashchange`,e)}}update(e,t){this.highlights.update(e,t)}setHighlights(e,t){this.highlights.setHighlights(e,t)}getActiveTour(){return this.activeTour}getState(){return{active:this.activeTour!==null,tourId:this.activeTour?.id??null,title:this.activeTour?.title??null,stepIndex:this.stepIdx,totalSteps:this.activeTour?.steps.length??0,paused:this.paused}}captureSnapshot(){return{dateMs:U.date.getTime(),simulationSpeed:U.simulationSpeed,stop:U.stop,planetScale:U.planetScale,sunScale:U.sunScale,scalePreset:pt(),coordinateSystem:U.coordinateSystem,referencePlane:U.referencePlane,eclipseShadowMode:U.eclipseShadowMode,showOrbits:U.showOrbits,showPlanetOrbits:U.showPlanetOrbits,showDwarfPlanetOrbits:U.showDwarfPlanetOrbits,showMoonOrbits:U.showMoonOrbits,showPlanetColors:U.showPlanetColors,showAxes:U.showAxes,showHabitableZone:U.showHabitableZone,showMagneticFields:U.showMagneticFields,showSunMagneticField:U.showSunMagneticField,showSmallBodies:U.showSmallBodies,showDwarfPlanets:U.showDwarfPlanets,showMilkyWay:U.showMilkyWay,showDeepSky:U.showDeepSky,showZodiacs:U.showZodiacs,showConstellations:U.showConstellations,showAsterisms:U.showAsterisms,showZodiacSigns:U.showZodiacSigns,showExoplanets:U.showExoplanets,showExtragalactic:U.showExtragalactic,showExtragalacticLabels:U.showExtragalacticLabels,magnitudeLimit:U.magnitudeLimit,showNomenclature:U.showNomenclature,earthClouds:U.earthClouds,earthCloudShadows:U.earthCloudShadows,earthNightLights:U.earthNightLights,earthAtmosphere:U.earthAtmosphere,earthBorders:U.earthBorders,earthSubNations:U.earthSubNations,earthDistricts:U.earthDistricts,earthCapitalFlags:U.earthCapitalFlags,showEarthConstellations:U.showEarthConstellations,showSpacecraftTrails:U.showSpacecraftTrails,showMissions:{...U.showMissions},cutawayBodies:bn(),interiorLabelBodies:xn(),surfaceLabelBodies:on(),spacecraftBodies:g0(),stationaryLock:C5(),cinemaMode:document.body.classList.contains(`cinema-mode`),gamma:U.gamma,ambientIntensity:this.deps.ambientLight?.intensity??.15,headlampIntensity:rc().intensity,headlampColorHex:`#${rc().color.getHexString()}`,flightHudVisible:uy(),openWindowIds:Array.from(y2.windows.entries()).filter(([,e])=>e.element.style.display!==`none`).map(([e])=>e),earthAtlas:{...w2}}}restoreSnapshot(){let e=this.preSnapshot;if(this.preSnapshot=null,!e)return;let{planets:t,sun:n,universeGroup:r,orbitGroup:i,relativeOrbitGroup:a}=this.deps;U.date.setTime(e.dateMs),U.simulationSpeed=e.simulationSpeed,U.stop=e.stop,U.planetScale=e.planetScale,U.sunScale=e.sunScale,U.coordinateSystem=e.coordinateSystem,U.referencePlane=e.referencePlane,U.eclipseShadowMode=e.eclipseShadowMode,U.showOrbits=e.showOrbits,U.showPlanetOrbits=e.showPlanetOrbits,U.showDwarfPlanetOrbits=e.showDwarfPlanetOrbits,U.showMoonOrbits=e.showMoonOrbits,U.showPlanetColors=e.showPlanetColors,U.showAxes=e.showAxes,U.showHabitableZone=e.showHabitableZone,U.showMagneticFields=e.showMagneticFields,U.showSunMagneticField=e.showSunMagneticField,U.showSmallBodies=e.showSmallBodies,U.showDwarfPlanets=e.showDwarfPlanets,U.showMilkyWay=e.showMilkyWay,U.showDeepSky=e.showDeepSky,U.showZodiacs=e.showZodiacs,U.showConstellations=e.showConstellations,U.showAsterisms=e.showAsterisms,U.showZodiacSigns=e.showZodiacSigns,U.showExoplanets=e.showExoplanets,U.showExtragalactic=e.showExtragalactic,U.showExtragalacticLabels=e.showExtragalacticLabels,U.magnitudeLimit=e.magnitudeLimit,U.showNomenclature=e.showNomenclature,U.earthClouds=e.earthClouds,U.earthCloudShadows=e.earthCloudShadows,U.earthNightLights=e.earthNightLights,U.earthAtmosphere=e.earthAtmosphere,U.earthBorders=e.earthBorders,U.earthSubNations=e.earthSubNations,U.earthDistricts=e.earthDistricts,U.earthCapitalFlags=e.earthCapitalFlags,U.showEarthConstellations=e.showEarthConstellations,U.showSpacecraftTrails=e.showSpacecraftTrails;for(let t of Object.keys(U.showMissions))U.showMissions[t]=!!e.showMissions[t];Sn();for(let t of e.cutawayBodies)_n(t,!0);for(let t of e.interiorLabelBodies)yn(t,!0);an();for(let t of e.surfaceLabelBodies)rn(t,!0);let o=new Set(e.spacecraftBodies.map(e=>e.toLowerCase()));for(let e of r3)h0(e,o.has(e));w5(e.stationaryLock,!0),document.body.classList.contains(`cinema-mode`)!==e.cinemaMode&&cy(),this.clearTourUiClasses(),dy(e.flightHudVisible);let s=new Set(e.openWindowIds);for(let e of y2.windows.keys())s.has(e)?y2.showWindow(e):y2.hideWindow(e);U.gamma=e.gamma,this.deps.ambientLight&&(this.deps.ambientLight.intensity=e.ambientIntensity),nc(e.headlampIntensity,e.headlampColorHex),E2(e.earthAtlas),vy(r,t,n),h2(i,a,t,n),this.deps.onSceneSync?.(),rv(t),window.dispatchEvent(new CustomEvent(`whiterabbit:display-sync`))}start(e){this.stop(!0),this.preSnapshot=e.restoreOnEnd===!1?null:this.captureSnapshot(),this.activeTour=e,this.paused=!1,this.pauseBtn.textContent=`⏸`,typeof e.voiceByDefault==`boolean`&&(this.voiceEnabled=e.voiceByDefault,this.voiceBtn.classList.toggle(`active`,this.voiceEnabled)),e.cinemaMode&&!document.body.classList.contains(`cinema-mode`)&&cy(),this.barEl.classList.add(`visible`),window.dispatchEvent(new CustomEvent(`whiterabbit:tour-started`,{detail:{id:e.id}})),this.goToStep(0)}stop(e=!1){this.stepTimer!==null&&(window.clearTimeout(this.stepTimer),this.stepTimer=null),window.speechSynthesis?.cancel(),this.highlights.clear();let t=this.activeTour!==null,n=this.activeTour?.restoreOnEnd!==!1;this.activeTour=null,this.barEl.classList.remove(`visible`),t&&n?this.restoreSnapshot():(this.clearTourUiClasses(),nc(0),this.preSnapshot=null),t&&!e&&(window.dispatchEvent(new CustomEvent(`whiterabbit:tour-ended`)),Q(`Tour ended`))}togglePause(){this.activeTour&&(this.paused=!this.paused,this.pauseBtn.textContent=this.paused?`▶`:`⏸`,this.paused?(this.stepTimer!==null&&(window.clearTimeout(this.stepTimer),this.stepTimer=null),window.speechSynthesis?.pause()):(window.speechSynthesis?.resume(),this.scheduleNext(4500)))}async shareCurrentTour(){let e=this.activeTour;if(!e)return null;let t=window.location.href.split(`#`)[0];if(E4.some(t=>t.id===e.id)){let n=`${t}#tour=${e.id}`;try{window.history.replaceState(null,``,`#tour=${e.id}`)}catch{}return navigator.clipboard?.writeText&&await navigator.clipboard.writeText(n).catch(()=>{}),Q(`Tour Link copied! (#tour=${e.id})`),n}try{let n=await fetch(`${t3}/tour`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify(e)});if(!n.ok)throw Error(`HTTP ${n.status}`);let r=await n.json();if(!r.id)throw Error(`Missing tour id`);let i=`#tour=${r.id}`,a=`${t}${i}`;try{window.history.replaceState(null,``,i)}catch{}return navigator.clipboard?.writeText&&await navigator.clipboard.writeText(a).catch(()=>{}),Q(`Shareable Tour Link copied! (${i})`),a}catch{return Q(`Could not publish tour link (offline?)`),null}}advanceStep(){this.activeTour&&!this.paused&&(this.stepIdx+1<this.activeTour.steps.length?this.goToStep(this.stepIdx+1):this.stop())}scheduleNext(e){this.stepTimer!==null&&window.clearTimeout(this.stepTimer),this.stepTimer=window.setTimeout(()=>this.advanceStep(),e)}speak(e,t){if(!this.voiceEnabled||!(`speechSynthesis`in window)||!e)return!1;try{window.speechSynthesis.cancel();let n=new SpeechSynthesisUtterance(b_(e));return n.lang=p_(),n.rate=.98,t&&(n.onend=()=>{this.activeTour&&!this.paused&&this.scheduleNext(1400)}),window.speechSynthesis.speak(n),!0}catch{return!1}}goToStep(e){if(!this.activeTour)return;let t=Math.max(0,Math.min(this.activeTour.steps.length-1,e));this.stepIdx=t;let n=this.activeTour.steps[t];this.titleEl.textContent=`${this.activeTour.icon} ${n.title}`,this.textEl.textContent=n.narration,this.counterEl.textContent=`${t+1} / ${this.activeTour.steps.length}`;let r=this.speak(n.narration,!!n.waitForSpeech);if(this.applyStep(n),!this.paused){let e=r&&n.waitForSpeech?Math.max(n.durationSec,28)*1e3:n.durationSec*1e3;this.scheduleNext(e)}}applyVisuals(e){let t=e.visuals,n=!1,r=!1,i=e.targetBody;if(e.showExoplanets!==void 0&&(U.showExoplanets=e.showExoplanets,n=!0),e.showSmallBodies!==void 0&&(U.showSmallBodies=e.showSmallBodies,n=!0),!t)return n;(t.scalePreset===`Realistic`||t.scalePreset===`Artistic`)&&(mt(t.scalePreset),n=!0),typeof t.planetScale==`number`&&Number.isFinite(t.planetScale)&&(U.planetScale=Math.max(.001,Math.min(10,t.planetScale)),n=!0),typeof t.sunScale==`number`&&Number.isFinite(t.sunScale)&&(U.sunScale=Math.max(.01,Math.min(10,t.sunScale)),n=!0),(t.referencePlane===`Ecliptic`||t.referencePlane===`Equatorial`)&&(U.referencePlane=t.referencePlane,n=!0);let a=l3(t.cutaway,i);if(a){if(Sn(),a.action===`set`)for(let e of a.bodies)_n(e,!0);n=!0}let o=l3(t.interiorLabels,a?.bodies[0]??i);if(o){for(let e of xn())yn(e,!1);if(o.action===`set`)for(let e of o.bodies)yn(e,!0);n=!0}let s=l3(t.surfaceLabels,i);if(s){if(U.showNomenclature=!1,an(),s.action===`set`)for(let e of s.bodies)rn(e,!0);n=!0}typeof t.showOrbits==`boolean`&&(U.showOrbits=t.showOrbits,U.showPlanetOrbits=t.showOrbits,U.showMoonOrbits=t.showOrbits,n=!0),typeof t.showPlanetOrbits==`boolean`&&(U.showPlanetOrbits=t.showPlanetOrbits,n=!0),typeof t.showDwarfPlanetOrbits==`boolean`&&(U.showDwarfPlanetOrbits=t.showDwarfPlanetOrbits,n=!0),typeof t.showMoonOrbits==`boolean`&&(U.showMoonOrbits=t.showMoonOrbits,n=!0),typeof t.showPlanetColors==`boolean`&&(U.showPlanetColors=t.showPlanetColors,n=!0),typeof t.showAxes==`boolean`&&(U.showAxes=t.showAxes,n=!0),typeof t.showHabitableZone==`boolean`&&(U.showHabitableZone=t.showHabitableZone,n=!0),typeof t.showMagneticFields==`boolean`&&(U.showMagneticFields=t.showMagneticFields,n=!0),typeof t.showSunMagneticField==`boolean`&&(U.showSunMagneticField=t.showSunMagneticField,n=!0),typeof t.showSmallBodies==`boolean`&&(U.showSmallBodies=t.showSmallBodies,n=!0),typeof t.showDwarfPlanets==`boolean`&&(U.showDwarfPlanets=t.showDwarfPlanets,n=!0),typeof t.showMilkyWay==`boolean`&&(U.showMilkyWay=t.showMilkyWay,n=!0),typeof t.showDeepSky==`boolean`&&(U.showDeepSky=t.showDeepSky,n=!0),typeof t.showZodiacs==`boolean`&&(U.showZodiacs=t.showZodiacs,n=!0),typeof t.showConstellations==`boolean`&&(U.showConstellations=t.showConstellations,n=!0),typeof t.showAsterisms==`boolean`&&(U.showAsterisms=t.showAsterisms,n=!0),typeof t.showZodiacSigns==`boolean`&&(U.showZodiacSigns=t.showZodiacSigns,n=!0),typeof t.showExoplanets==`boolean`&&(U.showExoplanets=t.showExoplanets,n=!0),typeof t.showExtragalactic==`boolean`&&(U.showExtragalactic=t.showExtragalactic,n=!0),typeof t.showExtragalacticLabels==`boolean`&&(U.showExtragalacticLabels=t.showExtragalacticLabels,n=!0),typeof t.magnitudeLimit==`number`&&Number.isFinite(t.magnitudeLimit)&&(U.magnitudeLimit=Math.max(3,Math.min(14,t.magnitudeLimit)),n=!0),typeof t.earthClouds==`boolean`&&(U.earthClouds=t.earthClouds,r=!0),typeof t.earthCloudShadows==`boolean`&&(U.earthCloudShadows=t.earthCloudShadows,r=!0),typeof t.earthNightLights==`boolean`&&(U.earthNightLights=t.earthNightLights,r=!0),typeof t.earthAtmosphere==`boolean`&&(U.earthAtmosphere=t.earthAtmosphere,r=!0),typeof t.earthBorders==`boolean`&&(U.earthBorders=t.earthBorders,r=!0),typeof t.earthSubNations==`boolean`&&(U.earthSubNations=t.earthSubNations,r=!0),typeof t.earthDistricts==`boolean`&&(U.earthDistricts=t.earthDistricts,r=!0),typeof t.earthCapitalFlags==`boolean`&&(U.earthCapitalFlags=t.earthCapitalFlags,r=!0),typeof t.showEarthConstellations==`boolean`&&(U.showEarthConstellations=t.showEarthConstellations,n=!0);let c=l3(t.satellites,i);if(c){let e=new Set(c.bodies.map(e=>e.toLowerCase()));for(let t of r3)h0(t,c.action===`set`&&e.has(t));n=!0}if(typeof t.showSpacecraftTrails==`boolean`&&(U.showSpacecraftTrails=t.showSpacecraftTrails,n=!0),Array.isArray(t.missions)){let e=new Set(t.missions.map(e=>e.toLowerCase()));for(let t of Object.keys(U.showMissions))U.showMissions[t]=e.has(t.toLowerCase());n=!0}return t.earthAtlas&&typeof t.earthAtlas==`object`&&E2(t.earthAtlas),r&&(rv(this.deps.planets),n=!0),n}computeScreenFraction(e){if(!(typeof e.distanceMult!=`number`||!Number.isFinite(e.distanceMult)||e.distanceMult<=0))return Math.max(.06,Math.min(.84,.38*3/e.distanceMult))}computeCutawayViewDir(e,t){if(!t.visuals?.cutaway)return;let n=new T(1,.62,1).normalize(),r=new h;return e.getWorldQuaternion(r),n.applyQuaternion(r).normalize()}clearTourUiClasses(){document.body.classList.remove(`tour-hide-dock`,`tour-hide-orrery`,`tour-hide-top`,`tour-hide-hud`)}applyUiControl(e){let t=e.ui,n=typeof t?.hideAll==`boolean`?t.hideAll:typeof e.cinemaMode==`boolean`?e.cinemaMode:void 0;if(n!==void 0&&document.body.classList.contains(`cinema-mode`)!==n&&cy(),!t)return;typeof t.hideDock==`boolean`&&document.body.classList.toggle(`tour-hide-dock`,t.hideDock),typeof t.hideOrrery==`boolean`&&document.body.classList.toggle(`tour-hide-orrery`,t.hideOrrery),typeof t.hideTopControls==`boolean`&&document.body.classList.toggle(`tour-hide-top`,t.hideTopControls),typeof t.hideFlightHud==`boolean`&&(document.body.classList.toggle(`tour-hide-hud`,t.hideFlightHud),t.hideFlightHud&&dy(!1));let r=new Set((t.showWindows??[]).map(d3)),i=new Set((t.hideWindows??[]).map(d3));if(t.closeOtherWindows)for(let e of y2.windows.keys())r.has(e)||y2.hideWindow(e);for(let e of i)y2.hideWindow(e);for(let e of r)y2.showWindow(e)}applyLighting(e){let t=e.lighting,n=!1;return t?(typeof t.ambientIntensity==`number`&&Number.isFinite(t.ambientIntensity)&&this.deps.ambientLight&&(this.deps.ambientLight.intensity=Math.max(0,Math.min(8,t.ambientIntensity)),n=!0),typeof t.gamma==`number`&&Number.isFinite(t.gamma)&&(U.gamma=Math.max(.2,Math.min(3.5,t.gamma)),n=!0),t.headlamp!==void 0&&(typeof t.headlamp==`boolean`?nc(t.headlamp?.75:0):typeof t.headlamp==`number`?nc(t.headlamp):typeof t.headlamp==`object`&&t.headlamp!==null&&nc(t.headlamp.intensity??.75,t.headlamp.color)),n):(rc().intensity>0&&nc(0),!1)}async applyStep(e){let{camera:t,controls:n,planets:r,sun:i,universeGroup:a,orbitGroup:o,relativeOrbitGroup:s}=this.deps;if(e.jumpToDate){let t=new Date(e.jumpToDate);Number.isNaN(t.getTime())||U.date.setTime(t.getTime())}e.simSpeed!==void 0&&(U.simulationSpeed=e.simSpeed),typeof e.paused==`boolean`&&(U.stop=e.paused),e.eclipseShadowMode!==void 0&&(U.eclipseShadowMode=e.eclipseShadowMode),e.coordinateSystem&&(U.coordinateSystem=e.coordinateSystem,vy(a,r,i),h2(o,s,r,i)),this.applyUiControl(e);let c=this.applyLighting(e);if((this.applyVisuals(e)||c)&&(this.deps.onSceneSync?.(),window.dispatchEvent(new CustomEvent(`whiterabbit:display-sync`))),this.highlights.setHighlights(e.highlights,e.targetBody??e.targetSpacecraft),Ev(`orbit`),e.targetMission){let t=window.SimulationControl,n=Object.keys(U.showMissions).find(t=>t.toLowerCase()===e.targetMission.toLowerCase());if(n&&(U.showMissions[n]=!0,this.deps.onSceneSync?.(),window.dispatchEvent(new CustomEvent(`whiterabbit:display-sync`)),t?.jumpToMissionLocation)){t.jumpToMissionLocation(n,e.jumpToDate??U.date,!!e.paused,!0);return}}if(e.targetSpacecraft){let r=e.targetSpacecraft.trim().toLowerCase(),i=s0(),a=i.find(e=>e.id.toLowerCase()===r||e.name.toLowerCase()===r)??i.find(e=>e.name.toLowerCase().includes(r));if(a){h0(a.parentBody,!0),l0(a,t,n);return}}if(e.extragalacticId)t7(n,!0),tl(e.extragalacticId,n);else{if(e.exoplanetHost){let r=(await x4()).find(t=>t.host.toLowerCase()===e.exoplanetHost.toLowerCase());if(r){S4(r,t,n);return}}if(e.targetBody){let a=e.targetBody.toLowerCase(),o=this.computeScreenFraction(e);if(a===`sun`){let r=this.computeCutawayViewDir(i,e);S5({mesh:i,data:{name:`Sun`,radius:4.65},type:`sun`},t,n,o,r),typeof e.stationaryLock==`boolean`&&w5(e.stationaryLock,!0);return}for(let i of r){if(i.data.name.toLowerCase()===a){if(e.enterSurfaceMode)ey({mesh:i.mesh,data:i.data,type:`planet`});else{let r=this.computeCutawayViewDir(i.mesh,e);if(S5({mesh:i.mesh,data:i.data,type:`planet`},t,n,o,r),e.surfaceLatLon){let{lat:r,lon:a,altMult:o}=e.surfaceLatLon;window.setTimeout(()=>{un(i.mesh,i.data.radius||1,r,a,e.title,t,n,o??1.5),typeof e.stationaryLock==`boolean`&&w5(e.stationaryLock,!0)},80)}else typeof e.stationaryLock==`boolean`&&w5(e.stationaryLock,!0)}return}for(let r of i.moons??[])if(r.data.name.toLowerCase()===a){if(e.enterSurfaceMode)ey({mesh:r.mesh,data:r.data,type:`moon`});else{let i=this.computeCutawayViewDir(r.mesh,e);if(S5({mesh:r.mesh,data:r.data,type:`moon`},t,n,o,i),e.surfaceLatLon){let{lat:i,lon:a,altMult:o}=e.surfaceLatLon;window.setTimeout(()=>{un(r.mesh,r.data.radius||.27,i,a,e.title,t,n,o??1.5),typeof e.stationaryLock==`boolean`&&w5(e.stationaryLock,!0)},80)}else typeof e.stationaryLock==`boolean`&&w5(e.stationaryLock,!0)}return}}}}}},p3=`whiterabbit:measure-state-changed`,m3={sun:695700,mercury:2439.7,venus:6051.8,earth:6371,moon:1737.4,mars:3389.5,phobos:11.27,deimos:6.2,jupiter:69911,io:1821.6,europa:1560.8,ganymede:2634.1,callisto:2410.3,saturn:58232,mimas:198.2,enceladus:252.1,tethys:531.1,dione:561.4,rhea:763.8,titan:2574.7,iapetus:734.5,uranus:25362,miranda:235.8,ariel:578.9,umbriel:584.7,titania:788.4,oberon:761.4,neptune:24622,triton:1353.4,ceres:469.7,vesta:262.7,pluto:1188.3,charon:606,haumea:780,makemake:715,eris:1163},h3=[.01,.02,.05,.1,.2,.5,1,2,5,10,20,50,100,200,500,1e3,2e3,5e3,1e4,2e4,5e4,1e5,2e5,5e5];function g3(e,t=1){let n=e.trim().toLowerCase();return n in m3?m3[n]:Math.max(.5,t*6371)}function _3(e,t,n){let r=e.x-t.x,i=e.y-t.y,a=e.z-t.z,o=Math.sqrt(r*r+i*i+a*a);return 2*Math.asin(Math.min(1,o*.5))*n}function v3(e){return{latDeg:V.radToDeg(Math.asin(V.clamp(e.y,-1,1))),lonDeg:V.radToDeg(Math.atan2(-e.z,e.x))}}function y3(e,t){let n=v3(e),r=v3(t),i=V.degToRad(n.latDeg),a=V.degToRad(r.latDeg),o=V.degToRad(r.lonDeg-n.lonDeg),s=Math.sin(o)*Math.cos(a),c=Math.cos(i)*Math.sin(a)-Math.sin(i)*Math.cos(a)*Math.cos(o);return(V.radToDeg(Math.atan2(s,c))+360)%360}function b3(e,t){let n=e.length;if(n<3)return 0;let r=e[0],i=0;for(let t=1;t<n-1;t++){let n=e[t],a=e[t+1],o=n.y*a.z-n.z*a.y,s=n.z*a.x-n.x*a.z,c=n.x*a.y-n.y*a.x,l=r.x*o+r.y*s+r.z*c,u=1+r.dot(n)+n.dot(a)+a.dot(r);i+=2*Math.atan2(l,u)}let a=Math.abs(i);return(a>2*Math.PI?4*Math.PI-a:a)*t*t}function x3(e,t=74,n=176){if(!Number.isFinite(e)||e<=0)return{stepKm:100,barPx:100};let r=e*((t+n)*.5),i=h3[0],a=1/0;for(let o of h3){let s=o/e;if(s>=t&&s<=n){let e=Math.abs(o-r);e<a&&(a=e,i=o)}}a===1/0&&(i=h3.reduce((e,t)=>Math.abs(Math.log(t/r))<Math.abs(Math.log(e/r))?t:e));let o=V.clamp(i/e,52,196);return{stepKm:i,barPx:o}}function S3(e){let t=p_()===`de`?`de-DE`:`en-US`;return e<1?`${Math.round(e*1e3).toLocaleString(t)} m`:e<10?`${e.toLocaleString(t,{maximumFractionDigits:2})} km`:e<100?`${e.toLocaleString(t,{maximumFractionDigits:1})} km`:`${Math.round(e).toLocaleString(t)} km`}function C3(e){let t=p_()===`de`?`de-DE`:`en-US`;return e<.1?`${(e*100).toLocaleString(t,{maximumFractionDigits:1})} ha`:e<10?`${e.toLocaleString(t,{maximumFractionDigits:2})} km²`:e<1e3?`${e.toLocaleString(t,{maximumFractionDigits:1})} km²`:e>=1e6?`${(e/1e6).toLocaleString(t,{maximumFractionDigits:2})}M km²`:`${Math.round(e).toLocaleString(t)} km²`}function w3(e,t,n){let r=p_()===`de`;if(n===`area`&&t>0){if(t<1500)return`≈ ${(t/891.8).toFixed(1)}× Berlin`;if(t<85e3){let e=t/41285;return r?`≈ ${e.toFixed(1)}× Schweiz`:`≈ ${e.toFixed(1)}× Switzerland`}if(t<15e5){let e=t/357588;return r?`≈ ${e.toFixed(1)}× Deutschland`:`≈ ${e.toFixed(1)}× Germany`}let e=t/1018e4;return r?`≈ ${e.toFixed(1)}× Europa`:`≈ ${e.toFixed(1)}× Europe`}if(e>0){if(e<25){let t=e/4.2;return r?`≈ ${t.toFixed(1)}× Manhattan-Breite`:`≈ ${t.toFixed(1)}× Manhattan width`}if(e<1200){let t=e/504;return r?`≈ ${t.toFixed(1)}× Berlin–München`:`≈ ${t.toFixed(1)}× Berlin–Munich`}if(e<6e3)return`≈ ${(e/4e3).toFixed(1)}× Valles Marineris`;let t=e/12742;return r?`≈ ${t.toFixed(1)}× Erddurchmesser`:`≈ ${t.toFixed(1)}× Earth Ø`}return``}function T3(e){return[`N`,`NE`,`E`,`SE`,`S`,`SW`,`W`,`NW`][Math.round(e/45)%8]}function E3(e,t,n,r,i){let a=e.x-n.x,o=e.y-n.y,s=e.z-n.z,c=a*t.x+o*t.y+s*t.z,l=a*a+o*o+s*s-r*r,u=c*c-l;if(u<0)return null;let d=Math.sqrt(u),f=-c-d;return f<0&&(f=-c+d),f<0?null:(i&&i.copy(e).addScaledVector(t,f),f)}function e6(e,t,n,r,i=36){let a=V.clamp(e.dot(t),-1,1),o=Math.acos(a),s=Math.sin(o);for(let a=0;a<=i;a++){let c=a/i,l,u,d;if(s<1e-5)l=e.x+(t.x-e.x)*c,u=e.y+(t.y-e.y)*c,d=e.z+(t.z-e.z)*c;else{let n=Math.sin((1-c)*o)/s,r=Math.sin(c*o)/s;l=e.x*n+t.x*r,u=e.y*n+t.y*r,d=e.z*n+t.z*r}let f=Math.sqrt(l*l+u*u+d*d)||1;r.push(l/f*n,u/f*n,d/f*n)}}function t6(e,t,n,r,i,a){if(i<=0){a.push(e.x*r,e.y*r,e.z*r,t.x*r,t.y*r,t.z*r,n.x*r,n.y*r,n.z*r);return}let o=e.clone().add(t).normalize(),s=t.clone().add(n).normalize(),c=n.clone().add(e).normalize();t6(e,o,c,r,i-1,a),t6(o,t,s,r,i-1,a),t6(c,s,n,r,i-1,a),t6(o,s,c,r,i-1,a)}var n6=null;function r6(){return n6}function i6(){return n6?.isMeasureActive()??!1}function a6(e){return n6?.toggleMeasureMode(e)??!1}var o6=class{name=`planetaryMeasure`;domElement;camera=null;scaleBarEl=null;scaleLabelEl=null;scaleAltEl=null;scaleRuleEl=null;lastScaleVisible=!1;lastScaleStepKm=0;lastScaleBarPx=0;lastAltitudeKm=0;measureHudEl=null;measureReadoutEl=null;measureSubEl=null;labelsLayerEl=null;segmentLabelEls=[];measureActive=!1;subMode=`distance`;boundMesh=null;boundBodyName=null;boundBaseRadius=1;boundRealRadiusKm=6371;pointsLocalUnit=[];hoverLocalUnit=null;totalDistanceKm=0;areaKm2=0;overlayGroup;lineMat;previewLineMat;fillMat;pointsMat;mainLine;previewLine;fillMesh;pinsPoints;downX=0;downY=0;downOnCanvas=!1;tmpCamWorld=new T;tmpBodyWorld=new T;tmpWorldScale=new T;tmpWorldQuat=new h;tmpInvQuat=new h;tmpRayDir=new T;tmpHitWorld=new T;tmpLocalCamDir=new T;tmpProj=new T;tmpMid=new T;tmpRaycaster=new se;tmpNdc=new S;onPointerDownBound;onPointerMoveBound;onPointerUpBound;onContextMenuBound;onKeyDownBound;onFocusChangedBound;onPrefsChangedBound;constructor(e){this.domElement=e,n6=this;let t=`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 vUnitLocal;
      void main() {
        vUnitLocal = normalize(position);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <logdepthbuf_vertex>
      }
    `;this.lineMat=new R({uniforms:{uColor:{value:new L(5436159)},uOpacity:{value:.96},uCamDirLocal:{value:new T(0,0,1)},uHorizonCos:{value:0}},vertexShader:t,fragmentShader:`
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform vec3 uCamDirLocal;
        uniform float uHorizonCos;
        varying vec3 vUnitLocal;
        void main() {
          #include <logdepthbuf_fragment>
          float facing = dot(normalize(vUnitLocal), normalize(uCamDirLocal));
          float vis = smoothstep(uHorizonCos - 0.03, uHorizonCos + 0.02, facing);
          if (vis < 0.02) discard;
          gl_FragColor = vec4(uColor, uOpacity * vis);
        }
      `,transparent:!0,depthTest:!1,depthWrite:!1}),this.previewLineMat=this.lineMat.clone(),this.previewLineMat.uniforms.uColor.value=new L(0xffdf7a),this.previewLineMat.uniforms.uOpacity.value=.72,this.fillMat=new R({uniforms:{uColor:{value:new L(3598079)},uOpacity:{value:.24},uCamDirLocal:{value:new T(0,0,1)},uHorizonCos:{value:0}},vertexShader:t,fragmentShader:`
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform vec3 uCamDirLocal;
        uniform float uHorizonCos;
        varying vec3 vUnitLocal;
        void main() {
          #include <logdepthbuf_fragment>
          float facing = dot(normalize(vUnitLocal), normalize(uCamDirLocal));
          float vis = smoothstep(uHorizonCos - 0.02, uHorizonCos + 0.03, facing);
          if (vis < 0.02) discard;
          gl_FragColor = vec4(uColor, uOpacity * vis);
        }
      `,transparent:!0,depthTest:!1,depthWrite:!1,side:2}),this.pointsMat=new R({uniforms:{uCamDirLocal:{value:new T(0,0,1)},uHorizonCos:{value:0},uPixelRatio:{value:Math.min(window.devicePixelRatio||1,2)}},vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        uniform float uPixelRatio;
        varying vec3 vUnitLocal;
        void main() {
          vUnitLocal = normalize(position);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = 11.0 * uPixelRatio;
          #include <logdepthbuf_vertex>
        }
      `,fragmentShader:`
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>
        uniform vec3 uCamDirLocal;
        uniform float uHorizonCos;
        varying vec3 vUnitLocal;
        void main() {
          #include <logdepthbuf_fragment>
          float facing = dot(normalize(vUnitLocal), normalize(uCamDirLocal));
          float vis = smoothstep(uHorizonCos - 0.03, uHorizonCos + 0.02, facing);
          if (vis < 0.02) discard;
          vec2 d = gl_PointCoord - 0.5;
          float r = length(d);
          if (r > 0.5) discard;
          float core = smoothstep(0.32, 0.14, r);
          float ring = smoothstep(0.50, 0.36, r) * smoothstep(0.24, 0.34, r);
          vec3 col = mix(vec3(0.32, 0.95, 1.0), vec3(1.0, 1.0, 1.0), core);
          float alpha = clamp(core + ring * 0.92, 0.0, 1.0) * vis;
          gl_FragColor = vec4(col, alpha);
        }
      `,transparent:!0,depthTest:!1,depthWrite:!1}),this.overlayGroup=new g,this.overlayGroup.name=`PlanetaryMeasureOverlay`,this.overlayGroup.visible=!1,this.overlayGroup.renderOrder=62,this.mainLine=new M(new F,this.lineMat),this.mainLine.frustumCulled=!1,this.mainLine.renderOrder=63,this.previewLine=new M(new F,this.previewLineMat),this.previewLine.frustumCulled=!1,this.previewLine.renderOrder=62,this.fillMesh=new z(new F,this.fillMat),this.fillMesh.frustumCulled=!1,this.fillMesh.renderOrder=61,this.pinsPoints=new ce(new F,this.pointsMat),this.pinsPoints.frustumCulled=!1,this.pinsPoints.renderOrder=64,this.overlayGroup.add(this.fillMesh,this.previewLine,this.mainLine,this.pinsPoints),this.initDOM(),this.onPointerDownBound=e=>this.handlePointerDown(e),this.onPointerMoveBound=e=>this.handlePointerMove(e),this.onPointerUpBound=e=>this.handlePointerUp(e),this.onContextMenuBound=e=>this.handleContextMenu(e),this.onKeyDownBound=e=>this.handleKeyDown(e),this.onFocusChangedBound=()=>this.handleFocusChange(),this.onPrefsChangedBound=()=>this.syncPrefsVisibility(),this.domElement.addEventListener(`pointerdown`,this.onPointerDownBound,{passive:!0}),window.addEventListener(`pointermove`,this.onPointerMoveBound,{passive:!0}),window.addEventListener(`pointerup`,this.onPointerUpBound),this.domElement.addEventListener(`contextmenu`,this.onContextMenuBound),window.addEventListener(`keydown`,this.onKeyDownBound),window.addEventListener(wx,this.onFocusChangedBound),window.addEventListener(a1,this.onPrefsChangedBound)}initDOM(){if(typeof document>`u`)return;let e=document.createElement(`div`);e.id=`wr-scale-bar`,e.className=`wr-scale-bar`,e.title=`Click to measure distance & area on surface`,e.innerHTML=`
      <div class="wr-scale-bar-top">
        <span class="wr-scale-bar-val">100 km</span>
        <span class="wr-scale-bar-alt">Alt 500 km</span>
      </div>
      <div class="wr-scale-bar-rule">
        <span class="wr-scale-tick left"></span>
        <span class="wr-scale-tick mid"></span>
        <span class="wr-scale-tick right"></span>
      </div>
    `,e.addEventListener(`click`,e=>{e.stopPropagation(),this.toggleMeasureMode()}),document.body.appendChild(e),this.scaleBarEl=e,this.scaleLabelEl=e.querySelector(`.wr-scale-bar-val`),this.scaleAltEl=e.querySelector(`.wr-scale-bar-alt`),this.scaleRuleEl=e.querySelector(`.wr-scale-bar-rule`);let t=document.createElement(`div`);t.id=`wr-measure-hud`,t.className=`wr-measure-hud`,t.setAttribute(`role`,`toolbar`),t.setAttribute(`aria-label`,`Surface Measurement`),t.innerHTML=`
      <div class="wr-measure-modes">
        <button type="button" class="wr-measure-tab active" data-mode="distance">Distance</button>
        <button type="button" class="wr-measure-tab" data-mode="area">Area</button>
      </div>
      <span class="wr-measure-sep"></span>
      <div class="wr-measure-readout">
        <span class="wr-measure-main">Click surface to measure</span>
        <span class="wr-measure-sub"></span>
      </div>
      <span class="wr-measure-sep"></span>
      <div class="wr-measure-actions">
        <button type="button" class="wr-measure-btn" data-act="undo" title="Undo last point (Backspace)">Undo</button>
        <button type="button" class="wr-measure-btn" data-act="clear" title="Clear measurement">Clear</button>
        <button type="button" class="wr-measure-btn wr-measure-close" data-act="close" title="Exit Measure (Esc)" aria-label="Exit Measure">×</button>
      </div>
    `,t.querySelectorAll(`.wr-measure-tab`).forEach(e=>{e.addEventListener(`click`,t=>{t.stopPropagation();let n=e.dataset.mode;(n===`distance`||n===`area`)&&this.setSubMode(n)})}),t.querySelectorAll(`.wr-measure-btn`).forEach(e=>{e.addEventListener(`click`,t=>{t.stopPropagation();let n=e.dataset.act;n===`undo`?this.undoPoint():n===`clear`?this.clearPoints():n===`close`&&this.setMeasureActive(!1)})}),document.body.appendChild(t),this.measureHudEl=t,this.measureReadoutEl=t.querySelector(`.wr-measure-main`),this.measureSubEl=t.querySelector(`.wr-measure-sub`);let n=document.createElement(`div`);n.id=`wr-measure-labels`,n.className=`wr-measure-labels`,document.body.appendChild(n),this.labelsLayerEl=n}isMeasureActive(){return this.measureActive}setSubMode(e){this.subMode!==e&&(this.subMode=e,this.measureHudEl?.querySelectorAll(`.wr-measure-tab`).forEach(t=>{t.classList.toggle(`active`,t.dataset.mode===e)}),this.rebuildGeometry(),this.updateReadout(),this.emitState())}toggleMeasureMode(e){return e&&this.measureActive&&this.subMode!==e?(this.setSubMode(e),!0):(e&&this.setSubMode(e),this.setMeasureActive(!this.measureActive),this.measureActive)}setMeasureActive(e){if(e){let e=$();if(!e?.mesh){this.measureActive=!1,this.syncHudVisibility();return}let t=typeof e.data?.name==`string`?e.data.name:`Body`,n=typeof e.data?.radius==`number`?e.data.radius:1;this.attachToFocused(e.mesh,t,n)}this.measureActive=e,e?this.overlayGroup.visible=!0:(this.clearPoints(),this.hoverLocalUnit=null,this.overlayGroup.visible=!1),document.body.classList.toggle(`wr-measuring`,this.measureActive),this.syncHudVisibility(),this.updateReadout(),this.emitState()}undoPoint(){this.pointsLocalUnit.length!==0&&(this.pointsLocalUnit.pop(),this.rebuildGeometry(),this.updateReadout(),this.emitState())}clearPoints(){this.pointsLocalUnit=[],this.totalDistanceKm=0,this.areaKm2=0,this.rebuildGeometry(),this.clearSegmentLabels(),this.updateReadout(),this.emitState()}attachToFocused(e,t,n){this.boundMesh!==e&&(this.clearPoints(),this.overlayGroup.parent&&this.overlayGroup.parent.remove(this.overlayGroup),this.boundMesh=e,this.boundBodyName=t,this.boundBaseRadius=Math.max(1e-4,n),this.boundRealRadiusKm=g3(t,n),e.add(this.overlayGroup))}handleFocusChange(){let e=$();if(!e?.mesh)this.measureActive&&this.setMeasureActive(!1),this.boundMesh=null,this.boundBodyName=null;else if(this.boundMesh!==e.mesh&&this.measureActive){let t=typeof e.data?.name==`string`?e.data.name:`Body`,n=typeof e.data?.radius==`number`?e.data.radius:1;this.attachToFocused(e.mesh,t,n),this.overlayGroup.visible=!0,this.updateReadout(),this.emitState()}}syncPrefsVisibility(){!u1().showScaleBar&&this.scaleBarEl&&(this.scaleBarEl.classList.remove(`visible`),this.lastScaleVisible=!1)}syncHudVisibility(){this.measureHudEl&&(this.measureHudEl.classList.toggle(`visible`,this.measureActive),this.scaleBarEl?.classList.toggle(`measuring`,this.measureActive))}emitState(){typeof window<`u`&&window.dispatchEvent(new CustomEvent(p3,{detail:this.getTelemetry()}))}pickPlanetLocalUnit(e,t){if(!this.camera||!this.boundMesh)return null;let n=this.domElement.getBoundingClientRect();if(n.width<=0||n.height<=0)return null;this.tmpNdc.set((e-n.left)/n.width*2-1,-((t-n.top)/n.height)*2+1),this.tmpRaycaster.setFromCamera(this.tmpNdc,this.camera),this.boundMesh.getWorldPosition(this.tmpBodyWorld),this.boundMesh.getWorldScale(this.tmpWorldScale);let r=Math.max(1e-5,this.boundBaseRadius*this.tmpWorldScale.x);return E3(this.tmpRaycaster.ray.origin,this.tmpRaycaster.ray.direction,this.tmpBodyWorld,r,this.tmpHitWorld)===null?null:(this.boundMesh.getWorldQuaternion(this.tmpWorldQuat),this.tmpInvQuat.copy(this.tmpWorldQuat).invert(),this.tmpHitWorld.sub(this.tmpBodyWorld).applyQuaternion(this.tmpInvQuat).normalize().clone())}handlePointerDown(e){this.measureActive&&e.button===0&&(this.downOnCanvas=e.target===this.domElement,this.downX=e.clientX,this.downY=e.clientY)}handlePointerMove(e){if(!this.measureActive||!this.boundMesh)return;if(e.target!==this.domElement){this.hoverLocalUnit&&(this.hoverLocalUnit=null,this.rebuildPreviewLine());return}let t=this.pickPlanetLocalUnit(e.clientX,e.clientY);this.hoverLocalUnit=t,this.rebuildPreviewLine()}handlePointerUp(e){if(!this.measureActive||!this.downOnCanvas||e.button!==0)return;this.downOnCanvas=!1;let t=e.clientX-this.downX,n=e.clientY-this.downY;if(t*t+n*n>25)return;let r=this.pickPlanetLocalUnit(e.clientX,e.clientY);r&&(this.pointsLocalUnit.push(r),this.rebuildGeometry(),this.updateReadout(),this.emitState())}handleContextMenu(e){this.measureActive&&this.pointsLocalUnit.length!==0&&(e.preventDefault(),this.undoPoint())}handleKeyDown(e){if(!this.measureActive)return;let t=e.target?.tagName;t!==`INPUT`&&t!==`TEXTAREA`&&t!==`SELECT`&&(e.key===`Escape`?(e.preventDefault(),e.stopPropagation(),this.setMeasureActive(!1)):(e.key===`Backspace`||(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()===`z`)&&(e.preventDefault(),this.undoPoint()))}rebuildGeometry(){let e=this.pointsLocalUnit,t=this.boundBaseRadius*1.0012,n=new Float32Array(e.length*3);for(let r=0;r<e.length;r++)n[r*3]=e[r].x*t,n[r*3+1]=e[r].y*t,n[r*3+2]=e[r].z*t;this.pinsPoints.geometry.dispose();let r=new F;r.setAttribute(`position`,new B(n,3)),this.pinsPoints.geometry=r;let i=[],a=0;for(let n=0;n<e.length-1;n++)e6(e[n],e[n+1],t,i,36),a+=_3(e[n],e[n+1],this.boundRealRadiusKm);this.subMode===`area`&&e.length>=3&&(e6(e[e.length-1],e[0],t,i,36),a+=_3(e[e.length-1],e[0],this.boundRealRadiusKm)),this.totalDistanceKm=a,this.mainLine.geometry.dispose();let o=new F;o.setAttribute(`position`,new y(i,3)),this.mainLine.geometry=o;let s=[];if(this.subMode===`area`&&e.length>=3){this.areaKm2=b3(e,this.boundRealRadiusKm);let n=e.length<=6?3:2;for(let r=1;r<e.length-1;r++)t6(e[0],e[r],e[r+1],t,n,s)}else this.areaKm2=0;this.fillMesh.geometry.dispose();let c=new F;c.setAttribute(`position`,new y(s,3)),this.fillMesh.geometry=c,this.fillMesh.visible=s.length>0,this.rebuildPreviewLine(),this.syncSegmentLabelPool()}rebuildPreviewLine(){let e=[];if(this.measureActive&&this.hoverLocalUnit&&this.pointsLocalUnit.length>=1){let t=this.boundBaseRadius*1.0012;e6(this.pointsLocalUnit[this.pointsLocalUnit.length-1],this.hoverLocalUnit,t,e,24),this.subMode===`area`&&this.pointsLocalUnit.length>=2&&e6(this.hoverLocalUnit,this.pointsLocalUnit[0],t,e,24)}this.previewLine.geometry.dispose();let t=new F;t.setAttribute(`position`,new y(e,3)),this.previewLine.geometry=t,this.previewLine.visible=e.length>0}clearSegmentLabels(){for(let e of this.segmentLabelEls)e.remove();this.segmentLabelEls=[]}syncSegmentLabelPool(){if(this.clearSegmentLabels(),!this.labelsLayerEl)return;let e=this.pointsLocalUnit,t=this.subMode===`area`&&e.length>=3?e.length:Math.max(0,e.length-1);for(let n=0;n<t;n++){let t=_3(e[n],e[(n+1)%e.length],this.boundRealRadiusKm),r=document.createElement(`div`);r.className=`wr-measure-seg-badge`,r.textContent=S3(t),this.labelsLayerEl.appendChild(r),this.segmentLabelEls.push(r)}}updateReadout(){if(!this.measureReadoutEl||!this.measureSubEl)return;let e=p_()===`de`,t=this.pointsLocalUnit.length;if(t===0){this.measureReadoutEl.textContent=e?`Auf Oberfläche klicken zum Messen`:`Click surface to measure`,this.measureSubEl.textContent=this.boundBodyName?`${this.boundBodyName}`:``;return}if(t===1){let t=v3(this.pointsLocalUnit[0]),n=`${Math.abs(t.latDeg).toFixed(2)}°${t.latDeg>=0?`N`:`S`}`,r=`${Math.abs(t.lonDeg).toFixed(2)}°${t.lonDeg>=0?`E`:`W`}`;this.measureReadoutEl.textContent=e?`Startpunkt gesetzt (${n}, ${r})`:`Start pinned (${n}, ${r})`,this.measureSubEl.textContent=e?`Nächsten Punkt klicken`:`Click next point`;return}if(this.subMode===`area`){if(t<3){this.measureReadoutEl.textContent=`${S3(this.totalDistanceKm)}`,this.measureSubEl.textContent=e?`3. Punkt für Fläche klicken`:`Click 3rd point for area`;return}let n=w3(this.totalDistanceKm,this.areaKm2,`area`),r=e?`Umfang`:`Perimeter`;this.measureReadoutEl.textContent=`${C3(this.areaKm2)}`,this.measureSubEl.textContent=`${r} ${S3(this.totalDistanceKm)}${n?` · ${n}`:``}`;return}let n=y3(this.pointsLocalUnit[t-2],this.pointsLocalUnit[t-1]),r=w3(this.totalDistanceKm,0,`distance`);this.measureReadoutEl.textContent=`${S3(this.totalDistanceKm)}`,this.measureSubEl.textContent=`${Math.round(n)}° ${T3(n)}${r?` · ${r}`:``}`}addPointByLatLon(e,t){if(this.measureActive||this.setMeasureActive(!0),!this.boundMesh)return!1;let n=V.degToRad(e),r=V.degToRad(t),i=Math.cos(n),a=new T(i*Math.cos(r),Math.sin(n),-i*Math.sin(r)).normalize();return this.pointsLocalUnit.push(a),this.rebuildGeometry(),this.updateReadout(),this.emitState(),!0}update(e){this.camera=e.camera;let t=$(),n=Tv(),r=s3().active,i=u1().showScaleBar,a=!1;if(t?.mesh&&i&&n!==`surface`&&!r&&e.camera instanceof d){let n=typeof t.data?.name==`string`?t.data.name:``,r=typeof t.data?.radius==`number`?t.data.radius:1,i=g3(n,r);e.camera.getWorldPosition(this.tmpCamWorld),t.mesh.getWorldPosition(this.tmpBodyWorld),t.mesh.getWorldScale(this.tmpWorldScale);let o=Math.max(1e-5,r*this.tmpWorldScale.x),s=this.tmpCamWorld.distanceTo(this.tmpBodyWorld);if(s/o<12||this.measureActive){e.camera.getWorldDirection(this.tmpRayDir);let t=E3(this.tmpCamWorld,this.tmpRayDir,this.tmpBodyWorld,o)??Math.max(o*1e-4,s-o),n=Math.max(1,this.domElement.clientHeight||window.innerHeight||720),r=V.degToRad(e.camera.fov),c=2*t*Math.tan(r*.5)/n*(i/o),l=Math.max(0,(s-o)*(i/o)),{stepKm:u,barPx:d}=x3(c);if(this.lastScaleStepKm=u,this.lastScaleBarPx=Math.round(d),this.lastAltitudeKm=l,a=!0,this.scaleLabelEl&&this.scaleRuleEl&&this.scaleAltEl){this.scaleLabelEl.textContent=S3(u),this.scaleRuleEl.style.width=`${Math.round(d)}px`;let e=p_()===`de`?`Höhe`:`Alt`;this.scaleAltEl.textContent=`${e} ${S3(l)}`}}}if(a!==this.lastScaleVisible&&(this.lastScaleVisible=a,this.scaleBarEl?.classList.toggle(`visible`,a)),this.measureActive&&this.boundMesh&&this.overlayGroup.visible){e.camera.getWorldPosition(this.tmpCamWorld),this.boundMesh.getWorldPosition(this.tmpBodyWorld),this.boundMesh.getWorldScale(this.tmpWorldScale),this.boundMesh.getWorldQuaternion(this.tmpWorldQuat),this.tmpInvQuat.copy(this.tmpWorldQuat).invert();let t=Math.max(1e-5,this.boundBaseRadius*this.tmpWorldScale.x),n=Math.max(t*1.0001,this.tmpCamWorld.distanceTo(this.tmpBodyWorld)),r=V.clamp(t/n,0,.999);this.tmpLocalCamDir.copy(this.tmpCamWorld).sub(this.tmpBodyWorld).applyQuaternion(this.tmpInvQuat).normalize();for(let e of[this.lineMat,this.previewLineMat,this.fillMat,this.pointsMat])e.uniforms.uCamDirLocal.value.copy(this.tmpLocalCamDir),e.uniforms.uHorizonCos.value=r;if(this.segmentLabelEls.length>0){let t=this.domElement.clientWidth||window.innerWidth,n=this.domElement.clientHeight||window.innerHeight,i=this.pointsLocalUnit,a=this.boundBaseRadius*1.003;for(let o=0;o<this.segmentLabelEls.length;o++){let s=this.segmentLabelEls[o],c=i[o],l=i[(o+1)%i.length];if(!c||!l||(this.tmpMid.copy(c).add(l).normalize(),this.tmpMid.dot(this.tmpLocalCamDir)<r-.01)||(this.tmpProj.copy(this.tmpMid).multiplyScalar(a),this.boundMesh.localToWorld(this.tmpProj),this.tmpProj.project(e.camera),this.tmpProj.z>1||this.tmpProj.z<-1)){s.style.display=`none`;continue}let u=(this.tmpProj.x*.5+.5)*t,d=(-this.tmpProj.y*.5+.5)*n;s.style.display=`block`,s.style.transform=`translate3d(${Math.round(u)}px, ${Math.round(d)}px, 0) translate(-50%, -120%)`}}}}getTelemetry(){return{active:this.measureActive,subMode:this.subMode,bodyName:this.boundBodyName,pointCount:this.pointsLocalUnit.length,totalDistanceKm:Number(this.totalDistanceKm.toFixed(3)),areaKm2:Number(this.areaKm2.toFixed(3)),scaleBarVisible:this.lastScaleVisible,scaleStepKm:this.lastScaleStepKm,scaleBarPx:this.lastScaleBarPx,altitudeKm:Number(this.lastAltitudeKm.toFixed(2))}}dispose(){this.domElement.removeEventListener(`pointerdown`,this.onPointerDownBound),window.removeEventListener(`pointermove`,this.onPointerMoveBound),window.removeEventListener(`pointerup`,this.onPointerUpBound),this.domElement.removeEventListener(`contextmenu`,this.onContextMenuBound),window.removeEventListener(`keydown`,this.onKeyDownBound),window.removeEventListener(wx,this.onFocusChangedBound),window.removeEventListener(a1,this.onPrefsChangedBound),this.overlayGroup.parent?.remove(this.overlayGroup),this.mainLine.geometry.dispose(),this.previewLine.geometry.dispose(),this.fillMesh.geometry.dispose(),this.pinsPoints.geometry.dispose(),this.lineMat.dispose(),this.previewLineMat.dispose(),this.fillMat.dispose(),this.pointsMat.dispose(),this.scaleBarEl?.remove(),this.measureHudEl?.remove(),this.labelsLayerEl?.remove(),n6===this&&(n6=null)}};function s6(t){let n=new e({color:t.color,linewidth:t.linewidth||1.5,dashed:!1,transparent:!0,depthWrite:!1,depthTest:!0,worldUnits:!1,resolution:t.resolution||new S(window.innerWidth,window.innerHeight)});return n.transparent=!0,n.depthWrite=!1,n.depthTest=!0,n.uniforms.uViewRotationMatrix={value:new I},n.uniforms.uNearClip={value:-25e-8},n.uniforms.uProbeSegmentIndex={value:1e9},n.uniforms.uProbeScreenPx={value:new S(0,0)},n.uniforms.uDpr={value:Math.min(window.devicePixelRatio||1,2)},n.onBeforeCompile=e=>{e.uniforms.uViewRotationMatrix=n.uniforms.uViewRotationMatrix,e.uniforms.uNearClip=n.uniforms.uNearClip,e.uniforms.uProbeSegmentIndex=n.uniforms.uProbeSegmentIndex,e.uniforms.uProbeScreenPx=n.uniforms.uProbeScreenPx,e.uniforms.uDpr=n.uniforms.uDpr,e.vertexShader=`
      uniform mat4 uViewRotationMatrix;
      uniform float uNearClip;
      uniform float uProbeSegmentIndex;
      varying float vIsFuture;
      varying vec2 vScreenDir;
      ${e.vertexShader}
    `,e.vertexShader=e.vertexShader.replace(`vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );`,`vec4 start = uViewRotationMatrix * vec4( instanceStart, 1.0 );`),e.vertexShader=e.vertexShader.replace(`vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );`,`vec4 end = uViewRotationMatrix * vec4( instanceEnd, 1.0 );`),e.vertexShader=e.vertexShader.replace(`if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( start, end );
					end.xyz = mix( start.xyz, end.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceEnd = mix( lineDistanceStart, lineDistanceEnd, alpha );

					#endif

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( end, start );
					start.xyz = mix( end.xyz, start.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceStart = mix( lineDistanceEnd, lineDistanceStart, alpha );

					#endif

				}

			}`,`if ( perspective ) {
				float nearZ = uNearClip;
				if ( start.z >= nearZ && end.z >= nearZ ) {
					gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
					return;
				}
				if ( start.z < nearZ && end.z >= nearZ ) {
					float denom = max( end.z - start.z, 1e-18 );
					float alpha = clamp( ( nearZ - start.z ) / denom, 0.0, 1.0 );
					end.xyz = start.xyz + ( end.xyz - start.xyz ) * alpha;
					end.z = nearZ;
				} else if ( end.z < nearZ && start.z >= nearZ ) {
					float denom = max( start.z - end.z, 1e-18 );
					float alpha = clamp( ( nearZ - end.z ) / denom, 0.0, 1.0 );
					start.xyz = end.xyz + ( start.xyz - end.xyz ) * alpha;
					start.z = nearZ;
				}
			}`),e.vertexShader=e.vertexShader.replace(`dir = normalize( dir );`,`float dirLen = length( dir );
      dir = ( dirLen > 1e-7 ) ? ( dir / dirLen ) : vec2( 1.0, 0.0 );
      vScreenDir = dir;
      vIsFuture = ( float( gl_InstanceID ) >= uProbeSegmentIndex ) ? 1.0 : 0.0;`),e.fragmentShader=`
      uniform vec2 uProbeScreenPx;
      uniform float uDpr;
      varying float vIsFuture;
      varying vec2 vScreenDir;
      ${e.fragmentShader}
    `,e.fragmentShader=e.fragmentShader.replace(`gl_FragColor = vec4( diffuseColor.rgb, alpha );`,`if ( vIsFuture > 0.5 ) {
        if ( abs( vUv.y ) > 1.0 ) discard;
        float along = dot( gl_FragCoord.xy - uProbeScreenPx, vScreenDir );
        float period = 10.5 * uDpr;
        float phase = fract( along / period );
        float distFromCenter = abs( phase - 0.5 );
        float dashMask = 1.0 - smoothstep( 0.16, 0.25, distFromCenter );
        if ( dashMask < 0.02 ) discard;
        alpha *= dashMask * 0.72;
      }
      gl_FragColor = vec4( diffuseColor.rgb, alpha );`)},n}var c6=(e,t,n)=>({x:e,y:t,z:n}),l6=(e,t)=>({x:e.x+t.x,y:e.y+t.y,z:e.z+t.z}),u6=(e,t)=>({x:e.x-t.x,y:e.y-t.y,z:e.z-t.z}),d6=(e,t)=>({x:e.x*t,y:e.y*t,z:e.z*t}),f6=(e,t)=>e.x*t.x+e.y*t.y+e.z*t.z,p6=e=>e.x*e.x+e.y*e.y+e.z*e.z,m6=e=>Math.sqrt(p6(e)),h6=(e,t)=>{let n=f6(e,t),r=Math.sqrt(p6(e)*p6(t));return r===0?0:Math.acos(Math.max(-1,Math.min(1,n/r)))},g6=e=>({...e}),_6=e=>{let t=m6(e);return t===0?{x:0,y:0,z:0}:{x:e.x/t,y:e.y/t,z:e.z/t}},v6=(e,t)=>{let n=e.x-t.x,r=e.y-t.y,i=e.z-t.z;return n*n+r*r+i*i},y6={},b6={},x6=new Set([`cassini`,`galileo`,`juno`,`newHorizons`,`parkerSolarProbe`,`pioneer10`,`pioneer11`,`rosetta`,`ulysses`,`voyager1`,`voyager2`]),S6={async load(e){if(!x6.has(e))return null;if(y6[e])return y6[e];if(b6[e])return b6[e];let t=(async()=>{try{let t=await fetch(`data/missions/binary/${e}.bin`);if(!t.ok)return console.warn(`Failed to load trajectory for ${e}: ${t.statusText}`),null;if((t.headers.get(`content-type`)||``).includes(`text/html`))return null;let n=await t.arrayBuffer();if(n.byteLength===0||n.byteLength%8!=0)return null;let r=new Float64Array(n);return y6[e]=r,r}catch(t){return console.error(`Error loading trajectory for ${e}:`,t),null}finally{delete b6[e]}})();return b6[e]=t,t},getStateAtTime(e,t){let n=y6[e];if(!n)return null;let r=4;n.length>0&&n.length%7==0&&(r=7);let i=n.length/r;if(i===0)return null;let a=n.length>0&&n[0]<1e9,o=a?t/864e5+2440587.5:t,s=n[0],c=n[(i-1)*r];if(o<s||o>c)return null;let l=0,u=i-1,d=-1;for(;l<=u;){let e=Math.floor((l+u)/2),t=n[e*r];if(t===o){d=e;break}t<o?(d=e,l=e+1):u=e-1}if(d===-1||d>=i-1)return null;let f=n[d*r],p=d*r,m=n[(d+1)*r],h=(d+1)*r,g=m-f;if(g<=0)return{pos:c6(n[p+1],n[p+2],n[p+3]),v:c6(0,0,0)};let _=(o-f)/g,v=n[p+1],y=n[p+2],b=n[p+3],x=n[h+1],S=n[h+2],C=n[h+3];if(r===7){let e;e=a?g:g/864e5;let t=n[p+4],r=n[p+5],i=n[p+6],o=n[h+4],s=n[h+5],c=n[h+6],l=_,u=l*l,d=l*l*l,f=2*d-3*u+1,m=d-2*u+l,w=-2*d+3*u,T=d-u,E=f*v+m*t*e+w*x+T*o*e,D=f*y+m*r*e+w*S+T*s*e,O=f*b+m*i*e+w*C+T*c*e,k=6*u-6*l,A=3*u-4*l+1,j=-6*u+6*l,M=3*u-2*l,N=k*v+A*t*e+j*x+M*o*e,P=k*y+A*r*e+j*S+M*s*e,F=k*b+A*i*e+j*C+M*c*e,ee=N/e,te=P/e,ne=F/e;return{pos:c6(E,D,O),v:c6(ee,te,ne)}}return console.warn(`TrajectoryLoader: Mission ${e} lacks state vectors (Stride ${r}). Interpolation skipped.`),null},getGeometryData(e){let t=y6[e];if(!t)return null;let n=[],r=4;t.length>0&&t.length%7==0&&(r=7);let i=t.length/r;for(let e=0;e<i;e++)n.push(t[e*r+1],t[e*r+2],t[e*r+3]);return n},getDetailedRange(e){let t=y6[e];if(!t||t.length<4)return null;let n=4;t.length>0&&t.length%7==0&&(n=7);let r=t.length/n,i=t[0],a=t[(r-1)*n],o=i<1e9;return{start:o?(i-2440587.5)*864e5:i,end:o?(a-2440587.5)*864e5:a}}};function C6(e){return e.dist&&!e.body&&!e.customBody&&!e.pos?`exit`:!e.body&&!e.customBody&&!e.pos&&!e.dist?`interpolate`:`fixed`}function w6(e,t=100){if(!e||e.length<2)return e||[];let n=e.map(e=>new T(e.pos.x,e.pos.y,e.pos.z)),r=new ge(n,!1,`centripetal`),i=[],a=e.length;for(let n=0;n<=t;n++){let o=n/t,s=r.getPoint(o),c=o*(a-1),l=Math.floor(c);if(l<0){i.push({pos:s,date:e[0].date});continue}let u=Math.min(l+1,a-1),d=Math.max(0,c-l),f=e[l].date+(e[u].date-e[l].date)*d;i.push({pos:s,date:f})}return i}function T6(e,t,n=null){let r=new Date(t);if(n){let e=Cy(n,r);return new T(e.x,e.z,-e.y)}if(!e)return new T(0,0,0);if(!tt||!it)return console.error(`[Trajectory Error] Astronomy Engine not loaded correctly!`,tt),new T(0,0,0);let i=it[e];if(!i)return new T(0,0,0);let a=rt(i,r);return a?new T(a.x,a.z,-a.y):(console.warn(`Failed to calculate vector for ${e} at ${r}`),new T(0,0,0))}function E6(e,t){let n=e*15*(Math.PI/180),r=Math.PI/180*t,i=Math.cos(r)*Math.cos(n),a=Math.cos(r)*Math.sin(n);return new T(i,Math.sin(r),-a)}function eb(e){let t=new T(0,0,0);if(e.body)t=T6(e.body,e.date);else if(e.customBody&&at[e.customBody])t=T6(null,e.date,at[e.customBody]);else if(e.pos)t=e.pos.clone();else if(e.dist)return new T(0,0,0);if(e.offset){let n=1;(e.body||e.customBody)&&(n=Math.max(1,U.planetScale*500));let r=new T(e.offset.x||0,e.offset.y||0,e.offset.z||0);t.add(r.multiplyScalar(n))}else if(e.lat!==void 0&&e.lon!==void 0&&e.body){let n=Math.max(1,U.planetScale*500),r=new Date(e.date),i=(nt(r)+e.lon/15+24)%24,a=e.lat,o=i*15*Math.PI/180,s=a*Math.PI/180,c=Math.cos(s)*Math.cos(o),l=Math.cos(s)*Math.sin(o),u=new T(c,Math.sin(s),-l).multiplyScalar(45e-6*n);t.add(u)}return t}function tb(e,t){let n=[];for(let r=0;r<e.length;r++){let i=e[r];if(t[r].body&&r>0&&r<e.length-1){let t=e[r-1],a=e[r+1],o=u6(i.pos,t.pos),s=m6(o),c=Math.min(s*.1,10),l=u6(i.pos,d6(_6(o),c)),u=c/s,d=i.date-(i.date-t.date)*u,f=u6(a.pos,i.pos),p=m6(f),m=Math.min(p*.1,10),h=l6(i.pos,d6(_6(f),m)),g=m/p,_=i.date+(a.date-i.date)*g;for(let e=0;e<=8;e++){let t=e/8,r=l,a=i.pos,o=h,s=d6(r,(1-t)*(1-t)),c=d6(a,2*(1-t)*t),u=d6(o,t*t),f=l6(l6(s,c),u),p=d+(_-d)*t;n.push({pos:f,date:p})}}else n.push(i)}return n}function nb(e,t){return h6(e,t)*(180/Math.PI)}function rb(e,t,n,r,i,a){let o=d6(t,a),s=d6(r,a),c=i,l=c*c,u=c*l,d=2*u-3*l+1,f=u-2*l+c,p=-2*u+3*l,m=u-l,h=l6(l6(d6(e,d),d6(o,f)),l6(d6(n,p),d6(s,m))),g=6*l-6*c,_=3*l-4*c+1,v=-6*l+6*c,y=3*l-2*c;return{pos:h,v:d6(l6(l6(d6(e,g),d6(o,_)),l6(d6(n,v),d6(s,y))),1/a)}}function ib(e,t=1){let n=[];if(e.length<14)return[];let r=e.length/7,i,a,o,s;for(let c=0;c<r-1;c++){let r=c*7,l=(c+1)*7,u=e[r];i=c6(e[r+1],e[r+2],e[r+3]),a=c6(e[r+4],e[r+5],e[r+6]);let d=e[l];o=c6(e[l+1],e[l+2],e[l+3]),s=c6(e[l+4],e[l+5],e[l+6]);let f=nb(a,s),p=Math.ceil(f/t);p=Math.max(1,Math.min(p,50));let m=u<1e9,h,g;m?(h=d-u,g=h*864e5):(g=d-u,h=g/864e5);for(let e=0;e<p;e++){let t=e/p,r=rb(i,a,o,s,t,h),c=u+(m?h:g)*t,l=m?(c-2440587.5)*864e5:c;n.push({pos:r.pos,v:r.v,date:l})}}let c=(r-1)*7,l=e[c],u=l<1e9?(l-2440587.5)*864e5:l;return n.push({pos:c6(e[c+1],e[c+2],e[c+3]),v:c6(e[c+4],e[c+5],e[c+6]),date:u}),n}var ab={teslaRoadster:`Tesla Roadster`},ob={};function sb(e,t,n){let r=typeof t==`string`||t instanceof Date?new Date(t).getTime():t,i=ab[e];if(i){let e=at[i];if(e){let t=Cy(e,new Date(r)),n=new T(t.x*50,t.z*50,-t.y*50),i=Cy(e,new Date(r+36e5)),a=new T(i.x*50,i.z*50,-i.y*50);return{position:n,direction:new T().subVectors(a,n).normalize()}}}let a=S6.getStateAtTime(e,r);if(!a){let t=S6.getDetailedRange(e);t&&(r>=t.start-864e5&&r<=t.start?a=S6.getStateAtTime(e,t.start):r>=t.end&&r<=t.end+864e5&&(a=S6.getStateAtTime(e,t.end)))}if(a){let e=d6(a.pos,50),t=g6(a.v),i=n||U.coordinateSystem,o={x:0,y:0,z:0};if(i===`Geocentric`||i===`Tychonic`){let e=T6(`Earth`,new Date(r)),n=d6({x:e.x,y:e.y,z:e.z},50);o.x=n.x,o.y=n.y,o.z=n.z;let i=1/1440,a=r+i*864e5,s=rt(it.Earth,new Date(r)),c=rt(it.Earth,new Date(a)),l=u6(t,c6((c.x-s.x)/i,(c.z-s.z)/i,(-c.y- -s.y)/i));t.x=l.x,t.y=l.y,t.z=l.z}else if(i===`Barycentric`){let e=rt(it.SSB,new Date(r)),n=d6({x:e.x,y:e.z,z:-e.y},50);o.x=n.x,o.y=n.y,o.z=n.z;let i=1/1440,a=r+i*864e5,s=rt(it.SSB,new Date(r)),c=rt(it.SSB,new Date(a)),l=u6(t,c6((c.x-s.x)/i,(c.z-s.z)/i,(-c.y- -s.y)/i));t.x=l.x,t.y=l.y,t.z=l.z}let s=u6(e,o),c=_6(t);return c.x===0&&c.y===0&&c.z===0&&(c.z=1),{position:new T(s.x,s.y,s.z),direction:new T(c.x,c.y,c.z)}}let o=ob[e];if(!o||!o.userData.runtimeWaypoints&&!o.userData.trajectoryData)return null;let s=o.userData.runtimeWaypoints?cb(o,r):null;if(!s){let e=o.userData.trajectoryData;if(!e||e.length<2)return null;let t=-1;for(let n=0;n<e.length-1;n++)if(e[n].date<=r&&e[n+1].date>=r){t=n;break}if(t===-1)return r<e[0].date||e[e.length-1].date,null;let n=e[t],i=e[t+1],a=i.date-n.date,c=(r-n.date)/a,l=a/864e5;if(n.v&&i.v){let e=rb(n.pos,n.v,i.pos,i.v,c,l),t=_6(e.v);s={position:new T(e.pos.x,e.pos.y,e.pos.z),direction:new T(t.x,t.y,t.z)}}else s={position:new T().lerpVectors(new T(n.pos.x,n.pos.y,n.pos.z),new T(i.pos.x,i.pos.y,i.pos.z),c),direction:new T(0,0,1)}}if(!s)return null;let{position:c,direction:l}=s,u=n||U.coordinateSystem,d=new T(0,0,0);if(u===`Geocentric`||u===`Tychonic`){let e=T6(`Earth`,new Date(r));d.copy(e).multiplyScalar(50)}else if(u===`Barycentric`){let e=rt(it.SSB,new Date(r));d.set(e.x,e.z,-e.y).multiplyScalar(50)}return c.sub(d),{position:c,direction:l}}function cb(e,t){let n=e.userData.runtimeWaypoints;if(!n||n.length<2)return null;let r=-1;for(let e=0;e<n.length-1;e++)if(t>=n[e].date&&t<=n[e+1].date){r=e;break}if(r===-1)return null;let i=n[r],a=n[r+1],o=a.date-i.date;if(o<=0)return{position:i.pos.clone(),direction:new T(0,0,1)};let s=(t-i.date)/o,c=o/864e5;if(i.v&&a.v){let e=rb(i.pos,i.v,a.pos,a.v,s,c),t=_6(e.v);return{position:new T(e.pos.x,e.pos.y,e.pos.z),direction:new T(t.x,t.y,t.z)}}return null}var lb=class e{static instanceCount=0;static modelCache=new Map;instanceId;container;width;height;scene;camera;renderer;controls;boundAnimate;animationId;isVisible;resizeObserver;intersectionObserver;constructor(t){e.instanceCount++,this.instanceId=e.instanceCount,this.container=t,this.width=t.clientWidth,this.height=t.clientHeight||250,this.scene=new _e,this.scene.background=null,this.camera=new d(45,this.width&&this.height?this.width/this.height:1,.1,1e3),this.camera.position.set(2,2,4),this.renderer=new ve({antialias:!0,alpha:!0}),this.renderer.setSize(this.width,this.height),this.renderer.setPixelRatio(window.devicePixelRatio),this.container.appendChild(this.renderer.domElement),this.renderer.domElement.addEventListener(`pointerdown`,e=>e.stopPropagation()),this.renderer.domElement.addEventListener(`mousedown`,e=>e.stopPropagation()),this.controls=new i(this.camera,this.renderer.domElement),this.controls.enableDamping=!0,this.controls.autoRotate=!0,this.controls.autoRotateSpeed=2,this.controls.enableZoom=!0;let n=new oe(0xffffff,2);this.scene.add(n);let r=new u(0xffffff,2.5);r.position.set(5,5,5),this.scene.add(r);let a=new u(0xffffff,1.5);a.position.set(-5,3,-5),this.scene.add(a);let o=new u(0xffffff,1);o.position.set(0,-5,0),this.scene.add(o),this.boundAnimate=this.animate.bind(this),this.animationId=null,this.isVisible=!0,this.start(),this.resizeObserver=new ResizeObserver(()=>this.onResize()),this.resizeObserver.observe(this.container),this.onResize(),this.intersectionObserver=new IntersectionObserver(e=>{e.forEach(e=>{this.isVisible=e.isIntersecting,this.isVisible?this.start():this.stop()})},{threshold:0}),this.intersectionObserver.observe(this.container)}static sharedLoader=null;isDisposed=!1;static getSharedLoader(){if(!e.sharedLoader){let n=new s,r=new t;r.setDecoderPath(`/draco/`),n.setDRACOLoader(r),e.sharedLoader=n}return e.sharedLoader}loadModel(t){if(e.modelCache.has(t)){let n=e.modelCache.get(t);this.displayModel(n.scene.clone())}else e.getSharedLoader().load(t,n=>{e.modelCache.set(t,n),this.isDisposed||this.displayModel(n.scene.clone())},void 0,e=>{this.isDisposed||(console.error(`Error loading 3D model:`,e),this.renderError())})}displayModel(e){let t=this.scene.getObjectByName(`previewModel`);t&&this.scene.remove(t),e.name=`previewModel`;let n=new P().setFromObject(e),r=n.getCenter(new T),i=n.getSize(new T),a=3/Math.max(i.x,i.y,i.z);e.scale.setScalar(a),e.position.sub(r.multiplyScalar(a)),this.scene.add(e)}renderError(){let e=document.createElement(`div`);e.textContent=`Failed to load model`,e.style.color=`red`,e.style.position=`absolute`,e.style.top=`50%`,e.style.left=`50%`,e.style.transform=`translate(-50%, -50%)`,this.container.appendChild(e)}start(){this.animationId||this.animate()}stop(){this.animationId&&=(cancelAnimationFrame(this.animationId),null)}animate(){this.animationId=requestAnimationFrame(this.boundAnimate),this.controls.update(),this.renderer.render(this.scene,this.camera)}onResize(){if(!this.container)return;let e=this.container.clientWidth,t=this.container.clientHeight;e<=0||t<=0||(Math.abs(e-this.width)>1||Math.abs(t-this.height)>1)&&(this.width=e,this.height=t,this.camera.aspect=e/t,this.camera.updateProjectionMatrix(),this.renderer.setSize(e,t))}dispose(){this.isDisposed=!0,this.stop(),this.resizeObserver.disconnect(),this.intersectionObserver.disconnect(),this.controls.dispose(),this.renderer.dispose(),this.renderer.forceContextLoss(),this.container.contains(this.renderer.domElement)&&this.container.removeChild(this.renderer.domElement)}},ub=2e-9,db={},fb=new c,pb=new h,mb=new T,hb=new T,gb=new T,_b=new T,vb=new T,yb=new T(0,0,0),bb=new T(1,0,0),xb=new I,Sb=new h,Cb=new h,wb=new c,Tb=new T(0,0,1),Eb=new T,e8=new T,t8=new T,n8=new T,r8=new T,i8=new T,a8=new T,o8=new T,s8=new T,c8=new h,l8=new h().setFromAxisAngle(new T(0,1,0),Math.PI),u8=new h().setFromUnitVectors(new T(0,1,0),new T(0,0,1)),d8={voyager1:{target:`earth`,modelAlign:u8,spinRpm:0},voyager2:{target:`earth`,modelAlign:u8,spinRpm:0},cassini:{target:`earth`,modelAlign:u8,spinRpm:0},ulysses:{target:`earth`,modelAlign:u8,spinRpm:5},pioneer10:{target:`earth`,modelAlign:l8,spinRpm:4.8},pioneer11:{target:`earth`,modelAlign:l8,spinRpm:4.8},galileo:{target:`earth`,modelAlign:c8,spinRpm:3.15},parkerSolarProbe:{target:`sun`,modelAlign:l8,spinRpm:0},rosetta:{target:`sun`,modelAlign:u8,spinRpm:0},newHorizons:{target:`earth`,modelAlign:u8,spinRpm:0},juno:{target:`earth`,modelAlign:u8,spinRpm:2},teslaRoadster:{target:`tumble`,modelAlign:c8,spinRpm:.21}},f8={target:`earth`,modelAlign:u8,spinRpm:0},p8=0,m8=0,h8=null;function g8(e){window._mainMissionScene=e}var _8={};function v8(e,t){let n=e.clone(!0);n.name=`probe_${t}`,n.updateMatrixWorld(!0);let r=new P().setFromObject(n),i=new T,a=new T;r.getSize(i),r.getCenter(a);let o=Math.max(i.x,i.y,i.z),s=o>1e-6?ub*2/o:ub;n.scale.setScalar(s),n.position.set(-a.x*s,-a.y*s,-a.z*s),n.traverse(e=>{e.frustumCulled=!1;let t=e;if(t.isMesh&&t.material){let e=e=>{let t=e.clone();return(t instanceof we||t instanceof ie)&&(t.map&&!t.emissiveMap?(t.emissiveMap=t.map,t.emissive=new L(0xffffff),t.emissiveIntensity=.42):(t.emissive=t.color?.clone()||new L(0xdde8ff),t.emissiveIntensity=.45)),t};t.material=Array.isArray(t.material)?t.material.map(e):e(t.material)}});let c=new g;return c.name=`probeGroup_${t}`,c.frustumCulled=!1,c.add(n),c}function y8(e,n){let r=window._mainMissionScene;if(!r||db[e])return Promise.resolve();if(_8[e])return _8[e];if(lb.modelCache.has(n)){let t=v8(lb.modelCache.get(n).scene,e);return r.add(t),db[e]=t,Promise.resolve()}let i=new Promise(i=>{let a=new s,o=new t;o.setDecoderPath(`/draco/`),a.setDRACOLoader(o),a.load(n,t=>{if(o.dispose(),!db[e]){lb.modelCache.set(n,t);let i=v8(t.scene,e);r.add(i),db[e]=i}delete _8[e],i()},void 0,t=>{o.dispose(),console.warn(`Failed to load probe model for ${e}:`,t),delete _8[e],i()})});return _8[e]=i,i}function b8(e,t){if(!h8)return null;let n=h8(e,t);if(!n)return null;let r=window.SimulationControl?.universeGroup?.rotation;return r?(n.position.applyEuler(r),n.direction&&n.direction.applyEuler(r).normalize()):U.referencePlane===`Ecliptic`&&(fb.set(V.degToRad(-23.44),0,0),n.position.applyEuler(fb),n.direction&&n.direction.applyEuler(fb).normalize()),n}function x8(e){if(!window._mainMissionScene||!h8)return;let t=e.getTime(),n=window.SimulationControl,r=performance.now();if(m8>0){let e=Math.min((r-m8)*.001,.1),t=U.stop?0:U.simulationSpeed;if(t!==0){let n=Math.sign(t)*Math.min(Math.abs(t),3);p8+=e*n}}m8=r,n?.universeGroup?.quaternion?pb.copy(n.universeGroup.quaternion):U.referencePlane===`Ecliptic`?(fb.set(V.degToRad(-23.44),0,0),pb.setFromEuler(fb)):pb.identity(),mb.set(0,1,0).applyQuaternion(pb).normalize();let i=n?.planets?.find(e=>e.data.name===`Earth`);if(i)gb.copy(i.mesh.position);else{let t=T6(`Earth`,e);gb.set(t.x*50,t.y*50,t.z*50)}if(_b.set(0,0,0),U.coordinateSystem===`Geocentric`||U.coordinateSystem===`Tychonic`)_b.copy(gb);else if(U.coordinateSystem===`Barycentric`){let t=rt(it.SSB,e);_b.set(t.x*50,t.z*50,-t.y*50)}Object.keys(db).forEach(e=>{let n=db[e];if(!n)return;if(!U.showMissions[e]){n.visible=!1;return}let r=b8(e,t);if(r){n.visible=!0;let t=(window.SimulationControl?.controls)?.getVirtualPosition?.();if(t?n.position.subVectors(r.position,t):n.position.copy(r.position),n.frustumCulled=!1,e===`teslaRoadster`){let e=window.SimulationControl;if(e?.planets){let t=e.planets.find(e=>e.data.name===`Tesla Roadster`);if(t?.orbitLine?.geometry){let e=t.orbitLine.geometry.getAttribute(`position`);if(e&&e.count>2){t.mesh.getWorldPosition(Eb),t.orbitLine.parent&&t.orbitLine.parent.updateMatrixWorld(!0),t.orbitLine.updateMatrixWorld(!0),e8.copy(Eb),t.orbitLine.worldToLocal(e8);let r=1/0;for(let t=0;t<e.count;t++){let n=(t+1)%e.count;n8.set(e.getX(t),e.getY(t),e.getZ(t)),r8.set(e.getX(n),e.getY(n),e.getZ(n)),i8.subVectors(r8,n8);let i=i8.length();if(i<1e-10)continue;i8.divideScalar(i),a8.subVectors(e8,n8);let a=Math.max(0,Math.min(i,a8.dot(i8)));o8.copy(n8).addScaledVector(i8,a);let o=e8.distanceToSquared(o8);o<r&&(r=o,t8.copy(o8))}s8.copy(t8),t.orbitLine.localToWorld(s8),n.parent&&n.parent.worldToLocal(s8),n.position.copy(s8)}}}}let i=d8[e]??f8;if(i.target===`tumble`){r.direction&&r.direction.lengthSq()>1e-12?vb.copy(r.direction).normalize():vb.set(0,0,1);let e=Math.abs(vb.dot(mb))>.99?bb:mb;xb.lookAt(vb,yb,e),Sb.setFromRotationMatrix(xb);let t=i.spinRpm*Math.PI*2/60,a=p8*t;wb.set(a*.45,a*.72,a,`YXZ`),Cb.setFromEuler(wb),n.quaternion.copy(Sb).multiply(Cb).multiply(i.modelAlign)}else{i.target===`earth`?hb.copy(gb).sub(_b).applyQuaternion(pb):hb.copy(_b).negate().applyQuaternion(pb),vb.subVectors(hb,r.position),vb.lengthSq()>1e-14?vb.normalize():r.direction&&r.direction.lengthSq()>1e-12?vb.copy(r.direction).normalize():vb.set(0,0,1);let e=Math.abs(vb.dot(mb))>.99?bb:mb;if(xb.lookAt(vb,yb,e),Sb.setFromRotationMatrix(xb),i.spinRpm>0){let e=p8*i.spinRpm*Math.PI*2/60;Cb.setFromAxisAngle(Tb,e),n.quaternion.copy(Sb).multiply(Cb).multiply(i.modelAlign)}else n.quaternion.copy(Sb).multiply(i.modelAlign)}n.matrixAutoUpdate=!1,n.updateMatrix()}else n.visible=!1})}function S8(){ot.forEach(e=>{U.showMissions[e.id]&&!db[e.id]&&e.modelPath&&y8(e.id,e.modelPath)})}function C8(e){let t=db[e];if(!t)return null;let n=ot.find(t=>t.id===e);return n?{mesh:t,data:{id:e,name:n.name,radius:ub},type:`probe`}:null}function w8(e,t){let n=window._mainMissionScene;if(!n||db[e])return;let r=new g;r.name=`probeGroup_${e}`,r.frustumCulled=!1;let i=new g;i.name=`probe_${e}`,i.scale.setScalar(ub);let a=new z(new A(.45,1),new pe({color:t}));a.frustumCulled=!1;let o=new z(new xe(.62,.96,24),new pe({color:0xe6f4ff,side:2}));o.rotation.x=Math.PI/2,o.frustumCulled=!1,i.add(a,o),r.add(i),n.add(r),db[e]=r}async function T8(e){let t=ot.find(t=>t.id===e);if(!t)return!1;U.showMissions[e]=!0;let n=window;n.updateMissions&&n.updateMissions();let r=e===`teslaRoadster`?Promise.resolve(null):Promise.all([S6.load(e),vx(e)]),i;return db[e]?i=Promise.resolve():t.modelPath?i=y8(e,t.modelPath):(w8(e,t.color||65535),i=Promise.resolve()),await Promise.all([r,i]),db[e]||w8(e,t.color||65535),!!db[e]}var E8=null,ex=new S,tx=new I,nx=new c,rx=new h,ix=new T,ax=new T,ox=new m,sx=[-.25,-.08,-.02,-.004,-5e-4,-5e-5,0,5e-5,5e-4,.004,.02,.08,.25];function cx(e,t,n){let r=n-1;if(r<1)return;let i=e.geometry.getAttribute(`instanceStart`)?.data;if(i&&i.stride===6&&i.count===r){let e=i.array;for(let n=0;n<r;n++){let r=n*3,i=r+3,a=n*6;e[a]=t[r],e[a+1]=t[r+1],e[a+2]=t[r+2],e[a+3]=t[i],e[a+4]=t[i+1],e[a+5]=t[i+2]}i.needsUpdate=!0}else e.geometry.setPositions(t.subarray(0,n*3))}function lx(){(function(){if(hx)for(let e of ot)mx.has(e.id)||U.showMissions[e.id]&&!ob[e.id]&&vx(e.id)})(),Object.keys(ob).forEach(e=>{let t=e;ob[e]&&(ob[e].visible=U.showMissions[t])})}typeof window<`u`&&(window.updateMissions=lx);function ux(t,r=!1){!r&&E8!==null?E8=U.coordinateSystem:(E8=U.coordinateSystem,ot.forEach(t=>{let r=ob[t.id];if(!r)return;if(r.userData.hasBinaryData&&r.userData.trajectoryData){let t=[],i=e=>new T(0,0,0),a=r.userData.trajectoryData;if(a)for(let e=0;e<a.length;e++){let n=a[e],r=i(n.date),o=u6(n.pos,r),s=new T(o.x,o.y,o.z);t.push({pos:s,date:n.date})}r.userData.correctedTrajectory=t;let o=new n,s=t.length*3,c=new Float32Array(s),l=0,u=null;if(t.forEach(e=>{u&&e.pos.distanceToSquared(u)<.0025||(c[l++]=e.pos.x,c[l++]=e.pos.y,c[l++]=e.pos.z,u=e.pos)}),l<18)return;let d=c.subarray(0,l);o.setPositions(d),r.geometry.dispose(),r.geometry=o,r.computeLineDistances();let f=0;for(let e=0;e<d.length/3-1;e++){let t=e*3,n=(e+1)*3,r=d[n]-d[t],i=d[n+1]-d[t+1],a=d[n+2]-d[t+2];f+=Math.sqrt(r*r+i*i+a*a)}let p=[0],m=0,h=d.length/3;for(let e=0;e<h-1;e++){let t=e*3,n=(e+1)*3,r=d[n]-d[t],i=d[n+1]-d[t+1],a=d[n+2]-d[t+2],o=Math.sqrt(r*r+i*i+a*a);m+=o,p.push(m)}r.userData.cumulativeDistances=p,r.userData.totalLength=f,r.material instanceof e&&r.material.uniforms.uTotalLength&&(r.material.uniforms.uTotalLength.value=f),o.computeBoundingSphere&&o.computeBoundingSphere(),r.frustumCulled=!1,r.updateMatrix(),r.updateMatrixWorld(!0);return}let i=t.waypoints.map(e=>{let n=new T;if(n=eb(e),e.dist&&t.exit&&!e.body&&!e.customBody&&!e.pos&&(n=E6(t.exit.ra,t.exit.dec).multiplyScalar(e.dist),e.offset)){let t=new T(e.offset.x||0,e.offset.y||0,e.offset.z||0);n.add(t)}return{pos:n,date:new Date(e.date).getTime(),type:C6(e),dist:e.dist}}),a=[],o;for(let e=0;e<i.length;e++){let t=i[e];if(t.type===`interpolate`){let n=a[e-1],r=null;for(let t=e+1;t<i.length;t++)if(i[t].type!==`interpolate`){r=i[t];break}if(n&&r){let e=r.date-n.date,i=(t.date-n.date)/e,o=new T().lerpVectors(n.pos,r.pos,i);a.push({pos:o,date:t.date})}else a.push({pos:new T(0,0,0),date:t.date})}else a.push({pos:t.pos,date:t.date})}try{o=w6(a,12e3)}catch(e){console.warn(`Failed to update path for mission ${t.id}:`,e);return}if(!o||o.length<2)return;let s=[o[0]];for(let e=1;e<o.length;e++){let t=s[s.length-1],n=o[e];v6(t.pos,n.pos)>1e-6&&s.push(n)}if(s.length<2)return;o=s;let c=r.geometry,l=[];o.forEach(e=>{let t=e.pos.x*50,n=e.pos.y*50,r=e.pos.z*50;l.push(t,n,r)}),c.setPositions(l),r.computeLineDistances(),r.userData.trajectoryData=o.map(e=>({pos:{x:e.pos.x*50,y:e.pos.y*50,z:e.pos.z*50},date:e.date})),c.computeBoundingSphere(),r.userData.localOrigin.set(0,0,0),r.position.set(0,0,0),r.userData.totalLength=null}))}function dx(e,t){try{let n=Object.values(ob);if(n.length===0)return;ex.set(window.innerWidth,window.innerHeight);let r=n[0].parent;if(!r||!r.parent)return;let i=r.parent,a=ax.copy(i.position).negate();if(r.position.distanceTo(a)>5e3){r.position.copy(a),r.userData.rebaseCount===void 0&&(r.userData.rebaseCount=0),r.userData.rebaseCount++;let e=r.parent;e&&ux(e,!0)}let o=window.SimulationControl,s=0,c=0,l=0;if(o?.controls?.getVirtualPosition){let e=o.controls.getVirtualPosition();s=e.x,c=e.y,l=e.z}else s=-i.position.x,c=-i.position.y,l=-i.position.z;ix.set(0,0,0);let u=U.coordinateSystem;if(u===`Geocentric`||u===`Tychonic`){let t=o?.planets?.find(e=>e.data.name===`Earth`);if(t)ix.copy(t.mesh.position);else{let t=T6(`Earth`,new Date(e));ix.set(t.x*50,t.y*50,t.z*50)}}else if(u===`Barycentric`){let t=rt(it.SSB,new Date(e));ix.set(t.x*50,t.z*50,-t.y*50)}let f=ix.x,p=ix.y,m=ix.z,h=o?.universeGroup?.quaternion??i.quaternion;h?tx.makeRotationFromQuaternion(h):U.referencePlane===`Ecliptic`?(nx.set(V.degToRad(-23.44),0,0),rx.setFromEuler(nx),tx.makeRotationFromQuaternion(rx)):tx.identity();let g=tx.elements,_=g[0],v=g[1],y=g[2],b=g[4],x=g[5],S=g[6],C=g[8],w=g[9],E=g[10],D=null;t&&(t.updateMatrixWorld(!0),t.matrixWorldInverse.copy(t.matrixWorld).invert(),D=t.matrixWorldInverse.clone(),D.elements[12]=0,D.elements[13]=0,D.elements[14]=0),n.forEach(n=>{let r=n.material;if(r.resolution&&r.resolution.copy(ex),!n.visible)return;let i=n.userData.trajectoryData;if(t&&i&&i.length>=2){let a=n.userData.id,o=i.length,u=-1,h=[],g=0,T=0,O=0,k=!1;if(e>=i[0].date&&e<=i[o-1].date){let t=b8(a,e);if(t){k=!0;let n=0,r=o-2;for(;n<=r;){let t=n+r>>1;i[t].date<=e?(u=t,n=t+1):r=t-1}if(u>=0){let n=i[u].date,r=i[u+1].date,o=r-n,d=t.position.x-s,f=t.position.y-c,p=t.position.z-l;if(g=d,T=f,O=p,d*d+f*f+p*p<4&&o>1e3)for(let t=0;t<sx.length;t++){let i=sx[t];if(i===0)h.push({x:d,y:f,z:p,isProbe:!0});else{let t=e+i*o;if(t>n&&t<r){let e=b8(a,t);e&&h.push({x:e.position.x-s,y:e.position.y-c,z:e.position.z-l})}}}else h.push({x:d,y:f,z:p,isProbe:!0})}}}let A=o+h.length,j=n.userData._posScratch;(!j||j.length<A*3)&&(j=new Float32Array((A+16)*3),n.userData._posScratch=j);let M=0,N=NaN,P=NaN,F=NaN,ee=-1,te=(e,t,n,r=!1)=>{M>0&&Math.abs(e-N)<1e-12&&Math.abs(t-P)<1e-12&&Math.abs(n-F)<1e-12?r&&(ee=M/3-1):(r&&(ee=M/3),j[M++]=e,j[M++]=t,j[M++]=n,N=e,P=t,F=n)};for(let e=0;e<o;e++){let t=i[e].pos,n=t.x-f,r=t.y-p,a=t.z-m;if(te(_*n+b*r+C*a-s,v*n+x*r+w*a-c,y*n+S*r+E*a-l),e===u&&h.length>0)for(let e=0;e<h.length;e++){let t=h[e];te(t.x,t.y,t.z,t.isProbe)}}cx(n,j,M/3),r.uniforms.uViewRotationMatrix&&D&&r.uniforms.uViewRotationMatrix.value.copy(D),r.uniforms.uNearClip&&t instanceof d&&(r.uniforms.uNearClip.value=-t.near*2.5),r.uniforms.uProbeSegmentIndex&&(e<i[0].date?r.uniforms.uProbeSegmentIndex.value=0:e>i[o-1].date?r.uniforms.uProbeSegmentIndex.value=1e9:ee>=0?r.uniforms.uProbeSegmentIndex.value=ee:r.uniforms.uProbeSegmentIndex.value=Math.max(0,u+1));let ne=Math.min(window.devicePixelRatio||1,2);if(r.uniforms.uDpr&&(r.uniforms.uDpr.value=ne),r.uniforms.uProbeScreenPx&&k&&D){if(ox.set(g,T,O,1).applyMatrix4(D).applyMatrix4(t.projectionMatrix),ox.w>1e-12){let e=ox.x/ox.w,t=ox.y/ox.w;Math.abs(e)<4&&Math.abs(t)<4?r.uniforms.uProbeScreenPx.value.set((e*.5+.5)*ex.x*ne,(t*.5+.5)*ex.y*ne):r.uniforms.uProbeScreenPx.value.set(0,0)}else r.uniforms.uProbeScreenPx.value.set(0,0)}}let a=n.userData.startTime,o=n.userData.duration;if(!n.userData.totalLength){let e=0,t=n.userData.trajectoryData;for(let n=1;n<t.length;n++){let r=t[n-1].pos,i=t[n].pos,a=i.x-r.x,o=i.y-r.y,s=i.z-r.z;e+=Math.sqrt(a*a+o*o+s*s)}n.userData.totalLength=e,r.uniforms?.uTotalLength&&(r.uniforms.uTotalLength.value=e)}if(a!==void 0&&o>0){let t=(e-a)/o;if(t=Math.max(0,Math.min(1,t)),r.uniforms?.uCurrentTime){let e=window._mainMissionScene?.getObjectByName(`probe_${n.userData.id}`);if(e&&n.userData.cumulativeDistances){let t=e.position,i=n.userData.trajectoryData,a=window.SimulationControl?.controls?.getVirtualPosition?.()||new T(0,0,0),o=a.x,s=a.y,c=a.z,l=1/0,u=0,d=t.x,f=t.y,p=t.z;for(let e=0;e<i.length;e++){let t=i[e].pos.x-o,n=i[e].pos.y-s,r=i[e].pos.z-c,a=d-t,m=f-n,h=p-r,g=a*a+m*m+h*h;g<l&&(l=g,u=e)}let m=u,h=n.userData.cumulativeDistances,g=h[m],_=l;if(m>0){let e=i[m-1].pos,t=i[m].pos,n=e.x-o,r=e.y-s,a=e.z-c,l=t.x-o,u=t.y-s,v=t.z-c,y=l-n,b=u-r,x=v-a,S=d-n,C=f-r,w=p-a,T=y*y+b*b+x*x,E=T>1e-12?Math.max(0,Math.min(1,(S*y+C*b+w*x)/T)):0,D=n+E*y,O=r+E*b,k=a+E*x,A=d-D,j=f-O,M=p-k,N=A*A+j*j+M*M;N<_&&(_=N,g=h[m-1]+E*Math.sqrt(T))}if(m<i.length-1){let e=i[m].pos,t=i[m+1].pos,n=e.x-o,r=e.y-s,a=e.z-c,l=t.x-o,u=t.y-s,v=t.z-c,y=l-n,b=u-r,x=v-a,S=d-n,C=f-r,w=p-a,T=y*y+b*b+x*x,E=T>1e-12?Math.max(0,Math.min(1,(S*y+C*b+w*x)/T)):0,D=n+E*y,O=r+E*b,k=a+E*x,A=d-D,j=f-O,M=p-k,N=A*A+j*j+M*M;N<=_&&(_=N,g=h[m]+E*Math.sqrt(T))}n.userData.totalLength>0&&(r.uniforms.uCurrentTime.value=g/n.userData.totalLength)}else r.uniforms.uCurrentTime.value=t}}})}catch(e){window._suppressMissionErrors||(console.warn(`Mission update error:`,e),window._suppressMissionErrors=!0)}}var fx=new S(typeof window<`u`?window.innerWidth:1280,typeof window<`u`?window.innerHeight:720);function px(e,t){fx.set(e,t)}var mx=new Set([`teslaRoadster`]),hx=null,gx=null,_x=new Map;async function vx(e){if(mx.has(e))return null;if(ob[e])return ob[e];let t=_x.get(e);if(t)return t;let r=hx,i=ot.find(t=>t.id===e);if(!r||!i)return null;let a=(async()=>{let e=await(gx||=fetch(`data/missions/baking_config.json`).then(e=>e.ok?e.json():{defaultAngle:1,exceptions:{}}).catch(()=>({defaultAngle:1,exceptions:{}}))),t=await S6.load(i.id),a,s;if(t&&(t.length>0&&t.length%7==0&&Math.abs(t[4])<1e3?(s=e.exceptions[i.id]||e.defaultAngle,a=ib(t,s)):console.warn(`Mission ${i.id} has invalid binary data format (not Stride 7). Ignoring.`)),!a){let e=i.waypoints.map(e=>{let t=eb(e),n=C6(e);return{pos:t,date:new Date(e.date).getTime(),type:n,dist:e.dist}}),t=[];for(let n=0;n<e.length;n++){let r=e[n];if(r.pos)t.push({pos:r.pos,date:r.date});else if(r.type===`exit`){if(i.exit){let e=E6(i.exit.ra,i.exit.dec).multiplyScalar(r.dist||0);t.push({pos:e,date:r.date})}else t.push({pos:new T(0,0,0),date:r.date})}else if(r.type===`interpolate`){let i=t[n-1],a=null;for(let t=n+1;t<e.length;t++)if(e[t].type!==`interpolate`){a=e[t];break}if(i&&a){let e=a.date-i.date,n=(r.date-i.date)/e,o=new T().lerpVectors(i.pos,a.pos,n);t.push({pos:o,date:r.date})}else t.push({pos:new T(0,0,0),date:r.date})}else t.push({pos:r.pos,date:r.date})}let n=tb(t,i.waypoints);try{a=w6(n,12e3)}catch(e){return console.warn(`Failed to create path for mission ${i.id}:`,e),null}}if(!a||a.length<2)return null;if(!t){let e=[a[0]];for(let t=1;t<a.length;t++){let n=e[e.length-1],r=a[t];v6(n.pos,r.pos)>1e-10&&e.push(r)}if(e.length<2)return null;a=e}let c=new n,l=a.length,u=new Float32Array(l*3);for(let e=0;e<l;e++){let t=a[e];u[e*3]=t.pos.x*50,u[e*3+1]=t.pos.y*50,u[e*3+2]=t.pos.z*50}c.setPositions(u);let d=s6({color:i.color??0xffffff,linewidth:3,resolution:fx}),f=new o(c,d);f.computeLineDistances(),f.matrixAutoUpdate=!1,f.position.set(0,0,0),f.updateMatrix(),f.updateMatrixWorld(!0);let p=a[0].date,m=a[a.length-1].date,h=m-p;f.userData.id=i.id,f.userData.startTime=p,f.userData.duration=h,f.visible=!!U.showMissions[i.id],f.userData.hasBinaryData=!!t,f.frustumCulled=!1,f.name=`Trajectory: ${i.name}`,f.userData.missionName=i.name,f.userData.pointCount=a.length,f.userData.bakingAngle=s,f.userData.originalPointCount=t?t.length/(t.length%7==0?7:4):a.length,f.userData.dateRange=`${new Date(p).toISOString()} to ${new Date(m).toISOString()}`,f.userData.trajectoryData=a.map(e=>({pos:{x:e.pos.x*50,y:e.pos.y*50,z:e.pos.z*50},date:e.date,v:e.v?{x:e.v.x*50,y:e.v.y*50,z:e.v.z*50}:void 0})),f.userData.localOrigin=new T(0,0,0);let g=[0],_=0;for(let e=0;e<l-1;e++){let t=a[e].pos,n=a[e+1].pos,r=Math.sqrt(((n.x-t.x)*50)**2+((n.y-t.y)*50)**2+((n.z-t.z)*50)**2);_+=r,g.push(_)}f.userData.cumulativeDistances=g,f.userData.totalLength=_;let v=i.waypoints.map(e=>{let t=eb(e),n=e.v?e.v.clone().multiplyScalar(50):void 0;return{pos:t,date:new Date(e.date).getTime(),v:n}}).sort((e,t)=>e.date-t.date);return f.userData.runtimeWaypoints=v,r.add(f),ob[i.id]=f,ux(r,!0),f})().finally(()=>{_x.delete(e)});return _x.set(e,a),a}async function yx(e){hx=e;let t=[];for(let e of ot)mx.has(e.id)||U.showMissions[e.id]&&t.push(vx(e.id));return t.length>0&&(await Promise.all(t),ux(e,!0)),ob}function bx(e,t,n){let r=new se,i=new S;r.params.Line.threshold=.5;let a=a=>{let o=n.getBoundingClientRect();i.x=(a.clientX-o.left)/o.width*2-1,i.y=-((a.clientY-o.top)/o.height)*2+1,r.setFromCamera(i,e);let s=t.children.filter(e=>e.visible),c=r.intersectObjects(s,!1);if(c.length>0){let e=c[0].object.userData.id;if(e){let t=y2.getWindow(`explorer-window`);t&&(y2.showWindow(`explorer-window`),t.controller?.selectTab?.(`missions`));let n=new CustomEvent(`mission-selected`,{detail:{missionId:e}});window.dispatchEvent(n)}}};return n.addEventListener(`click`,a),()=>{n.removeEventListener(`click`,a)}}h8=sb;var xx=24,Sx=2e3,Cx=.35,wx=`whiterabbit:focus-changed`,Z=null,Tx=!1,Ex=!1,e5=!1,t5=null,n5=0,r5=new T,i5=new T,a5=new T,o5=new T,s5=new T,c5=new h,l5=new h,u5=new h,d5=new h,f5=!1,p5=0,m5=[],h5=null;function g5(e){h5=e}function _5(e){m5.includes(e)||m5.push(e)}function v5(){window.dispatchEvent(new CustomEvent(wx))}function y5(e,t,n,r,i){let a=new S,o=new S,s=!1;window.addEventListener(`mousedown`,e=>{if(e.button===2)a.set(e.clientX,e.clientY);else if(e.button===0){let t=e.target;s=!(!t||t.tagName!==`CANVAS`||t.closest(`.ui-window`)||t.closest(`.mini-orrery-container`)),o.set(e.clientX,e.clientY)}}),window.addEventListener(`mouseup`,c=>{if(!Ex){if(c.button===0&&s){if(s=!1,o.distanceTo(new S(c.clientX,c.clientY))<5&&c.detail===1){if(!i6()&&h5?.(c.clientX,c.clientY,e,t,`inspect`))return;if(!i7(c.clientX,c.clientY,e,t,n,r)){let n=wd(c.clientX,c.clientY,e,22);if(n)Td(n,t);else{let n=mg(c.clientX,c.clientY,e,i,t,22);if(n)vg(n,e,t);else{let n=hg(c.clientX,c.clientY,e,i,t,16);if(n)gg(n,e,t);else{let n=Sd(c.clientX,c.clientY,e,18);n&&Td(n,t)}}}}}}else if(c.button===2&&Z&&a.distanceTo(new S(c.clientX,c.clientY))<5){let i=i7(c.clientX,c.clientY,e,t,n,r);i&&(i.mesh===Z.mesh?E5(e,t):e7(i.mesh,e,t))}}}),window.addEventListener(`dblclick`,a=>{if(Ex)return;let o=a.target;if(o&&o.tagName!==`CANVAS`||!i6()&&h5?.(a.clientX,a.clientY,e,t,`focus`))return;let s=i7(a.clientX,a.clientY,e,t,n,r);if(s)S5(s,e,t);else{let n=wd(a.clientX,a.clientY,e,26);if(n)Ed(n,t);else{let n=mg(a.clientX,a.clientY,e,i,t,24);if(n)yg(n,e,t);else{let n=hg(a.clientX,a.clientY,e,i,t,18);if(n)_g(n,e,t);else{let n=Sd(a.clientX,a.clientY,e,20);n?Ed(n,t):Z&&t7(t)}}}}}),window.addEventListener(`keydown`,e=>{e.defaultPrevented||e.key===`Escape`&&(wc(),xc(),Z&&t7(t))})}function b5(e,t){let n=performance.now();if(e5){if(Z&&Z.type!==`star`){let e=null;if(Z.type===`probe`&&Z.data&&Z.data.id){let t=b8(Z.data.id,U.date);t&&(e=t.position)}else e=x5(Z.mesh,t);if(e){let t=e.x-o5.x,n=e.y-o5.y,r=e.z-o5.z,i=t*t+n*n+r*r;i>0&&i<1e12&&(o5.x+=t,o5.y+=n,o5.z+=r,a5.x+=t,a5.y+=n,a5.z+=r)}}let r=n-n5,i=Math.min(r/Sx,1),a=i<.5?2*i*i:1-(-2*i+2)**2/2,o=new T,s=new T,c=r5.distanceTo(a5),l=new T().subVectors(a5,o5),u=l.length();if(u>0&&(c>5e5||Z?.type===`probe`&&c>u*100)){let e=l.clone().normalize(),t=Math.min(c*.25,u*95),n=o5.clone().addScaledVector(e,t);if(i<.48){let e=i/.48,t=e*e*(3-2*e);o.lerpVectors(r5,n,t),s.lerpVectors(i5,o5,Math.min(1,t*1.4))}else{let n=1-(1-(i-.48)/.52)**3,r=t*(u/t)**+n;o.copy(o5).addScaledVector(e,r),s.copy(o5)}}else o.lerpVectors(r5,a5,a),s.lerpVectors(i5,o5,a);if(t.setVirtualPosition&&t.setVirtualTarget?(t.setVirtualPosition(o),t.setVirtualTarget(s)):(e.position.copy(o),t.target.copy(s)),i>=1){if(e5=!1,Z){if(Z.type===`probe`&&Z.data&&Z.data.id){let e=b8(Z.data.id,U.date);e?s5.copy(e.position):s5.copy(x5(Z.mesh,t))}else s5.copy(x5(Z.mesh,t));Z.mesh.updateWorldMatrix(!0,!1),Z.mesh.getWorldQuaternion(c5),f5=!0;let e=Z.data;p5=Z.type===`sun`?U.sunScale:(Z.type===`planet`||Z.type===`moon`)&&!e.isExoplanet?U.planetScale:0}t.resetMomentum&&t.resetMomentum(),t.enabled=!Ex}}else if(Z&&!e5){if(!Z.mesh.visible){t7(t);return}let n;if(Z.type===`probe`&&Z.data&&Z.data.id){let e=b8(Z.data.id,U.date);n=e?e.position.clone():x5(Z.mesh,t)}else n=x5(Z.mesh,t);if(!Ex&&Z.type!==`probe`){let n=Z.data,r=n.radius||5,i=1;Z.type===`sun`?i=U.sunScale:Z.type!==`planet`&&Z.type!==`moon`||n.isExoplanet||(i=U.planetScale);let a=r*i,o=ic(Z.mesh),s=!!o,c=0;c=t.getVirtualPosition&&t.getVirtualTarget?t.getVirtualPosition().distanceTo(t.getVirtualTarget()):e.position.distanceTo(t.target);let l=a*(s&&U.enableS2Terrain?1.007:1.05);if(o&&U.enableS2Terrain&&o.isS2Active()){let t=o.sampleSurfaceRadiusMultiplier(e);if(t){let e=120/t.meanRadiusMeters;l=a*(t.surfaceMult+e)}}if(t.minDistance!==void 0&&(t.minDistance=l),c>0&&c<l&&t.getVirtualPosition&&t.getVirtualTarget&&t.setVirtualPosition){let e=t.getVirtualPosition(),n=t.getVirtualTarget(),r=e.clone().sub(n);r.lengthSq()>1e-24&&(r.normalize().multiplyScalar(l),t.setVirtualPosition(n.clone().add(r)),c=l)}let u=Math.max(0,c-l),f=Math.max(1e-5,u/Math.max(a,1e-12));if(t.scaleFactor!==void 0&&(t.scaleFactor=c<a*2?1+Math.min(.05,Math.max(8e-4,f*.14)):c<a*5?1.05:1.1),t.rotateSpeed!==void 0){let e=typeof window<`u`&&window.innerWidth<=768?.34:.5;t.rotateSpeed=f<1?Math.max(3e-4,e*Math.min(1,f*.72)):e}if(e instanceof d){let t=Math.max(u,Math.max(0,l-a),a*1e-6),n=u<a*.05?Math.min(1e-7,Math.max(1e-11,t*.05)):1e-7;Math.abs(e.near-n)>n*.15&&(e.near=n,e.updateProjectionMatrix())}}else e instanceof d&&e.near>1e-10&&(e.near=1e-10,e.updateProjectionMatrix());let r=new T().subVectors(n,s5);if(r.lengthSq()>0&&r.lengthSq()<1e6){if(t.offsetVirtualCamera)t.offsetVirtualCamera(r);else if(t.setVirtualPosition&&t.getVirtualPosition&&t.getVirtualTarget&&t.setVirtualTarget){let e=t.getVirtualPosition(),n=t.getVirtualTarget();e.add(r),n.add(r),t.setVirtualPosition(e),t.setVirtualTarget(n)}else e.position.add(r),t.target.add(r)}if(s5.copy(n),!Ex&&Z.type!==`probe`&&Z.type!==`star`){let r=Z.data;if(!r.isExoplanet){let i=Z.type===`sun`?U.sunScale:U.planetScale;if(p5>0&&i>0&&Math.abs(i-p5)/p5>1e-4){let a=r.radius||5,o=a*p5,s=a*i,c=i/p5,l=s*(ic(Z.mesh)&&U.enableS2Terrain?1.02:1.08),u=(t.getVirtualPosition?t.getVirtualPosition():e.position.clone()).clone().sub(n),f=u.length();if(f>0){let r=f;if(f<o*80?r=Math.max(f*c,l):f<l*1.4&&(r=l*1.4),Math.abs(r-f)>1e-12){u.multiplyScalar(r/f);let i=n.clone().add(u);if(t.setVirtualPosition&&t.setVirtualTarget?(t.setVirtualPosition(i),t.setVirtualTarget(n)):(e.position.copy(i),t.target.copy(n)),t.minDistance!==void 0&&(t.minDistance=l),e instanceof d){let t=Math.max(0,r-l),n=t>0&&t<1e-4?Math.max(1e-11,t*.08):1e-7;Math.abs(e.near-n)>n*.1&&(e.near=n,e.updateProjectionMatrix())}}}}p5=i}}if(Z.mesh.updateWorldMatrix(!0,!1),Z.mesh.getWorldQuaternion(l5),Tx&&f5&&(u5.copy(c5).invert(),d5.copy(l5).multiply(u5).normalize(),Math.abs(d5.w)<.99999999999)){if(t.rotateVirtualCameraAroundTarget)t.rotateVirtualCameraAroundTarget(d5,n);else{let t=e.position.clone().sub(n).applyQuaternion(d5);e.position.copy(n).add(t),e.up.applyQuaternion(d5).normalize(),e.quaternion.premultiply(d5).normalize()}}c5.copy(l5),f5=!0}}function x5(e,t){if(typeof e.userData?.getVirtualPosition==`function`)return e.userData.getVirtualPosition();let n=new T;return e.getWorldPosition(n),t.localToWorld?t.localToWorld(n):n}function S5(e,t,n,r=Cx,i){if(!e)return;if(xc(),Z&&Z!==e&&(r7(Z),Tx=!1),Z=e,f5=!1,p5=0,e.mesh&&!e.mesh.visible){e.mesh.visible=!0;let t=e.data,n=!1;e.type===`moon`?t?.category===`major`&&!U.showMajorMoons?(U.showMajorMoons=!0,n=!0):t?.category===`small`&&!U.showSmallMoons?(U.showSmallMoons=!0,n=!0):U.showLargestMoons||(U.showLargestMoons=!0,n=!0):t?.type===`dwarf`&&!U.showDwarfPlanets&&(U.showDwarfPlanets=!0,n=!0),n&&typeof window<`u`&&window.dispatchEvent(new CustomEvent(`whiterabbit:display-sync`))}vt(e);let a=!!e.data.isExoplanet,o;if(e.type!==`probe`&&e.type!==`star`&&!a){n7(Z);let t=e.data;t.name&&xt.loadHighRes(t.name)}if(e.type===`probe`&&e.data&&e.data.id){let t=b8(e.data.id,U.date);o=t?t.position.clone():x5(e.mesh,n)}else o=x5(e.mesh,n);let s=e.data,c=s.radius||5,l=1;e.type===`sun`?l=U.sunScale:e.type!==`planet`&&e.type!==`moon`||s.isExoplanet||(l=U.planetScale);let u=c*l,f=t.fov*Math.PI/180,p=u/Math.sin(f*r/2),m;if(e.type===`probe`&&(p=Math.max(p,u*4.5)),W.log(`Focus Debug:`,{name:e.data.name,radius:c,currentScale:l,visualRadius:u,calcDistance:p,screenFraction:r}),e.type===`probe`){let t=b8(e.data.id,U.date),n=new T(0,0,1);t?.direction&&n.copy(t.direction);let r=new T(0,1,0);Math.abs(n.dot(r))>.99&&r.set(1,0,0);let i=new T().crossVectors(n,r).normalize(),a=new T().crossVectors(i,n).normalize(),o=p*.85,s=p*.45,c=p*.28;m=n.clone().multiplyScalar(-o).addScaledVector(i,s).addScaledVector(a,c)}else if(i&&i.lengthSq()>1e-12)m=i.clone().normalize().multiplyScalar(p);else{let e=Math.PI/6;m=new T(p*Math.cos(e),p*Math.sin(e),p*Math.cos(e))}n.getVirtualPosition&&n.getVirtualTarget?(r5.copy(n.getVirtualPosition()),i5.copy(n.getVirtualTarget())):(r5.copy(t.position),i5.copy(n.target)),a5.copy(o).add(m),o5.copy(o),e5=!0,n5=performance.now(),n.enabled=!1,n.enablePan!==void 0&&(n.enablePan=!1),n.scaleFactor!==void 0&&(n.scaleFactor=e.type===`probe`?1.02:1.1),n.rotateSpeed!==void 0&&(n.rotateSpeed=.5);let h=e.data.name||`Object`;n.minDistance!==void 0&&(e.type===`probe`?(n.minDistance=Math.max(u*1.6,3.2e-9),t instanceof d&&t.near>1e-10&&(t.near=1e-10,t.updateProjectionMatrix())):n.minDistance=u*(ic(e.mesh)&&U.enableS2Terrain?1.007:1.05)),Q(h),v5()}function C5(e){return!(!Z||!Tx||e&&Z.mesh!==e)}function w5(e,t=!1){if(!Z)Tx=!1,v5();else{if(Tx=e,e){Z.mesh.updateWorldMatrix(!0,!1),Z.mesh.getWorldQuaternion(c5),f5=!0;let e=Z.data;p5=Z.type===`sun`?U.sunScale:(Z.type===`planet`||Z.type===`moon`)&&!e.isExoplanet?U.planetScale:0}if(!t){let t=Z.data.name||`Object`;Q(e?`${t===`Earth`?`Geostationary`:`Stationary`} Lock: ${t}`:`Free Orbit: ${t}`)}v5()}}function T5(e,t,n){if(Z&&Z.mesh===e.mesh)return w5(!Tx),Tx;S5(e,t,n),Tx=!0,e.mesh.updateWorldMatrix(!0,!1),e.mesh.getWorldQuaternion(c5),f5=!0;let r=e.data.name||`Object`;return Q(`${r===`Earth`?`Geostationary`:`Stationary`}: ${r}`),v5(),!0}function E5(e,t){if(!Z)return;let n=x5(Z.mesh,t),r;r=t.getVirtualTarget?t.getVirtualTarget():t.target.clone(),new T().subVectors(r,n).lengthSq()<1e-4||(t.getVirtualPosition?r5.copy(t.getVirtualPosition()):r5.copy(e.position),i5.copy(r),a5.copy(r5),o5.copy(n),n5=performance.now(),e5=!0,t.enabled=!1,t.scaleFactor!==void 0&&Z.type===`probe`&&(t.scaleFactor=1.02),t.rotateSpeed!==void 0&&(t.rotateSpeed=.05),Q(`View Recentered`))}function e7(e,t,n){let r=x5(e,n);n.getVirtualPosition&&n.getVirtualTarget?(r5.copy(n.getVirtualPosition()),i5.copy(n.getVirtualTarget())):(r5.copy(t.position),i5.copy(n.target)),a5.copy(r5),o5.copy(r),n5=performance.now(),e5=!0,n.enabled=!1,Q(`Looking at Target`)}function t7(e,t=!1){Z&&=(r7(Z),null),f5=Tx=!1,p5=0,v5(),e.enabled=!Ex,e.enablePan!==void 0&&(e.enablePan=!0),e.scaleFactor!==void 0&&(e.scaleFactor=1.1),e.rotateSpeed!==void 0&&(e.rotateSpeed=1),e.minDistance!==void 0&&(e.minDistance=0);let n=[e.object,e._realCamera];for(let e of n)e instanceof d&&e.near!==1e-7&&(e.near=1e-7,e.updateProjectionMatrix());t||Q(`Focus mode deactivated`)}function n7(e){if(!e||!e.mesh||e.originalGeometry)return;let t=e.mesh.geometry;if(t?.userData?.isCutawayGeo||t?.userData?.preserveCustomShape)return;e.originalGeometry=t;let n=e.data.radius||(e.type===`sun`?4.65:5),r=new Ce(n,128,128);e.mesh.geometry=r}function r7(e){if(!e||!e.mesh||!e.originalGeometry)return;let t=e.mesh.geometry;t?.userData?.isCutawayGeo||(t.dispose(),e.mesh.geometry=e.originalGeometry),delete e.originalGeometry}function i7(e,t,n,r,i,a){let o=new se,s=new S;s.x=e/window.innerWidth*2-1,s.y=-(t/window.innerHeight)*2+1,o.setFromCamera(s,n);let c=[],l=new Map;a&&(c.push(a),l.set(a.uuid,{mesh:a,data:{name:`Sun`,radius:4.65},type:`sun`})),i.forEach(e=>{e.mesh?.visible&&(c.push(e.mesh),l.set(e.mesh.uuid,{mesh:e.mesh,data:e.data,type:`planet`}),e.moons?.forEach(e=>{e.mesh?.visible&&(c.push(e.mesh),l.set(e.mesh.uuid,{mesh:e.mesh,data:e.data,type:`moon`}))}))});let u=[];for(let e of m5)for(let t of e())t.mesh?.visible&&(t.mesh.updateWorldMatrix(!0,!1),u.push(t),c.push(t.mesh),l.set(t.mesh.uuid,t));let d=o.intersectObjects(c,!1);if(d.length>0){let r=d[0].distance,i=l.get(d[0].object.uuid)||null;if(i&&!u.includes(i)&&u.length>0){let i=null,a=18,o=new T,s=new T;for(let c of u){if(c.mesh.getWorldPosition(o),o.distanceTo(n.position)>r*1.035||(s.copy(o).project(n),s.z<-1||s.z>1))continue;let l=(s.x*.5+.5)*window.innerWidth,u=(-s.y*.5+.5)*window.innerHeight,d=Math.hypot(e-l,t-u);d<a&&(a=d,i=c)}if(i)return i}return i}let f=r.getVirtualPosition?.();if(f&&f.length()>316205.37586072163)return null;let p=null,m=xx,h=(r,i,a)=>{if(!r||!r.position||!r.visible)return;let o=new T;r.getWorldPosition(o);let s=o.clone().project(n);if(s.z>1||s.z<-1)return;let c=(s.x*.5+.5)*window.innerWidth,l=(-(s.y*.5)+.5)*window.innerHeight,u=e-c,d=t-l,f=Math.sqrt(u*u+d*d);f<m&&(m=f,p={mesh:r,data:i,type:a})};a&&h(a,{name:`Sun`,radius:4.65},`sun`),i.forEach(e=>{h(e.mesh,e.data,`planet`),e.moons?.forEach(e=>{h(e.mesh,e.data,`moon`)})});for(let e of u)h(e.mesh,e.data,e.type);return p}function Q(e){let t=document.getElementById(`focus-notification`);t||(t=document.createElement(`div`),t.id=`focus-notification`,t.style.cssText=`
            position: fixed;
            top: 58px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(6, 10, 18, 0.84);
            border: 1px solid rgba(130, 190, 255, 0.22);
            color: #eaf4ff;
            padding: 8px 18px;
            border-radius: 999px;
            font-family: var(--font-family, 'Inter', sans-serif);
            font-size: 12.5px;
            letter-spacing: 0.02em;
            z-index: 2100;
            pointer-events: none;
            opacity: 0;
            transition: opacity 0.22s ease;
            box-shadow: 0 4px 18px rgba(0, 0, 0, 0.45);
        `,document.body.appendChild(t)),t.textContent=e,t.style.opacity=`1`,t5!==null&&window.clearTimeout(t5),t5=window.setTimeout(()=>{t&&(t.style.opacity=`0`),t5=null},2100)}function a7(e){Ex=e}function o7(){return e5}function s7(e){if(e5){if(e5=!1,Z){if(Z.type===`probe`&&Z.data&&Z.data.id){let t=b8(Z.data.id,U.date);t?s5.copy(t.position):s5.copy(x5(Z.mesh,e))}else s5.copy(x5(Z.mesh,e));Z.mesh.updateWorldMatrix(!0,!1),Z.mesh.getWorldQuaternion(c5),f5=!0;let t=Z.data;p5=Z.type===`sun`?U.sunScale:(Z.type===`planet`||Z.type===`moon`)&&!t.isExoplanet?U.planetScale:0}e.resetMomentum?.(),e.enabled=!Ex}}function c7(e,t){if(!Z||Z.type===`probe`||Z.type===`star`)return null;let n=Z.data,r=n.radius||5,i=1;Z.type===`sun`?i=U.sunScale:Z.type!==`planet`&&Z.type!==`moon`||n.isExoplanet||(i=U.planetScale);let a=Math.max(r*i,1e-12),o=x5(Z.mesh,t),s=(t.getVirtualPosition?t.getVirtualPosition():e.position.clone()).clone().sub(o),c=s.length(),l=c>1e-12?s.clone().divideScalar(c):new T(0,1,0),u=ic(Z.mesh),d=!!u,f=Z.type===`sun`?69634e4:typeof n.radius==`number`&&n.radius>0?n.radius*6371e3:6371e3,p=a*(d&&U.enableS2Terrain?1.001:1.01);if(u&&U.enableS2Terrain&&u.isS2Active()){let t=u.sampleSurfaceRadiusMultiplier(e);t&&(f=t.meanRadiusMeters,p=a*t.surfaceMult)}else{let e=n.realRadiusKm;typeof e==`number`&&e>0&&(f=e*1e3)}let m=Math.max(0,c-p),h=m/a*f;return{bodyCenter:o,visualRadius:a,localSurfaceRadius:p,meanRadiusMeters:f,altitudeScene:m,altitudeMeters:h,surfaceNormal:l,hasS2Globe:d}}function l7(){return Z!==null}function $(){return Z}export{y2 as $,iu as $n,Sn as $r,m0 as $t,o6 as A,Sp as An,fi as Ar,x0 as At,C4 as B,mf as Bn,ra as Br,iv as Bt,g8 as C,H as Ci,oh as Cn,wa as Cr,wv as Ct,sb as D,am as Dn,Ca as Dr,fy as Dt,lb as E,ym as En,ba as Er,ly as Et,s3 as F,_f as Fn,Si as Fr,E0 as Ft,b2 as G,Sd as Gn,ur as Gr,i0 as Gt,w4 as H,ff as Hn,G as Hr,ov as Ht,a3 as I,Cf as In,ea as Ir,ev as It,T2 as J,od as Jn,hr as Jr,a0 as Jt,w2 as K,df as Kn,cr as Kr,_0 as Kt,c3 as L,bf as Ln,wi as Lr,tv as Lt,i6 as M,hp as Mn,aa as Mr,rv as Mt,a6 as N,np as Nn,xi as Nr,w0 as Nt,S6 as O,bp as On,xa as Or,y0 as Ot,f3 as P,mp as Pn,Ci as Pr,T0 as Pt,g2 as Q,nu as Qn,er as Qr,p0 as Qt,E4 as R,pf as Rn,na as Rr,nv as Rt,C8 as S,ot as Si,ah as Sn,io as Sr,iy as St,x8 as T,bm as Tn,pa as Tr,cy as Tt,x4 as U,vd as Un,tr as Ur,sv as Ut,S4 as V,lf as Vn,ta as Vr,av as Vt,m4 as W,wd as Wn,dr as Wr,cv as Wt,_2 as X,xu as Xn,rr as Xr,s0 as Xt,E2 as Y,yu as Yn,or as Yr,o0 as Yt,v2 as Z,gu as Zn,ar as Zr,u0 as Zt,px as _,pt as _i,tg as _n,fo as _r,Cv as _t,c7 as a,yn as ai,d1 as an,tl as ar,vy as at,lx as b,ft as bi,_h as bn,ao as br,ay as bt,C5 as c,un as ci,i1 as cn,dc as cr,yv as ct,Q as d,nn as di,Eg as dn,ic as dr,ey as dt,bn as ei,c0 as en,ul as er,l2 as et,T5 as f,wt as fi,pg as fn,Eo as fr,Tv as ft,yx as g,mt as gi,ng as gn,bo as gr,oy as gt,vx as h,xt as hi,hg as hn,wo as hr,uy as ht,$ as i,_n as ii,u1 as in,xc as ir,by as it,r6 as j,fp as jn,ia as jr,S0 as jt,p3 as k,xp as kn,Sa as kr,b0 as kt,w5 as l,dn as li,C_ as ln,Es as lr,sy as lt,bx as m,rn as mi,mg as mn,oc as mr,my as mt,t7 as n,gn as ni,y1 as nn,uc as nr,Cy as nt,o7 as o,ln as oi,t_ as on,yc as or,vv as ot,b5 as p,cn as pi,fg as pn,rc as pr,ry as pt,e4 as q,dd as qn,lr as qr,l0 as qt,S5 as r,vn as ri,a1 as rn,ol as rr,xy as rt,l7 as s,an as si,p_ as sn,Tc as sr,gy as st,wx as t,hn as ti,h0 as tn,_c as tr,h2 as tt,y5 as u,tn as ui,b_ as un,ac as ur,hy as ut,ux as v,bt as vi,Eh as vn,co as vr,ty as vt,S8 as w,U as wi,ih as wn,ya as wr,py as wt,T8 as x,W as xi,th as xn,oa as xr,Ev as xt,dx as y,_t as yi,hh as yn,oo as yr,ny as yt,T4 as z,gf as zn,Ei as zr,C0 as zt};