import { useMemo, useState } from 'react'
import './App.css'
import { postSecureCheckout } from './lib/api'
import { sanitizeHTML, sanitizeText, sanitizeURL } from './utils/sanitize'

function App() {
  const [rawInput, setRawInput] = useState('')
  const [urlInput, setUrlInput] = useState('https://example.com/profile')
  const [status, setStatus] = useState('')

  const cleanText = useMemo(() => sanitizeText(rawInput), [rawInput])
  const cleanHtml = useMemo(() => sanitizeHTML(rawInput), [rawInput])
  const cleanUrl = useMemo(() => sanitizeURL(urlInput), [urlInput])

  const submitCheckout = async () => {
    setStatus('Sending protected request...')
    try {
      const response = await postSecureCheckout({ notes: cleanText })
      setStatus(`Checkout status: ${response.message}`)
    } catch {
      setStatus('Checkout failed. Confirm backend is running on port 4000.')
    }
  }

  return (
    <main className="layout">
      <header>
        <p className="eyebrow">CLIENT-SEC Demo</p>
        <h1>Secure Client-Side Web App</h1>
        <p className="intro">
          This app demonstrates secure input handling, policy enforcement, and
          runtime monitoring.
        </p>
      </header>

      <section className="card">
        <h2>Layer 2: Input Validation & Sanitization</h2>
        <label htmlFor="text-input">User Input</label>
        <textarea
          id="text-input"
          rows={6}
          value={rawInput}
          onChange={(event) => setRawInput(event.target.value)}
          placeholder="Try a payload like <img src=x onerror=alert(1)>"
        />

        <div className="preview-grid">
          <div>
            <h3>Sanitized Text Output</h3>
            <p>{cleanText || 'No input yet.'}</p>
          </div>
          <div>
            <h3>Sanitized HTML Output</h3>
            <div dangerouslySetInnerHTML={{ __html: cleanHtml }} />
          </div>
        </div>
      </section>

      <section className="card">
        <h2>Layer 3: URL Sanitization</h2>
        <label htmlFor="url-input">Profile URL</label>
        <input
          id="url-input"
          type="text"
          value={urlInput}
          onChange={(event) => setUrlInput(event.target.value)}
          placeholder="https://example.com"
        />
        <p className="url-result">
          Sanitized URL:{' '}
          {cleanUrl ? (
            <a href={cleanUrl} rel="noreferrer" target="_blank">
              {cleanUrl}
            </a>
          ) : (
            'Blocked unsafe URL'
          )}
        </p>
      </section>

      <section className="card">
        <h2>Layer 3: CSRF-Protected Request</h2>
        <button type="button" onClick={submitCheckout}>
          Send Secure Checkout Request
        </button>
        <p className="status">{status || 'No request sent yet.'}</p>
      </section>

      <section className="card compact">
        <h2>Runtime Notes</h2>
        <ul>
          <li>Prototype chain protection initializes at startup.</li>
          <li>Cookie and storage access is monitored in production.</li>
          <li>Dynamic code execution is blocked by runtime guardrails.</li>
        </ul>
      </section>
    </main>
  )
}

export default App
