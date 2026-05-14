import { createContext, useContext, useState } from 'react'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [checkedIn, setCheckedIn]         = useState(true)
  const [notifications, setNotifications] = useState(4)
  const [chatOpen, setChatOpen]           = useState(false)
  const [notifOpen, setNotifOpen]         = useState(false)
  const [user]                            = useState({ name: 'Raj Kumar', initials: 'RK', role: 'HR Admin' })

  const toggleCheckIn      = () => setCheckedIn(p => !p)
  const clearNotifications = () => setNotifications(0)
  const toggleChat         = () => { setChatOpen(p => !p); setNotifOpen(false) }
  const toggleNotif        = () => { setNotifOpen(p => !p); setChatOpen(false) }

  return (
    <AppContext.Provider value={{ checkedIn, toggleCheckIn, notifications, clearNotifications, chatOpen, toggleChat, notifOpen, toggleNotif, user }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
