import productosIniciales from "../datos/productosIniciales";

function migrarCarritoAProductos(carrito, productosActuales) {
  return carrito.map(function (item) {
    var productoAnterior = productosIniciales.find(function (producto) {
      return producto.codigo === String(item.codigo) && producto.nombre === item.nombre;
    });

    if (!productoAnterior) {
      return item;
    }

    var productoActual = productosActuales.find(function (producto) {
      return Number(producto.kilos) === Number(productoAnterior.kilos) &&
        producto.tipo === productoAnterior.tipo;
    });

    if (!productoActual) {
      return item;
    }

    return {
      ...item,
      codigo: productoActual.codigo,
      nombre: productoActual.nombre,
      precio: productoActual.precio,
      imagen: productoActual.imagen
    };
  });
}

export { migrarCarritoAProductos };
