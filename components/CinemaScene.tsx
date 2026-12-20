'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { SCREEN_Z, Seat, seatPosition, seats, viewFor } from '../lib/seats';

function Chair({ seat, selected }: {seat:Seat; selected:boolean}) {
 const {x,seatY,seatZ:z}=seatPosition(seat), recliner=seat.type==='Recliner';
 const mat=useMemo(()=>new THREE.MeshStandardMaterial({color:selected?'#3487ff':seat.taken?'#4d252b':recliner?'#882f36':'#a43b43',roughness:.68,emissive:selected?'#1559b5':'#000000',emissiveIntensity:selected?.72:0}),[selected,seat.taken,recliner]);
 const dark=useMemo(()=>new THREE.MeshStandardMaterial({color:'#171719',roughness:.82}),[]);
 return <group position={[x,seatY,z]} rotation={[0,Math.PI,0]}>
  <mesh position={[0,.34,0]} material={dark} castShadow><boxGeometry args={[.68,.12,.65]}/></mesh>
  <RoundedBox args={[.72,.25,.68]} radius={.1} smoothness={3} position={[0,.52,-.04]} material={mat} castShadow/>
  <RoundedBox args={[.72,.78,.22]} radius={.11} smoothness={4} position={[0,.96,-.34]} material={mat} castShadow/>
  {[-.47,.47].map(s=><group key={s}><mesh position={[s,.62,-.04]} material={dark} castShadow><boxGeometry args={[.13,.29,.72]}/></mesh><RoundedBox args={[.16,.22,.75]} radius={.08} smoothness={3} position={[s,.77,-.05]} material={mat} castShadow/></group>)}
  {selected&&<pointLight position={[0,.7,.2]} color="#3487ff" intensity={1.8} distance={2.4}/>}
 </group>;
}
function createDesertTexture(){const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=620;const ctx=canvas.getContext('2d')!;const sky=ctx.createLinearGradient(0,0,0,420);sky.addColorStop(0,'#d8d0c3');sky.addColorStop(.5,'#e7d4b8');sky.addColorStop(1,'#c39168');ctx.fillStyle=sky;ctx.fillRect(0,0,1200,620);const haze=ctx.createRadialGradient(690,275,20,690,275,410);haze.addColorStop(0,'rgba(255,241,212,.72)');haze.addColorStop(1,'rgba(255,231,196,0)');ctx.fillStyle=haze;ctx.fillRect(0,0,1200,620);ctx.fillStyle='#bd9472';ctx.beginPath();ctx.moveTo(0,360);ctx.bezierCurveTo(220,315,330,352,510,330);ctx.bezierCurveTo(760,293,900,340,1200,300);ctx.lineTo(1200,620);ctx.lineTo(0,620);ctx.closePath();ctx.fill();const dune=ctx.createLinearGradient(0,300,0,620);dune.addColorStop(0,'#dfbd93');dune.addColorStop(1,'#aa7550');ctx.fillStyle=dune;ctx.beginPath();ctx.moveTo(0,440);ctx.bezierCurveTo(235,395,350,405,530,434);ctx.bezierCurveTo(760,480,940,330,1200,360);ctx.lineTo(1200,620);ctx.lineTo(0,620);ctx.closePath();ctx.fill();ctx.fillStyle='#9e6c4b';ctx.beginPath();ctx.moveTo(0,540);ctx.bezierCurveTo(230,500,420,520,600,540);ctx.bezierCurveTo(830,570,930,455,1200,485);ctx.lineTo(1200,620);ctx.lineTo(0,620);ctx.closePath();ctx.fill();const foreground=ctx.createLinearGradient(0,470,0,620);foreground.addColorStop(0,'#bd8a5e');foreground.addColorStop(1,'#7b523c');ctx.fillStyle=foreground;ctx.beginPath();ctx.moveTo(0,590);ctx.bezierCurveTo(250,520,460,570,700,585);ctx.bezierCurveTo(900,600,1010,520,1200,548);ctx.lineTo(1200,620);ctx.lineTo(0,620);ctx.closePath();ctx.fill();const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;return texture;}
function Desert(){const texture=useMemo(createDesertTexture,[]);return <mesh position={[0,4.9,SCREEN_Z]}><planeGeometry args={[16.5,8.8]}/><meshBasicMaterial map={texture}/></mesh>}
function Screen({muted}:{muted:boolean}){
 const [videoTex,setVideoTex]=useState<THREE.VideoTexture|null>(null);
 const videoRef=useRef<HTMLVideoElement|null>(null);
 useEffect(()=>{
  const video=document.createElement('video');
  video.src='/videos/trailer.mp4';
  video.crossOrigin='anonymous';
  video.loop=true;
  video.muted=true;
  video.playsInline=true;
  video.preload='auto';
  videoRef.current=video;
  let tex:THREE.VideoTexture|null=null;
  let disposed=false;
  const onCanPlay=()=>{
   if(tex||disposed)return;
   tex=new THREE.VideoTexture(video);
   tex.colorSpace=THREE.SRGBColorSpace;
   tex.generateMipmaps=false;
   tex.minFilter=THREE.LinearFilter;
   tex.magFilter=THREE.LinearFilter;
   setVideoTex(tex);
   video.play().catch(()=>{});
  };
  const onError=()=>{
   if(tex){tex.dispose();tex=null;}
   setVideoTex(null);
  };
  video.addEventListener('canplay',onCanPlay);
  video.addEventListener('error',onError);
  video.load();
  return()=>{
   disposed=true;
   video.removeEventListener('canplay',onCanPlay);
   video.removeEventListener('error',onError);
   video.pause();
   video.removeAttribute('src');
   video.load();
   videoRef.current=null;
   if(tex)tex.dispose();
  };
 },[]);
 useEffect(()=>{const video=videoRef.current;if(!video)return;video.muted=muted;if(!muted&&video.paused)video.play().catch(()=>{});},[muted]);
 return <group>
  <mesh position={[0,4.9,SCREEN_Z-.16]}><planeGeometry args={[17.3,9.3]}/><meshStandardMaterial color="#090a0e" roughness={.9}/></mesh>
  {videoTex?<mesh position={[0,4.9,SCREEN_Z]}><planeGeometry args={[16.5,8.8]}/><meshBasicMaterial map={videoTex} toneMapped={false}/></mesh>:<Poster/>}
  <mesh position={[0,.35,SCREEN_Z+.7]} receiveShadow><boxGeometry args={[19,.7,1.4]}/><meshStandardMaterial color="#0d0e13" roughness={.65}/></mesh>
  <pointLight position={[0,4.8,SCREEN_Z+3.5]} color="#f1a378" intensity={30} distance={26}/>
 </group>;
}
function Poster(){const tex=useMemo(()=>{const t=new THREE.TextureLoader().load('/images/screen-fallback.jpg',loaded=>{const image=loaded.image as HTMLImageElement;const imageAspect=image.naturalWidth/image.naturalHeight;const screenAspect=16.5/8.8;if(imageAspect>screenAspect){loaded.repeat.set(screenAspect/imageAspect,1);loaded.offset.set((1-loaded.repeat.x)/2,0);}else{loaded.repeat.set(1,imageAspect/screenAspect);loaded.offset.set(0,(1-loaded.repeat.y)/2);}});t.colorSpace=THREE.SRGBColorSpace;return t;},[]);return <mesh position={[0,4.9,SCREEN_Z]}><planeGeometry args={[16.5,8.8]}/><meshBasicMaterial map={tex} toneMapped={false}/></mesh>}
function CameraRig({active}:{active:Seat|null}){const {camera}=useThree();const goal=useRef(new THREE.Vector3(0,7.2,6.2));const target=useRef(new THREE.Vector3(0,3.2,-9));const currentLook=useRef(new THREE.Vector3());const goalFov=useRef(68);const startPos=useRef(new THREE.Vector3());const startLook=useRef(new THREE.Vector3());const startFov=useRef(68);const elapsed=useRef(0);const booted=useRef(false);
 useEffect(()=>{if(!booted.current){booted.current=true;startPos.current.copy(camera.position);goal.current.copy(camera.position);currentLook.current.copy(target.current);startLook.current.copy(currentLook.current);startFov.current=camera instanceof THREE.PerspectiveCamera?camera.fov:68;elapsed.current=.8;return;}startPos.current.copy(camera.position);startLook.current.copy(currentLook.current);startFov.current=camera instanceof THREE.PerspectiveCamera?camera.fov:68;elapsed.current=0;if(active){const view=seatPosition(active);goal.current.set(view.x,view.y,view.z);target.current.set(0,4.9,SCREEN_Z);goalFov.current=viewFor(active).fov;}else{goal.current.set(0,7.2,6.2);target.current.set(0,3.2,-9);goalFov.current=68;}},[active,camera]);
 useFrame((_,delta)=>{elapsed.current=Math.min(.8,elapsed.current+delta);const t=elapsed.current/.8;const eased=t*t*(3-2*t);camera.position.lerpVectors(startPos.current,goal.current,eased);currentLook.current.lerpVectors(startLook.current,target.current,eased);camera.lookAt(currentLook.current);if(camera instanceof THREE.PerspectiveCamera){camera.fov=startFov.current+(goalFov.current-startFov.current)*eased;camera.updateProjectionMatrix();}});return null;}
function Auditorium({active,selectedIds,overview,muted}:{active:Seat|null;selectedIds:string[];overview:boolean;muted:boolean}){return <><color attach="background" args={['#07080c']}/><fog attach="fog" args={['#07080c',34,72]}/><ambientLight intensity={.75}/><hemisphereLight args={['#332023','#0a0b10',.65]}/><spotLight position={[0,10,6]} angle={1.05} penumbra={.75} intensity={85} color="#ffd7c2" castShadow shadow-mapSize={[1024,1024]}/><pointLight position={[0,7.5,4]} intensity={18} distance={24} color="#ffb37a"/><Screen muted={muted}/>{/* Main floor & ceiling */}<mesh position={[0,-.19,-2]} receiveShadow><boxGeometry args={[23,.35,34]}/><meshStandardMaterial color="#101116" roughness={.4}/></mesh><mesh position={[0,10.2,-2]}><boxGeometry args={[23,.35,34]}/><meshStandardMaterial color="#090a0e" roughness={.9}/></mesh>{/* Front & rear walls */}<mesh position={[0,5,SCREEN_Z-.3]}><boxGeometry args={[23,10.8,.35]}/><meshStandardMaterial color="#08090d" roughness={.9}/></mesh><mesh position={[0,5,13.5]}><boxGeometry args={[23,10.8,.35]}/><meshStandardMaterial color="#0c0d12" roughness={.85}/></mesh>{/* Side walls, acoustic panels & warm cinema sconces */}
 {[-1,1].map(side=><group key={side}><mesh position={[side*11.2,5,-2]} receiveShadow><boxGeometry args={[.35,10.8,34]}/><meshStandardMaterial color="#111218" roughness={.85}/></mesh>{[-13,-8,-3,2,7].map(z=><group key={z} position={[side*10.95,4.6,z]}><mesh><boxGeometry args={[.12,6.4,3.2]}/><meshStandardMaterial color="#181922" roughness={.75}/></mesh><mesh position={[-side*.12,1.1,0]}><boxGeometry args={[.08,.5,.2]}/><meshBasicMaterial color="#ffaa5c"/></mesh><pointLight position={[-side*.7,1.1,0]} color="#ff9d4d" intensity={5.5} distance={10}/></group>)}</group>)}
 {/* Tiered stadium risers, center walkway & side step lights */}
 {Array.from({length:9},(_,r)=>{const p=seatPosition(seats[r*14]);return <group key={r}>{r>0&&<mesh position={[0,p.seatY/2,p.seatZ]} receiveShadow><boxGeometry args={[21.4,p.seatY,1.48]}/><meshStandardMaterial color="#14151c" roughness={.5}/></mesh>}<mesh position={[0,p.seatY+.008,p.seatZ]} receiveShadow><boxGeometry args={[1.25,.016,1.48]}/><meshStandardMaterial color="#1d1820" roughness={.8}/></mesh>{[-1,1].map(side=><mesh key={side} position={[side*9.3,p.seatY+.03,p.seatZ]}><boxGeometry args={[.12,.04,.85]}/><meshBasicMaterial color="#bd2538"/></mesh>)}</group>;})}
 {seats.map(s=><Chair key={s.id} seat={s} selected={selectedIds.includes(s.id)}/>)}<CameraRig active={overview?null:active}/></>}
export default function CinemaScene({active,selectedIds=[],overview=false,muted=true}:{active:Seat|null;selectedIds?:string[];overview?:boolean;muted?:boolean}){return <Canvas shadows dpr={[1,1.5]} camera={{position:[0,7.2,6.2],fov:68,near:.1,far:120}} gl={{antialias:true,alpha:false}}><Suspense fallback={null}><Auditorium active={active} selectedIds={selectedIds} overview={overview} muted={muted}/></Suspense></Canvas>}
