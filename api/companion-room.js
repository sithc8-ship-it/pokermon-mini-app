import {createClient} from "@supabase/supabase-js";
import {verifyCompanionTelegram} from "../api-lib/companion-auth.mjs";

const actions=new Set(["open","pet","feed","play","train","rest"]);

export default async function companionRoom(req,res){
  res.setHeader("Cache-Control","private, no-store, max-age=0");
  res.setHeader("X-Content-Type-Options","nosniff");
  if(req.method!=="POST"){res.setHeader("Allow","POST");return res.status(405).json({error:"Use POST."});}
  if(Number(req.headers?.["content-length"]||0)>20000)return res.status(413).json({error:"Request too large."});
  const {SUPABASE_URL,TELEGRAM_BOT_TOKEN}=process.env;
  const key=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!SUPABASE_URL||!key||!TELEGRAM_BOT_TOKEN)
    return res.status(503).json({error:"The live pet room is not connected yet."});

  let body=req.body;
  try { if(typeof body==="string")body=JSON.parse(body); } catch { return res.status(400).json({error:"Invalid request."}); }
  if(!body||typeof body!=="object"||Array.isArray(body))return res.status(400).json({error:"Invalid request."});
  let trainerId;
  try{ trainerId=verifyCompanionTelegram(body.initData,TELEGRAM_BOT_TOKEN); }
  catch{return res.status(401).json({error:"Reopen the Mini App from the Pokermon bot to enter your room."});}
  const action=body.action??"open";
  const cardId=body.cardId??null;
  if(!actions.has(action)||cardId!=null&&(!Number.isSafeInteger(cardId)||cardId<1))
    return res.status(400).json({error:"Choose a valid companion action."});
  try{
    const db=createClient(SUPABASE_URL,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
    const {data,error}=await db.rpc("companion_room_action_v1",{p_trainer:trainerId,p_card:cardId,p_action:action});
    if(error?.code==="42501")return res.status(403).json({error:"That companion isn’t available in your room."});
    if(error?.code==="22023")return res.status(400).json({error:"Choose your approved companion first."});
    if(error||!data)return res.status(503).json({error:"The pet room is not connected or is temporarily unavailable."});
    return res.status(200).json(data);
  }catch{
    return res.status(503).json({error:"The pet room is temporarily unavailable."});
  }
}
