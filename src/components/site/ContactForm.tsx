'use client'

import { useState } from 'react'

export function ContactForm({ phone, telHref }: { phone: string; telHref: string }) {
  const [sent, setSent] = useState(false)
  return (
    <form
      className="form-card"
      onSubmit={(e) => {
        e.preventDefault()
        setSent(true)
      }}
    >
      <h2>Schreib uns</h2>
      <p>Fragen, Lob, Catering oder Vorbestellung für eine größere Gruppe? Wir melden uns schnellstmöglich.</p>
      <div className="form-row">
        <div className="field">
          <label htmlFor="cf-name">Name *</label>
          <input id="cf-name" name="name" required autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="cf-phone">Telefon</label>
          <input id="cf-phone" name="phone" type="tel" autoComplete="tel" />
        </div>
      </div>
      <div className="form-row">
        <div className="field">
          <label htmlFor="cf-email">E-Mail *</label>
          <input id="cf-email" name="email" type="email" required autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="cf-topic">Anliegen</label>
          <select id="cf-topic" name="topic" defaultValue="Allgemeine Frage">
            <option>Allgemeine Frage</option>
            <option>Vorbestellung / Gruppe</option>
            <option>Catering</option>
            <option>Feedback</option>
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="cf-msg">Nachricht *</label>
        <textarea id="cf-msg" name="message" required />
      </div>
      <label className="check">
        <input type="checkbox" required />
        <span>
          Ich bin einverstanden, dass meine Angaben zur Beantwortung meiner Anfrage verarbeitet werden. Details in der{' '}
          <a href="/datenschutz">Datenschutzerklärung</a>.
        </span>
      </label>
      <button type="submit" className="btn btn-primary">
        Nachricht senden
      </button>
      {sent && (
        <p className="form-notice" role="status">
          Das Kontaktformular wird gerade eingerichtet. Ruf uns bis dahin gerne an:{' '}
          <a href={telHref}>
            <strong>{phone}</strong>
          </a>
        </p>
      )}
    </form>
  )
}
