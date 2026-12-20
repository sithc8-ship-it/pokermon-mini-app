import {createHmac,timingSafeEqual} from "node:crypto";

// Telegram Mini Apps documentation: validating data received via the Mini App.
// Keep the bot token on the server; never trust initDataUnsafe or a body user ID.
export function verifyCompanionTelegram(initData,botToken,nowSeconds=Math.floor(Date.now()/1000)){
  if(!botToken || typeof initData!=="string" || !initData || initData.length>16384) throw Error("auth");
  const query=new URLSearchParams(initData);
  const entries=[...query.entries()];
  if(new Set(entries.map(([k])=>k)).size!==entries.length)throw Error("auth");
  const provided=query.get("hash");
  if(!/^[a-f0-9]{64}$/i.test(provided??""))throw Error("auth");
  query.delete("hash");
  query.sort();
  const checkString=[...query.entries()].map(([k,v])=>k+"="+v).join("\n");
  const secret=createHmac("sha256","WebAppData").update(botToken).digest();
  const expected=createHmac("sha256",secret).update(checkString).digest();
  if(!timingSafeEqual(expected,Buffer.from(provided,"hex")))throw Error("auth");
  const authRaw=query.get("auth_date");
  const time=Number(authRaw);
  if(!/^\d{1,12}$/.test(authRaw??"")||!Number.isSafeInteger(time)||time>nowSeconds+60||time<nowSeconds-3600)throw Error("stale");
  let user;try { user=JSON.parse(query.get("user")??"null"); } catch { throw Error("auth"); }
  if(!Number.isSafeInteger(user?.id)||user.id<1||user.is_bot===true)throw Error("auth");
  return String(user.id);
}
