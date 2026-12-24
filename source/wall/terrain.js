/* A tile is a square in world space. Heights are in tile units.
   The same walk mask is used for ground clicks, keys and automatic walking. */
(function (root) {
  'use strict';
  const R=typeof module!=='undefined' && module.exports ? require('./rules.js') : root.KitchenRules;
  const key = (x, y) => x + ',' + y;
  const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const tileAt = (map, p) => map.tiles.get(key(p[0], p[1]));
  function build(s) {
    const home = s.scene === 'port' || s.scene === 'complete';
    const tiles = new Map(), points = {};
    function put(x, y, z, zone, block = '') {
      tiles.set(key(x, y), { x, y, z, zone, block });
    }
    function pad(x, y, r, h, zone) {
      for (let i = x - r; i <= x + r; i++) {
        for (let j = y - r; j <= y + r; j++) put(i, j, h, zone);
      }
    }
    function poi(id, x, y, dx, dy) {
      points[id] = { x, y, front: [x + dx, y + dy] };
    }
    function block(x, y, why) {
      const tile = tiles.get(key(x, y));
      if (tile) tile.block = why;
    }
    if (home) {
      for (let x = -3; x <= 4; x++) {
        for (let y = -4; y <= 3; y++) {
          if ((x === -3 && y === -4) || (x === 4 && y === 3)) continue;
          put(x, y, 0, 'cafe');
        }
      }
      pad(-5, 3, 1, 0, 'dock');
      poi('dock', -5, 3, 1, 0);
      poi('stove', -2, -1, 1, 0);
      poi('fogSeat', 1, -3, 0, 1);
      poi('tideSeat', 3, 0, 0, 1);
      if (s.firstShop) {
        poi('sunSeat', 0, 2, 0, -1);
        block(0,2,'sunSeat'); block(1,2,'sunSeat');
      }
      for (const y of [-3, -2, -1, 0, 1]) block(-3, y, 'stove');
      for (const y of [-2, -1, 0]) block(-2, y, 'stove');
      for (const [x, y] of [[1, -3], [2, -3], [3, 0], [4, 0], [3, -4]]) {
        block(x, y, y < -1 ? 'fogSeat' : 'tideSeat');
      }
      for (const x of [-6, -5]) block(x, 3, 'dock');
      return { home, tiles, points, start: [0, 1] };
    }

    if(s.planet==='sun') {
      // One movable mirror at the fork. The unlit bed stays reachable for inspection.
      pad(-5,5,1,0,'dock');
      for(let x=-3; x<=0;x++) put(x,5,0,'walk');
      for(let y=4;y>=1;y--) put(0,y,(5-y)*.09,'walk');
      pad(0,0,1,.36,'prism');
      for(let i=2;i<=4;i++){
        put(-i,0,.36,'sunwalk'); put(i,0,.36,'sunwalk');
        put(-5,-i+1,.36+i*.09,'sunwalk');put(5,-i+1,.36+i*.09,'sunwalk');
      }
      put(-5,0,.36,'sunwalk');put(5,0,.36,'sunwalk');
      pad(-5,-5,1,.81,'nursery'); pad(5,-5,1,.81,'orchard');
      poi('dock',-6,5,2,0); poi('mirror',0,0,0,1);
      poi('fruit',5,-5,0,1); poi('nursery',-5,-5,0,1);
      for(const [id,{x,y}] of Object.entries(points)) block(x,y,id);
      // Walk around the plinth.
      return {home,tiles,points,start:[-4,5]};
    }
    // Lower road. The fence covers all three tiles across the guard platform.
    pad(-5, 5, 1, 0, 'dock');
    for (let x = -3; x <= 5; x++) put(x, 5, 0, 'walk');
    pad(1, 5, 1, 0, 'outer');
    put(4, 5, 0.06, 'walk');
    put(5, 5, 0.12, 'walk');
    put(5, 4, 0.18, 'walk');
    pad(5, 2, 1, 0.24, 'guard');
    for (let y = 0; y >= -3; y--) put(5, y, 0.36 - y * 0.12, 'walk');
    pad(5, -5, 1, 0.84, 'inner');
    poi('dock', -6, 5, 2, 0);
    poi('outer', 1, 5, -1, 0);
    poi('guard', 5, 2, 0, 1);
    poi('inner', 5, -5, 0, 1);
    block(-6, 5, 'dock');
    if (!R.visiting(s)) {
      if (!s.outer) block(1, 5, 'outer');
      if (!s.inner) block(5, -5, 'inner');
      if (!s.won) for (let x = 4; x <= 6; x++) block(x, 2, 'guard');
    }

    if (s.planet === 'fog') {
      // Upper road. Neither end (including the inner side) opens before crossing.
      for (let y = 3; y >= -5; y--) put(-5, y, (4 - y) * 0.09, 'fogwalk');
      for (let x = -4; x <= 3; x++) put(x, -5, 0.84, 'fogwalk');
      pad(-5, 0, 1, 0.36, 'gate');
      pad(-2, -5, 1, 0.84, 'grove');
      poi('gate', -5, 0, 0, 1);
      poi('grove', -2, -5, -1, 0);
      if (!s.crossed) {
        for (const t of tiles.values()) {
          if ((t.zone === 'fogwalk' || t.zone === 'gate' || t.zone === 'grove') && t.y <= 0) {
            t.block = 'gate';
          }
        }
      }
      if (!s.gathered && s.crossed) block(-2, -5, 'grove');
    }
    return { home, tiles, points, start: [-4, 5] };
  }
  function path(map, from, to) {
    const start = tileAt(map, from), end = tileAt(map, to);
    if (!start || !end || end.block) return null;
    const queue = [start], previous = new Map([[start, null]]);
    for (let i = 0; i < queue.length; i++) {
      const curr = queue[i];
      if (curr === end) {
        const result = [];
        for (let p = end; p !== start; p = previous.get(p)) result.push([p.x, p.y]);
        return result.reverse();
      }
      for (const [dx, dy] of directions) {
        const next = map.tiles.get(key(curr.x + dx, curr.y + dy));
        if (!next || next.block || previous.has(next)) continue;
        previous.set(next, curr);
        queue.push(next);
      }
    }
    return null;
  }
  const api = { key, tileAt, build, path };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KitchenMap = api;
})(globalThis);
