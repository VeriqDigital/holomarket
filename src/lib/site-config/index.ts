export const site = {
  name: "Holo Market",
  description: "Explore a design preview for Holo Market, a Pokémon cards and collectibles shop in Lisle, Illinois. Fictional sample catalog; online shopping is not live.",
  address: { street: "5401 Patton Dr, Suite 106", locality: "Lisle, IL 60532" },
  directionsUrl: "https://www.google.com/maps/search/?api=1&query=5401%20Patton%20Dr%20Suite%20106%20Lisle%20IL%2060532",
  event: { enabled: true, name: "Grand Opening", date: "January 29", time: "11 AM–8 PM" },
} as const;

export const navigation = [
  { label: "Browse cards", href: "#catalog" },
  { label: "Sell your cards", href: "#sell" },
  { label: "Visit us", href: "#visit" },
] as const;
