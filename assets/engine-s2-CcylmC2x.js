import{a as e,c as t,i as n,l as r,n as i,o as a,r as o,s}from"./vendor-three-addons-tZGXO-ci.js";import{$ as c,A as l,At as u,Cn as d,Ct as f,Dt as p,E as m,M as h,Mn as g,Nn as _,Nt as v,O as y,P as b,Sn as x,T as S,Tt as C,X as w,an as T,b as E,c as D,ct as O,d as ee,dn as k,dt as A,et as j,f as M,fn as N,ft as P,gn as F,gt as te,h as I,i as ne,in as re,j as ie,jn as L,kt as ae,l as R,lt as oe,mt as se,nn as ce,p as z,pt as le,r as ue,rn as de,s as fe,tt as pe,u as me,un as he,ut as B,w as ge,zt as _e}from"./vendor-three-core-BTzO6H3i.js";import{g as et,h as tt,i as nt,t as rt}from"./vendor-astronomy-QRevoaDx.js";var it=0x9d5e22,V={speedExponent:0,simulationSpeed:1,planetScale:1,sunScale:1,capMoonOrbits:!0,capMagneticFields:!0,starBrightness:.6,starSaturation:.3,magnitudeLimit:6,showMilkyWay:!0,milkyWayBrightness:.45,showDeepSky:!1,enableProperMotion:!0,gamma:1,showOrbits:!0,showSunOrbits:!0,showPlanetOrbits:!0,showDwarfPlanetOrbits:!0,showMoonOrbits:!0,orbitTrailLength:.62,showAxes:!1,objectInfoMode:`window`,coordinateSystem:`Heliocentric`,referencePlane:`Ecliptic`,showZodiacs:!1,showConstellations:!1,showAsterisms:!1,showZodiacSigns:!1,showHabitableZone:!1,showMagneticFields:!1,showSunMagneticFieldBasic:!1,showSunMagneticField:!1,showPlanetColors:!1,showDwarfPlanetColors:!1,showSun:!0,showPlanets:!0,showLargestMoons:!0,showMajorMoons:!1,showSmallMoons:!1,showDwarfPlanets:!1,enableS2Terrain:!0,earthClouds:!0,earthCloudShadows:!0,earthLiveClouds:!1,earthSeasons:!0,earthNightLights:!0,earthAtmosphere:!0,earthBorders:!1,earthSubNations:!1,earthDistricts:!1,earthCapitalFlags:!1,earthCutaway:!1,eclipseShadowMode:`realistic`,showNomenclature:!1,showSmallBodies:!1,showEarthConstellations:!1,showExoplanets:!1,showSpacecraftFleets:!0,showSpacecraftTrails:!0,showExtragalactic:!0,showExtragalacticLabels:!1,showPlanetNine:!1,showHeliosphere:!1,showOortCloud:!1,showEarthDebris:!1,showCosmicWeb:!1,showRealGalaxies:!0,showGaiaQuasars:!0,enableProceduralGalaxies:!0,showCmbHorizon:!0,enableDr4SkyStreaming:!0,enableDr4LiveCone:!0,enableDr4Octree:!0,enableBinaryStarOrbits:!0,enableProceduralGalaxyStars:!0,showFPS:!1,showMissions:{voyager1:!1,voyager2:!1,pioneer10:!1,pioneer11:!1,galileo:!1,cassini:!1,newHorizons:!1,parkerSolarProbe:!1,juno:!1,rosetta:!1,ulysses:!1,teslaRoadster:!1,europaClipper:!1,juice:!1,psyche:!1,bepiColombo:!1,lucy:!1,osirisApex:!1,hera:!1,solarOrbiter:!1,apollo11:!1,dawn:!1,messenger:!1,hayabusa2:!1},date:new Date,stop:!1,music:{enabled:!1,volume:.5,playlist:[],currentTrackName:`---`,shuffle:!1},debug:!1},at={"67P":{a:3.46,e:.641,i:7.04,Omega:50.1,w:12.7,M:303.7},Ulysses:{a:3.37,e:.603,i:79.1,Omega:337.2,w:22.4,M:0},Arrokoth:{a:44.58,e:.042,i:2.45,Omega:293,w:323,M:0},Gaspra:{a:2.21,e:.173,i:4.11,Omega:252.99,w:129.88,M:173.1,epoch:2460200.5},Ida:{a:2.861,e:.0444,i:1.13,Omega:323.59,w:113.88,M:205.36,epoch:2460200.5},Steins:{a:2.363,e:.146,i:9.94,Omega:55.37,w:251.08,M:182.24,epoch:2458200.5},Lutetia:{a:2.436,e:.164,i:3.06,Omega:80.84,w:250.3,M:38.89,epoch:2460200.5},"Tesla Roadster":{a:1.3249,e:.25855,i:1.088,Omega:317.35,w:177.32,M:355,epoch:2458164.5},Psyche:{a:2.923,e:.134,i:3.096,Omega:150.03,w:228.05,M:192.4,epoch:2460600.5},Bennu:{a:1.1264,e:.2037,i:6.035,Omega:2.06,w:66.22,M:101.7,epoch:2458455.5},Apophis:{a:.9224,e:.1912,i:3.331,Omega:204.45,w:126.4,M:238.1,epoch:2460600.5},Ryugu:{a:1.1896,e:.1903,i:5.884,Omega:251.62,w:211.43,M:255.1,epoch:2458296.5},Didymos:{a:1.6442,e:.3838,i:3.408,Omega:73.19,w:319.32,M:310.2,epoch:2460600.5},Eurybates:{a:5.195,e:.089,i:8.05,Omega:43.55,w:27.14,M:155,epoch:2460600.5},Vesta:{a:2.3615,e:.0887,i:7.14,Omega:103.85,w:151.2,M:20.9,epoch:2455758.5},Ceres:{a:2.7675,e:.0758,i:10.59,Omega:80.33,w:72.59,M:95.99,epoch:2457087.5},SolarOrbiter:{a:.65,e:.56,i:24,Omega:132,w:80,M:40,epoch:2460600.5}},ot=[{id:`voyager1`,name:`Voyager 1`,launchYear:1977,agency:`NASA`,color:65535,summary:`Launched in 1977, Voyager 1 is the farthest human-made object from Earth. After visiting Jupiter and Saturn, it crossed the heliopause in 2012, becoming the first spacecraft to enter interstellar space.`,image:`assets/missions/voyager.jpg`,modelPath:`assets/models/voyager.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Voyager_1`,exit:{ra:17.2,dec:12.1},timeline:[{date:`1977-09-05T13:59:25Z`,label:`Launch`},{date:`1979-03-05`,label:`Jupiter Flyby`},{date:`1980-11-12`,label:`Saturn Flyby`},{date:`1990-02-14`,label:`Pale Blue Dot`},{date:`2012-08-25`,label:`Interstellar Space`}],waypoints:[{date:`1977-09-05T13:59:25Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`1979-03-05`,body:`Jupiter`,offset:{x:.0028,y:.001,z:0}},{date:`1980-11-12`,body:`Saturn`,offset:{x:.0012,y:5e-4,z:2e-4}},{date:`1990-02-14`,dist:40.11,label:`Pale Blue Dot`},{date:`2004-12-16`,dist:94,label:`Termination Shock`},{date:`2012-08-25`,dist:121,label:`Heliopause`},{date:`2024-01-01`,dist:162,label:`Current`},{date:`2050-01-01`,dist:255,label:`Future`}]},{id:`voyager2`,name:`Voyager 2`,launchYear:1977,agency:`NASA`,color:0xff00ff,summary:`Voyager 2 is the only spacecraft to have visited Uranus and Neptune. Launched shortly before Voyager 1, it completed the "Grand Tour" of the outer solar system and entered interstellar space in 2018.`,image:`assets/missions/voyager.jpg`,modelPath:`assets/models/voyager.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Voyager_2`,exit:{ra:20,dec:-60},timeline:[{date:`1977-08-20T15:32:33Z`,label:`Launch`},{date:`1979-07-09`,label:`Jupiter Flyby`},{date:`1981-08-25`,label:`Saturn Flyby`},{date:`1986-01-24`,label:`Uranus Flyby`},{date:`1989-08-25`,label:`Neptune Flyby`},{date:`2018-11-05`,label:`Interstellar Space`}],waypoints:[{date:`1977-08-20T15:32:33Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`1979-07-09`,body:`Jupiter`,offset:{x:.005,y:0,z:0}},{date:`1981-08-25`,body:`Saturn`,offset:{x:0,y:.0011,z:5e-4}},{date:`1986-01-24`,body:`Uranus`,offset:{x:.001,y:5e-4,z:0}},{date:`1989-08-25`,body:`Neptune`,offset:{x:5e-4,y:2e-4,z:0}},{date:`2007-08-30`,dist:84,label:`Termination Shock`},{date:`2018-11-05`,dist:119,label:`Heliopause`},{date:`2024-01-01`,dist:136,label:`Current`},{date:`2050-01-01`,dist:215,label:`Future`}]},{id:`pioneer10`,name:`Pioneer 10`,launchYear:1972,agency:`NASA`,color:0xffa500,summary:`Pioneer 10 was the first spacecraft to travel through the asteroid belt and visit Jupiter. It sent back the first close-up images of the giant planet and carried a famous golden plaque with a message for extraterrestrial life.`,image:`assets/missions/pioneer.jpg`,modelPath:`assets/models/pioneer_10.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Pioneer_10`,exit:{ra:5.2,dec:26},timeline:[{date:`1972-03-03T02:04:43Z`,label:`Launch`},{date:`1973-12-04`,label:`Jupiter Flyby`},{date:`1983-06-13`,label:`Neptune Orbit`},{date:`2003-01-23`,label:`End of Mission (Signal Lost)`}],waypoints:[{date:`1972-03-03T02:04:43Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`1973-12-04`,body:`Jupiter`,offset:{x:9e-4,y:0,z:0}},{date:`1976-01-01`,dist:9.5,label:`Saturn Orbit`},{date:`1983-06-13`,dist:30.1,label:`Neptune Orbit`},{date:`2003-01-23`,dist:80,label:`End of Comms`},{date:`2024-01-01`,dist:135,label:`Current`},{date:`2050-01-01`,dist:200,label:`Future`}]},{id:`pioneer11`,name:`Pioneer 11`,launchYear:1973,agency:`NASA`,color:65280,summary:`Pioneer 11 was the second mission to investigate Jupiter and the outer solar system and the first to explore Saturn and its main rings.`,image:`assets/missions/pioneer.jpg`,modelPath:`assets/models/pioneer_10.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Pioneer_11`,exit:{ra:18.8,dec:-8},timeline:[{date:`1973-04-06T02:25:45Z`,label:`Launch`},{date:`1974-12-02`,label:`Jupiter Flyby`},{date:`1979-09-01`,label:`Saturn Flyby`},{date:`1995-11-24`,label:`End of Mission (Signal Lost)`}],waypoints:[{date:`1973-04-06T02:25:45Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`1974-12-02`,body:`Jupiter`,offset:{x:28e-5,y:4e-4,z:0}},{date:`1979-09-01`,body:`Saturn`,offset:{x:14e-5,y:1e-4,z:1e-4}},{date:`1995-11-24`,dist:44,label:`End of Comms`},{date:`2024-01-01`,dist:113,label:`Current`},{date:`2050-01-01`,dist:175,label:`Future`}]},{id:`galileo`,name:`Galileo`,launchYear:1989,agency:`NASA`,color:0xffd700,summary:`Galileo was an unmanned spacecraft that studied the planet Jupiter and its moons, as well as several other Solar System bodies. It was the first spacecraft to orbit an outer planet.`,image:`assets/missions/galileo.jpg`,modelPath:`assets/models/Galileo.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Galileo_(spacecraft)`,timeline:[{date:`1989-10-19T01:29:34Z`,label:`Launch`},{date:`1990-02-10`,label:`Venus Flyby`},{date:`1990-12-08`,label:`Earth Flyby 1`},{date:`1991-10-29`,label:`Gaspra Flyby`},{date:`1992-12-08`,label:`Earth Flyby 2`},{date:`1993-08-28`,label:`Ida Flyby`},{date:`1995-12-07`,label:`Jupiter Arrival`},{date:`2003-09-21`,label:`Impact into Jupiter`}],waypoints:[{date:`1989-10-19T01:29:34Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`1990-02-10`,body:`Venus`,offset:{x:11e-5,y:0,z:0}},{date:`1990-12-08`,body:`Earth`,offset:{x:5e-5,y:0,z:0}},{date:`1991-10-29`,customBody:`Gaspra`,label:`Gaspra`},{date:`1992-12-08`,body:`Earth`,offset:{x:45e-6,y:0,z:1e-5}},{date:`1993-08-28`,customBody:`Ida`,label:`Ida`},{date:`1995-12-07`,body:`Jupiter`,offset:{x:.003,y:0,z:0}},{date:`2003-09-21`,body:`Jupiter`,label:`Impact`}]},{id:`cassini`,name:`Cassini`,launchYear:1997,agency:`NASA/ESA/ASI`,color:35071,summary:`Cassini-Huygens was a collaboration between NASA, ESA, and ASI to send a probe to study the planet Saturn and its system, including its rings and natural satellites.`,image:`assets/missions/cassini.jpg`,modelPath:`assets/models/cassini.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Cassini%E2%80%93Huygens`,timeline:[{date:`1997-10-15T09:27:12Z`,label:`Launch`},{date:`1998-04-26`,label:`Venus Flyby 1`},{date:`1999-06-24`,label:`Venus Flyby 2`},{date:`1999-08-18`,label:`Earth Flyby`},{date:`2000-12-30`,label:`Jupiter Flyby`},{date:`2004-07-01`,label:`Saturn Arrival`},{date:`2017-09-15`,label:`Grand Finale`}],waypoints:[{date:`1997-10-15T09:27:12Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`1998-04-26`,body:`Venus`,offset:{x:42e-6,y:1e-5,z:0}},{date:`1999-06-24`,body:`Venus`,offset:{x:44e-6,y:1e-5,z:0}},{date:`1999-08-18`,body:`Earth`,offset:{x:5e-5,y:1e-5,z:0}},{date:`2000-12-30`,body:`Jupiter`,offset:{x:.065,y:.01,z:0}},{date:`2004-07-01`,body:`Saturn`,offset:{x:5e-4,y:0,z:0}},{date:`2017-09-15`,body:`Saturn`,label:`Grand Finale`}]},{id:`newHorizons`,name:`New Horizons`,launchYear:2006,agency:`NASA`,color:0xffffff,summary:`New Horizons performed the first flyby of Pluto in 2015 and the first flyby of a Kuiper Belt object (Arrokoth) in 2019.`,image:`assets/missions/new_horizons.jpg`,wikiUrl:`https://en.wikipedia.org/wiki/New_Horizons`,exit:{ra:19.9,dec:-20},timeline:[{date:`2006-01-19T19:51:19Z`,label:`Launch`},{date:`2007-02-28`,label:`Jupiter Flyby`},{date:`2015-07-14`,label:`Pluto Flyby`},{date:`2019-01-01`,label:`Arrokoth Flyby`}],waypoints:[{date:`2006-01-19T19:51:19Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`2007-02-28`,body:`Jupiter`,offset:{x:.002,y:0,z:0}},{date:`2015-07-14`,body:`Pluto`,offset:{x:1e-4,y:0,z:0}},{date:`2019-01-01`,customBody:`Arrokoth`},{date:`2024-01-01`,dist:58,label:`Current`},{date:`2050-01-01`,dist:140,label:`Future`}]},{id:`parkerSolarProbe`,name:`Parker Solar Probe`,launchYear:2018,agency:`NASA`,color:0xff4500,summary:`Parker Solar Probe is a NASA robotic spacecraft launched in 2018, with the mission of making observations of the outer corona of the Sun.`,image:`assets/missions/parker.jpg`,modelPath:`assets/models/parker_solar_probe.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Parker_Solar_Probe`,timeline:[{date:`2018-08-12T08:16:24Z`,label:`Launch`},{date:`2018-10-03`,label:`Venus Flyby 1`},{date:`2018-11-06`,label:`First Perihelion`},{date:`2024-12-24`,label:`Closest Approach`}],waypoints:[{date:`2018-08-12T08:16:24Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`2018-10-03`,body:`Venus`},{date:`2018-11-06`,label:`Perihelion 1`,pos:new g(.16,0,0)},{date:`2019-12-26`,body:`Venus`},{date:`2020-07-11`,body:`Venus`},{date:`2021-02-20`,body:`Venus`},{date:`2021-10-16`,body:`Venus`},{date:`2023-08-21`,body:`Venus`},{date:`2024-11-06`,body:`Venus`},{date:`2024-12-24`,label:`Closest`,pos:new g(.04,0,0)}]},{id:`juno`,name:`Juno`,launchYear:2011,agency:`NASA`,color:0xff69b4,summary:`Juno is a NASA space probe orbiting the planet Jupiter. It was built by Lockheed Martin and is operated by NASA's Jet Propulsion Laboratory.`,image:`assets/missions/juno.jpg`,wikiUrl:`https://en.wikipedia.org/wiki/Juno_(spacecraft)`,timeline:[{date:`2011-08-05T17:19:13Z`,label:`Launch`},{date:`2013-10-09`,label:`Earth Flyby`},{date:`2016-07-04`,label:`Jupiter Arrival`},{date:`2021-06-07`,label:`Ganymede Flyby`},{date:`2022-09-29`,label:`Europa Flyby`}],waypoints:[{date:`2011-08-05T17:19:13Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`2013-10-09`,body:`Earth`,offset:{x:46e-6,y:0,z:1e-5}},{date:`2016-07-04`,body:`Jupiter`},{date:`2021-06-07`,body:`Jupiter`,label:`Ganymede Flyby`},{date:`2022-09-29`,body:`Jupiter`,label:`Europa Flyby`},{date:`2023-12-30`,body:`Jupiter`,label:`Io Flyby`},{date:`2024-01-01`,body:`Jupiter`}]},{id:`rosetta`,name:`Rosetta`,launchYear:2004,agency:`ESA`,color:9055202,summary:`Rosetta was a space probe built by the European Space Agency which performed a detailed study of comet 67P/Churyumov–Gerasimenko.`,image:`assets/missions/rosetta.jpg`,modelPath:`assets/models/ibex.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Rosetta_(spacecraft)`,timeline:[{date:`2004-03-02T09:27:00Z`,label:`Launch`},{date:`2005-03-04`,label:`Earth Flyby 1`},{date:`2007-02-25`,label:`Mars Flyby`},{date:`2007-11-13`,label:`Earth Flyby 2`},{date:`2008-09-05`,label:`Steins Flyby`},{date:`2009-11-13`,label:`Earth Flyby 3`},{date:`2010-07-10`,label:`Lutetia Flyby`},{date:`2014-08-06`,label:`Comet Arrival`},{date:`2016-09-30`,label:`End of Mission`}],waypoints:[{date:`2004-03-02T09:27:00Z`,body:`Earth`,lat:5.2,lon:-52.7},{date:`2005-03-04`,body:`Earth`,offset:{x:55e-6,y:0,z:0}},{date:`2007-02-25`,body:`Mars`,offset:{x:25e-6,y:0,z:0}},{date:`2007-11-13`,body:`Earth`,offset:{x:78e-6,y:0,z:0}},{date:`2008-09-05`,customBody:`Steins`},{date:`2009-11-13`,body:`Earth`,offset:{x:59e-6,y:0,z:0}},{date:`2010-07-10`,customBody:`Lutetia`},{date:`2014-08-06`,customBody:`67P`},{date:`2016-09-30`,customBody:`67P`}]},{id:`ulysses`,name:`Ulysses`,launchYear:1990,agency:`NASA/ESA`,color:0xffff00,summary:`Ulysses was a robotic space probe designed to study the Sun at all latitudes. It used a gravity assist from Jupiter to leave the ecliptic plane.`,image:`assets/missions/ulysses.jpg`,modelPath:`assets/models/Ulysses.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Ulysses_(spacecraft)`,timeline:[{date:`1990-10-06T19:05:00Z`,label:`Launch`},{date:`1992-02-08`,label:`Jupiter Flyby`},{date:`1994-06-26`,label:`South Pole Pass 1`},{date:`1995-06-19`,label:`North Pole Pass 1`},{date:`2009-06-30`,label:`End of Mission`}],waypoints:[{date:`1990-10-06T19:05:00Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`1992-02-08`,body:`Jupiter`,offset:{x:.0025,y:.001,z:.001}},{date:`1994-06-26`,customBody:`Ulysses`},{date:`1995-06-19`,customBody:`Ulysses`},{date:`2000-09-08`,customBody:`Ulysses`},{date:`2001-08-31`,customBody:`Ulysses`},{date:`2007-02-07`,customBody:`Ulysses`},{date:`2008-01-14`,customBody:`Ulysses`},{date:`2009-06-30`,customBody:`Ulysses`}]},{id:`teslaRoadster`,name:`Tesla Roadster`,launchYear:2018,agency:`SpaceX`,color:0xe31937,summary:`Elon Musk's personal Tesla Roadster, served as the dummy payload for the February 2018 Falcon Heavy test flight and is now an artificial satellite of the Sun. 'Starman', a mannequin dressed in a spacesuit, occupies the driver's seat.`,image:`assets/missions/tesla_roadster.jpg`,modelPath:`assets/models/tesla_roadster.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Elon_Musk%27s_Tesla_Roadster`,timeline:[{date:`2018-02-06T20:45:00Z`,label:`Launch`},{date:`2018-02-08`,label:`Moon Flyby`},{date:`2020-10-07`,label:`Mars Flyby`},{date:`2035-04-22`,label:`Mars Flyby`},{date:`2047-01-11`,label:`Earth Flyby`},{date:`2050-03-19`,label:`Earth Flyby`},{date:`2052-09-05`,label:`Mars Flyby`},{date:`2067-04-15`,label:`Mars Flyby`},{date:`2084-09-17`,label:`Mars Flyby`},{date:`2085-01-01`,label:`Earth Flyby`},{date:`2088-03-09`,label:`Earth Flyby`}],waypoints:[{date:`2018-02-06T20:45:00Z`,body:`Earth`,lat:28.5,lon:-80.5},{date:`2018-02-08`,body:`Moon`,offset:{x:9e-4,y:1e-4,z:0}},{date:`2020-10-07`,body:`Mars`,offset:{x:.05,y:0,z:0}},{date:`2024-01-01`,dist:1.5,label:`Current`}]},{id:`europaClipper`,name:`Europa Clipper`,launchYear:2024,agency:`NASA`,color:3725823,summary:`Launched in October 2024 on a Falcon Heavy, NASA’s largest planetary science spacecraft will arrive at Jupiter in April 2030 to conduct nearly 50 close flybys of the icy ocean moon Europa.`,image:`assets/missions/galileo.jpg`,modelPath:`assets/models/juno.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Europa_Clipper`,timeline:[{date:`2024-10-14T16:06:00Z`,label:`Launch`},{date:`2025-03-01`,label:`Mars Gravity Assist`},{date:`2026-12-03`,label:`Earth Gravity Assist`},{date:`2030-04-11`,label:`Jupiter Orbit Insertion`},{date:`2034-06-01`,label:`Europa Flyby Campaign`}],waypoints:[{date:`2024-10-14T16:06:00Z`,body:`Earth`,lat:28.5,lon:-80.6},{date:`2025-03-01`,body:`Mars`,offset:{x:5e-4,y:2e-4,z:0}},{date:`2026-12-03`,body:`Earth`,offset:{x:3e-4,y:1e-4,z:0}},{date:`2030-04-11`,body:`Jupiter`,offset:{x:.0045,y:5e-4,z:0}},{date:`2034-06-01`,body:`Jupiter`,offset:{x:.0045,y:0,z:.002}}]},{id:`juice`,name:`ESA JUICE`,launchYear:2023,agency:`ESA`,color:5679359,summary:`ESA’s Jupiter Icy Moons Explorer (JUICE) is en route to Jupiter via Venus and Earth flybys to study Ganymede, Callisto, and Europa—and become the first spacecraft to orbit a moon other than Earth’s.`,image:`assets/missions/rosetta.jpg`,modelPath:`assets/models/juno.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Jupiter_Icy_Moons_Explorer`,timeline:[{date:`2023-04-14T12:14:00Z`,label:`Launch`},{date:`2024-08-20`,label:`Lunar-Earth Flyby`},{date:`2025-08-31`,label:`Venus Flyby`},{date:`2026-09-29`,label:`Earth Flyby 2`},{date:`2029-01-18`,label:`Earth Flyby 3`},{date:`2031-07-21`,label:`Jupiter Arrival`},{date:`2034-12-01`,label:`Ganymede Orbit`}],waypoints:[{date:`2023-04-14T12:14:00Z`,body:`Earth`,lat:5.2,lon:-52.8},{date:`2024-08-20`,body:`Earth`,offset:{x:3e-4,y:1e-4,z:0}},{date:`2025-08-31`,body:`Venus`,offset:{x:4e-4,y:1e-4,z:0}},{date:`2026-09-29`,body:`Earth`,offset:{x:4e-4,y:0,z:2e-4}},{date:`2029-01-18`,body:`Earth`,offset:{x:3e-4,y:1e-4,z:0}},{date:`2031-07-21`,body:`Jupiter`,offset:{x:.0072,y:6e-4,z:0}},{date:`2035-09-01`,body:`Jupiter`,offset:{x:.0072,y:0,z:.001}}]},{id:`psyche`,name:`Psyche`,launchYear:2023,agency:`NASA`,color:0xffb347,summary:`NASA’s Psyche mission is traveling via solar-electric propulsion to the metal-rich asteroid 16 Psyche—believed to be the exposed nickel-iron core of a protoplanet.`,image:`assets/missions/new_horizons.jpg`,modelPath:`assets/models/dawn.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Psyche_(spacecraft)`,timeline:[{date:`2023-10-13T14:19:00Z`,label:`Launch`},{date:`2026-05-23`,label:`Mars Gravity Assist`},{date:`2029-08-15`,label:`16 Psyche Arrival`},{date:`2031-11-01`,label:`Prime Science Phase`}],waypoints:[{date:`2023-10-13T14:19:00Z`,body:`Earth`,lat:28.5,lon:-80.6},{date:`2026-05-23`,body:`Mars`,offset:{x:4e-4,y:1e-4,z:0}},{date:`2029-08-15`,customBody:`Psyche`},{date:`2031-11-01`,customBody:`Psyche`}]},{id:`bepiColombo`,name:`BepiColombo`,launchYear:2018,agency:`ESA/JAXA`,color:0xd8d8e8,summary:`Joint ESA/JAXA dual-orbiter mission to Mercury executing nine planetary flybys before entering Mercury orbit in late 2026.`,image:`assets/missions/parker.jpg`,modelPath:`assets/models/messenger.glb`,wikiUrl:`https://en.wikipedia.org/wiki/BepiColombo`,timeline:[{date:`2018-10-20T01:45:00Z`,label:`Launch`},{date:`2020-04-10`,label:`Earth Flyby`},{date:`2020-10-15`,label:`Venus Flyby 1`},{date:`2021-08-10`,label:`Venus Flyby 2`},{date:`2021-10-01`,label:`Mercury Flyby 1`},{date:`2025-01-08`,label:`Mercury Flyby 6`},{date:`2026-11-25`,label:`Mercury Orbit Insertion`}],waypoints:[{date:`2018-10-20T01:45:00Z`,body:`Earth`,lat:5.2,lon:-52.8},{date:`2020-04-10`,body:`Earth`,offset:{x:2e-4,y:1e-4,z:0}},{date:`2020-10-15`,body:`Venus`,offset:{x:3e-4,y:0,z:0}},{date:`2021-08-10`,body:`Venus`,offset:{x:2e-4,y:1e-4,z:0}},{date:`2021-10-01`,body:`Mercury`,offset:{x:2e-4,y:0,z:0}},{date:`2025-01-08`,body:`Mercury`,offset:{x:2e-4,y:1e-4,z:0}},{date:`2026-11-25`,body:`Mercury`,offset:{x:15e-5,y:0,z:0}},{date:`2029-05-01`,body:`Mercury`,offset:{x:15e-5,y:1e-4,z:0}}]},{id:`lucy`,name:`Lucy`,launchYear:2021,agency:`NASA`,color:0xffd166,summary:`First spacecraft ever sent to explore the Jupiter Trojan asteroids—primordial fossils of the early Solar System orbiting at Jupiter’s L4 and L5 Lagrange points.`,image:`assets/missions/juno.jpg`,modelPath:`assets/models/juno.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Lucy_(spacecraft)`,timeline:[{date:`2021-10-16T09:34:00Z`,label:`Launch`},{date:`2022-10-16`,label:`Earth Gravity Assist 1`},{date:`2024-12-13`,label:`Earth Gravity Assist 2`},{date:`2027-08-12`,label:`Eurybates (L4 Trojan)`},{date:`2033-03-02`,label:`Patroclus-Menoetius (L5)`}],waypoints:[{date:`2021-10-16T09:34:00Z`,body:`Earth`,lat:28.5,lon:-80.6},{date:`2022-10-16`,body:`Earth`,offset:{x:2e-4,y:1e-4,z:0}},{date:`2024-12-13`,body:`Earth`,offset:{x:2e-4,y:0,z:1e-4}},{date:`2027-08-12`,customBody:`Eurybates`},{date:`2030-12-26`,body:`Earth`,offset:{x:3e-4,y:0,z:0}},{date:`2033-03-02`,body:`Jupiter`,offset:{x:-2.4,y:.2,z:-2.2}}]},{id:`osirisApex`,name:`OSIRIS-REx / APEX`,launchYear:2016,agency:`NASA`,color:5036456,summary:`Collected pristine regolith samples from asteroid 101955 Bennu, delivered them to Utah in 2023, and continued as OSIRIS-APEX to rendezvous with asteroid 99942 Apophis right after its 2029 Earth close pass.`,image:`assets/missions/rosetta.jpg`,modelPath:`assets/models/osiris_rex.glb`,wikiUrl:`https://en.wikipedia.org/wiki/OSIRIS-REx`,timeline:[{date:`2016-09-08T23:05:00Z`,label:`Launch`},{date:`2018-12-03`,label:`Bennu Arrival`},{date:`2020-10-20`,label:`TAG Sample Collection`},{date:`2023-09-24`,label:`Earth Sample Return`},{date:`2029-04-21`,label:`Apophis Rendezvous`}],waypoints:[{date:`2016-09-08T23:05:00Z`,body:`Earth`,lat:28.5,lon:-80.6},{date:`2018-12-03`,customBody:`Bennu`},{date:`2021-05-10`,customBody:`Bennu`},{date:`2023-09-24`,body:`Earth`,offset:{x:2e-4,y:0,z:0}},{date:`2029-04-21`,customBody:`Apophis`},{date:`2030-10-01`,customBody:`Apophis`}]},{id:`hera`,name:`ESA Hera (DART Follow-Up)`,launchYear:2024,agency:`ESA`,color:0xff7b72,summary:`ESA’s planetary defense detective mission, arriving at binary asteroid 65803 Didymos & Dimorphos in late 2026 to inspect the crater carved by NASA’s DART impactor.`,image:`assets/missions/rosetta.jpg`,modelPath:`assets/models/osiris_rex.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Hera_(space_mission)`,timeline:[{date:`2024-10-07T14:52:00Z`,label:`Launch`},{date:`2025-03-12`,label:`Mars & Deimos Flyby`},{date:`2026-12-28`,label:`Didymos / Dimorphos Arrival`}],waypoints:[{date:`2024-10-07T14:52:00Z`,body:`Earth`,lat:28.5,lon:-80.6},{date:`2025-03-12`,body:`Mars`,offset:{x:3e-4,y:1e-4,z:0}},{date:`2026-12-28`,customBody:`Didymos`},{date:`2028-06-01`,customBody:`Didymos`}]},{id:`solarOrbiter`,name:`Solar Orbiter`,launchYear:2020,agency:`ESA/NASA`,color:0xffaa22,summary:`ESA/NASA Sun-observing spacecraft using repeated Venus gravity assists to climb out of the ecliptic plane and capture the first-ever close-up images of the Sun’s poles.`,image:`assets/missions/parker.jpg`,modelPath:`assets/models/parker_solar_probe.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Solar_Orbiter`,timeline:[{date:`2020-02-10T04:03:00Z`,label:`Launch`},{date:`2020-12-27`,label:`Venus Flyby 1`},{date:`2025-02-18`,label:`High-Inclination Phase`},{date:`2029-07-01`,label:`33° Solar Polar Views`}],waypoints:[{date:`2020-02-10T04:03:00Z`,body:`Earth`,lat:28.5,lon:-80.6},{date:`2020-12-27`,body:`Venus`,offset:{x:3e-4,y:1e-4,z:0}},{date:`2022-03-26`,customBody:`SolarOrbiter`},{date:`2025-02-18`,body:`Venus`,offset:{x:2e-4,y:2e-4,z:0}},{date:`2029-07-01`,customBody:`SolarOrbiter`}]},{id:`apollo11`,name:`Apollo 11`,launchYear:1969,agency:`NASA`,color:0xf4f8ff,summary:`Humanity’s first crewed Moon landing (Neil Armstrong, Buzz Aldrin, Michael Collins). Launched July 16, 1969 from Kennedy Space Center, landed at Tranquility Base on July 20, and splashed down July 24.`,image:`assets/missions/voyager.jpg`,modelPath:`assets/models/apollo_lm.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Apollo_11`,timeline:[{date:`1969-07-16T13:32:00Z`,label:`Saturn V Launch`},{date:`1969-07-19T17:21:00Z`,label:`Lunar Orbit Insertion`},{date:`1969-07-20T20:17:40Z`,label:`Eagle Touchdown`},{date:`1969-07-21T17:54:00Z`,label:`Lunar Liftoff`},{date:`1969-07-24T16:50:35Z`,label:`Pacific Splashdown`}],waypoints:[{date:`1969-07-16T13:32:00Z`,body:`Earth`,lat:28.6,lon:-80.6},{date:`1969-07-18T00:00:00Z`,body:`Earth`,offset:{x:.0012,y:2e-4,z:6e-4}},{date:`1969-07-19T17:21:00Z`,body:`Moon`,offset:{x:3e-5,y:1e-5,z:0}},{date:`1969-07-20T20:17:40Z`,body:`Moon`,offset:{x:12e-6,y:0,z:6e-6}},{date:`1969-07-21T17:54:00Z`,body:`Moon`,offset:{x:2e-5,y:1e-5,z:0}},{date:`1969-07-24T16:50:35Z`,body:`Earth`,lat:13.3,lon:-169.1}]},{id:`dawn`,name:`Dawn (Vesta & Ceres)`,launchYear:2007,agency:`NASA`,color:8118527,summary:`First spacecraft to orbit two extraterrestrial bodies—mapping giant asteroid Vesta (2011–2012) and dwarf planet Ceres (2015–2018) with ion thrusters.`,image:`assets/missions/new_horizons.jpg`,modelPath:`assets/models/dawn.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Dawn_(spacecraft)`,timeline:[{date:`2007-09-27T11:34:00Z`,label:`Launch`},{date:`2009-02-17`,label:`Mars Gravity Assist`},{date:`2011-07-16`,label:`Vesta Orbit`},{date:`2015-03-06`,label:`Ceres Orbit`},{date:`2018-11-01`,label:`End of Mission`}],waypoints:[{date:`2007-09-27T11:34:00Z`,body:`Earth`,lat:28.5,lon:-80.6},{date:`2009-02-17`,body:`Mars`,offset:{x:2e-4,y:1e-4,z:0}},{date:`2011-07-16`,customBody:`Vesta`},{date:`2012-09-05`,customBody:`Vesta`},{date:`2015-03-06`,customBody:`Ceres`},{date:`2018-11-01`,customBody:`Ceres`}]},{id:`messenger`,name:`MESSENGER`,launchYear:2004,agency:`NASA`,color:0xb8c8e8,summary:`First spacecraft to orbit Mercury (2011–2015), mapping 100% of the innermost planet and discovering water ice in permanently shadowed polar craters.`,image:`assets/missions/parker.jpg`,modelPath:`assets/models/messenger.glb`,wikiUrl:`https://en.wikipedia.org/wiki/MESSENGER`,timeline:[{date:`2004-08-03T06:15:00Z`,label:`Launch`},{date:`2006-10-24`,label:`Venus Flyby 1`},{date:`2008-01-14`,label:`Mercury Flyby 1`},{date:`2011-03-18`,label:`Mercury Orbit Insertion`},{date:`2015-04-30`,label:`Mercury Impact`}],waypoints:[{date:`2004-08-03T06:15:00Z`,body:`Earth`,lat:28.5,lon:-80.6},{date:`2005-08-02`,body:`Earth`,offset:{x:2e-4,y:0,z:0}},{date:`2006-10-24`,body:`Venus`,offset:{x:2e-4,y:0,z:0}},{date:`2008-01-14`,body:`Mercury`,offset:{x:15e-5,y:0,z:0}},{date:`2011-03-18`,body:`Mercury`,offset:{x:12e-5,y:5e-5,z:0}},{date:`2015-04-30`,body:`Mercury`,offset:{x:2e-5,y:0,z:0}}]},{id:`hayabusa2`,name:`Hayabusa2`,launchYear:2014,agency:`JAXA`,color:0xa2f5ff,summary:`JAXA sample-return mission that explored diamond-shaped asteroid 162173 Ryugu, deployed MINERVA/MASCOT landers, created an artificial crater, and returned samples to Australia in 2020.`,image:`assets/missions/rosetta.jpg`,modelPath:`assets/models/osiris_rex.glb`,wikiUrl:`https://en.wikipedia.org/wiki/Hayabusa2`,timeline:[{date:`2014-12-03T04:22:00Z`,label:`Launch`},{date:`2018-06-27`,label:`Ryugu Arrival`},{date:`2019-04-05`,label:`Artificial Crater Impact`},{date:`2020-12-05`,label:`Earth Sample Return`}],waypoints:[{date:`2014-12-03T04:22:00Z`,body:`Earth`,lat:30.4,lon:130.97},{date:`2018-06-27`,customBody:`Ryugu`},{date:`2019-11-13`,customBody:`Ryugu`},{date:`2020-12-05`,body:`Earth`,lat:-30.9,lon:136.5}]}],H={log:(...e)=>{V.debug&&console.log(...e)},warn:(...e)=>{V.debug&&console.warn(...e)},error:(...e)=>{console.error(...e)},info:(...e)=>{V.debug&&console.info(...e)}},U=null,st=null,ct=!1,lt=!0,ut=1.05/500;function dt(e){U=e}function ft(){return U?U.getPreset():V.planetScale<=ut?`Realistic`:`Artistic`}function pt(e){gt(),U&&(U.setScalePreset(e),$(e===`Realistic`?`Scale: Realistic (1:1)`:`Scale: Artistic (500×)`))}function mt(e){return!lt||!U||V.planetScale<=ut?!1:!ct&&(st={planetScale:V.planetScale,sunScale:V.sunScale,preset:U.getPreset()},ct=!0,U.setScalePreset(`Realistic`),$(e?`1:1 Real Scale (${e})`:`1:1 Real Scale (Auto)`),window.dispatchEvent(new CustomEvent(`whiterabbit:autoscale-changed`,{detail:{active:!0}})),!0)}function ht(e=!1){if(!ct||!st||!U)return!1;let t=st;return st=null,ct=!1,t.preset===`Artistic`||t.preset===`Realistic`?U.setScalePreset(t.preset):U.setCustomScale?U.setCustomScale(t.planetScale,t.sunScale,t.preset):U.setScalePreset(`Artistic`),e||$(`Restored ${t.preset} Scale`),window.dispatchEvent(new CustomEvent(`whiterabbit:autoscale-changed`,{detail:{active:!1}})),!0}function gt(){ct&&(ct=!1,st=null,window.dispatchEvent(new CustomEvent(`whiterabbit:autoscale-changed`,{detail:{active:!1}})))}function _t(e){e?e.type===`probe`||e.data?.requiresRealScale?mt(e.data?.name||`Spacecraft`):ct&&ht(!0):ct&&ht(!1)}var en=!1;function tn(){en||typeof window>`u`||(en=!0,window.addEventListener(tg,()=>{_t(t1())}))}var nn=new class{queue;textureLoader;ktx2Loader;maxConcurrent;activeRequests;priorityBodies;registry;manifest;manifestLoading;ktx2Cache;constructor(){this.queue=[],this.textureLoader=new d,this.ktx2Loader=new r,this.ktx2Loader.setTranscoderPath(`/basis/`),this.ktx2Loader.setWorkerLimit(Math.min(typeof navigator<`u`&&navigator.hardwareConcurrency||4,6)),this.maxConcurrent=6,this.activeRequests=0,this.priorityBodies=[`Sun`,`Jupiter`,`Saturn`,`Neptune`,`Earth`],this.registry={},this.manifest=null,this.manifestLoading=!1,this.ktx2Cache=new Map,this.loadManifest()}setupKTX2(e){this.ktx2Loader.detectSupport(e),H.log(`TextureManager: KTX2Loader initialized with renderer support`)}async loadManifest(){if(!this.manifestLoading){this.manifestLoading=!0;try{let e=await fetch(`assets/textures.json`);if(!e.ok)throw Error(`Manifest not found`);let t=await e.json();this.manifest=new Set(t),H.log(`TextureManager: Loaded manifest with ${this.manifest.size} files`)}catch(e){H.warn(`TextureManager: Failed to load texture manifest, falling back to trial-and-error`,e),this.manifest=null}finally{this.manifestLoading=!1,this.processQueue()}}}loadTexture(e,t,n,r=!1,i=null,a=`map`,o){if(e.toLowerCase().endsWith(`.ktx2`)){this.loadKTX2Direct(e,t,a,o);return}let s=100,c=this.priorityBodies.indexOf(n);c===-1?r&&i===`largest`&&(s=10):s=c,this.registry[n]={originalPath:e,material:t,priority:s,mapType:a,onLoad:o},this.addToQueue(e,t,0,s,a,o),r&&i!==`largest`||this.addToQueue(e,t,1,s,a,o),this.processQueue()}loadKTX2Direct(e,t,n,r){if(this.ktx2Cache.has(e)){let i=this.ktx2Cache.get(e);this.assignTextureToMaterial(i,t,n),H.log(`TextureManager: [CACHE HIT] Reusing KTX2 ${e}`),r&&r()}else H.log(`TextureManager: [START] Loading KTX2 Direct: ${e}`),this.ktx2Loader.load(e,i=>{H.log(`TextureManager: [SUCCESS] Loaded KTX2 ${e} (${i.image.width}x${i.image.height})`),i.wrapS=re,i.wrapT=z,i.minFilter=j,i.magFilter=j,this.ktx2Cache.set(e,i),this.assignTextureToMaterial(i,t,n),t.needsUpdate=!0,r&&r()},void 0,t=>{H.error(`TextureManager: Failed to load KTX2 ${e}`,t),console.error(`TextureManager: Failed to load KTX2 ${e}`,t)})}assignTextureToMaterial(e,t,n){`uniforms`in t&&t.uniforms[n]?t.uniforms[n].value=e:t[n]=e,t.needsUpdate=!0}loadHighRes(e){let t=this.registry[e];t&&(this.addToQueue(t.originalPath,t.material,2,t.priority,t.mapType,t.onLoad),this.processQueue())}addToQueue(e,t,n,r,i=`map`,a){this.queue.push({originalPath:e,material:t,stage:n,priority:r,mapType:i,onLoad:a}),this.queue.sort((e,t)=>e.stage===2&&t.stage!==2?-1:t.stage===2&&e.stage!==2?1:e.stage===t.stage?e.priority-t.priority:e.stage-t.stage)}processQueue(){if(this.manifestLoading||this.activeRequests>=this.maxConcurrent||this.queue.length===0)return;let e=this.queue.shift();if(!e)return;this.activeRequests++;let t=[];e.stage===0?(t.push(this.getPathForStage(e.originalPath,`lowres`,`webp`)),t.push(this.getPathForStage(e.originalPath,`lowres`))):e.stage===1?(t.push(this.getPathForStage(e.originalPath,`midres`,`webp`)),t.push(this.getPathForStage(e.originalPath,`midres`))):e.stage===2?(t.push(this.getPathForStage(e.originalPath,`highres`,`webp`)),t.push(this.getPathForStage(e.originalPath,`highres`))):t.push(e.originalPath),this.tryLoadTexture(t,e),this.processQueue()}tryLoadTexture(e,t){let n=e;if(this.manifest){let t=this.manifest;(n=e.filter(e=>{let n=e.startsWith(`/`)?e.slice(1):e;return t.has(n)})).length===0&&e.length}if(n.length===0){this.activeRequests--,this.processQueue();return}let r=n.shift();r&&this.textureLoader.load(r,e=>{if(H.log(`TextureManager: Loaded ${r} successfully`),!t.material.userData.currentStage||t.stage>=t.material.userData.currentStage){e.wrapS=re,e.wrapT=z;let n=t.material,i=n[t.mapType];i instanceof x&&i!==e&&i.dispose(),n[t.mapType]=e;let a=t.material;a.color?.setHex&&a.color.setHex(0xffffff),t.material.needsUpdate=!0,t.material.userData.currentStage=t.stage,H.log(`TextureManager: Applied ${r} to material`),t.onLoad&&t.onLoad()}else e.dispose(),H.log(`TextureManager: Skipped applying ${r} (current stage ${t.material.userData.currentStage} >= ${t.stage})`);this.activeRequests--,this.processQueue()},void 0,e=>{H.warn(`TextureManager: Failed to load ${r}`,e),this.tryLoadTexture(n,t)})}getPathForStage(e,t,n=null){let r=e.lastIndexOf(`/`);if(r===-1)return e;let i=e.substring(0,r),a=e.substring(r+1);if(n){let e=a.lastIndexOf(`.`);e!==-1&&(a=`${a.substring(0,e)}.${n}`)}return`${i}/${t}/${a}`}},rn=28,an={earth:`earth`,moon:`moon`,mars:`mars`,mercury:`mercury`,venus:`venus`,ceres:`ceres`,vesta:`vesta`,phobos:`phobos`,io:`io`,europa:`europa`,ganymede:`ganymede`,callisto:`callisto`,mimas:`mimas`,enceladus:`enceladus`,tethys:`tethys`,dione:`dione`,rhea:`rhea`,iapetus:`iapetus`,pluto:`pluto`,charon:`charon`};function on(e,t,n=new g){let r=e*Math.PI/180,i=t*Math.PI/180,a=Math.cos(r);return n.set(a*Math.cos(i),Math.sin(r),-a*Math.sin(i))}var sn=null,cn=null,ln=new Map;function un(e){return!!an[e.trim().toLowerCase()]}function dn(e){let t=an[e.trim().toLowerCase()];if(!t)return!1;let n=ln.get(t);return n===void 0?V.showNomenclature:n}function fn(e,t){let n=an[e.trim().toLowerCase()];n&&(ln.set(n,t),typeof window<`u`&&window.dispatchEvent(new CustomEvent(`whiterabbit:display-sync`)))}function pn(){ln.clear(),typeof window<`u`&&window.dispatchEvent(new CustomEvent(`whiterabbit:display-sync`))}function mn(){let e=new Set,t=new Set(Object.values(an));for(let n of t){let t=ln.get(n);(t===void 0?V.showNomenclature:t)&&e.add(n)}return Array.from(e).sort()}var hn={moon:[{n:`Tycho`,t:`Crater`,lat:-43.31,lon:-11.36,d:85.3},{n:`Copernicus`,t:`Crater`,lat:9.62,lon:-20.08,d:93},{n:`Shackleton`,t:`Crater`,lat:-89.67,lon:129.78,d:20.9},{n:`Aristarchus`,t:`Crater`,lat:23.73,lon:-47.49,d:40},{n:`Tranquility Base (Apollo 11)`,t:`Landing Site`,lat:.674,lon:23.473,d:1}],mars:[{n:`Jezero`,t:`Crater`,lat:18.38,lon:77.58,d:45},{n:`Gale`,t:`Crater`,lat:-5.4,lon:137.8,d:154}]};async function gn(){return sn||(cn||=fetch(`/assets/data/planetary_nomenclature.json`).then(e=>e.ok?e.json():null).then(e=>{if(e?.bodies)for(let[t,n]of Object.entries(hn)){let r=e.bodies[t]??[],i=new Set(r.map(e=>e.n.toLowerCase()));for(let e of n)i.has(e.n.toLowerCase())||r.push(e);e.bodies[t]=r}return sn=e,e}).catch(()=>null))}var _n=class{container;pool=[];bodyFeatures=new Map;loaded=!1;loading=!1;planets;controls=null;tmpBodyPos=new g;tmpScale=new g;tmpWorldPt=new g;tmpWorldNormal=new g;tmpToCam=new g;tmpQuat=new v;tmpProj=new g;constructor(e,t){this.planets=e,this.controls=t??null,this.container=document.createElement(`div`),this.container.className=`nomenclature-overlay`,document.body.appendChild(this.container);for(let e=0;e<rn;e++){let e=document.createElement(`div`);e.className=`nomenclature-label`,e.style.display=`none`,this.container.appendChild(e),this.pool.push(e)}}ensureLoaded(){this.loaded||this.loading||(this.loading=!0,gn().then(e=>{if(this.loading=!1,e?.bodies){for(let[t,n]of Object.entries(e.bodies)){let e=[...n].sort((e,t)=>(t.d||0)-(e.d||0)).map(e=>({...e,localUnit:on(e.lat,e.lon,new g)}));this.bodyFeatures.set(t.toLowerCase(),e)}this.loaded=!0}}))}hideAll(){for(let e=0;e<this.pool.length;e++)this.pool[e].style.display!==`none`&&(this.pool[e].style.display=`none`)}resolveTargetMesh(){let e=t1();if(e&&(e.type===`planet`||e.type===`moon`)){let t=an[(e.data.name||``).toLowerCase()];if(t){let n=e.data.radius||1;return{key:t,mesh:e.mesh,radius:n}}}return null}update(e){if(document.body.classList.contains(`cinema-mode`)){this.hideAll();return}let t=this.resolveTargetMesh();if(!t||!dn(t.key)){this.hideAll();return}t.mesh.updateWorldMatrix(!0,!1),this.tmpBodyPos.setFromMatrixPosition(t.mesh.matrixWorld),this.tmpScale.setFromMatrixScale(t.mesh.matrixWorld);let n=t.radius*Math.max(this.tmpScale.x,1e-12),r=e.position.distanceTo(this.tmpBodyPos)/Math.max(n,1e-12);if(r>5.2){this.hideAll();return}if(this.ensureLoaded(),!this.loaded)return;let i=this.bodyFeatures.get(t.key);if(!i||i.length===0){this.hideAll();return}t.mesh.getWorldQuaternion(this.tmpQuat);let a=window.innerWidth,o=window.innerHeight,s=r>3.2?10:r>2?16:r>1.35?22:rn,c=r>2.5?92:74,l=[],u=0,d=Math.max(0,Math.min(1,(5.2-r)/1.2));for(let r=0;r<i.length&&u<s;r++){let s=i[r];if(or(t.key)&&s.localUnit.x>0&&s.localUnit.y>0&&s.localUnit.z>0)continue;this.tmpWorldNormal.copy(s.localUnit).applyQuaternion(this.tmpQuat).normalize(),this.tmpWorldPt.copy(this.tmpBodyPos).addScaledVector(this.tmpWorldNormal,n*1.004),this.tmpToCam.subVectors(e.position,this.tmpWorldPt);let f=this.tmpToCam.length();if(f<1e-12)continue;let p=this.tmpWorldNormal.dot(this.tmpToCam)/f;if(p<.16||(this.tmpProj.copy(this.tmpWorldPt).project(e),this.tmpProj.z<-1||this.tmpProj.z>1))continue;let m=(this.tmpProj.x*.5+.5)*a,h=(-this.tmpProj.y*.5+.5)*o;if(m<40||m>a-40||h<44||h>o-74)continue;let g=!1;for(let e=0;e<l.length;e++){let t=m-l[e].x,n=h-l[e].y;if(t*t+n*n<c*c){g=!0;break}}if(g)continue;l.push({x:m,y:h});let _=this.pool[u],v=d*Math.min(1,(p-.16)/.25);_.style.display=`flex`,_.style.opacity=v.toFixed(2),_.style.transform=`translate3d(${m.toFixed(1)}px, ${h.toFixed(1)}px, 0)`;let y=`${t.key}:${s.n}`;if(_.dataset.key!==y){_.dataset.key=y;let n=s.t&&s.t!==`Crater`?` · ${s.t}`:``;_.innerHTML=`<span class="nomenclature-dot"></span><span class="nomenclature-text">${s.n}<span class="nomenclature-type">${n}</span></span>`,_.onclick=n=>{n.stopPropagation(),this.controls&&er(t.mesh,t.radius,s.lat,s.lon,s.n,e,this.controls)}}u++}for(let e=u;e<this.pool.length;e++)this.pool[e].style.display!==`none`&&(this.pool[e].style.display=`none`)}getPlanets(){return this.planets}};function er(e,t,n,r,i,a,o,s=1.45){e.updateWorldMatrix(!0,!1);let c=new g().setFromMatrixScale(e.matrixWorld),l=t*Math.max(c.x,1e-12),u=new v;e.getWorldQuaternion(u);let d=new g;e.getWorldPosition(d);let f=o.localToWorld?o.localToWorld(d):d,p=on(n,r).applyQuaternion(u).normalize(),m=new g(0,1,0).applyQuaternion(u).normalize(),h=f.clone().addScaledVector(p,l*s),_=p.clone().negate(),y=new g().crossVectors(_,m);y.lengthSq()<1e-8&&y.set(1,0,0),y.normalize();let b=new g().crossVectors(y,_).normalize(),x=new B().makeBasis(y,b,_.clone().negate()),S=new v().setFromRotationMatrix(x).normalize();g_(o),o.resetMomentum?.(),o.setVirtualPose?o.setVirtualPose(h,S,f,b):(o.setVirtualTarget?.(f),o.setVirtualPosition?.(h)),$(`${i} (${n.toFixed(1)}°, ${r.toFixed(1)}°)`)}function tr(e,t,n,r,i){let a=e.toLowerCase();for(let e of n){if(e.data.name.toLowerCase()===a){e.data.type===`dwarf`&&(e.mesh.visible=!0,V.showDwarfPlanets=!0),i_({mesh:e.mesh,data:e.data,type:`planet`},r,i),er(e.mesh,e.data.radius||1,t.lat,t.lon,t.n,r,i);return}for(let n of e.moons??[])if(n.data.name.toLowerCase()===a){n.mesh.visible=!0,n.mesh.parent&&(n.mesh.parent.visible=!0);let e=n.data?.category;e===`major`?V.showMajorMoons=!0:e===`small`?V.showSmallMoons=!0:V.showLargestMoons=!0,i_({mesh:n.mesh,data:n.data,type:`moon`},r,i),er(n.mesh,n.data.radius||.27,t.lat,t.lon,t.n,r,i);return}}}var nr={sun:{id:`sun`,name:`Sun`,protrudingCoreR:.25,coreColorInner:0xffffff,coreColorOuter:0xd8f0ff,coreFlowStyle:1,layers:[{rMax:.25,colorInner:0xffffff,colorOuter:0xdcf2ff,colorAccent:0xffffff,flowStyle:1,selfGlow:1,label:`Fusion Core`,sub:`~15M K · H → He Plasma`},{rMax:.7,colorInner:0xfff5c0,colorOuter:0xffc438,colorAccent:0xfff8dc,flowStyle:1,selfGlow:1,label:`Radiative Zone`,sub:`7–2M K · Photon Diffusion`},{rMax:.985,colorInner:0xff9a1a,colorOuter:0xff5a08,colorAccent:0xffe066,flowStyle:2,selfGlow:1,label:`Convective Zone`,sub:`2M–5,800 K · Boiling Plasma`},{rMax:1,colorInner:0xffcc44,colorOuter:0xffe488,colorAccent:0xffffff,flowStyle:2,selfGlow:1,label:`Photosphere`,sub:`5,778 K · Visible Surface`}]},mercury:{id:`mercury`,name:`Mercury`,protrudingCoreR:.36,coreColorInner:0xfff4d6,coreColorOuter:0xffc85a,coreFlowStyle:1,layers:[{rMax:.36,colorInner:0xfff5d8,colorOuter:0xffcf64,colorAccent:0xffffff,flowStyle:1,selfGlow:.95,label:`Solid Inner Core`,sub:`~900 km · Solid Fe-Ni`},{rMax:.83,colorInner:0xffba38,colorOuter:0xe86414,colorAccent:0xffe288,flowStyle:1,selfGlow:.85,label:`Molten Outer Core`,sub:`~85% of Radius · Liquid Fe-S`},{rMax:.975,colorInner:8008736,colorOuter:5387818,colorAccent:0xa64e2c,flowStyle:0,selfGlow:.28,label:`Thin Silicate Mantle`,sub:`~400 km · Rocky Silicate`},{rMax:1,colorInner:4867394,colorOuter:6446424,colorAccent:7893612,flowStyle:0,selfGlow:.12,label:`Cratered Crust`,sub:`~35 km · Basaltic`}]},venus:{id:`venus`,name:`Venus`,protrudingCoreR:.21,coreColorInner:0xfff6d8,coreColorOuter:0xffcd5c,coreFlowStyle:1,layers:[{rMax:.21,colorInner:0xfff7dc,colorOuter:0xffd268,colorAccent:0xffffff,flowStyle:1,selfGlow:.96,label:`Inner Core`,sub:`~1,250 km · Fe-Ni (Inferred)`},{rMax:.52,colorInner:0xffd04c,colorOuter:0xf06e14,colorAccent:0xffe890,flowStyle:1,selfGlow:.88,label:`Liquid Outer Core`,sub:`~1,900 km · Molten Fe-Ni`},{rMax:.972,colorInner:0xc83a0e,colorOuter:8003084,colorAccent:0xff6e20,flowStyle:2,selfGlow:.52,label:`Silicate Mantle`,sub:`~2,750 km · Hot Convective`},{rMax:1,colorInner:4993056,colorOuter:6834222,colorAccent:8543804,flowStyle:0,selfGlow:.16,label:`Basaltic Crust`,sub:`~50–70 km · Volcanic Plains`}]},earth:{id:`earth`,name:`Earth`,protrudingCoreR:.194,coreColorInner:0xfffce8,coreColorOuter:0xffd55c,coreFlowStyle:1,layers:[{rMax:.194,colorInner:0xfffce8,colorOuter:0xffd55c,colorAccent:0xffffff,flowStyle:1,selfGlow:1,label:`Inner Core`,sub:`1,220 km · Solid Fe-Ni`},{rMax:.546,colorInner:0xffea78,colorOuter:0xff8c18,colorAccent:0xfff2a8,flowStyle:1,selfGlow:.92,label:`Outer Core`,sub:`2,260 km · Liquid Fe-Ni Dynamo`},{rMax:.895,colorInner:0xd9440e,colorOuter:9181192,colorAccent:0xff6e18,flowStyle:2,selfGlow:.58,label:`Lower Mantle`,sub:`2,230 km · Silicate Plumes`},{rMax:.98,colorInner:0xc2320a,colorOuter:7215112,colorAccent:0xff5a14,flowStyle:2,selfGlow:.42,label:`Upper Mantle`,sub:`660 km · Asthenosphere`},{rMax:1,colorInner:3875352,colorOuter:2761762,colorAccent:5388332,flowStyle:0,selfGlow:.12,label:`Crust`,sub:`~35 km · Lithosphere`}]},moon:{id:`moon`,name:`Moon`,protrudingCoreR:.15,coreColorInner:0xffe6b2,coreColorOuter:0xd88838,coreFlowStyle:1,layers:[{rMax:.15,colorInner:0xffe8b8,colorOuter:0xd88838,colorAccent:0xfff2cc,flowStyle:1,selfGlow:.78,label:`Solid Inner Core`,sub:`~240 km · Dense Iron`},{rMax:.21,colorInner:0xe87a24,colorOuter:0xb84612,colorAccent:0xffaa48,flowStyle:1,selfGlow:.68,label:`Fluid Outer Core`,sub:`~90 km · Molten Fe-S`},{rMax:.29,colorInner:0xa63414,colorOuter:7218196,colorAccent:0xe85a20,flowStyle:2,selfGlow:.48,label:`Partial Melt Zone`,sub:`~150 km · Basal Magma`},{rMax:.968,colorInner:6048320,colorOuter:4736066,colorAccent:7234136,flowStyle:0,selfGlow:.16,label:`Silicate Mantle`,sub:`~1,180 km · Rigid Olivine`},{rMax:1,colorInner:8157816,colorOuter:0x9c9a96,colorAccent:0xb5b3af,flowStyle:0,selfGlow:.1,label:`Lunar Crust`,sub:`~50 km · Anorthosite`}]},mars:{id:`mars`,name:`Mars`,protrudingCoreR:.24,coreColorInner:0xffe896,coreColorOuter:0xf0821c,coreFlowStyle:1,layers:[{rMax:.54,colorInner:0xffe27a,colorOuter:0xe06414,colorAccent:0xffcc58,flowStyle:1,selfGlow:.85,label:`Liquid Fe-Ni-S Core`,sub:`~1,830 km · InSight Discovery`},{rMax:.59,colorInner:0xd84612,colorOuter:0x9c260e,colorAccent:0xff7024,flowStyle:2,selfGlow:.62,label:`Molten Basal Layer`,sub:`~150 km · Liquid Silicate`},{rMax:.972,colorInner:8794136,colorOuter:6695450,colorAccent:0xb24822,flowStyle:0,selfGlow:.24,label:`Silicate Mantle`,sub:`~1,350 km · Fe-Rich Rock`},{rMax:1,colorInner:7878690,colorOuter:0x9c5032,colorAccent:0xb86442,flowStyle:0,selfGlow:.12,label:`Basaltic Crust`,sub:`~50–70 km · Iron Oxide`}]},jupiter:{id:`jupiter`,name:`Jupiter`,protrudingCoreR:.22,coreColorInner:0xfff8f0,coreColorOuter:0x9cd4ff,coreFlowStyle:1,layers:[{rMax:.38,colorInner:0xfff5e6,colorOuter:8304880,colorAccent:0xd8f0ff,flowStyle:1,selfGlow:.9,label:`Dilute Fuzzy Core`,sub:`Juno · Heavy Elements + H`},{rMax:.78,colorInner:7256319,colorOuter:2910408,colorAccent:0xb8e6ff,flowStyle:1,selfGlow:.78,label:`Metallic Hydrogen`,sub:`~28,000 km · Conducting Dynamo`},{rMax:.985,colorInner:3889288,colorOuter:0x9c7856,colorAccent:0xc29e74,flowStyle:3,selfGlow:.35,label:`Molecular H₂ & He`,sub:`~14,000 km · Supercritical Fluid`},{rMax:1,colorInner:0xc49c72,colorOuter:0xdcc29e,colorAccent:0xf0dcc0,flowStyle:0,selfGlow:.18,label:`Cloud Deck`,sub:`~100 km · Ammonia & Water`}]},saturn:{id:`saturn`,name:`Saturn`,protrudingCoreR:.24,coreColorInner:0xfff4dc,coreColorOuter:0xa4c8e8,coreFlowStyle:1,layers:[{rMax:.45,colorInner:0xfff0d4,colorOuter:8037580,colorAccent:0xd6ecff,flowStyle:1,selfGlow:.84,label:`Diffuse Rock-Ice Core`,sub:`Cassini · ~60% Fuzzy Transition`},{rMax:.63,colorInner:6861032,colorOuter:3962552,colorAccent:0xb4e0ff,flowStyle:1,selfGlow:.72,label:`Metallic Hydrogen`,sub:`~10,500 km · Dynamo Layer`},{rMax:.985,colorInner:7239816,colorOuter:0xc4a472,colorAccent:0xe2c896,flowStyle:3,selfGlow:.34,label:`Molecular H₂ & He`,sub:`~21,000 km · Liquid Fluid`},{rMax:1,colorInner:0xd4bc8c,colorOuter:0xe8d4a8,colorAccent:0xf5e8c6,flowStyle:0,selfGlow:.18,label:`Ammonia Clouds`,sub:`~200 km · Golden Haze`}]},uranus:{id:`uranus`,name:`Uranus`,protrudingCoreR:.22,coreColorInner:0xd4c2aa,coreColorOuter:7892068,coreFlowStyle:0,layers:[{rMax:.24,colorInner:0xbca890,colorOuter:7102554,colorAccent:0xd8c8b4,flowStyle:0,selfGlow:.42,label:`Silicate-Iron Core`,sub:`~6,000 km · Rocky Core`},{rMax:.8,colorInner:1990824,colorOuter:2529476,colorAccent:7268095,flowStyle:3,selfGlow:.65,label:`Superionic Ice Mantle`,sub:`H₂O · NH₃ · CH₄ Ionic Ocean`},{rMax:1,colorInner:5814476,colorOuter:0x98e4ec,colorAccent:0xc8f6fa,flowStyle:3,selfGlow:.28,label:`H₂-He-CH₄ Atmosphere`,sub:`~5,000 km · Methane Cyan`}]},neptune:{id:`neptune`,name:`Neptune`,protrudingCoreR:.24,coreColorInner:0xd8c4aa,coreColorOuter:7365726,coreFlowStyle:0,layers:[{rMax:.28,colorInner:0xc4ae92,colorOuter:7102038,colorAccent:0xe0ccb4,flowStyle:0,selfGlow:.48,label:`Silicate-Iron Core`,sub:`~6,800 km · ~1.2 Earth Masses`},{rMax:.82,colorInner:1456284,colorOuter:2123992,colorAccent:7127295,flowStyle:3,selfGlow:.68,label:`Superionic Ice Mantle`,sub:`Hot Pressurized H₂O-NH₃-CH₄`},{rMax:1,colorInner:2778828,colorOuter:4753640,colorAccent:8567039,flowStyle:3,selfGlow:.3,label:`H₂-He-CH₄ Atmosphere`,sub:`~4,400 km · Supersonic Winds`}]},io:{id:`io`,name:`Io`,protrudingCoreR:.24,coreColorInner:0xfff0b0,coreColorOuter:0xf0821c,coreFlowStyle:1,layers:[{rMax:.52,colorInner:0xffe480,colorOuter:0xe06814,colorAccent:0xfff2a8,flowStyle:1,selfGlow:.88,label:`Fe-FeS Core`,sub:`~950 km · Molten Metallic Core`},{rMax:.965,colorInner:0xd83c0c,colorOuter:0x9c2808,colorAccent:0xffaa18,flowStyle:2,selfGlow:.72,label:`Tidal Magma Mantle`,sub:`~800 km · Partially Molten`},{rMax:1,colorInner:0xb88622,colorOuter:0xd8b842,colorAccent:0xf4dc68,flowStyle:0,selfGlow:.18,label:`Sulfur-Silicate Crust`,sub:`~40 km · Active Volcanoes`}]},europa:{id:`europa`,name:`Europa`,protrudingCoreR:.22,coreColorInner:0xd8a878,coreColorOuter:9066552,coreFlowStyle:0,layers:[{rMax:.38,colorInner:0xd89c62,colorOuter:8145452,colorAccent:0xf0b878,flowStyle:1,selfGlow:.52,label:`Metallic Core`,sub:`~600 km · Fe-Ni`},{rMax:.905,colorInner:6443078,colorOuter:5129792,colorAccent:7891036,flowStyle:0,selfGlow:.18,label:`Rocky Silicate Mantle`,sub:`~820 km · Hydrothermal Floor`},{rMax:.98,colorInner:673940,colorOuter:2001112,colorAccent:7135487,flowStyle:3,selfGlow:.58,label:`Subsurface Ocean`,sub:`~100 km · Liquid Salty Water`},{rMax:1,colorInner:0xbce6f4,colorOuter:0xe6f4f8,colorAccent:0xffffff,flowStyle:0,selfGlow:.14,label:`Water-Ice Shell`,sub:`~25 km · Fractured Ice`}]},ganymede:{id:`ganymede`,name:`Ganymede`,protrudingCoreR:.2,coreColorInner:0xffe49c,coreColorOuter:0xe07820,coreFlowStyle:1,layers:[{rMax:.3,colorInner:0xffe290,colorOuter:0xd86e18,colorAccent:0xfff0b4,flowStyle:1,selfGlow:.8,label:`Liquid Iron Core`,sub:`~800 km · Intrinsic Magnetosphere`},{rMax:.68,colorInner:6968392,colorOuter:5392452,colorAccent:8547422,flowStyle:0,selfGlow:.22,label:`Silicate Mantle`,sub:`~1,000 km · Rocky Layer`},{rMax:.86,colorInner:2511992,colorOuter:1468584,colorAccent:6476031,flowStyle:3,selfGlow:.45,label:`High-Pressure Ice & Ocean`,sub:`Stacked Liquid Water & Ice VI`},{rMax:.94,colorInner:1337524,colorOuter:2660572,colorAccent:8054527,flowStyle:3,selfGlow:.54,label:`Subsurface Ocean`,sub:`~100 km · Global Brine`},{rMax:1,colorInner:0x9ab4c4,colorOuter:0xc2d0d8,colorAccent:0xe2ecf0,flowStyle:0,selfGlow:.12,label:`Outer Ice Crust`,sub:`~150 km · Water Ice`}]},titan:{id:`titan`,name:`Titan`,protrudingCoreR:.22,coreColorInner:8154724,coreColorOuter:5787724,coreFlowStyle:0,layers:[{rMax:.78,colorInner:7628380,colorOuter:5393480,colorAccent:9075824,flowStyle:0,selfGlow:.18,label:`Hydrous Silicate Core`,sub:`~2,000 km · Hydrated Rock`},{rMax:.86,colorInner:3891320,colorOuter:5406872,colorAccent:8041676,flowStyle:0,selfGlow:.24,label:`High-Pressure Ice VI`,sub:`~200 km · Dense Ice`},{rMax:.96,colorInner:1070220,colorOuter:2397384,colorAccent:7529727,flowStyle:3,selfGlow:.54,label:`Water-Ammonia Ocean`,sub:`~250 km · Cassini Gravity`},{rMax:1,colorInner:0xa68c64,colorOuter:0xc8a468,colorAccent:0xe0c088,flowStyle:0,selfGlow:.14,label:`Ice Crust & Organics`,sub:`~100 km · Hydrocarbon Lakes`}]},enceladus:{id:`enceladus`,name:`Enceladus`,protrudingCoreR:.22,coreColorInner:9332816,coreColorOuter:6050380,coreFlowStyle:0,layers:[{rMax:.72,colorInner:9068100,colorOuter:5656138,colorAccent:0xc47e48,flowStyle:2,selfGlow:.32,label:`Hydrothermal Core`,sub:`~180 km · Porous Rock Vents`},{rMax:.89,colorInner:1072296,colorOuter:2663656,colorAccent:8842495,flowStyle:3,selfGlow:.62,label:`Global Liquid Ocean`,sub:`~40 km · Feeds South-Pole Plumes`},{rMax:1,colorInner:0xc6ebf6,colorOuter:0xf0f8fc,colorAccent:0xffffff,flowStyle:0,selfGlow:.14,label:`Water-Ice Shell`,sub:`~25 km · Tiger Stripes`}]},pluto:{id:`pluto`,name:`Pluto`,protrudingCoreR:.22,coreColorInner:8022108,coreColorOuter:5524036,coreFlowStyle:0,layers:[{rMax:.7,colorInner:7627350,colorOuter:5392452,colorAccent:9205866,flowStyle:0,selfGlow:.22,label:`Hydrated Rocky Core`,sub:`~850 km · Silicate Rock`},{rMax:.85,colorInner:1066622,colorOuter:2260664,colorAccent:7133439,flowStyle:3,selfGlow:.48,label:`Subsurface Ocean`,sub:`~150 km · Ammonia-Water (Inferred)`},{rMax:1,colorInner:0x9ab0bc,colorOuter:0xd0c2b2,colorAccent:0xeae0d4,flowStyle:0,selfGlow:.14,label:`Water & N₂ Ice Shell`,sub:`~180 km · Sputnik Planitia`}]},ceres:{id:`ceres`,name:`Ceres`,protrudingCoreR:.22,coreColorInner:6972510,coreColorOuter:5131336,coreFlowStyle:0,layers:[{rMax:.74,colorInner:6446680,colorOuter:4736580,colorAccent:8156782,flowStyle:0,selfGlow:.16,label:`Rocky Mantle/Core`,sub:`~350 km · Hydrated Silicates`},{rMax:.91,colorInner:2508888,colorOuter:3566204,colorAccent:6468812,flowStyle:3,selfGlow:.34,label:`Brine-Rich Layer`,sub:`~80 km · Dawn Salt Brines`},{rMax:1,colorInner:6841956,colorOuter:8815744,colorAccent:0xa2a09c,flowStyle:0,selfGlow:.12,label:`Ice-Rock Crust`,sub:`~40 km · Salts & Clay`}]}},rr=new Set,ir=new Set;function ar(e){return!!nr[e.trim().toLowerCase()]}function or(e){let t=e.trim().toLowerCase();return t===`earth`?V.earthCutaway:rr.has(t)}function sr(e,t){let n=e.trim().toLowerCase();nr[n]&&(n===`earth`&&(V.earthCutaway=t),t?rr.add(n):rr.delete(n),window.dispatchEvent(new CustomEvent(`whiterabbit:display-sync`)))}function cr(e){let t=e.trim().toLowerCase();return dn(e)?!0:ir.has(t)}function lr(e,t){let n=e.trim().toLowerCase();t?ir.add(n):ir.delete(n),window.dispatchEvent(new CustomEvent(`whiterabbit:display-sync`))}function ur(){let e=new Set(rr);return V.earthCutaway?e.add(`earth`):e.delete(`earth`),Array.from(e).sort()}function dr(){return Array.from(ir).sort()}function fr(){V.earthCutaway=!1,rr.clear(),ir.clear()}function pr(e){let t=[{geo:new F(e,96,36,0,Math.PI*2,Math.PI/2,Math.PI/2),uOff:0,uScale:1,vOff:0,vScale:.5},{geo:new F(e,24,36,0,Math.PI/2,0,Math.PI/2),uOff:0,uScale:.25,vOff:.5,vScale:.5},{geo:new F(e,48,36,Math.PI,Math.PI,0,Math.PI/2),uOff:.5,uScale:.5,vOff:.5,vScale:.5}],n=0,r=0;for(let e of t)n+=e.geo.getAttribute(`position`).count,r+=e.geo.getIndex()?.count??0;let i=new Float32Array(n*3),a=new Float32Array(n*3),o=new Float32Array(n*2),s=new Uint32Array(r),c=0,l=0;for(let e of t){let t=e.geo.getAttribute(`position`),n=e.geo.getAttribute(`normal`),r=e.geo.getAttribute(`uv`),u=e.geo.getIndex();i.set(t.array,c*3),a.set(n.array,c*3);for(let t=0;t<r.count;t++)o[(c+t)*2]=e.uOff+r.getX(t)*e.uScale,o[(c+t)*2+1]=e.vOff+r.getY(t)*e.vScale;if(u){let e=u.array;for(let t=0;t<e.length;t++)s[l+t]=e[t]+c;l+=e.length}c+=t.count,e.geo.dispose()}let u=new me;return u.setAttribute(`position`,new R(i,3)),u.setAttribute(`normal`,new R(a,3)),u.setAttribute(`uv`,new R(o,2)),u.setIndex(new R(s,1)),u.userData.isCutawayGeo=!0,u}var mr=`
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
`;function hr(e){let t=[],n=[],r=[],i=[],a=[],o=[];for(let s=0;s<5;s++){let c=e.layers[Math.min(s,e.layers.length-1)];t.push(s<e.layers.length?c.rMax:2),n.push(new I(c.colorInner)),r.push(new I(c.colorOuter)),i.push(new I(c.colorAccent)),a.push(c.flowStyle),o.push(c.selfGlow)}return new N({uniforms:{uFlowTime:{value:0},uSunDirLocal:{value:new g(1,.2,.3).normalize()},uLayerCount:{value:e.layers.length},uRMax:{value:t},uColIn:{value:n},uColOut:{value:r},uColAcc:{value:i},uStyle:{value:a},uGlow:{value:o}},vertexShader:`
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

      ${mr}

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
    `,side:2})}function gr(e){return new N({uniforms:{uFlowTime:{value:0},uColIn:{value:new I(e.coreColorInner)},uColOut:{value:new I(e.coreColorOuter)},uRotate:{value:+(e.coreFlowStyle>0)}},vertexShader:`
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

      ${mr}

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
    `})}var _r=class{targets=new Map;calloutOverlay;simFlowTime=0;sunFlowTime=0;lastSimMs=null;tmpWorldPos=new g;tmpBodyPos=new g;tmpSunPos=new g;tmpInvQuat=new v;tmpQuat=new v;tmpScale=new g;tmpProj=new g;tmpCamLocal=new g;constructor(e,t,n){this.calloutOverlay=document.createElement(`div`),this.calloutOverlay.className=`earth-cutaway-overlay`,document.body.appendChild(this.calloutOverlay),nr.sun&&this.targets.set(`sun`,{key:`sun`,spec:nr.sun,mesh:t,radius:n,built:!1,usingCutGeo:!1});for(let t of e){let e=t.data.name.toLowerCase();nr[e]&&this.targets.set(e,{key:e,spec:nr[e],mesh:t.mesh,radius:t.data.radius||1,built:!1,usingCutGeo:!1});for(let e of t.moons??[]){let t=e.data.name.toLowerCase();nr[t]&&this.targets.set(t,{key:t,spec:nr[t],mesh:e.mesh,radius:e.data.radius||.27,built:!1,usingCutGeo:!1})}}}ensureBuilt(e){if(e.built)return;e.built=!0;let t=e.spec,n=new b;n.name=`InteriorCutaway_${t.id}`,n.visible=!1,n.scale.setScalar(e.radius);let r=hr(t),i=Math.max(.001,t.protrudingCoreR-.006),a=new T(i,1.0005,64,1,0,Math.PI/2),o=new A(a,r);o.frustumCulled=!1,n.add(o);let s=a.clone();s.rotateY(-Math.PI/2);let c=new A(s,r);c.frustumCulled=!1,n.add(c);let l=a.clone();l.rotateX(Math.PI/2);let u=new A(l,r),d;if(u.frustumCulled=!1,n.add(u),t.protrudingCoreR>.02){d=gr(t);let e=new A(new F(t.protrudingCoreR,44,32),d);e.frustumCulled=!1,n.add(e)}e.mesh.add(n),e.group=n,e.wallMat=r,e.coreMat=d;let f=[],p=[],m=0;for(let e=0;e<t.layers.length;e++){let n=t.layers[e],r=e===0&&t.protrudingCoreR>.05?t.protrudingCoreR*.72:.5*(m+n.rMax),i;if(m=n.rMax,e===0){let e=r/Math.sqrt(3);i=new g(e,e,e)}else i=e%3==1?new g(r*.82,.015,r*.57):e%3==2?new g(r*.78,r*.62,.015):new g(.015,r*.74,r*.67);p.push(i);let a=document.createElement(`div`);a.className=`earth-cutaway-label`,a.style.display=`none`,a.innerHTML=`<span class="earth-cutaway-dot"></span><span class="earth-cutaway-title">${n.label}</span><span class="earth-cutaway-sub">${n.sub}</span>`,this.calloutOverlay.appendChild(a),f.push(a)}e.calloutEls=f,e.calloutPositions=p}syncOuterGeometryCut(e,t){t?(e.cutGeo||=pr(e.radius),e.mesh.geometry!==e.cutGeo&&(e.originalGeo=e.mesh.geometry,e.mesh.geometry=e.cutGeo,e.usingCutGeo=!0)):e.usingCutGeo&&e.originalGeo&&(e.mesh.geometry===e.cutGeo&&(e.mesh.geometry=e.originalGeo),e.usingCutGeo=!1)}hideCallouts(e){if(e.calloutEls)for(let t=0;t<e.calloutEls.length;t++)e.calloutEls[t].style.display!==`none`&&(e.calloutEls[t].style.display=`none`)}update(e,t,n){let r=n.getTime();if(this.lastSimMs!==null&&!V.stop){let e=(r-this.lastSimMs)*.001;if(Math.abs(e)>1e-6){let t=e>=0?1:-1,n=Math.abs(e),r=n/86400,i=r<.002?r*2.5:.005+Math.log1p((r-.002)*18)*.012;this.simFlowTime+=t*Math.min(i,.042);let a=n/3600,o=a<.015?a*.65:.00975+Math.log1p((a-.015)*8)*.014;this.sunFlowTime+=t*Math.min(o,.055)}}this.lastSimMs=r,t.getWorldPosition(this.tmpSunPos);let i=window.innerWidth,a=window.innerHeight,o=document.body.classList.contains(`cinema-mode`);for(let t of this.targets.values()){if(!(or(t.key)&&t.mesh.visible)){t.group&&(t.group.visible=!1),t.usingCutGeo&&this.syncOuterGeometryCut(t,!1),this.hideCallouts(t);continue}this.ensureBuilt(t),this.syncOuterGeometryCut(t,!0),t.group&&(t.group.visible=!0);let n=t.key===`sun`?this.sunFlowTime:this.simFlowTime;if(t.wallMat&&(t.wallMat.uniforms.uFlowTime.value=n),t.coreMat&&(t.coreMat.uniforms.uFlowTime.value=n),t.mesh.updateWorldMatrix(!0,!1),t.mesh.getWorldPosition(this.tmpBodyPos),t.mesh.getWorldQuaternion(this.tmpQuat),this.tmpInvQuat.copy(this.tmpQuat).invert(),t.wallMat&&(t.key===`sun`?t.wallMat.uniforms.uSunDirLocal.value.set(1,1,1).normalize():t.wallMat.uniforms.uSunDirLocal.value.copy(this.tmpSunPos).sub(this.tmpBodyPos).applyQuaternion(this.tmpInvQuat).normalize()),!cr(t.spec.name)||o){this.hideCallouts(t);continue}this.tmpScale.setFromMatrixScale(t.mesh.matrixWorld);let r=t.radius*Math.max(this.tmpScale.x,1e-12),s=e.position.distanceTo(this.tmpBodyPos)/Math.max(r,1e-12);this.tmpCamLocal.copy(e.position).sub(this.tmpBodyPos).applyQuaternion(this.tmpInvQuat).normalize();let c=(this.tmpCamLocal.x+this.tmpCamLocal.y+this.tmpCamLocal.z)*.57735;if(s>11.5||s<1.12||c<.06){this.hideCallouts(t);continue}let l=Math.max(0,Math.min(1,(11.5-s)/2.2))*Math.max(0,Math.min(1,(c-.06)/.22)),u=t.calloutEls??[],d=t.calloutPositions??[],f=[];for(let t=0;t<u.length;t++){let n=u[t];if(this.tmpWorldPos.copy(d[t]).multiplyScalar(r).applyQuaternion(this.tmpQuat).add(this.tmpBodyPos),this.tmpProj.copy(this.tmpWorldPos).project(e),this.tmpProj.z<-1||this.tmpProj.z>1){n.style.display=`none`;continue}let o=(this.tmpProj.x*.5+.5)*i,s=(-this.tmpProj.y*.5+.5)*a;if(o<40||o>i-40||s<40||s>a-70)n.style.display=`none`;else{for(let e=0;e<5;e++){let e=!1;for(let t=0;t<f.length;t++)Math.abs(f[t].x-o)<130&&Math.abs(f[t].y-s)<22&&(s=f[t].y+23,e=!0);if(!e)break}f.push({x:o,y:s}),n.style.display=`inline-flex`,n.style.opacity=l.toFixed(2),n.style.transform=`translate3d(${o.toFixed(1)}px, ${s.toFixed(1)}px, 0)`}}}}},ei=[{id:`mercury`,label:`Mercury`,folder:`mercury_z6`},{id:`venus`,label:`Venus`,folder:`venus_z4`},{id:`earth`,label:`Earth`,folder:`earth_z6`},{id:`moon`,label:`Moon (Earth)`,folder:`moon_z6`},{id:`mars`,label:`Mars`,folder:`mars_z7`},{id:`phobos`,label:`Phobos (Mars)`,folder:`phobos_z3`},{id:`deimos`,label:`Deimos (Mars)`,folder:`deimos_z4`},{id:`vesta`,label:`Vesta`,folder:`vesta_z5`},{id:`ceres`,label:`Ceres`,folder:`ceres_z5`},{id:`io`,label:`Io (Jupiter)`,folder:`io_z4`},{id:`europa`,label:`Europa (Jupiter)`,folder:`europa_z4`},{id:`ganymede`,label:`Ganymede (Jupiter)`,folder:`ganymede_z4`},{id:`callisto`,label:`Callisto (Jupiter)`,folder:`callisto_z4`},{id:`mimas`,label:`Mimas (Saturn)`,folder:`mimas_z3`},{id:`enceladus`,label:`Enceladus (Saturn)`,folder:`enceladus_z5`},{id:`tethys`,label:`Tethys (Saturn)`,folder:`tethys_z3`},{id:`dione`,label:`Dione (Saturn)`,folder:`dione_z4`},{id:`rhea`,label:`Rhea (Saturn)`,folder:`rhea_z4`},{id:`titan`,label:`Titan (Saturn)`,folder:`titan_z4`},{id:`iapetus`,label:`Iapetus (Saturn)`,folder:`iapetus_z3`},{id:`miranda`,label:`Miranda (Uranus)`,folder:`miranda_z4`},{id:`ariel`,label:`Ariel (Uranus)`,folder:`ariel_z4`},{id:`umbriel`,label:`Umbriel (Uranus)`,folder:`umbriel_z3`},{id:`titania`,label:`Titania (Uranus)`,folder:`titania_z3`},{id:`oberon`,label:`Oberon (Uranus)`,folder:`oberon_z3`},{id:`triton`,label:`Triton (Neptune)`,folder:`triton_z4`},{id:`pluto`,label:`Pluto`,folder:`pluto_z4`},{id:`charon`,label:`Charon (Pluto)`,folder:`charon_z4`}],ti={moon:`moon_z6`,mars:`mars_z7`,mercury:`mercury_z6`,venus:`venus_z4`,earth:`earth_z6`,ceres:`ceres_z5`,vesta:`vesta_z5`,pluto:`pluto_z4`,charon:`charon_z4`,phobos:`phobos_z3`,deimos:`deimos_z4`,io:`io_z4`,europa:`europa_z4`,ganymede:`ganymede_z4`,callisto:`callisto_z4`,mimas:`mimas_z3`,enceladus:`enceladus_z5`,tethys:`tethys_z3`,dione:`dione_z4`,rhea:`rhea_z4`,titan:`titan_z4`,iapetus:`iapetus_z3`,miranda:`miranda_z4`,ariel:`ariel_z4`,umbriel:`umbriel_z3`,titania:`titania_z3`,oberon:`oberon_z3`,triton:`triton_z4`};function ni(e){return typeof e==`string`&&e in ti}var ri={Moon:`moon`,Mars:`mars`,Mercury:`mercury`,Venus:`venus`,Earth:`earth`,Ceres:`ceres`,Vesta:`vesta`,Pluto:`pluto`,Charon:`charon`,Phobos:`phobos`,Deimos:`deimos`,Io:`io`,Europa:`europa`,Ganymede:`ganymede`,Callisto:`callisto`,Mimas:`mimas`,Enceladus:`enceladus`,Tethys:`tethys`,Dione:`dione`,Rhea:`rhea`,Titan:`titan`,Iapetus:`iapetus`,Miranda:`miranda`,Ariel:`ariel`,Umbriel:`umbriel`,Titania:`titania`,Oberon:`oberon`,Triton:`triton`};function ii(e){if(ri[e])return ri[e];let t=e.trim().toLowerCase();return ni(t)?t:null}function ai(e){let t=ti[e];return`${`https://tiles.whiterabbit.vision`.replace(/\/+$/,``)}/${t}`}function oi(e){return`${`https://tiles.whiterabbit.vision`.replace(/\/+$/,``)}/stars/${e}`}function si(){return`${`https://tiles.whiterabbit.vision`.replace(/\/+$/,``)}/stars/dr4/sky/sky_index.json`}function ci(e){return`${`https://tiles.whiterabbit.vision`.replace(/\/+$/,``)}/stars/dr4/sky/${e}`}function li(){return`${`https://tiles.whiterabbit.vision`.replace(/\/+$/,``)}/stars/dr4/octree/octree_index.json`}function ui(e){return`${`https://tiles.whiterabbit.vision`.replace(/\/+$/,``)}/stars/dr4/octree/${e}`}var di=`https://whiterabbit-share-links.live-clouds-mirror.workers.dev/gaia-cone`;function fi(){return`${`https://tiles.whiterabbit.vision`.replace(/\/+$/,``)}/galaxies/galaxies_manifest.json`}function pi(e){return`${`https://tiles.whiterabbit.vision`.replace(/\/+$/,``)}/galaxies/${e}`}function mi(e,t,n,r,i,a){return`${di.replace(/\/+$/,``)}?face=${e}&z=${t}&x=${n}&y=${r}&minMag=${i.toFixed(1)}&maxMag=${a.toFixed(1)}`}function hi(e,t,n,r){let i=e=>e>=.5?1/3*(4*e*e-1):1/3*(1-4*(1-e)**2),a=i(t),o=i(n),s=0,c=0,l=0;switch(e){case 0:s=1,c=a,l=o;break;case 1:s=-a,c=1,l=o;break;case 2:s=-a,c=-o,l=1;break;case 3:s=-1,c=-o,l=-a;break;case 4:s=o,c=-1,l=-a;break;case 5:s=o,c=a,l=-1}let u=Math.sqrt(s*s+c*c+l*l);return r.set(s/u,l/u,-c/u),r}var gi={faceUvToXyz:hi,getTileBounds:function(e,t,n,r,i,a,o){if(r===0){if(e===2){let e=new g;typeof o==`number`?e.set(o,o,o):Array.isArray(o)?e.set(o[0],o[1]||o[0],o[2]||o[0]):e.copy(o);let t=new fe,n=Math.max(e.x,e.z)+a,r=e.y*Math.sin(35*Math.PI/180)+i;return t.min.set(-n,r,-n),t.max.set(n,e.y+a,n),t}if(e===5){let e=new g;typeof o==`number`?e.set(o,o,o):Array.isArray(o)?e.set(o[0],o[1]||o[0],o[2]||o[0]):e.copy(o);let t=new fe,n=Math.max(e.x,e.z)+a,r=e.y*Math.sin(-35*Math.PI/180)+a;return t.min.set(-n,-e.y+i,-n),t.max.set(n,r,n),t}}let s=new g;typeof o==`number`?s.set(o,o,o):Array.isArray(o)?s.set(o[0],o[1]||o[0],o[2]||o[0]):s.copy(o);let c=1/(1<<r),l=t*c,u=n*c,d=new fe,f=new g;for(let t=0;t<=4;t++)for(let n=0;n<=4;n++){hi(e,l+t/4*c,u+n/4*c,f);let r=f.clone();r.x*=s.x+i,r.y*=s.y+i,r.z*=s.z+i,d.expandByPoint(r);let o=f.clone();o.x*=s.x+a,o.y*=s.y+a,o.z*=s.z+a,d.expandByPoint(o)}let p=Math.max(s.x,s.y,s.z);return d.expandByScalar(p*.05)},getTileOBB:function(e,t,n,r,i,o,s){let c=new a,l=new g;typeof s==`number`?l.set(s,s,s):Array.isArray(s)?l.set(s[0],s[1]||s[0],s[2]||s[0]):l.copy(s);let u=1/(1<<r),d=(t+.5)*u,f=(n+.5)*u,p=new g;hi(e,d,f,p);let m=(i+o)/2;c.center.copy(p).multiply(l).addScaledVector(p,m);let h=p.clone().normalize(),_=new g(0,0,1);Math.abs(h.z)>.99&&_.set(1,0,0);let v=new g().crossVectors(_,h).normalize(),y=new g().crossVectors(h,v).normalize(),b=new oe;b.set(v.x,y.x,h.x,v.y,y.y,h.y,v.z,y.z,h.z),c.rotation.copy(b);let x=[{u:t*u,v:n*u},{u:(t+1)*u,v:n*u},{u:t*u,v:(n+1)*u},{u:(t+1)*u,v:(n+1)*u}],S=0,C=0,w=1/0,T=-1/0,E=new g,D=b.clone().transpose(),O=p.clone().multiply(l).addScaledVector(p,o);O.sub(c.center).applyMatrix3(D),w=Math.min(w,O.z),T=Math.max(T,O.z);for(let t of x){hi(e,t.u,t.v,E);let n=E.clone();n.x*=l.x+o,n.y*=l.y+o,n.z*=l.z+o;let r=E.clone();r.x*=l.x+i,r.y*=l.y+i,r.z*=l.z+i;let a=n.sub(c.center).applyMatrix3(D),s=r.sub(c.center).applyMatrix3(D);S=Math.max(S,Math.abs(a.x),Math.abs(s.x)),C=Math.max(C,Math.abs(a.y),Math.abs(s.y)),w=Math.min(w,a.z,s.z),T=Math.max(T,a.z,s.z)}let ee=(w+T)/2,k=T-w,A=h.clone().multiplyScalar(ee);c.center.add(A);let j=k/2;return c.halfSize.set(S*1.05,C*1.05,j+100),c}},_i=class{buffer;header;json;binaryChunk;tileAvailability=null;contentAvailability=null;childSubtreeAvailability=null;constructor(){}async parse(e){if(this.buffer=e,this.header=this.parseHeader(e),this.header.magic!==`subt`){console.error(`Invalid Subtree Magic:`,this.header.magic,`Ascii codes:`,this.header.magic.split(``).map(e=>e.charCodeAt(0)),`Buffer length:`,e.byteLength);let t=new TextDecoder().decode(new Uint8Array(e).slice(0,20));throw console.error(`Buffer Preview (Text):`,t),Error(`Invalid Subtree Magic`)}if(24+this.header.jsonByteLength>e.byteLength)throw console.error(`[SubtreeParser] Buffer too small for JSON chunk`,{header:this.header,bufferSize:e.byteLength}),Error(`Buffer too small for JSON chunk`);let t=24+this.header.jsonByteLength,n=new Uint8Array(e,24,this.header.jsonByteLength),r=new TextDecoder().decode(n);this.json=JSON.parse(r);let i=t;this.binaryChunk=new DataView(e,i,this.header.binaryByteLength),this.tileAvailability=this.createBitstream(this.json.tileAvailability);let a=Array.isArray(this.json.contentAvailability)?this.json.contentAvailability[0]:this.json.contentAvailability;if(this.contentAvailability=this.createBitstream(a),this.childSubtreeAvailability=this.createBitstream(this.json.childSubtreeAvailability),this.json.propertyTables)for(let e of this.json.propertyTables)e.class===`tileMetadata`&&(this.tileMetadataTable=new na(this.buffer,this.binaryChunk,this.json.bufferViews,e))}parseHeader(e){let t=new DataView(e);return{magic:String.fromCharCode(t.getUint8(0),t.getUint8(1),t.getUint8(2),t.getUint8(3)),version:t.getUint32(4,!0),jsonByteLength:Number(t.getBigUint64(8,!0)),binaryByteLength:Number(t.getBigUint64(16,!0))}}createBitstream(e){if(!e)return null;if(typeof e.constant==`number`)return new ea(e.constant===1);if(typeof e.bitstream==`number`){let t=this.json.bufferViews[e.bitstream],n=t.byteOffset||0,r=t.byteLength;return new ta(new Uint8Array(this.buffer,this.binaryChunk.byteOffset+n,r))}return null}tileMetadataTable=null;getTileMetadata(e){return this.tileMetadataTable?this.tileMetadataTable.getProperties(e):null}getTileAvailable(e){return this.tileAvailability?this.tileAvailability.get(e):!1}getContentAvailable(e){return this.contentAvailability?this.contentAvailability.get(e):!1}getChildSubtreeAvailable(e){return this.childSubtreeAvailability?this.childSubtreeAvailability.get(e):!1}},ea=class{value;constructor(e){this.value=e}get(e){return this.value}},ta=class{data;constructor(e){this.data=e}get(e){let t=Math.floor(e/8),n=e%8;return t>=this.data.length?!1:(this.data[t]>>n&1)==1}},na=class{properties={};count;constructor(e,t,n,r){this.count=r.count;for(let[i,a]of Object.entries(r.properties)){let r=a;if(typeof r.values==`number`){let a=n[r.values],o=a.byteOffset||0,s=a.byteLength,c=t.byteOffset+o,l=new DataView(e,c,s);i===`minHeight`||i===`maxHeight`?this.properties[i]={type:`SCALAR`,view:l}:i===`occPoint`&&(this.properties[i]={type:`VEC3`,view:l})}}}getProperties(e){if(e>=this.count)return console.warn(`[PropertyTable] Index ${e} out of range (count=${this.count})`),null;let t={};if(this.properties.minHeight&&(t.minHeight=this.properties.minHeight.view.getFloat32(e*4,!0)),this.properties.maxHeight&&(t.maxHeight=this.properties.maxHeight.view.getFloat32(e*4,!0)),this.properties.occPoint){let n=this.properties.occPoint.view,r=e*12;try{let i=n.getFloat32(r,!0),a=n.getFloat32(r+4,!0),o=n.getFloat32(r+8,!0);Number.isNaN(i)||Number.isNaN(a)||Number.isNaN(o)?console.error(`[PropertyTable] NaN detected at index ${e}:`,{rawX:i,rawY:a,rawZ:o}):t.occPoint=new g(i,o,-a)}catch(t){console.error(`[PropertyTable] Error reading occPoint at index ${e}, offset ${r}:`,t)}}return t}},ra=class e{static getMortonIndex(t,n,r){let i=0;for(let e=0;e<t;e++)i+=4**e;let a=e.morton2D(n,r);return i+a}static morton2D(e,t){return e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}},ia=`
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
`,aa=class extends N{constructor(e={},t={}){let n={uHeightMap:{value:e.uHeightMap?.value??null},uColorMap:{value:e.uColorMap?.value??null},uAlbedoMap:{value:e.uAlbedoMap?.value??null},uHasAlbedo:{value:e.uHasAlbedo?.value??!1},uMinHeight:{value:e.uMinHeight?.value??0},uMaxHeight:{value:e.uMaxHeight?.value??0},uHeightMapSize:{value:e.uHeightMapSize?.value??259},uDemUvExact:{value:e.uDemUvExact?.value??!0},uRadii:{value:e.uRadii?.value??new g(1737400,1737400,1737400)},uTileParams:{value:e.uTileParams?.value??new _(0,0,0,0)},uSunDirWorld:{value:e.uSunDirWorld?.value??new g(1,1,1).normalize()},uSunIntensity:{value:e.uSunIntensity?.value??2.2},uAmbientIntensity:{value:e.uAmbientIntensity?.value??.008},uHeadlampIntensity:{value:e.uHeadlampIntensity?.value??0},uHeadlampColor:{value:e.uHeadlampColor?.value??new I(0xf4f8ff)},uOpacity:{value:e.uOpacity?.value??1},uDisableHeightmap:{value:e.uDisableHeightmap?.value??!1},uHeightEncoding:{value:e.uHeightEncoding?.value??0},uShowNormals:{value:e.uShowNormals?.value??!1},uColorByLevel:{value:e.uColorByLevel?.value??!1},uLevelColor:{value:e.uLevelColor?.value??new I(1,1,1)},uEnablePanSharpening:{value:e.uEnablePanSharpening?.value??!0},uPolarUvMode:{value:e.uPolarUvMode?.value??0},uColorUvTransform:{value:e.uColorUvTransform?.value??new L(1,0)},uAlbedoUvTransform:{value:e.uAlbedoUvTransform?.value??new L(1,0)},uColorMapSize:{value:e.uColorMapSize?.value??256},uAlbedoMapSize:{value:e.uAlbedoMapSize?.value??1024},uColorSmoothness:{value:e.uColorSmoothness?.value??2},uRoughness:{value:e.uRoughness?.value??.95},uRegolithFactor:{value:e.uRegolithFactor?.value??.35},uReliefStrength:{value:e.uReliefStrength?.value??1},uNormalSharpness:{value:e.uNormalSharpness?.value??.88},uMicroBumpStrength:{value:e.uMicroBumpStrength?.value??.34},uSelfShadowStrength:{value:e.uSelfShadowStrength?.value??.85},uDetailMap:{value:e.uDetailMap?.value??null},uHasDetailMap:{value:e.uHasDetailMap?.value??!1},uDetailStrength:{value:e.uDetailStrength?.value??.75},uSourceUvRect:{value:e.uSourceUvRect?.value??new _(0,0,1,0)},uProceduralStrength:{value:e.uProceduralStrength?.value??1},uSurfaceMode:{value:e.uSurfaceMode?.value??0},uTime:{value:e.uTime?.value??0},uNightLightsMap:{value:e.uNightLightsMap?.value??null},uHasNightLights:{value:e.uHasNightLights?.value??!1},uHasPerTileNightLights:{value:e.uHasPerTileNightLights?.value??!1},uNightLightsIntensity:{value:e.uNightLightsIntensity?.value??1},uCloudMap:{value:e.uCloudMap?.value??null},uHasCloudMap:{value:e.uHasCloudMap?.value??!1},uLiveCloudMap:{value:e.uLiveCloudMap?.value??null},uUseLiveClouds:{value:e.uUseLiveClouds?.value??!1},uCloudDrift:{value:e.uCloudDrift?.value??0},uCloudShadowStrength:{value:e.uCloudShadowStrength?.value??.88},uSeasonsMap:{value:e.uSeasonsMap?.value??null},uHasSeasonsMap:{value:e.uHasSeasonsMap?.value??!1},uSeasonMonth:{value:e.uSeasonMonth?.value??6},uEclipseOccluder:{value:e.uEclipseOccluder?.value??new _(0,0,0,0)},uEclipseSunDirLocal:{value:e.uEclipseSunDirLocal?.value??new g(1,0,0)},uEclipseParams:{value:e.uEclipseParams?.value??new g(.00465,0,0)},uCutawayEnabled:{value:e.uCutawayEnabled?.value??0}},r=t.landingDetail??!0,i={};n.uSurfaceMode.value===1&&(i.USE_EARTH_OCEAN=1),r&&(i.USE_LANDING_DETAIL=1),r&&n.uSurfaceMode.value===0&&(i.USE_PROC_CRATERS=1),n.uHasAlbedo.value&&n.uSurfaceMode.value!==1&&(i.USE_HAS_ALBEDO=1),super({defines:i,uniforms:n,vertexShader:`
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

        ${ia}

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
          // any hairline crack even across Z10<->Z12 LOD transitions on steep cliffs
          float skirtDrop = aSkirt * max(tileUVSize * rAvg * 0.012, 8.0 * radiusScale);
          vec4 localPos = vec4(spherePos * (uRadii + h - skirtDrop), 1.0);
          vLocalSurfacePos = spherePos * (uRadii + h);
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

        ${ia}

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
          if (uCutawayEnabled > 0.5 && vSpherePos.x > 0.0 && vSpherePos.y > 0.0 && vSpherePos.z > 0.0) {
            discard;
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

              // Attenuate right on S2 cube-face boundaries where tangent axes bend
              float faceEdgeMin = min(min(vFaceUv.x, 1.0 - vFaceUv.x), min(vFaceUv.y, 1.0 - vFaceUv.y));
              float edgeAtten = smoothstep(0.0, 0.0004, faceEdgeMin);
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

              float faceEdgeMin = min(min(vFaceUv.x, 1.0 - vFaceUv.x), min(vFaceUv.y, 1.0 - vFaceUv.y));
              float edgeAtten = smoothstep(0.0, 0.0004, faceEdgeMin) * landWeight;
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

              float landWeightS = (1.0 - waterMask) * validAtlasLand;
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
              // gently dark-adapts up when descending into Low Earth Orbit over the night hemisphere)
              float eyeAdapt = mix(1.0, 1.45, smoothstep(2600000.0, 650000.0, vLocalDist));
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
                horizonAtten * horizonTint * eyeAdapt * uNightLightsIntensity;

              litColor += cityEmit;
            }
          }
          #endif

          gl_FragColor = vec4(litColor, uOpacity);

          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,side:0,transparent:!1,depthWrite:!0,depthTest:!0})}},W={UNLOADED:0,LOADING:1,LOADED:2,FAILED:3},oa=class e{static HITBOX_GEO=new D(1,1,1);static HITBOX_MAT=new P({visible:!0,opacity:0,transparent:!0,depthWrite:!1});static TEXT_DECODER=new TextDecoder(`utf-8`);tileset;parent;face;zoom;x;y;boundingBox;obb;geometricError;occPoint;minHeight;maxHeight;state=W.UNLOADED;sceneObject=null;isCurrentlyRefined=!1;children=[];userData={};mortonIndex;lastVisitedFrame=0;subtreeParser=null;loadedFrame=-1;isSubtreeRoot=!1;isVirtual=!1;virtualSourceTile=null;lastFailedTime=0;heightData=null;heightDim=0;useHorizonCulling=!0;isFallbackOccPoint=!1;subtreeLoading=!1;abortController=null;lastShowNormals=!1;lastShowOcc=!1;lastColorByLevel=!1;lastUniformVersion=-1;constructor(e,t,n,r,i,a,o,s=-1e4,c=1e4,l=null){this.tileset=e,this.parent=t,this.face=n,this.zoom=r,this.x=i,this.y=a,this.geometricError=o,this.maxHeight=c,this.minHeight=s;let u=this.tileset.ellipsoidRadii;if(this.boundingBox=gi.getTileBounds(n,i,a,r,s,c,u),this.obb=gi.getTileOBB(n,i,a,r,s,c,u),this.mortonIndex=0,l&&l.lengthSq()>1)this.occPoint=l,this.useHorizonCulling=!0,this.isFallbackOccPoint=!1;else{let e=Math.max(0,this.maxHeight),t=this.obb.center.clone().normalize(),n=t.clone().multiply(u);this.occPoint=n.addScaledVector(t,e),this.useHorizonCulling=!0,this.isFallbackOccPoint=!0}}get id(){return`${this.face}_${this.zoom}_${this.x}_${this.y}`}loadSubtree(){let e=`${this.tileset.baseUrl}/subtrees/face${this.face}_${this.zoom}_${this.x}_${this.y}.subtree${this.tileset.tileCacheQuery}`;return this.subtreeLoading||this.subtreeParser?Promise.resolve():(this.subtreeLoading=!0,fetch(e).then(t=>{if(!t.ok)throw Error(`Failed to load subtree ${e}`);return t.arrayBuffer()}).then(async e=>{let t=new _i;await t.parse(e),this.subtreeParser=t;let n=this.subtreeParser.getTileMetadata(0);if(n&&n.minHeight!==void 0){let e=this.tileset.ellipsoidRadii,t=n.minHeight,r=n.maxHeight;n.occPoint&&n.occPoint.lengthSq()>1?(this.occPoint=n.occPoint,this.useHorizonCulling=!0,this.isFallbackOccPoint=!1):n.occPoint&&console.warn(`[${this.id}] Ignoring Zero-length OccPoint from Subtree`),this.minHeight=t,this.maxHeight=r,this.boundingBox=gi.getTileBounds(this.face,this.x,this.y,this.zoom,this.minHeight,this.maxHeight,e),this.obb=gi.getTileOBB(this.face,this.x,this.y,this.zoom,t,r,e)}this.subtreeLoading=!1}).catch(e=>{this.subtreeLoading=!1,console.error(`[${this.id}] Failed to load subtree`,e)}))}checkChildAvailability(e,t,n){if(!this.subtreeParser&&this.parent)return this.parent.checkChildAvailability(e,t,n);if(this.subtreeParser){let r=n-this.zoom,i=2**r,a=this.x*i,o=this.y*i,s=e-a,c=t-o,l=ra.getMortonIndex(r,s,c);return this.subtreeParser.getTileAvailable(l)}return!1}checkContentAvailability(){if(this.isVirtual)return!0;let e=this;for(;e&&!e.subtreeParser&&(!e.isSubtreeRoot||e.subtreeParser);)e=e.parent;if(e&&e.subtreeParser){let t=this.zoom-e.zoom,n=2**t,r=e.x*n,i=e.y*n,a=this.x-r,o=this.y-i,s=ra.getMortonIndex(t,a,o);return e.subtreeParser.getContentAvailable(s)}return!0}checkNewSubtreeAvailability(e,t,n){let r=this;for(;r&&!r.subtreeParser;){if(r.isSubtreeRoot&&!r.subtreeParser)return!1;r=r.parent}if(r&&r.subtreeParser){let i=2**(n-r.zoom),a=r.x*i,o=r.y*i,s=e-a,c=t-o,l=ra.morton2D(s,c);return r.subtreeParser.getChildSubtreeAvailable(l)}return!1}getChildMetadata(e,t,n){let r=this;for(;r&&!r.subtreeParser;){if(r.isSubtreeRoot&&!r.subtreeParser)return null;r=r.parent}if(r&&r.subtreeParser){let i=n-r.zoom,a=2**i,o=r.x*a,s=r.y*a,c=e-o,l=t-s,u=ra.getMortonIndex(i,c,l);return r.subtreeParser.getTileMetadata(u)}return null}async loadContent(){if(this.state!==W.UNLOADED)return;this.state=W.LOADING;let e=new AbortController;this.abortController=e;let t=e.signal;try{let n=this.getContentUrl(),r=await this.tileset.fetchTileBuffer(n,t);if(t.aborted||this.abortController!==e){this.abortController===e&&(this.state=W.UNLOADED);return}if(this.tileset.tileFormat===`proprietary_heightmap`&&this.tileset.templateGeometry){if(await this.tryHandleProprietaryGlbDirect(r,e))return;if(t.aborted||this.abortController!==e){this.abortController===e&&(this.state=W.UNLOADED);return}}let i=await this.tileset.parseGltfBuffer(r,t);if(t.aborted||this.abortController!==e){this.abortController===e&&(this.state=W.UNLOADED);return}await this.handleLoadedGltf(i,e)}catch(n){if(this.abortController!==e)return;if(n instanceof Error&&(n.name===`AbortError`||n.message===`Aborted`)||t.aborted){this.state=W.UNLOADED;return}console.error(`Failed to load tile ${this.id}`,n),this.state=W.FAILED,this.lastFailedTime=performance.now()}finally{this.abortController===e&&(this.abortController=null)}}async decodeHeightmapBuffer(e,t,n=0,r=e.byteLength-n){let i=0,a=null;if(t===`image/x-s2-heightmap-deflate`){let t=new DataView(e,n,r),o=t.getUint16(0,!0),s=t.getUint8(2),c=t.getUint8(3);i=t.getUint16(4,!0);let l=Math.max(1,t.getUint16(6,!0)),u=t.getUint32(8,!0);if(o!==12883||s!==1||c!==1&&c!==2||i<2)throw Error(`Unsupported compressed heightmap header: magic=0x${o.toString(16)} v=${s} m=${c} dim=${i}`);let d=new Uint8Array(e,n+12,u),f=new DecompressionStream(`deflate`),p=f.writable.getWriter(),m=p.write(d).then(()=>p.close()),h=await new Response(f.readable).arrayBuffer();await m;let g=i*i,_=new Uint8Array(h);if(_.byteLength<g*2)throw Error(`Decompressed heightmap too small: got ${_.byteLength}, expected ${g*2}`);let v=new Uint16Array(g),y=1/l;a=new Float32Array(g);{let e=_[0]<<8|_[g],t=(e>>>1^-(e&1))&65535;v[0]=t,a[0]=t*y;for(let e=1;e<i;e++){let t=_[e]<<8|_[g+e],n=t>>>1^-(t&1),r=v[e-1]+n&65535;v[e]=r,a[e]=r*y}}if(c===2)for(let e=1;e<i;e++){let t=e*i,n=t-i,r=_[t]<<8|_[g+t],o=v[n]+(r>>>1^-(r&1))&65535;v[t]=o,a[t]=o*y;let s=o,c=v[n];for(let e=1;e<i;e++){let r=t+e,i=v[n+e],o=_[r]<<8|_[g+r],l=o>>>1^-(o&1),u=s>i?s:i,d=s<i?s:i,f=(c>=u?d:c<=d?u:s+i-c)+l&65535;v[r]=f,a[r]=f*y,s=f,c=i}}else for(let e=1;e<i;e++){let t=e*i,n=t-i,r=_[t]<<8|_[g+t],o=v[n]+(r>>>1^-(r&1))&65535;v[t]=o,a[t]=o*y;let s=o;for(let e=1;e<i;e++){let r=t+e,i=_[r]<<8|_[g+r],o=i>>>1^-(i&1),c=(s+v[n+e]>>>1)+o&65535;v[r]=c,a[r]=c*y,s=c}}}else{let t=Math.floor(r/2);i=Math.floor(Math.sqrt(t));let o=i*i;if(t>=o&&t<=o+2){let t=new Uint16Array(e,n,o);a=new Float32Array(o);for(let e=0;e<o;e++)a[e]=t[e]/65535}else console.error(`[S2Tile] Non-square height buffer: ${t} shorts (Dim=${i}, Req=${o})`)}if(!a||i<=0)return null;let o=new ge(a,i,i,de,ie);return o.wrapS=z,o.wrapT=z,o.minFilter=j,o.magFilter=j,o.needsUpdate=!0,this.heightData=a,this.heightDim=i,o}sampleBaseHeightMeters(e,t){if(!this.heightData||this.heightDim<4)return null;let n=this.heightDim,r=n-3,i=!this.tileset.demUvExact&&this.zoom<=6,a=i?(e*(n-4)+2.5)/n:(e*r+1.5)/n,o=i?((1-t)*(n-4)+2.5)/n:((1-t)*r+1.5)/n,s=Math.max(0,Math.min(n-1.001,a*n-.5)),c=Math.max(0,Math.min(n-1.001,o*n-.5)),l=Math.floor(s),u=Math.floor(c),d=Math.min(n-1,l+1),f=Math.min(n-1,u+1),p=s-l,m=c-u,h=this.heightData[u*n+l],g=this.heightData[u*n+d],_=this.heightData[f*n+l],v=this.heightData[f*n+d],y=(h+(g-h)*p)*(1-m)+(_+(v-_)*p)*m;return this.minHeight+y*(this.maxHeight-this.minHeight)}buildVirtualSceneObject(){if(!this.isVirtual||this.state===W.LOADED)return!1;let t=this.virtualSourceTile;if(!t||t.state!==W.LOADED||!t.sceneObject||!this.tileset.templateGeometry)return!1;let n=t.sceneObject.material;if(!n?.uniforms)return!1;let r=this.zoom-t.zoom,i=1/2**r,a=(this.x-(t.x<<r))*i,o=(this.y-(t.y<<r))*i;this.minHeight=t.minHeight,this.maxHeight=t.maxHeight;let s=this.tileset.ellipsoidRadii;this.boundingBox=gi.getTileBounds(this.face,this.x,this.y,this.zoom,this.minHeight-20,this.maxHeight+20,s),this.obb=gi.getTileOBB(this.face,this.x,this.y,this.zoom,this.minHeight-20,this.maxHeight+20,s);let c=this.obb.center.clone().normalize(),l=c.clone().multiply(s);this.occPoint=l.addScaledVector(c,Math.max(0,this.maxHeight+20));let u=new aa({uHeightMap:{value:n.uniforms.uHeightMap.value},uColorMap:{value:n.uniforms.uColorMap.value},uAlbedoMap:{value:n.uniforms.uAlbedoMap.value},uHasAlbedo:{value:n.uniforms.uHasAlbedo.value},uMinHeight:{value:t.minHeight},uMaxHeight:{value:t.maxHeight},uHeightMapSize:{value:n.uniforms.uHeightMapSize?.value??259},uDemUvExact:{value:this.tileset.demUvExact},uHeightEncoding:{value:n.uniforms.uHeightEncoding.value},uEnablePanSharpening:{value:this.tileset.debug.enablePanSharpening},uPolarUvMode:{value:this.tileset.debug.polarUvMode},uColorUvTransform:{value:n.uniforms.uColorUvTransform.value.clone()},uAlbedoUvTransform:{value:n.uniforms.uAlbedoUvTransform.value.clone()},uColorMapSize:{value:n.uniforms.uColorMapSize.value},uAlbedoMapSize:{value:n.uniforms.uAlbedoMapSize.value},uColorSmoothness:{value:this.tileset.debug.colorSmoothness},uRoughness:{value:this.tileset.shading.roughness},uRegolithFactor:{value:this.tileset.shading.regolithFactor},uReliefStrength:{value:this.tileset.shading.reliefStrength},uNormalSharpness:{value:this.tileset.shading.normalSharpness},uMicroBumpStrength:{value:this.tileset.shading.microBumpStrength},uSelfShadowStrength:{value:this.tileset.shading.selfShadowStrength},uDetailMap:{value:this.tileset.detailMap},uHasDetailMap:{value:!!this.tileset.detailMap},uDetailStrength:{value:this.tileset.shading.detailStrength},uSurfaceMode:{value:this.tileset.shading.surfaceMode},uTime:{value:this.tileset.elapsedTime},uNightLightsMap:{value:this.tileset.nightLightsMap},uHasNightLights:{value:!!this.tileset.nightLightsMap},uHasPerTileNightLights:{value:this.tileset.hasPerTileNightLights},uNightLightsIntensity:{value:this.tileset.nightLightsIntensity},uCloudMap:{value:this.tileset.earthCloudMap},uHasCloudMap:{value:!!this.tileset.earthCloudMap},uLiveCloudMap:{value:this.tileset.earthLiveCloudMap},uUseLiveClouds:{value:this.tileset.useLiveClouds&&!!this.tileset.earthLiveCloudMap},uCloudDrift:{value:this.tileset.cloudDriftCycles},uCloudShadowStrength:{value:this.tileset.cloudShadowStrength},uSeasonsMap:{value:this.tileset.earthSeasonsMap},uHasSeasonsMap:{value:!!this.tileset.earthSeasonsMap},uSeasonMonth:{value:this.tileset.seasonsEnabled?this.tileset.seasonMonth:6},uEclipseOccluder:{value:this.tileset.eclipseOccluder.clone()},uEclipseSunDirLocal:{value:this.tileset.eclipseSunDirLocal.clone()},uEclipseParams:{value:this.tileset.eclipseParams.clone()},uCutawayEnabled:{value:+!!this.tileset.cutawayEnabled},uSourceUvRect:{value:new _(a,o,i,t.zoom)},uProceduralStrength:{value:this.tileset.virtualLanding.enabled?this.tileset.virtualLanding.displacementStrength:0},uRadii:{value:this.tileset.ellipsoidRadii.clone()},uTileParams:{value:new _(this.face,this.zoom,this.x,this.y)}},{landingDetail:!0}),d=new A(this.tileset.templateGeometry,u);if(d.frustumCulled=!1,this.sceneObject=d,this.obb){let t=new A(e.HITBOX_GEO,e.HITBOX_MAT);t.userData.tile=this,t.position.copy(this.obb.center),t.scale.set(this.obb.halfSize.x*2,this.obb.halfSize.y*2,this.obb.halfSize.z*2);let n=new B().setFromMatrix3(this.obb.rotation);t.setRotationFromMatrix(n),d.add(t),d.userData.hitBox=t}return this.sceneObject.userData.tile=this,this.lastUniformVersion=-1,this.state=W.LOADED,this.loadedFrame=this.tileset.frameCount,this.tileset.onTileLoaded(this),this.updateDebugVisuals(!0),!0}async tryHandleProprietaryGlbDirect(t,n){if(t.byteLength<28)return!1;let r=new DataView(t);if(r.getUint32(0,!0)!==0x46546c67||r.getUint32(4,!0)!==2)return!1;let i=r.getUint32(12,!0);if(r.getUint32(16,!0)!==0x4e4f534a||20+i>t.byteLength)return!1;let a=20+i;if(a+8>t.byteLength)return!1;let o=r.getUint32(a,!0);if(r.getUint32(a+4,!0)!==5130562)return!1;let s=a+8;if(s+o>t.byteLength)return!1;let c=e.TEXT_DECODER.decode(new Uint8Array(t,20,i)),l=JSON.parse(c),u=l.images,d=l.bufferViews;if(!Array.isArray(u)||!Array.isArray(d))return!1;let f=null,p=null,m=null,h=[];for(let e of u)if((e.mimeType===`image/x-s2-heightmap-deflate`||e.mimeType===`image/x-s2-heightmap`)&&e.bufferView!==void 0)m=e;else if(e.mimeType===`image/ktx2`&&e.bufferView!==void 0){h.push(e);let t=(e.name||``).toLowerCase();t===`color`?f=e:t===`albedo`&&(p=e)}if(!f&&h.length>=1&&(f=h[0]),!p&&h.length>=2&&(p=h.find(e=>e!==f)??null),!m||!f)return!1;let g=e=>{let n=d[e];if(!n||n.byteLength===void 0)return null;let r=s+(n.byteOffset??0);return t.slice(r,r+n.byteLength)},_=g(f.bufferView),v=p?g(p.bufferView):null,y=d[m.bufferView];if(!_||!y)return!1;let b=n.signal,x=s+(y.byteOffset??0),S=y.byteLength,[C,w,T]=await Promise.all([this.tileset.transcodeKtx2(_,b),v?this.tileset.transcodeKtx2(v,b):Promise.resolve(null),this.decodeHeightmapBuffer(t,m.mimeType,x,S)]);if(b.aborted||this.abortController!==n)return T?.dispose(),C?.dispose(),w?.dispose(),!0;if(!T)return C?.dispose(),w?.dispose(),!1;C.colorSpace=he;let E=l.extras;return E&&(this.userData.extras||(this.userData.extras={}),Object.assign(this.userData.extras,E)),this.applyElevationMetadata(E),this.buildProprietarySceneObject(T,C,w,E),!0}applyElevationMetadata(e){let t=this.isSubtreeRoot?this.subtreeParser?.getTileMetadata(0)??null:this.parent?this.parent.getChildMetadata(this.x,this.y,this.zoom):null,n=t?.minHeight,r=t?.maxHeight;e?.minHeight!==void 0&&(n=e.minHeight),e?.maxHeight!==void 0&&(r=e.maxHeight),n!==void 0&&(this.minHeight=n),r!==void 0&&(this.maxHeight=r);let i=this.tileset.ellipsoidRadii;if(this.boundingBox=gi.getTileBounds(this.face,this.x,this.y,this.zoom,this.minHeight,this.maxHeight,i),this.obb=gi.getTileOBB(this.face,this.x,this.y,this.zoom,this.minHeight,this.maxHeight,i),e?.occPoint!==void 0){let t=e.occPoint;if(Array.isArray(t)&&t.length===3){let e=new g(t[0],t[2],-t[1]);this.isFallbackOccPoint&&e.lengthSq()>1&&(this.occPoint=e,this.useHorizonCulling=!0,this.isFallbackOccPoint=!1)}}if(this.isFallbackOccPoint){let e=this.obb.center.clone().normalize(),t=e.clone().multiply(i);this.occPoint=t.addScaledVector(e,Math.max(0,this.maxHeight))}return{minH:n??-1e4,maxH:r??1e4}}buildProprietarySceneObject(t,n,r,i){for(let e of[n,r])if(e){let t=Array.isArray(e.mipmaps)&&e.mipmaps.length>1;e.wrapS=z,e.wrapT=z,e.minFilter=t?pe:j,e.magFilter=j,t&&(e.anisotropy=4),e.needsUpdate=!0}r&&(r.colorSpace=``,r.needsUpdate=!0,this.tileset.shading.surfaceMode===1&&!this.tileset.hasPerTileNightLights&&(this.tileset.hasPerTileNightLights=!0)),this.tileset.preUploadTextures(t,n,r);let a=Number(i?.texturePadding??0),o=(e,t)=>{let n=e?.image,r=e?.mipmaps?.[0];return n?.width||r?.width||t},s=(e,t)=>{if(!a||a<=0)return new L(1,0);let n=o(e,t);return n<=2*a?new L(1,0):new L((n-2*a)/n,a/n)},c=o(t,259),l=o(n,256),u=o(r,1024),d=s(n,256),f=s(r,1024),p=new aa({uHeightMap:{value:t},uColorMap:{value:n},uAlbedoMap:{value:r},uHasAlbedo:{value:!!r},uMinHeight:{value:this.minHeight},uMaxHeight:{value:this.maxHeight},uHeightMapSize:{value:c},uDemUvExact:{value:this.tileset.demUvExact},uHeightEncoding:{value:0},uEnablePanSharpening:{value:this.tileset.debug.enablePanSharpening},uPolarUvMode:{value:this.tileset.debug.polarUvMode},uColorUvTransform:{value:d},uAlbedoUvTransform:{value:f},uColorMapSize:{value:l},uAlbedoMapSize:{value:u},uColorSmoothness:{value:this.tileset.debug.colorSmoothness},uRoughness:{value:this.tileset.shading.roughness},uRegolithFactor:{value:this.tileset.shading.regolithFactor},uReliefStrength:{value:this.tileset.shading.reliefStrength},uNormalSharpness:{value:this.tileset.shading.normalSharpness},uMicroBumpStrength:{value:this.tileset.shading.microBumpStrength},uSelfShadowStrength:{value:this.tileset.shading.selfShadowStrength},uDetailMap:{value:this.tileset.detailMap},uHasDetailMap:{value:!!this.tileset.detailMap},uDetailStrength:{value:this.tileset.shading.detailStrength},uSurfaceMode:{value:this.tileset.shading.surfaceMode},uTime:{value:this.tileset.elapsedTime},uNightLightsMap:{value:this.tileset.nightLightsMap},uHasNightLights:{value:!!this.tileset.nightLightsMap},uHasPerTileNightLights:{value:this.tileset.hasPerTileNightLights},uNightLightsIntensity:{value:this.tileset.nightLightsIntensity},uCloudMap:{value:this.tileset.earthCloudMap},uHasCloudMap:{value:!!this.tileset.earthCloudMap},uLiveCloudMap:{value:this.tileset.earthLiveCloudMap},uUseLiveClouds:{value:this.tileset.useLiveClouds&&!!this.tileset.earthLiveCloudMap},uCloudDrift:{value:this.tileset.cloudDriftCycles},uCloudShadowStrength:{value:this.tileset.cloudShadowStrength},uSeasonsMap:{value:this.tileset.earthSeasonsMap},uHasSeasonsMap:{value:!!this.tileset.earthSeasonsMap},uSeasonMonth:{value:this.tileset.seasonsEnabled?this.tileset.seasonMonth:6},uEclipseOccluder:{value:this.tileset.eclipseOccluder.clone()},uEclipseSunDirLocal:{value:this.tileset.eclipseSunDirLocal.clone()},uEclipseParams:{value:this.tileset.eclipseParams.clone()},uCutawayEnabled:{value:+!!this.tileset.cutawayEnabled},uSourceUvRect:{value:new _(0,0,1,this.zoom)},uProceduralStrength:{value:this.tileset.virtualLanding.enabled?this.tileset.virtualLanding.displacementStrength:0},uRadii:{value:this.tileset.ellipsoidRadii.clone()},uTileParams:{value:new _(this.face,this.zoom,this.x,this.y)}},{landingDetail:this.zoom>=5}),m=new A(this.tileset.templateGeometry,p);if(m.frustumCulled=!1,this.sceneObject=m,this.obb){let t=new A(e.HITBOX_GEO,e.HITBOX_MAT);t.userData.tile=this,t.position.copy(this.obb.center),t.scale.set(this.obb.halfSize.x*2,this.obb.halfSize.y*2,this.obb.halfSize.z*2);let n=new B().setFromMatrix3(this.obb.rotation);t.setRotationFromMatrix(n),m.add(t),m.userData.hitBox=t}this.sceneObject.userData.tile=this,this.lastUniformVersion=-1,this.state=W.LOADED,this.loadedFrame=this.tileset.frameCount,this.tileset.onTileLoaded(this),this.updateDebugVisuals(!0)}async handleLoadedGltf(t,n){t.parser?.json?.extensionsUsed||t.userData?.extensionsUsed;let r=t.scene,i=this.tileset.tileFormat===`proprietary_heightmap`,a=null,o=null,s=this.isSubtreeRoot?this.subtreeParser?.getTileMetadata(0)??null:this.parent?this.parent.getChildMetadata(this.x,this.y,this.zoom):null,c=s?.minHeight,l=s?.maxHeight,u=t.parser?.json?.extras;u?.minHeight!==void 0&&(c=u.minHeight),u?.maxHeight!==void 0&&(l=u.maxHeight),c!==void 0&&(this.minHeight=c),l!==void 0&&(this.maxHeight=l);let d=this.tileset.ellipsoidRadii;if(this.boundingBox=gi.getTileBounds(this.face,this.x,this.y,this.zoom,this.minHeight,this.maxHeight,d),this.obb=gi.getTileOBB(this.face,this.x,this.y,this.zoom,this.minHeight,this.maxHeight,d),u?.occPoint!==void 0){let e=u.occPoint;if(Array.isArray(e)&&e.length===3){let t=new g(e[0],e[2],-e[1]);this.isFallbackOccPoint&&t.lengthSq()>1&&(this.occPoint=t,this.useHorizonCulling=!0,this.isFallbackOccPoint=!1,console.log(`[${this.id}] Recovered OccPoint from GLB Extras:`,this.occPoint))}}if(this.isFallbackOccPoint){let e=this.obb.center.clone().normalize(),t=e.clone().multiply(d);this.occPoint=t.addScaledVector(e,Math.max(0,this.maxHeight))}let f=Promise.resolve(null),p=t.parser?.json?.textures,m=-1;if(p&&Array.isArray(p)){this.tileset.debug.consoleOutput&&(this.zoom===0||this.zoom===1)&&console.log(`[S2Tile] Inspecting Textures for ${this.id}:`,p.map(e=>e.name)),this.tileset.debug.consoleOutput&&this.zoom===0&&(console.groupCollapsed(`[S2Tile] Deep Debug ${this.id}`),console.log(`Textures:`,t.parser?.json?.textures),console.log(`Images:`,t.parser?.json?.images),console.groupEnd());for(let e=0;e<p.length;e++)if((p[e].name||``).toLowerCase()===`albedo`){m=e;break}if(m===-1&&p.length>0){let e=[];for(let n=0;n<p.length;n++){let r=p[n].source;if(r===void 0&&p[n].extensions?.KHR_texture_basisu&&(r=p[n].extensions.KHR_texture_basisu.source),r!==void 0){let i=t.parser?.json?.images?.[r];i&&i.mimeType!==`image/x-s2-heightmap`&&i.mimeType!==`image/x-s2-heightmap-deflate`&&e.push(n)}}e.length>=2&&(m=e[1])}m>=0&&(f=t.parser.getDependency(`texture`,m).catch(e=>(console.error(`[S2Tile] Failed to load albedo dependency for ${this.id}`,e),null)))}let h=t.parser?.json?.images;if(h&&Array.isArray(h))for(let e=0;e<h.length;e++){let n=h[e];if((n.mimeType===`image/x-s2-heightmap`||n.mimeType===`image/x-s2-heightmap-deflate`)&&n.bufferView!==void 0)try{let e=await t.parser.getDependency(`bufferView`,n.bufferView);if(a=await this.decodeHeightmapBuffer(e,n.mimeType)){i=!0;break}}catch(t){console.error(`[S2Tile] Failed to load height buffer from Image ${e}`,t)}}r.traverse(e=>{if(e.isMesh){(e.userData?.extras?.proprietary_format===`s2_heightmap_v1`||e.material?.userData?.extras?.proprietary_format===`s2_heightmap_v1`)&&(i=!0),t.parser?.json?.extras&&(this.userData.extras||(this.userData.extras={}),Object.assign(this.userData.extras,t.parser.json.extras));let n=e.material;n&&(!a&&n.emissiveMap&&(a=n.emissiveMap),n.map&&(o=n.map),n.userData?.extras?.height_encoding)}});let v=await f;if(n.signal.aborted||this.abortController!==n)a?.dispose(),o?.dispose(),v?.dispose();else{if(v&&this.tileset.debug.consoleOutput&&(this.zoom===0||this.zoom===1)){let e=v?.image;console.log(`[S2Tile] Loaded ALBEDO (Index ${m}) for ${this.id}`,{valid:!!v,image:e?{width:e.width,height:e.height,src:typeof e.src}:`MISSING`,format:v?.format,type:v?.type})}if(i&&this.tileset.templateGeometry){this.tileset.debug.consoleOutput&&v&&(this.zoom===0||this.zoom===1)&&console.log(`[S2Tile] Assigning uHasAlbedo=TRUE to shader for ${this.id}`);for(let e of[o,v])if(e){let t=Array.isArray(e.mipmaps)&&e.mipmaps.length>1;e.wrapS=z,e.wrapT=z,e.minFilter=t?pe:j,e.magFilter=j,t&&(e.anisotropy=4),e.needsUpdate=!0}v&&(v.colorSpace=``,v.needsUpdate=!0);let t=Number(u?.texturePadding??0),n=(e,t)=>{let n=e?.image,r=e?.mipmaps?.[0];return n?.width||r?.width||t},r=(e,r)=>{if(!t||t<=0)return new L(1,0);let i=n(e,r);return i<=2*t?new L(1,0):new L((i-2*t)/i,t/i)},i=n(o,256),s=n(v,1024),d=r(o,256),f=r(v,1024),p=new aa({uHeightMap:{value:a},uColorMap:{value:o},uAlbedoMap:{value:v},uHasAlbedo:{value:!!v},uMinHeight:{value:c??-1e4},uMaxHeight:{value:l??1e4},uDemUvExact:{value:this.tileset.demUvExact},uHeightEncoding:{value:0},uColorUvTransform:{value:d},uAlbedoUvTransform:{value:f},uColorMapSize:{value:i},uAlbedoMapSize:{value:s},uColorSmoothness:{value:this.tileset.debug.colorSmoothness},uRoughness:{value:this.tileset.shading.roughness},uRegolithFactor:{value:this.tileset.shading.regolithFactor},uReliefStrength:{value:this.tileset.shading.reliefStrength},uNormalSharpness:{value:this.tileset.shading.normalSharpness},uMicroBumpStrength:{value:this.tileset.shading.microBumpStrength},uSelfShadowStrength:{value:this.tileset.shading.selfShadowStrength},uDetailMap:{value:this.tileset.detailMap},uHasDetailMap:{value:!!this.tileset.detailMap},uDetailStrength:{value:this.tileset.shading.detailStrength},uSurfaceMode:{value:this.tileset.shading.surfaceMode},uTime:{value:this.tileset.elapsedTime},uNightLightsMap:{value:this.tileset.nightLightsMap},uHasNightLights:{value:!!this.tileset.nightLightsMap},uHasPerTileNightLights:{value:this.tileset.hasPerTileNightLights},uNightLightsIntensity:{value:this.tileset.nightLightsIntensity},uCloudMap:{value:this.tileset.earthCloudMap},uHasCloudMap:{value:!!this.tileset.earthCloudMap},uLiveCloudMap:{value:this.tileset.earthLiveCloudMap},uUseLiveClouds:{value:this.tileset.useLiveClouds&&!!this.tileset.earthLiveCloudMap},uCloudDrift:{value:this.tileset.cloudDriftCycles},uCloudShadowStrength:{value:this.tileset.cloudShadowStrength},uSeasonsMap:{value:this.tileset.earthSeasonsMap},uHasSeasonsMap:{value:!!this.tileset.earthSeasonsMap},uSeasonMonth:{value:this.tileset.seasonsEnabled?this.tileset.seasonMonth:6},uEclipseOccluder:{value:this.tileset.eclipseOccluder.clone()},uEclipseSunDirLocal:{value:this.tileset.eclipseSunDirLocal.clone()},uEclipseParams:{value:this.tileset.eclipseParams.clone()},uCutawayEnabled:{value:+!!this.tileset.cutawayEnabled},uRadii:{value:this.tileset.ellipsoidRadii.clone()},uTileParams:{value:new _(this.face,this.zoom,this.x,this.y)}},{landingDetail:this.zoom>=5}),m=new A(this.tileset.templateGeometry,p);if(m.frustumCulled=!1,this.sceneObject=m,this.obb){let t=new A(e.HITBOX_GEO,e.HITBOX_MAT);t.userData.tile=this,t.position.copy(this.obb.center),t.scale.set(this.obb.halfSize.x*2,this.obb.halfSize.y*2,this.obb.halfSize.z*2);let n=new B().setFromMatrix3(this.obb.rotation);t.setRotationFromMatrix(n),m.add(t),m.userData.hitBox=t}}else{let e=this.tileset.debug.globalContentScale??1;r.scale.set(e,e,e),r.updateMatrix(),r.updateMatrixWorld(!0),this.sceneObject=r}this.sceneObject&&(this.sceneObject.userData.tile=this,this.state=W.LOADED,this.loadedFrame=this.tileset.frameCount,i||this.sceneObject.traverse(e=>{e.isMesh&&e.material&&(e.material.side=2)})),this.tileset.onTileLoaded(this),this.updateDebugVisuals(!0)}}static getLevelHexColor(e){return[0xff4444,4521796,4491519,0xffff44,0xff44ff,4521983,0xff8844,8978244,4521898,0xaa66ff,0xff66aa,6737151][e]??0xffffff}updateDebugVisuals(t=!1){let n=this.tileset.debug.showNormals,r=this.tileset.debug.showOccPoints,i=this.tileset.debug.colorByLevel;if(this.zoom<=2&&r&&console.log(`[Debug LowLvl] ${this.id} updateDebugVisuals. Force=${t}, Show=${r}, Last=${this.lastShowOcc}, OccPoint=${this.occPoint?JSON.stringify(this.occPoint):`null`}`),t||n!==this.lastShowNormals||r!==this.lastShowOcc||i!==this.lastColorByLevel){if(this.lastShowNormals=n,this.lastShowOcc=r,this.lastColorByLevel=i,this.sceneObject){let t=this.sceneObject.userData?.hitBox;this.sceneObject.traverse(r=>{if(r.isMesh&&r.material){if(t&&r===t)return;let a=r.material;if(a.uniforms&&a.uniforms.uShowNormals!==void 0)a.uniforms.uShowNormals.value=n,a.uniforms.uColorByLevel!==void 0&&(a.uniforms.uColorByLevel.value=i),a.uniforms.uLevelColor!==void 0&&a.uniforms.uLevelColor.value.setHex(e.getLevelHexColor(this.zoom)),a.uniforms.uPolarUvMode!==void 0&&(a.uniforms.uPolarUvMode.value=this.tileset.debug.polarUvMode);else{r.userData.originalMaterial||(r.userData.originalMaterial=r.material),n?(r.userData.normalMaterial||(r.userData.normalMaterial=new le({side:2,flatShading:!1})),r.material=r.userData.normalMaterial):r.material=r.userData.originalMaterial;let t=Array.isArray(r.material)?r.material:[r.material];for(let n of t)n&&n.color&&typeof n.color.setHex==`function`&&(n.userData.originalColor||(n.userData.originalColor=n.color.clone()),i?n.color.setHex(e.getLevelHexColor(this.zoom)):n.color.copy(n.userData.originalColor))}}})}if(r){if(!this.userData.occHelper&&this.occPoint){console.warn(`[Debug] VISIBLE: creating OccHelper Sphere for ${this.id}`);let e=this.occPoint.length()*.02,t=new F(e,8,8),n=new P({color:0xff0000,wireframe:!0}),r=new A(t,n);r.position.copy(this.occPoint),this.tileset.scene.add(r),this.userData.occHelper=r}}else if(this.userData.occHelper){this.tileset.scene.remove(this.userData.occHelper);let e=this.userData.occHelper;e.geometry&&e.geometry.dispose(),e.material&&e.material.dispose(),this.userData.occHelper=void 0}}}abortLoad(){this.state===W.LOADING&&(this.abortController&&=(this.abortController.abort(),null),this.state=W.UNLOADED)}dispose(){this.abortLoad(),this.sceneObject&&=(this.sceneObject.traverse(t=>{t.geometry&&t.geometry!==this.tileset.templateGeometry&&t.geometry!==e.HITBOX_GEO&&t.geometry.dispose(),t.material&&(Array.isArray(t.material)?t.material:[t.material]).forEach(t=>{t!==e.HITBOX_MAT&&(!this.isVirtual&&t.uniforms&&(t.uniforms.uHeightMap?.value?.dispose?.(),t.uniforms.uColorMap?.value?.dispose?.(),t.uniforms.uAlbedoMap?.value?.dispose?.()),t.dispose())})}),this.sceneObject.parent&&this.sceneObject.parent.remove(this.sceneObject),null),this.userData.debugFrame&&(this.userData.debugFrame.parent&&this.userData.debugFrame.parent.remove(this.userData.debugFrame),this.userData.debugFrame.dispose?.(),this.userData.debugFrame=void 0),this.userData.occHelper&&(this.userData.occHelper.parent&&this.userData.occHelper.parent.remove(this.userData.occHelper),this.userData.occHelper.geometry?.dispose?.(),this.userData.occHelper.material?.dispose?.(),this.userData.occHelper=void 0),this.heightData=null,this.heightDim=0,this.state=W.UNLOADED}update(){if(!this.sceneObject)return;let e=this.tileset.uniformVersion;if(this.lastUniformVersion===e){if(this.tileset.shading.surfaceMode===1){let e=this.sceneObject.material;e?.uniforms?.uTime&&(e.uniforms.uTime.value=this.tileset.elapsedTime),e?.uniforms?.uCloudDrift&&(e.uniforms.uCloudDrift.value=this.tileset.cloudDriftCycles)}}else if(this.lastUniformVersion=e,this.updateDebugVisuals(),this.sceneObject&&this.sceneObject.material){let e=this.sceneObject.material;if(e.uniforms&&(e.uniforms.uSunDirWorld&&e.uniforms.uSunDirWorld.value.copy(this.tileset.sunDirection),e.uniforms.uSunIntensity&&(e.uniforms.uSunIntensity.value=this.tileset.sunIntensity),e.uniforms.uAmbientIntensity&&(e.uniforms.uAmbientIntensity.value=this.tileset.ambientIntensity),e.uniforms.uHeadlampIntensity&&(e.uniforms.uHeadlampIntensity.value=this.tileset.headlampIntensity),e.uniforms.uHeadlampColor&&e.uniforms.uHeadlampColor.value.copy(this.tileset.headlampColor),e.uniforms.uDisableHeightmap&&(e.uniforms.uDisableHeightmap.value=this.tileset.debug.disableHeightmap),e.uniforms.uColorSmoothness&&(e.uniforms.uColorSmoothness.value=this.tileset.debug.colorSmoothness),e.uniforms.uEnablePanSharpening&&(e.uniforms.uEnablePanSharpening.value=this.tileset.debug.enablePanSharpening),e.uniforms.uPolarUvMode&&(e.uniforms.uPolarUvMode.value=this.tileset.debug.polarUvMode),e.uniforms.uRoughness&&(e.uniforms.uRoughness.value=this.tileset.shading.roughness),e.uniforms.uRegolithFactor&&(e.uniforms.uRegolithFactor.value=this.tileset.shading.regolithFactor),e.uniforms.uReliefStrength&&(e.uniforms.uReliefStrength.value=this.tileset.shading.reliefStrength),e.uniforms.uNormalSharpness&&(e.uniforms.uNormalSharpness.value=this.tileset.shading.normalSharpness),e.uniforms.uMicroBumpStrength&&(e.uniforms.uMicroBumpStrength.value=this.tileset.shading.microBumpStrength),e.uniforms.uSelfShadowStrength&&(e.uniforms.uSelfShadowStrength.value=this.tileset.shading.selfShadowStrength),e.uniforms.uDetailMap&&e.uniforms.uDetailMap.value!==this.tileset.detailMap&&(e.uniforms.uDetailMap.value=this.tileset.detailMap),e.uniforms.uHasDetailMap&&(e.uniforms.uHasDetailMap.value=!!this.tileset.detailMap),e.uniforms.uDetailStrength&&(e.uniforms.uDetailStrength.value=this.tileset.shading.detailStrength),e.uniforms.uSurfaceMode&&(e.uniforms.uSurfaceMode.value=this.tileset.shading.surfaceMode),e.uniforms.uTime&&(e.uniforms.uTime.value=this.tileset.elapsedTime),e.uniforms.uNightLightsMap&&e.uniforms.uNightLightsMap.value!==this.tileset.nightLightsMap&&(e.uniforms.uNightLightsMap.value=this.tileset.nightLightsMap),e.uniforms.uHasNightLights&&(e.uniforms.uHasNightLights.value=!!this.tileset.nightLightsMap),e.uniforms.uHasPerTileNightLights&&(e.uniforms.uHasPerTileNightLights.value=this.tileset.hasPerTileNightLights),e.uniforms.uNightLightsIntensity&&(e.uniforms.uNightLightsIntensity.value=this.tileset.nightLightsIntensity),e.uniforms.uCloudMap&&e.uniforms.uCloudMap.value!==this.tileset.earthCloudMap&&(e.uniforms.uCloudMap.value=this.tileset.earthCloudMap),e.uniforms.uHasCloudMap&&(e.uniforms.uHasCloudMap.value=!!this.tileset.earthCloudMap),e.uniforms.uLiveCloudMap&&e.uniforms.uLiveCloudMap.value!==this.tileset.earthLiveCloudMap&&(e.uniforms.uLiveCloudMap.value=this.tileset.earthLiveCloudMap),e.uniforms.uUseLiveClouds&&(e.uniforms.uUseLiveClouds.value=this.tileset.useLiveClouds&&!!this.tileset.earthLiveCloudMap),e.uniforms.uCloudDrift&&(e.uniforms.uCloudDrift.value=this.tileset.cloudDriftCycles),e.uniforms.uCloudShadowStrength&&(e.uniforms.uCloudShadowStrength.value=this.tileset.cloudShadowStrength),e.uniforms.uSeasonsMap&&e.uniforms.uSeasonsMap.value!==this.tileset.earthSeasonsMap&&(e.uniforms.uSeasonsMap.value=this.tileset.earthSeasonsMap),e.uniforms.uHasSeasonsMap&&(e.uniforms.uHasSeasonsMap.value=!!this.tileset.earthSeasonsMap),e.uniforms.uSeasonMonth&&(e.uniforms.uSeasonMonth.value=this.tileset.seasonsEnabled?this.tileset.seasonMonth:6),e.uniforms.uCutawayEnabled&&(e.uniforms.uCutawayEnabled.value=+!!this.tileset.cutawayEnabled),e.uniforms.uEclipseOccluder&&e.uniforms.uEclipseOccluder.value.copy(this.tileset.eclipseOccluder),e.uniforms.uEclipseSunDirLocal&&e.uniforms.uEclipseSunDirLocal.value.copy(this.tileset.eclipseSunDirLocal),e.uniforms.uEclipseParams&&e.uniforms.uEclipseParams.value.copy(this.tileset.eclipseParams),e.uniforms.uProceduralStrength&&(e.uniforms.uProceduralStrength.value=this.tileset.virtualLanding.enabled?this.tileset.virtualLanding.displacementStrength:0),e.uniforms.uHeightEncoding)){let t=+(this.userData.extras?.height_encoding===`rg16`);e.uniforms.uHeightEncoding.value=t}}}getContentUrl(){return`${this.tileset.baseUrl}/content/${this.face}/${this.zoom}_${this.x}_${this.y}.glb${this.tileset.tileCacheQuery}`}},sa=class extends b{constructor(e,t=0xffff00){super();let n=e.obb,r=new D(1,1,1),i=new m(r);r.dispose();let a=new w({color:t}),o=new c(i,a);o.position.copy(n.center);let s=new B().setFromMatrix3(n.rotation);if(o.setRotationFromMatrix(s),o.scale.set(n.halfSize.x*2,n.halfSize.y*2,n.halfSize.z*2),this.add(o),e.occPoint){let t=new F(n.halfSize.x*.1,8,8),r=new P({color:0xff0000,wireframe:!1}),i=new A(t,r);i.position.copy(e.occPoint),this.add(i)}this.userData.tileId=e.id}dispose(){this.traverse(e=>{let t=e;t.geometry?.dispose?.(),t.material&&(Array.isArray(t.material)?t.material:[t.material]).forEach(e=>{e.dispose()})}),this.clear()}},ca=class{queue=new Map;activeRequests=new Map;wantedThisFrame=new Set;nextToken=0;maxActiveRequests=16;cancellationMinZoom=2;debugMode=!1;batching=!1;constructor(e=16){this.maxActiveRequests=e}beginBatch(){this.batching=!0,this.queue.clear(),this.wantedThisFrame.clear()}flush(){this.batching=!1;for(let[e,t]of this.activeRequests)!this.wantedThisFrame.has(e)&&(t.tile.zoom??99)>this.cancellationMinZoom&&(t.tile.abortLoad(),this.activeRequests.delete(e));this.process()}setLimit(e){this.maxActiveRequests=e,this.process()}schedule(e,t){if(this.wantedThisFrame.add(e.id),this.activeRequests.has(e.id))return;let n=this.queue.get(e.id);n?t>n.priority&&(n.priority=t):this.queue.set(e.id,{tile:e,priority:t}),this.batching||this.process()}cancel(e){this.queue.delete(e.id),this.activeRequests.has(e.id)&&(e.abortLoad(),this.activeRequests.delete(e.id),this.process())}clear(){this.queue.clear();for(let e of this.activeRequests.values())e.tile.abortLoad();this.activeRequests.clear()}process(){for(;this.queue.size>0;){let e=null,t=-1;for(let[n,r]of this.queue)r.priority>t&&(t=r.priority,e=n);if(!e)break;let n=this.queue.get(e);if(!n){this.queue.delete(e);continue}let r=n.priority>=3e6?this.maxActiveRequests+4:this.maxActiveRequests;if(this.activeRequests.size>=r)break;let i=n.priority<=1;if(i){let e=0;for(let t of this.activeRequests.values())t.isGuard||e++;let t=e>0?Math.max(4,Math.floor(this.maxActiveRequests/3)):Math.max(6,Math.floor(this.maxActiveRequests*.7));if(this.activeRequests.size>=t)break}this.queue.delete(e);let a=++this.nextToken;this.activeRequests.set(e,{token:a,tile:n.tile,isGuard:i}),this.debugMode&&console.log(`[Scheduler] Dispatching ${e} (Queue: ${this.queue.size}, Active: ${this.activeRequests.size}, Priority: ${n.priority})`),n.tile.loadContent().then(()=>{this.debugMode&&console.log(`[Scheduler] Finished ${e}`)}).catch(t=>{console.warn(`[Scheduler] Failed ${e}:`,t)}).finally(()=>{e&&this.activeRequests.get(e)?.token===a&&this.activeRequests.delete(e),this.process()})}}get stats(){let e=0;for(let t of this.activeRequests.values())t.isGuard||e++;let t=0;for(let e of this.queue.values())e.priority>1&&t++;return{queued:this.queue.size,active:this.activeRequests.size,onScreenQueued:t,onScreenActive:e}}};function la(e){return e-Math.floor(e)}function ua(e,t,n){return e<t?t:e>n?n:e}function da(e,t,n){let r=ua((n-e)/(t-e),0,1);return r*r*(3-2*r)}function fa(e){return(e%4096+4096)%4096}function pa(e,t){let n=Math.fround,r=n(la(n(n(e)*n(.1031)))),i=n(la(n(n(t)*n(.103)))),a=n(la(n(n(e)*n(.0973)))),o=n(n(r*n(i+n(33.33)))+n(i*n(a+n(33.33)))+n(a*n(r+n(33.33)))),s=n(r+o),c=n(i+o),l=n(a+o);return n(la(n(n(s+c)*l)))}function ma(e,t){return[pa(e,t),pa(e+127.1,t+311.7)]}function G(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=e-r,o=t-i,s=a*a*a*(a*(a*6-15)+10),c=o*o*o*(o*(o*6-15)+10),l=fa(r)+n,u=fa(i)+n,d=fa(r+1)+n,f=fa(i+1)+n,p=pa(l,u),m=pa(d,u),h=pa(l,f),g=pa(d,f),_=p+(m-p)*s;return(_+(h+(g-h)*s-_)*c)*2-1}function ha(e,t,n,r,i){let a=Math.floor(e),o=Math.floor(t),s=e-a,c=t-o,l=0;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let u=fa(a+t),d=fa(o+e),f=u+n,p=d+n,m=pa(f+19.3,p+73.7);if(m>i||m>i*(.45+.55*da(-.35,.55,G(u*.125,d*.125,5))))continue;let[h,g]=ma(f,p),_=t+.18+h*.64,v=e+.18+g*.64,y=pa(f+53.1,p+91.7),b=.1+y*y*.3,x=pa(f+131.7,p+47.3),S=.25+x*x*.75,C=.92+.16*pa(f+211.3,p+17.9),w=(s-_)*C,T=(c-v)/C,E=Math.hypot(w,T)/b;if(E>=1.92)continue;let D=Math.atan2(T,w),O=h*6.2831853,ee=g*6.2831853,k=E*(1+(.045*Math.cos(3*D+O)+.03*Math.cos(5*D-ee))*da(.15,.75,E));if(k>=1.75)continue;let A=.13*S*S,j=(1+A)*(k*k)-1,M;if(k<1)M=A-4*A*(k-1);else{let e=1-ua((k-1)/.75,0,1);M=A*e*e*e}let N=.07+.26*(1-S),P=ua(.5+.5*(M-j)/N,0,1),F=M*(1-P)+j*P-N*P*(1-P),te=b/.32*(.45+.55*S);l+=F*r*te}return l}function ga(e,t,n,r,i,a,o,s=6,c=1){let l=Math.max(c,1e-4),u=a/l;if(o<=.001||u>=115e3)return 0;let d=e=>da(s+6,s+7.2,e),f=a=>{let o=a-e,s=2**o,c=o>=0?fa(t*s):t*s,l=o>=0?fa(n*s):n*s;return[c+r*s,l+i*s]},p=0,m=0,h=0,g=(1-da(22e3,115e3,u))*o*d(13);if(g>5e-4){let[e,t]=f(13);m=G(e,t,7),h=G(e,t,19);let n=G(e+m*.55,t+h*.55,23);p+=n*13.5*g,p+=ha(e,t,67,24,.22)*g}let _=(1-da(12e3,55e3,u))*o*d(14);if(_>5e-4){let[e,t]=f(14),n=G(e+h*.65,t-m*.65,11);p+=n*6.8*_,p+=ha(e,t,89,14,.21)*_,m=n,h=G(e,t,29)}let v=(1-da(6e3,32e3,u))*o*d(15);if(v>5e-4){let[e,t]=f(15),n=G(e+m*.6,t+h*.6,43);p+=n*3.1*v,p+=ha(e,t,113,6.2,.16)*v,m=n}let y=(1-da(2200,16e3,u))*o*d(16);if(y>5e-4){let[e,t]=f(16),n=G(e+h*.55,t+m*.55,37);p+=n*1.35*y,p+=ha(e,t,173,2.5,.13)*y}let b=(1-da(1200,7500,u))*o*d(17);if(b>5e-4){let[e,t]=f(17),n=G(e+m*.5,t-h*.5,53);p+=n*.65*b,p+=ha(e,t,229,1.15,.16)*b,h=n}let x=(1-da(250,3500,u))*o*d(18);if(x>5e-4){let[e,t]=f(18);p+=G(e+m*.45,t+h*.45,71)*.42*x}let S=(1-da(200,2200,u))*o*d(19);if(S>5e-4){let[e,t]=f(19);p+=G(e+h*.4,t+m*.4,97)*.16*S,p+=ha(e,t,353,.28,.2)*S}let C=(1-da(35,450,u))*o*d(20);if(C>5e-4){let[e,t]=f(20);p+=G(e,t,137)*.06*C,p+=ha(e,t,509,.09,.2)*C}return p*l}function _a(e){let t=e.x,n=-e.z,r=e.y,i=Math.abs(t),a=Math.abs(n),o=Math.abs(r);if(i===0&&a===0&&o===0)return{face:0,u:.5,v:.5};let s=0,c=0,l=0;i>=a&&i>=o?t>=0?(s=0,c=n/t,l=r/t):(s=3,c=r/t,l=n/t):a>=i&&a>=o?n>=0?(s=1,c=-t/n,l=r/n):(s=4,c=r/n,l=-t/n):r>=0?(s=2,c=-t/r,l=-n/r):(s=5,c=-n/r,l=-t/r);let u=e=>{let t=ua(e,-1,1);return t>=0?.5*Math.sqrt(1+3*t):1-.5*Math.sqrt(1-3*t)};return{face:s,u:ua(u(c),0,1),v:ua(u(l),0,1)}}var eo={SKY_DOME:-100,SKY_EQ_GRID:-96,SKY_ALTAZ_GRID:-95,SKY_ECLIPTIC_LINE:-94,SKY_EXTRAS:-85,MILKY_WAY_BACKDROP:-10,MILKY_WAY_NEBULA:-6,MILKY_WAY_STARS:-5,DEEP_SKY_SHELL:-2,STARFIELD:-1,AUTO_HD_TILE_BASE:1,S2_CLOUDS:2,S2_ATMOSPHERE_LIMB:3,S2_ATMOSPHERE_HALO:4,GLOBAL_MAP_OVERLAY_BASE:5,EARTH_PC_GLOBE:8,EARTH_BORDERS:9,EARTH_SCIENCE_LINES:10,EARTH_OCEAN_CURRENTS:12,EARTH_CRATER_RINGS:12,EARTH_VOLCANO_POINTS:12,EARTH_WIND_STREAMLINES:13,EARTH_QUAKE_POINTS:13,EARTH_CRATER_POINTS:13,EARTH_AURORA_BASE:14,FARAH_EASTER_EGG:40,ECLIPSE_CORONA_BILLBOARD:60},to={COAST_BORDERS:1.0025,DISTRICT_BORDERS:1.00255,STATE_BORDERS:1.0026,LAND_BORDERS:1.0027,S2_CLOUDS:1.0032,GLOBAL_MAP_OVERLAY:1.0036,PC_GLOBE:1.0046,SUBMARINE_CABLES:1.0046,TECTONIC_PLATES:1.0052,VOLCANOES:1.0062,EARTHQUAKES:1.0066,IMPACT_CRATERS:1.0068,OCEAN_CURRENTS:1.0102,GLOBAL_WINDS:1.0125,AURORA_BASE:1.014,AURORA_SPAN:.036},no={earth:{dayColor:[.16,.4,.95],sunsetColor:[.16,.26,.54],intensity:.44,haloScale:1.018,hasClouds:!0,cloudOpacity:.88,cloudAltitudeScale:1.0032},mars:{dayColor:[.88,.56,.36],sunsetColor:[.44,.56,.82],intensity:.42,haloScale:1.028,hasClouds:!1,cloudOpacity:0,cloudAltitudeScale:1.004},venus:{dayColor:[.96,.84,.58],sunsetColor:[.92,.56,.24],intensity:.55,haloScale:1.032,hasClouds:!1,cloudOpacity:0,cloudAltitudeScale:1.006},titan:{dayColor:[.92,.66,.24],sunsetColor:[.76,.36,.12],intensity:.62,haloScale:1.045,hasClouds:!1,cloudOpacity:0,cloudAltitudeScale:1.01}};function ro(e){return no[e]??null}var io=null;function ao(){if(io)return io;let e=new d().load(`/assets/textures/midres/earth_clouds.webp`);return e.wrapS=re,e.wrapT=z,e.anisotropy=8,e.colorSpace=he,io=e,e}var oo=class{group;preset;cloudsEnabled;cloudOpacity;cloudDriftSpeed=22e-5;atmosphereEnabled=!0;atmosphereIntensity;cutawayEnabled=!1;cloudMesh=null;cloudMat=null;haloMesh;haloMat;limbMesh;limbMat;sharedGeo;radii=new g(6378137,6356752,6378137);invWorldMatrix=new B;localCamPos=new g;localSunDir=new g(1,0,0);constructor(e,t){let n=ro(e);if(!n)throw Error(`No atmosphere preset defined for ${e}`);if(this.preset=n,this.cloudsEnabled=n.hasClouds,this.cloudOpacity=n.cloudOpacity,this.atmosphereIntensity=n.intensity,this.group=new b,this.group.name=`s2-atmosphere-${e}`,this.sharedGeo=new F(1,96,64),n.hasClouds){let e=ao();this.cloudMat=new N({uniforms:{uCloudMap:{value:e},uCloudIsKtx2:{value:0},uLiveCloudMap:{value:e},uUseLiveClouds:{value:0},uSunDirLocal:{value:new g(1,0,0)},uSunIntensity:{value:2},uAmbientIntensity:{value:.015},uOpacity:{value:n.cloudOpacity},uDrift:{value:0},uCloseFade:{value:1},uCloudRadii:{value:new g(6378137,6356752,6378137)},uEclipseOccluder:{value:new _(0,0,0,0)},uEclipseSunAngRad:{value:.00465},uEclipseHighlight:{value:0},uCutawayEnabled:{value:0}},vertexShader:`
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
            // Blend into C2 Cubic B-Spline ONLY when magnifying in Low Earth Orbit (preserves full trilinear mipmaps from afar!)
            if (uCloudIsKtx2 > 0.5) {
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
            float baseHeight = sampleCloudHeightAt(cuv, liveUv, polarBlend);

            // Subtle 3D spherical wispy turbulence: keeps 8K clouds organically billowing in LEO & time-lapse
            float wispDrift = mix(uDrift, 0.0, uUseLiveClouds);
            float wisp =
              noise3(sp * 56.0 + vec3(wispDrift * 14.0, wispDrift * 4.0, 0.0)) * 0.62 +
              noise3(sp * 132.0 - vec3(wispDrift * 26.0, 0.0, wispDrift * 6.0)) * 0.38;
            float wispAmp = mix(0.22, 0.13, uCloudIsKtx2);
            float cloud = clamp(baseCloud + (wisp - 0.5) * wispAmp * smoothstep(0.06, 0.52, baseCloud), 0.0, 1.0);
            cloud = smoothstep(0.045, 0.92, cloud);

            float alpha = cloud * uOpacity * uCloseFade;
            if (alpha < 0.004) discard;

            vec3 n = normalize(vNormalLocal);
            vec3 sunDir = normalize(uSunDirLocal);
            float NdotL = dot(n, sunDir);
            float dayTerm = smoothstep(-0.20, 0.26, NdotL);
            float lit = max(NdotL, 0.0);

            // 3D Cloud-Top Relief & Directional Self-Shadowing:
            // Steps along the local East/North tangent toward the Sun on the cloud heightfield so tall
            // cyclone walls & cumulus fronts catch crisp sunlit rims on their sunward flank and soft
            // atmospheric cool-blue self-shadows on their leeward flank (fades smoothly to 0 across terminator!).
            float sunwardBoost = 0.0;
            float selfOcc = 0.0;
            float reliefFade = smoothstep(-0.08, 0.16, NdotL);
            if (reliefFade > 0.001) {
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

            // Subtle 8-bit display anti-banding dither across smooth twilight gradients
            float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
            finalRgb = max(finalRgb + dither, vec3(0.0));

            gl_FragColor = vec4(finalRgb, effAlpha);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,transparent:!0,depthWrite:!1,side:0}),this.cloudMesh=new A(this.sharedGeo,this.cloudMat),this.cloudMesh.renderOrder=eo.S2_CLOUDS,this.cloudMesh.frustumCulled=!1,this.group.add(this.cloudMesh)}this.limbMat=new N({uniforms:{uSunDirLocal:{value:new g(1,0,0)},uDayColor:{value:new I(...n.dayColor)},uSunsetColor:{value:new I(...n.sunsetColor)},uIntensity:{value:n.intensity},uSunIntensity:{value:2},uNightAirglow:{value:+(e===`earth`)},uCutawayEnabled:{value:0}},vertexShader:`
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
          float strength = rim * sunlit * uIntensity * min(uSunIntensity, 2.2) * 0.22;
          if (strength < 0.002) discard;

          gl_FragColor = vec4(col * strength, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,transparent:!0,blending:2,depthWrite:!1,side:0}),this.limbMesh=new A(this.sharedGeo,this.limbMat),this.limbMesh.renderOrder=eo.S2_ATMOSPHERE_LIMB,this.limbMesh.frustumCulled=!1,this.group.add(this.limbMesh),this.haloMat=new N({uniforms:{uSunDirLocal:{value:new g(1,0,0)},uDayColor:{value:new I(...n.dayColor)},uSunsetColor:{value:new I(...n.sunsetColor)},uIntensity:{value:n.intensity},uSunIntensity:{value:2},uNightAirglow:{value:+(e===`earth`)},uCutawayEnabled:{value:0}},vertexShader:`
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
          vec3 outCol = col * (halo * sunlit * uIntensity * min(uSunIntensity, 2.2) * 0.46);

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
      `,transparent:!0,blending:2,depthWrite:!1,side:1}),this.haloMesh=new A(this.sharedGeo,this.haloMat),this.haloMesh.renderOrder=eo.S2_ATMOSPHERE_HALO,this.haloMesh.frustumCulled=!1,this.group.add(this.haloMesh),t?this.setEllipsoidRadii(t):this.setEllipsoidRadii(this.radii)}setEllipsoidRadii(e){this.radii.copy(e),this.cloudMesh&&(this.cloudMesh.scale.copy(e).multiplyScalar(this.preset.cloudAltitudeScale),this.cloudMat&&this.cloudMat.uniforms.uCloudRadii.value.copy(e).multiplyScalar(this.preset.cloudAltitudeScale)),this.limbMesh.scale.copy(e).multiplyScalar(1.0026),this.haloMesh.scale.copy(e).multiplyScalar(this.preset.haloScale)}setCloudTexture(e,t=!0){if(!this.cloudMat)return;let n=e??ao(),r=e?+!!t:0;this.cloudMat.uniforms.uCloudMap.value!==n&&(this.cloudMat.uniforms.uCloudMap.value=n),this.cloudMat.uniforms.uCloudIsKtx2.value=r}setLiveCloudTexture(e,t){this.cloudMat&&(e&&this.cloudMat.uniforms.uLiveCloudMap.value!==e&&(this.cloudMat.uniforms.uLiveCloudMap.value=e),this.cloudMat.uniforms.uUseLiveClouds.value=t&&e?1:0)}setEclipseOccluder(e,t,n=0){this.cloudMat&&(this.cloudMat.uniforms.uEclipseOccluder.value.copy(e),this.cloudMat.uniforms.uEclipseSunAngRad.value=t,this.cloudMat.uniforms.uEclipseHighlight.value=n)}update(e,t,n,r,i,a){this.group.updateWorldMatrix(!0,!1),this.invWorldMatrix.copy(this.group.matrixWorld).invert(),this.localSunDir.copy(t).transformDirection(this.invWorldMatrix).normalize(),this.localCamPos.setFromMatrixPosition(e.matrixWorld).applyMatrix4(this.invWorldMatrix);let o=(this.radii.x+this.radii.y+this.radii.z)/3,s=this.localCamPos.length()-o,c=o*(this.preset.cloudAltitudeScale-1);if(this.cloudMesh&&this.cloudMat){let e=this.cloudsEnabled&&this.cloudOpacity>.005;if(this.cloudMesh.visible=e,e){let e=O.smoothstep(s,c*3.6,c*13);this.cloudMat.uniforms.uSunDirLocal.value.copy(this.localSunDir),this.cloudMat.uniforms.uSunIntensity.value=n,this.cloudMat.uniforms.uAmbientIntensity.value=r,this.cloudMat.uniforms.uOpacity.value=this.cloudOpacity;let t=a===void 0?i*this.cloudDriftSpeed:a;this.cloudMat.uniforms.uDrift.value=(t%1+1)%1,this.cloudMat.uniforms.uCloseFade.value=e,this.cloudMat.uniforms.uCutawayEnabled.value=+!!this.cutawayEnabled}}let l=this.atmosphereEnabled&&this.atmosphereIntensity>.005;if(this.limbMesh.visible=l,this.haloMesh.visible=l,l){let e=O.smoothstep(s,o*.004,o*.04),t=this.atmosphereIntensity*e;this.limbMat.uniforms.uSunDirLocal.value.copy(this.localSunDir),this.limbMat.uniforms.uIntensity.value=t,this.limbMat.uniforms.uSunIntensity.value=n,this.limbMat.uniforms.uCutawayEnabled.value=+!!this.cutawayEnabled,this.haloMat.uniforms.uSunDirLocal.value.copy(this.localSunDir),this.haloMat.uniforms.uIntensity.value=t,this.haloMat.uniforms.uSunIntensity.value=n,this.haloMat.uniforms.uCutawayEnabled.value=+!!this.cutawayEnabled}}dispose(){this.group.parent&&this.group.parent.remove(this.group),this.sharedGeo.dispose(),this.cloudMat?.dispose(),this.limbMat.dispose(),this.haloMat.dispose()}},so=[{id:`orbital_albedo_rock`,surfaceMode:0,hasAlbedo:!0,landingDetail:!1},{id:`orbital_rock`,surfaceMode:0,hasAlbedo:!1,landingDetail:!1},{id:`orbital_earth`,surfaceMode:1,hasAlbedo:!1,landingDetail:!1},{id:`orbital_smooth`,surfaceMode:2,hasAlbedo:!1,landingDetail:!1}],co=[{id:`landing_albedo_rock`,surfaceMode:0,hasAlbedo:!0,landingDetail:!0},{id:`landing_rock`,surfaceMode:0,hasAlbedo:!1,landingDetail:!0},{id:`landing_earth`,surfaceMode:1,hasAlbedo:!1,landingDetail:!0},{id:`landing_smooth`,surfaceMode:2,hasAlbedo:!1,landingDetail:!0}],lo=new WeakMap;function uo(e){let t=lo.get(e);return t||(t={anchorScene:new k,dummyGeo:function(){let e=new me,t=new Float32Array([0,0,0,1,0,0,0,1,0]),n=new Float32Array([0,0,1,0,0,1]),r=new Float32Array([0,0,0]);return e.setAttribute(`position`,new R(t,3)),e.setAttribute(`uv`,new R(n,2)),e.setAttribute(`aSkirt`,new R(r,1)),e}(),dummyTex:function(){let e=new ge(new Uint8Array([128,128,128,255]),1,1,_e);return e.needsUpdate=!0,e}(),atmosphereAnchor:null,compiledIds:new Set,started:!1,generation:1,orbitalDone:!1,landingDone:!1,totalCompileMs:0},lo.set(e,t)),t}function fo(){return new Promise(e=>{typeof requestAnimationFrame==`function`?requestAnimationFrame(()=>e()):setTimeout(e,16)})}async function po(e,t,n,r){let i=performance.now(),a=e.compileAsync;return typeof a==`function`?await a.call(e,t,n,r??void 0):e.compile(t,n,r??void 0),performance.now()-i}function mo(e,t,n){return t===void 0?[...e]:[...e].sort((e,r)=>{let i=(e.surfaceMode===t?2:0)+ +(n!==void 0&&e.hasAlbedo===n);return(r.surfaceMode===t?2:0)+ +(n!==void 0&&r.hasAlbedo===n)-i})}function ho(e,t,n,r={}){let i=uo(e);if(i.started)return Promise.resolve();i.started=!0;let a=i.generation,{prioritySurfaceMode:o,priorityHasAlbedo:s,landingDelayMs:c=900,includeLanding:l=!0}=r,u=async r=>{if(i.generation!==a||i.compiledIds.has(r.id))return;let o=new aa({uHeightMap:{value:i.dummyTex},uColorMap:{value:i.dummyTex},uAlbedoMap:{value:r.hasAlbedo?i.dummyTex:null},uHasAlbedo:{value:r.hasAlbedo},uDetailMap:{value:i.dummyTex},uHasDetailMap:{value:!0},uSurfaceMode:{value:r.surfaceMode},uNightLightsMap:{value:r.surfaceMode===1?i.dummyTex:null},uHasNightLights:{value:!1}},{landingDetail:r.landingDetail}),s=new A(i.dummyGeo,o);s.name=`s2_shader_anchor_${r.id}`,s.frustumCulled=!1;let c=new k;c.add(s);try{let l=await po(e,c,t,n);if(i.generation!==a){o.dispose();return}i.anchorScene.add(s),i.compiledIds.add(r.id),i.totalCompileMs+=l}catch(e){o.dispose(),console.warn(`[S2ShaderCache] Warmup failed for ${r.id}:`,e)}},d=async()=>{if(!(i.generation!==a||i.compiledIds.has(`atmosphere`)))try{let r=new oo(`earth`),o=new k;o.add(r.group);let s=await po(e,o,t,n);if(i.generation!==a){r.dispose();return}i.atmosphereAnchor=r,i.anchorScene.add(r.group),i.compiledIds.add(`atmosphere`),i.totalCompileMs+=s}catch(e){console.warn(`[S2ShaderCache] Atmosphere warmup failed:`,e)}};return(async()=>{if(await fo(),i.generation!==a)return;let e=mo(so,o,s);for(let t of e){if(i.generation!==a)return;await u(t),await fo()}if(await d(),i.generation!==a||(i.orbitalDone=!0,!l)||(c>0&&await function(e){return new Promise(t=>setTimeout(t,e))}(c),i.generation!==a))return;let t=mo(co,o,s);for(let e of t){if(i.generation!==a)return;await u(e),await fo(),await fo()}i.generation===a&&(i.landingDone=!0)})()}var go=new WeakMap;function _o(e){let n=go.get(e);if(!n){let r=new t;r.setDecoderPath(`/draco/`);let i=nn.ktx2Loader;i.setTranscoderPath(`/basis/`),i.detectSupport(e),n={dracoLoader:r,ktx2Loader:i,templateGeometry:null,detailMap:null,detailMapLoading:!1,detailListeners:[],nightLightsMap:null,nightLightsLoading:!1,nightLightsListeners:[],earthCloudMap:null,earthCloudLoading:!1,earthCloudListeners:[],earthLiveCloudMap:null,earthLiveCloudLoading:!1,earthLiveCloudListeners:[],earthSeasonsMap:null,earthSeasonsLoading:!1,earthSeasonsListeners:[]},go.set(e,n)}return n}function es(e){let t=go.get(e);t&&(t.templateGeometry=null,t.detailMap=null,t.detailMapLoading=!1,t.detailListeners=[],t.nightLightsMap=null,t.nightLightsLoading=!1,t.nightLightsListeners=[],t.earthCloudMap=null,t.earthCloudLoading=!1,t.earthCloudListeners=[],t.earthLiveCloudMap=null,t.earthLiveCloudLoading=!1,t.earthLiveCloudListeners=[],t.earthSeasonsMap=null,t.earthSeasonsLoading=!1,t.earthSeasonsListeners=[],t.ktx2Loader.detectSupport(e)),function(e){let t=lo.get(e);t&&t.generation++,lo.delete(e)}(e)}var ts=class e{rootTiles=[];baseUrl;scene;camera;sunDirection=new g(1,1,1).normalize();sunIntensity=2.2;ambientIntensity=.008;headlampIntensity=0;headlampColor=new I(0xf4f8ff);shading={roughness:.95,regolithFactor:.35,reliefStrength:1,normalSharpness:.88,microBumpStrength:.34,selfShadowStrength:.85,detailStrength:.75,surfaceMode:0};elapsedTime=0;virtualLanding={enabled:!0,maxZoom:11,displacementStrength:1};virtualBuildsThisFrame=0;maxVirtualBuildsPerFrame=24;uniformVersion=1;lastUniformSig=``;detailMap=null;nightLightsMap=null;hasPerTileNightLights=!1;nightLightsIntensity=1;earthCloudMap=null;earthLiveCloudMap=null;useLiveClouds=!1;cloudDriftCycles=0;cloudShadowStrength=.88;earthSeasonsMap=null;seasonMonth=6;seasonsEnabled=!0;cutawayEnabled=!1;eclipseOccluder=new _(0,0,0,0);eclipseSunDirLocal=new g(1,0,0);eclipseParams=new g(.00465,0,0);tilesetJsonLoaded=!1;scheduler;renderer;gltfLoader;dracoLoader;ktx2Loader;disposed=!1;paused=!1;pausedMaxZoom=0;faceMaxZoom=[6,6,6,6,6,6];faceSubtreeLevels=[5,5,5,5,5,5];maxScreenSpaceError=22;maxScreenSpaceErrorHysteresis=1.2;stats={loaded:0,visible:0,refined:0,memory:0,culledHorizon:0,culledFrustum:0,culledSSE:0};tileFormat=`standard`;demUvExact=!1;tileCacheQuery=``;templateGeometry=null;frustum=new h;guardFrustum=new h;projScreenMatrix=new B;guardProjMatrix=new B;guardViewProjMatrix=new B;invWorldMatrix=new B;localViewMatrix=new B;localCamPos=new g;tempVec3=new g;tempClosestPoint=new g;debug={showBoundingBoxes:!1,wireframe:!1,globalContentScale:1,colorByLevel:!1,showNormals:!1,showOccPoints:!1,consoleOutput:!1,enableHorizonCulling:!0,horizonCullSafetyFactor:1.05,disableHeightmap:!1,enablePanSharpening:!0,colorSmoothness:2,polarUvMode:0,cacheBust:!1};persistence={priorityLoadLevel:0,cancellationThreshold:0,unloadThreshold:2};ellipsoidRadii=new g(1738140,1735970,1738140);meanRadius=1737400;onLoaded;performance={maxActiveDownloads:16,maxCacheSize:typeof window<`u`&&(window.innerWidth<=768||(navigator.deviceMemory??8)<=4)?240:480,unloadTimeFrames:360,guardFrustumRatio:1.25};patchScoreCache=new Map;constructor(e,t,n,r){this.scene=e,this.camera=t,this.baseUrl=n,this.renderer=r,this.scheduler=new ca(this.performance.maxActiveDownloads);let i=_o(r);this.gltfLoader=new s,this.dracoLoader=i.dracoLoader,this.ktx2Loader=i.ktx2Loader,this.gltfLoader.setDRACOLoader(this.dracoLoader),this.gltfLoader.setKTX2Loader(this.ktx2Loader),this.gltfLoader.register(e=>({name:`S2_heightmap_extension`,loadTexture:async t=>{let n=e.json,r=n.textures?.[t];if(!r)return null;let i=n.images?.[r.source];if(!i)return null;if(i.mimeType===`image/x-s2-heightmap`||i.mimeType===`image/x-s2-heightmap-deflate`){let e=new ge(new Uint8Array([0,0,0,255]),1,1,_e);return e.needsUpdate=!0,e}return null}})),this.loadDetailTexture(),this.loadTileset()}loadDetailTexture(){let e=_o(this.renderer);e.detailMap?this.detailMap=e.detailMap:(e.detailListeners.push(e=>{this.disposed||(this.detailMap=e)}),e.detailMapLoading||(e.detailMapLoading=!0,new d().load(`/assets/textures/regolith_detail.webp`,t=>{t.wrapS=re,t.wrapT=re,t.minFilter=pe,t.magFilter=j,t.generateMipmaps=!0,t.anisotropy=8,t.colorSpace=``,t.needsUpdate=!0,e.detailMap=t,e.detailMapLoading=!1;let n=e.detailListeners.splice(0);for(let e of n)e(t)},void 0,t=>{e.detailMapLoading=!1,e.detailListeners.length=0,console.warn(`S2Tileset: Optional regolith detail texture unavailable`,t)})))}ensureNightLightsTexture(){if(this.nightLightsMap||this.disposed)return;let e=_o(this.renderer);if(e.nightLightsMap){this.nightLightsMap=e.nightLightsMap;return}let t=e=>{this.disposed||(this.nightLightsMap=e)};e.nightLightsListeners.includes(t)||e.nightLightsListeners.push(t),e.nightLightsLoading||(e.nightLightsLoading=!0,e.ktx2Loader.load(`/assets/textures/highres/earth_lights_8k.ktx2`,t=>{t.wrapS=re,t.wrapT=z,t.minFilter=pe,t.magFilter=j,t.anisotropy=8,t.colorSpace=``,t.flipY=!1,t.needsUpdate=!0,e.nightLightsMap=t,e.nightLightsLoading=!1;let n=e.nightLightsListeners.splice(0);for(let e of n)e(t)},void 0,t=>{e.nightLightsLoading=!1,e.nightLightsListeners.length=0,console.warn(`S2Tileset: Optional 8K Earth night-lights KTX2 unavailable`,t)}))}ensureEarthCloudTexture(){if(this.earthCloudMap||this.disposed)return;let e=_o(this.renderer);if(e.earthCloudMap){this.earthCloudMap=e.earthCloudMap;return}let t=e=>{this.disposed||(this.earthCloudMap=e)};e.earthCloudListeners.includes(t)||e.earthCloudListeners.push(t),e.earthCloudLoading||(e.earthCloudLoading=!0,e.ktx2Loader.load(`/assets/textures/highres/earth_clouds_8k.ktx2`,t=>{t.wrapS=re,t.wrapT=z,t.minFilter=pe,t.magFilter=j,t.anisotropy=8,t.colorSpace=``,t.flipY=!1,t.needsUpdate=!0,e.earthCloudMap=t,e.earthCloudLoading=!1;let n=e.earthCloudListeners.splice(0);for(let e of n)e(t)},void 0,t=>{e.earthCloudLoading=!1,e.earthCloudListeners.length=0,console.warn(`S2Tileset: Optional 8K Earth clouds KTX2 unavailable`,t)}))}ensureEarthLiveCloudTexture(){if(this.earthLiveCloudMap||this.disposed)return;let e=_o(this.renderer);if(e.earthLiveCloudMap){this.earthLiveCloudMap=e.earthLiveCloudMap;return}let t=e=>{this.disposed||(this.earthLiveCloudMap=e)};if(e.earthLiveCloudListeners.includes(t)||e.earthLiveCloudListeners.push(t),e.earthLiveCloudLoading)return;e.earthLiveCloudLoading=!0;let n=`https://tiles.whiterabbit.vision/live/earth_clouds_live.jpg?t=${Math.floor(Date.now()/18e5)}`,r=new d;r.setCrossOrigin(`anonymous`),r.load(n,t=>{t.wrapS=re,t.wrapT=z,t.minFilter=pe,t.magFilter=j,t.generateMipmaps=!0,t.anisotropy=8,t.colorSpace=``,t.flipY=!0,t.needsUpdate=!0,e.earthLiveCloudMap=t,e.earthLiveCloudLoading=!1;let n=e.earthLiveCloudListeners.splice(0);for(let e of n)e(t)},void 0,t=>{e.earthLiveCloudLoading=!1,e.earthLiveCloudListeners.length=0,console.warn(`S2Tileset: Live mirrored Earth clouds unavailable, keeping NASA 8K clouds`,t)})}ensureEarthSeasonsTexture(){if(this.earthSeasonsMap||this.disposed)return;let e=_o(this.renderer);if(e.earthSeasonsMap){this.earthSeasonsMap=e.earthSeasonsMap;return}let t=e=>{this.disposed||(this.earthSeasonsMap=e)};e.earthSeasonsListeners.includes(t)||e.earthSeasonsListeners.push(t),e.earthSeasonsLoading||(e.earthSeasonsLoading=!0,e.ktx2Loader.load(`/assets/textures/highres/earth_seasons_12m.ktx2`,t=>{t.wrapS=z,t.wrapT=z,t.minFilter=j,t.magFilter=j,t.generateMipmaps=!1,t.colorSpace=he,t.flipY=!1,t.needsUpdate=!0,e.earthSeasonsMap=t,e.earthSeasonsLoading=!1;let n=e.earthSeasonsListeners.splice(0);for(let e of n)e(t)},void 0,t=>{e.earthSeasonsLoading=!1,e.earthSeasonsListeners.length=0,console.warn(`S2Tileset: Optional 12-month Earth seasons KTX2 unavailable`,t)}))}async loadTileset(){try{let t=await fetch(`${this.baseUrl}/tileset.json`),n=t.headers.get(`content-type`)||``;if(!t.ok||n.includes(`text/html`))return;let r=await t.json();if(this.disposed)return;this.tilesetJsonLoaded=!0,r.asset?.extras?.hasPerTileNightLights&&(this.hasPerTileNightLights=!0);let i=r.asset?.extras?.ellipsoidRadii;if(Array.isArray(i)&&i.length===3){let[e,t,n]=i.map(Number);e>1e3&&t>1e3&&n>1e3&&(this.ellipsoidRadii.set(e,n,t),this.meanRadius=(e+t+n)/3)}this.demUvExact=r.asset?.extras?.demUvLayout===`exact_259`;let a=r.asset?.extras?.buildStamp;if(this.tileCacheQuery=a?`?v=${a}`:this.demUvExact?`?v=exact259`:``,r.asset?.extras?.tileFormat===`proprietary_heightmap`){this.tileFormat=`proprietary_heightmap`;let t=_o(this.renderer);t.templateGeometry||=e.createTemplateGeometryWithSkirts(128),this.templateGeometry=t.templateGeometry}let o=r.root.children;if(!o||o.length===0){console.error(`Invalid tileset.json: No children found`);return}for(let e of o){let t=e.content.uri.match(/content\/(\d)\//);if(!t)continue;let n=parseInt(t[1]),r=e.implicitTiling;r&&(typeof r.availableLevels==`number`&&r.availableLevels>=1&&(this.faceMaxZoom[n]=r.availableLevels-1),typeof r.subtreeLevels==`number`&&r.subtreeLevels>=1&&(this.faceSubtreeLevels[n]=r.subtreeLevels));let i=e.geometricError,a=-1e4,o=1e4;e.boundingVolume?.region?.length>=6&&(a=e.boundingVolume.region[4],o=e.boundingVolume.region[5]);let s=null;if(e.extras?.occPoint){let[t,n,r]=e.extras.occPoint;s=new g(t,r,-n)}else console.warn(`[Debug Roots] Face ${n} MISSING occPoint in extras!`);let c=new oa(this,null,n,0,0,0,i,a,o,s);c.isSubtreeRoot=!0,this.rootTiles.push(c)}this.rootTiles.sort((e,t)=>e.face-t.face);for(let e of this.rootTiles)e.loadSubtree();this.onLoaded?.(this)}catch(e){console.warn(`S2Tileset unavailable at ${this.baseUrl}:`,e)}}static createTemplateGeometryWithSkirts(e){let t=new p(1,1,e,e),n=e+1,r=n*n,i=r+4*n,a=t.attributes.position.array,o=t.attributes.uv.array,s=t.index.array,c=new Float32Array(i*3),l=new Float32Array(i*2),u=new Float32Array(i);c.set(a,0),l.set(o,0);let d=[],f=r,m=(e,t)=>{let n=f;for(let t=0;t<e.length;t++){let n=e[t];c[f*3]=a[n*3],c[f*3+1]=a[n*3+1],c[f*3+2]=a[n*3+2],l[f*2]=o[n*2],l[f*2+1]=o[n*2+1],u[f]=1,f++}for(let r=0;r<e.length-1;r++){let i=e[r],a=e[r+1],o=n+r,s=n+r+1;t?d.push(i,o,a,a,o,s):d.push(i,a,o,a,s,o)}},h=[],g=[],_=[],v=[];for(let t=0;t<n;t++)h.push(t),g.push(e*n+t),_.push(t*n),v.push(t*n+e);m(h,!1),m(g,!0),m(_,!0),m(v,!1);let y=new Uint32Array(s.length+d.length);y.set(s,0),y.set(d,s.length);let b=new me;return b.setAttribute(`position`,new R(c,3)),b.setAttribute(`uv`,new R(l,2)),b.setAttribute(`aSkirt`,new R(u,1)),b.setIndex(new R(y,1)),t.dispose(),b}handleContextRestore(){console.warn(`S2Tileset: WebGL Context Restored. Clearing state...`),this.scheduler.clear(),this.rootTiles=[],this.lruCache.clear(),this.detailMap=null,this.nightLightsMap=null,this.earthCloudMap=null,this.earthLiveCloudMap=null,this.earthSeasonsMap=null,this.templateGeometry=null,es(this.renderer),this.stats.loaded=0,this.stats.visible=0,this.stats.memory=0,this.loadDetailTexture(),this.loadTileset()}frameCount=0;lruCache=new Set;update(){if(this.disposed)return;this.paused=!1,this.frameCount++,this.virtualBuildsThisFrame=0,this.patchScoreCache.clear(),this.stats.visible=0,this.stats.refined=0,this.stats.culledHorizon=0,this.stats.culledFrustum=0,this.stats.culledSSE=0,this.elapsedTime=performance.now()*.001,this.shading.surfaceMode===1&&(this.earthCloudMap||this.ensureEarthCloudTexture(),this.useLiveClouds&&!this.earthLiveCloudMap&&this.ensureEarthLiveCloudTexture(),this.earthSeasonsMap||this.ensureEarthSeasonsTexture(),this.tilesetJsonLoaded&&!this.hasPerTileNightLights&&!this.nightLightsMap&&this.ensureNightLightsTexture()),this.scene.updateWorldMatrix(!0,!1),this.camera.updateWorldMatrix(!0,!1),this.invWorldMatrix.copy(this.scene.matrixWorld).invert(),this.eclipseSunDirLocal.copy(this.sunDirection).transformDirection(this.invWorldMatrix).normalize();let e=`${this.sunDirection.x.toFixed(5)},${this.sunDirection.y.toFixed(5)},${this.sunDirection.z.toFixed(5)}|${this.sunIntensity}|${this.ambientIntensity}|${this.headlampIntensity.toFixed(3)}|${this.headlampColor.getHexString()}|${this.debug.disableHeightmap}|${this.debug.colorSmoothness}|${this.debug.enablePanSharpening}|${this.debug.polarUvMode}|${this.debug.showNormals}|${this.debug.showOccPoints}|${this.debug.colorByLevel}|${this.shading.roughness}|${this.shading.regolithFactor}|${this.shading.reliefStrength}|${this.shading.normalSharpness}|${this.shading.microBumpStrength}|${this.shading.selfShadowStrength}|${this.shading.detailStrength}|${this.shading.surfaceMode}|${+!!this.detailMap}|${+!!this.nightLightsMap}|${+!!this.hasPerTileNightLights}|${this.nightLightsIntensity}|${+!!this.earthCloudMap}|${this.useLiveClouds&&this.earthLiveCloudMap?1:0}|${this.cloudShadowStrength.toFixed(3)}|${+!!this.earthSeasonsMap}|${this.seasonsEnabled?this.seasonMonth.toFixed(3):`6.000`}|${this.eclipseSunDirLocal.x.toFixed(4)},${this.eclipseSunDirLocal.y.toFixed(4)},${this.eclipseSunDirLocal.z.toFixed(4)}|${this.eclipseOccluder.w>0?`${this.eclipseOccluder.x.toFixed(0)},${this.eclipseOccluder.y.toFixed(0)},${this.eclipseOccluder.z.toFixed(0)},${this.eclipseOccluder.w.toFixed(0)}|${this.eclipseParams.x.toFixed(5)},${this.eclipseParams.y.toFixed(2)},${this.eclipseParams.z.toFixed(2)}`:`0`}|${this.virtualLanding.enabled?this.virtualLanding.displacementStrength:0}|${+!!this.cutawayEnabled}`;e!==this.lastUniformSig&&(this.lastUniformSig=e,this.uniformVersion++),this.localCamPos.setFromMatrixPosition(this.camera.matrixWorld).applyMatrix4(this.invWorldMatrix),this.localViewMatrix.multiplyMatrices(this.camera.matrixWorldInverse,this.scene.matrixWorld),this.projScreenMatrix.multiplyMatrices(this.camera.projectionMatrix,this.localViewMatrix),this.frustum.setFromProjectionMatrix(this.projScreenMatrix);let t=this.performance.guardFrustumRatio;this.guardProjMatrix.copy(this.camera.projectionMatrix),t!==1&&(this.guardProjMatrix.elements[0]/=t,this.guardProjMatrix.elements[5]/=t),this.guardViewProjMatrix.multiplyMatrices(this.guardProjMatrix,this.localViewMatrix),this.guardFrustum.setFromProjectionMatrix(this.guardViewProjMatrix),this.scheduler.beginBatch();for(let e of this.rootTiles)this.traverse(e,0,!0,-1);this.scheduler.flush(),this.frameCount%120,this.frameCount%30==0&&this.cleanup()}cleanup(){let e=[],t=this.frameCount-this.performance.unloadTimeFrames,n=e=>{for(let t of e.children)if(t.isVirtual&&(t.state===W.LOADED||n(t)))return!0;return!1};for(let r of this.lruCache)r.zoom<=this.persistence.unloadThreshold||r.sceneObject&&r.sceneObject.visible||(r.isVirtual||!n(r))&&r.lastVisitedFrame<t&&e.push(r);let r=this.stats.loaded-e.length-this.performance.maxCacheSize;if(r>0){let t=new Set(e);for(let i of this.lruCache){if(r<=0)break;t.has(i)||i.zoom<=this.persistence.unloadThreshold||i.sceneObject&&i.sceneObject.visible||!i.isVirtual&&n(i)||i.lastVisitedFrame>=this.frameCount||(e.push(i),t.add(i),r--)}}for(let t of e)this.scheduler.cancel(t),t.state===W.LOADED&&this.stats.loaded--,t.dispose(),this.lruCache.delete(t)}hasInitialCoverage(){if(this.rootTiles.length<6)return!1;let e=!1;for(let t of this.rootTiles)if(!this.isHorizonOccluded(t)&&this.isInFrustum(t,this.frustum)&&(e=!0,!this.isBranchReady(t)))return!1;return e}setAllTilesVisible(e){for(let t of this.rootTiles)this.setTileVisible(t,e,!0)}pauseAndTrimFineTiles(e=this.persistence.unloadThreshold){this.paused=!0,this.pausedMaxZoom=e,this.scheduler.beginBatch(),this.scheduler.flush();for(let e of this.rootTiles)this.setTileVisible(e,!1,!0);let t=0,n=r=>{for(let e of r.children)n(e);r.zoom>e?(this.scheduler.cancel(r),r.dispose(),this.lruCache.delete(r)):r.state===W.LOADED&&t++};for(let e of this.rootTiles)n(e);for(let t of Array.from(this.lruCache))t.zoom>e&&(this.scheduler.cancel(t),t.dispose(),this.lruCache.delete(t));this.stats.loaded=t}pauseAndTrimToRoot(){this.pauseAndTrimFineTiles(0)}unloadAllTiles(){this.pauseAndTrimFineTiles(-1)}sampleSurfaceHeightMeters(e,t=0,n,r){if(this.rootTiles.length<6)return null;let{face:i,u:a,v:o}=_a(e),s=this.rootTiles.find(e=>e.face===i);if(!s)return null;let c=this.faceMaxZoom[i]??6,l=!s.isVirtual&&s.heightData?s:null;for(;s&&s.children.length>0;){let e=s.zoom+1;if(e>c)break;let t=2**e,n=Math.min(t-1,Math.floor(a*t)),r=Math.min(t-1,Math.floor(o*t)),i=s.children.find(e=>!e.isVirtual&&e.x===n&&e.y===r);if(!i)break;s=i,i.heightData&&(l=i)}if(!l)return null;let u=2**l.zoom,d=Math.max(0,Math.min(1,a*u-l.x)),f=Math.max(0,Math.min(1,o*u-l.y)),p=l.sampleBaseHeightMeters(d,f);if(p===null)return null;let m=n!==void 0&&r!==void 0?Math.max(0,n-(r+p)):Math.max(0,t-p),h=this.virtualLanding.enabled?this.virtualLanding.displacementStrength:0;return p+ga(l.zoom,l.x,l.y,d,f,m,h,l.zoom,this.meanRadius/1737400)}dispose(){this.disposed=!0,this.scheduler.clear();for(let e of this.rootTiles)this.disposeRecursive(e);this.rootTiles=[],this.lruCache.clear(),this.detailMap=null,this.nightLightsMap=null,this.earthCloudMap=null,this.earthLiveCloudMap=null,this.earthSeasonsMap=null,this.templateGeometry=null,this.stats.loaded=0,this.stats.visible=0}disposeRecursive(e){for(let t of e.children)this.disposeRecursive(t);e.dispose()}computeCenterBoost(e){this.tempVec3.copy(e.obb.center).applyMatrix4(this.projScreenMatrix);let t=Math.hypot(this.tempVec3.x,this.tempVec3.y);return 1+.5*Math.max(0,1-Math.min(1,t))}computeGuardPriority(e,t=.49){this.tempVec3.copy(e.obb.center).applyMatrix4(this.projScreenMatrix);let n=Math.hypot(this.tempVec3.x,this.tempVec3.y),r=1/(1+Math.max(0,n-.8));return Math.max(.05,Math.min(t,t*r))}preUploadTextures(...e){for(let t of e)t&&this.renderer.initTexture(t)}computePatchPriorityBonus(e){if(e.zoom<5)return 0;let t=e.zoom>=6?5:4,n=e.parent;for(;n&&n.zoom>t;)n=n.parent;if(!n)return 0;let r=this.patchScoreCache.get(n);if(r!==void 0)return r;let i=0,a=0,o=e=>{if(!this.isHorizonOccluded(e)&&this.isInFrustum(e,this.frustum)){if(e.children.length===0)i++,e.state===W.LOADED&&e.sceneObject&&a++;else for(let t of e.children)o(t)}};o(n);let s=i>0?a/i:0,c=Math.round(this.computeCenterBoost(n)*20)*1e4+Math.round(s*4e5);return this.patchScoreCache.set(n,c),c}isBranchReady(e){if(this.isHorizonOccluded(e)||!this.isInFrustum(e,this.frustum)||!e.checkContentAvailability())return!0;let t=this.computeScreenSpaceError(e),n=e.isCurrentlyRefined?this.maxScreenSpaceError/this.maxScreenSpaceErrorHysteresis:this.maxScreenSpaceError,r=this.faceMaxZoom[e.face]??6;return t>n&&!(e.zoom>=r&&!this.virtualLanding.enabled)&&e.children.length>0&&e.children.every(e=>this.isBranchReady(e))?!0:e.state===W.LOADED&&!!e.sceneObject}traverse(e,t=0,n=!0,r=-1){let i=e.isCurrentlyRefined;if(e.isCurrentlyRefined=!1,e.lastVisitedFrame=this.frameCount,this.lruCache.delete(e),this.lruCache.add(e),e.isSubtreeRoot&&!e.subtreeParser&&e.loadSubtree(),t>100)return console.warn(`S2Tileset: Max recursion depth reached`),!0;if(this.isHorizonOccluded(e))return this.setTileVisible(e,!1,!0),this.stats.culledHorizon++,e.zoom>this.persistence.cancellationThreshold&&this.scheduler.cancel(e),!0;let a=this.isInFrustum(e,this.frustum);if(!(a||this.isInFrustum(e,this.guardFrustum)))return this.setTileVisible(e,!1,!0),this.stats.culledFrustum++,e.zoom>this.persistence.cancellationThreshold&&this.scheduler.cancel(e),!0;let o=this.computeScreenSpaceError(e),s=i?this.maxScreenSpaceError/this.maxScreenSpaceErrorHysteresis:this.maxScreenSpaceError,c=this.faceMaxZoom[e.face]??6,l=o>s&&!(e.zoom>=c&&!this.virtualLanding.enabled),u=e.state===W.LOADED&&!!e.sceneObject,d=u?Math.max(r,e.zoom):r;if(l){let i=this.isSubtreeReady(e);e.children.length===0&&i&&this.createChildren(e);let s=i&&e.children.length===0;if(e.isVirtual)!u&&a&&this.virtualBuildsThisFrame<this.maxVirtualBuildsPerFrame&&e.buildVirtualSceneObject()&&this.virtualBuildsThisFrame++;else if((e.state===W.UNLOADED||e.state===W.LOADING)&&e.checkContentAvailability()){if(e.zoom===0){let t=a?1e7+o*this.computeCenterBoost(e):this.computeGuardPriority(e,.99);this.scheduler.schedule(e,t)}else if(s){if(a||r>=4){let t=a?1e6+this.computePatchPriorityBonus(e)+o*this.computeCenterBoost(e):this.computeGuardPriority(e,.49);this.scheduler.schedule(e,t)}}else if(e.zoom===2&&r<2){let t=a?5e6+o*this.computeCenterBoost(e):this.computeGuardPriority(e,.98);this.scheduler.schedule(e,t)}else if(e.zoom===4&&r<4){let t=a?3e6+o*this.computeCenterBoost(e):this.computeGuardPriority(e,.96);this.scheduler.schedule(e,t)}else if(e.zoom===5&&r<5){let t=a?22e5+o*this.computeCenterBoost(e):this.computeGuardPriority(e,.92);this.scheduler.schedule(e,t)}else if(e.zoom===6&&r<6){let t=a?18e5+o*this.computeCenterBoost(e):this.computeGuardPriority(e,.75);this.scheduler.schedule(e,t)}else e.zoom===8&&r<8&&a?this.scheduler.schedule(e,15e5+o*this.computeCenterBoost(e)):e.zoom===10&&r<10&&a?this.scheduler.schedule(e,13e5+o*this.computeCenterBoost(e)):!i&&r<0&&a&&this.scheduler.schedule(e,2e6+o*this.computeCenterBoost(e))}if(e.children.length>0){let r=!0;if(n){for(let t of e.children)if(!this.isBranchReady(t)){r=!1;break}}let i=n&&r,o=!0;for(let n of e.children){let e=this.traverse(n,t+1,i,d);i&&!e&&(o=!1)}if(i&&o)return this.setTileVisible(e,!1,!1),e.isCurrentlyRefined=!0,u&&this.stats.refined++,!0;u&&this.renderTile(e,n,0);for(let t of e.children)this.setTileVisible(t,!1,!0);return u||!a}return u&&this.renderTile(e,n,0),u||!a}if(u){let t=this.renderTile(e,n,o);for(let t of e.children)this.setTileVisible(t,!1,!0),(!this.isInFrustum(t,this.guardFrustum)||this.isHorizonOccluded(t))&&this.scheduler.cancel(t);return t||this.stats.culledSSE++,!0}{if(e.isVirtual)return a&&this.virtualBuildsThisFrame<this.maxVirtualBuildsPerFrame&&e.buildVirtualSceneObject()?(this.virtualBuildsThisFrame++,this.renderTile(e,n,o)||this.stats.culledSSE++,!0):!a;let t=a||e.zoom<=5||r>=4,i=a?(e.zoom===0?1e7:1e6)+this.computePatchPriorityBonus(e)+o*this.computeCenterBoost(e):this.computeGuardPriority(e,e.zoom<=5?.92:.49);return e.state===W.FAILED&&performance.now()-e.lastFailedTime>4e3&&(e.state=W.UNLOADED),t&&(e.state===W.UNLOADED||e.state===W.LOADING)&&e.checkContentAvailability()&&this.scheduler.schedule(e,i),!a}}isSubtreeReady(e){if(e.isVirtual)return this.virtualLanding.enabled&&this.tileFormat===`proprietary_heightmap`;let t=this.faceMaxZoom[e.face]??6;if(e.zoom>=t)return this.virtualLanding.enabled&&this.tileFormat===`proprietary_heightmap`;let n=e;for(;n;){if(n.isSubtreeRoot)return!!n.subtreeParser;n=n.parent}return!0}createVirtualChild(e,t,n,r,i,a){let o=new oa(this,e,e.face,n,r,i,a,t.minHeight-20,t.maxHeight+20,null);return o.isVirtual=!0,o.virtualSourceTile=t,o}createChildren(e){let t=e.zoom+1,n=e.x*2,r=e.y*2,i=e.geometricError/2,a=this.faceMaxZoom[e.face]??6,o=this.virtualLanding.enabled&&this.tileFormat===`proprietary_heightmap`;if(e.isVirtual||e.zoom>=a){if(!o)return;let a=e.isVirtual?e.virtualSourceTile:e;if(!a||a.state!==W.LOADED||!a.sceneObject)return;let s=Math.max(this.virtualLanding.maxZoom,a.zoom+5);if(e.zoom>=s)return;for(let o=0;o<4;o++){let s=n+o%2,c=r+Math.floor(o/2);e.children.push(this.createVirtualChild(e,a,t,s,c,i))}return}let s=t%(this.faceSubtreeLevels[e.face]??5)===0,c=[!1,!1,!1,!1],l=0;for(let i=0;i<4;i++){let a=n+i%2,o=r+Math.floor(i/2),u=s?e.checkNewSubtreeAvailability(a,o,t):e.checkChildAvailability(a,o,t);c[i]=u,u&&l++}if(l===0){if(!o||e.state!==W.LOADED||!e.sceneObject)return;let a=Math.max(this.virtualLanding.maxZoom,e.zoom+5);if(e.zoom>=a)return;for(let a=0;a<4;a++){let o=n+a%2,s=r+Math.floor(a/2);e.children.push(this.createVirtualChild(e,e,t,o,s,i))}}else if(!(l<4&&(!o||e.state!==W.LOADED||!e.sceneObject)))for(let a=0;a<4;a++){let o=n+a%2,l=r+Math.floor(a/2);if(c[a]){let n=s?null:e.getChildMetadata(o,l,t),r=-1e4,a=1e4,c=null;n&&(n.minHeight!==void 0&&(r=n.minHeight),n.maxHeight!==void 0&&(a=n.maxHeight),n.occPoint&&(c=n.occPoint));let u=new oa(this,e,e.face,t,o,l,i,r,a,c);s&&(u.isSubtreeRoot=!0),e.children.push(u)}else e.children.push(this.createVirtualChild(e,e,t,o,l,i))}}renderTile(e,t=!0,n=0){if(!e.checkContentAvailability())return!1;if(e.state===W.UNLOADED)return this.scheduler.schedule(e,n),!1;if(e.state===W.LOADED&&(this.setTileVisible(e,t,!t),e.sceneObject&&(e.sceneObject.renderOrder=e.zoom),t)){if(this.stats.visible++,this.stats.visible>5e3)throw Error(`S2Tileset Loop runaway: >5000 visible tiles`);return e.update(),!0}return!1}setTileVisible(e,t,n=!1){if(!t&&n)for(let t of e.children)this.setTileVisible(t,!1,!0);if(e.sceneObject&&(e.sceneObject.visible=t,e.sceneObject.traverse(e=>{if(e.isMesh&&e.material){let t=e.material,n=this.debug.wireframe;Array.isArray(t)?t.forEach(e=>{e.wireframe=n}):t.wireframe=n}}),t&&!e.sceneObject.parent?this.scene.add(e.sceneObject):!t&&e.sceneObject.parent&&this.scene.remove(e.sceneObject)),this.debug.showBoundingBoxes&&t){if(!e.userData.debugFrame){let t=new sa(e);this.scene.add(t),e.userData.debugFrame=t}}else e.userData.debugFrame&&(this.scene.remove(e.userData.debugFrame),e.userData.debugFrame.dispose?.(),e.userData.debugFrame=void 0)}findTile(e,t,n,r){let i=a=>{for(let o of a){if(o.face===e&&o.zoom===t&&o.x===n&&o.y===r)return o;let a=i(o.children);if(a)return a}return null},a=i(this.rootTiles);if(a)return{tile:a};let o=this.rootTiles.find(t=>t.face===e);if(!o)return{tile:null,reason:`Face root not loaded`};for(let e=o.zoom;e<t;e++){if(this.isHorizonOccluded(o))return{tile:null,closest:o,reason:`Clipped at L${e} (Horizon)`};if(!this.isInFrustum(o,this.frustum))return{tile:null,closest:o,reason:`Clipped at L${e} (Frustum)`};if(!(this.computeScreenSpaceError(o)>(o.isCurrentlyRefined?this.maxScreenSpaceError/this.maxScreenSpaceErrorHysteresis:this.maxScreenSpaceError)))return{tile:null,closest:o,reason:`Stopped at L${e} (SSE Met)`};let i=t-e-1,a=n>>i&1,s=r>>i&1,c=o.children.find(e=>{let t=e.x%2,n=e.y%2;return t===a&&n===s});if(!c)return{tile:null,closest:o,reason:`Not created at L${e+1} (Refinement Pending)`};o=c}return{tile:null,closest:o,reason:`Traversed but not found`}}getTileStatus(e){let t=this.meanRadius,n=this.localCamPos.lengthSq(),r=Math.sqrt(n),i=e.occPoint?e.occPoint.length():0,a=Math.acos(t/Math.max(t,r)),o=e.occPoint?Math.acos(Math.min(1,t/Math.max(.1,i))):0,s=a+o,c=e.occPoint?this.localCamPos.dot(e.occPoint):0,l=r*i>0?c/(r*i):0,u=Math.acos(Math.min(1,Math.max(-1,l))),d=this.isInFrustum(e,this.frustum),f=this.isHorizonOccluded(e),p=this.computeScreenSpaceError(e),m=p<=(e.isCurrentlyRefined?this.maxScreenSpaceError/this.maxScreenSpaceErrorHysteresis:this.maxScreenSpaceError),h=`Visible / Active`;return f?h=`HORIZON`:d?m?h=`SSE MET (STOP)`:e.state===W.LOADING?h=`LOADING...`:e.state===W.FAILED?h=`FAILED (CHECK 404/NETWORK)`:e.state===W.UNLOADED&&(h=`UNLOADED (WAITING)`):h=`FRUSTUM`,{id:`${e.face}/${e.zoom}/${e.x}/${e.y}`,frustumCulled:!d,horizonCulled:f,sse:p.toFixed(2),sseThreshold:this.maxScreenSpaceError,sseMet:m,reason:h,distCam:r.toFixed(0),distOcc:i.toFixed(0),angleCamDeg:(a*180/Math.PI).toFixed(2),angleOccDeg:(o*180/Math.PI).toFixed(2),limitAngleDeg:(s*180/Math.PI).toFixed(2),thetaDeg:(u*180/Math.PI).toFixed(2),isLoaded:e.state===W.LOADED,hasMesh:!!e.sceneObject,numChildren:e.children.length,sceneVisible:e.sceneObject?e.sceneObject.visible:!1,isRefined:e.children.some(e=>e.sceneObject!==null||e.children.length>0)}}isHorizonOccluded(e){if(!this.debug.enableHorizonCulling||!e.occPoint||!e.useHorizonCulling)return!1;let t=Math.max(this.ellipsoidRadii.x,100),n=Math.max(this.ellipsoidRadii.y,100),r=Math.max(this.ellipsoidRadii.z,100),i=Math.min(t,n,r),a=Math.min(.08,12e3/i),o=1/(t*(1-a)),s=1/(n*(1-a)),c=1/(r*(1-a)),l=this.localCamPos.x*o,u=this.localCamPos.y*s,d=this.localCamPos.z*c,f=l*l+u*u+d*d;if(f<=1)return!1;let p=e.occPoint.x*o,m=e.occPoint.y*s,h=e.occPoint.z*c,g=p*p+m*m+h*h;if(g<=1e-12)return!1;let _=Math.sqrt(f),v=Math.sqrt(g);if(Number.isNaN(_)||Number.isNaN(v))return!1;let y=Math.acos(1/_),b=Math.acos(Math.min(1,1/v)),x=1/(i*(1-a)),S=e.obb.halfSize.length()*x,C=this.debug.horizonCullSafetyFactor,w=Math.asin(Math.min(1,S/v))*C,T=y+b+w;return Number.isNaN(T)||T>=Math.PI?!1:(l*p+u*m+d*h)/(_*v)<Math.cos(T)}isInFrustum(e,t){let n=t.planes,r=e.obb.center,i=e.obb.halfSize,a=e.obb.rotation.elements,o=a[0],s=a[1],c=a[2],l=a[3],u=a[4],d=a[5],f=a[6],p=a[7],m=a[8];for(let e=0;e<6;e++){let t=n[e],a=t.normal,h=Math.abs((a.x*o+a.y*s+a.z*c)*i.x)+Math.abs((a.x*l+a.y*u+a.z*d)*i.y)+Math.abs((a.x*f+a.y*p+a.z*m)*i.z);if(t.distanceToPoint(r)+h*1.12<0)return!1}return!0}computeScreenSpaceError(e){e.obb.clampPoint(this.localCamPos,this.tempClosestPoint);let t=this.tempClosestPoint.distanceTo(this.localCamPos);if(t<=0)return 999999;if(!(this.camera instanceof C))return 0;let n=Math.min(typeof window<`u`&&window.devicePixelRatio||1,2),r=this.renderer.domElement.clientHeight||window.innerHeight||900,i=Math.max(this.renderer.domElement.height||0,r*n);return e.geometricError*i/(2*t*Math.tan(O.degToRad(this.camera.fov)/2))}async fetchTileBuffer(e,t){if(t?.aborted)throw Error(`Aborted`);let n=this.debug.cacheBust?`${e}${e.includes(`?`)?`&`:`?`}t=${Date.now()}`:e,r=await fetch(n,{signal:t});if(!r.ok)throw Error(`HTTP ${r.status} loading ${n}`);let i=await r.arrayBuffer();if(t?.aborted)throw Error(`Aborted`);return i}parseGltfBuffer(e,t){return new Promise((n,r)=>{let i=()=>r(Error(`Aborted`));if(t?.aborted)return i();t?.addEventListener(`abort`,i,{once:!0}),this.gltfLoader.parse(e,``,e=>{t?.removeEventListener(`abort`,i),n(e)},e=>{t?.removeEventListener(`abort`,i),r(e)})})}transcodeKtx2(e,t){return new Promise((n,r)=>{let i=()=>r(Error(`Aborted`));if(t?.aborted)return i();t?.addEventListener(`abort`,i,{once:!0}),this.ktx2Loader.parse(e,e=>{t?.removeEventListener(`abort`,i),t?.aborted?(e.dispose(),r(Error(`Aborted`))):n(e)},e=>{t?.removeEventListener(`abort`,i),r(e)})})}async loadTileContent(e,t){let n=await this.fetchTileBuffer(e,t);return this.parseGltfBuffer(n,t)}onTileLoaded(e){this.disposed||this.paused&&e.zoom>this.pausedMaxZoom?(e.dispose(),this.lruCache.delete(e)):(this.stats.loaded++,this.debug.consoleOutput&&console.log(`Loaded tile`,e.id))}checkSeams(){console.log(`--- Seam Check Started (Brute Force Closest Edge) ---`);let e=Array.from(this.lruCache).filter(e=>e.state===W.LOADED&&e.sceneObject);console.log(`Checking ${e.length} loaded tiles...`);let t={};e.forEach(e=>{t[`${e.face}_${e.zoom}_${e.x}_${e.y}`]=e});let n=0,r=0,i=e=>e>=.5?1/3*(4*e*e-1):1/3*(1-4*(1-e)*(1-e)),a=(e,t,n)=>{let r=i(t),a=i(n),o;o=e===0?new g(1,r,a):e===1?new g(-r,1,a):e===2?new g(-r,-a,1):e===3?new g(-1,-a,-r):e===4?new g(a,-1,-r):new g(a,r,-1);let s=o.length();return new g(o.x/s,o.z/s,-o.y/s)},o=(e,t)=>{let n=e.sceneObject;if(!n?.material)return{pos:[],minR:0,maxR:0,avgR:0};let r=n.material.uniforms;if(!r?.uHeightMap?.value||!r?.uTileParams?.value)return{pos:[],minR:0,maxR:0,avgR:0};let i=r.uHeightMap.value,o=r.uTileParams.value,s=r.uMinHeight?.value??0,c=r.uMaxHeight?.value??1e4,l=r.uRadii?.value??this.ellipsoidRadii,u=Math.floor(o.x),d=o.y,f=o.z,p=o.w,m=1/2**d,h=c-s,_=i.image?.data,v=i.image?.width??259;if(!_)return{pos:[],minR:0,maxR:0,avgR:0};let y=[],b=1/0,x=-1/0,S=0;for(let e=0;e<=32;e++){let n=e/32,r=0,i=0;t===`left`?(r=0,i=n):t===`right`?(r=1,i=n):t===`top`?(r=n,i=0):(r=n,i=1);let o=f*m+r*m,c=p*m+i*m,d=(r*256+1.5)/259,C=((1-i)*256+1.5)/259,w=Math.floor(d*v),T=s+(_[Math.floor(C*v)*v+w]??.5)*h,E=a(u,o,c),D=new g(E.x*(l.x+T),E.y*(l.y+T),E.z*(l.z+T));y.push(D);let O=D.length();O<b&&(b=O),O>x&&(x=O),S+=O}return{pos:y,minR:b,maxR:x,avgR:y.length>0?S/y.length:0}},s=e=>{let t=e.sceneObject;return t?.material?!!t.material.uniforms?.uHeightMap?.value:!1},c=(e,t,i)=>{e.sceneObject.updateMatrixWorld(!0),t.sceneObject.updateMatrixWorld(!0);let a=(e,t,n,r)=>{let i={},a=1/0,o=-1/0,s=0;e.sceneObject.traverse(e=>{if(e.isMesh){let a=e,o=a.geometry.attributes.position,s=a.geometry.attributes.uv;if(!s)return;for(let e=0;e<o.count;e++){let c=s.getX(e),l=s.getY(e),u=.001,d=0,f=``,p=!1;if(r===`eq`?(p=Math.abs(c-t)<u,d=Math.abs(c-t),f=Math.round(l*1e3).toString()):(p=Math.abs(l-n)<u,d=Math.abs(l-n),f=Math.round(c*1e3).toString()),p){let t=new g().fromBufferAttribute(o,e).clone().applyMatrix4(a.matrixWorld),n=t.length(),r=i[f];(!r||d<r.edgeDist-1e-4||Math.abs(d-r.edgeDist)<1e-4&&n>r.r)&&(i[f]={pos:t.clone(),r:n,edgeDist:d})}}}});let c=Object.values(i);return c.forEach(e=>{e.r<a&&(a=e.r),e.r>o&&(o=e.r),s+=e.r}),{pos:c.map(e=>e.pos),minR:a,maxR:o,avgR:c.length>0?s/c.length:0}},c={pos:[],avgR:0,minR:0,maxR:0},l={pos:[],avgR:0,minR:0,maxR:0},u=s(e),d=s(t);i===`H`?(c=u?o(e,`right`):a(e,1,-1,`eq`),l=d?o(t,`left`):a(t,0,-1,`eq`)):(c=u?o(e,`bottom`):a(e,-1,0,`ignore`),l=d?o(t,`top`):a(t,-1,1,`ignore`));let f=c.pos,p=l.pos;if(f.length===0||p.length===0)return;r++;let m=0,h=0,_=0,v=0;for(let e of f){let t=1/0,n=null;for(let r of p){let i=e.x-r.x,a=e.y-r.y,o=e.z-r.z,s=i*i+a*a+o*o;s<t&&(t=s,n=r)}if(n){let r=Math.sqrt(t);r>m&&(m=r),h+=r;let i=e.length(),a=n.length(),o=Math.abs(i-a);_+=o;let s=Math.sqrt(Math.max(0,r*r-o*o));v+=s}}let y=f.length,b=h/y,x=_/y,S=v/y,C=(c.avgR+l.avgR)/2;console.log(`Seam ${e.id} <-> ${t.id} (${i}): Max=${m.toFixed(2)}, Avg=${b.toFixed(2)} [H=${x.toFixed(2)}, Lat=${S.toFixed(2)}] (n=${y}, Rad=${C.toFixed(0)})`),console.log(`  R1: [${c.minR.toFixed(0)} - ${c.maxR.toFixed(0)}], R2: [${l.minR.toFixed(0)} - ${l.maxR.toFixed(0)}]`),m>n&&(n=m),r++};for(let n of e){let e=`${n.face}_${n.zoom}_${n.x+1}_${n.y}`;t[e]&&c(n,t[e],`H`);let r=`${n.face}_${n.zoom}_${n.x}_${n.y+1}`;t[r]&&c(n,t[r],`V`)}console.log(`--- Seam Check Complete ---`),console.log(`Checked ${r} seams. Max Global Gap: ${n.toFixed(5)} m`)}logHeightmapStats(){console.log(`--- Heightmap Pixel Analysis ---`);let e=Array.from(this.lruCache).filter(e=>e.state===W.LOADED&&e.sceneObject).filter(e=>e.face===5&&e.zoom===3).slice(0,2);if(e.length===0){console.log(`No F5/L3 tiles found to analyze.`);return}let t=document.createElement(`canvas`),n=t.getContext(`2d`);n&&(e.forEach(e=>{let r=e.sceneObject.material.uniforms.uHeightMap.value;if(!r||!r.image){console.log(`Tile ${e.id}: No image data.`);return}console.log(`
Tile ${e.id}:`),console.log(`  MinH: ${e.minHeight.toFixed(2)}, MaxH: ${e.maxHeight.toFixed(2)}, Range: ${(e.maxHeight-e.minHeight).toFixed(2)}`);let i=r.image;t.width=i.width,t.height=i.height,n.drawImage(i,0,0);let a=i.width,o=i.height,s=n.getImageData(Math.floor(a/2),Math.floor(o/2),1,1).data,c=n.getImageData(0,0,1,1).data,l=n.getImageData(a-1,0,1,1).data,u=n.getImageData(0,o-1,1,1).data,d=n.getImageData(a-1,o-1,1,1).data;console.log(`  Texture: ${a}x${o}, Format: ${r.format}, Type: ${r.type}`),console.log(`  Sample [Center]: R=${s[0]}, G=${s[1]}, B=${s[2]}, A=${s[3]}`),console.log(`  Sample [0,0]:    R=${c[0]}`),console.log(`  Sample [${a-1},0]:  R=${l[0]}`),console.log(`  Sample [0,${o-1}]:  R=${u[0]}`),console.log(`  Sample [${a-1},${o-1}]: R=${d[0]}`)}),console.log(`--------------------------------`))}},ns={moon:{defaultMeanRadiusMeters:1737400,roughness:.95,regolithFactor:.35,reliefStrength:1,microBumpStrength:.34,detailStrength:.75,sunIntensity:2.2,surfaceMode:0},mars:{defaultMeanRadiusMeters:3389500,roughness:.95,regolithFactor:.2,reliefStrength:1,microBumpStrength:.34,detailStrength:1.05,sunIntensity:2,surfaceMode:0},mercury:{defaultMeanRadiusMeters:2439700,roughness:.96,regolithFactor:.34,reliefStrength:1,microBumpStrength:.3,detailStrength:.72,sunIntensity:2.2,surfaceMode:0},venus:{defaultMeanRadiusMeters:6051800,roughness:.9,regolithFactor:.12,reliefStrength:1,microBumpStrength:.2,detailStrength:.45,sunIntensity:1.9,surfaceMode:2},earth:{defaultMeanRadiusMeters:6371e3,roughness:.82,regolithFactor:.02,reliefStrength:1.85,microBumpStrength:.34,detailStrength:.88,sunIntensity:2,surfaceMode:1},ceres:{defaultMeanRadiusMeters:469700,roughness:.94,regolithFactor:.26,reliefStrength:1,microBumpStrength:.28,detailStrength:.7,sunIntensity:2.1,surfaceMode:0},vesta:{defaultMeanRadiusMeters:262700,roughness:.92,regolithFactor:.24,reliefStrength:1,microBumpStrength:.26,detailStrength:.68,sunIntensity:2.1,surfaceMode:0},pluto:{defaultMeanRadiusMeters:1188300,roughness:.74,regolithFactor:.08,reliefStrength:1,microBumpStrength:.24,detailStrength:.5,sunIntensity:2,surfaceMode:0},charon:{defaultMeanRadiusMeters:606e3,roughness:.82,regolithFactor:.14,reliefStrength:1,microBumpStrength:.26,detailStrength:.58,sunIntensity:2,surfaceMode:0},phobos:{defaultMeanRadiusMeters:11267,roughness:.96,regolithFactor:.32,reliefStrength:1,microBumpStrength:.32,detailStrength:.68,sunIntensity:2.1,surfaceMode:0},io:{defaultMeanRadiusMeters:1821600,roughness:.88,regolithFactor:.1,reliefStrength:1,microBumpStrength:.22,detailStrength:.42,sunIntensity:2,surfaceMode:2},europa:{defaultMeanRadiusMeters:1560800,roughness:.48,regolithFactor:.04,reliefStrength:1,microBumpStrength:.2,detailStrength:.38,sunIntensity:2,surfaceMode:2},ganymede:{defaultMeanRadiusMeters:2634100,roughness:.76,regolithFactor:.12,reliefStrength:1,microBumpStrength:.24,detailStrength:.52,sunIntensity:2,surfaceMode:0},callisto:{defaultMeanRadiusMeters:2410300,roughness:.86,regolithFactor:.22,reliefStrength:1,microBumpStrength:.26,detailStrength:.62,sunIntensity:2.1,surfaceMode:0},mimas:{defaultMeanRadiusMeters:198200,roughness:.72,regolithFactor:.16,reliefStrength:1,microBumpStrength:.28,detailStrength:.55,sunIntensity:2,surfaceMode:0},enceladus:{defaultMeanRadiusMeters:252100,roughness:.44,regolithFactor:.04,reliefStrength:1,microBumpStrength:.22,detailStrength:.4,sunIntensity:1.9,surfaceMode:0},tethys:{defaultMeanRadiusMeters:531100,roughness:.58,regolithFactor:.1,reliefStrength:1,microBumpStrength:.24,detailStrength:.48,sunIntensity:2,surfaceMode:0},dione:{defaultMeanRadiusMeters:561400,roughness:.64,regolithFactor:.12,reliefStrength:1,microBumpStrength:.24,detailStrength:.5,sunIntensity:2,surfaceMode:0},rhea:{defaultMeanRadiusMeters:763800,roughness:.76,regolithFactor:.18,reliefStrength:1,microBumpStrength:.26,detailStrength:.56,sunIntensity:2,surfaceMode:0},iapetus:{defaultMeanRadiusMeters:734500,roughness:.84,regolithFactor:.18,reliefStrength:1,microBumpStrength:.26,detailStrength:.55,sunIntensity:2,surfaceMode:0},deimos:{defaultMeanRadiusMeters:6200,roughness:.96,regolithFactor:.34,reliefStrength:1,microBumpStrength:.32,detailStrength:.66,sunIntensity:2.1,surfaceMode:0},titan:{defaultMeanRadiusMeters:2574700,roughness:.72,regolithFactor:.08,reliefStrength:1,microBumpStrength:.2,detailStrength:.42,sunIntensity:2,surfaceMode:2},miranda:{defaultMeanRadiusMeters:235800,roughness:.74,regolithFactor:.14,reliefStrength:1.15,microBumpStrength:.28,detailStrength:.58,sunIntensity:2,surfaceMode:0},ariel:{defaultMeanRadiusMeters:578900,roughness:.68,regolithFactor:.12,reliefStrength:1.05,microBumpStrength:.25,detailStrength:.52,sunIntensity:2,surfaceMode:0},umbriel:{defaultMeanRadiusMeters:584700,roughness:.88,regolithFactor:.22,reliefStrength:1,microBumpStrength:.26,detailStrength:.56,sunIntensity:2.1,surfaceMode:0},titania:{defaultMeanRadiusMeters:788400,roughness:.78,regolithFactor:.16,reliefStrength:1,microBumpStrength:.26,detailStrength:.54,sunIntensity:2,surfaceMode:0},oberon:{defaultMeanRadiusMeters:761400,roughness:.82,regolithFactor:.18,reliefStrength:1,microBumpStrength:.26,detailStrength:.55,sunIntensity:2,surfaceMode:0},triton:{defaultMeanRadiusMeters:1353400,roughness:.54,regolithFactor:.06,reliefStrength:1,microBumpStrength:.22,detailStrength:.44,sunIntensity:2,surfaceMode:0}};function rs(e){return ns[e]}var is=48,as=68,os=85,ss=115,cs=[],ls=2,us=[];function ds(e){let t=us.indexOf(e);for(t!==-1&&us.splice(t,1),us.push(e);us.length>ls;){let e=us.shift();e&&!e.isS2Active()&&e.evictInactiveTiles()}}function fs(e){let t=us.indexOf(e);t!==-1&&us.splice(t,1)}var ps=new WeakMap,ms=new g,hs=new g,gs=new g,_s=new g,ec=new g,tc=new g,nc=new g,rc=new g,ic=new B,ac=new g,oc=new g,sc=.004654,cc=new B,lc=new g,uc=new g,dc=new g,fc=class{planetId;parentMesh;bodyRadius;group;renderer;preset;tileset=null;atmosphereLayer=null;isActive=!1;isRevealed=!1;atmosphereEnabledOverride=null;constructor(e){this.planetId=e.planetId,this.parentMesh=e.parentMesh,this.bodyRadius=e.bodyRadius,this.renderer=e.renderer,this.preset=ns[e.planetId],this.group=new b,this.group.name=`S2BodyGlobe_${e.planetId}`,this.group.visible=!1,this.group.scale.setScalar(this.bodyRadius/this.preset.defaultMeanRadiusMeters),this.parentMesh.add(this.group),cs.push(this),ps.set(this.parentMesh,this)}ensureTileset(e){if(this.tileset)return this.tileset.camera=e,this.tileset;let t=ai(this.planetId),n=new ts(this.group,e,t,this.renderer),r=this.group;for(;r.parent;)r=r.parent;let i=r.isScene?r:null;return ho(this.renderer,e,i,{prioritySurfaceMode:this.preset.surfaceMode,priorityHasAlbedo:this.planetId===`moon`,landingDelayMs:1200,includeLanding:!0}),n.shading.roughness=this.preset.roughness,n.shading.regolithFactor=this.preset.regolithFactor,n.shading.reliefStrength=this.preset.reliefStrength,n.shading.microBumpStrength=this.preset.microBumpStrength,n.shading.detailStrength=this.preset.detailStrength,n.shading.surfaceMode=this.preset.surfaceMode,n.sunIntensity=this.preset.sunIntensity,!this.atmosphereLayer&&ro(this.planetId)&&(this.atmosphereLayer=new oo(this.planetId,n.ellipsoidRadii),this.group.add(this.atmosphereLayer.group)),n.onLoaded=e=>{e.meanRadius>1e3&&this.group.scale.setScalar(this.bodyRadius/e.meanRadius),this.atmosphereLayer?.setEllipsoidRadii(e.ellipsoidRadii)},this.tileset=n,n}setProxyVisible(e){let t=this.parentMesh.material;if(Array.isArray(t))for(let n of t)n.visible=e;else t&&(t.visible=e);if(this.atmosphereLayer?.preset.hasClouds||this.planetId===`earth`){let t=this.parentMesh.getObjectByName(`EarthProxyClouds`);t&&(t.visible=e&&V.earthClouds)}}deactivate(){(this.isActive||this.isRevealed)&&(this.isActive=!1,this.isRevealed=!1,this.group.visible=!1,this.setProxyVisible(!0),this.tileset?.pauseAndTrimToRoot(),ds(this))}evictInactiveTiles(){this.isActive||this.tileset?.unloadAllTiles()}isS2Active(){return this.isActive&&this.isRevealed}getTileset(){return this.tileset}getAtmosphereLayer(){return this.atmosphereLayer}hasAtmosphere(){return ro(this.planetId)!==null}sampleSurfaceRadiusMultiplier(e){if(!this.tileset||!this.isRevealed)return null;this.group.updateWorldMatrix(!0,!1),cc.copy(this.group.matrixWorld).invert(),e.getWorldPosition(lc).applyMatrix4(cc);let t=lc.length();if(t<=.001)return null;uc.copy(lc).divideScalar(t);let n=dc.copy(uc).multiply(this.tileset.ellipsoidRadii).length(),r=this.tileset.sampleSurfaceHeightMeters(uc,t-n,t,n);return r===null?null:{surfaceMult:(n+r)/this.tileset.meanRadius,meanRadiusMeters:this.tileset.meanRadius}}update(e,t,n){if(!V.enableS2Terrain||!this.parentMesh.visible||this.parentMesh.parent&&!this.parentMesh.parent.visible){this.deactivate();return}this.parentMesh.updateWorldMatrix(!0,!1),ms.setFromMatrixPosition(this.parentMesh.matrixWorld),hs.setFromMatrixScale(this.parentMesh.matrixWorld);let r=this.bodyRadius*Math.max(hs.x,1e-12);e.getWorldPosition(gs);let i=gs.distanceTo(ms)/Math.max(r,1e-12),a=t1(),o=!!a&&a?.mesh!==this.parentMesh&&a?.mesh?.parent!==this.parentMesh.parent,s=o?12:this.planetId===`earth`?os:is,c=o?16:this.planetId===`earth`?ss:as;if(!this.isActive){if(i>s)return;this.isActive=!0,this.isRevealed=!1,fs(this)}else if(i>c){this.deactivate();return}let l=this.ensureTileset(e);if(ec.subVectors(t,ms),ec.lengthSq()>1e-12&&(ec.normalize(),l.sunDirection.copy(ec)),n){let e=n.intensity,t=e<=1.2?e*.016:.0192+(e-1.2)*.16;l.ambientIntensity=Math.min(.85,Math.max(.004,t))}l.headlampIntensity=pc,l.headlampColor.copy(mc),this.updateEclipseShadow(l,t);let u=or(this.planetId);l.cutawayEnabled=u,this.atmosphereLayer&&(this.atmosphereLayer.cutawayEnabled=u);let d=0;if(this.planetId===`earth`){let e=V.date.getUTCFullYear(),t=Date.UTC(e,0,1),n=Date.UTC(e+1,0,1);l.seasonMonth=(((V.date.getTime()-t)/Math.max(n-t,1)*12-.5)%12+12)%12;let r=Date.UTC(2e3,0,1,12,0,0);d=-((V.date.getTime()-r)/36e5)/240,l.cloudDriftCycles=(d%1+1)%1,l.useLiveClouds=V.earthLiveClouds,l.seasonsEnabled=V.earthSeasons,l.nightLightsIntensity=+!!V.earthNightLights,this.atmosphereLayer&&(this.atmosphereLayer.cloudsEnabled=V.earthClouds,this.atmosphereLayer.atmosphereEnabled=V.earthAtmosphere),l.cloudShadowStrength=this.atmosphereLayer&&V.earthClouds&&V.earthCloudShadows?this.atmosphereLayer.cloudOpacity:0}else this.atmosphereLayer&&this.atmosphereEnabledOverride!==null&&(this.atmosphereLayer.atmosphereEnabled=this.atmosphereEnabledOverride);l.update(),this.atmosphereLayer&&this.isRevealed&&(this.planetId===`earth`&&l.earthCloudMap&&this.atmosphereLayer.setCloudTexture(l.earthCloudMap,!0),this.planetId===`earth`&&this.atmosphereLayer.setLiveCloudTexture(l.earthLiveCloudMap,l.useLiveClouds),this.atmosphereLayer.setEclipseOccluder(l.eclipseOccluder,l.eclipseParams.x,l.eclipseParams.z),this.atmosphereLayer.update(e,l.sunDirection,l.sunIntensity,l.ambientIntensity,l.elapsedTime,d)),!this.isRevealed&&l.hasInitialCoverage()?(this.isRevealed=!0,this.group.visible=!0,this.setProxyVisible(!1)):this.isRevealed&&(this.group.visible=!0,this.setProxyVisible(!1))}updateEclipseShadow(e,t){if(V.eclipseShadowMode===`off`){e.eclipseOccluder.set(0,0,0,0),e.eclipseParams.z=0;return}let n=this.planetId===`earth`?`moon`:this.planetId===`moon`?`earth`:null;if(!n){e.eclipseOccluder.set(0,0,0,0);return}let r=cs.find(e=>e.planetId===n);if(!r){e.eclipseOccluder.set(0,0,0,0);return}this.group.updateWorldMatrix(!0,!1),r.parentMesh.updateWorldMatrix(!0,!1),tc.setFromMatrixPosition(r.parentMesh.matrixWorld),nc.setFromMatrixScale(r.parentMesh.matrixWorld);let i=r.bodyRadius*Math.max(nc.x,1e-12);ic.copy(this.group.matrixWorld).invert(),ac.setFromMatrixScale(this.group.matrixWorld);let a=Math.max(ac.x,1e-12);rc.copy(tc).applyMatrix4(ic);let o=i/a;oc.copy(e.sunDirection).transformDirection(ic).normalize();let s=rc.length(),c=s>.001?o/s:0,l=this.planetId===`moon`,u=Math.min(l?Math.max(sc,c*.28):Math.max(sc,c*.72),.12);e.eclipseOccluder.set(rc.x,rc.y,rc.z,o),e.eclipseSunDirLocal.copy(oc),e.eclipseParams.set(u,+!!l,+(V.eclipseShadowMode===`highlight`))}getStatus(){return{planetId:this.planetId,active:this.isActive,revealed:this.isRevealed,loaded:this.tileset?.stats.loaded??0,visible:this.tileset?.stats.visible??0,activeReq:this.tileset?.scheduler.stats.active??0,queuedReq:this.tileset?.scheduler.stats.queued??0}}getDetailedStats(e){let t=this.tileset,n=this.getStatus();if(!t)return{...n,tilesetLoaded:!1};let r={},i=0,a=0,o=0,s=0,c=99,l=-1,u=e=>{if(e.state===1?o++:e.state===3&&s++,e.sceneObject?.visible){let t=String(e.zoom);r[t]=(r[t]||0)+1,e.isVirtual?i++:a++,e.zoom<c&&(c=e.zoom),e.zoom>l&&(l=e.zoom)}for(let t of e.children)u(t)};for(let e of t.rootTiles)u(e);let d=this.isActive?this.sampleSurfaceRadiusMultiplier(e):null;this.parentMesh.updateWorldMatrix(!0,!1);let f=new g().setFromMatrixPosition(this.parentMesh.matrixWorld),p=new g().setFromMatrixScale(this.parentMesh.matrixWorld),m=new g;e.getWorldPosition(m);let h=Math.max(this.bodyRadius*p.x,1e-12),_=m.distanceTo(f)/h,v=d?.meanRadiusMeters??t.meanRadius,y=d?.surfaceMult??1,b=Math.max(0,(_-y)*v);return{...n,tilesetUrl:t.baseUrl,faceMaxZoom:[...t.faceMaxZoom],faceSubtreeLevels:[...t.faceSubtreeLevels],virtualLanding:{...t.virtualLanding},visibleByZoom:r,minVisibleZoom:c===99?null:c,maxVisibleZoom:l===-1?null:l,realVisible:a,virtualVisible:i,loading:o,failed:s,meanRadiusMeters:Math.round(v),surfaceHeightMeters:d?Math.round((d.surfaceMult-1)*v):null,altitudeMeters:Math.round(b),distInRadii:Number(_.toFixed(5))}}dispose(){this.deactivate(),this.atmosphereLayer?.dispose(),this.atmosphereLayer=null,this.tileset?.dispose(),this.tileset=null,this.group.parent&&this.group.parent.remove(this.group);let e=cs.indexOf(this);e!==-1&&cs.splice(e,1),ps.delete(this.parentMesh)}},pc=0,mc=new I(0xf4f8ff);function hc(e,t){if(pc=Number.isFinite(e)?Math.max(0,Math.min(3,e)):0,t!==void 0)try{mc.set(t)}catch{mc.set(0xf4f8ff)}else pc===0&&mc.set(0xf4f8ff)}function gc(){return{intensity:pc,color:mc}}function _c(e){return e?ps.get(e)??null:null}function el(){return cs}function tl(e,t,n){if(cs.length!==0){t.updateWorldMatrix(!0,!1),t.getWorldPosition(_s);for(let t of cs)t.update(e,_s,n)}}var nl=1/3.261563777*it,rl=it*1e6,il=Math.PI/180,al=[{id:`omega_cen`,name:`ω Centauri (NGC 5139)`,tier:`halo`,kind:`globular`,raDeg:201.697,decDeg:-47.48,distMly:.017,diameterMly:2e-4,color:0xffe4aa,summary:`Largest globular cluster in the Milky Way (~10 million stars, 17,000 ly).`},{id:`m13`,name:`M13 Hercules Cluster`,tier:`halo`,kind:`globular`,raDeg:250.423,decDeg:36.46,distMly:.025,diameterMly:15e-5,color:0xffdf9e,summary:`Iconic northern globular cluster (~300,000 stars, 25,000 ly).`},{id:`lmc`,name:`Large Magellanic Cloud`,tier:`halo`,kind:`dwarf`,raDeg:80.894,decDeg:-69.756,distMly:.163,diameterMly:.032,color:0x99ccff,textureFile:`lmc.webp`,inclinationDeg:35,paDeg:122,summary:`Largest satellite galaxy of the Milky Way (163,000 ly).`},{id:`smc`,name:`Small Magellanic Cloud`,tier:`halo`,kind:`dwarf`,raDeg:13.187,decDeg:-72.829,distMly:.203,diameterMly:.019,color:0xaad4ff,textureFile:`smc.webp`,inclinationDeg:64,paDeg:45,summary:`Dwarf irregular companion galaxy (203,000 ly).`},{id:`sgr_dsph`,name:`Sagittarius Dwarf Spheroidal`,tier:`halo`,kind:`dwarf`,raDeg:283.76,decDeg:-30.48,distMly:.065,diameterMly:.01,color:0xffc88a,summary:`Satellite galaxy actively merging with the Milky Way, forming the Sagittarius Stream.`},{id:`fornax_dsph`,name:`Fornax Dwarf Galaxy`,tier:`halo`,kind:`dwarf`,raDeg:39.997,decDeg:-34.449,distMly:.46,diameterMly:.008,color:0xffd5a5,summary:`Milky Way dwarf spheroidal galaxy hosting 6 globular clusters (460,000 ly).`},{id:`m31`,name:`Andromeda Galaxy (M31)`,tier:`local`,kind:`spiral`,raDeg:10.685,decDeg:41.269,distMly:2.537,diameterMly:.22,color:0xffe4b8,textureFile:`m31.webp`,inclinationDeg:77,paDeg:38,hasDustLane:!0,summary:`Nearest major spiral galaxy (~1 trillion stars, 2.54 Mly), accompanied by satellite galaxies M32 and M110.`},{id:`m33`,name:`Triangulum Galaxy (M33)`,tier:`local`,kind:`spiral`,raDeg:23.462,decDeg:30.66,distMly:2.73,diameterMly:.06,color:0x9ed4ff,textureFile:`m33.webp`,inclinationDeg:56,paDeg:23,summary:`Third-largest member of the Local Group (2.73 Mly).`},{id:`m81`,name:`Bode's Galaxy (M81)`,tier:`local`,kind:`spiral`,raDeg:148.888,decDeg:69.065,distMly:11.8,diameterMly:.095,color:0xffdfa8,textureFile:`m81.webp`,inclinationDeg:58,paDeg:157,hasDustLane:!0,summary:`Grand-design spiral galaxy in the M81 Group (11.8 Mly).`},{id:`m82`,name:`Cigar Galaxy (M82)`,tier:`local`,kind:`spiral`,raDeg:148.968,decDeg:69.68,distMly:11.9,diameterMly:.04,color:0xff8c6e,textureFile:`m82.webp`,inclinationDeg:80,paDeg:65,edgeOnPhoto:!0,hasDustLane:!0,starburstOutflow:!0,summary:`Starburst galaxy interacting strongly with M81, driving colossal crimson H-alpha superwinds (11.9 Mly).`},{id:`cen_a`,name:`Centaurus A (NGC 5128)`,tier:`local`,kind:`elliptical`,raDeg:201.365,decDeg:-43.019,distMly:12.4,diameterMly:.065,color:0xffbe88,textureFile:`cen_a.webp`,inclinationDeg:75,paDeg:120,edgeOnPhoto:!0,hasDustLane:!0,jetColor:9226495,bipolarJet:!0,summary:`Nearest active radio galaxy with dark central dust lane and relativistic supermassive black hole jets (12.4 Mly).`},{id:`ngc253`,name:`Sculptor Galaxy (NGC 253)`,tier:`local`,kind:`spiral`,raDeg:11.888,decDeg:-25.288,distMly:11.4,diameterMly:.09,color:0xffd9a0,textureFile:`ngc253.webp`,inclinationDeg:78,paDeg:52,edgeOnPhoto:!0,hasDustLane:!0,summary:`Bright starburst spiral anchoring the Sculptor Filament (11.4 Mly).`},{id:`m101`,name:`Pinwheel Galaxy (M101)`,tier:`local`,kind:`spiral`,raDeg:210.802,decDeg:54.349,distMly:21,diameterMly:.17,color:0xb0d8ff,textureFile:`m101.webp`,inclinationDeg:18,paDeg:39,summary:`Giant face-on grand-design spiral galaxy in Ursa Major (21 Mly).`},{id:`m51`,name:`Whirlpool Galaxy (M51)`,tier:`local`,kind:`spiral`,raDeg:202.47,decDeg:47.195,distMly:27.9,diameterMly:.077,color:0xbadbff,textureFile:`m51.webp`,inclinationDeg:20,paDeg:170,summary:`Classic interacting grand-design spiral galaxy bridged to companion NGC 5195 (28 Mly).`},{id:`m104`,name:`Sombrero Galaxy (M104)`,tier:`local`,kind:`spiral`,raDeg:189.998,decDeg:-11.623,distMly:31.1,diameterMly:.05,color:0xffe2b5,textureFile:`m104.webp`,inclinationDeg:84,paDeg:90,edgeOnPhoto:!0,hasDustLane:!0,summary:`Edge-on luminous bulge spiral ringed by a razor-sharp dark equatorial dust lane (31 Mly).`},{id:`m87`,name:`Virgo A (M87)`,tier:`local`,kind:`elliptical`,raDeg:187.706,decDeg:12.391,distMly:53.5,diameterMly:.24,color:0xffcf88,textureFile:`m87.webp`,inclinationDeg:45,paDeg:110,edgeOnPhoto:!0,jetColor:7261183,bipolarJet:!1,summary:`Supergiant elliptical at the heart of the Virgo Cluster hosting the 6.5B M☉ M87* black hole and relativistic jet (53.5 Mly).`},{id:`virgo_cluster`,name:`Virgo Cluster`,tier:`supercluster`,kind:`cluster`,raDeg:186.63,decDeg:12.72,distMly:53.8,diameterMly:15,color:0xffd584,summary:`Core galaxy cluster of the Local Supercluster (~1,500 galaxies, 54 Mly).`},{id:`fornax_cluster`,name:`Fornax Cluster`,tier:`supercluster`,kind:`cluster`,raDeg:54.62,decDeg:-35.45,distMly:62,diameterMly:10,color:0xffc87a,summary:`Second-richest galaxy cluster within 100 Mly (62 Mly).`},{id:`hydra_centaurus`,name:`Hydra-Centaurus Supercluster`,tier:`supercluster`,kind:`supercluster`,raDeg:192,decDeg:-41,distMly:155,diameterMly:45,color:0xffa870,summary:`Massive supercluster wing of Laniakea toward the Great Attractor (155 Mly).`},{id:`great_attractor`,name:`Great Attractor / Norma Cluster`,tier:`supercluster`,kind:`supercluster`,raDeg:243.8,decDeg:-60.9,distMly:220,diameterMly:50,color:0xff7e60,summary:`Gravitational focal basin of the Laniakea Supercluster (220 Mly).`},{id:`perseus_pisces`,name:`Perseus-Pisces Supercluster`,tier:`supercluster`,kind:`supercluster`,raDeg:49.9,decDeg:41.5,distMly:240,diameterMly:80,color:9226495,summary:`300-Mly-long galactic wall opposite the Great Attractor (240 Mly).`},{id:`coma_cluster`,name:`Coma Cluster (Abell 1656)`,tier:`supercluster`,kind:`cluster`,raDeg:194.95,decDeg:27.98,distMly:321,diameterMly:25,color:0xffdc96,summary:`Dense rich cluster of >1,000 galaxies in the Great Wall (321 Mly).`},{id:`shapley`,name:`Shapley Supercluster`,tier:`supercluster`,kind:`supercluster`,raDeg:202,decDeg:-31.5,distMly:650,diameterMly:110,color:0xff92c2,summary:`Largest concentration of galaxies in our nearby cosmic neighborhood (650 Mly).`},{id:`laniakea`,name:`Laniakea Supercluster`,tier:`supercluster`,kind:`supercluster`,raDeg:196,decDeg:-43,distMly:250,diameterMly:260,color:0xffc478,summary:`Our home supercluster basin ("Immeasurable Heaven") spanning 520 million light-years and 100,000 galaxies flowing toward the Great Attractor.`},{id:`qso_3c273`,name:`3C 273 (Nearest Bright Quasar)`,tier:`supercluster`,kind:`quasar`,raDeg:187.2779,decDeg:2.0524,distMly:2440,diameterMly:12,color:8316671,jetColor:5425407,bipolarJet:!1,summary:`First quasar ever identified (1963) and brightest in Earth’s sky—powered by an 886-million-M☉ black hole shining 4 trillion times brighter than the Sun (2.44 Gly).`},{id:`ton_618`,name:`TON 618 (Hyperluminous Quasar)`,tier:`supercluster`,kind:`quasar`,raDeg:187.104,decDeg:26.584,distMly:10400,diameterMly:38,color:0xffd27a,jetColor:8839423,bipolarJet:!0,summary:`One of the most massive black holes ever discovered (~40–66 billion M☉), outshining the Milky Way 140 trillion times over (10.4 Gly).`}];function ol(e,t,n){let r=n/3.261563777,i=e*il,a=t*il,o=Math.cos(a);return[r*o*Math.cos(i),r*Math.sin(a),-r*o*Math.sin(i)]}function sl(){if(typeof document>`u`)return null;let e=document.createElement(`canvas`);e.width=64,e.height=64;let t=e.getContext(`2d`);if(!t)return null;let n=t.createRadialGradient(32,32,0,32,32,32);n.addColorStop(0,`rgba(255,255,255,1.0)`),n.addColorStop(.18,`rgba(255,255,255,0.88)`),n.addColorStop(.48,`rgba(210,235,255,0.24)`),n.addColorStop(1,`rgba(0,0,0,0.0)`),t.fillStyle=n,t.fillRect(0,0,64,64);let r=new ee(e);return r.needsUpdate=!0,r}function cl(e,t,n=1){return new N({uniforms:{uMap:{value:null},uHasMap:{value:0},uColor:{value:new I(e)},uSpiral:{value:+!!t},uOpacity:{value:n}},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,side:2})}function ll(e,t,n){return new N({uniforms:{uColor:{value:new I(e)},uElliptical:{value:+!!t},uDustLane:{value:+!!n}},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,side:1})}function ul(e,t,n){let r=t>>>0,i=()=>(r=r*1664525+0x3c6ef35f>>>0)/4294967296,a=e.id===`m31`?750:e.tier===`local`?420:220,o=new Float32Array(a*3),s=new Float32Array(a*3),c=new I(e.color),l=new I(0x98ceff),d=new I(0xffe4b0),f=new I(0xff7ca8),p=new I;for(let t=0;t<a;t++){let n=0,r=0,u=0;if(e.kind===`spiral`){if(t<a*.22){let e=i()*2-1,t=i()*Math.PI*2,a=.06+i()**1.6*.42,o=Math.sqrt(Math.max(0,1-e*e));n=a*o*Math.cos(t),r=a*e*.55,u=a*o*Math.sin(t),p.copy(d)}else{let e=t%2,a=.08+i()**.85*.42,o=e*Math.PI+a*7.8+(i()-.5)*(.45+a*.9),s=(i()-.5)*.055*(1.2-a);n=Math.cos(o)*a,r=s,u=Math.sin(o)*a;let d=i();p.copy(d<.12?f:d<.58?l:c)}}else{let e=i()*2-1,t=i()*Math.PI*2,a=i()**1.55*.45,o=Math.sqrt(Math.max(0,1-e*e));n=a*o*Math.cos(t),r=a*e*.72,u=a*o*Math.sin(t),p.copy(d).lerp(c,i())}o[t*3]=n,o[t*3+1]=r,o[t*3+2]=u;let m=.35+.65*i()**1.3;s[t*3]=p.r*m,s[t*3+1]=p.g*m,s[t*3+2]=p.b*m}let m=new me;m.setAttribute(`position`,new R(o,3)),m.setAttribute(`color`,new R(s,3));let h=new u({size:2.6,sizeAttenuation:!1,vertexColors:!0,map:n??void 0,transparent:!0,opacity:.78,depthWrite:!1,blending:2}),g=new ae(m,h);return g.frustumCulled=!1,g}function dl(e,t){let n=new b,r=t=>{let n=new E(.048,.72,16,1,!0);n.translate(0,.36,0),t<0&&n.rotateX(Math.PI);let r=new N({uniforms:{uColor:{value:new I(e)}},vertexShader:`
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
      `,transparent:!0,depthWrite:!1,blending:2,side:2}),i=new A(n,r);return i.frustumCulled=!1,i};return n.add(r(1)),t&&n.add(r(-1)),n}var fl=`whiterabbit:deepspace-focus`,pl=null;function ml(){return pl}function hl(e){pl=e,typeof window<`u`&&window.dispatchEvent(new CustomEvent(fl,{detail:{target:e}}))}function gl(){pl&&hl(null)}var _l=null,eu=null;function tu(){_l!==null&&(cancelAnimationFrame(_l),_l=null),eu&&=(eu(),null)}function nu(e,t,n,r=1350){tu(),e.resetMomentum?.(),e.syncGalacticPivot?.(new g(0,0,0));let i=e.getVirtualPosition?.()?.clone()??n.clone(),a=e.getVirtualTarget?.()?.clone()??new g(0,0,0);if(typeof window>`u`||typeof requestAnimationFrame!=`function`||r<=0){e.setVirtualTarget?.(t),e.setVirtualPosition?.(n);return}let o=i.distanceTo(n),s=new g().subVectors(n,t),c=Math.max(s.length(),.001);if(o<c*.05){e.setVirtualTarget?.(t),e.setVirtualPosition?.(n);return}let l=o>c*3.5,u=s.clone().normalize(),d=Math.min(Math.max(o*.25,c*3.5),c*45),f=t.clone().addScaledVector(u,d),p=new g,m=new g,h=performance.now(),_=e=>{e.target?.tagName===`CANVAS`&&tu()};window.addEventListener(`pointerdown`,_,{passive:!0}),window.addEventListener(`wheel`,_,{passive:!0}),window.addEventListener(`touchstart`,_,{passive:!0}),eu=()=>{window.removeEventListener(`pointerdown`,_),window.removeEventListener(`wheel`,_),window.removeEventListener(`touchstart`,_)};let v=()=>{let o=Math.min(1,(performance.now()-h)/r);if(l){if(o<.46){let e=o/.46,n=e*e*(3-2*e);p.lerpVectors(i,f,n),m.lerpVectors(a,t,Math.min(1,n*1.35))}else{let e=1-(1-(o-.46)/.54)**3,n=d*(c/d)**e;p.copy(t).addScaledVector(u,n),m.copy(t)}}else{let e=o<.5?4*o*o*o:1-(-2*o+2)**3/2;p.lerpVectors(i,n,e),m.lerpVectors(a,t,e)}e.setVirtualTarget?.(m),e.setVirtualPosition?.(p),o>=1?tu():_l=requestAnimationFrame(v)};_l=requestAnimationFrame(v)}var ru=null;function iu(e,t){return ru?.flyToLandmark(e,t)??!1}function au(e,t,n,r=28){return ru?.pickLandmarkAtScreen(e,t,n,r)??null}function ou(e){switch(e){case`spiral`:return`Spiral Galaxy`;case`elliptical`:return`Elliptical Galaxy`;case`dwarf`:return`Dwarf Galaxy`;case`globular`:return`Globular Cluster`;case`cluster`:return`Galaxy Cluster`;case`supercluster`:return`Supercluster`;case`quasar`:return`Quasar (AGN)`}}var su=class{group;labelOverlay;labelPool=[];landmarkRecords=[];cosmicWebPoints=null;cosmicWebLines=null;cmbHorizonMesh=null;cmbHorizonMat=null;galaxyDiscs;texLoader=new d;sparkTex;texturesRequested=!1;tmpProj=new g;tmpWorld=new g;constructor(e){ru=this,typeof window<`u`&&window.addEventListener(tg,()=>{t1()&&(tu(),gl())}),this.group=new b,this.group.name=`ExtragalacticUniverseGroup`,this.group.visible=!1,e.add(this.group),this.galaxyDiscs=new b,this.group.add(this.galaxyDiscs),this.sparkTex=sl(),this.labelOverlay=document.createElement(`div`),this.labelOverlay.className=`nomenclature-overlay extragalactic-overlay`,document.body.appendChild(this.labelOverlay);for(let e=0;e<al.length+1;e++){let e=document.createElement(`div`);e.className=`nomenclature-label extragalactic-label`,e.style.display=`none`,this.labelOverlay.appendChild(e),this.labelPool.push(e)}this.buildUniverseGeometry()}ensureTexturesLoaded(){if(!this.texturesRequested){this.texturesRequested=!0;for(let e of this.landmarkRecords){if(!e.lm.textureFile||e.textureLoaded)continue;e.textureLoaded=!0;let t=`/assets/dso/${e.lm.textureFile}`;this.texLoader.load(t,t=>{t.colorSpace=he,t.anisotropy=4;for(let n of e.photoMaterials)n.uniforms.uMap.value=t,n.uniforms.uHasMap.value=1})}}}buildUniverseGeometry(){let e=new p(1,1),t=new D(.96,.96,.96);for(let n=0;n<al.length;n++){let r=al[n],i=ol(r.raDeg,r.decDeg,r.distMly),a=new b;a.position.set(i[0],i[1],i[2]);let o=Math.max(.015,r.diameterMly/3.261563777*(r.tier===`supercluster`?1.4:2.35));a.scale.setScalar(o);let s=(r.inclinationDeg??n*53%80)*Math.PI/180,c=(r.paDeg??n*71%180)*Math.PI/180;a.rotation.set(s,c,0);let l=[];if(r.textureFile){if(r.edgeOnPhoto)for(let t=0;t<3;t++){let n=cl(r.color,r.kind===`spiral`,t===0?1:.72),i=new A(e,n);i.rotation.y=t*Math.PI/3,i.frustumCulled=!1,a.add(i),l.push(n)}else{let t=cl(r.color,r.kind===`spiral`,1.05),n=new A(e,t);n.rotation.x=-Math.PI/2,n.frustumCulled=!1,a.add(n),l.push(t)}let i=ll(r.color,r.kind===`elliptical`||r.kind===`dwarf`,!!r.hasDustLane),o=new A(t,i);if(o.scale.setScalar(r.kind===`elliptical`?.92:.76),o.frustumCulled=!1,a.add(o),a.add(ul(r,9001+n*7919,this.sparkTex)),r.id===`m31`){let e=(e,n,r)=>{let i=ll(r,!0,!1),o=new A(t,i);o.position.set(e[0],e[1],e[2]),o.scale.setScalar(n),o.frustumCulled=!1,a.add(o)};e([.24,.14,.18],.16,0xfff0cc),e([-.34,-.18,-.26],.24,0xffe4be)}if(r.jetColor){let e=dl(r.jetColor,!!r.bipolarJet);a.add(e)}if(r.id===`m87`){let e=new T(.032,.058,48),t=new P({color:0xffa638,transparent:!0,opacity:.92,side:2,depthWrite:!1,blending:2}),n=new A(e,t);n.position.z=.01,a.add(n)}if(r.starburstOutflow){let e=dl(0xff4e6a,!0);e.scale.set(2.4,.85,2.4),a.add(e)}}else{let t=cl(r.color,r.kind===`spiral`,r.kind===`quasar`?1:.92),i=new A(e,t);if(i.frustumCulled=!1,a.add(i),r.tier===`supercluster`){let i=new A(e,t);i.rotation.y=Math.PI/2,i.frustumCulled=!1,a.add(i),a.add(ul(r,19001+n*6133,this.sparkTex))}else(r.kind===`dwarf`||r.kind===`globular`)&&a.add(ul(r,17001+n*5231,this.sparkTex));if(r.kind===`quasar`){let e=dl(r.jetColor??7395583,!!r.bipolarJet);e.scale.setScalar(1.35),a.add(e);let t=new A(new T(.08,.22,48),new P({color:r.color,transparent:!0,opacity:.85,side:2,depthWrite:!1,blending:2}));t.rotation.x=Math.PI*.38,a.add(t)}}this.galaxyDiscs.add(a),this.landmarkRecords.push({lm:r,mpc:i,assembly:a,photoMaterials:l,textureLoaded:!1})}let n=this.landmarkRecords.filter(e=>e.lm.tier!==`halo`&&e.lm.kind!==`quasar`),r=8500,i=new Float32Array(r*3),a=new Float32Array(r*3),o=421973,s=()=>(o=o*1664525+0x3c6ef35f>>>0)/4294967296,d=()=>(s()+s()+s()-1.5)*.85,f=n.map(e=>({pos:e.mpc,color:new I(e.lm.color)})),m=[0xffc888,9226495,0xff9ec8,0x98f0e8,0xffdc96];for(let e=0;e<36;e++){let t=80+s()**.72*340,n=Math.acos(2*s()-1),r=s()*Math.PI*2;f.push({pos:[t*Math.sin(n)*Math.cos(r),t*Math.cos(n),t*Math.sin(n)*Math.sin(r)],color:new I(m[e%m.length])})}let h=[],g=[],_=[];for(let e=0;e<f.length;e++){let t=[];for(let n=e+1;n<f.length;n++){let r=f[e].pos[0]-f[n].pos[0],i=f[e].pos[1]-f[n].pos[1],a=f[e].pos[2]-f[n].pos[2];t.push({j:n,d2:r*r+i*i+a*a})}t.sort((e,t)=>e.d2-t.d2);let n=Math.min(3,t.length);for(let r=0;r<n;r++){let n=t[r].j;h.push([e,n]),g.push(...f[e].pos,...f[n].pos),_.push(f[e].color.r*.42,f[e].color.g*.42,f[e].color.b*.42,f[n].color.r*.42,f[n].color.g*.42,f[n].color.b*.42)}}for(let e=0;e<r;e++){let[t,r]=h[e%h.length],o=f[t],c=f[r],l=s(),u=.45+.55*Math.sin(l*Math.PI),p=(t<n.length?5.2:9.5)*u;i[e*3]=o.pos[0]*(1-l)+c.pos[0]*l+d()*p,i[e*3+1]=o.pos[1]*(1-l)+c.pos[1]*l+d()*p,i[e*3+2]=o.pos[2]*(1-l)+c.pos[2]*l+d()*p;let m=o.color.clone().lerp(c.color,l),g=.28+.62*s();a[e*3]=m.r*g,a[e*3+1]=m.g*g,a[e*3+2]=m.b*g}let v=new me;v.setAttribute(`position`,new R(i,3)),v.setAttribute(`color`,new R(a,3));let y=new u({size:2.1,sizeAttenuation:!1,vertexColors:!0,transparent:!0,opacity:.65,depthWrite:!1,blending:2});this.cosmicWebPoints=new ae(v,y),this.cosmicWebPoints.frustumCulled=!1,this.group.add(this.cosmicWebPoints);let x=new me;x.setAttribute(`position`,new l(g,3)),x.setAttribute(`color`,new l(_,3)),this.cosmicWebLines=new c(x,new w({vertexColors:!0,transparent:!0,opacity:.16,depthWrite:!1,blending:2})),this.cosmicWebLines.frustumCulled=!1,this.group.add(this.cosmicWebLines);let S=new F(14200,64,48);this.cmbHorizonMat=new N({uniforms:{uOpacity:{value:0}},vertexShader:`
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
      `,transparent:!0,depthWrite:!1,side:1,blending:2}),this.cmbHorizonMesh=new A(S,this.cmbHorizonMat),this.cmbHorizonMesh.name=`PlanckCmbHorizon`,this.cmbHorizonMesh.frustumCulled=!1,this.group.add(this.cmbHorizonMesh)}flyToLandmark(e,t){let n=this.landmarkRecords.find(t=>t.lm.id===e);if(!n)return!1;V.showExtragalactic||=!0,this.ensureTexturesLoaded(),e1()&&u_(t,!0);let{lm:r,mpc:i,assembly:a}=n,o=new g(i[0]*rl,i[1]*rl,i[2]*rl),s=(r.edgeOnPhoto?new g(.28,.26,.92).normalize():new g(.35,.78,.52).normalize()).clone().applyEuler(a.rotation).normalize();if(V.referencePlane===`Ecliptic`){let e=new y(O.degToRad(-23.44),0,0);o.applyEuler(e),s.applyEuler(e).normalize()}let c=Math.max(.04,r.diameterMly*(r.tier===`supercluster`?1.85:2.15))*1e6*nl,l=o.clone().addScaledVector(s,c),u=Math.max(.015,r.diameterMly/3.261563777*(r.tier===`supercluster`?1.4:2.35)),d=o.clone();return hl({id:`extragal:${r.id}`,name:r.name,kind:ou(r.kind),distMly:r.distMly,diameterMly:r.diameterMly,summary:r.summary,getWorldPosition:e=>this.group.visible?(a.getWorldPosition(e),!0):!1,getWorldRadius:()=>u*1e3*.42,getDistanceScene:e=>e.distanceTo(d),refocus:()=>{this.flyToLandmark(r.id,t)}}),nu(t,o,l,1350),$(`🌌 ${r.name} · ${ou(r.kind)} · ${r.distMly<1?`${Math.round(r.distMly*1e3)}k ly`:`${r.distMly.toFixed(1)} Mly`}`),!0}pickLandmarkAtScreen(e,t,n,r=28){if(!this.group.visible||!V.showExtragalactic)return null;let i=window.innerWidth,a=window.innerHeight,o=null,s=r;for(let r=0;r<this.landmarkRecords.length;r++){let c=this.landmarkRecords[r];if(c.assembly.getWorldPosition(this.tmpWorld),this.tmpProj.copy(this.tmpWorld).project(n),this.tmpProj.z<-1||this.tmpProj.z>1)continue;let l=(this.tmpProj.x*.5+.5)*i,u=(-this.tmpProj.y*.5+.5)*a,d=Math.hypot(e-l,t-u);d<s&&(s=d,o=c.lm)}return o}hideLabels(){for(let e=0;e<this.labelPool.length;e++)this.labelPool[e].style.display!==`none`&&(this.labelPool[e].style.display=`none`)}update(e,t,n){if(!V.showExtragalactic){this.group.visible=!1,this.hideLabels();return}let r=t.length()/nl;if(r<8e3){this.group.visible=!1,this.hideLabels();return}this.group.visible=!0,this.ensureTexturesLoaded();let i=V.showCosmicWeb;if(this.cosmicWebPoints&&(this.cosmicWebPoints.visible=i),this.cosmicWebLines&&(this.cosmicWebLines.visible=i&&r>15e6),this.cmbHorizonMesh&&this.cmbHorizonMat){let e=r/1e6,t=V.showCmbHorizon?Math.max(0,Math.min(.42,(e-180)/800*.42)):0;this.cmbHorizonMesh.visible=t>.005,this.cmbHorizonMat.uniforms.uOpacity.value=t}let a=t.x/rl,o=t.y/rl,s=t.z/rl;this.group.rotation.copy(n),this.group.scale.setScalar(1e3);let c=new v().setFromEuler(n).invert(),l=new g(a,o,s).applyQuaternion(c);if(this.group.position.copy(l).applyEuler(n).multiplyScalar(-1e3),this.group.updateMatrixWorld(!0),!V.showExtragalacticLabels||document.body.classList.contains(`cinema-mode`)){this.hideLabels();return}let u=window.innerWidth,d=window.innerHeight,f=0,p=[];r>12e4&&p.push({label:`Milky Way`,sub:`Home Galaxy`,mpc:[0,0,0],tier:`local`});for(let{lm:e,mpc:t}of this.landmarkRecords){if(e.tier===`halo`&&(r<12e3||r>35e5)||e.tier===`local`&&r<18e4||e.tier===`supercluster`&&r<6e6)continue;let n=e.distMly<1?`${Math.round(e.distMly*1e3)}k ly`:`${e.distMly.toFixed(1)} Mly`;p.push({label:e.name,sub:n,mpc:t,tier:e.tier})}let m=[];for(let t of p){if(f>=this.labelPool.length)break;if(this.tmpWorld.set(t.mpc[0],t.mpc[1],t.mpc[2]).applyMatrix4(this.group.matrixWorld),this.tmpProj.copy(this.tmpWorld).project(e),this.tmpProj.z<-1||this.tmpProj.z>1)continue;let n=(this.tmpProj.x*.5+.5)*u,r=(-this.tmpProj.y*.5+.5)*d;if(n<50||n>u-50||r<50||r>d-80)continue;let i=!1;for(let e of m)if((n-e.x)**2+(r-e.y)**2<6084){i=!0;break}if(i)continue;m.push({x:n,y:r});let a=this.labelPool[f];a.style.display=`flex`,a.style.opacity=`0.9`,a.style.transform=`translate3d(${n.toFixed(1)}px, ${r.toFixed(1)}px, 0)`,a.dataset.key!==t.label&&(a.dataset.key=t.label,a.innerHTML=`<span class="nomenclature-dot" style="background:#ffb878;box-shadow:0 0 6px #ff9248;"></span><span class="nomenclature-text">${t.label}<span class="nomenclature-type"> · ${t.sub}</span></span>`),f++}for(let e=f;e<this.labelPool.length;e++)this.labelPool[e].style.display!==`none`&&(this.labelPool[e].style.display=`none`)}};function cu(t){let n=new e({color:t.color,linewidth:t.linewidth||1.5,dashed:!1,transparent:!0,depthWrite:!1,depthTest:!0,worldUnits:!1,resolution:t.resolution||new L(window.innerWidth,window.innerHeight)});return n.transparent=!0,n.depthWrite=!1,n.depthTest=!0,n.uniforms.uViewRotationMatrix={value:new B},n.uniforms.uNearClip={value:-25e-8},n.uniforms.uProbeSegmentIndex={value:1e9},n.uniforms.uProbeScreenPx={value:new L(0,0)},n.uniforms.uDpr={value:Math.min(window.devicePixelRatio||1,2)},n.onBeforeCompile=e=>{e.uniforms.uViewRotationMatrix=n.uniforms.uViewRotationMatrix,e.uniforms.uNearClip=n.uniforms.uNearClip,e.uniforms.uProbeSegmentIndex=n.uniforms.uProbeSegmentIndex,e.uniforms.uProbeScreenPx=n.uniforms.uProbeScreenPx,e.uniforms.uDpr=n.uniforms.uDpr,e.vertexShader=`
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
      gl_FragColor = vec4( diffuseColor.rgb, alpha );`)},n}var K=(e,t,n)=>({x:e,y:t,z:n}),lu=(e,t)=>({x:e.x+t.x,y:e.y+t.y,z:e.z+t.z}),uu=(e,t)=>({x:e.x-t.x,y:e.y-t.y,z:e.z-t.z}),q=(e,t)=>({x:e.x*t,y:e.y*t,z:e.z*t}),du=(e,t)=>e.x*t.x+e.y*t.y+e.z*t.z,fu=e=>e.x*e.x+e.y*e.y+e.z*e.z,pu=e=>Math.sqrt(fu(e)),mu=(e,t)=>{let n=du(e,t),r=Math.sqrt(fu(e)*fu(t));return r===0?0:Math.acos(Math.max(-1,Math.min(1,n/r)))},hu=e=>({...e}),gu=e=>{let t=pu(e);return t===0?{x:0,y:0,z:0}:{x:e.x/t,y:e.y/t,z:e.z/t}},_u=(e,t)=>{let n=e.x-t.x,r=e.y-t.y,i=e.z-t.z;return n*n+r*r+i*i},ed={},td={},nd=new Set([`cassini`,`galileo`,`juno`,`newHorizons`,`parkerSolarProbe`,`pioneer10`,`pioneer11`,`rosetta`,`ulysses`,`voyager1`,`voyager2`]),rd={async load(e){if(!nd.has(e))return null;if(ed[e])return ed[e];if(td[e])return td[e];let t=(async()=>{try{let t=await fetch(`data/missions/binary/${e}.bin`);if(!t.ok)return console.warn(`Failed to load trajectory for ${e}: ${t.statusText}`),null;if((t.headers.get(`content-type`)||``).includes(`text/html`))return null;let n=await t.arrayBuffer();if(n.byteLength===0||n.byteLength%8!=0)return null;let r=new Float64Array(n);return ed[e]=r,r}catch(t){return console.error(`Error loading trajectory for ${e}:`,t),null}finally{delete td[e]}})();return td[e]=t,t},getStateAtTime(e,t){let n=ed[e];if(!n)return null;let r=4;n.length>0&&n.length%7==0&&(r=7);let i=n.length/r;if(i===0)return null;let a=n.length>0&&n[0]<1e9,o=a?t/864e5+2440587.5:t,s=n[0],c=n[(i-1)*r];if(o<s||o>c)return null;let l=0,u=i-1,d=-1;for(;l<=u;){let e=Math.floor((l+u)/2),t=n[e*r];if(t===o){d=e;break}t<o?(d=e,l=e+1):u=e-1}if(d===-1||d>=i-1)return null;let f=n[d*r],p=d*r,m=n[(d+1)*r],h=(d+1)*r,g=m-f;if(g<=0)return{pos:K(n[p+1],n[p+2],n[p+3]),v:K(0,0,0)};let _=(o-f)/g,v=n[p+1],y=n[p+2],b=n[p+3],x=n[h+1],S=n[h+2],C=n[h+3];if(r===7){let e;e=a?g:g/864e5;let t=n[p+4],r=n[p+5],i=n[p+6],o=n[h+4],s=n[h+5],c=n[h+6],l=_,u=l*l,d=l*l*l,f=2*d-3*u+1,m=d-2*u+l,w=-2*d+3*u,T=d-u,E=f*v+m*t*e+w*x+T*o*e,D=f*y+m*r*e+w*S+T*s*e,O=f*b+m*i*e+w*C+T*c*e,ee=6*u-6*l,k=3*u-4*l+1,A=-6*u+6*l,j=3*u-2*l,M=ee*v+k*t*e+A*x+j*o*e,N=ee*y+k*r*e+A*S+j*s*e,P=ee*b+k*i*e+A*C+j*c*e,F=M/e,te=N/e,I=P/e;return{pos:K(E,D,O),v:K(F,te,I)}}return console.warn(`TrajectoryLoader: Mission ${e} lacks state vectors (Stride ${r}). Interpolation skipped.`),null},getGeometryData(e){let t=ed[e];if(!t)return null;let n=[],r=4;t.length>0&&t.length%7==0&&(r=7);let i=t.length/r;for(let e=0;e<i;e++)n.push(t[e*r+1],t[e*r+2],t[e*r+3]);return n},getDetailedRange(e){let t=ed[e];if(!t||t.length<4)return null;let n=4;t.length>0&&t.length%7==0&&(n=7);let r=t.length/n,i=t[0],a=t[(r-1)*n],o=i<1e9;return{start:o?(i-2440587.5)*864e5:i,end:o?(a-2440587.5)*864e5:a}}};function id(e,t){let n=e;for(let r=0;r<10;r++){let r=(n-t*Math.sin(n)-e)/(1-t*Math.cos(n));if(n-=r,Math.abs(r)<1e-6)break}return n}function ad(e,t){let n=new Date(`2000-01-01T12:00:00Z`).getTime();e.epoch&&(n=typeof e.epoch==`number`?(e.epoch-2440587.5)*864e5:new Date(e.epoch).getTime());let r=(t.getTime()-n)/864e5,i=.9856076686/e.a**1.5,a=e.M+i*r;(a%=360)<0&&(a+=360);let o=Math.PI/180,s=e.a,c=e.e,l=e.i*o,u=e.Omega*o,d=e.w*o,f=id(a*o,c),p=s*(Math.cos(f)-c),m=s*Math.sqrt(1-c*c)*Math.sin(f),h=Math.cos(u),g=Math.sin(u),_=Math.cos(d),v=Math.sin(d),y=Math.cos(l),b=Math.sin(l),x=p*(h*_-g*v*y)-m*(h*v+g*_*y),S=p*(g*_+h*v*y)+m*(h*_*y-g*v),C=v*b*p+_*b*m,w=Math.PI/180*23.4392911,T=Math.cos(w),E=Math.sin(w);return{x,y:S*T-C*E,z:S*E+C*T}}function od(e){return e.dist&&!e.body&&!e.customBody&&!e.pos?`exit`:!e.body&&!e.customBody&&!e.pos&&!e.dist?`interpolate`:`fixed`}function sd(e,t=100){if(!e||e.length<2)return e||[];let n=e.map(e=>new g(e.pos.x,e.pos.y,e.pos.z)),r=new M(n,!1,`centripetal`),i=[],a=e.length;for(let n=0;n<=t;n++){let o=n/t,s=r.getPoint(o),c=o*(a-1),l=Math.floor(c);if(l<0){i.push({pos:s,date:e[0].date});continue}let u=Math.min(l+1,a-1),d=Math.max(0,c-l),f=e[l].date+(e[u].date-e[l].date)*d;i.push({pos:s,date:f})}return i}function cd(e,t,n=null){let r=new Date(t);if(n){let e=ad(n,r);return new g(e.x,e.z,-e.y)}if(!e)return new g(0,0,0);if(!et||!rt)return console.error(`[Trajectory Error] Astronomy Engine not loaded correctly!`,et),new g(0,0,0);let i=rt[e];if(!i)return new g(0,0,0);let a=nt(i,r);return a?new g(a.x,a.z,-a.y):(console.warn(`Failed to calculate vector for ${e} at ${r}`),new g(0,0,0))}function ld(e,t){let n=e*15*(Math.PI/180),r=Math.PI/180*t,i=Math.cos(r)*Math.cos(n),a=Math.cos(r)*Math.sin(n);return new g(i,Math.sin(r),-a)}function ud(e){let t=new g(0,0,0);if(e.body)t=cd(e.body,e.date);else if(e.customBody&&at[e.customBody])t=cd(null,e.date,at[e.customBody]);else if(e.pos)t=e.pos.clone();else if(e.dist)return new g(0,0,0);if(e.offset){let n=1;(e.body||e.customBody)&&(n=Math.max(1,V.planetScale*500));let r=new g(e.offset.x||0,e.offset.y||0,e.offset.z||0);t.add(r.multiplyScalar(n))}else if(e.lat!==void 0&&e.lon!==void 0&&e.body){let n=Math.max(1,V.planetScale*500),r=new Date(e.date),i=(tt(r)+e.lon/15+24)%24,a=e.lat,o=i*15*Math.PI/180,s=a*Math.PI/180,c=Math.cos(s)*Math.cos(o),l=Math.cos(s)*Math.sin(o),u=new g(c,Math.sin(s),-l).multiplyScalar(45e-6*n);t.add(u)}return t}function dd(e,t){let n=[];for(let r=0;r<e.length;r++){let i=e[r];if(t[r].body&&r>0&&r<e.length-1){let t=e[r-1],a=e[r+1],o=uu(i.pos,t.pos),s=pu(o),c=Math.min(s*.1,10),l=uu(i.pos,q(gu(o),c)),u=c/s,d=i.date-(i.date-t.date)*u,f=uu(a.pos,i.pos),p=pu(f),m=Math.min(p*.1,10),h=lu(i.pos,q(gu(f),m)),g=m/p,_=i.date+(a.date-i.date)*g;for(let e=0;e<=8;e++){let t=e/8,r=l,a=i.pos,o=h,s=q(r,(1-t)*(1-t)),c=q(a,2*(1-t)*t),u=q(o,t*t),f=lu(lu(s,c),u),p=d+(_-d)*t;n.push({pos:f,date:p})}}else n.push(i)}return n}function fd(e,t){return mu(e,t)*(180/Math.PI)}function pd(e,t,n,r,i,a){let o=q(t,a),s=q(r,a),c=i,l=c*c,u=c*l,d=2*u-3*l+1,f=u-2*l+c,p=-2*u+3*l,m=u-l,h=lu(lu(q(e,d),q(o,f)),lu(q(n,p),q(s,m))),g=6*l-6*c,_=3*l-4*c+1,v=-6*l+6*c,y=3*l-2*c;return{pos:h,v:q(lu(lu(q(e,g),q(o,_)),lu(q(n,v),q(s,y))),1/a)}}function md(e,t=1){let n=[];if(e.length<14)return[];let r=e.length/7,i,a,o,s;for(let c=0;c<r-1;c++){let r=c*7,l=(c+1)*7,u=e[r];i=K(e[r+1],e[r+2],e[r+3]),a=K(e[r+4],e[r+5],e[r+6]);let d=e[l];o=K(e[l+1],e[l+2],e[l+3]),s=K(e[l+4],e[l+5],e[l+6]);let f=fd(a,s),p=Math.ceil(f/t);p=Math.max(1,Math.min(p,50));let m=u<1e9,h,g;m?(h=d-u,g=h*864e5):(g=d-u,h=g/864e5);for(let e=0;e<p;e++){let t=e/p,r=pd(i,a,o,s,t,h),c=u+(m?h:g)*t,l=m?(c-2440587.5)*864e5:c;n.push({pos:r.pos,v:r.v,date:l})}}let c=(r-1)*7,l=e[c],u=l<1e9?(l-2440587.5)*864e5:l;return n.push({pos:K(e[c+1],e[c+2],e[c+3]),v:K(e[c+4],e[c+5],e[c+6]),date:u}),n}var hd={teslaRoadster:`Tesla Roadster`},J={};function gd(e,t,n){let r=typeof t==`string`||t instanceof Date?new Date(t).getTime():t,i=hd[e];if(i){let e=at[i];if(e){let t=ad(e,new Date(r)),n=new g(t.x*50,t.z*50,-t.y*50),i=ad(e,new Date(r+36e5)),a=new g(i.x*50,i.z*50,-i.y*50);return{position:n,direction:new g().subVectors(a,n).normalize()}}}let a=rd.getStateAtTime(e,r);if(!a){let t=rd.getDetailedRange(e);t&&(r>=t.start-864e5&&r<=t.start?a=rd.getStateAtTime(e,t.start):r>=t.end&&r<=t.end+864e5&&(a=rd.getStateAtTime(e,t.end)))}if(a){let e=q(a.pos,50),t=hu(a.v),i=n||V.coordinateSystem,o={x:0,y:0,z:0};if(i===`Geocentric`||i===`Tychonic`){let e=cd(`Earth`,new Date(r)),n=q({x:e.x,y:e.y,z:e.z},50);o.x=n.x,o.y=n.y,o.z=n.z;let i=1/1440,a=r+i*864e5,s=nt(rt.Earth,new Date(r)),c=nt(rt.Earth,new Date(a)),l=uu(t,K((c.x-s.x)/i,(c.z-s.z)/i,(-c.y- -s.y)/i));t.x=l.x,t.y=l.y,t.z=l.z}else if(i===`Barycentric`){let e=nt(rt.SSB,new Date(r)),n=q({x:e.x,y:e.z,z:-e.y},50);o.x=n.x,o.y=n.y,o.z=n.z;let i=1/1440,a=r+i*864e5,s=nt(rt.SSB,new Date(r)),c=nt(rt.SSB,new Date(a)),l=uu(t,K((c.x-s.x)/i,(c.z-s.z)/i,(-c.y- -s.y)/i));t.x=l.x,t.y=l.y,t.z=l.z}let s=uu(e,o),c=gu(t);return c.x===0&&c.y===0&&c.z===0&&(c.z=1),{position:new g(s.x,s.y,s.z),direction:new g(c.x,c.y,c.z)}}let o=J[e];if(!o||!o.userData.runtimeWaypoints&&!o.userData.trajectoryData)return null;let s=o.userData.runtimeWaypoints?_d(o,r):null;if(!s){let e=o.userData.trajectoryData;if(!e||e.length<2)return null;let t=-1;for(let n=0;n<e.length-1;n++)if(e[n].date<=r&&e[n+1].date>=r){t=n;break}if(t===-1)return r<e[0].date||e[e.length-1].date,null;let n=e[t],i=e[t+1],a=i.date-n.date,c=(r-n.date)/a,l=a/864e5;if(n.v&&i.v){let e=pd(n.pos,n.v,i.pos,i.v,c,l),t=gu(e.v);s={position:new g(e.pos.x,e.pos.y,e.pos.z),direction:new g(t.x,t.y,t.z)}}else s={position:new g().lerpVectors(new g(n.pos.x,n.pos.y,n.pos.z),new g(i.pos.x,i.pos.y,i.pos.z),c),direction:new g(0,0,1)}}if(!s)return null;let{position:c,direction:l}=s,u=n||V.coordinateSystem,d=new g(0,0,0);if(u===`Geocentric`||u===`Tychonic`){let e=cd(`Earth`,new Date(r));d.copy(e).multiplyScalar(50)}else if(u===`Barycentric`){let e=nt(rt.SSB,new Date(r));d.set(e.x,e.z,-e.y).multiplyScalar(50)}return c.sub(d),{position:c,direction:l}}function _d(e,t){let n=e.userData.runtimeWaypoints;if(!n||n.length<2)return null;let r=-1;for(let e=0;e<n.length-1;e++)if(t>=n[e].date&&t<=n[e+1].date){r=e;break}if(r===-1)return null;let i=n[r],a=n[r+1],o=a.date-i.date;if(o<=0)return{position:i.pos.clone(),direction:new g(0,0,1)};let s=(t-i.date)/o,c=o/864e5;if(i.v&&a.v){let e=pd(i.pos,i.v,a.pos,a.v,s,c),t=gu(e.v);return{position:new g(e.pos.x,e.pos.y,e.pos.z),direction:new g(t.x,t.y,t.z)}}return null}var ef=class e{static instanceCount=0;static modelCache=new Map;instanceId;container;width;height;scene;camera;renderer;controls;boundAnimate;animationId;isVisible;resizeObserver;intersectionObserver;constructor(t){e.instanceCount++,this.instanceId=e.instanceCount,this.container=t,this.width=t.clientWidth,this.height=t.clientHeight||250,this.scene=new k,this.scene.background=null,this.camera=new C(45,this.width&&this.height?this.width/this.height:1,.1,1e3),this.camera.position.set(2,2,4),this.renderer=new ue({antialias:!0,alpha:!0}),this.renderer.setSize(this.width,this.height),this.renderer.setPixelRatio(window.devicePixelRatio),this.container.appendChild(this.renderer.domElement),this.renderer.domElement.addEventListener(`pointerdown`,e=>e.stopPropagation()),this.renderer.domElement.addEventListener(`mousedown`,e=>e.stopPropagation()),this.controls=new i(this.camera,this.renderer.domElement),this.controls.enableDamping=!0,this.controls.autoRotate=!0,this.controls.autoRotateSpeed=2,this.controls.enableZoom=!0;let n=new ne(0xffffff,2);this.scene.add(n);let r=new S(0xffffff,2.5);r.position.set(5,5,5),this.scene.add(r);let a=new S(0xffffff,1.5);a.position.set(-5,3,-5),this.scene.add(a);let o=new S(0xffffff,1);o.position.set(0,-5,0),this.scene.add(o),this.boundAnimate=this.animate.bind(this),this.animationId=null,this.isVisible=!0,this.start(),this.resizeObserver=new ResizeObserver(()=>this.onResize()),this.resizeObserver.observe(this.container),this.onResize(),this.intersectionObserver=new IntersectionObserver(e=>{e.forEach(e=>{this.isVisible=e.isIntersecting,this.isVisible?this.start():this.stop()})},{threshold:0}),this.intersectionObserver.observe(this.container)}static sharedLoader=null;isDisposed=!1;static getSharedLoader(){if(!e.sharedLoader){let n=new s,r=new t;r.setDecoderPath(`/draco/`),n.setDRACOLoader(r),e.sharedLoader=n}return e.sharedLoader}loadModel(t){if(e.modelCache.has(t)){let n=e.modelCache.get(t);this.displayModel(n.scene.clone())}else e.getSharedLoader().load(t,n=>{e.modelCache.set(t,n),this.isDisposed||this.displayModel(n.scene.clone())},void 0,e=>{this.isDisposed||(console.error(`Error loading 3D model:`,e),this.renderError())})}displayModel(e){let t=this.scene.getObjectByName(`previewModel`);t&&this.scene.remove(t),e.name=`previewModel`;let n=new fe().setFromObject(e),r=n.getCenter(new g),i=n.getSize(new g),a=3/Math.max(i.x,i.y,i.z);e.scale.setScalar(a),e.position.sub(r.multiplyScalar(a)),this.scene.add(e)}renderError(){let e=document.createElement(`div`);e.textContent=`Failed to load model`,e.style.color=`red`,e.style.position=`absolute`,e.style.top=`50%`,e.style.left=`50%`,e.style.transform=`translate(-50%, -50%)`,this.container.appendChild(e)}start(){this.animationId||this.animate()}stop(){this.animationId&&=(cancelAnimationFrame(this.animationId),null)}animate(){this.animationId=requestAnimationFrame(this.boundAnimate),this.controls.update(),this.renderer.render(this.scene,this.camera)}onResize(){if(!this.container)return;let e=this.container.clientWidth,t=this.container.clientHeight;e<=0||t<=0||(Math.abs(e-this.width)>1||Math.abs(t-this.height)>1)&&(this.width=e,this.height=t,this.camera.aspect=e/t,this.camera.updateProjectionMatrix(),this.renderer.setSize(e,t))}dispose(){this.isDisposed=!0,this.stop(),this.resizeObserver.disconnect(),this.intersectionObserver.disconnect(),this.controls.dispose(),this.renderer.dispose(),this.renderer.forceContextLoss(),this.container.contains(this.renderer.domElement)&&this.container.removeChild(this.renderer.domElement)}},tf=2e-9,Y={},nf=new y,rf=new v,af=new g,of=new g,sf=new g,cf=new g,lf=new g,uf=new g(0,0,0),df=new g(1,0,0),ff=new B,pf=new v,mf=new v,hf=new y,gf=new g(0,0,1),_f=new g,ep=new g,tp=new g,np=new g,rp=new g,ip=new g,ap=new g,op=new g,sp=new g,cp=new v,lp=new v().setFromAxisAngle(new g(0,1,0),Math.PI),up=new v().setFromUnitVectors(new g(0,1,0),new g(0,0,1)),dp={voyager1:{target:`earth`,modelAlign:up,spinRpm:0},voyager2:{target:`earth`,modelAlign:up,spinRpm:0},cassini:{target:`earth`,modelAlign:up,spinRpm:0},ulysses:{target:`earth`,modelAlign:up,spinRpm:5},pioneer10:{target:`earth`,modelAlign:lp,spinRpm:4.8},pioneer11:{target:`earth`,modelAlign:lp,spinRpm:4.8},galileo:{target:`earth`,modelAlign:cp,spinRpm:3.15},parkerSolarProbe:{target:`sun`,modelAlign:lp,spinRpm:0},rosetta:{target:`sun`,modelAlign:up,spinRpm:0},newHorizons:{target:`earth`,modelAlign:up,spinRpm:0},juno:{target:`earth`,modelAlign:up,spinRpm:2},teslaRoadster:{target:`tumble`,modelAlign:cp,spinRpm:.21}},fp={target:`earth`,modelAlign:up,spinRpm:0},pp=0,mp=0,hp=null;function gp(e){window._mainMissionScene=e}var _p={};function em(e,t){let n=e.clone(!0);n.name=`probe_${t}`,n.updateMatrixWorld(!0);let r=new fe().setFromObject(n),i=new g,a=new g;r.getSize(i),r.getCenter(a);let o=Math.max(i.x,i.y,i.z),s=o>1e-6?tf*2/o:tf;n.scale.setScalar(s),n.position.set(-a.x*s,-a.y*s,-a.z*s),n.traverse(e=>{e.frustumCulled=!1;let t=e;if(t.isMesh&&t.material){let e=e=>{let t=e.clone();return(t instanceof te||t instanceof se)&&(t.map&&!t.emissiveMap?(t.emissiveMap=t.map,t.emissive=new I(0xffffff),t.emissiveIntensity=.42):(t.emissive=t.color?.clone()||new I(0xdde8ff),t.emissiveIntensity=.45)),t};t.material=Array.isArray(t.material)?t.material.map(e):e(t.material)}});let c=new b;return c.name=`probeGroup_${t}`,c.frustumCulled=!1,c.add(n),c}function tm(e,n){let r=window._mainMissionScene;if(!r||Y[e])return Promise.resolve();if(_p[e])return _p[e];if(ef.modelCache.has(n)){let t=em(ef.modelCache.get(n).scene,e);return r.add(t),Y[e]=t,Promise.resolve()}let i=new Promise(i=>{let a=new s,o=new t;o.setDecoderPath(`/draco/`),a.setDRACOLoader(o),a.load(n,t=>{if(o.dispose(),!Y[e]){ef.modelCache.set(n,t);let i=em(t.scene,e);r.add(i),Y[e]=i}delete _p[e],i()},void 0,t=>{o.dispose(),console.warn(`Failed to load probe model for ${e}:`,t),delete _p[e],i()})});return _p[e]=i,i}function nm(e,t){if(!hp)return null;let n=hp(e,t);if(!n)return null;let r=window.SimulationControl?.universeGroup?.rotation;return r?(n.position.applyEuler(r),n.direction&&n.direction.applyEuler(r).normalize()):V.referencePlane===`Ecliptic`&&(nf.set(O.degToRad(-23.44),0,0),n.position.applyEuler(nf),n.direction&&n.direction.applyEuler(nf).normalize()),n}function rm(e){if(!window._mainMissionScene||!hp)return;let t=e.getTime(),n=window.SimulationControl,r=performance.now();if(mp>0){let e=Math.min((r-mp)*.001,.1),t=V.stop?0:V.simulationSpeed;if(t!==0){let n=Math.sign(t)*Math.min(Math.abs(t),3);pp+=e*n}}mp=r,n?.universeGroup?.quaternion?rf.copy(n.universeGroup.quaternion):V.referencePlane===`Ecliptic`?(nf.set(O.degToRad(-23.44),0,0),rf.setFromEuler(nf)):rf.identity(),af.set(0,1,0).applyQuaternion(rf).normalize();let i=n?.planets?.find(e=>e.data.name===`Earth`);if(i)sf.copy(i.mesh.position);else{let t=cd(`Earth`,e);sf.set(t.x*50,t.y*50,t.z*50)}if(cf.set(0,0,0),V.coordinateSystem===`Geocentric`||V.coordinateSystem===`Tychonic`)cf.copy(sf);else if(V.coordinateSystem===`Barycentric`){let t=nt(rt.SSB,e);cf.set(t.x*50,t.z*50,-t.y*50)}Object.keys(Y).forEach(e=>{let n=Y[e];if(!n)return;if(!V.showMissions[e]){n.visible=!1;return}let r=nm(e,t);if(r){n.visible=!0;let t=(window.SimulationControl?.controls)?.getVirtualPosition?.();if(t?n.position.subVectors(r.position,t):n.position.copy(r.position),n.frustumCulled=!1,e===`teslaRoadster`){let e=window.SimulationControl;if(e?.planets){let t=e.planets.find(e=>e.data.name===`Tesla Roadster`);if(t?.orbitLine?.geometry){let e=t.orbitLine.geometry.getAttribute(`position`);if(e&&e.count>2){t.mesh.getWorldPosition(_f),t.orbitLine.parent&&t.orbitLine.parent.updateMatrixWorld(!0),t.orbitLine.updateMatrixWorld(!0),ep.copy(_f),t.orbitLine.worldToLocal(ep);let r=1/0;for(let t=0;t<e.count;t++){let n=(t+1)%e.count;np.set(e.getX(t),e.getY(t),e.getZ(t)),rp.set(e.getX(n),e.getY(n),e.getZ(n)),ip.subVectors(rp,np);let i=ip.length();if(i<1e-10)continue;ip.divideScalar(i),ap.subVectors(ep,np);let a=Math.max(0,Math.min(i,ap.dot(ip)));op.copy(np).addScaledVector(ip,a);let o=ep.distanceToSquared(op);o<r&&(r=o,tp.copy(op))}sp.copy(tp),t.orbitLine.localToWorld(sp),n.parent&&n.parent.worldToLocal(sp),n.position.copy(sp)}}}}let i=dp[e]??fp;if(i.target===`tumble`){r.direction&&r.direction.lengthSq()>1e-12?lf.copy(r.direction).normalize():lf.set(0,0,1);let e=Math.abs(lf.dot(af))>.99?df:af;ff.lookAt(lf,uf,e),pf.setFromRotationMatrix(ff);let t=i.spinRpm*Math.PI*2/60,a=pp*t;hf.set(a*.45,a*.72,a,`YXZ`),mf.setFromEuler(hf),n.quaternion.copy(pf).multiply(mf).multiply(i.modelAlign)}else{i.target===`earth`?of.copy(sf).sub(cf).applyQuaternion(rf):of.copy(cf).negate().applyQuaternion(rf),lf.subVectors(of,r.position),lf.lengthSq()>1e-14?lf.normalize():r.direction&&r.direction.lengthSq()>1e-12?lf.copy(r.direction).normalize():lf.set(0,0,1);let e=Math.abs(lf.dot(af))>.99?df:af;if(ff.lookAt(lf,uf,e),pf.setFromRotationMatrix(ff),i.spinRpm>0){let e=pp*i.spinRpm*Math.PI*2/60;mf.setFromAxisAngle(gf,e),n.quaternion.copy(pf).multiply(mf).multiply(i.modelAlign)}else n.quaternion.copy(pf).multiply(i.modelAlign)}n.matrixAutoUpdate=!1,n.updateMatrix()}else n.visible=!1})}function im(){ot.forEach(e=>{V.showMissions[e.id]&&!Y[e.id]&&e.modelPath&&tm(e.id,e.modelPath)})}function am(e){let t=Y[e];if(!t)return null;let n=ot.find(t=>t.id===e);return n?{mesh:t,data:{id:e,name:n.name,radius:tf},type:`probe`}:null}function om(e,t){let n=window._mainMissionScene;if(!n||Y[e])return;let r=new b;r.name=`probeGroup_${e}`,r.frustumCulled=!1;let i=new b;i.name=`probe_${e}`,i.scale.setScalar(tf);let a=new A(new f(.45,1),new P({color:t}));a.frustumCulled=!1;let o=new A(new T(.62,.96,24),new P({color:0xe6f4ff,side:2}));o.rotation.x=Math.PI/2,o.frustumCulled=!1,i.add(a,o),r.add(i),n.add(r),Y[e]=r}async function sm(e){let t=ot.find(t=>t.id===e);if(!t)return!1;V.showMissions[e]=!0;let n=window;n.updateMissions&&n.updateMissions();let r=e===`teslaRoadster`?Promise.resolve(null):Promise.all([rd.load(e),lh(e)]),i;return Y[e]?i=Promise.resolve():t.modelPath?i=tm(e,t.modelPath):(om(e,t.color||65535),i=Promise.resolve()),await Promise.all([r,i]),Y[e]||om(e,t.color||65535),!!Y[e]}var cm=null,lm=new L,um=new B,dm=new y,fm=new v,pm=new g,mm=new g,hm=new _,gm=[-.25,-.08,-.02,-.004,-5e-4,-5e-5,0,5e-5,5e-4,.004,.02,.08,.25];function _m(e,t,n){let r=n-1;if(r<1)return;let i=e.geometry.getAttribute(`instanceStart`)?.data;if(i&&i.stride===6&&i.count===r){let e=i.array;for(let n=0;n<r;n++){let r=n*3,i=r+3,a=n*6;e[a]=t[r],e[a+1]=t[r+1],e[a+2]=t[r+2],e[a+3]=t[i],e[a+4]=t[i+1],e[a+5]=t[i+2]}i.needsUpdate=!0}else e.geometry.setPositions(t.subarray(0,n*3))}function eh(){(function(){if(oh)for(let e of ot)ah.has(e.id)||V.showMissions[e.id]&&!J[e.id]&&lh(e.id)})(),Object.keys(J).forEach(e=>{let t=e;J[e]&&(J[e].visible=V.showMissions[t])})}typeof window<`u`&&(window.updateMissions=eh);function th(t,r=!1){!r&&cm!==null?cm=V.coordinateSystem:(cm=V.coordinateSystem,ot.forEach(t=>{let r=J[t.id];if(!r)return;if(r.userData.hasBinaryData&&r.userData.trajectoryData){let t=[],i=e=>new g(0,0,0),a=r.userData.trajectoryData;if(a)for(let e=0;e<a.length;e++){let n=a[e],r=i(n.date),o=uu(n.pos,r),s=new g(o.x,o.y,o.z);t.push({pos:s,date:n.date})}r.userData.correctedTrajectory=t;let o=new n,s=t.length*3,c=new Float32Array(s),l=0,u=null;if(t.forEach(e=>{u&&e.pos.distanceToSquared(u)<.0025||(c[l++]=e.pos.x,c[l++]=e.pos.y,c[l++]=e.pos.z,u=e.pos)}),l<18)return;let d=c.subarray(0,l);o.setPositions(d),r.geometry.dispose(),r.geometry=o,r.computeLineDistances();let f=0;for(let e=0;e<d.length/3-1;e++){let t=e*3,n=(e+1)*3,r=d[n]-d[t],i=d[n+1]-d[t+1],a=d[n+2]-d[t+2];f+=Math.sqrt(r*r+i*i+a*a)}let p=[0],m=0,h=d.length/3;for(let e=0;e<h-1;e++){let t=e*3,n=(e+1)*3,r=d[n]-d[t],i=d[n+1]-d[t+1],a=d[n+2]-d[t+2],o=Math.sqrt(r*r+i*i+a*a);m+=o,p.push(m)}r.userData.cumulativeDistances=p,r.userData.totalLength=f,r.material instanceof e&&r.material.uniforms.uTotalLength&&(r.material.uniforms.uTotalLength.value=f),o.computeBoundingSphere&&o.computeBoundingSphere(),r.frustumCulled=!1,r.updateMatrix(),r.updateMatrixWorld(!0);return}let i=t.waypoints.map(e=>{let n=new g;if(n=ud(e),e.dist&&t.exit&&!e.body&&!e.customBody&&!e.pos&&(n=ld(t.exit.ra,t.exit.dec).multiplyScalar(e.dist),e.offset)){let t=new g(e.offset.x||0,e.offset.y||0,e.offset.z||0);n.add(t)}return{pos:n,date:new Date(e.date).getTime(),type:od(e),dist:e.dist}}),a=[],o;for(let e=0;e<i.length;e++){let t=i[e];if(t.type===`interpolate`){let n=a[e-1],r=null;for(let t=e+1;t<i.length;t++)if(i[t].type!==`interpolate`){r=i[t];break}if(n&&r){let e=r.date-n.date,i=(t.date-n.date)/e,o=new g().lerpVectors(n.pos,r.pos,i);a.push({pos:o,date:t.date})}else a.push({pos:new g(0,0,0),date:t.date})}else a.push({pos:t.pos,date:t.date})}try{o=sd(a,12e3)}catch(e){console.warn(`Failed to update path for mission ${t.id}:`,e);return}if(!o||o.length<2)return;let s=[o[0]];for(let e=1;e<o.length;e++){let t=s[s.length-1],n=o[e];_u(t.pos,n.pos)>1e-6&&s.push(n)}if(s.length<2)return;o=s;let c=r.geometry,l=[];o.forEach(e=>{let t=e.pos.x*50,n=e.pos.y*50,r=e.pos.z*50;l.push(t,n,r)}),c.setPositions(l),r.computeLineDistances(),r.userData.trajectoryData=o.map(e=>({pos:{x:e.pos.x*50,y:e.pos.y*50,z:e.pos.z*50},date:e.date})),c.computeBoundingSphere(),r.userData.localOrigin.set(0,0,0),r.position.set(0,0,0),r.userData.totalLength=null}))}function nh(e,t){try{let n=Object.values(J);if(n.length===0)return;lm.set(window.innerWidth,window.innerHeight);let r=n[0].parent;if(!r||!r.parent)return;let i=r.parent,a=mm.copy(i.position).negate();if(r.position.distanceTo(a)>5e3){r.position.copy(a),r.userData.rebaseCount===void 0&&(r.userData.rebaseCount=0),r.userData.rebaseCount++;let e=r.parent;e&&th(e,!0)}let o=window.SimulationControl,s=0,c=0,l=0;if(o?.controls?.getVirtualPosition){let e=o.controls.getVirtualPosition();s=e.x,c=e.y,l=e.z}else s=-i.position.x,c=-i.position.y,l=-i.position.z;pm.set(0,0,0);let u=V.coordinateSystem;if(u===`Geocentric`||u===`Tychonic`){let t=o?.planets?.find(e=>e.data.name===`Earth`);if(t)pm.copy(t.mesh.position);else{let t=cd(`Earth`,new Date(e));pm.set(t.x*50,t.y*50,t.z*50)}}else if(u===`Barycentric`){let t=nt(rt.SSB,new Date(e));pm.set(t.x*50,t.z*50,-t.y*50)}let d=pm.x,f=pm.y,p=pm.z,m=o?.universeGroup?.quaternion??i.quaternion;m?um.makeRotationFromQuaternion(m):V.referencePlane===`Ecliptic`?(dm.set(O.degToRad(-23.44),0,0),fm.setFromEuler(dm),um.makeRotationFromQuaternion(fm)):um.identity();let h=um.elements,_=h[0],v=h[1],y=h[2],b=h[4],x=h[5],S=h[6],w=h[8],T=h[9],E=h[10],D=null;t&&(t.updateMatrixWorld(!0),t.matrixWorldInverse.copy(t.matrixWorld).invert(),D=t.matrixWorldInverse.clone(),D.elements[12]=0,D.elements[13]=0,D.elements[14]=0),n.forEach(n=>{let r=n.material;if(r.resolution&&r.resolution.copy(lm),!n.visible)return;let i=n.userData.trajectoryData;if(t&&i&&i.length>=2){let a=n.userData.id,o=i.length,u=-1,m=[],h=0,g=0,O=0,ee=!1;if(e>=i[0].date&&e<=i[o-1].date){let t=nm(a,e);if(t){ee=!0;let n=0,r=o-2;for(;n<=r;){let t=n+r>>1;i[t].date<=e?(u=t,n=t+1):r=t-1}if(u>=0){let n=i[u].date,r=i[u+1].date,o=r-n,d=t.position.x-s,f=t.position.y-c,p=t.position.z-l;if(h=d,g=f,O=p,d*d+f*f+p*p<4&&o>1e3)for(let t=0;t<gm.length;t++){let i=gm[t];if(i===0)m.push({x:d,y:f,z:p,isProbe:!0});else{let t=e+i*o;if(t>n&&t<r){let e=nm(a,t);e&&m.push({x:e.position.x-s,y:e.position.y-c,z:e.position.z-l})}}}else m.push({x:d,y:f,z:p,isProbe:!0})}}}let k=o+m.length,A=n.userData._posScratch;(!A||A.length<k*3)&&(A=new Float32Array((k+16)*3),n.userData._posScratch=A);let j=0,M=NaN,N=NaN,P=NaN,F=-1,te=(e,t,n,r=!1)=>{j>0&&Math.abs(e-M)<1e-12&&Math.abs(t-N)<1e-12&&Math.abs(n-P)<1e-12?r&&(F=j/3-1):(r&&(F=j/3),A[j++]=e,A[j++]=t,A[j++]=n,M=e,N=t,P=n)};for(let e=0;e<o;e++){let t=i[e].pos,n=t.x-d,r=t.y-f,a=t.z-p;if(te(_*n+b*r+w*a-s,v*n+x*r+T*a-c,y*n+S*r+E*a-l),e===u&&m.length>0)for(let e=0;e<m.length;e++){let t=m[e];te(t.x,t.y,t.z,t.isProbe)}}_m(n,A,j/3),r.uniforms.uViewRotationMatrix&&D&&r.uniforms.uViewRotationMatrix.value.copy(D),r.uniforms.uNearClip&&t instanceof C&&(r.uniforms.uNearClip.value=-t.near*2.5),r.uniforms.uProbeSegmentIndex&&(e<i[0].date?r.uniforms.uProbeSegmentIndex.value=0:e>i[o-1].date?r.uniforms.uProbeSegmentIndex.value=1e9:F>=0?r.uniforms.uProbeSegmentIndex.value=F:r.uniforms.uProbeSegmentIndex.value=Math.max(0,u+1));let I=Math.min(window.devicePixelRatio||1,2);if(r.uniforms.uDpr&&(r.uniforms.uDpr.value=I),r.uniforms.uProbeScreenPx&&ee&&D){if(hm.set(h,g,O,1).applyMatrix4(D).applyMatrix4(t.projectionMatrix),hm.w>1e-12){let e=hm.x/hm.w,t=hm.y/hm.w;Math.abs(e)<4&&Math.abs(t)<4?r.uniforms.uProbeScreenPx.value.set((e*.5+.5)*lm.x*I,(t*.5+.5)*lm.y*I):r.uniforms.uProbeScreenPx.value.set(0,0)}else r.uniforms.uProbeScreenPx.value.set(0,0)}}let a=n.userData.startTime,o=n.userData.duration;if(!n.userData.totalLength){let e=0,t=n.userData.trajectoryData;for(let n=1;n<t.length;n++){let r=t[n-1].pos,i=t[n].pos,a=i.x-r.x,o=i.y-r.y,s=i.z-r.z;e+=Math.sqrt(a*a+o*o+s*s)}n.userData.totalLength=e,r.uniforms?.uTotalLength&&(r.uniforms.uTotalLength.value=e)}if(a!==void 0&&o>0){let t=(e-a)/o;if(t=Math.max(0,Math.min(1,t)),r.uniforms?.uCurrentTime){let e=window._mainMissionScene?.getObjectByName(`probe_${n.userData.id}`);if(e&&n.userData.cumulativeDistances){let t=e.position,i=n.userData.trajectoryData,a=window.SimulationControl?.controls?.getVirtualPosition?.()||new g(0,0,0),o=a.x,s=a.y,c=a.z,l=1/0,u=0,d=t.x,f=t.y,p=t.z;for(let e=0;e<i.length;e++){let t=i[e].pos.x-o,n=i[e].pos.y-s,r=i[e].pos.z-c,a=d-t,m=f-n,h=p-r,g=a*a+m*m+h*h;g<l&&(l=g,u=e)}let m=u,h=n.userData.cumulativeDistances,_=h[m],v=l;if(m>0){let e=i[m-1].pos,t=i[m].pos,n=e.x-o,r=e.y-s,a=e.z-c,l=t.x-o,u=t.y-s,g=t.z-c,y=l-n,b=u-r,x=g-a,S=d-n,C=f-r,w=p-a,T=y*y+b*b+x*x,E=T>1e-12?Math.max(0,Math.min(1,(S*y+C*b+w*x)/T)):0,D=n+E*y,O=r+E*b,ee=a+E*x,k=d-D,A=f-O,j=p-ee,M=k*k+A*A+j*j;M<v&&(v=M,_=h[m-1]+E*Math.sqrt(T))}if(m<i.length-1){let e=i[m].pos,t=i[m+1].pos,n=e.x-o,r=e.y-s,a=e.z-c,l=t.x-o,u=t.y-s,g=t.z-c,y=l-n,b=u-r,x=g-a,S=d-n,C=f-r,w=p-a,T=y*y+b*b+x*x,E=T>1e-12?Math.max(0,Math.min(1,(S*y+C*b+w*x)/T)):0,D=n+E*y,O=r+E*b,ee=a+E*x,k=d-D,A=f-O,j=p-ee,M=k*k+A*A+j*j;M<=v&&(v=M,_=h[m]+E*Math.sqrt(T))}n.userData.totalLength>0&&(r.uniforms.uCurrentTime.value=_/n.userData.totalLength)}else r.uniforms.uCurrentTime.value=t}}})}catch(e){window._suppressMissionErrors||(console.warn(`Mission update error:`,e),window._suppressMissionErrors=!0)}}var rh=new L(typeof window<`u`?window.innerWidth:1280,typeof window<`u`?window.innerHeight:720);function ih(e,t){rh.set(e,t)}var ah=new Set([`teslaRoadster`]),oh=null,sh=null,ch=new Map;async function lh(e){if(ah.has(e))return null;if(J[e])return J[e];let t=ch.get(e);if(t)return t;let r=oh,i=ot.find(t=>t.id===e);if(!r||!i)return null;let a=(async()=>{let e=await(sh||=fetch(`data/missions/baking_config.json`).then(e=>e.ok?e.json():{defaultAngle:1,exceptions:{}}).catch(()=>({defaultAngle:1,exceptions:{}}))),t=await rd.load(i.id),a,s;if(t&&(t.length>0&&t.length%7==0&&Math.abs(t[4])<1e3?(s=e.exceptions[i.id]||e.defaultAngle,a=md(t,s)):console.warn(`Mission ${i.id} has invalid binary data format (not Stride 7). Ignoring.`)),!a){let e=i.waypoints.map(e=>{let t=ud(e),n=od(e);return{pos:t,date:new Date(e.date).getTime(),type:n,dist:e.dist}}),t=[];for(let n=0;n<e.length;n++){let r=e[n];if(r.pos)t.push({pos:r.pos,date:r.date});else if(r.type===`exit`){if(i.exit){let e=ld(i.exit.ra,i.exit.dec).multiplyScalar(r.dist||0);t.push({pos:e,date:r.date})}else t.push({pos:new g(0,0,0),date:r.date})}else if(r.type===`interpolate`){let i=t[n-1],a=null;for(let t=n+1;t<e.length;t++)if(e[t].type!==`interpolate`){a=e[t];break}if(i&&a){let e=a.date-i.date,n=(r.date-i.date)/e,o=new g().lerpVectors(i.pos,a.pos,n);t.push({pos:o,date:r.date})}else t.push({pos:new g(0,0,0),date:r.date})}else t.push({pos:r.pos,date:r.date})}let n=dd(t,i.waypoints);try{a=sd(n,12e3)}catch(e){return console.warn(`Failed to create path for mission ${i.id}:`,e),null}}if(!a||a.length<2)return null;if(!t){let e=[a[0]];for(let t=1;t<a.length;t++){let n=e[e.length-1],r=a[t];_u(n.pos,r.pos)>1e-10&&e.push(r)}if(e.length<2)return null;a=e}let c=new n,l=a.length,u=new Float32Array(l*3);for(let e=0;e<l;e++){let t=a[e];u[e*3]=t.pos.x*50,u[e*3+1]=t.pos.y*50,u[e*3+2]=t.pos.z*50}c.setPositions(u);let d=cu({color:i.color??0xffffff,linewidth:3,resolution:rh}),f=new o(c,d);f.computeLineDistances(),f.matrixAutoUpdate=!1,f.position.set(0,0,0),f.updateMatrix(),f.updateMatrixWorld(!0);let p=a[0].date,m=a[a.length-1].date,h=m-p;f.userData.id=i.id,f.userData.startTime=p,f.userData.duration=h,f.visible=!!V.showMissions[i.id],f.userData.hasBinaryData=!!t,f.frustumCulled=!1,f.name=`Trajectory: ${i.name}`,f.userData.missionName=i.name,f.userData.pointCount=a.length,f.userData.bakingAngle=s,f.userData.originalPointCount=t?t.length/(t.length%7==0?7:4):a.length,f.userData.dateRange=`${new Date(p).toISOString()} to ${new Date(m).toISOString()}`,f.userData.trajectoryData=a.map(e=>({pos:{x:e.pos.x*50,y:e.pos.y*50,z:e.pos.z*50},date:e.date,v:e.v?{x:e.v.x*50,y:e.v.y*50,z:e.v.z*50}:void 0})),f.userData.localOrigin=new g(0,0,0);let _=[0],v=0;for(let e=0;e<l-1;e++){let t=a[e].pos,n=a[e+1].pos,r=Math.sqrt(((n.x-t.x)*50)**2+((n.y-t.y)*50)**2+((n.z-t.z)*50)**2);v+=r,_.push(v)}f.userData.cumulativeDistances=_,f.userData.totalLength=v;let y=i.waypoints.map(e=>{let t=ud(e),n=e.v?e.v.clone().multiplyScalar(50):void 0;return{pos:t,date:new Date(e.date).getTime(),v:n}}).sort((e,t)=>e.date-t.date);return f.userData.runtimeWaypoints=y,r.add(f),J[i.id]=f,th(r,!0),f})().finally(()=>{ch.delete(e)});return ch.set(e,a),a}async function uh(e){oh=e;let t=[];for(let e of ot)ah.has(e.id)||V.showMissions[e.id]&&t.push(lh(e.id));return t.length>0&&(await Promise.all(t),th(e,!0)),J}var dh=`whiterabbit:window-visibility-changed`,fh=`whiterabbit:window-layout-changed`,ph=`whiterabbit:window-layout-reset`,mh=new class{windows;zIndexCounter;container;constructor(){this.windows=new Map,this.zIndexCounter=1e3,this.container=typeof document<`u`?document.body:null,typeof window<`u`&&window.addEventListener(`resize`,()=>this._handleResize())}createWindow(e,t,n={}){if(this.windows.has(e))return this.windows.get(e);let r=document.createElement(`div`);r.id=e,r.className=`ui-window`,r.style.zIndex=this.zIndexCounter+++``;let i=n.x||100,a=n.y||100,o=`none`,s=`none`;if(n.snap){if(n.snap.x===`right`){let e=300;n.width&&typeof n.width==`string`&&n.width.endsWith(`px`)&&(e=parseInt(n.width,10)),i=window.innerWidth-e-20,o=`right`}else n.snap.x===`left`&&(i=20,o=`left`);if(n.snap.y===`bottom`){let e=400;n.height&&typeof n.height==`string`&&n.height.endsWith(`px`)&&(e=parseInt(n.height,10)),a=window.innerHeight-e-20,s=`bottom`}else n.snap.y===`top`&&(a=o===`right`?54:20,s=`top`)}if(r.style.transform=`translate3d(${i}px, ${a}px, 0)`,n.width&&(r.style.width=n.width),n.height&&(r.style.height=n.height),r.innerHTML=`
      <div class="window-header">
        <span class="window-title">${t||``}</span>
        <div class="window-drag-handle" title="Drag to move"></div>
        <div class="window-close" title="Close">×</div>
      </div>
      <div class="window-content"></div>
    `,this.container.appendChild(r),s===`bottom`){let e=r.getBoundingClientRect();a=window.innerHeight-e.height-20,r.style.transform=`translate3d(${i}px, ${a}px, 0)`}if(o===`right`){let e=r.getBoundingClientRect();i=window.innerWidth-e.width-20,r.style.transform=`translate3d(${i}px, ${a}px, 0)`}let c=n.resizable===!0?{}:n.resizable&&typeof n.resizable==`object`?n.resizable:void 0,l={id:e,element:r,header:r.querySelector(`.window-header`),content:r.querySelector(`.window-content`),closeBtn:r.querySelector(`.window-close`),x:i,y:a,snapState:{x:o,y:s},defaultWidth:n.width,defaultHeight:n.height,defaultSnap:n.snap?{...n.snap}:void 0,defaultX:n.x,defaultY:n.y,resizeConfig:c,onClose:n.onClose};return this.windows.set(e,l),this._setupInteractions(l),c&&this._setupResizable(l,c),l}getWindow(e){return this.windows.get(e)}toggleWindow(e){let t=this.windows.get(e);t&&(t.element.style.display===`none`?this.showWindow(e):this.hideWindow(e))}showWindow(e){let t=this.windows.get(e);t&&(t.element.style.display=`flex`,this.bringToFront(e),window.dispatchEvent(new CustomEvent(dh,{detail:{id:e,visible:!0}})))}hideWindow(e){let t=this.windows.get(e);t&&(t.element.style.display=`none`,t.onClose&&t.onClose(),window.dispatchEvent(new CustomEvent(dh,{detail:{id:e,visible:!1}})))}bringToFront(e){let t=this.windows.get(e);t&&(t.element.style.zIndex=++this.zIndexCounter+``)}setWindowPosition(e,t,n,r=`none`,i=`none`){let a=this.windows.get(e);a&&(a.x=t,a.y=n,a.snapState={x:r,y:i},a.element.style.transform=`translate3d(${t}px, ${n}px, 0)`)}resetLayout(){for(let e of this.windows.values()){e.userMoved=!1,e.userResized=!1;try{window.localStorage.removeItem(`whiterabbit_win_size_${e.id}`)}catch{}e.defaultWidth?e.element.style.width=e.defaultWidth:e.element.style.width=``,e.defaultHeight?e.element.style.height=e.defaultHeight:e.element.style.height=``;let t=e.defaultSnap?.x??`none`,n=e.defaultSnap?.y??`none`,r=e.defaultX??100,i=e.defaultY??100,a=e.element.offsetWidth||parseInt(e.defaultWidth||`300`,10)||300,o=e.element.offsetHeight||parseInt(e.defaultHeight||`400`,10)||400;t===`right`?r=window.innerWidth-a-20:t===`left`&&(r=20),n===`bottom`?i=window.innerHeight-o-20:n===`top`&&(i=t===`right`?54:20),this.setWindowPosition(e.id,r,i,t,n)}try{window.localStorage.removeItem(`whiterabbit_radar_size`)}catch{}window.dispatchEvent(new CustomEvent(ph)),window.dispatchEvent(new CustomEvent(fh,{detail:{id:`all`}}))}_setupResizable(e,t){let n=t.corner??(e.snapState.x===`right`?`bottom-left`:`bottom-right`),r=t.minWidth??260,i=t.minHeight??200,a=t.persist!==!1,o=`whiterabbit_win_size_${e.id}`,s=e=>Math.round(Math.max(r,Math.min(t.maxWidth??Math.max(r,window.innerWidth-80),e))),c=e=>Math.round(Math.max(i,Math.min(t.maxHeight??Math.max(i,window.innerHeight-120),e)));if(a)try{let t=window.localStorage.getItem(o);if(t){let n=JSON.parse(t);typeof n.w==`number`&&Number.isFinite(n.w)&&(e.element.style.width=`${s(n.w)}px`,e.userResized=!0),typeof n.h==`number`&&Number.isFinite(n.h)&&(e.element.style.height=`${c(n.h)}px`,e.userResized=!0)}}catch{}let l=document.createElement(`div`);l.className=`wm-resize-handle wm-resize-${n} window-resize-handle`,l.title=`Drag corner to resize (double-click to reset)`,e.element.appendChild(l);let u=document.createElement(`div`);u.className=`wm-resize-badge`,e.element.appendChild(u),l.addEventListener(`mousedown`,t=>{if(t.button!==0)return;t.preventDefault(),t.stopPropagation(),this.bringToFront(e.id);let l=t.clientX,d=t.clientY,f=e.element.offsetWidth||r,p=e.element.offsetHeight||i,m=e.x;e.element.classList.add(`is-resizing`),document.body.style.cursor=n===`bottom-left`?`nesw-resize`:`nwse-resize`,u.textContent=`${Math.round(f)} × ${Math.round(p)}`;let h=t=>{if(!(t.buttons&1)){g();return}let r=t.clientX-l,i=t.clientY-d,a=s(n===`bottom-left`?f-r:f+r),o=c(p+i);e.element.style.width=`${a}px`,e.element.style.height=`${o}px`,e.userResized=!0,n===`bottom-left`&&(e.x=e.snapState.x===`right`?window.innerWidth-a-20:Math.max(8,m+(f-a)),e.element.style.transform=`translate3d(${e.x}px, ${e.y}px, 0)`),u.textContent=`${a} × ${o}`,window.dispatchEvent(new CustomEvent(fh,{detail:{id:e.id}}))},g=()=>{if(document.removeEventListener(`mousemove`,h),document.removeEventListener(`mouseup`,g),window.removeEventListener(`blur`,g),e.element.classList.remove(`is-resizing`),document.body.style.cursor=`default`,a)try{window.localStorage.setItem(o,JSON.stringify({w:Math.round(e.element.offsetWidth),h:Math.round(e.element.offsetHeight)}))}catch{}window.dispatchEvent(new CustomEvent(fh,{detail:{id:e.id}}))};document.addEventListener(`mousemove`,h),document.addEventListener(`mouseup`,g),window.addEventListener(`blur`,g)}),l.addEventListener(`dblclick`,t=>{if(t.stopPropagation(),e.userResized=!1,e.element.style.width=e.defaultWidth??``,e.element.style.height=e.defaultHeight??``,a)try{window.localStorage.removeItem(o)}catch{}window.dispatchEvent(new CustomEvent(fh,{detail:{id:e.id}}))})}_setupInteractions(e){let t=!1,n=!1,r=0,i=0,a=0,o=0,s=s=>{if(s.button!==0)return;let c=s.target;c&&c!==e.closeBtn&&(c.closest(`.window-drag-handle`)||!c.closest(`button, input, select, textarea, a, label, canvas, .mini-orrery-container, .control-btn, .speedometer-interaction, .object-item, .object-toggle, .system-row, .system-slider-container, .tab-button, .window-tab, .lil-gui, .find-item, .mission-item, .mission-card, .track-item, .playlist-item, .model-preview, .window-resize-handle`))&&(t=!0,n=!1,r=s.clientX,i=s.clientY,a=e.x,o=e.y,this.bringToFront(e.id))},c=s=>{if(!t)return;if(!(s.buttons&1)){t=!1,n=!1,e.element.classList.remove(`is-dragging`),document.body.style.cursor=`default`;return}let c=s.clientX-r,l=s.clientY-i;if(!n){if(Math.hypot(c,l)<5)return;n=!0,e.element.classList.add(`is-dragging`),document.body.style.cursor=`grabbing`}if(n){let t=a+c,n=o+l,r=e.element.offsetWidth,i=e.element.offsetHeight,u=window.innerWidth,d=window.innerHeight,f=`none`,p=`none`;Math.abs(t-20)<20?(t=20,f=`left`):Math.abs(t-(u-r-20))<20&&(t=u-r-20,f=`right`);let m=f===`right`?54:20;Math.abs(n-m)<20?(n=m,p=`top`):Math.abs(n-(d-i-20))<20&&(n=d-i-20,p=`bottom`),e.x=t,e.y=n,e.userMoved=!0,e.snapState={x:f,y:p},e.element.style.transform=`translate3d(${e.x}px, ${e.y}px, 0)`,s.preventDefault()}},l=()=>{n&&(document.body.style.cursor=`default`,window.dispatchEvent(new CustomEvent(fh,{detail:{id:e.id}}))),e.element.classList.remove(`is-dragging`),t=!1,n=!1};e.element.addEventListener(`mousedown`,s),document.addEventListener(`mousemove`,c),document.addEventListener(`mouseup`,l),document.addEventListener(`pointercancel`,l),window.addEventListener(`blur`,l),e.closeBtn.addEventListener(`click`,t=>{t.stopPropagation(),this.hideWindow(e.id)}),e.element.addEventListener(`mousedown`,()=>{this.bringToFront(e.id)}),this._setupResizeObserver(e)}_setupResizeObserver(e){let t=new ResizeObserver(t=>{for(let n of t){let t=e.element.offsetWidth,n=e.element.offsetHeight,r=window.innerWidth,i=window.innerHeight,a=!1;e.snapState.x===`right`&&(e.x=r-t-20,a=!0),e.snapState.y===`bottom`?(e.y=i-n-20,a=!0):e.snapState.y===`top`&&e.snapState.x===`right`&&(e.y=54,a=!0),a&&(e.element.style.transform=`translate3d(${e.x}px, ${e.y}px, 0)`)}});t.observe(e.element),e.resizeObserver=t}_handleResize(){let e=window.innerWidth,t=window.innerHeight;for(let n of this.windows.values()){let r=!1,i=n.element.offsetWidth,a=n.element.offsetHeight;n.snapState.x===`right`&&(n.x=e-i-20,r=!0),n.snapState.y===`bottom`?(n.y=t-a-20,r=!0):n.snapState.y===`top`&&n.snapState.x===`right`&&(n.y=54,r=!0),r&&(n.element.style.transform=`translate3d(${n.x}px, ${n.y}px, 0)`)}}};function hh(e,t,n){let r=new ce,i=new L;r.params.Line.threshold=.5;let a=a=>{let o=n.getBoundingClientRect();i.x=(a.clientX-o.left)/o.width*2-1,i.y=-((a.clientY-o.top)/o.height)*2+1,r.setFromCamera(i,e);let s=t.children.filter(e=>e.visible),c=r.intersectObjects(s,!1);if(c.length>0){let e=c[0].object.userData.id;if(e){let t=mh.getWindow(`explorer-window`);t&&(mh.showWindow(`explorer-window`),t.controller?.selectTab?.(`missions`));let n=new CustomEvent(`mission-selected`,{detail:{missionId:e}});window.dispatchEvent(n)}}};return n.addEventListener(`click`,a),()=>{n.removeEventListener(`click`,a)}}hp=gd;var gh=24,_h=2e3,eg=.35,tg=`whiterabbit:focus-changed`,X=null,ng=!1,rg=!1,ig=!1,ag=null,og=0,sg=new g,cg=new g,lg=new g,Z=new g,ug=new g,dg=new v,fg=new v,pg=new v,mg=new v,hg=!1,gg=0,_g=[];function e_(e){_g.includes(e)||_g.push(e)}function t_(){window.dispatchEvent(new CustomEvent(tg))}function n_(e,t,n,r){let i=new L;window.addEventListener(`mousedown`,e=>{e.button===2&&i.set(e.clientX,e.clientY)}),window.addEventListener(`mouseup`,a=>{if(!rg&&a.button===2&&X&&i.distanceTo(new L(a.clientX,a.clientY))<5){let i=p_(a.clientX,a.clientY,e,t,n,r);i&&(i.mesh===X.mesh?c_(e,t):l_(i.mesh,e,t))}}),window.addEventListener(`dblclick`,i=>{if(rg)return;let a=i.target;if(a&&a.tagName!==`CANVAS`)return;let o=p_(i.clientX,i.clientY,e,t,n,r);if(o)i_(o,e,t);else{let n=au(i.clientX,i.clientY,e,28);n?iu(n.id,t):X&&u_(t)}}),window.addEventListener(`keydown`,e=>{e.defaultPrevented||e.key===`Escape`&&(tu(),gl(),X&&u_(t))})}function r_(e,t){let n=performance.now();if(ig){if(X&&X.type!==`star`){let e=null;if(X.type===`probe`&&X.data&&X.data.id){let t=nm(X.data.id,V.date);t&&(e=t.position)}else e=Q(X.mesh,t);if(e){let t=e.x-Z.x,n=e.y-Z.y,r=e.z-Z.z,i=t*t+n*n+r*r;i>0&&i<1e12&&(Z.x+=t,Z.y+=n,Z.z+=r,lg.x+=t,lg.y+=n,lg.z+=r)}}let r=n-og,i=Math.min(r/_h,1),a=i<.5?2*i*i:1-(-2*i+2)**2/2,o=new g,s=new g,c=sg.distanceTo(lg),l=new g().subVectors(lg,Z),u=l.length();if(u>0&&(c>5e5||X?.type===`probe`&&c>u*100)){let e=l.clone().normalize(),t=Math.min(c*.25,u*95),n=Z.clone().addScaledVector(e,t);if(i<.48){let e=i/.48,t=e*e*(3-2*e);o.lerpVectors(sg,n,t),s.lerpVectors(cg,Z,Math.min(1,t*1.4))}else{let n=1-(1-(i-.48)/.52)**3,r=t*(u/t)**+n;o.copy(Z).addScaledVector(e,r),s.copy(Z)}}else o.lerpVectors(sg,lg,a),s.lerpVectors(cg,Z,a);if(t.setVirtualPosition&&t.setVirtualTarget?(t.setVirtualPosition(o),t.setVirtualTarget(s)):(e.position.copy(o),t.target.copy(s)),i>=1){if(ig=!1,X){if(X.type===`probe`&&X.data&&X.data.id){let e=nm(X.data.id,V.date);e?ug.copy(e.position):ug.copy(Q(X.mesh,t))}else ug.copy(Q(X.mesh,t));X.mesh.updateWorldMatrix(!0,!1),X.mesh.getWorldQuaternion(dg),hg=!0;let e=X.data;gg=X.type===`sun`?V.sunScale:(X.type===`planet`||X.type===`moon`)&&!e.isExoplanet?V.planetScale:0}t.resetMomentum&&t.resetMomentum(),t.enabled=!rg}}else if(X&&!ig){if(!X.mesh.visible){u_(t);return}let n;if(X.type===`probe`&&X.data&&X.data.id){let e=nm(X.data.id,V.date);n=e?e.position.clone():Q(X.mesh,t)}else n=Q(X.mesh,t);if(!rg&&X.type!==`probe`){let n=X.data,r=n.radius||5,i=1;X.type===`sun`?i=V.sunScale:X.type!==`planet`&&X.type!==`moon`||n.isExoplanet||(i=V.planetScale);let a=r*i,o=_c(X.mesh),s=!!o,c=0;c=t.getVirtualPosition&&t.getVirtualTarget?t.getVirtualPosition().distanceTo(t.getVirtualTarget()):e.position.distanceTo(t.target);let l=a*(s&&V.enableS2Terrain?1.007:1.05);if(o&&V.enableS2Terrain&&o.isS2Active()){let t=o.sampleSurfaceRadiusMultiplier(e);if(t){let e=120/t.meanRadiusMeters;l=a*(t.surfaceMult+e)}}if(t.minDistance!==void 0&&(t.minDistance=l),c>0&&c<l&&t.getVirtualPosition&&t.getVirtualTarget&&t.setVirtualPosition){let e=t.getVirtualPosition(),n=t.getVirtualTarget(),r=e.clone().sub(n);r.lengthSq()>1e-24&&(r.normalize().multiplyScalar(l),t.setVirtualPosition(n.clone().add(r)),c=l)}let u=Math.max(0,c-l),d=Math.max(1e-5,u/Math.max(a,1e-12));if(t.scaleFactor!==void 0&&(t.scaleFactor=c<a*2?1+Math.min(.05,Math.max(8e-4,d*.14)):c<a*5?1.05:1.1),t.rotateSpeed!==void 0){let e=typeof window<`u`&&window.innerWidth<=768?.34:.5;t.rotateSpeed=d<1?Math.max(3e-4,e*Math.min(1,d*.72)):e}if(e instanceof C){let t=Math.max(u,Math.max(0,l-a),a*1e-6),n=u<a*.05?Math.min(1e-7,Math.max(1e-11,t*.05)):1e-7;Math.abs(e.near-n)>n*.15&&(e.near=n,e.updateProjectionMatrix())}}else e instanceof C&&e.near>1e-10&&(e.near=1e-10,e.updateProjectionMatrix());let r=new g().subVectors(n,ug);if(r.lengthSq()>0&&r.lengthSq()<1e6){if(t.offsetVirtualCamera)t.offsetVirtualCamera(r);else if(t.setVirtualPosition&&t.getVirtualPosition&&t.getVirtualTarget&&t.setVirtualTarget){let e=t.getVirtualPosition(),n=t.getVirtualTarget();e.add(r),n.add(r),t.setVirtualPosition(e),t.setVirtualTarget(n)}else e.position.add(r),t.target.add(r)}if(ug.copy(n),!rg&&X.type!==`probe`&&X.type!==`star`){let r=X.data;if(!r.isExoplanet){let i=X.type===`sun`?V.sunScale:V.planetScale;if(gg>0&&i>0&&Math.abs(i-gg)/gg>1e-4){let a=r.radius||5,o=a*gg,s=a*i,c=i/gg,l=s*(_c(X.mesh)&&V.enableS2Terrain?1.02:1.08),u=(t.getVirtualPosition?t.getVirtualPosition():e.position.clone()).clone().sub(n),d=u.length();if(d>0){let r=d;if(d<o*80?r=Math.max(d*c,l):d<l*1.4&&(r=l*1.4),Math.abs(r-d)>1e-12){u.multiplyScalar(r/d);let i=n.clone().add(u);if(t.setVirtualPosition&&t.setVirtualTarget?(t.setVirtualPosition(i),t.setVirtualTarget(n)):(e.position.copy(i),t.target.copy(n)),t.minDistance!==void 0&&(t.minDistance=l),e instanceof C){let t=Math.max(0,r-l),n=t>0&&t<1e-4?Math.max(1e-11,t*.08):1e-7;Math.abs(e.near-n)>n*.1&&(e.near=n,e.updateProjectionMatrix())}}}}gg=i}}if(X.mesh.updateWorldMatrix(!0,!1),X.mesh.getWorldQuaternion(fg),ng&&hg&&(pg.copy(dg).invert(),mg.copy(fg).multiply(pg).normalize(),Math.abs(mg.w)<.99999999999)){if(t.rotateVirtualCameraAroundTarget)t.rotateVirtualCameraAroundTarget(mg,n);else{let t=e.position.clone().sub(n).applyQuaternion(mg);e.position.copy(n).add(t),e.up.applyQuaternion(mg).normalize(),e.quaternion.premultiply(mg).normalize()}}dg.copy(fg),hg=!0}}function Q(e,t){if(typeof e.userData?.getVirtualPosition==`function`)return e.userData.getVirtualPosition();let n=new g;return e.getWorldPosition(n),t.localToWorld?t.localToWorld(n):n}function i_(e,t,n,r=eg,i){if(!e)return;X&&X!==e&&(f_(X),ng=!1),X=e,hg=!1,gg=0,_t(e);let a=!!e.data.isExoplanet,o;if(e.type!==`probe`&&e.type!==`star`&&!a){d_(X);let t=e.data;t.name&&nn.loadHighRes(t.name)}if(e.type===`probe`&&e.data&&e.data.id){let t=nm(e.data.id,V.date);o=t?t.position.clone():Q(e.mesh,n)}else o=Q(e.mesh,n);let s=e.data,c=s.radius||5,l=1;e.type===`sun`?l=V.sunScale:e.type!==`planet`&&e.type!==`moon`||s.isExoplanet||(l=V.planetScale);let u=c*l,d=t.fov*Math.PI/180,f=u/Math.sin(d*r/2),p;if(e.type===`probe`&&(f=Math.max(f,u*4.5)),H.log(`Focus Debug:`,{name:e.data.name,radius:c,currentScale:l,visualRadius:u,calcDistance:f,screenFraction:r}),e.type===`probe`){let t=nm(e.data.id,V.date),n=new g(0,0,1);t?.direction&&n.copy(t.direction);let r=new g(0,1,0);Math.abs(n.dot(r))>.99&&r.set(1,0,0);let i=new g().crossVectors(n,r).normalize(),a=new g().crossVectors(i,n).normalize(),o=f*.85,s=f*.45,c=f*.28;p=n.clone().multiplyScalar(-o).addScaledVector(i,s).addScaledVector(a,c)}else if(i&&i.lengthSq()>1e-12)p=i.clone().normalize().multiplyScalar(f);else{let e=Math.PI/6;p=new g(f*Math.cos(e),f*Math.sin(e),f*Math.cos(e))}n.getVirtualPosition&&n.getVirtualTarget?(sg.copy(n.getVirtualPosition()),cg.copy(n.getVirtualTarget())):(sg.copy(t.position),cg.copy(n.target)),lg.copy(o).add(p),Z.copy(o),ig=!0,og=performance.now(),n.enabled=!1,n.enablePan!==void 0&&(n.enablePan=!1),n.scaleFactor!==void 0&&(n.scaleFactor=e.type===`probe`?1.02:1.1),n.rotateSpeed!==void 0&&(n.rotateSpeed=.5);let m=e.data.name||`Object`;n.minDistance!==void 0&&(e.type===`probe`?(n.minDistance=Math.max(u*1.6,3.2e-9),t instanceof C&&t.near>1e-10&&(t.near=1e-10,t.updateProjectionMatrix())):n.minDistance=u*(_c(e.mesh)&&V.enableS2Terrain?1.007:1.05)),$(m),t_()}function a_(e){return!(!X||!ng||e&&X.mesh!==e)}function o_(e,t=!1){if(!X)ng=!1,t_();else{if(ng=e,e){X.mesh.updateWorldMatrix(!0,!1),X.mesh.getWorldQuaternion(dg),hg=!0;let e=X.data;gg=X.type===`sun`?V.sunScale:(X.type===`planet`||X.type===`moon`)&&!e.isExoplanet?V.planetScale:0}if(!t){let t=X.data.name||`Object`;$(e?`${t===`Earth`?`Geostationary`:`Stationary`} Lock: ${t}`:`Free Orbit: ${t}`)}t_()}}function s_(e,t,n){if(X&&X.mesh===e.mesh)return o_(!ng),ng;i_(e,t,n),ng=!0,e.mesh.updateWorldMatrix(!0,!1),e.mesh.getWorldQuaternion(dg),hg=!0;let r=e.data.name||`Object`;return $(`${r===`Earth`?`Geostationary`:`Stationary`}: ${r}`),t_(),!0}function c_(e,t){if(!X)return;let n=Q(X.mesh,t),r;r=t.getVirtualTarget?t.getVirtualTarget():t.target.clone(),new g().subVectors(r,n).lengthSq()<1e-4||(t.getVirtualPosition?sg.copy(t.getVirtualPosition()):sg.copy(e.position),cg.copy(r),lg.copy(sg),Z.copy(n),og=performance.now(),ig=!0,t.enabled=!1,t.scaleFactor!==void 0&&X.type===`probe`&&(t.scaleFactor=1.02),t.rotateSpeed!==void 0&&(t.rotateSpeed=.05),$(`View Recentered`))}function l_(e,t,n){let r=Q(e,n);n.getVirtualPosition&&n.getVirtualTarget?(sg.copy(n.getVirtualPosition()),cg.copy(n.getVirtualTarget())):(sg.copy(t.position),cg.copy(n.target)),lg.copy(sg),Z.copy(r),og=performance.now(),ig=!0,n.enabled=!1,$(`Looking at Target`)}function u_(e,t=!1){X&&=(f_(X),null),hg=ng=!1,gg=0,t_(),e.enabled=!rg,e.enablePan!==void 0&&(e.enablePan=!0),e.scaleFactor!==void 0&&(e.scaleFactor=1.1),e.rotateSpeed!==void 0&&(e.rotateSpeed=1),e.minDistance!==void 0&&(e.minDistance=0);let n=[e.object,e._realCamera];for(let e of n)e instanceof C&&e.near!==1e-7&&(e.near=1e-7,e.updateProjectionMatrix());t||$(`Focus mode deactivated`)}function d_(e){if(!e||!e.mesh||e.originalGeometry)return;let t=e.mesh.geometry;if(t?.userData?.isCutawayGeo||t?.userData?.preserveCustomShape)return;e.originalGeometry=t;let n=e.data.radius||(e.type===`sun`?4.65:5),r=new F(n,128,128);e.mesh.geometry=r}function f_(e){if(!e||!e.mesh||!e.originalGeometry)return;let t=e.mesh.geometry;t?.userData?.isCutawayGeo||(t.dispose(),e.mesh.geometry=e.originalGeometry),delete e.originalGeometry}function p_(e,t,n,r,i,a){let o=new ce,s=new L;s.x=e/window.innerWidth*2-1,s.y=-(t/window.innerHeight)*2+1,o.setFromCamera(s,n);let c=[],l=new Map;a&&(c.push(a),l.set(a.uuid,{mesh:a,data:{name:`Sun`,radius:4.65},type:`sun`})),i.forEach(e=>{e.mesh?.visible&&(c.push(e.mesh),l.set(e.mesh.uuid,{mesh:e.mesh,data:e.data,type:`planet`}),e.moons?.forEach(e=>{e.mesh?.visible&&(c.push(e.mesh),l.set(e.mesh.uuid,{mesh:e.mesh,data:e.data,type:`moon`}))}))});let u=[];for(let e of _g)for(let t of e())t.mesh?.visible&&(t.mesh.updateWorldMatrix(!0,!1),u.push(t),c.push(t.mesh),l.set(t.mesh.uuid,t));let d=o.intersectObjects(c,!1);if(d.length>0){let r=d[0].distance,i=l.get(d[0].object.uuid)||null;if(i&&!u.includes(i)&&u.length>0){let i=null,a=18,o=new g,s=new g;for(let c of u){if(c.mesh.getWorldPosition(o),o.distanceTo(n.position)>r*1.035||(s.copy(o).project(n),s.z<-1||s.z>1))continue;let l=(s.x*.5+.5)*window.innerWidth,u=(-s.y*.5+.5)*window.innerHeight,d=Math.hypot(e-l,t-u);d<a&&(a=d,i=c)}if(i)return i}return i}let f=null,p=gh,m=(r,i,a)=>{if(!r||!r.position||!r.visible)return;let o=new g;r.getWorldPosition(o);let s=o.clone().project(n);if(s.z>1||s.z<-1)return;let c=(s.x*.5+.5)*window.innerWidth,l=(-(s.y*.5)+.5)*window.innerHeight,u=e-c,d=t-l,m=Math.sqrt(u*u+d*d);m<p&&(p=m,f={mesh:r,data:i,type:a})};a&&m(a,{name:`Sun`,radius:4.65},`sun`),i.forEach(e=>{m(e.mesh,e.data,`planet`),e.moons?.forEach(e=>{m(e.mesh,e.data,`moon`)})});for(let e of u)m(e.mesh,e.data,e.type);return f}function $(e){let t=document.getElementById(`focus-notification`);t||(t=document.createElement(`div`),t.id=`focus-notification`,t.style.cssText=`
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
        `,document.body.appendChild(t)),t.textContent=e,t.style.opacity=`1`,ag!==null&&window.clearTimeout(ag),ag=window.setTimeout(()=>{t&&(t.style.opacity=`0`),ag=null},2100)}function m_(e){rg=e}function h_(){return ig}function g_(e){if(ig){if(ig=!1,X){if(X.type===`probe`&&X.data&&X.data.id){let t=nm(X.data.id,V.date);t?ug.copy(t.position):ug.copy(Q(X.mesh,e))}else ug.copy(Q(X.mesh,e));X.mesh.updateWorldMatrix(!0,!1),X.mesh.getWorldQuaternion(dg),hg=!0;let t=X.data;gg=X.type===`sun`?V.sunScale:(X.type===`planet`||X.type===`moon`)&&!t.isExoplanet?V.planetScale:0}e.resetMomentum?.(),e.enabled=!rg}}function __(e,t){if(!X||X.type===`probe`||X.type===`star`)return null;let n=X.data,r=n.radius||5,i=1;X.type===`sun`?i=V.sunScale:X.type!==`planet`&&X.type!==`moon`||n.isExoplanet||(i=V.planetScale);let a=Math.max(r*i,1e-12),o=Q(X.mesh,t),s=(t.getVirtualPosition?t.getVirtualPosition():e.position.clone()).clone().sub(o),c=s.length(),l=c>1e-12?s.clone().divideScalar(c):new g(0,1,0),u=_c(X.mesh),d=!!u,f=X.type===`sun`?69634e4:typeof n.radius==`number`&&n.radius>0?n.radius*6371e3:6371e3,p=a*(d&&V.enableS2Terrain?1.001:1.01);if(u&&V.enableS2Terrain&&u.isS2Active()){let t=u.sampleSurfaceRadiusMultiplier(e);t&&(f=t.meanRadiusMeters,p=a*t.surfaceMult)}else{let e=n.realRadiusKm;typeof e==`number`&&e>0&&(f=e*1e3)}let m=Math.max(0,c-p),h=m/a*f;return{bodyCenter:o,visualRadius:a,localSurfaceRadius:p,meanRadiusMeters:f,altitudeScene:m,altitudeMeters:h,surfaceNormal:l,hasS2Globe:d}}function e1(){return X!==null}function t1(){return X}export{tl as $,gp as A,er as At,gl as B,mt as Bt,uh as C,ar as Ct,eh as D,lr as Dt,nh as E,sr as Et,ad as F,on as Ft,hl as G,H as Gt,ml as H,tn as Ht,rd as I,gn as It,el as J,V as Jt,nu as K,ot as Kt,fl as L,fn as Lt,rm as M,mn as Mt,ef as N,un as Nt,sm as O,_n as Ot,gd as P,dn as Pt,hc as Q,al as R,nn as Rt,lh as S,dr as St,th as T,cr as Tt,au as U,gt as Ut,iu as V,ft as Vt,ol as W,dt as Wt,rs as X,_c as Y,gc as Z,hh as _,ni as _t,t1 as a,eo as at,dh as b,fr as bt,e1 as c,oi as ct,m_ as d,si as dt,ts as et,o_ as f,ci as ft,r_ as g,ai as gt,s_ as h,fi as ht,i_ as i,to as it,im as j,tr as jt,am as k,pn as kt,a_ as l,ui as lt,$ as m,pi as mt,g_ as n,oo as nt,__ as o,W as ot,n_ as p,mi as pt,fc as q,it as qt,u_ as r,ro as rt,h_ as s,ei as st,tg as t,ho as tt,e_ as u,li as ut,fh as v,ii as vt,ih as w,or as wt,mh as x,ur as xt,ph as y,_r as yt,su as z,pt as zt};