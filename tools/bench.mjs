import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {mkdir,writeFile} from 'node:fs/promises'
const server=await createServer({server:{host:'127.0.0.1',port:5191}})
await server.listen()
const browser=await chromium.launch({channel:'chrome'})
try{
  const p=await browser.newPage({viewport:{width:1400,height:1000}})
  p.on('pageerror',e=>console.error(e))
  p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
  await p.goto(server.resolvedUrls.local[0]+'lab.html')
  await p.waitForFunction(()=>window.lab!==undefined,null,{timeout:8000})
  await mkdir('artifacts/bench',{recursive:true})
  for(const i of process.argv.length>2?process.argv.slice(2).map(Number):[0,1,2,3,4]){
    await p.evaluate(i=>window.lab.choose(i),i)
    const file='artifacts/bench/'+i
    for(const mode of [0,2,1]){
      const data=await p.evaluate(m=>{window.lab.setMode(m);return document.querySelector('canvas').toDataURL().split(',')[1]},mode)
      await writeFile(file+'-'+mode+'.png',Buffer.from(data,'base64'))
    }
    const data=await p.evaluate(()=>window.lab.export())
    await writeFile(file+'.glb',Buffer.from(data,'base64'))
    const before=await p.locator('canvas').screenshot()
    await p.click('#rotate')
    const after=await p.locator('canvas').screenshot()
    if(before.equals(after))throw Error('No lighting change')
    await p.mouse.move(700,480)
    await p.mouse.down()
    await p.mouse.move(850,540,{steps:4})
    await p.mouse.up()
    await p.mouse.wheel(0,-380)
    await p.locator('canvas').screenshot({path:file+'-detail.png'})
    await p.click('#reset')
    if(!before.equals(await p.locator('canvas').screenshot()))throw Error('Reset differs')
    await p.click('#modes button:nth-child(4)')
    await p.waitForFunction(()=>document.querySelector('img').naturalWidth===1280,null,{timeout:3000}).catch(()=>console.log('Cycles pending'))
    await p.evaluate(()=>window.lab.setMode(1))
    console.log('export',file)
  }
}finally{await browser.close();await server.close()}
