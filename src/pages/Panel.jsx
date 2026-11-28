import { useEffect, useState } from "react";
import TituloSeccion from "../components/molecules/TituloSeccion";
import FormProducto from "../components/organisms/FormProducto";
import ListaAdmin from "../components/organisms/ListaAdmin";
import Mensaje from "../components/atoms/Mensaje";

function Panel(props) {
  const [editando, setEditando] = useState(null);
  const [aviso, setAviso] = useState("");
  const [tipoAviso, setTipoAviso] = useState("ok");

  useEffect(function () {
    document.title = "Gas El Volcán | Panel";
  }, []);

  function guardar(datos) {
    var accion;
    var texto;

    if (editando) {
      accion = props.editarProducto(editando.codigo, datos);
      texto = "Producto actualizado.";
    } else {
      accion = props.agregarProducto(datos);
      texto = "Producto agregado al catálogo.";
    }

    Promise.resolve(accion).then(function () {
      setEditando(null);
      setTipoAviso("ok");
      setAviso(texto);
    }).catch(function () {
      setTipoAviso("error");
      setAviso("No se pudo guardar el producto en la base de datos.");
    });
  }

  function borrar(codigo) {
    var seguro = window.confirm("¿Seguro que quieres eliminar este producto?");
    if (!seguro) {
      return;
    }

    Promise.resolve(props.eliminarProducto(codigo)).then(function () {
      if (editando && editando.codigo == codigo) {
        setEditando(null);
      }
      setTipoAviso("ok");
      setAviso("Producto eliminado.");
    }).catch(function () {
      setTipoAviso("error");
      setAviso("No se pudo eliminar el producto. Si tiene pedidos, primero hay que borrarlos.");
    });
  }

  function editarProducto(producto) {
    setEditando(producto);

    window.requestAnimationFrame(function () {
      var formulario = document.getElementById("formulario-producto");
      if (formulario) {
        formulario.scrollIntoView({ behavior: "smooth", block: "start" });
        var nombre = document.getElementById("nombreProducto");
        if (nombre) {
          nombre.focus({ preventScroll: true });
        }
      }
    });
  }

  return (
    <main>
      <TituloSeccion
        titulo="Panel de control"
        texto="Agrega o modifica los cilindros del catálogo. La imagen de los productos nuevos es genérica."
      />

      <FormProducto
        producto={editando}
        onGuardar={guardar}
        onCancelar={function () { setEditando(null); }}
      />

      {aviso && (
        <section className="carrito-seccion">
          <Mensaje texto={aviso} tipo={tipoAviso} />
        </section>
      )}

      <ListaAdmin
        productos={props.productos}
        onEditar={editarProducto}
        onEliminar={borrar}
      />
    </main>
  );
}

export default Panel;
