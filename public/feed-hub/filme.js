/* O filme da página do Feed Hub: um aparelho 3D só atravessa sete cenas presas no palco.
   - A rolagem (normal, sem sequestro) diz em que cena estamos; cada cena nova abre num círculo que nasce atrás do aparelho.
   - A tela do aparelho é um canvas 2D desenhado aqui (nada de print): a história de um pedido só, que anda sozinha no tempo.
   - O aparelho é o mesmo de conceitos/d-site-feed/assets/fone-3d.js (geometria, materiais e luz copiados de lá), com uma aparição só.
   Só roda com a classe "cine" no <html>. Se o 3D falhar ou demorar, window.semFilme() devolve a página em seções comuns, com imagem. */
(() => {
  'use strict';
  const raiz = document.documentElement;
  if (!raiz.classList.contains('cine')) return;
  const $ = (s, e = document) => e.querySelector(s);
  const filme = $('.filme'), palco = $('.palco'), caps = [...palco.querySelectorAll('.cap')], ator = $('.ator'), N = caps.length;
  const txts = caps.map(c => c.querySelector('.cap-txt')), FIM = .3; // FIM: quanto a última cena fica presa antes de a página seguir
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const suave = t => t * t * (3 - 2 * t), sai = t => 1 - Math.pow(1 - clamp(t), 3), mix = (a, b, t) => a + (b - a) * t;
  const volta = t => 1 + 2.7 * Math.pow(clamp(t) - 1, 3) + 1.7 * Math.pow(clamp(t) - 1, 2); // passa um pouco do ponto e assenta
  const GRAU = Math.PI / 180;
  const F = window.filme = { p: 0, ms: 0, quadros: 0 };
  let morto = false, tres = null;
  const desiste = () => { if (morto) return; morto = true; ator.remove(); txts.forEach(t => { t.style.pointerEvents = ''; }); window.semFilme(); };

  // ================= o palco: onde o aparelho fica em cada cena e o círculo que abre a próxima =================
  let PW = 0, PH = 0, topo = 0, passo = 1, vagas = [], W0 = 0, H0 = 0, visivel = true;
  let p = 0, ci = 0, cu = 0, ce = 0;
  function mede() {
    const pr = palco.getBoundingClientRect();
    PW = pr.width; PH = pr.height; topo = filme.getBoundingClientRect().top + scrollY; passo = (filme.offsetHeight - PH) / (N - 1 + FIM);
    vagas = caps.map(c => { const r = c.querySelector('.fone').getBoundingClientRect(); return { x: r.left - pr.left + r.width / 2, y: r.top - pr.top + r.height / 2, h: r.height }; });
    const h = Math.max(...vagas.map(v => v.h)), mudou = Math.abs(h - H0) > .5;
    H0 = h; W0 = h * 1542 / 3323;
    ator.style.width = W0 + 'px'; ator.style.height = H0 + 'px';
    return mudou;
  }
  const posto = new Map();
  const poe = (el, k, v) => { let m = posto.get(el); if (!m) posto.set(el, m = {}); if (m[k] === v) return; m[k] = v; k[0] === '-' ? el.style.setProperty(k, v) : el.style[k] = v; };
  function cena() {
    p = clamp((scrollY - topo) / passo, 0, N - 1);
    // cada passo, na ordem: a cena descansa, o texto dela some (.26 a .36), o círculo abre e o aparelho viaja (.34 a .68),
    // e só então o texto novo entra (.68 a .8). No meio do caminho só existem aparelho e fundo, e o texto fica inteiro em quase metade do passo.
    ci = Math.min(N - 2, Math.floor(p)); const u = p - ci, some = suave(clamp((u - .26) / .1)), vem = suave(clamp((u - .68) / .12));
    cu = clamp((u - .34) / .34); ce = suave(cu);
    const a = vagas[ci], b = vagas[ci + 1], arco = Math.sin(cu * Math.PI);
    const ax = mix(a.x, b.x, ce), ay = mix(a.y, b.y, ce) - arco * PH * .018, as = mix(a.h, b.h, ce) / H0 * (1 + .05 * arco);
    poe(ator, 'transform', `translate3d(${(ax - W0 / 2).toFixed(1)}px,${(ay - H0 / 2).toFixed(1)}px,0) scale(${as.toFixed(4)})`);
    const R = Math.hypot(Math.max(ax, PW - ax), Math.max(ay, PH - ay)) + 30;
    caps.forEach((c, k) => {
      poe(c, 'clipPath', k <= ci ? 'none' : k === ci + 1 && cu > 0 ? `circle(${(R * Math.pow(cu, 1.7)).toFixed(1)}px at ${ax.toFixed(1)}px ${ay.toFixed(1)}px)` : 'circle(0px at 50% 60%)');
      const a = k === ci ? 1 - some : k === ci + 1 ? vem : 0;
      poe(c, '--a', a.toFixed(3)); poe(txts[k], 'pointerEvents', a < .5 ? 'none' : '');
      poe(c, '--u', k === ci + 1 ? vem.toFixed(3) : '1'); poe(c, '--o', k === ci ? some.toFixed(3) : '0');
    });
    F.p = p;
  }
  // pelo teclado: o foco num link de outra cena leva a rolagem até ela
  palco.addEventListener('focusin', e => { const k = caps.indexOf(e.target.closest('.cap')); if (k >= 0 && Math.abs(p - k) > .3 && e.target.matches(':focus-visible')) scrollTo(0, topo + k * passo); });

  // ================= a tela do aparelho: desenhada em 360 x 810, na medida exata dos pontos que ela ocupa =================
  let x, K = 1, c, c2, c3, x1, x2, x3, tex, telaNova = true, telaSuja = true, vivoTela = false, DT = 1 / 60, frente = true, pintou = 0;
  const im = {};
  const C = { tinta: '#15171C', mudo: '#686D76', fundo: '#F2F2F4', verde: '#3F998B', verdeE: '#1F4D45', ouro: '#C8923C', creme: '#F4EFE4', lume: '#263B35' };
  const f = (peso, t) => `${peso} ${t}px Barlow,system-ui,sans-serif`;
  if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (a, b, w, h) { this.rect(a, b, w, h); };
  const cx = (X, Y, W, H, r, fundo, traco, lw) => { x.beginPath(); x.roundRect(X, Y, W, H, r); if (fundo) { x.fillStyle = fundo; x.fill(); } if (traco) { x.strokeStyle = traco; x.lineWidth = lw || 1; x.stroke(); } };
  const tx = (s, X, Y, fonte, cor, al) => { x.font = fonte; x.fillStyle = cor; x.textAlign = al || 'left'; x.fillText(s, X, Y); };
  const ln = (pts, cor, lw) => { x.beginPath(); pts.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.strokeStyle = cor; x.lineWidth = lw || 1.6; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); };
  const bola = (X, Y, r, fundo, traco, lw) => { x.beginPath(); x.arc(X, Y, r, 0, 7); if (fundo) { x.fillStyle = fundo; x.fill(); } if (traco) { x.strokeStyle = traco; x.lineWidth = lw || 1.5; x.stroke(); } };
  const sombra = (b, oy, cor) => { x.shadowColor = cor || 'transparent'; x.shadowBlur = (b || 0) * K; x.shadowOffsetY = (oy || 0) * K; }; // a sombra do canvas não acompanha a escala: vai em pontos
  const visto = (X, Y, t, cor, lw) => ln([[X - t, Y], [X - t * .3, Y + t * .7], [X + t, Y - t * .7]], cor, lw);

  function barra(hora, cor) {
    if (hora) tx(hora, 30, 38, f(700, 14.5), cor);
    cx(304, 26, 25, 13, 4, null, cor, 1.4); cx(306.5, 28.5, 15, 8, 2, cor);
  }

  // ---- tela de bloqueio, com os avisos caindo ----
  function aviso(y, modulo, titulo, linhas, a) {
    const h = 50 + linhas.length * 18;
    if (a <= 0) return h;
    const e = volta(a), s = .74 + .26 * e;
    x.save(); x.globalAlpha = Math.min(1, a * 1.8); x.translate(180, y + (1 - e) * -50); x.scale(s, s); x.translate(-180, 0);
    sombra(22, 10, 'rgba(0,0,0,.6)'); cx(14, 0, 332, h, 20, '#F6F4EE'); sombra();
    avisoMiolo(modulo, titulo, linhas);
    x.restore();
    return h;
  }
  function avisoMiolo(modulo, titulo, linhas) {
    x.save(); x.beginPath(); x.roundRect(26, 13, 36, 36, 10); x.clip(); x.fillStyle = '#0A0A09'; x.fillRect(26, 13, 36, 36); if (im.icone) x.drawImage(im.icone, 26, 13, 36, 36); x.restore();
    tx('Feed Hub · ' + modulo, 73, 26, f(600, 11.5), 'rgba(22,21,20,.62)'); tx('agora', 332, 26, f(600, 11.5), 'rgba(22,21,20,.62)', 'right');
    tx(titulo, 73, 45, f(700, 15), '#161514');
    linhas.forEach((l, i) => tx(l, 73, 63 + i * 18, f(500, 13.5), 'rgba(22,21,20,.84)'));
  }
  function bloqueio(hora, dia, avisos, rel = 1) {
    x.fillStyle = '#0A0908'; x.fillRect(0, 0, 360, 810);
    const g = x.createRadialGradient(180, 900, 20, 180, 900, 480);
    g.addColorStop(0, 'rgba(255,150,10,.95)'); g.addColorStop(.5, 'rgba(232,104,0,.42)'); g.addColorStop(1, 'rgba(232,104,0,0)');
    x.fillStyle = g; x.fillRect(0, 400, 360, 410);
    const g2 = x.createRadialGradient(40, 60, 10, 40, 60, 420); // papel de parede liso: só duas luzes, sem malha
    g2.addColorStop(0, 'rgba(255,163,0,.16)'); g2.addColorStop(1, 'rgba(255,163,0,0)');
    x.fillStyle = g2; x.fillRect(0, 0, 360, 480);
    barra('', '#fff');
    if (rel > 0) { x.globalAlpha = rel; tx(hora, 180, 172, f(800, 104), '#fff', 'center'); tx(dia, 180, 208, f(500, 19), 'rgba(255,255,255,.86)', 'center'); x.globalAlpha = 1; }
    let y = 248; avisos.forEach(n => { y += aviso(y, ...n) + 8; });
    cx(130, 792, 100, 5, 3, 'rgba(255,255,255,.78)');
  }

  // ---- o aviso cresce e vira a conversa. Nada se funde: o relógio some antes de o cartão chegar nele, e dentro do cartão
  //      (opaco) a conversa sobe empurrando o miolo do aviso para fora pelo topo. Qualquer quadro pausado é legível e cheio. ----
  const AV0 = ['Atendimento', 'Lia Ventora', ['Olá! Vocês fazem cadernos', 'para presente?']];
  function abreAviso(tt) {
    const e = suave(clamp((tt - .05) / .8)), X = mix(14, 0, e), Y = mix(248, 0, e), Wd = mix(332, 360, e), Hh = mix(86, 810, e);
    bloqueio('22:47', 'sábado', [], Math.pow(1 - clamp(tt / .18), 2));
    x.fillStyle = `rgba(0,0,0,${(.5 * e).toFixed(3)})`; x.fillRect(0, 0, 360, 810);
    sombra(22, 10, 'rgba(0,0,0,.6)'); cx(X, Y, Wd, Hh, mix(20, 2, e), '#F6F4EE'); sombra();
    x.save(); x.beginPath(); x.roundRect(X, Y, Wd, Hh, mix(20, 2, e)); x.clip();
    const sobe = 86 * suave(clamp(tt / .3));
    x.drawImage(c2, 0, 0, c2.width, Hh * 360 / Wd * K, X, Y + 86 - sobe, Wd, Hh);
    if (sobe < 86) { x.translate(X - 14, Y - sobe); avisoMiolo(...AV0); }
    x.restore(); x.globalAlpha = 1;
  }

  // ---- a conversa: as mensagens chegam uma a uma e o Agente deixa a nota com o resumo.
  //      O miolo é desenhado 25% maior (SC): lê melhor no aparelho pequeno e enche a tela. ----
  const SC = 1.25, LW = 360 / SC;
  const MSG = [['c', 'Lia Ventora', ['Olá! Vocês fazem cadernos', 'para presente?']], ['a', 'Agente Lume', ['Oi, Lia! Fazemos sim. Você', 'prefere capa azul ou verde?']], ['c', 'Lia Ventora', ['Azul! Preciso de dois para sexta.']], ['a', 'Agente Lume', ['Anotado! A equipe confirma', 'a entrega com você.']]];
  function balao(y, [lado, nome, linhas], a) {
    const ag = lado === 'a', h = 56 + 22 * linhas.length, e = sai(a);
    x.font = f(500, 15.5);
    const w = Math.max(150, ...linhas.map(l => x.measureText(l).width)) + 30, X = ag ? LW - 10 - w : 10, ox = ag ? LW - 10 : 10, s = .86 + .14 * e;
    x.save(); x.globalAlpha = Math.min(1, a * 1.7); x.translate(ox, y + h + (1 - e) * 18); x.scale(s, s); x.translate(-ox, -(y + h));
    sombra(8, 2, 'rgba(40,60,58,.2)'); cx(X, y, w, h, 16, ag ? '#E7F2F0' : '#fff'); sombra();
    tx(nome, X + 15, y + 24, f(600, 11.5), ag ? '#2F7F73' : C.mudo);
    linhas.forEach((l, i) => tx(l, X + 15, y + 47 + i * 22, f(500, 15.5), C.tinta));
    tx('22:47', X + w - (ag ? 34 : 15), y + h - 13, f(500, 11), C.mudo, 'right');
    if (ag) visto(X + w - 22, y + h - 17, 5, '#2F7F73', 1.5);
    x.restore();
  }
  function digitando(y, d) {
    const a = Math.min(1, d * 8, (1 - d) * 8);
    x.save(); x.globalAlpha = a; cx(LW - 74, y, 64, 38, 16, '#E7F2F0');
    for (let i = 0; i < 3; i++) { x.globalAlpha = a * (.35 + .65 * Math.max(0, Math.sin(st.T * 8 - i * .9))); bola(LW - 54 + i * 12, y + 19, 3.4, '#2F7F73'); }
    x.restore();
  }
  const RES = ['Lia quer 2 cadernos azuis', 'para presente.', 'Prazo: sexta-feira.', 'Próximo passo: confirmar a', 'entrega e enviar as opções.'];
  function nota(y, a) {
    const e = sai(a), h = 194, w = LW - 20, m = LW / 2, d = 10 + w;
    x.save(); x.globalAlpha = Math.min(1, a * 1.7); x.translate(m, y + h + (1 - e) * 22); x.scale(.9 + .1 * e, .9 + .1 * e); x.translate(-m, -(y + h));
    sombra(18, 6, 'rgba(120,60,10,.28)'); cx(10, y, w, h, 16, '#FBF3EA'); sombra();
    x.save(); x.beginPath(); x.roundRect(10, y, w, h, 16); x.clip(); x.fillStyle = '#B8641A'; x.fillRect(10, y, 4.5, h); x.restore();
    x.setLineDash([5, 4]); cx(10, y, w, h, 16, null, '#C9772B', 1.2); x.setLineDash([]);
    cx(28, y + 20, 11, 9, 2, null, '#B8641A', 1.5); x.beginPath(); x.arc(33.5, y + 20, 3.4, Math.PI, 0); x.strokeStyle = '#B8641A'; x.lineWidth = 1.5; x.stroke();
    tx('Nota interna', 46, y + 29, f(600, 12.5), '#5E4630');
    x.font = f(700, 11.5); const cw = x.measureText('Só a equipe vê').width + 18;
    cx(d - 14 - cw, y + 14, cw, 22, 11, '#F6DCC3'); tx('Só a equipe vê', d - 14 - cw / 2, y + 29.5, f(700, 11.5), '#A8540F', 'center');
    tx('Resumo do Agente', 28, y + 62, f(700, 17), C.tinta);
    RES.forEach((l, i) => tx(l, 28, y + 88 + i * 22, f(500, 15.5), C.tinta));
    if (a < 1) { x.globalAlpha = (1 - a) * .9; cx(7, y - 3, w + 6, h + 6, 18, null, '#FFA300', 3); }
    x.restore();
  }
  function conversa() {
    const v = st.v;
    x.fillStyle = '#CFD9D8'; x.fillRect(0, 0, 360, 810);
    x.fillStyle = 'rgba(255,255,255,.4)'; for (let j = 110, k = 0; j < 810; j += 26, k++) for (let i = 8 + (k % 2) * 13; i < 360; i += 26) x.fillRect(i, j, 2, 2);
    x.save(); x.beginPath(); x.rect(0, 97, 360, 643); x.clip(); x.translate(0, 97); x.scale(SC, SC);
    let y = 10 - sai(v.nota || 0) * 142;
    MSG.forEach((m, i) => {
      const a = v['m' + (i + 1)] || 0, d = v['d' + (i + 1)] || 0;
      if (d > 0 && d < 1 && a <= 0) digitando(y, d);
      if (a > 0) balao(y, m, a);
      y += 66 + 22 * m[2].length;
    });
    if (v.nota > 0) nota(y, v.nota);
    x.restore();
    x.fillStyle = '#EEF1F1'; x.fillRect(0, 0, 360, 97); x.fillStyle = 'rgba(0,0,0,.09)'; x.fillRect(0, 96, 360, 1);
    barra('22:47', C.tinta);
    ln([[27, 62], [20, 69], [27, 76]], C.tinta, 1.8); ln([[20, 69], [36, 69]], C.tinta, 1.8);
    bola(72, 69, 20, '#DDE2E3'); tx('LI', 72, 73.5, f(700, 12.5), C.tinta, 'center');
    tx('Lia Ventora', 102, 66, f(700, 17.5), C.tinta); tx('(11) 90000-0001 · Em atendimento', 102, 84, f(500, 12.5), C.mudo);
    sombra(10, 3, 'rgba(40,60,58,.2)'); cx(10, 748, 340, 48, 24, '#fff'); sombra();
    ln([[30, 772], [42, 772]], C.mudo, 1.6); ln([[36, 766], [36, 778]], C.mudo, 1.6);
    tx('Responder a Lia...', 58, 777, f(500, 15), '#8A8F96'); bola(326, 772, 21, C.verde);
    cx(322.5, 762, 7, 12, 3.5, '#fff'); x.beginPath(); x.arc(326, 771, 6.5, 0, Math.PI); x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.stroke(); ln([[326, 777.5], [326, 782]], '#fff', 1.5);
  }

  // ---- o casco do app com a marca de demonstração ----
  function cabeca(hora) {
    x.fillStyle = '#F7F7F8'; x.fillRect(0, 0, 360, 97); x.fillStyle = 'rgba(0,0,0,.09)'; x.fillRect(0, 96, 360, 1);
    barra(hora, C.tinta);
    cx(18, 53, 30, 30, 8, C.verde); tx('LD', 33, 73, f(700, 12.5), '#fff', 'center');
    tx('Lume de Papel', 58, 74.5, f(700, 17.5), C.tinta);
  }
  const NAV = ['Início', 'Instagram', 'CRM', 'Atendimento', 'Mais'], NAVX = [38, 106, 178, 250, 324];
  function rodape(ativo, selo, cor = C.verde, fundo = '#fff') {
    x.fillStyle = fundo; x.fillRect(0, 738, 360, 72); x.fillStyle = 'rgba(0,0,0,.1)'; x.fillRect(0, 738, 360, 1);
    NAV.forEach((n, i) => {
      const X = NAVX[i], on = n === ativo, cor = on ? C.tinta : '#7A7F87', Y = 764;
      if (on) cx(X - 15, 738, 30, 3, 1.5, cor);
      if (i === 0) { ln([[X - 8, Y], [X, Y - 7], [X + 8, Y]], cor); ln([[X - 6, Y - 1], [X - 6, Y + 7], [X + 6, Y + 7], [X + 6, Y - 1]], cor); }
      else if (i === 1) { cx(X - 8, Y - 8, 16, 16, 5, null, cor, 1.6); bola(X, Y, 3.6, null, cor, 1.6); }
      else if (i === 2) [[-8, -8], [1, -8], [-8, 1], [1, 1]].forEach(q => cx(X + q[0], Y + q[1], 7, 7, 2, null, cor, 1.6));
      else if (i === 3) { cx(X - 8, Y - 7, 16, 12, 3, null, cor, 1.6); ln([[X - 4, Y + 5], [X - 4, Y + 9], [X, Y + 5]], cor); }
      else { ln([[X - 7, Y], [X + 7, Y]], cor); ln([[X, Y - 7], [X, Y + 7]], cor); }
      tx(n, X, 790, f(on ? 700 : 600, 11.5), cor, 'center');
    });
    if (selo > 0) { x.save(); x.globalAlpha = selo; bola(NAVX[1] + 10, 754, 8, C.verde, '#fff', 1.5); tx('1', NAVX[1] + 10, 758, f(700, 10.5), '#fff', 'center'); x.restore(); }
  }

  // ---- o funil: a conversa vira oportunidade, quem sumiu ganha acompanhamento e a proposta sai em PDF ----
  function chip(X, Y, s, fundo, cor) { x.font = f(600, 12.5); const w = x.measureText(s).width + 20; cx(X, Y, w, 26, 13, fundo); tx(s, X + 10, Y + 17.5, f(600, 12.5), cor); return w; }
  function cartao(X, Y, nome, linha, rot, fundoChip, corChip, lev) {
    x.save();
    if (lev) { x.translate(X + 142, Y + 61); x.rotate(lev * 2.4 * GRAU); x.scale(1 + lev * .04, 1 + lev * .04); x.translate(-X - 142, -Y - 61 - lev * 10); }
    sombra(lev ? 26 : 7, lev ? 14 : 2, lev ? 'rgba(20,30,40,.34)' : 'rgba(20,30,40,.13)'); cx(X, Y, 284, 122, 11, '#fff'); sombra();
    tx(nome, X + 16, Y + 31, f(700, 17.5), C.tinta);
    ln([[X + 17, Y + 52], [X + 31, Y + 52]], C.mudo, 1.5); ln([[X + 26, Y + 47], [X + 31, Y + 52], [X + 26, Y + 57]], C.mudo, 1.5);
    tx(linha, X + 41, Y + 57, f(500, 14.5), C.mudo);
    x.fillStyle = '#E6E7EA'; x.fillRect(X + 16, Y + 74, 252, 1);
    chip(X + 16, Y + 85, rot, fundoChip, corChip);
    bola(X + 232, Y + 98, 7, null, '#8B9098', 1.4); ln([[X + 232, Y + 94.5], [X + 232, Y + 98], [X + 235, Y + 98]], '#8B9098', 1.3); tx('hoje', X + 244, Y + 102.5, f(600, 12.5), '#8B9098');
    x.restore();
  }
  function coluna(X, titulo, n, cor) {
    cx(X, 208, 300, 516, 18, '#E6E7EB');
    bola(X + 24, 236, 8, null, cor, 2.2); tx(titulo, X + 42, 242, f(700, 16.5), C.tinta);
    x.font = f(700, 16.5); const w = x.measureText(titulo).width; cx(X + 50 + w, 226, 24, 21, 7, '#fff'); tx('' + n, X + 62 + w, 241.5, f(700, 12.5), C.tinta, 'center');
  }
  function funil() {
    const v = st.v, f1 = sai(v.f1 || 0), f2 = v.f2 || 0, f3 = v.f3 || 0, b = suave(f3), des = b * 312;
    x.fillStyle = C.fundo; x.fillRect(0, 0, 360, 810);
    cx(16, 108, 96, 38, 10, '#fff', '#DADBE0'); tx('Contatos', 64, 132, f(600, 14.5), C.tinta, 'center');
    tx('Radar', 150, 132, f(500, 14.5), C.mudo, 'center'); tx('Relatórios', 228, 132, f(500, 14.5), C.mudo, 'center'); tx('Ativ', 318, 132, f(500, 14.5), C.mudo, 'center');
    x.fillStyle = '#E2E3E7'; x.fillRect(16, 158, 328, 1);
    // as etapas: a caixa do realce anda junto com o cartão
    cx(mix(16, 162, b), 168, mix(140, 104, b), 30, 9, '#fff', '#DADBE0');
    const n0 = (v.f1 > .5 ? 2 : 1) - (f3 > .5 ? 1 : 0), n1 = f3 > .5 ? 1 : 0;
    tx('Novo contato  ' + n0, 28, 188, f(b < .5 ? 700 : 500, 13.5), b < .5 ? C.tinta : C.mudo); tx('Proposta  ' + n1, 174, 188, f(b >= .5 ? 700 : 500, 13.5), b >= .5 ? C.tinta : C.mudo); tx('Pedido  0', 284, 188, f(500, 13.5), C.mudo);
    coluna(16 - des, 'Novo contato', n0, '#9AA0A8'); coluna(328 - des, 'Proposta', n1, C.verde);
    if (f3 < 1) { x.save(); x.globalAlpha = .9 * (1 - f3); x.setLineDash([6, 5]); cx(336 - des, 260, 284, 122, 11, null, '#B4B8BF', 1.4); x.restore(); x.setLineDash([]); }
    // Nina: parou de responder, ganha o acompanhamento automático
    const ny = 260 + 132 * f1 * (1 - b);
    cartao(24 - des, ny, 'Nina Alvore', 'Chamar de volta', f2 > .5 ? 'Acompanhamento automático' : 'Parou de responder', f2 > .5 ? '#DDF0EC' : '#F6E4D2', f2 > .5 ? C.verdeE : '#9A5210');
    if (f2 > 0 && f2 < 1) { x.save(); x.globalAlpha = Math.sin(f2 * Math.PI) * .9; cx(21 - des, ny - 3, 290, 128, 13, null, C.verde, 2.5); x.restore(); }
    // Lia: chega da conversa e depois anda para Proposta (o quadro corre por baixo, o cartão fica na mão)
    if (v.f1 > 0) {
      x.save(); x.globalAlpha = Math.min(1, v.f1 * 2); x.translate(0, (1 - f1) * -40);
      cartao(24, 260, 'Lia Ventora', f3 > .55 ? '2 cadernos azuis para sexta' : 'Enviar opções de cadernos', f3 > .55 ? 'Proposta em PDF enviada' : 'Veio do atendimento', f3 > .55 ? C.verde : '#E8EAED', f3 > .55 ? '#fff' : '#4A4F57', Math.sin(f3 * Math.PI));
      x.restore();
    }
    cabeca('09:12'); rodape('CRM', 0);
  }

  // ---- aprovar: a peça chega, o dedo aprova, a Feed publica ----
  function aprovar() {
    const v = st.v, a1 = sai(v.a1 || 0), a2 = v.a2 || 0, a3 = v.a3 || 0, ok = a3 > 0, Y = 112 + (1 - a1) * 640, ap = Math.sin(a2 * Math.PI) * (ok ? 0 : 1);
    x.fillStyle = C.fundo; x.fillRect(0, 0, 360, 810);
    x.save(); x.beginPath(); x.rect(0, 97, 360, 641); x.clip();
    sombra(14, 4, 'rgba(20,30,40,.12)'); cx(16, Y, 328, 498, 18, '#fff'); sombra();
    x.letterSpacing = '1.3px';
    x.font = f(700, 11.5); const s = ok ? 'APROVADO' : 'AGUARDANDO VOCÊ', w = x.measureText(s).width + 36;
    cx(30, Y + 16, w, 28, 14, ok ? C.verde : '#E4F2EF', ok ? null : '#9CCFC5', 1.2);
    if (ok) visto(44, Y + 31, 4.2, '#fff', 1.8); else bola(44, Y + 30, 3, C.verde);
    tx(s, 54, Y + 34, f(700, 11.5), ok ? '#fff' : C.verdeE);
    x.letterSpacing = '0px';
    tx('Instagram', 330, Y + 34, f(600, 12.5), C.mudo, 'right');
    x.save(); x.beginPath(); x.roundRect(30, Y + 56, 300, 300, 12); x.clip(); x.fillStyle = '#B98A55'; x.fillRect(30, Y + 56, 300, 300);
    if (im.post) x.drawImage(im.post, 0, im.post.height * .05, im.post.width, im.post.width, 30, Y + 56, 300, 300);
    if (ok) { x.fillStyle = `rgba(31,77,69,${.42 * a3})`; x.fillRect(30, Y + 56, 300, 300); }
    x.restore();
    if (ok) { const e = volta(a3); x.save(); x.globalAlpha = Math.min(1, a3 * 2); x.translate(180, Y + 206); x.scale(e, e); sombra(20, 8, 'rgba(0,0,0,.35)'); bola(0, 0, 36, '#fff'); sombra(); visto(-1, 1, 14, C.verde, 5); x.restore(); }
    x.letterSpacing = '1.3px'; tx('VAI AO AR', 30, Y + 384, f(700, 11), C.mudo); x.letterSpacing = '0px';
    tx('quinta-feira, 14:00', 30, Y + 408, f(600, 17), C.tinta);
    x.save(); x.translate(180, Y + 451); x.scale(1 - ap * .04, 1 - ap * .04);
    cx(-150, -25, 300, 50, 12, ok ? '#E4F2EF' : ap > 0 ? '#337E72' : C.verde);
    tx(ok ? 'Aprovado. A Feed publica.' : 'Aprovar post e horário', 0, 5.5, f(700, 16), ok ? C.verdeE : '#fff', 'center');
    x.restore();
    if (a2 > 0 && a2 < 1) { x.save(); x.globalAlpha = (1 - a2) * .5; bola(214, Y + 455, 12 + a2 * 46, '#fff'); x.restore(); }
    x.restore();
    cabeca('09:12'); rodape('Instagram', 1 - a3);
  }

  // ---- a marca: a plataforma veste a marca do cliente. Depois da logo dela, entra o Início com a cor, a logo e o conteúdo dela. ----
  function marca() {
    const v = st.v, b1 = v.b1 || 0, b2 = v.b2 || 0, e2 = suave(clamp(b2 / .3)), em = (i, d = .24) => clamp((b2 - .14 - i * .12) / d);
    x.fillStyle = '#0A0908'; x.fillRect(0, 0, 360, 810);
    const g = x.createRadialGradient(180, 400, 10, 180, 400, 330); g.addColorStop(0, 'rgba(255,150,10,.34)'); g.addColorStop(1, 'rgba(232,104,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 360, 810);
    if (im.hub) x.drawImage(im.hub, 70, 380, 220, 220 * im.hub.height / im.hub.width);
    barra('09:12', '#fff');
    if (b1 <= 0) return;
    x.save(); x.beginPath(); x.arc(180, 400, sai(b1) * 760, 0, 7); x.clip();
    x.fillStyle = C.creme; x.fillRect(0, 0, 360, 810);
    let a = em(0);
    if (a > 0) { // a saudação
      x.save(); x.globalAlpha = a; x.translate(0, (1 - sai(a)) * 20);
      x.letterSpacing = '1.4px'; tx('SEGUNDA-FEIRA, 09:12', 20, 134, f(700, 11.5), '#7A7466'); x.letterSpacing = '0px';
      tx('Bom dia, Lume de Papel.', 20, 164, f(700, 23), C.lume); tx('O que precisa de você vem primeiro.', 20, 188, f(500, 14.5), '#5D6660');
      x.restore();
    }
    a = em(1, .28);
    if (a > 0) { // o cartão principal, na cor da marca
      const e = volta(a), s = .9 + .1 * e;
      x.save(); x.globalAlpha = Math.min(1, a * 1.7); x.translate(180, 306 + (1 - sai(a)) * 36); x.scale(s, s); x.translate(-180, -306);
      sombra(22, 10, 'rgba(38,59,53,.32)'); cx(20, 208, 320, 196, 20, C.lume); sombra();
      bola(40, 236, 3.5, C.ouro); x.letterSpacing = '1.3px'; tx('PRECISA DA SUA ATENÇÃO', 52, 240, f(700, 11.5), C.ouro); x.letterSpacing = '0px';
      tx('Lia Ventora quer 2 cadernos', 36, 272, f(700, 19), C.creme); tx('azuis para sexta.', 36, 296, f(700, 19), C.creme);
      tx('O Agente já deixou o resumo pronto.', 36, 322, f(500, 14), 'rgba(244,239,228,.8)');
      cx(36, 342, 288, 44, 12, C.ouro); tx('Abrir a conversa', 180, 369.5, f(700, 15), '#1B2A25', 'center');
      x.restore();
    }
    a = em(2, .28);
    if (a > 0) { // os números do dia
      x.save(); x.globalAlpha = a; x.translate(0, (1 - sai(a)) * 30);
      cx(20, 420, 320, 142, 18, '#FBF8F1', 'rgba(38,59,53,.16)', 1); x.fillStyle = 'rgba(38,59,53,.14)'; x.fillRect(180, 436, 1, 110);
      [[36, 'PEÇAS NO HUB', 'vai ao ar quinta'], [196, 'PROPOSTAS', 'em PDF, enviada']].forEach(([X, k, l]) => {
        x.letterSpacing = '1.2px'; tx(k, X, 452, f(700, 11), '#7A7466'); x.letterSpacing = '0px';
        tx('1', X, 500, f(800, 40), C.lume); tx(l, X, 530, f(500, 13.5), '#5D6660');
      });
      x.restore();
    }
    ['Métricas do site', 'Solicitações e financeiro'].forEach((m, i) => { // e o resto da plataforma, uma linha por vez
      const a = em(3 + i * .6, .26), Y = 578 + i * 70;
      if (a <= 0) return;
      x.save(); x.globalAlpha = a; x.translate((1 - sai(a)) * 40, 0);
      cx(20, Y, 320, 58, 14, '#FBF8F1', 'rgba(38,59,53,.16)', 1); cx(34, Y + 18, 22, 22, 7, null, C.ouro, 1.6);
      tx(m, 70, Y + 35, f(600, 16), C.lume); ln([[318, Y + 23], [324, Y + 29], [318, Y + 35]], 'rgba(38,59,53,.5)', 1.7);
      x.restore();
    });
    // a logo sai do centro e assenta no cabeçalho
    const lw = mix(250, 168, e2);
    if (im.lume) x.drawImage(im.lume, mix(55, 20, e2), mix(378, 60, e2), lw, lw * 104 / 609);
    if (e2 > 0) { x.fillStyle = `rgba(38,59,53,${(.13 * e2).toFixed(3)})`; x.fillRect(0, 104, 360, 1); }
    barra('09:12', C.lume);
    a = em(1.5, .3);
    if (a > 0) { x.save(); x.translate(0, (1 - sai(a)) * 76); rodape('Início', 0, C.ouro, '#FBF8F1'); x.restore(); }
    x.restore();
  }

  // ---- a história: o que acontece na tela, no tempo; a rolagem só diz até onde ela pode ir ----
  const st = { tela: 'lock0', de: null, tt: 1, modo: '', v: {}, ant: {}, aberto: false, T: 0 };
  const ORDEM = ['lock0', 'chat', 'funil', 'aprovar', 'lock5', 'marca'];
  let miolo = true, foto = false; // miolo: o conteúdo da tela mudou. foto: a tela que sai já está congelada no c3
  function ev(k, cond, dur) { const a = st.v[k] || 0, b = clamp(a + (cond ? DT / dur : -DT / .22)); if (b !== a) { st.v[k] = b; telaSuja = vivoTela = miolo = true; } return b; }
  const borda = k => { const a = st.ant[k] || 0, b = st.v[k] || 0; st.ant[k] = b; return a < .5 && b >= .5; };
  // q: o aparelho vira e a tela troca no meio do caminho, com o círculo já aberto
  const alvoDe = q => q < .2 && !st.aberto ? 'lock0' : q < 2.5 ? 'chat' : q < 3.5 ? 'funil' : q < 4.5 ? 'aprovar' : q < 5.5 ? 'lock5' : 'marca';
  function historia(dt) {
    DT = dt; st.T += dt;
    const v = st.v, q = p, na = t => st.tela === t && st.tt >= 1 && frente, com = (k, t, pm) => q >= pm && (v[k] > 0 || na(t));
    const alvo = alvoDe(q);
    if (alvo !== st.tela && st.tt >= 1) {
      if (!frente) { st.tela = alvo; telaSuja = miolo = true; } // de costas, no meio do giro inteiro, a tela troca escondida
      else if (!tres.girando()) { // de frente a troca é um gesto do app; se o giro inteiro acabou de começar, espera ele dar as costas
        const a = ORDEM.indexOf(st.tela), b = ORDEM.indexOf(alvo);
        st.de = st.tela; st.tt = 0; foto = false; st.modo = st.tela === 'lock0' ? 'aviso' : st.tela === 'lock5' && b > a ? 'sobe' : b > a ? 'cobre' : 'descobre';
        st.tela = alvo; telaSuja = miolo = true;
      }
    }
    if (st.tt < 1) { st.tt = Math.min(1, st.tt + dt / (st.modo === 'aviso' ? .85 : .5)); telaSuja = vivoTela = true; }
    const pressa = p > 1.25 ? .45 : 1; // quem já passou da cena não espera a conversa inteira
    ev('i0', st.tela === 'lock0', .8); ev('n0', v.i0 >= 1, .55);
    if (ev('h0', v.n0 >= 1, 1.6) >= 1) st.aberto = true;
    ev('m1', st.tela !== 'lock0' && (st.tt > .55 || st.modo !== 'aviso'), .45);
    ev('d2', v.m1 >= 1, .9 * pressa); ev('m2', v.d2 >= 1, .4); ev('w3', v.m2 >= 1, .7 * pressa); ev('m3', v.w3 >= 1, .4); ev('d4', v.m3 >= 1 && q >= .5, .9 * pressa); ev('m4', v.d4 >= 1, .4);
    ev('nota', v.m4 >= 1 && q >= 1.5, .6);
    ev('f0', com('f0', 'funil', 2.5), .35); ev('f1', v.f0 >= 1, .6); ev('fw', v.f1 >= 1, .9); ev('f2', v.fw >= 1, .5); ev('fx', v.f2 >= 1, .9); ev('f3', v.fx >= 1, 1.05);
    ev('a1', com('a1', 'aprovar', 3.5), .6); ev('aw', v.a1 >= 1, 1.1); ev('a2', v.aw >= 1, .32); ev('a3', v.a2 >= 1, .55);
    ev('k0', com('k0', 'lock5', 4.5), .3); ev('k1', v.k0 >= 1, .5); ev('kw', v.k1 >= 1, .55); ev('k2', v.kw >= 1, .5); ev('kx', v.k2 >= 1, .55); ev('k3', v.kx >= 1, .5);
    ev('b0', q >= 5.5 && (v.b0 > 0 || (st.tela === 'marca' && frente)), .3); ev('b1', v.b0 >= 1, .35); ev('bw', v.b1 >= 1, .05); ev('b2', v.bw >= 1, 1.2); // a marca não espera o gesto acabar
    if (['n0', 'k1', 'k2', 'k3'].map(borda).some(Boolean) && tres) tres.tranco(); // o aviso chega e o aparelho sente
  }
  function desenha(t) {
    const v = st.v;
    if (t === 'lock0') bloqueio('22:47', 'sábado', [[...AV0, v.n0 || 0]]);
    else if (t === 'chat') conversa();
    else if (t === 'funil') funil();
    else if (t === 'aprovar') aprovar();
    else if (t === 'lock5') bloqueio('09:12', 'segunda-feira', [['Atendimento', 'Lia Ventora', ['O Agente deixou o resumo pronto:', '2 cadernos azuis para sexta.'], v.k1 || 0], ['Instagram', '1 peça aguarda sua aprovação', ['Aprovou, a Feed publica.', 'Leva menos de um minuto.'], v.k2 || 0], ['Funil', 'Nina Alvore parou de responder', ['Hora de chamar de volta.', 'A mensagem já está pronta.'], v.k3 || 0]]);
    else marca();
  }
  function tela(ctx, t) { x = ctx; x.setTransform(K, 0, 0, K, 0, 0); x.globalAlpha = 1; x.textBaseline = 'alphabetic'; desenha(t); x.setTransform(1, 0, 0, 1, 0, 0); }
  // Toda troca de tela é opaca (uma tela desliza por cima da outra, ou o aviso cresce): não existe quadro com duas telas fundidas.
  // A tela que sai é desenhada uma vez só (foto) e a que entra só é redesenhada quando o conteúdo dela muda (miolo).
  function pinta() {
    const L = c.width, A = c.height;
    if (st.tt < 1 && st.de) {
      const e = sai(st.tt), m = st.modo;
      if (miolo) tela(x2, st.tela);
      x = x1; x.globalAlpha = 1;
      if (m === 'aviso') { x.setTransform(K, 0, 0, K, 0, 0); abreAviso(st.tt); x.setTransform(1, 0, 0, 1, 0, 0); }
      else {
        if (!foto) { tela(x3, st.de); foto = true; x = x1; }
        const fio = X => { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(X - 5 * K, 0, 5 * K, A); };
        if (m === 'sobe') { x.drawImage(c2, 0, 0); x.drawImage(c3, 0, -e * A * 1.02); }
        else if (m === 'cobre') { x.drawImage(c3, 0, 0); fio((1 - e) * L); x.drawImage(c2, (1 - e) * L, 0); }
        else { x.drawImage(c2, 0, 0); fio(e * L); x.drawImage(c3, e * L, 0); }
      }
    } else tela(x1, st.tela);
    miolo = false;
    tex.needsUpdate = telaNova = true; telaSuja = false;
  }

  // ================= os quadros =================
  let pedido = false, antes = 0, yAntes = scrollY, velRol = 0;
  const mira = { tx: 0, ty: 0 };
  function pede() { if (!pedido && !morto) { pedido = true; requestAnimationFrame(quadro); } }
  function quadro(t) {
    pedido = false;
    if (morto) return;
    const dt = antes ? Math.min((t - antes) / 1000, .05) : 1 / 60; antes = t;
    velRol += ((scrollY - yAntes) / dt - velRol) * .3; yAntes = scrollY;
    if (Math.abs(velRol) < 2) velRol = 0;
    const t0 = performance.now();
    cena();
    let vivo = velRol !== 0;
    if (tres && visivel) {
      vivoTela = false;
      if (tres.passo(dt)) vivo = true;
      historia(dt);
      if (vivoTela) vivo = true;
      if (telaSuja && (velRol === 0 || t - pintou > 30)) { pinta(); pintou = t; } // rolando, a tela do aparelho redesenha a 30 por segundo
      else if (telaSuja) vivo = true;
      tres.desenha();
    }
    F.ms += performance.now() - t0; F.quadros++;
    if (vivo) pede(); else antes = 0;
  }
  mede(); cena();
  addEventListener('scroll', pede, { passive: true });
  const remede = () => { if (morto) return; if (mede() && tres) tres.mede(); posto.clear(); pede(); };
  addEventListener('resize', remede); addEventListener('load', remede);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remede);
  new IntersectionObserver(es => { visivel = es[es.length - 1].isIntersecting; if (visivel) pede(); }).observe(palco);
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !visivel) return; mira.ty = (e.clientX / innerWidth - .5) * 11; mira.tx = (e.clientY / innerHeight - .5) * -6; pede(); }, { passive: true });

  // ================= o aparelho 3D (o mesmo da home) =================
  const demora = setTimeout(() => { if (!tres) desiste(); }, 9000); // ponytail: rede lenta volta para a versão em seções e não tenta de novo; religar se aparecer queixa
  (async () => {
    let T, RoomEnvironment, RoundedBoxGeometry, junta, renderer;
    const gl = document.createElement('canvas');
    try {
      [T, { RoomEnvironment }, { RoundedBoxGeometry }, { mergeGeometries: junta }] = await Promise.all([
        import('three'), import('three/addons/environments/RoomEnvironment.js'),
        import('three/addons/geometries/RoundedBoxGeometry.js'), import('three/addons/utils/BufferGeometryUtils.js')]);
      renderer = new T.WebGLRenderer({ canvas: gl, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (_) { clearTimeout(demora); return desiste(); }
    if (morto) return;
    gl.addEventListener('webglcontextlost', desiste);
    renderer.setPixelRatio(1);
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = .95;

    // ---------- medidas do aparelho, em milímetros (iguais às da home) ----------
    const W = 71.5, H = 154.6, D = 14.5, R = 12, B = 3.4;
    const TW = 66.5, TH = TW * 2.25, TR = 9.6;
    const ZV = D / 2 + .12, DIST = 280, P = 34, PX = 8, MX = .45, MY = .13;

    // ---------- geometria ----------
    const cantos = (w, h, r) => { const s = new T.Shape(), x = w / 2, y = h / 2; s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); s.absarc(x - r, -y + r, r, Math.PI * 1.5, Math.PI * 2); return s; };
    const tampa = (w, h, r, z) => new T.ShapeGeometry(cantos(w, h, r), 14).translate(0, 0, z);
    const contorno = (w, h, r, n = 14) => { const P = []; [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sx, sy], q) => { for (let i = 0; i <= n; i++) { const a = (q + i / n) * Math.PI / 2; P.push([sx * (w / 2 - r) + Math.cos(a) * r, sy * (h / 2 - r) + Math.sin(a) * r, Math.cos(a), Math.sin(a)]); } }); return P; };
    function casca(C, perfil, fechado = true) {
      const pos = [], nor = [], uv = [], idx = [], m = C.length;
      let comp = 0;
      const u = C.map((p, i) => { if (i) comp += Math.hypot(p[0] - C[i - 1][0], p[1] - C[i - 1][1]); return comp / 40; });
      perfil.forEach(([o, z, nr, nz], j) => C.forEach(([x, y, nx, ny], i) => { pos.push(x - nx * o, y - ny * o, z); nor.push(nx * nr, ny * nr, nz); uv.push(u[i], j / (perfil.length - 1)); }));
      for (let j = 0; j < perfil.length - 1; j++) for (let i = 0; i < (fechado ? m : m - 1); i++) { const a = j * m + i, b = j * m + (i + 1) % m; idx.push(a, b, a + m, b, b + m, a + m); }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      return g;
    }
    const arco = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n * Math.PI / 2));
    const disco = (r, x, y, z, n = 28) => new T.CircleGeometry(r, n).translate(x, y, z);
    const torno = (pts, x, y, z) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), 40).rotateX(Math.PI / 2).translate(x, y, z);
    const BOJO = .28, Q = Math.PI / 2;
    const ombro = s => arco(9, a => { const n = BOJO + a * (1 - BOJO / Q); return [B - B * Math.cos(a), s * (D / 2 - B + B * Math.sin(a)), Math.cos(n), s * Math.sin(n)]; });
    const quinas = [...ombro(-1).reverse(), ...[-.5, 0, .5].map(t => [0, t * (D / 2 - B), Math.cos(t * BOJO), Math.sin(t * BOJO)]), ...ombro(1)];
    const gAro = casca(contorno(W, H, R, 16), [[B + 1.5, -D / 2, 0, -1], ...quinas, [B + 1.5, D / 2, 0, 1]]);
    const V = 1.75, E = .32;
    const gVidro = junta([casca(contorno(W - 2 * V, H - 2 * V, R - V, 16), [[0, D / 2 - .9, 1, 0], ...arco(4, a => [E - E * Math.cos(a), ZV - E + E * Math.sin(a), Math.cos(a), Math.sin(a)])]), tampa(W - 2 * V - 2 * E, H - 2 * V - 2 * E, R - V - E, ZV)]);
    const gTela = tampa(TW, TH, TR, ZV + .02);
    { const p = gTela.attributes.position, u = gTela.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / TW + .5, p.getY(i) / TH + .5); }
    const camY = TH / 2 - 3.5;
    const gFuro = disco(1.8, 0, camY, ZV + .04), gFuroLente = disco(.65, 0, camY, ZV + .05);
    const botao = (lado, y, c) => new RoundedBoxGeometry(1.9, c, D * .34, 4, .9).translate(lado * (W / 2 + .15), y, 0);
    const gBotoes = junta([botao(1, 26, 18), botao(-1, 48, 7), botao(-1, 33, 11.5), botao(-1, 18.5, 11.5)]);
    const tira = quinas.map(([o, z, nr, nz]) => [o - .035, z, nr, nz]), ya = H / 2 - 19, xa = W / 2 - 18;
    const gAntenas = junta([
      ...[ya, -ya].flatMap(y => [casca([[W / 2, y - .5, 1, 0], [W / 2, y + .5, 1, 0]], tira, false), casca([[-W / 2, y + .5, -1, 0], [-W / 2, y - .5, -1, 0]], tira, false)]),
      casca([[xa + .5, H / 2, 0, 1], [xa - .5, H / 2, 0, 1]], tira, false), casca([[-xa - .5, -H / 2, 0, -1], [-xa + .5, -H / 2, 0, -1]], tira, false), casca([[xa - .5, -H / 2, 0, -1], [xa + .5, -H / 2, 0, -1]], tira, false)]);
    const chao = g => g.rotateX(Math.PI / 2).translate(0, -H / 2 - .03, 0);
    const gFuros = junta([chao(new T.ShapeGeometry(cantos(9.2, 3.3, 1.65), 8)), ...[0, 1, 2, 3].flatMap(k => [chao(disco(.8, 12.4 + k * 2.7, 0, 0, 12)), chao(disco(.8, -12.4 - k * 2.7, 0, 0, 12))])]);
    const gParafusos = junta([chao(disco(.65, 7.2, 0, 0, 12)), chao(disco(.65, -7.2, 0, 0, 12))]);
    const IX = -(W / 2 - 5.5 - 17.5), IY = H / 2 - 5.5 - 18, IL = 35, IA = 36, ZI = ZV + 1.5;
    const gIlha = junta([casca(contorno(IL, IA, 10, 12), [[0, ZV - .1, 1, 0], ...arco(5, a => [.7 - .7 * Math.cos(a), ZI - .7 + .7 * Math.sin(a), Math.cos(a), Math.sin(a)])]), tampa(IL - 1.4, IA - 1.4, 9.3, ZI)]).translate(IX, IY, 0);
    const LENTES = [[-7.9, 8.2], [-7.9, -8.2], [7.3, 0]].map(([x, y]) => [IX + x, IY + y]);
    const gAneis = junta([...LENTES.map(([x, y]) => torno([[7.45, -.2], [7.45, 1.9], [7.05, 2.35], [6.35, 2.35], [5.95, 1.95], [5.95, 1.5]], x, y, ZI)), torno([[3.1, -.1], [3.1, .45], [2.85, .7], [2.45, .7], [2.45, .2]], IX + 7.6, IY + 10.2, ZI)]);
    const gCanos = junta(LENTES.map(([x, y]) => torno([[5.95, 1.5], [5, 1.05], [5, .9], [4.1, .5], [4.1, .35], [3.2, .08]], x, y, ZI)));
    const gCristais = junta(LENTES.map(([x, y]) => new T.SphereGeometry(5.3, 28, 10, 0, Math.PI * 2, 0, .6485).rotateX(Math.PI / 2).translate(x, y, ZI + .08 - 4.225)));
    const gTampas = junta(LENTES.map(([x, y]) => disco(5.95, x, y, ZI + 1.5)));
    const gFlash = disco(2.45, IX + 7.6, IY + 10.2, ZI + .25), gSensor = disco(2.3, IX + 7.6, IY - 10.2, ZI + .03);

    // ---------- materiais ----------
    const fis = o => new T.MeshPhysicalMaterial(o);
    const mAro = fis({ color: 0x87827a, metalness: 1, roughness: .34, anisotropy: .6, envMapIntensity: .8 });
    const mBotao = fis({ color: 0xa8a299, metalness: 1, roughness: .26 });
    const mAnel = fis({ color: 0xb9b3a9, metalness: 1, roughness: .18, side: T.DoubleSide });
    const mAntena = fis({ color: 0x6f6b65, metalness: .2, roughness: .55 });
    const vidroCalmo = m => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directSpecular = vec3( 0.0 );\nclearcoatSpecularDirect = vec3( 0.0 );\nreflectedLight.indirectSpecular = min( reflectedLight.indirectSpecular, vec3( 0.1 ) );\nclearcoatSpecularIndirect = min( clearcoatSpecularIndirect, vec3( 0.1 ) );'); }; m.customProgramCacheKey = () => 'vidroCalmo'; return m; };
    const mVidro = vidroCalmo(fis({ color: 0x030304, roughness: .1, clearcoat: 1, clearcoatRoughness: .03 }));
    const mCostas = fis({ color: 0xa8a299, roughness: .45, metalness: .15, clearcoat: 1, clearcoatRoughness: .32 });
    const mIlha = fis({ color: 0xa8a299, roughness: .22, metalness: .15, clearcoat: 1, clearcoatRoughness: .08 });
    const mCano = fis({ color: 0x1b1b1e, roughness: .38, metalness: .5, side: T.DoubleSide });
    const mCristal = fis({ color: 0x0a1230, roughness: .08, metalness: .5, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessRange: [240, 520] });
    const mTampa = fis({ color: 0x000000, roughness: .04, envMapIntensity: 1.8, transparent: true, blending: T.AdditiveBlending, depthWrite: false });
    const mFlash = fis({ color: 0xf3e2b3, roughness: .45, emissive: 0x33290f });
    const mPreto = fis({ color: 0x050506, roughness: .3, clearcoat: 1 });
    const mFuro = new T.MeshBasicMaterial({ color: 0x000000 });
    const mLente = fis({ color: 0x05060b, roughness: .35, envMapIntensity: .12 });
    const mBuraco = fis({ color: 0x040404, roughness: .6 });
    const mTela = vidroCalmo(fis({ color: 0x000000, emissive: 0xffffff, roughness: .1, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: .8, toneMapped: false }));

    // ---------- luz e sombras ----------
    const pmrem = new T.PMREMGenerator(renderer);
    const sala = new RoomEnvironment();
    sala.traverse(o => { if (o.isPointLight) o.intensity *= .55; });
    const ambiente = pmrem.fromScene(sala, .03).texture;
    pmrem.dispose();
    const cs = document.createElement('canvas'); cs.width = 128; cs.height = 256;
    { const x = cs.getContext('2d'); x.shadowColor = '#fff'; x.shadowBlur = 26; x.shadowOffsetY = 600; x.fillStyle = '#fff'; x.fillRect(40, 62 - 600, 48, 132); }
    const cc = document.createElement('canvas'); cc.width = 128; cc.height = 64;
    { const x = cc.getContext('2d'); x.shadowColor = '#fff'; x.shadowBlur = 11; x.shadowOffsetY = 300; x.fillStyle = '#fff'; x.fillRect(26, 23 - 300, 76, 18); }

    const cenaT = new T.Scene(); cenaT.environment = ambiente;
    const cam = new T.PerspectiveCamera(30, 1, 60, 2000); cam.position.z = DIST;
    const luz = new T.PointLight(0xffffff, 1.3 * 448 * 448, 0, 2); luz.position.set(0, 250, 340);
    const contra = [2.1, 0].map(i => { const c = new T.DirectionalLight(0xffd6a8, i); c.position.set(0, 80, -300); return c; });
    const lado = new T.PointLight(0xfff0dc, 1.1 * 355 * 355, 0, 2); lado.position.set(0, 120, 150);
    const corre = new T.PointLight(0xffffff, 1.1, 0, 0); corre.position.set(0, 120, 160);
    cenaT.add(luz, ...contra, lado, corre);
    const g = new T.Group(), costas = new T.Group();
    const mesh = (geo, mat, pai = g) => pai.add(new T.Mesh(geo, mat));
    mesh(gAro, mAro); mesh(gBotoes, mBotao); mesh(gAntenas, mAntena); mesh(gFuros, mBuraco); mesh(gParafusos, mAnel);
    mesh(gVidro, mVidro); mesh(gTela, mTela); mesh(gFuro, mFuro); mesh(gFuroLente, mLente);
    costas.rotation.y = Math.PI; g.add(costas);
    mesh(gVidro, mCostas, costas); mesh(gIlha, mIlha, costas); mesh(gAneis, mAnel, costas); mesh(gCanos, mCano, costas); mesh(gCristais, mCristal, costas);
    mesh(gTampas, mTampa, costas); mesh(gFlash, mFlash, costas); mesh(gSensor, mPreto, costas);
    g.rotation.order = 'XYZ';
    cenaT.add(g);
    const mSombra = new T.MeshBasicMaterial({ map: new T.CanvasTexture(cs), transparent: true, depthWrite: false, toneMapped: false });
    const mChao = new T.MeshBasicMaterial({ map: new T.CanvasTexture(cc), transparent: true, depthWrite: false, toneMapped: false });
    const s = new T.Mesh(new T.PlaneGeometry(W * 128 / 48, H * 256 / 132), mSombra), ch = new T.Mesh(new T.PlaneGeometry(W * 128 / 76, D * 64 / 18).rotateX(-Math.PI / 2), mChao);
    cenaT.add(s, ch);
    // a sombra muda com o fundo da cena: marrom no laranja, preta no preto, mais leve no papel
    const SOMBRAS = { laranja: [new T.Color(0x3a1300), .46], preto: [new T.Color(0x000000), .62], papel: [new T.Color(0x4a3a22), .34] };
    const fundoDe = k => SOMBRAS[['laranja', 'preto', 'papel'].find(n => caps[k].classList.contains(n))];

    // ---------- a tela ----------
    [c, c2, c3] = [0, 0, 0].map(() => document.createElement('canvas')); [x1, x2, x3] = [c, c2, c3].map(k => k.getContext('2d'));
    tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    mTela.emissiveMap = tex;
    const carrega = src => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });
    try {
      [im.icone, im.post, im.lume, im.hub] = await Promise.all(['/assets/icone.webp', '/feed-hub/assets/foto-post.webp', '/feed-hub/assets/lume-logo.svg', '/feed-hub/assets/feed-hub-branca.svg'].map(carrega));
      await Promise.all([500, 600, 700, 800].map(w => document.fonts.load(w + ' 16px Barlow')));
    } catch (_) { clearTimeout(demora); return desiste(); }
    if (morto) return;

    // ---------- molas: peso e inércia ----------
    const mola = (v = 0, k = 70, c = 12.5) => ({ v, a: v, vel: 0, k, c });
    const anda = (m, dt) => { for (let i = 0; i < 2; i++) { m.vel += ((m.a - m.v) * m.k - m.vel * m.c) * dt / 2; m.v += m.vel * dt / 2; } if (Math.abs(m.a - m.v) < .004 && Math.abs(m.vel) < .04) { m.v = m.a; m.vel = 0; return false; } return true; };
    const m = { rx: mola(PX), ry: mola(P), x: mola(0, 85, 14.5), y: mola(0, 85, 14.5) };
    // o giro em cada cena: troca de lado a cada capítulo (+P à direita do texto, -P à esquerda). De 2 para 3 e de 4 para 5 dá a volta
    // inteira, e a tela troca com ele de costas; nas outras passa pela frente e a troca é um gesto do app.
    // O giro corre no tempo, não na rolagem: a rolagem só dispara. Parado em qualquer ponto, o aparelho está em três quartos.
    const ANG = [P, -P, P, 360 - P, 360 + P, 720 - P, 720 + P];
    console.assert((ANG[2] + ANG[3]) / 2 === 180 && (ANG[4] + ANG[5]) / 2 === 540, 'giro: a troca escondida tem que cair com o aparelho exatamente de costas');
    let dpr = 1, ppm = 1, suja = true, chave = '', desenhos = 0, lento = 0;

    function medeT() {
      const cw = W0 * (1 + 2 * MX), chh = H0 * (1 + 2 * MY);
      dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.6e6 / (cw * chh)));
      renderer.setSize(Math.round(cw * dpr), Math.round(chh * dpr), false);
      ppm = H0 / H;
      cam.fov = 2 * Math.atan(chh / ppm / 2 / DIST) / GRAU; cam.aspect = cw / chh; cam.updateProjectionMatrix();
      const tw = Math.min(900, Math.round(TW * ppm * dpr * 1.2));
      if (c.width !== tw) { c.width = c2.width = c3.width = tw; c.height = c2.height = c3.height = Math.round(tw * 2.25); tex.dispose(); }
      K = c.width / 360; telaSuja = suja = miolo = true; foto = false;
    }
    function passoT(dt) {
      const ry0 = ANG[Math.min(N - 1, Math.round(p))];
      m.ry.a = ry0 + mira.ty * (mira.ty * Math.sin(ry0 * GRAU) < 0 ? .5 : 1);
      m.rx.a = PX + mira.tx + clamp(velRol * .0035, -7, 7);
      let vivo = false;
      for (const k in m) if (anda(m[k], dt)) vivo = true;
      const ax = m.rx.v * GRAU, ay = m.ry.v * GRAU, X = m.x.v, Y = m.y.v;
      frente = Math.cos(ay) > .1;
      g.position.set(X, Y, 0); g.rotation.set(-ax, ay, 0);
      s.position.set(X + clamp(Math.sin(ay) * 3, -1, 1) * 9, Y - 10, -Math.max(24, W / 2 * Math.abs(Math.sin(ay)) + D / 2 + 8));
      s.scale.x = .6 + .4 * Math.abs(Math.cos(ay));
      ch.position.set(X, Y - H / 2 * Math.cos(ax) - D / 2 * Math.abs(Math.sin(ax)) - 1.5, H / 2 * Math.sin(ax));
      ch.rotation.y = ay;
      const [ca, oa] = fundoDe(ci), [cb, ob] = fundoDe(ci + 1), op = mix(oa, ob, ce);
      mSombra.color.copy(ca).lerp(cb, ce); mChao.color.copy(mSombra.color); mSombra.opacity = op; mChao.opacity = Math.min(1, op * 1.45);
      const lx = -clamp(Math.sin(ay) * 3, -1, 1);
      luz.position.x = 110 * lx; lado.position.x = 300 * lx; contra.forEach((c, i) => { c.position.x = (i ? -300 : 300) * lx; });
      corre.position.set(Math.sin(ay * 1.5 + .4) * 190, 110 - Math.cos(ay) * 60, 170);
      const k = [X, Y, m.rx.v, m.ry.v, ce].map(n => n.toFixed(2)).join();
      if (k !== chave) { chave = k; suja = true; }
      return vivo;
    }
    function desenhaT() {
      if (!suja && !telaNova) return;
      const a = performance.now();
      renderer.render(cenaT, cam);
      suja = telaNova = false;
      // ponytail: só pega WebGL por software (sem placa de vídeo), onde o desenho trava a página; GPU fraca de verdade não aparece nesta conta
      if (++desenhos > 4 && (lento += performance.now() - a) / (desenhos - 4) > 40 && desenhos > 14) desiste();
      F.desenhos = desenhos;
    }
    const tranco = () => { const d = Math.sin(m.ry.v * GRAU) >= 0 ? 1 : -1; m.ry.vel += 150 * d; m.rx.vel += 70; m.x.vel -= 60 * d; pede(); };

    ator.append(gl);
    mede(); medeT();
    passoT(0);
    Object.values(m).forEach(q => { q.v = q.a; });
    if (scrollY < innerHeight * .5) { m.ry.v = m.ry.a - 205; m.rx.v = 16; m.y.v = -26; } // nasce de costas e vira de frente, com peso
    else { st.aberto = true; st.tela = alvoDe(p); } // quem recarrega no meio da página já encontra a tela da cena
    try { tela(x1, st.tela); tex.needsUpdate = true; renderer.extensions.has('KHR_parallel_shader_compile') ? await renderer.compileAsync(cenaT, cam) : renderer.compile(cenaT, cam); } catch (_) { clearTimeout(demora); return desiste(); }
    if (morto) return;
    clearTimeout(demora);
    tres = { passo: passoT, desenha: desenhaT, mede: medeT, tranco, girando: () => Math.abs(m.ry.a - m.ry.v) > 150 };
    F.pronto = true; F.st = st;
    ator.classList.add('on');
    pede();
  })();
})();
