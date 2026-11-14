const productos = [
    {nombre: "CHORIPAN", precio: 13},
    {nombre: "CHORIPAN CON PAPAS", precio: 18},
    {nombre: "HAMBURGUESA", precio: 16},
    {nombre: "HAMBURGUESA CON PAPAS", precio: 21},
    {nombre: "PANCETA AHUMADA", precio: 18},
    {nombre: "PANCETA AHUMADA CON PAPAS", precio: 23},
];
const contenedor = document.getElementById("lista-productos")
for (const producto of productos){
    const boton = document.createElement("button");
    boton.textContent = producto.nombre + " - " + producto.precio + "Bs.";
    boton.addEventListener("click", function(){console.log(producto.nombre)})
    contenedor.appendChild(boton);
}