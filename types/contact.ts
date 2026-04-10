export type Note = {
  id: string
  content: string
  createdAt: string
}
export type Reminder = {
  id: string
  date: string
}


export type Contact = {
  id: string
  name: string
  phone: string
  email?: string
  tags: string[]
  notes: Note[]
  createdAt: string
}