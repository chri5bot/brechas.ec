#!/usr/bin/env node
/**
 * Fuentes abiertas RSS (Opción B — $0/mes) para vigilancia de brechas en Ecuador.
 *
 * Incluye:
 * - Bluesky RSS nativo de monitores activos de ransomware y amenazas (5)
 * - Google News Ecuador RSS en español (sinónimos amplios) + Google News EN threat intel (3)
 * - Feeds RSS oficiales de SPDP y EcuCERT (2)
 * - Prensa técnica y monitores de foros/dark web internacionales filtrados por Ecuador (5)
 * - Agrupación automática (clustering) de cobertura múltiple sobre el mismo incidente
 *
 * Uso diagnóstico:
 *   node scripts/fuentes-rss.mjs --self-test
 *   node scripts/fuentes-rss.mjs --days=14
 *   node scripts/fuentes-rss.mjs --json
 */

import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { chdir } from 'node:process'
import { leerRegistro } from './registro.mjs'

const USER_AGENT = 'brechas.ec-vigilancia/1.2 (+https://github.com/galortega/brechas.ec)'

export const normalizar = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, ' ')
    .trim()

export function construirFuentesRss(daysWindow = 14) {
  const gnewsWhen = daysWindow && Number.isFinite(daysWindow) && daysWindow > 0 ? ` when:${Math.ceil(daysWindow)}d` : ''

  return [
    // 1. Bluesky — RSS nativo por perfil (gratis, sin autenticación; ventana móvil ~16h -> sondear cada 6h)
    {
      id: 'bsky-falconfeeds',
      nombre: 'Bluesky · FalconFeeds.io',
      categoria: 'bluesky-rss',
      etiqueta: 'bluesky',
      url: 'https://bsky.app/profile/falconfeedsio.bsky.social/rss',
      confianza: 'reivindicado',
      requiereEcuador: true,
      requiereSenalBrecha: false,
    },
    {
      id: 'bsky-hackmanac',
      nombre: 'Bluesky · Hackmanac',
      categoria: 'bluesky-rss',
      etiqueta: 'bluesky',
      url: 'https://bsky.app/profile/hackmanac.com/rss',
      confianza: 'reivindicado',
      requiereEcuador: true,
      requiereSenalBrecha: false,
    },
    {
      id: 'bsky-cyberintelligence',
      nombre: 'Bluesky · CyberIntelligence',
      categoria: 'bluesky-rss',
      etiqueta: 'bluesky',
      url: 'https://bsky.app/profile/cyberintelligence.bsky.social/rss',
      confianza: 'reivindicado',
      requiereEcuador: true,
      requiereSenalBrecha: false,
    },
    {
      id: 'bsky-therecord',
      nombre: 'Bluesky · The Record',
      categoria: 'bluesky-rss',
      etiqueta: 'bluesky',
      url: 'https://bsky.app/profile/therecordmedia.bsky.social/rss',
      confianza: 'prensa',
      requiereEcuador: true,
      requiereSenalBrecha: true,
    },
    {
      id: 'bsky-campuscodi',
      nombre: 'Bluesky · Catalin Cimpanu',
      categoria: 'bluesky-rss',
      etiqueta: 'bluesky',
      url: 'https://bsky.app/profile/campuscodi.risky.biz/rss',
      confianza: 'prensa',
      requiereEcuador: true,
      requiereSenalBrecha: true,
    },

    // 2. Google News RSS — español Ecuador (sinónimos amplios de ciberataque/filtración) + inglés threat intel
    {
      id: 'gnews-ec-brechas',
      nombre: 'Google News EC · brechas y ciberataques',
      categoria: 'google-news-rss',
      etiqueta: 'prensa',
      url:
        'https://news.google.com/rss/search?q=' +
        encodeURIComponent(
          `("filtración de datos" OR "brecha de datos" OR "fuga de datos" OR "ciberataque" OR "ataque cibernético" OR "ataque informático" OR hackeo OR hackean OR ransomware) Ecuador${gnewsWhen}`,
        ) +
        '&hl=es-419&gl=EC&ceid=EC:es-419',
      confianza: 'prensa',
      requiereEcuador: true,
      requiereSenalBrecha: true,
    },
    {
      id: 'gnews-ec-spdp',
      nombre: 'Google News EC · SPDP sanciones/multas',
      categoria: 'google-news-rss',
      etiqueta: 'spdp',
      url:
        'https://news.google.com/rss/search?q=' +
        encodeURIComponent(
          `("SPDP" OR "Superintendencia de Protección de Datos") (sanción OR multa OR vulneración OR filtración OR inspección) Ecuador${gnewsWhen}`,
        ) +
        '&hl=es-419&gl=EC&ceid=EC:es-419',
      confianza: 'prensa',
      requiereEcuador: true,
      requiereSenalBrecha: true,
    },
    {
      id: 'gnews-ec-lopdp-avisos',
      nombre: 'Google News EC · avisos LOPDP y accesos no autorizados',
      categoria: 'google-news-rss',
      etiqueta: 'prensa',
      url:
        'https://news.google.com/rss/search?q=' +
        encodeURIComponent(
          `("acceso no autorizado" OR "acceso a datos personales no autorizado" OR "vulneración de confidencialidad" OR "vulneración de seguridad" OR "vulneración de datos personales") Ecuador${gnewsWhen}`,
        ) +
        '&hl=es-419&gl=EC&ceid=EC:es-419',
      confianza: 'prensa',
      requiereEcuador: true,
      requiereSenalBrecha: true,
    },
    {
      id: 'gnews-en-ec-breaches',
      nombre: 'Google News EN · Ecuador breaches & dark web',
      categoria: 'google-news-rss',
      etiqueta: 'threat-intel',
      url:
        'https://news.google.com/rss/search?q=' +
        encodeURIComponent(
          `("data breach" OR "cyberattack" OR "cyber attack" OR ransomware OR "dark web" OR darkforums OR "data leak") Ecuador${gnewsWhen}`,
        ) +
        '&hl=en-US&gl=US&ceid=US:en',
      confianza: 'prensa',
      requiereEcuador: true,
      requiereSenalBrecha: true,
    },

    // 3. Feeds RSS oficiales de Ecuador
    {
      id: 'rss-spdp',
      nombre: 'SPDP Ecuador · RSS oficial',
      categoria: 'oficial-ec',
      etiqueta: 'spdp',
      url: 'https://www.spdp.gob.ec/feed/',
      confianza: 'oficial',
      requiereEcuador: false,
      requiereSenalBrecha: true,
      regexSenalCustom: /\b(sancion|sanciones|multa|multas|vulneracion|brecha|resolucion|infraccion|filtracion)\b/i,
    },
    {
      id: 'rss-ecucert',
      nombre: 'EcuCERT (ARCOTEL) · RSS oficial',
      categoria: 'oficial-ec',
      etiqueta: 'ecucert',
      url: 'https://www.ecucert.gob.ec/feed/',
      confianza: 'oficial',
      requiereEcuador: false,
      requiereSenalBrecha: true,
      regexSenalCustom: /\b(ransomware|filtracion|brecha|vulneracion|ciberataque|ataque\s+cibernetico|suplantacion|incidente)\b/i,
    },

    // 4. Prensa técnica y monitores de brechas / foros clandestinos internacionales (filtrados por Ecuador)
    {
      id: 'rss-bleepingcomputer',
      nombre: 'BleepingComputer · RSS',
      categoria: 'prensa-global',
      etiqueta: 'prensa',
      url: 'https://www.bleepingcomputer.com/feed/',
      confianza: 'prensa',
      requiereEcuador: true,
      requiereSenalBrecha: true,
    },
    {
      id: 'rss-thehackernews',
      nombre: 'The Hacker News · RSS',
      categoria: 'prensa-global',
      etiqueta: 'prensa',
      url: 'https://feeds.feedburner.com/TheHackersNews',
      confianza: 'prensa',
      requiereEcuador: true,
      requiereSenalBrecha: true,
    },
    {
      id: 'rss-hackread',
      nombre: 'Hackread · RSS (dark web & leaks)',
      categoria: 'prensa-global',
      etiqueta: 'threat-intel',
      url: 'https://hackread.com/feed/',
      confianza: 'reivindicado',
      requiereEcuador: true,
      requiereSenalBrecha: true,
    },
    {
      id: 'rss-securityaffairs',
      nombre: 'SecurityAffairs · RSS',
      categoria: 'prensa-global',
      etiqueta: 'threat-intel',
      url: 'https://securityaffairs.com/feed',
      confianza: 'prensa',
      requiereEcuador: true,
      requiereSenalBrecha: true,
    },
    {
      id: 'rss-databreaches',
      nombre: 'DataBreaches.net · RSS',
      categoria: 'prensa-global',
      etiqueta: 'threat-intel',
      url: 'https://databreaches.net/feed/',
      confianza: 'prensa',
      requiereEcuador: true,
      requiereSenalBrecha: true,
    },
  ]
}

export function decodeHtmlEntities(str) {
  if (!str) return ''
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractTag(block, tagNames) {
  for (const tag of tagNames) {
    const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i')
    const match = block.match(re)
    if (match) return decodeHtmlEntities(match[1])
  }
  return ''
}

function extractLink(block) {
  const atomHref = block.match(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*\/?>/i)
  if (atomHref) return decodeHtmlEntities(atomHref[1])
  return extractTag(block, ['link', 'guid'])
}

/**
 * Parser XML mínimo sin dependencias externas para RSS 2.0 y Atom.
 */
export function parseFeedXml(xml) {
  const items = []
  const isAtom = /<entry[\s>]/i.test(xml) && !/<item[\s>]/i.test(xml)
  const blockRegex = isAtom ? /<entry\b[^>]*>([\s\S]*?)<\/entry>/gi : /<item\b[^>]*>([\s\S]*?)<\/item>/gi

  for (const match of xml.matchAll(blockRegex)) {
    const block = match[1]
    const title = extractTag(block, ['title'])
    const description = extractTag(block, ['description', 'summary', 'content:encoded', 'content'])
    const link = extractLink(block)
    const pubDateRaw = extractTag(block, ['pubDate', 'published', 'updated', 'dc:date'])
    const parsedDate = pubDateRaw ? new Date(pubDateRaw) : null
    const dateIso = parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toISOString() : null

    items.push({
      title: title || description.slice(0, 120),
      description,
      link,
      dateIso,
    })
  }
  return items
}

const REGEX_ECUADOR = [
  /\becuador\b/i,
  /\becuatorian[oa]s?\b/i,
  /\becuadorian\w*\b/i,
  /\bquito\b/i,
  /\bguayaquil\b/i,
  /\bcuenca\b/i,
  /\b[a-z0-9-]+\.(?:gob|com|org|edu|net|fin|mil)\.ec\b/i,
  /\bspdp\b/i,
  /\blopdp\b/i,
  /\becucert\b/i,
  /\barcotel\b/i,
  /\biess\b/i,
  /\bbiess\b/i,
  /\bsenae\b/i,
  /\bpetroecuador\b/i,
  /\bcnt\s+ep\b/i,
  /\bepmmop\b/i,
  /\bsercop\b/i,
  /\bdigercic\b/i,
  /\bregistro\s+civil\b/i,
  /\bbanco\s+pichincha\b/i,
  /\bbanco\s+guayaquil\b/i,
  /\bbanco\s+del\s+pacifico\b/i,
  /\bprodubanco\b/i,
  /\bligapro\b/i,
  /\bsaludsa\b/i,
  /\binterlab\b/i,
  /\bsuperintendencia\s+de\s+proteccion\s+de\s+datos\b/i,
]

// Evita falsos positivos de homónimos extranjeros ("Cuenca, España", "Registro Civil de Chile/México/Cuba", "equator")
const REGEX_FALSO_POSITIVO_EC =
  /\bcuenca\b.*\b(espana|castilla|la mancha|madrid)\b|\bequator\b|\bregistro\s+civil\b.*\b(chile|mexico|tulum|espana|argentina|colombia|peru|cuba|uruguay|paraguay)\b/i

const REGEX_SENAL_BRECHA =
  /\b(breach|brecha|filtracion|filtraciones|fuga\s+de\s+datos|robo\s+de\s+datos|secuestro\s+de\s+datos|exposicion\s+de\s+datos|acceso\s+(?:a\s+datos\s+personales\s+)?no\s+autorizado|extraccion\s+no\s+autorizada|vulneracion\s+de\s+(?:confidencialidad|seguridad|datos)|incidente\s+de\s+seguridad|leak|leaked|data\s+leak|ransomware|ciberataque|ataque\s+cibernetico|ataque\s+informatico|cyberattack|cyber\s+attack|hacke[oa]n?|hackeado|hacked|vulneracion|exfiltrat\w*|base\s+de\s+datos|database|sancion|sanciones|multa|multas|extorsion|dark\s*web|darkforums|data\s+dump|stealer)\b/i

// Excluye artículos puramente educativos o guías generales que no reportan un incidente concreto
const REGEX_RUIDO_EDITORIAL =
  /\b(como\s+protegerse|que\s+medidas\s+deben\s+tomar|la\s+urgencia\s+de\s+modernizar|plan\s+nacional\s+de\s+seguridad)\b/i

const REGEX_STEALER_LOG =
  /\b(infostealer|stealer\s+logs?|redline|lumma|vidar|racoon|combo\s*list|combolist|ulp\s+logs?|credentials?\s+logs?)\b/i

const REGEX_DUMP_RECICLADO =
  /\b(novaestrat|registro\s+civil\s+2019|old\s+dump|recycled|resurfaced|repost(?:ed)?\s+leak|2019\s+leak)\b/i

// Alias institucionales ecuatorianos para agrupar noticias multi-medio sobre la misma entidad
const ALIAS_ENTIDADES = [
  ['registrocivil', /\b(registro\s+civil|civil\s+registry|ecuador(?:ian)?\s+registry|digercic)\b/i],
  ['msp', /\b(ministerio\s+de\s+salud|msp)\b/i],
  ['iess', /\b(iess|seguro\s+social)\b/i],
  ['biess', /\bbiess\b/i],
  ['sercop', /\b(sercop|compras\s+publicas)\b/i],
  ['cnt', /\b(cnt\s+ep|corporacion\s+nacional\s+de\s+telecomunicaciones|\bcnt\b)\b/i],
  ['ant', /\b(agencia\s+nacional\s+de\s+transito|\bant\b)\b/i],
  ['cne', /\b(consejo\s+nacional\s+electoral|\bcne\b)\b/i],
  ['policianacional', /\b(policia\s+nacional|national\s+police|ecuador\s+police)\b/i],
  ['municipioquito', /\b(municipio\s+de\s+quito|distrito\s+metropolitano\s+de\s+quito)\b/i],
  ['epmmop', /\bepmmop\b/i],
  ['bancopichincha', /\bbanco\s+pichincha\b/i],
  ['bancoguayaquil', /\bbanco\s+guayaquil\b/i],
  ['bancopacifico', /\bbanco\s+del\s+pacifico\b/i],
  ['produbanco', /\bprodubanco\b/i],
  ['petroecuador', /\bpetroecuador\b/i],
  ['senae', /\bsenae\b/i],
  ['farmacias911', /\bfarmacias\s+911\b/i],
  ['saludsa', /\bsaludsa\b/i],
  ['interlab', /\binterlab\b/i],
  ['ligapro', /\bligapro\b/i],
  ['fef', /\b(federacion\s+ecuatoriana\s+de\s+futbol|\bfef\b)\b/i],
  ['universidadagraria', /\buniversidad\s+agraria\b/i],
  ['cooperativas', /\bcooperativas?\b/i],
]

const STOPWORDS_CLUSTERING = new Set([
  'ecuador',
  'ecuatorianos',
  'ecuatorianas',
  'ecuatoriano',
  'ecuatoriana',
  'ecuadorian',
  'datos',
  'personales',
  'filtracion',
  'brecha',
  'ciberataque',
  'ataque',
  'cibernetico',
  'informatico',
  'ransomware',
  'hackeo',
  'hackean',
  'sobre',
  'contra',
  'desde',
  'hasta',
  'entre',
  'segun',
  'tiene',
  'fueron',
  'estan',
  'puede',
  'posible',
  'presunta',
  'presunto',
  'alerta',
  'reporta',
  'confirma',
  'investiga',
  'suspende',
  'servicios',
  'afecta',
  'riesgo',
  'data',
  'breach',
  'leak',
  'cyberattack',
  'attack',
  'claims',
  'alleged',
  'million',
  'records',
  'triage',
  'prensa',
  'bluesky',
])

export function extraerEntidadClave(texto, registro) {
  const norm = normalizar(texto)
  if (!norm) return null
  for (const [id, re] of ALIAS_ENTIDADES) {
    if (re.test(norm)) return id
  }
  for (const ent of registro?.entidadesNorm || []) {
    if (ent.clave.length >= 4 && norm.includes(ent.clave)) return ent.id
  }
  return null
}

function tokensDistintivos(texto) {
  return new Set(
    normalizar(texto)
      .split(/\s+/)
      .filter((t) => t.length >= 5 && !STOPWORDS_CLUSTERING.has(t) && !/^\d+$/.test(t)),
  )
}

function limpiarTituloGoogleNews(title, categoria) {
  if (!title) return ''
  return categoria === 'google-news-rss' ? title.replace(/\s+-\s+[^-]+$/, '').trim() : title.trim()
}

function limpiarTextoParaRelevancia(item, fuente) {
  const titulo = limpiarTituloGoogleNews(item.title || '', fuente.categoria)
  const desc = fuente.categoria === 'google-news-rss' ? '' : item.description || ''
  return `${titulo} ${desc}`.trim()
}

export function evaluarItemRss(item, fuente, registro) {
  const textoRelevancia = limpiarTextoParaRelevancia(item, fuente)
  const norm = normalizar(textoRelevancia)
  const tituloLimpio = limpiarTituloGoogleNews(item.title || '', fuente.categoria)
  const normTitulo = normalizar(tituloLimpio)

  const matchEcuador =
    REGEX_ECUADOR.some((re) => re.test(norm)) &&
    (!REGEX_FALSO_POSITIVO_EC.test(norm) || /\becuador\b/i.test(norm))
  const regexSenal = fuente.regexSenalCustom || REGEX_SENAL_BRECHA
  const matchBrecha = regexSenal.test(norm)
  const esRuidoEditorial = REGEX_RUIDO_EDITORIAL.test(normTitulo)

  const pasaEcuador = fuente.requiereEcuador ? matchEcuador : true
  const pasaBrecha = fuente.requiereSenalBrecha ? matchBrecha : true
  const relevante = pasaEcuador && pasaBrecha && !esRuidoEditorial

  const banderasRojas = []
  if (REGEX_STEALER_LOG.test(norm)) banderasRojas.push('possible_stealer_log')
  if (REGEX_DUMP_RECICLADO.test(norm)) banderasRojas.push('possible_recycled_dump')
  if (fuente.confianza === 'reivindicado') banderasRojas.push('unverified_claim')

  const nivelSugerido =
    fuente.confianza === 'oficial'
      ? 'confirmado_candidato'
      : fuente.confianza === 'prensa'
        ? 'verificar_prensa'
        : 'reivindicado'

  const urlRegistrada = Boolean(item.link && registro?.urlsRegistradas?.has(item.link))
  const entidadesConocidas = (registro?.entidadesNorm || [])
    .filter((e) => e.clave.length >= 4 && norm.includes(e.clave))
    .map((e) => e.nombre)
  const entidadClave = extraerEntidadClave(textoRelevancia, registro)

  return {
    ...item,
    tituloLimpio,
    fuenteId: fuente.id,
    fuenteNombre: fuente.nombre,
    categoria: fuente.categoria,
    etiquetaFuente: fuente.etiqueta,
    confianza: fuente.confianza,
    relevante,
    matchEcuador,
    matchBrecha,
    nivelSugerido,
    banderasRojas,
    urlRegistrada,
    entidadesConocidas,
    entidadClave,
  }
}

const PRIORIDAD_CONFIANZA = { oficial: 3, prensa: 2, reivindicado: 1 }
const VENTANA_CLUSTER_MS = 3 * 86_400_000

/**
 * Agrupa señales múltiples sobre el mismo incidente dentro de una ventana de 3 días
 * (por entidad canónica o solapamiento de términos distintivos) para evitar duplicar issues.
 */
export function agruparSenales(senales) {
  const ordenadas = [...senales].sort((a, b) => {
    const pDiff = (PRIORIDAD_CONFIANZA[b.confianza] || 0) - (PRIORIDAD_CONFIANZA[a.confianza] || 0)
    if (pDiff !== 0) return pDiff
    return (Date.parse(b.dateIso || 0) || 0) - (Date.parse(a.dateIso || 0) || 0)
  })

  const clusters = []
  const vistosUrl = new Set()

  for (const item of ordenadas) {
    if (item.link && vistosUrl.has(item.link)) continue
    if (item.link) vistosUrl.add(item.link)

    const itemMs = item.dateIso ? Date.parse(item.dateIso) : null
    const itemTokens = tokensDistintivos(item.tituloLimpio || item.title)

    let destino = null
    for (const cluster of clusters) {
      const clusterMs = cluster.dateIso ? Date.parse(cluster.dateIso) : null
      const dentroVentana =
        itemMs === null || clusterMs === null || Math.abs(itemMs - clusterMs) <= VENTANA_CLUSTER_MS
      if (!dentroVentana) continue

      const mismoTitulo = normalizar(item.tituloLimpio) === normalizar(cluster.tituloLimpio)
      const mismaEntidad = Boolean(item.entidadClave && cluster.entidadClave && item.entidadClave === cluster.entidadClave)

      let solapamiento = 0
      if (!mismaEntidad && !mismoTitulo && itemTokens.size >= 2 && cluster._tokens.size >= 2) {
        for (const t of itemTokens) if (cluster._tokens.has(t)) solapamiento++
      }

      if (mismoTitulo || mismaEntidad || solapamiento >= 2) {
        destino = cluster
        break
      }
    }

    if (destino) {
      destino.fuentesAdicionales.push({
        fuenteId: item.fuenteId,
        fuenteNombre: item.fuenteNombre,
        title: item.title,
        link: item.link,
        dateIso: item.dateIso,
      })
      for (const b of item.banderasRojas) {
        if (!destino.banderasRojas.includes(b)) destino.banderasRojas.push(b)
      }
      for (const e of item.entidadesConocidas) {
        if (!destino.entidadesConocidas.includes(e)) destino.entidadesConocidas.push(e)
      }
      for (const t of itemTokens) destino._tokens.add(t)
    } else {
      clusters.push({
        ...item,
        banderasRojas: [...item.banderasRojas],
        entidadesConocidas: [...item.entidadesConocidas],
        fuentesAdicionales: [],
        _tokens: itemTokens,
      })
    }
  }

  return clusters
    .map(({ _tokens, ...rest }) => rest)
    .sort((a, b) => (Date.parse(b.dateIso || 0) || 0) - (Date.parse(a.dateIso || 0) || 0))
}

async function consultarFuente(fuente, timeoutMs, registro, cutoffMs) {
  const inicio = performance.now()
  try {
    const res = await fetch(fuente.url, {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml',
      },
      signal: AbortSignal.timeout(timeoutMs),
    })
    const latencyMs = Math.round(performance.now() - inicio)
    if (!res.ok) {
      return {
        fuente,
        ok: false,
        status: `HTTP ${res.status}`,
        latencyMs,
        totalItems: 0,
        itemsEnVentana: 0,
        relevantes: [],
        newestAgeHours: null,
        windowSpanHours: null,
        error: `HTTP ${res.status}`,
      }
    }

    const rawItems = parseFeedXml(await res.text())
    const itemsEnVentana = cutoffMs
      ? rawItems.filter((it) => !it.dateIso || Date.parse(it.dateIso) >= cutoffMs)
      : rawItems

    const evaluados = itemsEnVentana.map((it) => evaluarItemRss(it, fuente, registro))
    const relevantes = evaluados.filter((it) => it.relevante)

    const fechasMs = rawItems.map((it) => (it.dateIso ? Date.parse(it.dateIso) : NaN)).filter((t) => !Number.isNaN(t))
    const newestMs = fechasMs.length ? Math.max(...fechasMs) : null
    const oldestMs = fechasMs.length ? Math.min(...fechasMs) : null
    const newestAgeHours = newestMs ? Number(((Date.now() - newestMs) / 3_600_000).toFixed(1)) : null
    const windowSpanHours =
      newestMs !== null && oldestMs !== null ? Number(((newestMs - oldestMs) / 3_600_000).toFixed(1)) : null

    return {
      fuente,
      ok: true,
      status: `HTTP ${res.status}`,
      latencyMs,
      totalItems: rawItems.length,
      itemsEnVentana: itemsEnVentana.length,
      relevantes,
      newestAgeHours,
      windowSpanHours,
      error: null,
    }
  } catch (err) {
    const latencyMs = Math.round(performance.now() - inicio)
    const msg = err?.cause?.code || err?.name || err?.message || 'Error desconocido'
    return {
      fuente,
      ok: false,
      status: 'ERR',
      latencyMs,
      totalItems: 0,
      itemsEnVentana: 0,
      relevantes: [],
      newestAgeHours: null,
      windowSpanHours: null,
      error: `${msg}: ${err.message}`,
    }
  }
}

export async function consultarFuentesRss({ registro, days = 14, timeoutMs = 12_000 } = {}) {
  const fuentes = construirFuentesRss(days)
  const cutoffMs = days && Number.isFinite(days) && days > 0 ? Date.now() - days * 86_400_000 : null

  const resultados = await Promise.all(
    fuentes.map((fuente) => consultarFuente(fuente, timeoutMs, registro, cutoffMs)),
  )

  const planas = resultados.flatMap((r) => r.relevantes)
  const senales = agruparSenales(planas)
  return { resultados, senales, totalSinAgrupar: planas.length }
}

export function ejecutarSelfTest() {
  const registroMock = {
    urlsRegistradas: new Set(['https://example.com/ya-registrada']),
    entidadesNorm: [
      { id: 'cnt', nombre: 'CNT EP', clave: 'cnt ep' },
      { id: 'registrocivil', nombre: 'Registro Civil del Ecuador (DIGERCIC)', clave: 'registro civil del ecuador digercic' },
    ],
  }
  const fuentes = construirFuentesRss(14)

  const rssSample = `<?xml version="1.0" encoding="UTF-8"?>
  <rss version="2.0"><channel><title>Test</title>
    <item>
      <title><![CDATA[Ransomware hits Ecuador municipality]]></title>
      <link>https://bsky.app/profile/falconfeedsio.bsky.social/post/abc123</link>
      <pubDate>Wed, 23 Dec 2026 12:00:00 GMT</pubDate>
      <description>Threat actor claims 40 GB exfiltrated from municipio.gob.ec in Quito, Ecuador.</description>
    </item>
    <item>
      <title>Lumma stealer logs for Ecuadorian users + Novaestrat 2019 leak repost</title>
      <link>https://example.com/ya-registrada</link>
      <pubDate>Tue, 22 Dec 2026 12:00:00 GMT</pubDate>
      <description>Combo list circulating on Telegram.</description>
    </item>
    <item>
      <title>Ransomware hits hospital in Cuenca, Spain</title>
      <link>https://example.com/spain</link>
      <pubDate>Mon, 21 Dec 2026 12:00:00 GMT</pubDate>
      <description>Hospital in Cuenca, Castilla-La Mancha, España.</description>
    </item>
  </channel></rss>`

  const parsedRss = parseFeedXml(rssSample)
  if (parsedRss.length !== 3) throw new Error(`Se esperaban 3 items RSS, se obtuvieron ${parsedRss.length}`)

  const fuenteBsky = fuentes[0]
  const ev0 = evaluarItemRss(parsedRss[0], fuenteBsky, registroMock)
  const ev1 = evaluarItemRss(parsedRss[1], fuenteBsky, registroMock)
  const ev2 = evaluarItemRss(parsedRss[2], fuenteBsky, registroMock)

  if (!ev0.relevante || ev0.nivelSugerido !== 'reivindicado') {
    throw new Error('Falló clasificación del ítem válido de Ecuador')
  }
  if (
    !ev1.banderasRojas.includes('possible_stealer_log') ||
    !ev1.banderasRojas.includes('possible_recycled_dump') ||
    !ev1.urlRegistrada
  ) {
    throw new Error('Falló detección de banderas rojas o dedup por URL')
  }
  if (ev2.relevante) {
    throw new Error('Falló exclusión de falso positivo (Cuenca, España)')
  }

  // Gap 1: Sinónimos españoles ("ataque cibernético", "ataque informático", "hackean")
  const fuenteGnews = fuentes.find((f) => f.id === 'gnews-ec-brechas')
  const evSinonimo1 = evaluarItemRss(
    {
      title: 'Registro Civil suspende emisión de cédulas tras ataque cibernético - Ecuavisa',
      description: '',
      link: 'https://news.google.com/rss/articles/rc-1',
      dateIso: '2026-12-27T23:00:00.000Z',
    },
    fuenteGnews,
    registroMock,
  )
  const evSinonimo2 = evaluarItemRss(
    {
      title: '¿Qué se sabe del ataque informático al Registro Civil de Ecuador? - El Comercio',
      description: '',
      link: 'https://news.google.com/rss/articles/rc-2',
      dateIso: '2026-12-28T01:00:00.000Z',
    },
    fuenteGnews,
    registroMock,
  )
  const evSinonimo3 = evaluarItemRss(
    {
      title: 'Hackean al Registro Civil de Ecuador: qué trámites están suspendidos - Vistazo',
      description: '',
      link: 'https://news.google.com/rss/articles/rc-3',
      dateIso: '2026-12-28T04:00:00.000Z',
    },
    fuenteGnews,
    registroMock,
  )
  if (!evSinonimo1.relevante || !evSinonimo2.relevante || !evSinonimo3.relevante) {
    throw new Error('Falló detección de sinónimos españoles (ataque cibernético / informático / hackean)')
  }

  // Gap 2: Fuente EN threat intel (SOCRadar / darkforums)
  const fuenteGnewsEn = fuentes.find((f) => f.id === 'gnews-en-ec-breaches')
  const evEnDarkweb = evaluarItemRss(
    {
      title: "Alleged Breach of Ecuador's Civil Registry Exposes 16.7 Million Faces on darkforums - SOCRadar",
      description: '',
      link: 'https://socradar.io/blog/ecuador-civil-registry-ebay-ibuypower-mouser/',
      dateIso: '2026-12-28T08:00:00.000Z',
    },
    fuenteGnewsEn,
    registroMock,
  )
  if (!evEnDarkweb.relevante || evEnDarkweb.entidadClave !== 'registrocivil') {
    throw new Error('Falló detección o extracción de entidad en fuente EN threat intel')
  }

  // Gap 3: Agrupación multi-medio (4 artículos sobre Registro Civil en 3 días -> 1 solo cluster con 3 fuentesAdicionales)
  const agrupados = agruparSenales([evSinonimo1, evSinonimo2, evSinonimo3, evEnDarkweb])
  if (agrupados.length !== 1 || agrupados[0].fuentesAdicionales.length !== 3) {
    throw new Error(`Falló clustering multi-medio: se esperaba 1 cluster con 3 adicionales, se obtuvo ${agrupados.length}`)
  }

  // Falsos positivos extranjeros
  const evGnewsFalsoPos = evaluarItemRss(
    {
      title: 'Ciberataque masivo paraliza banca digital de Portugal - Panorama Ecuador',
      description: 'Panorama Ecuador',
      link: 'https://news.google.com/rss/articles/test-fp',
      dateIso: '2026-12-22T20:00:00.000Z',
    },
    fuenteGnews,
    registroMock,
  )
  const evRcExtranjero = evaluarItemRss(
    {
      title: 'Ataque informático afecta al Registro Civil de Chile - Medio',
      description: '',
      link: 'https://news.google.com/rss/articles/test-cl',
      dateIso: '2026-12-28T08:00:00.000Z',
    },
    fuenteGnews,
    registroMock,
  )
  if (evGnewsFalsoPos.relevante || evRcExtranjero.relevante) {
    throw new Error('Falló exclusión de falsos positivos extranjeros')
  }

  const fuenteSpdp = fuentes.find((f) => f.id === 'rss-spdp')
  const evSpdpOnu = evaluarItemRss(
    {
      title: 'La SPDP expone ante la Relatora Especial de la ONU los avances de Ecuador en protección de datos personales',
      description: 'Reunión institucional sobre la LOPDP en Ginebra.',
      link: 'https://www.spdp.gob.ec/onu-avances/',
      dateIso: '2026-12-14T19:45:00.000Z',
    },
    fuenteSpdp,
    registroMock,
  )
  if (evSpdpOnu.relevante) {
    throw new Error('Falló filtro estricto de SPDP para comunicados sin sanción ni brecha')
  }

  const fuenteLopdp = fuentes.find((f) => f.id === 'gnews-ec-lopdp-avisos')
  const evLopdpSaludsa = evaluarItemRss(
    {
      title: 'Saludsa informa sobre acceso a datos personales no autorizado - Medio',
      description: '',
      link: 'https://news.google.com/rss/articles/test-lopdp-saludsa',
      dateIso: '2026-12-24T15:00:00.000Z',
    },
    fuenteLopdp,
    registroMock,
  )
  if (!evLopdpSaludsa.relevante || evLopdpSaludsa.entidadClave !== 'saludsa') {
    throw new Error('Falló detección de aviso LOPDP corporativo (Saludsa / acceso no autorizado)')
  }

  console.log(
    'Self-test OK: parser RSS/Atom, sinónimos ES, avisos LOPDP, EN threat-intel, clustering multi-medio, falsos positivos, SPDP estricto y banderas rojas verificados.',
  )
}

function imprimirTabla(resultados, senales, totalSinAgrupar) {
  const filas = resultados.map((r) => ({
    Fuente: r.fuente.id,
    Cat: r.fuente.categoria,
    Estado: r.status,
    'Lat(ms)': r.latencyMs,
    Total: r.totalItems,
    'EC+Brecha': r.relevantes.length,
    'Último(h)': r.newestAgeHours ?? '-',
    'Ventana(h)': r.windowSpanHours ?? '-',
  }))
  console.table(filas)

  const errores = resultados.filter((r) => !r.ok)
  if (errores.length) {
    console.log('\nFuentes con error:')
    for (const e of errores) console.log(`- [${e.fuente.id}] ${e.error}`)
  }

  console.log(
    `\nResumen RSS ($0/mes): ${resultados.filter((r) => r.ok).length}/${resultados.length} fuentes activas | ` +
      `${resultados.reduce((s, r) => s + r.totalItems, 0)} ítems totales | ` +
      `${totalSinAgrupar} menciones -> ${senales.length} incidentes agrupados.\n`,
  )
  for (const [idx, item] of senales.entries()) {
    const fecha = item.dateIso ? item.dateIso.slice(0, 10) : 'sin-fecha'
    const extra = item.fuentesAdicionales.length ? ` (+${item.fuentesAdicionales.length} fuentes)` : ''
    const ent = item.entidadClave ? ` | entidad=${item.entidadClave}` : ''
    console.log(`${idx + 1}. [${item.fuenteId}] (${fecha}) [${item.nivelSugerido}]${extra}${ent}`)
    console.log(`   ${item.title}`)
    if (item.link) console.log(`   ${item.link}`)
  }
}

async function main() {
  const args = process.argv.slice(2)
  if (args.includes('--self-test')) {
    ejecutarSelfTest()
    return
  }

  const __dirname = dirname(fileURLToPath(import.meta.url))
  chdir(resolve(__dirname, '..'))
  const { empresas, fuentes } = leerRegistro()
  const registro = {
    urlsRegistradas: new Set(fuentes.map((f) => f.url).filter(Boolean)),
    entidadesNorm: empresas.map((e) => ({ id: e.id, nombre: e.nombre, clave: normalizar(e.nombre) })),
  }

  const daysArg = args.find((a) => a.startsWith('--days='))
  const days = daysArg ? Number(daysArg.split('=')[1]) : 14
  const { resultados, senales, totalSinAgrupar } = await consultarFuentesRss({ registro, days })

  if (args.includes('--json')) {
    console.log(JSON.stringify({ timestamp: new Date().toISOString(), days, resultados, senales }, null, 2))
    return
  }
  imprimirTabla(resultados, senales, totalSinAgrupar)
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  main().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
