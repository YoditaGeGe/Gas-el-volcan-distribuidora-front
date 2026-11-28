import api from "./api";

class PedidoService {
  crear(clienteId, productoId, total, metodoPago) {
    return api.post("/v1/pedidos", {
      cliente: { id: Number(clienteId) },
      producto: { id: Number(productoId) },
      total: Number(total),
      metodoPago: metodoPago || "EFECTIVO"
    });
  }

  crearDesdeCarrito(clienteId, carrito, pago) {
    var self = this;
    var pendientes = Promise.resolve();

    carrito.forEach(function (item) {
      var codigo = item.codigo;
      var precio = item.precio;
      var veces = Number(item.cantidad) || 1;
      for (var i = 0; i < veces; i++) {
        pendientes = pendientes.then(function () {
          return self.crear(clienteId, codigo, precio, pago);
        });
      }
    });

    return pendientes;
  }
}

export default new PedidoService();
