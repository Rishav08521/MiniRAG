import "./globals.css"
import React from "react"

export const metadata = {
  title: "Mini RAG",
  description: "Tiny Retrieval-Augmented Generation app with citations",
}

export default function RootLayout({ children }:{ children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-neutral-50 text-neutral-900">
        <div className="max-w-4xl mx-auto p-6">
          <header className="mb-6">
            <h1 className="text-2xl font-bold">Mini RAG</h1>
            <p className="text-sm text-neutral-600">Paste text, ingest, then ask questions. Answers include inline citations.</p>
          </header>
          {children}
          <footer className="mt-12 text-xs text-neutral-500">
            Built for the ProcessVenue Mini-RAG assessment · MIT License
          </footer>
        </div>
      </body>
    </html>
  )
}
