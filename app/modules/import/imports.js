import { zablokujPodczas } from "../lockout.js";
import { zatwierdzImport } from "./zatwierdzenie.js";

export const inicjalizujImport = ({ ustawZgloszenia }) => {
  const ukrytyInputPliku = document.createElement("input");
  ukrytyInputPliku.type = "file";
  ukrytyInputPliku.accept = ".json,application/json";
  ukrytyInputPliku.style.display = "none";
  document.body.appendChild(ukrytyInputPliku);

  document.getElementById("import_btn-JS").addEventListener("click", () => {
    ukrytyInputPliku.click();
  });

  ukrytyInputPliku.addEventListener("change", () => {
    const plik = ukrytyInputPliku.files[0];
    if (!plik) return;

    if (!plik.name.toLowerCase().endsWith(".json")) {
      alert("Błąd: Wybierz plik z rozszerzeniem .json.");
      ukrytyInputPliku.value = "";
      return;
    }

    zablokujPodczas(async () => {
      try {
        const tekst = await plik.text();
        const dane = JSON.parse(tekst);
        const zapisano = await zatwierdzImport(dane, ustawZgloszenia);

        if (zapisano) {
          alert("Import JSON zakończony pomyślnie.");
        }
      } catch (blad) {
        const powod =
          blad instanceof SyntaxError
            ? "Wybrany plik nie jest poprawnym JSON-em."
            : blad.message;

        alert(`Błąd importu JSON: ${powod}`);
      } finally {
        ukrytyInputPliku.value = "";
      }
    });
  });
};
