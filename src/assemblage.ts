/**
 * Fabrication de nouveaux PDF : extraction de pages et assemblage de plusieurs PDF.
 *
 * PDF.js ne sait que lire : l'écriture passe par @cantoo/pdf-lib (licence MIT). Ce module est
 * chargé à la demande (import dynamique) pour ne pas alourdir le démarrage.
 * Les fichiers d'origine ne sont jamais modifiés : on produit toujours un nouveau PDF.
 * La table des matières et les liens internes ne sont pas recopiés dans le nouveau PDF.
 */
import {
  decodePDFRawStream,
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFName,
  type PDFObject,
  type PDFPage,
  PDFRawStream,
  PDFStream,
} from "@cantoo/pdf-lib";

const comparateur = new Intl.Collator("fr", { numeric: true, sensitivity: "base" });

/** Ordre d'assemblage : chemins triés comme dans un explorateur (« 2 » avant « 10 »). */
export function trierParChemin<T extends { chemin: string }>(fichiers: T[]): T[] {
  return [...fichiers].sort((a, b) => comparateur.compare(a.chemin, b.chemin));
}

/** Nom de fichier terminé par « .pdf », sans caractères interdits dans un nom de fichier. */
export function nomFichierPdf(nom: string, defaut = "document"): string {
  const propre = nom.replace(/[\\/:*?"<>|]/g, "-").replace(/\.pdf$/i, "").trim();
  return `${propre || defaut}.pdf`;
}

const nom = (n: string) => PDFName.of(n);

/** Vrai pour un lien vers un endroit du même PDF (les liens web sont, eux, conservés). */
function estLienInterne(annotation: PDFDict): boolean {
  if (annotation.lookup(nom("Subtype")) !== nom("Link")) return false;
  if (annotation.has(nom("Dest"))) return true;
  const action = annotation.lookup(nom("A"));
  return action instanceof PDFDict && action.lookup(nom("S")) === nom("GoTo");
}

/** Retire de la page les liens internes, inutilisables dans l'extrait. */
function retirerLiensInternes(page: PDFPage): void {
  const annotations = page.node.lookup(nom("Annots"));
  if (!(annotations instanceof PDFArray)) return;
  const gardees: PDFObject[] = [];
  for (let i = 0; i < annotations.size(); i++) {
    const annotation = annotations.lookup(i);
    if (annotation instanceof PDFDict && !estLienInterne(annotation)) gardees.push(annotations.get(i));
  }
  page.node.set(nom("Annots"), page.doc.context.obj(gardees));
}

/** Noms (/Im1, /F2…) cités dans le contenu de la page ; null si ce contenu n'est pas décodable. */
function nomsUtilises(page: PDFPage): Set<PDFName> | null {
  const contenu = page.node.lookup(nom("Contents"));
  const flux = contenu instanceof PDFArray ? contenu.asArray().map((_, i) => contenu.lookup(i)) : contenu ? [contenu] : [];
  const noms = new Set<PDFName>();
  const latin1 = new TextDecoder("latin1");
  try {
    for (const f of flux) {
      if (!(f instanceof PDFRawStream)) return null;
      const texte = latin1.decode(decodePDFRawStream(f).decode());
      // PDFName.of décode les « #xx » et rend toujours le même objet pour un même nom.
      for (const m of texte.matchAll(/\/([^\s\0/<>[\](){}%]+)/g)) noms.add(PDFName.of(m[1]));
    }
  } catch {
    return null;
  }
  return noms;
}

/** Formulaire XObject, motif ou police Type 3 sans ressources propres : il utilise celles de la page. */
function dependDeLaPage(objet: PDFObject | undefined): boolean {
  const dico = objet instanceof PDFStream ? objet.dict : objet;
  if (!(dico instanceof PDFDict) || dico.has(nom("Resources"))) return false;
  const sousType = dico.lookup(nom("Subtype"));
  return sousType === nom("Form") || sousType === nom("Type3") || dico.has(nom("PatternType"));
}

/**
 * Ne garde que les images, polices… citées par la page : certains PDF déclarent sur chaque page
 * les ressources du livre entier. Au moindre doute, la page garde toutes ses ressources.
 */
function allegerRessources(page: PDFPage): void {
  const ressources = page.node.Resources();
  const noms = ressources && nomsUtilises(page);
  if (!ressources || !noms) return;
  const allegees = ressources.clone();
  // ColorSpace n'est pas trié : DefaultRGB, DefaultCMYK… servent sans être cités.
  for (const categorie of ["XObject", "Font", "ExtGState", "Pattern", "Properties"]) {
    const dico = ressources.lookup(nom(categorie));
    if (!(dico instanceof PDFDict)) continue;
    const garde = page.doc.context.obj({});
    for (const [cle, valeur] of dico.entries()) {
      if (!noms.has(cle)) continue;
      if (dependDeLaPage(dico.lookup(cle))) return;
      garde.set(cle, valeur);
    }
    allegees.set(nom(categorie), garde);
  }
  page.node.set(nom("Resources"), allegees);
}

/**
 * Nouveau PDF ne contenant que les pages demandées (index à partir de 0), dans l'ordre donné.
 *
 * copyPages recopie tout ce qu'une page référence. Sans précaution, un lien interne entraîne la
 * page visée, puis les pages visées par celle-ci… jusqu'à recopier une bonne partie du livre.
 * Les coupes ci-dessous portent sur la copie en mémoire, jamais sur le fichier d'origine.
 */
export async function extrairePages(octets: Uint8Array | ArrayBuffer, indices: number[]): Promise<Uint8Array> {
  const source = await PDFDocument.load(octets);
  const pages = source.getPages();
  for (const i of new Set(indices)) {
    const page = pages[i];
    retirerLiensInternes(page);
    allegerRessources(page);
    // Fils d'articles : ils enchaînent les pages entre elles.
    page.node.delete(nom("B"));
  }
  // Plus aucune référence (annotation, champ de formulaire…) ne peut entraîner une autre page :
  // copyPages part des pages déjà lues ci-dessus, pas de ces objets.
  for (const page of pages) source.context.delete(page.ref);
  const sortie = await PDFDocument.create();
  for (const page of await sortie.copyPages(source, indices)) sortie.addPage(page);
  return sortie.save();
}

export interface SourcePdf {
  nom: string;
  lire(): Promise<ArrayBuffer>;
}

export interface ResultatAssemblage {
  octets: Uint8Array;
  nbPages: number;
  /** Fichiers laissés de côté (illisibles, protégés par mot de passe…). */
  ignores: { nom: string; raison: string }[];
}

/** Met bout à bout toutes les pages des PDF donnés, dans l'ordre de la liste. */
export async function assemblerPdf(
  sources: SourcePdf[],
  surProgression: (fait: number, total: number) => void = () => {},
): Promise<ResultatAssemblage> {
  const sortie = await PDFDocument.create();
  const ignores: ResultatAssemblage["ignores"] = [];
  for (const [i, source] of sources.entries()) {
    surProgression(i, sources.length);
    try {
      const doc = await PDFDocument.load(await source.lire());
      for (const page of await sortie.copyPages(doc, doc.getPageIndices())) sortie.addPage(page);
    } catch (e) {
      ignores.push({ nom: source.nom, raison: e instanceof Error ? e.message : String(e) });
    }
  }
  surProgression(sources.length, sources.length);
  const nbPages = sortie.getPageCount();
  if (nbPages === 0) throw new Error("Aucune page à assembler : " + (ignores.map((i) => `${i.nom} (${i.raison})`).join(" ; ") || "aucun PDF"));
  return { octets: await sortie.save(), nbPages, ignores };
}
