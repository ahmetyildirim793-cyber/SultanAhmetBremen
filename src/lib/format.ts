const fmt = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' })
export const euro = (n: number) => fmt.format(n)

export const telHref = (phone: string) => 'tel:+49' + phone.replace(/\D/g, '').replace(/^0/, '')

export const mapsHref = (street: string, zip: string, city: string, name?: string) =>
  'https://www.google.com/maps/dir/?api=1&destination=' +
  encodeURIComponent([name, street, `${zip} ${city}`].filter(Boolean).join(', '))
