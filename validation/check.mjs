import { verifyRun } from './endurance-check.mjs'
const [dir='validation/seven-hours',kind='release']=process.argv.slice(2)
console.log(verifyRun(dir,kind))
