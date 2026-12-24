import * as THREE from "three";
import { mergeGeometries } from "./lib/utils/BufferGeometryUtils.js";
export { createWorkshopUI } from "./workshop-ui.js?v=2";

// A small, independently explorable courtyard. Static scenery is batched by material.
export function createWorkshop() {
  const group = new THREE.Group();
  group.visible = false;
  const materials = Object.fromEntries(Object.entries({
    stone: 0xa99a7d, light: 0xe4d1a3, roof: 0x306f70, wood: 0x75503a,
    brass: 0xc8994d, water: 0x399aab, leaf: 0x4d8664, flower: 0xf0a17b,
    dark: 0x344b49
  }).map(([name, color]) => [name, new THREE.MeshStandardMaterial({
    color, roughness: name === "brass" ? .35 : .82,
    metalness: name === "brass" ? .55 : .05
  })]));
  const batches = new Map();
  function piece(geometry, material, x, y, z, rx = 0, ry = 0, rz = 0) {
    const matrix = new THREE.Matrix4().compose(
      new THREE.Vector3(x,y,z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),
      new THREE.Vector3(1,1,1)
    );
    geometry.applyMatrix4(matrix);
    if (!batches.has(material)) batches.set(material, []);
    batches.get(material).push(geometry);
  }
  const box = (m,x,y,z,a,b,c,rx=0,ry=0,rz=0) =>
    piece(new THREE.BoxGeometry(a,b,c),m,x,y,z,rx,ry,rz);
  const cylinder = (m,x,y,z,a,b,h,n=10,rx=0,rz=0) =>
    piece(new THREE.CylinderGeometry(a,b,h,n),m,x,y,z,rx,0,rz);
  // The bridge overlaps the original courtyard at x=10.
  box("stone",19,-.24,1.5,20,.48,20);
  box("light",11,.015,4,5,.04,3);
  for (let x=13;x<=28;x+=2) for (let z=-7;z<=9;z+=2) {
    box((x+z)%4 ? "stone" : "light",x,.012,z,1.88,.024,1.88);
  }
  // Channel and wheel pavilion, with an open view from the entrance.
  box("dark",24,.06,1,5,.12,12);
  box("water",24,.13,1,4.5,.08,11.5);
  for (const x of [20.6,27.4]) for (const z of [-3,5]) {
    box("stone",x,.18,z,1,.36,1);
    cylinder("light",x,2.05,z,.21,.29,3.7,8);
    box("brass",x,3.8,z,.7,.2,.7);
  }
  box("wood",24,3.98,1,8, .25,9.2);
  box("roof",24,4.45,-1.35,8.5,.18,5.2,-.18);
  box("roof",24,4.45,3.35,8.5,.18,5.2,.18);
  box("brass",24,4.95,1,8.6,.18,.22);
  box("wood",21, .7,1, .4,1.4,1.8);
  box("brass",21,1.45,1,.65,.18,1.95);
  // Garden beds and repeated flowers.
  for (const z of [-6.8,9]) {
    box("light",18,.12,z,7,.24,1.4);
    box("dark",18,.25,z,6.7,.1,1.1);
    for (let j=0;j<9;j++) {
      const x=15+j*.75;
      cylinder("leaf",x,.46,z,.12,.17,.4,6);
      piece(new THREE.SphereGeometry(.19,6,4),"flower",x,.7+(j%2)*.08,z);
    }
  }
  // A small observatory marker for the optional discovery.
  cylinder("stone",28,.16,-6,.8,.95,.32);
  cylinder("brass",28,.65,-6,.24,.4,.8);
  const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(.38), materials.brass);
  beacon.material=materials.brass.clone();
  beacon.position.set(28,1.35,-6);
  group.add(beacon);
  for (const [name, geometries] of batches) {
    const merged = mergeGeometries(geometries, false);
    geometries.forEach(g=>g.dispose());
    const mesh = new THREE.Mesh(merged, materials[name]);
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  const wheel = new THREE.Group();
  const axle = new THREE.Group();
  axle.position.set(23,1.55,1);
  axle.rotation.y=-Math.PI/2;
  axle.add(wheel);
  // The wheel spins in its local XY plane, facing the courtyard entrance.
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.15,.12,8,24),materials.wood);
  wheel.add(rim);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    const spoke=new THREE.Mesh(new THREE.BoxGeometry(.13,1.15,.16),materials.brass);
    spoke.position.set(Math.sin(a)*.57,Math.cos(a)*.57,0);
    spoke.rotation.z=-a;
    wheel.add(spoke);
    const paddle=new THREE.Mesh(new THREE.BoxGeometry(.48,.24,.64),materials.wood);
    paddle.position.set(Math.sin(a)*1.18,Math.cos(a)*1.18,0);
    paddle.rotation.z=-a;
    wheel.add(paddle);
  }
  group.add(axle);
  const lineMat=new THREE.MeshBasicMaterial({
    color:0xa5f4ee,transparent:true,opacity:.68,depthWrite:false
  });
  const lineGeo=new THREE.BoxGeometry(.045,.008,.65);
  const waterLines=new THREE.InstancedMesh(lineGeo,lineMat,12);
  const waterPositions=[];
  const transform=new THREE.Object3D();
  for(let i=0;i<12;i++){
    waterPositions.push([22.3+(i%4)*1.05,.18,-4.3+Math.floor(i/4)*3.7+(i%2)*.6]);
  }
  waterLines.frustumCulled=false;
  group.add(waterLines);
  const consoleLight=new THREE.PointLight(0x8dffe1,2.5,7,2);
  consoleLight.position.set(20.1,2.5,1);group.add(consoleLight);
  const prismLight=new THREE.PointLight(0x72e8ff,0,7,2);
  prismLight.position.set(27.6,1.8,-6);group.add(prismLight);
  const signCanvas=document.createElement("canvas");
  signCanvas.width=512;signCanvas.height=192;
  const ctx=signCanvas.getContext("2d");
  ctx.fillStyle="#173c39";ctx.fillRect(0,0,512,192);
  ctx.strokeStyle="#ddbd78";ctx.lineWidth=10;ctx.strokeRect(8,8,496,176);
  ctx.fillStyle="#f4dfaa";ctx.textAlign="center";ctx.font="bold 45px Georgia";
  ctx.fillText("WATERWHEEL",256,79);
  ctx.font="bold 29px sans-serif";ctx.fillText("CONSOLE",256,132);
  const signTexture=new THREE.CanvasTexture(signCanvas);
  signTexture.colorSpace=THREE.SRGBColorSpace;
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.55,.58),
    new THREE.MeshBasicMaterial({map:signTexture,side:THREE.DoubleSide}));
  sign.position.set(20.74,1.2,1);sign.rotation.y=-Math.PI/2;group.add(sign);
  const guideMat=new THREE.MeshBasicMaterial({color:0xffdc83,transparent:true,opacity:.8});
  const guideGeo=new THREE.SphereGeometry(.095,6,4);
  function trail(position){
    const mesh=new THREE.InstancedMesh(guideGeo,guideMat,9);
    for(let i=0;i<9;i++){
      transform.position.set(...position(i));transform.updateMatrix();mesh.setMatrixAt(i,transform.matrix);
    }
    return mesh;
  }
  const guide=trail(i=>[14+i*.7,.12,4-i*.36]);
  const prismGuide=trail(i=>[21+i*.75,.13,.4-i*.75]);
  group.add(guide,prismGuide);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.38,.045,6,20),
    new THREE.MeshBasicMaterial({color:0x9cffe6}));
  ring.position.set(20.45,2.05,1);ring.rotation.y=-Math.PI/2;group.add(ring);
  function flowWater(time){
    waterPositions.forEach(([x,y,z],i)=>{
      transform.position.set(x,y,-4.3+((z+4.3+time*1.5)%10.4));
      transform.updateMatrix();waterLines.setMatrixAt(i,transform.matrix);
    });
    waterLines.instanceMatrix.needsUpdate=true;
  }
  return { group, wheel, beacon, waterLines, flowWater, consoleLight, prismLight, guide, prismGuide, ring };
}
