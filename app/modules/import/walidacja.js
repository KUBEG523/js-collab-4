const DOZWOLONE_PRIORYTETY = new Set(["low", "medium", "high"]);
const DOZWOLONE_STATUSY = new Set(["new", "doing", "done"]);

export const walidujJSON = (dane) => {
  if (!Array.isArray(dane)) {
    throw new Error("JSON musi zawierać tablicę zgłoszeń.");
  }

  const identyfikatory = new Set();
  const tytuly = new Set();

  return dane.map((rekord, index) => {
    const numer = index + 1;

    if (typeof rekord !== "object" || rekord === null || Array.isArray(rekord)) {
      throw new Error(`Zgłoszenie nr ${numer} nie jest obiektem.`);
    }

    const { id, tytul, opis, priorytet, status } = rekord;

    if (!Number.isSafeInteger(id) || id <= 0) {
      throw new Error(`Niepoprawne ID zgłoszenia nr ${numer}.`);
    }

    if (identyfikatory.has(id)) {
      throw new Error(`Powtórzone ID: ${id}.`);
    }

    const czystyTytul = typeof tytul === "string" ? tytul.trim() : "";

    if (czystyTytul.length < 10 || czystyTytul.length > 100) {
      throw new Error(`Niepoprawny tytuł zgłoszenia ${id} (wymagane 10–100 znaków).`);
    }

    const kluczTytulu = czystyTytul.toLowerCase();

    if (tytuly.has(kluczTytulu)) {
      throw new Error(`Powtórzony tytuł: ${czystyTytul}.`);
    }

    if (typeof opis !== "string" || opis.trim().length > 255) {
      throw new Error(`Niepoprawny opis zgłoszenia ${id} (maksymalnie 255 znaków).`);
    }

    if (!DOZWOLONE_PRIORYTETY.has(priorytet)) {
      throw new Error(`Niepoprawny priorytet zgłoszenia ${id}.`);
    }

    if (!DOZWOLONE_STATUSY.has(status)) {
      throw new Error(`Niepoprawny status zgłoszenia ${id}.`);
    }

    identyfikatory.add(id);
    tytuly.add(kluczTytulu);

    return {
      id,
      tytul: czystyTytul,
      opis: opis.trim(),
      priorytet,
      status
    };
  });
};
