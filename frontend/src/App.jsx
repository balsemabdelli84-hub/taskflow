import { useEffect, useState } from 'react'

const API = '/api/tasks'

export default function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [editId, setEditId] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [error, setError] = useState('')

  async function request(url, method = 'GET', body) {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    })
    if (!res.ok) throw new Error('Erreur ' + res.status)
    return res.status === 204 ? null : res.json()
  }

  async function run(action) {
    try {
      if (action) await action()
      setTasks(await request(API))
      setError('')
    } catch (e) {
      setError(e.message)
    }
  }

  useEffect(() => { run() }, [])

  function add(e) {
    e.preventDefault()
    if (!title.trim()) return
    run(async () => { await request(API, 'POST', { title }); setTitle('') })
  }

  const update = (t, changes) =>
    request(`${API}/${t.id}`, 'PUT', { title: t.title, done: t.done, ...changes })

  function save(e, t) {
    e.preventDefault()
    if (!editTitle.trim()) return
    run(async () => { await update(t, { title: editTitle }); setEditId(null) })
  }

  return (
    <main>
      <img className="banner" src="/banner.svg" alt="Bannière TaskFlow" /><h1>TaskFlow</h1>
      <p>{tasks.filter(t => t.done).length} / {tasks.length} tâches terminées</p><progress value={tasks.filter(t => t.done).length} max={tasks.length || 1} />
      <form onSubmit={add}>
        <input value={title} onChange={e => setTitle(e.target.value)}
          placeholder="Nouvelle tâche" maxLength={200} />
        <button>Ajouter</button>
      </form>
      {error && <p className="error">{error}</p>}
      <ul>
        {tasks.map(t => (
          <li key={t.id}>
            <input type="checkbox" checked={t.done}
              onChange={() => run(() => update(t, { done: !t.done }))} />
            {editId === t.id ? (
              <form onSubmit={e => save(e, t)}>
                <input value={editTitle} maxLength={200}
                  onChange={e => setEditTitle(e.target.value)} />
                <button>Enregistrer</button>
              </form>
            ) : (
              <>
                <span className={t.done ? 'done' : ''}>{t.title}</span>
                <button onClick={() => { setEditId(t.id); setEditTitle(t.title) }}>Modifier</button>
              </>
            )}
            <button className="delete"
              onClick={() => run(() => request(`${API}/${t.id}`, 'DELETE'))}>Supprimer</button>
          </li>
        ))}
      </ul>
    </main>
  )
}
