// Presentation for registry apps: which ones the home strip pins and which screenshots (under /public) their card shows.
// Status, name, tagline and links come from the registry, never from here. Apps not listed get an icon tile.
export const showcase: Record<string, { featured?: boolean; screenshots?: string[] }> = {
  platewise: { featured: true, screenshots: ["/studio/pw-today.jpg", "/studio/pw-log.jpg", "/studio/pw-progress.jpg"] },
  lifafa: { featured: true, screenshots: ["/studio/lf-wishlist.jpg", "/studio/lf-share.jpg"] },
  brickblocker: { featured: true, screenshots: ["/studio/bb-menu.jpg", "/studio/bb-play.jpg"] },
  "kafila-run": { screenshots: ["/studio/kr-hop.jpg", "/studio/kr-barricades.jpg", "/studio/kr-officer.jpg"] },
};
