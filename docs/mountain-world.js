import * as T from "three";
import {Batch,randomSource,smooth,fbm,archGeometry,archTrim,signMesh,canvas} from "./mountain-graphics.js";

const peaks=[[-48,-30,24,18,27],[43,-37,29,19,24],[-24,-62,34,20,18],[5,-70,40,22,20],[37,-70,33,21,19],[-68,1,27,18,32],[68,7,24,19,29]];
export function terrainHeight(x,z){
  let h=0;
  for(const [a,b,v,s,t] of peaks)h+=v*Math.exp(-((x-a)**2/s**2+(z-b)**2/t**2)*1.6);
  const hills=(fbm(x*.065,z*.065)-.5)*(2+h*.42);
  const flat=(1-smooth(12,23,Math.abs(x)))*(smooth(-19,-10,z))*(1-smooth(43,53,z));
  return Math.max(-.55,(h+hills-1)*(1-flat));
}
export function pathX(z){return Math.sin((z-5)*.14)*2.3*smooth(6,15,z);}
export function nearGate(x,z){return Math.hypot(x,z-6.1)<3.2;}
export function outsideBlocked(x,z){return Math.abs(x)>13||z<5.8||z>42;}
export function addLights(scene,inside=false){
  scene.add(new T.HemisphereLight(inside?0xffe8c9:0xd4eaff,inside?0xa98a70:0x87795d,inside?1.65:1.7));
  const sun=new T.DirectionalLight(inside?0xffe0ac:0xffe6bf,inside?2.1:2.5);
  sun.position.set(inside?-9:-26,inside?20:38,inside?12:14);sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-25,right:25,top:32,bottom:-32,near:1,far:110});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00025;sun.shadow.normalBias=.035;
  scene.add(sun);return sun;
}
function sky(scene){
  const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
    uniforms:{},vertexShader:`varying vec3 dir;
      void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`varying vec3 dir;
      void main(){vec3 d=normalize(dir);
      vec3 horizon=vec3(0.72,0.78,0.73),top=vec3(0.20,0.48,0.65);
      vec3 col=mix(horizon,top,smoothstep(-0.04,0.72,d.y));
      float s=max(dot(d,normalize(vec3(-0.48,0.43,-0.75))),0.0);
      col+=vec3(1.0,0.72,0.38)*(pow(s,28.0)*0.18+pow(s,1800.0)*1.2);
      gl_FragColor=vec4(col,1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`});
  const dome=new T.Mesh(new T.SphereGeometry(185,48,24),m);scene.add(dome);
}
function terrain(scene,p){
  const g=new T.PlaneGeometry(230,230,200,200);g.rotateX(-Math.PI/2);g.translate(0,0,-20);
  const pos=g.attributes.position,colors=[],a=new T.Color(0x657b48),b=new T.Color(0x899562),
    rock=new T.Color(0x777a72),snow=new T.Color(0xdde2dd),c=new T.Color();
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),y=terrainHeight(x,z);pos.setY(i,y);
    const n=fbm(x*.16,z*.16),slope=Math.hypot(terrainHeight(x+.5,z)-y,terrainHeight(x,z+.5)-y)*2;
    c.copy(a).lerp(b,n).lerp(rock,Math.max(smooth(8,18,y),smooth(.6,1.5,slope)));
    c.lerp(snow,smooth(19,27,y+n*4));colors.push(c.r,c.g,c.b);
  }
  g.setAttribute("color",new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const r=randomSource(638);
  const grain=canvas(512,512,(c,w,h)=>{
    c.fillStyle="#d2d2d2";c.fillRect(0,0,w,h);
    for(let i=0;i<33000;i++){
      const x=r()*w,y=r()*h,v=Math.floor(130+r()*115);
      c.strokeStyle="rgb("+v+","+v+","+v+")";c.lineWidth=.6+r()*.9;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+(r()-.5)*5,y-2-r()*5);c.stroke();
    }
  });
  grain.repeat.set(65,65);grain.needsUpdate=true;
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,map:grain,roughness:1}));
  mesh.receiveShadow=true;scene.add(mesh);
  const verts=[],uv=[],idx=[];
  for(let i=0;i<=100;i++){
    const z=5.6+i*.36,x=pathX(z),w=1.25+.09*Math.sin(i*.45);
    for(const side of [-1,1]){const xx=x+side*w;verts.push(xx,terrainHeight(xx,z)+.055,z);uv.push(side<0?0:1,i/5);}
    if(i<100){let k=i*2;idx.push(k,k+2,k+1,k+1,k+2,k+3);}
  }
  const path=new T.BufferGeometry();path.setIndex(idx);path.setAttribute("position",new T.Float32BufferAttribute(verts,3));
  path.setAttribute("uv",new T.Float32BufferAttribute(uv,2));path.computeVertexNormals();
  const pm=new T.Mesh(path,p.standard(0xb9a889,{map:p.grain,roughness:1,side:T.DoubleSide}));pm.receiveShadow=true;scene.add(pm);
  const slabs=[];
  for(let z=6.2;z<41;z+=.72){
    for(const side of [-1,1]){
      const x=pathX(z)+side*(.52+r()*.12),zz=z+r()*.1;
      slabs.push([x,terrainHeight(x,zz)+.075,zz,.48+r()*.12,.055,.35+r()*.07,r()*.22,
        [0xb0a18b,0xb8aa95,0xa99d89,0xc0af95][Math.floor(r()*4)]]);
    }
  }
  instance(scene,new T.DodecahedronGeometry(1,0),p.standard(0xffffff,{flatShading:true}),slabs);
}
function instance(scene,geo,mat,items,cast=false){
  const m=new T.InstancedMesh(geo,mat,items.length),d=new T.Object3D();
  items.forEach(([x,y,z,a,b,c,rot,col],i)=>{
    d.position.set(x,y,z);d.scale.set(a,b,c);d.rotation.y=rot;d.updateMatrix();m.setMatrixAt(i,d.matrix);
    if(col!==undefined)m.setColorAt(i,new T.Color(col));
  });m.castShadow=cast;m.receiveShadow=true;scene.add(m);
}
function vegetation(scene,p){
  const r=randomSource(78),trees=[],trunks=[],rocks=[],tufts=[],flowers=[];
  for(let i=0;i<1350;i++){
    const x=(r()-.5)*120,z=43-r()*108,y=terrainHeight(x,z);
    if((Math.abs(x)<16&&z>-12)||(Math.abs(x)<9&&z>-14)||y>23)continue;
    const h=1.8+r()*3.9;
    trees.push([x,y+h*.57,z,h*.27,h*.83,h*.27,r()*6.28,[0x365b43,0x42634a,0x294e40,0x526b48][Math.floor(r()*4)]]);
    trunks.push([x,y+h*.21,z,h*.055,h*.44,h*.055,0]);
  }
  // A tiered crown gives each fir a recognizable silhouette.
  const crown=new T.BufferGeometry(),v=[],idx=[];
  for(let layer=0;layer<6;layer++){
    const y=-.58+layer*.17,rad=1-layer*.135;
    for(let j=0;j<20;j++){
      const ang=j/20*Math.PI*2+layer*.29,rr=rad*(j%2?.72:1);
      v.push(Math.cos(ang)*rr,y+(j%2?.08:0),Math.sin(ang)*rr);
    }
    const tip=v.length/3;v.push(0,y+.36,0);
    for(let j=0;j<20;j++)idx.push(layer*21+j,tip,layer*21+(j+1)%20);
  }
  crown.setIndex(idx);crown.setAttribute("position",new T.Float32BufferAttribute(v,3));crown.computeVertexNormals();
  instance(scene,crown,p.standard(0xffffff,{side:T.DoubleSide,roughness:1}),trees,true);
  instance(scene,new T.CylinderGeometry(.7,1,1,6),p.dark,trunks);
  for(let i=0;i<420;i++){
    let x=(r()-.5)*70,z=42-r()*68,y=terrainHeight(x,z);
    if(Math.abs(x)<8&&z<6&&z>-7||Math.abs(x-pathX(z))<1.7&&z>5)continue;
    const s=.08+r()**3*.85;rocks.push([x,y+s*.12,z,s*1.3,s*.72,s,r()*6.28]);
  }
  instance(scene,new T.DodecahedronGeometry(1,0),p.standard(0x858378,{flatShading:true}),rocks,true);
  for(let i=0;i<2500;i++){
    const x=(r()-.5)*40,z=42-r()*53,y=terrainHeight(x,z);
    if(Math.abs(x-pathX(z))<1.55||Math.abs(x)<8&&z<5.5)continue;
    const h=.09+r()*.26;tufts.push([x,y+h*.38,z,.075,h,.075,r()*6.28,[0x687e42,0x83954b,0x72864a][Math.floor(r()*3)]]);
    if(r()<.16)flowers.push([x,y+h*.8,z,.048,.06,.048,0,[0xe3bd62,0xcda3ce,0xe9e0ac][Math.floor(r()*3)]]);
  }
  instance(scene,new T.ConeGeometry(1,1,4),p.standard(0xffffff),tufts);
  instance(scene,new T.IcosahedronGeometry(1,0),p.standard(0xffffff),flowers);
}
function lodge(scene,p){
  const b=new Batch(),arch=archGeometry(2.6,3.8,.12);
  b.box(p.stone,0,.18,0,15,.36,9.6);
  b.box(p.stone,0,2.55,0,14,4.9,8.8);
  b.box(p.dark,0,4.9,0,14.7,.22,9.4);
  // Two steep slate roof planes meet along the ridge.
  const angle=Math.atan2(3,7.5),len=Math.hypot(7.5,3);
  b.box(p.slate,-3.75,6.38,0,len,.24,10.2,0,0,angle);
  b.box(p.slate,3.75,6.38,0,len,.24,10.2,0,0,-angle);
  b.box(p.brass,0,7.94,0,.18,.16,10.35);
  b.box(p.dark,0,5.02,4.92,15.2,.22,.32);
  b.box(p.dark,0,5.02,-4.92,15.2,.22,.32);
  // Gable infill and exposed timber on the front.
  const tri=new T.Shape();tri.moveTo(-7.1,0);tri.lineTo(7.1,0);tri.lineTo(0,2.85);tri.closePath();
  const tg=new T.ShapeGeometry(tri);b.put(tg,p.wood,0,5,4.43);tg.dispose();
  b.box(p.dark,0,6.12,4.5,.18,2.2,.2);
  for(const s of [-1,1]){
    b.box(p.dark,s*3.52,6.38,4.6,7.65,.17,.23,0,0,-s*angle);
    b.box(p.wood,s*6.7,2.55,4.46,.24,4.9,.24);
    for(const x of [3.35,5.35]){
      const xx=s*x;
      b.put(archGeometry(1.68,2.85),p.dark,xx,1.26,4.48);
      b.put(archGeometry(1.43,2.59),p.glass,xx,1.37,4.57);
      archTrim(b,p.trim,xx,1.26,4.65,1.68,2.85,.1);
      b.box(p.brass,xx,2.6,4.69,.055,2.4,.07);
      b.box(p.brass,xx,2.7,4.69,1.4,.055,.07);
      b.box(p.brass,xx,3.34,4.69,1.27,.045,.06);
      b.box(p.pale,xx,1.22,4.64,1.82,.16,.38);
    }
    b.box(p.stone,s*2.05,2.15,4.58,.44,4.3,.48);
    b.box(p.brass,s*2.05,3.05,4.9,.13,.32,.35);
    b.box(p.dark,s*2.05,2.96,5.08,.28,.46,.27);
    b.box(p.lamp,s*2.05,2.98,5.23,.19,.3,.09);
  }
  b.put(arch,p.dark,0,.25,4.44);
  b.put(archGeometry(2.28,3.53,.09),p.wood,0,.28,4.58);
  archTrim(b,p.brass,0,.24,4.73,2.6,3.8,.12);
  b.box(p.dark,0,1.9,4.72,.055,3.18,.06);
  for(const s of [-1,1]){
    b.box(p.trim,s*.6,1.55,4.73,.82,1.75,.07);
    b.box(p.wood,s*.6,1.55,4.78,.68,1.58,.06);
    b.box(p.brass,s*.19,1.75,4.87,.09,.35,.13);
    // Cut-stone corner courses and carved gable braces.
    for(let y=.65;y<4.7;y+=.48)b.box(p.pale,s*6.92,y,4.48,.4,.27,.25);
    b.box(p.trim,s*1.75,5.58,4.57,2.65,.13,.15,0,0,-s*.33);
    b.box(p.brass,s*3.5,5.08,4.58,.12,.12,.13);
    // Covered entrance with dressed stone bases and timber posts.
    b.box(p.stone,s*2.12,.38,5.55,.56,.65,.56);
    b.box(p.wood,s*2.12,2.35,5.55,.25,3.45,.25);
    b.box(p.brass,s*2.12,.78,5.55,.31,.12,.31);
    b.box(p.trim,s*2.12,3.98,5.55,.4,.22,.4);
    b.box(p.slate,s*1.16,4.55,5.25,2.55,.15,1.85,0,0,-s*.31);
    b.box(p.dark,s*1.15,4.47,6.12,2.52,.14,.14,0,0,-s*.31);
  }
  b.box(p.brass,0,4.97,5.25,.12,.12,1.95);
  for(let i=0;i<3;i++)b.box(p.pale,0,.045+i*.075,5.4-i*.22,4.5-i*.18,.09,1.0-i*.16);
  b.finish(scene);
  const title=signMesh("Mountain Library","READING HALL",5.6,1.08);
  title.position.set(0,6.03,4.82);scene.add(title);
  const light=new T.PointLight(0xffc47e,13,9,2);light.position.set(0,3,5.8);scene.add(light);
}
export function createMountainWorld(p){
  const scene=new T.Scene();scene.background=new T.Color(0xbccfc7);scene.fog=new T.FogExp2(0xbccfc7,.0085);
  sky(scene);addLights(scene);terrain(scene,p);vegetation(scene,p);lodge(scene,p);
  return {scene};
}
