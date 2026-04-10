const KEY = "contacts"

export const getContacts = () => {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(KEY)
  return data ? JSON.parse(data) : []
}

export const saveContacts = (contacts: any[]) => {
  localStorage.setItem(KEY, JSON.stringify(contacts))
}