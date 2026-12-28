#!/usr/bin/env node
/**
 * Cierra automáticamente issues de triage de `baja-prioridad` con más de 30 días
 * sin confirmación secundaria ni etiquetas de aprobación, manteniendo limpia la cola.
 *
 * Uso:
 *   node scripts/limpiar-triage.mjs [--days=30] [--dry-run]
 */

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const daysArg = args.find((a) => a.startsWith('--days='))
const maxDays = daysArg ? Number(daysArg.split('=')[1]) : 30

const repo = process.env.GITHUB_REPOSITORY || 'galortega/brechas.ec'
const token = process.env.GITHUB_TOKEN

async function ghFetch(path, options = {}) {
  const headers = {
    Accept: 'application/vnd.github+json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  }
  const res = await fetch(`https://api.github.com${path}`, {
    ...options,
    headers,
    signal: AbortSignal.timeout(12_000),
  })
  if (!res.ok) throw new Error(`GitHub API ${path} -> HTTP ${res.status}: ${await res.text()}`)
  return res.json()
}

async function main() {
  const issues = await ghFetch(`/repos/${repo}/issues?state=open&labels=triage,baja-prioridad&per_page=100`)
  const cutoffMs = Date.now() - maxDays * 86_400_000

  let cerrados = 0
  for (const issue of issues) {
    if (issue.pull_request) continue
    const labels = new Set((issue.labels || []).map((l) => l.name))
    if (labels.has('alta-prioridad') || labels.has('aprobar-confirmado') || labels.has('aprobar-reivindicado')) {
      continue
    }
    const updatedMs = Date.parse(issue.updated_at || issue.created_at || 0)
    if (!updatedMs || updatedMs > cutoffMs) continue

    if (dryRun || !token) {
      console.log(`[DRY-RUN] Cerrar issue inactivo #${issue.number}: ${issue.title}`)
      cerrados++
      continue
    }

    await ghFetch(`/repos/${repo}/issues/${issue.number}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        body: `Cerrado automáticamente tras ${maxDays} días sin confirmación secundaria ni etiqueta de aprobación (cola de \`baja-prioridad\`). Si aparece un comunicado oficial, resolución de la SPDP o cobertura de prensa ecuatoriana, este issue puede reabrirse en cualquier momento.`,
      }),
    })
    await ghFetch(`/repos/${repo}/issues/${issue.number}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state: 'closed', state_reason: 'not_planned' }),
    })
    console.log(`Issue cerrado por antigüedad: #${issue.number}`)
    cerrados++
  }

  console.log(`Limpieza completada: ${issues.length} revisados, ${cerrados} cerrados (umbral ${maxDays}d).`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
