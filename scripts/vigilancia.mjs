import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { chdir } from 'node:process'
import { leerRegistro } from './registro.mjs'
import { consultarFuentesRss, extraerEntidadClave, normalizar } from './fuentes-rss.mjs'
import { notificarAlertaAlta } from './notificar.mjs'

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const verbose = args.includes('--verbose')
const daysArg = args.find((a) => a.startsWith('--days='))
const rssDays = daysArg ? Number(daysArg.split('=')[1]) : 14

const repo = process.env.GITHUB_REPOSITORY || 'galortega/brechas.ec'
const token = process.env.GITHUB_TOKEN

const VENTANA_DEDUP_ENTIDAD_MS = 7 * 86_400_000

// Entidades críticas de Ecuador (sector público, identidad, telecomunicaciones, banca, energía)
export const ENTIDADES_CRITICAS = new Set([
  'registrocivil',
  'msp',
  'iess',
  'biess',
  'sercop',
  'cnt',
  'ant',
  'cne',
  'policianacional',
  'municipioquito',
  'bancopichincha',
  'bancoguayaquil',
  'bancopacifico',
  'produbanco',
  'petroecuador',
  'senae',
  'saludsa',
  'interlab',
])

export function calcularPrioridad({ entidadClave, esOficial = false, cantidadFuentes = 1 }) {
  if (esOficial || cantidadFuentes >= 2 || (entidadClave && ENTIDADES_CRITICAS.has(entidadClave))) {
    return 'alta-prioridad'
  }
  return 'baja-prioridad'
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'brechas.ec-vigilancia/1.3' },
    signal: AbortSignal.timeout(12_000),
  })
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`)
  return res.json()
}

async function listarIssuesExistentes(registro) {
  const urls = new Set()
  const titulos = new Set()
  const entidadesRecientes = new Set()
  if (!token) return { urls, titulos, entidadesRecientes }
  const res = await fetch(
    `https://api.github.com/repos/${repo}/issues?state=all&labels=triage&per_page=100`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
      },
      signal: AbortSignal.timeout(12_000),
    },
  )
  if (!res.ok) return { urls, titulos, entidadesRecientes }
  const items = await res.json()
  const ahora = Date.now()
  for (const item of items) {
    titulos.add(normalizar(item.title))
    for (const m of String(item.body || '').matchAll(/https:\/\/[^\s)]+/g)) urls.add(m[0])
    const creadoMs = Date.parse(item.created_at || 0)
    if (creadoMs && ahora - creadoMs <= VENTANA_DEDUP_ENTIDAD_MS) {
      const ent = extraerEntidadClave(item.title || '', registro)
      if (ent) entidadesRecientes.add(ent)
    }
  }
  return { urls, titulos, entidadesRecientes }
}

async function crearIssue(item) {
  if (dryRun || !token) {
    console.log(`[DRY-RUN] Issue: ${item.titulo}\nLabels: ${item.etiquetas.join(', ')}\n`)
    if (item.prioridad === 'alta-prioridad') {
      await notificarAlertaAlta({
        titulo: item.titulo,
        url: `https://github.com/${repo}/issues`,
        fuente: item.fuenteResumen,
        entidad: item.entidadNombre || item.entidadClave,
        cantidadFuentes: item.cantidadFuentes || 1,
        dryRun: true,
      })
    }
    return
  }
  const res = await fetch(`https://api.github.com/repos/${repo}/issues`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title: item.titulo, body: item.cuerpo, labels: item.etiquetas }),
    signal: AbortSignal.timeout(12_000),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`No se pudo crear el issue (${res.status}): ${text}`)
  }
  const data = await res.json()
  console.log(`Issue creado (${item.prioridad}): ${data.html_url}`)

  if (item.prioridad === 'alta-prioridad') {
    await notificarAlertaAlta({
      titulo: item.titulo,
      url: data.html_url,
      fuente: item.fuenteResumen,
      entidad: item.entidadNombre || item.entidadClave,
      cantidadFuentes: item.cantidadFuentes || 1,
    })
  }
}

async function vigilarRansomwareLive(registro) {
  const hallazgos = []
  try {
    const victims = await fetchJson('https://api.ransomware.live/v2/countryvictims/EC')
    const recientes = (Array.isArray(victims) ? victims : [])
      .filter((v) => String(v.discovered || v.published || '').slice(0, 4) >= '2026')
      .slice(0, 15)
    for (const v of recientes) {
      const victima = v.victim || v.post_title || 'Entidad sin nombre'
      const grupo = v.group || v.group_name || 'desconocido'
      const fecha = String(v.discovered || v.published || '').slice(0, 10)
      const url = v.permalink || 'https://www.ransomware.live/countrymap/EC'
      const entidadClave = extraerEntidadClave(victima, registro)
      const prioridad = calcularPrioridad({ entidadClave, esOficial: false, cantidadFuentes: 1 })
      const meta = {
        origen: 'ransomware.live',
        entidadClave,
        victima,
        grupo,
        fecha,
        prioridad,
        fuentes: [{ titulo: `Ransomware.live · Registro público (${grupo})`, url }],
      }
      hallazgos.push({
        clave: normalizar(`${victima} ${fecha}`),
        url,
        urlsTodas: [url],
        fechaMs: fecha ? Date.parse(fecha) : null,
        entidadClave,
        entidadNombre: victima,
        prioridad,
        cantidadFuentes: 1,
        fuenteResumen: `Ransomware.live (${grupo})`,
        titulo: `[Triage · Ransomware.live] ${victima} (${grupo}, ${fecha})`,
        etiquetas: ['triage', 'reivindicado', prioridad],
        cuerpo: `## Posible reivindicación detectada en Ransomware.live (EC)

- **Entidad mencionada:** ${victima}
- **Grupo:** ${grupo}
- **Fecha detectada:** ${fecha || 'Sin fecha exacta'}
- **Prioridad:** \`${prioridad}\`
- **Fuente pública (monitor):** ${url}

### Publicación rápida (1 clic)
Aplica la etiqueta \`aprobar-reivindicado\` (o \`aprobar-confirmado\` si ya existe comunicado oficial) para que GitHub Actions genere automáticamente un **Pull Request borrador** con la migración SQL y el logo.

### Lista de verificación editorial (obligatoria antes de publicar)
- [ ] Confirmar que la entidad es ecuatoriana (alcance v1).
- [ ] Buscar comunicado oficial de la entidad, resolución de la SPDP o reporte de prensa ecuatoriana.
- [ ] Si **no** hay confirmación oficial, clasificar estrictamente como \`verificacion = 'reivindicado'\` con fecha de revisión (\`revisar\`).
- [ ] Verificar que **no** se enlazan archivos filtrados ni portales \`.onion\`.

<!-- brechas-triage:${JSON.stringify(meta)} -->`,
      })
    }
  } catch (err) {
    console.warn('Ransomware.live no disponible:', err.message)
  }
  return hallazgos
}

function construirHallazgoRss(item) {
  const fecha = item.dateIso ? item.dateIso.slice(0, 10) : 'sin-fecha'
  const tituloLimpio = (item.tituloLimpio || item.title || '').trim()

  const prefijo =
    item.fuenteId === 'rss-spdp'
      ? 'SPDP'
      : item.fuenteId === 'rss-ecucert'
        ? 'EcuCERT'
        : item.categoria === 'bluesky-rss'
          ? 'Bluesky'
          : item.etiquetaFuente === 'threat-intel'
            ? 'ThreatIntel'
            : 'RSS'

  const adicionales = Array.isArray(item.fuentesAdicionales) ? item.fuentesAdicionales : []
  const cantidadFuentes = 1 + adicionales.length
  const esOficial = item.categoria === 'oficial-ec'
  const prioridad = calcularPrioridad({
    entidadClave: item.entidadClave,
    esOficial,
    cantidadFuentes,
  })

  const etiquetas = ['triage', prioridad]
  if (item.etiquetaFuente) etiquetas.push(item.etiquetaFuente)
  if (item.nivelSugerido === 'reivindicado') etiquetas.push('reivindicado')

  const alertas = item.banderasRojas.filter((b) => b !== 'unverified_claim')
  const bloqueAlertas = alertas.length
    ? `\n> ⚠️ **Banderas editoriales detectadas:** \`${alertas.join('`, `')}\` — verificar si corresponde a logs de infostealer o filtración reciclada antes de publicar.\n`
    : ''

  const bloqueRegistro = item.entidadesConocidas.length
    ? `- **Coincidencia en registro actual:** ${item.entidadesConocidas.join(', ')}\n`
    : ''

  const bloqueCobertura = adicionales.length
    ? `\n### Cobertura adicional agrupada (${adicionales.length} fuentes)\n${adicionales
        .map(
          (a) =>
            `- [${a.fuenteId}] ${a.title} (${a.dateIso ? a.dateIso.slice(0, 10) : 'sin-fecha'})${a.link ? `\n  ${a.link}` : ''}`,
        )
        .join('\n')}\n`
    : ''

  const urlsTodas = [item.link, ...adicionales.map((a) => a.link)].filter(Boolean)
  const fuentesMeta = [
    ...(item.link ? [{ titulo: item.title, url: item.link }] : []),
    ...adicionales.filter((a) => a.link).slice(0, 5).map((a) => ({ titulo: a.title, url: a.link })),
  ]
  const meta = {
    origen: item.fuenteId,
    entidadClave: item.entidadClave || null,
    victima: item.entidadesConocidas[0] || tituloLimpio.slice(0, 80),
    titular: tituloLimpio,
    fecha: fecha !== 'sin-fecha' ? fecha : new Date().toISOString().slice(0, 10),
    prioridad,
    nivelSugerido: item.nivelSugerido,
    fuentes: fuentesMeta,
  }

  return {
    clave: normalizar(`${tituloLimpio} ${fecha}`),
    url: item.link || '',
    urlsTodas,
    fechaMs: item.dateIso ? Date.parse(item.dateIso) : null,
    entidadClave: item.entidadClave || null,
    entidadNombre: item.entidadesConocidas[0] || item.entidadClave || null,
    prioridad,
    cantidadFuentes,
    fuenteResumen: item.fuenteNombre,
    titulo: `[Triage · ${prefijo}] ${tituloLimpio.slice(0, 95)}`,
    etiquetas: [...new Set(etiquetas)],
    cuerpo: `## Señal detectada vía RSS abierto (${item.fuenteNombre})

- **Titular / extracto:** ${item.title}
- **Fecha:** ${fecha}
- **Prioridad:** \`${prioridad}\`
- **Nivel sugerido:** \`${item.nivelSugerido}\`
- **Fuente principal:** ${item.link || 'Sin enlace'}
${bloqueRegistro}${bloqueAlertas}${bloqueCobertura}
### Publicación rápida (1 clic)
Aplica la etiqueta \`aprobar-confirmado\` o \`aprobar-reivindicado\` a este issue para que GitHub Actions genere automáticamente un **Pull Request borrador** con la migración SQL y el logo.

### Lista de verificación editorial (obligatoria antes de publicar)
- [ ] Confirmar que la entidad afectada es ecuatoriana (alcance v1) y se trata de una brecha o sanción concreta (no artículo general ni filtración reciclada).
- [ ] Contrastar con comunicado oficial de la entidad, resolución de la SPDP o prensa ecuatoriana independiente.
- [ ] Clasificar como \`verificacion = 'confirmado'\` solo con fuente oficial o prensa contrastada; en caso contrario usar \`verificacion = 'reivindicado'\` con fecha de revisión (\`revisar\`).
- [ ] Verificar que **no** se enlazan archivos filtrados, dumps ni portales \`.onion\`.

<!-- brechas-triage:${JSON.stringify(meta)} -->`,
  }
}

async function vigilarFuentesRss(registro) {
  const { resultados, senales, totalSinAgrupar } = await consultarFuentesRss({ registro, days: rssDays })
  const activas = resultados.filter((r) => r.ok).length
  const totalItems = resultados.reduce((acc, r) => acc + r.totalItems, 0)
  console.log(
    `Fuentes RSS (ventana ${rssDays}d): ${activas}/${resultados.length} activas, ${totalItems} ítems revisados, ${totalSinAgrupar} menciones -> ${senales.length} incidentes agrupados.`,
  )
  for (const fallo of resultados.filter((r) => !r.ok)) {
    console.warn(`Fuente RSS no disponible [${fallo.fuente.id}]: ${fallo.error}`)
  }
  if (verbose) {
    console.table(
      resultados.map((r) => ({
        Fuente: r.fuente.id,
        Estado: r.status,
        'Lat(ms)': r.latencyMs,
        Total: r.totalItems,
        Senales: r.relevantes.length,
      })),
    )
  }
  return senales.map(construirHallazgoRss)
}

function yaRegistradoRecientemente(item, brechasPorEmpresa) {
  if (!item.entidadClave || !item.fechaMs) return false
  const fechas = brechasPorEmpresa.get(item.entidadClave)
  if (!fechas) return false
  return fechas.some((fMs) => Math.abs(item.fechaMs - fMs) <= VENTANA_DEDUP_ENTIDAD_MS)
}

async function main() {
  const __dirname = dirname(fileURLToPath(import.meta.url))
  chdir(resolve(__dirname, '..'))

  const { brechas, empresas, fuentes } = leerRegistro()
  const urlsRegistradas = new Set(fuentes.map((f) => f.url).filter(Boolean))
  const clavesRegistradas = new Set(brechas.map((b) => normalizar(`${b.nombre} ${b.fecha}`)))
  const brechasPorEmpresa = new Map()
  for (const b of brechas) {
    const ms = Date.parse(b.fecha)
    if (!Number.isNaN(ms)) {
      if (!brechasPorEmpresa.has(b.empresa)) brechasPorEmpresa.set(b.empresa, [])
      brechasPorEmpresa.get(b.empresa).push(ms)
    }
  }

  const registro = {
    urlsRegistradas,
    entidadesNorm: empresas.map((e) => ({ id: e.id, nombre: e.nombre, clave: normalizar(e.nombre) })),
  }

  const { urls: urlsIssues, titulos: titulosIssues, entidadesRecientes } = await listarIssuesExistentes(registro)

  const candidatos = [
    ...(await vigilarRansomwareLive(registro)),
    ...(await vigilarFuentesRss(registro)),
  ]

  // Priorizar siempre alta-prioridad primero para que el tope por ejecución no la desplace
  candidatos.sort((a, b) => (a.prioridad === b.prioridad ? 0 : a.prioridad === 'alta-prioridad' ? -1 : 1))

  const GENERIC_URLS = new Set(['https://www.ransomware.live/countrymap/EC'])
  const vistosEjecucion = new Set()
  const entidadesEjecucion = new Set()
  let nuevos = 0
  for (const item of candidatos) {
    const tituloNorm = normalizar(item.titulo)
    const urlsEspecificas = (item.urlsTodas || [item.url]).filter((u) => u && !GENERIC_URLS.has(u))
    const urlYaVista = urlsEspecificas.some(
      (u) => urlsRegistradas.has(u) || urlsIssues.has(u) || vistosEjecucion.has(u),
    )
    const entidadYaCubierta =
      Boolean(item.entidadClave) &&
      (entidadesRecientes.has(item.entidadClave) ||
        entidadesEjecucion.has(item.entidadClave) ||
        yaRegistradoRecientemente(item, brechasPorEmpresa))

    if (
      urlYaVista ||
      entidadYaCubierta ||
      clavesRegistradas.has(item.clave) ||
      titulosIssues.has(tituloNorm) ||
      vistosEjecucion.has(`t:${tituloNorm}`)
    ) {
      continue
    }
    for (const u of urlsEspecificas) vistosEjecucion.add(u)
    vistosEjecucion.add(`t:${tituloNorm}`)
    if (item.entidadClave) entidadesEjecucion.add(item.entidadClave)

    await crearIssue(item)
    nuevos++
    if (nuevos >= 5) break
  }
  console.log(`Vigilancia completada: ${candidatos.length} incidentes revisados, ${nuevos} issues nuevos.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
