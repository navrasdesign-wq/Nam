// Préfixe un chemin interne avec le `base` du site (ex. "/Nam" sur GitHub Pages).
// À utiliser pour TOUS les liens internes et chemins d'assets, car Astro n'ajoute
// pas automatiquement `base` aux href des balises <a> ni aux src en dur.
// Si `base` vaut "/" (domaine racine / domaine perso), la fonction est neutre.
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL; // "/Nam/" ou "/"
  const cleanBase = base.endsWith("/") ? base.slice(0, -1) : base;
  const cleanPath = path.startsWith("/") ? path : "/" + path;
  const result = cleanBase + cleanPath;
  return result === "" ? "/" : result;
}
