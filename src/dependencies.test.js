import fs from 'fs'
import path from 'path'
import { dependencies } from '../package.json'

const sources = dir =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name)
    if (entry.isDirectory()) return sources(file)
    return /(?<!\.test)\.jsx?$/.test(entry.name) ? [file] : []
  })

test('every package imported in src is declared in package.json', () => {
  const imported = sources(__dirname)
    .flatMap(file => [...fs.readFileSync(file, 'utf8').matchAll(/(?:from|import)\s*\(?['"]([^.'"][^'"]*)['"]/g)])
    .map(([, name]) => name.split('/').slice(0, name.startsWith('@') ? 2 : 1).join('/'))

  expect(imported).toContain('react')
  expect([...new Set(imported)].filter(name => !dependencies[name])).toEqual([])
})
