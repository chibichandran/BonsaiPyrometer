import {EntangledGardenScene} from './src/scenes/EntangledGardenScene.ts'
import {plan} from './strategy.mjs'
import assert from 'node:assert/strict'
for(const delay of [2,7,13,20]){
 let s,p,won=0,frame=0,input,peak=0,empty=false
 const scene=new EntangledGardenScene(()=>true,()=>({}),{
 getInputSnapshot:()=>input,onGarden:g=>s=g,onProductionHudChange:v=>p=v,
 onGameOver:reason=>{throw Error(reason)},onLevel2Victory:()=>won++})
 scene.enter()
 function step(frames=1,node=null,key=null){
  for(let i=0;i<frames&&!won;i++){
   input={enabled:true,context:'gameplay',pressedKeys:new Set(!i&&key?[key]:[]),heldKeys:new Set(),pointerInsideCanvas:true,pointerPosition:node,leftButtonPressed:!i&&!!node}
   scene.update(1/60);frame++
   assert.equal(p.remainingSupply+p.collectedTotal+p.activeCores,50)
   peak=Math.max(peak,...s.kilns.map(k=>k.temp))
   if(!p.remainingSupply&&p.activeCores)empty=true
  }
 }
 step(10)
 while(!won&&frame<21601){
  let t=plan(s)
  if(!t){step(6);continue}
  for(const n of [t.a,t.b]){
   step(1,n)
   for(let i=0;i<220&&Math.hypot(n.x-s.x,n.y-s.y)>3;i++)step()
   if(won)break
   step(delay)
   step(9+delay,null,'Enter')
   if(won)break
   assert.equal(s.dock,n.id)
   step(9+delay,null,'KeyE')
   if(won)break
   if(n===t.a)assert.equal(s.source,n.id)
  }
 }
 console.log({delay,seconds:frame/60,won,peak,empty,matches:s.matches,total:p.collectedTotal,A:p.chuteACount,B:p.chuteBCount})
 assert.equal(won,1);assert.equal(p.collectedTotal,50);assert(empty)
}
