import './globals.css'

export const metadata = {
  title: 'Dental Medrano — Cursos',
  description: 'Gestión de cursos y eventos',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
