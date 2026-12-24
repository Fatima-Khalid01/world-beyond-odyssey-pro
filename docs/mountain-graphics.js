import * as THREE from "three";
import {mergeGeometries} from "./lib/utils/BufferGeometryUtils.js";
export function randomSource(seed=82){return ()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};}
export function smooth(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);}
function hash(x,y){const n=Math.sin(x*127.1+y*311.7)*43758.5453123;return n-Math.floor(n);}
export function noise(x,y){
  const a=Math.floor(x),b=Math.floor(y),u=smooth(0,1,x-a),v=smooth(0,1,y-b);
  const p=hash(a,b)*(1-u)+hash(a+1,b)*u,q=hash(a,b+1)*(1-u)+hash(a+1,b+1)*u;
  return p*(1-v)+q*v;
}
export function fbm(x,y){return noise(x,y)*.55+noise(x*2.03+7,y*2.03)*.27+noise(x*4.11,y*4.11+3)*.13+noise(x*8.2,y*8.2)*.05;}
export function canvas(w,h,draw){
  const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
export function makePalette(){
  const r=randomSource(184);
  const wood=canvas(512,1024,(c,w,h)=>{
    const p=c.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const xx=x+8*Math.sin(y*.013+x*.014)+5*Math.sin(y*.005+x*.03);
      const v=9*Math.sin(xx*.19)+5*Math.sin(xx*.62)+(r()-.5)*10;
      const k=(y*w+x)*4;p.data[k]=100+v;p.data[k+1]=62+v*.7;p.data[k+2]=38+v*.5;p.data[k+3]=255;
    }c.putImageData(p,0,0);
  });
  const stone=canvas(1024,1024,(c,w,h)=>{
    c.fillStyle="#746b5c";c.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=64)for(let x=-128+(y/64%2)*64;x<w;x+=128){
      const v=Math.floor(r()*21);c.fillStyle="rgb("+(141+v)+","+(132+v)+","+(113+v)+")";
      c.fillRect(x+2,y+2,124,60);c.fillStyle="#ffffff22";c.fillRect(x+3,y+3,122,2);
    }
    const p=c.getImageData(0,0,w,h);for(let k=0;k<p.data.length;k+=4){const v=(r()-.5)*22;p.data[k]+=v;p.data[k+1]+=v;p.data[k+2]+=v;}c.putImageData(p,0,0);
  });
  const slate=canvas(1024,1024,(c,w,h)=>{
    c.fillStyle="#263536";c.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=64)for(let x=-64+(y/64%2)*64;x<w;x+=128){
      const v=Math.floor(r()*17);c.fillStyle="rgb("+(49+v)+","+(73+v)+","+(74+v)+")";
      c.fillRect(x+2,y+2,124,59);c.fillStyle="#a2b5a23a";c.fillRect(x+3,y+57,122,3);
    }
  });
  const grain=canvas(512,512,(c,w,h)=>{
    const p=c.createImageData(w,h);for(let i=0;i<p.data.length;i+=4){let v=185+r()*65;p.data[i]=p.data[i+1]=p.data[i+2]=v;p.data[i+3]=255;}c.putImageData(p,0,0);
  });
  const std=(color,opts={})=>new THREE.MeshStandardMaterial({color,roughness:.72,...opts});
  return {
    wood:std(0xffffff,{map:wood,bumpMap:wood,bumpScale:.025,roughness:.38}),
    dark:std(0x493326,{roughness:.46}),trim:std(0x95603a,{roughness:.36}),
    stone:std(0xffffff,{map:stone,bumpMap:stone,bumpScale:.08,roughness:.87}),
    pale:std(0xbeb096,{roughness:.76}),slate:std(0xffffff,{map:slate,bumpMap:slate,bumpScale:.08,roughness:.65}),
    brass:std(0xb79352,{metalness:.72,roughness:.26}),
    glass:std(0x577e83,{emissive:0xffc987,emissiveIntensity:.29,metalness:.15,roughness:.19}),
    lamp:std(0xffdc98,{emissive:0xffb957,emissiveIntensity:2.1}),
    grain,standard:std
  };
}
export class Batch{
  constructor(){this.groups=new Map();this.boxGeo=new THREE.BoxGeometry(1,1,1);this.basis=new THREE.Matrix4();}
  put(geo,mat,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,cast=true){
    const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz)).premultiply(this.basis);
    const g=geo.index?geo.toNonIndexed():geo.clone();
    for(const a of Object.keys(g.attributes))if(!["position","normal","uv"].includes(a))g.deleteAttribute(a);
    g.applyMatrix4(m);const key=mat.uuid+":"+cast;
    if(!this.groups.has(key))this.groups.set(key,{mat,cast,parts:[]});
    this.groups.get(key).parts.push(g);
  }
  box(m,x,y,z,a,b,c,rx=0,ry=0,rz=0,cast=true){this.put(this.boxGeo,m,x,y,z,a,b,c,rx,ry,rz,cast);}
  local(x,y,z,angle,fn){
    const old=this.basis;this.basis=new THREE.Matrix4().makeRotationY(angle);this.basis.setPosition(x,y,z);
    this.basis.premultiply(old);fn();this.basis=old;
  }
  finish(parent){
    for(const {mat,cast,parts} of this.groups.values()){
      const g=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());
      if(!g)throw Error("Geometry batch failed");
      const m=new THREE.Mesh(g,mat);m.castShadow=cast;m.receiveShadow=true;parent.add(m);
    }
    this.boxGeo.dispose();this.groups.clear();
  }
}
export function labelTexture(title,subtitle="",accent="#e3bc79",w=1024,h=256){
  return canvas(w,h,(c,W,H)=>{
    const grad=c.createLinearGradient(0,0,W,H);grad.addColorStop(0,"#33251b");grad.addColorStop(1,"#1e2523");
    c.fillStyle=grad;c.fillRect(0,0,W,H);c.strokeStyle=accent;c.lineWidth=5;c.strokeRect(9,9,W-18,H-18);
    c.textAlign="center";c.fillStyle=accent;c.font="600 "+Math.round(H*.14)+"px Georgia";
    if(subtitle)c.fillText(subtitle.toUpperCase(),W/2,H*.28);
    let size=Math.round(H*(subtitle?.29:.4));c.font="600 "+size+"px Georgia";
    while(c.measureText(title).width>W*.91&&size>14){size--;c.font="600 "+size+"px Georgia";}
    c.fillStyle="#f6e7c8";c.fillText(title,W/2,H*(subtitle?.68:.62));
  });
}
export function signMesh(title,subtitle,w,h,accent){
  const t=labelTexture(title,subtitle,accent);
  return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({
    map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.23,roughness:.44
  }));
}
export function archShape(width,height){
  const r=width/2,shoulder=height-r,s=new THREE.Shape();
  s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,shoulder);
  s.absarc(0,shoulder,r,0,Math.PI,false);s.lineTo(-r,0);return s;
}
export function archGeometry(w,h,depth=.06){
  return new THREE.ExtrudeGeometry(archShape(w,h),{depth,bevelEnabled:false,curveSegments:24});
}
export function archTrim(batch,mat,x,y,z,w,h,t){
  const r=w/2,shoulder=h-r;
  batch.box(mat,x-r,y+shoulder/2,z,t,shoulder,t);
  batch.box(mat,x+r,y+shoulder/2,z,t,shoulder,t);
  const g=new THREE.TorusGeometry(r,t/2,8,48,Math.PI);
  batch.put(g,mat,x,y+shoulder,z);g.dispose();
}
