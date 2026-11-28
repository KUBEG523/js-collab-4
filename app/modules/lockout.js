export const zablokujPodczas = async (operacja) => {
  const main = document.querySelector("main");

  if (!main || main.inert) return;

  main.inert = true;

  try {
    await operacja();
  } finally {
    main.inert = false;
  }
};
