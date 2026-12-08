import { useEffect, useState } from 'react'
import { getDestinatii, postDestinatie, patchVizitat, stergeDestinatie } from './api/destinatii.js'
import { getNevizitate, totalZile } from './utils/destinatii.js'
import { citesteSesiune, scrieSesiune, stergeSesiune } from './sesiune.js'
import ListaDestinatii from './components/ListaDestinatii.jsx'
import FormularDestinatie from './components/FormularDestinatie.jsx'
import Rezumat from './components/Rezumat.jsx'
import Cautare from './components/Cautare.jsx'
import PanouStatistici from './components/PanouStatistici.jsx'
import PaginaAutentificare from './components/PaginaAutentificare.jsx'
import BaraCont from './components/BaraCont.jsx'
import './App.css'

function explica(error) {
  if (error.message.includes('401')) {
    return 'Serverul a refuzat operatia: sesiunea nu este valabila.'
  }

  return `Operatia nu a reusit: ${error.message}`
}

export default function App() {
  const [destinatii, setDestinatii] = useState([])
  const [incarcare, setIncarcare] = useState(true)
  const [eroare, setEroare] = useState(null)
  const [seTrimite, setSeTrimite] = useState(false)
  const [cautare, setCautare] = useState('')
  const [sesiune, setSesiune] = useState(citesteSesiune)
  const [mesajOperatie, setMesajOperatie] = useState(null)

  // Ex. 1b: initial load, empty dependency list -> runs once per mount
  useEffect(() => {
    async function incarca() {
      try {
        const date = await getDestinatii()
        setDestinatii(date)
      } catch (error) {
        setEroare(error.message)
      } finally {
        setIncarcare(false)
      }
    }

    incarca()
  }, [])

  function schimbaSesiune(noua) {
    if (noua) {
      scrieSesiune(noua)
    } else {
      stergeSesiune()
    }
    setSesiune(noua)
    setMesajOperatie(null)
  }

  function handleIntrare(token, email) {
    schimbaSesiune({ rol: 'utilizator', email, token })
  }

  function handleVizitator() {
    schimbaSesiune({ rol: 'vizitator' })
  }

  function handleIesire() {
    schimbaSesiune(null)
  }

  // Ex. 1c: PATCH first, then replace with the object returned by the server
  async function handleToggle(id) {
    const destinatie = destinatii.find((d) => d.id === id)

    try {
      const salvata = await patchVizitat(id, !destinatie.vizitat, sesiune.token)
      setDestinatii((curent) => curent.map((d) => (d.id === id ? salvata : d)))
      setMesajOperatie(null)
    } catch (error) {
      setMesajOperatie(explica(error))
    }
  }

  // Ex. 2c: returns true on success so the form knows when to clear itself
  async function handleAdd(destinatie) {
    setSeTrimite(true)

    try {
      const salvata = await postDestinatie(destinatie, sesiune.token)
      setDestinatii((curent) => [...curent, salvata])
      setMesajOperatie(null)
      return true
    } catch (error) {
      setMesajOperatie(explica(error))
      return false
    } finally {
      setSeTrimite(false)
    }
  }

  async function handleSterge(id) {
    try {
      await stergeDestinatie(id, sesiune.token)
      setDestinatii((curent) => curent.filter((d) => d.id !== id))
      setMesajOperatie(null)
    } catch (error) {
      setMesajOperatie(explica(error))
    }
  }

  if (!sesiune) {
    return <PaginaAutentificare onIntrare={handleIntrare} onVizitator={handleVizitator} />
  }

  if (incarcare) {
    return (
      <main>
        <h1>City Explorer</h1>
        <p className="stare">Se incarca destinatiile...</p>
      </main>
    )
  }

  if (eroare) {
    return (
      <main>
        <h1>City Explorer</h1>
        <p className="stare eroare">Nu am putut incarca datele: {eroare}</p>
      </main>
    )
  }

  const autentificat = sesiune.rol === 'utilizator'

  // Ex. 3b: only the displayed list is filtered; the summary uses the full state
  const text = cautare.trim().toLowerCase()
  const afisate = destinatii.filter(
    (d) => d.oras.toLowerCase().includes(text) ||
      d.tara.toLowerCase().includes(text),
  )
  const nevizitate = getNevizitate(destinatii)

  // Ex. 3c: two different empty states (figure 7), checked in this order
  let continut
  if (destinatii.length === 0) {
    continut = (
      <p className="gol">Nu exista nicio destinatie. Adauga prima din formular.</p>
    )
  } else if (afisate.length === 0) {
    continut = <p className="gol">Niciun rezultat pentru „{cautare.trim()}”.</p>
  } else {
    continut = (
      <ListaDestinatii
        destinatii={afisate}
        onToggle={handleToggle}
        onSterge={handleSterge}
        autentificat={autentificat}
      />
    )
  }

  return (
    <main>
      <h1>City Explorer</h1>
      <BaraCont sesiune={sesiune} onIesire={handleIesire} />
      {mesajOperatie && <p className="stare eroare">{mesajOperatie}</p>}
      <Rezumat
        total={destinatii.length}
        nevizitate={nevizitate.length}
        zile={totalZile(nevizitate)}
      />
      {autentificat ? (
        <FormularDestinatie onAdd={handleAdd} seTrimite={seTrimite} />
      ) : (
        <p className="doar-citire">
          Esti vizitator. Intra in cont ca sa adaugi, sa marchezi sau sa stergi destinatii.
        </p>
      )}
      <Cautare valoare={cautare} onChange={setCautare} />
      <PanouStatistici />
      {continut}
    </main>
  )
}
