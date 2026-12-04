const productos = [
    {nombre: "CHORIPAN", precio: 13, categoria: "CHORIPANES"},
    {nombre: "CHORIPAN CON PAPAS", precio: 18, categoria: "CHORIPANES"},
    {nombre: "CHORIZO RELLENO DE QUESO", precio: 15, categoria: "CHORIPANES"},
    {nombre: "CHORIZO RELLENO DE QUESO CON PAPAS", precio: 20, categoria: "CHORIPANES"},
    {nombre: "HAMBURGUESA", precio: 17, categoria: "HAMBURGUESAS"},
    {nombre: "HAMBURGUESA CON PAPAS", precio: 22, categoria: "HAMBURGUESAS"},
    {nombre: "HAMBURGUESA DOBLE", precio: 23, categoria: "HAMBURGUESAS"},
    {nombre: "HAMBURGUESA DOBLE CON PAPAS", precio: 28, categoria: "HAMBURGUESAS"},
    {nombre: "PANCETA AHUMADA", precio: 18, categoria: "PANCETA"},
    {nombre: "PANCETA AHUMADA CON PAPAS", precio: 23, categoria: "PANCETA"},
    {nombre: "PANCEBURGER", precio: 29, categoria: "ESPECIALES"},
    {nombre: "CHORIBURGER", precio: 27, categoria: "ESPECIALES"},
    {nombre: "LIMONADA", precio: 4, categoria: "REFRESCOS"},
    {nombre: "CHICHA MORADA", precio: 5, categoria: "REFRESCOS"},
    {nombre: "MINIS", precio: 3, categoria: "REFRESCOS"},
    {nombre: "PEQUES", precio: 5, categoria: "REFRESCOS"},
    {nombre: "CHORIZO", precio: 7, categoria: "EXTRAS"},
    {nombre: "PAPA", precio: 10, categoria: "EXTRAS"},
];

const pedido =[

];
const contenedor = document.getElementById("botones-productos");
let ultimaCategoria = "";

for (const producto of productos) {
    if (producto.categoria && producto.categoria !== ultimaCategoria) {
        const titulo = document.createElement("h3");
        titulo.textContent = producto.categoria;
        contenedor.appendChild(titulo);
        ultimaCategoria = producto.categoria;
    }

    const boton = document.createElement("button");
    boton.textContent = producto.nombre + " - " + producto.precio + " Bs.";
    boton.addEventListener("click", function () {
        agregarProducto(producto);
    });
    contenedor.appendChild(boton);
}

function agregarProducto(producto) {
    const existente = pedido.find(function (item) {
        return item.nombre === producto.nombre;
    });
    if (existente) {
        existente.cantidad++;
    } else {
        pedido.push({ nombre: producto.nombre, precio: producto.precio, cantidad: 1 });
    }
    mostrarPedido();
}

function mostrarPedido() {
    const lista = document.getElementById("lista-pedido");
    lista.innerHTML = "";
    let total = 0;

    for (const item of pedido) {
        const li = document.createElement("li");

        const texto = document.createElement("span");
        texto.textContent = item.nombre + " x" + item.cantidad + " = Bs." + (item.precio * item.cantidad);

        const botonMenos = document.createElement("button");
        botonMenos.textContent = " - ";
        botonMenos.addEventListener("click", function () {
            cambiarCantidad(item.nombre, -1);
        });

        const botonMas = document.createElement("button");
        botonMas.textContent = "+";
        botonMas.addEventListener("click", function () {
            cambiarCantidad(item.nombre, 1);
        });

        li.appendChild(texto);
        li.appendChild(botonMenos);
        li.appendChild(botonMas);
        lista.appendChild(li);

        total += item.precio * item.cantidad;
    }

    document.getElementById("total").textContent = total;
}

function cambiarCantidad(nombre, cambio) {
    const item = pedido.find(function (i) {
        return i.nombre === nombre;
    });
    item.cantidad += cambio;

    if (item.cantidad <= 0) {
        const posicion = pedido.indexOf(item);
        pedido.splice(posicion, 1);
    }

    mostrarPedido();
}

const CLAVE_VENTAS = "sharks-crew-ventas";

function leerVentas() {
    const guardado = localStorage.getItem(CLAVE_VENTAS);
    return guardado ? JSON.parse(guardado) : [];
}

function guardarVentas(ventas) {
    localStorage.setItem(CLAVE_VENTAS, JSON.stringify(ventas));
}

function fechaDeHoy() {
    const ahora = new Date();
    const anio = ahora.getFullYear();
    const mes = String(ahora.getMonth() + 1).padStart(2, "0");
    const dia = String(ahora.getDate()).padStart(2, "0");
    return anio + "-" + mes + "-" + dia;
}

function registrarVenta() {
    if (pedido.length === 0) {
        alert("El pedido está vacío");
        return;
    }

    // La primera vez pide el número; queda guardado en este celular
    const numero = obtenerNumero(false);

    let total = 0;
    for (const item of pedido) {
        total += item.precio * item.cantidad;
    }

    const venta = {
        id: Date.now(),
        dia: fechaDeHoy(),
        items: JSON.parse(JSON.stringify(pedido)),
        total: total,
        paraLlevar: document.getElementById("para-llevar").checked
    };

    const ventas = leerVentas();
    ventas.push(venta);
    guardarVentas(ventas);

    const numeroPedido = ventas.filter(function (v) {
        return v.dia === venta.dia;
    }).length;

    pedido.length = 0;
    document.getElementById("para-llevar").checked = false;
    mostrarPedido();
    mostrarVentas();

    if (numero) {
        enviarWhatsApp(venta, numeroPedido, numero);
    } else {
        alert("Venta registrada: Bs. " + total);
    }
}
function vaciarPedido() {
    pedido.length = 0;
    document.getElementById("para-llevar").checked = false;
    mostrarPedido();
}
document.getElementById("btn-cobrar").addEventListener("click", registrarVenta);
document.getElementById("btn-limpiar").addEventListener("click", vaciarPedido);

function mostrarVentas() {
    const dia = document.getElementById("fecha-reporte").value;
    const ventas = leerVentas().filter(function (venta) {
        return venta.dia === dia;
    });

    // Total y cantidad de pedidos
    let totalDia = 0;
    for (const venta of ventas) {
        totalDia += venta.total;
    }
    document.getElementById("total-dia").textContent = totalDia;
        document.getElementById("cantidad-pedidos").textContent = ventas.length;

    const cantidadLlevar = ventas.filter(function (venta) {
        return venta.paraLlevar;
    }).length;
    document.getElementById("cantidad-llevar").textContent = cantidadLlevar;
    // Unidades vendidas por producto
    const conteo = {};
    for (const venta of ventas) {
        for (const item of venta.items) {
            conteo[item.nombre] = (conteo[item.nombre] || 0) + item.cantidad;
        }
    }
    const listaVendidos = document.getElementById("lista-vendidos");
    listaVendidos.innerHTML = "";
    for (const nombre in conteo) {
        const li = document.createElement("li");
        li.textContent = nombre + ": " + conteo[nombre];
        listaVendidos.appendChild(li);
    }

    // Detalle de cada venta
    const listaVentas = document.getElementById("lista-ventas");
    listaVentas.innerHTML = "";
    ventas.forEach(function (venta, indice) {
        const hora = new Date(venta.id).toLocaleTimeString("es-BO", {
            hour: "2-digit",
            minute: "2-digit"
        });
        const detalle = venta.items.map(function (item) {
            return item.nombre + " x" + item.cantidad;
        }).join(", ");

        const li = document.createElement("li");
        const texto = document.createElement("span");
                const llevar = venta.paraLlevar ? "PARA LLEVAR - " : "";
        texto.textContent = "#" + (indice + 1) + " - " + hora + " - " + llevar + "Bs." + venta.total + " (" + detalle + ")";

        const botonAnular = document.createElement("button");
        botonAnular.textContent = "Anular";
        botonAnular.addEventListener("click", function () {
            anularVenta(venta.id);
        });

                const botonEnviar = document.createElement("button");
        botonEnviar.textContent = "Reenviar";
        botonEnviar.addEventListener("click", function () {
            const numero = obtenerNumero(false);
            if (numero) {
                enviarWhatsApp(venta, indice + 1, numero);
            }
        });

        li.appendChild(texto);
        li.appendChild(botonEnviar);
        li.appendChild(botonAnular);
        listaVentas.appendChild(li);
    });
}

function anularVenta(id) {
    if (!confirm("¿Anular esta venta?")) {
        return;
    }
    const ventas = leerVentas().filter(function (venta) {
        return venta.id !== id;
    });
    guardarVentas(ventas);
    mostrarVentas();
}

document.getElementById("fecha-reporte").value = fechaDeHoy();
document.getElementById("fecha-reporte").addEventListener("change", mostrarVentas);
mostrarVentas();

function exportarVentas() {
    const dia = document.getElementById("fecha-reporte").value;
    const ventas = leerVentas().filter(function (venta) {
        return venta.dia === dia;
    });

    if (ventas.length === 0) {
        alert("No hay ventas en esta fecha");
        return;
    }

    // Sumar cantidad y total por producto
    const resumen = {};
    for (const venta of ventas) {
        for (const item of venta.items) {
            if (!resumen[item.nombre]) {
                resumen[item.nombre] = { cantidad: 0, total: 0 };
            }
            resumen[item.nombre].cantidad += item.cantidad;
            resumen[item.nombre].total += item.precio * item.cantidad;
        }
    }

    // Ordenar: los más vendidos primero
    const nombres = Object.keys(resumen).sort(function (a, b) {
        return resumen[b].cantidad - resumen[a].cantidad;
    });

    const filas = [["Producto", "Cantidad", "Total (Bs)"]];
    let totalUnidades = 0;
    let totalBs = 0;

    for (const nombre of nombres) {
        filas.push([nombre, resumen[nombre].cantidad, resumen[nombre].total]);
        totalUnidades += resumen[nombre].cantidad;
        totalBs += resumen[nombre].total;
    }

        // Platos con papas (todo producto cuyo nombre diga "CON PAPAS")
    let platosConPapas = 0;
    let platosConPapasLlevar = 0;
    for (const venta of ventas) {
        for (const item of venta.items) {
            if (item.nombre.indexOf("CON PAPAS") !== -1) {
                platosConPapas += item.cantidad;
                if (venta.paraLlevar) {
                    platosConPapasLlevar += item.cantidad;
                }
            }
        }
    }

    filas.push([]);
    filas.push(["TOTAL", totalUnidades, totalBs]);
    filas.push([]);
    filas.push(["Platos con papas", platosConPapas]);
    filas.push(["Platos con papas para llevar", platosConPapasLlevar]);

    const csv = filas.map(function (fila) {
        return fila.join(";");
    }).join("\r\n");

        const archivo = new File(["\uFEFF" + csv], "ventas-" + dia + ".csv", { type: "text/csv" });

    // En iPhone y celulares modernos: abre el menú de compartir
    if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
        navigator.share({ files: [archivo], title: "Ventas " + dia }).catch(function () {});
        return;
    }

    // En computadora: descarga normal
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(archivo);
    enlace.download = archivo.name;
    document.body.appendChild(enlace);
    enlace.click();
    document.body.removeChild(enlace);
    setTimeout(function () {
        URL.revokeObjectURL(enlace.href);
    }, 1000);
}

document.getElementById("btn-exportar").addEventListener("click", exportarVentas);

const CLAVE_NUMERO = "sharks-crew-numero";

function obtenerNumero(cambiar) {
    let numero = localStorage.getItem(CLAVE_NUMERO);
    if (!numero || cambiar) {
        const escrito = prompt(
            "Número de WhatsApp que recibe los pedidos (con código de país, ej: 59171234567):",
            numero || "591"
        );
        if (!escrito) {
            return numero;
        }
        numero = escrito.replace(/\D/g, "");
        localStorage.setItem(CLAVE_NUMERO, numero);
    }
    return numero;
}

function armarMensaje(venta, numeroPedido) {
    let texto = "*PEDIDO #" + numeroPedido + "*";
    if (venta.paraLlevar) {
        texto += " - PARA LLEVAR";
    }
    texto += "\n";
    for (const item of venta.items) {
        texto += item.cantidad + " x " + item.nombre + "\n";
    }
    texto += "Total: Bs. " + venta.total;
    return texto;
}

function enviarWhatsApp(venta, numeroPedido, numero) {
    const texto = armarMensaje(venta, numeroPedido);
    window.location.href = "https://wa.me/" + numero + "?text=" + encodeURIComponent(texto);
}

document.getElementById("btn-numero").addEventListener("click", function () {
    obtenerNumero(true);
});
