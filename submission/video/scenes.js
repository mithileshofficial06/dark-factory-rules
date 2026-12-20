/* Scenes. Each builder returns update(t) with t in absolute seconds. */

const LAMPRGB = { sod: ['255,158,27', '#FF9E1B'], hal: ['243,238,226', '#F3EEE2'], ver: ['63,199,160', '#3FC7A0'], emb: ['236,74,47', '#EC4A2F'], mer: ['156,207,224', '#9CCFE0'] };

/* ======================= HOOK ======================= */
scene('hook', (root, s) => {
  const tOne = at('hook', 'one'), tWork = at('hook', 'working'), tNot = at('hook', 'not'),
    tThis = at('hook', 'this'), tExp = at('hook', 'exposure'), tFac = at('hook', 'factory');
  root.innerHTML = `
    <div class="abs hk-line" style="left:0;top:539px;width:1920px;height:2px;background:linear-gradient(90deg,transparent,var(--sodium),transparent);transform-origin:50% 50%"></div>
    <div class="abs hk-a" style="left:0;top:0;width:1920px;height:1080px">
      <div class="abs stencil hk-one" style="left:640px;top:300px;font-size:430px;color:var(--sodium);text-shadow:0 0 60px rgba(255,158,27,.45)">1</div>
      <div class="abs" style="left:900px;top:395px">
        <div class="label hk-l1">INPUT</div>
        <div class="line big hk-w1" style="font-size:150px">MESSAGE</div>
        <div class="line big hk-w1b" style="font-size:150px">IN</div>
      </div>
    </div>
    <div class="abs hk-b" style="left:1010px;top:385px">
      <div class="label hk-l2">OUTPUT</div>
      <div class="line big hk-w2" style="font-size:104px">WORKING,</div>
      <div class="line big hk-w3" style="font-size:104px">REVIEWED</div>
      <div class="line big hk-w4 sod" style="font-size:104px">SOFTWARE OUT</div>
    </div>
    <svg class="abs hk-arrow" style="left:0;top:0" width="1920" height="1080"><path d="M 690 560 L 960 560" stroke="#FF9E1B" stroke-width="3" fill="none" stroke-dasharray="14 12"/><path d="M 948 548 L 964 560 L 948 572" stroke="#FF9E1B" stroke-width="3" fill="none"/></svg>
    <div class="abs hk-c" style="left:0;top:0;width:1920px;text-align:center">
      <div class="label" style="position:absolute;left:0;width:1920px;top:318px;font-size:18px">LINES OF PRODUCT CODE WRITTEN BY A PERSON</div>
      <div class="abs" style="left:0;width:1920px;top:370px;text-align:center"><span class="flaps stencil hk-zero" style="font-size:300px"></span></div>
    </div>
    <div class="abs hk-lamps" style="left:0;top:0;width:1920px;height:1080px"></div>
    <div class="abs hk-title" style="left:0;top:330px;width:1920px;text-align:center">
      <div class="line stencil hk-t1" style="font-size:236px;letter-spacing:.03em;color:var(--paper)">EXPOSURE</div>
      <div class="line stencil hk-t2" style="font-size:236px;letter-spacing:.03em;color:var(--sodium);margin-top:-18px">FACTORY</div>
    </div>
    <div class="abs mono hk-tag" style="left:0;width:1920px;top:850px;text-align:center;font-size:26px;letter-spacing:.32em;color:var(--paper)"></div>
    <div class="abs label hk-cred" style="left:0;width:1920px;top:910px;text-align:center;font-size:15px;letter-spacing:.3em">STARFIELD LABS × BAND · DARK FACTORY HACKATHON 2026 · TRACK: EXPOSURE</div>`;
  const lampsBox = $('.hk-lamps', root);
  const lamps = [360, 660, 960, 1260, 1560].map((x, i) => { const l = makeLamp(x, LAMPRGB.sod[0], LAMPRGB.sod[1], 30 + (i % 2) * 14, 980); lampsBox.appendChild(l); return l; });
  const lampOn = lamps.map((_, i) => tThis + .05 + i * .14);
  cue(.25, 'power', .8); cue(tOne - .05, 'thump', .7); cue(tWork - .1, 'whoosh', .6); cue(tNot - .05, 'flaps', .9);
  lampOn.forEach((x, i) => cue(x, 'lamp', .75 + i * .04)); cue(tExp, 'boom', 1);
  const A = $('.hk-a', root), B = $('.hk-b', root), C = $('.hk-c', root), arrow = $('.hk-arrow', root);
  const title = $('.hk-title', root), tag = $('.hk-tag', root), cred = $('.hk-cred', root);
  return t => {
    // power line
    const ln = $('.hk-line', root);
    ln.style.transform = `scaleX(${E.outExpo(P(t, .2, 1.1))})`;
    show(ln, 1 - P(t, tOne + .1, .4));
    // A: 1 message in
    const aOut = E.inOutCubic(P(t, tWork - .15, .7));
    const aGone = P(t, tNot - .1, .35);
    show(A, 1 - aGone);
    A.style.transform = `translate(${-330 * aOut}px, ${-10 * aOut}px) scale(${1 - .28 * aOut})`;
    A.style.transformOrigin = '700px 560px';
    rise($('.hk-one', root), t, tOne - .05, { y: 100, dur: .8 });
    fadeChars($('.hk-l1', root), t, tOne, { dy: 0, dx: -8 });
    rise($('.hk-w1', root), t, tOne + .12); rise($('.hk-w1b', root), t, tOne + .36);
    // B: working software out
    show(B, (t >= tWork - .1 ? 1 : 0) * (1 - aGone));
    fadeChars($('.hk-l2', root), t, tWork, { dy: 0, dx: -8 });
    rise($('.hk-w2', root), t, tWork); rise($('.hk-w3', root), t, tWork + .18); rise($('.hk-w4', root), t, tWork + .36);
    show(arrow, P(t, tWork + .2, .4) * (1 - aGone));
    $('path', arrow).style.strokeDashoffset = -t * 60;
    // C: zero lines
    show(C, (t >= tNot - .1 ? 1 : 0) * (1 - P(t, tThis - .15, .3)));
    flap($('.hk-zero', root), '0', t, tNot, { spin: .9 });
    C.style.transform = `scale(${1 + .04 * P(t, tNot, 2)})`;
    // lamps and title
    lamps.forEach((l, i) => setLamp(l, lampLevel(t, lampOn[i], Infinity, i)));
    show(lampsBox, t >= tThis - .1 ? 1 : 0);
    show(title, t >= tExp - .1 ? 1 : 0);
    rise($('.hk-t1', root), t, tExp - .04, { stagger: .05, dur: .8 });
    rise($('.hk-t2', root), t, tFac - .02, { stagger: .05, dur: .8 });
    const glow = .25 + .2 * lampLevel(t, lampOn[2], Infinity, 2);
    title.style.textShadow = `0 0 ${40 * glow}px rgba(255,158,27,${glow})`;
    type(tag, 'A LIGHTS-OUT SOFTWARE FACTORY', t, tFac + .55, 34, false);
    show(cred, E.outCubic(P(t, tFac + 1.2, .8)));
    title.style.transform = `scale(${1 + .015 * P(t, tExp, 4)})`;
  };
});

/* ======================= BRIEF ======================= */
scene('brief', (root, s) => {
  const t0 = s.start + .45;
  const tDark = at('brief', 'dark'), tAsks = at('brief', 'asks'), tFact2 = at('brief', 'factory', 2), tCoding = at('brief', 'coding'),
    tSteer = at('brief', 'steering'), tHidden = at('brief', 'hidden'), tOur = at('brief', 'our'), tExpo = at('brief', 'exposure'),
    tDep = at('brief', 'deployment'), tAdv = at('brief', 'advisories'), tExposed = at('brief', 'exposed'), tPatch = at('brief', 'patch'),
    tSlots = at('brief', 'slots'), tFour = at('brief', 'four'), tHarder = at('brief', 'harder');
  const chap = chapter(root, '01', 'THE BRIEF');
  root.insertAdjacentHTML('beforeend', `
    <div class="abs label br-event" style="left:122px;top:236px;font-size:17px;color:var(--paper)">STARFIELD LABS × BAND — THE DARK FACTORY HACKATHON</div>
    <div class="abs br-p1" style="left:120px;top:300px">
      <div class="line big br-h1" style="font-size:150px">BUILD THE</div>
      <div class="line big br-h2 sod" style="font-size:150px">FACTORY,</div>
      <div class="line big br-h3" style="font-size:150px">NOT THE APP.</div>
    </div>
    <div class="abs br-plates" style="left:1110px;top:330px"></div>
    <div class="abs br-p2" style="left:0;top:0;width:1920px;height:1080px">
      <div class="abs" style="left:122px;top:236px"><span class="label" style="font-size:17px">TRACK</span></div>
      <div class="abs line big br-track" style="left:118px;top:262px;font-size:96px">EXPOSURE</div>
      <div class="abs mono br-trackdesc" style="left:560px;top:290px;font-size:22px;line-height:1.45;color:var(--dim);width:1240px">A service that knows what every deployment runs, which advisories it is exposed to, and which patches fit the next maintenance slots.</div>
      <div class="plate br-panel" data-k="0" style="left:120px;top:420px;width:520px;height:470px"></div>
      <div class="plate br-panel" data-k="1" style="left:700px;top:420px;width:520px;height:470px"></div>
      <div class="plate br-panel" data-k="2" style="left:1280px;top:420px;width:520px;height:470px"></div>
      <svg class="abs br-links" style="left:0;top:0" width="1920" height="1080"></svg>
    </div>
    <div class="abs br-p3" style="left:0;top:0;width:1920px;height:1080px"></div>`);
  // rule plates
  const RULES = [['R-01', 'CODING AGENTS', 'in one Band room', tCoding], ['R-02', 'NO HUMAN STEERING', 'one message starts the run', tSteer], ['R-03', 'HIDDEN TESTS', 'score what the factory made', tHidden]];
  const plates = $('.br-plates', root);
  RULES.forEach(([k, a, b], i) => plates.insertAdjacentHTML('beforeend', `
    <div class="plate rule-l br-rule" style="left:0;top:${i * 172}px;width:690px;height:146px">
      <div class="abs label" style="left:28px;top:22px">${k}</div>
      <div class="abs big" style="left:26px;top:50px;font-size:58px">${a}</div>
      <div class="abs mono" style="left:28px;top:110px;font-size:19px;color:var(--dim)">${b}</div>
    </div>`));
  RULES.forEach(r => cue(r[3], 'blip', .7));
  // panels: fleet, advisories, plan
  const FLEET = [['d001', 'plain', 'lib005', '1.1.0'], ['d002', 'heron', 'lib007', '2.0a1'], ['d003', 'wren', 'lib010', '2.1.0-1'], ['d004', 'wren', 'lib006', '1.1.5-rc.2'],
    ['d005', 'plain', 'lib005', '1.0.4'], ['d006', 'crane', 'lib003', '0.9.2'], ['d007', 'plain', 'lib001', '1.1.1']];
  const ADV = [['ADV-0011', 'plain/lib005', '< 1.2.0', '50', [0, 4]], ['ADV-0012', 'wren/lib010', '< 2.2.0', '70', [2]], ['ADV-0016', 'plain/lib001', '< 1.2.0', '35', [6]], ['ADV-0022', 'heron/lib007', '< 2.1', '80', [1]]];
  const panels = $$('.br-panel', root);
  panels[0].innerHTML = `<div class="abs label" style="left:24px;top:20px;color:var(--paper)">FLEET</div><div class="abs label" style="left:24px;top:44px">WHAT EACH DEPLOYMENT RUNS</div>` +
    FLEET.map((r, i) => `<div class="abs mono br-frow" style="left:24px;top:${96 + i * 52}px;width:472px;height:42px;font-size:20px;display:flex;align-items:center;gap:16px;border-bottom:1px solid #2A251F">
      <span style="color:var(--paper);width:58px">${r[0]}</span><span style="color:var(--dim);width:156px">${r[1]}/${r[2]}</span><span style="width:150px;white-space:nowrap">${r[3]}</span><span class="br-exp" style="margin-left:auto;font-size:14px;letter-spacing:.14em;color:#0A0908;background:var(--ember);padding:3px 8px;opacity:0">EXPOSED</span></div>`).join('');
  panels[1].innerHTML = `<div class="abs label" style="left:24px;top:20px;color:var(--paper)">ADVISORY FEED</div><div class="abs label" style="left:24px;top:44px">WHAT IS VULNERABLE</div>` +
    ADV.map((r, i) => `<div class="abs mono br-arow" style="left:24px;top:${96 + i * 90}px;width:472px;height:74px;font-size:20px;border-left:4px solid var(--ember);padding:8px 0 0 16px;background:rgba(236,74,47,.06)">
      <div style="color:var(--paper)">${r[0]} <span style="color:var(--dim);font-size:16px">sev ${r[3]}</span></div><div style="color:var(--dim);font-size:17px;margin-top:4px">${r[1]}  fixed ${r[2].replace('< ', 'at ')}</div></div>`).join('');
  const DAYS = ['D29', 'D30', 'D31', 'D32', 'D33'];
  const PLAN = [[0, 0, 'd002', 'lib007 2.1'], [0, 1, 'd003', 'lib010 2.2.0'], [1, 0, 'd001', 'lib005 1.2.0'], [1, 1, 'd005', 'lib005 1.2.0'], [2, 0, 'd007', 'lib001 1.2.0'], [3, 0, 'd004', 'lib006 1.2.0'], [4, 1, 'd006', 'lib003 1.0.0']];
  panels[2].innerHTML = `<div class="abs label" style="left:24px;top:20px;color:var(--paper)">DAILY PATCH PLAN</div><div class="abs label" style="left:24px;top:44px">LIMITED MAINTENANCE SLOTS</div>` +
    DAYS.map((d, c) => `<div class="abs mono" style="left:${24 + c * 95}px;top:96px;width:88px;text-align:center;font-size:15px;color:var(--dim)">${d}</div>` +
      [0, 1, 2].map(r => `<div class="abs" style="left:${24 + c * 95}px;top:${126 + r * 112}px;width:88px;height:100px;border:1px dashed #3A342B"></div>`).join('')).join('') +
    PLAN.map(([c, r, d, p]) => `<div class="abs mono br-blk" style="left:${24 + c * 95}px;top:${126 + r * 112}px;width:88px;height:100px;background:rgba(255,158,27,.14);border:2px solid var(--sodium);padding:10px 6px;font-size:16px;line-height:1.35;opacity:0">
      <div style="color:var(--paper)">${d}</div><div style="color:var(--sodium);font-size:13px">${p.split(' ')[0]}</div><div style="font-size:13px">${p.split(' ')[1]}</div></div>`).join('') +
    `<div class="abs mono" style="left:24px;top:470px;font-size:15px;color:var(--dim)">3 slots per day · most urgent first</div>`;
  // links fleet -> advisories
  const svg = $('.br-links', root);
  const links = [];
  ADV.forEach((a, ai) => a[4].forEach(fi => {
    const y1 = 420 + 96 + fi * 52 + 21, y2 = 420 + 96 + ai * 90 + 37;
    const pth = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pth.setAttribute('d', `M 640 ${y1} C 672 ${y1}, 668 ${y2}, 724 ${y2}`);
    pth.setAttribute('stroke', '#EC4A2F'); pth.setAttribute('stroke-width', '2.5'); pth.setAttribute('fill', 'none');
    svg.appendChild(pth); links.push({ pth, fi, ai, len: pth.getTotalLength() + 2 });
  }));
  // stage cards
  const STAGES = [['FLEET, FEED, SCANS', 'Exposures and the daily patch plan'], ['FOUR ECOSYSTEMS', 'Upgrades that share a slot, and a browser dashboard'],
    ['DEPENDENCIES + HISTORY', 'Release dependencies, and reading the past'], ['THE MESSY REAL WORLD', 'Amended and withdrawn advisories, late scans, accepted risk, failed upgrades']];
  const p3 = $('.br-p3', root);
  p3.insertAdjacentHTML('beforeend', `<div class="abs label" style="left:122px;top:236px;font-size:17px;color:var(--paper)">FOUR STAGES · SPECS RELEASED ONE AT A TIME · EACH BUILDS ON THE LAST</div>`);
  STAGES.forEach(([a, b], i) => {
    const top = 610 - i * 92, hh = 330 + i * 92;
    p3.insertAdjacentHTML('beforeend', `<div class="plate br-card" style="left:${120 + i * 428}px;top:${top}px;width:404px;height:${hh}px;border-top:4px solid rgba(255,158,27,${.35 + i * .2})">
      <div class="abs stencil" style="left:24px;top:20px;font-size:120px;color:rgba(255,158,27,${.45 + i * .18})">${i + 1}</div>
      <div class="abs label" style="right:22px;top:26px">STAGE ${i + 1}</div>
      <div class="abs" style="left:24px;right:20px;bottom:22px">
        <div class="big" style="font-size:40px">${a}</div>
        <div style="font-size:21px;line-height:1.3;color:var(--dim);margin-top:8px">${b}</div></div>
      <div class="abs br-diff" style="left:24px;top:${150}px;display:flex;gap:6px">${[0, 1, 2, 3].map(k => `<b style="display:block;width:40px;height:8px;background:${k <= i ? 'var(--sodium)' : '#2E2922'}"></b>`).join('')}</div>
    </div>`);
  });
  const cards = $$('.br-card', root);
  cards.forEach((c, i) => cue(tFour + .1 + i * .22, 'tick', .8));
  cue(tOur - .1, 'whoosh', .5); cue(tFour - .15, 'whoosh', .5);
  const p1 = $('.br-p1', root), p2 = $('.br-p2', root), ev = $('.br-event', root), rules = $$('.br-rule', root);
  return t => {
    chap(t, t0);
    // part 1
    const out1 = E.inCubic(P(t, tOur - .35, .45));
    show(ev, E.outCubic(P(t, tDark - .1, .5)) * (1 - out1));
    show(p1, 1 - out1); p1.style.transform = `translateX(${-120 * out1}px)`;
    rise($('.br-h1', root), t, tAsks - .05); rise($('.br-h2', root), t, tFact2 - .05); rise($('.br-h3', root), t, tFact2 + .35);
    show(plates, 1 - out1); plates.style.transform = `translateX(${80 * out1}px)`;
    rules.forEach((r, i) => { const p = E.outExpo(P(t, RULES[i][3] - .05, .6)); show(r, p); r.style.transform = `translateX(${(1 - p) * 60}px)`; });
    // part 2
    const in2 = t >= tOur - .05, out2 = E.inCubic(P(t, tFour - .3, .4));
    show(p2, (in2 ? 1 : 0) * (1 - out2));
    rise($('.br-track', root), t, tExpo - .05, { y: 100 });
    show($('.br-trackdesc', root), E.outCubic(P(t, tExpo + .3, .6)));
    const ptimes = [tDep - .3, tAdv - .3, tPatch - .3];
    panels.forEach((pn, i) => { const p = E.outExpo(P(t, ptimes[i], .7)); show(pn, p); pn.style.transform = `translateY(${(1 - p) * 40}px)`; });
    $$('.br-frow', root).forEach((r, i) => { const p = E.outCubic(P(t, tDep + i * .09, .35)); show(r, p); r.style.transform = `translateX(${(1 - p) * -20}px)`; });
    $$('.br-arow', root).forEach((r, i) => { const p = E.outCubic(P(t, tAdv + i * .14, .35)); show(r, p); r.style.transform = `translateX(${(1 - p) * -20}px)`; });
    links.forEach((l, k) => {
      const p = E.outCubic(P(t, tExposed - .1 + k * .1, .4));
      l.pth.style.strokeDasharray = l.len; l.pth.style.strokeDashoffset = l.len * (1 - p);
    });
    const expRows = $$('.br-exp', root);
    [0, 4, 2, 6, 1].forEach((fi, k) => { expRows[fi].style.opacity = E.outCubic(P(t, tExposed + .15 + k * .1, .25)); });
    $$('.br-blk', root).forEach((b, i) => { const p = E.outBack(P(t, tSlots - .2 + i * .12, .4)); b.style.opacity = clamp(p * 2); b.style.transform = `translateY(${(1 - clamp(p)) * -50}px)`; });
    // part 3
    show(p3, t >= tFour - .1 ? 1 : 0);
    cards.forEach((c, i) => { const p = E.outExpo(P(t, tFour + .1 + i * .22, .7)); show(c, p); c.style.transform = `translateY(${(1 - p) * 120}px)`; });
    $$('.br-diff', root).forEach((d, i) => { d.style.filter = `brightness(${1 + .8 * Math.max(0, 1 - Math.abs(t - (tHarder + i * .12)) * 3)})`; });
  };
});

/* ======================= CREW ======================= */
scene('crew', (root, s) => {
  const t0 = s.start + .4;
  const tFive = at('crew', 'five'), tThree1 = at('crew', 'three', 1), tThree2 = at('crew', 'three', 2);
  const SEATS = [
    { k: 'lead', name: 'LEAD', st: 'ST-01', lamp: 'sod', col: 'var(--sodium)', fam: 'ANTHROPIC', harness: 'Claude Code', model: 'claude-sonnet-5-5', role: 'Plans each stage, hands off every task, closes stages, writes the final report.', never: 'writes product code', t: at('crew', 'lead') },
    { k: 'builder', name: 'BUILDER', st: 'ST-02', lamp: 'hal', col: 'var(--halide)', fam: 'ANTHROPIC', harness: 'Claude Code', model: 'claude-sonnet-5-5', role: 'Writes all product code, its own tests and its own measurements.', never: 'opens the exam', t: at('crew', 'builder') },
    { k: 'examiner', name: 'EXAMINER', st: 'ST-03', lamp: 'ver', col: 'var(--verd)', fam: 'ANTHROPIC', harness: 'Claude Code', model: 'claude-sonnet-5-5', role: 'Writes a sealed exam from the spec before code exists, then grades every revision.', never: 'fixes product code', t: at('crew', 'examiner') },
    { k: 'breaker', name: 'BREAKER', st: 'ST-04', lamp: 'emb', col: 'var(--ember)', fam: 'OPENAI', harness: 'Codex', model: 'gpt-6.2-sol', role: 'Attacks every revision from outside, plants bugs to measure the exam, gives the final verdict.', never: 'fixes code', t: at('crew', 'breaker') },
    { k: 'analyst', name: 'ANALYST', st: 'ST-05', lamp: 'mer', col: 'var(--mercury)', fam: 'DEEPSEEK', harness: 'OpenCode', model: 'deepseek-v4.1-flash', role: "Checks the Lead's requirement list against the spec before the build starts.", never: 'writes code or tests', t: at('crew', 'analyst') },
  ];
  const tSealed = at('crew', 'sealed'), tDiff = at('crew', 'different'), tOpen = at('crew', 'open-weight');
  const chap = chapter(root, '02', 'THE CREW');
  root.insertAdjacentHTML('beforeend', `<div class="abs cr-chips" style="left:120px;top:236px;display:flex;gap:16px">
      ${[['5', 'SEATS'], ['3', 'HARNESSES'], ['3', 'MODEL FAMILIES']].map(([n, l]) => `<div class="cr-chip" style="display:flex;align-items:baseline;gap:10px;border:1px solid var(--line);border-left:5px solid var(--sodium);background:#16130F;padding:8px 18px 6px">
        <span class="stencil sod" style="font-size:46px">${n}</span><span class="big" style="font-size:30px;letter-spacing:.08em">${l}</span></div>`).join('')}
    </div><div class="abs cr-bays" style="left:0;top:0;width:1920px;height:1080px"></div>`);
  const bays = $('.cr-bays', root);
  SEATS.forEach((st, i) => {
    const x = 110 + i * 344, cx = x + 162;
    const lamp = makeLamp(cx, LAMPRGB[st.lamp][0], LAMPRGB[st.lamp][1], 342, 270);
    lamp.style.top = '0px';
    lamp.style.transform = 'scale(.82)'; lamp.style.transformOrigin = '0 0';
    bays.appendChild(lamp);
    st.lampEl = lamp;
    bays.insertAdjacentHTML('beforeend', `<div class="plate cr-plate" style="left:${x}px;top:590px;width:324px;height:362px;border-top:4px solid ${st.col}">
      <div class="abs label" style="left:22px;top:18px">${st.st}</div>
      <div class="abs mono" style="right:20px;top:17px;font-size:13px;letter-spacing:.16em;color:${st.col}">${st.fam}</div>
      <div class="abs line big cr-name" style="left:20px;top:44px;font-size:64px;color:${st.col}">${st.name}</div>
      <div class="abs mono" style="left:22px;top:118px;font-size:19px;color:var(--paper)">${st.harness}</div>
      <div class="abs mono" style="left:22px;top:144px;font-size:16px;color:var(--dim)">${st.model}</div>
      <div class="abs" style="left:22px;top:184px;width:286px;font-size:22px;line-height:1.3;color:var(--paper)">${st.role}</div>
      <div class="abs mono" style="left:22px;bottom:18px;font-size:14px;letter-spacing:.06em;color:var(--dim)"><span style="color:var(--ember)">NEVER</span> ${st.never}</div>
    </div>`);
    cue(st.t, 'lamp', .7);
  });
  const platesEl = $$('.cr-plate', root);
  bays.insertAdjacentHTML('beforeend', `
    <div class="stamp cr-seal" style="left:${110 + 2 * 344 + 70}px;top:516px;font-size:34px;color:var(--verd)">SEALED</div>
    <div class="abs cr-diff" style="left:${110 + 3 * 344}px;top:528px;width:324px">
      <div style="height:2px;background:var(--ember)"></div>
      <div class="mono" style="font-size:15px;letter-spacing:.14em;color:var(--ember);margin-top:8px">SECOND MODEL FAMILY</div></div>
    <div class="abs cr-open" style="left:${110 + 4 * 344}px;top:528px;width:324px">
      <div style="height:2px;background:var(--mercury)"></div>
      <div class="mono" style="font-size:15px;letter-spacing:.14em;color:var(--mercury);margin-top:8px">OPEN WEIGHTS · FREE TIER</div></div>`);
  cue(tSealed + .1, 'stamp', .8); cue(tFive, 'blip', .6); cue(tThree1, 'blip', .6); cue(tThree2, 'blip', .6);
  const chips = $$('.cr-chip', root);
  return t => {
    chap(t, t0);
    [tFive, tThree1, tThree2].forEach((tc, i) => { const p = E.outExpo(P(t, tc - .1, .5)); show(chips[i], p); chips[i].style.transform = `translateY(${(1 - p) * 20}px)`; });
    SEATS.forEach((st, i) => {
      const v = lampLevel(t, st.t - .05, Infinity, i * 3);
      setLamp(st.lampEl, v);
      const p = E.outExpo(P(t, st.t - .05, .7));
      const pl = platesEl[i];
      pl.style.opacity = .16 + .84 * p;
      pl.style.transform = `translateY(${(1 - p) * 40}px)`;
      pl.style.boxShadow = `0 -30px 80px -40px rgba(${LAMPRGB[st.lamp][0]},${.55 * v})`;
      rise($('.cr-name', pl), t, st.t - .02, { stagger: .03 });
    });
    stamp($('.cr-seal', root), t, tSealed + .1, -9);
    const d = E.outExpo(P(t, tDiff, .6)); show($('.cr-diff', root), d); $('.cr-diff > div', root).style.transform = `scaleX(${d})`; $('.cr-diff > div', root).style.transformOrigin = '0 0';
    const o = E.outExpo(P(t, tOpen, .6)); show($('.cr-open', root), o); $('.cr-open > div', root).style.transform = `scaleX(${o})`; $('.cr-open > div', root).style.transformOrigin = '0 0';
  };
});

/* ======================= LINE ======================= */
scene('line', (root, s) => {
  const t0 = s.start + .4;
  const c = {
    spec: at('line', 'spec', 1), req: at('line', 'requirement'), quote: at('line', 'quoting'), exam: at('line', 'examiner', 1), sealed: at('line', 'sealed'),
    build: at('line', 'builder', 1), never: at('line', 'never'), every: at('line', 'every'), verdicts: at('line', 'verdicts'), repair: at('line', 'repair'),
    closes: at('line', 'closes'), passes: at('line', 'passes'), accepts: at('line', 'accepts'), same: at('line', 'same'), iso: at('line', 'isolated'),
    next: at('line', 'next'), copy: at('line', 'copy'), touched: at('line', 'touched'),
  };
  const chap = chapter(root, '03', 'THE LINE');
  const N = {
    spec: [90, 470, 180, 136, 'INPUT', 'SPEC', 'one stage at a time', 'var(--paper)', c.spec],
    lead: [330, 470, 260, 136, 'LEAD', 'REQ. LIST', 'numbered; each line quotes the spec', 'var(--sodium)', c.req],
    exam: [670, 250, 290, 136, 'EXAMINER', 'SEALED EXAM', 'written from the spec alone', 'var(--verd)', c.exam],
    build: [670, 700, 290, 136, 'BUILDER', 'REVISION', 'code, own tests, measured numbers', 'var(--halide)', c.build],
    grade: [1060, 370, 290, 124, 'EXAMINER', 'GRADES', 'clean copy, sealed tests', 'var(--verd)', c.every + .5],
    attack: [1060, 580, 290, 124, 'BREAKER', 'ATTACKS', 'probes, load, planted bugs', 'var(--ember)', c.every + .5],
    repair: [1060, 800, 290, 124, 'LEAD', 'ONE REPAIR LIST', 'both verdicts merged', 'var(--sodium)', c.repair - .1],
    gate: [1420, 452, 210, 166, 'GATE', 'SAME REVISION', 'pass + accept + isolated check', 'var(--sodium)', c.same - .2],
    closed: [1680, 470, 190, 136, 'STAGE', 'CLOSED', 'never touched again', 'var(--verd)', c.next],
    next: [1680, 700, 190, 120, 'NEXT STAGE', 'COPY', 'starts from it', 'var(--paper)', c.copy],
  };
  root.insertAdjacentHTML('beforeend', `<svg class="abs ln-svg" style="left:0;top:0" width="1920" height="1080"></svg>`);
  const svg = $('.ln-svg', root);
  const EDGES = {
    e1: ['M270,535 L330,535', c.spec + .3], e2: ['M590,535 C630,535 630,315 670,315', c.exam - .1], e3: ['M590,535 C630,535 630,765 670,765', c.build - .1],
    e4: ['M960,765 C1010,765 1010,432 1060,432', c.every], e5: ['M960,765 C1010,765 1010,642 1060,642', c.every], e6: ['M960,315 C1010,315 1010,432 1060,432', c.every + .2],
    e7a: ['M1350,432 C1400,432 1400,855 1350,855', c.repair - .3], e7b: ['M1350,642 C1385,642 1385,855 1350,855', c.repair - .3], e8: ['M1060,855 C1010,855 1010,800 960,800', c.repair + .3],
    e9a: ['M1350,432 C1385,432 1385,505 1420,505', c.same - .4], e9b: ['M1350,642 C1385,642 1385,565 1420,565', c.same - .4],
    e10: ['M1630,535 L1680,535', c.next - .2], e11: ['M1775,606 L1775,700', c.copy - .15],
  };
  const paths = {};
  for (const k in EDGES) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    g.setAttribute('d', EDGES[k][0]); g.setAttribute('fill', 'none'); g.setAttribute('stroke', '#6B6151'); g.setAttribute('stroke-width', '2.5');
    svg.appendChild(g);
    const f = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    f.setAttribute('d', EDGES[k][0]); f.setAttribute('fill', 'none'); f.setAttribute('stroke', '#FF9E1B'); f.setAttribute('stroke-width', '2.5'); f.setAttribute('stroke-dasharray', '4 22');
    svg.appendChild(f);
    paths[k] = { g, f, len: g.getTotalLength(), t: EDGES[k][1] };
  }
  for (const k in N) {
    const [x, y, w, hh, lab, title, sub, col] = N[k];
    root.insertAdjacentHTML('beforeend', `<div class="plate ln-node" data-k="${k}" style="left:${x}px;top:${y}px;width:${w}px;height:${hh}px;border-top:4px solid ${col}">
      <div class="abs label" style="left:16px;top:14px;color:${col}">${lab}</div>
      <div class="abs big ln-title" style="left:15px;top:38px;right:10px;font-size:${k === 'closed' ? 30 : 40}px;white-space:${k === 'gate' ? 'normal' : 'nowrap'}">${title}</div>
      <div class="abs ln-sub" style="left:16px;top:${k === 'gate' ? 116 : 84}px;right:12px;font-size:17px;line-height:1.2;color:var(--dim)">${sub}</div></div>`);
    cue(N[k][8], 'blip', .5);
  }
  const node = k => $(`.ln-node[data-k="${k}"]`, root);
  root.insertAdjacentHTML('beforeend', `
    <div class="abs ln-wall" style="left:650px;top:470px;width:330px;height:150px">
      <div style="position:absolute;left:0;top:0;width:100%;height:24px;background:repeating-linear-gradient(-45deg,var(--sodium) 0 14px,#0B0A08 14px 28px)"></div>
      <div class="mono" style="position:absolute;left:0;top:36px;width:100%;font-size:17px;letter-spacing:.1em;line-height:1.35;color:var(--sodium);text-align:center">THE BUILDER NEVER<br>SEES THE EXAM.<br><span style="color:var(--dim)">ONLY WHAT FAILED.</span></div>
      <div style="position:absolute;left:0;bottom:0;width:100%;height:24px;background:repeating-linear-gradient(-45deg,var(--sodium) 0 14px,#0B0A08 14px 28px)"></div></div>
    <div class="stamp ln-st-seal" style="left:830px;top:226px;font-size:30px;color:var(--verd)">SEALED</div>
    <div class="stamp ln-st-pass1" style="left:1225px;top:350px;font-size:30px;color:var(--verd)">PASS</div>
    <div class="stamp ln-st-rej" style="left:1190px;top:560px;font-size:30px;color:var(--ember)">REJECT</div>
    <div class="stamp ln-st-pass2" style="left:1225px;top:350px;font-size:30px;color:var(--verd)">PASS</div>
    <div class="stamp ln-st-acc" style="left:1190px;top:560px;font-size:30px;color:var(--verd)">ACCEPT</div>
    <div class="abs mono ln-claimed" style="left:1420px;top:632px;width:250px;font-size:15px;line-height:1.5;color:var(--verd)"></div>
    <div class="abs mono ln-lock" style="left:1700px;top:574px;width:160px;font-size:14px;letter-spacing:.14em;color:var(--verd)"></div>
    <div class="abs mono ln-tok" style="font-size:15px;padding:4px 8px;background:var(--sodium);color:#0A0908;font-weight:600">rev 2e2a9b7</div>
    <div class="abs mono ln-tok" style="font-size:15px;padding:4px 8px;background:var(--sodium);color:#0A0908;font-weight:600">rev 2e2a9b7</div>
    <div class="abs ln-reqs mono" style="left:346px;top:420px;font-size:14px;color:var(--sodium)"></div>`);
  ['ln-st-seal', 'ln-st-pass1', 'ln-st-rej', 'ln-st-pass2', 'ln-st-acc'].forEach(k => show($('.' + k, root), 0));
  cue(c.sealed + .1, 'stamp', .6); cue(c.verdicts - .1, 'stamp', .7); cue(c.verdicts + .15, 'stamp', .8); cue(c.passes, 'stamp', .7); cue(c.accepts, 'stamp', .8);
  cue(c.next, 'flaps', .6); cue(c.touched, 'clunk', .5);
  const toks = $$('.ln-tok', root);
  const along = (k, p) => { const pp = paths[k]; const pt = pp.g.getPointAtLength(pp.len * clamp(p)); return [pt.x, pt.y]; };
  const placeTok = (el, xy, a = 1) => { css(el, { left: (xy[0] - 112) + 'px', top: (xy[1] - 34) + 'px' }); show(el, a); };
  return t => {
    chap(t, t0);
    for (const k in paths) {
      const pp = paths[k]; const p = E.outCubic(P(t, pp.t, .6));
      pp.g.style.strokeDasharray = pp.len; pp.g.style.strokeDashoffset = pp.len * (1 - p);
      pp.f.style.opacity = p; pp.f.style.strokeDashoffset = -t * 50;
    }
    for (const k in N) {
      const e = node(k); const p = E.outExpo(P(t, N[k][8] - .1, .6));
      show(e, p); e.style.transform = `translateY(${(1 - p) * 26}px)`;
    }
    // requirement list ticker on the lead node
    const reqs = $('.ln-reqs', root);
    const nReq = Math.floor(clamp((t - c.quote) * 6, 0, 9));
    reqs.textContent = t >= c.quote ? Array.from({ length: nReq }, (_, i) => 'R' + (i + 1)).join(' ') : '';
    stamp($('.ln-st-seal', root), t, c.sealed + .1, -6);
    const wall = $('.ln-wall', root); const wp = E.outExpo(P(t, c.never - .05, .6)); show(wall, wp); wall.style.transform = `scaleX(${.6 + .4 * wp})`;
    // round 1: tokens to reviewers, verdicts, repair, back to builder
    let a0 = 0, a1 = 0, xy0 = [0, 0], xy1 = [0, 0];
    if (t >= c.every && t < c.verdicts) { const p = E.inOutCubic(P(t, c.every + .1, 1.1)); xy0 = along('e4', p); xy1 = along('e5', p); a0 = a1 = 1; }
    else if (t >= c.verdicts && t < c.repair + .3) { xy0 = along('e4', 1); xy1 = along('e5', 1); a0 = a1 = 1 - P(t, c.repair - .4, .3); }
    else if (t >= c.repair + .3 && t < c.closes) { const p = E.inOutCubic(P(t, c.repair + .35, .9)); xy0 = along('e8', p); a0 = 1 - P(t, c.closes - .4, .3); }
    else if (t >= c.closes && t < c.same) { const p = E.inOutCubic(P(t, c.closes + .05, 1.0)); xy0 = along('e4', p); xy1 = along('e5', p); a0 = a1 = 1; }
    else if (t >= c.same && t < c.next) { const p = E.inOutCubic(P(t, c.same - .3, .9)); xy0 = along('e9a', p); xy1 = along('e9b', p); a0 = a1 = 1 - P(t, c.iso, .4); }
    placeTok(toks[0], xy0, a0); placeTok(toks[1], xy1, a1);
    const r1 = t < c.closes;
    if (r1) { stamp($('.ln-st-pass1', root), t, c.verdicts - .1, -7); stamp($('.ln-st-rej', root), t, c.verdicts + .15, -7); show($('.ln-st-pass2', root), 0); show($('.ln-st-acc', root), 0); }
    else { show($('.ln-st-pass1', root), 0); show($('.ln-st-rej', root), 0); stamp($('.ln-st-pass2', root), t, c.passes, -7); stamp($('.ln-st-acc', root), t, c.accepts, -7); }
    const gate = node('gate');
    const glit = P(t, c.same, .4); gate.style.boxShadow = `0 0 ${50 * glit}px rgba(63,199,160,${.5 * glit})`; gate.style.borderTopColor = glit > .5 ? 'var(--verd)' : 'var(--sodium)';
    type($('.ln-claimed', root), '$ harness run --isolated', t, c.iso, 40, false);
    const cl = $('.ln-claimed', root);
    if (t > c.iso + .8) cl.innerHTML = '$ harness run --isolated<br><span style="color:var(--paper)">claimed stage: N</span>';
    const closedTitle = $('.ln-title', node('closed'));
    flap(closedTitle, 'CLOSED', t, c.next + .1, { per: .06, spin: .45 });
    const cn = node('closed');
    const lk = P(t, c.touched, .4);
    cn.style.background = lk > 0 ? `repeating-linear-gradient(-45deg, rgba(63,199,160,${.14 * lk}) 0 10px, transparent 10px 20px), linear-gradient(180deg,#1F1C17,#15120F)` : '';
    type($('.ln-lock', root), 'LOCKED', t, c.touched + .1, 20, false);
  };
});

/* ======================= ROOM ======================= */
scene('room', (root, s) => {
  const tReal = at('room', 'real'), tFive = at('room', 'five'), tLead = at('room', 'lead'), tWith = at('room', 'withdraws'), tFrom = at('room', 'from'), t41 = at('room', 'forty-one');
  const MX = 210, MY = 168, MW = 1500, MH = Math.round(1500 * 990 / 1902);
  root.innerHTML = `
    <div class="abs mlabel" style="left:${MX}px;top:${MY - 40}px;color:var(--paper)">04 / THE ROOM — BAND DESKTOP, RUN 7</div>
    <div class="abs mlabel rm-right" style="left:${MX}px;width:${MW}px;top:${MY - 40}px;text-align:right">SCREEN RECORDING · 16 DEC 2026, 09:34 IST</div>
    <div class="monitor rm-mon" style="left:${MX}px;top:${MY}px;width:${MW}px;height:${MH}px">
      <img class="rm-img" src="assets/band/handoff2.png" width="1902" height="990">
      <img class="rm-lapse" width="1440" height="750" style="opacity:0">
      <div class="spot rm-spot"></div>
      <div class="scan"></div>
    </div>
    <div class="callout rm-call"></div>
    <div class="abs rm-lapsebox" style="left:${MX + MW - 600}px;top:${MY + MH - 200}px;width:580px;height:180px;background:rgba(8,7,6,.86);border:1px solid var(--line);border-left:6px solid var(--sodium);padding:20px 26px">
      <div class="label">FIRST MESSAGE → FINAL REPORT</div>
      <div class="stencil sod rm-hours" style="font-size:96px;margin-top:6px">41 h 32 min</div>
      <div class="mono" style="font-size:15px;color:var(--dim);margin-top:4px">TIME-LAPSE OF THE ROOM · 16 DEC 09:38 → 17 DEC 12:20</div>
    </div>`;
  corners(root, MX - 22, MY - 22, MW + 44, MH + 44, 30, 3);
  const mon = $('.rm-mon', root), im = $('.rm-img', root), lapse = $('.rm-lapse', root), spot = $('.rm-spot', root), call = $('.rm-call', root), box = $('.rm-lapsebox', root);
  img('assets/band/handoff2.png');
  const R = { full: [0, 0, 1902, 990], five: [1650, 52, 250, 430], lead: [684, 82, 716, 438], exam: [684, 534, 716, 284] };
  const keys = [{ t: 0, r: R.full }, { t: tFive - .2, r: R.five, d: 1.0 }, { t: tLead - .3, r: R.lead, d: 1.1 }, { t: tWith - .3, r: R.exam, d: 1.0 }, { t: tFrom - .2, r: R.full, d: .7 }];
  const CALLS = [[tFive, '5 agents · 1 room · they talk only by @handle', R.five], [tLead, 'Handoff · Lead → Builder · stage 3, repair round 1', R.lead], [tWith, 'Examiner withdraws its own pass · adds a test per fault', R.exam]];
  CALLS.forEach(x => { cue(x[0] - .25, 'whoosh', .35); cue(x[0] + .5, 'blip', .6); });
  cue(tFrom - .1, 'lapse', 1);
  let lastLapse = -1;
  return t => {
    // monitor entrance: tilt to flat
    const ent = E.outExpo(P(t, s.start + .15, 1.3));
    mon.style.transform = `perspective(2200px) rotateX(${(1 - ent) * 16}deg) rotateY(${(1 - ent) * -10}deg) scale(${.9 + .1 * ent})`;
    mon.style.opacity = clamp(ent * 1.5);
    const r = camRect(t, keys);
    const cam = applyCam(im, 1902, 990, MW, MH, r);
    // spotlight and callout
    let active = null;
    for (const cl of CALLS) if (t >= cl[0] && (!active || cl[0] > active[0])) active = cl;
    const lapsing = t >= tFrom - .2;
    if (active && !lapsing) {
      placeSpot(spot, cam, active[2], 10);
      const a = E.outCubic(P(t, active[0] + .45, .35));
      show(spot, a);
      call.textContent = active[1];
      css(call, { left: (MX + 26) + 'px', top: (MY + MH - 20) + 'px' });
      show(call, a); call.style.transform = `translateY(${(1 - a) * 12}px)`;
    } else { show(spot, 0); show(call, 0); }
    // time-lapse
    const lp = P(t, tFrom, s.end - tFrom - .45);
    show(lapse, lapsing ? E.outCubic(P(t, tFrom - .1, .3)) : 0);
    if (lapsing) {
      const idx = Math.floor(lp * (LAPSE.length - 1));
      if (idx !== lastLapse) { lapse.src = 'assets/lapse/' + LAPSE[idx]; needDecode(lapse.decode()); lastLapse = idx; }
      lapse.style.transform = `scale(${MW / 1440})`;
    }
    const b = E.outExpo(P(t, t41 - .3, .7)); show(box, b); box.style.transform = `translateX(${(1 - b) * 60}px)`;
  };
});

/* ======================= CAUGHT ======================= */
scene('caught', (root, s) => {
  const t0 = s.start + .45;
  const c = {
    best: at('caught', 'best'), passed: at('caught', 'passed'), probe: at('caught', 'probe'), imp: at('caught', 'import', 1), late: at('caught', 'late'),
    rebuilt: at('caught', 'rebuilt'), changed: at('caught', 'changed'), must: at('caught', 'must'), rejected: at('caught', 'rejected'), exam: at('caught', 'examiner'),
    builder: at('caught', 'builder'), three: at('caught', 'three', 1), each: at('caught', 'each'), four: at('caught', 'four', 2), five: at('caught', 'five'),
    even: at('caught', 'even'), plants: at('caught', 'plants'), caughtw: at('caught', 'caught'),
  };
  const chap = chapter(root, '05', 'CAUGHT');
  // part A
  root.insertAdjacentHTML('beforeend', `
    <div class="abs ca-a" style="left:120px;top:300px">
      <div class="line big ca-h1" style="font-size:128px">A BUG THE OFFICIAL</div>
      <div class="line big ca-h2" style="font-size:128px">CHECKS <span class="emb">NEVER SAW.</span></div>
      <div class="plate ca-pass" style="left:0;top:330px;width:760px;height:120px;border-left:6px solid var(--verd)">
        <div class="abs label" style="left:26px;top:20px">STAGE 4 · SUPPLIED CHECKS</div>
        <div class="abs stencil ver" style="left:24px;top:46px;font-size:64px">ALL PASS</div>
        <div class="abs mono" style="right:24px;top:58px;font-size:20px;color:var(--dim)">and the bug was still there</div>
      </div>
    </div>`);
  // part B: the probe diagram
  const AX0 = 200, AX1 = 1720, DAYS = 13;
  const dx = d => AX0 + (d - 1) * (AX1 - AX0) / (DAYS - 1);
  root.insertAdjacentHTML('beforeend', `<div class="abs ca-b" style="left:0;top:0;width:1920px;height:1080px">
      <div class="abs label" style="left:122px;top:236px;font-size:17px;color:var(--paper)">THE BREAKER'S OWN PROBE · STAGE 4</div>
      <div class="abs ca-steps" style="left:120px;top:290px;display:flex;gap:18px"></div>
      <div class="abs" style="left:${AX0}px;top:700px;width:${AX1 - AX0}px;height:2px;background:#4A4237"></div>
      ${Array.from({ length: DAYS }, (_, i) => `<div class="abs mono" style="left:${dx(i + 1) - 30}px;top:716px;width:60px;text-align:center;font-size:16px;color:var(--dim)">day ${i + 1}</div><div class="abs" style="left:${dx(i + 1)}px;top:692px;width:2px;height:16px;background:#4A4237"></div>`).join('')}
      <div class="abs ca-bar" style="top:610px;height:56px;background:rgba(255,158,27,.22);border:2px solid var(--sodium)"></div>
      <div class="abs mono ca-barlab" style="top:560px;font-size:20px;color:var(--paper);white-space:nowrap"></div>
      <div class="abs ca-imp" style="left:${dx(5) - 80}px;top:440px;width:160px;text-align:center">
        <div class="mono" style="font-size:15px;letter-spacing:.1em;color:var(--paper);background:#1E1A15;border:1px solid var(--line);padding:6px">OLDER EXPORT<br>IMPORTED</div>
        <div style="width:2px;height:44px;background:var(--paper);margin:0 auto"></div></div>
      <div class="abs ca-late" style="left:${dx(12) - 80}px;top:440px;width:160px;text-align:center">
        <div class="mono" style="font-size:15px;letter-spacing:.1em;color:#0A0908;background:var(--ember);padding:6px">LATE SCAN<br>FOR DAY 12</div>
        <div style="width:2px;height:44px;background:var(--ember);margin:0 auto"></div></div>
      <div class="plate ca-rule" style="left:560px;top:790px;width:800px;height:120px;border-left:6px solid var(--ember)">
        <div class="abs label" style="left:26px;top:20px">THE SPEC</div>
        <div class="abs big" style="left:24px;top:48px;font-size:52px">A FIX-BY DAY NEVER CHANGES.</div></div>
      <div class="stamp ca-broken" style="left:1250px;top:770px;font-size:54px;color:var(--ember)">BROKEN</div>
    </div>`);
  const STEPS = [['1', 'IMPORT AN OLDER STAGE\'S EXPORT', c.imp], ['2', 'SEND A LATE SCAN', c.late], ['3', 'THE SERVICE REBUILDS ITS HISTORY', c.rebuilt]];
  const stepsEl = $('.ca-steps', root);
  STEPS.forEach(([n, txt]) => stepsEl.insertAdjacentHTML('beforeend', `<div class="ca-step" style="display:flex;align-items:center;gap:14px;background:#17140F;border:1px solid var(--line);padding:10px 20px 8px 12px">
    <span class="stencil sod" style="font-size:46px">${n}</span><span class="big" style="font-size:30px;letter-spacing:.04em">${txt}</span></div>`));
  STEPS.forEach(x => cue(x[2], 'blip', .6)); cue(c.changed, 'error', .9); cue(c.must + .3, 'stamp', 1);
  // part C: real footage of the reject and the test-first fix
  const MX = 830, MY = 262, MW = 970, MH = 600;
  root.insertAdjacentHTML('beforeend', `<div class="abs ca-c" style="left:0;top:0;width:1920px;height:1080px">
      <div class="abs ca-log" style="left:120px;top:250px;width:640px"></div>
      <div class="abs mlabel" style="left:${MX}px;top:${MY - 34}px;color:var(--paper)">BAND ROOM · RUN 7 · 16 DEC 21:58 → 22:00</div>
      <div class="monitor ca-mon" style="left:${MX}px;top:${MY}px;width:${MW}px;height:${MH}px">
        <img class="ca-img1" src="assets/band/reject.png" width="1902" height="990">
        <img class="ca-img2" src="assets/band/correction.png" width="1902" height="990" style="opacity:0">
        <div class="spot ca-spot"></div><div class="scan"></div></div>
      <div class="stamp ca-rej" style="left:${MX + MW - 330}px;top:${MY + MH - 120}px;font-size:58px;color:var(--ember)">REJECT</div>
    </div>`);
  img('assets/band/reject.png'); img('assets/band/correction.png');
  const LOG = [['21:58 · BREAKER', 'REJECT 2e2a9b7, with a reproduction', 'var(--ember)', c.rejected], ['22:00 · EXAMINER', 'Test written first: d863fe7. It fails on 2e2a9b7.', 'var(--verd)', c.exam], ['BUILDER', 'Fixes it, with its own tests: c37f020', 'var(--halide)', c.builder]];
  const logEl = $('.ca-log', root);
  LOG.forEach(([a, b, col]) => logEl.insertAdjacentHTML('beforeend', `<div class="ca-entry" style="border-left:5px solid ${col};padding:10px 0 12px 22px;margin-bottom:26px;background:linear-gradient(90deg,rgba(255,255,255,.03),transparent)">
    <div class="mono" style="font-size:17px;letter-spacing:.12em;color:${col}">${a}</div><div style="font-size:31px;line-height:1.25;margin-top:6px">${b}</div></div>`));
  LOG.forEach(x => cue(x[3], 'blip', .6)); cue(c.rejected + .35, 'stamp', 1);
  // part D: the ladder
  const ROUTES = [['1', 'Older export imported into stage 4', 'be52223', 'ba87366'], ['2', 'Stage-1/2 export carried through a stage-3 service', 'ea7fb47', '2e2a9b7'],
    ['3', 'Exposures closed before the export', 'd863fe7', 'c37f020'], ['4', 'Closed and reopened on the same day', 'e20549d', 'a255e00']];
  root.insertAdjacentHTML('beforeend', `<div class="abs ca-d" style="left:0;top:0;width:1920px;height:1080px">
      <div class="abs label" style="left:122px;top:236px;font-size:17px;color:var(--paper)">THE SAME LOSS ON THREE MORE ROUTES · EVERY TIME: TEST FIRST, THEN FIX</div>
      <div class="abs mono" style="left:1188px;top:282px;font-size:14px;letter-spacing:.16em;color:var(--verd)">EXAMINER · TEST</div>
      <div class="abs mono" style="left:1452px;top:282px;font-size:14px;letter-spacing:.16em;color:var(--halide)">BUILDER · FIX</div>
      ${ROUTES.map(([n, r, a, b], i) => `<div class="plate ca-row" style="left:120px;top:${312 + i * 112}px;width:1680px;height:96px">
        <div class="abs label" style="left:24px;top:16px">ROUND ${n}</div>
        <div class="abs" style="left:24px;top:40px;font-size:32px">${r}</div>
        <div class="abs mono ca-test" style="left:1066px;top:26px;font-size:24px;padding:6px 14px;border:2px solid var(--verd);color:var(--verd)">${a}</div>
        <div class="abs mono ca-arrow" style="left:1250px;top:30px;font-size:28px;color:var(--dim)">→</div>
        <div class="abs mono ca-fix" style="left:1330px;top:26px;font-size:24px;padding:6px 14px;border:2px solid var(--halide);color:var(--halide)">${b}</div>
        <div class="abs mono ca-ok" style="left:1530px;top:32px;font-size:20px;letter-spacing:.14em;color:var(--verd)">FIXED</div></div>`).join('')}
      <div class="stamp ca-acc" style="left:1180px;top:770px;font-size:50px;color:var(--verd)">ACCEPT a255e00</div>
      <div class="abs mono ca-acclab" style="left:120px;top:790px;font-size:22px;color:var(--paper);line-height:1.5">17 DEC 11:55 · BREAKER ACCEPTS<br><span style="color:var(--dim)">all five import routes pass</span></div>
    </div>`);
  const rows = $$('.ca-row', root);
  const rowT = i => i === 0 ? c.three - .1 : c.each + (i - 1) * .55;
  rows.forEach((_, i) => { cue(rowT(i), 'tick', .6); cue(rowT(i) + .35, 'tick', .5); });
  cue(c.five + .2, 'stamp', 1);
  // part E: the exam is measured
  const HASH = ['26d9fb2', 'abfe391', '8e1f3c3', 'e2ca832'];
  root.insertAdjacentHTML('beforeend', `<div class="abs ca-e" style="left:0;top:0;width:1920px;height:1080px">
      <div class="abs line big ca-eh" style="left:120px;top:236px;font-size:92px">THE EXAM IS MEASURED TOO.</div>
      <div class="abs mono" style="left:122px;top:340px;font-size:21px;color:var(--dim)">Each stage the Breaker plants three realistic bugs in a throwaway copy, then runs the exam against each one.</div>
      ${HASH.map((hh, i) => `<div class="plate ca-col" style="left:${120 + i * 428}px;top:410px;width:404px;height:470px">
        <div class="abs label" style="left:22px;top:18px">STAGE ${i + 1}</div>
        ${[0, 1, 2].map(k => `<div class="abs mono ca-bug" style="left:22px;top:${58 + k * 82}px;width:360px;height:66px;display:flex;align-items:center;justify-content:space-between;padding:0 18px;font-size:22px;border:2px solid var(--ember);color:var(--ember)"><span>PLANTED BUG ${k + 1}</span><span class="ca-bugst"></span></div>`).join('')}
        <div class="abs stencil ca-score" style="left:22px;top:318px;font-size:96px;color:var(--verd)">3/3</div>
        <div class="abs mono" style="left:24px;bottom:20px;font-size:17px;color:var(--dim)">exam caught all three · ${hh}</div></div>`).join('')}
    </div>`);
  const bugs = $$('.ca-bug', root);
  bugs.forEach((_, i) => cue(c.caughtw + (i % 3) * .09 + Math.floor(i / 3) * .2, 'tick', .4));
  cue(c.even - .1, 'whoosh', .5); cue(c.probe - .1, 'whoosh', .4); cue(c.three - .2, 'whoosh', .4);
  const A = $('.ca-a', root), B = $('.ca-b', root), C = $('.ca-c', root), D = $('.ca-d', root), Ee = $('.ca-e', root);
  const im1 = $('.ca-img1', root), im2 = $('.ca-img2', root), spot = $('.ca-spot', root);
  const RJ = [600, 318, 716, 210], EX = [600, 296, 716, 290];
  return t => {
    chap(t, t0);
    const phase = (a, b) => (t >= a - .05 && t < b) ? Math.min(E.outCubic(P(t, a - .05, .35)), 1 - P(t, b - .3, .3)) : 0;
    // A
    show(A, phase(s.start, c.probe));
    rise($('.ca-h1', root), t, c.best - .1); rise($('.ca-h2', root), t, c.best + .4);
    const pp = E.outExpo(P(t, c.passed - .1, .6)); show($('.ca-pass', root), pp); $('.ca-pass', root).style.transform = `translateY(${(1 - pp) * 30}px)`;
    // B
    show(B, phase(c.probe, c.rejected));
    $$('.ca-step', root).forEach((e, i) => { const p = E.outExpo(P(t, STEPS[i][2] - .1, .5)); show(e, p); e.style.transform = `translateY(${(1 - p) * 20}px)`; });
    const mv = E.inOutCubic(P(t, c.changed - .15, .8));
    const d0 = lerp(1, 3, mv), d1 = lerp(8, 10, mv);
    const bar = $('.ca-bar', root);
    css(bar, { left: dx(d0) + 'px', width: (dx(d1) - dx(d0)) + 'px', borderColor: mv > .5 ? 'var(--ember)' : 'var(--sodium)', background: mv > .5 ? 'rgba(236,74,47,.22)' : 'rgba(255,158,27,.22)' });
    show(bar, E.outCubic(P(t, c.probe, .5)));
    const lab = $('.ca-barlab', root);
    lab.innerHTML = mv < .5 ? 'EXPOSURE · OPENED DAY 1 · <span class="sod">FIX-BY DAY 8</span> · RISK 1,350'
      : 'EXPOSURE · OPENED DAY <span class="emb">3</span> · <span class="emb">FIX-BY DAY 10</span> · RISK <span class="emb">270</span> <span style="color:var(--dim);text-decoration:line-through">day 1 · day 8 · 1,350</span>';
    css(lab, { left: dx(d0) + 'px' }); show(lab, E.outCubic(P(t, c.probe + .2, .5)));
    const ip = E.outBack(P(t, c.imp, .45)); show($('.ca-imp', root), clamp(ip * 2)); $('.ca-imp', root).style.transform = `translateY(${(1 - clamp(ip)) * -40}px)`;
    const lp = E.outBack(P(t, c.late, .45)); show($('.ca-late', root), clamp(lp * 2)); $('.ca-late', root).style.transform = `translateY(${(1 - clamp(lp)) * -40}px)`;
    const rp = E.outExpo(P(t, c.must - .2, .5)); show($('.ca-rule', root), rp);
    stamp($('.ca-broken', root), t, c.must + .3, -8);
    // C
    show(C, phase(c.rejected, c.three));
    $$('.ca-entry', root).forEach((e, i) => { const p = E.outExpo(P(t, LOG[i][3] - .1, .55)); show(e, p); e.style.transform = `translateX(${(1 - p) * -30}px)`; });
    const useExam = t >= c.exam - .2;
    const sw = E.inOutCubic(P(t, c.exam - .2, .4));
    im2.style.opacity = sw;
    const camR = useExam ? EX : RJ;
    const k = E.outExpo(P(t, c.rejected - .1, 1.0));
    const r = useExam ? EX : [lerp(0, RJ[0], k), lerp(0, RJ[1], k), lerp(1902, RJ[2], k), lerp(990, RJ[3], k)];
    const cam = applyCam(im1, 1902, 990, MW, MH, useExam ? RJ : r);
    applyCam(im2, 1902, 990, MW, MH, EX);
    const camShown = useExam ? applyCam(im2, 1902, 990, MW, MH, EX) : cam;
    placeSpot(spot, camShown, camR, 8); show(spot, E.outCubic(P(t, c.rejected + .5, .3)));
    stamp($('.ca-rej', root), t, c.rejected + .35, -8);
    if (t > c.exam - .2) show($('.ca-rej', root), 1 - sw);
    // D
    show(D, phase(c.three, c.even));
    rows.forEach((row, i) => {
      const tr = rowT(i); const p = E.outExpo(P(t, tr - .1, .5));
      show(row, p); row.style.transform = `translateX(${(1 - p) * 50}px)`;
      show($('.ca-test', row), E.outCubic(P(t, tr, .25)));
      show($('.ca-arrow', row), E.outCubic(P(t, tr + .2, .2)));
      show($('.ca-fix', row), E.outCubic(P(t, tr + .35, .25)));
      show($('.ca-ok', row), E.outCubic(P(t, tr + .5, .25)));
    });
    stamp($('.ca-acc', root), t, c.five + .2, -5);
    show($('.ca-acclab', root), E.outCubic(P(t, c.five + .4, .5)));
    // E
    show(Ee, phase(c.even, s.end + 1));
    rise($('.ca-eh', root), t, c.even - .05, { y: 100 });
    $$('.ca-col', root).forEach((col, i) => { const p = E.outExpo(P(t, c.plants - .2 + i * .1, .6)); show(col, p); col.style.transform = `translateY(${(1 - p) * 40}px)`; });
    bugs.forEach((b, i) => {
      const tc = c.caughtw + (i % 3) * .09 + Math.floor(i / 3) * .2;
      const caught = t >= tc;
      b.style.borderColor = caught ? 'var(--verd)' : 'var(--ember)'; b.style.color = caught ? 'var(--verd)' : 'var(--ember)';
      b.style.background = caught ? 'rgba(63,199,160,.1)' : 'transparent';
      $('.ca-bugst', b).textContent = caught ? 'CAUGHT' : '';
    });
    $$('.ca-score', root).forEach((sc, i) => show(sc, E.outCubic(P(t, c.caughtw + .3 + i * .2, .4))));
  };
});

/* ======================= OUTPUT ======================= */
scene('output', (root, s) => {
  const t0 = s.start + .4;
  const c = { result: at('output', 'result'), all: at('output', 'all'), empty: at('output', 'empty'), h1: at('output', 'hundred', 1), twelve: at('output', 'twelve'),
    sixty: at('output', 'sixty'), s78: at('output', 'seventy-eight'), k21: at('output', 'twenty-one'), dead: at('output', 'deadline'), dash: at('output', 'dashboard'), live: at('output', 'live') };
  const chap = chapter(root, '06', 'THE OUTPUT');
  // footage tile: FINAL REPORT
  const big = { x: 260, y: 236, w: 1400, h: Math.round(1400 * 990 / 1902) }, small = { x: 120, y: 236, w: 400, h: Math.round(400 * 990 / 1902) };
  root.insertAdjacentHTML('beforeend', `
    <div class="monitor op-mon"><img class="op-img" src="assets/band/accept.png" width="1902" height="990"><div class="spot op-spot"></div><div class="scan"></div></div>
    <div class="callout op-call">17 Dec 12:20 · Lead: FINAL REPORT — all four stages closed</div>
    <div class="abs mono op-tilelab" style="left:120px;top:${236 + small.h + 10}px;font-size:14px;letter-spacing:.14em;color:var(--dim)">ROOM · 17 DEC 12:20 · FINAL REPORT</div>
    <div class="plate op-t op-ta" style="left:560px;top:236px;width:500px;height:240px">
      <div class="abs label" style="left:24px;top:20px">STAGES CLOSED</div>
      <div class="abs stencil op-stages" style="left:22px;top:54px;font-size:118px"></div>
      <div class="abs mono" style="left:24px;bottom:18px;font-size:16px;color:var(--dim)">one run · one room · empty repo</div></div>
    <div class="plate op-t op-tb" style="left:1100px;top:236px;width:700px;height:240px">
      <div class="abs label" style="left:24px;top:20px">SEALED EXAM TESTS AT STAGE 4</div>
      <div class="abs stencil sod op-tests" style="left:22px;top:52px;font-size:150px">0</div>
      <div class="abs mono" style="left:300px;top:96px;font-size:20px;line-height:1.6;color:var(--dim)">stage 1 · 85<br>stage 2 · 139<br>stage 3 · 159</div></div>
    <div class="plate op-t op-tc" style="left:120px;top:516px;width:780px;height:420px">
      <div class="abs label" style="left:24px;top:20px">COMMITS · EVERY ONE BY A SEAT</div>
      <div class="abs stencil op-commits" style="left:22px;top:50px;font-size:130px">0</div>
      <div class="abs op-bars" style="left:24px;top:200px;width:730px"></div></div>
    <div class="plate op-t op-td" style="left:940px;top:516px;width:860px;height:268px">
      <div class="abs label" style="left:24px;top:20px">PLAN LOSS BELOW THE SPEC'S STARTING POLICY</div>
      <div class="abs op-loss" style="left:24px;top:56px;width:810px"></div></div>
    <div class="plate op-t op-te" style="left:940px;top:812px;width:860px;height:124px">
      <div class="abs label" style="left:24px;top:18px">BREAKER'S LARGEST STAGE-4 RUN</div>
      <div class="abs stencil op-req" style="left:22px;top:42px;font-size:72px">0</div>
      <div class="abs big op-late" style="left:330px;top:52px;font-size:46px">REQUESTS · <span class="ver">0 LATE</span></div></div>
    <div class="abs op-dash" style="left:260px;top:112px;width:1400px;height:800px">
      <div class="abs" style="left:0;top:0;width:1400px;height:42px;background:#1C1915;border:1px solid var(--line);display:flex;align-items:center;gap:14px;padding:0 16px">
        <span style="width:12px;height:12px;background:#3A342B;display:block"></span><span style="width:12px;height:12px;background:#3A342B;display:block"></span>
        <span class="mono" style="font-size:16px;color:var(--dim);margin-left:12px">localhost:8080/dashboard</span>
        <span class="mono op-filter" style="margin-left:auto;font-size:14px;letter-spacing:.14em;color:var(--sodium)">ECOSYSTEM: ALL</span></div>
      <div class="abs" style="left:0;top:42px;width:1400px;height:758px;overflow:hidden;background:#F4F0E8;border:1px solid var(--line);border-top:0">
        <img class="op-d0" src="assets/dash/dash_all_full.png" style="position:absolute;left:0;top:0;width:1400px">
        <img class="op-d1" src="assets/dash/dash_wren.png" style="position:absolute;left:0;top:0;width:1400px;opacity:0">
        <img class="op-d2" src="assets/dash/dash_heron.png" style="position:absolute;left:0;top:0;width:1400px;opacity:0">
        <img class="op-d3" src="assets/dash/dash_plain.png" style="position:absolute;left:0;top:0;width:1400px;opacity:0">
      </div>
      <div class="abs mono" style="left:0;top:812px;width:1400px;font-size:15px;letter-spacing:.12em;color:var(--dim);display:flex;justify-content:space-between">
        <span>EXPOSURE LEDGER · WRITTEN BY THE BUILDER SEAT</span><span>STAGE-4 CONTAINER · NO NETWORK · 45 DAYS OF THE KIT'S SIMULATED QUARTER</span></div>
    </div>`);
  ['accept.png'].forEach(f => img('assets/band/' + f));
  ['dash_all_full.png', 'dash_wren.png', 'dash_heron.png', 'dash_plain.png'].forEach(f => img('assets/dash/' + f));
  const SEATS = [['BUILDER', 36, 'var(--halide)'], ['BREAKER', 37, 'var(--ember)'], ['LEAD', 20, 'var(--sodium)'], ['EXAMINER', 19, 'var(--verd)']];
  $('.op-bars', root).innerHTML = SEATS.map(([n, v, col], i) => `<div style="display:flex;align-items:center;gap:14px;height:44px;margin-bottom:10px">
    <span class="mono" style="width:120px;font-size:17px;letter-spacing:.1em;color:${col}">${n}</span>
    <span class="op-bar" style="display:block;height:26px;background:${col};width:0" data-w="${v / 37 * 480}"></span>
    <span class="mono op-bv" style="font-size:20px">${v}</span></div>`).join('');
  const LOSS = [['STAGE 1', 46, 52, true], ['STAGE 2', 60.1, 60.1, false], ['STAGE 3', 65.5, 78.3, false], ['STAGE 4', 60.5, 73.8, false]];
  $('.op-loss', root).innerHTML = LOSS.map(([n, a, b, dim]) => `<div style="display:flex;align-items:center;gap:14px;height:42px;margin-bottom:6px">
    <span class="mono" style="width:90px;font-size:16px;letter-spacing:.1em;color:${dim ? 'var(--dim2)' : 'var(--dim)'}">${n}</span>
    <span style="position:relative;display:block;width:560px;height:20px;background:#211D18">
      <span class="op-lr" style="position:absolute;top:0;height:20px;left:${a / 100 * 560}px;width:${Math.max(6, (b - a) / 100 * 560)}px;background:${dim ? '#6B6151' : 'var(--sodium)'};transform-origin:0 50%"></span></span>
    <span class="mono" style="font-size:20px;color:${dim ? 'var(--dim2)' : 'var(--paper)'}">${a === b ? a + '%' : a + '–' + b + '%'}</span></div>`).join('');
  cue(c.all, 'flaps', .7); cue(c.h1, 'count', .8); cue(c.twelve, 'count', .8); cue(c.sixty, 'blip', .6); cue(c.k21, 'count', .8); cue(c.dash - .2, 'whoosh', .6);
  const mon = $('.op-mon', root), im = $('.op-img', root), spot = $('.op-spot', root), call = $('.op-call', root);
  const tiles = $$('.op-t', root), dash = $('.op-dash', root);
  const FR = [588, 340, 830, 500], FRL = [592, 792, 712, 40];
  const tSm = c.all - .25;
  const dTimes = { d1: c.dash + 1.4, d2: c.dash + 2.6, d3: c.dash + 3.8, back: c.dash + 5.0 };
  cue(dTimes.d1, 'blip', .4); cue(dTimes.d2, 'blip', .4); cue(dTimes.d3, 'blip', .4);
  const chapEl = $('.chap', root);
  return t => {
    chap(t, t0);
    show(chapEl, 1 - E.inCubic(P(t, c.dash - .35, .3)));
    // monitor moves from big to tile
    const m = E.inOutCubic(P(t, tSm, .8));
    const g = { x: lerp(big.x, small.x, m), y: lerp(big.y, small.y, m), w: lerp(big.w, small.w, m) };
    g.h = g.w * 990 / 1902;
    const ent = E.outExpo(P(t, s.start + .2, .9));
    css(mon, { left: g.x + 'px', top: g.y + 'px', width: g.w + 'px', height: g.h + 'px' });
    const dashOn = t >= c.dash - .3;
    show(mon, ent * (1 - E.inCubic(P(t, c.dash - .3, .3))));
    const cam = applyCam(im, 1902, 990, g.w, g.h, FR);
    placeSpot(spot, cam, FRL, 6 * (1 - m) + 2); show(spot, E.outCubic(P(t, c.result, .3)) * (1 - m));
    css(call, { left: (g.x + 20) + 'px', top: (g.y + g.h - 70) + 'px' }); show(call, E.outCubic(P(t, c.result + .1, .3)) * (1 - E.inCubic(P(t, tSm - .1, .3))));
    show($('.op-tilelab', root), P(t, tSm + .7, .4) * (dashOn ? 0 : 1));
    const tileT = [c.all, c.h1, c.twelve, c.sixty - .3, c.k21 - .2];
    tiles.forEach((e, i) => { const p = E.outExpo(P(t, tileT[i] - .15, .6)); show(e, p * (1 - E.inCubic(P(t, c.dash - .3, .3)))); e.style.transform = `translateY(${(1 - p) * 30}px)`; });
    flap($('.op-stages', root), '4/4', t, c.all, { per: .12, spin: .6 });
    count($('.op-tests', root), 189, t, c.h1, 1.6);
    count($('.op-commits', root), 112, t, c.twelve - .2, 1.4);
    $$('.op-bar', root).forEach((b, i) => { b.style.width = (+b.dataset.w * E.outExpo(P(t, c.twelve + .1 + i * .12, .8))) + 'px'; });
    $$('.op-lr', root).forEach((b, i) => { b.style.transform = `scaleX(${E.outExpo(P(t, c.sixty - .1 + i * .15, .8))})`; });
    count($('.op-req', root), 21626, t, c.k21, 1.4);
    show($('.op-late', root), E.outCubic(P(t, c.dead - .2, .4)));
    // dashboard
    const dp = E.outExpo(P(t, c.dash - .1, .8));
    show(dash, dashOn ? dp : 0); dash.style.transform = `perspective(2400px) rotateX(${(1 - dp) * 10}deg) translateY(${(1 - dp) * 40}px)`;
    const fade = (a) => E.inOutCubic(P(t, a, .3));
    const o1 = fade(dTimes.d1) * (1 - fade(dTimes.d2)), o2 = fade(dTimes.d2) * (1 - fade(dTimes.d3)), o3 = fade(dTimes.d3) * (1 - fade(dTimes.back));
    $('.op-d1', root).style.opacity = o1; $('.op-d2', root).style.opacity = o2; $('.op-d3', root).style.opacity = o3;
    $('.op-filter', root).textContent = 'ECOSYSTEM: ' + (o1 > .5 ? 'WREN' : o2 > .5 ? 'HERON' : o3 > .5 ? 'PLAIN' : 'ALL');
    const sc = E.inOutCubic(P(t, dTimes.back + .3, s.end - dTimes.back - .9));
    $('.op-d0', root).style.transform = `translateY(${-1500 * sc}px)`;
  };
});

/* ======================= BILL ======================= */
scene('bill', (root, s) => {
  const t0 = s.start + .4;
  const c = { cost: at('bill', 'cost'), n97: at('bill', 'ninety-seven'), f41: at('bill', 'forty-one'), paused: at('bill', 'paused'), job: at('bill', 'job'),
    resume: at('bill', 'resume'), three: at('bill', 'three'), steered: at('bill', 'steered'), human: at('bill', 'human'), word: at('bill', 'word') };
  const chap = chapter(root, '07', 'THE BILL');
  const L = [
    ['h', 'EXPOSURE FACTORY · RUN 7'], ['s', 'WORK ORDER · 15–17 DEC 2026'], ['r'],
    ['k', 'LEAD · BUILDER · EXAMINER', ''], ['v', 'claude-sonnet-5-5', '$72.95'],
    ['k', 'BREAKER', ''], ['v', 'gpt-6.2-sol', '$23.73'],
    ['k', 'ANALYST', ''], ['v', 'deepseek-v4.1-flash', '$0.00'], ['r'],
    ['t', 'TOTAL AT LIST PRICES', '$96.68'], ['r'],
    ['v', 'WALL CLOCK', '41 h 32 m'], ['v', 'PAUSED (USAGE LIMITS)', '≈ 20 h'], ['r'],
    ['k', 'HUMAN INPUT', ''], ['v', 'JOB MESSAGE', '1'], ['v', 'SAME RESUME MESSAGE', '3'], ['v', 'STEERING · HINTS · APPROVALS', '0'], ['r'],
    ['s', 'FULL RECORD: FACTORY.md §10'],
  ];
  const lines = L.map(l => {
    if (l[0] === 'r') return '<div class="bl-l" style="height:20px;border-bottom:2px dashed #9A907E;margin-bottom:12px"></div>';
    if (l[0] === 'h') return `<div class="bl-l" style="font-family:Stencil;font-weight:800;font-size:34px;letter-spacing:.04em">${l[1]}</div>`;
    if (l[0] === 's') return `<div class="bl-l" style="font-size:16px;letter-spacing:.12em;color:#5A5145;margin-top:4px">${l[1]}</div>`;
    if (l[0] === 'k') return `<div class="bl-l" style="font-size:15px;letter-spacing:.14em;color:#5A5145;margin-top:8px">${l[1]}</div>`;
    const bold = l[0] === 't';
    return `<div class="bl-l" style="display:flex;align-items:baseline;gap:8px;font-size:${bold ? 24 : 20}px;font-weight:${bold ? 600 : 400};margin-top:2px">
      <span>${l[1]}</span><span style="flex:1;border-bottom:2px dotted #A79D8A;transform:translateY(-6px)"></span><span>${l[2]}</span></div>`;
  }).join('');
  root.insertAdjacentHTML('beforeend', `
    <div class="abs bl-rec" style="left:150px;top:230px;width:590px;height:0;overflow:hidden">
      <div class="mono bl-paper" style="position:absolute;left:0;top:0;width:590px;padding:30px 34px 36px;background:#E9E1CF;color:#1A1714;
        -webkit-mask:radial-gradient(circle 9px at 50% 100%,transparent 98%,#000) 0 0/30px 100% repeat-x">${lines}</div></div>
    <div class="abs" style="left:150px;top:222px;width:590px;height:12px;background:#0B0A08;border:1px solid var(--line)"></div>
    <div class="abs bl-total" style="left:860px;top:230px">
      <div class="label">WHOLE RUN · API LIST PRICES</div>
      <div class="stencil sod bl-cost" style="font-size:170px;margin-top:34px">$0.00</div>
      <div class="mono" style="font-size:19px;color:var(--dim);margin-top:6px">Claude $72.95 · Codex $23.73 · Analyst $0 (free tier) · on subscriptions in practice</div></div>
    <div class="abs bl-time" style="left:860px;top:520px;width:940px">
      <div class="label">WALL CLOCK · 15 DEC 18:48 → 17 DEC 12:20</div>
      <div class="big bl-hours" style="font-size:74px;margin-top:8px">41 H 32 MIN</div>
      <div class="bl-track" style="position:relative;width:940px;height:34px;margin-top:16px;background:rgba(255,158,27,.25);border:1px solid var(--sodium)"></div>
      <div class="mono" style="font-size:16px;color:var(--dim);margin-top:10px"><span style="color:var(--ember)">▨</span> ≈ 20 h paused: usage limits, a laptop sleep, stopped reviewers</div></div>
    <div class="abs bl-res" style="left:860px;top:778px;width:940px">
      <div style="display:flex;justify-content:space-between"><span class="label" style="color:var(--paper)">THE RESUME MESSAGE · SENT 3 TIMES</span><span class="label" style="font-size:13px">16 DEC 09:25 · 21:41 · 17 DEC 11:51</span></div>
      <div class="monitor bl-mon" style="position:relative;margin-top:12px;width:940px;height:110px"><img class="bl-img" src="assets/band/accept.png" width="1902" height="990"><div class="scan"></div></div></div>`);
  img('assets/band/accept.png');
  const PA = [[0.3, 1.37], [3.28, 8.83], [13.57, 14.63], [27.87, 41.05]];
  const track = $('.bl-track', root);
  PA.forEach(([a, b]) => track.insertAdjacentHTML('beforeend', `<div class="bl-pa" style="position:absolute;top:0;height:32px;left:${a / 41.53 * 938}px;width:${(b - a) / 41.53 * 938}px;
    background:repeating-linear-gradient(-45deg,rgba(236,74,47,.85) 0 6px,rgba(236,74,47,.25) 6px 12px)"></div>`));
  const rec = $('.bl-rec', root), paper = $('.bl-paper', root);
  cue(c.cost - .2, 'print', 1); cue(c.f41, 'blip', .6); cue(c.resume, 'blip', .6);
  return t => {
    chap(t, t0);
    // receipt prints across the whole narration
    const ph = paper.offsetHeight;
    const pr = E.inOutCubic(P(t, c.cost - .2, (c.word - c.cost) + .8));
    rec.style.height = (ph * pr) + 'px';
    const tot = E.outExpo(P(t, c.cost - .1, .6)); show($('.bl-total', root), tot);
    $('.bl-cost', root).textContent = '$' + (96.68 * E.outExpo(P(t, c.n97 - .3, 1.3))).toFixed(2);
    const tm = E.outExpo(P(t, c.f41 - .2, .6)); show($('.bl-time', root), tm); $('.bl-time', root).style.transform = `translateY(${(1 - tm) * 24}px)`;
    $$('.bl-pa', root).forEach((p, i) => { p.style.opacity = E.outCubic(P(t, c.paused - .1 + i * .15, .3)); });
    const rs = E.outExpo(P(t, c.resume - .3, .6)); show($('.bl-res', root), rs); $('.bl-res', root).style.transform = `translateY(${(1 - rs) * 24}px)`;
    applyCam($('.bl-img', root), 1902, 990, 940, 110, [590, 80, 712, 82]);
  };
});

/* ======================= OUTRO ======================= */
scene('outro', (root, s) => {
  const c = { nothing: at('outro', 'nothing'), point: at('outro', 'point'), change: at('outro', 'change'), exp: at('outro', 'exposure'), lights: at('outro', 'lights'), work: at('outro', 'work') };
  const narrEnd = s.narr + s.narrDur;
  root.innerHTML = `
    <div class="abs ou-card" style="left:300px;top:330px;width:1320px">
      <div class="label ou-l1" style="font-size:17px;color:var(--paper)">MANDATES THAT NAME THIS TRACK: <span class="sod">0</span></div>
      <div class="plate" style="position:relative;margin-top:22px;height:150px;border-left:6px solid var(--sodium)">
        <div class="abs label" style="left:28px;top:20px">THE ONLY INPUT · ONE JOB MESSAGE</div>
        <div class="abs mono ou-cmd" style="left:28px;top:62px;font-size:38px;color:var(--paper);white-space:nowrap"></div></div>
      <div class="mono ou-l2" style="margin-top:22px;font-size:22px;color:var(--dim)">Point the factory at a new problem: change one message, nothing else.</div>
    </div>
    <div class="abs ou-lamps" style="left:0;top:0;width:1920px;height:1080px"></div>
    <div class="abs ou-title" style="left:0;top:330px;width:1920px;text-align:center">
      <div class="stencil" style="font-size:236px;letter-spacing:.03em;color:var(--paper)">EXPOSURE</div>
      <div class="stencil" style="font-size:236px;letter-spacing:.03em;color:var(--sodium);margin-top:-18px">FACTORY</div></div>
    <div class="abs mono ou-tick" style="left:0;top:850px;width:1920px;height:30px;overflow:hidden;font-size:20px;letter-spacing:.2em;color:var(--dim2);white-space:nowrap"></div>
    <div class="abs ou-end" style="left:0;top:880px;width:1920px;text-align:center">
      <div class="mono" style="font-size:30px;color:var(--paper)">github.com/mithileshofficial06/exposure-factory</div>
      <div class="mono" style="margin-top:14px;font-size:19px;letter-spacing:.2em;color:var(--sodium)">TEAM · MITHILESH K S · NIXON IMMANUEL MOTHA</div>
      <div class="label" style="margin-top:12px;font-size:15px">STARFIELD LABS × BAND · DARK FACTORY HACKATHON 2026 · TRACK: EXPOSURE</div></div>`;
  const lampsBox = $('.ou-lamps', root);
  const lamps = [360, 660, 960, 1260, 1560].map((x, i) => { const l = makeLamp(x, LAMPRGB.sod[0], LAMPRGB.sod[1], 30 + (i % 2) * 14, 980); lampsBox.appendChild(l); return l; });
  const offT = lamps.map((_, i) => c.lights + .25 + i * .3);
  offT.forEach(x => cue(x, 'lampoff', .8));
  cue(c.change, 'type', .8); cue(c.exp - .1, 'boom', .7); cue(narrEnd + .6, 'boom', .45);
  const HASHES = 'a255e00 · e20549d · c37f020 · d863fe7 · 2e2a9b7 · ea7fb47 · ba87366 · be52223 · e2ca832 · 8e1f3c3 · abfe391 · 26d9fb2 · 60f49f9 · 31c85fb · c7b1a6f · ';
  const card = $('.ou-card', root), title = $('.ou-title', root), tick = $('.ou-tick', root), end = $('.ou-end', root);
  return t => {
    const cardA = E.outExpo(P(t, s.start + .3, .7)) * (1 - E.inCubic(P(t, c.exp - .5, .4)));
    show(card, cardA); card.style.transform = `translateY(${(1 - cardA) * 20}px)`;
    fadeChars($('.ou-l1', root), t, c.nothing, { dy: 0, dx: -10, stagger: .015 });
    const base = 'dispatch_run.py <repo> --track ';
    let cmd = base + 'exposure';
    if (t >= c.change) {
      const back = Math.floor(clamp((t - c.change) * 22, 0, 8));
      const typed = Math.floor(clamp((t - c.change - .45) * 18, 0, 'your-next-problem'.length));
      cmd = base + 'exposure'.slice(0, 8 - back) + 'your-next-problem'.slice(0, typed);
    }
    $('.ou-cmd', root).innerHTML = cmd.replace('<repo>', '&lt;repo&gt;').replace(/(exposure|your-next-problem|your-n[\w-]*|y[\w-]*|expos?u?r?e?)$/, '<span class="sod">$1</span>') + (Math.floor(t * 2.2) % 2 ? '█' : '');
    show($('.ou-l2', root), E.outCubic(P(t, c.point, .6)));
    // title and lamps
    const ta = E.outCubic(P(t, c.exp - .2, .6));
    show(title, ta); show(lampsBox, ta);
    lamps.forEach((l, i) => setLamp(l, ta * lampLevel(t, c.exp - .9, offT[i], i)));
    const lit = lamps.reduce((a, l, i) => a + lampLevel(t, c.exp - .9, offT[i], i), 0) / 5;
    title.style.textShadow = `0 0 ${30 + 40 * lit}px rgba(255,158,27,${.12 + .35 * lit})`;
    title.style.opacity = ta * (.55 + .45 * lit);
    show(tick, E.outCubic(P(t, c.work - .1, .8)) * (1 - P(t, narrEnd + .6, .5)));
    tick.textContent = HASHES.repeat(6);
    tick.style.textIndent = (-((t - c.work) * 60) % 1400) + 'px';
    const e = E.outCubic(P(t, narrEnd + .7, .9)); show(end, e); end.style.transform = `translateY(${(1 - e) * 16}px)`;
  };
});
