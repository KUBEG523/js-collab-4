import { walidujJSON } from "./import/walidacja.js";

const KLUCZ_ZGLOSZENIA = "zgloszenia";
const KLUCZ_ID = "tablica";
const NAZWA_BLOKADY = "helpdesk-zapis";

let kopia = null;
let ostatniZapis = null;

const Storage = {
  pobierz: () => {
    if (kopia === null) {
      try {
        ostatniZapis = localStorage.getItem(KLUCZ_ZGLOSZENIA);
        const suroweDane = ostatniZapis === null ? [] : JSON.parse(ostatniZapis);
        const zwalidowane = walidujJSON(suroweDane);
        kopia = JSON.stringify(zwalidowane);
      } catch {
        kopia = "[]";
        alert("Nie udało się odczytać zgłoszeń. Otwieram pustą listę.");
      }
    }

    return JSON.parse(kopia);
  },

  zapisz: async (zgloszenia, nastepneID) => {
    const tekst = JSON.stringify(zgloszenia);
    kopia = tekst;

    const wykonajZapis = () => {
      if (localStorage.getItem(KLUCZ_ZGLOSZENIA) !== ostatniZapis) {
        throw new Error("Inna karta zmieniła listę.");
      }

      if (nastepneID !== undefined) {
        localStorage.setItem(KLUCZ_ID, String(nastepneID));
      }

      localStorage.setItem(KLUCZ_ZGLOSZENIA, tekst);
      ostatniZapis = tekst;
    };

    try {
      if (navigator.locks) {
        await navigator.locks.request(NAZWA_BLOKADY, wykonajZapis);
      } else {
        wykonajZapis();
      }

      return true;
    } catch (blad) {
      alert(
        `Nie zapisano zmian. ${blad.message} Możesz wyeksportować aktualną listę przed odświeżeniem.`
      );
      return false;
    }
  },

  pobierzID: () => {
    try {
      const id = Number(localStorage.getItem(KLUCZ_ID));
      return Number.isSafeInteger(id) && id > 0 ? id : 1;
    } catch {
      return 1;
    }
  }
};

export default Storage;
