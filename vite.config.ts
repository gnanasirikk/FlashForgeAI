import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { existsSync, readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'

// Serves /api/generate during `npm run dev` using the same code Vercel runs,
// so the AI works locally without `vercel dev`.
function localApi(): Plugin {
  return {
    name: 'flashforge-local-api',
    configureServer(server: ViteDevServer) {
      server.middlewares.use('/api/generate', async (req: IncomingMessage, res: ServerResponse) => {
        try {
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(chunk as Buffer)
          const headers = new Headers()
          for (const [k, v] of Object.entries(req.headers)) {
            if (typeof v === 'string') headers.set(k, v)
          }
          const request = new Request('http://localhost/api/generate', {
            method: req.method,
            headers,
            body: req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks),
          })
          const mod = await server.ssrLoadModule('/server/generate.ts')
          const response: Response = await mod.handleGenerate(request)
          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch (e) {
          console.error(e)
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Local API crashed — check the terminal.' }))
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  // Make server-only keys from .env (GEMINI_API_KEY etc.) visible to the local API.
  // The project's .env wins over keys exported in your shell (e.g. an old key in ~/.zshrc).
  const fileEnv = loadEnv(mode, process.cwd(), '')
  for (const name of ['.env', '.env.local', `.env.${mode}`, `.env.${mode}.local`]) {
    const path = `${process.cwd()}/${name}`
    if (!existsSync(path)) continue
    for (const [k, v] of Object.entries(parseEnv(readFileSync(path, 'utf8')))) {
      if (v !== undefined && v !== '') process.env[k] = v
    }
  }
  for (const [k, v] of Object.entries(fileEnv)) if (process.env[k] === undefined) process.env[k] = v

  return {
    plugins: [react(), tailwindcss(), localApi()],
  }
})
