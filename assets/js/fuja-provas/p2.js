// GERADO por ferramentas/fuja-provas.mjs a partir de github.com/ChapaPrisma/fuja-das-p2 (o Raio-X de cada matéria): não edite aqui.
// Mude no site original (ou nas trocas do script) e rode o script de novo.

(function(){
const D = JSON.parse(document.getElementById('dados').textContent);
const T = D.taxonomia, PROVAS = D.provas;
const top = Object.fromEntries(T.topicos.map(t=>[t.slug,t]));
const pad = Object.fromEntries(T.padroes.map(p=>[p.id,p]));
const Q = [];
PROVAS.forEach(p=>p.questoes.forEach(q=>Q.push(Object.assign({prova:p.prova, ano:p.ano, pid:p.id, status:p.status}, q))));
const esc = s => String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num = (x,d=1) => x.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const pdf = (q,v) => `pdf/${q.pid}_${v}.pdf#page=${v==='enunciado'?q.pagina_enunciado:q.pagina_resolucao}`;
const tipos = ['P1','P2','P3','PSub'];
const porTipo = t => PROVAS.filter(p=>p.prova===t);
const anos = PROVAS.map(p=>p.ano).sort();

// topo
const n = PROVAS.length;
document.getElementById('titulo').textContent = T.materia;

document.getElementById('sub').innerHTML = `<b>${esc(T.codigo)}</b> · baseado em <b>${n} provas</b> (P2 de ${anos.join(', ')}) · atualizado em ${esc(D.atualizado)}`;
document.getElementById('docs').innerHTML = PROVAS.slice().sort((a,b)=>a.ano-b.ano).map(p=>
  `<a href="pdf/${p.id}_enunciado.pdf" target="_blank" rel="noopener">${p.prova} ${p.ano} · prova</a><a href="pdf/${p.id}_resolucao.pdf" target="_blank" rel="noopener">${p.prova} ${p.ano} · resolução</a>`).join('') + (D.extras||[]).map(x=>`<a href="${esc(x.href)}" target="_blank" rel="noopener">${esc(x.label)}</a>`).join('');
const av = [];
if (T.nota_organizacao) av.push(`<b>Organizado por conteúdo.</b> ${esc(T.nota_organizacao)}`);
if (PROVAS.some(p=>p.status!=='revisada')) av.push('<b>Achou um erro?</b> Escreva para <a href="mailto:chapa.poli.prisma@gmail.com?subject=' + encodeURIComponent('Fuja das P2: ' + T.materia) + '">chapa.poli.prisma@gmail.com</a>.');
if (n < 4) av.push(`<b>Poucas provas, tendência fraca.</b> São só ${n} P2 analisadas; os números abaixo mostram o que já caiu, não o que vai cair.`);
else av.push(`<b>Lembre:</b> os números abaixo mostram o que caiu nas ${n} P2 analisadas, não o que vai cair.`);
if (T.status && T.status.startsWith('proposta')) av.push('<b>Taxonomia em proposta.</b> A lista de tópicos e padrões ainda aguarda o OK do coordenador da matéria.');
document.getElementById('avisos').innerHTML = av.map(a=>`<div class="aviso">${a}</div>`).join('');

// mapa de calor: colunas = tipos de prova que têm dados + uma coluna por prova
const tiposComDados = tipos.filter(t=>porTipo(t).length);
const colunas = [];
tiposComDados.forEach(t=>{ colunas.push({k:t, label: T.organizacao==='conteudo' ? 'Total' : `${t} · total`, provas:porTipo(t)}); porTipo(t).sort((a,b)=>a.ano-b.ano).forEach(p=>colunas.push({k:p.id,label:`${p.prova} ${p.ano}`,provas:[p]})); });
let html = '<thead><tr><th>Tópico</th>' + colunas.map(c=>`<th class="col">${esc(c.label)}</th>`).join('') + '</tr></thead><tbody>';
const grupos = [...new Set(T.topicos.map(t=>t.grupo))];
const contagem = slug => colunas.map(c=>{ const qs=Q.filter(q=>c.provas.some(p=>p.id===q.pid) && q.topicos.includes(slug)); const np=new Set(qs.map(q=>q.pid)).size; return {np, tot:c.provas.length, qs}; });
const ordem = T.topicos.slice().sort((a,b)=> grupos.indexOf(a.grupo)-grupos.indexOf(b.grupo));
ordem.forEach(t=>{
  const cs = contagem(t.slug);
  html += `<tr><td class="t">${esc(t.nome)}<small>${esc(t.grupo)}</small></td>` + cs.map((c,i)=>{
    const fr = c.np/c.tot; const lvl = c.np===0?0: (fr<=0.34?1: fr<=0.67?2:3);
    const txt = colunas[i].provas.length>1 ? `${c.np} de ${c.tot}` : (c.np? '✓' : '–');
    const aria = `${t.nome}, ${colunas[i].label}: ${c.np} de ${c.tot} provas`;
    return `<td class="c"><button class="cell" type="button" data-n="${lvl}" data-t="${t.slug}" data-c="${i}" aria-label="${esc(aria)}" ${c.np?'':'tabindex="-1"'}>${txt}</button></td>`; }).join('') + '</tr>';
});
html += '</tbody>';
document.getElementById('heat').innerHTML = html;
document.getElementById('legend').innerHTML = '<span><i style="background:var(--h0)"></i>não apareceu</span><span><i style="background:var(--h1)"></i>em poucas</span><span><i style="background:var(--h2)"></i>em cerca de metade</span><span><i style="background:var(--h3)"></i>em quase todas</span>' + (T.organizacao!=='conteudo' && tipos.filter(t=>!porTipo(t).length).length?`<span>· ainda sem ${tipos.filter(t=>!porTipo(t).length).join(', ')} no acervo</span>`:'');
document.getElementById('heat').addEventListener('click', e=>{
  const b = e.target.closest('.cell'); if(!b || b.dataset.n==='0') return;
  document.querySelectorAll('.cell.sel').forEach(x=>x.classList.remove('sel')); b.classList.add('sel');
  const t = top[b.dataset.t], c = colunas[+b.dataset.c], cs = contagem(t.slug)[+b.dataset.c];
  document.getElementById('heatdetail').innerHTML = `<b>${esc(t.nome)}</b> · ${esc(c.label)}: apareceu em ${cs.np} de ${cs.tot} ${cs.tot>1?'provas analisadas':'prova'}.<ul>` +
    cs.qs.map(q=>`<li><a class="qlink" href="${pdf(q,'enunciado')}" target="_blank" rel="noopener">${q.id}</a> ${esc(q.resumo)}</li>`).join('') + '</ul>';
});

// quanto vale
const vale = T.topicos.map(t=>{ const tot = PROVAS.reduce((s,p)=>s+p.questoes.filter(q=>q.topicos.includes(t.slug)).reduce((a,q)=>a+q.pontos,0),0); return {t, v: tot/PROVAS.length}; }).sort((a,b)=>b.v-a.v);
document.getElementById('bars').innerHTML = vale.map(x=>`<div class="bar"><span>${esc(x.t.nome)}</span><div class="track"><div class="fill" style="width:${x.v*10}%"></div></div><span class="v">${num(x.v)}</span></div>`).join('');

// padrões
const qsDoPadrao = id => Q.filter(q=>q.padrao===id || (q.padroes_secundarios||[]).includes(id));
document.getElementById('pad').innerHTML = '<thead><tr><th>Padrão</th><th>Como reconhecer</th><th>Como atacar</th><th>Onde caiu</th></tr></thead><tbody>' +
  T.padroes.map(p=>`<tr><td><b>${esc(p.nome)}</b><span class="pid">${p.id}</span></td><td>${esc(p.reconhecer)}</td><td>${esc(p.metodo)}</td><td>${qsDoPadrao(p.id).map(q=>`<a class="qlink" href="${pdf(q,'resolucao')}" target="_blank" rel="noopener">${q.ano} Q${q.n}</a>`).join('')||'<span class="empty">–</span>'}</td></tr>`).join('') + '</tbody>';

// armadilhas por tópico
const porTop = {};
Q.forEach(q=>(q.armadilhas_tag||[]).forEach((slug,i)=>{ (porTop[slug] ||= []).push({txt:q.armadilhas[i], q}); }));
document.getElementById('traps').innerHTML = Object.entries(porTop).sort((a,b)=>b[1].length-a[1].length).map(([slug,arr])=>
  `<div class="trap"><h3>${esc(top[slug].nome)} <span class="meta">· ${arr.length}</span></h3><ul>${arr.map(a=>`<li>${esc(a.txt)} <span>${a.q.ano} Q${a.q.n}</span></li>`).join('')}</ul></div>`).join('');

// banco
const opt = (sel, arr, all) => { sel.innerHTML = `<option value="">${all}</option>` + arr.map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join(''); };
const fTop=document.getElementById('fTop'), fPad=document.getElementById('fPad'), fProva=document.getElementById('fProva'), fAno=document.getElementById('fAno'), fDif=document.getElementById('fDif');
opt(fTop, T.topicos.map(t=>[t.slug,t.nome]), 'Todos');
opt(fPad, T.padroes.map(p=>[p.id,p.nome]), 'Todos');
opt(fProva, [...new Set(PROVAS.map(p=>p.prova))].map(x=>[x,x]), 'Todas');
opt(fAno, [...new Set(anos)].map(a=>[a,a]), 'Todos');
opt(fDif, [[1,'1 · aplicação direta'],[2,'2 · montar a estratégia'],[3,'3 · exige uma sacada']], 'Todas');
const dif = d => '●'.repeat(d)+'○'.repeat(3-d);
const card = (q, opts={}) => `<article class="qcard">
  <div class="qtop"><span class="qid">${q.id}</span><span class="meta">${T.organizacao==='conteudo'?'':num(q.pontos)+' pontos · '}<span class="dots" title="dificuldade ${q.dificuldade} de 3">${dif(q.dificuldade)}</span></span></div>
  <div>${esc(q.resumo)}</div>
  <div class="tags">${q.topicos.map(s=>`<span class="tag">${esc(top[s].nome)}</span>`).join('')}<span class="tag p">${q.padrao}</span></div>
  <div class="links"><a href="${pdf(q,'enunciado')}" target="_blank" rel="noopener">Enunciado</a>${opts.semResolucao?'':`<a class="r" href="${pdf(q,'resolucao')}" target="_blank" rel="noopener">Resolução</a>`}</div>
  ${opts.gabarito?`<div class="key"><span class="lbl">Gabarito rápido</span><ol>${q.respostas.map(r=>`<li>${esc(r)}</li>`).join('')}</ol></div>`:''}
</article>`;
function render(){
  const r = Q.filter(q=>(!fTop.value||q.topicos.includes(fTop.value)) && (!fPad.value||q.padrao===fPad.value||(q.padroes_secundarios||[]).includes(fPad.value)) && (!fProva.value||q.prova===fProva.value) && (!fAno.value||String(q.ano)===fAno.value) && (!fDif.value||String(q.dificuldade)===fDif.value));
  document.getElementById('cards').innerHTML = r.length ? r.map(q=>card(q)).join('') : '<p class="empty">Nenhuma questão com esses filtros. Tire um dos filtros para ver mais.</p>';
}
[fTop,fPad,fProva,fAno,fDif].forEach(s=>s.addEventListener('change',render)); render();

// simulado
let sim=[], restante=0, timer=null, rodando=false, encerrado=false;
const clock=document.getElementById('clock'), bStart=document.getElementById('bStart'), bEnd=document.getElementById('bEnd'), dur=document.getElementById('dur');
const fmt = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
const SIM = D.simulado || {texto:'O sorteio respeita a estrutura das P2 analisadas, uma questão por posição, cada uma de um ano. O gabarito rápido e os links das resoluções só aparecem quando você encerra.', duracao:110, slots:[1,2,3].map(n=>({ids:Q.filter(q=>q.n===n).map(q=>q.id)}))};
document.getElementById('simlead').textContent = SIM.texto;
if (SIM.titulo) document.querySelector('#simulado h2').textContent = SIM.titulo;
dur.value = String(SIM.duracao||110);
if (SIM.blocos){
  const bx=document.createElement('div'); bx.className='blocos'; bx.innerHTML = '<span class="lbl">Blocos que caem na sua prova</span>' + SIM.blocos.map((b,i)=>`<label class="chk" for="blk${i}"><input type="checkbox" id="blk${i}" data-i="${i}" checked> ${esc(b.nome)} <span class="meta">(${b.ids.length} questões)</span></label>`).join('');
  document.querySelector('.sim').insertBefore(bx, document.querySelector('.simbar'));
  bx.addEventListener('change', ()=>sortear());
}
function sortear(){
  if (SIM.blocos){
    const sel=[...document.querySelectorAll('.blocos input:checked')].map(i=>SIM.blocos[+i.dataset.i]);
    const pool=sel.flatMap(b=>b.ids.map(id=>Q.find(q=>q.id===id)));
    const k=Math.min(SIM.n||10,pool.length); const pick=pool.slice().sort(()=>Math.random()-0.5).slice(0,k);
    sim=pick.sort((a,b)=>pool.indexOf(a)-pool.indexOf(b));
    encerrado=false; parar(); restante=+dur.value*60; clock.textContent=fmt(restante); bStart.textContent='Começar'; bStart.disabled=!sim.length; desenhaSim(); return;
  }
  const slots=SIM.slots.map(s=>Q.filter(q=>s.ids.includes(q.id)));
  for(let tent=0;tent<200;tent++){
    const pick=slots.map(s=>s[Math.floor(Math.random()*s.length)]);
    if(new Set(pick.map(q=>q.pid)).size===pick.length){ sim=pick; break; }
  }
  encerrado=false; parar(); restante=+dur.value*60; clock.textContent=fmt(restante); bStart.textContent='Começar'; bStart.disabled=false; desenhaSim();
}
function desenhaSim(){
  document.getElementById('simqs').innerHTML = `<p class="empty" style="margin:0">${sim.length} questões${SIM.blocos?'':' · '+num(sim.reduce((a,q)=>a+q.pontos,0))+' pontos'}</p>` + sim.map((q,i)=>`<div class="simq"><div class="num">${i+1}</div>${card(q,{semResolucao:!encerrado, gabarito:encerrado})}</div>`).join('');
}
function parar(){ clearInterval(timer); timer=null; rodando=false; }
bStart.addEventListener('click',()=>{
  if(encerrado) return;
  if(rodando){ parar(); bStart.textContent='Continuar'; return; }
  rodando=true; bStart.textContent='Pausar';
  timer=setInterval(()=>{ restante=Math.max(0,restante-1); clock.textContent=fmt(restante); if(!restante){ encerrar(); } },1000);
});
function encerrar(){ parar(); encerrado=true; bStart.disabled=true; bStart.textContent='Encerrado'; desenhaSim(); }
bEnd.addEventListener('click',encerrar);
document.getElementById('bNew').addEventListener('click',sortear);
dur.addEventListener('change',()=>{ if(!rodando && !encerrado){ restante=+dur.value*60; clock.textContent=fmt(restante);} });
sortear();

// estude aqui
const mats = {}; T.topicos.forEach(t=>{ (mats[t.grupo] ||= []).push(t); });
const comMat = T.topicos.filter(t=>t.material||t.ref);
document.getElementById('studylead').textContent = comMat.length ? 'Materiais da disciplina que cobrem cada tópico. Os links diretos entram quando o guia de teoria estiver no ar.' : 'Ainda não há material de teoria vinculado a esta matéria. Enquanto isso, cada tópico abaixo leva às questões em que ele caiu.';
document.getElementById('study').innerHTML = T.topicos.map(t=>{
  const qs = Q.filter(q=>q.topicos.includes(t.slug));
  const extra = (t.material||t.ref) ? `<p>${esc(t.material||'')}</p>` : `<p>${qs.map(q=>`<a class="qlink" href="${pdf(q,'resolucao')}" target="_blank" rel="noopener">${q.ano} Q${q.n}</a>`).join('')||'Ainda não caiu nas provas analisadas.'}</p>`;
  return `<div><b>${esc(t.nome)}</b>${t.ref?` · <a href="${esc(t.ref)}" target="_blank" rel="noopener">abrir</a>`:''}${extra}</div>`; }).join('');

document.getElementById('fpCreditos').innerHTML = `Transcrição e resolução: ${esc([...new Set(PROVAS.flatMap(p=>p.transcricao.concat(p.resolucao)))].join(', '))}. Revisão: ${PROVAS.some(p=>p.revisao.length)?esc([...new Set(PROVAS.flatMap(p=>p.revisao))].join(', ')):'pendente'}.<br>Material feito por alunos. Não é gabarito oficial.`;

// abre a seção pedida no link (#cai, #banco…)
if(location.hash){ const el=document.getElementById(location.hash.slice(1)); if(el) el.scrollIntoView(); }
})();
