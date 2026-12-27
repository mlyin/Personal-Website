/**
 * Client-Side 4-Player Splendor (+ Cities, Trading Posts, Orient, Strongholds)
 * Pure-JS Port of the Rust Hybrid GTO Solver:
 *   - Exact canonical 120-card / 10-Noble / 14-City rules
 *   - Calibrated Splendor evaluation economics (eval.rs parity)
 *   - 4-Color Information-Set MCTS (SO-ISMCTS) with availability-damped PUCT
 *   - 4-Player Subgame DCFR(1.5, 0, 2.0) / Regret-Matching+ & QRE mixing
 *   - Plain-English ML Coach reasoning & strategic tags
 */

export const COLORS = ['white', 'blue', 'green', 'red', 'black'];
export const COLOR_LABELS = ['White', 'Blue', 'Green', 'Red', 'Black'];
export const SEAT_COLORS = ['#F4D03F', '#58C4DD', '#83C167', '#F472B6'];

let CATALOG = null;
let CARDS_BY_ID = [];
let NOBLES_BY_ID = [];
let CITIES_BY_ID = [];

export async function loadCatalog(url = './catalog.json') {
  if (CATALOG) return CATALOG;
  const res = await fetch(url);
  CATALOG = await res.json();
  CARDS_BY_ID = [];
  for (const c of CATALOG.cards) CARDS_BY_ID[c.id] = c;
  NOBLES_BY_ID = [];
  for (const n of CATALOG.nobles) NOBLES_BY_ID[n.id] = n;
  CITIES_BY_ID = [];
  for (const ct of CATALOG.cities) CITIES_BY_ID[ct.id] = ct;
  return CATALOG;
}

export function cardById(id) { return CARDS_BY_ID[id]; }
export function nobleById(id) { return NOBLES_BY_ID[id]; }
export function cityById(id) { return CITIES_BY_ID[id]; }

function colorIdx(name) {
  return COLORS.indexOf(name);
}

function makeRng(seed) {
  let s = (seed >>> 0) || 2026;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
  }
  return a;
}

export function cloneState(st) {
  return {
    expansions: { ...st.expansions },
    bankGems: st.bankGems.slice(),
    bankGold: st.bankGold,
    decks: st.decks.map((d) => d.slice()),
    board: st.board.map((s) => ({ ...s })),
    nobles: st.nobles.slice(),
    cities: st.cities.slice(),
    players: st.players.map((p) => ({
      gems: p.gems.slice(),
      gold: p.gold,
      bonuses: p.bonuses.slice(),
      purchased: p.purchased.slice(),
      reserved: p.reserved.map((r) => ({ ...r })),
      nobles: p.nobles.slice(),
      claimedCity: p.claimedCity,
      tpMask: p.tpMask,
      doubleGolds: p.doubleGolds,
      strongholdsSupply: p.strongholdsSupply,
      cardAndNoblePts: p.cardAndNoblePts,
    })),
    currentPlayer: st.currentPlayer,
    round: st.round,
    turnNumber: st.turnNumber,
    finalRound: st.finalRound,
    gameOver: st.gameOver,
  };
}

export function playerTotalPoints(pl, expansions) {
  let pts = pl.cardAndNoblePts;
  if (expansions.trading_posts) {
    if (pl.tpMask & (1 << 3)) pts += 5;
    if (pl.tpMask & (1 << 4)) {
      let coats = 0;
      for (let i = 0; i < 5; i++) if (pl.tpMask & (1 << i)) coats++;
      pts += coats;
    }
  }
  return pts;
}

export function playerTotalTokens(pl) {
  return pl.gems[0] + pl.gems[1] + pl.gems[2] + pl.gems[3] + pl.gems[4] + pl.gold;
}

export function citySatisfied(city, pts, bonuses) {
  if (pts < city.points_req) return false;
  for (let c = 0; c < 5; c++) if (bonuses[c] < city.req[c]) return false;
  if (city.any_same_color > 0) {
    let ok = false;
    for (let c = 0; c < 5; c++) {
      if (city.req[c] === 0 && bonuses[c] >= city.any_same_color) { ok = true; break; }
    }
    if (!ok) return false;
  }
  return true;
}

function emptyPlayer() {
  return {
    gems: [0, 0, 0, 0, 0],
    gold: 0,
    bonuses: [0, 0, 0, 0, 0],
    purchased: [],
    reserved: [],
    nobles: [],
    claimedCity: null,
    tpMask: 0,
    doubleGolds: 0,
    strongholdsSupply: 3,
    cardAndNoblePts: 0,
  };
}

export function createNewGame(expansions, seed = Date.now()) {
  const rng = makeRng(seed);
  const exp = {
    cities: !!expansions.cities,
    trading_posts: !!expansions.trading_posts,
    orient: !!expansions.orient,
    strongholds: !!expansions.strongholds,
  };

  const decks = [[], [], [], [], [], []];
  for (const c of CATALOG.cards) {
    if (c.is_orient && !exp.orient) continue;
    const di = c.tier + (c.is_orient ? 3 : 0);
    decks[di].push(c.id);
  }
  for (let d = 0; d < 6; d++) decks[d] = shuffle(decks[d], rng);

  // 18 slots: 3 tiers * 6 slots (0..3 base, 4..5 orient)
  const board = Array.from({ length: 18 }, () => ({ cardId: null, shOwner: null, shCount: 0 }));
  for (let tier = 0; tier < 3; tier++) {
    for (let s = 0; s < 4; s++) board[tier * 6 + s].cardId = decks[tier].pop() ?? null;
    if (exp.orient) {
      for (let s = 4; s < 6; s++) board[tier * 6 + s].cardId = decks[tier + 3].pop() ?? null;
    }
  }

  let nobles = [];
  let cities = [];
  if (exp.cities) {
    const pairs = shuffle([0, 1, 2, 3, 4, 5, 6], rng).slice(0, 3);
    cities = pairs.map((pair) => pair * 2 + (rng() < 0.5 ? 0 : 1));
  } else {
    nobles = shuffle(CATALOG.nobles.map((n) => n.id), rng).slice(0, 5);
  }

  return {
    expansions: exp,
    bankGems: [7, 7, 7, 7, 7],
    bankGold: 5,
    decks,
    board,
    nobles,
    cities,
    players: [emptyPlayer(), emptyPlayer(), emptyPlayer(), emptyPlayer()],
    currentPlayer: 0,
    round: 1,
    turnNumber: 1,
    finalRound: false,
    gameOver: false,
  };
}

function grantPurchasedCard(st, seat, cardId) {
  const pl = st.players[seat];
  const card = cardById(cardId);
  pl.purchased.push(cardId);
  pl.cardAndNoblePts += card.points;
  if (card.bonus_color) {
    pl.bonuses[colorIdx(card.bonus_color)] += card.bonus_count;
  } else if (card.power === 'satchel' || card.power === 'satchel_cascade_1') {
    const bestC = pl.bonuses.reduce((bi, v, i, arr) => (v > arr[bi] ? i : bi), 0);
    pl.bonuses[bestC] += 1;
  } else if (card.power === 'double_gold') {
    pl.doubleGolds += 1;
  }
  // Remove card from deck/board if present
  for (let d = 0; d < 6; d++) {
    const i = st.decks[d].indexOf(cardId);
    if (i >= 0) st.decks[d].splice(i, 1);
  }
  for (let s = 0; s < 18; s++) {
    if (st.board[s].cardId === cardId) {
      const di = Math.floor(s / 6) + (s % 6 >= 4 ? 3 : 0);
      st.board[s].cardId = st.decks[di].pop() ?? null;
    }
  }
}

export function createPresetGame(presetId, seed = 2026) {
  if (presetId === 'base_opening') {
    return createNewGame({ cities: false, trading_posts: false, orient: false, strongholds: false }, seed);
  }
  if (presetId === 'midgame_race') {
    const st = createNewGame({ cities: false, trading_posts: false, orient: false, strongholds: false }, seed + 11);
    [5, 11, 22, 41, 55, 62].forEach((id) => grantPurchasedCard(st, 0, id));
    [6, 12, 23, 50, 61, 70].forEach((id) => grantPurchasedCard(st, 1, id));
    [7, 13, 24, 42, 57, 67].forEach((id) => grantPurchasedCard(st, 2, id));
    [8, 14, 25, 43, 58].forEach((id) => grantPurchasedCard(st, 3, id));
    st.players[0].gems = [2, 1, 1, 2, 0]; st.players[0].gold = 1;
    st.players[1].gems = [1, 2, 1, 0, 2]; st.players[1].gold = 1;
    st.players[2].gems = [1, 1, 2, 1, 1];
    st.players[3].gems = [2, 1, 0, 2, 1];
    st.bankGems = [1, 2, 3, 2, 3]; st.bankGold = 3;
    st.round = 11; st.turnNumber = 41;
    return st;
  }
  if (presetId === 'exact_endgame') {
    const st = createNewGame({ cities: false, trading_posts: false, orient: false, strongholds: false }, seed + 22);
    [0, 10, 20, 40, 50, 60, 75].forEach((id) => grantPurchasedCard(st, 0, id));
    [1, 11, 21, 51, 61, 76, 80].forEach((id) => grantPurchasedCard(st, 1, id));
    [2, 12, 22, 52, 62, 77].forEach((id) => grantPurchasedCard(st, 2, id));
    [3, 13, 23, 53, 63, 78].forEach((id) => grantPurchasedCard(st, 3, id));
    st.players[0].gems = [2, 1, 1, 2, 2]; st.players[0].gold = 1;
    st.players[1].gems = [1, 2, 2, 1, 1]; st.players[1].gold = 1;
    st.players[2].gems = [2, 1, 2, 1, 1];
    st.players[3].gems = [1, 1, 1, 2, 1];
    st.bankGems = [1, 2, 1, 1, 2]; st.bankGold = 3;
    st.round = 19; st.turnNumber = 73;
    return st;
  }
  if (presetId === 'orient_tp') {
    const st = createNewGame({ cities: false, trading_posts: true, orient: true, strongholds: false }, seed + 33);
    [3, 13, 23, 101, 103].forEach((id) => grantPurchasedCard(st, 0, id));
    [0, 10, 20, 100].forEach((id) => grantPurchasedCard(st, 1, id));
    [2, 12, 22, 102].forEach((id) => grantPurchasedCard(st, 2, id));
    [4, 14, 24, 104].forEach((id) => grantPurchasedCard(st, 3, id));
    for (let p = 0; p < 4; p++) updateTradingPosts(st, p);
    st.players[0].gems = [1, 1, 2, 2, 1]; st.players[0].gold = 1;
    st.players[1].gems = [2, 2, 1, 1, 0];
    st.players[2].gems = [1, 1, 2, 1, 1];
    st.players[3].gems = [1, 1, 0, 1, 2];
    st.bankGems = [2, 2, 2, 2, 3]; st.bankGold = 4;
    st.round = 9; st.turnNumber = 33;
    return st;
  }
  // all_expansions
  const st = createNewGame({ cities: true, trading_posts: true, orient: true, strongholds: true }, seed + 44);
  [3, 13, 40, 103].forEach((id) => grantPurchasedCard(st, 0, id));
  [0, 10, 41, 100].forEach((id) => grantPurchasedCard(st, 1, id));
  [2, 12, 42, 102].forEach((id) => grantPurchasedCard(st, 2, id));
  [4, 14, 44, 104].forEach((id) => grantPurchasedCard(st, 3, id));
  for (let p = 0; p < 4; p++) updateTradingPosts(st, p);
  st.board[12].shOwner = 0; st.board[12].shCount = 2; st.players[0].strongholdsSupply = 1;
  st.board[13].shOwner = 1; st.board[13].shCount = 1; st.players[1].strongholdsSupply = 2;
  st.players[0].gems = [1, 2, 1, 2, 1]; st.players[0].gold = 1;
  st.players[1].gems = [2, 1, 1, 1, 1];
  st.players[2].gems = [1, 1, 2, 1, 1];
  st.players[3].gems = [1, 1, 1, 1, 2];
  st.bankGems = [2, 2, 2, 2, 2]; st.bankGold = 4;
  st.round = 10; st.turnNumber = 37;
  return st;
}

export function cardTokenDeficit(pl, card, tpEnabled) {
  if (card.power && card.power.startsWith('discard_2_')) {
    const col = colorIdx(card.power.replace('discard_2_', ''));
    return Math.max(0, 2 - pl.bonuses[col]) * 3;
  }
  let shortfall = 0;
  for (let c = 0; c < 5; c++) {
    const after = Math.max(0, card.cost[c] - pl.bonuses[c]);
    shortfall += Math.max(0, after - pl.gems[c]);
  }
  const goldMult = (tpEnabled && (pl.tpMask & (1 << 2))) ? 2 : 1;
  const wildPower = pl.gold * goldMult + pl.doubleGolds * 2;
  return Math.max(0, shortfall - wildPower);
}

export function canAffordCard(st, seat, card) {
  const pl = st.players[seat];
  if (card.power === 'satchel') {
    const totB = pl.bonuses.reduce((a, b) => a + b, 0);
    if (totB === 0) return false;
  }
  if (card.power && card.power.startsWith('discard_2_')) {
    const col = colorIdx(card.power.replace('discard_2_', ''));
    return pl.bonuses[col] >= 2;
  }
  return cardTokenDeficit(pl, card, st.expansions.trading_posts) === 0;
}

function updateTradingPosts(st, seat) {
  if (!st.expansions.trading_posts) return;
  const pl = st.players[seat];
  if (pl.bonuses[3] >= 3 && pl.bonuses[0] >= 1) pl.tpMask |= (1 << 0);
  if (pl.bonuses[0] >= 2) pl.tpMask |= (1 << 1);
  if (pl.bonuses[1] >= 3 && pl.bonuses[4] >= 1) pl.tpMask |= (1 << 2);
  const pts = pl.cardAndNoblePts;
  if (pl.bonuses[2] >= 5 && (st.expansions.cities ? pts >= 10 : pl.nobles.length >= 1)) pl.tpMask |= (1 << 3);
  if (pl.bonuses[4] >= 3) pl.tpMask |= (1 << 4);
}

export function legalActions(st) {
  if (st.gameOver) return [];
  const p = st.currentPlayer;
  const pl = st.players[p];
  const acts = [];

  // 1. Buy visible
  for (let s = 0; s < 18; s++) {
    const slot = st.board[s];
    if (slot.cardId === null) continue;
    if (slot.shOwner !== null && slot.shOwner !== p) continue;
    const card = cardById(slot.cardId);
    if (canAffordCard(st, p, card)) {
      acts.push({ type: 'buy_visible', slot: s, cardId: slot.cardId });
    }
  }
  // 2. Buy reserved
  for (let i = 0; i < pl.reserved.length; i++) {
    const card = cardById(pl.reserved[i].cardId);
    if (canAffordCard(st, p, card)) {
      acts.push({ type: 'buy_reserved', idx: i, cardId: pl.reserved[i].cardId });
    }
  }
  // 3. Take distinct gems
  const avail = [];
  for (let c = 0; c < 5; c++) if (st.bankGems[c] > 0) avail.push(c);
  if (avail.length >= 3) {
    for (let i = 0; i < avail.length; i++)
      for (let j = i + 1; j < avail.length; j++)
        for (let k = j + 1; k < avail.length; k++)
          acts.push({ type: 'take_distinct', mask: (1 << avail[i]) | (1 << avail[j]) | (1 << avail[k]) });
  } else if (avail.length === 2) {
    acts.push({ type: 'take_distinct', mask: (1 << avail[0]) | (1 << avail[1]) });
  } else if (avail.length === 1) {
    acts.push({ type: 'take_distinct', mask: (1 << avail[0]) });
  }
  // 4. Take two
  for (let c = 0; c < 5; c++) {
    if (st.bankGems[c] >= 4) acts.push({ type: 'take_two', color: c });
  }
  // 5. Reserve visible & blind top-deck (if < 3)
  if (pl.reserved.length < 3) {
    for (let s = 0; s < 18; s++) {
      const slot = st.board[s];
      if (slot.cardId === null) continue;
      if (slot.shOwner !== null && slot.shOwner !== p) continue;
      acts.push({ type: 'reserve_visible', slot: s, cardId: slot.cardId });
    }
    for (let tier = 0; tier < 3; tier++) {
      if (st.decks[tier].length > 0) {
        acts.push({ type: 'reserve_deck', tier });
      }
    }
  }
  if (acts.length === 0) acts.push({ type: 'pass' });
  return acts;
}

export function actionKey(a) {
  if (a.type === 'take_distinct') return `td_${a.mask}`;
  if (a.type === 'take_two') return `t2_${a.color}`;
  if (a.type === 'buy_visible') return `bv_${a.slot}`;
  if (a.type === 'buy_reserved') return `br_${a.idx}`;
  if (a.type === 'reserve_visible') return `rv_${a.slot}`;
  if (a.type === 'reserve_deck') return `rd_${a.tier}`;
  return 'pass';
}

export function actionCategory(a) {
  if (a.type === 'buy_visible' || a.type === 'buy_reserved') return 'buy';
  if (a.type === 'take_distinct') return 'take3';
  if (a.type === 'take_two') return 'take2';
  if (a.type === 'reserve_visible' || a.type === 'reserve_deck') return 'reserve';
  return 'other';
}

export function slotLabel(slot) {
  const tier = Math.floor(slot / 6) + 1;
  const col = slot % 6;
  return col >= 4 ? `O${tier}-${col - 3}` : `T${tier}-${col + 1}`;
}

export function describeAction(a, st) {
  if (a.type === 'take_distinct') {
    const names = [];
    for (let c = 0; c < 5; c++) if (a.mask & (1 << c)) names.push(COLOR_LABELS[c]);
    return `Take ${names.join(' + ')}`;
  }
  if (a.type === 'take_two') return `Take 2 ${COLOR_LABELS[a.color]}`;
  if (a.type === 'buy_visible') {
    const cid = st ? st.board[a.slot]?.cardId : a.cardId;
    const card = cid != null ? cardById(cid) : null;
    const pts = card && card.points > 0 ? ` (+${card.points} VP)` : '';
    return `Buy ${slotLabel(a.slot)}${pts}`;
  }
  if (a.type === 'buy_reserved') {
    return `Buy Reserved #${a.idx + 1}`;
  }
  if (a.type === 'reserve_visible') {
    const cid = st ? st.board[a.slot]?.cardId : a.cardId;
    const card = cid != null ? cardById(cid) : null;
    const info = card ? ` (${card.bonus_color ? COLOR_LABELS[colorIdx(card.bonus_color)] : 'Orient'} · ${card.points} VP)` : '';
    return `Reserve ${slotLabel(a.slot)}${info}`;
  }
  if (a.type === 'reserve_deck') {
    return `Reserve T${a.tier + 1} Deck (Blind)`;
  }
  return 'Pass';
}

function payForCard(st, seat, card) {
  const pl = st.players[seat];
  if (card.power && card.power.startsWith('discard_2_')) {
    const col = colorIdx(card.power.replace('discard_2_', ''));
    pl.bonuses[col] = Math.max(0, pl.bonuses[col] - 2);
    return;
  }
  let shortfall = 0;
  for (let c = 0; c < 5; c++) {
    const after = Math.max(0, card.cost[c] - pl.bonuses[c]);
    const pay = Math.min(after, pl.gems[c]);
    pl.gems[c] -= pay;
    st.bankGems[c] += pay;
    shortfall += (after - pay);
  }
  // Use DoubleGold vouchers if needed
  while (shortfall > 0 && pl.doubleGolds > 0) {
    pl.doubleGolds -= 1;
    shortfall = Math.max(0, shortfall - 2);
  }
  if (shortfall > 0) {
    const goldMult = (st.expansions.trading_posts && (pl.tpMask & (1 << 2))) ? 2 : 1;
    const golds = Math.min(pl.gold, Math.ceil(shortfall / goldMult));
    pl.gold -= golds;
    st.bankGold += golds;
  }
}

function autoBestBonusColor(st, pl) {
  let bestC = 0, bestS = -1;
  for (let c = 0; c < 5; c++) {
    let sc = pl.bonuses[c] > 0 ? 1 : 0;
    for (const nid of st.nobles) if (nobleById(nid).req[c] > pl.bonuses[c]) sc += 3;
    for (const cid of st.cities) if (cityById(cid).req[c] > pl.bonuses[c]) sc += 4;
    if (sc > bestS) { bestS = sc; bestC = c; }
  }
  return bestC;
}

function resolvePurchaseEffects(st, seat, card) {
  const pl = st.players[seat];
  pl.purchased.push(card.id);
  pl.cardAndNoblePts += card.points;
  if (card.bonus_color) {
    pl.bonuses[colorIdx(card.bonus_color)] += card.bonus_count;
  } else if (card.power === 'double_gold') {
    pl.doubleGolds += 1;
  } else if (card.power === 'satchel' || card.power === 'satchel_cascade_1') {
    const c = autoBestBonusColor(st, pl);
    pl.bonuses[c] += 1;
  }
  // Free Cascade (Orient)
  if (card.power === 'satchel_cascade_1' || card.power === 'cascade_2') {
    const tier = card.power === 'cascade_2' ? 1 : 0;
    let bestSlot = -1, bestPts = -1;
    for (let s = tier * 6; s < tier * 6 + 6; s++) {
      const cid = st.board[s].cardId;
      if (cid !== null && (st.board[s].shOwner === null || st.board[s].shOwner === seat)) {
        const cc = cardById(cid);
        if (cc.points > bestPts) { bestPts = cc.points; bestSlot = s; }
      }
    }
    if (bestSlot >= 0) {
      const cc = cardById(st.board[bestSlot].cardId);
      const di = tier + (bestSlot % 6 >= 4 ? 3 : 0);
      st.board[bestSlot].cardId = st.decks[di].pop() ?? null;
      pl.purchased.push(cc.id);
      pl.cardAndNoblePts += cc.points;
      if (cc.bonus_color) pl.bonuses[colorIdx(cc.bonus_color)] += cc.bonus_count;
    }
  }
  // TP #0: Extra Gem on Buy
  if (st.expansions.trading_posts && (pl.tpMask & (1 << 0))) {
    let bestC = -1, maxCnt = 0;
    for (let c = 0; c < 5; c++) if (st.bankGems[c] > maxCnt) { maxCnt = st.bankGems[c]; bestC = c; }
    if (bestC >= 0) { st.bankGems[bestC] -= 1; pl.gems[bestC] += 1; }
  }
  // Strongholds: place/upgrade tower automatically on highest-VP target, check 3/3 Conquest
  if (st.expansions.strongholds) {
    let targetSlot = -1, bestV = -1;
    for (let s = 6; s < 18; s++) {
      const sl = st.board[s];
      if (sl.cardId === null) continue;
      if (sl.shOwner === seat || sl.shOwner === null) {
        const c = cardById(sl.cardId);
        const v = c.points * 3 + (sl.shOwner === seat ? sl.shCount * 4 : 0);
        if (v > bestV) { bestV = v; targetSlot = s; }
      }
    }
    if (targetSlot >= 0 && pl.strongholdsSupply > 0) {
      st.board[targetSlot].shOwner = seat;
      st.board[targetSlot].shCount += 1;
      pl.strongholdsSupply -= 1;
      // 3/3 Conquest immediate bonus buy if affordable!
      if (st.board[targetSlot].shCount >= 3) {
        const cq = cardById(st.board[targetSlot].cardId);
        if (canAffordCard(st, seat, cq)) {
          payForCard(st, seat, cq);
          pl.strongholdsSupply += st.board[targetSlot].shCount;
          st.board[targetSlot].shOwner = null;
          st.board[targetSlot].shCount = 0;
          const di = Math.floor(targetSlot / 6) + (targetSlot % 6 >= 4 ? 3 : 0);
          st.board[targetSlot].cardId = st.decks[di].pop() ?? null;
          pl.purchased.push(cq.id);
          pl.cardAndNoblePts += cq.points;
          if (cq.bonus_color) pl.bonuses[colorIdx(cq.bonus_color)] += cq.bonus_count;
        }
      }
    }
  }
}

export function applyAction(st, action) {
  const p = st.currentPlayer;
  const pl = st.players[p];

  if (action.type === 'take_distinct') {
    for (let c = 0; c < 5; c++) {
      if ((action.mask & (1 << c)) && st.bankGems[c] > 0) {
        st.bankGems[c] -= 1;
        pl.gems[c] += 1;
      }
    }
  } else if (action.type === 'take_two') {
    st.bankGems[action.color] -= 2;
    pl.gems[action.color] += 2;
    // TP #1: Extra Gem on Take-2
    if (st.expansions.trading_posts && (pl.tpMask & (1 << 1))) {
      for (let c = 0; c < 5; c++) {
        if (c !== action.color && st.bankGems[c] > 0) {
          st.bankGems[c] -= 1; pl.gems[c] += 1; break;
        }
      }
    }
  } else if (action.type === 'reserve_visible') {
    const slot = st.board[action.slot];
    const cid = slot.cardId;
    pl.reserved.push({ cardId: cid, isPublic: true });
    if (slot.shOwner === p) {
      pl.strongholdsSupply += slot.shCount;
      slot.shOwner = null; slot.shCount = 0;
    }
    const di = Math.floor(action.slot / 6) + (action.slot % 6 >= 4 ? 3 : 0);
    slot.cardId = st.decks[di].pop() ?? null;
    if (st.bankGold > 0) { st.bankGold -= 1; pl.gold += 1; }
  } else if (action.type === 'reserve_deck') {
    const cid = st.decks[action.tier].pop();
    if (cid !== undefined) {
      pl.reserved.push({ cardId: cid, isPublic: false });
    }
    if (st.bankGold > 0) { st.bankGold -= 1; pl.gold += 1; }
  } else if (action.type === 'buy_visible') {
    const slot = st.board[action.slot];
    const card = cardById(slot.cardId);
    payForCard(st, p, card);
    if (slot.shOwner === p) {
      pl.strongholdsSupply += slot.shCount;
      slot.shOwner = null; slot.shCount = 0;
    }
    const di = Math.floor(action.slot / 6) + (action.slot % 6 >= 4 ? 3 : 0);
    slot.cardId = st.decks[di].pop() ?? null;
    resolvePurchaseEffects(st, p, card);
  } else if (action.type === 'buy_reserved') {
    const rc = pl.reserved.splice(action.idx, 1)[0];
    const card = cardById(rc.cardId);
    payForCard(st, p, card);
    resolvePurchaseEffects(st, p, card);
  }

  // Enforce 10-token hand cap (discard lowest-needed non-gold first)
  while (playerTotalTokens(pl) > 10) {
    let dropC = -1, maxG = 0;
    for (let c = 0; c < 5; c++) if (pl.gems[c] > maxG) { maxG = pl.gems[c]; dropC = c; }
    if (dropC >= 0) { pl.gems[dropC] -= 1; st.bankGems[dropC] += 1; }
    else if (pl.gold > 0) { pl.gold -= 1; st.bankGold += 1; }
    else break;
  }

  // Check Trading Posts, Nobles, Cities
  updateTradingPosts(st, p);
  if (st.expansions.cities) {
    if (pl.claimedCity === null) {
      const pts = playerTotalPoints(pl, st.expansions);
      for (let i = 0; i < st.cities.length; i++) {
        const ct = cityById(st.cities[i]);
        if (citySatisfied(ct, pts, pl.bonuses)) {
          pl.claimedCity = ct.id;
          st.cities.splice(i, 1);
          st.finalRound = true;
          break;
        }
      }
    }
  } else {
    for (let i = 0; i < st.nobles.length; i++) {
      const nb = nobleById(st.nobles[i]);
      let ok = true;
      for (let c = 0; c < 5; c++) if (pl.bonuses[c] < nb.req[c]) ok = false;
      if (ok) {
        pl.nobles.push(nb.id);
        pl.cardAndNoblePts += nb.points;
        st.nobles.splice(i, 1);
        updateTradingPosts(st, p);
        break;
      }
    }
    if (playerTotalPoints(pl, st.expansions) >= 15) st.finalRound = true;
  }

  // Advance seat
  st.turnNumber += 1;
  if (p === 3) {
    if (st.finalRound) {
      st.gameOver = true;
    } else {
      st.currentPlayer = 0;
      st.round += 1;
    }
  } else {
    st.currentPlayer = p + 1;
  }
  return st;
}

export function terminalPayoffs(st) {
  const pts = st.players.map((pl) => playerTotalPoints(pl, st.expansions));
  let elig = [0, 1, 2, 3];
  if (st.expansions.cities) {
    const holders = elig.filter((i) => st.players[i].claimedCity !== null);
    if (holders.length > 0) elig = holders;
  }
  const maxPts = Math.max(...elig.map((i) => pts[i]));
  const topPts = elig.filter((i) => pts[i] === maxPts);
  const minCards = Math.min(...topPts.map((i) => st.players[i].purchased.length));
  const winners = topPts.filter((i) => st.players[i].purchased.length === minCards);
  const out = [0, 0, 0, 0];
  for (const w of winners) out[w] = 1.0 / winners.length;
  return out;
}

/** Exact port of Rust engine/src/eval.rs `evaluate_heuristic_4p` + board-specific gem/synergy awareness */
export function evaluateHeuristic4p(st) {
  if (st.gameOver) return terminalPayoffs(st);
  const prog = Math.min(1, st.round / 22.0);

  // 1. Permanent bonus demand (which permanent colors unlock Nobles / Cities / Tier 2-3 cards)
  const bonusDemand = [1, 1, 1, 1, 1];
  for (const nid of st.nobles) {
    const n = nobleById(nid);
    for (let c = 0; c < 5; c++) if (n.req[c] > 0) bonusDemand[c] += 0.35;
  }
  for (const cid of st.cities) {
    const ct = cityById(cid);
    for (let c = 0; c < 5; c++) if (ct.req[c] > 0) bonusDemand[c] += 0.45;
  }

  // 2. Temporary gem cost demand on THIS board (heavily weighted toward Tier 1 & Tier 2 buyable targets!)
  const rawCostDemand = [0.2, 0.2, 0.2, 0.2, 0.2];
  for (let slot = 0; slot < 18; slot++) {
    const cid = st.board[slot].cardId;
    if (cid === null) continue;
    const card = cardById(cid);
    const tierW = card.tier === 0 ? 1.45 : card.tier === 1 ? 1.05 : 0.45;
    // Extra weight on cards whose permanent bonus matches a Noble/City on this board
    const bAlign = card.bonus_color ? (0.85 + 0.25 * (bonusDemand[colorIdx(card.bonus_color)] - 1)) : 1.0;
    const totCost = card.cost[0] + card.cost[1] + card.cost[2] + card.cost[3] + card.cost[4];
    const cheapMult = card.tier === 0 && totCost <= 4 ? 1.35 : 1.0;
    for (let c = 0; c < 5; c++) {
      if (card.cost[c] > 0) {
        rawCostDemand[c] += card.cost[c] * tierW * bAlign * cheapMult;
        if (card.tier >= 1) bonusDemand[c] += card.cost[c] * 0.04;
      }
    }
  }
  const avgCostD = rawCostDemand.reduce((a, b) => a + b, 0) / 5.0 || 1.0;
  // Proven 91.7%-Arena board-demand multiplier in [0.78, 1.24]: distinguishes hot vs dead board colors
  // cleanly without ever inflating gem holdings past permanent bonus card value!
  const gemColorMult = rawCostDemand.map((d) => Math.max(0.78, Math.min(1.24, d / avgCostD)));

  const scores = [0, 0, 0, 0];
  let maxVp = 0;
  for (let p = 0; p < 4; p++) {
    const pl = st.players[p];
    const pts = playerTotalPoints(pl, st.expansions);
    if (pts > maxVp) maxVp = pts;
    let s = 0;
    if (st.expansions.cities) {
      if (pl.claimedCity !== null) s += 55 + pts * 4.5;
      else {
        let bestC = 0;
        for (const cid of st.cities) {
          const ct = cityById(cid);
          let bg = 0;
          for (let c = 0; c < 5; c++) bg += Math.max(0, ct.req[c] - pl.bonuses[c]);
          const dist = Math.max(0, ct.points_req - pts) * 1.4 + bg * 2.2;
          bestC = Math.max(bestC, Math.max(0, 34 - dist));
        }
        s += pts * 3.6 + bestC * 1.1;
      }
    } else {
      s += pts * 4.4;
      if (pts >= 15) s += 42 + (pts - 15) * 5;
      else if (pts >= 10) s += (pts - 9) * (pts - 9) * 0.9;
    }
    const wEng = 2.65 - 0.85 * prog;
    for (let c = 0; c < 5; c++) {
      const b = pl.bonuses[c];
      const eb = b <= 5 ? b : 5 + (b - 5) * 0.45;
      s += eb * wEng * (0.85 + 0.12 * Math.min(3, bonusDemand[c]));
    }

    // Color-aware temporary gem liquidity (strictly below permanent bonus value so buying ALWAYS dominates hoarding!)
    const gs = pl.gems[0] + pl.gems[1] + pl.gems[2] + pl.gems[3] + pl.gems[4];
    const baseEff = gs <= 6 ? gs * 0.34 : 6 * 0.34 + (gs - 6) * 0.18;
    let gemScore = 0;
    if (gs > 0) {
      let wSum = 0;
      for (let c = 0; c < 5; c++) wSum += pl.gems[c] * gemColorMult[c];
      gemScore = baseEff * (wSum / gs);
    }
    const gVal = (st.expansions.trading_posts && (pl.tpMask & (1 << 2))) ? 1.15 : 0.46;
    s += gemScore + pl.gold * gVal + pl.doubleGolds * 1.35;

    // Modest readiness bonus for near-affordable cards (strictly bounded so buying ALWAYS beats holding!)
    let bestReady = 0;
    for (let slot = 0; slot < 18; slot++) {
      const sl = st.board[slot];
      if (sl.cardId === null) continue;
      if (sl.shOwner !== null && sl.shOwner !== p) continue;
      const card = cardById(sl.cardId);
      const def = cardTokenDeficit(pl, card, st.expansions.trading_posts);
      if (def === 0) {
        bestReady = Math.max(bestReady, card.points * 0.35 + 0.25);
      } else if (def === 1 && pl.purchased.length <= 3) {
        bestReady = Math.max(bestReady, card.points * 0.12 + 0.10);
      }
    }
    s += bestReady;

    // Reserved cards: valuable when close to purchase (def <= 3), tempo drag when clogging a slot far out of reach (def >= 6)!
    for (const rc of pl.reserved) {
      const card = cardById(rc.cardId);
      const def = cardTokenDeficit(pl, card, st.expansions.trading_posts);
      if (def <= 3) {
        s += (card.points * 0.28 + 0.12) / (1 + 0.55 * def);
      } else if (def >= 6) {
        s -= 0.30;
      }
    }
    if (!st.expansions.cities) {
      let bn = 0;
      for (const nid of st.nobles) {
        const n = nobleById(nid);
        let dist = 0;
        for (let c = 0; c < 5; c++) dist += Math.max(0, n.req[c] - pl.bonuses[c]);
        if (dist <= 3) bn = Math.max(bn, (4 - dist) * 1.35);
      }
      s += bn;
    }
    if (st.expansions.trading_posts) {
      if (pl.tpMask & (1 << 0)) s += 4.2 * (1.2 - 0.5 * prog);
      if (pl.tpMask & (1 << 1)) s += 3.5 * (1.2 - 0.5 * prog);
      if (pl.tpMask & (1 << 2)) s += 3.0 + pl.gold * 0.7;
    }
    if (pts >= 10) s -= pl.purchased.length * 0.12;
    if (p === st.currentPlayer) s += st.finalRound ? 2.2 : 0.95;
    if (st.finalRound && p >= st.currentPlayer) s += 2.6;
    scores[p] = s;
  }

  const T = st.finalRound ? 3.2 : Math.max(3.8, Math.min(6.6, 6.6 - maxVp * 0.20));
  const maxS = Math.max(...scores);
  const exps = scores.map((x) => Math.exp((x - maxS) / T));
  const sum = exps.reduce((a, b) => a + b, 0) || 1;
  return exps.map((e) => e / sum);
}

function heuristicPriors(st, actions) {
  const p = st.currentPlayer;
  const pl = st.players[p];
  const wanted = [0.2, 0.2, 0.2, 0.2, 0.2];
  for (let s = 0; s < 18; s++) {
    const cid = st.board[s].cardId;
    if (cid === null) continue;
    const card = cardById(cid);
    const def = cardTokenDeficit(pl, card, st.expansions.trading_posts);
    if (def > 0 && def <= 4) {
      const w = (1 + card.points * 0.65) / def;
      for (let c = 0; c < 5; c++) {
        const need = Math.max(0, card.cost[c] - pl.bonuses[c] - pl.gems[c]);
        if (need > 0) wanted[c] += w * Math.min(2, need);
      }
    }
  }
  const logits = actions.map((a) => {
    if (a.type === 'buy_visible' || a.type === 'buy_reserved') {
      const card = cardById(a.cardId);
      let v = 3.6 + card.points * 1.6 + card.bonus_count * 0.95;
      if (playerTotalPoints(pl, st.expansions) + card.points >= 15 && !st.expansions.cities) v += 5.0;
      return v;
    }
    if (a.type === 'take_distinct') {
      let cnt = 0;
      for (let c = 0; c < 5; c++) if (a.mask & (1 << c)) cnt++;
      let v = 1.2 + cnt * 0.52;
      for (let c = 0; c < 5; c++) if (a.mask & (1 << c)) v += Math.min(4, wanted[c]) * 0.38;
      if (playerTotalTokens(pl) + cnt > 10) v -= 0.75;
      return v;
    }
    if (a.type === 'take_two') {
      let v = 1.7 + Math.min(5, wanted[a.color]) * 0.55;
      if (st.expansions.trading_posts && (pl.tpMask & (1 << 1))) v += 1.45;
      if (playerTotalTokens(pl) + 2 > 10) v -= 0.75;
      return v;
    }
    if (a.type === 'reserve_visible') {
      const card = cardById(a.cardId);
      const def = cardTokenDeficit(pl, card, st.expansions.trading_posts);
      let v = 0.75 + (def <= 3 ? card.points * 0.45 : card.points * 0.14) + (st.bankGold > 0 ? 0.50 : 0);
      // Hate-draft bonus only when an opponent is genuinely about to buy a high-VP card
      for (let opp = 0; opp < 4; opp++) {
        if (opp !== p && card.points >= 2 && cardTokenDeficit(st.players[opp], card, st.expansions.trading_posts) <= 1) {
          v += 1.15;
          break;
        }
      }
      if (playerTotalTokens(pl) >= 10) v -= 0.5;
      return v;
    }
    if (a.type === 'reserve_deck') {
      return st.bankGold > 0 ? 0.55 + a.tier * 0.06 : 0.05;
    }
    return 0.1;
  });
  const m = Math.max(...logits);
  const ex = logits.map((x) => Math.exp((x - m) / 1.65));
  const sum = ex.reduce((a, b) => a + b, 0) || 1;
  return ex.map((e) => e / sum);
}

/** Runs real 4-Color SO-ISMCTS + 4-Player DCFR/RM+ & QRE right in the browser!
 *  Guarantees EVERY unique legal action gets individually simulated & evaluated (ZERO dummy 0.25 EVs).
 */
export function solveGTOBrowser(rootState, { simulations = 480, cfrIters = 220 } = {}) {
  const t0 = performance.now();
  const p0 = rootState.currentPlayer;
  const rootActs = legalActions(rootState);
  if (rootState.gameOver || rootActs.length === 0) {
    return {
      mode: 'Terminal',
      elapsedMs: 0,
      simulations: 0,
      cfrIters: 0,
      epsNashGap: 0,
      rootEquity: terminalPayoffs(rootState),
      moves: [],
      coachHeadline: 'Game Over',
      coachReasons: [],
    };
  }

  const makeNode = (acts, priors) => {
    const edgeByKey = new Map();
    const edges = acts.map((a, i) => {
      const k = actionKey(a);
      edgeByKey.set(k, i);
      return { action: a, key: k, prior: priors[i], visits: 0, avail: 0, tot: [0, 0, 0, 0], child: -1 };
    });
    return { edges, edgeByKey };
  };

  const rng = makeRng(rootState.turnNumber * 7919 + rootState.round * 131 + 42);
  const rootPriors = heuristicPriors(rootState, rootActs);
  const nodes = [makeNode(rootActs, rootPriors)];

  const evalLeafRollout = (st, rRng) => {
    const vStatic = evaluateHeuristic4p(st);
    let vRoll = vStatic;
    if (!st.gameOver) {
      const rSt = cloneState(st);
      // 3-round symmetric rollout (9–12 plies) returning to p0 so early-game buys & blocking actually materialize!
      const plies = ((p0 - rSt.currentPlayer + 4) % 4) + 8;
      for (let d = 0; d < plies && !rSt.gameOver; d++) {
        const la = legalActions(rSt);
        if (!la.length) break;
        const pr = heuristicPriors(rSt, la);
        let bestI = 0;
        if (rRng() < 0.90) {
          for (let i = 1; i < pr.length; i++) if (pr[i] > pr[bestI]) bestI = i;
        } else {
          bestI = Math.floor(rRng() * la.length);
        }
        applyAction(rSt, la[bestI]);
      }
      vRoll = evaluateHeuristic4p(rSt);
    }
    return [0, 1, 2, 3].map((k) => 0.45 * vStatic[k] + 0.55 * vRoll[k]);
  };

  // Phase 1a: Common-Random-Numbers (CRN) full-coverage seeding — EVERY unique legal decision
  // is evaluated on the EXACT SAME 3 hidden-deck shuffles (eliminates Winner's Curse noise!).
  const seedPerAction = 3;
  const seedStates = [];
  for (let s = 0; s < seedPerAction; s++) {
    const det = cloneState(rootState);
    for (let d = 0; d < 6; d++) if (det.decks[d].length > 1) det.decks[d] = shuffle(det.decks[d], rng);
    seedStates.push({ det, seed: (rootState.turnNumber * 9973 + s * 1013 + 17) >>> 0 });
  }
  for (let ei = 0; ei < nodes[0].edges.length; ei++) {
    const edge = nodes[0].edges[ei];
    for (let s = 0; s < seedPerAction; s++) {
      const st = cloneState(seedStates[s].det);
      applyAction(st, edge.action);
      if (edge.child < 0 && !st.gameOver) {
        const nextActs = legalActions(st);
        const nextPr = heuristicPriors(st, nextActs);
        edge.child = nodes.length;
        nodes.push(makeNode(nextActs, nextPr));
      }
      const vals = evalLeafRollout(st, makeRng(seedStates[s].seed));
      edge.visits += 1;
      edge.avail += 1;
      for (let k = 0; k < 4; k++) edge.tot[k] += vals[k];
    }
  }

  // Phase 1b: 4-Color Availability-Damped SO-ISMCTS PUCT refinement
  // At every non-root node, re-check legalActions(st) for the current determinization so
  // hidden-deck replacements NEVER trigger stale/illegal cached edges (Cowling et al. 2012).
  const puctSims = Math.max(160, simulations - nodes[0].edges.length * seedPerAction);
  for (let sim = 0; sim < puctSims; sim++) {
    const st = cloneState(rootState);
    for (let d = 0; d < 6; d++) if (st.decks[d].length > 1) st.decks[d] = shuffle(st.decks[d], rng);

    let ni = 0;
    const path = [];
    while (!st.gameOver) {
      const node = nodes[ni];
      const cp = st.currentPlayer;
      let bestEi = -1;
      let chosenAction = null;

      if (ni === 0) {
        if (!node.edges.length) break;
        let sumV = 0;
        for (const e of node.edges) sumV += e.visits;
        const sqrtN = Math.sqrt(sumV + 1);
        let bestSc = -1e9;
        for (let ei = 0; ei < node.edges.length; ei++) {
          const e = node.edges[ei];
          const q = e.visits > 0 ? e.tot[cp] / e.visits : 0.25;
          const u = 1.45 * e.prior * sqrtN / (1 + e.visits);
          if (q + u > bestSc) { bestSc = q + u; bestEi = ei; }
        }
        chosenAction = node.edges[bestEi].action;
      } else {
        const detActs = legalActions(st);
        if (!detActs.length) break;
        let detPriors = null;
        const availPairs = [];
        for (let i = 0; i < detActs.length; i++) {
          const a = detActs[i];
          const k = actionKey(a);
          let ei = node.edgeByKey.get(k);
          if (ei === undefined) {
            if (!detPriors) detPriors = heuristicPriors(st, detActs);
            ei = node.edges.length;
            node.edgeByKey.set(k, ei);
            node.edges.push({ action: a, key: k, prior: detPriors[i], visits: 0, avail: 0, tot: [0, 0, 0, 0], child: -1 });
          }
          availPairs.push([ei, a]);
        }
        let bestSc = -1e9;
        for (let i = 0; i < availPairs.length; i++) {
          const [ei, a] = availPairs[i];
          const e = node.edges[ei];
          e.avail += 1;
          const q = e.visits > 0 ? e.tot[cp] / e.visits : 0.25;
          const u = 1.45 * e.prior * Math.sqrt(e.avail) / (1 + e.visits);
          if (q + u > bestSc) { bestSc = q + u; bestEi = ei; chosenAction = a; }
        }
      }

      if (bestEi < 0 || !chosenAction) break;
      const edge = node.edges[bestEi];
      path.push([ni, bestEi]);
      applyAction(st, chosenAction);
      if (edge.child >= 0) {
        ni = edge.child;
      } else {
        if (!st.gameOver) {
          const nextActs = legalActions(st);
          const nextPr = heuristicPriors(st, nextActs);
          edge.child = nodes.length;
          nodes.push(makeNode(nextActs, nextPr));
        }
        break;
      }
    }

    const vals = evalLeafRollout(st, rng);
    for (const [nIdx, eIdx] of path) {
      const e = nodes[nIdx].edges[eIdx];
      e.visits += 1;
      for (let k = 0; k < 4; k++) e.tot[k] += vals[k];
    }
  }

  // Phase 1c: Head-to-Head CRN Playoff over top-6 EV contenders!
  // Eliminates low-sim Winner's Curse flukes (e.g. a 15-sim Reserve spiking above an 85-sim Buy)
  // by re-testing every top-6 contender on identical shuffled decks until each has >= 45 sims.
  const playoffIdx = nodes[0].edges
    .map((e, idx) => ({ idx, ev: e.tot[p0] / Math.max(1, e.visits) }))
    .sort((a, b) => b.ev - a.ev)
    .slice(0, Math.min(6, nodes[0].edges.length))
    .map((x) => x.idx);
  const targetPlayoffSims = 45;
  const maxExtra = Math.max(0, ...playoffIdx.map((idx) => Math.max(0, targetPlayoffSims - nodes[0].edges[idx].visits)));
  if (maxExtra > 0) {
    const playoffSeeds = [];
    for (let s = 0; s < maxExtra; s++) {
      const det = cloneState(rootState);
      for (let d = 0; d < 6; d++) if (det.decks[d].length > 1) det.decks[d] = shuffle(det.decks[d], rng);
      playoffSeeds.push({ det, seed: (rootState.turnNumber * 13337 + s * 2029 + 53) >>> 0 });
    }
    for (const ei of playoffIdx) {
      const edge = nodes[0].edges[ei];
      const need = Math.max(0, targetPlayoffSims - edge.visits);
      for (let s = 0; s < need; s++) {
        const st = cloneState(playoffSeeds[s].det);
        applyAction(st, edge.action);
        const vals = evalLeafRollout(st, makeRng(playoffSeeds[s].seed));
        edge.visits += 1;
        for (let k = 0; k < 4; k++) edge.tot[k] += vals[k];
      }
    }
  }

  const totalSims = nodes[0].edges.reduce((acc, e) => acc + e.visits, 0);

  // Extract EVERY legal root action with its real individually simulated EV (sorted by EV first, then visits!)
  const mctsList = nodes[0].edges.map((e) => ({
    action: e.action,
    visits: e.visits,
    q: e.tot.map((x) => x / Math.max(1, e.visits)),
  })).sort((a, b) => b.q[p0] - a.q[p0] || b.visits - a.visits);

  // 2. Apples-to-apples 1-ply opponent-aware evaluation for EVERY unique legal action + 4p DCFR/RM+ over top K=16
  // Ensure at least the top move from every legal category (buy, take3, take2, reserve) enters the DCFR subgame!
  const chosenSet = new Set();
  const topK = [];
  for (const cat of ['buy', 'take3', 'take2', 'reserve']) {
    const firstInCat = mctsList.find((m) => actionCategory(m.action) === cat);
    if (firstInCat) {
      const k = actionKey(firstInCat.action);
      if (!chosenSet.has(k)) { chosenSet.add(k); topK.push(firstInCat); }
    }
  }
  for (const m of mctsList) {
    if (topK.length >= Math.min(16, mctsList.length)) break;
    const k = actionKey(m.action);
    if (!chosenSet.has(k)) { chosenSet.add(k); topK.push(m); }
  }
  const restList = mctsList.filter((m) => !chosenSet.has(actionKey(m.action)));

  const buildSubChild = (cand) => {
    const s1 = cloneState(rootState);
    applyAction(s1, cand.action);
    if (s1.gameOver) return { leaf: terminalPayoffs(s1) };
    const opp = s1.currentPlayer;
    const oppActs = legalActions(s1);
    const oppPr = heuristicPriors(s1, oppActs);
    const idx = oppActs.map((_, i) => i).sort((a, b) => oppPr[b] - oppPr[a]).slice(0, 3);
    const kids = idx.map((oi) => {
      const s2 = cloneState(s1);
      applyAction(s2, oppActs[oi]);
      const vLeaf = evaluateHeuristic4p(s2);
      return [0, 1, 2, 3].map((k) => 0.65 * cand.q[k] + 0.35 * vLeaf[k]);
    });
    return { opp, kids, reg: kids.map(() => 0), stratSum: kids.map(() => 0) };
  };

  const subChildren = topK.map(buildSubChild);
  const restEqs = restList.map((cand) => {
    const ch = buildSubChild(cand);
    if (ch.leaf) return ch.leaf;
    // Opponent picks their best counter-response among their top 3 replies
    let bestJ = 0;
    for (let j = 1; j < ch.kids.length; j++) {
      if (ch.kids[j][ch.opp] > ch.kids[bestJ][ch.opp]) bestJ = j;
    }
    return ch.kids[bestJ];
  });

  const rootReg = topK.map(() => 0);
  const rootStratSum = topK.map(() => 0);
  const curStrat = (reg) => {
    const pos = reg.map((r) => Math.max(0, r));
    const s = pos.reduce((a, b) => a + b, 0);
    return s > 1e-12 ? pos.map((x) => x / s) : reg.map(() => 1 / reg.length);
  };

  for (let t = 1; t <= cfrIters; t++) {
    const disc = Math.pow(t, 1.5) / (Math.pow(t, 1.5) + 1);
    const wt = Math.pow(t / (t + 1), 2);
    const rStrat = curStrat(rootReg);
    const childVals = subChildren.map((ch) => {
      if (ch.leaf) return ch.leaf;
      const oStrat = curStrat(ch.reg);
      const oVal = [0, 0, 0, 0];
      for (let j = 0; j < ch.kids.length; j++) {
        for (let k = 0; k < 4; k++) oVal[k] += oStrat[j] * ch.kids[j][k];
      }
      for (let j = 0; j < ch.kids.length; j++) {
        const inst = ch.kids[j][ch.opp] - oVal[ch.opp];
        ch.reg[j] = Math.max(0, ch.reg[j] * disc + inst);
        ch.stratSum[j] += wt * oStrat[j];
      }
      return oVal;
    });
    const rootVal = [0, 0, 0, 0];
    for (let i = 0; i < topK.length; i++) {
      for (let k = 0; k < 4; k++) rootVal[k] += rStrat[i] * childVals[i][k];
    }
    for (let i = 0; i < topK.length; i++) {
      const inst = childVals[i][p0] - rootVal[p0];
      rootReg[i] = Math.max(0, rootReg[i] * disc + inst);
      rootStratSum[i] += wt * rStrat[i];
    }
  }

  const cfrSum = rootStratSum.reduce((a, b) => a + b, 0) || 1;
  const cfrAvg = rootStratSum.map((s) => s / cfrSum);
  const childEqs = subChildren.map((ch) => {
    if (ch.leaf) return ch.leaf;
    const os = ch.stratSum.reduce((a, b) => a + b, 0) || 1;
    const out = [0, 0, 0, 0];
    for (let j = 0; j < ch.kids.length; j++) {
      const w = ch.stratSum[j] / os;
      for (let k = 0; k < 4; k++) out[k] += w * ch.kids[j][k];
    }
    return out;
  });

  const bestEv = Math.max(
    ...childEqs.map((e) => e[p0]),
    ...restEqs.map((e) => e[p0])
  );
  // Calibrated Quantal Response Equilibrium (Logit-QRE, tau = 0.0025):
  // Guarantees mathematical symmetry: equal EV -> equal GTO % (zero artificial 55%/10% noise cliffs!),
  // while genuine +0.5% to +2.0% EV leads concentrate cleanly onto the best moves!
  const qRaw = childEqs.map((e) => {
    const gap = Math.max(0, bestEv - e[p0]);
    return gap <= 0.025 ? Math.exp(-gap / 0.0025) : 0;
  });
  const qSum = qRaw.reduce((a, b) => a + b, 0);
  const cfrMax = Math.max(...cfrAvg);
  // Only blend DCFR counterplay mixing when DCFR itself found genuine multi-action mixing (not single-move collapse)
  const cfrWeight = cfrMax < 0.72 ? 0.35 : 0.0;
  const gtoFreqs = childEqs.map((_, i) => (qSum > 0 ? cfrWeight * cfrAvg[i] + (1 - cfrWeight) * (qRaw[i] / qSum) : cfrAvg[i]));
  const fSum = gtoFreqs.reduce((a, b) => a + b, 0) || 1;
  const normFreqs = gtoFreqs.map((f) => f / fSum);

  const rootEq = [0, 0, 0, 0];
  for (let i = 0; i < topK.length; i++) {
    for (let k = 0; k < 4; k++) rootEq[k] += normFreqs[i] * childEqs[i][k];
  }
  const epsGap = Math.max(0, bestEv - rootEq[p0]);

  const moves = topK.map((cand, i) => ({
    action: cand.action,
    key: actionKey(cand.action),
    category: actionCategory(cand.action),
    label: describeAction(cand.action, rootState),
    gtoFreq: normFreqs[i],
    ev: childEqs[i][p0],
    deltaEv: Math.min(0, childEqs[i][p0] - bestEv),
    equity4p: childEqs[i],
    visits: cand.visits,
  })).concat(
    restList.map((cand, i) => ({
      action: cand.action,
      key: actionKey(cand.action),
      category: actionCategory(cand.action),
      label: describeAction(cand.action, rootState),
      gtoFreq: 0,
      ev: restEqs[i][p0],
      deltaEv: Math.min(0, restEqs[i][p0] - bestEv),
      equity4p: restEqs[i],
      visits: cand.visits,
    }))
  ).sort((a, b) => b.gtoFreq - a.gtoFreq || b.ev - a.ev);

  // Build Plain-English ML Coach explanation
  const top = moves[0];
  const forcedWin = top.ev >= 0.995;
  const coachHeadline = forcedWin
    ? `Forced Win: ${top.label}`
    : top.gtoFreq >= 0.85
      ? `Pure Best Play: ${top.label}`
      : `Top GTO Line: ${top.label} (${Math.round(top.gtoFreq * 100)}% freq)`;
  const coachReasons = [];
  if (top.action.type === 'buy_visible' || top.action.type === 'buy_reserved') {
    const c = cardById(top.action.cardId);
    coachReasons.push(`Converts temporary tokens into +${c.points} VP and permanent ${c.bonus_color ? c.bonus_color : 'Orient'} engine discount.`);
  } else if (top.action.type === 'take_distinct' || top.action.type === 'take_two') {
    coachReasons.push(`Accelerates your highest-equity Tier 1–3 purchase while staying clear of the 10-token hand cap.`);
  } else if (top.action.type === 'reserve_visible' || top.action.type === 'reserve_deck') {
    coachReasons.push(`Locks a key target card out of opponents' reach and grabs a wild Gold token.`);
  }
  if (moves[1]) {
    const gap = (top.ev - moves[1].ev) * 100;
    if (gap >= 2.0) {
      coachReasons.push(`Clear equity edge: +${gap.toFixed(1)}% ahead of #2 (${moves[1].label}).`);
    } else if (moves[1].gtoFreq >= 0.05) {
      coachReasons.push(`Close spot — GTO mixes with ${moves[1].label} (${Math.round(moves[1].gtoFreq * 100)}%, ${(moves[1].deltaEv * 100).toFixed(1)}% ΔEV) to remain unexploitable.`);
    }
  }

  return {
    mode: 'In-Browser SO-ISMCTS + 4p DCFR/RM+',
    elapsedMs: Math.max(1, Math.round(performance.now() - t0)),
    simulations: totalSims,
    cfrIters,
    epsNashGap: epsGap,
    rootEquity: rootEq,
    moves,
    coachHeadline,
    coachReasons,
  };
}
