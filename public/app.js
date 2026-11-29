const $=s=>document.querySelector(s), modal=$("#modal"), content=$("#modalContent"), form=$("#modalForm");
let mode="login";
function field(label,name,type="text",placeholder=""){return `<label class="field">${label}<input name="${name}" type="${type}" placeholder="${placeholder}" required></label>`}
function open(kind){
 mode=kind; $("#message").textContent="";
 const views={
 login:`<h2>Bem-vindo de volta</h2><p class="hint">Entre na sua conta MATTRYS.</p>${field("E-mail","email","email")}${field("Senha","password","password")}`,
 register:`<h2>Crie sua conta</h2><p class="hint">Cadastre-se para compartilhar e descobrir grupos.</p>${field("Nome","name")}${field("E-mail","email","email")}${field("Senha (mínimo 10 caracteres)","password","password")}`,
 group:`<h2>Adicionar grupo</h2><p class="hint">Seu grupo ficará pendente até a aprovação da administração.</p>${field("Nome do grupo","name")}${field("Descrição","description")}${field("Categoria","category")}${field("Link de convite do WhatsApp","inviteUrl","url","https://chat.whatsapp.com/...")}${field("Tags separadas por vírgula","tags")}`
 };
 content.innerHTML=views[kind]; modal.showModal();
}
$("#openLogin").onclick=()=>open("login");$("#openRegister").onclick=()=>open("register");$("#openGroup").onclick=()=>open("group");$("#closeModal").onclick=()=>modal.close();
form.onsubmit=async e=>{
 e.preventDefault();const data=Object.fromEntries(new FormData(form).entries());let url,body=data;
 if(mode==="login")url="/api/auth/login";
 if(mode==="register")url="/api/auth/register";
 if(mode==="group"){url="/api/groups";body.tags=(data.tags||"").split(",").map(x=>x.trim()).filter(Boolean)}
 try{const r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const out=await r.json();if(!r.ok)throw Error(out.error||"Não foi possível concluir.");
 $("#message").style.color="#9de8bb";$("#message").textContent=out.message||"Concluído.";
 if(mode==="login"){setTimeout(()=>modal.close(),700)}else if(mode==="group"){form.reset()}
 }catch(err){$("#message").style.color="#ffc1c1";$("#message").textContent=err.message}
};
async function loadGroups(){const params=new URLSearchParams({search:$("#search").value,category:$("#category").value});try{const r=await fetch("/api/groups?"+params);const groups=await r.json();$("#groups").innerHTML=groups.length?groups.map(g=>`<article class="group"><div class="category">${escapeHtml(g.category||"Comunidade")}</div><h3>${escapeHtml(g.name)}</h3><p>${escapeHtml(g.description)}</p>${(g.tags||[]).map(t=>`<span class="tag">#${escapeHtml(t)}</span>`).join("")}<br><a class="join" href="${safeUrl(g.inviteUrl)}" target="_blank" rel="noopener noreferrer">Entrar no grupo ↗</a></article>`).join(""):'<div class="empty">Ainda não há grupos publicados. Seja o primeiro a cadastrar!</div>'}catch{$("#groups").innerHTML='<div class="empty">Não foi possível carregar os grupos.</div>'}}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function safeUrl(s){try{const u=new URL(s);return u.protocol==="https:"&&u.hostname==="chat.whatsapp.com"?u.href:"#"}catch{return "#"}}
$("#search").oninput=loadGroups;$("#category").onchange=loadGroups;loadGroups();