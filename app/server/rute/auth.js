import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { pool } from '../db.js'

const router = Router()

router.post('/inregistrare', async (req, res) => {
  const { email, parola } = req.body ?? {}

  if (typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ eroare: 'Emailul lipseste sau nu contine @.' })
  }
  if (typeof parola !== 'string' || parola.length < 8) {
    return res.status(400).json({ eroare: 'Parola trebuie sa aiba cel putin 8 caractere.' })
  }

  const emailCurat = email.trim().toLowerCase()
  const parolaHash = await bcrypt.hash(parola, 10)

  try {
    const [rezultat] = await pool.query(
      'INSERT INTO utilizatori (email, parola_hash) VALUES (?, ?)',
      [emailCurat, parolaHash],
    )

    res.status(201).json({ id: String(rezultat.insertId), email: emailCurat })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ eroare: 'Exista deja un cont cu acest email.' })
    }
    throw error
  }
})

const ESEC = { eroare: 'Email sau parola gresite.' }

router.post('/autentificare', async (req, res) => {
  const { email, parola } = req.body ?? {}

  if (typeof email !== 'string' || typeof parola !== 'string') {
    return res.status(401).json(ESEC)
  }

  const [randuri] = await pool.query(
    'SELECT id, email, parola_hash FROM utilizatori WHERE email = ?',
    [email.trim().toLowerCase()],
  )
  const utilizator = randuri[0]

  const corecta = utilizator !== undefined &&
    await bcrypt.compare(parola, utilizator.parola_hash)

  if (!corecta) {
    return res.status(401).json(ESEC)
  }

  const token = jwt.sign(
    { sub: String(utilizator.id), email: utilizator.email },
    process.env.JWT_SECRET,
    { expiresIn: '2h' },
  )

  res.json({ token, email: utilizator.email })
})

export default router
