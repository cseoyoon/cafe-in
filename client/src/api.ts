import {createClient} from '@supabase/supabase-js';
const env=(import.meta as any).env;
export const configured=!!(env.VITE_SUPABASE_URL&&env.VITE_SUPABASE_PUBLISHABLE_KEY&&env.VITE_API_BASE_URL);
export const supabase=configured?createClient(env.VITE_SUPABASE_URL,env.VITE_SUPABASE_PUBLISHABLE_KEY):null;
export async function api(path:string,method='GET',body?:unknown){const session=(await supabase?.auth.getSession())?.data.session;const r=await fetch(`${env.VITE_API_BASE_URL}/api${path}`,{method,cache:method==='GET'?'no-store':'default',headers:{'Content-Type':'application/json',...(session?{Authorization:`Bearer ${session.access_token}`}:{})},body:body===undefined?undefined:JSON.stringify(body)});const data=await r.json();if(!r.ok)throw new Error(data.error||'API 오류');return data;}
