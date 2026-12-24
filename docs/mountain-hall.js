import * as T from "three";
import {Batch,randomSource,signMesh,archGeometry,archTrim,canvas} from "./mountain-graphics.js";
import {addLights} from "./mountain-world.js";

const accents={python:["#e2bb72","#387995"],go:["#80d9dc","#287c89"]};
function bannerTexture(title,number,lang){
  const c=document.createElement("canvas");c.width=512;c.height=680;
  const x=c.getContext("2d"),[gold,base]=accents[lang];
  x.beginPath();x.moveTo(0,0);x.lineTo(512,0);x.lineTo(512,576);x.lineTo(256,674);x.lineTo(0,576);x.closePath();x.clip();
  const g=x.createLinearGradient(0,0,512,680);g.addColorStop(0,base);g.addColorStop(1,"#17383a");
  x.fillStyle=g;x.fillRect(0,0,512,680);x.strokeStyle=gold;x.lineWidth=7;
  x.beginPath();x.moveTo(19,12);x.lineTo(493,12);x.lineTo(493,564);x.lineTo(256,653);x.lineTo(19,564);x.closePath();x.stroke();
  x.textAlign="center";x.fillStyle=gold;x.font="600 27px Georgia";x.fillText(lang.toUpperCase()+"  /  "+String(number).padStart(2,"0"),256,72);
  x.lineWidth=3;x.beginPath();x.moveTo(66,98);x.lineTo(446,98);x.stroke();
  x.font="64px Georgia";x.fillText("〈 / 〉",256,192);
  const words=title.split(" ");let lines=[],line="";
  x.font="bold 47px Georgia";
  for(const w of words){let next=line?line+" "+w:w;if(x.measureText(next).width>440&&line){lines.push(line);line=w;}else line=next;}
  if(line)lines.push(line);
  x.fillStyle="#fff1d8";lines.forEach((s,i)=>x.fillText(s,256,290+i*57));
  x.fillStyle=gold;x.font="24px Georgia";x.fillText("READING COLLECTION",256,536);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex;
}
function placeSign(scene,title,sub,w,h,x,y,z,angle,accent){
  const s=signMesh(title,sub,w,h,accent);s.position.set(x,y,z);s.rotation.y=angle;scene.add(s);
}
export function createReadingHall(lang,vols,p){
  const rows=Array.from({length:Math.ceil(vols.length/2)},(_,i)=>16-i*7);
  const back=rows.at(-1)-7,front=30,center=(back+front)/2,length=front-back;
  const scene=new T.Scene();scene.background=new T.Color(0x40382d);
  scene.fog=new T.FogExp2(0x514437,.009);addLights(scene,true);
  const b=new Batch(),r=randomSource(93),targets=[],spots=[];
  const bookMats=[0x784437,0x49665a,0x776039,0x4d536e,0x885c42,0x526d70].map(c=>p.standard(c,{roughness:.65}));
  b.box(p.stone,0,-.22,center,22,.4,length);
  // Warm parquet floor, with a brass inlay along the walking aisle.
  for(let z=back;z<front;z+=2)for(let x=-10;x<10;x+=2){
    b.box(p.wood,x+1,.005,z+1,1.99,.045,1.99,0,0,0,false);
  }
  const rug=canvas(512,1024,(c,w,h)=>{
    c.fillStyle="#354e45";c.fillRect(0,0,w,h);
    c.strokeStyle="#be9b62";c.lineWidth=5;c.strokeRect(13,0,w-26,h);
    c.lineWidth=2;c.strokeRect(28,0,w-56,h);c.strokeRect(43,0,w-86,h);
    c.fillStyle="#b18b54";
    for(let y=0;y<h;y+=32)for(const x of [35,w-35]){
      c.beginPath();c.moveTo(x,y);c.lineTo(x+5,y+8);c.lineTo(x,y+16);c.lineTo(x-5,y+8);c.fill();
    }
    c.strokeStyle="#a68a5d";c.globalAlpha=.55;c.lineWidth=2;
    for(let y=0;y<=h;y+=128)for(const x of [128,256,384]){
      c.beginPath();c.moveTo(x,y-30);c.lineTo(x+23,y);c.lineTo(x,y+30);c.lineTo(x-23,y);c.closePath();c.stroke();
    }
    c.globalAlpha=1;
  });
  rug.repeat.set(1,Math.round(length/5));
  const runner=new T.Mesh(new T.PlaneGeometry(3.6,length-4),p.standard(0xffffff,{map:rug,roughness:1}));
  runner.rotation.x=-Math.PI/2;runner.position.set(0,.055,center);runner.receiveShadow=true;scene.add(runner);
  for(const s of [-1,1]){
    b.box(p.brass,s*4.7,.04,center,.045,.025,length-2,0,0,0,false);
    b.box(p.stone,s*10.65,4.3,center,.5,8.6,length);
    b.box(p.dark,s*10.27,.55,center,.3,1.05,length);
    b.box(p.trim,s*10.18,7.9,center,.34,.35,length);
    b.box(p.trim,s*10.12,1.15,center,.28,.15,length);
  }
  b.box(p.dark,0,8.8,center,22,.32,length);
  b.box(p.stone,0,4.3,back,22,8.6,.5);b.box(p.stone,0,4.3,front,22,8.6,.5);
  for(let z=back+4;z<=28;z+=8){
    b.box(p.wood,0,8.32,z,21,.35,.35);
    for(const s of [-1,1])b.box(p.wood,s*10.05,4.3,z,.4,8.2,.42);
    // Hanging lanterns are above eye level and clear of the aisle.
    b.box(p.brass,0,7.65,z,.055,1.25,.055);
    b.box(p.brass,0,6.98,z,.65,.12,.65);
    b.box(p.lamp,0,6.68,z,.43,.48,.43);
    b.box(p.brass,0,6.4,z,.58,.12,.58);
  }
  for(const z of [15,-15,back+12]){
    const glow=new T.PointLight(0xffc681,30,20,2);glow.position.set(0,6.2,z);scene.add(glow);
  }
  for(const s of [-1,1])for(let row=0;row<rows.length;row++){
    const index=row*2+(s<0?0:1),z=rows[row],angle=s>0?-Math.PI/2:Math.PI/2;
    // The bookcase front faces the aisle.
    b.local(s*9.35,0,z,angle,()=>{
      b.box(p.dark,0,3.2,-.25,5.7,6.4,.55);
      b.box(p.wood,0,.24,.08,5.9,.42,1.25);
      b.box(p.trim,0,5.93,.08,5.95,.22,1.3);
      b.box(p.brass,0,6.09,.08,5.8,.065,1.25);
      for(const x of [-2.75,2.75]){
        b.box(p.wood,x,3.1,.05,.22,5.8,1.22);
        b.box(p.brass,x,3.1,.69,.055,5.6,.045);
      }
      for(let level=0;level<4;level++){
        const y=.65+level*1.22;
        b.box(p.wood,0,y,.05,5.5,.16,1.18);
        b.box(p.trim,0,y+.035,.66,5.55,.14,.12);
        let x=-2.52;
        while(x<2.32){
          const w=.18+r()*.18,h=.68+r()*.34;if(x+w>2.5)break;
          const m=bookMats[Math.floor(r()*bookMats.length)];
          b.box(m,x+w/2,y+.08+h/2,.13,w-.025,h,.76);
          b.box(p.brass,x+w/2,y+.18,.52,w*.74,.025,.025,0,0,0,false);
          b.box(p.brass,x+w/2,y+h-.02,.52,w*.74,.025,.025,0,0,0,false);x+=w;
        }
      }
    });
    const v=vols[index],nx=s*8.64;
    placeSign(scene,v.title,lang.toUpperCase()+"  /  "+String(index+1).padStart(2,"0"),4.85,.78,nx,5.61,z,angle,accents[lang][0]);
    // Freestanding flags face visitors approaching from the entrance.
    const bx=s*6.55,bz=z+.7,theta=-s*.34;
    b.local(bx,0,bz,theta,()=>{
      b.box(p.dark,-.86,.12,0,.72,.22,.72);
      b.box(p.brass,-.86,.25,0,.55,.09,.55);
      b.box(p.brass,-.86,1.98,0,.07,3.45,.07);
      b.box(p.brass,-.02,3.62,0,1.82,.065,.065);
      b.box(p.brass,-.86,3.76,0,.15,.17,.15);
    });
    const flag=new T.Mesh(new T.PlaneGeometry(1.58,2.13),new T.MeshStandardMaterial({
      map:bannerTexture(v.title,index+1,lang),transparent:true,side:T.DoubleSide,roughness:.82,
      emissive:0x23302c,emissiveIntensity:.17
    }));
    flag.position.set(bx,2.48,bz+.04);flag.rotation.y=theta;flag.userData.index=index;
    scene.add(flag);targets.push(flag);spots.push({x:bx,z:bz,index});
  }
  // Back wall window and entrance signage orient the reader.
  b.put(archGeometry(5.5,6,.1),p.dark,0,.8,back+.3);
  b.put(archGeometry(5.05,5.55,.08),p.glass,0,1,back+.45);
  archTrim(b,p.brass,0,.85,back+.58,5.5,6,.15);
  for(const x of [-1.25,0,1.25])b.box(p.brass,x,3.35,back+.63,.075,4.65,.09);
  b.box(p.brass,0,3.15,back+.65,5,.08,.09);
  b.finish(scene);
  placeSign(scene,"Reading Hall",lang.toUpperCase()+" COLLECTION",5.2,1.05,0,7.2,29.65,Math.PI,accents[lang][0]);
  placeSign(scene,"End of the hall","RETURN TO ENTRANCE",4.5,.85,0,7.1,back+.7,0,accents[lang][0]);
  function nearest(x,z){
    let best=null,d=4.6;
    for(const q of spots){const dist=Math.hypot(x-q.x,z-q.z);if(dist<d){best=q.index;d=dist;}}
    return best;
  }
  return {scene,targets,nearest,back};
}
export function hallBlocked(x,z,back=-68){return Math.abs(x)>4.65||z>28.5||z<back+2;}
