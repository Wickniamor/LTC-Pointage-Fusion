/* Operator log, exception handling and physical sorting labels. */
(() => {
  'use strict';
  const panel = document.createElement('dialog');
  panel.className = 'field-panel';
  panel.setAttribute('aria-labelledby', 'field-title');
  panel.innerHTML = '<header><h2 id="field-title"></h2><button type="button" aria-label="Fermer">Fermer</button></header><div class="field-body"></div>';
  document.body.append(panel);
  const title = panel.querySelector('h2'), body = panel.querySelector('.field-body');
  panel.querySelector('button').onclick = () => panel.close();
  const style = document.createElement('style');
  style.textContent = `
    .field-panel{width:min(960px,95vw);max-height:88dvh;overflow:auto;border:1px solid #ccd4e1;padding:0;border-radius:12px;background:white;color:#192f4a}
    .field-panel::backdrop{background:#15284496}.field-panel>header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:15px 20px;background:#f3f6fb;border-bottom:1px solid #d6dfeb}
    .field-panel h2,.field-panel h3{margin:0;color:#163759}.field-body{padding:18px}.field-panel .field-controls{display:flex;align-items:end;gap:9px;flex-wrap:wrap;margin:10px 0 16px}.field-panel label{display:grid;gap:4px}.field-panel button,.field-panel select,.field-panel input,.field-panel textarea{font:inherit;color:#163759;border:1px solid #adbed4;border-radius:6px;padding:7px;background:white;max-width:100%}.field-panel button{cursor:pointer}.field-panel button.primary{background:#154f9b;color:white}.field-panel button:disabled{opacity:.5}.field-panel .field-scroll{overflow:auto;max-height:45vh}.field-panel .field-scroll table{border-collapse:collapse;width:100%;font-size:14px}.field-panel th,.field-panel td{padding:7px;text-align:left;border-bottom:1px solid #e4e9f1}.field-item{background:#f2f6fc;padding:14px;margin:12px 0}.field-panel small{display:block;color:#54677a}.field-print{display:none}
    @media print{body.ltc-printing>*:not(.field-print){display:none!important}body.ltc-printing{display:block!important;background:white!important}body.ltc-printing>.field-print{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:4mm;margin:0;color:black;font:13pt sans-serif}.field-print article{break-inside:avoid;border:1px dashed #666;padding:5mm}.field-print strong{display:block;font:700 22pt sans-serif;margin:2mm 0}.field-print p{margin:2mm 0;overflow-wrap:anywhere}}
  `;
  document.head.append(style);
  const states = {open:'À examiner', pending:'En cours', resolved:'Traité'};
  const categories = {miss:'Manquant',extra:'Autre consignation',bad:'Statut incompatible',unknown:'Lot inconnu',format:'Code invalide',dup:'Doublon',check:'À vérifier',unassigned:'Tri hors pointage'};
  let cases = [], filtered = [], offset = 0, editing = null, choices = {};
  const pageSize = 25;
  const stamp = t => t ? new Date(t).toLocaleString('fr-FR') : '—';
  const cell = v => '<td>'+esc(v || '—')+'</td>';
  const op = () => typeof d?.operator === 'string' ? d.operator : '';
  window.ltcOperatorName=op;
  const column = (values, name) => [...new Set(values.map(r=>r[name]).filter(Boolean))].join(' / ');
  const opt = (v, label, active) => '<option value="'+esc(v)+'"'+(v===active?' selected':'')+'>'+esc(label)+'</option>';

  function collectCases() {
    // One operational case per control/lot/reason. A later reading reopens a handled case.
    const all = new Map(), sessions = new Map(d.sessions.map(s=>[s.c,s]));
    for (const [kind,rows] of Object.entries(reviewGroups(d.sessions.map(s=>[s.c,analyse(s.c)]),true))) {
      if (!(kind in categories)) continue;
      for (const {control,r} of rows) {
        const session = kind==='unassigned' ? null : sessions.get(control);
        const key=JSON.stringify([session?.start || '',control,r.id,kind]);
        let item=all.get(key);
        if (!item) {
          const refs=byId.get(r.id)||[];
          item={key,id:r.id,control,kind,cons:column(refs,'cons'),sale:column(refs,'sale'),format:formatColumn<0?'': [...new Set(refs.map(lotFormat))].join(' / '),reason:r.reason || '',time:'',reads:0};
          all.set(key,item);
        }
        item.reads++;
        const time=r.time || (kind==='miss'?session?.end:'') || '';
        if(time>item.time)item.time=time;
      }
    }
    for (const item of all.values()) {
      item.signature=JSON.stringify([item.reads,item.time]);
      const old=d.fieldCases?.[item.key];
      item.history=Array.isArray(old?.history)?old.history:[];
      item.state=old?.signature===item.signature && Object.hasOwn(states,old.state) ? old.state : 'open';
    }
    return [...all.values()].sort((a,b)=>a.control.localeCompare(b.control,'fr',{numeric:true}) || a.id.localeCompare(b.id) || a.kind.localeCompare(b.kind));
  }
  function queue() {
    const cons=[...new Set(cases.map(i=>i.control))], formats=[...new Set(cases.map(i=>i.format).filter(Boolean))];
    filtered=cases.filter(x=>(!choices.cons||x.control===choices.cons)&&(!choices.format||x.format===choices.format)&&(choices.state==='all'||(choices.state==='active'?x.state!=='resolved':x.state===choices.state)));
    offset=Math.min(offset, Math.max(0,Math.floor((filtered.length-1)/pageSize)*pageSize));
    const slice=filtered.slice(offset,offset+pageSize);
    body.innerHTML='<div class="field-controls"><label>Traitement<select id="field-state">'+[['active','À suivre'],['all','Tous les états'],...Object.entries(states)].map(([v,l])=>opt(v,l,choices.state)).join('')+'</select></label><label>Contrôle<select id="field-cons">'+opt('','Tous les contrôles',choices.cons)+cons.map(v=>opt(v,v,choices.cons)).join('')+'</select></label>'+(formats.length?'<label>Format<select id="field-format">'+opt('','Tous les formats',choices.format)+formats.map(v=>opt(v,v,choices.format)).join('')+'</select></label>':'')+'<button data-print="cases"'+(!filtered.length?' disabled':'')+'>Imprimer les étiquettes du filtre</button></div><p>'+filtered.length+' anomalie(s) dans cette sélection.</p>'+
      (slice.length?'<div class="field-scroll"><table><thead><tr>'+['Lot','Écart','Contrôle / consignation réelle','Vente','Suivi',''].map(s=>'<th>'+s+'</th>').join('')+'</tr></thead><tbody>'+slice.map((r,i)=>'<tr>'+cell(r.id)+cell(categories[r.kind])+'<td>'+esc(r.control)+'<small>Cons. réelle · '+esc(r.cons||'inconnue')+'</small></td>'+cell(r.sale)+cell(states[r.state])+'<td><button data-edit-case="'+(i+offset)+'" aria-label="Suivre le lot '+esc(r.id)+'">Suivre</button></td></tr>').join('')+'</tbody></table></div><div class="field-controls"><button data-page="-1"'+(offset===0?' disabled':'')+'>Précédent</button><span>'+ (offset+1)+'–'+(offset+slice.length)+' / '+filtered.length+'</span><button data-page="1"'+(offset+slice.length===filtered.length?' disabled':'')+'>Suivant</button></div>':'');
    for (const key of ['state','cons','format']) {
      const field=body.querySelector('#field-'+key);
      if(field)field.onchange=()=>{choices[key]=field.value;offset=0;queue()};
    }
  }
  function editCase(item) {
    editing=item;
    body.innerHTML='<button data-back-queue>‹ Liste des anomalies</button><section class="field-item"><h3>Lot '+esc(item.id)+' · '+esc(categories[item.kind])+'</h3><p>Contrôle '+esc(item.control)+' · Consignation réelle '+esc(item.cons||'inconnue')+' · Vente '+esc(item.sale||'inconnue')+'</p><p>'+esc(item.reason)+'</p><form id="field-decision"><label>État du traitement<select name="state">'+Object.entries(states).map(([v,l])=>opt(v,l,item.state)).join('')+'</select></label><label>Action effectuée ou consigne<textarea rows="2" name="note" maxlength="500" placeholder="Ex. Retrouvé et replacé dans le bac 150"></textarea></label><div class="field-controls"><button class="primary">Enregistrer le suivi</button><button type="button" data-print="one">Imprimer cette étiquette</button></div></form></section><h3>Journal de traitement</h3>'+(item.history.length?'<ul>'+item.history.slice().reverse().map(entry=>'<li>'+esc(stamp(entry.time))+' · '+esc(entry.operator||'Opérateur non renseigné')+' · '+esc(states[entry.state]||'À examiner')+(entry.note?' — '+esc(entry.note):'')+'</li>').join('')+'</ul>':'<p>Aucune décision enregistrée.</p>');
    body.querySelector('form').onsubmit=e=>{
      e.preventDefault();
      const f=e.currentTarget, state=f.elements.state.value,note=f.elements.note.value.trim();
      if(!note && state===item.state){f.elements.note.focus();return}
      if(!d.fieldCases || typeof d.fieldCases!=='object' || Array.isArray(d.fieldCases))d.fieldCases={};
      const entry={state,note,operator:op(),time:now()};
      d.fieldCases[item.key]={signature:item.signature,state,history:[...item.history,entry]};
      save();cases=collectCases();editing=null;queue();
    };
  }
  function operatorView() {
    const events=[];
    for(const s of d.sessions)for(const e of s.events)events.push({time:e.time,id:e.id,control:s.c,operator:e.operator,origin:e.removed?'Annulé':e.origin||'scan'});
    for(const e of d.mix)if(!e.dest||e.tags.some(t=>t.includes('hors pointage')))events.push({time:e.t,id:e.id,control:e.dest||'À isoler',operator:e.operator,origin:'tri'});
    events.sort((a,b)=>b.time.localeCompare(a.time));
    const log=Array.isArray(d.operatorLog)?d.operatorLog:[];
    body.innerHTML='<form class="field-controls"><label>Opérateur actuel<input maxlength="60" name="operator" autocomplete="off" placeholder="Nom ou initiales" value="'+esc(op())+'"></label><button class="primary">Appliquer</button></form><p>Les nouvelles lectures portent le nom actif au moment du pointage.</p><h3>Relèves</h3>'+(log.length?'<p>'+log.slice(-5).reverse().map(e=>esc(stamp(e.time))+' · '+esc(e.operator||'Non renseigné')).join('<br>')+'</p>':'<p>Aucune relève enregistrée.</p>')+'<h3>Dernières lectures</h3>'+(events.length?'<div class="field-scroll"><table><tr>'+['Date','Lot','Contrôle','Opérateur','Saisie'].map(x=>'<th>'+x+'</th>').join('')+'</tr>'+events.slice(0,50).map(e=>'<tr>'+[stamp(e.time),e.id,e.control,e.operator,e.origin].map(cell).join('')+'</tr>').join('')+'</table></div>':'<p>Aucune lecture.</p>');
    body.querySelector('form').onsubmit=e=>{e.preventDefault();const name=e.currentTarget.elements.operator.value.trim();if(name!==op()){d.operator=name;d.operatorLog=[...log,{operator:name,time:now()}];save()}operatorView()};
  }
  function labelView() {
    const list=[...byCons.keys()].filter(Boolean).sort((a,b)=>a.localeCompare(b,'fr',{numeric:true}));
    body.innerHTML='<p>Imprimez une étiquette de bac par consignation pour préparer le tri physique.</p><div class="field-controls"><label>Consignation<select id="field-bin">'+opt('','Toutes les consignations','')+list.map(v=>opt(v,v,selected)).join('')+'</select></label><button data-print="bins" class="primary">Imprimer les étiquettes de bac</button></div><h3>Lots à isoler</h3><p>Choisissez les anomalies à étiqueter dans le suivi des écarts.</p><button data-start-queue>Ouvrir les anomalies</button>';
  }
  function printLabels(type) {
    const labels=[];
    if(type==='bins') {
      const target=body.querySelector('#field-bin').value;
      for(const [cons,rows] of byCons)if(cons&&(!target||target===cons))labels.push(['Bac de consignation',cons,column(rows,'sale')?'Vente · '+column(rows,'sale'):'',rows.length+' lots de référence']);
    }else{
      for(const r of type==='one'?[editing]:filtered)labels.push([categories[r.kind],r.id,'Contrôle · '+r.control,'Consignation réelle · '+(r.cons||'inconnue'),'Vente · '+(r.sale||'inconnue'),r.history.at(-1)?.note||'']);
    }
    if(!labels.length)return;
    const sheet=document.createElement('section');
    sheet.className='field-print';
    sheet.innerHTML=labels.map(([heading,id,...lines])=>'<article><small>Le Timbre Classique · '+esc(heading)+'</small><strong>'+esc(id)+'</strong>'+lines.filter(Boolean).map(l=>'<p>'+esc(l)+'</p>').join('')+'</article>').join('');
    document.body.append(sheet);panel.close();document.body.classList.add('ltc-printing');
    const finish=()=>{document.body.classList.remove('ltc-printing');sheet.remove();if(!panel.open)panel.showModal()};
    window.addEventListener('afterprint',finish,{once:true});window.print();
  }
  function openView(name) {
    editing=null;
    title.textContent=({queue:'Suivi des anomalies',operator:'Opérateur et relèves',labels:'Étiquettes de tri'})[name];
    if(!d) body.textContent='Importez un inventaire ou ouvrez la démonstration pour utiliser cet outil.';
    else if(name==='queue'){choices={state:'active',cons:'',format:''};offset=0;cases=collectCases();queue()}
    else if(name==='operator')operatorView();else labelView();
    if(!panel.open)panel.showModal();
  }
  document.addEventListener('click',e=>{
    const button=e.target.closest('[data-field-tools]');
    if(button&&['operator','queue','labels'].includes(button.dataset.fieldTools)){e.preventDefault();openView(button.dataset.fieldTools)}
  });
  body.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.hasAttribute('data-back-queue')){editing=null;queue()}
    if(b.hasAttribute('data-start-queue'))openView('queue');
    if(b.dataset.page){offset+=pageSize*Number(b.dataset.page);queue()}
    if(b.dataset.editCase!==undefined)editCase(filtered[Number(b.dataset.editCase)]);
    if(b.dataset.print)printLabels(b.dataset.print);
  });
})();
