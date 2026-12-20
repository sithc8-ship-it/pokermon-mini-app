import { useCallback, useEffect, useRef, useState } from "react";
import "./CompanionPetRoom.css";

const CARE = [
  { key: "pet", name: "Pet", icon: "♡", className: "rose" },
  { key: "feed", name: "Feed", icon: "✦", className: "peach" },
  { key: "play", name: "Play", icon: "◈", className: "mint" },
  { key: "train", name: "Train", icon: "⚡", className: "violet" },
  { key: "rest", name: "Rest", icon: "☾", className: "blue" },
];
const METERS = [
  { key:"mood", name:"Mood", icon:"☺", color:"#f08ece" },
  { key:"fullness", name:"Fullness", icon:"✦", color:"#ffc878" },
  { key:"energy", name:"Energy", icon:"⚡", color:"#86ecd3" },
];
const DEMO = {
  pets: [{id:14,name:"Picaitchu"},{id:72,name:"Grelimja"},{id:90,name:"Danhoence"}],
  pet: {id:14,name:"Picaitchu",mood:78,fullness:67,energy:85,bond:4,xp:20,days:1,done:{}},
};
const ACTION_LINES = {
  14: {pet:"Picaitchu leans into your hand.",feed:"Picaitchu crunches a berry and her cheeks light up.",play:"Picaitchu sends the ball back with a tiny BONK!",train:"Picaitchu practiced her mallet swing.",rest:"Picaitchu tucks her ears in for a nap."},
  72: {pet:"Grelimja pretends not to like it. He leans closer anyway.",feed:"Grelimja snags a berry before you can blink.",play:"Grelimja catches the ball from behind a bush.",train:"Grelimja practiced his stealthy bush peek.",rest:"Grelimja curls up in the shade."},
  90: {pet:"Danhoence tilts her crown and gives you a wink.",feed:"Danhoence approves of her fancy berry.",play:"Danhoence bats the ball away with a sparkle.",train:"Danhoence rehearsed her entrance.",rest:"Danhoence trades the spotlight for a nap."},
};
const defaults = {pet:"leans into the pets.",feed:"enjoys the berry.",play:"catches the toy and sends it back!",train:"finishes a practice drill.",rest:"settles in for a little nap."};
const demoDeltas = { pet:[6,0,0,1,0], feed:[5,26,0,1,0], play:[13,-3,-12,2,15], train:[3,0,-10,1,20], rest:[3,0,30,0,0] };
const cap=v=>Math.max(0,Math.min(v,100));
function demoCare(pet,key){
  const [m,f,e,b,x]=demoDeltas[key];
  return {
    ...pet,
    mood:cap(pet.mood+m),fullness:cap(pet.fullness+f),energy:cap(pet.energy+e),bond:cap(pet.bond+b),
    xp:pet.xp+x,days:pet.days+(key==="train"?1:0),done:{...pet.done,[key]:key==="train"},
  };
}

const roomHints = {
  idle: "Stroke your Pokermon, drag a berry, or flick the ball.",
  pet: "Rub left and right until the heart fills.",
  feed: "Drag the berry to the highlighted spot.",
  play: "Flick the ball across the rug. Watch your Pokermon chase it.",
  train: "Tap each glowing marker as it lights up.",
  rest: "Pull the blanket over your Pokermon to tuck them in.",
};
const targetText = {
  pet:"Give a gentle pet",feed:"Give the berry",play:"Toss the ball",rest:"Tuck in",
};
const items = {
  feed:{emoji:"🍓",label:"Berry",home:[20,74]},
  play:{emoji:"◈",label:"Ball",home:[81,75]},
  rest:{emoji:"▰",label:"Blanket",home:[78,75]},
};
const goals={feed:[53,44],rest:[49,64]};
const layout=[[21,69],[50,79],[80,65]];
const routine=[0,2,1];
const toPct=(v,min,max)=>Math.max(min,Math.min(v,max));
const pointerPx = e => ({x:e.clientX,y:e.clientY});
function RoomStage({pet,activity,mode,onMode,onCare,disabled,spriteError,onSpriteError,avatarUrl}){
  const room=useRef(null),carryRef=useRef(null),rubRef=useRef(null);
  const flightTimer=useRef(null),flightToken=useRef(false),skipClick=useRef(false);
  const [carried,setCarried]=useState(null),[rub,setRub]=useState(0);
  const [flight,setFlight]=useState(null),[night,setNight]=useState(false);
  const [drill,setDrill]=useState(0),[hint,setHint]=useState("");
  useEffect(()=>()=>clearTimeout(flightTimer.current),[]);
  const name=pet.name,resting=activity?.key==="rest";
  const current=mode || "idle", busy=disabled||!!flight;
  function position(e){
    const r=room.current?.getBoundingClientRect();
    if(!r)return {x:50,y:55};
    return {x:toPct((e.clientX-r.left)/r.width*100,3,97),y:toPct((e.clientY-r.top)/r.height*100,7,92)};
  }
  function startAction(key){
    if(busy || pet.done?.[key])return;
    setHint("");setDrill(0);setRub(0);
    onMode(key);
  }
  function complete(key){
    if(disabled||pet.done?.[key])return;
    setHint("");setRub(0);setDrill(0);
    if(key==="rest")setNight(true);
    onMode("idle");onCare(key);
  }
  function toss(where={x:45,y:60}){
    if(disabled||flightToken.current||pet.done?.play)return;
    flightToken.current=true;
    setCarried(null);onMode("play");setHint("Fetch!");
    const toX=toPct(where.x,12,86),toY=toPct(where.y,40,83);
    setFlight({x:toX,y:toY,step:toPct((toX-52)*.55,-19,19)});
    flightTimer.current=setTimeout(()=>{
      flightToken.current=false;setFlight(null);complete("play");
    },980);
  }
  function beginObject(e,key){
    if(busy||pet.done?.[key]||e.button>0)return;
    const xy=position(e);startAction(key);
    if(!e.currentTarget.setPointerCapture)return;
    e.currentTarget.setPointerCapture(e.pointerId);
    carryRef.current={id:e.pointerId,key,start:xy,moved:false};
    setCarried({...xy,key});
  }
  function moveObject(e){
    const c=carryRef.current;
    if(!c||c.id!==e.pointerId)return;
    const xy=position(e);
    c.moved||=Math.hypot(xy.x-c.start.x,xy.y-c.start.y)>4;
    setCarried({...xy,key:c.key});
  }
  function leaveObject(e,cancel=false){
    const c=carryRef.current;
    if(!c||c.id!==e.pointerId)return;
    carryRef.current=null;setCarried(null);
    if(cancel||!c.moved)return;
    skipClick.current=true;
    const xy=position(e);
    if(c.key==="play"){
      if(Math.hypot(xy.x-c.start.x,xy.y-c.start.y)>9)toss(xy);
      else setHint("Try a longer flick across the rug.");
      return;
    }
    const [x,y]=goals[c.key];
    if(Math.abs(xy.x-x)<24&&Math.abs(xy.y-y)<22)complete(c.key);
    else setHint(c.key==="feed"?"Bring the berry closer to your companion.":"Drag the blanket over your Pokermon.");
  }
  function beginRub(e){
    if(busy||pet.done?.pet||!["idle","pet"].includes(current)||e.button>0)return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    rubRef.current={id:e.pointerId,last:pointerPx(e),sum:0,earned:false};
    onMode("pet");setHint("");setRub(0);
  }
  function moveRub(e){
    const r=rubRef.current;
    if(!r||r.id!==e.pointerId||r.earned)return;
    const point=pointerPx(e);
    r.sum+=Math.min(36,Math.hypot(point.x-r.last.x,point.y-r.last.y));
    r.last=point;setRub(Math.min(100,Math.round(r.sum*1.08)));
    if(r.sum>=94){
      r.earned=true;skipClick.current=true;complete("pet");
    }
  }
  function endRub(e){
    if(rubRef.current?.id!==e.pointerId)return;
    const r=rubRef.current;rubRef.current=null;
    if(!r.earned&&r.sum<94)setRub(0);
  }
  function trainAt(n){
    if(busy||pet.done?.train)return;
    if(n!==routine[drill]){
      setHint("Follow the glowing star. Try again!");return;
    }
    setHint("");
    if(drill===routine.length-1)complete("train");
    else setDrill(drill+1);
  }
  const target=goals[current];
  const note=hint||((resting&&current==="idle")?"Lights out":roomHints[current]);
  return (
    <>
    <div ref={room} className={"pcroom-stage pcroom-stage-"+current+" "+(night||resting?"pcroom-night":"")+(flight?" pcroom-fetching":"")} data-testid="pet-stage">
      <div className="pcroom-room-line" aria-hidden="true"/>
      <div className="pcroom-window" aria-hidden="true"><span>✦</span><span>✧</span><span>✦</span></div>
      <div className="pcroom-shelf" aria-hidden="true"><span>✿</span><span>♡</span><span>◈</span></div>
      <div className="pcroom-rug" aria-hidden="true"/>
      <button className="pcroom-room-lamp" type="button" title={night?"Turn lights on":"Turn lights off"}
        aria-label={night?"Turn lights on":"Turn lights off"} aria-pressed={night} onClick={()=>{setNight(n=>!n);setHint("");}}>
        <span aria-hidden="true">☾</span>
      </button>
      <div className="pcroom-pet-shadow" aria-hidden="true"/>
      <button type="button" aria-label={"Stroke "+name} className="pcroom-touch"
        disabled={busy||["feed","play","train","rest"].includes(current)||Boolean(pet.done?.pet)}
        style={flight?{"--chase":String(flight.step)+"%"}:{}}
        onPointerDown={beginRub} onPointerMove={moveRub} onPointerCancel={endRub} onPointerUp={endRub}
        onClick={e=>{if(skipClick.current){skipClick.current=false;return;}if(e.detail===0)complete("pet");else startAction("pet");}}>
        {spriteError ? <span className="pcroom-sprite-fallback" aria-hidden="true">✧</span> :
          <img className={"pcroom-pet "+(activity?"pcroom-action-"+activity.key:"")+(rub>8?" pcroom-rubbing":"")}
            key={pet.id+":"+String(activity?.nonce??0)} src={avatarUrl||"/companion-pets/"+pet.id+".webp"} alt={name}
            draggable="false" onError={onSpriteError}/>}
      </button>
      {current==="pet"&&rub>0&&<div className="pcroom-rub" aria-hidden="true"><span>♡</span>
        <span><i style={{width:rub+"%"}}/></span></div>}
      {target&&<div className="pcroom-drop-ring" style={{left:target[0]+"%",top:target[1]+"%"}} aria-hidden="true">
        {current==="feed"?"♥":"✧"}
      </div>}
      {(current==="train"?[]:Object.keys(items).filter(k=>k!=="rest"||current==="rest")).map(k=>{
        const info=items[k],xy=carried?.key===k?[carried.x,carried.y]:info.home;
        return <button key={k} type="button" className={"pcroom-draggable pcroom-draggable-"+k+(carried?.key===k?" pcroom-grabbing":"")+(current===k?" pcroom-prop-ready":"")}
          style={{left:xy[0]+"%",top:xy[1]+"%"}}
          aria-label={k==="feed"?"Drag berry":k==="play"?"Flick ball":"Drag blanket"}
          disabled={busy||Boolean(pet.done?.[k])}
          onPointerDown={e=>beginObject(e,k)} onPointerMove={moveObject} onPointerUp={leaveObject}
          onPointerCancel={e=>leaveObject(e,true)}
          onClick={()=>{if(skipClick.current){skipClick.current=false;return;}startAction(k);}}><span aria-hidden="true">{info.emoji}</span></button>;
      })}
      {current==="train"&&layout.map(([x,y],n)=><button type="button" key={n} aria-label={"Training marker "+(n+1)}
        aria-current={n===routine[drill]?"step":undefined}
        className={"pcroom-drill-marker "+(n===routine[drill]?"pcroom-marker-lit":"")}
        style={{left:x+"%",top:y+"%"}} disabled={busy} onClick={()=>trainAt(n)}>✦</button>)}
      {flight&&<span className="pcroom-flight-ball" aria-hidden="true" style={{"--tx":flight.x+"%","--ty":flight.y+"%"}}>◈</span>}
      {activity && <div key={activity.nonce} className={"pcroom-fx pcroom-fx-"+activity.key} aria-hidden="true">
        {activity.key==="pet"?"♡":activity.key==="feed"?"✦":activity.key==="play"?"✧":activity.key==="train"?"⚡":"z z z"}
      </div>}
      <div className="pcroom-stage-note" role="status">{note}</div>
    </div>
    {current!=="idle"&&<div className="pcroom-gesture-help">
      {current==="train"?<span aria-live="polite">{drill}/3 caught</span>:<button type="button" onClick={()=>current==="play"?toss():complete(current)}
        disabled={busy||Boolean(pet.done?.[current])}>{targetText[current]}</button>}
      <button type="button" onClick={()=>{setHint("");setRub(0);setDrill(0);onMode("idle");}} disabled={busy}>Close activity</button>
    </div>}
    </>
  );
}

export default function CompanionPetRoom({preview=false,demoAssets={}}){
  const [initData,setInitData]=useState(()=>window.Telegram?.WebApp?.initData??"");
  // Only the separately built, offline preview can render sample pets.
  const demo = preview === true;
  const [state,setState]=useState(demo?DEMO:null);
  const [loading,setLoading]=useState(!demo);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [activity,setActivity]=useState(null);
  const [mode,setMode]=useState("idle");
  const [line,setLine]=useState("");
  const [failedSprite,setFailedSprite]=useState(null);
  const inflight=useRef(false);
  const animTimer=useRef(null);
  const demoPets=useRef(new Map(DEMO.pets.map(p=>[p.id,{...DEMO.pet,...p}])));
  const mounted=useRef(false);

  const request=useCallback(async(action,cardId=null,signal)=>{
    const res=await fetch("/api/companion-room",{method:"POST",credentials:"same-origin",signal,
      headers:{"Content-Type":"application/json"},body:JSON.stringify({initData,action,cardId})});
    const json=await res.json().catch(()=>null);
    if(!res.ok||!json)throw Error(json?.error||"Couldn’t reach the companion room.");
    return json;
  },[initData]);
  useEffect(()=>{
    mounted.current=true;
    const tg=window.Telegram?.WebApp;
    if(tg?.initData)setInitData(tg.initData);
    tg?.ready?.();tg?.expand?.();
    return ()=>{mounted.current=false;clearTimeout(animTimer.current);};
  },[]);
  useEffect(()=>{
    if(demo)return;
    if(!initData){setLoading(false);return;}
    const ctl=new AbortController();
    let current=true;
    setLoading(true);setError("");
    request("open",null,ctl.signal).then(data=>{if(current)setState(data);})
      .catch(e=>{if(current&&e.name!=="AbortError")setError(e.message);})
      .finally(()=>{if(current)setLoading(false);});
    return ()=>{current=false;ctl.abort();};
  },[initData,demo,request]);

  const pet=state?.pet;
  const level=1+Math.floor((pet?.xp??0)/60);
  const title=(pet?.days??0)>=3?"Training Partner":(pet?.bond??0)>=3?"Getting to know you":"New Companion";
  function reaction(key,text){
    clearTimeout(animTimer.current);
    setActivity({key,nonce:Date.now()});
    setLine(text);
    animTimer.current=setTimeout(()=>setActivity(null),key==="rest"?3300:1800);
    try{window.Telegram?.WebApp?.HapticFeedback?.impactOccurred?.(key==="pet"?"soft":"light");}catch{/* visual feedback still works */}
  }
  async function interact(key){
    if(!pet||inflight.current||pet.done?.[key])return;
    inflight.current=true;setBusy(true);setError("");
    const actionText=ACTION_LINES[pet.id]?.[key]??pet.name+" "+defaults[key];
    try{
      if(demo){
        const changed=demoCare(pet,key);demoPets.current.set(pet.id,changed);
        setState(s=>({...s,pet:changed}));reaction(key,actionText);
      } else {
        const next=await request(key,pet.id);
        if(!mounted.current)return;
        setState(next);
        if(next.reacted)
          reaction(key,actionText);
        else setLine(next.message||actionText);
      }
    }catch(e){if(mounted.current)setError(e.message);}
    finally{inflight.current=false;if(mounted.current)setBusy(false);}
  }
  async function choose(event){
    const id=Number(event.target.value);
    if(!id||inflight.current||id===pet.id)return;
    inflight.current=true;setBusy(true);setLine("");setError("");setActivity(null);setMode("idle");
    try{
      if(demo)setState(s=>({...s,pet:demoPets.current.get(id)}));
      else {
        const data=await request("open",id);
        if(mounted.current)setState(data);
      }
    }catch(e){if(mounted.current)setError(e.message);}
    finally{inflight.current=false;if(mounted.current)setBusy(false);}
  }
  return (
    <main className="pcroom">
      <div className="pcroom-inner">
        <nav className="pcroom-top">{preview?<span>PREVIEW</span>:<a href="/" aria-label="Back to Pokermon gallery">‹ Gallery</a>}<span>POKERMON STADIUM</span><i aria-hidden="true">✦</i></nav>
        <header className="pcroom-header"><div className="pcroom-kicker">YOUR LITTLE CORNER OF STADIUM</div><h1>My Companion</h1>
          <p>Raise a bond. Raise absolutely zero battle stats.</p></header>
        {demo&&<div className="pcroom-demo" role="status">✦ DEMO ROOM · actions here don’t change your account</div>}
        {error&&<p className="pcroom-error" role="alert">{error}</p>}
        {loading?<div className="pcroom-empty">Waking up your companion…</div>:!pet?<div className="pcroom-empty">
          <span className="pcroom-empty-icon">✦</span>
          <h2>{initData?"Your companion room is empty":"Open from Telegram"}</h2>
          <p>{initData?"Claim your own Pokermon in the Companions topic. Once a host approves it and the bot syncs, it will show up here.":"Open My Companion from the Pokermon bot to load your approved Pokermon."}</p>
        </div>:<>
          <div className="pcroom-name">
            <div><div className="pcroom-kicker">LEVEL {level} · {title.toUpperCase()}</div><h2>{pet.name}</h2></div>
            {state.pets.length>1&&<select aria-label="Choose companion" onChange={choose} value={pet.id} disabled={busy}>
              {state.pets.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}
            </select>}
          </div>
          <RoomStage key={pet.id} pet={pet} activity={activity} mode={mode} onMode={setMode} onCare={interact}
            disabled={busy} avatarUrl={preview?demoAssets[pet.id]:undefined} spriteError={failedSprite===pet.id} onSpriteError={()=>setFailedSprite(pet.id)}/>
          <p className="pcroom-response" role="status" aria-live="polite">{line||"Your companion looks happy to see you."}</p>
          <div className="pcroom-meter-grid">
            {METERS.map(m=><div className="pcroom-meter" key={m.key}>
              <div><span>{m.icon} {m.name}</span><strong>{pet[m.key]}</strong></div>
              <progress aria-label={m.name} value={pet[m.key]} max="100" style={{"--meter":m.color}} />
            </div>)}
          </div>
          <div className="pcroom-actions" aria-label="Care activities">
            {CARE.map(action=><button type="button" key={action.key} className={"pcroom-care "+action.className}
              disabled={busy||Boolean(pet.done?.[action.key])} aria-pressed={mode===action.key}
              onClick={()=>{setLine("");setMode(m=>m===action.key?"idle":action.key);}}>
              <span className="pcroom-care-icon" aria-hidden="true">{action.icon}</span><span>{action.name}</span>
            </button>)}
          </div>
          <div className="pcroom-progress">
            <div><span>♡ Bond</span><strong>{pet.bond}/100</strong></div>
            <div><span>✧ Companion XP</span><strong>{pet.xp}</strong></div>
            <div><span>⚡ Training days</span><strong>{pet.days}</strong></div>
          </div>
          <p className="pcroom-foot">Missing a day won’t break your bond. Activities reset at midnight Pacific.</p>
        </>}
      </div>
    </main>
  );
}
