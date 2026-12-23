import { tmpdir } from 'node:os'
import { readFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { plan } from './strategy.mjs'

export async function play(page,out) {
  mkdirSync(out,{recursive:true})
  const hud=page.locator('[data-testid="gameplay-hud"][data-garden]')
  const canvas=page.locator('canvas.game-canvas')
  const victory=page.getByText('THE ENTANGLED GARDEN — COMPLETE',{exact:true})
  const fail=page.getByText(/^(CORE MELTDOWN — )?GAME OVER$/)
  await hud.waitFor({timeout:10000})
  const marks=new Set([0,10,20,30,40,45,48,49,50])
  let last=-1, changed=360, s
  const deadline=Date.now()+480000
  async function read(){
    if(Date.now()>deadline)throw Error('Wall clock watchdog')
    if(await fail.isVisible()) throw Error('Game over')
    s=JSON.parse(await hud.getAttribute('data-garden',{timeout:2000}))
    if(!s || s.kilns.length!==4 || s.targetCount!==50)throw Error('Invalid garden HUD')
    if(s.collectedTotal!==last){
      last=s.collectedTotal; changed=s.seconds
      console.log(JSON.stringify({time:360-s.seconds,cores:last,A:s.chuteACount,B:s.chuteBCount,matches:s.matches}))
      if(marks.delete(last)) await page.screenshot({path:resolve(out,'cores-'+last+'.png')})
    }
    if(changed-s.seconds>60)throw Error('No deliveries in 60 active seconds')
    if(last===50)throw done
    return s
  }
  const done=Symbol('complete')
  async function until(test,reason){
    const end=Date.now()+5000
    while(Date.now()<end){
      if(test(await read()))return
      await page.waitForTimeout(45)
    }
    throw Error(reason)
  }
  async function dock(n){
    await page.bringToFront()
    for(let attempt=0;attempt<3;attempt++){
      const box=await canvas.boundingBox()
      await page.mouse.click(box.x+n.x*box.width/1280,box.y+n.y*box.height/720)
      const g0=await read()
      let best=Infinity, lastMoveSec=g0.seconds
      const startSec=g0.seconds, wallStart=Date.now()
      while(startSec-g0.seconds<8 && Date.now()-wallStart<60000){
        const g=await read()
        const dist=Math.hypot(g.x-n.x,g.y-n.y)
        if(dist<=20){
          await page.keyboard.press('Enter')
          await until(h=>h.dock===n.id,'Dock '+n.id)
          return
        }
        if(dist<best-1){best=dist;lastMoveSec=g.seconds}
        else if(lastMoveSec-g.seconds>1.5)break
        if(startSec-g.seconds>=8)break
        await page.waitForTimeout(45)
      }
    }
    throw Error('Arrival '+n.id)
  }
  try {
    while(true){
      const t=plan(await read())
      if(!t){await page.waitForTimeout(90);continue}
      await dock(t.a)
      await page.keyboard.press('KeyE')
      await until(g=>g.source===t.a.id,'Source '+t.a.id)
      await dock(t.b)
      const count=s.matches
      await page.keyboard.press('KeyE')
      await until(g=>g.source===null,'Pair did not resolve')
      if(s.matches===count+1 && s.last===t.a.id+' → '+t.b.id)continue
      // A yellow target may leave the eligible window during travel.
      if(t.a.id.endsWith('3')&&s.matches===count)continue
      throw Error('Unexpected match result')
    }
  }catch(e){
    if(e!==done){ console.error('Last snapshot',s);throw e }
  }
  if(s.chuteACount+s.chuteBCount!==50 || Math.abs(s.chuteACount-s.chuteBCount)>5 || s.seconds<=0)
    throw Error('Invalid final totals')
  await victory.waitFor({timeout:5000})
  await page.screenshot({path:resolve(out,'victory.png')})
  console.log('VICTORY',360-s.seconds,s.chuteACount,s.chuteBCount)
}

async function main(){
  const {chromium}=await import('playwright')
  const state=JSON.parse(readFileSync(process.argv[2]||'l1_unlocked_state.json','utf8').replace(/^\uFEFF/,''))
  const origins=state.origins.filter(o=>/^http:\/\/localhost:\d+$/.test(o.origin))
  const url=process.argv[3] || (origins.length===1 && origins[0].origin)
  if(!url || !origins.some(o=>o.origin===url)) throw Error('Pass the exact localhost origin matching the saved state')
  const browser=await chromium.launch({headless:false})
  const out=resolve(tmpdir(),'garden-run-'+Date.now())
  console.log(out); mkdirSync(out)
  const page=await browser.newPage({storageState:state,viewport:{width:1280,height:720}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  try{
    await page.goto(url)
    await page.getByRole('button',{name:'PLAY GAME'}).click()
    await page.getByRole('button',{name:'View Details'}).nth(1).click()
    await page.getByRole('button',{name:'START LEVEL'}).click()
    await play(page,out)
    if(errors.length)throw Error(errors.join('\n'))
  }catch(e){
    await page.screenshot({path:resolve(out,'failure.png')}).catch(()=>{})
    throw e
  }finally{await browser.close()}
}
if(import.meta.main) await main()
