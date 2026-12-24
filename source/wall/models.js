/* Greybox meshes. x/y are ground coordinates, z is elevation. */
(function (root) {
  'use strict';
  const cream = '#eef3f1', white = '#fff9ee', steel = '#88a0b4', navy = '#394e64';
  const amber = '#ffb856', mint = '#64e0c5', lilac = '#b29af3', red = '#f97e70';
  const shades = new Map();
  function shade(hex, amount) {
    const key = hex + amount;
    if (!shades.has(key)) {
      const n = parseInt(hex.slice(1), 16);
      const part = shift => Math.min(255, Math.round(((n >> shift) & 255) * amount));
      shades.set(key, 'rgb(' + part(16) + ',' + part(8) + ',' + part(0) + ')');
    }
    return shades.get(key);
  }
  class Kit {
    constructor(ctx) { this.ctx = ctx; }
    camera(u, mid, center = 520) { this.u = u; this.mid = mid; this.center = center; }
    p(x, y, z = 0) { return [this.center + (x - y) * this.u, this.mid + (x + y) * this.u * 0.51 - z * this.u * 1.14]; }
    poly(points, fill, edge, lw = 1) {
      const c = this.ctx;
      c.beginPath();
      c.moveTo(...points[0]);
      for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
      c.closePath();
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (edge) { c.lineWidth = lw; c.strokeStyle = edge; c.stroke(); }
    }
    line(a, b, color, lw = 1) {
      const c = this.ctx;
      c.strokeStyle = color;
      c.lineWidth = lw;
      c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke();
    }
    rect(x, y, z, dx, dy, fill, edge, lw) {
      const a = dx / 2, b = dy / 2;
      this.poly([this.p(x-a,y-b,z), this.p(x+a,y-b,z), this.p(x+a,y+b,z), this.p(x-a,y+b,z)],fill,edge,lw);
    }
    box(x, y, z, w, d, h, color, edge = '#172c412b') {
      const a = w / 2, b = d / 2;
      const bl = this.p(x-a,y+b,z), br = this.p(x+a,y-b,z), bf = this.p(x+a,y+b,z);
      const pl = this.p(x-a,y+b,z+h), pr = this.p(x+a,y-b,z+h), pf = this.p(x+a,y+b,z+h);
      const pb = this.p(x-a,y-b,z+h);
      this.poly([bl, bf, pf, pl], shade(color,.79), edge);
      this.poly([bf, br, pr, pf], shade(color,.59), edge);
      this.poly([pl,pb,pr,pf], color, edge);
      if (h > .1) {
        this.line(pl, pf, '#ffffff3d', .9);
        this.line(pf, pr, '#ffffff33', .9);
      }
    }
    oval(x, y, z, r, fill, stroke, width = 1, aspect = .49) {
      const c = this.ctx;
      c.beginPath(); c.ellipse(...this.p(x,y,z), r * this.u, r * this.u * aspect, 0, 0, Math.PI * 2);
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
    }
    shadow(x, y, z, r = .84) { this.oval(x,y,z,r,'#1826343a'); }
    spark(x,y,z,col,size=5) {
      const [a,b] = this.p(x,y,z), c = this.ctx;
      c.fillStyle=col;
      this.poly([[a,b-size],[a+size*.25,b-size*.24],[a+size,b],[a+size*.25,b+size*.24],
        [a,b+size],[a-size*.25,b+size*.24],[a-size,b],[a-size*.25,b-size*.24]],col);
    }
    person(x, y, z, t, { walk = 0, guest, flip = false, exhausted = false, ring = true } = {}) {
      const accent = guest || amber, tint = guest ? '#d8e4ef' : white;
      const dir = flip ? -1 : 1, bob = walk ? Math.sin(walk * 2) * .053 : .018 * Math.sin(t * 2.4);
      this.shadow(x,y,z,.72);
      if (ring) {
        this.oval(x,y,z+.01,.9,'#ffedab1a','#ffdf8f',2.6);
        this.oval(x,y,z+.02,.98,null,'#ffefbe80');
      }
      const b = (ox,oy,oz,w,d,h,col) => this.box(x+ox*dir, y+oy*dir, z+oz, w,d,h,col);
      const foot = walk ? .14 * Math.sin(walk) : 0;
      b(-.17,-foot,0,.22,.32,.21,navy);
      b(.17,foot,0,.22,.32,.21,navy);
      z += bob - (exhausted ? .21 : 0);
      b(0,-.25,.27,.38,.26,.43,accent);
      b(0,0,.2,.51,.41,.55,tint);
      b(0,0,.35,.54,.44,.21,accent);
      b(-.34,foot*.68,.31,.16,.23,.33,tint);
      b(.34,-foot*.68,.31,.16,.23,.33,tint);
      b(0,0,.72,.73,.67,.59,tint);
      b(0,0,.84,.76,.71,.33,'#243f54');
      b(0,.005,1.24,.76,.7,.13,accent);
      b(0,.04,1.37,.47,.4,.08,accent);
      if (dir === 1) {
        b(-.14,.36,.98,.15,.02,.091,'#ade9f7');
        b(.105,.36,.98,.085,.02,.091,'#ade9f7');
      } else {
        b(-.39,.085,.98,.02,.17,.08,'#ade9f7');
      }
      if (ring) {
        const [a,h] = this.p(x,y,z+1.68+.05*Math.sin(t*3));
        this.poly([[a-8,h-9],[a+8,h-9],[a,h+1]],'#ffd27f','#563912',1.3);
      }
    }
    ship(x,y,z,t) {
      this.shadow(x,y,z,1.53);
      const a = z+.13+.035*Math.sin(t*2);
      for (const k of [-1,1]) {
        this.box(x-.13,y+.65*k,a,1.35,.29,.28,navy);
        this.box(x-.62,y+.65*k,a+.27,.42,.28,.2,amber);
        this.box(x+.37,y+.65*k,a+.105,.35,.32,.1,mint);
      }
      this.box(x,y,a,1.66,1,.5,cream);
      this.box(x+.93,y,a+.13,.38,.68,.28,white);
      this.box(x-.1,y,a+.5,.94,.8,.36,steel);
      this.box(x+.16,y,a+.58,.6,.86,.27,'#36596d');
      this.box(x-.1,y,a+.86,.82,.73,.09,cream);
      this.box(x-.97,y,a+.12,.32,.7,.46,navy);
      this.box(x-.79,y,a+.5,.26,.33,.55,amber);
      this.box(x-.54,y+.51,a+.09,.29,.036,.35,amber);
      this.box(x+.18,y+.51,a+.23,.46,.036,.08,'#78b3ca');
    }
    pod(x,y,z,t,angry=false, broken=false) {
      const tone = angry ? red : amber;
      this.shadow(x,y,z,.95);
      if (broken) {
        this.box(x,y,z,.72,.7,.17,steel);
        this.box(x,y,z+.16,.57,.48,.04,mint);
        return;
      }
      const a = z+.22+.065*Math.sin(t*3);
      // Paint the far claw before the body. Each band is a separate slab.
      this.box(x-.69,y,a+.06,.28,.52,.15,tone);
      this.box(x-.69,y,a+.21,.28,.52,.42,steel);
      this.box(x,y,a,.69,.69,.20,navy);
      this.box(x,y,a+.20,1.04,1.04,.19,'#657990');
      this.box(x,y,a+.39,1.04,1.04,.32,'#223548');
      this.box(x,y,a+.71,1.07,1.07,.18,'#849bad');
      this.box(x,y,a+.89,.71,.71,.125,'#a8b9c4');
      this.box(x,y,a+1.015,.23,.23,.08,tone);
      for (const dist of [.22,.38]) {
        this.line(this.p(x+dist-.15,y+.526,a+.55),this.p(x+dist,y+.526,a+.55),tone,this.u*.105);
        this.line(this.p(x+.526,y+dist-.15,a+.55),this.p(x+.526,y+dist,a+.55),tone,this.u*.105);
      }
      this.box(x+.69,y,a+.06,.28,.52,.15,tone);
      this.box(x+.69,y,a+.21,.28,.52,.42,steel);
    }
    mushroom(x,y,z,t) {
      this.shadow(x,y,z,.91);
      const cap = (a,b,r) => {
        this.box(a,b,z,r*.49,r*.45,r*.79,white);
        this.box(a,b,z+.62*r,r*.95,r*.99,r*.31,lilac);
        this.box(a,b,z+.9*r,r*.7,r*.69,r*.19,'#c8b1ff');
        this.rect(a-.09*r,b+.08*r,z+1.10*r,.18*r,.18*r,cream);
      };
      cap(x-.17,y-.11,.95);
      cap(x+.4,y+.25,.55);
      this.spark(x+.42,y-.42,z+1.15,'#fff3b5',5+Math.sin(t*3)*2);
    }
    shoots(x,y,z,t) {
      this.shadow(x,y,z,1.01);
      for (const [dx,dy,h] of [[-.27,-.12,1.2],[.31,0,.88],[-.04,.37,.62]]) {
        this.box(x+dx,y+dy,z,.37,.35,h*.5,'#52b6a9');
        this.box(x+dx,y+dy,z+h*.46,.29,.31,h*.41,mint);
        this.box(x+dx,y+dy,z+h*.84,.19,.2,h*.29,'#d4f49d');
      }
      this.spark(x+.36,y-.23,z+1.24,'#ffffff',5+Math.sin(t*3)*2);
    }
    shell(x,y,z,t) {
      this.shadow(x,y,z,1.03);
      const hinge=this.p(x-.20,y-.20,z+.17);
      for(let i=0;i<7;i++) {
        const fan=j=>{
          const a=(j/7-.5)*2.44, dx=Math.sin(a)*.57;
          return this.p(x-.20+dx,y-.20-dx,z+.30+Math.cos(a)*.86);
        };
        this.poly([hinge,fan(i),fan(i+1)],i%2===0?'#9edfff':'#72b8ec','#e6fbff',1.45);
      }
      this.oval(x+.05,y+.05,z+.12,.83,'#579ccc');
      this.oval(x+.05,y+.05,z+.24,.78,'#b8e5ff','#f6fcff',1.5);
      this.oval(x+.05,y+.05,z+.30,.48,'#80b6d1');
      this.oval(x+.05,y+.05,z+.46,.27,white,null,1,1);
      this.spark(x+.38,y-.39,z+1.15,'#ffffff',5+Math.sin(t*3)*2);
    }
    gate(x,y,z,t,open) {
      for (const k of [-1,1]) {
        this.box(x+.93*k,y,z,.39,.51,1.39,steel);
        this.box(x+.93*k,y,z+1.13,.43,.55,.2,open?mint:red);
        this.box(x+.93*k,y,z+1.39,.52,.6,.15,cream);
      }
      if (!open) {
        this.box(x,y,z+.48,1.8,.15,.4,'#f29380');
        for (const k of [-1,0,1]) this.box(x+.54*k,y,z+.49,.24,.17,.4,white);
        this.line(this.p(x-.84,y,z+.19),this.p(x+.84,y,z+.19),'#ff8667',2.7);
      } else {
        this.rect(x,y,z+.01,1.4,.54,'#4fa89e');
        this.rect(x,y,z+.012,1.38,.09,'#caffef');
      }
    }
    stove(x,y,z,t,ready) {
      for (const k of [-1,0,1]) {
        this.box(x,y+k,z,.82,.98,.68,steel);
        this.box(x,y+k,z+.68,.96,1,.13,white);
        this.box(x+.44,y+k,z+.25,.06,.67,.26,navy);
      }
      this.box(x,y,z+.81,.78,.76,.09,ready?amber:navy);
      this.box(x,y,z+.9,.63,.62,.37,'#9cb0c1');
      this.box(x,y,z+1.27,.73,.7,.07,cream);
      this.box(x,y,z+1.34,.22,.22,.09,navy);
      this.box(x,y+1,z+.81,.47,.57,.06,'#e1ba80');
      this.box(x,y-1,z+.81,.42,.49,.37,'#8cacbd');
      for (let i=0;i<3;i++) {
        const age=(t*.48+i/3)%1;
        this.oval(x+.12*Math.sin(3*t+i),y,z+1.43+age*.81,.072+age*.12,
          'rgba(224,244,255,'+(1-age)*.54+')',null,0,1.2);
      }
    }
    table(x,y,z,t,served,guest) {
      this.shadow(x,y,z,1.08);
      this.box(x,y,z,.38,.38,.56,navy);
      this.box(x,y,z+.56,1.17,1.14,.13,cream);
      this.rect(x-.06,y+.05,z+.70,.78,.69,served?'#f7ca84':'#9eb7c5');
      this.box(x+.98,y,z,.58,.67,.37,steel);
      this.box(x+.98,y,z+.37,.66,.71,.11,guest);
      if (served) {
        this.person(x+1.03,y,z+.38,t,{guest,ring:false,flip:true});
        this.oval(x,y,z+.7,.42,navy);
        this.oval(x,y,z+.81,.4,white);
        this.oval(x,y,z+.82,.32,amber);
        this.spark(x-.14,y-.24,z+1.1,'#fff9b7',4+Math.sin(t*3));
      } else {
        this.box(x+.02,y-.05,z+.7,.29,.24,.12,cream);
        this.box(x+.02,y-.05,z+.82,.27,.24,.09,guest);
      }
    }
  }
  root.GreyKit = Kit;
})(globalThis);
