/* One return trip, one shared pantry. Only a confirmed dish can change a star. */
(function (root) {
  'use strict';

  const goods = { mushroom: '雾菇', shoot: '云笋', shell: '盐贝', orange:'暖橙' };
  const planets = { fog: '雾星', tide: '潮星', sun:'暖星' };
  const dishes = {
    soup: { name: '雾菇汤', type: '家乡菜', guest: '阿禾', cost: { mushroom: 2 } },
    crew: { name: '雾菇焖饭', type: '船员餐', guest: '船员', cost: { mushroom: 2 } },
    broth: { name: '云笋羹', type: '家乡菜', guest: '阿禾', cost: { shoot: 1 } },
    chowder: { name: '盐贝煲', type: '家乡菜', guest: '小满', cost: { shell: 2 } },
    jelly: { name:'暖橙冻', type:'园丁的约定', guest:'阿晴', cost:{orange:1} },
    duet: { name: '笋贝双鲜', type: '合菜', guest: '小满', cost: { shoot: 1, shell: 1 } }
  };
  const empty = () => ({ mushroom: 0, shoot: 0, shell: 0, orange:0 });
  const freshTrip = () => ({
    bag: empty(), outer: false, inner: false, crossed: false,
    shift:null,mirror:null, harvested:false, gathered: false, won: false, hits: 0, step: null
  });
  function start() {
    return {
      scene: 'port', planet: null, trips: 0, losses: 0, withdrawals: 0,
      sun:false, seed:false, seedAt:0, escort:false, firstShop:null, pier:false, window:false,
      tickets:0, earned:0, spent:0, nights:0, served:{}, logs:[], source:'mushroom', ending:null,
      route: null, fog: false, tide: false, pantry: empty(), receipt: null,
      ...freshTrip()
    };
  }

  const names = (store, fallback = '空') =>
    Object.keys(goods).filter(k => store[k]).map(k => goods[k] + ' ×' + store[k]).join(' · ') || fallback;
  const produce = s => s.planet === 'fog' ? 'mushroom' : s.planet==='sun'?'orange':'shell';
  const threat = (s, offset = 0) => s.planet === 'tide' && (s.hits + offset) % 2 ? 'right' : 'left';
  const pass = s => s.route === 'crew' && !s.fog && !s.pantry.shoot;
  const visiting = s => s.planet === 'fog' && s.fog;
  const tideChart = s => s.planet === 'tide' && s.route === 'soup';
  const stars = s => Number(s.fog) + Number(s.tide) + Number(s.sun);
  function orders(s) {
    if (s.tide) return s.firstShop && !s.sun ? ['jelly'] : [];
    if (!s.route) return ['soup', 'crew'];
    if (!s.fog) return ['broth'];
    return [s.route === 'soup' || s.escort ? 'chowder' : 'duet'];
  }
  function canCook(s, id) {
    return s.scene === 'port' && orders(s).includes(id) &&
      Object.entries(dishes[id].cost).every(([k, n]) => s.pantry[k] >= n);
  }
  // The two first dishes cost the same. The grove always supplies both servings.
  function shortage(s, item, onboard = false) {
    const order=orders(s)[0];
    const wanted=order ? dishes[order].cost[item] || 0 : 0;
    return Math.max(0,wanted-s.pantry[item]-(onboard?s.bag[item]:0));
  }
  function canGather(s, site) {
    if (s.scene!=='field' || s.planet==='sun' || visiting(s) || s[site]) return false;
    if (site!=='outer' && site!=='inner') return false;
    if (site==='inner' && ((!s.won && !s.crossed) || (s.escort && !s.outer))) return false;
    // During the crew expedition optional low-road mushrooms are carried at
    // risk, then handed to the crew. Keep that encounter available for retries.
    return pass(s) || shortage(s,produce(s),true)>0;
  }
  const ready = s => orders(s).some(id => canCook(s, id));
  const canSail = (s, target) => s.scene === 'port' && !ready(s) &&
    ((target === 'fog' && !s.fog) || (target === 'tide' && s.fog && !s.tide) || (target==='sun' && !!s.firstShop));
  function castOff(s, planet) {
    return { ...s, ...freshTrip(), won:s.escort && planet==='tide', scene: 'field', planet, receipt: null, trips: s.trips + 1 };
  }
  function dock(s, reason) {
    const pantry = { ...s.pantry };
    const stored = { ...s.bag };
    const shared = pass(s) ? stored.mushroom : 0;
    stored.mushroom -= shared;
    if (reason !== 'loss') {
      for (const k of Object.keys(goods)) pantry[k] += stored[k];
    }
    const planted=s.planet==='sun' && s.harvested && s.mirror==='nursery';
    const receipt = { reason, planet: s.planet, cargo: s.bag, stored, shared, planted };
    return {
      ...s, ...freshTrip(), scene: 'port', planet: null, pantry, receipt,seed:s.seed||planted,seedAt:planted?s.nights:s.seedAt,
      withdrawals: s.withdrawals + Number(reason === 'withdraw')
    };
  }
  // Commands that do not apply to the current phase are idempotent no-ops.
  // This also makes a second tap during a scene change harmless.
  function step(s, action, arg) {
    if (action === 'reset') return start();
    if (s.scene === 'port') {
      if (action === 'sail' && canSail(s, arg)) return castOff(s, arg);
      if (action !== 'cook' || !canCook(s, arg)) return s;
      const pantry = { ...s.pantry };
      for (const [k, n] of Object.entries(dishes[arg].cost)) pantry[k] -= n;
      const joinsFog=arg==='soup'||arg==='broth', joinsTide=arg==='duet'||arg==='chowder';
      if(joinsFog) pantry.mushroom++;
      if(joinsTide) pantry.shell++;
      return {
        ...s, pantry, route: s.route || arg,
        fog:s.fog||joinsFog, tide:s.tide||joinsTide, sun:s.sun||arg==='jelly',
        scene:'port', receipt: { reason: 'dish', dish: arg }
      };
    }
    if (s.scene === 'field') {
      const item = produce(s);
      switch (action) {
        case 'bank': return dock(s, 'bank');
        case 'outer': case 'inner':
          if (!canGather(s,action)) return s;
          return { ...s, [action]: true, bag: { ...s.bag, [item]: s.bag[item] + 1 } };
        case 'challenge':
          if (!s.outer || s.won || visiting(s) || s.planet==='sun') return s;
          return { ...s, scene: 'battle', hits: 0, step: null };
        case 'gate':
          if (s.planet !== 'fog' || !pass(s) || s.crossed) return s;
          return { ...s, crossed: true };
        case 'grove':
          if (s.planet !== 'fog' || !s.crossed || s.gathered) return s;
          return { ...s, gathered: true, bag: { ...s.bag, shoot: 2 } };
      }
    }
    if (s.scene === 'battle') {
      if (action === 'withdraw') return dock(s, 'withdraw');
      if (action !== 'dodge' || !['left', 'right'].includes(arg)) return s;
      if (arg === threat(s)) {
        return { ...s, scene: 'lost', step: arg, losses: s.losses + 1,
          receipt: { reason: 'loss', planet: s.planet, cargo: s.bag }, bag: empty() };
      }
      const hits = s.hits + 1;
      const won = hits === 2;
      return { ...s, hits, step: arg, won, scene: won ? 'field' : 'battle' };
    }
    if (s.scene === 'lost') {
      if (action === 'retry') return castOff(s, s.planet);
      if (action === 'goHome') {
        return { ...dock(s, 'loss'), receipt: s.receipt };
      }
    }
    return s;
  }

  const api = { goods, planets, dishes, start, names, produce, threat, pass, stars,
    visiting, tideChart, shortage, canGather,
    orders, canCook, ready, canSail, step };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KitchenRules = api;
})(globalThis);
