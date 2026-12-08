import { useState } from 'react'

const VALORI_GOALE = { oras: '', tara: '', zile: '' }

// Ex. 2b: returns { field: message } for each invalid field; {} means valid
function valideaza(valori) {
  const erori = {}

  if (valori.oras.trim().length < 2) {
    erori.oras = 'Orasul are cel putin doua caractere.'
  }

  if (valori.tara.trim() === '') {
    erori.tara = 'Tara este obligatorie.'
  }

  const zile = Number(valori.zile)
  if (valori.zile === '' || !Number.isInteger(zile) || zile < 1 || zile > 30) {
    erori.zile = 'Numarul de zile este intre 1 si 30.'
  }

  return erori
}

export default function FormularDestinatie({ onAdd, seTrimite }) {
  // Ex. 2a: one state object, one onChange keyed by the input's name
  const [valori, setValori] = useState(VALORI_GOALE)
  const [erori, setErori] = useState({})

  function handleChange(event) {
    const { name, value } = event.target
    setValori((curent) => ({ ...curent, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const gasite = valideaza(valori)
    setErori(gasite)
    if (Object.keys(gasite).length > 0) {
      return
    }

    const ok = await onAdd({
      oras: valori.oras.trim(),
      tara: valori.tara.trim(),
      zile: Number(valori.zile),
      vizitat: false,
    })

    if (ok) {
      setValori(VALORI_GOALE)
    }
  }

  return (
    <form className="formular" onSubmit={handleSubmit} noValidate>
      <div className="camp">
        <input
          name="oras"
          placeholder="Oras"
          value={valori.oras}
          onChange={handleChange}
          className={erori.oras ? 'invalid' : ''}
        />
        {erori.oras && <p className="eroare-camp">{erori.oras}</p>}
      </div>

      <div className="camp">
        <input
          name="tara"
          placeholder="Tara"
          value={valori.tara}
          onChange={handleChange}
          className={erori.tara ? 'invalid' : ''}
        />
        {erori.tara && <p className="eroare-camp">{erori.tara}</p>}
      </div>

      <div className="camp">
        <input
          name="zile"
          type="number"
          placeholder="Zile"
          value={valori.zile}
          onChange={handleChange}
          className={erori.zile ? 'invalid' : ''}
        />
        {erori.zile && <p className="eroare-camp">{erori.zile}</p>}
      </div>

      <button type="submit" disabled={seTrimite}>
        {seTrimite ? 'Se trimite...' : 'Adauga'}
      </button>
    </form>
  )
}
