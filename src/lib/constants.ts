// Allergen- und Zusatzstoff-Kennzeichnung nach LMIV / ZZulV
export const ALLERGENS = [
  { value: 'a', label: 'Glutenhaltiges Getreide' },
  { value: 'b', label: 'Krebstiere' },
  { value: 'c', label: 'Eier' },
  { value: 'd', label: 'Fisch' },
  { value: 'e', label: 'Erdnüsse' },
  { value: 'f', label: 'Milch und Laktose' },
  { value: 'g', label: 'Schalenfrüchte (Baumnüsse)' },
  { value: 'h', label: 'Lupine' },
  { value: 'i', label: 'Weichtiere' },
  { value: 'j', label: 'Sellerie' },
  { value: 'k', label: 'Senf' },
  { value: 'l', label: 'Sesamsamen' },
  { value: 'm', label: 'Schwefeldioxid und Sulfite' },
  { value: 'n', label: 'Sojabohnen' },
] as const

export const ADDITIVES = [
  { value: '1', label: 'mit Konservierungsstoff(en)' },
  { value: '2', label: 'chininhaltig' },
  { value: '3', label: 'mit Phosphat' },
  { value: '4', label: 'mit Antioxidationsmittel' },
  { value: '5', label: 'geschwefelt' },
  { value: '6', label: 'koffeinhaltig' },
  { value: '7', label: 'mit Farbstoff(en)' },
  { value: '8', label: 'mit Süßungsmittel(n)' },
  { value: '9', label: 'mit Geschmacksverstärker(n)' },
  { value: '10', label: 'geschwärzt' },
  { value: '11', label: 'mit Säuerungsmittel(n)' },
  { value: '12', label: 'mit Stabilisator(en)' },
] as const

export const BADGES = [
  { value: 'vegetarian', label: 'Vegetarisch' },
  { value: 'spicy', label: 'Scharf' },
  { value: 'homemade', label: 'Hausgemacht' },
  { value: 'new', label: 'Neu' },
] as const

export const WEEKDAYS = [
  { value: 'mon', label: 'Montag' },
  { value: 'tue', label: 'Dienstag' },
  { value: 'wed', label: 'Mittwoch' },
  { value: 'thu', label: 'Donnerstag' },
  { value: 'fri', label: 'Freitag' },
  { value: 'sat', label: 'Samstag' },
  { value: 'sun', label: 'Sonntag' },
] as const

export const FEATURE_ICONS = [
  { value: 'halal', label: 'Helal' },
  { value: 'wifi', label: 'WLAN' },
  { value: 'seats', label: 'Sitzplätze' },
  { value: 'breakfast', label: 'Frühstück' },
  { value: 'heart', label: 'Zufriedenheit' },
  { value: 'price', label: 'Faire Preise' },
  { value: 'takeaway', label: 'Zum Mitnehmen' },
  { value: 'tram', label: 'ÖPNV' },
] as const
