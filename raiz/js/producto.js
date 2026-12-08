document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "streethype-cart";
    const UMBRAL_ENVIO_GRATIS = 399;

    const obtenerSubtotalCarrito = () => {
        try {
            const carrito = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
            if (!Array.isArray(carrito)) return 0;
            return carrito.reduce(
                (total, item) => total + (Number(item.price) || 0) * (Number(item.quantity) || 0),
                0
            );
        } catch {
            return 0;
        }
    };

    const actualizarBarraEnvio = (precioProductoActual = 0) => {
        const shippingAmount = document.getElementById("bs-shipping-amount");
        const shippingBar = document.getElementById("bs-shipping-bar");
        const shippingNote = document.getElementById("bs-shipping-note");
        if (!shippingAmount || !shippingBar || !shippingNote) return;

        const subtotalCarrito = obtenerSubtotalCarrito();
        const usandoCarrito = subtotalCarrito > 0;
        const montoEvaluado = usandoCarrito ? subtotalCarrito : (Number(precioProductoActual) || 0);
        const progresoEnvio = Math.min(100, Math.round((montoEvaluado / UMBRAL_ENVIO_GRATIS) * 100));
        const faltanteEnvio = Math.max(0, UMBRAL_ENVIO_GRATIS - montoEvaluado);

        shippingAmount.textContent = `S/ ${montoEvaluado.toFixed(2)} / S/ ${UMBRAL_ENVIO_GRATIS.toFixed(2)}`;
        shippingBar.style.width = `${progresoEnvio}%`;
        shippingBar.parentElement?.setAttribute("aria-valuenow", String(progresoEnvio));

        if (faltanteEnvio === 0) {
            shippingNote.textContent = usandoCarrito
                ? "¡Envío gratis activado! Tu carro ya supera los S/ 399.00."
                : "¡Este producto ya califica para envío express gratis a todo el Perú!";
        } else {
            shippingNote.textContent = usandoCarrito
                ? `Llevas S/ ${subtotalCarrito.toFixed(2)} en tu carro. Te faltan S/ ${faltanteEnvio.toFixed(2)} para el envío gratis.`
                : `Agrega S/ ${faltanteEnvio.toFixed(2)} más en tu carro para activar el envío gratis.`;
        }
    };

    const escapeHTML = (valor) =>
        String(valor ?? "").replace(/[&<>"']/g, (char) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);

    const formatearCategoria = (categoria) => {
        const mapa = {
            zapatillas: "Zapatillas",
            ropa: "Ropa",
            accesorios: "Accesorios",
            sale: "Sale"
        };
        const clave = String(categoria || "").toLowerCase().trim();
        return mapa[clave] || "Productos";
    };

    const mostrarToast = (mensaje) => {
        if (window.M && typeof window.M.toast === "function") {
            window.M.toast({
                html: escapeHTML(mensaje),
                classes: "show mz-toast-sh",
                displayLength: 2600
            });
        }
    };

    /* ==========================================
    0. MENÚ MÓVIL Y COMPONENTES DE FRAMEWORKS
    (Inicialización acotada para no interferir con compra.js)
    ========================================== */
    const menuButton = document.querySelector(".menu-button");
    const siteNav = document.getElementById("site-nav");
    if (menuButton && siteNav) {
        menuButton.addEventListener("click", () => {
            const isOpen = siteNav.classList.toggle("is-open");
            menuButton.setAttribute("aria-expanded", String(isOpen));
        });

        siteNav.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                siteNav.classList.remove("is-open");
                menuButton.setAttribute("aria-expanded", "false");
            });
        });
    }

    const inicializarFrameworks = () => {
        // Bootstrap 5: Tooltips
        if (window.bootstrap && typeof window.bootstrap.Tooltip === "function") {
            document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((el) => {
                new window.bootstrap.Tooltip(el);
            });
        }

        // Materialize: solo en sus zonas específicas (sin tocar selects/modales de compra.js)
        if (window.M) {
            if (window.M.Materialbox) {
                const productLayout = document.querySelector(".product-layout");
                window.M.Materialbox.init(
                    document.querySelectorAll(".mz-zona-galeria .materialboxed"),
                    {
                        onOpenStart: () => {
                            productLayout?.classList.add("mz-lightbox-open");
                        },
                        onCloseEnd: () => {
                            productLayout?.classList.remove("mz-lightbox-open");
                        }
                    }
                );
            }
            if (window.M.Collapsible) {
                window.M.Collapsible.init(
                    document.querySelectorAll(".mz-zona-cuidados .collapsible")
                );
            }
            if (window.M.Tooltip) {
                window.M.Tooltip.init(
                    document.querySelectorAll(".mz-zona-galeria .tooltipped")
                );
            }
        }
    };

    /* ==========================================
    1. FILTROS DEL CATÁLOGO
    Compatible con productos renderizados dinámicamente
    ========================================== */
    const inicializarFiltros = () => {
        const botonesFiltro = document.querySelectorAll(".filter-btn");
        botonesFiltro.forEach(boton => {
            boton.addEventListener("click", e => {
                e.preventDefault();
                botonesFiltro.forEach(btn => btn.classList.remove("active"));
                boton.classList.add("active");
                const categoriaSeleccionada = (boton.dataset.filter || "todos").toLowerCase().trim();
                // Consultar las tarjetas después de renderizar el catálogo.
                const productosCatalogo = document.querySelectorAll(
                    "#catalogo-grid .product-card");
                productosCatalogo.forEach(producto => {
                    const categoriaProducto = (producto.dataset.category || "").toLowerCase().trim();
                    const mostrar = categoriaSeleccionada === "todos" ||
                        categoriaProducto === categoriaSeleccionada;
                    producto.style.display = mostrar ? "" : "none";
                });
            });
        });
    };
    inicializarFiltros();

    // ==========================================
    // 2. BASE DE DATOS Y RENDERIZADO
    // ==========================================
    let productoDetalle = null;
    try {
        const parametrosURL = new URLSearchParams(window.location.search);
        const idProducto = parametrosURL.get("id") || "camiseta-magica";
        const productos = window.STREETHYPE_PRODUCTS || [];
        const producto = productos.find(item => item.id === idProducto);

        if (!producto) {
            console.error("No se encontró el producto:", idProducto);
            document.getElementById("producto-titulo").textContent = "Producto no encontrado";
        } else {
            productoDetalle = producto;
            const imgEl = document.getElementById('producto-imagen');
            const titEl = document.getElementById('producto-titulo');
            const preEl = document.getElementById('producto-precio');
            const descEl = document.getElementById('producto-descripcion');
            const precioActual = Number(producto.price) || 0;
            const precioAnterior = Number(producto.previousPrice) || 0;
            const tallas = Array.isArray(producto.sizes) ? producto.sizes : [];
            const categoriaClave = String(producto.category || "").toLowerCase().trim();
            const categoriaNombre = formatearCategoria(categoriaClave);

            document.title = `${producto.name} | STREETHYPE`;
            
            if (imgEl) {
                imgEl.src = window.STREETHYPE_IMAGE(producto.image);
                imgEl.alt = producto.name;
                imgEl.dataset.caption = `${producto.name} — STREETHYPE`;
            }
            if (titEl) titEl.textContent = producto.name;
            if (descEl) descEl.textContent = producto.description || "";
            // Precio actual y precio anterior si está en oferta.
            if (preEl) {
                if (precioAnterior > precioActual) {
                    preEl.innerHTML = `
                        <span class="product-price__old">
                            S/ ${precioAnterior.toFixed(2)}
                        </span>
                        <strong class="product-price__current">
                            S/ ${precioActual.toFixed(2)}
                        </strong>
                        <span class="product-price__badge">SALE</span>
                    `;
                } else {
                    preEl.textContent = `S/ ${precioActual.toFixed(2)}`;
                }
            }
            // Tallas.
            const bloqueTallas = document.getElementById("bloque-tallas");
            const grupoTallas = document.getElementById("grupo-tallas");
            if (bloqueTallas && grupoTallas) {
                grupoTallas.innerHTML = "";
                if (tallas.length === 0) {
                    bloqueTallas.style.display = "none";
                } else {
                    bloqueTallas.style.display = "block";
                    tallas.forEach((talla, index) => {
                        const boton = document.createElement("button");
                        boton.type = "button";
                        boton.className = "btn-talla" + (index === 0 ? " talla-activa" : "");
                        boton.textContent = talla;
                        boton.addEventListener("click", () => {
                            grupoTallas.querySelectorAll(".btn-talla")
                                .forEach(b => b.classList.remove("talla-activa"));
                            boton.classList.add("talla-activa");
                        });
                        grupoTallas.appendChild(boton);
                    });
                }
            }
            // Etiqueta superior.
            const eyebrow = document.querySelector(".product-info .eyebrow");
            if (eyebrow) {
                eyebrow.textContent = producto.previousPrice ? "OFERTA ESPECIAL" : "NUEVO INGRESO";
            }

            // ZONA BOOTSTRAP 1: Breadcrumb dinámico conectado al catálogo
            const bcCategoria = document.getElementById("breadcrumb-categoria");
            const bcProducto = document.getElementById("breadcrumb-producto");
            if (bcCategoria) {
                bcCategoria.textContent = categoriaNombre;
                bcCategoria.href = categoriaClave
                    ? `catalogo.html?categoria=${encodeURIComponent(categoriaClave)}`
                    : "catalogo.html";
            }
            if (bcProducto) {
                bcProducto.textContent = producto.name;
            }

            // ZONA MATERIALIZE 1: Chips dinámicos de atributos
            const chipCategoriaLink = document.getElementById("mz-chip-categoria-link");
            const chipCategoria = document.getElementById("mz-chip-categoria");
            const chipColor = document.getElementById("mz-chip-color");
            const chipEstado = document.getElementById("mz-chip-estado");
            if (chipCategoriaLink) {
                chipCategoriaLink.href = categoriaClave
                    ? `catalogo.html?categoria=${encodeURIComponent(categoriaClave)}`
                    : "catalogo.html";
            }
            if (chipCategoria) chipCategoria.textContent = categoriaNombre.toUpperCase();
            if (chipColor) chipColor.textContent = producto.color || "Edición urbana";
            if (chipEstado) {
                chipEstado.textContent = precioActual >= UMBRAL_ENVIO_GRATIS
                    ? "Envío gratis"
                    : (precioAnterior > precioActual ? "Precio Sale" : "Stock disponible");
            }

            // ZONA BOOTSTRAP: Barra de progreso hacia envío gratis conectada al carrito real (S/ 399)
            actualizarBarraEnvio(precioActual);

            // ZONA BOOTSTRAP 2: Especificaciones dinámicas en grilla responsive
            const specsGrid = document.getElementById("bs-specs-grid");
            if (specsGrid) {
                const ahorro = precioAnterior > precioActual
                    ? ` (Ahorras S/ ${(precioAnterior - precioActual).toFixed(2)})`
                    : "";
                const specs = [
                    { label: "Referencia SKU", value: String(producto.id || "").toUpperCase() },
                    { label: "Categoría", value: categoriaNombre },
                    { label: "Color principal", value: producto.color || "Urbano" },
                    { label: "Tallas disponibles", value: tallas.length > 0 ? tallas.join(" · ") : "Talla única" },
                    { label: "Precio actual", value: `S/ ${precioActual.toFixed(2)}${ahorro}` },
                    { label: "Protección opcional", value: "Garantía 1 año (+ S/ 45.00)" }
                ];

                specsGrid.innerHTML = specs.map((spec) => `
                    <div class="col-sm-6 col-lg-4">
                        <div class="bs-spec-card">
                            <span class="bs-spec-card__label">${escapeHTML(spec.label)}</span>
                            <p class="bs-spec-card__value">${escapeHTML(spec.value)}</p>
                        </div>
                    </div>
                `).join("");
            }
        }
    } catch (error) {
        console.error("Error cargando el detalle del producto:", error);
    }

    // Inicializar componentes de Bootstrap 5 y Materialize luego de actualizar atributos/caption
    inicializarFrameworks();

    // Actualizar la barra de envío gratis en tiempo real cuando compra.js modifica el carrito
    document.addEventListener("streethype:cart-updated", () => {
        actualizarBarraEnvio(productoDetalle?.price || 0);
    });
    window.addEventListener("storage", (e) => {
        if (e.key === STORAGE_KEY) {
            actualizarBarraEnvio(productoDetalle?.price || 0);
        }
    });

    // Helper para abrir una pestaña de Bootstrap y desplazarse a la ficha técnica
    const irAPestanaFicha = (tabButtonId) => {
        const tabBtn = document.getElementById(tabButtonId);
        const fichaSection = document.querySelector(".bs-zona-ficha");
        if (tabBtn) {
            if (window.bootstrap && window.bootstrap.Tab) {
                window.bootstrap.Tab.getOrCreateInstance(tabBtn).show();
            } else {
                tabBtn.click();
            }
        }
        fichaSection?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    // Chips interactivos de Materialize conectados a las pestañas de Bootstrap
    document.getElementById("btn-chip-color")?.addEventListener("click", () => {
        irAPestanaFicha("tab-especificaciones-btn");
    });

    document.getElementById("btn-chip-estado")?.addEventListener("click", () => {
        irAPestanaFicha("tab-envio-btn");
    });

    // Helper para copiar enlace incluso cuando se abre localmente por file://
    const copiarAlPortapapeles = async (texto) => {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(texto);
            return true;
        }
        const area = document.createElement("textarea");
        area.value = texto;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        const copiado = document.execCommand("copy");
        area.remove();
        return copiado;
    };

    // Botón Materialize para compartir enlace del producto
    const btnCompartir = document.getElementById("btn-compartir-producto");
    if (btnCompartir) {
        let timerCompartir = null;
        btnCompartir.addEventListener("click", async () => {
            const urlActual = window.location.href;
            window.M?.Tooltip?.getInstance(btnCompartir)?.close();

            let copiado = false;
            try {
                copiado = await copiarAlPortapapeles(urlActual);
            } catch {
                copiado = false;
            }

            if (copiado) {
                mostrarToast("Enlace del producto copiado al portapapeles");
            } else {
                mostrarToast("Enlace listo para compartir");
            }

            clearTimeout(timerCompartir);
            btnCompartir.innerHTML = '<i class="material-icons tiny" aria-hidden="true">check</i>¡Copiado!';
            timerCompartir = setTimeout(() => {
                btnCompartir.innerHTML = '<i class="material-icons tiny" aria-hidden="true">share</i>Compartir';
            }, 1800);
        });
    }

    // ==========================================
    // 3. CATÁLOGO DINÁMICO DE PRODUCTOS
    // ==========================================
    const catalogoGrid = document.getElementById("catalogo-grid");
    const productosCatalogo = window.STREETHYPE_PRODUCTS || [];
    if (catalogoGrid) {
        catalogoGrid.innerHTML = productosCatalogo.map(producto => {
            const precio = Number(producto.price) || 0;
            const precioAnterior = Number(producto.previousPrice) || 0;
            const estaEnOferta = precioAnterior > precio;
            const categoria = String(producto.category || "").toLowerCase().trim();
            const imagen = window.STREETHYPE_IMAGE(producto.image);
            return `<article class="product-card" data-category="${categoria}" data-product-id="${producto.id}">
                    <div class="product-card-image-wrap">
                        <a href="producto.html?id=${encodeURIComponent(producto.id)}">
                            ${estaEnOferta ? '<span class="product-sale-badge">SALE</span>' : ""}
                            <img src="${imagen}" alt="${producto.name}" loading="lazy">
                        </a>
                    </div>
                    <div class="product-card-details">
                        <p class="product-card-category">
                            ${categoria.toUpperCase()}
                        </p>
                        <h3 class="product-card-title">
                            <a href="producto.html?id=${encodeURIComponent(producto.id)}">
                                ${producto.name}
                            </a>
                        </h3>
                        <div class="product-card-footer">
                            <div class="product-card-prices">
                                ${estaEnOferta ? 
                                    `<span class="product-card-old-price">
                                        S/ ${precioAnterior.toFixed(2)}
                                    </span>` : ""}
                                <strong class="${estaEnOferta ? "product-card-sale-price" : ""}">
                                    S/ ${precio.toFixed(2)}
                                </strong>
                            </div>
                            <button class="add-button" type="button" data-product-id="${producto.id}"
                                aria-label="Agregar ${producto.name} al carrito"
                            >+</button>
                        </div>
                    </div>
                </article>`;
        }).join("");
    }

    /* ==========================================
    4. CONEXIÓN DE BOTONES
    ========================================== */
    // Botón principal del detalle del producto
    const btnPrincipal = document.getElementById("producto-boton");
    if (btnPrincipal) {
        btnPrincipal.addEventListener("click", (e) => {
            e.preventDefault();
            if (!productoDetalle) {
                alert("No se pudo cargar el producto.");
                return;
            }
            const grupoTallas = document.getElementById("grupo-tallas");
            const tallaSeleccionada = grupoTallas?.querySelector(".talla-activa");
            if (productoDetalle.sizes?.length > 0 && !tallaSeleccionada) {
                alert("Selecciona una talla antes de continuar.");
                return;
            }
            if (typeof window.iniciarFlujoCompra !== "function") {
                console.error("No se cargó compra.js o falta iniciarFlujoCompra().");
                return;
            }
            window.iniciarFlujoCompra({
                id: productoDetalle.id,
                title: productoDetalle.name,
                category: productoDetalle.category,
                price: Number(productoDetalle.price) || 0,
                previousPrice: Number(productoDetalle.previousPrice) || 0,
                image: window.STREETHYPE_IMAGE(productoDetalle.image),
                sizes: Array.isArray(productoDetalle.sizes) ? productoDetalle.sizes : [],
                size: tallaSeleccionada?.textContent || null
            });
        });
    }
    // ==========================================
    // AGREGAR PRODUCTOS DESDE EL CATÁLOGO
    // ==========================================
    if (catalogoGrid) {
        catalogoGrid.addEventListener("click", (e) => {
            const boton = e.target.closest(".add-button");
            if (!boton) return;
            const producto = productosCatalogo.find(
                item => item.id === boton.dataset.productId);
            if (!producto) {
                console.error("No se encontró el producto:", boton.dataset.productId);
                return;
            }
            if (typeof window.iniciarFlujoCompra !== "function") {
                console.error("No se cargó compra.js o falta iniciarFlujoCompra().");
                return;
            }
            window.iniciarFlujoCompra({
                id: producto.id,
                title: producto.name,
                category: producto.category,
                price: Number(producto.price) || 0,
                previousPrice: Number(producto.previousPrice) || 0,
                badge: producto.badge || "",
                image: window.STREETHYPE_IMAGE(producto.image),
                sizes: Array.isArray(producto.sizes) ? producto.sizes : [],
                size: null
            });
        });
    }

    // ==========================================
    // 5. SUSCRIPCIÓN NEWSLETTER
    // ==========================================
    try {
        const btnSuscripcion = document.querySelector('.newsletter__form button');
        const inputSuscripcion = document.querySelector('.newsletter__form input[type="email"]');
        if (btnSuscripcion && inputSuscripcion) {
            btnSuscripcion.addEventListener('click', (e) => {
                e.preventDefault();
                if (inputSuscripcion.value.trim() !== "" && inputSuscripcion.checkValidity()) {
                    const txtOriginal = btnSuscripcion.textContent;
                    btnSuscripcion.textContent = "¡SUSCRITO ✓!";
                    btnSuscripcion.style.background = "#4CAF50";
                    mostrarToast("¡Suscripción confirmada! Revisa tu correo para tu 15% OFF");
                    setTimeout(() => {
                        btnSuscripcion.textContent = txtOriginal;
                        btnSuscripcion.style.background = "";
                        inputSuscripcion.value = "";
                    }, 2000);
                } else {
                    if (window.M && typeof window.M.toast === "function") {
                        mostrarToast("Por favor ingresa un correo electrónico válido");
                    } else {
                        alert("Por favor ingresa un correo electrónico válido.");
                    }
                    inputSuscripcion.focus();
                }
            });
        }
    } catch (e) { console.warn("Error en newsletter", e); }
});