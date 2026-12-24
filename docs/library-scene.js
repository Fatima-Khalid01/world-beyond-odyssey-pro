import * as THREE from "three";
import { mergeGeometries } from "./lib/utils/BufferGeometryUtils.js";

// Static architecture is batched by material. Signs remain separate for crisp text.
export function createLibraryScene(language, shelves) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x253641);
  const hall = new THREE.Group(); scene.add(hall);
  const owned = new Set();
  const own = x => (owned.add(x), x);
  let seed = 163;
  const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  function texture(size, draw) {
    const c = document.createElement("canvas"); c.width = c.height = size;
    draw(c.getContext("2d"), size);
    const t = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
  }
  const woodMap = texture(1024, (c,n) => {
    const im=c.createImageData(n,n), p=im.data;
    const bands=Array.from({length:n},()=>random());
    for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
      const wave=x+12*Math.sin(y*.008+x*.012)+5*Math.sin(y*.022+x*.009);
      const v=12*Math.sin(wave*.13)+6*Math.sin(wave*.41)+10*(bands[(Math.floor(wave)+n*2)%n]-.5)+5*(random()-.5);
      const k=(y*n+x)*4; p[k]=91+v; p[k+1]=52+v*.68; p[k+2]=32+v*.42; p[k+3]=255;
    }
    c.putImageData(im,0,0);
    for(let i=0;i<150;i++){
      const x=random()*n;c.strokeStyle="rgba(35,18,10,"+(.04+random()*.10)+")";c.lineWidth=.5+random()*1.5;
      c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+18,340,x-12,660,x+5,n);c.stroke();
    }
  });
  const stoneMap=texture(1024,(c,n)=>{
    const im=c.createImageData(n,n),p=im.data;
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const v=4*(random()-.5)+3*Math.sin(x*.024+y*.019)+2*Math.sin(x*.061-y*.031);
      const k=(y*n+x)*4;p[k]=184+v;p[k+1]=172+v;p[k+2]=150+v;p[k+3]=255;
    }
    c.putImageData(im,0,0);
    for(let i=0;i<44;i++){
      const x=random()*n,y=random()*n;
      c.strokeStyle="rgba(94,87,76,"+(.04+random()*.13)+")";c.lineWidth=.5+random()*2.5;
      c.beginPath();c.moveTo(x-300,y-180);
      c.bezierCurveTo(x-100,y-70,x+80,y+85,x+330,y+170);c.stroke();
      c.strokeStyle="rgba(244,235,211,.15)";c.lineWidth=4;c.stroke();
    }
  });
  const paperMap=texture(256,(c,n)=>{
    c.fillStyle="#d6c39c";c.fillRect(0,0,n,n);
    for(let i=0;i<n;i+=3){c.fillStyle="rgba(82,61,38,"+(.1+random()*.17)+")";c.fillRect(0,i,n,1);}
  });
  function mat(color, opts={}) { return own(new THREE.MeshStandardMaterial({color,roughness:.65,...opts})); }
  const M={
    walnut:mat(0xffffff,{map:woodMap,roughness:.34}),
    dark:mat(0x523322,{map:woodMap,roughness:.39}),
    trim:mat(0x795035,{roughness:.35}),
    brass:mat(0xb99655,{metalness:.78,roughness:.25}),
    bronze:mat(0x635038,{metalness:.66,roughness:.35}),
    stone:mat(0xffffff,{map:stoneMap,roughness:.29}),
    wall:mat(0x85745e,{roughness:.77}),
    inset:mat(0x41362c,{roughness:.68}),
    paper:mat(0xffffff,{map:paperMap,roughness:.85}),
    light:mat(0xffdd95,{emissive:0xffb652,emissiveIntensity:2.2,roughness:.28}),
    glass:mat(0x789fa8,{emissive:0x567f92,emissiveIntensity:.75,metalness:.22,roughness:.2})
  };
  const covers=[0x733e32,0x32534b,0x424d6d,0x8a6234,0x693d49,0x505c3c,0x4a3931].map(c=>mat(c,{roughness:.57}));
  const batches=new Map(), obstacles=[], stations=[];
  const unitBox=new THREE.BoxGeometry(1,1,1);
  const cyl=new THREE.CylinderGeometry(1,1,1,16);
  let basis=new THREE.Matrix4();
  function put(geometry, material, x,y,z, sx=1,sy=1,sz=1, rx=0,ry=0,rz=0, shadow=true) {
    const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz));
    const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(sx,sy,sz)).premultiply(basis);
    let g=geometry.index?geometry.toNonIndexed():geometry.clone();
    for(const k of Object.keys(g.attributes))if(!["position","normal","uv"].includes(k))g.deleteAttribute(k);
    g.applyMatrix4(m);
    const key=material.uuid+":"+shadow;
    if(!batches.has(key))batches.set(key,{material,shadow,parts:[]});
    batches.get(key).parts.push(g);
  }
  function box(m,x,y,z,a,b,c,rx=0,ry=0,rz=0,shadow=true){put(unitBox,m,x,y,z,a,b,c,rx,ry,rz,shadow);}
  function round(m,x,y,z,r,h,rx=0,ry=0,rz=0){put(cyl,m,x,y,z,r,h,r,rx,ry,rz);}
  function ring(m,x,y,z,r,t,arc=Math.PI*2,rx=0,ry=0,rz=0){
    const g=new THREE.TorusGeometry(r,t,8,48,arc);put(g,m,x,y,z,1,1,1,rx,ry,rz);g.dispose();
  }
  function local(x,y,z,angle,fn){
    const old=basis;basis=new THREE.Matrix4().makeRotationY(angle);basis.setPosition(x,y,z);
    fn();basis=old;
  }
  function sign(title,subtitle,x,y,z,w,h,accent) {
    const c=document.createElement("canvas");c.width=1024;c.height=256;const g=c.getContext("2d");
    g.fillStyle="#29221c";g.fillRect(0,0,1024,256);
    g.strokeStyle="#b89a60";g.lineWidth=7;g.strokeRect(10,10,1004,236);
    g.fillStyle=accent;g.textAlign="center";g.font="600 29px Georgia";g.fillText(subtitle.toUpperCase(),512,64);
    let size=62;g.font="600 "+size+"px Georgia";
    while(g.measureText(title).width>940&&size>24){size--;g.font="600 "+size+"px Georgia";}
    g.fillStyle="#f4e5c9";g.fillText(title,512,155);
    g.fillStyle="#b89a60";g.fillRect(395,201,234,3);
    const t=own(new THREE.CanvasTexture(c));t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    const material=mat(0xffffff,{map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.23,roughness:.42});
    const mesh=new THREE.Mesh(own(new THREE.PlaneGeometry(w,h)),material);
    const m=new THREE.Matrix4().makeTranslation(x,y,z).premultiply(basis);
    mesh.applyMatrix4(m);hall.add(mesh);
  }
  // Limestone foundation, inlaid borders and finely jointed polished floor.
  box(M.wall,0,-.25,0,21,.45,42,0,0,0,false);
  for(let x=-9;x<=9;x+=2)for(let z=-19;z<=19;z+=2)
    box(M.stone,x,-.015,z,1.987,.06,1.987,0,0,0,false);
  for(const x of [-3.3,3.3]){
    box(M.brass,x,.021,0,.045,.008,40,0,0,0,false);
    box(M.inset,x+Math.sign(x)*.11,.02,0,.06,.008,40,0,0,0,false);
  }
  for(const z of [-20,20])box(M.brass,0,.023,z,20,.012,.08,0,0,0,false);
  // Masonry, dado rails and projecting cornices.
  for(const x of [-10.35,10.35]){
    box(M.wall,x,4.2,0,.5,8.5,41,0,0,0,false);
    box(M.trim,x-Math.sign(x)*.28,.32,0,.18,.64,41);
    box(M.brass,x-Math.sign(x)*.29,.67,0,.12,.045,41);
    box(M.trim,x-Math.sign(x)*.28,7.85,0,.32,.34,41);
    box(M.brass,x-Math.sign(x)*.32,8.07,0,.28,.08,41);
  }
  for(const z of [-20.5,20.5]){
    box(M.wall,0,4.2,z,21,8.5,.5,0,0,0,false);
    box(M.trim,0,.32,z-Math.sign(z)*.28,21,.64,.18);
    box(M.trim,0,7.85,z-Math.sign(z)*.28,21,.34,.32);
  }
  // Coffered ceiling and luminous clerestory panels.
  box(M.inset,0,8.5,0,21,.3,41,0,0,0,false);
  for(let z=-18;z<=18;z+=4.5){
    box(M.walnut,0,8.14,z,20.4,.36,.23,0,0,0,false);
    for(const x of [-6.7,6.7])box(M.trim,x,8.25,z+2.2,5.7,.17,.12,0,0,0,false);
    if(z<18){
      box(M.glass,0,8.29,z+2.25,5.6,.08,4.05,0,0,0,false);
      for(const x of [-2.9,0,2.9])box(M.bronze,x,8.2,z+2.25,.075,.12,4.15,0,0,0,false);
    }
  }
  for(const x of [-3.05,3.05])box(M.walnut,x,8.08,0,.25,.38,40,0,0,0,false);
  function shelf(x,z,angle,index) {
    local(x,0,z,angle,()=>{
      box(M.walnut,0,3.05,-.42,5.7,6.1,.22);
      box(M.dark,0,.22,0,5.95,.44,1.25);
      box(M.brass,0,.46,.04,5.78,.055,1.16);
      box(M.trim,0,6.03,0,6.02,.25,1.28);
      box(M.brass,0,6.19,.02,6.06,.07,1.29);
      for(const a of [-2.78,2.78]){
        box(M.walnut,a,3.23,0,.25,5.55,1.04);
        box(M.brass,a,3.25,.54,.043,5.38,.04);
      }
      for(let row=0;row<5;row++){
        const y=.62+row*1.02;
        box(M.walnut,0,y,0,5.42,.16,1.03);
        box(M.trim,0,y+.01,.52,5.45,.12,.10);
        let bx=-2.58, b=0;
        while(bx<2.35&&b<21){
          const w=.22+random()*.17,h=.59+random()*.23;
          const cover=covers[Math.floor(random()*covers.length)];
          const cy=y+.08+h/2;
          box(cover,bx+w/2,cy,.13,w-.015,h,.65);
          box(M.paper,bx+w/2,cy+.006,.11,Math.max(.05,w-.065),h-.06,.57);
          box(cover,bx+w/2,cy,.47,w-.012,h,.065);
          if(b%3!==1){
            box(M.brass,bx+w/2,cy+h*.30,.508,w-.045,.018,.012,0,0,0,false);
            box(M.brass,bx+w/2,cy-h*.30,.508,w-.045,.016,.012,0,0,0,false);
          }
          bx+=w;b++;
        }
      }
      box(M.inset,0,5.72,.54,4.95,.62,.09);
      sign(shelves[index].title,(language==="python"?"Python":"Go")+" · Shelf "+(index+1),0,5.72,.596,4.85,.58,language==="python"?"#a6cbb4":"#9dc6df");
      // Brass reading light above the shelf.
      box(M.bronze,0,6.38,.47,2.1,.10,.58);
      box(M.light,0,6.32,.60,1.78,.035,.22,0,0,0,false);
    });
    const fx=x+Math.sin(angle)*2.25, fz=z+Math.cos(angle)*2.25;
    stations.push({index,x:fx,z:fz,yaw:angle});
    obstacles.push([x-Math.abs(Math.cos(angle))*2.95-Math.abs(Math.sin(angle))*.65,
      x+Math.abs(Math.cos(angle))*2.95+Math.abs(Math.sin(angle))*.65,
      z-Math.abs(Math.sin(angle))*2.95-Math.abs(Math.cos(angle))*.65,
      z+Math.abs(Math.sin(angle))*2.95+Math.abs(Math.cos(angle))*.65]);
  }
  const zs=[13,6.5,0,-6.5,-13];
  for(let i=0;i<shelves.length;i++){
    const left=i<5,slot=left?i:i-5;
    shelf(left?-9.37:9.37,zs[slot],left?Math.PI/2:-Math.PI/2,i);
  }
  // Fluted pilasters between bays and a high gallery rail.
  for(const x of [-9.35,9.35]){
    for(const z of [-16.3,-9.75,-3.25,3.25,9.75,16.3]){
      round(M.trim,x,3.5,z,.30,6.7);
      round(M.brass,x,.52,z,.45,.12);
      round(M.trim,x,.30,z,.47,.32);
      round(M.brass,x,6.78,z,.44,.16);
      round(M.trim,x,6.96,z,.49,.24);
      for(let a=0;a<8;a++){
        const t=a*Math.PI/4;round(M.dark,x+Math.cos(t)*.28,3.6,z+Math.sin(t)*.28,.027,5.6);
      }
    }
    box(M.trim,x,7.18,0,.52,.22,40);
    box(M.brass,x-Math.sign(x)*.13,7.63,0,.11,.09,40);
    for(let z=-19;z<=19;z+=.65)round(M.bronze,x-Math.sign(x)*.13,7.42,z,.034,.40);
  }
  // The end wall's arched, leaded window.
  local(0,0,-20.12,0,()=>{
    box(M.trim,0,3.9,.04,8.8,7.5,.20);
    box(M.inset,0,3.9,.17,8.18,7.05,.14);
    box(M.glass,0,3.7,.27,7.5,6.5,.12,0,0,0,false);
    for(const x of [-3.7,-2.5,-1.25,0,1.25,2.5,3.7])box(M.bronze,x,3.72,.37,.055,6.5,.075);
    for(const y of [1.1,2.3,3.5,4.7,5.9,6.9])box(M.bronze,0,y,.37,7.5,.05,.075);
    ring(M.brass,0,4.25,.45,1.02,.08);
    ring(M.bronze,0,4.25,.45,.72,.035);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      box(M.brass,Math.sin(a)*.48,4.25+Math.cos(a)*.48,.45,.045,.91,.04,0,0,-a);
    }
    // Raised arch frame masks the rectangular glazing corners.
    ring(M.trim,0,4.1,.49,3.95,.19,Math.PI);
    ring(M.brass,0,4.1,.55,3.72,.047,Math.PI);
    box(M.trim,0,.58,.37,8.7,.34,.5);
    sign(language==="python"?"Python Reading Hall":"Go Reading Hall","The World Beyond · Code Library",0,1.38,.56,4.5,.85,"#dfc18a");
  });
  // Suspended brass and opal reading lamps.
  for(const z of [-15,-5,5,15]){
    round(M.bronze,0,7.65,z,.04,1.15);
    round(M.brass,0,7.05,z,.18,.15);
    ring(M.brass,0,6.62,z,1.05,.072,Math.PI*2,Math.PI/2);
    round(M.light,0,6.72,z,.73,.20);
    round(M.brass,0,6.84,z,.80,.10);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2;
      round(M.bronze,Math.cos(a)*.82,6.84,z+Math.sin(a)*.82,.035,.45);
    }
    const light=new THREE.PointLight(0xffd39a,32,15,2);light.position.set(0,6.36,z);scene.add(light);
  }
  // A reading desk near the entrance, with a solid plinth and inset top.
  local(-4.6,0,17.7,.12,()=>{
    box(M.walnut,0,.93,0,2.35,.20,1.05);
    box(M.brass,0,.82,0,2.25,.045,1.0);
    for(const x of [-.9,.9])box(M.walnut,x,.45,0,.20,.84,.83);
    box(M.paper,0,1.07,0,.79,.10,.58);
    box(M.trim,0,1.13,0,.83,.045,.62);
  });
  obstacles.push([-5.9,-3.3,17.05,18.35]);
  const ambient=new THREE.HemisphereLight(0xe0e9ef,0x8b7454,1.45);scene.add(ambient);
  const sun=new THREE.DirectionalLight(0xffe1af,2.1);
  sun.position.set(-7,14,8);sun.target.position.set(1,0,-4);sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-20,right:20,top:26,bottom:-26,near:1,far:65});
  sun.shadow.bias=-.00025;sun.shadow.normalBias=.025;scene.add(sun,sun.target);
  for(const b of batches.values()){
    const merged=mergeGeometries(b.parts,false);
    b.parts.forEach(g=>g.dispose());
    if(!merged)throw new Error("Library geometry could not be batched");
    const mesh=new THREE.Mesh(own(merged),b.material);mesh.castShadow=b.shadow;mesh.receiveShadow=true;hall.add(mesh);
  }
  unitBox.dispose();cyl.dispose();
  function blocked(x,z){
    if(x< -8.3||x>8.3||z< -19||z>19)return true;
    const r=.28;return obstacles.some(([a,b,c,d])=>x+r>a&&x-r<b&&z+r>c&&z-r<d);
  }
  function nearest(x,z){let best=null,d=3.1;for(const s of stations){const n=Math.hypot(x-s.x,z-s.z);if(n<d){d=n;best=s;}}return best;}
  function dispose(){for(const x of owned)x.dispose?.();scene.traverse(o=>{if(o.shadow?.map)o.shadow.map.dispose();});}
  return {scene,stations,blocked,nearest,dispose};
}

