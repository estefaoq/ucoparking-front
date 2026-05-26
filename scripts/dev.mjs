import { spawn } from 'node:child_process'
import http from 'node:http'
import net from 'node:net'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const PORT = Number(process.env.PORT || 5173)
const HOST = 'localhost'
const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')

function canConnect(port, host = HOST) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host }, () => {
      socket.end()
      resolve(true)
    })
    socket.setTimeout(2000)
    socket.on('timeout', () => {
      socket.destroy()
      resolve(false)
    })
    socket.on('error', () => resolve(false))
  })
}

function isFrontendResponding(port, host = HOST) {
  return new Promise((resolve) => {
    const req = http.get(`http://${host}:${port}/`, { timeout: 3000 }, (res) => {
      res.resume()
      resolve(res.statusCode >= 200 && res.statusCode < 500)
    })
    req.on('error', () => resolve(false))
    req.on('timeout', () => {
      req.destroy()
      resolve(false)
    })
  })
}

if (await canConnect(PORT)) {
  if (await isFrontendResponding(PORT)) {
    console.log('')
    console.log(`Frontend YA esta corriendo en http://${HOST}:${PORT}`)
    console.log('No hace falta volver a iniciarlo.')
    console.log('Para reiniciar: npm run stop   y luego   npm run dev')
    console.log('')
    process.exit(0)
  }

  console.error('')
  console.error(`Puerto ${PORT} ocupado por otro proceso (no es el frontend).`)
  console.error('Liberalo con: npm run stop')
  console.error('')
  process.exit(1)
}

const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js')

const vite = spawn(process.execPath, [viteBin], {
  stdio: 'inherit',
  env: process.env,
  cwd: rootDir
})

vite.on('exit', (code) => process.exit(code ?? 0))
