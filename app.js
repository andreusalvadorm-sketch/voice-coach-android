const $ = id => document.getElementById(id);
let selectedBlob = null, recorder = null, chunks = [], startedAt = 0, tick = null;
const supportedMime = ["audio/webm;codecs=opus","audio/webm","audio/mp4"].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));

function setMode(mode){
  $("recordPane").hidden = mode !== "record";
  $("filePane").hidden = mode !== "file";
  $("tabRecord").classList.toggle("active",mode==="record");
  $("tabFile").classList.toggle("active",mode==="file");
}
$("tabRecord").onclick=()=>setMode("record");
$("tabFile").onclick=()=>setMode("file");

$("recordBtn").onclick=async()=>{
  if(recorder && recorder.state==="recording"){recorder.stop();return;}
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    chunks=[];
    recorder=new MediaRecorder(stream,supportedMime?{mimeType:supportedMime}:{});
    recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
    recorder.onstop=()=>{
      selectedBlob=new Blob(chunks,{type:recorder.mimeType||"audio/webm"});
      const url=URL.createObjectURL(selectedBlob);
      $("preview").src=url;$("preview").hidden=false;
      $("recordBtn").textContent="Tornar a gravar";
      $("recordStatus").textContent="Enregistrament preparat.";
      $("micOrb").classList.remove("recording");
      $("analyzeBtn").disabled=false;
      stream.getTracks().forEach(t=>t.stop());
      clearInterval(tick);
    };
    recorder.start();startedAt=Date.now();
    $("recordBtn").textContent="Aturar enregistrament";
    $("recordStatus").textContent="Estàs gravant…";
    $("micOrb").classList.add("recording");
    $("preview").hidden=true;$("analyzeBtn").disabled=true;
    tick=setInterval(()=>{const s=Math.floor((Date.now()-startedAt)/1000);$("timer").textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")},300);
  }catch(e){$("status").textContent="No s'ha pogut accedir al micròfon. Revisa els permisos del navegador.";}
};

$("fileInput").onchange=e=>{
  const f=e.target.files[0];if(!f)return;
  selectedBlob=f;$("fileName").textContent=f.name+" · "+(f.size/1024/1024).toFixed(1)+" MB";
  $("analyzeBtn").disabled=false;$("preview").hidden=true;
};

$("analyzeBtn").onclick=async()=>{
  if(!selectedBlob)return;
  $("analyzeBtn").disabled=true;$("status").textContent="Analitzant l'àudio original… Pot trigar una mica.";
  $("resultSection").hidden=true;
  const form=new FormData();
  const ext=(selectedBlob.name||"recording.webm").split(".").pop();
  form.append("audio",selectedBlob,selectedBlob.name||("enregistrament."+ext));
  try{
    const r=await fetch("/api/analyze",{method:"POST",body:form});
    const data=await r.json();
    if(!r.ok)throw new Error(data.error||"Error inesperat");
    $("resultText").textContent=data.analysis;
    $("resultSection").hidden=false;$("status").textContent="Anàlisi completada.";
    $("resultSection").scrollIntoView({behavior:"smooth"});
  }catch(e){$("status").textContent="No s'ha pogut completar l'anàlisi: "+e.message;}
  finally{$("analyzeBtn").disabled=false;}
};
$("copyBtn").onclick=async()=>{await navigator.clipboard.writeText($("resultText").textContent);$("copyBtn").textContent="Copiat";setTimeout(()=>$("copyBtn").textContent="Copiar",1600)};
if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").catch(()=>{});
