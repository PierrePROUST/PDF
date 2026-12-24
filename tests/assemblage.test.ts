import { PDFArray, PDFDict, PDFDocument, PDFName, PDFRawStream } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";
import { assemblerPdf, extrairePages, nomFichierPdf, trierParChemin } from "../src/assemblage";

/** PDF de n pages vides, de largeurs 101, 102… points pour les reconnaître. */
async function pdf(n: number, largeur = 100): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (let i = 1; i <= n; i++) doc.addPage([largeur + i, 200]);
  return doc.save();
}
const largeurs = async (octets: Uint8Array) => (await PDFDocument.load(octets)).getPages().map((p) => p.getWidth());
const source = (nom: string, octets: Uint8Array) => ({ nom, lire: async () => octets.slice().buffer as ArrayBuffer });

describe("trierParChemin", () => {
  it("trie comme un explorateur de fichiers (nombres, casse, accents)", () => {
    const chemins = ["d/10 fin.pdf", "d/2 suite.pdf", "d/Étape.pdf", "d/1 début.pdf", "d/annexe/b.pdf", "d/abc.pdf"];
    expect(trierParChemin(chemins.map((chemin) => ({ chemin }))).map((f) => f.chemin)).toEqual([
      "d/1 début.pdf",
      "d/2 suite.pdf",
      "d/10 fin.pdf",
      "d/abc.pdf",
      "d/annexe/b.pdf",
      "d/Étape.pdf",
    ]);
  });
});

describe("nomFichierPdf", () => {
  it("ajoute l'extension une seule fois et retire les caractères interdits", () => {
    expect(nomFichierPdf("règles - extrait")).toBe("règles - extrait.pdf");
    expect(nomFichierPdf("a.PDF")).toBe("a.pdf");
    expect(nomFichierPdf("a/b:c")).toBe("a-b-c.pdf");
    expect(nomFichierPdf("  ", "extrait")).toBe("extrait.pdf");
  });
});

describe("extrairePages", () => {
  it("ne garde que les pages demandées, sans modifier l'original", async () => {
    const original = await pdf(6);
    const copie = original.slice();
    const extrait = await extrairePages(original, [0, 2, 5]);
    expect(await largeurs(extrait)).toEqual([101, 103, 106]);
    expect(original).toEqual(copie);
  });

  const POIDS = 50_000;
  /** Livre de n pages, une image incompressible par page, chaque page liée à la suivante. */
  async function livre(n: number, options: { commun?: boolean; formulaire?: boolean } = {}): Promise<Uint8Array> {
    const doc = await PDFDocument.create();
    const c = doc.context;
    const pages = Array.from({ length: n }, () => doc.addPage([200, 200]));
    const images = pages.map((_, i) => {
      const octets = new Uint8Array(POIDS);
      let x = i + 1;
      for (let j = 0; j < POIDS; j++) octets[j] = (x = (x * 48271) % 2147483647) & 255;
      return c.register(c.stream(octets, { Type: "XObject", Subtype: "Image", Width: 250, Height: 200, BitsPerComponent: 8, ColorSpace: "DeviceGray" }));
    });
    const toutes = c.register(c.obj({ XObject: Object.fromEntries(images.map((r, i) => [`Im${i}`, r])) }));
    pages.forEach((page, i) => {
      const suivante = pages[(i + 1) % n].ref;
      let cite = `Im${i}`;
      if (options.formulaire) {
        // Formulaire sans ressources propres : il se sert de celles de la page.
        cite = "Fm";
        const fm = c.register(c.flateStream(`/Im${i} Do`, { Type: "XObject", Subtype: "Form", BBox: [0, 0, 1, 1] }));
        page.node.set(PDFName.of("Resources"), c.obj({ XObject: { Fm: fm, [`Im${i}`]: images[i] } }));
      } else page.node.set(PDFName.of("Resources"), options.commun ? toutes : c.obj({ XObject: { [`Im${i}`]: images[i] } }));
      page.node.set(PDFName.of("Contents"), c.register(c.flateStream(`q 200 0 0 200 0 0 cm /${cite} Do Q`)));
      const lien = (suite: object) => c.register(c.obj({ Type: "Annot", Subtype: "Link", Rect: [0, 0, 9, 9], P: page.ref, ...suite }));
      page.node.set(
        PDFName.of("Annots"),
        c.obj([
          lien({ Dest: [suivante, "Fit"] }),
          lien({ A: { S: "GoTo", D: [suivante, "Fit"] } }),
          lien({ A: { S: "URI", URI: c.obj("x") } }),
          c.register(c.obj({ Type: "Annot", Subtype: "Text", Rect: [0, 0, 9, 9], P: suivante })),
        ]),
      );
    });
    return doc.save();
  }
  const compter = async (octets: Uint8Array) => {
    const doc = await PDFDocument.load(octets);
    const objets = doc.context.enumerateIndirectObjects().map(([, o]) => o);
    return {
      images: objets.filter((o) => o instanceof PDFRawStream && o.dict.get(PDFName.of("Subtype")) === PDFName.of("Image")).length,
      pages: objets.filter((o) => o instanceof PDFDict && o.get(PDFName.of("Type")) === PDFName.of("Page")).length,
      annotations: doc.getPage(0).node.lookup(PDFName.of("Annots"), PDFArray).size(),
    };
  };

  it("n'entraîne pas les pages visées par les liens ; garde les liens web et les notes", async () => {
    const extrait = await extrairePages(await livre(10), [3]);
    expect(await compter(extrait)).toEqual({ images: 1, pages: 1, annotations: 2 });
    expect(extrait.length).toBeLessThan(POIDS * 1.2);
  });

  it("ne garde que les images de la page quand les ressources sont communes à tout le livre", async () => {
    const extrait = await extrairePages(await livre(10, { commun: true }), [3, 5]);
    expect(await compter(extrait)).toEqual({ images: 2, pages: 2, annotations: 2 });
  });

  it("garde les images utilisées à travers un formulaire sans ressources propres", async () => {
    const extrait = await extrairePages(await livre(4, { formulaire: true }), [1]);
    expect((await compter(extrait)).images).toBe(1);
  });
});

describe("assemblerPdf", () => {
  it("met bout à bout les pages de plusieurs PDF, dans l'ordre donné", async () => {
    const r = await assemblerPdf([source("a.pdf", await pdf(2)), source("b.pdf", await pdf(3, 300))]);
    expect(r.nbPages).toBe(5);
    expect(await largeurs(r.octets)).toEqual([101, 102, 301, 302, 303]);
    expect(r.ignores).toEqual([]);
  });

  it("laisse de côté un fichier illisible et le signale", async () => {
    const r = await assemblerPdf([source("faux.pdf", new TextEncoder().encode("pas un PDF")), source("b.pdf", await pdf(2))]);
    expect(r.ignores.map((i) => i.nom)).toEqual(["faux.pdf"]);
    expect(r.nbPages).toBe(2);
  });

  it("échoue clairement s'il n'y a aucune page", async () => {
    await expect(assemblerPdf([])).rejects.toThrow(/Aucune page/);
  });
});
