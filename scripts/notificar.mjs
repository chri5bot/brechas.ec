#!/usr/bin/env node
/**
 * Notificaciones push para vigilancia de brechas.ec (Opción #1 — $0/mes).
 *
 * Canales soportados (opcionales; se activan al configurar los secretos en GitHub Actions):
 * - Telegram Bot API: TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID
 * - Webhook Discord / Slack: WEBHOOK_URL
 *
 * Uso:
 *   node scripts/notificar.mjs --digest
 *   node scripts/notificar.mjs --digest --dry-run
 */

import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const repo = process.env.GITHUB_REPOSITORY || 'galortega/brechas.ec'
const githubToken = process.env.GITHUB_TOKEN

const escapeHtml = (s) =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

export async function enviarMensaje({ html, texto, dryRun = false }) {
  const tgToken = process.env.TELEGRAM_BOT_TOKEN
  const tgChat = process.env.TELEGRAM_CHAT_ID
  const webhookUrl = process.env.WEBHOOK_URL

  if (dryRun) {
    console.log('[DRY-RUN NOTIFICACIÓN]\n' + texto + '\n')
    return { enviados: 0, dryRun: true }
  }

  let enviados = 0

  if (tgToken && tgChat) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: tgChat,
          text: html || escapeHtml(texto),
          parse_mode: 'HTML',
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(10_000),
      })
      if (!res.ok) {
        console.warn(`Telegram error (${res.status}):`, await res.text())
      } else {
        enviados++
      }
    } catch (err) {
      console.warn('Telegram no disponible:', err.message)
    }
  }

  if (webhookUrl) {
    try {
      const esDiscord = /discord(?:app)?\.com\/api\/webhooks/i.test(webhookUrl)
      const payload = esDiscord ? { content: texto.slice(0, 1950) } : { text: texto.slice(0, 3500) }
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10_000),
      })
      if (!res.ok) {
        console.warn(`Webhook error (${res.status}):`, await res.text())
      } else {
        enviados++
      }
    } catch (err) {
      console.warn('Webhook no disponible:', err.message)
    }
  }

  if (!tgToken && !webhookUrl) {
    console.log('Notificaciones push sin configurar (define TELEGRAM_BOT_TOKEN+TELEGRAM_CHAT_ID o WEBHOOK_URL en Secrets).')
  }

  return { enviados, dryRun: false }
}

export async function notificarAlertaAlta({ titulo, url, fuente, entidad, cantidadFuentes = 1, dryRun = false }) {
  const lineaFuentes = cantidadFuentes > 1 ? `${cantidadFuentes} fuentes agrupadas` : fuente || 'Fuente pública'
  const lineaEntidad = entidad ? `Entidad: ${entidad}\n` : ''
  const texto =
    `🚨 [brechas.ec · ALTA PRIORIDAD]\n` +
    `${titulo}\n` +
    `${lineaEntidad}` +
    `Cobertura: ${lineaFuentes}\n` +
    `Revisar: ${url}\n` +
    `Tip: aplica la etiqueta "aprobar-confirmado" o "aprobar-reivindicado" para generar el PR borrador.`

  const html =
    `🚨 <b>[brechas.ec · ALTA PRIORIDAD]</b>\n` +
    `${escapeHtml(titulo)}\n` +
    (entidad ? `<b>Entidad:</b> ${escapeHtml(entidad)}\n` : '') +
    `<b>Cobertura:</b> ${escapeHtml(lineaFuentes)}\n` +
    `🔗 <a href="${escapeHtml(url)}">Abrir issue de triage</a>\n` +
    `<i>Tip: añade la etiqueta <code>aprobar-confirmado</code> o <code>aprobar-reivindicado</code> para abrir el PR borrador.</i>`

  return enviarMensaje({ html, texto, dryRun })
}

export async function ejecutarResumenSemanal({ dryRun = false } = {}) {
  if (!githubToken && !dryRun) {
    console.log('GITHUB_TOKEN no disponible; omitiendo resumen semanal.')
    return
  }

  const headers = { Accept: 'application/vnd.github+json' }
  if (githubToken) headers.Authorization = `Bearer ${githubToken}`

  const res = await fetch(
    `https://api.github.com/repos/${repo}/issues?state=open&labels=triage&per_page=100`,
    { headers, signal: AbortSignal.timeout(12_000) },
  )
  if (!res.ok) throw new Error(`No se pudieron listar issues (${res.status})`)
  const issues = (await res.json()).filter((i) => !i.pull_request)

  if (!issues.length) {
    console.log('Resumen semanal: 0 issues de triage pendientes.')
    return
  }

  const altas = []
  const bajas = []
  for (const issue of issues) {
    const labels = new Set((issue.labels || []).map((l) => l.name))
    if (labels.has('alta-prioridad')) altas.push(issue)
    else bajas.push(issue)
  }

  const fmtTexto = (list, max = 10) =>
    list
      .slice(0, max)
      .map((i) => `• #${i.number} ${i.title} — ${i.html_url}`)
      .join('\n')

  const fmtHtml = (list, max = 10) =>
    list
      .slice(0, max)
      .map((i) => `• <a href="${escapeHtml(i.html_url)}">#${i.number}</a> ${escapeHtml(i.title)}`)
      .join('\n')

  const texto =
    `📋 Resumen semanal brechas.ec (${issues.length} pendientes de triage)\n\n` +
    `🔴 Alta prioridad (${altas.length}):\n${altas.length ? fmtTexto(altas) : '• Ninguna'}\n\n` +
    `🟡 Baja prioridad (${bajas.length}):\n${bajas.length ? fmtTexto(bajas, 8) : '• Ninguna'}` +
    (bajas.length > 8 ? `\n… y ${bajas.length - 8} más en https://github.com/${repo}/issues?q=is%3Aopen+label%3Atriage` : '') +
    `\n\nPara publicar cualquiera: añade la etiqueta "aprobar-confirmado" o "aprobar-reivindicado".`

  const html =
    `📋 <b>Resumen semanal brechas.ec</b> (${issues.length} pendientes)\n\n` +
    `🔴 <b>Alta prioridad (${altas.length}):</b>\n${altas.length ? fmtHtml(altas) : '• Ninguna'}\n\n` +
    `🟡 <b>Baja prioridad (${bajas.length}):</b>\n${bajas.length ? fmtHtml(bajas, 8) : '• Ninguna'}` +
    (bajas.length > 8
      ? `\n… y ${bajas.length - 8} más en <a href="https://github.com/${repo}/issues?q=is%3Aopen+label%3Atriage">GitHub Issues</a>`
      : '') +
    `\n\n<i>Aplica <code>aprobar-confirmado</code> o <code>aprobar-reivindicado</code> para generar el PR borrador.</i>`

  const r = await enviarMensaje({ html, texto, dryRun })
  console.log(`Resumen semanal procesado: ${altas.length} alta, ${bajas.length} baja (enviados=${r.enviados}).`)
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const args = process.argv.slice(2)
  const dryRun = args.includes('--dry-run')
  if (args.includes('--digest')) {
    ejecutarResumenSemanal({ dryRun }).catch((err) => {
      console.error(err)
      process.exit(1)
    })
  } else {
    console.log('Uso: node scripts/notificar.mjs --digest [--dry-run]')
  }
}
