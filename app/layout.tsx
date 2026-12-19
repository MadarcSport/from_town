import '../style.css'
import type { ReactNode } from 'react'

export const metadata = { title: 'FROM — Town Atlas', description: 'An unofficial interactive 3D map of the town in FROM.' }

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>
}