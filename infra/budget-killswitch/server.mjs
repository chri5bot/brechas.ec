import http from 'node:http'

const PORT = Number(process.env.PORT) || 8080
const TARGET_PROJECT = process.env.TARGET_PROJECT || 'phrasal-gift-6tpdm'
const TARGET_REGION = process.env.TARGET_REGION || 'us-east1'
const TARGET_SERVICE = process.env.TARGET_SERVICE || 'brechas-ec'
const HARD_LIMIT_USD = Number(process.env.HARD_LIMIT_USD) || 5
const PUBLIC_MEMBERS = new Set(['allUsers', 'allAuthenticatedUsers'])

async function getAccessToken() {
  const res = await fetch(
    'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token',
    { headers: { 'Metadata-Flavor': 'Google' } },
  )
  if (!res.ok) {
    throw new Error(`Metadata token request failed: HTTP ${res.status}`)
  }
  const json = await res.json()
  return json.access_token
}

async function pausePublicAccess() {
  const token = await getAccessToken()
  const baseUrl = `https://run.googleapis.com/v2/projects/${TARGET_PROJECT}/locations/${TARGET_REGION}/services/${TARGET_SERVICE}`
  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  }

  const getRes = await fetch(`${baseUrl}:getIamPolicy`, { headers })
  if (!getRes.ok) {
    throw new Error(`getIamPolicy failed: HTTP ${getRes.status} ${await getRes.text()}`)
  }
  const policy = await getRes.json()
  const bindings = Array.isArray(policy.bindings) ? policy.bindings : []

  let removed = false
  const nextBindings = []
  for (const binding of bindings) {
    if (binding.role !== 'roles/run.invoker' || !Array.isArray(binding.members)) {
      nextBindings.push(binding)
      continue
    }
    const filtered = binding.members.filter((m) => !PUBLIC_MEMBERS.has(m))
    if (filtered.length !== binding.members.length) removed = true
    if (filtered.length > 0) {
      nextBindings.push({ ...binding, members: filtered })
    }
  }

  if (!removed) {
    return { action: 'already_paused' }
  }

  const nextPolicy = {
    ...policy,
    bindings: nextBindings,
  }
  const setRes = await fetch(`${baseUrl}:setIamPolicy`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ policy: nextPolicy }),
  })
  if (!setRes.ok) {
    throw new Error(`setIamPolicy failed: HTTP ${setRes.status} ${await setRes.text()}`)
  }
  return { action: 'paused' }
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = ''
    req.setEncoding('utf8')
    req.on('data', (chunk) => {
      raw += chunk
      if (raw.length > 256 * 1024) {
        reject(new Error('Payload too large'))
        req.destroy()
      }
    })
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {})
      } catch (err) {
        reject(err)
      }
    })
    req.on('error', reject)
  })
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ ok: true, target: TARGET_SERVICE, limitUsd: HARD_LIMIT_USD }))
    return
  }

  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Method Not Allowed' }))
    return
  }

  try {
    const envelope = await readJsonBody(req)
    const encoded = envelope?.message?.data
    if (!encoded || typeof encoded !== 'string') {
      console.warn('Ignored request without Pub/Sub message.data')
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ status: 'ignored_no_data' }))
      return
    }

    const alert = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'))
    const costAmount = Number(alert.costAmount ?? 0)
    const budgetAmount = Number(alert.budgetAmount ?? HARD_LIMIT_USD)
    const threshold = Number(alert.alertThresholdExceeded ?? 0)
    const currency = String(alert.currencyCode || 'USD')
    const effectiveLimit = Math.min(budgetAmount, HARD_LIMIT_USD)
    const shouldPause = costAmount >= effectiveLimit || threshold >= 1.0

    console.log(
      JSON.stringify({
        event: 'budget_notification',
        budgetDisplayName: alert.budgetDisplayName || null,
        costAmount,
        budgetAmount,
        effectiveLimit,
        threshold,
        currency,
        shouldPause,
      }),
    )

    if (!shouldPause) {
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ status: 'within_budget', costAmount, effectiveLimit }))
      return
    }

    const result = await pausePublicAccess()
    console.warn(
      JSON.stringify({
        event: 'killswitch_executed',
        target: `${TARGET_PROJECT}/${TARGET_REGION}/${TARGET_SERVICE}`,
        costAmount,
        effectiveLimit,
        currency,
        result,
      }),
    )

    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ status: result.action, costAmount, effectiveLimit }))
  } catch (err) {
    console.error('Kill-switch error:', err)
    res.writeHead(500, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Internal Server Error' }))
  }
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`budget-killswitch listening on port ${PORT} (target=${TARGET_SERVICE}, limit=$${HARD_LIMIT_USD})`)
})
