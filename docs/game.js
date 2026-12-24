// The World Beyond: a Three.js fantasy learning adventure with Go practice challenges.
import * as THREE from "three";
import { GLTFLoader } from "./lib/loaders/GLTFLoader.js";
import { createWorkshop, createWorkshopUI } from "./workshop.js?v=2";
import { workshopTargetAt, markerUnlocked } from "./workshop-rules.js?v=2";
import { openReadingLibrary, setLibraryEntryHandler } from "./library.js?v=2";
import { createLibraryDoor, nearLibraryDoor, LIBRARY_DOOR } from "./library-door.js?v=1";

const $ = id => document.getElementById(id);
const GAP = 26, N = CHAMBERS.length;
const gateZ = i => -GAP*(i+1);
const END = gateZ(N-1) - 30;   // great hall
const state = { language: "go", address: "", solved: 0, open: false, playing: false, save: false, coins: 0, health: 3, invulnerableUntil: 0, hurtUntil: 0, wallTrialDone:false,
  keys: new Set(), firstKeys: new Set(), codeKeys: new Set(), submitted: new Set(), seen: new Set(), learned: new Set(), stay: false, won: false, offering:false, learning:false, challenge:false, expedition:false, challengeLevel:"beginner", hintActive:false };
const cam = { x: 0, y: 2.3, z: 6, yaw: 0, pitch: -0.04 };
let chestCameraBlend = 0;
const keys = {};

let renderer;
try{renderer=new THREE.WebGLRenderer({canvas:$("view"),antialias:true,powerPreference:"high-performance"});}
catch(error){const loading=$("loading");if(loading)loading.textContent="WebGL could not start on this browser or device. Try updating your browser or graphics driver.";throw error;}
// Restore the original shadow setup for the scene’s crisp lighting and depth.
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 220);
camera.rotation.order = "YXZ";
scene.fog = new THREE.Fog(0x183b35, 48, 168);
scene.add(new THREE.HemisphereLight(0xd5e8d7, 0x263c32, 1.18));
const fillLight = new THREE.DirectionalLight(0x9bcfc1, 0.42);
fillLight.position.set(18, 16, -24);
scene.add(fillLight);
const sun = new THREE.DirectionalLight(0xffdfaa, 2.15);
sun.castShadow = true;
sun.shadow.mapSize.set(512, 512);
Object.assign(sun.shadow.camera, { left: -28, right: 28, top: 28, bottom: -28, far: 90 });
scene.add(sun, sun.target);

const rnd = k => { const x = Math.sin(k*91.7)*4375.85; return x - Math.floor(x); };
const color = c => new THREE.Color().setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace);
function add(geo, mat, x, y, z, parent = scene) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m;
}
const matte = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.84 });
// Gently refine imported model materials without replacing or rebuilding any geometry.
function polishModelMaterials(root, modelName) {
  root.traverse(mesh => {
    if (!mesh.isMesh || !mesh.material) return;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of materials) {
      if (!material.isMeshStandardMaterial && !material.isMeshPhysicalMaterial) continue;
      const label = (modelName + " " + mesh.name + " " + material.name).toLowerCase();
      if (/gold|brass|coin|key|metal|trim|iron/.test(label)) {
        material.metalness = Math.max(material.metalness || 0, /gold|brass|coin|key/.test(label) ? 0.78 : 0.62);
        material.roughness = Math.min(Math.max(material.roughness || 0.3, 0.2), 0.34);
      } else if (/wood|chest|barrel|crate|door/.test(label)) {
        material.metalness = Math.min(material.metalness || 0, 0.16);
        material.roughness = Math.min(0.78, Math.max(0.48, material.roughness || 0.62));
      } else if (/stone|rock|wall|castle|tower|pillar/.test(label)) {
        material.metalness = Math.min(material.metalness || 0, 0.12);
        material.roughness = Math.max(material.roughness || 0, 0.72);
      } else if (/tree|leaf|grass|bush|plant/.test(label)) {
        material.metalness = 0;
        material.roughness = Math.max(material.roughness || 0, 0.78);
      } else {
        material.roughness = Math.min(0.88, Math.max(0.34, material.roughness || 0.68));
      }
      material.envMapIntensity = 1.05;
    }
  });
}
const glow = c => new THREE.MeshBasicMaterial({ color: c });

// Sky dome that follows the player.
const sky = add(new THREE.SphereGeometry(205, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
  fragmentShader: `varying vec3 d; void main(){ float h = max(normalize(d).y, 0.0);
    vec3 c = mix(vec3(0.85,0.56,0.60), vec3(0.45,0.36,0.70), smoothstep(0.0,0.2,h));
    c = mix(c, vec3(0.08,0.12,0.32), smoothstep(0.15,0.7,h)); gl_FragColor = vec4(c,1.0); }`
}), 0, 0, 0);
sky.renderOrder = -1;
const starPos = [], starColors = [];
const starPalette = [0xffffff,0xffdf91,0x8eeeff,0xe6b6ff,0xffa9cc].map(c=>new THREE.Color(c));
for (let i = 0; i < 900; i++) {
  const a = rnd(i)*Math.PI*2, h = 0.2 + rnd(i+900)*0.8, r = Math.sqrt(1-h*h);
  starPos.push(Math.cos(a)*r*185, h*185, Math.sin(a)*r*185);
  const tint=starPalette[Math.floor(rnd(i+1800)*starPalette.length)];
  starColors.push(tint.r,tint.g,tint.b);
}
const starGeometry = new THREE.BufferGeometry();
starGeometry.setAttribute("position",new THREE.Float32BufferAttribute(starPos,3));
starGeometry.setAttribute("color",new THREE.Float32BufferAttribute(starColors,3));
const stars = new THREE.Points(starGeometry,new THREE.PointsMaterial({color:0xffffff,vertexColors:true,size:2.1,fog:false,sizeAttenuation:false,transparent:true,opacity:.96}));
scene.add(stars);
const moon = add(new THREE.SphereGeometry(16, 24, 12), new THREE.MeshBasicMaterial({ color: 0xfff1d8, fog: false }), 0, 0, 0);

const seaGeo=new THREE.PlaneGeometry(900,900,24,24).rotateX(-Math.PI/2);
const seaMaterial=new THREE.MeshStandardMaterial({color:0x174f50,roughness:.28,metalness:.18});
seaMaterial.onBeforeCompile=shader=>{shader.uniforms.uSeaTime={value:0};seaMaterial.userData.shader=shader;shader.vertexShader="uniform float uSeaTime;\n"+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\ntransformed.y += sin(position.x*0.11+uSeaTime*0.9)*0.5+cos(position.z*0.09+uSeaTime*0.75)*0.5;");};
seaMaterial.customProgramCacheKey=()=>"odyssey-sea-wave-v1";
const sea=add(seaGeo,seaMaterial,0,-11,0);

// ---- models ----
const HEX = ["building_castle_blue","building_castle_red","building_tower_A_blue","building_tower_A_red","building_tower_B_blue",
  "building_windmill_blue","building_well_blue","building_home_A_blue","building_church_blue","tree_single_A","tree_single_B",
  "trees_A_medium","trees_B_small","rock_single_A","rock_single_C","mountain_A_grass_trees","mountain_B_grass_trees","cloud_big"];
const DUN = ["chest","chest_gold","key","torch_lit","pillar_decorated","wall","wall_doorway",
  "wall_archedwindow_open","shelf_large","coin","coin_stack_large","barrel_large","crates_stacked","candle_triple","table_long_decorated_A"];
const models = {}, modelBounds = {};
async function loadModels() {
  const loader = new GLTFLoader();
  const all = [...HEX.map(n => [n, n+".gltf"]), ...DUN.map(n => [n, n+".glb"])];
  let done = 0, nextAsset = 0;
  // Limit simultaneous GLTF parsing to avoid startup memory/CPU spikes on integrated GPUs.
  const workerCount = Math.min(4, all.length);
  await Promise.all(Array.from({length:workerCount}, async()=>{
    while(nextAsset < all.length){
      const [name,file] = all[nextAsset++]; 
      let model;
    try{model=(await loader.loadAsync("assets/"+file)).scene;}
    catch(err){
      console.warn("Using a lightweight fallback for missing asset:",file,err);
      model=new THREE.Group();
      const fallbackMat=new THREE.MeshStandardMaterial({color:name.includes("castle")?0x9a8061:name.includes("tree")?0x426b49:0x8b8175,roughness:.86});
      const body=new THREE.Mesh(new THREE.BoxGeometry(1.4,1.4,1.4),fallbackMat);body.position.y=.7;model.add(body);
      if(name.includes("castle")||name.includes("tower")){const roof=new THREE.Mesh(new THREE.ConeGeometry(1.05,1.25,5),new THREE.MeshStandardMaterial({color:0x7b293d,roughness:.7}));roof.position.y=2;model.add(roof);}
      if(name.includes("tree")){body.geometry=new THREE.CylinderGeometry(.12,.2,1.5,6);body.position.y=.75;const crown=new THREE.Mesh(new THREE.ConeGeometry(.9,2.1,7),fallbackMat);crown.position.y=2.2;model.add(crown);}
    }
    polishModelMaterials(model,name);
    model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});
      models[name]=model; modelBounds[name]=new THREE.Box3().setFromObject(model); $("loading").textContent=`Building the world... ${Math.round(++done/all.length*100)}%`;
    }
  }));
  // Load the optional bat in the background so it cannot block world startup.
  loader.load("https://tevy.dev/models/bat/v1/lod1.glb", bat=>{batTemplate=bat;}, undefined,
    err=>console.warn("Optional animated bat asset could not be loaded:",err));
}
// Place a model so that it is `height` units tall and stands on y.
function place(name, x, y, z, height, rot = 0, parent = scene) {
  if(name==="pillar_decorated"){const empty=new THREE.Group();parent.add(empty);return empty;}
  const g = models[name].clone(true);
  const box = modelBounds[name] || new THREE.Box3().setFromObject(models[name]);
  const s = height / Math.max(0.001, box.max.y - box.min.y);
  g.scale.setScalar(s); g.rotation.y = rot; g.position.set(x, y - box.min.y*s, z);
  parent.add(g); return g;
}
const solids = [];                        // round colliders: [x, z, radius]
const realmPaletteMeshes = [], terrainMeshes = [], pathMeshes = [], goCourtyard = [], goHideObjects = [];
const prop = (name, x, z, h, rot, r = 0.8) => { solids.push([x, z, r]); return place(name, x, 0, z, h, rot); };

function island(x, y, z, r, depth, top) {
  const t = add(new THREE.CylinderGeometry(r, r*0.96, 0.8, 14), matte(top), x, y-0.4, z); t.receiveShadow = true;
  const cone=add(new THREE.ConeGeometry(r*0.96, depth, 11), matte(0x55406a), x, y-0.8-depth/2, z);cone.rotation.x=Math.PI;
  realmPaletteMeshes.push({mesh:t,original:top},{mesh:cone,original:0x55406a}); terrainMeshes.push(t,cone);
}
function beam(x, z, c, h = 9) {
  return add(new THREE.CylinderGeometry(0.22, 0.38, h, 12, 1, true), new THREE.MeshBasicMaterial(
    { color: c, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }), x, h/2, z);
}
const gates = [], gateLocks = [], gateUnlockAnimations = [], keyItems = [], coins = [], spin = [], flames = [], learningScrolls = [];
const gateOpeningOrbs=[];
const royalFireflySets=[];
const gateOrbGeometry=new THREE.SphereGeometry(.052,8,6);

const keyCollecting = new Map();
const treasureChests = [], treasureChestCoins = [], chestKeyAnimations = [], rewardKeyAnimations = [];
const proximityLights=[];
function registerProximityLight(light,x,z,radius=24){proximityLights.push({light,x,z,radius});return light;}
let carriedKeyKind = null;
const rewardCoinGeometry = new THREE.CylinderGeometry(.15,.15,.05,12);
const rewardCoinMaterial = new THREE.MeshStandardMaterial({color:0xffd15c,metalness:.86,roughness:.23,emissive:0x5b3207,emissiveIntensity:.22});
const pathTileGeometry=new THREE.BoxGeometry(3.6,0.12,1.6);
const pathTileMaterials=[matte(0xa79cae),matte(0xb9aeb8)];
const pathTileDummy=new THREE.Object3D();
const palaceDoors = []; let palaceDoorProgress = 0, palaceDoorTarget = 0, palaceBlocker = -1;
const hazardWheels = [], flyingBats = [], batMixers = []; let batTemplate=null, damageOverlay, healthHud;
const pythonRealmDecor = [], goRealmDecor = [], pythonCommonDecor = [];
let treasureGlow;
const GROUND = [0x356b4d, 0x477b55, 0x65745b, 0x2e624c, 0x7d765d, 0x536d68, 0x526b60, 0x66745d];

function buildSpikeWheel(z,index){
  const rig=new THREE.Group();scene.add(rig);
  const iron=new THREE.MeshStandardMaterial({color:0x17191e,metalness:.9,roughness:.24}),worn=new THREE.MeshStandardMaterial({color:0x5d626a,metalness:.82,roughness:.3}),crimson=new THREE.MeshStandardMaterial({color:0x651b29,metalness:.72,roughness:.28,emissive:0x43000b,emissiveIntensity:.65});
  const wheel=new THREE.Group();rig.add(wheel);
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(1.55,.23,14,40),iron));wheel.add(new THREE.Mesh(new THREE.TorusGeometry(.91,.13,10,32),worn));wheel.add(new THREE.Mesh(new THREE.TorusGeometry(.57,.075,8,28),crimson));
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.72,16),crimson);hub.rotation.x=Math.PI/2;wheel.add(hub);const axle=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,1.05,12),worn);axle.rotation.x=Math.PI/2;wheel.add(axle);
  for(let n=0;n<20;n++){const angle=n*Math.PI/10,tooth=new THREE.Mesh(new THREE.ConeGeometry(.19,.92,7),worn);tooth.position.set(Math.cos(angle)*1.68,Math.sin(angle)*1.68,0);tooth.rotation.z=angle-Math.PI/2;wheel.add(tooth);const bolt=new THREE.Mesh(new THREE.SphereGeometry(.075,8,6),crimson);bolt.position.set(Math.cos(angle)*1.2,Math.sin(angle)*1.2,.2);wheel.add(bolt);}
  for(let n=0;n<8;n++){const angle=n*Math.PI/4,blade=new THREE.Mesh(new THREE.ConeGeometry(.13,.72,6),iron);blade.position.set(Math.cos(angle)*.76,Math.sin(angle)*.76,.34);blade.rotation.z=angle-Math.PI/2;wheel.add(blade);}
  wheel.rotation.y=Math.PI/2;rig.position.set(0,1.9,z);const coreLight=new THREE.PointLight(0xd71935,1.25,6);coreLight.position.set(0,0,1.2);rig.add(coreLight);registerProximityLight(coreLight,0,z,22);
  hazardWheels.push({rig,wheel,z,phase:index*1.7,lastHit:0,chapter:index,cleared:false,warningActive:false});
}
function ensureDamageUI(){
  if(damageOverlay)return;
  damageOverlay=document.createElement("div");
  Object.assign(damageOverlay.style,{position:"fixed",inset:"0",pointerEvents:"none",zIndex:"14",background:"radial-gradient(ellipse, transparent 35%, rgba(150,0,18,.72) 100%)",opacity:"0",transition:"opacity .16s"});
  document.body.appendChild(damageOverlay);
  healthHud=document.createElement("div");
  Object.assign(healthHud.style,{position:"fixed",top:"18px",left:"50%",transform:"translateX(-50%)",zIndex:"15",padding:"8px 15px",borderRadius:"20px",background:"rgba(20,12,18,.72)",color:"#ffe4d0",font:"700 14px system-ui",letterSpacing:"2px",pointerEvents:"none"});
  document.body.appendChild(healthHud);
}
function setWheelDangerScreen(active){
  ensureDamageUI();
  damageOverlay.style.background=active
    ?"linear-gradient(135deg,rgba(115,0,10,.42),rgba(185,12,24,.48) 48%,rgba(92,0,8,.54))"
    :"radial-gradient(ellipse, transparent 35%, rgba(150,0,18,.72) 100%)";
  damageOverlay.style.opacity=active?".62":"0";
}
function hurt(source){
  const now=performance.now();
  if(now<state.invulnerableUntil||!state.playing||state.open)return;
  state.health=Math.max(0,state.health-1);state.invulnerableUntil=now+1450;state.hurtUntil=now+420;
  ensureDamageUI();damageOverlay.style.opacity=".95";
  setTimeout(()=>{if(damageOverlay)damageOverlay.style.opacity="0";},190);
  healthHud.textContent="♥ ".repeat(state.health)+"♡ ".repeat(3-state.health);
  if(audio&&audio.state==="running"){
    const osc=audio.createOscillator(),gain=audio.createGain();osc.type="sawtooth";osc.frequency.setValueAtTime(145,now/1000);osc.frequency.exponentialRampToValueAtTime(48,now/1000+.28);gain.gain.setValueAtTime(.12,now/1000);gain.gain.exponentialRampToValueAtTime(.001,now/1000+.3);osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(now/1000+.31);
  }
  banner("You were hit!",source+" · Watch the trap and move around it.");
  if(state.health===0){state.open=true;state.playing=false;banner("You have been defeated","Restart the challenge to try again.");const panel=$("win");panel.querySelector("h2").textContent="The realm defeated you";panel.querySelectorAll("p")[0].textContent="YOUR ADVENTURE IS NOT OVER";panel.querySelectorAll("p")[1].textContent="The traps caught you. Start again and use the safe path.";panel.querySelector("#winGoldLine").hidden=true;$("again").textContent="Try again";panel.hidden=false;}
}
function buildIsland(i) {
  const z = gateZ(i), mid = z + GAP/2, c = color(CHAMBERS[i].color);
  island(0, 0, mid, 12.6, 13, GROUND[i]);
  // Batch alternating stone tiles into two GPU draw calls per island.
  const pathBatches=[
    new THREE.InstancedMesh(pathTileGeometry,pathTileMaterials[0],7),
    new THREE.InstancedMesh(pathTileGeometry,pathTileMaterials[1],6)
  ];
  const pathCounts=[0,0];
  for(let k=0;k<13;k++){
    const batch=k%2,mesh=pathBatches[batch];
    pathTileDummy.position.set(0,0.03,z+1+k*2);
    pathTileDummy.rotation.set(0,0,0);pathTileDummy.scale.set(1,1,1);pathTileDummy.updateMatrix();
    mesh.setMatrixAt(pathCounts[batch]++,pathTileDummy.matrix);
  }
  for(const mesh of pathBatches){
    mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();
    mesh.castShadow=false;mesh.receiveShadow=true;scene.add(mesh);pathMeshes.push(mesh);
  }
  if ([1,3,5,7].includes(i)) buildSpikeWheel(z + GAP*0.54, i);     // moving iron wheel trap
  if (batTemplate && [1,3,5,7].includes(i)) {
    const batGroup=new THREE.Group();batGroup.visible=false;scene.add(batGroup);
    const bat=batTemplate.scene.clone(true);batGroup.add(bat);
    const bounds=new THREE.Box3().setFromObject(bat),height=Math.max(.001,bounds.max.y-bounds.min.y);
    bat.scale.setScalar(5.2/height);
    batGroup.position.set(i%2?-5.8:5.8,2.7,z+13);
    batGroup.rotation.y=i%2?Math.PI:0;
    const mixer=new THREE.AnimationMixer(bat);
    const fly=batTemplate.animations.find(a=>/fly/i.test(a.name))||batTemplate.animations[0];
    if(fly)mixer.clipAction(fly).play();
    flyingBats.push({group:batGroup,mixer,homeX:batGroup.position.x,homeZ:batGroup.position.z,phase:i*1.9,lastHit:0,active:true,shrieked:false});
    batMixers.push(mixer);
  }
  for (const x of [-4.4, 4.4]) {                                   // gate towers and barrier
    prop(i%2 ? "building_tower_A_red" : "building_tower_A_blue", x*1.12, z, 8, 0, 1.6);
    place("torch_lit", x*0.62, 1.2, z+0.9, 1.3);
    flames.push(add(new THREE.SphereGeometry(0.14, 8, 6), glow(0xffb45a), x*0.62, 2.6, z+0.9));
  }
  // Two hinged gate leaves swing apart to reveal the garden beyond.
  const barrier = new THREE.Group(); scene.add(barrier); barrier.position.z=z; barrier.userData.openProgress=0;
  for(const side of [-1,1]){
    const hinge=new THREE.Group();hinge.position.set(side*3.2,0,0);barrier.add(hinge);
    add(new THREE.PlaneGeometry(3.2,5.6),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false}),-side*1.6,2.8,0,hinge);
    for(let k=0;k<4;k++){const x=-side*(3-k*.8);add(new THREE.BoxGeometry(.07,5.6,.07),glow(c),x,2.8,0,hinge);}
    add(new THREE.BoxGeometry(3.15,.1,.12),new THREE.MeshStandardMaterial({color:0xb99556,metalness:.65,roughness:.35}),-side*1.6,5.55,.04,hinge);
  }
  gates.push(barrier);
  // A monumental antique padlock: iron body, raised brass frame, shackle and two deep keyholes.
  const lockPair=new THREE.Group();scene.add(lockPair);lockPair.position.set(0,1.75,z+.34);lockPair.scale.setScalar(.42);
  const ironMat=new THREE.MeshStandardMaterial({color:0x252a30,metalness:.9,roughness:.29});
  const edgeMat=new THREE.MeshStandardMaterial({color:0x987044,metalness:.88,roughness:.24,emissive:0x241506});
  const brassMat=new THREE.MeshStandardMaterial({color:0xe4bd72,metalness:.9,roughness:.2,emissive:0x382006});
  const darkMat=new THREE.MeshStandardMaterial({color:0x090b0e,metalness:.35,roughness:.48});
  // The U-shaped shackle stays visibly seated in the lock until the key unlocks it.
  const shackleGroup=new THREE.Group();shackleGroup.position.set(0,1.02,.02);lockPair.add(shackleGroup);
  const shackle=new THREE.Mesh(new THREE.TorusGeometry(.57,.145,12,36,Math.PI),edgeMat);
  shackleGroup.add(shackle);
  const shackleCore=new THREE.Mesh(new THREE.TorusGeometry(.43,.075,10,32,Math.PI),ironMat);
  shackleCore.position.z=.015;shackleGroup.add(shackleCore);
  // Two hidden stems make the shackle read as a closed, connected padlock.
  for(const x of [-.57,.57]){
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.9,10),edgeMat);
    stem.position.set(x,-.4,0);shackleGroup.add(stem);
  }
  lockPair.userData.shackleGroup=shackleGroup;
  const back=new THREE.Mesh(new THREE.BoxGeometry(3.35,2.45,.2),edgeMat);back.position.z=-.13;lockPair.add(back);
  const body=new THREE.Mesh(new THREE.BoxGeometry(3.12,2.25,.34),ironMat);body.position.z=.015;lockPair.add(body);
  const innerFrame=new THREE.Mesh(new THREE.BoxGeometry(2.91,2.04,.12),brassMat);innerFrame.position.z=.205;lockPair.add(innerFrame);
  const face=new THREE.Mesh(new THREE.BoxGeometry(2.72,1.86,.1),ironMat);face.position.z=.28;lockPair.add(face);
  for(const lx of [0]){
    const bezel=new THREE.Mesh(new THREE.TorusGeometry(.31,.085,12,36),brassMat);bezel.position.set(lx,-.02,.37);lockPair.add(bezel);
    const hole=new THREE.Mesh(new THREE.CircleGeometry(.17,24),darkMat);hole.position.set(lx,.08,.39);lockPair.add(hole);
    const keyStem=new THREE.Mesh(new THREE.BoxGeometry(.19,.34,.055),darkMat);keyStem.position.set(lx,-.16,.39);lockPair.add(keyStem);
    const innerGlint=new THREE.Mesh(new THREE.TorusGeometry(.19,.025,8,28),edgeMat);innerGlint.position.set(lx,.08,.405);lockPair.add(innerGlint);
  }
  for(const x of [-1.36,1.36])for(const y of [-.88,.88]){
    const bolt=new THREE.Mesh(new THREE.CylinderGeometry(.105,.105,.07,12),brassMat);bolt.rotation.x=Math.PI/2;bolt.position.set(x,y,.34);lockPair.add(bolt);
    const slot=new THREE.Mesh(new THREE.BoxGeometry(.11,.025,.018),darkMat);slot.position.set(x,y,.39);lockPair.add(slot);
  }
  const crest=new THREE.Mesh(new THREE.OctahedronGeometry(.24,1),brassMat);crest.position.set(0,.68,.39);lockPair.add(crest);
  const lowerMark=new THREE.Mesh(new THREE.BoxGeometry(.9,.055,.035),edgeMat);lowerMark.position.set(0,-.78,.36);lockPair.add(lowerMark);
  gateLocks.push(lockPair);
  for (const s of [-1, 1]) for (let x = 6.6; x <= 11; x += 2.2)    // tree line closing the sides of the gate
    place("trees_A_medium", s*x, 0, z, 3.4, x*3);

  const side = i%2 ? 1 : -1;                                       // the hidden key
  const kx = side*6.4, kz = z + 13;
  const key = place("key", kx, 1.2, kz, 1.3); applyKeyFinish(key,"first"); key.rotation.z = 0;
  const light = beam(kx, kz, 0xffd45c, 10); light.material.opacity=0.28;
  // Rounded fireflies replace square-rendered Points around the grey key.
  const keyHalo=new THREE.Group();keyHalo.position.set(kx,1.2,kz);keyHalo.userData.fireflies=[];
  const greyCoreGeo=new THREE.SphereGeometry(.026,9,7),greyInnerGeo=new THREE.SphereGeometry(.075,10,8),greyOuterGeo=new THREE.SphereGeometry(.12,10,8);
  for(let n=0;n<10;n++){
    const a=n*2.399963229728653,r=.48+(n%3)*.12;
    const orb=new THREE.Group();
    orb.position.set(Math.cos(a)*r,.9+Math.sin(n*1.71)*.34,Math.sin(a)*r);
    const outer=new THREE.Mesh(greyOuterGeo,new THREE.MeshBasicMaterial({color:0xffd45c,transparent:true,opacity:.055,blending:THREE.AdditiveBlending,depthWrite:false}));
    const inner=new THREE.Mesh(greyInnerGeo,new THREE.MeshBasicMaterial({color:0xffdf78,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false}));
    const core=new THREE.Mesh(greyCoreGeo,new THREE.MeshBasicMaterial({color:0xffefb4}));
    orb.add(outer,inner,core);keyHalo.add(orb);
    keyHalo.userData.fireflies.push({orb,outer,inner,phase:n*1.31});
  }
  scene.add(keyHalo);
  const keySpark=new THREE.PointLight(0xffd45c,2.2,9);keySpark.position.set(kx,2.2,kz);scene.add(keySpark);
  keyItems.push({ x: kx, z: kz, key, light, halo:keyHalo, spark:keySpark, baseY:key.position.y, baseScale:key.scale.clone() });
  // Python-only treasure chest, reusing the final hall gold chest model.
  // Keep each chest beside the path, with a clear front-facing interaction lane.
  const chestX=-side*4.25, chestZ=z+10.2;
  const chestGroup=new THREE.Group();chestGroup.visible=false;chestGroup.userData.sharedTreasure=true;scene.add(chestGroup);pythonRealmDecor.push(chestGroup);
  add(new THREE.CylinderGeometry(.72,.8,.16,12),new THREE.MeshStandardMaterial({color:0xb78b49,metalness:.68,roughness:.3}),chestX,.08,chestZ,chestGroup);
  // Lightweight custom treasure chest: fixed base + a real hinged lid.
  const chestModel=new THREE.Group();chestModel.position.set(chestX,.16,chestZ);chestGroup.add(chestModel);
  const wood=new THREE.MeshStandardMaterial({color:0x4b2b20,roughness:.55,metalness:.08});
  const woodLight=new THREE.MeshStandardMaterial({color:0x805138,roughness:.5,metalness:.1});
  const goldTrim=new THREE.MeshStandardMaterial({color:0xe5bd70,metalness:.9,roughness:.2,emissive:0x382208,emissiveIntensity:.13});
  const darkIron=new THREE.MeshStandardMaterial({color:0x202a2b,metalness:.86,roughness:.27});
  const base=new THREE.Mesh(new THREE.BoxGeometry(1.62,.76,1.12),wood);base.position.y=.43;chestModel.add(base);
  const frontPanel=new THREE.Mesh(new THREE.BoxGeometry(1.34,.48,.045),woodLight);frontPanel.position.set(0,.44,.585);chestModel.add(frontPanel);
  for(const x of [-.77,.77]){const band=new THREE.Mesh(new THREE.BoxGeometry(.095,.83,1.17),goldTrim);band.position.set(x,.43,0);chestModel.add(band);}
  for(const y of [.12,.78]){const band=new THREE.Mesh(new THREE.BoxGeometry(1.65,.065,1.16),goldTrim);band.position.y=y;chestModel.add(band);}
  const lockPlate=new THREE.Mesh(new THREE.BoxGeometry(.4,.46,.07),goldTrim);lockPlate.position.set(0,.51,.63);chestModel.add(lockPlate);
  const lockFace=new THREE.Mesh(new THREE.BoxGeometry(.29,.34,.055),darkIron);lockFace.position.set(0,.49,.69);chestModel.add(lockFace);
  const lockBezel=new THREE.Mesh(new THREE.TorusGeometry(.17,.035,8,28),goldTrim);lockBezel.position.set(0,.49,.728);chestModel.add(lockBezel);
  const keyholeTop=new THREE.Mesh(new THREE.CircleGeometry(.052,16),new THREE.MeshBasicMaterial({color:0x080d10}));keyholeTop.position.set(0,.53,.735);chestModel.add(keyholeTop);
  const keyholeSlot=new THREE.Mesh(new THREE.BoxGeometry(.052,.13,.018),new THREE.MeshBasicMaterial({color:0x080d10}));keyholeSlot.position.set(0,.435,.738);chestModel.add(keyholeSlot);
  const lockGem=new THREE.Mesh(new THREE.OctahedronGeometry(.095,1),new THREE.MeshStandardMaterial({color:0x79eff0,metalness:.72,roughness:.18,emissive:0x075d66,emissiveIntensity:.36}));lockGem.position.set(0,.79,.68);chestModel.add(lockGem);
  const rivetMat=new THREE.MeshStandardMaterial({color:0xeac980,metalness:.9,roughness:.23});
  for(const x of [-.57,.57])for(const y of [.24,.65]){
    const rivet=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),rivetMat);rivet.position.set(x,y,.625);chestModel.add(rivet);
  }
  for(const x of [-.58,.58]){
    const hinge=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.24,8),goldTrim);hinge.rotation.z=Math.PI/2;hinge.position.set(x,.79,-.5);chestModel.add(hinge);
  }
  const lidPivot=new THREE.Group();lidPivot.position.set(0,.79,-.51);chestModel.add(lidPivot);
  const lid=new THREE.Mesh(new THREE.BoxGeometry(1.68,.42,1.16),wood);lid.position.set(0,.16,.56);lidPivot.add(lid);
  const lidTop=new THREE.Mesh(new THREE.BoxGeometry(1.48,.055,.94),woodLight);lidTop.position.set(0,.385,.56);lidPivot.add(lidTop);
  for(const x of [-.79,.79]){const band=new THREE.Mesh(new THREE.BoxGeometry(.09,.46,1.18),goldTrim);band.position.set(x,.16,.56);lidPivot.add(band);}
  const lidRidge=new THREE.Mesh(new THREE.BoxGeometry(1.5,.06,.07),goldTrim);lidRidge.position.set(0,.41,.56);lidPivot.add(lidRidge);
  const insideKey=makeRoyalKey("gold");insideKey.scale.setScalar(.96);insideKey.position.set(0,.865,.02);insideKey.rotation.set(Math.PI/2,0,0);chestModel.add(insideKey);
  // A warm, visible treasure glow rises from the chest when its lid opens.
  const treasureAuraMaterial=new THREE.MeshBasicMaterial({color:0xffc83f,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  const treasureAura=new THREE.Mesh(new THREE.SphereGeometry(.72,16,12),treasureAuraMaterial);
  treasureAura.position.set(0,1.04,.05);treasureAura.scale.set(1.34,.68,1.08);chestModel.add(treasureAura);
  const treasureBeamMaterial=new THREE.MeshBasicMaterial({color:0xffd45a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  const treasureBeam=new THREE.Mesh(new THREE.CylinderGeometry(.12,.5,1.48,16,1,true),treasureBeamMaterial);
  treasureBeam.position.set(0,1.34,.02);chestModel.add(treasureBeam);
  const keyLight=new THREE.PointLight(0xffc653,.35,4.8);keyLight.position.set(0,1.08,.34);chestModel.add(keyLight);
  const promptCanvas=document.createElement("canvas");promptCanvas.width=640;promptCanvas.height=112;
  const promptCtx=promptCanvas.getContext("2d");
  promptCtx.fillStyle="rgba(25,17,10,.88)";promptCtx.beginPath();promptCtx.roundRect(8,8,624,96,24);promptCtx.fill();
  promptCtx.strokeStyle="#f4cc75";promptCtx.lineWidth=5;promptCtx.stroke();
  promptCtx.fillStyle="#ffe3a0";promptCtx.font="bold 30px Georgia";promptCtx.textAlign="center";promptCtx.textBaseline="middle";
  promptCtx.fillText("PICK THE KEY",320,56);
  const promptTexture=new THREE.CanvasTexture(promptCanvas);promptTexture.colorSpace=THREE.SRGBColorSpace;
  const keyPrompt=new THREE.Sprite(new THREE.SpriteMaterial({map:promptTexture,transparent:true,depthTest:false}));
  keyPrompt.position.set(0,1.55,.08);keyPrompt.scale.set(2.65,.47,1);keyPrompt.visible=false;chestModel.add(keyPrompt);
  const chestBaseY=chestModel.position.y;
  const chestHalo=add(new THREE.TorusGeometry(.92,.028,6,18),new THREE.MeshBasicMaterial({color:0xffd45c,transparent:true,opacity:.52}),chestX,.05,chestZ,chestGroup);chestHalo.rotation.x=Math.PI/2;
  // A thin floor ring marks the exact no-entry edge of the chest interaction space.
  const chestBoundary=add(new THREE.TorusGeometry(2.02,.018,5,40),new THREE.MeshBasicMaterial({color:0xd9bc79,transparent:true,opacity:.42,depthWrite:false}),chestX,.035,chestZ,chestGroup);chestBoundary.rotation.x=Math.PI/2;
  const chestLight=new THREE.PointLight(0xffc84c,.85,6);chestLight.position.set(chestX,1.9,chestZ);chestGroup.add(chestLight);registerProximityLight(chestLight,chestX,chestZ,22);
  const rewardCoins=[];
  for(let rewardIndex=0;rewardIndex<3;rewardIndex++){
    const offset=(rewardIndex-1)*.52,coinX=chestX+offset,coinZ=chestZ+1.02;
    const coinGroup=new THREE.Group();coinGroup.visible=false;coinGroup.position.set(coinX,1.12,coinZ);chestGroup.add(coinGroup);
    const coinMesh=new THREE.Mesh(rewardCoinGeometry,rewardCoinMaterial);coinMesh.scale.setScalar(.82);coinMesh.rotation.x=Math.PI/2;coinGroup.add(coinMesh);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(.12,.014,5,14),rewardCoinMaterial);rim.position.z=.028;coinGroup.add(rim);
    const reward={x:coinX,z:coinZ,group:coinGroup,baseY:1.12,phase:rewardIndex+i*.7,popStarted:0,popStartY:1.92};
    rewardCoins.push(reward);treasureChestCoins.push(reward);
  }
  treasureChests.push({index:i,x:chestX,z:chestZ,group:chestGroup,model:chestModel,lidPivot,insideKey,keyPrompt,treasureAura,treasureBeam,keyLight,baseModelY:chestBaseY,halo:chestHalo,boundary:chestBoundary,light:chestLight,coins:rewardCoins,opened:false,opening:false,openProgress:0,unlocking:false,openingAt:0,rewardSolved:false,rewardPrompted:false});

  for (let k = 0; k < 5; k++) {                                    // coins
    const x = Math.sin(k*1.7+i)*0.9, cz = z + 4 + k*4.2;
    const m = new THREE.Group(); m.position.set(x, 0.9, cz); scene.add(m);
    const face = place("coin", 0, 0, 0, 0.1, 0, m); face.rotation.x = Math.PI/2; face.position.set(0, 0, 0); spin.push(m); coins.push({ x, z: cz, m });
  }
  // Shared legacy scenery belongs to Python; Go gets its own palace architecture.
  const commonDecor=new THREE.Group();scene.add(commonDecor);pythonCommonDecor.push(commonDecor);
  const T = (name, x, dz, h, rot = 0, r = 1) => {
    let px=x,pz=z+dz;
    const dx=px-chestX,dzFromChest=pz-chestZ,distance=Math.hypot(dx,dzFromChest);
    const clearRadius=4.65+Math.min(1.1,Math.max(.35,r));
    if(distance<clearRadius){
      const nx=distance>.001?dx/distance:(px<0?-1:1),nz=distance>.001?dzFromChest/distance:0;
      px=chestX+nx*clearRadius;pz=chestZ+nz*clearRadius;
    }
    solids.push([px,pz,r]);return place(name,px,0,pz,h,rot,commonDecor);
  };
  if (i === 0) { T("building_home_A_blue",-9,19,4,0.8,1.8); T("building_well_blue",9,16,2.6,0,1.3); T("building_windmill_blue",9.3,6,6.5,-0.9,1.6); }
  if (i === 1) for (let k = 0; k < 12; k++) T(k%3 ? "tree_single_A" : "tree_single_B", (k%2?1:-1)*(6+rnd(k)*4.4), 3+k*1.8, 3+rnd(k+7)*2, k, 0.6);
  if (i === 2) for (let k = 0; k < 4; k++) for (const s of [-1,1]) { T("pillar_decorated", s*5.6, 5+k*5, 4.2, 0, 0.9); }
  if (i === 3) { for (let k = 0; k < 4; k++) for (const s of [-1,1]) T("wall", s*5.8, 4+k*5.6, 2.2, Math.PI/2*((k%2)?1:0), 1.1);
                 T("rock_single_A",-10,12,2,1,1.2); T("rock_single_C",10,18,2.4,2,1.2); }
  if (i === 4) { T("building_church_blue",-9,14,6,0.9,2); T("building_church_blue",9,8,6,-0.9,2);
                 for (let k = 0; k < 4; k++) T("pillar_decorated", (k%2?1:-1)*6, 17+(k>1?4:0), 4, 0, 0.9); }
  if (i === 5) for (let k = 0; k < 5; k++) for (const s of [-1,1]) { T("shelf_large", s*9.4, 4+k*4, 2.4, -s*Math.PI/2, 1.2); if (k%2===0) T("candle_triple", s*5.4, 6+k*4, 1, 0, 0.4); }
  if (i === 6) { T("building_castle_red",-9.2,13,6,0.7,2.2); T("building_tower_A_blue",9.4,7,6,0,1.4); T("building_home_A_blue",9,19,3.6,-0.8,1.6);
                 T("barrel_large",5.8,15,1.2,0,0.7); T("crates_stacked",-5.8,20,1.6,0.4,0.9); }
  if (i === 7) for (let k = 0; k < 8; k++) { const s = k%2?1:-1, m = add(new THREE.OctahedronGeometry(0.9), glow(c), s*(8+rnd(k)*3), 2+rnd(k+2)*3, z+3+k*2.6); m.scale.y = 1.8; spin.push(m); }
  for (let k = 0; k < 8; k++) place(k%2 ? "rock_single_A" : "trees_B_small", (k%2?1:-1)*(10.4+rnd(i*9+k)), 0, z+2+k*3, k%2 ? 1 : 2.4, k);

  // Each language gets its own lightweight scenery group; Go ruins stay beside the route.
  const grove=new THREE.Group();grove.visible=false;scene.add(grove);pythonRealmDecor.push(grove);
  const palace=new THREE.Group();palace.visible=false;scene.add(palace);goRealmDecor.push(palace);
  const estate=new THREE.Group();estate.visible=false;scene.add(estate);goRealmDecor.push(estate);
  for(const side of [-1,1]){
    place("building_tower_A_red",side*9.3,0,mid+3.5,6.5,side<0?0:Math.PI,estate);
    place("building_castle_red",side*9.6,0,mid-5.5,6.2,side<0?Math.PI/2:-Math.PI/2,estate);
    place("tree_single_A",side*7.2,0,mid+9,3.8,side*.12,estate);
    
    place("torch_lit",side*8.2,.2,mid-1,1.35,0,estate);
  }
}

function buildHall() {
  const gardenZ=END+34,garden=new THREE.Group();scene.add(garden);
  const pathMat=new THREE.MeshStandardMaterial({color:0xc7b99e,roughness:.88}),grassMat=new THREE.MeshStandardMaterial({color:0x496b45,roughness:1}),stemMat=new THREE.MeshStandardMaterial({color:0x3f7044,roughness:.9});
  const flowerMats=[0xe58eaf,0xf4cf75,0xb998e8,0xf7eee1,0xd96f9b].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.58}));
  const stemGeo=new THREE.CylinderGeometry(.035,.045,.58,5),bloomGeo=new THREE.IcosahedronGeometry(.25,1),dummy=new THREE.Object3D(),flowers=[];
  // Continuous courtyard lawn underneath the paving and both flower borders.
  const courtyardGround=add(new THREE.PlaneGeometry(36,104),matte(0x496b45),0,-.16,END-8,garden);
  courtyardGround.rotation.x=-Math.PI/2;courtyardGround.receiveShadow=true;
  for(let n=0;n<48;n++){
    const z=gardenZ-n*1.55,x=Math.sin(n*.19)*1.7,tile=add(new THREE.BoxGeometry(4.5,.14,1.68),pathMat,x,.02,z,garden);tile.rotation.y=Math.sin(n*.19)*.08;tile.receiveShadow=true;
    for(const side of [-1,1]){
      const bx=x+side*4.05,bz=z,bed=add(new THREE.CylinderGeometry(1.2,1.3,.2,16),grassMat,bx,.015,bz,garden);bed.receiveShadow=true;
      for(let f=0;f<7;f++){const angle=f*Math.PI*2/7+n*.63,radius=.42+(f%3)*.13;flowers.push({x:bx+Math.cos(angle)*radius,y:.72+(f%2)*.06,z:bz+Math.sin(angle)*radius,color:(f+n)%flowerMats.length,scale:.9+(f%3)*.12});}
      if(n%7===2){place("torch_lit",bx+side*.48,.25,bz,1.45,0,garden);const lamp=new THREE.PointLight(0xffc77f,.75,8);lamp.position.set(bx+side*.48,2,bz);garden.add(lamp);registerProximityLight(lamp,bx+side*.48,bz,24);}
    }
    if(n%10===5){const fx=x+(n%2?6.5:-6.5),fz=z-1.2;add(new THREE.CylinderGeometry(1.05,1.2,.42,20),new THREE.MeshStandardMaterial({color:0xa99a82,roughness:.55}),fx,.22,fz,garden);add(new THREE.CylinderGeometry(.82,.82,.08,20),new THREE.MeshStandardMaterial({color:0x78b8bd,metalness:.32,roughness:.2}),fx,.47,fz,garden);add(new THREE.CylinderGeometry(.045,.075,.85,8),new THREE.MeshBasicMaterial({color:0xe2f7f1,transparent:true,opacity:.42}),fx,.91,fz,garden);}
  }
  const stems=new THREE.InstancedMesh(stemGeo,stemMat,flowers.length);
  flowers.forEach((f,i)=>{dummy.position.set(f.x,.32,f.z);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();stems.setMatrixAt(i,dummy.matrix);});stems.instanceMatrix.needsUpdate=true;stems.castShadow=false;stems.receiveShadow=false;garden.add(stems);
  flowerMats.forEach((mat,c)=>{const selected=flowers.filter(f=>f.color===c),mesh=new THREE.InstancedMesh(bloomGeo,mat,selected.length);selected.forEach((f,i)=>{dummy.position.set(f.x,f.y,f.z);dummy.rotation.set(.12,(i%7)*.4,.08);dummy.scale.set(.95,f.scale*1.2,.95);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=false;mesh.receiveShadow=false;garden.add(mesh);});
  // Colorful floating star charms beside the garden walk (one draw call).
  const starShape=new THREE.Shape();
  for(let p=0;p<10;p++){const angle=-Math.PI/2+p*Math.PI/5,r=p%2?.42:.95,x=Math.cos(angle)*r,y=Math.sin(angle)*r;if(p===0)starShape.moveTo(x,y);else starShape.lineTo(x,y);}
  starShape.closePath();
  const gardenStarGeo=new THREE.ShapeGeometry(starShape);
  const gardenStarMat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.92,side:THREE.DoubleSide,depthWrite:false});
  const gardenStars=new THREE.InstancedMesh(gardenStarGeo,gardenStarMat,48),starDummy=new THREE.Object3D();
  const gardenStarColors=[0xffd76b,0x78eaff,0xff8fc8,0xc1a0ff,0xb4f5a7].map(c=>new THREE.Color(c));
  for(let n=0;n<24;n++)for(const side of [-1,1]){
    const index=n*2+(side>0?1:0),pathX=Math.sin(n*.19)*1.7;
    starDummy.position.set(pathX+side*(6+(n%3)*.22),1.8+(n%4)*.42,gardenZ-2.5-n*3);
    starDummy.rotation.set(0,0,(n%5)*.12);
    const scale=.31+(n%3)*.055;starDummy.scale.set(scale,scale,scale);starDummy.updateMatrix();
    gardenStars.setMatrixAt(index,starDummy.matrix);
    gardenStars.setColorAt(index,gardenStarColors[(n+(side>0?2:0))%gardenStarColors.length]);
  }
  gardenStars.instanceMatrix.needsUpdate=true;if(gardenStars.instanceColor)gardenStars.instanceColor.needsUpdate=true;
  gardenStars.castShadow=false;gardenStars.receiveShadow=false;garden.add(gardenStars);
  // Exterior palace landmark only: the player never enters another room or gate.
  place("building_castle_red",0,-1,END-61,27);place("building_tower_A_red",-11,-1,END-55,16);place("building_tower_A_red",11,-1,END-55,16);
  for(const side of [-1,1]){const tree=place("tree_single_A",side*10,0,END-34,6,side*.15,garden);tree.traverse(o=>{if(o.isMesh)o.castShadow=false;});}
  // One outdoor treasure chest at the end of the flower-lined path.
  add(new THREE.CylinderGeometry(6.5,7,.62,12),new THREE.MeshStandardMaterial({color:0xd8c7a5,roughness:.55}),0,.25,END-40,garden);
  add(new THREE.CylinderGeometry(6.1,6.1,.09,12),new THREE.MeshStandardMaterial({color:0xc59a54,metalness:.55,roughness:.32}),0,.62,END-40,garden);
  place("chest_gold",0,.68,END-40,3);treasureGlow=new THREE.PointLight(0xffd76a,3.6,32);treasureGlow.position.set(0,4.5,END-40);scene.add(treasureGlow);registerProximityLight(treasureGlow,0,END-40,42);beam(0,END-40,0xffd76a,12);
  const skyRealm=new THREE.Group();scene.add(skyRealm);
  const skyRock=new THREE.Mesh(new THREE.ConeGeometry(9.5,8,9),new THREE.MeshStandardMaterial({color:0x554d4d,roughness:1}));skyRock.position.set(28,3.2,END-38);skyRock.rotation.x=Math.PI;skyRealm.add(skyRock);
  const skyTop=new THREE.Mesh(new THREE.CylinderGeometry(9.2,9.5,1.15,12),new THREE.MeshStandardMaterial({color:0x647a55,roughness:1}));skyTop.position.set(28,7.2,END-38);skyRealm.add(skyTop);
  const skyStone=new THREE.Mesh(new THREE.CylinderGeometry(7.6,7.6,.18,12),new THREE.MeshStandardMaterial({color:0xcbbd9e,roughness:.7}));skyStone.position.set(28,7.86,END-38);skyRealm.add(skyStone);
  for(let n=0;n<8;n++){const angle=n*Math.PI/4,x=28+Math.cos(angle)*6.2,z=END-38+Math.sin(angle)*6.2,pillar=new THREE.Mesh(new THREE.CylinderGeometry(.35,.48,3.1,8),new THREE.MeshStandardMaterial({color:0xd0b98a,metalness:.25,roughness:.5}));pillar.position.set(x,9.35,z);skyRealm.add(pillar);const flame=new THREE.PointLight(0xffc477,.7,8);flame.position.set(x,11,z);skyRealm.add(flame);registerProximityLight(flame,x,z,30);}
  const skyCore=new THREE.Mesh(new THREE.OctahedronGeometry(1.8,1),new THREE.MeshStandardMaterial({color:0xffd477,emissive:0x9b531b,emissiveIntensity:1.3,metalness:.5,roughness:.2}));skyCore.position.set(28,11.2,END-38);skyRealm.add(skyCore);
}

const LEARNING_PATH = {
 python:[
  {label:"Variables & Values",lesson:"Store information in a named box. A variable gives a value a name so you can reuse it.",q:"Which line stores the value 7 in a variable named score?",opts:["score = 7","7 = score","let score := 7"],correct:0,code:"score = 7"},
  {label:"Data Types",lesson:"Python has types such as int, float, str and bool. The type describes what kind of value is stored.",q:"Which type represents the text hello?",opts:["int","str","bool"],correct:1,code:"name = 'hello'"},
  {label:"Operators",lesson:"Operators perform calculations and comparisons. The % operator gives the remainder after division.",q:"What is 17 % 5?",opts:["2","3","5"],correct:0,code:"17 % 5 = 2"},
  {label:"Conditions",lesson:"if and else let your program choose a path based on whether a condition is true.",q:"Which keyword starts a conditional branch in Python?",opts:["when","if","case"],correct:1,code:"if score >= 50:\n    print('Pass')"},
  {label:"Loops",lesson:"A for loop repeats an action for each item in a sequence. range(3) produces 0, 1 and 2.",q:"How many times does range(4) repeat in a for loop?",opts:["3","4","5"],correct:1,code:"for i in range(4):\n    print(i)"},
  {label:"Functions",lesson:"Define reusable behavior with def. Parameters let a function receive information.",q:"Which keyword defines a function in Python?",opts:["func","function","def"],correct:2,code:"def greet(name):\n    return 'Hi ' + name"},
  {label:"Lists",lesson:"A list stores an ordered collection. Indexing starts at zero, so items[0] is the first item.",q:"What is the first index in a Python list?",opts:["0","1","-1"],correct:0,code:"colors = ['red', 'blue']"},
  {label:"Dictionaries",lesson:"A dictionary stores key-value pairs. Use a key to look up its matching value.",q:"Which brackets create a Python dictionary literal?",opts:["[]","{}","()"],correct:1,code:"student = {'name': 'Ava'}"}
 ],
 go:[
  {label:"Variables & Values",lesson:"Go uses := to declare and initialize a local variable. The compiler infers its type from the value.",q:"Which operator declares a new local variable in Go?",opts:[":=","==","+="],correct:0,code:"score := 7"},
  {label:"Types & Conversions",lesson:"Go is statically typed. Common types include int, float64, string and bool.",q:"What is 7 / 2 when both values are int in Go?",opts:["3.5","3","2"],correct:1,code:"result := 7 / 2"},
  {label:"Operators",lesson:"Go supports arithmetic operators. The % operator returns the remainder for integer division.",q:"What is the remainder operator in Go?",opts:["/","%","*"],correct:1,code:"17 % 5 = 2"},
  {label:"Conditions",lesson:"An if statement runs its block when its condition is true. else handles the other path.",q:"Which branch runs when an if condition is false?",opts:["if block","else block","both"],correct:1,code:"if score >= 50 {\n    fmt.Println(\"Pass\")\n} else {\n    fmt.Println(\"Try again\")\n}"},
  {label:"Loops",lesson:"Go uses for as its looping keyword. A loop can repeat while a condition remains true.",q:"What does i++ do in Go?",opts:["Adds 1 to i","Stops the loop","Resets i"],correct:0,code:"for i := 0; i < 3; i++ {\n    fmt.Println(i)\n}"},
  {label:"Functions",lesson:"Use func to define a function. return sends a result back to the caller.",q:"Which keyword sends a result back from a function?",opts:["break","return","package"],correct:1,code:"func double(n int) int {\n    return n * 2\n}"},
  {label:"Slices",lesson:"A slice is a flexible view over an array. len returns the number of elements it contains.",q:"Which built-in function returns a slice's element count?",opts:["size","count","len"],correct:2,code:"nums := []int{2, 4, 6}\nfmt.Println(len(nums))"},
  {label:"Maps & Structs",lesson:"Maps store key-value pairs. Structs group related fields into one custom data type.",q:"Which Go type stores key-value pairs?",opts:["map","array","struct"],correct:0,code:"ages := map[string]int{\"Mia\": 21}"},
  {label:"Interfaces",lesson:"A Go type satisfies an interface by implementing its required methods. No explicit implements keyword is needed.",q:"How does a Go type satisfy an interface?",opts:["By implementing its methods","By adding an implements keyword","By importing the interface"],correct:0,code:"type Speaker interface { Speak() }"}
 ]
};
function buildLearningScrolls(){
 const paper=new THREE.MeshStandardMaterial({color:0xf4dba6,roughness:0.88});
 const gold=new THREE.MeshStandardMaterial({color:0xc99b55,metalness:0.5,roughness:0.35});
 const halo=new THREE.MeshBasicMaterial({color:0xffd77a,transparent:true,opacity:0.48});
 LEARNING_PATH.go.slice(0, N).forEach((s,i)=>{
  const group=new THREE.Group();
  group.add(new THREE.Mesh(new THREE.BoxGeometry(.92,1.18,.07),paper));
  for(const y of [-.58,.58]){const roll=new THREE.Mesh(new THREE.CylinderGeometry(.095,.095,1.08,12),gold);roll.rotation.z=Math.PI/2;roll.position.y=y;group.add(roll);}
  const seal=new THREE.Mesh(new THREE.CircleGeometry(.13,16),gold);seal.position.set(0,-.12,.05);group.add(seal);
  group.add(new THREE.Mesh(new THREE.TorusGeometry(.9,.035,6,28),halo));
  const side=i%2===0?-2.2:2.2;
  group.position.set(side*0.65,1.75,gateZ(i)+13);
  scene.add(group);learningScrolls.push({...s,index:i,x:side,z:gateZ(i)+13,group,found:false,baseY:1.75});
 });
}

function buildWorld() {
  island(0, 0, 6, 9, 10, 0x4f8f6a);
  // A continuous ground-level royal estate for Go replaces every floating island.
  const royalGround=add(new THREE.PlaneGeometry(30,Math.abs(END)+52),matte(0x777b68),0,-.12,(6+END)/2,scene);royalGround.rotation.x=-Math.PI/2;royalGround.receiveShadow=true;goCourtyard.push(royalGround);
  const royalWalk=add(new THREE.BoxGeometry(5,.16,Math.abs(END)+42),matte(0xb9a77d),0,-.2,(6+END)/2,scene);
  royalWalk.receiveShadow=true;goCourtyard.push(royalWalk);
  // Final approach: shallow reflecting pools on both sides and a solid stone bridge straight to the open arch.
  const approachZ=END+23,waterMat=new THREE.MeshStandardMaterial({color:0x477f91,metalness:.42,roughness:.19,transparent:true,opacity:.86});
  for(const side of [-1,1]){
    const pool=add(new THREE.BoxGeometry(5.2,.08,17),waterMat,side*5.65,-.025,approachZ,scene);goCourtyard.push(pool);
    for(let n=0;n<7;n++){
      const ripple=add(new THREE.TorusGeometry(.22+(n%3)*.12,.018,5,20),new THREE.MeshBasicMaterial({color:0xa9d7d7,transparent:true,opacity:.32}),side*(4.2+(n%2)*1.5),.035,approachZ-6+n*1.9,scene);
      ripple.rotation.x=-Math.PI/2;goCourtyard.push(ripple);
    }
  }
  const bridge=add(new THREE.BoxGeometry(5.8,.32,17.8),matte(0xd4c4a4),0,.12,approachZ,scene);bridge.receiveShadow=true;goCourtyard.push(bridge);
  for(const side of [-1,1]){
    const rail=add(new THREE.BoxGeometry(.18,.62,17.8),matte(0x9c8359),side*2.82,.43,approachZ,scene);goCourtyard.push(rail);
    for(let n=0;n<6;n++){const post=add(new THREE.BoxGeometry(.28,.9,.28),matte(0xe0c995),side*2.82,.55,approachZ-7+n*2.8,scene);goCourtyard.push(post);}
  }
  for(const x of [-9,9]){
    const border=add(new THREE.BoxGeometry(.32,.22,Math.abs(END)+40),matte(0xb18c48),x,-.12,(6+END)/2,scene);
    goCourtyard.push(border);
  }
  buildLearningScrolls();
  for (const s of [-1,1]) { prop("tree_single_A", s*6, 3, 4, s, 0.6); prop("tree_single_B", s*6.5, 9, 3.4, s, 0.6); }
  for (let i = 0; i < N; i++) buildIsland(i);
  if(gateLocks.length!==N||gateLocks.some(lock=>!lock))console.warn("A gate lock is missing:",gateLocks.length,"of",N);
  buildHall();
  for (let k = 0; k < 20; k++) {                                   // far islands, mountains and clouds
    const x = (k%2?1:-1)*(34+rnd(k)*50), z = 10 - k*14, y = -4 + rnd(k+9)*10;
    island(x, y, z, 6+rnd(k+3)*6, 8+rnd(k+5)*8, 0x4a7a68);
    place(k%2 ? "mountain_A_grass_trees" : "mountain_B_grass_trees", x, y, z, 7+rnd(k+1)*8, k);
    place("cloud_big", -x*0.8, 16+rnd(k+2)*14, z-8, 3+rnd(k+4)*2, k);
  }
}

// ---- sound (made in code) ----
let audio;
let wheelWarning = null;
function playWheelImpactSound(){
  if(!audio||audio.state!=="running")return;
  const now=audio.currentTime,hit=audio.createGain(),filter=audio.createBiquadFilter();
  const thud=audio.createOscillator(),clang=audio.createOscillator();
  filter.type="lowpass";filter.frequency.setValueAtTime(620,now);filter.frequency.exponentialRampToValueAtTime(170,now+.42);
  hit.gain.setValueAtTime(.0001,now);hit.gain.linearRampToValueAtTime(.14,now+.018);hit.gain.exponentialRampToValueAtTime(.0001,now+.52);
  thud.type="sine";thud.frequency.setValueAtTime(78,now);thud.frequency.exponentialRampToValueAtTime(34,now+.42);
  clang.type="triangle";clang.frequency.setValueAtTime(410,now);clang.frequency.exponentialRampToValueAtTime(118,now+.36);
  thud.connect(hit);clang.connect(hit);hit.connect(filter).connect(audio.destination);
  thud.start(now);clang.start(now);thud.stop(now+.54);clang.stop(now+.42);
}
function setWheelWarning(active){
  if(!audio||audio.state!=="running")return;
  if(active&&!wheelWarning){
    const now=audio.currentTime,master=audio.createGain();
    const low=audio.createOscillator(),grit=audio.createOscillator(),pulse=audio.createOscillator(),pulseGain=audio.createGain();
    const siren=audio.createOscillator(),sweep=audio.createOscillator(),sweepGain=audio.createGain(),sirenGain=audio.createGain();
    const metal=audio.createOscillator(),metalGain=audio.createGain();
    low.type="triangle";low.frequency.value=39;
    grit.type="sawtooth";grit.frequency.value=61;
    pulse.type="sine";pulse.frequency.value=2.15;
    pulseGain.gain.setValueAtTime(.028,now);pulse.connect(pulseGain);pulseGain.connect(master.gain);
    siren.type="sine";siren.frequency.value=210;sweep.type="sine";sweep.frequency.value=.58;sweepGain.gain.value=92;
    sweep.connect(sweepGain).connect(siren.frequency);sirenGain.gain.value=.02;siren.connect(sirenGain).connect(master);
    metal.type="triangle";metal.frequency.value=285;metalGain.gain.value=.012;metal.connect(metalGain).connect(master);
    master.gain.setValueAtTime(.0001,now);master.gain.linearRampToValueAtTime(.082,now+.3);
    low.connect(master);grit.connect(master);master.connect(audio.destination);
    low.start();grit.start();pulse.start();siren.start();sweep.start();metal.start();
    wheelWarning={master,low,grit,pulse,siren,sweep,metal};
  }else if(!active&&wheelWarning){
    const sound=wheelWarning;wheelWarning=null;
    const now=audio.currentTime;
    sound.master.gain.cancelScheduledValues(now);sound.master.gain.setTargetAtTime(.0001,now,.09);
    for(const osc of [sound.low,sound.grit,sound.pulse,sound.siren,sound.sweep,sound.metal]){try{osc.stop(now+.45);}catch(e){}}
  }
}
function updateWheelWarning(){
  // Keep the siren and translucent red screen active until the wheel riddle is solved.
  const danger=state.playing&&hazardWheels.some(h=>h.warningActive&&!h.cleared);
  setWheelWarning(danger);
  setWheelDangerScreen(danger);
}
function beep(notes, type = "sine") {
  if (!audio) return;
  notes.forEach((f, i) => {
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i*0.09;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t+0.3);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t+0.3);
  });
}

function wrongSound(){
  if(!audio||audio.state!=="running")return;
  const now=audio.currentTime;
  [0,.29].forEach((offset,index)=>{
    const mix=audio.createGain(),filter=audio.createBiquadFilter(),level=audio.createGain();filter.type="lowpass";filter.frequency.value=1050;filter.Q.value=1.2;
    level.gain.setValueAtTime(.0001,now+offset);level.gain.linearRampToValueAtTime(index?.13:.16,now+offset+.025);level.gain.setValueAtTime(index?.13:.16,now+offset+.16);level.gain.exponentialRampToValueAtTime(.0001,now+offset+.24);mix.connect(filter).connect(level).connect(audio.destination);
    const low=audio.createOscillator(),edge=audio.createOscillator();low.type="sawtooth";low.frequency.setValueAtTime(index?205:285,now+offset);low.frequency.exponentialRampToValueAtTime(index?78:92,now+offset+.22);edge.type="square";edge.frequency.setValueAtTime(index?310:430,now+offset);edge.frequency.exponentialRampToValueAtTime(index?125:145,now+offset+.22);low.connect(mix);edge.connect(mix);low.start(now+offset);edge.start(now+offset);low.stop(now+offset+.25);edge.stop(now+offset+.25);
  });
}
// ---- play ----
let bannerTimer;
function banner(title, text) {
  $("banner").innerHTML = ""; const b = document.createElement("b"); b.textContent = title;
  const s = document.createElement("span"); s.textContent = text; $("banner").append(b, s);
  $("banner").classList.add("on"); clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => $("banner").classList.remove("on"), 4200);
}
function spawnGateOpeningOrbs(gate){
  gate.updateWorldMatrix(true,false);
  const origin=gate.localToWorld(new THREE.Vector3(0,2.45,.12));
  const count=16,now=performance.now();
  for(let i=0;i<count;i++){
    const angle=i*2.399963229728653;
    const spread=.55+(i%4)*.18;
    const start=origin.clone().add(new THREE.Vector3(Math.cos(angle)*spread,(i%3)*.16,Math.sin(angle)*.22));
    const end=start.clone().add(new THREE.Vector3(Math.cos(angle)*(.95+(i%3)*.42),.85+(i%4)*.23,Math.sin(angle)*(.8+(i%2)*.35)));
    const control=start.clone().lerp(end,.5);control.y+=.48+(i%3)*.1;
    const material=new THREE.MeshBasicMaterial({color:i%4===0?0xfff0b3:0xffc957,transparent:true,opacity:.98,blending:THREE.AdditiveBlending,depthWrite:false});
    const orb=new THREE.Mesh(gateOrbGeometry,material);
    orb.position.copy(start);orb.scale.setScalar(.72+(i%3)*.18);scene.add(orb);
    gateOpeningOrbs.push({orb,start,control,end,started:now,duration:1050+(i%4)*110,baseScale:orb.scale.x});
  }
}
function updateGateOpeningOrbs(t){
  for(let i=gateOpeningOrbs.length-1;i>=0;i--){
    const item=gateOpeningOrbs[i],p=Math.min(1,(t-item.started)/item.duration),q=1-p;
    item.orb.position.set(
      q*q*item.start.x+2*q*p*item.control.x+p*p*item.end.x,
      q*q*item.start.y+2*q*p*item.control.y+p*p*item.end.y,
      q*q*item.start.z+2*q*p*item.control.z+p*p*item.end.z
    );
    const twinkle=.82+.18*Math.sin(t/75+i*1.7);
    item.orb.scale.setScalar(item.baseScale*twinkle*(1-.72*p));
    item.orb.material.opacity=.98*Math.pow(q,.72);
    if(p>=1){
      scene.remove(item.orb);item.orb.material.dispose();gateOpeningOrbs.splice(i,1);
    }
  }
}
function openGate(i) { beep([392,523,659,784,988]);if(gateLocks[i])gateLocks[i].visible=false;banner(state.learning ? "Learning gate opened" : "The final royal gate opens", i+1 < N ? "The passage is open. Follow the path ahead." : "The gates swing wide. Follow the flower-lined path straight to the palace treasure."); }
function showGatePanel(){
  if(state.learning||state.solved>=N||!state.keys.has(state.solved)||state.gatePanelChapter===state.solved)return;
  state.open=false;state.gatePanelChapter=state.solved;
  $("slotOne").textContent='🔑 GOLDEN KEY · READY';$("slotOne").disabled=true;
  $("gateFeedback").textContent='Your golden key is ready. Submit it to unlock this gate.';
  $("gateSubmit").disabled=false;$("gateSubmit").textContent='Submit key & open gate';$("gatePanel").hidden=false;
}

function applyKeyFinish(key,kind="gold"){
 const blue=kind==="chest"||kind==="blue";
 const grey=kind==="first"||kind==="chest";
 const main=grey?0x92999f:(blue?0x168fff:0xffc64b);
 const glow=grey?0x303840:(blue?0x087dff:0xffc52e);
 const goldFinishRoughness=.16;
 key.traverse(node=>{
  if(!node.isMesh)return;
  const finish=material=>{
   const m=material.clone();
   if(m.color)m.color.setHex(grey?0x92999f:(blue?0x168fff:0xdcae43));
   if("metalness" in m)m.metalness=grey?.78:.97;
   if("roughness" in m)m.roughness=grey?.2:.22;
   if(m.emissive)m.emissive.setHex(grey?0x303840:(blue?0x087dff:0x5a3908));
   if("emissiveIntensity" in m)m.emissiveIntensity=grey?.22:(blue?.48:.16);
   if("envMapIntensity" in m)m.envMapIntensity=1.8;
   if("clearcoat" in m&&!grey)m.clearcoat=.9;
   if("clearcoatRoughness" in m&&!grey)m.clearcoatRoughness=.12;
   return m;
  };
  node.material=Array.isArray(node.material)?node.material.map(finish):finish(node.material);
  node.castShadow=false;node.receiveShadow=false;
 });
 return key;
}
function addRoyalKeyDetails(key){
  const trim=new THREE.MeshStandardMaterial({color:0xffdf91,metalness:1,roughness:.19,emissive:0x6b4108,emissiveIntensity:.2});
  // Fine golden collars give the shaft a crafted royal finish.
  for(const x of [.025,.105]){
    const band=new THREE.Mesh(new THREE.TorusGeometry(.073,.012,8,20),trim);
    band.rotation.y=Math.PI/2;band.position.set(x,0,0);key.add(band);
  }
  return key;
}
function addRoyalKeyGlow(key){
  // Real round golden fireflies: no Points, sprites, square textures, or white panels.
  const fireflyRoot=new THREE.Group();
  key.add(fireflyRoot);
  const coreGeometry=new THREE.SphereGeometry(.026,10,8);
  const innerGlowGeometry=new THREE.SphereGeometry(.085,12,10);
  const outerGlowGeometry=new THREE.SphereGeometry(.145,12,10);
  const coreMaterial=new THREE.MeshBasicMaterial({color:0xffe08a});
  const innerGlowMaterial=new THREE.MeshBasicMaterial({color:0xffd45c,transparent:true,opacity:.17,blending:THREE.AdditiveBlending,depthWrite:false});
  const outerGlowMaterial=new THREE.MeshBasicMaterial({color:0xffcf43,transparent:true,opacity:.055,blending:THREE.AdditiveBlending,depthWrite:false});
  const particles=[];
  for(let n=0;n<10;n++){
    const angle=n*2.399963229728653;
    const radius=.39+(n%3)*.055;
    const base=new THREE.Vector3(Math.cos(angle)*radius,Math.sin(n*1.71)*.22+.08,Math.sin(angle)*.28);
    const orb=new THREE.Group();
    orb.position.copy(base);
    const outer=new THREE.Mesh(outerGlowGeometry,outerGlowMaterial);
    const inner=new THREE.Mesh(innerGlowGeometry,innerGlowMaterial);
    const core=new THREE.Mesh(coreGeometry,coreMaterial);
    orb.add(outer,inner,core);
    fireflyRoot.add(orb);
    particles.push({orb,base,phase:n*1.37,speed:.75+(n%4)*.12});
  }
  const goldenLight=new THREE.PointLight(0xffd45c,2.05,4.2);
  goldenLight.position.set(-.04,.12,.16);
  key.add(goldenLight);
  royalFireflySets.push({root:fireflyRoot,particles});
  return key;
}
function updateRoyalKeyGlow(t){
  for(let i=royalFireflySets.length-1;i>=0;i--){
    const set=royalFireflySets[i];
    if(!set.root.parent){royalFireflySets.splice(i,1);continue;}
    let visible=true;
    for(let node=set.root;node;node=node.parent){if(!node.visible){visible=false;break;}}
    if(!visible)continue;
    set.particles.forEach(({orb,base,phase,speed})=>{
      const drift=t*.001*speed+phase;
      orb.position.set(
        base.x+Math.sin(drift)*.035,
        base.y+Math.sin(drift*1.31)*.04,
        base.z+Math.cos(drift*.87)*.035
      );
      const pulse=.9+.16*(.5+.5*Math.sin(drift*2.1));
      orb.scale.setScalar(pulse);
    });
  }
}
function makeRoyalKey(kind="gold"){
 // Reuse the exact grey key model so blue and gold keep its original structure.
 const key=models.key?models.key.clone(true):new THREE.Group();
 const bounds=new THREE.Box3().setFromObject(key);
 const size=new THREE.Vector3();bounds.getSize(size);
 const maxDim=Math.max(size.x,size.y,size.z,0.001);
 key.scale.setScalar(.9/maxDim);
 const center=bounds.getCenter(new THREE.Vector3());
 key.position.set(-center.x*.9/maxDim,-center.y*.9/maxDim,-center.z*.9/maxDim);
 applyKeyFinish(key,kind);
 if(kind==="gold"){addRoyalKeyDetails(key);addRoyalKeyGlow(key);}
 return key;
}
function lockInsertionQuaternion(lock=null){
  const inward=new THREE.Vector3(0,0,-1);
  if(lock){lock.updateWorldMatrix(true,false);inward.transformDirection(lock.matrixWorld);}
  // The GLB key's shaft runs along local +X and its round bow is at the -X end.
  return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,0,0),inward);
}
function turnKeyAroundShaft(mesh,baseQuaternion,angle){
  mesh.quaternion.copy(baseQuaternion);
  // Turn around the key's own shaft axis, not around the face of the lock.
  mesh.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),angle));
}
function createCompanionKey(x,y,z,kind="gold"){
  const chestKey=kind==="chest";
  // Keep the key itself clean: no square glow sprites, white shine panels, or floating halos.
  const key=makeRoyalKey(chestKey?"first":kind);
  key.userData.keyKind=kind;
  key.scale.setScalar(.78);
  key.position.set(x,y,z);
  scene.add(key);
  return key;
}
function disposeTransientKey(key){
  if(!key)return;
  key.parent?.remove(key);
  key.traverse(node=>{
    if(node.geometry)node.geometry.dispose();
    if(node.material){
      if(Array.isArray(node.material))node.material.forEach(material=>material.dispose());
      else node.material.dispose();
    }
  });
}
function updateKeyBadge(){
  const badge=$("companionKeyHud");
  if(!badge)return;
  const active=!!carriedKeyKind&&state.playing;
  badge.hidden=!active;
  badge.classList.toggle("blue-key",carriedKeyKind==="chest");
  badge.classList.toggle("gold-key",carriedKeyKind==="gold"||carriedKeyKind==="gold-flight");
  badge.classList.toggle("key-claimed",carriedKeyKind==="gold");
  const label=badge.querySelector(".key-hud-label");
  if(label)label.textContent=carriedKeyKind==="chest"?"FIRST KEY READY":
    (carriedKeyKind==="gold"||carriedKeyKind==="gold-flight")?"YOUR ROYAL KEY":"";
}
function getKeyBadgeWorldTarget(){
  const badge=$("companionKeyHud");
  if(!badge)return camera.position.clone().add(new THREE.Vector3(.8,.6,-3));
  const rect=badge.getBoundingClientRect();
  const nx=((rect.left+rect.width*.5)/Math.max(1,innerWidth))*2-1;
  const ny=1-((rect.top+rect.height*.5)/Math.max(1,innerHeight))*2;
  camera.updateMatrixWorld(true);
  const rayPoint=new THREE.Vector3(nx,ny,.45).unproject(camera);
  return rayPoint.sub(camera.position).normalize().multiplyScalar(3.6).add(camera.position);
}
function launchRoyalKeyToHud(chest){
  if(!chest||!chest.insideKey)return;
  // The golden key leaves the chest; once it starts flying, the chest is empty.
  chest.model.updateMatrixWorld(true);
  const start=chest.model.localToWorld(chest.insideKey.position.clone());
  chest.insideKey.visible=false;
  carriedKeyKind="gold-flight";
  updateKeyBadge();
  const mesh=createCompanionKey(0,0,0,"gold");
  mesh.scale.setScalar(.58);
  mesh.position.copy(start);
  const control=start.clone().lerp(camera.position,.42);
  control.y=Math.max(start.y,camera.position.y)+1.65;
  rewardKeyAnimations.push({mesh,start,control,chest,started:performance.now(),duration:1750});
}
function launchKeyToChest(index){
  const chest=treasureChests[index];if(!chest)return;
  // The first key is grey. Its shaft is aligned with the chest's inward (-Z) axis.
  carriedKeyKind=null;updateKeyBadge();
  const mesh=createCompanionKey(cam.x,cam.y,cam.z,"chest");
  const start=mesh.position.clone(),baseQuaternion=lockInsertionQuaternion();
  mesh.quaternion.copy(baseQuaternion);
  chest.model.updateWorldMatrix(true,false);
  // First arrive just in front of the keyhole, then slide only the shaft straight inside.
  const approach=chest.model.localToWorld(new THREE.Vector3(0,.53,1.18));
  const control=start.clone().lerp(approach,.5);control.y=Math.max(start.y,approach.y)+.82;
  chestKeyAnimations.push({mesh,start,control,approach,chest,baseQuaternion,started:performance.now(),duration:1280,phase:"fly",insertStarted:0,turnStarted:0});
}
function beginGateUnlock(chapter){
  const lock=gateLocks[chapter];if(!lock)return;
  lock.updateWorldMatrix(true,false);
  const baseQuaternion=lockInsertionQuaternion(lock);
  // The padlock face is local +Z. The key bows at local -X, so after alignment
  // the bow stays forward/outside (+Z) while only the long +X shaft points inward (-Z).
  const approach=lock.localToWorld(new THREE.Vector3(0,.08,.95));
  const target=lock.localToWorld(new THREE.Vector3(0,.08,.65));
  const hasCarriedKey=carriedKeyKind==="gold";
  // Capture the visible top-right HUD position before hiding the badge.
  // The royal key must visibly launch from its HUD slot, not from the player.
  const hudStart=hasCarriedKey?getKeyBadgeWorldTarget():null;
  const mesh=hasCarriedKey?createCompanionKey(0,0,0,"gold"):makeRoyalKey();
  mesh.scale.setScalar(.78);
  carriedKeyKind=null;updateKeyBadge();
  mesh.quaternion.copy(baseQuaternion);
  const start=hasCarriedKey?hudStart:approach.clone().add(new THREE.Vector3(0,1.1,1.8));
  mesh.position.copy(start);
  if(!mesh.parent)scene.add(mesh);
  gateUnlockAnimations.push({chapter,lock,keys:[{mesh,start}],approach,target,baseQuaternion,started:performance.now(),duration:700,insertDuration:520,turnDuration:560,phase:"fly",phaseStarted:0,turnStarted:0});
  state.open=true;$("gatePanel").hidden=true;banner("The golden key awakens","The key bow stays outside as its shaft approaches the ancient lock…");beep([523,659,784,988]);
}

function submitGateOffer(){
  if($("gatePanel").hidden||$("gateSubmit").disabled)return;const chapter=state.solved;
  if(chapter>=N||state.gatePanelChapter!==chapter||!state.keys.has(chapter)){ $("gateFeedback").textContent='Find the golden key first.';return; }
  beginGateUnlock(chapter);
}
$("gateSubmit").addEventListener('click',submitGateOffer);

function move(dt) {
  if (!state.playing || state.open) return;
  const f = (keys.KeyW||keys.ArrowUp?1:0) - (keys.KeyS||keys.ArrowDown?1:0);
  const r = (keys.KeyD||keys.ArrowRight?1:0) - (keys.KeyA||keys.ArrowLeft?1:0);
  const s = Math.sin(cam.yaw), c = Math.cos(cam.yaw), v = (keys.ShiftLeft ? 12 : 8)*dt/Math.max(1, Math.hypot(f, r));
  let x = cam.x + (s*f + c*r)*v, z = cam.z + (-c*f + s*r)*v;
  for(const chest of treasureChests){
    if(!chest.group.visible)continue;
    const dx=x-chest.x,dz=z-chest.z,d=Math.hypot(dx,dz),radius=2.02;
    if(d<radius){
      if(d>.001){x=chest.x+dx/d*radius;z=chest.z+dz/d*radius;}
      else{x=chest.x;z=chest.z+radius;}
    }
  }
  for (const [ox, oz, or] of solids) {                             // push out of props
    const dx = x-ox, dz = z-oz;
    if (Math.abs(dx) >= or || Math.abs(dz) >= or) continue;
    const d = Math.hypot(dx, dz);
    if (d < or && d > 0) { x = ox + dx/d*or; z = oz + dz/d*or; }
  }
  const limit = state.solved < N ? gateZ(state.solved)+4.6 : END-52;
  const wide = state.language==="go" ? 13.2 : (z < END+14 ? 9.2 : 10.6);
  if(state.expedition){
    // The library façade borders the courtyard. Only its central doorway is open.
    if(x>20.25&&x<27.75&&z>8.65&&Math.abs(x-LIBRARY_DOOR.x)>1.55)z=8.3;
    // Keep the side courtyard connected to the estate without allowing falls.
    if(x>13.2&&z< -8.5){
      if(cam.x>13.2)z=-8.5;
      else x=13.2;
    }
    cam.x=Math.max(-8,Math.min(28.5,x));
    cam.z=Math.max(END-52,Math.min(11,z));
  }else{
    cam.x=Math.max(-wide,Math.min(wide,x));
    cam.z=Math.max(limit,Math.min(11,z));
  }
  const now=performance.now();
  for(const h of state.expedition?[]:hazardWheels){
    if(!h.cleared&&h.rig.visible!==false&&Math.abs(cam.z-h.z)<1.65&&Math.abs(cam.x-h.rig.position.x)<1.75&&now>h.lastHit){
      h.lastHit=now+1900;h.warningActive=true;updateWheelWarning();playWheelImpactSound();showTrial("wheel",h.chapter);break;
    }
  }
  if (!state.expedition&&state.solved < N && cam.z - gateZ(state.solved) < 2.5) cam.x = Math.max(-3, Math.min(3, cam.x));
}

const near = (x, z, d) => Math.hypot(cam.x-x, cam.z-z) < d;
// The chest interaction is deliberately front-only, like approaching a real lock.
const chestFrontReady = chest => {
  const dx=chest.x-cam.x,dz=chest.z-cam.z,d=Math.hypot(dx,dz)||1;
  const facing=Math.sin(cam.yaw)*(dx/d)-Math.cos(cam.yaw)*(dz/d);
  return cam.z>chest.z+1.35&&Math.abs(dx)<1.35&&d<3.35&&facing>.68;
};
const nearGate = () => state.solved < N && cam.z - gateZ(state.solved) < 6.5;
const hasKey = (i = state.solved) => state.keys.has(i);

let pendingTrial=null;
const trialBank={
python:[
{key:["Variables store values.","Which line assigns 12 to coins?","coins = 12","coins == 12","12 = coins"],box:["Follow the assignment steps.","What is total after total = 4 + 3?","7","4","3"],gate:["I hold a whole number without a decimal. What Python type am I?","Choose my type.","int","str","bool"]},
{key:["Strings represent text.","Which value is a string?","\"river\"","42","False"],box:["Lists use zero-based indexes.","What is tools[0] for ['map','key']?","map","key","0"],gate:["I am the answer when a statement is correct; my opposite is False. Who am I?","Choose my Python value.","True","False","5"]},
{key:["A list keeps items in order.","Which expression reads the first item of items = ['map', 'key']?","items[0]","items[1]","items[2]"],box:["A list can contain several values.","What is len([4, 8, 12])?","3","2","4"],gate:["I keep treasures in order, and my first place is numbered zero. What am I?","Choose the structure.","list","tuple","set"]},
{key:["A conditional begins a decision.","Which keyword starts a conditional?","if","for","def"],box:["Evaluate the comparison.","What is 8 >= 8?","True","False","8"],gate:["When every earlier path fails, I provide the final road. Which keyword am I?","Choose the fallback keyword.","else","elif","return"]},
{key:["Loops repeat instructions.","Which loop iterates over a sequence?","for","class","import"],box:["range stops before its end value.","How many values are in range(4)?","4","3","5"],gate:["I am the escape word that stops a loop right away. Which keyword am I?","Choose the escape word.","break","continue","pass"]},
{key:["Functions package reusable instructions.","Which keyword defines a function?","def","func","class"],box:["Functions can send a result back.","Which keyword sends a result to the caller?","return","print","yield"],gate:["A function receives me through its brackets before it begins its work. What am I called?","Choose the correct term.","parameter","module","loop"]},
{key:["Modules can be brought into a program.","Which keyword imports a module?","import","open","class"],box:["Objects are initialized when created.","What does __init__ initialize?","an object","a loop","a module"],gate:["When trouble happens inside a try block, I catch the matching error. Who am I?","Choose the keyword.","except","raise","finally"]},
{key:["Files are opened before reading or writing.","Which function opens a file?","open()","read()","input()"],box:["JSON has its own standard module.","Which module handles JSON data?","json","math","random"],gate:["I stand guard around risky code and catch errors before they crash the journey. What pair am I?","Choose the structure.","try / except","if / else","for / while"]}
],
go:[
{key:["A Go command program starts in a special function.","Which function is the entry point?","main","start","init"],box:["Print a line to standard output.","Which call adds a newline?","fmt.Println","fmt.Print","print"],gate:["Every Go file announces its family before anything else. Which keyword begins that declaration?","Choose the keyword.","package","import","module"]},
{key:["Short declaration infers a local variable type.","Which operator does this? ",":=","==","="],box:["A constant cannot be reassigned.","Which keyword declares a constant?","const","var","let"],gate:["I can hold only true or false, never a name or a number. What Go type am I?","Choose my type.","bool","string","int"]},
{key:["The remainder operator helps with integer division.","Which operator gives the remainder?","%","/","*"],box:["Formatted input and output commonly use a package.","Which package is it?","fmt","math","os"],gate:["A comparison speaks in only two answers: true or false. Which Go type carries them?","Choose the type.","bool","int","string"]},
{key:["A condition chooses which block runs.","Which keyword begins a conditional?","if","case","switch"],box:["A multi-way decision uses a statement.","Which statement selects among cases?","switch","range","defer"],gate:["I wrap the body of an if statement in Go; without me, the gate will not compile. What am I?","Choose the answer.","Curly braces {}","Parentheses ()","Square brackets []"]},
{key:["Go uses one keyword for repetition.","Which keyword is used for loops?","for","while","loop"],box:["A range loop can provide an index and value.","What does range provide first?","index","value only","length"],gate:["I end a loop before its journey is complete. Which Go keyword am I?","Choose the keyword.","break","continue","fallthrough"]},
{key:["Reusable code is declared with a function.","Which keyword declares it?","func","fn","def"],box:["A function can send a result back.","Which keyword returns a value?","return","yield","break"],gate:["In a function signature, I stand after the closing bracket and tell what comes back. What am I?","Choose the term.","return type","parameter","package"]},
{key:["Key-value data uses a map.","Which Go type stores key-value pairs?","map","slice","array"],box:["A custom grouped record uses named fields.","Which type groups fields?","struct","interface","map"],gate:["I hold an ordered collection that can grow and shrink, unlike a fixed-size array. What am I?","Choose the Go type.","slice","array","map"]},
{key:["A pointer stores an address.","Which symbol dereferences a pointer?","*","&","%"],box:["Go represents no error with a special value.","Which value means no error?","nil","false","zero"],gate:["When no error exists, I am nil. To detect danger, which check should you write?","Choose the condition.","err != nil","err == true","err > 0"]}
]};
const pythonChestRewardTrials=[
 ["TREASURE REWARD · PYTHON","coins = 2; coins += 3; print(coins) — what is printed?","5","4","6"],
 ["TREASURE REWARD · PYTHON","items = ['key', 'coin']; print(len(items)) — what is printed?","2","1","3"],
 ["TREASURE REWARD · PYTHON","total = 4 * 2; print(total) — what is printed?","8","6","4"],
 ["TREASURE REWARD · PYTHON","coins = 0; for n in range(3): coins += 1; print(coins) — what is printed?","3","2","4"],
 ["TREASURE REWARD · PYTHON","points = [2, 4, 6]; print(points[1]) — what is printed?","4","2","6"],
 ["TREASURE REWARD · PYTHON","def reward(a, b): return a + b; print(reward(3, 5)) — what is printed?","8","15","5"],
 ["TREASURE REWARD · PYTHON","bag = {'gold': 3}; bag['gold'] += 2; print(bag['gold']) — what is printed?","5","3","6"],
 ["TREASURE REWARD · PYTHON","value = int('7'); print(value * 2) — what is printed?","14","9","72"]
];
const wheelTrials={
python:[
["Rotation maths.","A wheel turns 3 times each second for 4 seconds. Total turns?","12","7","34"],
["Loop tracing.","A loop runs range(3). How many iterations?","3","2","4"],
["Boolean logic.","Which condition checks that x is at least 5?","x >= 5","x == 5","x <= 5"],
["Functions.","Which keyword sends a function result back?","return","print","def"],
["Strings.","What does len('code') return?","4","3","5"],
["Boolean values.","Which value represents false in Python?","False","True","None"],
["List indexing.","What does [4,8][1] return?","8","4","1"],
["Exception handling.","Which block catches an exception?","except","try","raise"]
],
go:[
["Rotation maths.","A wheel turns 3 times each second for 4 seconds. Total turns?","12","7","34"],
["Loop tracing.","A loop runs 3 times. How many iterations?","3","2","4"],
["Boolean logic.","Which condition checks that x is at least 5?","x >= 5","x == 5","x <= 5"],
["Functions.","Which keyword sends a function result back?","return","fmt.Println","func"],
["Strings.","What is len('code') in Go?","4","3","5"],
["Boolean values.","What is the zero value of bool?","false","true","nil"],
["Slice indexing.","What does []int{4,8}[1] return?","8","4","1"],
["Error handling.","How do you check a Go error?","err != nil","err == true","err > 0"]
]};
const skyTrials={
python:["SKY CITADEL · ADVANCED PYTHON","A function adds every even number in [2,3,4,5]. What does it return?","6","9","14"],
go:["SKY CITADEL · ADVANCED GO","A loop adds every even number in []int{2,3,4,5}. What is the total?","6","9","14"]
};
function showTrial(stage,index,batRef=null){
  const data=stage==="wall"?["Royal logic check.","Which keyword begins a conditional?","if","for","def"]:stage==="sky"?skyTrials[state.language==="go"?"go":"python"]:stage==="wheel"?wheelTrials[state.language==="go"?"go":"python"][index]:stage==="boxReward"?pythonChestRewardTrials[index]:trialBank[state.language==="go"?"go":"python"][index][stage==="bat"?"gate":stage];
 pendingTrial={stage,index,batRef};state.open=true;
  $("relicTitle").textContent=stage==="key"?"A coded key inscription":stage==="box"?"Treasure Chest · First Lock":stage==="boxReward"?"Treasure Chest · Coin Code":stage==="gate"?"The ancient gate's final seal":stage==="wheel"?"Iron wheel · Emergency code":stage==="wall"?"The royal hall · Hidden wall seal":"Bat attack · Emergency code";
 $("relicQuestion").textContent=data[0]+" "+data[1];
 const answers=$("relicAnswers");answers.replaceChildren();
 data.slice(2).forEach((label,n)=>{const b=document.createElement("button");b.className="primary";b.textContent=label;b.onclick=()=>answerTrial(n);answers.appendChild(b);});
 $("relicFeedback").textContent=stage==="wheel"?"Danger! Solve this code to stop the iron wheel.":"Choose carefully. Every seal tests a different skill.";
 const relicPanel=$("relicRiddle");
 relicPanel.classList.toggle("wheel-danger",stage==="wheel");
 relicPanel.style.zIndex=stage==="wheel"?"26":"";
 $("relicClose").hidden=stage==="wheel";
 relicPanel.hidden=false;
}
function answerTrial(choice){
 if(!pendingTrial)return;
 const {stage,index,batRef}=pendingTrial;
 if(choice!==0){$("relicFeedback").textContent="Uh-oh! Not quite — try again.";wrongSound();return;}
  if(stage==="key"){
    keyCollecting.set(index,performance.now());
    state.firstKeys.add(index);
    carriedKeyKind="chest";
    banner("First key secured!","Your first-key marker is shown at the top-right. Approach the chest from the front.");
    beep([659,784,988,1318,1568]);
  }
  else if(stage==="box"){
    const chest=treasureChests[index];
    if(chest&&!chest.opened&&!chest.unlocking){
      chest.unlocking=true;launchKeyToChest(index);
      banner("The first key is turning!","Your grey key is flying into the chest lock…");
      $("relicRiddle").hidden=true;pendingTrial=null;state.open=true;return;
    }
  }
  else if(stage==="boxReward"){
    const chest=treasureChests[index];
    if(chest&&chest.opened&&!chest.rewardSolved){
      chest.rewardSolved=true;chest.rewardPrompted=false;state.keys.add(index);
      launchRoyalKeyToHud(chest);
      banner("Royal key claimed!","Your golden key is on its way to your royal seal. Collect the glowing coins!");
      beep([659,784,988,1175,1318,1568,1760]);
    }
  }
 else if(stage==="gate"){state.submitted.add("gateCode");$("gateFeedback").textContent="Code accepted. The royal gates are swinging open…";beep([659,784,988,1318,1568]);const lock=gateLocks[index];if(lock)lock.visible=false;/* Keep the gate at ground level: the frame loop swings both leaves outward. */$("relicRiddle").hidden=true;$("gatePanel").hidden=true;state.open=false;pendingTrial=null;state.submitted.clear();advance();return;}
 else if(stage==="bat"&&batRef){batRef.active=false;batRef.group.visible=false;state.batsCleared=(state.batsCleared||0)+1;banner("One bat driven away!","Keep moving — the remaining bats are still guarding the path.");beep([740,520,360]);}
  else if(stage==="wheel"){
    const wheel=hazardWheels.find(h=>h.chapter===index);
    if(wheel){wheel.cleared=true;wheel.warningActive=false;wheel.rig.visible=false;}
    updateWheelWarning();
    $("relicRiddle").classList.remove("wheel-danger");$("relicRiddle").style.zIndex="";
    $("relicClose").hidden=false;
    banner("Iron wheel disabled!","You are exactly where you were. Keep walking towards the key.");
    beep([784,988,1318,1760]);
  }
  else if(stage==="wall"){state.wallTrialDone=true;palaceDoorTarget=1;banner("The royal seal is broken!","The wall is opening. Walk straight ahead into the treasure hall.");beep([523,659,784,1047,1318]);}
 else if(stage==="sky"){state.won=true;state.coins+=250;$("win").querySelector("h2").textContent="ASCENSION COMPLETE";$("win").querySelectorAll("p")[0].textContent="YOU CONQUERED THE SKY CITADEL";$("win").querySelectorAll("p")[1].textContent="You mastered the final advanced challenge. The World Beyond is yours!";$("winGoldLine").hidden=false;$("score").textContent=state.coins;$("skyJourney").hidden=true;$("win").hidden=false;state.open=true;beep([523,659,784,1047,1319,1568,2093]);}
 pendingTrial=null;$("relicRiddle").hidden=true;state.open=stage==="boxReward";
}

function showRelicRiddle(kind,index){showTrial(kind,index);}
function answerRelic(choice){answerTrial(choice);}
$("relicClose").onclick=()=>{if(pendingTrial?.stage==="boxReward"){const chest=treasureChests[pendingTrial.index];if(chest)chest.rewardPrompted=false;}pendingTrial=null;$("relicRiddle").classList.remove("wheel-danger");$("relicRiddle").style.zIndex="";$("relicRiddle").hidden=true;state.open=false;};

function collectCoinPickups(){
  if(!state.playing||state.open||state.learning)return;
  // Match Castle Pro's 1.1-unit near-touch pickup range.
  treasureChestCoins.forEach(coin=>{
    if(coin.group.visible&&near(coin.x,coin.z,1.1)){
      coin.group.visible=false;state.coins++;$("coins").textContent=state.coins;saveLocalProgress();
      beep([988,1318],"triangle");
      banner("Golden coin collected!","You collected a coin · "+state.coins+" total.");
    }
  });
  coins.forEach(coin=>{
    if(coin.m.visible&&near(coin.x,coin.z,1.1)){
      coin.m.visible=false;state.coins++;$("coins").textContent=state.coins;
      beep([988,1318],"triangle");
    }
  });
}

function collect() {
  if(state.open)return;
  learningScrolls.forEach(s=>{if(state.learning && !s.found && near(s.x,s.z,2.4)){s.found=true;s.group.visible=false;state.learned.add(s.index);beep([523,659,784,1047]);banner("A new lesson awaits",LEARNING_PATH[state.language || "python"][s.index].label+" · Your lesson is ready.");openPuzzle();}});
  if (!state.learning && state.solved<N) {
     const i=state.solved,k=keyItems[i];
     if(!state.keys.has(i)&&!state.firstKeys.has(i)&&k&&near(k.x,k.z,2.3))showRelicRiddle("key",i);
     if(state.keys.has(i)&&nearGate()&&state.gatePanelChapter!==i)showGatePanel();
     if(!nearGate()&&state.gatePanelChapter===i&&$("gatePanel").hidden)state.gatePanelChapter=-1;
  }
   // Both Python and Go chapters use the two-key treasure chest quest.
   if(!state.learning&&!state.open){
     treasureChests.forEach(item=>{if(!near(item.x,item.z,2.8))item.reminderShown=false;});
     const sealedChest=treasureChests.find(item=>item.group.visible&&!item.opened&&!state.firstKeys.has(item.index)&&near(item.x,item.z,2.8));
     if(sealedChest&&!sealedChest.reminderShown){sealedChest.reminderShown=true;banner("The treasure chest is sealed","Go find and solve the first glowing key riddle before opening this chest.");}
     const chest=treasureChests.find(item=>item.group.visible&&!item.opened&&!item.opening&&!item.unlocking&&state.firstKeys.has(item.index)&&chestFrontReady(item));
     if(chest){showRelicRiddle("box",chest.index);return;}
     treasureChests.forEach(item=>{
       const showKeyPrompt=item.group.visible&&item.opened&&!item.rewardSolved;
       item.keyPrompt.visible=!!showKeyPrompt;
     });
   }
  const island = Math.floor(-(cam.z-0)/GAP);
  if (island >= 0 && island < N && !state.seen.has(island)) {
    state.seen.add(island);
    banner(`Chapter ${island+1}: ${CHAMBERS[island].name}`, state.learning ? "Find the glowing lesson scroll." : "Explore carefully. Press H if you need a clue to the hidden key.");
  }
   // The final gate riddle is the last seal: no extra wall riddle or hidden doorway follows it.
  if (!state.won && state.solved === N && near(0, END-38, 3)) {
    state.won = true; if(!state.learning) state.coins += 100; beep([523,659,784,1047,1319]);
    if(state.learning){$("win").querySelector("h2").textContent="Learning path complete";$("win").querySelectorAll("p")[0].textContent="YOU MASTERED THE WORLD BEYOND";$("win").querySelectorAll("p")[1].textContent="You explored the ${state.language.toUpperCase()} learning path and completed its programming challenges.";$("winGoldLine").hidden=true;$("skyJourney").hidden=true;}else{$("win").querySelector("h2").textContent="The World Beyond is yours";$("winGoldLine").hidden=false;$("skyJourney").hidden=true;}
    $("score").textContent = state.coins; $("win").hidden = false; state.open = true;
    if (treasureGlow) treasureGlow.intensity = 5.5;
    banner(state.learning ? "Learning path complete" : "The final treasure is yours", state.learning ? `You completed the ${state.language.toUpperCase()} programming path.` : "You completed all eight challenge realms.");
  }
}

function hud() {
  $("hud").hidden = !state.playing;
  if(state.expedition){
    $("hudLabel").textContent=state.libraryJourney?"Learning Path":"Exploration";
    $("count").textContent=state.libraryJourney?"Reading Library":"Sunwater Workshop";
    $("coins").textContent=workshopXP();
    $("goldLabel").hidden=!!state.libraryJourney;
    $("goldLabel").firstChild.textContent=" XP ";
    $("key").textContent="";
    $("tip").textContent=state.open?"":workshopObjective();
    $("dots").hidden=true;
    return;
  }
  $("hudLabel").textContent="Gates";
  $("dots").hidden=false;
  $("goldLabel").firstChild.textContent="🪙 Gold ";
  $("count").textContent = `${state.solved}/${N}` + (state.save ? "" : " · practice");
  $("coins").textContent = state.offering ? "✨" : state.coins;
  const goldLabel = $("goldLabel"); if (goldLabel) goldLabel.hidden = state.learning;
  updateKeyBadge();
   $("key").textContent = state.solved >= N ? "" : state.offering ? "✨ Key offered" : `${state.keys.has(state.solved)?"🔑":"🔒"} Golden key`;
  [...$("dots").children].forEach((d, i) => d.style.background =
    i < state.solved ? "#"+color(CHAMBERS[i].color).getHexString() : "#ffffff30");
  $("tip").textContent = !state.playing || state.open ? ""
    : state.won ? "You claimed the treasure. Well done!" : state.learning && state.solved < N && !state.learned.has(state.solved) ? "Find the glowing parchment on this island and study its lesson." : state.solved === N ? (state.learning ? `You completed the ${state.language.toUpperCase()} path. Open the final hall.` : "Follow the flower-lined path to the royal treasure.")
     : nearGate() ? (state.learning ? (state.learned.has(state.solved) ? "Find the lesson and study "+CHAMBERS[state.solved].name : "Find this island’s glowing lesson scroll.") : state.keys.has(state.solved) ? "Return to the gate and submit your golden key." : "Find the glowing golden key in this realm.")
     : state.keys.has(state.solved) ? "Return to the gate and submit your golden key." : "Find the glowing golden key in this realm.";
}


function getChallengeCode(i,a,b){
 const py=[
  `x = ${a}\nx = x + ${b} * 2\nprint(x)`,
  `power = ${a*10}\nparts = ${b}\nprint(power // parts)`,
  `a, b = ${a}, ${b}\nif a > b:\n    print(a - b)\nelse:\n    print(a + b)`,
  `total = 0\nfor i in range(1, ${a+6}):\n    if i == ${b}:\n        continue\n    total += i\nprint(total)`,
  `def mix(x, y):\n    return x * y, x + y\np, s = mix(${a}, ${b})\nprint(p - s)`,
  `items = [${a}, ${b}, ${a+b}]\nitems.append(len(items))\nprint(items[3] * items[0] + items[2])`,
  `class Box:\n    def __init__(self, n): self.n = n\n    def add(self, amount): self.n += amount\nbox = Box(${a})\nbox.add(${b})\nprint(box.n)`,
  `value = int("42")\nprint(value + ${a} + ${b})`
 ];
 const go=CHAMBERS[i].code(a,b);
 if(state.challengeLevel==="adventurous"){
   if(state.language==="python") return "# ADVENTUROUS TRIAL\n"+py[i]+"\n# Trace every step before answering.";
   return "// ADVENTUROUS TRIAL\n"+go+"\n// Trace every step before answering.";
 }
 return state.language==="python"?py[i]:go;
}

// Deterministic local puzzle numbers for offline practice.
function params(chamber, address) {
  let h = 0;
  for (let i = 0; i < address.length; i++) h = (h*31 + address.charCodeAt(i)) % 100003;
  h += chamber*17;
  if(state.challenge && state.challengeLevel==="adventurous")
    return [7 + h%13, 5 + Math.floor(h/7)%11];
  return [2 + h%7, 2 + Math.floor(h/7)%5];
}

// All progress is local practice progress; no wallet or network calls are made.
function openPuzzle() {
  const i = state.solved, ch = CHAMBERS[i], [a, b] = params(i+1, state.address);
  state.open = true;
  const course = state.learning ? LEARNING_PATH[state.language || "python"][i] : null;
  const challengeCode = state.challenge ? getChallengeCode(i,a,b) : null;
  $("title").textContent = `${i+1}. ${course ? course.label : ch.name}`+(state.challenge?" · "+state.challengeLevel.toUpperCase():"");
  $("lesson").textContent = course ? course.lesson : ch.lesson;
  $("lessonTakeaway").textContent = course ? "Remember this idea. You will use it in the challenge ahead." : ch.hint;
  $("code").textContent = course ? course.code : challengeCode || ch.code(a, b);
  $("answer").value = ""; $("msg").textContent = ""; $("chain").textContent = "";
  $("learnStage").hidden = !state.learning; $("challengeStage").hidden = state.learning;
  $("learningQuizStage").hidden = true;
  $("stageLabel").textContent = state.learning ? "PRACTICE QUIZ" : "LEARN";
  if(state.learning){
    $("learnStage").hidden=false;$("challengeStage").hidden=true;$("learningQuizStage").hidden=true;
    const q=LEARNING_PATH[state.language || "python"][i];$("learningQuizQuestion").textContent=q.q;
    $("learningQuizAnswers").replaceChildren(...q.opts.map((label,n)=>{
      const b=button(label,()=>{
        [...$("learningQuizAnswers").children].forEach(x=>x.disabled=true);
        if(n===q.correct){$("learningQuizFeedback").textContent="Correct! Lesson understood. Gate unlocked.";beep([659,784,988]);$("learningQuizContinue").hidden=false;}
        else{$("learningQuizFeedback").textContent="Not quite. Revisit the parchment lesson, then try again.";[...$("learningQuizAnswers").children].forEach(x=>x.disabled=false);}
      });return b;
    }));
    $("learningQuizFeedback").textContent="Choose the best answer from the lesson.";
    $("learningQuizContinue").hidden=true;$("learningQuizContinue").onclick=advance;
  }
  $("puzzle").hidden = false;
}
function closePuzzle() { state.open = false; $("puzzle").hidden = true; }
function advance() { state.offering=false;$("slotOne").classList.remove("offering");state.gatePanelChapter=-1; state.solved++; treasureChests.forEach(chest=>{chest.group.visible=!state.learning&&chest.index<=state.solved;}); if(!state.learning) state.coins += 10;saveLocalProgress();closePuzzle(); openGate(state.solved-1); }

function button(label, action) {
  const b = document.createElement("button");
  b.textContent = label; b.onclick = action;
  return b;
}


function check() {
  const i = state.solved, ch = CHAMBERS[i], [a, b] = params(i+1, state.address);
  const answer = $("answer").value.trim();
  if (!/^-?\d+$/.test(answer) || Number(answer) !== ch.solve(a, b)) {
    $("msg").textContent = "Not yet. Trace the code line by line, or use the hint.";
    wrongSound();return;
  }
  $("msg").textContent = "Correct! The output is " + Number(answer) + ".";
  if(state.learning){$("chain").replaceChildren(button("Continue", advance));}else{state.codeKeys.add(i);beep([659,784,988,1318]);$("msg").textContent="Code accepted! Return to the gate and submit your golden key."; $("chain").replaceChildren(button("Return to the gate", closePuzzle));}
}

function showInteraction(kind){
 pendingInteraction=kind;state.open=true;
  $("interactionTitle").textContent="Golden Key";
  $("interactionText").textContent="You found the golden key! Press A to accept it.";
 $("interactionPanel").hidden=false;
}
const PROGRESS_KEY="odyssey-progress-v1";
function saveLocalProgress(){try{localStorage.setItem(PROGRESS_KEY,JSON.stringify({language:state.language,mode:state.challenge?"challenge":"learning",level:state.challengeLevel,solved:state.solved,coins:state.coins}));}catch(err){console.warn("Progress could not be saved:",err);}}
function restoreLocalProgress(language,mode,level){try{const saved=JSON.parse(localStorage.getItem(PROGRESS_KEY)||"null");if(saved&&saved.language===language&&saved.mode===mode&&(mode!=="challenge"||saved.level===level)){state.solved=Math.max(0,Math.min(N,Number(saved.solved)||0));state.coins=Math.max(0,Number(saved.coins)||0);return state.solved;}}catch(err){console.warn("Saved progress could not be read:",err);}return 0;}
function start() {
  gates.forEach(g=>g.visible=!state.expedition);
  gateOpeningOrbs.forEach(item=>{scene.remove(item.orb);item.orb.material.dispose();});
  gateOpeningOrbs.length=0;
  gates.forEach(g=>{g.userData.openProgress=0;g.userData.orbsSpawned=false;g.userData.glowFinished=false;g.userData.glowMaterials=null;});
  cam.y=2.3;cam.yaw = 0; state.health=3;state.batsCleared=0;state.invulnerableUntil=0;ensureDamageUI();healthHud.textContent="♥ ♥ ♥";state.playing = true; $("start").hidden = true; document.activeElement.blur();
  treasureChests.forEach(chest=>{
    chest.group.visible=!state.learning&&chest.index<=state.solved;
    chest.opened=false;chest.opening=false;chest.openProgress=0;chest.unlocking=false;chest.rewardSolved=false;chest.rewardPrompted=false;chest.reminderShown=false;
    chest.model.rotation.set(0,0,0);chest.lidPivot.rotation.set(0,0,0);chest.insideKey.visible=true;chest.keyPrompt.visible=false;chest.halo.material.opacity=.52;chest.light.intensity=.85;chest.treasureAura.material.opacity=0;chest.treasureBeam.material.opacity=0;chest.keyLight.intensity=.35;
    chest.coins.forEach(coin=>{coin.group.visible=false;coin.group.position.y=coin.baseY;});
  });
  chestKeyAnimations.forEach(anim=>disposeTransientKey(anim.mesh));
  rewardKeyAnimations.forEach(anim=>disposeTransientKey(anim.mesh));
  gateUnlockAnimations.forEach(anim=>anim.keys.forEach(key=>disposeTransientKey(key.mesh)));
  chestKeyAnimations.length=0;rewardKeyAnimations.length=0;gateUnlockAnimations.length=0;
  carriedKeyKind=null;updateKeyBadge();
  // Every uncompleted gate starts with a fully seated, closed shackle.
  gateLocks.forEach((lock,index)=>{
    if(!lock)return;
    const shackle=lock.userData.shackleGroup;
    if(shackle){shackle.position.set(0,1.02,.02);shackle.rotation.set(0,0,0);}
    lock.visible=!state.expedition&&!state.learning&&index>=state.solved;
  });
  learningScrolls.forEach(s=>s.group.visible=state.learning&&!s.found);
   if(state.learning){coins.forEach(c=>c.m.visible=false);keyItems.forEach(k=>{k.key.visible=false;k.light.visible=false;k.halo.visible=false;k.spark.visible=false;});}
  setWheelWarning(false);
  hazardWheels.forEach(h=>h.warningActive=false);
  if(!audio||audio.state==="closed")audio=new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==="suspended")audio.resume().catch(err=>console.warn("Audio could not resume:",err));
  for (let i = 0; i < state.solved; i++) { state.keys.add(i); state.seen.add(i); }
  if (state.solved > 0) cam.z = gateZ(state.solved-1) - 3;
  const touch=$("touchControls");if(touch)touch.hidden=false;
}
function setRealm(language){
 state.expedition=false;
 state.libraryJourney=false;state.libraryLanguage=null;
 workshop.group.visible=false;
 workshopUI.updatePrompt(null);
 $("workshopInteract").hidden=true;
 state.language=language;
 pythonRealmDecor.forEach(g=>g.visible=language==="python"||g.userData.sharedTreasure===true);
 pythonCommonDecor.forEach(g=>g.visible=language==="python");
 goRealmDecor.forEach(g=>g.visible=language==="go");
 realmPaletteMeshes.forEach(({mesh,original})=>mesh.material.color.set(original));
 terrainMeshes.forEach(m=>m.visible=language==="python");
 pathMeshes.forEach(m=>m.visible=language==="python");
 goCourtyard.forEach(m=>m.visible=language==="go");
 goHideObjects.forEach(o=>o.visible=language==="python");
 scene.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){
   if(!o.userData.realmBaseColor)o.userData.realmBaseColor=o.material.color.clone();
   const hsl={h:0,s:0,l:0};o.userData.realmBaseColor.getHSL(hsl);
   o.material.color.copy(o.userData.realmBaseColor);
 }});
 sea.visible=language==="python";

 scene.fog.color.set(language==="go"?0xc9c1a8:0xd98f9a);
 sun.color.set(language==="go"?0xffe2b3:0xffd2a8);
 const hemi=scene.children.find(o=>o.isHemisphereLight);
 if(hemi){hemi.color.set(language==="go"?0xfff0d2:0xb9c4ff);hemi.groundColor.set(language==="go"?0x52634a:0x4a5a3a);}
}
function startLearning(language){
  flyingBats.forEach(b=>{b.group.visible=false;b.active=false;});

  setRealm(language);state.challenge=false;state.learning=true; state.solved=0; state.learned.clear();
  state.keys.clear();  state.codeKeys.clear(); state.submitted.clear(); state.seen.clear(); state.won=false;state.coins=0;restoreLocalProgress(language,"learning",""); cam.x=0; cam.z=6;
  learningScrolls.forEach(s=>{s.found=false;s.group.visible=true;});
  start(); banner(language==="python"?"Welcome to the Emerald Grove":"Welcome to the Pink Palace",`Your ${language.toUpperCase()} journey begins. Find the glowing scrolls.`);
}
// Learning buttons are handled by the immersive Learning Atelier in index.html.
let pendingChallengeLanguage="python";
function chooseChallenge(language){pendingChallengeLanguage=language;$("difficulty").hidden=false;}
$("pythonChallenge").onclick=()=>chooseChallenge("python");
$("goChallenge").onclick=()=>chooseChallenge("go");
$("difficultyClose").onclick=()=>$("difficulty").hidden=true;
$("beginnerChallenge").onclick=()=>startChallenge(pendingChallengeLanguage,"beginner");
$("advancedChallenge").onclick=()=>startChallenge(pendingChallengeLanguage,"adventurous");
function startChallenge(language,level){
  flyingBats.forEach((bat,i)=>{bat.active=level==="adventurous";bat.group.visible=level==="adventurous";});

  setRealm(language);state.learning=false;state.challenge=true;state.challengeLevel=level;state.health=3;
  state.solved=0;state.coins=0;state.keys.clear();state.firstKeys.clear();state.codeKeys.clear();state.submitted.clear();state.seen.clear();state.won=false;state.wallTrialDone=false;try{localStorage.removeItem(PROGRESS_KEY);}catch(e){}
  state.address="challenge-"+language+"-"+level;state.save=false;cam.x=0;cam.z=6;
  $("difficulty").hidden=true;start();
  banner(level==="beginner"?"Beginner challenge":"Adventurous challenge",
    language.toUpperCase()+" · "+(level==="beginner"?"Build confidence with core logic.":"Solve tougher multi-step code trials."));
}

$("check").onclick = check;
$("toChallenge").onclick = () => {
  $("learnStage").hidden = true;
  if(state.learning){$("learningQuizStage").hidden=false;$("stageLabel").textContent="PRACTICE QUIZ";}
  else{$("challengeStage").hidden=false;$("stageLabel").textContent="KNOWLEDGE CHECK";$("answer").focus();}
};
$("close").onclick = closePuzzle;
$("hintBtn").onclick = () => $("msg").textContent = CHAMBERS[state.solved].hint;

$("skyJourney").onclick=()=>{ $("win").hidden=true;state.won=false;state.open=false;cam.x=28;cam.y=9.35;cam.z=END-38;showTrial("sky",0); };
$("again").onclick = () => {try{localStorage.removeItem(PROGRESS_KEY);}catch(e){}location.reload();};
$("gateClose").onclick=()=>{$("gatePanel").hidden=true;state.gatePanelChapter=state.solved;state.open=false;};
function returnToWorlds(){state.playing=false;state.open=false;state.expedition=false;workshop.group.visible=false;workshopUI.updatePrompt(null);$("workshopInteract").hidden=true;$("workshopNavigation").hidden=true;$("workshopHelp").hidden=true;$("puzzle").hidden=true;$("gatePanel").hidden=true;$("win").hidden=true;$("hud").hidden=true;$("start").hidden=false;const touch=$("touchControls");if(touch)touch.hidden=true;for(const k in keys)keys[k]=false;}
$("exitGame").onclick=returnToWorlds; $("exitWin").onclick=returnToWorlds;

addEventListener("keydown", e => {
  if($("workshopDialog").open||$("workshopTutorial").open)return;
  if (e.code === "Escape") { if (!$("puzzle").hidden) closePuzzle(); else if (!$("gatePanel").hidden) { $("gatePanel").hidden=true; state.open=false; } else if(state.playing){returnToWorlds();} return; }
  if (state.open) {
    if (e.code === "Enter" && !$("puzzle").hidden) check();
    return;
  }
  keys[e.code] = true;
  if (!state.playing) return;
  if(e.code==="KeyE"&&state.expedition&&nearLibraryDoor(cam.x,cam.z)){
    e.preventDefault();openCourtyardLibrary();return;
  }
  if(e.code==="KeyE"&&state.expedition){
    e.preventDefault();
    const target=workshopTarget();
    if(target)openWorkshop(target);
    return;
  }
  if (e.code === "KeyH" && !state.learning && !state.challenge) { state.hintActive=true; banner("A little clue","Look for a soft golden shimmer in this royal garden."); setTimeout(()=>state.hintActive=false,5000); }
  if (e.code === "KeyE" && state.learning && nearGate()) {
    e.preventDefault();if(state.learned.has(state.solved))openPuzzle();
  }
});
addEventListener("keyup", e => keys[e.code] = false);
addEventListener("blur", () => { for (const k in keys) keys[k] = false; });
let drag = null;
const view=$("view"),touchControls=$("touchControls");
if(touchControls)touchControls.querySelectorAll("[data-key]").forEach(button=>{
  const code=button.dataset.key,down=e=>{e.preventDefault();keys[code]=true;button.setPointerCapture?.(e.pointerId);},up=e=>{e.preventDefault();keys[code]=false;};
  button.addEventListener("pointerdown",down);button.addEventListener("pointerup",up);button.addEventListener("pointercancel",up);button.addEventListener("lostpointercapture",up);
});
const keyPickRaycaster=new THREE.Raycaster();
const keyPickPointer=new THREE.Vector2();
view.addEventListener("pointerdown", e => {
  if(state.playing&&!state.open){
    keyPickPointer.set((e.clientX/innerWidth)*2-1,-(e.clientY/innerHeight)*2+1);
    keyPickRaycaster.setFromCamera(keyPickPointer,camera);
    const chest=treasureChests.find(item=>item.group.visible&&item.opened&&!item.rewardSolved&&item.insideKey.visible);
    if(chest&&chestFrontReady(chest)&&keyPickRaycaster.intersectObject(chest.insideKey,true).length){
      chest.keyPrompt.visible=false;showTrial("boxReward",chest.index);return;
    }
  }
  drag = [e.clientX, e.clientY]; view.setPointerCapture(e.pointerId);
});
view.addEventListener("pointerup", () => drag = null);
view.addEventListener("pointermove", e => {
  if (!drag) return;
  workshopFocus=null;
  cam.yaw += (e.clientX - drag[0])*0.004;
  cam.pitch = Math.max(-0.9, Math.min(0.9, cam.pitch - (e.clientY - drag[1])*0.004));
  drag = [e.clientX, e.clientY];
});

CHAMBERS.forEach(() => $("dots").appendChild(document.createElement("i")));

let last=0,lastHud=0,lastFrameDraw=0,lastResolutionCheck=0,lastInteractionCheck=0,lastPerformanceUpdate=0,lastLightCull=0,frameTimeAverage=16.7;
let renderWidth=0,renderHeight=0,renderScale=Math.min(devicePixelRatio||1,1.1);
renderer.info.autoReset=false;
function applyRenderSize(){
  const w=innerWidth,h=innerHeight;
  renderer.setPixelRatio(renderScale);renderer.setSize(w,h,false);
  camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix();
  renderWidth=w;renderHeight=h;
}
function frame(t) {
  // The reading hall owns rendering and input while it is open.
  if(document.body.classList.contains("library-active")){last=t;lastFrameDraw=t;requestAnimationFrame(frame);return;}
  updateRoyalKeyGlow(t);
  const rawFrameMs=lastFrameDraw?Math.min(100,t-lastFrameDraw):16.7;
  lastFrameDraw=t;
  frameTimeAverage=frameTimeAverage*.92+rawFrameMs*.08;
  const dt=Math.min(0.05,(t-(last||t-16.7))/1000);last=t;
  if(workshopFocus&&state.expedition){
    if(keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight)workshopFocus=null;
    else{
      const f=workshopFocus;
      f.elapsed=Math.min(1,f.elapsed+dt/.8);
      const t=f.elapsed*f.elapsed*(3-2*f.elapsed);
      cam.x=f.x+(17-f.x)*t;cam.z=f.z+(4-f.z)*t;
      cam.yaw=f.yaw+f.turn*t;cam.pitch=f.pitch+(-.11-f.pitch)*t;
      if(f.elapsed===1)workshopFocus=null;
    }
  }else move(dt);
  const atLibrary=state.playing&&state.expedition&&!state.open;
  $("libraryDoorInteract").hidden=!atLibrary||!nearLibraryDoor(cam.x,cam.z);
  if(atLibrary&&Math.abs(cam.x-LIBRARY_DOOR.x)<1.45&&cam.z>=LIBRARY_DOOR.threshold){
    openCourtyardLibrary();
  }
  if(state.playing&&!state.expedition)collectCoinPickups();
  if(t-lastLightCull>220){
    lastLightCull=t;
    proximityLights.forEach(({light,x,z,radius})=>{
      const dx=cam.x-x,dz=cam.z-z;
      light.visible=dx*dx+dz*dz<radius*radius;
    });
  }
  updateWheelWarning();
  if(state.playing&&t-lastInteractionCheck>=90){
    if(state.expedition)workshopUI.updatePrompt(state.open?null:workshopTarget());
    else collect();
    lastInteractionCheck=t;
  }else if(!state.playing)cam.yaw=Math.sin(t/5000)*0.2;
  if(state.expedition){
    const p=workshopUI.progress();
    if(p.powered)workshop.wheel.rotation.z-=dt*1.7;
    workshop.waterLines.visible=p.powered;
    if(p.powered)workshop.flowWater(t/1000);
    workshop.consoleLight.intensity+=((p.powered?4:2.5)-workshop.consoleLight.intensity)*Math.min(1,dt*4);
    workshop.prismLight.intensity+=((p.discovery?4:markerUnlocked(p)?1.4:0)-workshop.prismLight.intensity)*Math.min(1,dt*4);
    workshop.beacon.material.emissive.setHex(p.discovery?0x38a9ba:0x000000);
    workshop.beacon.material.emissiveIntensity=p.discovery?1.8:0;
    if(p.discovery)workshop.beacon.rotation.y+=dt*1.2;
    workshop.guide.visible=!markerUnlocked(p);
    workshop.prismGuide.visible=markerUnlocked(p)&&!p.discovery;
    workshop.ring.visible=!p.powered;
  }
  const w=innerWidth,h=innerHeight;
  if(w!==renderWidth||h!==renderHeight)applyRenderSize();
  // Adapt internal resolution gradually: preserve clarity when smooth, reduce GPU load when frames slow.
  if(t-lastResolutionCheck>1400){
    lastResolutionCheck=t;
    const maxScale=Math.min(devicePixelRatio||1,1.1);
    const nextScale=frameTimeAverage>25?Math.max(.8,renderScale-.08):frameTimeAverage<18?Math.min(maxScale,renderScale+.025):renderScale;
    if(Math.abs(nextScale-renderScale)>.001){renderScale=nextScale;applyRenderSize();}
  }
  // Smoothly lift the camera into a gentle overhead chest view as the player approaches.
  const nearestChest=treasureChests.reduce((best,chest)=>{
    const d=Math.hypot(cam.x-chest.x,cam.z-chest.z);
    return !best||d<best.distance?{chest,distance:d}:best;
  },null);
  const chestViewTarget=state.playing&&nearestChest&&nearestChest.distance<6.2&&!nearestChest.chest.rewardSolved?1:0;
  chestCameraBlend+=(chestViewTarget-chestCameraBlend)*Math.min(1,dt*2.8);
  const cameraY=(cam.y||2.3)+chestCameraBlend*.65;
  const cameraPitch=cam.pitch-chestCameraBlend*.58;
  camera.position.set(cam.x,cameraY,cam.z);
  camera.rotation.set(cameraPitch,-cam.yaw,0);
  if(state.expedition&&!state.libraryJourney)updateWorkshopMarkers();
  for(let ri=rewardKeyAnimations.length-1;ri>=0;ri--){
    const anim=rewardKeyAnimations[ri],p=Math.min(1,(t-anim.started)/anim.duration),q=1-p;
    const target=getKeyBadgeWorldTarget();
    // A quadratic arc lifts the key out of the chest and guides it into the HUD seal.
    anim.mesh.position.set(
      q*q*anim.start.x+2*q*p*anim.control.x+p*p*target.x,
      q*q*anim.start.y+2*q*p*anim.control.y+p*p*target.y,
      q*q*anim.start.z+2*q*p*anim.control.z+p*p*target.z
    );
    anim.mesh.rotation.y=t/520;anim.mesh.rotation.z=Math.sin(p*Math.PI)*.22;
    const shrink=p>.82?Math.max(.025,1-(p-.82)/.18):1;
    anim.mesh.scale.setScalar(.92*shrink);
    if(p>=1){
      disposeTransientKey(anim.mesh);
      carriedKeyKind="gold";updateKeyBadge();
      // Restore the normal first-person view once the royal key reaches the HUD.
      cam.yaw=0;cam.pitch=-0.04;chestCameraBlend=0;
      const badge=$("companionKeyHud");if(badge){badge.classList.remove("key-claimed");void badge.offsetWidth;badge.classList.add("key-claimed");}
      const openedAt=t;
      anim.chest.coins.forEach((coin,n)=>{coin.group.visible=true;coin.group.position.y=coin.popStartY+n*.1;coin.popStarted=openedAt;});
      rewardKeyAnimations.splice(ri,1);state.open=false;
      banner("Your royal key is secured!","The key has entered its royal seal. Collect the golden coins around the chest.");
      beep([988,1175,1318,1568,1760,2093]);
    }
  }
  sky.position.copy(camera.position); stars.position.set(cam.x, 0, cam.z);
  moon.position.set(cam.x-90, 90, cam.z-145);
  sun.position.set(cam.x-18, 30, cam.z+6); sun.target.position.set(cam.x, 0, cam.z-10);
  for(let ci=chestKeyAnimations.length-1;ci>=0;ci--){
    const anim=chestKeyAnimations[ci];
    if(anim.phase==="fly"){
      const elapsed=t-anim.started,p=Math.min(1,elapsed/anim.duration),ease=1-Math.pow(1-p,3),q=1-ease;
      anim.mesh.position.set(
        q*q*anim.start.x+2*q*ease*anim.control.x+ease*ease*anim.approach.x,
        q*q*anim.start.y+2*q*ease*anim.control.y+ease*ease*anim.approach.y,
        q*q*anim.start.z+2*q*ease*anim.control.z+ease*ease*anim.approach.z
      );
      anim.mesh.quaternion.copy(anim.baseQuaternion);
      if(p>=1){
        anim.chest.model.attach(anim.mesh);
        // The keyhole is at the front (+Z). The bow remains outside; the shaft faces -Z.
        anim.mesh.position.set(0,.53,1.18);
        anim.mesh.quaternion.copy(anim.baseQuaternion);
        anim.phase="insert";anim.insertStarted=t;
        banner("Grey key aligned!","Its round bow stays outside. The grey shaft is sliding straight into the chest lock…");
        beep([784,988,1175]);
      }
    }else if(anim.phase==="insert"){
      const p=Math.min(1,(t-anim.insertStarted)/560),ease=1-Math.pow(1-p,3);
      anim.mesh.position.set(0,.53,1.18+(.91-1.18)*ease);
      anim.mesh.quaternion.copy(anim.baseQuaternion);
      if(p>=1){
        anim.mesh.position.set(0,.53,.91);
        anim.phase="turn";anim.turnStarted=t;
        banner("Shaft inserted!","The key's round bow is still outside the lock. Now the key is turning…");
        beep([988,1175,1318]);
      }
    }else{
      const p=Math.min(1,(t-anim.turnStarted)/760),ease=1-Math.pow(1-p,3);
      anim.mesh.position.set(0,.53,.91);
      turnKeyAroundShaft(anim.mesh,anim.baseQuaternion,ease*Math.PI*2);
      if(p>=1){
        disposeTransientKey(anim.mesh);
        anim.chest.unlocking=false;anim.chest.opening=true;anim.chest.openingAt=t;
        anim.chest.openProgress=0;anim.chest.halo.material.opacity=.95;anim.chest.light.intensity=2.2;
        chestKeyAnimations.splice(ci,1);
        banner("The chest lock clicks open!","The royal treasure chest is opening…");
        beep([784,988,1175,1568]);
      }
    }
  }
  treasureChests.forEach(chest=>{if(chest.opening){
    const p=Math.min(1,(t-chest.openingAt)/2100),ease=1-Math.pow(1-p,3);
    chest.openProgress=ease;
    chest.lidPivot.rotation.x=-1.2*ease+Math.sin(p*Math.PI*2)*.018*(1-p);
    chest.lidPivot.rotation.y=Math.sin(p*Math.PI)*.035;
    chest.halo.material.opacity=.98-.36*p;
    chest.light.intensity=2.35-.55*p;
    chest.treasureAura.material.opacity=.3*ease;
    chest.treasureBeam.material.opacity=.2*ease;
    chest.keyLight.intensity=.35+2.75*ease;
    if(p>=1){chest.opening=false;chest.opened=true;state.open=false;beep([784,988,1175,1568,1760]);}
  }});
  for(let ai=gateUnlockAnimations.length-1;ai>=0;ai--){
    const anim=gateUnlockAnimations[ai],elapsed=t-anim.started;
    const entry=anim.keys[0],mesh=entry.mesh;
    if(anim.phase==="fly"){
      const p=Math.min(1,elapsed/anim.duration),ease=1-Math.pow(1-p,3);
      mesh.position.lerpVectors(entry.start,anim.approach,ease);
      mesh.quaternion.copy(anim.baseQuaternion);
      if(p>=1){mesh.position.copy(anim.approach);anim.phase="align";anim.phaseStarted=t;}
    }else if(anim.phase==="align"){
      mesh.position.copy(anim.approach);
      mesh.quaternion.copy(anim.baseQuaternion);
      // A short still moment makes the key's straight alignment readable before insertion.
      if(t-anim.phaseStarted>=260){anim.phase="insert";anim.phaseStarted=t;}
    }else if(anim.phase==="insert"){
      const p=Math.min(1,(t-anim.phaseStarted)/anim.insertDuration),ease=1-Math.pow(1-p,3);
      mesh.position.lerpVectors(anim.approach,anim.target,ease);
      mesh.quaternion.copy(anim.baseQuaternion);
      if(p>=1){mesh.position.copy(anim.target);anim.phase="turn";anim.turnStarted=t;}
    }else{
      const turnElapsed=t-anim.turnStarted;
      const turn=Math.min(1,turnElapsed/anim.turnDuration);
      mesh.position.copy(anim.target);
      // Rotate around local +X (the key shaft), not around the lock face.
      turnKeyAroundShaft(mesh,anim.baseQuaternion,turn*Math.PI*.72);
      const lift=Math.min(1,Math.max(0,(turnElapsed-anim.turnDuration)/430)),shackle=anim.lock.userData.shackleGroup;
      if(shackle){shackle.position.y=1.02+lift*.72;shackle.rotation.z=lift*.18;}
      if(turnElapsed>anim.turnDuration+650){
        anim.keys.forEach(k=>disposeTransientKey(k.mesh));
        anim.lock.visible=false;gateUnlockAnimations.splice(ai,1);state.open=false;state.gatePanelChapter=-1;
        banner("Gate unlocked!","The ancient lock releases. The royal gates are opening…");
        beep([784,988,1175,1568,2093]);advance();
      }
    }
  }
  updateGateOpeningOrbs(t);
  gates.forEach((g,i)=>{
    const target=i<state.solved?1:0;
    const previousProgress=g.userData.openProgress||0;
    g.userData.openProgress=Math.min(target,g.userData.openProgress+dt*1.35);
    if(target>0&&previousProgress<=.001&&g.userData.openProgress>.001&&!g.userData.orbsSpawned){
      g.userData.orbsSpawned=true;
      spawnGateOpeningOrbs(g);
    }
    // Golden magical sheen while the gate begins to open.
    if(target>0&&!g.userData.glowFinished){
      if(!g.userData.glowMaterials){
        g.userData.glowMaterials=[];
        g.traverse(node=>{
          if(!node.isMesh)return;
          const mats=Array.isArray(node.material)?node.material:[node.material];
          mats.forEach(mat=>{if(mat&&mat.emissive)g.userData.glowMaterials.push({mat,color:mat.emissive.clone(),intensity:mat.emissiveIntensity||0});});
        });
      }
      const pulse=Math.max(0,1-g.userData.openProgress*1.35);
      g.userData.glowMaterials.forEach(({mat})=>{mat.emissive.set(0xffc044);mat.emissiveIntensity=.25+pulse*1.25;});
      if(g.userData.openProgress>=1){
        g.userData.glowMaterials.forEach(({mat,color,intensity})=>{mat.emissive.copy(color);mat.emissiveIntensity=intensity;});
        g.userData.glowMaterials=null;
        g.userData.glowFinished=true;
      }
    }
    g.children.forEach((hinge,j)=>{hinge.rotation.y=(j===0?-1:1)*g.userData.openProgress*1.28;});
  });
  if(palaceDoorTarget)palaceDoorProgress=Math.min(1,palaceDoorProgress+dt*1.8);
  palaceDoors.forEach(({hinge,side})=>{hinge.rotation.y=side*palaceDoorProgress*1.48;});
  if(palaceBlocker>=0) solids[palaceBlocker][0]=palaceDoorProgress>.86?1000:0;
   keyItems.forEach((k, i) => {
     const started=keyCollecting.get(i),fading=started!==undefined;
     const alreadyCollected=state.firstKeys.has(i);
     const active=!state.expedition && !state.learning && i===state.solved && (!alreadyCollected||fading);
     if(!active&&!fading){k.key.visible=false;k.light.visible=false;k.halo.visible=false;k.spark.visible=false;return;}
     k.key.visible=active;k.light.visible=active;k.halo.visible=active;k.spark.visible=active;
     k.key.rotation.y=t/500;
     if(fading){
       const p=Math.min(1,(performance.now()-started)/850),remain=1-p;
       k.key.scale.copy(k.baseScale).multiplyScalar(Math.max(.001,remain));
       k.key.position.y=k.baseY+Math.sin(t/360+i)*.18+p*1.25;
       k.halo.userData.opacityFactor=.72*remain;
       k.halo.userData.fireflies.forEach(({orb,outer,inner})=>{orb.scale.setScalar(Math.max(.15,remain));outer.material.opacity=.055*k.halo.userData.opacityFactor;inner.material.opacity=.16*k.halo.userData.opacityFactor;});
       k.spark.intensity=2.6*remain;
       if(p>=1){keyCollecting.delete(i);k.key.visible=false;k.light.visible=false;k.halo.visible=false;k.spark.visible=false;k.key.scale.copy(k.baseScale);}
     }else{
       k.key.scale.copy(k.baseScale);k.key.position.y=k.baseY+Math.sin(t/360+i)*.28;
       k.halo.rotation.z=t/1500;k.halo.userData.opacityFactor=.48+.34*(.5+.5*Math.sin(t/260));
       k.halo.userData.fireflies.forEach(({orb,outer,inner,phase})=>{
         orb.scale.setScalar(.88+.18*(.5+.5*Math.sin(t/170+phase)));
         outer.material.opacity=.055*k.halo.userData.opacityFactor;
         inner.material.opacity=.16*k.halo.userData.opacityFactor;
       });
       k.spark.intensity=1.4+1.2*(.5+.5*Math.sin(t/300));
     }
   });
   treasureChests.forEach(chest=>{
     if(chest.group.visible&&!chest.opened){
       chest.halo.material.opacity=.48+.24*(.5+.5*Math.sin(t/310+chest.index));
       chest.light.intensity=1.35+.55*(.5+.5*Math.sin(t/360+chest.index));
     }
   });
   treasureChestCoins.forEach(coin=>{
     if(coin.group.visible){
       const rise=Math.min(1,(performance.now()-coin.popStarted)/680);
       coin.group.position.y=coin.popStartY+(coin.baseY-coin.popStartY)*rise+Math.sin(t/340+coin.phase)*.1;
       coin.group.rotation.y=t/430+coin.phase;
     }
   });
  spin.forEach(m => {if(m.visible)m.rotation.y=t/600;});
  hazardWheels.forEach((h,i)=>{if(!h.rig.visible||h.cleared)return;h.rig.position.x=Math.sin(t/680+h.phase)*4.4;h.wheel.rotation.z=t/260*(i%2?-1:1);});
  flyingBats.forEach((b,i)=>{
    if(!b.active||!b.group.visible)return;
    const elapsed=t/1000+b.phase, swoop=(state.challenge&&state.challengeLevel==="adventurous"&&Math.sin(elapsed*1.35)>0.72);
    const guardingKey=state.challenge&&state.challengeLevel==="adventurous"&&!state.keys.has(i);
    const targetX=swoop?cam.x:(guardingKey?(keyItems[i]?.x??b.homeX):b.homeX+Math.sin(elapsed*.8)*2.4);
    const targetZ=swoop?cam.z-.65:(guardingKey?(keyItems[i]?.z??b.homeZ):b.homeZ+Math.cos(elapsed*.65)*1.7);
    b.group.position.x+=(targetX-b.group.position.x)*Math.min(1,dt*(swoop?2.8:1.15));
    b.group.position.z+=(targetZ-b.group.position.z)*Math.min(1,dt*(swoop?2.8:1.15));
    b.group.position.y=4.2+Math.sin(elapsed*3.2)*.55+(swoop?-.8:0);
    b.group.rotation.y=Math.atan2(cam.x-b.group.position.x,cam.z-b.group.position.z);
    b.mixer.update(dt);
    if(state.playing&&state.challenge&&state.challengeLevel==="adventurous"&&b.active&&Math.hypot(cam.x-b.group.position.x,cam.z-b.group.position.z)<2.05&&performance.now()>b.lastHit){
      b.lastHit=performance.now()+2600;hurt("A swooping castle bat");
      if(state.challenge&&state.challengeLevel==="adventurous"&&!state.open){showTrial("bat",state.solved,b);}
    }
    if(state.playing&&state.challenge&&state.challengeLevel==="adventurous"&&swoop&&!b.shrieked&&audio&&audio.state==="running"){
      b.shrieked=true;const o=audio.createOscillator(),g=audio.createGain();o.type="sawtooth";o.frequency.setValueAtTime(760,audio.currentTime);o.frequency.exponentialRampToValueAtTime(260,audio.currentTime+.34);g.gain.setValueAtTime(.0001,audio.currentTime);g.gain.exponentialRampToValueAtTime(.055,audio.currentTime+.04);g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.38);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.4);
    }else if(!swoop)b.shrieked=false;
  });
  learningScrolls.forEach((s,i)=>{if(state.learning&&!s.found){s.group.position.y=s.baseY+Math.sin(t/520+i)*.18;s.group.rotation.y=Math.sin(t/1300+i)*.16;s.group.rotation.z=Math.sin(t/700+i)*.045;}});
  flames.forEach((f, i) => f.scale.setScalar(1 + 0.25*Math.sin(t/90 + i*3)));
  if(seaMaterial.userData.shader)seaMaterial.userData.shader.uniforms.uSeaTime.value=t/1000;
  if(healthHud)healthHud.hidden=!state.playing||state.learning||state.expedition;
  if(t-lastHud>120){hud();lastHud=t;}
  renderer.info.reset();
  renderer.render(scene,camera);
  if(t-lastPerformanceUpdate>450){
    const panel=$("performancePanel"),stats=$("performanceStats");
    if(panel&&!panel.hidden&&stats){
      const info=renderer.info,fps=Math.round(1000/Math.max(1,frameTimeAverage));
      stats.textContent=`FPS ${fps} · Draw calls ${info.render.calls} · Triangles ${info.render.triangles.toLocaleString()} · Resolution ${Math.round(renderScale*100)}%`;
    }
    lastPerformanceUpdate=t;
  }
  requestAnimationFrame(frame);
}

const workshop=createWorkshop();
scene.add(workshop.group);
const libraryDoor=createLibraryDoor();
workshop.group.add(libraryDoor);
let workshopFocus=null;
const workshopUI=createWorkshopUI({
  onRequestOpen:target=>openWorkshop(target),
  onWatch:()=>{
    const yaw=Math.atan2(23-17,4-1);
    const turn=Math.atan2(Math.sin(yaw-cam.yaw),Math.cos(yaw-cam.yaw));
    workshopFocus={x:cam.x,z:cam.z,yaw:cam.yaw,pitch:cam.pitch,turn,elapsed:0};
  },
  onProgress:(p,stored,event)=>{
    if(event==="powered"){
      if(audio&&audio.state==="running")beep([784,1047],"sine");
      banner("Waterwheel powered!","The wheel is turning and water is flowing. Continue the learning stages.");
    }
    if(event==="discovery"){
      if(audio&&audio.state==="running")beep([988,1318],"triangle");
      banner("Prism activated!","Discovery complete · 30 XP earned.");
    }
    if(!stored)banner("Progress is available for this session","Browser storage could not be saved.");
  },
  onClose:()=>{state.open=false;for(const k in keys)keys[k]=false;}
});
function workshopXP(){
  const p=workshopUI.progress();
  return (p.go+p.python)*20+(p.discovery?30:0);
}
function workshopTarget(){
  return workshopTargetAt(cam.x,cam.z);
}
function workshopObjective(){
  if(state.libraryJourney){
    return "Reading Library · Walk through the brass doorway or press E near its entrance.";
  }
  const p=workshopUI.progress();
  if(p.discovery)return "Sunwater mission complete · Wheel powered · Prism activated.";
  const prism=markerUnlocked(p), x=prism?28:20.5, z=prism?-6:1;
  const distance=Math.round(Math.hypot(cam.x-x,cam.z-z));
  const angle=Math.atan2(x-cam.x,cam.z-z)-cam.yaw;
  const turn=Math.atan2(Math.sin(angle),Math.cos(angle));
  const arrow=Math.abs(turn)>2.4?"↶":turn<-.35?"←":turn>.35?"→":"↑";
  const goal=prism?"Activate the prism":p.powered?"Finish the learning stages at the console":"Restore the ancient waterwheel";
  return `${arrow} ${goal} · ${distance} units`;
}
const markerPosition=new THREE.Vector3();
function updateWorkshopMarkers(){
  const p=workshopUI.progress(), prism=markerUnlocked(p);
  $("workshopNavigation").hidden=false;
  camera.updateMatrixWorld();
  for(const [id,x,y,z,next,label] of [
    ["consoleMarker",20.5,3.2,1,!prism,"Waterwheel console"],
    ["prismMarker",28,2.5,-6,prism&&!p.discovery,p.discovery?"Prism complete":prism?"Prism":"Prism · locked"]
  ]){
    const el=$(id),distance=Math.hypot(cam.x-x,cam.z-z);
    markerPosition.set(x,y,z).project(camera);
    const visible=distance>4&&markerPosition.z>-1&&markerPosition.z<1&&
      Math.abs(markerPosition.x)<.95&&Math.abs(markerPosition.y)<.85;
    el.hidden=!visible;
    if(visible){
      el.classList.toggle("next",next);
      el.style.left=(markerPosition.x+1)*50+"%";
      el.style.top=(1-markerPosition.y)*50+"%";
      const text=`${next?"◆ ":""}${label} · ${Math.round(distance)}u`;
      if(el.textContent!==text)el.textContent=text;
    }
  }
}
function showWorkshopGuide(){
  if(!state.expedition||$("workshopTutorial").open||$("workshopDialog").open)return;
  state.open=true;for(const k in keys)keys[k]=false;
  $("workshopTutorial").showModal();
}
$("workshopHelp").onclick=showWorkshopGuide;
$("tutorialStart").onclick=()=>$("workshopTutorial").close();
$("workshopTutorial").addEventListener("close",()=>{
  state.open=false;for(const k in keys)keys[k]=false;
});
function openWorkshop(target){
  workshopFocus=null;
  state.open=true;for(const k in keys)keys[k]=false;
  workshopUI.updatePrompt(null);workshopUI.open(target);
}
function openCourtyardLibrary(){
  if(!state.playing||!state.expedition||state.open)return;
  workshopFocus=null;
  for(const k in keys)keys[k]=false;
  $("libraryDoorInteract").hidden=true;
  $("workshopNavigation").hidden=true;
  openReadingLibrary(state.libraryLanguage||"go",{
    canvas:view,renderer,camera,
    onExit:()=>{
      cam.x=24;cam.z=6.6;cam.y=2.3;cam.yaw=0;cam.pitch=-.04;
      drag=null;for(const k in keys)keys[k]=false;
    }
  });
}
function enterLibraryJourney(language){
  setRealm("go");
  state.expedition=true;state.libraryJourney=true;
  state.libraryLanguage=language==="go"?"go":"python";
  state.learning=false;state.challenge=false;state.solved=0;
  state.coins=0;state.won=false;state.open=false;state.keys.clear();state.seen.clear();
  $("learningStudio").hidden=true;
  start();
  cam.x=24;cam.z=4.65;cam.yaw=Math.PI;cam.pitch=.06;
  workshop.group.visible=true;treasureChests.forEach(c=>c.group.visible=false);
  $("workshopNavigation").hidden=true;$("workshopHelp").hidden=true;
}
setLibraryEntryHandler(enterLibraryJourney);
$("libraryDoorInteract").onclick=openCourtyardLibrary;
$("workshopStart").onclick=()=>{
  setRealm("go");
  state.expedition=true;state.learning=false;state.challenge=false;state.solved=0;
  state.libraryLanguage="go";
  state.coins=0;state.won=false;state.open=false;state.keys.clear();state.seen.clear();
  cam.x=13;cam.z=4;cam.yaw=Math.PI/2;cam.pitch=-.04;
  start();
  cam.yaw=Math.PI/2;cam.pitch=-.04;
  workshop.group.visible=true;
  treasureChests.forEach(c=>c.group.visible=false);
  $("workshopHelp").hidden=false;
  showWorkshopGuide();
};
try {
  await loadModels();
  buildWorld();
  $("loading").textContent = ""; $("pythonStart").disabled = $("goStart").disabled = $("pythonChallenge").disabled = $("goChallenge").disabled = false;
  $("workshopStart").disabled=false;
  document.querySelectorAll("[data-open-library]").forEach(b=>b.disabled=false);
  requestAnimationFrame(frame);
} catch (err) {
  $("loading").textContent = "Could not load the world. Refresh the page.";
  console.error(err);
}
window.game = { state, cam, params, keyItems, hazardWheels, flyingBats, END, gateZ };   // used by tests
