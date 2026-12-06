import {useEffect,useRef,useState} from 'react';
import type {Cafe} from './types';
const key=import.meta.env.VITE_KAKAO_MAP_KEY;
let loading:Promise<any>|undefined;
function sdk(){if(!loading)loading=new Promise((resolve,reject)=>{const w=window as any;const ready=()=>w.kakao.maps.load(()=>resolve(w.kakao.maps));if(w.kakao?.maps?.load){ready();return;}if(!key){reject(new Error('카카오맵 키가 없습니다.'));return;}const s=document.createElement('script');s.src=`https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(key)}&autoload=false&libraries=services`;s.onload=ready;s.onerror=()=>reject(new Error('카카오맵 SDK를 불러오지 못했습니다.'));document.head.appendChild(s);});return loading;}
const cache=new Map<string,Promise<[number,number]|null>>();
function locate(k:any,address:string):Promise<[number,number]|null>{const clean=address.split(',')[0].trim();if(!cache.has(clean))cache.set(clean,new Promise(resolve=>new k.services.Geocoder().addressSearch(clean,(r:any[],status:string)=>resolve(status===k.services.Status.OK&&r.length?[Number(r[0].y),Number(r[0].x)]:null))));return cache.get(clean)!;}
const emptyCafes:Cafe[]=[];
export default function KakaoMap({cafes=emptyCafes,onSelect,selected,lat=37.282,lng=127.047,onPick,address,height}:{cafes?:Cafe[];onSelect?:(c:Cafe)=>void;selected?:number|null;lat?:number;lng?:number;onPick?:(a:number,b:number)=>void;address?:string;height?:number}){const el=useRef<HTMLDivElement>(null);const [message,M]=useState('지도 불러오는 중…');const callbacks=useRef({onSelect,onPick});callbacks.current={onSelect,onPick};useEffect(()=>{let alive=true;let map:any,k:any;const markers:any[]=[];const overlays:any[]=[];let click:any;let timer:any; sdk().then(async maps=>{if(!alive||!el.current)return;k=maps;map=new k.Map(el.current,{center:new k.LatLng(lat,lng),level:4});M('');if(callbacks.current.onPick){const marker=new k.Marker({map,position:new k.LatLng(lat,lng)});markers.push(marker);click=(e:any)=>{marker.setPosition(e.latLng);callbacks.current.onPick?.(e.latLng.getLat(),e.latLng.getLng());};k.event.addListener(map,'click',click);if(address?.trim()){timer=setTimeout(async()=>{const p=await locate(k,address);if(alive&&p){const point=new k.LatLng(...p);map.setCenter(point);marker.setPosition(point);callbacks.current.onPick?.(...p);}},500);}return;}const bounds=new k.LatLngBounds();let count=0,missing=0;for(const c of cafes){const p=c.latitude!=null&&c.longitude!=null?[c.latitude,c.longitude]:await locate(k,c.address);if(!alive)return;if(!p){missing++;continue;}const point=new k.LatLng(p[0],p[1]);
const active = selected === c.id;
const color = active ? '#4e6038' : '#87966f';

const pinSvg = `<svg xmlns="http://www.w3.org/2000/svg"
  width="36" height="44" viewBox="0 0 36 44">
  <path d="M18 42 C14 34 2 25 2 17
    A16 16 0 1 1 34 17 C34 25 22 34 18 42Z"
    fill="${color}" stroke="#ffffff" stroke-width="2"/>
  <circle cx="18" cy="17" r="6" fill="#ffffff"/>
</svg>`;

const markerImage = new k.MarkerImage(
  'data:image/svg+xml;charset=UTF-8,' +
    encodeURIComponent(pinSvg),
  new k.Size(36,44),
  {offset:new k.Point(18,42)}
);

const marker = new k.Marker({
  map,
  position:point,
  title:c.name,
  image:markerImage,
  zIndex:active ? 10 : 1
});
markers.push(marker);bounds.extend(point);count++;k.event.addListener(marker,'click',()=>callbacks.current.onSelect?.(c));if(selected===c.id){
const label = document.createElement('div');
label.className = 'cafe-map-label';
label.textContent = '☕ ' + c.name;

const overlay = new k.CustomOverlay({
  position:point,
  content:label,
  xAnchor:0.5,
  yAnchor:1.65,
  zIndex:20
});

overlay.setMap(map);
overlays.push(overlay);
}}if(count>1)map.setBounds(bounds);else if(count===1)map.setCenter(markers[0].getPosition());if(missing)M(`${missing}곳의 주소를 지도에서 찾지 못했습니다.`);}).catch(e=>{if(alive)M(String(e.message||e));});return()=>{alive=false;clearTimeout(timer);if(click&&map)k.event.removeListener(map,'click',click);markers.forEach(m=>m.setMap(null));overlays.forEach(o=>o.setMap(null));};},[JSON.stringify(cafes.map(c=>[c.id,c.name,c.address,c.latitude,c.longitude])),selected,address]);return <div className="refined-map"><div ref={el} className="map" style={height?{height}:undefined}/>{message&&<small role="status">{message}</small>}</div>}
