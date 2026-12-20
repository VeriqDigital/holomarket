export const site = {
  name: "Holo Market",
  description: "Explore the Holo Market mock storefront for Pokémon cards and collectibles in Lisle, Illinois. Fictional demo catalog and local cart; checkout unavailable.",
  address: { street: "5401 Patton Dr, Suite 106", locality: "Lisle, IL 60532" },
  directionsUrl: "https://www.google.com/maps/search/?api=1&query=5401%20Patton%20Dr%20Suite%20106%20Lisle%20IL%2060532",
  event: { enabled: true, name: "Grand Opening", date: "January 29", time: "11 AM–8 PM" },
} as const;


export const navigation = [
  { label: "Shop", href: "/shop" },
  { label: "Sealed", href: "/collections/sealed" },
  { label: "Singles", href: "/collections/singles" },
  { label: "Graded", href: "/collections/graded" },
  { label: "Sell your cards", href: "/#sell" },
  { label: "Visit us", href: "/#visit" },
] as const;
