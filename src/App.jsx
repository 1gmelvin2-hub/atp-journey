import { useState, useEffect, useRef } from "react";

const API_KEY = import.meta.env.VITE_API_KEY||"";
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL||"";
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY||"";
const JOURNEY_KEY = "atp-journey";

const G = {
  green:"#2d6a4f", greenMid:"#52b788", greenLight:"#b7e4c7",
  gold:"#f4a261", goldDeep:"#e76f51",
  cream:"#fdf8f0", creamDark:"#f5ede0",
  brown:"#7c5c3a", white:"#ffffff",
  text:"#2c2c2c", textSoft:"#6b5a4a", border:"#e0d0be",
  purple:"#7c3aed", purpleLight:"#ede9fe",
  blue:"#2563eb", blueLight:"#eff6ff",
  red:"#dc2626", redLight:"#fee2e2",
};

const HEALING_QUESTIONS = [
  "What part of me feels tense, heavy, or unsettled today — and what is it trying to tell me?",
  "What emotion am I avoiding, and what would happen if I allowed myself to feel it?",
  "What is one small act of kindness I can offer myself today?",
  "What wound from my past is influencing my reactions right now?",
  "What do I need today: rest, expression, connection, or clarity?",
  "What belief about myself is ready to be released?",
  "What is one thing I can do today that moves me toward wholeness?",
  "What am I proud of myself for surviving?",
  "What truth am I finally ready to acknowledge?",
  "What would healing look like if it felt gentle instead of hard?",
];

const FORGIVENESS_QUESTIONS = [
  "Who or what am I still holding in my heart that drains my energy?",
  "What expectation did I have that led to my disappointment?",
  "What part of this situation can I let go of today?",
  "What would forgiveness give me — not the other person?",
  "What am I still blaming myself for that I can release?",
  "What boundary do I need to set so forgiveness doesn't mean self-betrayal?",
  "What lesson did this pain teach me about my worth?",
  "What apology do I need to give myself?",
  "What story am I repeating that keeps the wound open?",
  "What would my life feel like if I stopped carrying this?",
];

const BARRIERS_QUESTIONS = [
  "What fear is quietly influencing my decisions today?",
  "What excuse am I using that feels comfortable but untrue?",
  "What action am I avoiding because it requires courage?",
  "What habit is costing me the most progress?",
  "What belief about success did I inherit that no longer serves me?",
  "What would my next level require me to stop doing?",
  "What would I do today if I trusted myself fully?",
  "What is one small win I can create right now?",
  "What environment or relationship drains my momentum?",
  "What version of me am I becoming — and what version must I leave behind?",
];

const GRATITUDE_QUESTIONS = [
  "What is one thing God placed in my life today that I almost missed?",
  "Who has shown up for me recently that I haven't fully thanked?",
  "What strength in myself am I grateful for today?",
  "What difficult season am I grateful to have survived?",
  "What simple pleasure brought me peace today?",
  "What answered prayer can I celebrate today?",
  "What does my body allow me to do that I take for granted?",
  "What relationship in my life am I most grateful for right now?",
  "What has God protected me from that I may not even be aware of?",
  "What is one way I have grown that I can thank God for today?",
];

const CHRISTIAN_BOOKS = [
  {title:"Battlefield of the Mind",author:"Joyce Meyer",theme:"thoughts,fear,anxiety,mind",desc:"Winning the battle in your mind through faith"},
  {title:"Uninvited",author:"Lysa TerKeurst",theme:"rejection,loneliness,abandonment,belonging",desc:"Living loved when you feel less than, left out and lonely"},
  {title:"Get Out of Your Head",author:"Jennie Allen",theme:"thoughts,spiral,anxiety,overthinking",desc:"Stopping the spiral of toxic thoughts"},
  {title:"Boundaries",author:"Dr. Henry Cloud",theme:"boundaries,relationships,people pleasing,self worth",desc:"When to say yes, how to say no"},
  {title:"The Purpose Driven Life",author:"Rick Warren",theme:"purpose,meaning,direction,calling",desc:"What on earth am I here for?"},
  {title:"Unoffendable",author:"Brant Hansen",theme:"anger,forgiveness,offense,bitterness",desc:"How just one change can make all of life better"},
  {title:"You Are the Girl for the Job",author:"Jess Connolly",theme:"confidence,calling,fear,identity",desc:"Daring to believe the God who calls you"},
  {title:"Breaking Free",author:"Beth Moore",theme:"bondage,freedom,past,healing",desc:"Making liberty in Christ a reality in life"},
  {title:"The Gifts of Imperfection",author:"Brené Brown",theme:"shame,worthiness,belonging,vulnerability",desc:"Let go of who you think you should be"},
  {title:"Jesus Calling",author:"Sarah Young",theme:"peace,presence,daily devotion,stillness",desc:"Enjoying peace in His presence"},
];

const SCRIPTURES = [
  {verse:"I can do all things through Christ who strengthens me.",ref:"Philippians 4:13"},
  {verse:"For I know the plans I have for you, plans to prosper you and not to harm you.",ref:"Jeremiah 29:11"},
  {verse:"The Lord is close to the brokenhearted and saves those who are crushed in spirit.",ref:"Psalm 34:18"},
  {verse:"Come to me, all you who are weary and burdened, and I will give you rest.",ref:"Matthew 11:28"},
  {verse:"Be strong and courageous. Do not be afraid; do not be discouraged.",ref:"Joshua 1:9"},
  {verse:"He heals the brokenhearted and binds up their wounds.",ref:"Psalm 147:3"},
  {verse:"Cast all your anxiety on him because he cares for you.",ref:"1 Peter 5:7"},
  {verse:"You are altogether beautiful, my darling; there is no flaw in you.",ref:"Song of Solomon 4:7"},
  {verse:"For we are God's handiwork, created in Christ Jesus to do good works.",ref:"Ephesians 2:10"},
  {verse:"The Spirit of the Lord is on me, because he has anointed me to proclaim freedom for the prisoners.",ref:"Luke 4:18"},
];

const DISCLAIMER = "⚠️ This is not medical advice or professional counseling. If you are in crisis please contact a licensed Christian counselor or call 988 (Suicide & Crisis Lifeline).";

async function sbGet(key){
  if(!SUPABASE_URL||!SUPABASE_KEY) return null;
  try{
    const res=await fetch(`${SUPABASE_URL}/rest/v1/atp_journey?data_key=eq.${encodeURIComponent(key)}&select=data_value`,{
      headers:{"apikey":SUPABASE_KEY,"Authorization":`Bearer ${SUPABASE_KEY}`}
    });
    const rows=await res.json();
    return rows?.[0]?.data_value??null;
  }catch(e){return null;}
}

async function sbSet(key,value){
  if(!SUPABASE_URL||!SUPABASE_KEY) return;
  try{
    await fetch(`${SUPABASE_URL}/rest/v1/atp_journey`,{
      method:"POST",
      headers:{"apikey":SUPABASE_KEY,"Authorization":`Bearer ${SUPABASE_KEY}`,"Content-Type":"application/json","Prefer":"resolution=merge-duplicates"},
      body:JSON.stringify({data_key:key,data_value:value,updated_at:new Date().toISOString()})
    });
  }catch(e){}
}

function todayStr(){return new Date().toISOString().split("T")[0];}
function fmtDate(d){const x=new Date(d+"T12:00:00");return x.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});}

export default function JourneyApp(){
  const [screen,setScreen]=useState("splash");
  const [tab,setTab]=useState("reflect");
  const [profile,setProfile]=useState(null);
  const [entries,setEntries]=useState([]);
  const [goals,setGoals]=useState([]);
  const [currentBook,setCurrentBook]=useState(null);
  const [sessions,setSessions]=useState([]);
  const [agreedToDisclaimer,setAgreedToDisclaimer]=useState(false);
  const [setupStep,setSetupStep]=useState(0);
  const [setupName,setSetupName]=useState("");
  const [setupCode,setSetupCode]=useState("");
  const [loginCode,setLoginCode]=useState("");
  const [loginError,setLoginError]=useState("");
  const [toast,setToast]=useState("");

  // Reflection state
  const [activeCategory,setActiveCategory]=useState("healing");
  const [journalText,setJournalText]=useState("");
  const [mood,setMood]=useState("");
  const [saving,setSaving]=useState(false);
  const [todaySaved,setTodaySaved]=useState(false);
  const [aiResponse,setAiResponse]=useState("");
  const [loadingAi,setLoadingAi]=useState(false);
  const [showAiResponse,setShowAiResponse]=useState(false);

  // Goal state
  const [newGoal,setNewGoal]=useState("");

  // Book state
  const [bookProgress,setBookProgress]=useState("");
  const [bookDone,setBookDone]=useState(false);

  function showToast(msg){setToast(msg);setTimeout(()=>setToast(""),2500);}

  useEffect(()=>{
    async function load(){
      try{
        const p=JSON.parse(localStorage.getItem("journey-profile")||"null");
        if(p){
          setProfile(p);
          const e=JSON.parse(localStorage.getItem("journey-entries")||"[]");
          setEntries(e);
          const g=JSON.parse(localStorage.getItem("journey-goals")||"[]");
          setGoals(g);
          const b=JSON.parse(localStorage.getItem("journey-book")||"null");
          setCurrentBook(b);
          const s=JSON.parse(localStorage.getItem("journey-sessions")||"[]");
          setSessions(s);
          const disc=localStorage.getItem("journey-disclaimer")==="true";
          setAgreedToDisclaimer(disc);
          if(!disc) setScreen("disclaimer");
          else setScreen("app");
        } else {
          setTimeout(()=>setScreen("login"),2000);
        }
      }catch(e){setTimeout(()=>setScreen("login"),2000);}
    }
    load();
  },[]);

  function getStreak(){
    let streak=0;
    let d=new Date();d.setHours(0,0,0,0);
    for(let i=0;i<60;i++){
      const ds=d.toISOString().split("T")[0];
      if(entries.some(e=>e.date===ds)){streak++;}
      else if(i>0){break;}
      d.setDate(d.getDate()-1);
    }
    return streak;
  }

  function getQuestionForToday(questions){
    const dayOfYear=Math.floor((new Date()-new Date(new Date().getFullYear(),0,0))/(1000*60*60*24));
    const weekNum=Math.floor(entries.length/7);
    const idx=(dayOfYear+weekNum)%questions.length;
    return questions[idx];
  }

  function getTodayEntry(){
    return entries.find(e=>e.date===todayStr());
  }

  async function saveEntry(){
    if(!journalText.trim()) return;
    setSaving(true);
    const entry={
      date:todayStr(),
      category:activeCategory,
      question:getQuestionForToday(
        activeCategory==="healing"?HEALING_QUESTIONS:
        activeCategory==="forgiveness"?FORGIVENESS_QUESTIONS:
        activeCategory==="barriers"?BARRIERS_QUESTIONS:
        GRATITUDE_QUESTIONS
      ),
      text:journalText.trim(),
      mood,
      ts:new Date().toISOString(),
    };
    const newEntries=[...entries.filter(e=>e.date!==todayStr()),entry];
    setEntries(newEntries);
    localStorage.setItem("journey-entries",JSON.stringify(newEntries));
    setTodaySaved(true);
    showToast("Entry saved 🙏");
    setSaving(false);
    // Get AI guidance
    await getAiGuidance(entry,newEntries);
  }

  async function getAiGuidance(todayEntry,allEntries){
    setLoadingAi(true);
    setShowAiResponse(true);
    try{
      // Extract themes from last 7 entries without sending full text
      const recentThemes=allEntries.slice(-7).map(e=>`Category: ${e.category}, Mood: ${e.mood||"not specified"}`).join("\n");
      const bookList=CHRISTIAN_BOOKS.map(b=>`"${b.title}" by ${b.author} — themes: ${b.theme}`).join("\n");
      const currentBookInfo=currentBook?`Currently reading: "${currentBook.title}" by ${currentBook.author}`:"No book assigned yet";

      const prompt=`You are a gentle, faith-based Christian life coach assistant for the All Things Possible wellness program. A client has just completed their daily reflection.

IMPORTANT: You never see their actual journal entries — only their category and mood. Protect their privacy completely.

Today's reflection:
- Category: ${todayEntry.category}
- Mood: ${todayEntry.mood||"not specified"}
- Question they reflected on: "${todayEntry.question}"

Recent reflection patterns (last 7 days):
${recentThemes}

${currentBookInfo}

Available Christian books for recommendation:
${bookList}

Your response should:
1. Open with a warm, faith-based encouragement (2-3 sentences) relevant to the category they reflected on
2. Share ONE relevant scripture with a brief explanation
3. ${currentBook?`Check in on their reading of "${currentBook.title}" — ask one gentle question about how it's impacting them`:`Recommend ONE book from the list that fits their reflection category and explain why in 2 sentences`}
4. Give ONE gentle, practical faith-based action step for today
5. Close with a short prayer (3-4 sentences)

Keep the total response warm, concise and encouraging — not preachy. Like a wise Christian friend who truly cares.

End with this disclaimer on its own line:
"${DISCLAIMER}"`;

      const res=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",
        headers:{"content-type":"application/json","x-api-key":API_KEY,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,messages:[{role:"user",content:prompt}]})
      });
      const data=await res.json();
      const text=data.content?.[0]?.text||"";
      setAiResponse(text);

      // Check if a book was recommended and save it
      if(!currentBook){
        const recommendedBook=CHRISTIAN_BOOKS.find(b=>text.includes(b.title));
        if(recommendedBook){
          const bookData={...recommendedBook,startDate:todayStr(),progress:""};
          setCurrentBook(bookData);
          localStorage.setItem("journey-book",JSON.stringify(bookData));
        }
      }
    }catch(e){
      setAiResponse("I'm here with you on this journey. Keep reflecting, keep praying, and trust that God is working in you. 🙏\n\n"+DISCLAIMER);
    }
    setLoadingAi(false);
  }

  async function addGoal(){
    if(!newGoal.trim()) return;
    const goal={id:Date.now(),text:newGoal.trim(),date:todayStr(),completed:false,completedDate:null};
    const newGoals=[...goals,goal];
    setGoals(newGoals);
    localStorage.setItem("journey-goals",JSON.stringify(newGoals));
    setNewGoal("");
    showToast("Goal added 🙏");
  }

  function completeGoal(id){
    const updated=goals.map(g=>g.id===id?{...g,completed:true,completedDate:todayStr()}:g);
    setGoals(updated);
    localStorage.setItem("journey-goals",JSON.stringify(updated));
    showToast("Goal completed! 🌟");
  }

  const card={background:G.white,borderRadius:16,padding:16,boxShadow:"0 2px 12px rgba(45,106,79,.08)",border:`1px solid ${G.border}`};
  const iStyle={width:"100%",padding:"10px 13px",borderRadius:10,border:`1.5px solid ${G.border}`,background:G.cream,color:G.text,fontSize:"0.82rem",outline:"none",fontFamily:"'Palatino Linotype',Palatino,serif",boxSizing:"border-box"};
  const btnGreen={padding:"12px 20px",borderRadius:12,border:"none",background:`linear-gradient(135deg,${G.green},${G.greenMid})`,color:G.white,fontSize:"0.85rem",fontWeight:700,cursor:"pointer",fontFamily:"inherit",width:"100%",boxShadow:`0 4px 14px rgba(45,106,79,.3)`};
  const btnGold={...btnGreen,background:`linear-gradient(135deg,${G.goldDeep},${G.gold})`,boxShadow:`0 4px 14px rgba(231,111,81,.3)`};
  const lbl={fontSize:"0.66rem",color:G.textSoft,fontWeight:700,marginBottom:5,textTransform:"uppercase",letterSpacing:1};

  // SPLASH
  if(screen==="splash") return(
    <div style={{minHeight:"100vh",background:`linear-gradient(160deg,${G.green},${G.greenMid} 50%,${G.gold})`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",fontFamily:"'Palatino Linotype',Palatino,serif"}}>
      <div style={{textAlign:"center",padding:24}}>
        <div style={{fontSize:"4rem",marginBottom:16}}>🕊️</div>
        <div style={{fontSize:"1.8rem",fontWeight:900,color:G.white,marginBottom:8}}>Journey</div>
        <div style={{fontSize:"0.9rem",color:"rgba(255,255,255,.85)",fontStyle:"italic",marginBottom:16}}>A path toward healing, forgiveness & wholeness</div>
        <div style={{fontSize:"0.72rem",color:"rgba(255,255,255,.7)",fontStyle:"italic"}}>"He heals the brokenhearted and binds up their wounds." — Psalm 147:3</div>
      </div>
    </div>
  );

  // DISCLAIMER
  if(screen==="disclaimer") return(
    <div style={{minHeight:"100vh",background:G.cream,fontFamily:"'Palatino Linotype',Palatino,serif",display:"flex",flexDirection:"column"}}>
      <div style={{background:`linear-gradient(135deg,${G.green},${G.greenMid})`,padding:"24px 20px",textAlign:"center"}}>
        <div style={{fontSize:"2rem",marginBottom:8}}>🕊️</div>
        <div style={{fontSize:"1.3rem",fontWeight:900,color:G.white}}>Before You Begin</div>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"24px 20px",display:"flex",flexDirection:"column",gap:16}}>
        <div style={{...card,border:`2px solid ${G.goldDeep}44`,background:"#fff9f0"}}>
          <div style={{fontSize:"0.82rem",color:G.text,lineHeight:1.8}}>
            <div style={{fontWeight:700,fontSize:"0.9rem",color:G.goldDeep,marginBottom:12,textAlign:"center"}}>Journey — Important Notice</div>
            <p>Journey is a private faith-based reflection and wellness tool designed to support your spiritual and emotional growth through Christian principles.</p>
            <p><strong>This is NOT:</strong></p>
            <ul style={{paddingLeft:20,marginBottom:12}}>
              <li>Medical advice</li>
              <li>Professional counseling or therapy</li>
              <li>A substitute for licensed mental health care</li>
            </ul>
            <p><strong>If you are experiencing:</strong> thoughts of self-harm, severe depression, trauma, or crisis — please contact a licensed Christian counselor or call <strong>988</strong> (Suicide & Crisis Lifeline) immediately.</p>
            <p>Your journal entries are completely private. Your coach cannot see them. This is your safe space.</p>
            <p style={{fontStyle:"italic",color:G.green,textAlign:"center",marginTop:12}}>"The Lord is close to the brokenhearted and saves those who are crushed in spirit." — Psalm 34:18</p>
          </div>
        </div>
        <button onClick={()=>{localStorage.setItem("journey-disclaimer","true");setAgreedToDisclaimer(true);setScreen("app");}} style={btnGreen}>
          ✝️ I Understand — Begin My Journey
        </button>
      </div>
    </div>
  );

  // LOGIN
  if(screen==="login") return(
    <div style={{minHeight:"100vh",background:G.cream,fontFamily:"'Palatino Linotype',Palatino,serif",display:"flex",flexDirection:"column"}}>
      <div style={{background:`linear-gradient(135deg,${G.green},${G.greenMid})`,padding:"32px 24px",textAlign:"center"}}>
        <div style={{fontSize:"2.5rem",marginBottom:10}}>🕊️</div>
        <div style={{fontSize:"1.5rem",fontWeight:900,color:G.white,marginBottom:6}}>Journey</div>
        <div style={{fontSize:"0.78rem",color:"rgba(255,255,255,.85)",fontStyle:"italic"}}>"A path toward healing, forgiveness & wholeness"</div>
      </div>
      <div style={{flex:1,padding:"28px 20px",display:"flex",flexDirection:"column",gap:16}}>
        {setupStep===0?(
          <>
            <div style={card}>
              <div style={{fontSize:"0.9rem",fontWeight:700,color:G.green,marginBottom:8,textAlign:"center"}}>Welcome to Journey</div>
              <div style={{fontSize:"0.76rem",color:G.textSoft,lineHeight:1.7,textAlign:"center"}}>A private space for healing, reflection and faith-based growth. Your entries are yours alone.</div>
            </div>
            <div style={card}>
              <div style={lbl}>Your Passcode</div>
              <input value={loginCode} onChange={e=>{setLoginCode(e.target.value);setLoginError("");}} placeholder="Enter your passcode..." style={iStyle}/>
              {loginError&&<div style={{marginTop:8,padding:"8px 12px",background:G.redLight,borderRadius:8,fontSize:"0.74rem",color:G.red}}>{loginError}</div>}
            </div>
            <button onClick={()=>{
              const p=JSON.parse(localStorage.getItem("journey-profile")||"null");
              if(p&&loginCode===p.code){
                setProfile(p);
                const e=JSON.parse(localStorage.getItem("journey-entries")||"[]");setEntries(e);
                const g=JSON.parse(localStorage.getItem("journey-goals")||"[]");setGoals(g);
                const b=JSON.parse(localStorage.getItem("journey-book")||"null");setCurrentBook(b);
                const disc=localStorage.getItem("journey-disclaimer")==="true";
                if(!disc){setScreen("disclaimer");}else{setScreen("app");}
              } else {setLoginError("Passcode not found. New here? Create your profile below.");}
            }} disabled={!loginCode.trim()} style={{...btnGreen,opacity:loginCode.trim()?1:0.5}}>
              🔓 Sign In
            </button>
            <div style={{textAlign:"center",fontSize:"0.74rem",color:G.textSoft}}>New to Journey?</div>
            <button onClick={()=>setSetupStep(1)} style={{...btnGold}}>✦ Create My Profile</button>
          </>
        ):setupStep===1?(
          <>
            <div style={{...card,background:`linear-gradient(135deg,${G.green},${G.greenMid})`,border:"none"}}>
              <div style={{fontSize:"0.62rem",color:"rgba(255,255,255,.75)",letterSpacing:"2px",textTransform:"uppercase",marginBottom:4}}>Step 1 of 2</div>
              <div style={{fontSize:"0.88rem",fontWeight:700,color:G.white,marginBottom:4}}>What shall we call you?</div>
              <div style={{fontSize:"0.72rem",color:"rgba(255,255,255,.85)"}}>This is your private space. Just your first name is fine.</div>
            </div>
            <div style={card}>
              <div style={lbl}>Your First Name</div>
              <input value={setupName} onChange={e=>setSetupName(e.target.value)} placeholder="e.g. Maria" style={iStyle} autoFocus/>
            </div>
            <button onClick={()=>setupName.trim()&&setSetupStep(2)} disabled={!setupName.trim()} style={{...btnGreen,opacity:setupName.trim()?1:0.5}}>Continue →</button>
            <button onClick={()=>setSetupStep(0)} style={{background:"transparent",border:"none",color:G.textSoft,fontSize:"0.74rem",cursor:"pointer",fontFamily:"inherit",textAlign:"center"}}>← Back</button>
          </>
        ):(
          <>
            <div style={{...card,background:`linear-gradient(135deg,${G.green},${G.greenMid})`,border:"none"}}>
              <div style={{fontSize:"0.62rem",color:"rgba(255,255,255,.75)",letterSpacing:"2px",textTransform:"uppercase",marginBottom:4}}>Step 2 of 2</div>
              <div style={{fontSize:"0.88rem",fontWeight:700,color:G.white,marginBottom:4}}>Create your passcode</div>
              <div style={{fontSize:"0.72rem",color:"rgba(255,255,255,.85)"}}>This keeps your journal private. Remember it — it's yours alone.</div>
            </div>
            <div style={card}>
              <div style={lbl}>Create a Passcode (min 4 characters)</div>
              <input type="password" value={setupCode} onChange={e=>setSetupCode(e.target.value)} placeholder="Create your private passcode..." style={iStyle} autoFocus/>
            </div>
            <button onClick={()=>{
              if(setupCode.length<4) return;
              const p={name:setupName.trim(),code:setupCode,joinDate:todayStr()};
              setProfile(p);
              localStorage.setItem("journey-profile",JSON.stringify(p));
              setScreen("disclaimer");
            }} disabled={setupCode.length<4} style={{...btnGreen,opacity:setupCode.length>=4?1:0.5}}>
              ✦ Begin My Journey
            </button>
            <button onClick={()=>setSetupStep(1)} style={{background:"transparent",border:"none",color:G.textSoft,fontSize:"0.74rem",cursor:"pointer",fontFamily:"inherit",textAlign:"center"}}>← Back</button>
          </>
        )}
      </div>
    </div>
  );

  // MAIN APP
  const streak=getStreak();
  const todayEntry=getTodayEntry();
  const todayQuestion=getQuestionForToday(
    activeCategory==="healing"?HEALING_QUESTIONS:
    activeCategory==="forgiveness"?FORGIVENESS_QUESTIONS:
    activeCategory==="barriers"?BARRIERS_QUESTIONS:
    GRATITUDE_QUESTIONS
  );
  const todayScripture=SCRIPTURES[new Date().getDay()%SCRIPTURES.length];

  return(
    <div style={{minHeight:"100vh",background:G.creamDark,fontFamily:"'Palatino Linotype',Palatino,serif",display:"flex",flexDirection:"column",maxWidth:480,margin:"0 auto"}}>

      {/* Toast */}
      {toast&&(
        <div style={{position:"fixed",bottom:24,left:"50%",transform:"translateX(-50%)",background:"#1e293b",color:"#fff",padding:"10px 20px",borderRadius:20,fontSize:"0.78rem",fontWeight:700,zIndex:999,boxShadow:"0 4px 20px rgba(0,0,0,.3)",whiteSpace:"nowrap"}}>
          {toast}
        </div>
      )}

      {/* Header */}
      <div style={{background:`linear-gradient(135deg,${G.green},${G.greenMid})`,padding:"14px 16px",position:"sticky",top:0,zIndex:10,boxShadow:"0 3px 16px rgba(45,106,79,.25)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div>
            <div style={{fontSize:"0.92rem",fontWeight:900,color:G.white}}>🕊️ Journey</div>
            <div style={{fontSize:"0.62rem",color:"rgba(255,255,255,.8)"}}>Hi, {profile?.name}! {streak>0?`🔥 ${streak} day streak`:""}</div>
          </div>
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:"0.68rem",color:"rgba(255,255,255,.8)"}}>{new Date().toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}</div>
            <button onClick={()=>{localStorage.removeItem("journey-profile");setScreen("login");setProfile(null);}} style={{background:"rgba(255,255,255,.2)",border:"none",color:G.white,fontSize:"0.62rem",cursor:"pointer",padding:"3px 8px",borderRadius:6,fontFamily:"inherit",marginTop:2}}>Sign out</button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{display:"flex",borderBottom:`1px solid ${G.border}`,background:G.white}}>
        {[["reflect","🙏","Reflect"],["goals","🎯","Goals"],["log","📖","My Log"],["community","👥","Community"]].map(([id,icon,label])=>(
          <button key={id} onClick={()=>setTab(id)} style={{flex:1,padding:"8px 4px",border:"none",background:"transparent",color:tab===id?G.green:G.textSoft,borderBottom:tab===id?`2px solid ${G.green}`:"2px solid transparent",fontSize:"0.55rem",fontWeight:tab===id?700:400,cursor:"pointer",fontFamily:"inherit",display:"flex",flexDirection:"column",alignItems:"center",gap:1}}>
            <span style={{fontSize:"0.9rem"}}>{icon}</span>
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* ── REFLECT TAB ── */}
      {tab==="reflect"&&(
        <div style={{flex:1,overflowY:"auto",padding:14,display:"flex",flexDirection:"column",gap:12}}>

          {/* Today's Scripture */}
          <div style={{...card,background:`linear-gradient(135deg,${G.green},${G.greenMid})`,border:"none"}}>
            <div style={{fontSize:"0.58rem",color:"rgba(255,255,255,.75)",letterSpacing:"2px",textTransform:"uppercase",marginBottom:6}}>Today's Scripture</div>
            <div style={{fontSize:"0.84rem",color:G.white,fontStyle:"italic",lineHeight:1.7,marginBottom:6}}>"{todayScripture.verse}"</div>
            <div style={{fontSize:"0.68rem",color:"rgba(255,255,255,.8)",fontWeight:700}}>— {todayScripture.ref}</div>
          </div>

          {/* Category Picker */}
          <div style={card}>
            <div style={lbl}>Choose your reflection focus</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
              {[
                {id:"healing",icon:"🕊️",label:"Healing",color:G.blue},
                {id:"forgiveness",icon:"💛",label:"Forgiveness",color:G.gold},
                {id:"barriers",icon:"🔥",label:"Barriers",color:G.goldDeep},
                {id:"gratitude",icon:"🙏",label:"Gratitude",color:G.green},
              ].map(c=>(
                <button key={c.id} onClick={()=>setActiveCategory(c.id)} style={{padding:"12px 8px",borderRadius:12,border:`2px solid ${activeCategory===c.id?c.color:G.border}`,background:activeCategory===c.id?c.color+"11":G.cream,cursor:"pointer",fontFamily:"inherit",display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
                  <span style={{fontSize:"1.4rem"}}>{c.icon}</span>
                  <span style={{fontSize:"0.74rem",fontWeight:activeCategory===c.id?700:400,color:activeCategory===c.id?c.color:G.text}}>{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Today's Question */}
          <div style={{...card,border:`2px solid ${G.greenLight}`,background:"linear-gradient(135deg,#f0faf4,#fff9f0)"}}>
            <div style={{fontSize:"0.62rem",color:G.green,fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>
              {activeCategory==="healing"?"🕊️ Healing":activeCategory==="forgiveness"?"💛 Forgiveness":activeCategory==="barriers"?"🔥 Barriers to Success":"🙏 Gratitude"} — Today's Reflection
            </div>
            <div style={{fontSize:"0.9rem",color:G.text,lineHeight:1.75,fontStyle:"italic",fontWeight:600}}>
              "{todayQuestion}"
            </div>
          </div>

          {/* Mood Picker */}
          <div style={card}>
            <div style={lbl}>How are you feeling right now?</div>
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              {[{e:"😔",l:"Heavy"},{e:"😤",l:"Frustrated"},{e:"😰",l:"Anxious"},{e:"😐",l:"Neutral"},{e:"🙂",l:"Hopeful"},{e:"😊",l:"Peaceful"},{e:"🌟",l:"Grateful"}].map(m=>(
                <button key={m.l} onClick={()=>setMood(m.l)} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:2,padding:"8px 10px",borderRadius:10,border:`2px solid ${mood===m.l?G.green:G.border}`,background:mood===m.l?"#d8f3dc":G.cream,cursor:"pointer",fontFamily:"inherit"}}>
                  <span style={{fontSize:"1.2rem"}}>{m.e}</span>
                  <span style={{fontSize:"0.56rem",color:mood===m.l?G.green:G.textSoft,fontWeight:mood===m.l?700:400}}>{m.l}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Journal Entry */}
          {!todaySaved&&!todayEntry?(
            <div style={card}>
              <div style={lbl}>Your Reflection</div>
              <div style={{fontSize:"0.7rem",color:G.textSoft,marginBottom:8,fontStyle:"italic"}}>This is completely private. Only you can see this. Write freely. 🔒</div>
              <textarea value={journalText} onChange={e=>setJournalText(e.target.value)} placeholder="Take your time. There are no right or wrong answers here. Just you, God, and your honest heart..." rows={6} style={{...iStyle,resize:"none",marginBottom:10,lineHeight:1.7}}/>
              <button onClick={saveEntry} disabled={saving||!journalText.trim()} style={{...btnGreen,opacity:journalText.trim()?1:0.5}}>
                {saving?"Saving...":"✝️ Save My Reflection"}
              </button>
            </div>
          ):(
            <div style={{...card,background:"#f0faf4",border:`2px solid ${G.greenMid}`}}>
              <div style={{fontSize:"0.82rem",fontWeight:700,color:G.green,marginBottom:4}}>✓ Reflection saved for today</div>
              <div style={{fontSize:"0.72rem",color:G.textSoft}}>Come back tomorrow for your next reflection. 🙏</div>
              {!showAiResponse&&<button onClick={()=>setShowAiResponse(true)} style={{...btnGreen,padding:"9px",fontSize:"0.76rem",marginTop:10}}>✨ Get Today's Guidance</button>}
            </div>
          )}

          {/* AI Response */}
          {showAiResponse&&(
            <div style={{...card,border:`1.5px solid ${G.gold}44`,background:"#fff9f0"}}>
              <div style={{fontSize:"0.72rem",fontWeight:700,color:G.goldDeep,marginBottom:8}}>✨ Faith-Based Guidance</div>
              {loadingAi?(
                <div style={{textAlign:"center",padding:"20px 0",fontSize:"0.76rem",color:G.goldDeep}}>✨ Seeking wisdom for you...</div>
              ):(
                <div style={{fontSize:"0.78rem",color:G.text,lineHeight:1.8,whiteSpace:"pre-wrap"}}>{aiResponse}</div>
              )}
            </div>
          )}

          {/* Current Book */}
          {currentBook&&(
            <div style={{...card,border:`1.5px solid ${G.purple}44`,background:G.purpleLight}}>
              <div style={{fontSize:"0.72rem",fontWeight:700,color:G.purple,marginBottom:6}}>📚 Your Current Read</div>
              <div style={{fontSize:"0.82rem",fontWeight:700,color:G.text,marginBottom:2}}>"{currentBook.title}"</div>
              <div style={{fontSize:"0.7rem",color:G.textSoft,marginBottom:10}}>by {currentBook.author}</div>
              <div style={lbl}>How is the book going?</div>
              <textarea value={bookProgress} onChange={e=>setBookProgress(e.target.value)} placeholder="Share what's resonating with you, what's challenging you, or what you're learning..." rows={3} style={{...iStyle,resize:"none",marginBottom:8}}/>
              <div style={{display:"flex",gap:8}}>
                <button onClick={()=>{if(!bookProgress.trim()) return;showToast("Book update saved 🙏");setBookProgress("");}} disabled={!bookProgress.trim()} style={{...btnGreen,flex:1,padding:"9px",fontSize:"0.76rem",opacity:bookProgress.trim()?1:0.5}}>Save Update</button>
                <button onClick={()=>{setBookDone(true);const next=CHRISTIAN_BOOKS.find(b=>b.title!==currentBook.title&&b.theme.includes(activeCategory));if(next){const nb={...next,startDate:todayStr()};setCurrentBook(nb);localStorage.setItem("journey-book",JSON.stringify(nb));}showToast("Book completed! 🌟");}} style={{padding:"9px 14px",borderRadius:10,border:`1px solid ${G.purple}`,background:G.white,color:G.purple,fontSize:"0.74rem",fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>✓ Finished!</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── GOALS TAB ── */}
      {tab==="goals"&&(
        <div style={{flex:1,overflowY:"auto",padding:14,display:"flex",flexDirection:"column",gap:12}}>
          <div style={{...card,background:`linear-gradient(135deg,${G.goldDeep},${G.gold})`,border:"none"}}>
            <div style={{fontSize:"0.62rem",color:"rgba(255,255,255,.75)",letterSpacing:"2px",textTransform:"uppercase",marginBottom:6}}>🎯 Daily Intentions</div>
            <div style={{fontSize:"0.88rem",fontWeight:700,color:G.white,marginBottom:4}}>One step at a time</div>
            <div style={{fontSize:"0.72rem",color:"rgba(255,255,255,.85)",lineHeight:1.7}}>Set one small daily intention. Small steps create lasting change.</div>
          </div>

          {/* Add Goal */}
          <div style={card}>
            <div style={lbl}>Today's Intention</div>
            <div style={{fontSize:"0.7rem",color:G.textSoft,marginBottom:8,fontStyle:"italic"}}>e.g. "Today I will not turn to sugar when I feel anxious"</div>
            <textarea value={newGoal} onChange={e=>setNewGoal(e.target.value)} placeholder="What is one small step I can take today toward wholeness?" rows={3} style={{...iStyle,resize:"none",marginBottom:8}}/>
            <button onClick={addGoal} disabled={!newGoal.trim()} style={{...btnGold,opacity:newGoal.trim()?1:0.5}}>✦ Set My Intention</button>
          </div>

          {/* Active Goals */}
          {goals.filter(g=>!g.completed).length>0&&(
            <div style={card}>
              <div style={lbl}>Active Intentions</div>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {goals.filter(g=>!g.completed).map(g=>(
                  <div key={g.id} style={{padding:"10px 12px",background:G.creamDark,borderRadius:10,borderLeft:`3px solid ${G.gold}`}}>
                    <div style={{fontSize:"0.78rem",color:G.text,lineHeight:1.6,marginBottom:6}}>{g.text}</div>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <span style={{fontSize:"0.62rem",color:G.textSoft}}>{g.date}</span>
                      <button onClick={()=>completeGoal(g.id)} style={{padding:"4px 12px",borderRadius:20,border:"none",background:G.green,color:G.white,fontSize:"0.68rem",fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>✓ Done!</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Completed Goals */}
          {goals.filter(g=>g.completed).length>0&&(
            <div style={card}>
              <div style={lbl}>✅ Completed Intentions ({goals.filter(g=>g.completed).length})</div>
              <div style={{display:"flex",flexDirection:"column",gap:6}}>
                {goals.filter(g=>g.completed).slice(-5).reverse().map(g=>(
                  <div key={g.id} style={{padding:"8px 12px",background:"#f0faf4",borderRadius:10,borderLeft:`3px solid ${G.greenMid}`,opacity:0.8}}>
                    <div style={{fontSize:"0.74rem",color:G.text,lineHeight:1.5,textDecoration:"line-through"}}>{g.text}</div>
                    <div style={{fontSize:"0.6rem",color:G.greenMid,fontWeight:600,marginTop:2}}>✓ Completed {g.completedDate}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── MY LOG TAB ── */}
      {tab==="log"&&(
        <div style={{flex:1,overflowY:"auto",padding:14,display:"flex",flexDirection:"column",gap:12}}>
          <div style={{...card,background:`linear-gradient(135deg,${G.green},${G.greenMid})`,border:"none"}}>
            <div style={{fontSize:"0.62rem",color:"rgba(255,255,255,.75)",letterSpacing:"2px",textTransform:"uppercase",marginBottom:6}}>📖 My Journey Log</div>
            <div style={{fontSize:"0.88rem",fontWeight:700,color:G.white,marginBottom:4}}>Your story of growth</div>
            <div style={{fontSize:"0.72rem",color:"rgba(255,255,255,.85)"}}>{entries.length} reflections · {streak} day streak 🔥</div>
          </div>

          {entries.length===0?(
            <div style={{...card,textAlign:"center",padding:"28px 20px"}}>
              <div style={{fontSize:"2rem",marginBottom:8}}>🌱</div>
              <div style={{fontSize:"0.82rem",color:G.textSoft,lineHeight:1.7}}>Your journey log is empty. Complete your first reflection to begin your story.</div>
            </div>
          ):(
            [...entries].reverse().map((e,i)=>(
              <div key={i} style={{...card,borderLeft:`3px solid ${e.category==="healing"?G.blue:e.category==="forgiveness"?G.gold:e.category==="barriers"?G.goldDeep:G.green}`}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                  <div style={{fontSize:"0.72rem",fontWeight:700,color:e.category==="healing"?G.blue:e.category==="forgiveness"?G.gold:e.category==="barriers"?G.goldDeep:G.green}}>
                    {e.category==="healing"?"🕊️ Healing":e.category==="forgiveness"?"💛 Forgiveness":e.category==="barriers"?"🔥 Barriers":"🙏 Gratitude"}
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:6}}>
                    {e.mood&&<span style={{fontSize:"0.62rem",color:G.textSoft}}>{e.mood}</span>}
                    <span style={{fontSize:"0.62rem",color:G.textSoft}}>{fmtDate(e.date)}</span>
                  </div>
                </div>
                <div style={{fontSize:"0.72rem",color:G.textSoft,fontStyle:"italic",marginBottom:6}}>"{e.question}"</div>
                <div style={{fontSize:"0.76rem",color:G.text,lineHeight:1.65}}>{e.text}</div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ── COMMUNITY TAB ── */}
      {tab==="community"&&(
        <div style={{flex:1,overflowY:"auto",padding:14,display:"flex",flexDirection:"column",gap:12}}>
          <div style={{...card,background:`linear-gradient(135deg,${G.purple},#a78bfa)`,border:"none"}}>
            <div style={{fontSize:"0.62rem",color:"rgba(255,255,255,.75)",letterSpacing:"2px",textTransform:"uppercase",marginBottom:6}}>👥 Community Sessions</div>
            <div style={{fontSize:"0.88rem",fontWeight:700,color:G.white,marginBottom:4}}>Journey Together</div>
            <div style={{fontSize:"0.72rem",color:"rgba(255,255,255,.85)",lineHeight:1.7}}>Safe, optional group sessions with Coach MJ. Share only what you choose.</div>
          </div>

          {sessions.length===0?(
            <div style={{...card,textAlign:"center",padding:"28px 20px"}}>
              <div style={{fontSize:"2rem",marginBottom:8}}>📅</div>
              <div style={{fontSize:"0.82rem",color:G.textSoft,lineHeight:1.7}}>No community sessions scheduled yet. Check back soon — Coach MJ will announce upcoming group Journey sessions here.</div>
            </div>
          ):(
            sessions.map((s,i)=>(
              <div key={i} style={{...card,border:`1.5px solid ${G.purple}44`}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                  <div style={{fontSize:"0.82rem",fontWeight:700,color:G.purple}}>{s.title}</div>
                  <div style={{fontSize:"0.62rem",padding:"2px 8px",borderRadius:20,background:G.purpleLight,color:G.purple,fontWeight:700}}>{s.date}</div>
                </div>
                <div style={{fontSize:"0.72rem",color:G.textSoft,marginBottom:10}}>{s.description}</div>
                {s.meetLink&&(
                  <a href={s.meetLink} target="_blank" rel="noopener noreferrer" style={{display:"block",padding:"9px",borderRadius:10,background:G.purple,color:G.white,fontSize:"0.76rem",fontWeight:700,textAlign:"center",textDecoration:"none"}}>
                    Join Session →
                  </a>
                )}
                {s.playbackLink&&(
                  <a href={s.playbackLink} target="_blank" rel="noopener noreferrer" style={{display:"block",padding:"9px",borderRadius:10,background:G.purpleLight,color:G.purple,fontSize:"0.76rem",fontWeight:700,textAlign:"center",textDecoration:"none",marginTop:6}}>
                    ▶ Watch Playback
                  </a>
                )}
              </div>
            ))
          )}

          <div style={{...card,background:"linear-gradient(135deg,#f5f3ff,#fff9f0)",border:`1px solid ${G.purple}44`}}>
            <div style={{fontSize:"0.74rem",color:G.purple,fontStyle:"italic",textAlign:"center",lineHeight:1.7}}>
              "For where two or three gather in my name, there am I with them." — Matthew 18:20
            </div>
          </div>
        </div>
      )}
    </div>
  );
}