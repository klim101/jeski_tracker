import './globals.css'
import { ReactNode } from 'react'

export const metadata = {
  title: 'Timeline Tracker',
  description: 'Минималистичный планировщик в формате нотной тетради (PWA)',
  manifest: '/manifest.json',
  themeColor: '#111111',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body>
        {children}
      </body>
    </html>
  )
}
