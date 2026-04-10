"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { getContacts, saveContacts } from "@/lib/storage"
import { Contact } from "@/types/contact"

export default function Home() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [tags, setTags] = useState("")
  const [search, setSearch] = useState("")

  useEffect(() => {
    setContacts(getContacts())
  }, [])

  const addContact = () => {
    if (!name || !phone) return

    const parsedTags = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)

    const newContact: Contact = {
      id: crypto.randomUUID(),
      name,
      phone,
      notes: [],
      tags: parsedTags,
      createdAt: new Date().toISOString(),
    }

    const updated = [...contacts, newContact]
    setContacts(updated)
    saveContacts(updated)

    setName("")
    setPhone("")
    setTags("")
  }

  const filteredContacts = contacts.filter((c) =>
    `${c.name} ${c.phone} ${c.tags?.join(" ")}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

const exportToCSV = () => {
  const rows = contacts.map((c) => [
    c.name || "",
    c.phone || "",
    c.email || "",
    (c.tags || []).join("|"),
  ])

  const csvContent =
    "Nombre,Telefono,Email,Tags\n" +
    rows.map((r) => r.join(",")).join("\n")

  const blob = new Blob([csvContent], { type: "text/csv" })
  const url = URL.createObjectURL(blob)

  const a = document.createElement("a")
  a.href = url
  a.download = "contactos.csv"
  a.click()
}
const importFromCSV = (file: File) => {
  const reader = new FileReader()

  reader.onload = (e) => {
    const text = e.target?.result as string

    const lines = text
      .split("\n")
      .slice(1)
      .filter(Boolean)

    const imported = lines.map((line) => {
      const [name, phone, email, tags] = line.split(",")

      return {
        id: crypto.randomUUID(),
        name: name?.trim() || "",
        phone: phone?.trim() || "",
        email: email?.trim() || "",
        tags: tags ? tags.split("|").map(t => t.trim()) : [],
        notes: [], // 👈 siempre vacío
        createdAt: new Date().toISOString(),
      }
    })

    const updated = [...contacts, ...imported]
    setContacts(updated)
    localStorage.setItem("contacts", JSON.stringify(updated))
  }

  reader.readAsText(file)
}
  return (
    <main className="p-6 max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Agenda CRM</h1>
      <input
  type="file"
  accept=".csv"
  onChange={(e) => {
    const file = e.target.files?.[0]
    if (file) importFromCSV(file)
  }}
/>
<div className="flex gap-2">
  <button
    onClick={exportToCSV}
    className="bg-gray-800 text-white px-3 py-2 text-sm"
  >
    Exportar CSV
  </button>

  <label className="bg-gray-200 px-3 py-2 text-sm cursor-pointer">
    Importar CSV
    <input
      type="file"
      accept=".csv"
      onChange={(e) => {
        const file = e.target.files?.[0]
        if (file) importFromCSV(file)
      }}
      className="hidden"
    />
  </label>
</div>
      {/* BUSCADOR */}
      <input
        className="border p-2 w-full"
        placeholder="Buscar contacto..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* FORM */}
      <div className="flex flex-col gap-2">
        <input
          className="border p-2"
          placeholder="Nombre"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          className="border p-2"
          placeholder="Teléfono"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <input
          className="border p-2"
          placeholder="Etiquetas (ej: cliente, urgente)"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />

        <button
          onClick={addContact}
          className="bg-black text-white py-2"
        >
          Agregar contacto
        </button>
      </div>

      {/* LISTA */}
      <div className="space-y-2">
        {filteredContacts.map((c) => (
          <Link key={c.id} href={`/contact/${c.id}`}>
            <div className="border p-3 flex justify-between items-center cursor-pointer hover:bg-gray-50">
              <div>
                <p className="font-semibold">{c.name}</p>
                <p className="text-sm text-gray-500">{c.phone}</p>

                {/* TAGS */}
                <div className="flex gap-1 mt-1 flex-wrap">
                  {c.tags?.map((tag, i) => (
                    <span
                      key={i}
                      className="text-xs bg-gray-200 px-2 py-0.5 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* BOTÓN WHATSAPP */}
              <button
                onClick={(e) => {
                  e.preventDefault()
                  window.open(`https://wa.me/${c.phone}`, "_blank")
                }}
                className="text-sm bg-green-500 text-white px-3 py-1"
              >
                WhatsApp
              </button>
            </div>
          </Link>
        ))}
      </div>
    </main>
  )
}