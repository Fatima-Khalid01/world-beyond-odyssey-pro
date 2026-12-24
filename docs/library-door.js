import * as THREE from "three";

// A courtyard entrance to the reading hall, shared by both learning paths.
export const LIBRARY_DOOR={x:24,z:7.6,threshold:8.65};
export function nearLibraryDoor(x,z){return Math.hypot(x-LIBRARY_DOOR.x,z-LIBRARY_DOOR.z)<1.55;}
export function createLibraryDoor(){
  const group=new THREE.Group();group.position.set(24,0,11.25);group.rotation.y=Math.PI;
  const stone=new THREE.MeshStandardMaterial({color:0xb6a58a,roughness:.72});
  const trim=new THREE.MeshStandardMaterial({color:0xe0cda5,roughness:.48});
  const wood=new THREE.MeshStandardMaterial({color:0x65402a,roughness:.38});
  const brass=new THREE.MeshStandardMaterial({color:0xb99654,metalness:.72,roughness:.28});
  const roof=new THREE.MeshStandardMaterial({color:0x356966,metalness:.18,roughness:.46});
  const glass=new THREE.MeshStandardMaterial({color:0x77a8aa,emissive:0x32675f,emissiveIntensity:.8,roughness:.22});
  const glow=new THREE.MeshStandardMaterial({color:0xffdf9e,emissive:0xffb85e,emissiveIntensity:2.3});
  function mesh(geo,mat,x,y,z,rx=0,ry=0,rz=0){
    const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);
    o.castShadow=true;o.receiveShadow=true;group.add(o);return o;
  }
  const box=(mat,x,y,z,a,b,c,rx=0,ry=0,rz=0)=>mesh(new THREE.BoxGeometry(a,b,c),mat,x,y,z,rx,ry,rz);
  box(stone,0,-.12,0,7.4,.45,5.5);
  // The stone walk crosses the water channel from the courtyard.
  box(stone,0,.13,4.55,2.65,.20,4.25);
  for(const x of [-1.20,1.20])box(brass,x,.237,4.55,.055,.018,4.15);
  box(trim,0,.10,2.7,4.6,.16,1.1);
  box(stone,0,2.35,-2.45,7,4.6,.35);
  // A visible bookcase draws the eye through the entrance into the reading hall.
  box(wood,0,2.15,-2.20,5.9,4.1,.18);
  const bookMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.58});
  const books=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),bookMat,60);
  const colors=[0x773e31,0x36584d,0x424e71,0x93683a,0x73444d];
  const transform=new THREE.Object3D();let book=0;
  for(let row=0;row<3;row++){
    const y=.5+row*1.2;
    box(wood,0,y,-2.00,5.8,.14,.48);
    box(brass,0,y,-1.75,5.8,.035,.04);
    for(let i=0;i<20;i++){
      const height=.68+((i*7+row*3)%5)*.065;
      transform.position.set(-2.65+i*.28,y+.07+height/2,-1.98);
      transform.scale.set(.25,height,.33);transform.updateMatrix();
      books.setMatrixAt(book,transform.matrix);books.setColorAt(book,new THREE.Color(colors[(i+row*2)%colors.length]));book++;
    }
  }
  books.castShadow=true;books.receiveShadow=true;group.add(books);
  for(const x of [-3.35,3.35]){
    box(stone,x,2.3,0,.34,4.6,5);
    box(trim,x,4.45,0,.5,.22,5.2);
  }
  for(const x of [-2.65,2.65]){
    box(stone,x,2.25,2.35,1.35,4.5,.55);
    box(wood,x,2.2,2.65,.72,3.5,.15);
    box(glass,x,2.2,2.75,.5,3.16,.08);
    for(const y of [1.2,2.2,3.2])box(brass,x,y,2.82,.58,.045,.08);
  }
  for(const x of [-1.88,1.88]){
    box(trim,x,1.95,2.45,.36,3.9,.55);
    box(brass,x,1.95,2.75,.065,3.65,.06);
    box(trim,x,.28,2.5,.57,.5,.68);
  }
  mesh(new THREE.TorusGeometry(1.88,.21,10,48,Math.PI),trim,0,3.12,2.48);
  mesh(new THREE.TorusGeometry(1.69,.055,8,48,Math.PI),brass,0,3.12,2.71);
  box(wood,0,4.68,0,7.3,.25,5.35);
  box(brass,0,4.83,0,7.45,.08,5.5);
  box(roof,-1.82,5.35,0,4.1,.22,5.65,0,0,.27);
  box(roof,1.82,5.35,0,4.1,.22,5.65,0,0,-.27);
  box(brass,0,5.92,0,.22,.18,5.75);
  box(glow,0,4.46,2.72,.28,.35,.18);
  for(const x of [-1.5,1.5]){
    box(brass,x,2.9,1.9,.13,.5,.18);
    box(glow,x,3.08,1.9,.18,.24,.18);
  }
  const c=document.createElement("canvas");c.width=1024;c.height=192;
  const ctx=c.getContext("2d");ctx.fillStyle="#30251c";ctx.fillRect(0,0,1024,192);
  ctx.strokeStyle="#c29b58";ctx.lineWidth=8;ctx.strokeRect(8,8,1008,176);
  ctx.fillStyle="#f6dfaf";ctx.textAlign="center";ctx.font="600 60px Georgia";
  ctx.fillText("READING LIBRARY",512,115);
  const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=8;
  mesh(new THREE.PlaneGeometry(3.5,.66),new THREE.MeshStandardMaterial({map:texture,emissive:0x7a5423,emissiveIntensity:.3}),0,4.15,2.84);
  const light=new THREE.PointLight(0xffd18b,18,9,2);light.position.set(0,3.5,2.8);group.add(light);
  return group;
}
