(function (root) {
  'use strict';
  const R = KitchenRules, M = KitchenMap;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const palette = { sunwalk:'#b98786',prism:'#dda477',orchard:'#eab178',nursery:'#97c6a4',cafe:'#efc698', dock:'#92a6b5', walk:'#8192a2', fogwalk:'#898ca7',
    outer:'#c2c9d6', inner:'#c2c9d6', guard:'#acb2bc', gate:'#a3a7bc', grove:'#b5c2cb' };
  const smooth = n => n*n*(3-2*n);
  const lerp = (a,b,n) => a+(b-a)*n;
  const sides = { left: [-.23, 2.28], right: [2.28, -.23] };

  class World {
    constructor(canvas, markers, events) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.k = new GreyKit(this.ctx);
      this.markers = markers;
      this.events = events;
      this.pointer = null;
      this.particles = [];
      this.halt = false;
      this.last = 0;
      this.time = 0;
      this.sites = [];
      this.back = document.createElement('canvas');
      this.watch = new ResizeObserver(() => this.measure());
      this.watch.observe(canvas);
      canvas.addEventListener('click', e => this.click(e));
      canvas.addEventListener('pointermove', e => this.hover(e));
      canvas.addEventListener('pointerleave', () => { this.pointer = null; });
      this.tick = this.tick.bind(this);
      requestAnimationFrame(this.tick);
    }
    get combat() { return this.s.scene === 'battle' || this.s.scene === 'lost'; }
    get walking() { return !!this.travel; }
    get swinging() { return !!this.swing; }
    get busy() { return this.walking || this.swinging; }
    get position() { return [this.actor.x,this.actor.y]; }
    measure() {
      if (!this.s) return;
      const w = this.width = this.canvas.clientWidth, h = this.height = this.canvas.clientHeight;
      const dpr = this.ratio = Math.min(2.25,devicePixelRatio || 1);
      this.canvas.width = this.back.width = Math.round(w*dpr);
      this.canvas.height = this.back.height = Math.round(h*dpr);
      this.zoom = Math.min((w-2)/1040,(h-(w<650?39:68))/552);
      this.dx = (w-1040*this.zoom)/2;
      this.dy = (h-574*this.zoom)/2 + (w<650 ? 8 : 12);
      this.rebuild();
      this.paint();
    }
    screen(pair) { return [pair[0]*this.zoom+this.dx,pair[1]*this.zoom+this.dy]; }
    toWorld(e) {
      const rect = this.canvas.getBoundingClientRect();
      return [(e.clientX-rect.left-this.dx)/this.zoom,(e.clientY-rect.top-this.dy)/this.zoom];
    }
    configure(s, spawn) {
      this.s = s;
      this.map = M.build(s);
      this.sites=[];
      this.pointer = null;
      this.travel = this.swing = null;
      const here = this.actor && M.tileAt(this.map,this.position);
      if (spawn || !here || here.block) {
        const tgt = spawn === 'return' ? this.map.points.dock.front : this.map.start;
        this.actor = { ...M.tileAt(this.map,tgt) };
        this.facing = false;
        this.particles = [];
      } else this.actor = { ...here };
      if (!this.width) this.measure();
      else this.rebuild();
    }
    rebuild() {
      const k = this.k;
      if (this.combat) k.camera(83,245);
      else if (this.s.scene==='complete') k.camera(40,373,561);
      else if (this.map.home) k.camera(46,336,563);
      else k.camera(35.4,315);
      const c = this.back.getContext('2d');
      c.setTransform(this.ratio,0,0,this.ratio,0,0);
      c.clearRect(0,0,this.width,this.height);
      this.sky(c);
      this.setup(c);
      const bk = new GreyKit(c);
      bk.camera(k.u,k.mid);
      if (this.combat) this.arena(bk);
      else this.ground(bk);
      this.positionMarkers();
    }
    setup(c) {
      const z = this.ratio*this.zoom;
      c.setTransform(z,0,0,z,this.dx*this.ratio,this.dy*this.ratio);
      c.lineJoin='round';
      c.lineCap='round';
    }
    sky(c) {
      const w=this.width,h=this.height;
      let seed=87013;
      const rnd=() => ((seed=(seed*16807)%2147483647)/2147483647);
      for (let i=0,n=Math.max(78,w*h/3400);i<n;i++) {
        const x = rnd()*w, y = rnd()*h, r = rnd();
        c.fillStyle='rgba(208,230,253,'+(.12+r*.53)+')';
        if (i%19===0) {
          c.fillRect(x-2.4,y,5,.95); c.fillRect(x,y-2.5,.96,5.5);
        } else c.fillRect(x,y,Math.max(.8,r*1.85),Math.max(.8,r*1.85));
      }
      c.lineWidth=1;
      for (let i=0;i<3;i++) {
        c.beginPath();
        c.ellipse(w*.53,h*.48,w*(.53+i*.045),w*(.214+i*.024),-.26,0,Math.PI*2);
        c.strokeStyle=i===1?'#91aabc20':'#8ba0b614';
        c.stroke();
      }
      c.save(); this.setup(c);
      const k=new GreyKit(c); k.camera(36,306);
      for (let i=0;i<16;i++) {
        const x=(rnd()-.5)*24,y=(rnd()-.5)*18;
        c.globalAlpha=.13+rnd()*.2;
        k.box(x,y,-3.7,.21+rnd()*.65,.23+rnd()*.52,.24+rnd()*.54,'#627b8f');
      }
      c.globalAlpha=.82;
      if (!this.combat) {
        if(this.map.home){
          k.planet(900,96,62,'#f5ad96','#754e76');
          k.planet(107,398,29,'#81cfc6','#346289',false);
        } else if(this.s.planet==='sun')k.planet(235,148,82,'#ffdb8e','#de7857');
        else if(this.s.planet==='tide') k.planet(383,153,97,'#8ee2ee','#3967a1');
        else k.planet(144,117,65,'#dbc7f6','#7964b2');
      }
      c.restore();
    }
    ground(k) {
      const s=this.s, map=this.map;
      const tiles=this.floor=Array.from(map.tiles.values()).sort((a,b)=>a.x+a.y-b.x-b.y);
      const tint=s.planet==='tide' ? '#64c7df' : s.planet==='fog' ? '#c0acf9' : '#eab775';
      // Under-frame and visible vertical faces keep the playable top plane readable.
      for (const t of tiles) {
        const {x,y,z,zone}=t;
        if (Math.abs(x*23+y*3)%7===0 && !zone.endsWith('walk')) {
          k.box(x,y,z-1.03,.71,.67,.58,'#4b6278');
          k.box(x,y,z-.98,.73,.69,.08,tint);
        }
      }
      for (const t of tiles) {
        const {x,y,z,zone,block}=t;
        const road=zone.endsWith('walk');
        const d=road ? .29 : .57;
        let col=palette[zone];
        if (s.planet==='tide' && ['outer','inner'].includes(zone)) col='#b3d4dc';
        if (block==='gate' && zone!=='gate') col='#778299';
        if (map.home && zone==='cafe' && (x+y)%2===0) col='#e3b68b';
        k.box(x,y,z-d,1.003,1.003,d,col,'#21354745');
        if(map.home&&zone==='cafe'){
          k.line(k.p(x-.48,y,z+.02),k.p(x+.48,y,z+.02),'#90674550',1.25);
        }
        if (road) {
          const neighbors=M.tileAt(map,[x-1,y])&&M.tileAt(map,[x+1,y]);
          const line=zone==='fogwalk' ? (s.crossed?'#9af6e1':'#c3b6ea') : '#f4d39a';
          for (const sign of [-.4,.4]) k.rect(x+(neighbors?0:sign),y+(neighbors?sign:0),z+.008,neighbors ? .95 : .075,neighbors ? .075 : .95,line);
          k.rect(x,y,z+.01,.15,.15,'#c3d4de');
        } else {
          if (!M.tileAt(map,[x+1,y])) {
            k.line(k.p(x+.46,y-.44,z),k.p(x+.46,y+.44,z),'#f2f6fa98',2.1);
            if (Math.abs(x+y)%3===1) k.line(k.p(x+.502,y-.22,z-.27),k.p(x+.502,y+.22,z-.27),tint,3);
          }
          if (!M.tileAt(map,[x,y+1])) {
            k.line(k.p(x-.44,y+.46,z),k.p(x+.44,y+.46,z),'#f2f6fa98',2.1);
            if (Math.abs(x+y)%3===1) k.line(k.p(x-.22,y+.502,z-.27),k.p(x+.22,y+.502,z-.27),tint,3);
          }
        }
      }
      if (map.home) {
        k.rect(-2,2.97,.007,2.42,.81,'#7a8e9c');
        k.rect(-1.04,2.97,.009,.12,.77,'#ffcb78');
        k.arch(s);
        for (const x of [1,3]) k.rect(x,x===1?-3:0,.012,2.85,2.12,x===1?'#ba99c5':'#78b8ae');
      } else if(s.planet==='sun'){
        k.orchard(s);
      } else {
        for (const id of ['outer','inner','grove','guard']) {
          const pt=map.points[id];
          if (!pt) continue;
          const {x,y}=pt,z=M.tileAt(map,[x,y]).z;
          k.rect(x,y,z+.008,1.78,1.78,id==='guard'?'#937e7e':'#879cae',id==='guard'?'#fad1a3':'#d6e4ea',1.85);
          if (id!=='guard') {
            k.box(x+.92,y-.99,z,.53,.5,.48,'#8394a9');
            k.box(x+.45,y-1.12,z,.32,.38,.26,'#96a6b9');
          }
        }
        if (s.planet==='tide') {
          // Low, separated tide lines are scenery, never part of the walk mask.
          for (let i=0;i<6;i++) {
            const a=-5.3+i*1.05,b=-3.1+i*.23;
            k.rect(a,b,-.87,.69,3.6-Math.cos(i)*.72,'#5bb1c31f','#75bfd13a',1.4);
            k.rect(a,b-.24,-.86,.16,.94,'#a0dfee52');
          }
          for (let i=0;i<4;i++) k.box(-4.3+i*.82,-3.48,-1,.58,.48,.9+Math.cos(i)*.54,'#476a7f');
        }
      }
    }
    arena(k) {
      for (const [x,y,w,top] of [[-1.05,-1.05,1.94,'#a6b5c6'],[1,1,1.4,'#c9d1d4']]) {
        k.box(x,y,-.4,w,w,.4,top);
        k.rect(x,y,.01,w-.19,w-.19,null,'#8294a9',2.2);
      }
      for (const side of ['left','right']) {
        const [x,y]=sides[side], danger=R.threat(this.s)===side;
        const col=danger?'#ffaea2':'#adbecd';
        k.box(x,y,-.43,1.73,1.73,.43,danger?'#9b5f63':'#6c8198');
        k.rect(x,y,.01,1.54,1.54,danger?'#cc7266':'#96aab9',col,3);
        if (danger) {
          for(let r=-.65;r<=.66;r+=.235) {
            k.line(k.p(x+r,y-.685,.03),k.p(x+r,y+.685,.03),'#8e443e',7);
          }
        } else {
          k.rect(x,y,.03,.72,.72,null,'#617a8e',5);
        }
      }
      const p1=k.p(-1.05,-1.05,.32);
      const p2=k.p(...sides[R.threat(this.s)],.12);
      k.ctx.setLineDash([7,9]); k.line(p1,p2,'#ff9989bd',3.5); k.ctx.setLineDash([]);
    }
    setLabels(sites) { this.sites=sites; this.positionMarkers(); }
    positionMarkers() {
      if (!this.width) return;
      const points={};
      for (const site of this.sites) {
        const node=this.markers.querySelector('[data-spot="'+site.id+'"]');
        if (!node) continue;
        const [a,b]=this.anchorPoint(site.id);
        const margin=Math.max(8,node.offsetWidth/2+4);
        const x=Math.max(margin,Math.min(this.width-margin,a));
        points[site.id]={node,x:x,width:node.offsetWidth};
        const below=site.id.endsWith('Seat')&&site.id!=='fogSeat'||site.id in sides;
        // Leave a separate line for the battle guide. A one-pixel inset
        // absorbs fractional CSS viewport heights rounded by clientHeight.
        const reserve=site.id in sides || site.id==='sunSeat'?24:1;
        const small=this.zoom<.29;
        const top=small && ['dock','inner','fogSeat','grove'].includes(site.id)?30:
          small && (site.id==='outer'||site.id==='guard')?73:6;
        node.style.top=below ? Math.min(this.height-node.offsetHeight-reserve,b)+'px' :
          Math.max(node.offsetHeight+top,b)+'px';
      }
      // Separate nearby targets without shrinking their button areas. Retain
      // the projected positions wherever they already have enough clearance.
      const rows=this.combat?[['left','right']]:this.map.home?[['dock','wall','stove','fogSeat'],['sunSeat','tideSeat']]:this.s.planet==='sun'?(this.height<222?[['dock','nursery','mirror','fruit']]:[['dock','mirror','fruit']]):
        [['dock','gate','grove','inner'],['outer','guard']];
      for(const row of rows) {
        const items=row.map(id=>points[id]).filter(Boolean);
        let edge=2;
        for(const point of items) {
          point.x=Math.max(point.x,edge+point.width/2);
          edge=point.x+point.width/2+2;
        }
        edge=this.width-2;
        for(const point of items.reverse()) {
          point.x=Math.min(point.x,edge-point.width/2);
          edge=point.x-point.width/2-2;
        }
      }
      for(const p of Object.values(points))p.node.style.left=p.x+'px';
    }
    anchorPoint(id) {
      if (this.combat && sides[id]) return this.screen(this.k.p(...sides[id],-.99));
      const obj=this.map.points[id];
      if (!obj) return [-300,-300];
      const {x,y}=obj;
      const z=M.tileAt(this.map,[x,y]).z;
      const lifts={dock:1.41,stove:1.89,fogSeat:1.95,tideSeat:-1.14,guard:1.72,gate:1.94,mirror:2.2,fruit:2.35,nursery:2.35,sunSeat:-1.12,outer:1.46,inner:1.46,grove:1.78};
      let dx=id.endsWith('Seat') ? .53 : id==='stove' ? -.49 : 0;
      if (this.width<490 && id==='fogSeat') dx=1.15;
      return this.screen(this.k.p(x+dx,y,z+(lifts[id]||1.4)));
    }
    drawMap() {
      const {s,map,k,time:t}=this;
      if (this.pointer && !this.busy && s.scene!=='complete') {
        const {x,y,z,block}=this.pointer;
        k.rect(x,y,z+.012,.93,.93,block?'#ff6d653a':'#fff1ba52',block?'#fe9581':'#ffe3a3',1.9);
      }
      if (this.travel) {
        for (const p of this.travel.route) {
          const tile=M.tileAt(map,p);
          k.oval(tile.x,tile.y,tile.z+.03,.105,'#fff3c7','#7a6956',1);
        }
      }
      if(s.scene==='complete') {
        k.ship(-5,3,0,t);
        k.stove(-2,-1,0,t,false);
        k.reunion(s,t);
        k.constellation(s,t);
        return;
      }
      const things=[];
      for (const [id,p] of Object.entries(map.points)) {
        const {x,y}=p, z=M.tileAt(map,[x,y]).z;
        const draw = () => {
          switch (id) {
            case 'dock': k.ship(x,y,z,t); break;
            case 'stove': k.stove(x,y,z,t,R.ready(s)); break;
            case 'fogSeat': k.guestTable(x,y,z,t,s,0); break;
            case 'sunSeat': k.guestTable(x,y,z,t,s,2); break;
            case 'nursery': case 'fruit':
              if(!s.harvested||id!==s.mirror)k.orangeTree(x,y,z,t,s.mirror===id);
              break;
            case 'mirror': k.mirror(x,y,z,t,s);break;
            case 'tideSeat': k.guestTable(x,y,z,t,s,1); break;
            case 'outer': case 'inner':
              if (!this.finished(id)) s.planet==='fog'?k.mushroom(x,y,z,t):k.shell(x,y,z,t);
              else k.rect(x,y,z+.015,.38,.38,'#aabbc4');
              break;
            case 'gate': k.gate(x,y,z,t,R.pass(s)); break;
            case 'grove': if (!s.gathered) k.shoots(x,y,z,t); break;
            case 'guard': k.pod(x,y,z,t,s.outer,s.won||R.visiting(s)); break;
          }
        };
        things.push({depth:x+y,draw});
      }
      if(map.home&&s.meal&&!s.firstShop&&s.meal.orders[2]){
        things.push({depth:2,draw:()=>k.takeout(-.25,2.38,t,s.meal.orders[2])});
      }
      if(map.home&&s.fog&&!s.meal){
        const guests=['#ff9c80','#70c6ce','#a59cdf','#ffc871'];
        things.push({depth:1.5,draw:()=>k.person(-2.72,3.62,.05,t,{guest:guests[s.nights%4],ring:false})});
      }
      const a=this.actor;
      things.push({depth:a.x+a.y+.05,draw:()=>k.person(a.x,a.y,a.z,t,{walk:this.travel?t*23:0,flip:this.facing})});
      things.sort((a,b)=>a.depth-b.depth);
      things.forEach(o=>o.draw());

      if(!map.home&&s.planet!=='sun'&&s.won&&!s.spice&&s.points>0){
        for(let j=-1;j<=1;j++)k.box(5+j*.17,1,.27,.11,.12,.52+j*.07,'#73d891');
        k.spark(5,1,.93,'#fff4b1',5);
      }
      if (s.planet==='fog') {
        const open=R.pass(s);
        for (let i=0;i<11;i++) {
          const f=(i*.192+t*.039)%1;
          const x=-5.8+f*6.7,y=-4.5+Math.cos(i*4)*.81;
          k.oval(x,y,1.18+Math.cos(i+t)*.16,.8+(i%4)*.34,open?'#beccf11e':'#e2e4fb58',null,1,.27);
        }
      }
    }
    drawCombat() {
      const k=this.k, s=this.s,t=this.time;
      const side=R.threat(s), a=sides[side], lost=s.scene==='lost';
      const progress=this.swing?this.swing.elapsed/this.swing.duration:0;
      const moving=this.swing?this.swing.side:lost?s.step:s.step||null;
      const b=sides[moving]||[1,1];
      const base=sides[s.step]||[1,1], f=this.swing?smooth(Math.min(1,progress*1.7)):lost||s.step?1:0;
      const x=lerp(base[0],b[0],f), y=lerp(base[1],b[1],f);
      k.pod(-1.05,-1.05,0,t,true);
      if (this.swing && progress>.35 || lost) {
        k.oval(...a,.15,1.24,'#f852382a','#ff9185',4);
        k.line(k.p(-1.05,-1.05,.76),k.p(...a,.52),'#fa816b',6);
        if (!lost && moving!==side && progress>.63) {
          k.line(k.p(x,y,.8),k.p(-1.05,-1.05,.87),'#9bffe4',6.4);
          k.spark(-1,-1,.94,'#fff5ba',22);
        }
      } else {
        k.oval(...a,.16,.86+.08*Math.sin(t*4),null,'#fdaca1',3.3);
      }
      k.person(x,y,.05+.37*Math.sin(Math.PI*f),t,{exhausted:lost,ring:!lost});
      for (let i=0;i<2;i++) {
        const color=s.hits>i?'#8ff4cf':'#4d6479';
        k.rect(-1.12+i*.45,-.12,.03,.29,.29,color);
      }
    }
    burst(id, color='#ffe3a1') {
      if (reduced.matches) return;
      const p=this.map.points[id];
      if (!p) return;
      const tile=M.tileAt(this.map,[p.x,p.y]);
      const [x,y]=this.k.p(p.x,p.y,tile.z+.86);
      for (let i=0;i<19;i++) {
        const a=Math.random()*6.28,r=25+Math.random()*65;
        this.particles.push({x,y,dx:r*Math.cos(a),dy:Math.sin(a)*r-50,life:.85+Math.random()*.2,color});
      }
    }
    paint() {
      const c=this.ctx;
      c.setTransform(1,0,0,1,0,0);
      c.clearRect(0,0,this.canvas.width,this.canvas.height);
      c.drawImage(this.back,0,0);
      this.setup(c);
      if (this.combat) this.drawCombat(); else this.drawMap();
      for (const p of this.particles) {
        const n=1-p.life;
        c.globalAlpha=Math.max(0,p.life);
        c.fillStyle=p.color;
        c.fillRect(p.x+p.dx*n,p.y+p.dy*n+n*n*61,5,5);
      }
      c.globalAlpha=1;
    }
    cancelWalk() {
      const move=this.travel;
      if (!move) return;
      // Both endpoints are walkable. Never feed a fractional position into
      // tile pathfinding and never dispatch the previous arrival callback.
      const next=M.tileAt(this.map,move.route[0]);
      const travelled=Math.abs(this.actor.x-move.from.x)+Math.abs(this.actor.y-move.from.y);
      this.actor={...(travelled>=.5?next:move.from)};
      this.travel=null;
      this.facing=false;
      this.events.moving(false);
    }
    go(to,callback) {
      if (this.swinging || this.combat || this.halt) return;
      this.cancelWalk();
      const route=M.path(this.map,this.position,to);
      if (!route) { this.events.blocked(M.tileAt(this.map,to)?.block || 'wall'); return; }
      if (!route.length) { callback?.(); return; }
      if (reduced.matches) {
        this.actor={...M.tileAt(this.map,to)};
        callback?.();
        this.paint();
        return;
      }
      this.travel={route,callback,from:{...this.actor},elapsed:0,duration:Math.min(.116,1.45/route.length)};
      this.events.moving(true);
    }
    dodge(side,callback) {
      if (this.busy) return;
      this.swing={side,callback,elapsed:0,duration:reduced.matches ? .055 : .415};
      this.events.moving(true);
    }
    advance(dt) {
      const anim=this.travel || this.swing;
      if (!anim) return;
      anim.elapsed+=dt;
      if (this.travel) {
        const from=anim.from, to=M.tileAt(this.map,anim.route[0]);
        const t=Math.min(1,anim.elapsed/anim.duration);
        this.facing=(to.x-from.x+to.y-from.y)<0;
        for (const axis of ['x','y','z']) this.actor[axis]=lerp(from[axis],to[axis],t);
        if (t<1) return;
        this.actor={...to};
        anim.from={...to}; anim.route.shift();
        anim.elapsed-=anim.duration;
        if (anim.route.length) return;
        this.facing=false;
      } else if (anim.elapsed<anim.duration) return;
      this.travel=this.swing=null;
      this.events.moving(false);
      anim.callback?.();
    }
    tick(now) {
      requestAnimationFrame(this.tick);
      if (!this.s || document.hidden || this.halt) {this.last=now;return;}
      // Idle scenes don't need a 60 Hz redraw.
      if (!this.busy && now-this.last<(reduced.matches?105:34)) return;
      const dt=Math.max(0,Math.min(.067,(now-this.last)*.001));
      this.last=now;
      if (!reduced.matches) this.time+=dt;
      this.advance(dt);
      this.particles=this.particles.filter(p=>(p.life-=dt)>0);
      this.paint();
    }
    hitTile(p) {
      if (!this.floor) return;
      for (let i=this.floor.length-1;i>=0;i--) {
        const tile=this.floor[i], [a,b]=this.k.p(tile.x,tile.y,tile.z);
        if ((Math.abs(p[0]-a)+Math.abs(p[1]-b)/.51)/this.k.u<1.01) return tile;
      }
    }
    hover(e) {
      if (!this.combat && e.pointerType!=='touch') this.pointer=this.hitTile(this.toWorld(e));
    }
    finished(id) {
      if (id==='outer'||id==='inner') return this.s[id] || R.visiting(this.s) ||
        (!R.pass(this.s) && R.shortage(this.s,R.produce(this.s),true)===0);
      if (id==='guard') return this.s.won||R.visiting(this.s);
      if (id==='gate') return this.s.crossed;
      return id==='grove' && this.s.gathered;
    }
    click(e) {
      if(this.s.scene==='complete')return;
      if (this.swinging || this.halt) return;
      this.cancelWalk();
      const pos=this.toWorld(e);
      if (this.combat) {
        if (this.s.scene!=='battle') return;
        for (const [side,coords] of Object.entries(sides)) {
          const [x,y]=this.k.p(...coords,0);
          if (Math.abs(pos[0]-x)+Math.abs(pos[1]-y)/.51<151) return this.events.interact(side);
        }
        return;
      }
      const objs=Object.entries(this.map.points).sort((a,b)=>b[1].x+b[1].y-a[1].x-a[1].y);
      for (const [id,pt] of objs) {
        if (this.finished(id)) continue;
        const z=M.tileAt(this.map,[pt.x,pt.y]).z, [sx,sy]=this.k.p(pt.x,pt.y,z);
        const dx=(pos[0]-sx)/this.k.u, dy=(pos[1]-sy)/this.k.u;
        if (Math.abs(dx)<(id==='dock'?1.35:.89) && dy>=-1.56 && dy<=.29) return this.events.interact(id);
      }
      const tile=this.hitTile(pos);
      if (!tile) return;
      if (tile.block) this.events.blocked(tile.block);
      else this.go([tile.x,tile.y]);
    }
    nudge(dx,dy) {
      this.cancelWalk();
      const [x,y]=this.position;
      const point=[x+dx,y+dy], tile=M.tileAt(this.map,point);
      if (!tile) return;
      if (tile.block) this.events.blocked(tile.block);
      else this.go(point);
    }
    nearest() {
      this.cancelWalk();
      const [x,y]=this.position;
      const list=Object.entries(this.map.points)
        .filter(([id])=>!this.finished(id))
        .map(([id,p])=>[id,Math.hypot(p.x-x,p.y-y)]).sort((a,b)=>a[1]-b[1]);
      if (list.length && list[0][1]<=2.26) this.events.interact(list[0][0]);
      else this.events.blocked('nearby');
    }
  }
  root.DinerWorld=World;
})(globalThis);
