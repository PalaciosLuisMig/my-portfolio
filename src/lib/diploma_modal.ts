// Abre el modal del diploma al hacer clic en una tarjeta con `data-modal`.
// El listener vive en `document`, que se conserva al navegar con View Transitions:
// se registra una sola vez y funciona aunque el contenido de la página cambie.
document.addEventListener("click", (event) => {
  const trigger = (event.target as Element | null)?.closest<HTMLElement>("[data-modal]");
  const id = trigger?.dataset.modal;
  if (!id) return;
  const dialog = document.getElementById(id) as HTMLDialogElement | null;
  if (dialog && !dialog.open) dialog.showModal();
});
