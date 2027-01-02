const form = document.querySelector("[data-newsletter-token-form]");
if (form instanceof HTMLFormElement) {
  const tokenInput = form.querySelector('input[name="token"]');
  const submit = form.querySelector('button[type="submit"]');
  const status = form.querySelector('[role="status"]');
  const token = new URLSearchParams(window.location.hash.slice(1)).get("token") || "";
  // Remove the fragment from the visible address bar as soon as it has been read.
  history.replaceState(null, "", window.location.pathname);
  if (tokenInput instanceof HTMLInputElement && /^[a-f0-9]{64}$/.test(token)) {
    tokenInput.value = token;
    if (submit instanceof HTMLButtonElement) submit.disabled = false;
  } else if (status) {
    status.textContent = "This link is invalid or incomplete. Please request a new newsletter email.";
  }
}
