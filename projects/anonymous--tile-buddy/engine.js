/* Tile Buddy scoring engine: hand parsing, decomposition, waits and scoring for 5 styles. */
(function (G) {
  const JOKER = 34;
  const SUIT = ['m', 'p', 's'];
  const HON = ['E', 'S', 'W', 'N', 'P', 'F', 'C']; // P white, F green, C red dragon
  const isTH = t => t >= 27 || t % 9 === 0 || t % 9 === 8;
  const GREEN = new Set([19, 20, 21, 23, 25, 32]); // 2s 3s 4s 6s 8s green dragon
  const TERMHON = [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33];
  const DRAGON = { 31: 'White dragon', 32: 'Green dragon', 33: 'Red dragon' };

  function code(t) { if (t === JOKER) return 'J'; return t < 27 ? (t % 9 + 1) + SUIT[t / 9 | 0] : HON[t - 27]; }

  // Returns {tile:n} or {flower:n} or null
  function parse(s) {
    s = String(s || '').trim().toUpperCase().replace(/\s+/g, '');
    let m = s.match(/^([1-9])([MPSCDBK])$/);
    if (m) { const map = { M: 0, C: 0, K: 0, P: 1, D: 1, S: 2, B: 2 }; return { tile: map[m[2]] * 9 + (+m[1] - 1) }; }
    m = s.match(/^(?:F|FL|FLOWER|SEASON)([1-8])$/); if (m) return { flower: +m[1] };
    const h = { E: 27, EAST: 27, S: 28, SOUTH: 28, W: 29, WEST: 29, N: 30, NORTH: 30, P: 31, WH: 31, WD: 31, WHITE: 31, F: 32, G: 32, GD: 32, GREEN: 32, C: 33, R: 33, RD: 33, RED: 33, J: JOKER, JOKER: JOKER };
    return s in h ? { tile: h[s] } : null;
  }

  function counts(list) { const c = new Array(35).fill(0); list.forEach(t => c[t]++); return c; }
  function meldTiles(m) { return m.type === 'chow' ? [m.tile, m.tile + 1, m.tile + 2] : new Array(m.type === 'kong' ? 4 : 3).fill(m.tile); }
  function allTiles(p) { return p.concealed.concat(...p.melds.map(meldTiles)); }

  function decomp(c, need) {
    const out = [], sets = [];
    (function rec(pair) {
      let i = 0; while (i < 34 && !c[i]) i++;
      if (i === 34) { if (pair >= 0 && sets.length === need) out.push({ pair, sets: sets.slice() }); return; }
      if (sets.length > need) return;
      if (pair < 0 && c[i] >= 2) { c[i] -= 2; rec(i); c[i] += 2; }
      if (c[i] >= 3) { c[i] -= 3; sets.push({ type: 'pung', tile: i }); rec(pair); sets.pop(); c[i] += 3; }
      if (i < 27 && i % 9 <= 6 && c[i + 1] && c[i + 2]) {
        c[i]--; c[i + 1]--; c[i + 2]--; sets.push({ type: 'chow', tile: i }); rec(pair); sets.pop(); c[i]++; c[i + 1]++; c[i + 2]++;
      }
    })(-1);
    return out;
  }

  // All ways to read a winning hand. p.concealed must include the winning tile.
  function forms(p, win, tsumo, need) {
    if (p.concealed.includes(JOKER)) return [];
    const called = p.melds.map(m => ({ type: m.type, tile: m.tile, called: !!m.open, conc: !m.open }));
    const needC = need - p.melds.length;
    if (needC < 0 || p.concealed.length !== needC * 3 + 2) return [];
    const c = counts(p.concealed), res = [];
    for (const d of decomp(c.slice(), needC)) {
      const cs = d.sets.map(s => ({ ...s, called: false, conc: true }));
      const waits = [];
      if (d.pair === win) waits.push({ wait: 'tanki', idx: -1 });
      cs.forEach((s, k) => {
        if (s.type === 'pung' && s.tile === win) waits.push({ wait: 'shanpon', idx: k });
        if (s.type === 'chow' && win >= s.tile && win <= s.tile + 2) {
          let w = 'ryanmen';
          if (win === s.tile + 1) w = 'kanchan';
          else if ((win === s.tile && s.tile % 9 === 6) || (win === s.tile + 2 && s.tile % 9 === 0)) w = 'penchan';
          waits.push({ wait: w, idx: k });
        }
      });
      if (!waits.length) waits.push({ wait: 'none', idx: -2 });
      const seen = new Set();
      for (const w of waits) {
        const key = w.wait + ':' + (w.idx < 0 ? w.idx : cs[w.idx].type + cs[w.idx].tile);
        if (seen.has(key)) continue; seen.add(key);
        const sets = cs.map((s, k) => (k === w.idx && s.type === 'pung' && !tsumo) ? { ...s, conc: false } : s).concat(called);
        res.push({ kind: 'std', pair: d.pair, sets, wait: w.wait });
      }
    }
    if (need === 4 && !p.melds.length && p.concealed.length === 14) {
      const pairs = c.filter(v => v === 2).length;
      if (pairs === 7 && c.every(v => v === 0 || v === 2)) res.push({ kind: 'pairs7', pair: -1, sets: [], wait: 'tanki' });
      if (TERMHON.every(t => c[t] >= 1) && TERMHON.reduce((a, t) => a + c[t], 0) === 14) res.push({ kind: 'kokushi', pair: -1, sets: [], wait: 'tanki' });
    }
    return res;
  }

  function feats(f, p, ctx) {
    const all = allTiles(p);
    const c = counts(all);
    const suits = new Set(all.filter(t => t < 27).map(t => t / 9 | 0));
    const hasHon = all.some(t => t >= 27 && t < 34);
    const sets = f.sets;
    const pungs = sets.filter(s => s.type !== 'chow'), chows = sets.filter(s => s.type === 'chow');
    return {
      all, c, suits, hasHon, sets, pungs, chows, pair: f.pair,
      menzen: !sets.some(s => s.called),
      concPungs: pungs.filter(s => s.conc).length,
      kongs: pungs.filter(s => s.type === 'kong').length,
      dragonP: pungs.filter(s => s.tile >= 31).length,
      windP: pungs.filter(s => s.tile >= 27 && s.tile <= 30).length,
      dragonPair: f.pair >= 31, windPair: f.pair >= 27 && f.pair <= 30,
      seatW: 27 + p.seat, roundW: 27 + ctx.round,
      oneSuit: suits.size === 1 && !hasHon, mixed: suits.size === 1 && hasHon, allHon: suits.size === 0 && all.length > 0,
      allTerm: all.every(t => t < 27 && (t % 9 === 0 || t % 9 === 8)),
      termHon: all.every(isTH), simples: all.every(t => !isTH(t)),
      allChows: sets.length > 0 && chows.length === sets.length,
      allPungs: sets.length > 0 && pungs.length === sets.length,
    };
  }

  function nineGates(c) {
    for (let s = 0; s < 3; s++) {
      const b = s * 9; let ok = c[b] >= 3 && c[b + 8] >= 3, tot = 0;
      for (let k = 0; k < 9; k++) { tot += c[b + k]; if (k > 0 && k < 8 && c[b + k] < 1) ok = false; }
      if (ok && tot === 14) return true;
    }
    return false;
  }
  const sameNumThree = (list) => { for (let n = 0; n < 9; n++) if (list.includes(n) && list.includes(n + 9) && list.includes(n + 18)) return true; return false; };

  /* ---------- Rule tables (editable house values) ---------- */
  const RULES = {
    hk: {
      name: 'Hong Kong', unit: 'faan', size: 14,
      settings: { min: ['Minimum faan to win', 3], max: ['Faan limit', 10], stake: ['Stake per unit', 1] },
      items: {
        tsumo: ['Self-drawn', 1], menzen: ['Concealed hand', 1], allChows: ['All chows', 1], allPungs: ['All pungs', 3],
        half: ['Mixed one suit', 3], full: ['Pure one suit', 7], dragon: ['Dragon pung', 1], seat: ['Seat wind pung', 1],
        round: ['Prevailing wind pung', 1], noFlower: ['No flowers', 1], ownFlower: ['Own flower', 1], flowerSet: ['Full flower set', 2],
        pairs7: ['Seven pairs', 4], ldrag: ['Little three dragons', 5], bdrag: ['Great three dragons', 8], lwind: ['Little four winds', 6],
        bwind: ['Great four winds', 13], allHon: ['All honors', 10], allTerm: ['All terminals', 10], kokushi: ['Thirteen orphans', 13],
        nine: ['Nine gates', 13], fourConc: ['Four concealed pungs', 13], fourKong: ['Four kongs', 13],
        last: ['Last tile of the wall', 1], rinshan: ['Win on a kong replacement', 2], chankan: ['Robbing a kong', 1],
      },
    },
    tw: {
      name: 'Taiwanese', unit: 'tai', size: 17,
      settings: { base: ['Base payment', 100], tai: ['Payment per tai', 20] },
      items: {
        dealer: ['Dealer', 1], streak: ['Dealer streak (per win)', 2], menzen: ['Concealed hand', 1], tsumo: ['Self-drawn', 1],
        menzenTsumo: ['Concealed self-draw', 3], ownFlower: ['Own flower', 1], flowerSet: ['Full flower set', 2], eight: ['All eight flowers', 8],
        seat: ['Seat wind pung', 1], round: ['Round wind pung', 1], dragon: ['Dragon pung', 1], pinghu: ['All chows, no honors or flowers', 2],
        single: ['Single wait', 1], allPungs: ['All pungs', 4], half: ['Mixed one suit', 4], full: ['Pure one suit', 8], allHon: ['All honors', 16],
        ldrag: ['Little three dragons', 4], bdrag: ['Big three dragons', 8], lwind: ['Little four winds', 8], bwind: ['Big four winds', 16],
        conc3: ['Three concealed pungs', 2], conc4: ['Four concealed pungs', 5], conc5: ['Five concealed pungs', 8],
        allCalled: ['All melds called', 2], last: ['Last tile of the wall', 1], rinshan: ['Win on a kong replacement', 1], chankan: ['Robbing a kong', 1],
      },
    },
    ph: {
      name: 'Filipino', unit: 'points', size: 17,
      settings: { stake: ['Payment per point', 10] },
      items: {
        win: ['Winning hand', 1], dealer: ['Dealer', 1], tsumo: ['Self-drawn', 1], menzen: ['Concealed hand', 1], noFlower: ['No flowers', 1],
        flower: ['Each flower', 1], ownFlower: ['Own flower bonus', 1], flowerSet: ['Full flower set', 2], allChows: ['All chows', 1],
        allPungs: ['All pungs', 2], half: ['Mixed one suit', 2], full: ['Pure one suit', 4], dragon: ['Dragon pung', 1],
        seat: ['Seat wind pung', 1], round: ['Round wind pung', 1], allHon: ['All honors', 8], ldrag: ['Little three dragons', 3],
        bdrag: ['Big three dragons', 5], lwind: ['Little four winds', 4], bwind: ['Big four winds', 8], conc: ['Each concealed pung', 1],
        last: ['Last tile of the wall', 1], rinshan: ['Win on a kong replacement', 1], chankan: ['Robbing a kong', 1],
      },
    },
    riichi: { name: 'Riichi', unit: 'han', size: 14, settings: {}, items: {} },
    am: { name: 'American', unit: 'points', size: 14, settings: {}, items: {} },
  };
  const HK_TABLE = [1, 2, 4, 8, 16, 24, 32, 48, 64, 96, 128, 192, 256, 384];

  function ruleVal(ctx, style, key) {
    const o = ctx.rules && ctx.rules[style];
    if (o && key in o && o[key] !== '' && !isNaN(+o[key])) return +o[key];
    const r = RULES[style]; return (r.items[key] || r.settings[key])[1];
  }
  function maker(ctx, style) {
    const items = [];
    const add = (k, times = 1, labelSuffix = '') => {
      const v = ruleVal(ctx, style, k) * times;
      if (v) items.push([RULES[style].items[k][0] + labelSuffix, v]);
    };
    return { items, add, sum: () => items.reduce((a, b) => a + b[1], 0) };
  }

  function flowerInfo(p) {
    const own = p.flowers.filter(n => (n - 1) % 4 === p.seat).length;
    const sets = [[1, 2, 3, 4], [5, 6, 7, 8]].filter(g => g.every(n => p.flowers.includes(n))).length;
    return { n: p.flowers.length, own, sets };
  }

  function payFor(style, val, winner, disc, dealerSeat, extra) {
    // returns array of 4 deltas
    const d = [0, 0, 0, 0];
    const others = [0, 1, 2, 3].filter(i => i !== winner);
    const pay = (i, v) => { d[i] -= v; d[winner] += v; };
    if (style === 'riichi') {
      const b = extra.base, r = v => Math.ceil(v / 100) * 100, dealer = winner === dealerSeat;
      if (disc == null) others.forEach(i => pay(i, dealer || i === dealerSeat ? r(2 * b) : r(b)));
      else pay(disc, r(b * (dealer ? 6 : 4)));
    } else if (style === 'hk') {
      if (disc == null) others.forEach(i => pay(i, val / 2)); else pay(disc, val);
    } else if (style === 'am') {
      if (disc == null) others.forEach(i => pay(i, 2 * val)); else others.forEach(i => pay(i, i === disc ? 2 * val : val));
    } else {
      if (disc == null) others.forEach(i => pay(i, val)); else pay(disc, val);
    }
    return d;
  }

  /* ---------- Riichi ---------- */
  function riichiForm(f, p, ctx, w) {
    const x = feats(f, p, ctx), m = x.menzen, tsumo = w.tsumo;
    const Y = [], add = (n, h) => Y.push([n, h]);
    const YM = [];
    if (f.kind === 'kokushi') YM.push(['Thirteen orphans', 1]);
    if (f.kind === 'std') {
      if (x.concPungs === 4) YM.push(['Four concealed pungs', 1]);
      if (x.dragonP === 3) YM.push(['Big three dragons', 1]);
      if (x.windP === 4) YM.push(['Big four winds', 2]); else if (x.windP === 3 && x.windPair) YM.push(['Little four winds', 1]);
      if (x.kongs === 4) YM.push(['Four kongs', 1]);
      if (m && nineGates(x.c)) YM.push(['Nine gates', 1]);
    }
    if (x.allHon) YM.push(['All honors', 1]);
    if (x.allTerm) YM.push(['All terminals', 1]);
    if (x.all.every(t => GREEN.has(t))) YM.push(['All green', 1]);
    if (YM.length) {
      const mult = YM.reduce((a, b) => a + b[1], 0);
      return { items: YM.map(([n, k]) => [n, k * 13]), han: 13 * mult, fu: 0, base: 8000 * mult, label: (mult > 1 ? mult + '× ' : '') + 'Yakuman' };
    }
    const isYH = t => t >= 31 || t === x.seatW || t === x.roundW;
    if (w.riichi && m) add('Riichi', w.double ? 2 : 1);
    if (w.ippatsu && w.riichi && m) add('Ippatsu', 1);
    if (tsumo && m) add('Concealed self-draw', 1);
    if (x.simples) add('All simples', 1);
    let pinfu = false;
    if (f.kind === 'pairs7') add('Seven pairs', 2);
    if (f.kind === 'std') {
      pinfu = m && x.chows.length === 4 && !isYH(f.pair) && f.wait === 'ryanmen';
      if (pinfu) add('Pinfu', 1);
      if (m) {
        const cnt = {}; x.chows.forEach(s => cnt[s.tile] = (cnt[s.tile] || 0) + 1);
        let pk = 0; for (const k in cnt) pk += Math.floor(cnt[k] / 2);
        if (pk === 2) add('Twice pure double chow', 3); else if (pk === 1) add('Pure double chow', 1);
      }
      x.pungs.forEach(s => {
        if (s.tile >= 31) add(DRAGON[s.tile], 1);
        if (s.tile === x.seatW) add('Seat wind', 1);
        if (s.tile === x.roundW) add('Round wind', 1);
      });
      const ct = x.chows.map(s => s.tile);
      if (sameNumThree(ct)) add('Mixed triple chow', m ? 2 : 1);
      for (let s = 0; s < 3; s++) if ([0, 3, 6].every(o => ct.includes(s * 9 + o))) add('Pure straight', m ? 2 : 1);
      if (x.allPungs) add('All pungs', 2);
      if (x.concPungs === 3) add('Three concealed pungs', 2);
      if (x.kongs === 3) add('Three kongs', 2);
      if (sameNumThree(x.pungs.filter(s => s.tile < 27).map(s => s.tile))) add('Triple pung', 2);
      const outside = x.sets.every(s => s.type === 'chow' ? (s.tile % 9 === 0 || s.tile % 9 === 6) : isTH(s.tile)) && isTH(f.pair);
      if (outside && x.chows.length) { if (x.hasHon) add('Half outside hand', m ? 2 : 1); else add('Fully outside hand', m ? 3 : 2); }
      if (x.dragonP === 2 && x.dragonPair) add('Little three dragons', 2);
    }
    if (x.termHon && !x.allHon && !x.allTerm) add('All terminals and honors', 2);
    if (x.mixed) add('Half flush', m ? 3 : 2);
    if (x.oneSuit) add('Full flush', m ? 6 : 5);
    if (w.last) add(tsumo ? 'Last tile draw' : 'Last tile discard', 1);
    if (w.rinshan && tsumo) add('After a kong', 1);
    if (w.chankan && !tsumo) add('Robbing a kong', 1);
    const yakuHan = Y.reduce((a, b) => a + b[1], 0);
    if (!yakuHan) return { items: [], han: 0, fu: 0, base: 0, noYaku: true };
    if (w.dora) add('Dora', +w.dora);
    const han = Y.reduce((a, b) => a + b[1], 0);
    let fu;
    if (f.kind === 'pairs7') fu = 25;
    else if (pinfu) fu = tsumo ? 20 : 30;
    else {
      fu = 20; if (m && !tsumo) fu += 10; if (tsumo) fu += 2;
      x.pungs.forEach(s => { let v = isTH(s.tile) ? 4 : 2; if (s.conc) v *= 2; if (s.type === 'kong') v *= 4; fu += v; });
      if (f.pair >= 31) fu += 2; if (f.pair === x.seatW) fu += 2; if (f.pair === x.roundW) fu += 2;
      if (['kanchan', 'penchan', 'tanki'].includes(f.wait)) fu += 2;
      if (fu === 20) fu = 30;
      fu = Math.ceil(fu / 10) * 10;
    }
    let base, label = '';
    if (han >= 13) { base = 8000; label = 'Counted yakuman'; }
    else if (han >= 11) { base = 6000; label = 'Sanbaiman'; }
    else if (han >= 8) { base = 4000; label = 'Baiman'; }
    else if (han >= 6) { base = 3000; label = 'Haneman'; }
    else { base = fu * 2 ** (han + 2); if (han >= 5 || base >= 2000) { base = 2000; label = 'Mangan'; } }
    return { items: Y, han, fu, base, label };
  }

  function scoreRiichi(p, ctx, w) {
    const fs = forms(p, w.win, w.tsumo, 4);
    if (!fs.length) return { complete: false };
    let best = null;
    for (const f of fs) {
      const r = riichiForm(f, p, ctx, w);
      if (!best || r.base > best.base || (r.base === best.base && r.han > best.han)) best = r;
    }
    if (best.noYaku) return { complete: true, ok: false, total: 0, unit: 'han', items: [], msg: 'No yaku, so this hand can’t win in Riichi. Dora don’t count as yaku.', pts: 0 };
    const deltas = payFor('riichi', 0, p.idx, w.tsumo ? null : w.disc, ctx.dealerIdx != null ? ctx.dealerIdx : (p.idx - p.seat + 4) % 4, { base: best.base });
    const ronPts = Math.ceil(best.base * (p.seat === 0 ? 6 : 4) / 100) * 100;
    return {
      complete: true, ok: true, items: best.items, total: best.han, unit: 'han',
      extra: [best.fu ? best.fu + ' fu' : '', best.label].filter(Boolean).join(' · '),
      pts: Math.max(...deltas), ronPts, deltas, money: 'pts',
    };
  }

  /* ---------- Hong Kong / Taiwanese / Filipino (shared shape) ---------- */
  function scoreHK(p, ctx, w) {
    const fs = forms(p, w.win, w.tsumo, 4);
    if (!fs.length) return { complete: false };
    const max = ruleVal(ctx, 'hk', 'max'), min = ruleVal(ctx, 'hk', 'min'), stake = ruleVal(ctx, 'hk', 'stake');
    let best = null;
    for (const f of fs) {
      const x = feats(f, p, ctx), R = maker(ctx, 'hk'), fl = flowerInfo(p);
      let limit = false;
      const lim = k => { R.add(k); limit = true; };
      if (f.kind === 'kokushi') lim('kokushi');
      if (x.allHon) lim('allHon'); else if (x.allTerm) lim('allTerm');
      if (f.kind === 'std') {
        if (x.windP === 4) lim('bwind');
        if (x.concPungs === 4) lim('fourConc');
        if (x.kongs === 4) lim('fourKong');
        if (x.menzen && nineGates(x.c)) lim('nine');
      }
      if (!limit) {
        if (w.tsumo) R.add('tsumo');
        if (x.menzen) R.add('menzen');
        if (f.kind === 'pairs7') R.add('pairs7');
        if (f.kind === 'std') {
          if (x.allChows) R.add('allChows');
          if (x.allPungs) R.add('allPungs');
          if (x.dragonP === 3) R.add('bdrag');
          else if (x.dragonP === 2 && x.dragonPair) R.add('ldrag');
          else if (x.dragonP) R.add('dragon', x.dragonP, x.dragonP > 1 ? ' ×' + x.dragonP : '');
          if (x.windP === 3 && x.windPair) R.add('lwind');
          else {
            if (x.pungs.some(s => s.tile === x.seatW)) R.add('seat');
            if (x.pungs.some(s => s.tile === x.roundW)) R.add('round');
          }
        }
        if (x.mixed) R.add('half'); if (x.oneSuit) R.add('full');
        if (!fl.n) R.add('noFlower');
        if (fl.own) R.add('ownFlower', fl.own, fl.own > 1 ? ' ×' + fl.own : '');
        if (fl.sets) R.add('flowerSet', fl.sets, fl.sets > 1 ? ' ×2' : '');
        if (w.last) R.add('last'); if (w.rinshan && w.tsumo) R.add('rinshan'); if (w.chankan && !w.tsumo) R.add('chankan');
      }
      let faan = Math.min(R.sum(), max);
      if (!best || faan > best.faan) best = { faan, items: R.items, raw: R.sum() };
    }
    const val = HK_TABLE[Math.min(best.faan, HK_TABLE.length - 1)] * stake;
    const ok = best.faan >= min;
    const deltas = ok ? payFor('hk', val, p.idx, w.tsumo ? null : w.disc) : [0, 0, 0, 0];
    return {
      complete: true, ok, items: best.items, total: best.faan, unit: 'faan',
      extra: best.raw > max ? 'Capped at the ' + max + '-faan limit' : '',
      msg: ok ? '' : 'Needs at least ' + min + ' faan to win (house minimum).',
      pts: ok ? Math.max(...deltas) : 0, ronPts: ok ? val : 0, deltas, money: '$',
    };
  }

  function scoreTW(p, ctx, w) {
    const fs = forms(p, w.win, w.tsumo, 5);
    if (!fs.length) return { complete: false };
    let best = null;
    for (const f of fs) {
      const x = feats(f, p, ctx), R = maker(ctx, 'tw'), fl = flowerInfo(p);
      if (p.seat === ctx.dealer) { R.add('dealer'); if (w.streak > 0) R.add('streak', +w.streak, ' ×' + w.streak); }
      if (x.menzen && w.tsumo) R.add('menzenTsumo'); else if (x.menzen) R.add('menzen'); else if (w.tsumo) R.add('tsumo');
      if (fl.n === 8) R.add('eight');
      else { if (fl.own) R.add('ownFlower', fl.own, fl.own > 1 ? ' ×' + fl.own : ''); if (fl.sets) R.add('flowerSet', fl.sets); }
      if (x.allHon) R.add('allHon'); else if (x.mixed) R.add('half'); else if (x.oneSuit) R.add('full');
      if (x.dragonP === 3) R.add('bdrag'); else if (x.dragonP === 2 && x.dragonPair) R.add('ldrag');
      else if (x.dragonP) R.add('dragon', x.dragonP, x.dragonP > 1 ? ' ×' + x.dragonP : '');
      if (x.windP === 4) R.add('bwind'); else if (x.windP === 3 && x.windPair) R.add('lwind');
      else {
        if (x.pungs.some(s => s.tile === x.seatW)) R.add('seat');
        if (x.pungs.some(s => s.tile === x.roundW)) R.add('round');
      }
      if (x.allChows && !x.hasHon && !fl.n && !w.tsumo && f.wait === 'ryanmen') R.add('pinghu');
      if (['kanchan', 'penchan', 'tanki'].includes(f.wait)) R.add('single');
      if (x.allPungs) R.add('allPungs');
      if (x.concPungs >= 5) R.add('conc5'); else if (x.concPungs === 4) R.add('conc4'); else if (x.concPungs === 3) R.add('conc3');
      if (p.melds.length === 5 && p.melds.every(m => m.open) && !w.tsumo) R.add('allCalled');
      if (w.last) R.add('last'); if (w.rinshan && w.tsumo) R.add('rinshan'); if (w.chankan && !w.tsumo) R.add('chankan');
      if (!best || R.sum() > best.tai) best = { tai: R.sum(), items: R.items };
    }
    const val = ruleVal(ctx, 'tw', 'base') + best.tai * ruleVal(ctx, 'tw', 'tai');
    const deltas = payFor('tw', val, p.idx, w.tsumo ? null : w.disc);
    return { complete: true, ok: true, items: best.items, total: best.tai, unit: 'tai', extra: 'Base ' + ruleVal(ctx, 'tw', 'base') + ' + ' + best.tai + ' × ' + ruleVal(ctx, 'tw', 'tai'), pts: Math.max(...deltas), ronPts: val, deltas, money: '$' };
  }

  function scorePH(p, ctx, w) {
    const fs = forms(p, w.win, w.tsumo, 5);
    if (!fs.length) return { complete: false };
    let best = null;
    for (const f of fs) {
      const x = feats(f, p, ctx), R = maker(ctx, 'ph'), fl = flowerInfo(p);
      R.add('win');
      if (p.seat === ctx.dealer) R.add('dealer');
      if (w.tsumo) R.add('tsumo');
      if (x.menzen) R.add('menzen');
      if (!fl.n) R.add('noFlower'); else R.add('flower', fl.n, fl.n > 1 ? ' ×' + fl.n : '');
      if (fl.own) R.add('ownFlower', fl.own, fl.own > 1 ? ' ×' + fl.own : '');
      if (fl.sets) R.add('flowerSet', fl.sets);
      if (x.allHon) R.add('allHon'); else if (x.mixed) R.add('half'); else if (x.oneSuit) R.add('full');
      if (x.allChows) R.add('allChows'); if (x.allPungs) R.add('allPungs');
      if (x.dragonP === 3) R.add('bdrag'); else if (x.dragonP === 2 && x.dragonPair) R.add('ldrag');
      else if (x.dragonP) R.add('dragon', x.dragonP, x.dragonP > 1 ? ' ×' + x.dragonP : '');
      if (x.windP === 4) R.add('bwind'); else if (x.windP === 3 && x.windPair) R.add('lwind');
      else {
        if (x.pungs.some(s => s.tile === x.seatW)) R.add('seat');
        if (x.pungs.some(s => s.tile === x.roundW)) R.add('round');
      }
      if (x.concPungs) R.add('conc', x.concPungs, x.concPungs > 1 ? ' ×' + x.concPungs : '');
      if (w.last) R.add('last'); if (w.rinshan && w.tsumo) R.add('rinshan'); if (w.chankan && !w.tsumo) R.add('chankan');
      if (!best || R.sum() > best.pts) best = { pts: R.sum(), items: R.items };
    }
    const val = best.pts * ruleVal(ctx, 'ph', 'stake');
    const deltas = payFor('ph', val, p.idx, w.tsumo ? null : w.disc);
    return { complete: true, ok: true, items: best.items, total: best.pts, unit: 'points', extra: best.pts + ' × ' + ruleVal(ctx, 'ph', 'stake') + ' per point', pts: Math.max(...deltas), ronPts: val, deltas, money: '$' };
  }

  /* ---------- American (card-based) ---------- */
  function amSummary(p) {
    const all = allTiles(p).concat(p.flowers.map(() => 'F'));
    const c = counts(allTiles(p).filter(t => t !== JOKER));
    const jokers = allTiles(p).filter(t => t === JOKER).length;
    const groups = { kong: 0, pung: 0, pair: 0 };
    c.forEach(v => { if (v >= 4) groups.kong++; else if (v === 3) groups.pung++; else if (v === 2) groups.pair++; });
    const suits = new Set(allTiles(p).filter(t => t < 27).map(t => t / 9 | 0));
    return { count: all.length, jokers, flowers: p.flowers.length, groups, suits: suits.size };
  }
  function scoreAM(p, ctx, w) {
    const s = amSummary(p), val0 = +w.amValue || 0;
    const jl = w.jokerless && !w.singles && s.jokers === 0;
    const val = val0 * (jl ? 2 : 1);
    const items = [['Hand value from your card', val0]];
    if (jl) items.push(['Jokerless doubles it', val0]);
    const deltas = payFor('am', val, p.idx, w.tsumo ? null : w.disc);
    return {
      complete: true, ok: val0 > 0, items, total: val, unit: 'points', msg: val0 ? '' : 'Pick the hand’s value from your card.',
      extra: s.count + ' tiles · ' + s.jokers + ' joker' + (s.jokers === 1 ? '' : 's'), pts: Math.max(...deltas), ronPts: val * 2 + val * 2, deltas, money: '¢',
    };
  }

  const SCORERS = { riichi: scoreRiichi, hk: scoreHK, tw: scoreTW, ph: scorePH, am: scoreAM };
  function setsNeeded(style) { return RULES[style].size === 17 ? 5 : 4; }

  function score(style, p, ctx, w) { return SCORERS[style](p, ctx, w); }

  /* ---------- Shanten & waits ---------- */
  function shanten(c, need) {
    let best = 99; const cc = c.slice(0, 34);
    (function rec(i, m, t, pr) {
      while (i < 34 && !cc[i]) i++;
      if (i >= 34) { const tt = Math.min(t, need - m); const s = 2 * (need - m) - tt - pr; if (s < best) best = s; return; }
      if (cc[i] >= 3) { cc[i] -= 3; rec(i, m + 1, t, pr); cc[i] += 3; }
      if (i < 27 && i % 9 <= 6 && cc[i + 1] && cc[i + 2]) { cc[i]--; cc[i + 1]--; cc[i + 2]--; rec(i, m + 1, t, pr); cc[i]++; cc[i + 1]++; cc[i + 2]++; }
      if (cc[i] >= 2) { cc[i] -= 2; if (!pr) rec(i, m, t, 1); if (m + t < need) rec(i, m, t + 1, pr); cc[i] += 2; }
      if (m + t < need && i < 27) {
        if (i % 9 <= 7 && cc[i + 1]) { cc[i]--; cc[i + 1]--; rec(i, m, t + 1, pr); cc[i]++; cc[i + 1]++; }
        if (i % 9 <= 6 && cc[i + 2]) { cc[i]--; cc[i + 2]--; rec(i, m, t + 1, pr); cc[i]++; cc[i + 2]++; }
      }
      cc[i]--; rec(i, m, t, pr); cc[i]++;
    })(0, 0, 0, 0);
    return best;
  }
  function shantenAll(p, style) {
    const need = setsNeeded(style) - p.melds.length;
    const c = counts(p.concealed);
    let s = shanten(c, need);
    if (setsNeeded(style) === 4 && !p.melds.length && style !== 'am') {
      const pairs = c.slice(0, 34).filter(v => v >= 2).length, kinds = c.slice(0, 34).filter(v => v >= 1).length;
      s = Math.min(s, 6 - pairs + Math.max(0, 7 - kinds));
    }
    return s;
  }

  // Predict what a non-winner needed.
  function predict(style, p, ctx) {
    if (style === 'am') return { kind: 'am', summary: amSummary(p) };
    const need = setsNeeded(style);
    const have = p.concealed.length + 3 * p.melds.length;
    const target = need * 3 + 1;
    if (p.concealed.includes(JOKER)) return { kind: 'bad', msg: 'Jokers are only used in American style.' };
    if (have === target + 1) {
      for (let t = 0; t < 34; t++) {
        if (!p.concealed.includes(t)) continue;
        const r = score(style, p, ctx, { win: t, tsumo: true, disc: null });
        if (r.complete) return { kind: 'complete' };
      }
    }
    if (have !== target) return { kind: 'count', have, target };
    const vis = counts(allTiles(p));
    const waits = [];
    for (let t = 0; t < 34; t++) {
      if (vis[t] >= 4) continue;
      const pp = { ...p, concealed: p.concealed.concat(t) };
      const r = score(style, pp, ctx, { win: t, tsumo: false, disc: (p.idx + 1) % 4 });
      if (r.complete) waits.push({ tile: t, r });
    }
    if (waits.length) {
      waits.sort((a, b) => (b.r.ronPts || 0) - (a.r.ronPts || 0) || b.r.total - a.r.total);
      return { kind: 'tenpai', waits };
    }
    const s0 = shantenAll(p, style);
    const useful = [];
    for (let t = 0; t < 34; t++) {
      if (vis[t] >= 4) continue;
      const pp = { ...p, concealed: p.concealed.concat(t) };
      if (shantenAll(pp, style) < s0) useful.push(t);
    }
    return { kind: 'away', shanten: s0, useful };
  }

  const api = { JOKER, RULES, HK_TABLE, code, parse, counts, decomp, forms, score, predict, shanten, shantenAll, setsNeeded, ruleVal, amSummary, allTiles };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else G.MJ = api;
})(typeof window !== 'undefined' ? window : globalThis);
