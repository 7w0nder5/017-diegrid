import { writeFileSync, mkdirSync } from 'node:fs'
import { preset, cases, writeProject } from '../src/project.mjs'
import { currentCsv, measurementCsv } from '../src/data.mjs'
import { measurementDemo } from '../src/identify.mjs'
import { pulseRun } from '../src/pulse.mjs'
const folder=new URL('../examples/',import.meta.url)
mkdirSync(folder,{recursive:true})
const save=(file,text)=>writeFileSync(new URL(file,folder),text)
for(const {id} of cases) save(id+'.json',writeProject(preset(id)))
const capture=preset('capture')
save('currents.csv',currentCsv(pulseRun(capture.draw,capture.focus.strategy,{record:true}).samples))
const demo=measurementDemo(preset('extract').draw)
// Keep numeric examples byte stable across math libraries.
save('impedance.csv',measurementCsv(demo.map(d=>({...d,re:+d.re.toFixed(8),im:+d.im.toFixed(8)}))))
console.log('Exported',cases.length,'projects and two traces')
