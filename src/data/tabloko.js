// Le catalogue et le lancement d'une partie sont deux entrées distinctes.
const playUrl = 'https://tabloko.maxadev.fr/';

export const TABLOKO = {
  slug: 'tabloko',
  name: 'Tabloko.md',
  icon: '/images/projects/tabloko/icone.svg',
  featured: true,
  website: `${playUrl}decouvrir/`,
  // Route de présentation dédiée, sans jeu ni compte. La vitrine principale
  // et le jeu restent protégés contre le framing.
  embedUrl: `${playUrl}decouvrir/embed/`,
  playUrl,
};
