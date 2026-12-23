import {registerHooks} from 'node:module'
registerHooks({resolve(s,c,next){
if(s.startsWith('@/'))s=new URL('./src/'+s.slice(2),import.meta.url).href
if((s.startsWith('.')||s.startsWith('file:'))&&!/\.\w+$/.test(s))s+='.ts'
return next(s,c)
}})
