/** Hängendes Holzschild „KÖŞK“ – angelehnt an das Schild unter dem Logo auf der Frühstückskarte */
export function KoskSign({ size = 'md' }: { size?: 'sm' | 'md' }) {
  return (
    <span className={`kosk-sign kosk-sign--${size}`} role="img" aria-label="Köşk">
      <span className="kosk-chain" aria-hidden="true" />
      <span className="kosk-board" aria-hidden="true">
        KÖŞK
      </span>
    </span>
  )
}
