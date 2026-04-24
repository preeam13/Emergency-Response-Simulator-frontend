import "./globals.css"
export const metadata = { title: "OpenEnv — Emergency Response Simulator", description: "Multi-Agent RL for emergency dispatch" }
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
