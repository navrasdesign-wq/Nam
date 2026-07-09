// Informations de l'entreprise — SOURCE UNIQUE DE VÉRITÉ.
// ⚠️ Valeurs PROVISOIRES : remplacer par les informations réelles.
// Utilisé dans tout le site (pied de page, contact) ET dans les données
// structurées JSON-LD pour le référencement local (voir BaseLayout.astro).

export const business = {
  name: "Nam Thaï Food",
  // Court slogan affiché en page d'accueil et méta description.
  tagline: "Traiteur thaï — cuisine authentique pour vos événements",
  description:
    "Nam Thaï Food, traiteur thaï : plats faits maison, buffets et formules pour vos réceptions, événements et repas d'entreprise. Une cuisine thaïlandaise authentique et généreuse.",
  cuisine: "Thai",

  // Coordonnées — À COMPLÉTER
  phone: "+33 0 00 00 00 00",
  email: "contact@nam-thai-food.fr",

  // Adresse — À COMPLÉTER
  address: {
    street: "Adresse à renseigner",
    postalCode: "00000",
    city: "Ville",
    region: "",
    country: "FR",
  },

  // Zone de service (livraison / déplacement) — À COMPLÉTER
  areaServed: "Région à renseigner",

  // Horaires d'ouverture — À COMPLÉTER
  // Format lisible pour l'affichage.
  hoursText: "Sur réservation — nous contacter",
  // Format JSON-LD (schema.org OpeningHoursSpecification). Vide tant que non défini.
  // Exemple à décommenter/adapter :
  // openingHours: [
  //   { days: ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "11:00", closes: "14:00" },
  // ],
  openingHours: [] as {
    days: string[];
    opens: string;
    closes: string;
  }[],

  // Réseaux sociaux — À COMPLÉTER (utilisés dans le JSON-LD `sameAs`)
  social: {
    facebook: "",
    instagram: "",
  },
};

// Liens de navigation principaux du site.
export const navLinks = [
  { href: "/", label: "Accueil" },
  { href: "/menu", label: "Notre carte" },
  { href: "/contact", label: "Contact" },
];
