
// 1. Estrutura da árvore e cálculos de balanceamento
const N = (v, l = null, r = null) => ({ v, l, r });
const H = n => n ? 1 + Math.max(H(n.l), H(n.r)) : -1;
const F = n => H(n.l) - H(n.r);
const balanced = N(20, N(10), N(30));
const $ = id => document.getElementById(id);

// 2. Desenho da árvore em SVG
function draw(id, root, showFactors = true) {
  const svg = $(id);
  let edges = '';
  let nodes = '';
  const desc = [];

  function walk(n, x, y, spread) {
    if (!n) return;
    const f = F(n);
    desc.push(showFactors ? `${n.v}, fator ${f}` : `Nó ${n.v}`);

    for (const [child, dir] of [[n.l, -1], [n.r, 1]]) {
      if (!child) continue;
      const cx = x + dir * spread;
      const cy = y + 79;
      edges += `<line x1="${x}" y1="${y}" x2="${cx}" y2="${cy}" stroke="#81978b" stroke-width="2"/>`;
      walk(child, cx, cy, spread / 2);
    }

    const color = Math.abs(f) > 1 ? '#a52828' : '#176345';
    nodes += `<circle cx="${x}" cy="${y}" r="23" fill="${color}"/>`;
    nodes += `<text x="${x}" y="${y + 5}" fill="white" text-anchor="middle" font-size="17" font-weight="bold">${n.v}</text>`;
    if (showFactors) {
      nodes += `<text x="${x + 30}" y="${y + 4}" fill="#17332a" font-size="13">FB ${f > 0 ? '+' : ''}${f}</text>`;
    }
  }

  walk(root, 300, 35, 125);
  svg.innerHTML = edges + nodes;
  svg.setAttribute('aria-label', desc.join('; '));
}

// 3. Cenários didáticos predefinidos (LL, RR, LR e RL)
const cases = [
  {
    s: [30, 20, 10],
    trees: [N(30), N(30, N(20)), N(30, N(20, N(10))), balanced],
    msgs: [
      'Insira 30 como raiz.',
      '20 é menor que 30: insira à esquerda.',
      '10 fica à esquerda de 20. O nó 30 tem FB +2: caso LL.',
      'Rotação à direita em 30. O nó 20 sobe e a árvore fica equilibrada.'
    ]
  },
  {
    s: [10, 20, 30],
    trees: [N(10), N(10, null, N(20)), N(10, null, N(20, null, N(30))), balanced],
    msgs: [
      'Insira 10 como raiz.',
      '20 fica à direita de 10.',
      '30 fica à direita de 20. O nó 10 tem FB −2: caso RR.',
      'Rotação à esquerda em 10. O nó 20 sobe e restaura o equilíbrio.'
    ]
  },
  {
    s: [30, 10, 20],
    trees: [N(30), N(30, N(10)), N(30, N(10, null, N(20))), N(30, N(20, N(10))), balanced],
    msgs: [
      'Insira 30 como raiz.',
      '10 fica à esquerda de 30.',
      '20 fica à direita de 10. O nó 30 tem FB +2 e seu filho esquerdo tem FB −1: caso LR.',
      'Primeiro, rotação à esquerda em 10. O nó 20 sobe.',
      'Depois, rotação à direita em 30. Todos os nós ficam equilibrados.'
    ]
  },
  {
    s: [10, 30, 20],
    trees: [N(10), N(10, null, N(30)), N(10, null, N(30, N(20))), N(10, null, N(20, null, N(30))), balanced],
    msgs: [
      'Insira 10 como raiz.',
      '30 fica à direita de 10.',
      '20 fica à esquerda de 30. O nó 10 tem FB −2 e seu filho direito tem FB +1: caso RL.',
      'Primeiro, rotação à direita em 30. O nó 20 sobe.',
      'Depois, rotação à esquerda em 10. Todos os nós ficam equilibrados.'
    ]
  }
];

// 4. Navegação entre módulos
function tab(id) {
  for (const el of document.querySelectorAll('main section')) {
    el.hidden = el.id !== id;
  }
  for (const b of document.querySelectorAll('nav button')) {
    b.setAttribute('aria-pressed', String(b.dataset.tab === id));
  }
}

document.querySelectorAll('nav button').forEach(b => {
  b.addEventListener('click', () => tab(b.dataset.tab));
});
$('open-rotations').addEventListener('click', () => tab('view'));

// 5. Visualização guiada: uma seta indica a operação no nó que será rotacionado.
// A animação existente mostra a mudança de profundidade e de ligações.
let step = 0;
const rotationActions = [
  {2:{direction:'direita',root:30,pivot:20}},
  {2:{direction:'esquerda',root:10,pivot:20}},
  {2:{direction:'esquerda',root:10,pivot:20},3:{direction:'direita',root:30,pivot:20}},
  {2:{direction:'direita',root:30,pivot:20},3:{direction:'esquerda',root:10,pivot:20}}
];
function guidedPositions(root, values) {
  const map = new Map();
  const visit = (n, depth) => {
    if (!n) return;
    map.set(n.v,{n,x:150+values.indexOf(n.v)*150,y:50+depth*94});
    visit(n.l,depth+1);visit(n.r,depth+1);
  };
  visit(root,0);return map;
}
function drawGuided(root, values, action = null, previousRoot = null, focus = null, revealed = null) {
  const svg = $('tree');
  const sorted = [...values].sort((a,b)=>a-b);
  const pos=guidedPositions(root,sorted);
  const prevPos=previousRoot?guidedPositions(previousRoot,sorted):null;
  let edges='',arrows='',nodes='';
  for(const [v,p] of pos) {
    for(const child of [p.n.l,p.n.r]) if(child) {
      const q=pos.get(child.v);
      edges+=`<line class="guided-edge" data-parent="${v}" data-child="${child.v}" x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" stroke="#81978b" stroke-width="2.5"/>`;
    }
    const f=F(p.n), known=!revealed||revealed.includes(v);
    const color=!known?'#64766e':Math.abs(f)>1?'#a52828':'#176345';
    nodes+=`<g class="guided-node" data-value="${v}" transform="translate(${p.x} ${p.y})">${focus===v?'<circle r="31" fill="none" stroke="#145ca4" stroke-width="2.5" stroke-dasharray="5 3"/>':''}<circle r="24" fill="${color}"/><text y="5" fill="white" font-size="17" font-weight="bold" text-anchor="middle">${v}</text><text x="35" y="5" fill="#17332a" font-size="14">FB ${known?guidedSigned(f):'?'}</text></g>`;
  }
  if(action) {
    const p=pos.get(action.root);
    const d=action.direction==='direita'?1:-1;
    // Uma seta curva junto à raiz da subárvore que sofrerá a operação.
    // Direita: arco horário; esquerda: arco anti-horário.
    arrows=`<path class="guided-rotation-arrow" d="M ${p.x} ${p.y-33} C ${p.x+d*113} ${p.y-45}, ${p.x+d*125} ${p.y+44}, ${p.x+d*39} ${p.y+57}" fill="none" stroke="#145ca4" stroke-width="3.5" stroke-linecap="round" marker-end="url(#guided-rotation-head)"/><text x="${p.x+d*76}" y="${p.y+82}" font-size="14" font-weight="600" text-anchor="middle" fill="#145ca4">À ${action.direction}</text>`;
  }
  svg.innerHTML=`<defs><marker id="guided-rotation-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M 0 0 L 10 5 L 0 10 Z" fill="#145ca4"/></marker></defs>${edges}${arrows}${nodes}`;
  svg.setAttribute('aria-label',[...pos.values()].map(p=>`Nó ${p.n.v}, filho esquerdo ${p.n.l?.v??'vazio'}, filho direito ${p.n.r?.v??'vazio'}, FB ${!revealed||revealed.includes(p.n.v)?F(p.n):"a calcular"}${focus===p.n.v?", nó em análise":""}`).join('; ')+(action?`. Próxima operação: rotação à ${action.direction} no nó ${action.root}.`:''));
  // Animação dos nós e das ligações após executar uma rotação.
  // Se o usuário prefere movimento reduzido, mostra imediatamente o resultado.
  if(prevPos && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for(const g of svg.querySelectorAll('.guided-node')) {
      const v=Number(g.dataset.value),from=prevPos.get(v),to=pos.get(v);
      if(from) {
        const anim=document.createElementNS('http://www.w3.org/2000/svg','animateTransform');
        for(const [k,val] of Object.entries({attributeName:'transform',type:'translate',from:`${from.x} ${from.y}`,to:`${to.x} ${to.y}`,dur:'0.7s',begin:'indefinite',fill:'remove'})) anim.setAttribute(k,val);
        g.append(anim);anim.beginElement?.();
      }
    }
    for(const line of svg.querySelectorAll('.guided-edge')) {
      const a=prevPos.get(Number(line.dataset.parent)),b=prevPos.get(Number(line.dataset.child));
      if(!a||!b)continue;
      for(const [attr,from] of Object.entries({x1:a.x,y1:a.y,x2:b.x,y2:b.y})) {
        const anim=document.createElementNS('http://www.w3.org/2000/svg','animate');
        for(const [k,val] of Object.entries({attributeName:attr,from:String(from),to:line.getAttribute(attr),dur:'0.7s',begin:'indefinite',fill:'remove'}))anim.setAttribute(k,val);
        line.append(anim);anim.beginElement?.();
      }
    }
  }
}
// Etapas pedagógicas calculadas a partir da árvore real de cada cenário.
function guidedPostorder(n, list=[]) {
  if(n){guidedPostorder(n.l,list);guidedPostorder(n.r,list);list.push(n);}
  return list;
}
function guidedSigned(n){return n>0?`+${n}`:String(n).replace('-', '−');}
function guidedOperand(n){return n<0?`(${guidedSigned(n)})`:String(n);}
function guidedEquation(n){return `${guidedSigned(H(n.l))} − ${guidedOperand(H(n.r))} = ${guidedSigned(F(n))}`;}
function guidedFrames(ci){
  const c=cases[ci], frames=[];
  c.trees.forEach((root,t)=>{
    const order=guidedPostorder(root), final=t===c.trees.length-1;
    const afterRotation=t>2;
    // Nas rotações duplas, execute a segunda operação sem repetir os cálculos.
    if(ci>=2 && t===3){
      frames.push({root,t,kind:'action',action:rotationActions[ci][t],
        intermediate:true,revealed:[],animateFrom:c.trees[t-1]});
      return;
    }
    // Cálculos após as inserções e após a última rotação, em pós-ordem.
    order.forEach((node,index)=>frames.push({root,t,node,kind:'calc',
      revealed:order.slice(0,index+1).map(n=>n.v),
      animateFrom:afterRotation&&index===0?c.trees[t-1]:null}));
    const action=rotationActions[ci][t];
    if(action)frames.push({root,t,kind:'action',action});
    if(final)frames.push({root,t,kind:'final'});
  });
  return frames;
}
function guidedCalculation(frame, ci){
  const box=$('guided-calculation');
  if(frame.kind==='calc'){
    const n=frame.node,l=H(n.l),r=H(n.r),f=F(n),bad=Math.abs(f)>1;
    const why=child=>child?`Nó ${child.v}: altura ${H(child)}.`:'Subárvore vazia: altura −1.';
    box.innerHTML=`<h3>Cálculo do fator de balanceamento — nó ${n.v}</h3>
      <div class="guided-heights"><div><span>Altura esquerda</span><strong>${guidedSigned(l)}</strong><small>${why(n.l)}</small></div><div><span>Altura direita</span><strong>${guidedSigned(r)}</strong><small>${why(n.r)}</small></div></div>
      <div class="guided-equation"><span>FB = altura(esquerda) − altura(direita)</span><strong>FB(${n.v}) = ${guidedEquation(n)}</strong><span class="${bad?'guided-bad':'guided-ok'}">${bad?'Nó desbalanceado':'Nó balanceado'}</span></div>
      <p class="hint">Altura do próprio nó: 1 + máx(${guidedOperand(l)}, ${guidedOperand(r)}) = ${H(n)}.</p>`;
  }else if(frame.intermediate){
    box.innerHTML=`<h3>Segunda rotação</h3><p>O caso ${['LL','RR','LR','RL'][ci]} já foi identificado. Agora execute a rotação à ${frame.action.direction} no nó <strong>${frame.action.root}</strong>. Os fatores serão recalculados após esta operação.</p>`;
  }else if(frame.kind==='action'){
    const root=frame.root, heavy=F(root)>0?root.l:root.r;
    box.innerHTML=`<h3>Escolha da rotação — caso ${['LL','RR','LR','RL'][ci]}</h3>
      <p>Nó desbalanceado <strong>${root.v}</strong>: FB(${root.v}) = ${guidedEquation(root)}.</p>
      <p>Filho ${F(root)>0?'esquerdo':'direito'} analisado <strong>${heavy.v}</strong>: FB(${heavy.v}) = ${guidedEquation(heavy)}.</p>
      <p><strong>Próxima operação:</strong> rotação à ${frame.action.direction} no nó ${frame.action.root}.</p>`;
  }else{
    box.innerHTML=`<h3>Verificação após o balanceamento</h3><div class="tree-scroll"><table><thead><tr><th scope="col">Nó</th><th scope="col">Altura esq.</th><th scope="col">Altura dir.</th><th scope="col">Cálculo do FB</th></tr></thead><tbody>${guidedPostorder(frame.root).map(n=>`<tr><th scope="row">${n.v}</th><td>${guidedSigned(H(n.l))}</td><td>${guidedSigned(H(n.r))}</td><td>${guidedEquation(n)}</td></tr>`).join('')}</tbody></table></div><p class="guided-ok"><strong>Todos os nós estão balanceados.</strong></p>`;
  }
}
function render(previousRoot = null) {
  const ci=Number($('case').value),c=cases[ci],frames=guidedFrames(ci),frame=frames[step];
  const {root,action,node}=frame;
  drawGuided(root,c.s,action,previousRoot,node?.v,frame.revealed);
  const final=frame.kind==='final', calculating=frame.kind==='calc';
  const unbalanced=guidedPostorder(root).some(n=>Math.abs(F(n))>1);
  const checking=calculating&&frame.revealed.length<guidedPostorder(root).length;
  $('sequence').textContent='Sequência: '+c.s.join(' → ');
  $('explanation').textContent=calculating?
    (frame.revealed.length===1?(frame.t<=2?`Inserimos ${c.s[frame.t]}. `:'Rotação executada. Vamos recalcular os fatores. '):'')+`Calculamos de baixo para cima. Nó ${node.v}: ${Math.abs(F(node))>1?'o fator indica desequilíbrio.':'o fator está entre −1 e +1.'}`:
    c.msgs[frame.t];
  $('rotation-phase').textContent=final?'Resultado final':action?`Próxima ação: rotação à ${action.direction} no nó ${action.root}`:`${frame.t>2?'Recálculo':'Cálculo'} do FB do nó ${node.v}`;
  $('rotation-status').textContent=frame.intermediate?'Primeira rotação concluída':checking?'Verificando fatores':unbalanced?'Árvore desbalanceada':'Árvore balanceada';
  $('rotation-status').classList.toggle('unbalanced',!frame.intermediate&&!checking&&unbalanced);
  guidedCalculation(frame,ci);
  const box=$('rotation-moves');box.replaceChildren();box.hidden=!final;
  if(final)box.textContent='A ordem de busca foi preservada: 10 < 20 < 30.';
  $('counter').textContent=`Etapa ${step+1} de ${frames.length}`;
  $('prev').disabled=step===0;$('next').disabled=final;
  $('next').textContent=action?`Girar à ${action.direction} →`:'Próxima etapa';
}
function resetSteps(){
  const selection=$('case').value;
  const transfer=selection==='transfer-right'||selection==='transfer-left';
  $('guided-scenario').hidden=transfer;
  $('transfer-scenario').hidden=!transfer;
  if(transfer){$('transfer-scenario').dispatchEvent(new Event('transfer-selection'));return;}
  step=0;render();
}
$('case').addEventListener('change',resetSteps);
$('open-transfer').addEventListener('click',()=>{
  $('case').value='transfer-right';tab('view');resetSteps();$('case').focus();
});
$('prev').addEventListener('click',()=>{if(step>0){step--;render();}});
$('next').addEventListener('click',()=>{
  const frames=guidedFrames(Number($('case').value));
  if(step>=frames.length-1)return;
  step++;render(frames[step].animateFrom||null);
});
$('reset').addEventListener('click',resetSteps);
document.querySelectorAll('[data-rotation]').forEach(button=>button.addEventListener('click',()=>{
  $('case').value=button.dataset.rotation;tab('view');resetSteps();$('case').focus();
}));
['learn-ll','learn-rr','learn-lr','learn-rl'].forEach((id,i)=>draw(id,cases[i].trees[2]));

// 6. Praticar: exercícios de aplicação com feedback formativo.
// As árvores não são as mesmas das demonstrações guiadas.
const rotations = ['Rotação simples à direita', 'Rotação simples à esquerda', 'Rotação à esquerda no filho, depois à direita no nó desbalanceado', 'Rotação à direita no filho, depois à esquerda no nó desbalanceado'];
const questions = [
  {topic:'Altura', tree:N(45,N(25),N(65)), target:25,
    q:'Qual é a altura do nó 25?', a:['−1','0','1','2'], correct:1,
    why:'O nó 25 é uma folha. Suas subárvores são vazias e têm altura −1.', math:'H(25) = 1 + máx(−1, −1) = 0'},
  {topic:'Altura', tree:N(50,N(30,N(20)),N(70)), target:50,
    q:'Qual é a altura do nó 50?', a:['1','3','0','2'], correct:3,
    why:'O caminho mais longo de 50 até uma folha tem duas arestas. A altura da subárvore esquerda é 1 e a da direita é 0.', math:'H(50) = 1 + máx(1, 0) = 2'},
  {topic:'Fator de balanceamento', tree:N(60,N(40,N(25)),N(80)), target:60,
    q:'Qual é o fator de balanceamento do nó 60?', a:['+1','−1','+2','0'], correct:0,
    why:'A subárvore esquerda tem altura 1 e a direita tem altura 0. O nó está balanceado.', math:'FB(60) = 1 − 0 = +1'},
  {topic:'Fator de balanceamento', tree:N(15,null,N(35,null,N(55))), target:15,
    q:'Qual é o fator de balanceamento do nó 15?', a:['+2','−1','−2','0'], correct:2,
    why:'A esquerda é vazia (altura −1) e a direita tem altura 1. O fator −2 indica desequilíbrio.', math:'FB(15) = −1 − 1 = −2'},
  {topic:'Identificação do desequilíbrio', tree:N(50,N(30,N(20,N(10))),N(70,N(60))),
    q:'Qual nó está desbalanceado nesta árvore?', a:['50','20','70','30'], correct:3,
    why:'O nó 30 tem FB +2. O nó 50 tem FB +1, o 20 tem FB +1 e o 70 tem FB +1. Apenas 30 está desbalanceado.', math:'FB(30) = 1 − (−1) = +2'},
  {topic:'Identificação da rotação', tree:N(75,N(45,N(15))),
    q:'Qual caso de desequilíbrio está representado?', a:['LR','LL','RL','RR'], correct:1,
    why:'O nó 75 está desbalanceado à esquerda e o filho 45 também tem predominância à esquerda: caso LL. A correção é uma rotação à direita no nó 75.', math:'FB(75) = 1 − (−1) = +2 • FB(45) = 0 − (−1) = +1'},
  {topic:'Escolha da rotação', tree:N(12,null,N(32,null,N(52))),
    q:'Qual operação corrige esta árvore?', a:rotations, correct:1,
    why:'O nó 12 apresenta FB −2 e seu filho direito 32 apresenta FB −1. É o caso RR: gire à esquerda no nó 12.', math:'FB(12) = −1 − 1 = −2 • FB(32) = −1 − 0 = −1'},
  {topic:'Escolha da rotação', tree:N(90,N(40,null,N(65))),
    q:'Quais operações restauram o equilíbrio?', a:rotations, correct:2,
    why:'O nó 90 tem FB +2 e o filho esquerdo 40 tem FB −1. É o caso LR. Primeiro gire à esquerda no nó 40; depois gire à direita no nó 90.', math:'FB(90) = 1 − (−1) = +2 • FB(40) = −1 − 0 = −1'},
  {topic:'Escolha da rotação', tree:N(25,null,N(85,N(55))),
    q:'Quais operações restauram o equilíbrio?', a:rotations, correct:3,
    why:'O nó 25 tem FB −2 e o filho direito 85 tem FB +1. É o caso RL. Primeiro gire à direita no nó 85; depois gire à esquerda no nó 25.', math:'FB(25) = −1 − 1 = −2 • FB(85) = 0 − (−1) = +1'},
  {topic:'Resultado da rotação', tree:N(50,N(30,N(20,N(10)),N(40)),N(70)), target:50,
    q:'Após uma rotação à direita no nó 50, qual será a árvore resultante?',
    a:['Raiz 30; filho direito 50; nó 40 à esquerda de 50.', 'Raiz 20; filho direito 30; nó 40 à direita de 30.', 'Raiz 50; filho esquerdo 20; nó 40 à direita de 20.', 'Raiz 30; filho direito 50; nó 40 à direita de 70.'], correct:0,
    why:'O nó 30 sobe e 50 vira seu filho direito. A subárvore de raiz 40, antes à direita de 30, é transferida para a esquerda de 50. Os nós 10, 20 e 70 permanecem ligados aos seus respectivos pais.', math:'Antes: FB(50) = 2 − 0 = +2. Depois: FB(30) = 1 − 1 = 0.',
    after:N(30,N(20,N(10)),N(50,N(40),N(70)))}
];
let qi=0, answers=[];
function practiceDrawing(root,target,reveal){
  const svg=$('quiztree'), nodes=[], edges=[], desc=[];
  const ordered=[];
  (function order(n){if(n){order(n.l);ordered.push(n.v);order(n.r);}})(root);
  const pos=new Map(ordered.map((v,i)=>[v, {x:300+(i-(ordered.length-1)/2)*85,y:0}]));
  (function depth(n,d){if(n){pos.get(n.v).y=45+d*83;depth(n.l,d+1);depth(n.r,d+1);}})(root,0);
  for(const n of guidedPostorder(root)){
    const {x,y}=pos.get(n.v), f=F(n);
    for(const child of [n.l,n.r])if(child){const p=pos.get(child.v);edges.push(`<line x1="${x}" y1="${y}" x2="${p.x}" y2="${p.y}" stroke="#81978b" stroke-width="2.5"/>`);}
    if(n.v===target)nodes.push(`<circle cx="${x}" cy="${y}" r="31" stroke="#145ca4" stroke-width="2.5" stroke-dasharray="5 3" fill="none"/>`);
    const fill=reveal?(Math.abs(f)>1?'#a52828':'#176345'):'#526b60';
    nodes.push(`<circle cx="${x}" cy="${y}" r="23" fill="${fill}"/><text x="${x}" y="${y+5}" fill="white" text-anchor="middle" font-size="16" font-weight="bold">${n.v}</text>`);
    if(reveal)nodes.push(`<text x="${x}" y="${y+43}" fill="#17332a" text-anchor="middle" font-size="13">FB ${guidedSigned(f)}</text>`);
    desc.push(`Nó ${n.v}, filho esquerdo ${n.l?.v??'vazio'}, filho direito ${n.r?.v??'vazio'}${reveal?', FB '+guidedSigned(f):''}`);
  }
  svg.setAttribute('viewBox',`0 0 600 ${Math.max(210,105+H(root)*83)}`);
  svg.innerHTML=edges.join('')+nodes.join(''); svg.setAttribute('aria-label',`Raiz ${root.v}. ${desc.join('; ')}`);
}
function updatePracticeProgress(){
  const points=answers.filter(Boolean).length;
  $('score').textContent=`Questão ${qi+1} de ${questions.length} • Acertos: ${points}`;
  $('quiz-progress').value=answers.length;
}
function quiz(){
  const q=questions[qi];
  $('quiz-content').hidden=false; $('quiz-summary').hidden=true;
  $('quiz-topic').textContent=q.topic;
  $('question').textContent=q.q;
  $('quiz-note').textContent=q.target?'O contorno azul indica o nó em análise. Os fatores serão revelados após a resposta.':'Observe a estrutura. As cores e os fatores serão revelados após a resposta.';
  practiceDrawing(q.tree,q.target,false);
  $('answers').replaceChildren(); $('quiz-calculation').hidden=true;
  $('result').className='feedback'; $('result').textContent='Escolha uma resposta para receber feedback.';
  $('nextq').disabled=true;
  $('nextq').textContent=qi===questions.length-1?'Ver resultado':'Próxima questão';
  q.a.forEach((label,i)=>{
    const b=document.createElement('button'); b.type='button'; b.textContent=label;
    b.addEventListener('click',()=>{
      if(answers.length>qi)return;
      const correct=i===q.correct; answers.push(correct);
      for(const [j,option] of [...$('answers').children].entries()){
        option.disabled=true;
        if(j===q.correct){option.classList.add('answer-correct');option.textContent+=' — correta';}
        else if(j===i){option.classList.add('answer-wrong');option.textContent+=' — sua resposta';}
      }
      practiceDrawing(q.after||q.tree,q.after?null:q.target,true);
      $('quiz-note').textContent=q.after?'Árvore resultante após a rotação.':'Fatores revelados após a resposta.';
      $('result').className='feedback '+(correct?'practice-correct':'practice-wrong');
      $('result').textContent=(correct?'Correto! ':'Resposta incorreta. ')+q.why;
      $('quiz-calculation').textContent=q.math; $('quiz-calculation').hidden=false;
      $('nextq').disabled=false; updatePracticeProgress();
    });
    $('answers').append(b);
  });
  updatePracticeProgress();
}
function finishPractice(){
  const points=answers.filter(Boolean).length;
  const groups=new Map();
  questions.forEach((q,i)=>{const g=groups.get(q.topic)||[0,0];g[1]++;if(answers[i])g[0]++;groups.set(q.topic,g);});
  $('quiz-content').hidden=true; $('quiz-summary').hidden=false;
  $('score').textContent=`Prática concluída • ${points} de ${questions.length} acertos`;
  $('quiz-summary').innerHTML=`<h3>Seu resultado: ${points}/${questions.length}</h3><p>${points===questions.length?'Você acertou todos os desafios.':'Revise os conteúdos em que encontrou dificuldades e tente novamente.'}</p><table><thead><tr><th scope="col">Conteúdo</th><th scope="col">Acertos</th></tr></thead><tbody>${[...groups].map(([topic,[p,t]])=>`<tr><th scope="row">${topic}</th><td>${p}/${t}</td></tr>`).join('')}</tbody></table><p>Use Aprender e Visualizar para revisar os conceitos e as rotações.</p>`;
  $('restart-quiz').focus();
}
$('nextq').addEventListener('click',()=>{
  if(answers.length!==qi+1)return;
  if(qi===questions.length-1){finishPractice();return;}
  qi++;quiz();$('question').focus();
});
$('restart-quiz').addEventListener('click',()=>{qi=0;answers=[];quiz();$('question').focus();});

// 7. Inicialização da aplicação
 draw('intro', balanced);
 render();
 quiz();


// Demonstração de transferência de subárvores no módulo Visualizar.
(function initViewTransfer(){
  const svg=$('transfer-tree');
  let direction='right', stage=0, running=false, animationId=0;
  const before=N(50,N(30,N(20,N(10)),N(40)),N(70));
  const after=N(30,N(20,N(10)),N(50,N(40),N(70)));
  const beforeNodes=[[50,350,55],[30,210,135],[70,485,135],[20,120,215],[40,290,215],[10,55,295]];
  const afterNodes=[[30,280,55],[20,150,135],[50,410,135],[10,75,215],[40,345,215],[70,485,215]];
  const beforeEdges=[[50,30],[50,70],[30,20],[30,40],[20,10]];
  const afterEdges=[[30,20],[30,50],[20,10],[50,40],[50,70]];
  const right=()=>direction==='right';
  const value=v=>right()?v:80-v;
  const mirror=n=>n?N(80-n.v,mirror(n.r),mirror(n.l)):null;
  const tree=result=>right()?(result?after:before):mirror(result?after:before);
  const op=()=>right()?'direita':'esquerda';
  const caseName=()=>right()?'LL':'RR';
  const layout=result=>new Map((result?afterNodes:beforeNodes).map(([v,x,y])=>[v,{x:right()?x:560-x,y}]));
  const factors=result=>new Map(guidedPostorder(tree(result)).map(n=>[n.v,F(n)]));
  const edgeKey=e=>e.join(':');
  function graph(progress=null){
    const result=stage===2, moving=progress!==null;
    const start=layout(false), end=layout(true);
    const positions=moving?new Map([...start].map(([v,p])=>[v,{x:p.x+(end.get(v).x-p.x)*progress,y:p.y+(end.get(v).y-p.y)*progress}])):result?end:start;
    const fs=factors(result&&!moving);
    const edges=result?afterEdges:beforeEdges;
    const unique=new Map([...beforeEdges,...afterEdges].map(e=>[edgeKey(e),e]));
    const oldSet=new Set(beforeEdges.map(edgeKey)),newSet=new Set(afterEdges.map(edgeKey));
    const lines=(moving?[...unique.values()]:edges).map(e=>{
      const [a,b]=e,u=positions.get(a),v=positions.get(b),key=edgeKey(e);
      const opacity=moving?(oldSet.has(key)&&newSet.has(key)?1:oldSet.has(key)?1-progress:progress):1;
      return `<line x1="${u.x}" y1="${u.y}" x2="${v.x}" y2="${v.y}" stroke="${b===40?'#1768ac':'#81978b'}" stroke-width="${b===40?4:2.5}" opacity="${opacity}"/>`;
    }).join('');
    const nodes=[...positions].map(([key,p])=>{
      const v=value(key),f=fs.get(v),fill=key===40?'#1768ac':Math.abs(f)>1?'#a52828':'#176345';
      return `<g data-transfer-node="${v}" transform="translate(${p.x} ${p.y})">${key===40?'<circle r="32" fill="none" stroke="#1768ac" stroke-width="2" stroke-dasharray="5 4"/>':''}<circle r="25" fill="${fill}"/><text y="6" fill="white" text-anchor="middle" font-size="17" font-weight="bold">${v}</text>${moving?'':`<text y="43" text-anchor="middle" font-size="14" font-weight="600" fill="${Math.abs(f)>1?'#a52828':'#17332a'}">FB ${guidedSigned(f)}</text>`}</g>`;
    }).join('');
    let arrow='';
    if(stage===1&&!moving){
      const p=positions.get(50),d=right()?1:-1;
      arrow=`<defs><marker id="transfer-arrow-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#145ca4"/></marker></defs><path class="transfer-rotation-arrow" d="M ${p.x} ${p.y-32} C ${p.x+d*85} ${p.y-43}, ${p.x+d*101} ${p.y+30}, ${p.x+d*45} ${p.y+56}" fill="none" stroke="#145ca4" stroke-width="3.5" stroke-linecap="round" marker-end="url(#transfer-arrow-head)"/><text x="${p.x+d*108}" y="${p.y-15}" text-anchor="middle" fill="#145ca4" font-size="13" font-weight="600">À ${op()}</text>`;
    }
    svg.innerHTML=lines+arrow+nodes;
    if(!moving)svg.setAttribute('aria-label',`${result?'Depois':'Antes'} da rotação à ${op()}. `+guidedPostorder(tree(result)).map(n=>`Nó ${n.v}: filho esquerdo ${n.l?.v??'vazio'}, filho direito ${n.r?.v??'vazio'}, FB ${F(n)}`).join('; ')+`. Subárvore de raiz 40 destacada.${stage===1?` Próxima operação: rotação à ${op()} no nó ${value(50)}.`:''}`);
  }
  function controls(){
    $('transfer-prev').disabled=running||stage===0;
    $('transfer-run').disabled=running;
    $('transfer-reset').disabled=running;
    $('transfer-run').textContent=stage===0?'Próxima etapa':stage===1?`Girar à ${op()} →`:'Reiniciar demonstração';
    $('transfer-counter').textContent=`Etapa ${stage+1} de 3`;
  }
  function render(){
    graph();controls();
    const root=tree(false),heavy=right()?root.l:root.r;
    const rootV=root.v,pivotV=heavy.v;
    const calc=$('transfer-calculation');
    $('transfer-phase').textContent=['Identificação do desequilíbrio','Operação necessária','Resultado da rotação'][stage];
    if(stage===0){
      calc.innerHTML=`<h3>Identificação do caso ${caseName()}</h3><p>FB = altura(esquerda) − altura(direita)</p><p><strong>Nó desbalanceado ${rootV}:</strong> FB(${rootV}) = ${guidedEquation(root)}.</p><p><strong>Filho ${right()?'esquerdo':'direito'} analisado ${pivotV}:</strong> FB(${pivotV}) = ${guidedEquation(heavy)}.</p><p class="guided-bad">Caso ${caseName()}: rotação simples à ${op()} no nó ${rootV}.</p>`;
      $('transfer-explanation').textContent=`O nó ${rootV} está desbalanceado e seu filho ${right()?'esquerdo':'direito'}, o nó ${pivotV}, tem FB ${guidedSigned(F(heavy))}. O caso ${caseName()} exige uma rotação simples à ${op()} no nó ${rootV}.`;
    }else if(stage===1){
      calc.innerHTML=`<h3>Rotação à ${op()} no nó ${rootV}</h3><p>O nó ${pivotV} torna-se a nova raiz da subárvore. O nó ${rootV} passa a ser seu filho ${right()?'direito':'esquerdo'}.</p>`;
      $('transfer-explanation').textContent=`A subárvore de raiz 40, destacada em azul, deixa de ser filha ${right()?'direita':'esquerda'} do nó ${pivotV} e passa a ser filha ${right()?'esquerda':'direita'} do nó ${rootV}. Essa transferência preserva a ordem de busca (30 < 40 < 50).`;
    }else{
      calc.innerHTML=`<h3>Recálculo dos fatores de balanceamento</h3><div class="tree-scroll"><table><thead><tr><th scope="col">Nó</th><th scope="col">Altura esq.</th><th scope="col">Altura dir.</th><th scope="col">Cálculo do FB</th></tr></thead><tbody>${guidedPostorder(tree(true)).map(n=>`<tr><th scope="row">${n.v}</th><td>${guidedSigned(H(n.l))}</td><td>${guidedSigned(H(n.r))}</td><td>${guidedEquation(n)}</td></tr>`).join('')}</tbody></table></div><p class="guided-ok">Todos os nós têm FB entre −1 e +1.</p>`;
      $('transfer-explanation').textContent=`A rotação à ${op()} foi concluída. A subárvore de raiz 40 agora é filha ${right()?'esquerda':'direita'} do nó ${rootV}. O equilíbrio foi restaurado e a ordem de busca preservada.`;
    }
  }
  function reset(){cancelAnimationFrame(animationId);running=false;stage=0;render();}
  function rotate(){
    stage=2;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){render();return;}
    running=true;controls();$('transfer-phase').textContent=`Executando rotação à ${op()}`;
    $('transfer-calculation').innerHTML='<p>Reorganizando os nós e transferindo a ligação azul...</p>';
    graph(0);let start=null;
    function tick(now){
      if(start===null)start=now;
      const t=Math.min(1,(now-start)/950), eased=t*t*(3-2*t);
      if(t<1){graph(eased);animationId=requestAnimationFrame(tick);}
      else{running=false;render();}
    }
    animationId=requestAnimationFrame(tick);
  }
  $('transfer-scenario').addEventListener('transfer-selection',()=>{direction=$('case').value==='transfer-left'?'left':'right';reset();});
  $('transfer-run').addEventListener('click',()=>{if(running)return;if(stage===0){stage=1;render();}else if(stage===1)rotate();else reset();});
  $('transfer-prev').addEventListener('click',()=>{if(!running&&stage>0){stage--;render();}});
  $('transfer-reset').addEventListener('click',reset);
  render();
})();
