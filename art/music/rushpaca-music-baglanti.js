const rpMusic=(()=>{let core=null,li=-1,ll=-1;
 return (st,mode)=>{
  const bus=aA.bellBus&&aA.bellBus();if(!bus)return;
  if(!core||core.ctx!==bus.ctx){core=rpMusicCore(bus.ctx,bus.dest);li=ll=-1}
  if(core.ctx.state!=='running')return;
  core.theme(st.chapter||1);
  let near=99;for(const e of st.pursuers||[])if(e.live&&!e.daze&&!e.stun){const d=Math.hypot(e.x-st.x,e.z-st.z);if(d<near)near=d}
  const play=mode==='game'&&st.started&&!st.ended;
  const it=play?Math.round(Math.max(0,Math.min(1,(19-near)/11))*20)/20:0;
  if(it!==li){core.intensity(it);li=it}
  const lv=mode==='game'||mode==='enter'?.5:.3;
  if(lv!==ll){core.level(lv);ll=lv}
  core.schedule(core.ctx.currentTime+.35);
 }})();
