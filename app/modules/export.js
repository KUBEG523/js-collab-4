export const eksportujJSON = (zgloszenia, nazwa = "zgloszenia.json") => {
  const daneJSON = JSON.stringify(zgloszenia, null, 2);
  const plik = new Blob([daneJSON], { type: "application/json" });
  const url = URL.createObjectURL(plik);

  const link = document.createElement("a");
  link.href = url;
  link.download = nazwa;

  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
};

export const inicjalizujExport = ({ pobierzZgloszenia }) => {
  document.getElementById("export_btn-JS").addEventListener("click", () => {
    eksportujJSON(pobierzZgloszenia());
  });
};
