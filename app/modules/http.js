import { zablokujPodczas } from "./lockout.js";
import { eksportujJSON } from "./export.js";
import { walidujJSON } from "./import/walidacja.js";
import { zatwierdzImport } from "./import/zatwierdzenie.js";

const SCIEZKA_HTTP_JSON = "./HTTP_JSON.json";

export const pobierzDaneHTTP = async () => {
  const odpowiedz = await fetch(SCIEZKA_HTTP_JSON, { cache: "no-store" });

  if (!odpowiedz.ok) {
    throw new Error(`Błąd pobierania JSON (HTTP ${odpowiedz.status}).`);
  }

  return odpowiedz.json();
};

export const eksportujHTTP = async (zgloszenia) => {
  const dane = walidujJSON(zgloszenia);

  if (typeof window.showSaveFilePicker !== "function") {
    eksportujJSON(dane, "HTTP_JSON.json");
    return;
  }

  const plik = await window.showSaveFilePicker({
    suggestedName: "HTTP_JSON.json",
    types: [
      {
        description: "Plik JSON",
        accept: { "application/json": [".json"] }
      }
    ]
  });

  const zapis = await plik.createWritable();
  try {
    await zapis.write(JSON.stringify(dane, null, 2));
  } finally {
    await zapis.close();
  }
};

export const inicjalizujHttp = ({ pobierzZgloszenia, ustawZgloszenia }) => {
  document.getElementById("import_btn-HTTP").addEventListener("click", () => {
    zablokujPodczas(async () => {
      try {
        const dane = await pobierzDaneHTTP();
        const zapisano = await zatwierdzImport(dane, ustawZgloszenia);

        if (zapisano) {
          alert("Import HTTP zakończony pomyślnie.");
        }
      } catch (blad) {
        const powod =
          blad instanceof SyntaxError
            ? "Odebrane dane nie są poprawnym JSON-em."
            : blad.message;

        alert(`Błąd importu. ${powod}`);
      }
    });
  });

  document.getElementById("export_btn-HTTP").addEventListener("click", () => {
    zablokujPodczas(async () => {
      try {
        await eksportujHTTP(pobierzZgloszenia());
        alert("Zapisano plik JSON.");
      } catch (blad) {
        if (blad.name === "AbortError") {
          return;
        }

        alert(`Błąd eksportu. ${blad.message}`);
      }
    });
  });
};
