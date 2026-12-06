import express from 'express';import cors from 'cors';import {db,result} from './db.js';import {aggregate,validReview} from './service.js';
export const app=express();app.use(cors({origin:process.env.CLIENT_URL||'http://localhost:5173'}));app.use(express.json({limit:'32kb'}));
const wrap=f=>(req,res,next)=>Promise.resolve(f(req,res,next)).catch(next);const fail=(res,n,msg)=>res.status(n).json({error:msg});
const auth=wrap(async(req,res,next)=>{const token=req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];if(!token)return fail(res,401,'로그인이 필요합니다');const {data,error}=await db.auth.getUser(token);if(error||!data.user)return fail(res,401,'Invalid token');req.auth=await result(db.from('profiles').select('*').eq('id',data.user.id).single());if(!req.auth.active)return fail(res,403,'Inactive account');next();});const admin=(req,res,next)=>req.auth.role==='admin'?next():fail(res,403,'관리자 권한 필요');
app.get('/health',(_,res)=>res.json({status:'ok'}));
app.get('/api/cafes',wrap(async(_,res)=>{
    const [cafes,reviews,likes]=await Promise.all([
        result(db.from('cafes').select('*')),
        result(db.from('reviews').select('cafe_id,user_id,scores,tags,comment')),
        result(db.from('likes').select('cafe_id'))
    ]);

    const ids=[...new Set(reviews.map(r=>r.user_id))];
    const profiles=ids.length
        ?await result(db.from('profiles').select('id,name').in('id',ids))
        :[];

    const names=new Map(profiles.map(p=>[p.id,p.name]));

    res.json(cafes.map(c=>{
        const rows=reviews.filter(r=>r.cafe_id===c.id);
        return {
            ...c,
            likes:likes.filter(l=>l.cafe_id===c.id).length,
            summary:{
                ...aggregate(rows),
                entries:rows.map(r=>({
                    name:names.get(r.user_id)||'카페인 회원',
                    comment:r.comment,
                    tags:r.tags
                }))
            }
        };
    }));
}));

app.get('/api/auth/me',auth,(req,res)=>res.json(req.auth));
app.put('/api/users/profile',auth,wrap(async(req,res)=>{if(typeof req.body.name!=='string'||!req.body.name.trim()||req.body.name.length>80)return fail(res,400,'Invalid name');res.json(await result(db.from('profiles').update({name:req.body.name.trim()}).eq('id',req.auth.id).select().single()));}));
app.get('/api/me',auth,wrap(async(req,res)=>{const id=req.auth.id;const [likes,reviews,submissions]=await Promise.all(['likes','reviews','submissions'].map(t=>result(db.from(t).select('*').eq(t==='submissions'?'submitter_id':'user_id',id))));res.json({likes:likes.map(l=>l.cafe_id),reviews:Object.fromEntries(reviews.map(r=>[r.cafe_id,r])),submissions});}));
app.put('/api/cafes/:id/review',auth,wrap(async(req,res)=>{if(!validReview(req.body))return fail(res,400,'Invalid review');const {scores,tags,comment}=req.body;await result(db.from('reviews').upsert({cafe_id:Number(req.params.id),user_id:req.auth.id,scores,tags:[...new Set(tags)],comment}));res.json({ok:true});}));
app.delete('/api/cafes/:id/review',auth,wrap(async(req,res)=>{
    const id=Number(req.params.id);
    if(!Number.isInteger(id)||id<1)return fail(res,400,'Invalid cafe');
    await result(db.from('reviews').delete()
        .eq('cafe_id',id)
        .eq('user_id',req.auth.id));
    res.json({ok:true});
}));

app.put('/api/cafes/:id/like',auth,wrap(async(req,res)=>{const row={cafe_id:Number(req.params.id),user_id:req.auth.id};if(typeof req.body.liked!=='boolean')return fail(res,400,'Invalid like');await result(req.body.liked?db.from('likes').upsert(row):db.from('likes').delete().match(row));res.json({ok:true});}));
const fields=b=>Object.fromEntries(['name','address','category','description'].map(k=>[k,typeof b[k]==='string'?b[k].trim():'']));
app.post('/api/submissions',auth,wrap(async(req,res)=>{const f=fields(req.body);if(Object.values(f).some(x=>!x||x.length>500))return fail(res,400,'Invalid submission');res.status(201).json(await result(db.from('submissions').insert({...f,submitter_id:req.auth.id}).select().single()));}));
app.get('/api/admin/submissions',auth,admin,wrap(async(_,res)=>res.json(await result(db.from('submissions').select('*')))));
app.post('/api/admin/submissions/:id/approve',auth,admin,wrap(async(req,res)=>{const {latitude,longitude}=req.body;if(!Number.isFinite(latitude)||!Number.isFinite(longitude)||Math.abs(latitude)>90||Math.abs(longitude)>180)return fail(res,400,'Invalid coordinates');await result(db.rpc('approve_submission',{sid:req.params.id,reviewer:req.auth.id,lat:latitude,lng:longitude}));res.json({ok:true});}));
app.post('/api/admin/submissions/:id/reject',auth,admin,wrap(async(req,res)=>{const rows=await result(db.from('submissions').update({status:'rejected',reviewed_by:req.auth.id,reviewed_at:new Date().toISOString()}).eq('id',req.params.id).eq('status','pending').select());if(!rows.length)return fail(res,409,'Not pending');res.json({ok:true});}));
app.delete('/api/admin/submissions/:id',auth,admin,wrap(async(req,res)=>{await result(db.from('submissions').delete().eq('id',req.params.id));res.json({ok:true});}));
app.get('/api/admin/users',auth,admin,wrap(async(_,res)=>res.json(await result(db.from('profiles').select('*')))));
app.put('/api/admin/users/:id',auth,admin,wrap(async(req,res)=>{if(!['user','admin'].includes(req.body.role)||req.params.id===req.auth.id)return fail(res,400,'Invalid role');await result(db.from('profiles').update({role:req.body.role}).eq('id',req.params.id));res.json({ok:true});}));
const allowedPurposes=['혼자 공부','노트북 작업','팀플 및 스터디','독서 및 개인 시간'];
const allowedDurations=['1시간 이내','1~3시간','3시간 이상'];

const cafeFields=b=>{
    const f=fields(b);
    const purposes=[...new Set([
        f.category,
        ...(Array.isArray(b.purposes)
            ?b.purposes.filter(p=>allowedPurposes.includes(p))
            :[])
    ])];

    const requested=Array.isArray(b.stay_durations)
        ?b.stay_durations.filter(d=>allowedDurations.includes(d))
        :(b.longStay?allowedDurations.slice(0,2):allowedDurations.slice(0,1));

    const maxIndex=Math.max(0,...requested.map(d=>allowedDurations.indexOf(d)));
    const stay_durations=allowedDurations.slice(0,maxIndex+1);

    return {
        ...f,
        latitude:b.latitude,
        longitude:b.longitude,
        quiet:!!b.quiet,
        wifi:!!b.wifi,
        outlets:!!b.outlets,
        longStay:maxIndex>0,
        purposes,
        stay_durations
    };
};
for(const method of ['post','put'])app[method]('/api/admin/cafes'+(method==='put'?'/:id':''),auth,admin,wrap(async(req,res)=>{const f=cafeFields(req.body);if(Object.values(fields(f)).some(x=>!x)||!Number.isFinite(f.latitude)||!Number.isFinite(f.longitude)||Math.abs(f.latitude)>90||Math.abs(f.longitude)>180)return fail(res,400,'Invalid cafe');res.json(await result((method==='post'?db.from('cafes').insert(f):db.from('cafes').update(f).eq('id',req.params.id)).select().single()));}));
app.delete('/api/admin/cafes/:id',auth,admin,wrap(async(req,res)=>{await result(db.from('cafes').delete().eq('id',req.params.id));res.json({ok:true});}));
app.use((err,req,res,next)=>{console.error(err.message);fail(res,500,'서버 요청 처리 실패');});
