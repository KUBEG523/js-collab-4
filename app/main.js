import Storage from "./modules/localstorage.js";
import { inicjalizujExport } from "./modules/export.js";
import { inicjalizujHttp } from "./modules/http.js";
import { inicjalizujImport } from "./modules/import/imports.js";

const STATUS_OPCJE = [
  { value: "new", tekst: "Nowe" },
  { value: "doing", tekst: "W trakcie" },
  { value: "done", tekst: "Zrobione" }
];

const lista = document.getElementById("list-zgloszenia");
const licznikWszystkich = document.getElementById("all_ctr-zgloszenia-js");
const licznikAktywnych = document.getElementById("active_ctr-zgloszenia-js");
const formularzDodawania = document.getElementById("form-zgloszenia-JS");
const poleTytul = document.getElementById("form-title");
const poleOpis = document.getElementById("form-description");
const polePriorytet = document.getElementById("form-priority");
const formularzFiltrow = document.getElementById("filter-zgloszenia");
const filtrStatusSelect = document.getElementById("filter-status");
const filtrPriorytetSelect = document.getElementById("filter-priority");

const obliczNastepneID = (listaZgloszen, proponowaneID = 1) => {
  const maxID = listaZgloszen.reduce((max, z) => Math.max(max, z.id), 0);
  const bazoweID = Number.isSafeInteger(proponowaneID) && proponowaneID > 0 ? proponowaneID : 1;
  return Math.max(bazoweID, maxID + 1);
};

let zgloszenia = Storage.pobierz();
let nastepneID = obliczNastepneID(zgloszenia, Storage.pobierzID());
let filtrStatus = "all";
let filtrPriorytet = "all";

const aktualizujLiczniki = () => {
  const aktywne = zgloszenia.filter(
    (z) => z.status === "new" || z.status === "doing"
  ).length;

  licznikWszystkich.textContent = String(zgloszenia.length);
  licznikAktywnych.textContent = String(aktywne);
};

const filtrujZgloszenia = () => {
  document.getElementById("pusta-lista")?.remove();
  document.getElementById("brak-wynikow")?.remove();

  let widoczne = 0;

  for (const zgloszenie of zgloszenia) {
    const element = lista.querySelector(`li[data-id="${zgloszenie.id}"]`);
    if (!element) continue;

    const pasujeStatus = filtrStatus === "all" || zgloszenie.status === filtrStatus;
    const pasujePriorytet = filtrPriorytet === "all" || zgloszenie.priorytet === filtrPriorytet;

    if (pasujeStatus && pasujePriorytet) {
      element.style.display = "";
      widoczne++;
    } else {
      element.style.display = "none";
    }
  }

  if (zgloszenia.length === 0) {
    const komunikat = document.createElement("li");
    komunikat.id = "pusta-lista";
    komunikat.textContent = "Pusta lista";
    lista.appendChild(komunikat);
    return;
  }

  if (widoczne === 0) {
    const komunikat = document.createElement("li");
    komunikat.id = "brak-wynikow";
    komunikat.textContent = "Brak pasujących zgłoszeń";
    lista.appendChild(komunikat);
  }
};

const utworzElementZgloszenia = (zgloszenie) => {
  const element = document.createElement("li");
  element.dataset.id = String(zgloszenie.id);
  element.classList.add("list-element-li");
  element.textContent =
    `Tytuł: ${zgloszenie.tytul}. Opis: ${zgloszenie.opis} | Priorytet: ${zgloszenie.priorytet} `;

  const selectStatus = document.createElement("select");
  selectStatus.setAttribute("aria-label", `Status zgłoszenia ${zgloszenie.id}`);

  for (const opcja of STATUS_OPCJE) {
    const opt = document.createElement("option");
    opt.value = opcja.value;
    opt.textContent = opcja.tekst;
    selectStatus.appendChild(opt);
  }

  selectStatus.value = zgloszenie.status;

  selectStatus.addEventListener("change", () => {
    zgloszenie.status = selectStatus.value;
    aktualizujLiczniki();
    filtrujZgloszenia();
    Storage.zapisz(zgloszenia);
  });

  const btnUsun = document.createElement("button");
  btnUsun.type = "button";
  btnUsun.textContent = "Usuń";

  btnUsun.addEventListener("click", () => {
    zgloszenia = zgloszenia.filter((z) => z.id !== zgloszenie.id);
    renderujZgloszenia();
    Storage.zapisz(zgloszenia);
  });

  element.appendChild(selectStatus);
  element.appendChild(btnUsun);

  return element;
};

const renderujZgloszenia = () => {
  lista.innerHTML = "";

  for (const zgloszenie of zgloszenia) {
    lista.appendChild(utworzElementZgloszenia(zgloszenie));
  }

  filtrujZgloszenia();
  aktualizujLiczniki();
};

const ustawZgloszenia = (noweDane) => {
  zgloszenia = noweDane;
  nastepneID = obliczNastepneID(zgloszenia);
  renderujZgloszenia();
  return Storage.zapisz(zgloszenia, nastepneID);
};

formularzDodawania.addEventListener("submit", (event) => {
  event.preventDefault();

  const tytul = poleTytul.value.trim();
  const opis = poleOpis.value.trim();

  if (tytul.length < 10 || tytul.length > 100) {
    alert("Tytuł musi mieć od 10 do 100 znaków.");
    return;
  }

  if (opis.length > 255) {
    alert("Opis może mieć maksymalnie 255 znaków.");
    return;
  }

  const czyDuplikat = zgloszenia.some(
    (z) => z.tytul.trim().toLowerCase() === tytul.toLowerCase()
  );

  if (czyDuplikat) {
    alert("Nie mogą być dwa takie same zgłoszenia.");
    return;
  }

  while (zgloszenia.some((z) => z.id === nastepneID)) {
    nastepneID++;
  }

  const noweZgloszenie = {
    id: nastepneID,
    tytul,
    opis,
    priorytet: polePriorytet.value,
    status: "new"
  };

  zgloszenia.push(noweZgloszenie);
  nastepneID++;

  renderujZgloszenia();
  Storage.zapisz(zgloszenia, nastepneID);

  poleTytul.value = "";
  poleOpis.value = "";
});

formularzFiltrow.addEventListener("submit", (event) => {
  event.preventDefault();
  filtrStatus = filtrStatusSelect.value;
  filtrPriorytet = filtrPriorytetSelect.value;
  filtrujZgloszenia();
});

inicjalizujExport({ pobierzZgloszenia: () => zgloszenia });
inicjalizujHttp({ pobierzZgloszenia: () => zgloszenia, ustawZgloszenia });
inicjalizujImport({ ustawZgloszenia });

renderujZgloszenia();
