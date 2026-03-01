// ===========================
//   DATOS DEL MENÚ
// ===========================
const productos = [
  // HAMBURGUESAS
  { id: 1, nombre: "Clásica BurgerHub", emoji: "🍔", desc: "Carne angus, lechuga, tomate y salsa especial", precio: 8.99, cat: "hamburguesas" },
  { id: 2, nombre: "Doble Smash", emoji: "🍔", desc: "Doble carne aplastada, queso americano y pepinillos", precio: 10.99, cat: "hamburguesas" },
  { id: 3, nombre: "BBQ Bacon", emoji: "🥓", desc: "Tocino crujiente, aros de cebolla y salsa BBQ", precio: 11.49, cat: "hamburguesas" },
  { id: 4, nombre: "Crispy Chicken", emoji: "🍗", desc: "Pollo empanizado con mayo de chipotle", precio: 9.49, cat: "hamburguesas" },

  // PAPAS
  { id: 5, nombre: "Papas Clásicas", emoji: "🍟", desc: "Papas fritas doradas con sal marina", precio: 3.49, cat: "papas" },
  { id: 6, nombre: "Papas con Queso", emoji: "🧀", desc: "Papas bañadas en salsa de queso cheddar", precio: 4.49, cat: "papas" },
  { id: 7, nombre: "Papas Picosas", emoji: "🌶️", desc: "Con jalapeños, queso y salsa sriracha", precio: 4.99, cat: "papas" },

  // BEBIDAS
  { id: 8, nombre: "Refresco", emoji: "🥤", desc: "Cola, naranja o lima-limón. Tamaño grande", precio: 2.49, cat: "bebidas" },
  { id: 9, nombre: "Malteada de Fresa", emoji: "🍓", desc: "Malteada cremosa hecha al momento", precio: 4.99, cat: "bebidas" },
  { id: 10, nombre: "Limonada Natural", emoji: "🍋", desc: "Limonada fresca con hierbabuena", precio: 2.99, cat: "bebidas" },
  { id: 11, nombre: "Agua Mineral", emoji: "💧", desc: "Con o sin gas, bien fría", precio: 1.49, cat: "bebidas" },

  // POSTRES
  { id: 12, nombre: "Helado de Vainilla", emoji: "🍦", desc: "Suave y cremoso, en cono o vaso", precio: 2.49, cat: "postres" },
  { id: 13, nombre: "Brownie Caliente", emoji: "🍫", desc: "Brownie con helado y salsa de chocolate", precio: 4.49, cat: "postres" },
  { id: 14, nombre: "Churros", emoji: "🥐", desc: "3 churros con azúcar y cajeta para dippear", precio: 3.49, cat: "postres" },
];

// ===========================
//   CARRITO
// ===========================
let carrito = [];

function agregarAlCarrito(id) {
  const producto = productos.find(p => p.id === id);
  const existente = carrito.find(item => item.id === id);

  if (existente) {
    existente.cantidad++;
  } else {
    carrito.push({ ...producto, cantidad: 1 });
  }

  actualizarCarrito();
  animarBoton(id);
}

function actualizarCarrito() {
  const lista = document.getElementById("carritoLista");
  const total = document.getElementById("carritoTotal");
  const count = document.getElementById("carritoCount");

  lista.innerHTML = "";

  if (carrito.length === 0) {
    lista.innerHTML = '<li style="color:#aaa;text-align:center;padding:20px 0">Tu carrito está vacío 🛒</li>';
  } else {
    carrito.forEach(item => {
      const li = document.createElement("li");
      li.className = "carrito-item";
      li.innerHTML = `
        <span>${item.emoji} ${item.nombre} x${item.cantidad}</span>
        <span>$${(item.precio * item.cantidad).toFixed(2)}</span>
      `;
      lista.appendChild(li);
    });
  }

  const totalNum = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
  total.textContent = `$${totalNum.toFixed(2)}`;

  const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  count.textContent = totalItems;
}

function animarBoton(id) {
  const btn = document.querySelector(`[data-id="${id}"]`);
  if (!btn) return;
  btn.textContent = "✓ Agregado";
  btn.style.background = "#2ecc71";
  setTimeout(() => {
    btn.textContent = "+ Agregar";
    btn.style.background = "";
  }, 1000);
}

// ===========================
//   RENDERIZAR MENÚ
// ===========================
function renderMenu(filtro = "todos") {
  const grid = document.getElementById("menuGrid");
  grid.innerHTML = "";

  const filtrados = filtro === "todos" ? productos : productos.filter(p => p.cat === filtro);

  filtrados.forEach((p, i) => {
    const tarjeta = document.createElement("div");
    tarjeta.className = "tarjeta";
    tarjeta.style.animationDelay = `${i * 0.06}s`;
    tarjeta.innerHTML = `
      <div class="tarjeta-emoji">${p.emoji}</div>
      <div class="tarjeta-info">
        <div class="tarjeta-nombre">${p.nombre}</div>
        <div class="tarjeta-desc">${p.desc}</div>
        <div class="tarjeta-footer">
          <span class="tarjeta-precio">$${p.precio.toFixed(2)}</span>
          <button class="btn-agregar" data-id="${p.id}" onclick="agregarAlCarrito(${p.id})">+ Agregar</button>
        </div>
      </div>
    `;
    grid.appendChild(tarjeta);
  });
}

// ===========================
//   FILTROS DE CATEGORÍA
// ===========================
document.querySelectorAll(".cat-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".cat-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderMenu(btn.dataset.cat);
  });
});

// ===========================
//   CARRITO TOGGLE
// ===========================
document.getElementById("btnCarrito").addEventListener("click", () => {
  document.getElementById("carrito").classList.toggle("abierto");
});

document.getElementById("cerrarCarrito").addEventListener("click", () => {
  document.getElementById("carrito").classList.remove("abierto");
});

// ===========================
// ENVIAR PEDIDO A SUPABASE
// ===========================

async function enviarPedido() {

  if (carrito.length === 0) {
    alert("¡Agrega algo al carrito primero! 🍔");
    return;
  }

  // calcular total
  const total = carrito.reduce(
    (acc, item) => acc + item.precio * item.cantidad,
    0
  );

  const { data, error } = await supabaseClient
    .from("pedidos")
    .insert([
      {
        productos: carrito,
        total: total,
        estado: "pendiente"
      }
    ]);

  if (error) {
    console.error(error);
    alert("❌ Error al enviar pedido");
    return;
  }

  alert("✅ Pedido enviado a cocina");

  carrito = [];
  actualizarCarrito();
  document.getElementById("carrito").classList.remove("abierto");
}

document
  .querySelector(".btn-pedir")
  .addEventListener("click", enviarPedido);

// ===========================
//   INICIO
// ===========================
renderMenu();
actualizarCarrito();