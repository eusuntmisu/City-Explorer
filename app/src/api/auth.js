const API_URL = 'http://localhost:3000/api/auth'

async function trimite(cale, email, parola) {
  const response = await fetch(`${API_URL}/${cale}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, parola }),
  })

  const corp = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(corp.eroare ?? `Serverul a raspuns cu ${response.status}`)
  }

  return corp
}

export function inregistrare(email, parola) {
  return trimite('inregistrare', email, parola)
}

export function autentificare(email, parola) {
  return trimite('autentificare', email, parola)
}
