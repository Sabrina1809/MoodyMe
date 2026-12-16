<script>
  // Sicherheitsabfrage als echtes Dialogfenster.
  let { open, title, text, confirmLabel = 'Ja', cancelLabel = 'Abbrechen', onconfirm, oncancel } = $props();

  let dialog;
  $effect(() => {
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  });
</script>

<dialog bind:this={dialog} onclose={() => open && oncancel()} aria-labelledby="confirm-title">
  <h2 id="confirm-title">{title}</h2>
  <p>{text}</p>
  <div class="actions">
    <button class="btn secondary" type="button" onclick={oncancel}>{cancelLabel}</button>
    <button class="btn" type="button" onclick={onconfirm}>{confirmLabel}</button>
  </div>
</dialog>

<style>
  dialog {
    max-width: min(420px, calc(100vw - 32px));
    border: var(--line);
    border-radius: var(--radius);
    box-shadow: 7px 7px 0 var(--ink);
    background: var(--paper);
    padding: 20px;
    color: var(--ink);
  }
  dialog::backdrop {
    background: rgba(22, 22, 22, 0.55);
  }
  h2 {
    font-size: 1.7rem;
  }
  p {
    margin: 10px 0 18px;
  }
  .actions {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
    flex-wrap: wrap;
  }
</style>
