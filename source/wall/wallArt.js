/* Small-print souvenirs and illustrated keepsakes. */
(()=>{
 const ink='#313957';
 const drawings={
  fog:'<path fill="#fff2bb" d="M11 10 53 18 96 8 141 17V84L96 76 53 86 11 80Z"/><path fill="#f2d293" d="M53 18 96 8V76L53 86Z"/><path stroke="#9579b4" stroke-width="3" fill="none" stroke-dasharray="6 4" d="M22 61Q40 14 74 43T126 31"/><circle cx="30" cy="43" r="13" fill="#a98ace"/><ellipse cx="30" cy="43" rx="22" ry="4" transform="rotate(-22 30 43)" stroke="#faf2db" fill="none" stroke-width="3"/><path fill="#cf594b" d="M122 22h5v37h-5zm5 0 18 8-18 8Z"/><circle cx="77" cy="44" r="4" fill="#be5c4a"/>',
  tide:'<path fill="#c4efe0" d="M6 15H146V39a9 9 0 0 0 0 18V79H6V57a9 9 0 0 0 0-18Z"/><path d="M112 16V78" stroke="#477179" stroke-width="2" stroke-dasharray="3 4"/><g fill="#3b7275"><path d="M21 44H66L58 55H30ZM29 40V29H49L57 40ZM32 24H44V28H32Z"/><text x="72" y="47" font-family="Georgia" font-size="19" font-weight="bold">07</text><path d="M20 62H94V65H20Z"/></g><path d="M123 28H132V68H123Z" fill="#58ae9d"/>',
  sun:'<circle cx="76" cy="51" r="42" fill="#ffd64d" opacity=".25"/><path d="M56 36Q74 -18 94 36" stroke="#74513b" stroke-width="5" fill="none"/><rect x="45" y="23" width="62" height="57" rx="25" fill="#ed803b"/><rect x="57" y="26" width="38" height="51" rx="18" fill="#ffbf44"/><path fill="#fffa9e" d="m77 31 5 16 13 5-13 5-5 15-5-15-15-5 15-5Z"/><path fill="#8b553d" d="M59 19H93V27H59ZM59 77H93V83H59Z"/><path fill="#4e9e67" d="M88 21Q101 -2 120 11Q113 28 88 21"/>',
  picture:'<rect x="16" y="3" width="120" height="88" fill="#fff8eb"/><rect x="23" y="10" width="106" height="65" fill="#37456b"/><circle cx="105" cy="27" r="10" fill="#fba983"/><path fill="#936146" d="M23 56H129V75H23Z"/><ellipse cx="73" cy="58" rx="33" ry="10" fill="#a7dfd8"/><path fill="#ffe4c4" d="M70 34H80L84 57Q75 65 64 57Z"/><path fill="#c592df" d="M48 44Q68 2 98 41Q85 49 48 44"/><circle cx="74" cy="30" r="4" fill="#fff3dc"/>'
 };
 window.souvenir=k=>'<svg aria-hidden="true" viewBox="0 0 152 96" class="souvenir">'+drawings[k]+'</svg>';
 window.die=(n,color)=>'<span class="cube '+color+'" aria-label="'+n+' 点">'+Array.from({length:9},(_,j)=>'<i class="'+(['','4','08','048','0268','02468','023568'][n].includes(j)?'dot':'')+'"></i>').join('')+'</span>';
 const point=DinerWorld.prototype.anchorPoint;
 DinerWorld.prototype.anchorPoint=function(id){
   if(id==='wall')return this.screen(this.k.p(-3.05,1.24,2.04));
   if(id==='counter')return this.screen(this.k.p(-.2,2.51,-.74));
   return point.call(this,id);
 };
})();
