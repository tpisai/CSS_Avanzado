document.addEventListener("DOMContentLoaded", () => {
  // ---------- Breadcrumb ----------
  const layout = document.querySelector(".product-layout");
  const titulo = document.querySelector("#producto-titulo");

  if (layout && titulo) {
    const nav = document.createElement("nav");
    nav.className = "producto-breadcrumb";
    nav.setAttribute("aria-label", "Ruta de navegación");
    nav.innerHTML =
      '<ol class="breadcrumb">' +
      '<li class="breadcrumb-item"><a href="../index.html">Inicio</a></li>' +
      '<li class="breadcrumb-item"><a href="catalogo.html">Catálogo</a></li>' +
      '<li class="breadcrumb-item active" aria-current="page"></li>' +
      "</ol>";

    const actual = nav.querySelector(".active");
    const sincronizar = () => { actual.textContent = titulo.textContent.trim(); };
    sincronizar();
    // producto.js cambia el título según el producto elegido
    new MutationObserver(sincronizar).observe(titulo, {
      childList: true, characterData: true, subtree: true
    });

    layout.parentNode.insertBefore(nav, layout);
  }

  // ---------- Accordion de información ----------
  const beneficios = document.querySelector(".product-benefits");

  if (beneficios) {
    const items = [
      ["Envíos y retiro",
       "Envío gratis desde S/ 399 y retiro en tienda gratis."],
      ["Cambios y devoluciones",
       "Cambios sin costo y devoluciones hasta por 30 días."],
      ["Formas de pago",
       "Paga hasta en 3 cuotas sin interés. El pago es seguro y encriptado."],
      ["Garantía adicional",
       "Al añadir el producto al carrito puedes sumar una garantía opcional de 1 año con reparación."]
    ];

    const wrap = document.createElement("div");
    wrap.className = "producto-accordion";
    wrap.innerHTML =
      '<div class="accordion" id="producto-accordion">' +
      items.map(([t, d], i) =>
        '<div class="accordion-item">' +
        '<h2 class="accordion-header">' +
        '<button class="accordion-button collapsed" type="button" ' +
        'data-bs-toggle="collapse" data-bs-target="#pa-' + i + '" aria-expanded="false" ' +
        'aria-controls="pa-' + i + '">' + t + "</button></h2>" +
        '<div id="pa-' + i + '" class="accordion-collapse collapse" data-bs-parent="#producto-accordion">' +
        '<div class="accordion-body"><p>' + d + "</p></div></div></div>"
      ).join("") +
      "</div>";

    beneficios.insertAdjacentElement("afterend", wrap);
  }
});