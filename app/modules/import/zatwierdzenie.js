import { walidujJSON } from "./walidacja.js";

export const zatwierdzImport = async (dane, ustawZgloszenia) => {
  const zwalidowane = walidujJSON(dane);

  const potwierdzenie = confirm(
    `Znaleziono ${zwalidowane.length} zgłoszeń.\n\nCzy na pewno chcesz zastąpić aktualną listę?`
  );

  if (!potwierdzenie) {
    return false;
  }

  return ustawZgloszenia(zwalidowane);
};
