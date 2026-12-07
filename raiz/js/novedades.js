document.addEventListener('DOMContentLoaded', () => {
  // Inicialización segura de Materialize (Waves / Chips)
  if (window.M && typeof window.M.AutoInit === 'function') {
    window.M.AutoInit();
  }

  // Inicialización de Tooltips de Bootstrap 5
  if (window.bootstrap && window.bootstrap.Tooltip) {
    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => {
      new window.bootstrap.Tooltip(el);
    });
  }

  // ==========================================
  // 1. SISTEMA DE CARRITO Y REDIRECCIÓN
  // ==========================================
  
  function agregarAlCarrito(nombreProducto, precioProducto, talla = 'Única', garantia = 'Ninguna') {
      let carrito = JSON.parse(localStorage.getItem('carritoStore')) || [];
      
      carrito.push({
          producto: nombreProducto,
          precio: parseFloat(precioProducto),
          talla: talla,
          garantia: garantia,
          fecha: new Date().toLocaleDateString()
      });
      
      localStorage.setItem('carritoStore', JSON.stringify(carrito));
      
      const cartCount = document.querySelector('.cart-count');
      if (cartCount) {
          cartCount.textContent = carrito.length;
      }
      
      mostrarNotificacion(`¡Añadido: ${nombreProducto} (Talla: ${talla})! Redirigiendo al carrito... 🛒`, '#10ac84');
  }

  function mostrarNotificacion(mensaje, color = '#10ac84') {
      const toast = document.createElement('div');
      toast.innerText = mensaje;
      
      Object.assign(toast.style, {
          position: 'fixed', bottom: '30px', right: '30px',
          backgroundColor: color, color: 'white',
          padding: '15px 30px', borderRadius: '10px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
          fontWeight: 'bold', zIndex: '9999',
          opacity: '0', transform: 'translateY(50px)',
          transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
      });

      document.body.appendChild(toast);
      setTimeout(() => { toast.style.opacity = '1'; toast.style.transform = 'translateY(0)'; }, 50);
      setTimeout(() => {
          toast.style.opacity = '0'; toast.style.transform = 'translateY(50px)';
          setTimeout(() => toast.remove(), 400);
      }, 3500);
  }

  const carritoInicial = JSON.parse(localStorage.getItem('carritoStore')) || [];
  const cartCount = document.querySelector('.cart-count');
  if (cartCount) {
      cartCount.textContent = carritoInicial.length;
  }

  // ==========================================
  // 2. MODAL DE SELECCIÓN DE TALLA Y GARANTÍA + REDIRECCIÓN
  // ==========================================
(function () {
  const reservaModal = document.getElementById('reserva-modal');
  const btnCerrarModal = document.getElementById('btn-cerrar-modal');
  const spanNombre = document.getElementById('modal-producto-nombre');
  const spanPrecioBase = document.getElementById('modal-producto-precio-base');
  const selectTalla = document.getElementById('compra-talla-select');
  const btnSinProt = document.getElementById('btn-sin-proteccion');
  const btnConProt = document.getElementById('btn-con-proteccion');

  let productoSeleccionado = '';
  let precioSeleccionado = 0;

  // Limpia cualquier wrapper duplicado que Materialize cree en el select de talla
  function limpiarSelectTalla() {
    if (!selectTalla) return;
    const wrapper = selectTalla.closest('.select-wrapper');
    if (wrapper && wrapper.parentElement) {
      wrapper.parentElement.insertBefore(selectTalla, wrapper);
      wrapper.remove();
    }
    selectTalla.style.display = 'block';
  }

  limpiarSelectTalla();

  document.querySelectorAll('.btn-reserva').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      limpiarSelectTalla();
      productoSeleccionado = btn.getAttribute('data-producto') || 'Producto';
      precioSeleccionado = parseFloat(btn.getAttribute('data-precio')) || 0;

      if (spanNombre) spanNombre.textContent = productoSeleccionado;
      if (spanPrecioBase) spanPrecioBase.textContent = precioSeleccionado;
      if (selectTalla) selectTalla.value = '';

      const radioSin = reservaModal?.querySelector('input[name="warranty"][value="0"]');
      if (radioSin) radioSin.checked = true;

      if (reservaModal) reservaModal.classList.add('active');
    });
  });

  if (btnCerrarModal && reservaModal) {
    btnCerrarModal.addEventListener('click', () => {
      reservaModal.classList.remove('active');
    });
  }

  function guardarYRedirigir(conGarantia) {
    const talla = selectTalla ? selectTalla.value : '';
    if (!talla) {
      if (typeof mostrarNotificacion === 'function') {
        mostrarNotificacion('Por favor, elige una talla antes de continuar', '#ff4757');
      } else {
        alert('Por favor, elige una talla antes de continuar');
      }
      if (selectTalla) selectTalla.focus();
      return;
    }

    const costoGarantia = conGarantia ? 45 : 0;
    const precioFinal = precioSeleccionado + costoGarantia;
    const garantiaTexto = conGarantia ? '1 Año de Reparación' : 'Sin Garantía';

    if (typeof agregarAlCarrito === 'function') {
      agregarAlCarrito(productoSeleccionado, precioFinal, talla, garantiaTexto);
    } else {
      const carrito = JSON.parse(localStorage.getItem('carritoStore')) || [];
      carrito.push({
        producto: productoSeleccionado,
        precio: precioFinal,
        talla: talla,
        garantia: garantiaTexto,
        fecha: new Date().toLocaleDateString()
      });
      localStorage.setItem('carritoStore', JSON.stringify(carrito));
      const cartCount = document.querySelector('.cart-count');
      if (cartCount) cartCount.textContent = carrito.length;
    }

    if (reservaModal) reservaModal.classList.remove('active');

    setTimeout(() => {
      window.location.href = 'carrito.html';
    }, 900);
  }

  // Usa capture: true para asegurar que el clic en "Continuar sin protección" siempre se ejecute
  if (btnSinProt) {
    btnSinProt.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const radioSin = reservaModal?.querySelector('input[name="warranty"][value="0"]');
      if (radioSin) radioSin.checked = true;
      guardarYRedirigir(false);
    }, true);
  }

  if (btnConProt) {
    btnConProt.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const radioCon = reservaModal?.querySelector('input[name="warranty"][value="45"]');
      if (radioCon) radioCon.checked = true;
      guardarYRedirigir(true);
    }, true);
  }
})();

  // ==========================================
  // 3. ASISTENTE VIRTUAL BASADO EN REGLAS (ÁRBOL DE DECISIONES)
  // ==========================================

  const chatModal = document.getElementById('chat-modal');
  const btnChat = document.getElementById('btn-chat');
  const btnCerrarChat = document.getElementById('btn-cerrar-chat');
  const chatMessages = document.getElementById('chat-messages');
  const chatOptions = document.getElementById('chat-options');

  const arbolDecision = {
      inicio: {
          texto: "¡Hola! Bienvenido a STREETHYPE. ¿En qué podemos ayudarte hoy?",
          opciones: [
              { texto: "📦 Consultar envíos y plazos", siguiente: "envios" },
              { texto: "📏 Guía de tallas", siguiente: "tallas" },
              { texto: "🛡️ Información de garantía", siguiente: "garantia" }
          ]
      },
      envios: {
          texto: "Realizamos envíos a todo el país. Los pedidos en preventa o drops tardan de 3 a 5 días hábiles en despacharse.",
          opciones: [
              { texto: "↩️ Volver al menú principal", siguiente: "inicio" },
              { texto: "❌ Cerrar chat", siguiente: "cerrar" }
          ]
      },
      tallas: {
          texto: "Trabajamos con cortes oversize y estándar. Puedes revisar las tallas (S, M, L, XL) directamente al hacer clic en 'Reservar' en cualquier producto.",
          opciones: [
              { texto: "↩️ Volver al menú principal", siguiente: "inicio" },
              { texto: "❌ Cerrar chat", siguiente: "cerrar" }
          ]
      },
      garantia: {
          texto: "Ofrecemos una garantía opcional de 1 año por S/ 45 que incluye diagnóstico gratuito, reparación experta y recambios originales.",
          opciones: [
              { texto: "↩️ Volver al menú principal", siguiente: "inicio" },
              { texto: "❌ Cerrar chat", siguiente: "cerrar" }
          ]
      }
  };

  function mostrarPasoChat(clavePaso) {
      if (!chatMessages || !chatOptions) return;
      chatMessages.innerHTML = '';
      chatOptions.innerHTML = '';

      const paso = arbolDecision[clavePaso];
      if (!paso) return;

      const msgDiv = document.createElement('div');
      msgDiv.className = 'chat-bubble bot';
      msgDiv.innerText = paso.texto;
      chatMessages.appendChild(msgDiv);

      paso.opciones.forEach(op => {
          const btn = document.createElement('button');
          btn.className = 'chat-option-btn';
          btn.innerText = op.texto;
          btn.addEventListener('click', () => {
              if (op.siguiente === 'cerrar') {
                  chatModal.classList.remove('active');
              } else {
                  mostrarPasoChat(op.siguiente);
              }
          });
          chatOptions.appendChild(btn);
      });
  }

  if (btnChat && chatModal) {
      btnChat.addEventListener('click', (e) => {
          e.preventDefault(); 
          chatModal.classList.add('active');
          mostrarPasoChat('inicio');
      });
  }

  if (btnCerrarChat && chatModal) {
      btnCerrarChat.addEventListener('click', () => {
          chatModal.classList.remove('active');
      });
  }

  // ==========================================
  // 4. INTERACTIVIDAD LOOKBOOK (CHIPS MATERIALIZE) Y SIDEBAR
  // ==========================================

  const lookChips = document.querySelectorAll('[data-look-filter]');
  const lookItems = document.querySelectorAll('[data-look-item]');

  lookChips.forEach(chip => {
      chip.addEventListener('click', () => {
          const filter = chip.getAttribute('data-look-filter');
          lookChips.forEach(c => c.classList.remove('active'));
          chip.classList.add('active');

          lookItems.forEach(item => {
              const category = item.getAttribute('data-look-item');
              if (filter === 'all' || category === filter) {
                  item.classList.remove('lookbook-dimmed');
              } else {
                  item.classList.add('lookbook-dimmed');
              }
          });
      });
  });

  const sidebarItems = document.querySelectorAll('.sidebar-item');
  sidebarItems.forEach(link => {
      link.addEventListener('click', () => {
          sidebarItems.forEach(item => item.classList.remove('active'));
          link.classList.add('active');
      });
  });

  // ==========================================
  // 5. ANIMACIONES DE ENTRADA AL HACER SCROLL
  // ==========================================

  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver((entries, observer) => {
          entries.forEach(entry => {
              if (entry.isIntersecting) {
                  entry.target.classList.add('is-visible');
                  observer.unobserve(entry.target);
              }
          });
      }, { threshold: 0.12 });

      revealElements.forEach(el => revealObserver.observe(el));
  } else {
      revealElements.forEach(el => el.classList.add('is-visible'));
  }

  // Countdown timer
  const countDownDate = new Date().getTime() + (3 * 24 * 60 * 60 * 1000);
  setInterval(() => {
      const now = new Date().getTime();
      const distance = countDownDate - now;
      if (document.getElementById("dias")) {
          document.getElementById("dias").innerText = String(Math.floor(distance / (1000 * 60 * 60 * 24))).padStart(2, '0');
          document.getElementById("horas").innerText = String(Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))).padStart(2, '0');
          document.getElementById("minutos").innerText = String(Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0');
          document.getElementById("segundos").innerText = String(Math.floor((distance % (1000 * 60)) / 1000)).padStart(2, '0');
      }
  }, 1000);

});