import KakaoMap from './KakaoMap';
import {useEffect,useState} from 'react';import {api} from './api';import type {Cafe} from './types';
const empty={name:'',address:'',category:'혼자 공부',description:'',latitude:37.282,longitude:127.047,quiet:false,wifi:false,outlets:false,longStay:false,purposes:[] as string[],stay_durations:['1시간 이내']};
const labels:Record<string,string>={name:'카페 이름',address:'주소',category:'추천 목적',description:'카페 소개',latitude:'위도',longitude:'경도',quiet:'조용한 분위기',wifi:'와이파이',outlets:'콘센트',longStay:'장시간 체류'};
export const statusLabel=(s:string)=>({pending:'승인 대기',approved:'승인 완료',rejected:'반려'}[s]??s);
function LocationPicker({lat,lng,onPick,address}:{lat:number;lng:number;onPick:(a:number,b:number)=>void;address?:string}){return <div className="location-picker"><p>주소로 위치를 검색하거나 지도에서 직접 선택하세요.</p><KakaoMap lat={lat} lng={lng} address={address} onPick={onPick} height={260}/></div>}
export default function Admin({cafes,refresh}:{cafes:Cafe[];refresh:()=>Promise<void>}){const [subs,S]=useState<any[]>([]),[users,U]=useState<any[]>([]),[form,F]=useState<any>(empty),[id,I]=useState<number|null>(null),[msg,M]=useState(''),[tab,T]=useState('카페 관리'),[editing,E]=useState(false),[approval,A]=useState<any>(null),[coords,C]=useState([37.282,127.047]);const load=async()=>{S(await api('/admin/submissions'));U(await api('/admin/users'));await refresh()};const run=async(f:()=>Promise<any>)=>{try{await f();await load();M('처리 완료')}catch(e){M(String(e))}};useEffect(()=>{void load().catch(e=>M(String(e)))},[]);return <section className="account-page admin-page"><span className="eyebrow">CAFE-IN / MANAGEMENT</span><h1>관리자 대시보드</h1><p>우리 동네의 좋은 공간을 관리하세요.</p><div className="admin-stats">{[['등록 카페',cafes.length],['승인 대기',subs.filter(s=>s.status==='pending').length],['가입 회원',users.length]].map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div><div className="account-tabs">{['카페 관리','제보 관리','회원 관리'].map(t=><button key={t} className={tab===t?'chosen':''} onClick={()=>T(t)}>{t}</button>)}</div><p role="status">{msg}</p>{tab==='카페 관리'&&<><div className="account-heading"><h2>등록된 카페</h2><button className="primary" onClick={()=>{I(null);F(empty);E(true)}}>+ 카페 등록</button></div>{editing&&<form className="admin-form" onSubmit={e=>{e.preventDefault();void run(async()=>{await api('/admin/cafes'+(id?`/${id}`:''),id?'PUT':'POST',form);I(null);F(empty);E(false)})}}><h3>{id?'카페 수정':'새 카페 등록'}</h3><div className="admin-fields">{['name','address','category','description','latitude','longitude'].map(k=><label key={k}>{labels[k]}{k==='category'?<select value={form[k]} onChange={e=>F({...form,[k]:e.target.value})}>{Array.from(new Set([form[k],'혼자 공부','노트북 작업','팀플 및 스터디','독서 및 개인 시간'])).map(v=><option key={v}>{v}</option>)}</select>:<input required value={form[k]} type={['latitude','longitude'].includes(k)?'number':'text'} step="any" onChange={e=>F({...form,[k]:['latitude','longitude'].includes(k)?Number(e.target.value):e.target.value})}/>}</label>)}</div><LocationPicker address={form.address} lat={form.latitude} lng={form.longitude} onPick={(latitude,longitude)=>F({...form,latitude,longitude})}/><div className="admin-recommendations">
      <b>추가 추천 목적</b>
      <div className="filter-options">
        {['혼자 공부','노트북 작업','팀플 및 스터디','독서 및 개인 시간'].map(p=>
          <button type="button" key={p}
            disabled={form.category===p}
            aria-pressed={form.category===p||(form.purposes??[]).includes(p)}
            className={form.category===p||(form.purposes??[]).includes(p)?'filter-chip is-active':'filter-chip'}
            onClick={()=>F({...form,purposes:(form.purposes??[]).includes(p)?(form.purposes??[]).filter((x:string)=>x!==p):[...(form.purposes??[]),p]})}>
            {p}
          </button>
        )}
      </div>
      <b>추천 최대 체류 시간</b>
      <div className="filter-options">
        {['1시간 이내','1~3시간','3시간 이상'].map((p,i)=>{
          const options=['1시간 이내','1~3시간','3시간 이상'];
          const current=form.stay_durations??(form.longStay?options.slice(0,2):options.slice(0,1));
          const active=current[current.length-1]===p;
          return <button type="button" key={p}
            aria-pressed={active}
            className={active?'filter-chip is-active':'filter-chip'}
            onClick={()=>F({...form,stay_durations:options.slice(0,i+1),longStay:i>0})}>
            {p}
          </button>
        })}
      </div>
    </div><div className="admin-checks">{['quiet','wifi','outlets'].map(k=><label key={k}><input type="checkbox" checked={form[k]} onChange={e=>F({...form,[k]:e.target.checked})}/>{labels[k]}</label>)}</div><div className="account-actions"><button className="primary">저장</button><button type="button" onClick={()=>E(false)}>취소</button></div></form>}{cafes.map(c=><div className="account-row" key={c.id}><div><b>{c.name}</b><small>{c.address}</small></div><div className="account-actions"><button onClick={()=>{I(c.id);F({...c,latitude:c.latitude??37.282,longitude:c.longitude??127.047});E(true)}}>수정</button><button onClick={()=>{if(confirm('삭제할까요?'))void run(()=>api(`/admin/cafes/${c.id}`,'DELETE'))}}>삭제</button></div></div>)}</>}{tab==='제보 관리'&&<><h2>카페 제보</h2>{approval&&<div className="admin-form"><h3>{approval.name} 위치 지정</h3><p>{approval.address}</p><LocationPicker address={approval?.address} lat={coords[0]} lng={coords[1]} onPick={(a,b)=>C([a,b])}/><button className="primary" onClick={()=>void run(async()=>{await api(`/admin/submissions/${approval.id}/approve`,'POST',{latitude:coords[0],longitude:coords[1]});A(null)})}>승인 확정</button><button onClick={()=>A(null)}>취소</button></div>}{subs.map(s=><div className="account-row" key={s.id}><div><b>{s.name}</b><small>{s.address}</small><span className="status-tag">{statusLabel(s.status)}</span></div><div className="account-actions">{s.status==='pending'&&<><button onClick={()=>{A(s);C([37.282,127.047])}}>승인</button><button onClick={()=>run(()=>api(`/admin/submissions/${s.id}/reject`,'POST'))}>반려</button></>}<button onClick={()=>{if(confirm('제보 삭제?'))void run(()=>api(`/admin/submissions/${s.id}`,'DELETE'))}}>삭제</button></div></div>)}</>}{tab==='회원 관리'&&<><h2>사용자 권한</h2>{users.map(u=><div className="account-row" key={u.id}><div><b>{u.name}</b><small>{u.role==='admin'?'관리자':'일반 회원'}</small></div><button onClick={()=>{if(confirm('권한을 변경할까요?'))void run(()=>api(`/admin/users/${u.id}`,'PUT',{role:u.role==='admin'?'user':'admin'}))}}>권한 변경</button></div>)}</>}</section>}
