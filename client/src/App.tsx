import {useState,useEffect} from 'react';import type {FormEvent} from 'react';import {cafes as demoCafes} from './data';import {api,configured,supabase} from './api';import Admin,{statusLabel} from './Admin';import {useStored} from './storage';import type {Cafe,Submission} from './types';import KakaoMap from './KakaoMap';
const purposes=['혼자 공부','노트북 작업','팀플 및 스터디','독서 및 개인 시간'];const axes=['집중 환경','작업 편의성','좌석 편안함','장시간 체류','가격 만족도'];const purposeNotes=['조용하고 집중하기 좋은 공간','콘센트와 Wi-Fi가 편리한 공간','대화가 가능하고 테이블이 넓은 공간','편안하게 오래 머무를 수 있는 공간'];const keywords=['조용해요','집중하기 좋아요','콘센트가 많아요','Wi-Fi가 빨라요','좌석이 편안해요','팀플하기 좋아요','오래 머무르기 좋아요','인테리어가 예뻐요','커피가 맛있어요','가격이 합리적이에요','혼자 방문하기 좋아요','테이블이 넓어요'];const edits=['시험 기간, 나만의 아지트','콘센트 걱정 없는 오후','커피 한 잔으로 보내는 세 시간','아주대 골목의 숨은 공간'];const photos=['hero','study','coffee','shelf','focus','work'];const photo=(i:number)=>`https://mzaafcxdxgsuldqjdqdd.supabase.co/storage/v1/object/public/cafe-images/cafe-${String(i%6+1).padStart(2,"0")}.jpg`;const pos=(id:number):[number,number]=>[37.2805+(id%3)*.002,127.044+(id%2)*.003+id*.0005];type Review={scores:number[];tags:string[];comment:string};

const magazineArticles = [
  {
    category: 'THE FOCUS EDIT',
    subtitle: '시험을 앞둔 당신에게 필요한 조용한 공간',
    image: '03',
    intro: '시험 기간이 다가오면 익숙한 도서관 대신 조금은 다른 공간에서 공부하고 싶어집니다. 따뜻한 커피 한 잔과 적당한 고요함이 있는 공간. 오늘은 아주대 주변에서 나만의 공부 아지트가 되어줄 카페를 소개합니다.',
    heading: '집중할 수 있는 공간의 조건',
    body: '공부하기 좋은 카페를 고를 때는 인테리어만큼이나 소음과 좌석 환경이 중요합니다. 책과 노트북을 함께 펼칠 수 있는 테이블, 편안한 의자, 안정적인 와이파이가 갖춰져 있다면 공부에 더욱 집중할 수 있습니다.',
    tip: '비교적 한산한 시간에 방문하고, 장시간 머무를 예정이라면 매장의 이용 안내를 먼저 확인해 보세요.',
    picks: ['레씨', '조희탁커피', '유메야 아주대점']
  },
  {
    category: 'WORK & STUDY',
    subtitle: '노트북 하나로 완성하는 나만의 작업실',
    image: '02',
    intro: '과제 마감이 가까워지는 오후, 노트북을 챙겨 카페로 향합니다. 커피를 주문하고 자리에 앉았는데 배터리가 얼마 남지 않았다면? 노트북 작업을 위한 카페는 조금 다른 기준으로 선택해야 합니다.',
    heading: '콘센트부터 테이블까지',
    body: '콘센트와 와이파이는 노트북 작업에 중요한 요소입니다. 화면을 보기 편한 조명과 충분한 테이블 공간도 작업 환경에 영향을 줍니다. 오랜 시간 앉아 있어야 한다면 좌석의 편안함도 함께 고려해 보세요.',
    tip: '콘센트가 있는 카페라도 모든 좌석에서 이용할 수 있는 것은 아니므로 방문 시 확인하는 것이 좋습니다.',
    picks: ['조희탁커피', '유메야 아주대점', '레씨']
  },
  {
    category: 'LONG STAY',
    subtitle: '조금 느리게 흘러가는 카페에서의 시간',
    image: '04',
    intro: '수업과 수업 사이, 혹은 모든 일정이 끝난 오후. 서둘러 자리를 떠나기보다 커피를 마시며 책을 읽고 밀린 과제를 정리하고 싶은 날이 있습니다. 그런 날을 위한 여유로운 공간을 소개합니다.',
    heading: '오래 머물고 싶은 공간',
    body: '장시간 체류하기 좋은 카페는 편안한 좌석과 적당한 소음, 여유로운 분위기를 갖춘 곳입니다. 자신의 공부 방식과 예상 체류 시간에 맞는 공간을 선택하면 카페에서 보내는 시간이 더욱 만족스러워집니다.',
    tip: '혼잡한 시간에는 장시간 좌석 이용을 피하고, 매장의 이용 시간과 추가 주문 안내를 존중해 주세요.',
    picks: ['포푸리리프', '레씨', '조희탁커피']
  },
  {
    category: 'LOCAL PICK',
    subtitle: '익숙한 대학가에서 발견하는 새로운 취향',
    image: '06',
    intro: '매일 지나치는 아주대 주변 골목에는 저마다의 개성을 가진 작은 카페들이 있습니다. 식물과 소품으로 채워진 공간부터 맛있는 디저트와 커피를 즐길 수 있는 곳까지, 익숙한 일상 속 새로운 공간을 발견해 보세요.',
    heading: '공부하지 않아도 좋은 하루',
    body: '모든 카페가 노트북 작업에 적합할 필요는 없습니다. 조용히 책을 읽거나 친구와 이야기를 나누고, 잠시 혼자만의 시간을 보내기 좋은 공간도 있습니다. 오늘의 기분과 목적에 따라 새로운 카페를 선택해 보세요.',
    tip: '노트북 사용이 제한된 카페도 있으니 방문 목적에 맞는 공간인지 확인해 주세요.',
    picks: ['카페꼬소', '카페 도해', '카페 쿠츠']
  }
];

function Photo({i}:{i:number}){return <div className="photo" style={{backgroundImage:`url(${photo(i)})`}}/>}function Icon({name}:{name:string}){const paths:Record<string,string>={search:'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',bell:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4',user:'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10 M3 22v-2a9 7 0 0 1 18 0v2Z',book:'M12 5v16 M2 3q5-2 10 2 5-4 10-2v16q-5-2-10 2-5-4-10-2Z',laptop:'M4 3h16v14H4z M4 17l-3 4h22l-3-4',group:'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M5 21v-3a7 7 0 0 1 14 0v3 M3 5a3 3 0 0 0 0 6 M21 5a3 3 0 0 1 0 6 M1 19v-3 M23 19v-3',coffee:'M3 8h15v7a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6z M18 9h2a3 3 0 0 1 0 6h-2 M7 5V1 M12 5V1',wifi:'M2 8q10-10 20 0 M5 12q7-7 14 0 M8 16q4-4 8 0 M12 20h.1',plug:'M8 2v6 M16 2v6 M5 8h14v3a7 7 0 0 1-7 7v4',sound:'M3 9h4l5-5v16l-5-5H3z M16 8q5 4 0 8 M19 4q8 8 0 16',clock:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M12 6v6l4 2',pin:'M12 22S4 13 4 9a8 8 0 0 1 16 0c0 4-8 13-8 13Z M12 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6'};return <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]||paths.coffee}/></svg>}
function Radar({values}:{values:number[]}){const point=(i:number,v:number)=>`${160+Math.sin(i*2*Math.PI/5)*85*v/5},${125-Math.cos(i*2*Math.PI/5)*85*v/5}`;return <svg viewBox="0 0 320 260" className="radar" role="img" aria-label="카공 적합도 차트">{[1,2,3,4,5].map(v=><polygon key={v} points={axes.map((_,i)=>point(i,v)).join(' ')} fill="none" stroke="#cdd1bf"/>)}{axes.map((_,i)=><line key={i} x1="160" y1="125" x2={point(i,5).split(',')[0]} y2={point(i,5).split(',')[1]} stroke="#cdd1bf"/>)}{values.every(v=>v>0)&&<polygon points={values.map((v,i)=>point(i,v)).join(' ')} fill="#a5b28a" fillOpacity=".45" stroke="#52643e" strokeWidth="2"/>}{values.map((v,i)=>v>0&&<circle key={i} cx={point(i,v).split(',')[0]} cy={point(i,v).split(',')[1]} r="4" fill="#52643e"/>)}{axes.map((p,i)=><text key={p} x={[160,270,240,80,50][i]} y={[20,92,215,215,92][i]} textAnchor="middle" fontSize="12" fill="currentColor">{p}<tspan x={[160,270,240,80,50][i]} dy="16">{values[i]?values[i].toFixed(1):'—'}</tspan></text>)}</svg>}
function translateError(s:string){return ({'Invalid login credentials':'이메일 또는 비밀번호를 확인해 주세요.','email rate limit exceeded':'이메일 발송 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.','Email not confirmed':'이메일 인증을 완료해 주세요.','User already registered':'이미 가입된 이메일입니다.'} as Record<string,string>)[s]??s;}
export default function App(){const [cafes,setCafes]=useState<Cafe[]>(configured?[]:demoCafes);const [profile,setProfile]=useState<any>(null);const [recover,setRecover]=useState(false);const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [nickname,setNickname]=useState('');const [page,setPage]=useState('home');
const [magazineIndex,setMagazineIndex]=useState<number|null>(null);

const [myTab,setMyTab]=useState('profile');const [purpose,setPurpose]=useState('전체');const [duration,setDuration]=useState('전체');const [query,setQuery]=useState('');const [liked,setLiked]=useStored<number[]>('cafe-in.likes',[]);const [submissions,setSubmissions]=useStored<Submission[]>('cafe-in.submissions',[]);const [reviews,setReviews]=useStored<Record<number,Review>>('cafe-in.reviews.olive.v1',{});const [detail,setDetail]=useState<Cafe|null>(null);const [selected,setSelected]=useState<number|null>(null);const [editingReview,setEditingReview]=useState(false);
const [reviewBusy,setReviewBusy]=useState(false);
const [scores,setScores]=useState([0,0,0,0,0]);const [tags,setTags]=useState<string[]>([]);const [comment,setComment]=useState('');const [notice,setNotice]=useState('');const [form,setForm]=useState({name:'',address:'',category:'혼자 공부',description:''});const refresh=async()=>{if(!configured)return;setCafes(await api('/cafes'));};
useEffect(()=>{
    if(!configured)return;

    const update=()=>{
        if(document.visibilityState==='visible'){
            void refresh().catch(console.error);
        }
    };

    const timer=window.setInterval(update,30000);
    window.addEventListener('focus',update);
    document.addEventListener('visibilitychange',update);

    return ()=>{
        window.clearInterval(timer);
        window.removeEventListener('focus',update);
        document.removeEventListener('visibilitychange',update);
    };
},[]);

const loadUser=async()=>{
try{const p=await api('/auth/me');setProfile(p);setNickname(p.name);const m=await api('/me');setLiked(m.likes);setReviews(m.reviews);setSubmissions(m.submissions);}catch{setProfile(null);setLiked([]);setReviews({});setSubmissions([]);}};useEffect(()=>{if(!supabase)return;refresh().catch(e=>setNotice(e.message));const {data}=supabase.auth.onAuthStateChange((event)=>{if(event==='PASSWORD_RECOVERY'){setRecover(true);setPage('login');}setTimeout(()=>{void loadUser()},0)});return ()=>data.subscription.unsubscribe();},[]);const perform=async(f:()=>Promise<void>)=>{try{await f()}catch(e){setNotice(translateError(e instanceof Error?e.message:String(e)))}};const go=(p:string)=>{
if(p==='magazine')setMagazineIndex(null);
setPage(p);if(p==='notifications'&&configured&&profile)void loadUser();setDetail(null);setNotice('');window.scrollTo(0,0)};const resetReview=()=>{
    setScores([0,0,0,0,0]);
    setTags([]);
    setComment('');
    setEditingReview(false);
};

const open=(c:Cafe)=>{
    if(configured)void refresh().catch(e=>setNotice(e.message));

    setDetail(c);
    resetReview();
    setNotice('');
    window.scrollTo(0,0);
};

const editReview=(r:Review)=>{
    setScores([...r.scores]);
    setTags([...r.tags]);
    setComment(r.comment);
    setEditingReview(true);
    setNotice('');
};

const saveReview=async(id:number)=>{
    if(reviewBusy)return;
    if(configured&&!profile){go('login');return;}
    setReviewBusy(true);
    await perform(async()=>{
        const review={scores:[...scores],tags:[...tags],comment:comment.trim()};
        if(configured){
            await api(`/cafes/${id}/review`,'PUT',review);
        }
        setReviews(old=>({...old,[id]:review}));
        resetReview();
        setNotice('후기가 저장되었어요.');
        if(configured)await refresh();
    });
    setReviewBusy(false);
};

const deleteReview=async(id:number)=>{
    if(reviewBusy)return;
    if(!confirm('작성한 후기를 삭제할까요?'))return;
    setReviewBusy(true);
    await perform(async()=>{
        if(configured){
            await api(`/cafes/${id}/review`,'DELETE');
        }
        setReviews(old=>{
            const next={...old};
            delete next[id];
            return next;
        });
        resetReview();
        setNotice('후기가 삭제되었어요.');
        if(configured)await refresh();
    });
    setReviewBusy(false);
};

const toggle=(id:number)=>{if(configured){if(!profile){go('login');return;}void perform(async()=>{await api(`/cafes/${id}/like`,'PUT',{liked:!liked.includes(id)});await loadUser();await refresh()});}else setLiked(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);};const explore=(p:string)=>{setPurpose(p);setSelected(null);go('explore')};const filtered=cafes.filter(c=>(purpose==='전체'||(c.purposes?.length?c.purposes:[c.category]).includes(purpose))&&(duration==='전체'||(c.stay_durations??(c.longStay?['1시간 이내','1~3시간']:['1시간 이내'])).includes(duration))&&`${c.name} ${c.address} ${c.description}`.toLowerCase().includes(query.trim().toLowerCase()));const top=[...cafes].sort((a,b)=>b.likes+Number(!configured&&liked.includes(b.id))-a.likes-Number(!configured&&liked.includes(a.id))).slice(0,5);
const summary=detail?cafes.find(c=>c.id===detail.id)?.summary:undefined;
const myReview=detail&&(!configured||profile)?reviews[detail.id]:undefined;
const tagStats=Object.entries(configured
    ?summary?.tags??{}
    :Object.fromEntries((myReview?.tags??[]).map(t=>[t,1]))
).sort((a,b)=>b[1]-a[1]);

const publicReviews=configured
    ?summary?.entries??(summary?.comments??[]).map(comment=>({name:'카페인 회원',comment,tags:[] as string[]}))
    :myReview?[{name:'나',comment:myReview.comment,tags:myReview.tags}]:[];

const info=(c:Cafe)=><div className="amenities">{[['wifi','Wi-Fi',c.wifi?'제공':'미확인'],['plug','콘센트',c.outlets?'있음':'미확인'],['sound','소음',c.quiet?'조용함':'미확인'],['clock','체류',c.stay_durations?.includes('3시간 이상')?'3시간 이상':c.stay_durations?.includes('1~3시간')?'1~3시간':c.stay_durations?.includes('1시간 이내')?'1시간 이내':c.longStay?'1~3시간':'미확인']].map(([i,n,v])=><div key={n}><b><Icon name={i}/></b><small>{n}</small><span>{v}</span></div>)}</div>;
const cards=(items:Cafe[],map=false)=>items.length?<div className={map?'cards mapcards':'cards'}>{items.map(c=><article key={c.id} className={'cafe '+(selected===c.id?'selected':'')}><button className="imagebutton" onClick={()=>map?setSelected(c.id):open(c)} aria-label={`${c.name} ${map?'지도 선택':'상세 보기'}`}><div className="photo" style={{position:"relative",overflow:"hidden"}}>{(c as Cafe & {image_url?:string}).image_url?<img src={(c as Cafe & {image_url?:string}).image_url} alt="AI 생성 참고 이미지" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<span>☕ 사진 준비 중</span>}<small className="ai-image-note">AI 생성 참고 이미지</small></div></button><div className="inside"><div className="line"><span className="eyebrow">{c.category} / SPACE 0{c.id}</span><button className="heart" onClick={()=>toggle(c.id)} aria-pressed={liked.includes(c.id)}>{liked.includes(c.id)?'♥':'♡'} {c.likes+Number(!configured&&liked.includes(c.id))}</button></div><button className="name" onClick={()=>open(c)}>{c.name} ↗</button><p>{c.description}</p>
    <div className="recommendation-tags">
      {(c.purposes?.length?c.purposes:[c.category]).map(p=>
        <span key={p}>{p}</span>
      )}
    </div>{info(c)}{map&&<button className="cafe-map-button" onClick={()=>setSelected(c.id)}>
    <svg width="16" height="16" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.8"
      aria-hidden="true">
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/>
      <circle cx="12" cy="10" r="2.5"/>
    </svg>
    <span>지도에서 보기</span>
    <span aria-hidden="true">↗</span>
    </button>}</div></article>)}</div>:<p>조건에 맞는 카페가 없어요.</p>;
function submit(e:FormEvent){e.preventDefault();if(!form.name.trim()||!form.address.trim()||!form.description.trim())return;if(configured){if(!profile){go('login');return;}void perform(async()=>{await api('/submissions','POST',form);await loadUser();setNotice('제보가 등록되었습니다.');});return;}setSubmissions(old=>[...old,{...form,id:crypto.randomUUID(),status:'pending'}]);setForm({name:'',address:'',category:'혼자 공부',description:''});setNotice('제보가 이 브라우저에 저장되었습니다.');}
return <><header><div className="utilities"><button aria-label="검색" onClick={()=>explore('전체')}><Icon name="search"/></button><button aria-label="알림" onClick={()=>go('notifications')}><Icon name="bell"/></button><button aria-label="마이페이지" onClick={()=>{setMyTab('profile');go('login')}}><Icon name="user"/></button></div><button className="logo" onClick={()=>go('home')}>Cafe-in.</button><div className="brandline">AJOU UNIVERSITY LOCAL STUDY CAFE</div><nav>{[['home','홈'],['explore','카페 찾기'],['magazine','매거진'],['submit','카페 제보']].map(([p,label])=><button key={p} className={page===p?'active':''} onClick={()=>go(p)}>{label}</button>)}</nav></header><main><div className="demo">VOL. 01 / AJOU · {configured?'서버 연결 모드 · 등록 정보 및 참고 사진':'개발용 미리보기 · 가상 카페, 예시 위치 및 참고 사진'}</div>{detail?<section><button className="editorial-back" onClick={()=>{setDetail(null);setNotice('')}}><span aria-hidden="true">←</span> 목록으로 돌아가기</button><div className="detailhero"><div className="photo" style={{position:"relative",overflow:"hidden"}}>{(detail as Cafe & {image_url?:string}).image_url?<img src={(detail as Cafe & {image_url?:string}).image_url} alt="AI 생성 참고 이미지" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<span>☕ 사진 준비 중</span>}<small className="ai-image-note">AI 생성 참고 이미지</small></div><div><span className="eyebrow">SPACE NOTES / 0{detail.id}</span><h1>{detail.name}</h1><p>{detail.address}</p><p>{detail.description}</p>
    <div className="recommendation-tags">
      {(detail.purposes?.length?detail.purposes:[detail.category]).map(p=>
        <span key={p}>{p}</span>
      )}
    </div>{info(detail)}<button className="primary" onClick={()=>toggle(detail.id)}>{liked.includes(detail.id)?'♥ 좋아요 취소':'♡ 좋아요'}</button></div></div><div className="detailgrid"><section className="panel"><span className="eyebrow">COMMUNITY SPACE PROFILE</span><h2>카공 적합도</h2><p>{configured?`방문 후기 ${cafes.find(c=>c.id===detail.id)?.summary?.count??0}건`:reviews[detail.id]?.scores.some(v=>v>0)?'이 브라우저의 평가 1건':'아직 평가가 없어요.'}</p><Radar values={cafes.find(c=>c.id===detail.id)?.summary?.scores??reviews[detail.id]?.scores??[0,0,0,0,0]}/>
<h3>이 공간을 좋아하는 이유</h3>

<div className="review-stats">
    {!tagStats.length&&<p className="review-muted">아직 키워드 후기가 없어요.</p>}
    {tagStats.map(([tag,count])=>
        <div className="review-stat" key={tag}>
            <div className="review-stat-label">
                <span>{tag}</span>
                <b>{count}명</b>
            </div>
            <div className="review-stat-track">
                <div style={{width:`${Math.min(100,count/Math.max(1,configured?summary?.count??1:1)*100)}%`}}/>
            </div>
        </div>
    )}
</div>

<div className="visitor-reviews">
    <h3>방문자 한줄평</h3>
    {!publicReviews.length&&
        <p className="review-muted">아직 작성된 후기가 없어요.</p>}
    {publicReviews.map((r,i)=>
        <article className="visitor-review" key={i}>
            <div className="review-author">
                <div className="review-avatar"><Icon name="user"/></div>
                <strong>{r.name}</strong>
            </div>
            {r.comment&&<p>{r.comment}</p>}
            <div className="review-tags">
                {r.tags.map(tag=><span key={tag}>#{tag}</span>)}
            </div>
        </article>
    )}
</div>
</section>

<section className="panel">
    <span className="eyebrow">YOUR SPACE EXPERIENCE</span>
    <h2>{myReview&&!editingReview?'나의 방문 후기':editingReview?'방문 후기 수정':'방문 후기 작성'}</h2>

    {configured&&!profile?
        <div className="review-complete">
            <p>로그인하고 이 공간의 경험을 공유해 보세요.</p>
            <button className="primary" onClick={()=>go('login')}>로그인하기</button>
        </div>
    :myReview&&!editingReview?
        <div className="review-complete">
            <div className="review-complete-message">
                ✓ 이미 후기를 작성한 카페입니다.
            </div>
            <div className="review-tags">
                {myReview.tags.map(tag=><span key={tag}>#{tag}</span>)}
            </div>
            {axes.map((p,i)=>
                <div className="review-saved-rating" key={p}>
                    <b>{p}</b>
                    <span>{myReview.scores[i]>0?'★'.repeat(myReview.scores[i])+'☆'.repeat(5-myReview.scores[i]):'미평가'}</span>
                </div>
            )}
            {myReview.comment&&
                <div className="review-saved-comment">{myReview.comment}</div>}
            <div className="review-actions">
                <button className="primary" disabled={reviewBusy}
                    onClick={()=>editReview(myReview)}>후기 수정</button>
                <button className="review-secondary" disabled={reviewBusy}
                    onClick={()=>void deleteReview(detail.id)}>후기 삭제</button>
            </div>
        </div>
    :<>
        <p>최대 5개 키워드 · 경험한 항목만 평가하세요.</p>
        <div className="chips">
            {keywords.map(t=>
                <button key={t}
                    aria-pressed={tags.includes(t)}
                    className={tags.includes(t)?'chosen':''}
                    onClick={()=>setTags(old=>old.includes(t)?old.filter(x=>x!==t):old.length<5?[...old,t]:old)}>
                    {t}
                </button>
            )}
        </div>
        <p className="review-muted">선택한 키워드 {tags.length}/5</p>

        {axes.map((p,i)=>
            <div className="rating" key={p}>
                <b>{p}</b>
                {[1,2,3,4,5].map(n=>
                    <button key={n}
                        aria-label={`${p} ${n}점`}
                        aria-pressed={scores[i]===n}
                        onClick={()=>setScores(old=>old.map((v,j)=>j===i?(v===n?0:n):v))}>
                        {scores[i]>=n?'★':'☆'}
                    </button>
                )}
                <small>{scores[i]||'미평가'}</small>
            </div>
        )}

        <textarea placeholder="이 공간에 대한 한줄평을 남겨주세요."
            maxLength={300} value={comment}
            onChange={e=>setComment(e.target.value)}/>
        <p className="review-muted">{comment.length}/300</p>

        <div className="review-actions">
            <button className="primary"
                disabled={reviewBusy||(!tags.length&&!scores.some(Boolean)&&!comment.trim())}
                onClick={()=>void saveReview(detail.id)}>
                {reviewBusy?'저장 중...':editingReview?'수정 완료':'후기 저장'}
            </button>
            {editingReview&&
                <button className="review-secondary" disabled={reviewBusy}
                    onClick={()=>{resetReview();setNotice('')}}>취소</button>}
        </div>
    </>}
    <p role="status">{notice}</p>
</section></div></section>:<>{page==='home'&&<><section className="hero"><div className="hero-copy"><span className="eyebrow">LOCAL STUDY CAFE GUIDE</span><h1>집중이 필요한 순간,<br/>나만의 공간<span>.</span></h1><p>아주대학교 주변의 숨은 개인 카페를 발견하세요.<br/>사람들의 경험을 바탕으로 나에게 맞는<br/>카공 공간을 찾아보세요.</p><button className="primary" onClick={()=>explore('전체')}>카페 둘러보기 →</button></div><div className="collage"><img className="hero-main" src="https://mzaafcxdxgsuldqjdqdd.supabase.co/storage/v1/object/public/cafe-images/cafe-03.jpg" alt="카페 내부 참고 이미지"/><img src="https://mzaafcxdxgsuldqjdqdd.supabase.co/storage/v1/object/public/cafe-images/cafe-02.jpg" alt="카페 공간 참고 이미지"/><img src="https://mzaafcxdxgsuldqjdqdd.supabase.co/storage/v1/object/public/cafe-images/cafe-01.jpg" alt="커피 참고 이미지"/><img className="shelf" src="https://mzaafcxdxgsuldqjdqdd.supabase.co/storage/v1/object/public/cafe-images/cafe-06.jpg" alt="카페 입구 참고 이미지"/></div></section><div className="homegrid"><div><section className="purpose-section"><h2>오늘, 어떤 카공 공간이 필요하신가요?</h2><div className="purpose-grid">{purposes.map((p,i)=><button key={p} onClick={()=>explore(p)}><Icon name={['book','laptop','group','coffee'][i]}/><strong>{p}</strong><small>{purposeNotes[i]}</small></button>)}</div></section><section className="magazine-section"><div className="sectionhead"><h2><Icon name="book"/> 카공 매거진</h2><button onClick={()=>go('magazine')}>더 많은 매거진 보기 →</button></div><p>아주대 주변, 카공하기 좋은 개인 카페 이야기</p><div className="collections">{edits.map((e,i)=><button key={e} onClick={()=>{go('magazine');setMagazineIndex(i)}}><img src={`https://mzaafcxdxgsuldqjdqdd.supabase.co/storage/v1/object/public/cafe-images/cafe-${['03','02','04','06'][i]}.jpg`} alt=""/><span className="eyebrow">{['THE FOCUS EDIT','WORK & STUDY','LONG STAY','LOCAL PICK'][i]}</span><h3>{e}</h3><small>{['조용하고 집중하기 좋은 카페','노트북 작업하기 좋은 카페','장시간 머무르기 좋은 카페','아주대 주변 개인 카페'][i]}</small></button>)}</div></section></div><aside><section className="panel map-preview"><h2><Icon name="pin"/> 아주대 주변 카페 지도</h2><KakaoMap cafes={cafes} onSelect={open}/><button className="primary" onClick={()=>explore('전체')}>지도로 탐색하기 →</button></section>
<section className="panel daily-pick">
    <span className="eyebrow">TODAY'S PICK</span>
    <h2>오늘의 추천 공간.</h2>
    {cafes.length > 0 ? (() => {
        const day = Math.floor(
            (Date.now() + 9 * 60 * 60 * 1000) / 86400000
        );
        const ordered = [...cafes].sort((a,b)=>a.id-b.id);
        const cafe = ordered[day % ordered.length];

        return <>
            <button className="daily-pick-name"
                onClick={()=>open(cafe)}>
                {cafe.name} ↗
            </button>

            <p className="daily-pick-purpose">
                {(cafe.purposes?.length
                    ? cafe.purposes
                    : [cafe.category]).join(' · ')}
            </p>

            {info(cafe)}

            <button className="primary daily-pick-link"
                onClick={()=>open(cafe)}>
                공간 자세히 보기 →
            </button>
        </>;
    })() : <p>추천 공간을 불러오는 중이에요.</p>}
</section>
</aside></div><section><span className="eyebrow">MOST LOVED</span><h2>인기 카페 TOP 5</h2>{cards(top)}</section></>}
{page==='magazine'&&(
  magazineIndex===null
  ? <section>
      <span className="eyebrow">THE CAFE-IN MAGAZINE</span>
      <h1>카공 매거진</h1>
      <div className="collections magazine-list">
        {edits.map((e,i)=>
          <button key={e} onClick={()=>{
            setMagazineIndex(i);
            window.scrollTo(0,0);
          }}>
            <img
              src={`https://mzaafcxdxgsuldqjdqdd.supabase.co/storage/v1/object/public/cafe-images/cafe-${magazineArticles[i].image}.jpg`}
              alt="매거진 참고 이미지"
            />
            <span className="eyebrow">{magazineArticles[i].category}</span>
            <h3>{e}</h3>
            <p>{magazineArticles[i].subtitle}</p>
            <small>매거진 읽기 →</small>
          </button>
        )}
      </div>
    </section>
  : <section className="magazine-detail">
      <div className="magazine-topline">
        <button onClick={()=>go('magazine')}>
          ← 매거진 목록
        </button>
        <span>VOL. 01 / CAFE-IN</span>
      </div>

      <article className="magazine-editorial">
        <div className="magazine-title">
          <span className="eyebrow">
            {magazineArticles[magazineIndex].category}
          </span>
          <h1>{edits[magazineIndex]}</h1>
          <p>{magazineArticles[magazineIndex].subtitle}</p>
          <small>EDITORIAL BY CAFE-IN</small>
        </div>

        <img
          className="magazine-cover"
          src={`https://mzaafcxdxgsuldqjdqdd.supabase.co/storage/v1/object/public/cafe-images/cafe-${magazineArticles[magazineIndex].image}.jpg`}
          alt="카페 매거진 참고 이미지"
        />
        <div className="magazine-photo-caption">
          CAFE-IN ARCHIVE / AI 생성 참고 이미지
        </div>

        <div className="magazine-body">
          <p className="magazine-lead">
            {magazineArticles[magazineIndex].intro}
          </p>
          <h2>{magazineArticles[magazineIndex].heading}</h2>
          <p>{magazineArticles[magazineIndex].body}</p>

          <aside className="magazine-tip">
            <span className="eyebrow">EDITOR'S NOTE</span>
            <p>{magazineArticles[magazineIndex].tip}</p>
          </aside>
        </div>
      </article>

      <section className="magazine-picks">
        <span className="eyebrow">EDITOR'S PICK</span>
        <h2>카페인이 추천하는 공간.</h2>
        <p>오늘의 매거진과 함께 방문하기 좋은 카페를 만나보세요.</p>
        {cards(
          magazineArticles[magazineIndex].picks.flatMap(
            name=>cafes.filter(c=>c.name===name)
          )
        )}
      </section>

      <div className="magazine-bottom">
        <button onClick={()=>go('magazine')}>
          ← 전체 매거진 보기
        </button>
        <button onClick={()=>{
          setMagazineIndex((magazineIndex+1)%magazineArticles.length);
          window.scrollTo(0,0);
        }}>
          다음 매거진 →
        </button>
      </div>
    </section>
)}
{page==='notifications'&&<section className="account-page account-narrow"><span className="eyebrow">YOUR UPDATES</span><h1>알림</h1><p>내가 제보한 공간의 새로운 소식을 확인하세요.</p>{!submissions.length&&<p className="account-empty">아직 제보 소식이 없어요.</p>}{submissions.map(s=><div className="account-row" key={s.id}><div><b>{s.name}</b><small>{s.address}</small></div><span className="status-tag">{statusLabel(s.status)}</span></div>)}</section>}{page==='explore'&&<section><span className="eyebrow">FIND YOUR SPACE</span><h1>나에게 맞는 공간.</h1>
<div className="filters refined-filters">
  <div className="filter-heading">
    <span className="filter-caption">FIND YOUR PERFECT SPACE</span>
    <button type="button" className="filter-reset"
      onClick={()=>{
        setPurpose('전체');
        setDuration('전체');
        setQuery('');
        setSelected(null);
      }}>↺ 초기화</button>
  </div>

  <div className="filter-group">
    <span className="filter-label">방문 목적</span>
    <div className="filter-options">
      {['전체',...purposes].map(p=>
        <button type="button" key={p}
          aria-pressed={purpose===p}
          className={purpose===p?'filter-chip is-active':'filter-chip'}
          onClick={()=>{setPurpose(p);setSelected(null)}}>
          {p}
        </button>
      )}
    </div>
  </div>

  <div className="filter-group">
    <span className="filter-label">체류 시간</span>
    <div className="filter-options">
      {['전체','1시간 이내','1~3시간','3시간 이상'].map(p=>
        <button type="button" key={p}
          aria-pressed={duration===p}
          className={duration===p?'filter-chip is-active':'filter-chip'}
          onClick={()=>{setDuration(p);setSelected(null)}}>
          {p}
        </button>
      )}
    </div>
  </div>

  <div className="filter-search">
    <Icon name="search"/>
    <input aria-label="카페 검색"
      value={query}
      onChange={e=>{setQuery(e.target.value);setSelected(null)}}
      placeholder="카페 이름, 위치로 검색"/>
  </div>
</div>
<h2>검색 결과 <small>{filtered.length}곳</small></h2><div className="explore">{cards(
    selected===null
        ?filtered
        :[
            ...filtered.filter(c=>c.id===selected),
            ...filtered.filter(c=>c.id!==selected)
        ],
    true
)}<div className="mapwrap"><KakaoMap cafes={filtered} selected={selected} onSelect={c=>setSelected(c.id)}/><p>{selected?cafes.find(c=>c.id===selected)?.name:'카페를 선택해 보세요'}</p></div></div></section>}{page==='saved'&&<section><h1>좋아요한 카페</h1>{cards(cafes.filter(c=>liked.includes(c.id)))}</section>}
{page==='submit'&&
<section className="panel narrow refined-submit">
  <span className="eyebrow">SHARE YOUR SPACE</span>
  <h1>카페 제보</h1>
  <p className="submit-intro">
    나만 알고 있던 좋은 공간을 공유해 주세요.
  </p>

  <form onSubmit={submit}>
    <label>
      카페 이름
      <input required value={form.name}
        placeholder="카페 이름을 입력해 주세요"
        onChange={e=>setForm({...form,name:e.target.value})}/>
    </label>

    <label>
      주소
      <input required value={form.address}
        placeholder="카페의 주소를 입력해 주세요"
        onChange={e=>setForm({...form,address:e.target.value})}/>
    </label>

    <label>
      카페 특징
      <textarea required rows={3}
        value={form.description}
        placeholder="공간의 분위기와 특징을 알려주세요."
        onChange={e=>setForm({...form,description:e.target.value})}/>
    </label>

    <div className="submit-purpose">
      <span className="filter-label">추천 목적</span>
      <div className="filter-options">
        {purposes.map(p=>
          <button type="button" key={p}
            aria-pressed={form.category===p}
            className={form.category===p?'filter-chip is-active':'filter-chip'}
            onClick={()=>setForm({...form,category:p})}>
            {p}
          </button>
        )}
      </div>
    </div>

    <div className="submit-guide">
      <span>ⓘ</span>
      관리자 검토 후 카페 목록에 등록됩니다.
    </div>

    <button type="submit" className="primary submit-button">
      제보하기 →
    </button>
  </form>

  <p role="status">{notice}</p>
  {submissions.map(s=>
    <p key={s.id}>{s.name} · {s.status}</p>
  )}
</section>}
{page==='login'&&<section className={profile&&!recover?"account-page profile-page mypage":"account-page account-narrow profile-page"}><span className="eyebrow">MY CAFE-IN</span><h1>{recover?'새 비밀번호 설정':profile?'마이페이지.':'로그인'}</h1>{!configured?<p>환경변수를 설정하면 로그인할 수 있어요.</p>:recover?<form onSubmit={e=>{e.preventDefault();void perform(async()=>{const {error}=await supabase!.auth.updateUser({password});if(error)throw error;setRecover(false);setPassword('');setNotice('비밀번호가 변경되었습니다.')})}}><label>새 비밀번호<input required minLength={6} type="password" value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="primary">비밀번호 변경</button></form>:profile?<><div className="profile-intro"><div className="profile-avatar"><Icon name="user"/></div><div><b>{profile.name}</b><small>{profile.role==='admin'?'관리자':'카페인 회원'}</small></div></div>
<div className="mypage-tabs" aria-label="마이페이지 메뉴">
    {[
        ['profile','내 프로필'],
        ['likes',`좋아요한 카페 ${liked.length}`],
        ['reviews',`작성한 후기 ${Object.keys(reviews).length}`]
    ].map(([id,label])=>
        <button key={id}
            aria-pressed={myTab===id}
            className={myTab===id?'is-active':''}
            onClick={()=>{setMyTab(id);setNotice('')}}>
            {label}
        </button>
    )}
</div>

{myTab==='profile'&&
    <div className="mypage-profile">
        <h2>내 프로필</h2>
        <label>닉네임
            <input value={nickname}
                onChange={e=>setNickname(e.target.value)}/>
        </label>
        <div className="account-actions profile-actions">
            <button className="primary"
                onClick={()=>perform(async()=>{
                    await api('/users/profile','PUT',{name:nickname});
                    await loadUser();
                    await refresh();
                    setNotice('저장 완료');
                })}>프로필 저장</button>

            {profile.role==='admin'&&
                <button onClick={()=>go('admin')}>관리자 페이지</button>}

            <button onClick={()=>perform(async()=>{
                const {error}=await supabase!.auth.signOut();
                if(error)throw error;
                setProfile(null);
                setLiked([]);
                setReviews({});
                setSubmissions([]);
                setMyTab('profile');
                go('home');
            })}>로그아웃</button>
        </div>
    </div>
}

{myTab==='likes'&&
    <div className="mypage-content">
        <h2>좋아요한 카페</h2>
        <p>마음에 들었던 공간을 다시 찾아보세요.</p>
        {liked.length
            ?cards(cafes.filter(c=>liked.includes(c.id)))
            :<div className="mypage-empty">
                <span>♡</span>
                <h3>아직 좋아요한 카페가 없어요.</h3>
                <button className="primary"
                    onClick={()=>explore('전체')}>카페 둘러보기</button>
            </div>}
    </div>
}

{myTab==='reviews'&&
    <div className="mypage-content">
        <h2>내가 작성한 후기</h2>
        <p>방문했던 공간과 나의 경험을 모아보세요.</p>

        {!Object.keys(reviews).length&&
            <div className="mypage-empty">
                <Icon name="book"/>
                <h3>아직 작성한 후기가 없어요.</h3>
                <button className="primary"
                    onClick={()=>explore('전체')}>카페 둘러보기</button>
            </div>}

        <div className="my-review-list">
            {cafes.filter(c=>reviews[c.id]).map(c=>{
                const r=reviews[c.id];
                return <article className="my-review-card" key={c.id}>
                    <div className="my-review-heading">
                        <div>
                            <span className="eyebrow">MY SPACE REVIEW</span>
                            <h3>{c.name}</h3>
                            <small>{c.address}</small>
                        </div>
                        <button onClick={()=>open(c)}>상세 보기 ↗</button>
                    </div>

                    <div className="my-review-scores">
                        {axes.map((axis,i)=>
                            <div key={axis}>
                                <small>{axis}</small>
                                <strong>{r.scores[i]>0?`★ ${r.scores[i]}`:'미평가'}</strong>
                            </div>
                        )}
                    </div>

                    <div className="review-tags">
                        {r.tags.map(t=><span key={t}>#{t}</span>)}
                    </div>

                    {r.comment
                        ?<p className="my-review-comment">{r.comment}</p>
                        :<p className="review-muted">작성한 한줄평 없음</p>}

                    <div className="review-actions">
                        <button className="primary"
                            disabled={reviewBusy}
                            onClick={()=>{open(c);editReview(r)}}>
                            후기 수정
                        </button>
                        <button className="review-secondary"
                            disabled={reviewBusy}
                            onClick={()=>void deleteReview(c.id)}>
                            후기 삭제
                        </button>
                    </div>
                </article>
            })}
        </div>
    </div>
}
</>:<><label>이메일<input type="email" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>비밀번호<input type="password" value={password} onChange={e=>setPassword(e.target.value)}/></label><div className="auth-actions">{['로그인','회원가입'].map((t,i)=><button className={i?'':'primary'} key={t} onClick={()=>perform(async()=>{const r=await (i?supabase!.auth.signUp({email,password}):supabase!.auth.signInWithPassword({email,password}));if(r.error)throw r.error;setNotice(i?'가입 요청 완료. 이메일을 확인하세요.':'로그인 완료')})}>{t}</button>)}</div><button className="reset-link" onClick={()=>perform(async()=>{if(!email.trim())throw new Error('이메일을 먼저 입력해 주세요.');const {error}=await supabase!.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+'/auth/callback'});if(error)throw error;setNotice('재설정 이메일을 요청했습니다.')})}>비밀번호를 잊으셨나요?</button><div className="social-login">{['google','naver'].map(p=><button key={p} onClick={()=>perform(async()=>{const {error}=await supabase!.auth.signInWithOAuth({provider:(p==='naver'?'custom:naver':'google') as any,options:{redirectTo:window.location.origin+'/auth/callback'}});if(error)throw error})}>{p==='google'?'Google':'네이버'} 로그인</button>)}</div></>}<p role="status">{notice}</p></section>}{page==='admin'&&profile?.role==='admin'&&<Admin cafes={cafes} refresh={refresh}/>}</>}</main><footer>Cafe-in. / YOUR LOCAL STUDY SPOT <span>실전 웹서비스 개발 프로젝트</span></footer></>}
