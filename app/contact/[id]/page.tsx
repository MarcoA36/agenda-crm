"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

type Note = {
  id: string
  content: string
  createdAt: string
}

type Contact = {
  id: string
  name: string
  phone: string
  email?: string
  tags: string[]
  notes: Note[]
  createdAt: string
}

export default function ContactPage() {
  const { id } = useParams()
  const router = useRouter()

  const [contacts, setContacts] = useState<Contact[]>([])
  const [contact, setContact] = useState<Contact | null>(null)

  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<Contact | null>(null)

  const [newNote, setNewNote] = useState("")
  const [message, setMessage] = useState("")

  // 🔄 cargar contactos
  useEffect(() => {
    const stored = localStorage.getItem("contacts")
    if (stored) {
    //   const parsed = JSON.parse(stored)
    const parsed = JSON.parse(stored)

const normalized = parsed.map((c: any) => ({
  ...c,
  tags: c.tags || [],
  notes: c.notes || [],
}))

setContacts(normalized)
    //   setContacts(parsed)

      const found = parsed.find((c: Contact) => c.id === id)
      if (found) {
        setContact(found)
        setForm(found)
      }
    }
  }, [id])

  const saveAll = (updated: Contact[]) => {
    setContacts(updated)
    localStorage.setItem("contacts", JSON.stringify(updated))
  }

  // 💾 guardar contacto editado
  const saveContact = () => {
    if (!form) return

    const updated = contacts.map((c) =>
      c.id === form.id ? form : c
    )

    saveAll(updated)
    setContact(form)
    setEditing(false)
  }

  // 🗑️ eliminar contacto
  const deleteContact = () => {
    if (!contact) return

    const updated = contacts.filter((c) => c.id !== contact.id)
    saveAll(updated)
    router.push("/")
  }

  // 📝 agregar nota
  const addNote = () => {
    if (!newNote.trim() || !contact) return

    const note: Note = {
      id: crypto.randomUUID(),
      content: newNote,
      createdAt: new Date().toISOString(),
    }

    const updatedContact = {
      ...contact,
      notes: [...contact.notes, note],
    }

    const updated = contacts.map((c) =>
      c.id === contact.id ? updatedContact : c
    )

    saveAll(updated)
    setContact(updatedContact)
    setNewNote("")
  }

  // 🗑️ eliminar nota
  const deleteNote = (noteId: string) => {
    if (!contact) return

    const updatedContact = {
      ...contact,
      notes: contact.notes.filter((n) => n.id !== noteId),
    }

    const updated = contacts.map((c) =>
      c.id === contact.id ? updatedContact : c
    )

    saveAll(updated)
    setContact(updatedContact)
  }

  // 📲 WhatsApp
  const sendWhatsApp = () => {
    if (!contact) return
    const url = `https://wa.me/${contact.phone}?text=${encodeURIComponent(message)}`
    window.open(url, "_blank")
  }

  // 📧 Email
  const sendEmail = () => {
    if (!contact?.email) return
    const url = `mailto:${contact.email}?body=${encodeURIComponent(message)}`
    window.open(url, "_blank")
  }

  if (!contact || !form) return <p className="p-4">Cargando...</p>

  return (
    <div className="p-4 max-w-xl mx-auto space-y-6">
      {/* 🔙 */}
      <button onClick={() => router.push("/")}>
        ← Volver
      </button>

      {/* 👤 CONTACTO */}
      <div className="border p-4 rounded space-y-3">
        {editing ? (
          <>
            <input
              className="w-full border p-2"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
            />

            <input
              className="w-full border p-2"
              value={form.phone}
              onChange={(e) =>
                setForm({ ...form, phone: e.target.value })
              }
            />

            <input
              className="w-full border p-2"
              placeholder="Email"
              value={form.email || ""}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
            />

            <div className="flex gap-2">
              <button
                onClick={saveContact}
                className="bg-green-600 text-white px-3 py-2"
              >
                Guardar
              </button>

              <button onClick={() => setEditing(false)}>
                Cancelar
              </button>
            </div>
          </>
        ) : (
          <>
            <h1 className="text-xl font-bold">{contact.name}</h1>
            <p>{contact.phone}</p>
            {contact.email && <p>{contact.email}</p>}

            <div className="flex gap-2 flex-wrap">
              {(contact.tags || []).map((t) => (
                <span
                  key={t}
                  className="bg-gray-200 px-2 py-1 text-xs"
                >
                  {t}
                </span>
              ))}
            </div>

            <div className="flex gap-2">
              <button onClick={() => setEditing(true)}>
                Editar
              </button>

              <button
                onClick={deleteContact}
                className="text-red-600"
              >
                Eliminar
              </button>
            </div>
          </>
        )}
      </div>

      {/* 💬 MENSAJE */}
      <div className="border p-4 rounded space-y-2">
        <textarea
          className="w-full border p-2"
          placeholder="Escribí un mensaje..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />

        <div className="flex gap-2">
          <button
            onClick={sendWhatsApp}
            className="bg-green-500 text-white px-3 py-2"
          >
            WhatsApp
          </button>

          {contact.email && (
            <button
              onClick={sendEmail}
              className="bg-blue-500 text-white px-3 py-2"
            >
              Email
            </button>
          )}
        </div>
      </div>

      {/* 📝 NOTAS */}
      <div className="border p-4 rounded space-y-3">
        <h2 className="font-semibold">Notas</h2>

        <div className="space-y-2">
          {contact.notes.map((n) => (
            <div
              key={n.id}
              className="border p-2 flex justify-between"
            >
              <span>{n.content}</span>
              <button
                onClick={() => deleteNote(n.id)}
                className="text-red-500 text-sm"
              >
                x
              </button>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            className="border p-2 flex-1"
            placeholder="Nueva nota"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
          />

          <button
            onClick={addNote}
            className="bg-black text-white px-3"
          >
            +
          </button>
        </div>
      </div>
    </div>
  )
}