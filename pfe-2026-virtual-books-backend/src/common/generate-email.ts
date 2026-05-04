/**
 * Génère un email propre à partir de prénom/nom en caractères latins
 * Ex: "Mohamed", "Trabelsi" → "mohamed.trabelsi@educap.tn"
 */
export function generateEmail(firstName: string, lastName: string): string {
  function slugify(text: string): string {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // remove accents: é→e, à→a
      .replace(/[^a-z0-9]/g, '');      // remove spaces, hyphens, apostrophes
  }
  return `${slugify(firstName)}.${slugify(lastName)}@educap.tn`;
}
