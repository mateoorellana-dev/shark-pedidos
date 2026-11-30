const productos = [
    {nombre: "CHORIPAN", precio: 13},
    {nombre: "CHORIPAN CON PAPAS", precio: 18},
    {nombre: "HAMBURGUESA", precio: 16},
    {nombre: "HAMBURGUESA CON PAPAS", precio: 21},
    {nombre: "PANCETA AHUMADA", precio: 18},
    {nombre: "PANCETA AHUMADA CON PAPAS", precio: 23},
];
const pedido =[

];
const contenedor = document.getElementById("botones-productos")

for (const producto of productos) {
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