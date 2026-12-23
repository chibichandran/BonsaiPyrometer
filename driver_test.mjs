// No browser. Virtual page adapter for the actual verification logic and TS scene.
import {play} from './verify_garden.mjs'
import {EntangledGardenScene} from './src/scenes/EntangledGardenScene.ts'
import assert from 'node:assert/strict'
for(const jitter of [0,2,6]){
 let s,p,input,win=0,frame=0,seed=5
 const scene=new EntangledGardenScene(()=>true,()=>({}),{
 getInputSnapshot:()=>input,onGarden:g=>s=g,onProductionHudChange:v=>p=v,
 onGameOver:reason=>{throw Error(reason)},onLevel2Victory:()=>win++})
 scene.enter()
 function tick(n=1,click,key){
  for(let j=0;j<n&&!win;j++){
   input={enabled:true,context:'gameplay',pressedKeys:new Set(!j&&key?[key]:[]),heldKeys:new Set(),pointerInsideCanvas:true,pointerPosition:click,leftButtonPressed:!j&&!!click}
   scene.update(1/60);frame++
  }
 }
 function wait(){seed=seed*16807%2147483647;tick(1+seed% (1+jitter))}
 tick(10)
 const page={
 locator:()=>({waitFor:async()=>{},boundingBox:async()=>({x:0,y:0,width:1280,height:720}),getAttribute:async()=>{wait();return JSON.stringify({...s,...p})}}),
 mouse:{click:async(x,y)=>tick(1,{x,y})},keyboard:{press:async k=>tick(1,null,k)},
 getByText:()=>({isVisible:async()=>false,waitFor:async()=>assert.equal(win,1)}),
 waitForTimeout:async ms=>tick(Math.ceil(ms*.06)),screenshot:async()=>tick(4)}
 await play(page,'./scratch-test')
 assert.equal(win,1);assert.equal(p.collectedTotal,50);assert(frame<21600)
}
