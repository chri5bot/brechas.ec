#!/usr/bin/env node
/**
 * Genera automáticamente un archivo SQL en migrations/ y (si no existe) un badge PNG
 * en public/logos/ a partir de un GitHub Issue de triage etiquetado con
 * `aprobar-confirmado` o `aprobar-reivindicado`.
 *
 * Uso:
 *   node scripts/generar-migracion-triage.mjs --issue=3 --verificacion=reivindicado [--dry-run]
 */

import { appendFileSync, existsSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { chdir } from 'node:process'
import { leerRegistro } from './registro.mjs'
import { extraerEntidadClave, normalizar } from './fuentes-rss.mjs'

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const issueArg = args.find((a) => a.startsWith('--issue='))
const verifArg = args.find((a) => a.startsWith('--verificacion='))
const issueNumber = issueArg ? Number(issueArg.split('=')[1]) : NaN
const verificacion = verifArg?.split('=')[1] === 'confirmado' ? 'confirmado' : 'reivindicado'

if (!Number.isInteger(issueNumber) || issueNumber <= 0) {
  console.error('Uso: node scripts/generar-migracion-triage.mjs --issue=<N> --verificacion=confirmado|reivindicado [--dry-run]')
  process.exit(1)
}

const repo = process.env.GITHUB_REPOSITORY || 'galortega/brechas.ec'
const token = process.env.GITHUB_TOKEN

const escSql = (s) => String(s || '').replace(/'/g, "''").replace(/\r?\n/g, ' ').trim()

const slugId = (nombre) => {
  const limpio = String(nombre || '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/\b(s\.?a\.?|cia\.?|ltda\.?|limitada|ecuador|com|ec|org|net|gob|www)\b/g, '')
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 24)
  return limpio || `entidad${issueNumber}`
}

const esFechaValida = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) && !Number.isNaN(Date.parse(s))

function sumarDias(fechaIso, dias) {
  const d = new Date(fechaIso + 'T12:00:00Z')
  d.setUTCDate(d.getUTCDate() + dias)
  return d.toISOString().slice(0, 10)
}

function inicialesLogo(nombre) {
  const palabras = String(nombre || '')
    .replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 1 && !/^(de|del|la|el|los|las|y|en|sa|cia|ltda)$/i.test(w))
  if (palabras.length >= 2) return (palabras[0][0] + palabras[1][0]).toUpperCase()
  return (palabras[0] || nombre || 'EC').slice(0, 3).toUpperCase()
}

function colorDesdeId(id) {
  const paleta = ['#0c2d57', '#1e3a5f', '#1b4332', '#3c1642', '#4a1c40', '#2b2d42', '#1d3557', '#3a0ca3']
  let hash = 0
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return paleta[hash % paleta.length]
}

async function generarLogoPng(empresaId, nombre) {
  const destino = `public/logos/${empresaId}.png`
  if (existsSync(destino)) return { creado: false, path: destino }
  const { createCanvas } = await import('@napi-rs/canvas')
  const w = 128
  const h = 128
  const c = createCanvas(w, h)
  const ctx = c.getContext('2d')
  const r = Math.round(w * 0.22)
  ctx.fillStyle = colorDesdeId(empresaId)
  ctx.beginPath()
  ctx.roundRect(0, 0, w, h, r)
  ctx.fill()
  ctx.fillStyle = '#facc15'
  ctx.fillRect(Math.round(w * 0.18), Math.round(h * 0.76), Math.round(w * 0.64), Math.round(h * 0.08))
  ctx.fillStyle = '#ffffff'
  const texto = inicialesLogo(nombre)
  const fontSize = texto.length >= 3 ? Math.round(w * 0.34) : Math.round(w * 0.42)
  ctx.font = `bold ${fontSize}px sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(texto, w / 2, h * 0.46)
  if (!dryRun) {
    writeFileSync(destino, await c.encode('png'))
  }
  return { creado: true, path: destino }
}

function parsearIssue(issue, registro) {
  const body = String(issue.body || '')
  const title = String(issue.title || '')

  // 1. Preferir metadatos estructurados embebidos por vigilancia.mjs >= 1.3
  const metaMatch = body.match(/<!--\s*brechas-triage:(\{[\s\S]*?\})\s*-->/)
  let meta = null
  if (metaMatch) {
    try {
      meta = JSON.parse(metaMatch[1])
    } catch {
      meta = null
    }
  }

  // 2. Fallback para issues antiguos (markdown)
  const campo = (re) => {
    const m = body.match(re)
    return m ? m[1].trim() : ''
  }

  const victimaRaw =
    meta?.victima ||
    campo(/\*\*Entidad mencionada:\*\*\s*(.+)/i) ||
    title.replace(/^\[Triage[^\]]*\]\s*/i, '').replace(/\s*\([^)]*\)\s*$/, '').trim()

  const grupo = meta?.grupo || campo(/\*\*Grupo:\*\*\s*(.+)/i) || ''
  const fechaRaw =
    meta?.fecha ||
    campo(/\*\*Fecha(?: detectada)?:\*\*\s*(\d{4}-\d{2}-\d{2})/i) ||
    (title.match(/(\d{4}-\d{2}-\d{2})/) || [])[1] ||
    String(issue.created_at || new Date().toISOString()).slice(0, 10)
  const fecha = esFechaValida(fechaRaw) ? fechaRaw : new Date().toISOString().slice(0, 10)

  const urlsEnBody = [...body.matchAll(/https:\/\/[^\s)<>"']+/g)]
    .map((m) => m[0].replace(/[.,;]+$/, ''))
    .filter((u) => !/\.onion\b/i.test(u) && !u.includes('github.com/'))

  const fuentesRaw = Array.isArray(meta?.fuentes) && meta.fuentes.length
    ? meta.fuentes.filter((f) => f?.url && !/\.onion\b/i.test(f.url))
    : [...new Set(urlsEnBody)].slice(0, 6).map((url, idx) => ({
        titulo: idx === 0 ? `Fuente pública · ${victimaRaw}` : `Cobertura adicional ${idx}`,
        url,
      }))

  const entidadClave = meta?.entidadClave || extraerEntidadClave(`${victimaRaw} ${title}`, registro)
  return {
    victima: victimaRaw || `Entidad Ecuador #${issueNumber}`,
    titular: meta?.titular || title.replace(/^\[Triage[^\]]*\]\s*/i, '').trim(),
    grupo,
    fecha,
    entidadClave,
    fuentes: fuentesRaw.length
      ? fuentesRaw
      : [{ titulo: 'Fuente pública de referencia (completar en revisión)', url: 'https://www.spdp.gob.ec/prensa/' }],
  }
}

function siguientePrefijoMigracion() {
  const existentes = readdirSync('migrations')
    .map((f) => Number((f.match(/^(\d{4})_/) || [])[1]))
    .filter((n) => Number.isFinite(n))
  const max = existentes.length ? Math.max(...existentes) : 0
  return String(max + 1).padStart(4, '0')
}

async function main() {
  const __dirname = dirname(fileURLToPath(import.meta.url))
  chdir(resolve(__dirname, '..'))

  const headers = { Accept: 'application/vnd.github+json' }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`https://api.github.com/repos/${repo}/issues/${issueNumber}`, {
    headers,
    signal: AbortSignal.timeout(12_000),
  })
  if (!res.ok) throw new Error(`No se pudo leer el issue #${issueNumber} (HTTP ${res.status})`)
  const issue = await res.json()

  const { brechas, empresas } = leerRegistro()
  const registro = {
    entidadesNorm: empresas.map((e) => ({ id: e.id, nombre: e.nombre, clave: normalizar(e.nombre) })),
  }

  const datos = parsearIssue(issue, registro)
  const empresaExistente =
    empresas.find((e) => e.id === datos.entidadClave) ||
    empresas.find((e) => normalizar(e.nombre) === normalizar(datos.victima))

  const empresaId = empresaExistente ? empresaExistente.id : datos.entidadClave || slugId(datos.victima)
  const empresaNombre = empresaExistente ? empresaExistente.nombre : datos.victima
  const hoy = new Date().toISOString().slice(0, 10)
  const revision = hoy >= datos.fecha ? hoy : datos.fecha
  const revisar = verificacion === 'reivindicado' ? sumarDias(revision, 21) : null

  const yaExisteBrecha = brechas.some((b) => b.empresa === empresaId && b.fecha === datos.fecha)
  if (yaExisteBrecha) {
    throw new Error(`Ya existe una brecha registrada para (${empresaId}, ${datos.fecha}) en migrations/.`)
  }

  const riesgo = verificacion === 'confirmado' ? 'Alto' : 'Medio'
  const resumen =
    verificacion === 'confirmado'
      ? datos.titular.slice(0, 110)
      : `Reivindicación de terceros${datos.grupo ? ` (${datos.grupo})` : ''} sin confirmación oficial`

  const tituloBrecha =
    verificacion === 'confirmado'
      ? datos.titular.slice(0, 140)
      : `${empresaNombre}: presunta afectación reivindicada${datos.grupo ? ` por ${datos.grupo}` : ''}`

  const hechos =
    verificacion === 'confirmado'
      ? `El ${datos.fecha} se reportó públicamente un incidente de ciberseguridad o vulneración de datos que involucra a ${empresaNombre} (${datos.titular}). [BORRADOR AUTOMÁTICO DESDE ISSUE #${issueNumber}: revisar y ampliar con comunicado oficial antes de fusionar.]`
      : `El ${datos.fecha} se detectó una publicación pública${datos.grupo ? ` atribuida al grupo ${datos.grupo}` : ''} mencionando a ${empresaNombre}. A la fecha de revisión (${revision}) no consta comunicado oficial de la entidad ni resolución de la SPDP confirmando la extracción de datos personales. [BORRADOR AUTOMÁTICO DESDE ISSUE #${issueNumber}: verificar alcance antes de fusionar.]`

  const datosTexto =
    verificacion === 'confirmado'
      ? 'Pendiente de detallar las categorías exactas de datos personales afectados según comunicado oficial o prensa contrastada antes de fusionar este borrador.'
      : 'Sin confirmar oficialmente. No existe verificación independiente ni detalle oficial sobre qué categorías de datos personales podrían haberse visto comprometidas.'

  const respuesta =
    verificacion === 'confirmado'
      ? 'Pendiente de documentar la respuesta oficial de la entidad y, de existir, las actuaciones de la SPDP o Fiscalía.'
      : 'No consta comunicado público de la entidad ni resolución de la SPDP a la fecha de revisión. Esta ficha se mantiene bajo revisión periódica y abierta a rectificación oficial.'

  const consejo =
    'Mantén precaución ante correos, llamadas o mensajes de WhatsApp que soliciten claves, códigos de verificación o pagos urgentes a nombre de la entidad. Verifica siempre cualquier trámite únicamente en sus canales oficiales.'

  const sqlPartes = [
    `-- Borrador generado automáticamente desde el issue #${issueNumber} (${verificacion}).`,
    `-- Revisa hechos, sector, riesgo y fuentes antes de fusionar el PR.\n`,
  ]

  if (!empresaExistente) {
    sqlPartes.push(
      `INSERT INTO empresas (id, nombre, sector, gran_empresa, publica, participacion_publica, privacidad) VALUES`,
      `  ('${escSql(empresaId)}', '${escSql(empresaNombre)}', 'Servicios', 0, NULL, NULL, NULL);\n`,
    )
  }

  sqlPartes.push(
    `INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (`,
    `  '${escSql(empresaId)}',`,
    `  '${escSql(datos.fecha)}',`,
    `  '${escSql(riesgo)}',`,
    `  '${escSql(verificacion)}',`,
    `  '${escSql(resumen)}',`,
    `  '${escSql(tituloBrecha)}',`,
    `  '${escSql(hechos)}',`,
    `  '${escSql(datosTexto)}',`,
    `  '${escSql(respuesta)}',`,
    `  '${escSql(consejo)}',`,
    `  '${escSql(revision)}',`,
    `  ${revisar ? `'${escSql(revisar)}'` : 'NULL'},`,
    `  'contacto',`,
    `  NULL,`,
    `  '${escSql(datos.fecha)}',`,
    `  '${escSql(datos.fecha)}',`,
    `  NULL,`,
    `  0`,
    `);\n`,
  )

  const filasFuentes = datos.fuentes
    .slice(0, 6)
    .map(
      (f, idx) =>
        `  ('${escSql(empresaId)}', '${escSql(datos.fecha)}', ${idx}, '${escSql(f.titulo || 'Fuente pública').slice(0, 140)}', '${escSql(f.url)}')`,
    )
    .join(',\n')

  sqlPartes.push(`INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES\n${filasFuentes};\n`)

  const prefijo = siguientePrefijoMigracion()
  const fechaCompact = datos.fecha.replace(/-/g, '')
  const migrationFile = `migrations/${prefijo}_${empresaId}_${fechaCompact}.sql`
  const sqlContent = sqlPartes.join('\n')

  if (dryRun) {
    console.log(`[DRY-RUN] Archivo: ${migrationFile}\n`)
    console.log(sqlContent)
  } else {
    writeFileSync(migrationFile, sqlContent, 'utf8')
    try {
      // Validación estricta en SQLite antes de continuar
      leerRegistro()
    } catch (err) {
      unlinkSync(migrationFile)
      throw new Error(`La migración generada falló la validación SQLite: ${err.message}`)
    }
  }

  const logo = await generarLogoPng(empresaId, empresaNombre)
  const slug = `${empresaId}-${datos.fecha}`
  const branchName = `triage/issue-${issueNumber}-${empresaId}`

  console.log(
    `${dryRun ? '[DRY-RUN] ' : ''}Generado ${migrationFile} (${verificacion}) | logo=${logo.path} (nuevo=${logo.creado}) | slug=${slug}`,
  )

  if (process.env.GITHUB_OUTPUT && !dryRun) {
    const out = [
      `migration_file=${migrationFile}`,
      `logo_file=${logo.path}`,
      `logo_created=${logo.creado}`,
      `empresa_id=${empresaId}`,
      `empresa_nombre=${empresaNombre}`,
      `fecha=${datos.fecha}`,
      `slug=${slug}`,
      `verificacion=${verificacion}`,
      `branch_name=${branchName}`,
    ].join('\n')
    appendFileSync(process.env.GITHUB_OUTPUT, out + '\n')
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
