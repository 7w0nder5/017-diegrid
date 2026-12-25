import { openSync, fstatSync, readSync, closeSync } from 'node:fs'
import { compareGuardCapture } from '../src/guard-measurement.mjs'

function main(args) {
  if(args.length!==1) throw new RangeError('Usage: node tools/guard-capture.mjs <capture.json>')
  const fd=openSync(args[0],'r')
  let value
  try {
    const {size}=fstatSync(fd)
    if(size>16*1024*1024) throw new RangeError('capture exceeds 16 MiB')
    const data=Buffer.alloc(size)
    let offset=0
    while(offset<size) {
      const n=readSync(fd,data,offset,size-offset,null)
      if(!n) throw new RangeError('capture truncated')
      offset+=n
    }
    if(fstatSync(fd).size!==size) throw new RangeError('capture size changed')
    value=JSON.parse(data.toString('utf8'))
  } finally { closeSync(fd) }
  const report=compareGuardCapture(value)
  process.stdout.write(JSON.stringify(report,null,2)+'\n')
  if(!report.allExact) process.exitCode=1
}

try { main(process.argv.slice(2)) }
catch(error) {
  process.stderr.write('guard-capture: '+error.message+'\n')
  process.exitCode=2
}
