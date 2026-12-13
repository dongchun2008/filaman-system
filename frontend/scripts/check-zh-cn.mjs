// Run from any directory, optionally passing the previous upstream release tag.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))
const catalogPath = 'frontend/src/i18n/en.json'
const read = name => JSON.parse(readFileSync(new URL('../src/i18n/' + name + '.json', import.meta.url), 'utf8'))

function leaves(catalog, prefix = '', result = new Map()) {
  for (const [key, value] of Object.entries(catalog)) {
    const path = prefix ? prefix + '.' + key : key
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) leaves(value, path, result)
    else result.set(path, value)
  }
  return result
}

const placeholders = text => (text.match(/\{[a-zA-Z0-9_]+\}/g) ?? []).sort().join(' ')
const source = leaves(read('en'))
const translation = leaves(read('zh-CN'))
const issues = []
for (const [key, english] of source) {
  const chinese = translation.get(key)
  if (!translation.has(key)) issues.push('缺少词条 ' + key)
  else if (typeof chinese !== 'string' || !chinese.trim()) issues.push('译文为空或格式不符 ' + key)
  else if (typeof english !== 'string' || placeholders(english) !== placeholders(chinese)) issues.push('变量不匹配 ' + key)
}
for (const key of translation.keys()) {
  if (!source.has(key)) issues.push('多余词条 ' + key)
}

const [previousRelease] = process.argv.slice(2)
if (previousRelease) {
  // Resolve a commit before reading its English catalog. Never execute revision text as shell input.
  const commit = execFileSync('git', ['rev-parse', '--verify', '--end-of-options', previousRelease + '^{commit}'], { cwd: root, encoding: 'utf8' }).trim()
  const previous = leaves(JSON.parse(execFileSync('git', ['show', commit + ':' + catalogPath], { cwd: root, encoding: 'utf8' })))
  for (const [key, current] of source) {
    if (!previous.has(key)) console.log('英文新增', key, JSON.stringify(current))
    else if (previous.get(key) !== current) {
      console.log('英文已修改', key, JSON.stringify(previous.get(key)), '→', JSON.stringify(current))
    }
  }
  for (const key of previous.keys()) {
    if (!source.has(key)) console.log('英文已删除', key)
  }
}

for (const issue of issues) console.error(issue)
console.log('英文词条', source.size, '· 中文词条', translation.size, '· 待修正', issues.length)
process.exitCode = issues.length ? 1 : 0
