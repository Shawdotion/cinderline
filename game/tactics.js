/* GENERATED from src/tactics.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Shared, perception-driven squad plans and local tactical actions. */
(function(){
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const oldStep=P.step,oldCommand=P.command,oldShoot=P.shoot;
P.setAutoplay=function(on     ){this.autoplay=on;this.planAt=0;this.plans={};for(const u of this.units)if(u.team===0){u.manual=false;u.path=[];u.commitUntil=0;u.order='hold';u.goal=null;}this.log(on?'AUTOPLAY ENABLED':'PLAYER COMMAND',on?'Both sides are planning. You can observe, pause, or take command.':'Friendly squads await your orders.');};
P.command=function(ids     ,kind     ,p     ){oldCommand.call(this,ids,kind,p);for(const u of this.units)if(ids.includes(u.id)){u.manual=true;u.commitUntil=this.time+5;u.tacticalGoal=null;}if(ids.includes('tank'))this.armorManual=true;};
P.groupKey=function(u     ){return u.team===0?u.squad:u.id<15?'RED A':'RED B';};
P.safeCover=function(u     ,threat     ,desired     ,defensive=false){const candidates=[];let belief=null;for(const o of this.solids()){
 if((o.z||0)>0||dist(u,o)>15)continue;
 const spots=[];for(const side of [-1,1])for(const f of [-.7,0,.7]){spots.push({x:o.x+side*(o.w/2+.65),y:o.y+f*o.d/2});spots.push({x:o.x+f*o.w/2,y:o.y+side*(o.d/2+.65)});}
 for(const p of spots){if(this.blocked(p.x,p.y,.28))continue;if(this.units.some((v     )=>v!==u&&v.alive&&v.team===u.team&&((v.tacticalGoal&&dist(v.tacticalGoal,p)<.9)||dist(v,p)<.6)))continue;
 const protectedLow=threat&&!!this.ray({...threat,z:1.5},{...p,z:.7});const firing=threat&&!this.ray({...p,z:1.6},{...threat,z:1.2});
 if(threat&&!protectedLow)continue;
 /* What the thing is worth (Seed 7.1, materials.js; ai-section.js findCover the same): on, the share of the threat's
    round he believes still comes through it, at the weight protection carries here; off, the old flat price on wood. */
 let stuff=0;
 if(!CinderMaterials.model.on)stuff=o.material==='wood'?2:0;
 else if(threat){
  if(!belief)belief={know:CinderMaterials.coverKnow(this,u),E:CinderMaterials.threatEnergy(this,u,threat)};
  stuff=belief.know>0?4*CinderMaterials.believedLeft(this,belief.know,{x:threat.x,y:threat.y,z:1.5},{x:p.x,y:p.y,z:.7},belief.E):0;
 }
 const score=dist(u,p)*.35+(desired?dist(p,desired)*.65:0)+(threat&&!firing&&!defensive?5:0)-(protectedLow?4:0)-(firing?2:0)+stuff;
 candidates.push({...p,id:o.id,score,protectedLow,firing});}}
 candidates.sort((a,b)=>a.score-b.score);for(const p of candidates.slice(0,4)){const route=this.pathTo(u,p);if(route.length||dist(u,p)<1.2)return{...p,route};}return null;
};
P.cover=function(u     ,threat     ){return this.safeCover(u,threat,u,true);};
P.planSquads=function(){this.plans??={};const keys     =[...new Set(this.units.filter((u     )=>u.alive).map((u     )=>this.groupKey(u)))];for(const key of keys){const us=this.units.filter((u     )=>u.alive&&this.groupKey(u)===key);if(!us.length)continue;const team=us[0].team,center={x:us.reduce((a     ,u     )=>a+u.x,0)/us.length,y:us.reduce((a     ,u     )=>a+u.y,0)/us.length};
 // All contacts originate in actual sight or uncertain hearing. Never query unseen enemy positions here.
 const reports=this.units.filter((u     )=>u.alive&&u.team===team&&u.memory&&this.time-u.memory.time<9).map((u     )=>u.memory).sort((a     ,b     )=>b.time-a.time);const contact=reports[0]?{...reports[0]}:null;
 if(contact)for(const u of us)if(!u.memory||u.memory.time<contact.time-1)u.memory={...contact,source:'report'};
 const pressure=us.reduce((a     ,u     )=>a+u.suppression,0)/us.length,morale=us.reduce((a     ,u     )=>a+u.morale,0)/us.length;
 const previous=this.plans[key],weak=pressure>.62||morale<.32;let state,reason;
 if(weak){state='WITHDRAW';reason=pressure>.62?'Heavy suppression: break contact':'Low morale: regroup behind cover';}
 else if(previous&&previous.state==='WITHDRAW'&&this.time-previous.since<10){state='WITHDRAW';reason='Recovering cohesion before re-engagement';}
 else if(team===1){state=contact?'DEFEND':'SECURE';reason=contact?'Hold cover and protect relay approaches':'Occupy the relay perimeter; watch approaches';}
 else if(!contact){state='ADVANCE';reason='No confirmed contact: advance in dispersed bounds';}
 else if(key==='ALPHA'){state='SUPPORT';reason='Fix the observed threat while Bravo changes angle';}
 else{state='FLANK';reason='Move around reported contact under Alpha overwatch';}
 // Commit to a plan long enough to execute; immediate withdrawal may interrupt it.
 if(previous&&state!==previous.state&&state!=='WITHDRAW'&&this.time-previous.since<7){state=previous.state;reason=previous.reason;}
 const goal=state==='WITHDRAW'?{x:team?44:Math.max(5,center.x-7),y:team?29:31}:team?{x:38,y:key==='RED A'?15:23}:{x:40,y:18};
 this.plans[key]={state,reason,center,contact,goal,since:previous?.state===state?previous.since:this.time,pressure};
 if(previous?.state!==state&&(team===0||this.autoplay))this.log(key+' / '+state,reason);
 }
};
P.assignTactical=function(u     ,p     ,intent     ,cover     =null){if(this.time<(u.commitUntil||0)&&u.path.length)return;const route=cover?.route||this.pathTo(u,p);u.order='hold';u.path=route;u.goal={...p};u.tacticalGoal={...p};u.coverId=cover?.id??null;u.commitUntil=this.time+4+u.id%3;u.intent=intent;u.lastRouteAt=this.time;};
P.thinkUnit=function(u     ){this.perceive(u);const managed=u.team===1||(this.autoplay&&!u.manual),plan=this.plans?.[this.groupKey(u)];let threat=u.memory;if(!threat&&plan?.contact&&this.time-plan.contact.time<9)threat=u.memory={...plan.contact,source:'report'};
 // Clear formation traffic before the moving hull reaches it.
 const t=this.tank;if(t.hp>0&&t.path.length&&Math.abs(u.x-t.x)<t.w/2+1.2&&Math.abs(u.y-t.y)<t.d/2+1.2){const p={x:u.x,y:t.y+Math.sign(u.y-t.y||u.id%2-.5)*(t.d/2+1.6)};u.commitUntil=0;this.assignTactical(u,p,'Yielding to moving armor');return;}
 if(u.suppression>.67){u.posture='prone';u.intent='Pinned: staying low / finding protection';if(!u.team)this.objectives.pinned=true;if(threat&&this.time>(u.coverCheckAt||0)){u.coverCheckAt=this.time+4;const c=this.safeCover(u,threat,u,true);if(c&&dist(u,c)>1){u.commitUntil=0;this.assignTactical(u,c,'Crawling to threat-relative cover',c);}}return;}
 if(u.order==='escort'&&t.hp>0){const a=threat?CinderDMath.atan2(threat.y-t.y,threat.x-t.x):t.angle,p={x:t.x-CinderDMath.cos(a)*4+CinderDMath.sin(a)*(u.id%3-1)*1.15,y:t.y-CinderDMath.sin(a)*4-CinderDMath.cos(a)*(u.id%3-1)*1.15};if(dist(u,p)>1.6&&this.time>(u.lastRouteAt||0)+2){u.commitUntil=0;this.assignTactical(u,p,'Screening behind armor, away from contact');}u.posture='crouch';if(t.x>18&&dist(u,t)<7)this.objectives.escort=true;return;}
 if(!managed){if(!u.path.length){u.posture=u.suppression>.3?'crouch':'stand';u.intent=u.order==='suppress'?'Suppressing assigned position':u.seen.length?'Holding firing position':'Watching assigned position';}return;}
 if(!plan){u.intent='Awaiting squad plan';return;}
 u.plan=plan.state;u.reason=plan.reason;u.posture=u.path.length?'stand':u.suppression>.3?'crouch':'stand';
 // Do not replace a valid route every perception update.
 if(this.time<(u.commitUntil||0))return;
 const hurt=u.hp<30,retreat=plan.state==='WITHDRAW'||hurt;
 if(retreat){const goal=hurt?{x:u.team?45:7,y:31}:plan.goal,c=threat?this.safeCover(u,threat,goal,true):null;this.assignTactical(u,c||goal,hurt?'Wounded: falling back to rally point':'Breaking contact and regrouping',c);u.commitUntil=this.time+8;return;}
 if(u.path.length&&u.tacticalGoal&&dist(u,u.tacticalGoal)>1){u.intent=plan.state==='FLANK'?'Flanking under squad overwatch':'Moving between firing positions';return;}
 let desired={...plan.goal},action='Advancing toward relay';const offset=(u.id%5-2)*1.2;
 if(plan.state==='DEFEND'||plan.state==='SECURE'){desired={x:plan.goal.x+offset*.6,y:plan.goal.y+offset};action=threat?'Defending a reported approach':'Securing relay perimeter';}
 if(threat&&plan.state==='SUPPORT'){desired={x:clamp(threat.x-10,5,40),y:threat.y+(u.id%2?3:-3)};action='Overwatch: covering maneuver team';}
 if(threat&&plan.state==='FLANK'){const side=plan.center.y>=threat.y?1:-1;desired=u.x<threat.x-3?{x:Math.min(44,u.x+7),y:clamp(threat.y+side*10+offset*.4,4,36)}:{x:clamp(threat.x+4,4,45),y:clamp(threat.y+side*4+offset*.4,4,36)};action='Flanking reported contact';}
 if(plan.state==='ADVANCE'){const movingHalf=Math.floor(this.time/9)%2,ownHalf=u.id%2;if(movingHalf!==ownHalf&&dist(u,plan.center)<7){u.intent='Bounding overwatch: covering advancing element';u.commitUntil=this.time+2;return;}desired={x:Math.min(40,u.x+7),y:u.y+(18-u.y)*.4+offset*.3};}
 if(threat&&u.seen.length&&(plan.state==='SUPPORT'||plan.state==='DEFEND')){const protection=this.ray({...threat,z:1.5},{x:u.x,y:u.y,z:.7});if(protection&&this.sight(u,threat)){u.intent='Covered firing position: engaging contact';u.commitUntil=this.time+4;u.posture=u.suppression>.4?'crouch':'stand';return;}}
 const c=this.safeCover(u,threat,desired,false);this.assignTactical(u,c||desired,action,c);
 if(!u.path.length){u.intent=threat?'Holding cover and watching contact':'Holding assigned sector';u.commitUntil=this.time+3;}
 if(threat&&u.weapon==='MG'&&this.time-threat.time<5&&!u.seen.length&&this.sight(u,threat)){u.order='suppress';u.goal={x:threat.x,y:threat.y};u.path=[];u.intent='Suppressing recent squad contact';}
};
P.shoot=function(u     ,target     ){if(target&&target.rotor)return oldShoot.call(this,u,target);/* an aircraft's lay (rotors.ts) is checked in the air by the aim (operations.js aimPointFor), not along the ground at a man's chest (Over the river 7.4) */const z=u.posture==='prone'?.5:u.posture==='crouch'?1.1:1.6,hit=this.ray({x:u.x,y:u.y,z},{x:target.x,y:target.y,z:target===this.tank?1.4:1.2});if(hit&&hit.o!==target&&hit.o.material!=='wood'){u.cooldown=.25;u.intent='Muzzle obstructed: holding fire';return;}oldShoot.call(this,u,target);};
P.step=function(dt     ){if(this.result)return;if(!this.planAt||this.time>=this.planAt){this.planAt=this.time+2;this.planSquads();}
 if(this.autoplay&&!this.armorManual&&this.tank.hp>0&&this.time> (this.armorPlanAt||0)){this.armorPlanAt=this.time+6;const us=this.units.filter((u     )=>u.alive&&!u.team),lead=us.length?Math.max(...us.map((u     )=>u.x)):10;let goal={x:Math.min(33,lead+2),y:29};if(this.tank.hp<190)goal={x:12,y:31};this.tank.path=this.pathTo(this.tank,goal,true);}
 oldStep.call(this,dt);
 // Symmetric local separation. Never push a soldier through static cover.
 const us=this.units.filter((u     )=>u.alive);for(let i=0;i<us.length;i++)for(let j=i+1;j<us.length;j++){const a=us[i],b=us[j],d=dist(a,b);if(d>=.65)continue;const dx=(a.x-b.x)/(d||1)||.1,dy=(a.y-b.y)/(d||1)||.1,push=Math.min(.12,(.65-d)*.5),ax=a.x+dx*push,ay=a.y+dy*push,bx=b.x-dx*push,by=b.y-dy*push;if(!this.blocked(ax,ay,.23)){a.x=ax;a.y=ay;}if(!this.blocked(bx,by,.23)){b.x=bx;b.y=by;}}
 for(const u of us){if(this.time>(u.progressAt||0)+2){const stalled=u.path.length&&u.lastPosition&&dist(u,u.lastPosition)<.2;u.progressAt=this.time;u.lastPosition={x:u.x,y:u.y};if(stalled&&u.goal){u.commitUntil=0;u.path=this.pathTo(u,u.goal);u.intent='Route blocked: replanning';}}}
 // A finite operation makes unattended rounds finish even if survivors cannot dislodge one another.
 if(this.autoplay&&this.time>=300&&!this.result){const a=us.filter((u     )=>!u.team).length,b=us.length-a;this.result=a>b?'VICTORY':a<b?'DEFEAT':'DRAW';this.log('TIME LIMIT','Five-minute operation ended; surviving force strength decides.');}
};
})();
