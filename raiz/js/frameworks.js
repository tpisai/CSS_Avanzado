document.addEventListener("DOMContentLoaded", () => {
  // ---------- CONTACTO · Bootstrap ----------
  const form = document.querySelector("#contact-form");

  if (form && window.bootstrap) {
    form.querySelectorAll("input, textarea").forEach((el) => el.classList.add("form-control"));
    form.querySelectorAll("select").forEach((el) => el.classList.add("form-select"));
    form.setAttribute("novalidate", "");

    const wrap = document.createElement("div");
    wrap.className = "toast-container position-fixed bottom-0 end-0 p-3";
    wrap.innerHTML =
      '<div id="contact-toast" class="toast" role="status" aria-live="polite" aria-atomic="true">' +
      '<div class="toast-header"><strong class="me-auto">STREETHYPE</strong>' +
      '<button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Cerrar"></button></div>' +
      '<div class="toast-body">Formulario validado correctamente.</div></div>';
    document.body.appendChild(wrap);

    form.addEventListener("submit", () => {
      form.classList.add("was-validated");
      if (form.checkValidity()) {
        window.bootstrap.Toast.getOrCreateInstance(wrap.firstChild, { delay: 5000 }).show();
        setTimeout(() => form.classList.remove("was-validated"), 0);
      }
    }, true);
  }

  // ---------- PREGUNTAS FRECUENTES · Materialize ----------
  const faq = document.querySelector(".faq-list");

  if (faq && window.M && window.M.Collapsible) {
    const ul = document.createElement("ul");
    ul.className = "collapsible faq-list";

    faq.querySelectorAll(".faq-item").forEach((item, i) => {
      const li = document.createElement("li");
      if (i === 0) li.className = "active";

      const head = document.createElement("div");
      head.className = "collapsible-header";
      head.innerHTML = '<span class="faq-num">' + String(i + 1).padStart(2, "0") + "</span>";
      head.append(item.querySelector("h3").textContent);

      const body = document.createElement("div");
      body.className = "collapsible-body";
      item.querySelectorAll(":scope > :not(h3)").forEach((n) => body.appendChild(n));

      li.append(head, body);
      ul.appendChild(li);
    });

    faq.replaceWith(ul);
    window.M.Collapsible.init(ul, { accordion: true });
  }
});