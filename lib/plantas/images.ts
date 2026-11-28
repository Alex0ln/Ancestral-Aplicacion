import type { Planta } from './index';

// Mapa estático: bundler necesita require() literal
const MAP: Record<string, number> = {
  "images/06-matarrat-n-1.png": require("@/assets/plantas/06-matarrat-n-1.png"),
  "images/06-matarrat-n-2.png": require("@/assets/plantas/06-matarrat-n-2.png"),
  "images/07-santa-mar-a-1.png": require("@/assets/plantas/07-santa-mar-a-1.png"),
  "images/07-santa-mar-a-2.png": require("@/assets/plantas/07-santa-mar-a-2.png"),
  "images/08-gavilana-1.png": require("@/assets/plantas/08-gavilana-1.png"),
  "images/08-gavilana-2.png": require("@/assets/plantas/08-gavilana-2.png"),
  "images/09-albahaca-negra-1.png": require("@/assets/plantas/09-albahaca-negra-1.png"),
  "images/09-albahaca-negra-2.png": require("@/assets/plantas/09-albahaca-negra-2.png"),
  "images/10-anam-1.png": require("@/assets/plantas/10-anam-1.png"),
  "images/10-anam-2.png": require("@/assets/plantas/10-anam-2.png"),
  "images/11-sauco-1.png": require("@/assets/plantas/11-sauco-1.png"),
  "images/11-sauco-2.png": require("@/assets/plantas/11-sauco-2.png"),
  "images/12-hoja-de-la-virgen-hierba-de-la-virgen-1.png": require("@/assets/plantas/12-hoja-de-la-virgen-hierba-de-la-virgen-1.png"),
  "images/12-hoja-de-la-virgen-hierba-de-la-virgen-2.png": require("@/assets/plantas/12-hoja-de-la-virgen-hierba-de-la-virgen-2.png"),
  "images/13-escubilla-escoba-1.png": require("@/assets/plantas/13-escubilla-escoba-1.png"),
  "images/14-bostoncillo-pipilongo-1.png": require("@/assets/plantas/14-bostoncillo-pipilongo-1.png"),
  "images/15-moradita-1.png": require("@/assets/plantas/15-moradita-1.png"),
  "images/16-pipilongo-1.png": require("@/assets/plantas/16-pipilongo-1.png"),
  "images/17-descancel-escancel-1.png": require("@/assets/plantas/17-descancel-escancel-1.png"),
  "images/18-achiote-bija-1.png": require("@/assets/plantas/18-achiote-bija-1.png"),
  "images/19-anam-1.png": require("@/assets/plantas/19-anam-1.png"),
  "images/20-amansa-todo-amansa-guapos-1.png": require("@/assets/plantas/20-amansa-todo-amansa-guapos-1.png"),
  "images/21-hierbabuena-1.png": require("@/assets/plantas/21-hierbabuena-1.png"),
  "images/22-hierba-de-ad-n-1.png": require("@/assets/plantas/22-hierba-de-ad-n-1.png"),
  "images/23-hierba-de-chivo-1.png": require("@/assets/plantas/23-hierba-de-chivo-1.png"),
  "images/24-hierba-de-hormiga-1.png": require("@/assets/plantas/24-hierba-de-hormiga-1.png"),
  "images/25-hierba-de-sapo-1.png": require("@/assets/plantas/25-hierba-de-sapo-1.png"),
  "images/26-jengibre-1.png": require("@/assets/plantas/26-jengibre-1.png"),
  "images/27-limoncillo-hierba-lim-n-1.png": require("@/assets/plantas/27-limoncillo-hierba-lim-n-1.png"),
  "images/28-or-gano-1.png": require("@/assets/plantas/28-or-gano-1.png"),
  "images/29-verbena-morada-1.png": require("@/assets/plantas/29-verbena-morada-1.png"),
  "images/30-verdolaga-1.png": require("@/assets/plantas/30-verdolaga-1.png"),
  "images/31-yarumo-1.png": require("@/assets/plantas/31-yarumo-1.png"),
  "images/32-zaragoza-1.png": require("@/assets/plantas/32-zaragoza-1.png"),
  "images/33-malvarrosa-papo-resucito-1.png": require("@/assets/plantas/33-malvarrosa-papo-resucito-1.png"),
  "images/34-guayabo-1.png": require("@/assets/plantas/34-guayabo-1.png"),
  "images/35-guamo-1.png": require("@/assets/plantas/35-guamo-1.png"),
  "images/36-nacedero-1.png": require("@/assets/plantas/36-nacedero-1.png"),
  "images/37-lulo-1.png": require("@/assets/plantas/37-lulo-1.png"),
  "images/38-azafr-n-c-rcuma-1.png": require("@/assets/plantas/38-azafr-n-c-rcuma-1.png"),
  "images/39-ajo-1.png": require("@/assets/plantas/39-ajo-1.png"),
  "images/40-celedonia-1.png": require("@/assets/plantas/40-celedonia-1.png"),
  "images/41-heliotropo-1.png": require("@/assets/plantas/41-heliotropo-1.png"),
};

export function getPlantaImageSource(fotoPath: string): number | null {
  return MAP[fotoPath] ?? null;
}

export function getPlantaMainImage(planta: Planta): number | null {
  if (!planta.fotos?.length) return null;
  return getPlantaImageSource(planta.fotos[0]);
}

export function getPlantaAllImages(planta: Planta): number[] {
  if (!planta.fotos?.length) return [];
  return planta.fotos.map((f) => MAP[f]).filter(Boolean) as number[];
}
