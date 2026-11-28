import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import TituloSeccion from "../components/molecules/TituloSeccion";
import ItemCarrito from "../components/molecules/ItemCarrito";
import FormCheckout from "../components/organisms/FormCheckout";
import Boton from "../components/atoms/Boton";
import { formatoPrecio } from "../util/ayudas";
import ClienteService from "../services/ClienteService";
import PedidoService from "../services/PedidoService";
import ProductoService from "../services/ProductoService";
import { migrarCarritoAProductos } from "../util/carrito";

function Carrito(props) {
  const [pedidoHecho, setPedidoHecho] = useState(false);
  const [errorPedido, setErrorPedido] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(function () {
    document.title = "Gas El Volcán | Carrito";
  }, []);

  var cantidad = 0;
  var total = 0;

  props.carrito.forEach(function (item) {
    cantidad = cantidad + Number(item.cantidad);
    total = total + item.precio * item.cantidad;
  });

  function confirmar(datos) {
    if (enviando) {
      return;
    }

    setErrorPedido("");
    setEnviando(true);
    var lineas = props.carrito.map(function (item) {
      return { ...item };
    });
    var totalPedido = total;

    ProductoService.listar().then(function (productosActuales) {
      lineas = migrarCarritoAProductos(lineas, productosActuales);
      var idsDisponibles = new Set(productosActuales.map(function (producto) {
        return String(producto.codigo);
      }));

      if (lineas.some(function (item) {
        return !idsDisponibles.has(String(item.codigo));
      })) {
        var error = new Error("El carrito contiene un producto que ya no existe.");
        error.code = "PRODUCTO_NO_DISPONIBLE";
        throw error;
      }

      totalPedido = lineas.reduce(function (suma, item) {
        return suma + Number(item.precio) * Number(item.cantidad);
      }, 0);

      return ClienteService.guardarPedido({
        nombre: datos.nombre,
        direccion: datos.direccion,
        comuna: datos.comuna,
        telefono: localStorage.getItem("telefono") || "900000000",
        correo: localStorage.getItem("correo") || null,
        referencia: datos.comentario
      });
    }).then(function (cliente) {
      return PedidoService.crearDesdeCarrito(cliente.id, lineas, datos.pago);
    }).then(function () {
      localStorage.setItem("ultimoPedido", JSON.stringify({
        datos: datos,
        total: totalPedido,
        productos: lineas
      }));
      props.vaciarCarrito();
      if (props.onPedido) {
        props.onPedido();
      }
      setPedidoHecho(true);
    }).catch(function (error) {
      if (error.code === "PRODUCTO_NO_DISPONIBLE") {
        setErrorPedido(error.message + " Vuelve a elegirlo desde el catálogo.");
        return;
      }
      if (error.response && error.response.status == 409) {
        if (typeof error.response.data === "string" && error.response.data !== "") {
          setErrorPedido(error.response.data);
        } else {
          setErrorPedido("No hay stock suficiente para uno de los cilindros.");
        }
        return;
      }
      if (error.response && (error.response.status == 400 || error.response.status == 404)) {
        setErrorPedido("No se encontró el cliente o uno de los productos del pedido. Actualiza el carrito e inténtalo nuevamente.");
        return;
      }
      if (!error.response) {
        setErrorPedido("No se pudo conectar con el servidor. Inténtalo nuevamente.");
        return;
      }
      setErrorPedido("No se pudo guardar el pedido en la base de datos.");
    }).finally(function () {
      setEnviando(false);
    });
  }

  return (
    <main>
      <TituloSeccion
        titulo="Tu carrito"
        texto="Revisa los productos y el total de tu pedido."
      />

      <section className="carrito-seccion">
        {props.carrito.length == 0 ? (
          <p className="carrito-vacio">
            {pedidoHecho ? "Pedido registrado. Te contactaremos para el despacho." : "Tu carrito está vacío."}
          </p>
        ) : (
          props.carrito.map(function (item) {
            return (
              <ItemCarrito
                key={item.codigo}
                item={item}
                onEliminar={props.onEliminar}
              />
            );
          })
        )}

        {props.carrito.length > 0 && (
          <div className="resumen-carrito">
            <p>Total de productos: <strong>{cantidad}</strong></p>
            <p className="total-carrito">Total: <strong>{formatoPrecio(total)}</strong></p>
            <Boton secundario onClick={props.onVaciar}>Vaciar carrito</Boton>
            <Boton to="/productos">Seguir comprando</Boton>
          </div>
        )}

        {props.carrito.length == 0 && !pedidoHecho && (
          <p className="enlace-form centro-texto">
            <Link to="/productos">Ir a productos</Link>
          </p>
        )}
      </section>

      {errorPedido && (
        <section className="carrito-seccion">
          <p className="carrito-vacio">{errorPedido}</p>
        </section>
      )}

      {props.carrito.length > 0 && (
        <FormCheckout onConfirmar={confirmar} enviando={enviando} />
      )}
    </main>
  );
}

export default Carrito;
