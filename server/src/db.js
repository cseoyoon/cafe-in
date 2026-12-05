import 'dotenv/config';
import {createClient} from '@supabase/supabase-js';
export const db=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
export async function result(q){const {data,error}=await q;if(error)throw new Error(error.message);return data;}
