// GERADO por ferramentas/fuja-provas.mjs a partir de github.com/ChapaPrisma/fuja-das-p3 (o script de cada matéria): não edite aqui.
// Mude no site original (ou nas trocas do script) e rode o script de novo.

(function(){
const D = JSON.parse(document.getElementById('dados').textContent);
const T = D.taxonomia, TODAS = D.provas.slice().sort((a,b)=>a.ano-b.ano), G = D.guia || {}, H = D.historico || [];
// material complementar (origem incerta) fica no banco e nos PDFs, mas fora das contas
const PROVAS = TODAS.filter(p=>!p.complementar), COMP = TODAS.filter(p=>p.complementar);
const TIPO = {completa:'Prova completa', parcial:'Prova parcial', reconstrucao:'Reconstrução de alunos', coletanea:'Coletânea', complementar:'Material complementar'};
const tipoDe = p => p.complementar ? 'complementar' : (p.tipo || 'completa');
const top = Object.fromEntries(T.topicos.map(t=>[t.slug,t]));
const pad = Object.fromEntries(T.padroes.map(p=>[p.id,p]));
const Q = [];
TODAS.forEach(p=>p.questoes.forEach(q=>Q.push(Object.assign({prova:p.prova, ano:p.ano, rot:p.rotulo||String(p.ano), pid:p.id, status:p.status, tipo:tipoDe(p)}, q))));
const esc = s => String(s==null?'':s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num = (x,d=1) => x.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const pdf = (q,v) => `pdf/${q.pid}_${v}.pdf#page=${v==='enunciado'?q.pagina_enunciado:q.pagina_resolucao}`;
const qrot = q => `${q.rot} · Q${q.n}`;
const ga = (nome) => { try { window.goatcounter && window.goatcounter.count({path: 'p3-' + T.codigo + '-' + nome, event: true}); } catch(e){} };

// faixa de anos do histórico (as provas antigas usadas na tendência)
const comData = h => typeof h.ano==='number' && !/sem data/i.test(h.rotulo||'');
const anosH = H.filter(comData).map(h=>h.ano);
const faixaH = (anosH.length ? (Math.min(...anosH)===Math.max(...anosH) ? `${Math.min(...anosH)}` : `${Math.min(...anosH)}–${Math.max(...anosH)}`) : '') + (H.some(h=>!comData(h)) ? (anosH.length?' e sem data':'sem data') : '');
// topo
const n = PROVAS.length;
document.getElementById('titulo').textContent = T.materia;
document.getElementById('sub').innerHTML = `<b>${esc((D.codigos||[T.codigo]).join(' / '))}</b> · baseado em <b>${n} ${n>1?'provas':'prova'}</b> (P3 de ${PROVAS.map(p=>esc(p.rotulo||p.ano)).join(', ')})${H.length?` e em ${H.length} P3 de ${faixaH} para a tendência`:''}${COMP.length?` · material complementar, fora das contas: ${COMP.map(p=>esc((p.rotulo||p.ano).replace(' (complementar)',''))+(p.tipo_det?` (${esc(p.tipo_det)})`:'')).join(', ')}`:''} · atualizado em ${esc(D.atualizado)}`;
const guiaPdf = `pdf/${T.codigo}-P3-guia.pdf`;
document.getElementById('docs').innerHTML =
  `<a class="pdfguia" href="${guiaPdf}" target="_blank" rel="noopener" data-ga="guia-pdf">Guia da P3 em PDF <span class="ar ar-d">↓</span></a>` +
  `<span class="grp">Provas: treinar e resolução</span>` +
  `<p class="revnota">Encontrou algum problema numa prova ou resolução? Escreva para <a href="mailto:chapa.poli.prisma@gmail.com?subject=${encodeURIComponent('Fuja das P3: ' + T.materia)}">chapa.poli.prisma@gmail.com</a>.</p>` +
  TODAS.map(p=>{ const t=tipoDe(p); return `<div class="pvl"><span class="pva">${esc((p.rotulo||p.ano).replace(' (complementar)',''))}</span><span class="tipo t-${t}">${TIPO[t]}${p.tipo_det?`<i> · ${esc(p.tipo_det)}</i>`:''}</span><a href="pdf/${p.id}_enunciado.pdf" target="_blank" rel="noopener" data-ga="prova">prova</a><a href="pdf/${p.id}_resolucao.pdf" target="_blank" rel="noopener" data-ga="resolucao">resolução</a></div>`; }).join('') +
  ((D.blocos||[]).length ? `<span class="grp">Por assunto</span>` + D.blocos.map(b=>`<a href="pdf/${b.id}_enunciado.pdf" target="_blank" rel="noopener" data-ga="bloco">${esc(b.nome)} · prova</a><a href="pdf/${b.id}_resolucao.pdf" target="_blank" rel="noopener" data-ga="bloco-res">${esc(b.nome)} · resolução</a>`).join('') : '');
document.getElementById('docs').addEventListener('click', e=>{ const a=e.target.closest('a[data-ga]'); if(a) ga(a.dataset.ga); });
// abertura: como a P3 se organiza e em que provas o raio-X se baseia
const listaE = a => a.length<2 ? a.join('') : a.slice(0,-1).join(', ') + ' e ' + a[a.length-1];
const base = `Tudo nesta página sai ${n===1?'da P3':`das ${n} P3`} de ${listaE(PROVAS.map(p=>esc(p.rotulo||p.ano)))}` +
  (H.length ? `, comparada${n===1?'':'s'} com ${H.length} P3 de ${faixaH}` : '') +
  `. Mostra o que já caiu, não o que vai cair` + (n < 4 ? `: com ${n===1?'uma prova só':`só ${n} provas`}, uma diferença pequena pode ser acaso.` : '.');
document.getElementById('avisos').innerHTML = `<div class="abre"><span class="lbl">Em resumo</span>` +
  (T.nota_organizacao ? `<p class="abre-txt">${esc(T.nota_organizacao)}</p>` : '') + `<p class="abre-base">${base}</p></div>`;

// guia
document.getElementById('gEscopo').textContent = G.escopo || '';
document.getElementById('gProg').innerHTML = (G.programa||[]).map(x=>`<span>${esc(x)}</span>`).join('');
const semNum = s => String(s||'').replace(/^\s*(\d+|[ivx]+)\s*[.)º°:-]\s*/i,'');
document.getElementById('gRoteiro').innerHTML = (G.roteiro||[]).map(r=>`<li><div><b>${esc(semNum(r.etapa))}</b><p>${esc(r.texto)}</p></div></li>`).join('');
document.getElementById('gTend').innerHTML = (G.tendencias||[]).map(t=>`<div><b>${esc(t.titulo)}</b><p>${esc(t.texto)}</p></div>`).join('');
document.getElementById('gPegas').innerHTML = (G.pegadinhas||[]).map(t=>`<div><b>${esc(t.titulo)}</b>${esc(t.texto)}</div>`).join('');
document.getElementById('gDicas').innerHTML = (G.dicas_prova||[]).map(t=>`<li>${esc(t)}</li>`).join('');
document.getElementById('gForm').innerHTML = (G.formulario||[]).map(f=>`<div><small>${esc(f.nome)}</small><code>${esc(f.txt)}</code></div>`).join('');
const CK = 'fuja-p3-check-' + T.codigo;
let marcados = {}; try { marcados = JSON.parse(localStorage.getItem(CK) || '{}') || {}; } catch(e) { marcados = {}; }
const lista = G.checklist || [];
document.getElementById('gCheck').innerHTML = lista.map((c,i)=>`<label for="ck${i}"><input type="checkbox" id="ck${i}" data-i="${i}" ${marcados[i]?'checked':''}><span>${esc(c)}</span></label>`).join('');
const atualiza = () => { const k = lista.filter((_,i)=>marcados[i]).length; document.getElementById('gCont').textContent = `${k} de ${lista.length}`; document.getElementById('gFill').style.width = (lista.length? 100*k/lista.length : 0) + '%'; };
document.getElementById('gCheck').addEventListener('change', e=>{ const i=e.target.dataset.i; if(i==null) return; if(e.target.checked) marcados[i]=1; else delete marcados[i]; try{ localStorage.setItem(CK, JSON.stringify(marcados)); }catch(err){} atualiza(); });
document.getElementById('gZerar').addEventListener('click', ()=>{ marcados={}; try{ localStorage.removeItem(CK); }catch(err){} document.querySelectorAll('#gCheck input').forEach(x=>x.checked=false); atualiza(); });
atualiza();

// mapa de calor: coluna total + uma por prova
const colunas = [{k:'tot', label:'Total', provas:PROVAS}].concat(PROVAS.map(p=>({k:p.id, label:p.rotulo||String(p.ano), provas:[p]})));
const contagem = slug => colunas.map(c=>{ const qs=Q.filter(q=>c.provas.some(p=>p.id===q.pid) && q.topicos.includes(slug)); const np=new Set(qs.map(q=>q.pid)).size; return {np, tot:c.provas.length, qs}; });
const grupos = [...new Set(T.topicos.map(t=>t.grupo))];
const ordem = T.topicos.slice().sort((a,b)=> grupos.indexOf(a.grupo)-grupos.indexOf(b.grupo));
let html = '<thead><tr><th>Tópico</th>' + colunas.map(c=>`<th class="col">${esc(c.label)}</th>`).join('') + '</tr></thead><tbody>';
ordem.forEach(t=>{
  const cs = contagem(t.slug);
  html += `<tr><td class="t">${esc(t.nome)}<small>${esc(t.grupo)}</small></td>` + cs.map((c,i)=>{
    const fr = c.np/c.tot; const lvl = c.np===0?0: (fr<=0.34?1: fr<=0.67?2:3);
    const txt = colunas[i].provas.length>1 ? `${c.np} de ${c.tot}` : (c.np? '✓' : '–');
    const aria = `${t.nome}, ${colunas[i].label}: ${c.np} de ${c.tot} provas`;
    return `<td class="c"><button class="cell" type="button" data-n="${lvl}" data-t="${t.slug}" data-c="${i}" aria-label="${esc(aria)}" ${c.np?'':'tabindex="-1"'}>${txt}</button></td>`; }).join('') + '</tr>';
});
document.getElementById('heat').innerHTML = html + '</tbody>';
document.getElementById('legend').innerHTML = '<span><i style="background:var(--h0)"></i>não apareceu</span><span><i style="background:var(--h1)"></i>em poucas</span><span><i style="background:var(--h2)"></i>em cerca de metade</span><span><i style="background:var(--h3)"></i>em quase todas</span>';
document.getElementById('heat').addEventListener('click', e=>{
  const b = e.target.closest('.cell'); if(!b || b.dataset.n==='0') return;
  document.querySelectorAll('.cell.sel').forEach(x=>x.classList.remove('sel')); b.classList.add('sel');
  const t = top[b.dataset.t], c = colunas[+b.dataset.c], cs = contagem(t.slug)[+b.dataset.c];
  document.getElementById('heatdetail').innerHTML = `<b>${esc(t.nome)}</b> · ${esc(c.label)}: apareceu em ${cs.np} de ${cs.tot} ${cs.tot>1?'provas analisadas':'prova'}.<ul>` +
    cs.qs.map(q=>`<li><a class="qlink" href="${pdf(q,'enunciado')}" target="_blank" rel="noopener">${esc(qrot(q))}</a> ${esc(q.resumo)}</li>`).join('') + '</ul>';
});

// tendência: histórico x provas recentes
const recentes = PROVAS.filter(p=>p.ano>=2021);
if (H.length && recentes.length) {
  const fA = slug => H.filter(h=>h.questoes.some(q=>q.topicos.includes(slug))).length / H.length;
  const fR = slug => recentes.filter(p=>p.questoes.some(q=>q.topicos.includes(slug))).length / recentes.length;
  const linhas = T.topicos.map(t=>({t, a:fA(t.slug), r:fR(t.slug)})).filter(x=>x.a||x.r).sort((x,y)=>(y.r-y.a)-(x.r-x.a) || y.r-x.r);
  const pct = x => Math.round(x*100) + '%';
  document.getElementById('trLead').textContent = `Em quantas P3 cada tópico apareceu: ${H.length} provas de ${faixaH} contra ${recentes.length} de 2021 em diante. Com poucas provas, uma diferença pequena pode ser acaso.`;
  document.getElementById('trTab').innerHTML = '<thead><tr><th>Tópico</th><th>'+esc(faixaH)+'</th><th>2021 em diante</th><th>Tendência</th></tr></thead><tbody>' +
    linhas.map(x=>{ const d = x.r - x.a; const s = d>0.2?['up','↑ subiu']: d<-0.2?['down','↓ caiu menos']:['eq','≈ estável'];
      return `<tr><td>${esc(x.t.nome)}</td><td class="n"><span class="mini" style="width:${Math.max(2,x.a*80)}px"></span>${pct(x.a)}</td><td class="n"><span class="mini r" style="width:${Math.max(2,x.r*80)}px"></span>${pct(x.r)}</td><td><span class="seta ${s[0]}">${s[1]}</span></td></tr>`; }).join('') + '</tbody>';
} else {
  document.getElementById('tendencia').remove(); const a=document.querySelector('#toc a[href="#tendencia"]'); if(a) a.remove();
}

// quanto vale
const vale = T.topicos.map(t=>{ const tot = PROVAS.reduce((s,p)=>{ const tp=p.questoes.reduce((a,q)=>a+(q.pontos||0),0)||10; return s + p.questoes.filter(q=>q.topicos.includes(t.slug)).reduce((a,q)=>a+(q.pontos||0),0)*10/tp; },0); return {t, v: tot/PROVAS.length}; }).filter(x=>x.v>0).sort((a,b)=>b.v-a.v);
document.getElementById('bars').innerHTML = vale.map(x=>`<div class="bar"><span>${esc(x.t.nome)}</span><div class="track"><div class="fill" style="width:${Math.min(100,x.v*10)}%"></div></div><span class="v">${num(x.v)}</span></div>`).join('');

// padrões
const qsDoPadrao = id => Q.filter(q=>q.padrao===id || (q.padroes_secundarios||[]).includes(id));
document.getElementById('pad').innerHTML = '<thead><tr><th>Padrão</th><th>Como reconhecer</th><th>Como atacar</th><th>Onde caiu</th></tr></thead><tbody>' +
  T.padroes.map(p=>`<tr><td><b>${esc(p.nome)}</b><span class="pid">${esc(p.id)}</span></td><td>${esc(p.reconhecer)}</td><td>${esc(p.metodo)}</td><td>${qsDoPadrao(p.id).map(q=>`<a class="qlink" href="${pdf(q,'resolucao')}" target="_blank" rel="noopener">${esc(qrot(q))}</a>`).join('')||'<span class="empty">–</span>'}</td></tr>`).join('') + '</tbody>';

// armadilhas por tópico
const porTop = {};
Q.forEach(q=>(q.armadilhas_tag||[]).forEach((slug,i)=>{ (porTop[slug] ||= []).push({txt:q.armadilhas[i], q}); }));
document.getElementById('traps').innerHTML = Object.entries(porTop).filter(([s])=>top[s]).sort((a,b)=>b[1].length-a[1].length).map(([slug,arr])=>
  `<div class="trap"><h3>${esc(top[slug].nome)} <span class="meta">· ${arr.length}</span></h3><ul>${arr.map(a=>`<li>${esc(a.txt)} <span>${esc(qrot(a.q))}</span></li>`).join('')}</ul></div>`).join('');

// banco
const opt = (sel, arr, all) => { sel.innerHTML = `<option value="">${all}</option>` + arr.map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join(''); };
const fTop=document.getElementById('fTop'), fPad=document.getElementById('fPad'), fAno=document.getElementById('fAno'), fDif=document.getElementById('fDif');
opt(fTop, T.topicos.map(t=>[t.slug,t.nome]), 'Todos');
opt(fPad, T.padroes.map(p=>[p.id,p.nome]), 'Todos');
opt(fAno, TODAS.map(p=>[p.id,p.rotulo||p.ano]), 'Todas');
opt(fDif, [[1,'1 · aplicação direta'],[2,'2 · montar a estratégia'],[3,'3 · exige uma sacada']], 'Todas');
const dif = d => '●'.repeat(d)+'○'.repeat(3-d);
const card = (q, opts={}) => `<article class="qcard">
  <div class="qtop"><span class="qid">${esc(qrot(q))}</span><span class="meta">${q.pontos!=null?num(q.pontos)+' pontos · ':''}<span class="dots" title="dificuldade ${q.dificuldade} de 3">${dif(q.dificuldade)}</span></span></div>
  <div>${esc(q.resumo)}</div>
  ${(()=>{ const mostra = !['completa','parcial'].includes(q.tipo); return (q.anulada||mostra)?`<div class="tags">${q.anulada?'<span class="tag w">Anulada na prova original (mantida para treino)</span>':''}${mostra?`<span class="tag w">${TIPO[q.tipo]}</span>`:''}</div>`:''; })()}
  <div class="tags">${q.topicos.map(s=>`<span class="tag">${esc(top[s].nome)}</span>`).join('')}<span class="tag p">${esc(q.padrao)}</span></div>
  <div class="links"><a href="${pdf(q,'enunciado')}" target="_blank" rel="noopener">Enunciado</a>${opts.semResolucao?'':`<a class="r" href="${pdf(q,'resolucao')}" target="_blank" rel="noopener">Resolução</a>`}</div>
  ${opts.gabarito?`<div class="key"><span class="lbl">Gabarito rápido</span><ol>${q.respostas.map(r=>`<li>${esc(r)}</li>`).join('')}</ol></div>`:''}
</article>`;
function render(){
  const r = Q.filter(q=>(!fTop.value||q.topicos.includes(fTop.value)) && (!fPad.value||q.padrao===fPad.value||(q.padroes_secundarios||[]).includes(fPad.value)) && (!fAno.value||q.pid===fAno.value) && (!fDif.value||String(q.dificuldade)===fDif.value));
  document.getElementById('cards').innerHTML = r.length ? r.map(q=>card(q)).join('') : '<p class="empty">Nenhuma questão com esses filtros. Tire um dos filtros para ver mais.</p>';
}
[fTop,fPad,fAno,fDif].forEach(s=>s.addEventListener('change',render)); render();

// simulado (por blocos de conteúdo)
const SIM = D.simulado || {};
const BL = (D.blocos||[]).length ? D.blocos.map(b=>({nome:b.nome, ids:b.questoes})) : [{nome:'Todas as questões', ids:Q.map(q=>q.id)}];
const nSim = SIM.n || Math.max(1, Math.round(PROVAS.reduce((t,p)=>t+p.questoes.length,0) / Math.max(1,n)));   // tamanho de uma P3 típica (sem material complementar)
document.getElementById('simlead').textContent = SIM.texto || `Escolha os blocos que caem na sua turma. O sorteio pega ${nSim} questões desses blocos, de anos diferentes quando dá. O gabarito rápido e os links das resoluções só aparecem quando você encerra.`;
let sim=[], restante=0, timer=null, rodando=false, encerrado=false, fim=0, aoSortear=()=>{};
const bPdf=document.getElementById('bPdf'), bPdfRes=document.getElementById('bPdfRes'), grpRes=document.getElementById('grpRes');
const clock=document.getElementById('clock'), bStart=document.getElementById('bStart'), bEnd=document.getElementById('bEnd'), dur=document.getElementById('dur');
const fmt = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
const durs = PROVAS.map(p=>p.duracao_min).filter(Boolean);
const durPadrao = SIM.duracao || (durs.length ? durs.sort((a,b)=>a-b)[Math.floor(durs.length/2)] : 110);
if (![...dur.options].some(o=>+o.value===durPadrao)) { const o=document.createElement('option'); o.value=durPadrao; o.textContent=durPadrao+' min'; dur.appendChild(o); }
dur.value = String(durPadrao);
const comDur = PROVAS.filter(p=>p.duracao_min), rotP = p => String(p.rotulo||p.ano), eLista = a => a.length<2 ? a.join('') : a.slice(0,-1).join(', ') + ' e ' + a[a.length-1];
let fraseDur;
if (SIM.duracao) fraseDur = `Duração sugerida: ${durPadrao} min.`;
else if (!comDur.length) fraseDur = 'A duração não consta nas provas analisadas; usamos 110 min.';
else if (new Set(comDur.map(p=>p.duracao_min)).size===1) fraseDur = `Duração sugerida: ${durPadrao} min, ${comDur.length===1?'a da P3 de':'a das P3 de'} ${eLista(comDur.map(rotP))}.` + (comDur.length<PROVAS.length ? ' As outras provas não informam a duração.' : '');
else fraseDur = `Duração sugerida: ${durPadrao} min, a mediana das durações informadas (${comDur.map(p=>`${rotP(p)}: ${p.duracao_min} min`).join('; ')}).`;
document.getElementById('simdur').textContent = fraseDur + ' Ajuste ao tempo da sua turma.';
const bx=document.createElement('div'); bx.className='blocos'; bx.innerHTML = '<span class="lbl">Blocos que caem na sua prova</span>' + BL.map((b,i)=>`<label class="chk" for="blk${i}"><input type="checkbox" id="blk${i}" data-i="${i}" checked> ${esc(b.nome)} <span class="meta">(${b.ids.length} questões)</span></label>`).join('');
document.querySelector('.sim').insertBefore(bx, document.querySelector('.simbar'));
bx.addEventListener('change', ()=>sortear());
function sortear(){
  const sel=[...document.querySelectorAll('.blocos input:checked')].map(i=>BL[+i.dataset.i]);
  const pool=[...new Set(sel.flatMap(b=>b.ids))].map(id=>Q.find(q=>q.id===id)).filter(Boolean);
  const emb=pool.slice().sort(()=>Math.random()-0.5); const pick=[]; const usados=new Set();
  for (const q of emb) { if (pick.length>=nSim) break; if (!usados.has(q.pid) || usados.size>=n) { pick.push(q); usados.add(q.pid); } }
  for (const q of emb) { if (pick.length>=nSim) break; if (!pick.includes(q)) pick.push(q); }
  sim = pick.sort((a,b)=>pool.indexOf(a)-pool.indexOf(b));
  encerrado=false; grpRes.hidden=true; aoSortear(); parar(); restante=+dur.value*60; clock.textContent=fmt(restante); bStart.textContent='Começar'; bStart.disabled=!sim.length; desenhaSim();
}
function desenhaSim(){
  document.getElementById('simqs').innerHTML = `<p class="empty" style="margin:0">${sim.length} questões</p>` + sim.map((q,i)=>`<div class="simq"><div class="num">${i+1}</div>${card(q,{semResolucao:!encerrado, gabarito:encerrado})}</div>`).join('');
}
function parar(){ clearInterval(timer); timer=null; rodando=false; }
bStart.addEventListener('click',()=>{
  if(encerrado) return;
  if(rodando){ tique(); parar(); bStart.textContent='Continuar'; return; }
  rodando=true; bStart.textContent='Pausar'; ga('simulado');
  fim = Date.now() + restante*1000;   // conta pelo horário de término: não atrasa com a aba em segundo plano
  timer=setInterval(tique,250);
});
function tique(){ if(!rodando) return; restante=Math.max(0,Math.ceil((fim-Date.now())/1000)); clock.textContent=fmt(restante); if(!restante){ encerrar(); } }
document.addEventListener('visibilitychange', tique);
function encerrar(){ parar(); encerrado=true; bStart.disabled=true; bStart.textContent='Encerrado'; grpRes.hidden=false; desenhaSim(); }
bEnd.addEventListener('click',encerrar);
document.getElementById('bNew').addEventListener('click',sortear);
dur.addEventListener('change',()=>{ if(!rodando && !encerrado){ restante=+dur.value*60; clock.textContent=fmt(restante);} });
sortear();

// simulado em PDF: recorta do PDF de questões avulsas só as páginas das questões sorteadas (pdf-lib, no navegador)
const PDFLIB = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';
let libP = null;
const carregaLib = () => libP || (libP = new Promise((ok, er) => { const sc = document.createElement('script'); sc.src = PDFLIB;
  sc.onload = () => ok(window.PDFLib); sc.onerror = () => { libP = null; er(new Error('não carregou a biblioteca de PDF')); }; document.head.appendChild(sc); }));
const avBytes = {};
async function montaPDF(v){   // v: 'e' (enunciados) ou 'r' (resoluções)
  const { PDFDocument, StandardFonts, rgb } = await carregaLib();
  const url = `pdf/${T.codigo}-P3-avulsas_${v==='e'?'enunciado':'resolucao'}.pdf`;
  if (!avBytes[url]) { const r = await fetch(url); if (!r.ok) throw new Error('PDF ' + r.status); avBytes[url] = await r.arrayBuffer(); }
  const src = await PDFDocument.load(avBytes[url]);
  const out = await PDFDocument.create();
  out.setTitle(`Simulado P3 · ${T.materia}${v==='r'?' · resolução':''}`); out.setAuthor('Fuja das P3 · Grêmio Politécnico');
  const bold = await out.embedFont(StandardFonts.HelveticaBold), reg = await out.embedFont(StandardFonts.Helvetica);
  const W = 595.28, A = 841.89, laranja = rgb(.133, .18, .518), azul = rgb(.071, .09, .208), cinza = rgb(.29, .314, .439); /* cores do Grêmio: "laranja" é o azul da logo e "azul" é a tinta (tokens.css) */
  const ok = (f, t) => [...String(t)].map(c => { try { f.encodeText(c); return c; } catch (e) { return c==='→'?'->':'?'; } }).join('');
  const quebra = (f, t, tam, larg) => { const ps = ok(f, t).split(' '); const ls = []; let l = ''; ps.forEach(p => { const c = l ? l + ' ' + p : p; if (f.widthOfTextAtSize(c, tam) > larg && l) { ls.push(l); l = p; } else l = c; }); if (l) ls.push(l); return ls; };
  // capa
  const capa = out.addPage([W, A]); let y = A - 92;
  capa.drawRectangle({ x: 0, y: A - 10, width: W, height: 10, color: laranja });
  capa.drawText(ok(bold, 'FUJA DAS P3 · SIMULADO' + (v==='r' ? ' · RESOLUÇÃO' : '')), { x: 62, y, size: 9.5, font: bold, color: laranja }); y -= 36;
  quebra(bold, T.materia, 26, W - 124).forEach(l => { capa.drawText(l, { x: 62, y, size: 26, font: bold, color: azul }); y -= 30; });
  capa.drawText(ok(reg, `${(D.codigos||[T.codigo]).join(' / ')} · ${sim.length} questões · ${dur.value} min`), { x: 62, y, size: 12, font: reg, color: cinza }); y -= 40;
  capa.drawText(ok(bold, 'De onde vem cada questão'), { x: 62, y, size: 11, font: bold, color: azul }); y -= 20;
  const col = sim.length > 14 ? 2 : 1, porCol = Math.ceil(sim.length / col), y0 = y;
  sim.forEach((q, k) => { const cx = 62 + Math.floor(k / porCol) * 240, cy = y0 - (k % porCol) * 17;
    capa.drawText(String(k + 1), { x: cx, y: cy, size: 10.5, font: bold, color: laranja });
    capa.drawText(ok(reg, `${q.prova} ${q.rot} · questão ${q.n}` + (q.pontos != null ? ` · ${num(q.pontos)} pt` : '') + (q.anulada ? ' · anulada na prova' : '')), { x: cx + 22, y: cy, size: 10.5, font: reg, color: azul }); });
  y = y0 - porCol * 17 - 24;
  if (v === 'r' && col === 1 && sim.every(q => (q.respostas||[]).length)) {   // gabarito rápido
    capa.drawText(ok(bold, 'Gabarito rápido'), { x: 62, y, size: 11, font: bold, color: azul }); y -= 18;
    const corta = (t, larg) => { let x = ok(reg, t); while (reg.widthOfTextAtSize(x, 9.5) > larg && x.length > 4) x = x.slice(0, -2); return x === ok(reg, t) ? x : x + '…'; };
    sim.forEach((q, k) => { if (y < 130) return; capa.drawText(String(k + 1), { x: 62, y, size: 9.5, font: bold, color: laranja });
      capa.drawText(corta(q.respostas.join('; '), W - 146), { x: 84, y, size: 9.5, font: reg, color: azul }); y -= 15; });
    y -= 12;
  }
  const instr = v === 'e'
    ? ['Sem consulta. Marque o tempo e faça tudo antes de olhar qualquer resolução.', 'Quando terminar, encerre o simulado no site e baixe a resolução destas mesmas questões.']
    : ['Corrija questão por questão. Onde errou, leia a armadilha e refaça pelo bloco do assunto no site.'];
  instr.forEach(t => quebra(reg, t, 10.5, W - 124).forEach(l => { capa.drawText(l, { x: 62, y, size: 10.5, font: reg, color: cinza }); y -= 15; }));
  capa.drawText(ok(reg, 'Feito por alunos. Não é gabarito oficial. Encontrou algum problema? Escreva para chapa.poli.prisma@gmail.com.'), { x: 62, y: 70, size: 8.5, font: reg, color: cinza });
  capa.drawText(ok(bold, (location.host + location.pathname).replace(/index\.html$/, '')), { x: 62, y: 56, size: 8.5, font: bold, color: azul });
  // questões, renumeradas de 1 a N
  for (const [k, q] of sim.entries()) {
    const a = q.av && q.av[v]; if (!a) continue;
    const idx = []; for (let p = a[0]; p <= a[1]; p++) idx.push(p - 1);
    const pgs = await out.copyPages(src, idx);
    pgs.forEach((pg, j) => { out.addPage(pg); if (j === 0) pg.drawText(String(k + 1), { x: a[2], y: pg.getHeight() - a[3] - 16.5, size: 22, font: bold, color: laranja }); });
  }
  return out.save();
}
// o mesmo PDF serve para ver e para baixar: guarda o último de cada versão enquanto o sorteio não muda
const pdfFeito = {};
const chaveSim = v => v + '|' + sim.map(q => q.id).join(',');
async function pdfDo(v){ const k = chaveSim(v); if (!pdfFeito[k]) pdfFeito[k] = montaPDF(v).catch(e => { delete pdfFeito[k]; throw e; }); return pdfFeito[k]; }
const nomePDF = v => `Simulado P3 - ${T.materia}${v==='r' ? ' - resolução' : ''}.pdf`;
function salva(bytes, v){
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
  a.download = nomePDF(v); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
async function comBotao(botao, fn){
  const txt = botao.innerHTML; botao.disabled = true; botao.textContent = 'Montando…';
  try { await fn(); } catch (e) { alert('Não deu para montar o PDF agora (' + e.message + '). Os links de cada questão continuam funcionando.'); }
  finally { botao.disabled = false; botao.innerHTML = txt; }
}
const baixaPDF = (v, botao) => comBotao(botao, async () => { salva(await pdfDo(v), v); ga(v==='r' ? 'simulado-pdf-res' : 'simulado-pdf'); });

// visor: desenha as páginas na própria página com o PDF.js (funciona também no celular, que não mostra PDF embutido)
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', PDFJS_W = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
let jsP = null;
const carregaPdfjs = () => jsP || (jsP = new Promise((ok, er) => { const sc = document.createElement('script'); sc.src = PDFJS;
  sc.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_W; ok(window.pdfjsLib); };
  sc.onerror = () => { jsP = null; er(new Error('não carregou o leitor de PDF')); }; document.head.appendChild(sc); }));
const visor = document.getElementById('visor'), visorPgs = document.getElementById('visorPgs'), visorTit = document.getElementById('visorTit');
let visorV = null, visorDoc = null, visorObs = null;
function fechaVisor(){ visor.hidden = true; visorV = null; if (visorObs) visorObs.disconnect(); if (visorDoc) visorDoc.destroy(); visorDoc = null; visorPgs.innerHTML = ''; }
async function desenhaPagina(box){
  if (box.dataset.ok || !visorDoc) return; box.dataset.ok = '1';
  const pg = await visorDoc.getPage(+box.dataset.p);
  const base = pg.getViewport({ scale: 1 }), dpr = Math.min(window.devicePixelRatio || 1, 2);
  const vp = pg.getViewport({ scale: (box.clientWidth / base.width) * dpr });
  const cv = document.createElement('canvas'); cv.width = Math.floor(vp.width); cv.height = Math.floor(vp.height);
  await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
  box.replaceChildren(cv);
}
const verPDF = (v, botao) => comBotao(botao, async () => {
  const [bytes, lib] = await Promise.all([pdfDo(v), carregaPdfjs()]);
  fechaVisor(); visorV = v;
  visorDoc = await lib.getDocument({ data: bytes.slice() }).promise;
  visorTit.textContent = `${v==='r' ? 'Resolução do simulado' : 'Simulado'} · ${sim.length} questões · ${visorDoc.numPages} páginas`;
  visorObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) desenhaPagina(e.target); }), { root: visorPgs, rootMargin: '600px 0px' });
  for (let i = 1; i <= visorDoc.numPages; i++) { const b = document.createElement('div'); b.className = 'visor-pg'; b.dataset.p = i; b.setAttribute('aria-label', `Página ${i}`); visorPgs.appendChild(b); visorObs.observe(b); }
  visor.hidden = false; visorPgs.scrollTop = 0; visor.scrollIntoView({ block: 'start' }); ga(v==='r' ? 'simulado-ver-res' : 'simulado-ver');
});
document.getElementById('vFechar').addEventListener('click', fechaVisor);
aoSortear = fechaVisor;   // um sorteio novo invalida o PDF aberto
document.getElementById('vBaixar').addEventListener('click', e => { if (visorV) baixaPDF(visorV, e.currentTarget); });
document.getElementById('bVer').addEventListener('click', e => verPDF('e', e.currentTarget));
document.getElementById('bVerRes').addEventListener('click', e => verPDF('r', e.currentTarget));
bPdf.addEventListener('click', () => baixaPDF('e', bPdf));
bPdfRes.addEventListener('click', () => baixaPDF('r', bPdfRes));
window.__montaPDF = montaPDF;

// estude aqui
document.getElementById('study').innerHTML = ordem.map(t=>{
  const qs = Q.filter(q=>q.topicos.includes(t.slug));
  return `<div><b>${esc(t.nome)}</b><p>${qs.map(q=>`<a class="qlink" href="${pdf(q,'resolucao')}" target="_blank" rel="noopener">${esc(qrot(q))}</a>`).join('')||'Não caiu nas P3 recentes analisadas.'}</p></div>`; }).join('');


// barra de navegação: destaca a seção atual e mantém o botão dela visível
(function(){
  const box = document.getElementById('toc');
  const links = [...box.querySelectorAll('a')];
  const secs = links.map(a=>document.getElementById(a.getAttribute('href').slice(1)));
  let ultimo = null, pend = false;
  const fimBox = () => box.classList.toggle('fim', box.scrollLeft + box.clientWidth >= box.scrollWidth - 4);
  function marca(){
    pend = false;
    const lim = box.closest('nav').getBoundingClientRect().bottom + 40; /* abaixo do cabeçalho fixo do site e desta barra */ let atual = -1;
    secs.forEach((s,i)=>{ if(s && s.getBoundingClientRect().top <= lim) atual = i; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) atual = secs.length - 1;
    links.forEach((a,i)=>{ const on = i===atual; a.classList.toggle('ativo', on); if(on) a.setAttribute('aria-current','location'); else a.removeAttribute('aria-current'); });
    const a = links[atual] || null;
    if (a && a !== ultimo) { ultimo = a; const alvo = a.offsetLeft - box.offsetLeft - (box.clientWidth - a.offsetWidth)/2; box.scrollTo({left: Math.max(0, alvo), behavior: 'smooth'}); }
    if (!a) ultimo = null;
  }
  window.addEventListener('scroll', ()=>{ if(!pend){ pend = true; requestAnimationFrame(marca); } }, {passive:true});
  window.addEventListener('resize', ()=>{ fimBox(); marca(); });
  box.addEventListener('scroll', fimBox, {passive:true});
  links.forEach(a=>a.addEventListener('click', ()=>ga('nav-' + a.getAttribute('href').slice(1))));
  fimBox(); marca();
})();

if(location.hash){ const el=document.getElementById(location.hash.slice(1)); if(el) el.scrollIntoView(); }
})();
