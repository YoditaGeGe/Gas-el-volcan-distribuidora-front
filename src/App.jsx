import React, { useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";

// 1. IMPORTAMOS EL SERVICIO DE API
import ProductoService from "./services/ProductoService";
import { cerrarSesionApi, renovarToken, rolDeToken } from "./services/api";
import productosIniciales from "./datos/productosIniciales";
import { migrarCarritoAProductos } from "./util/carrito";

import Encabezado from "./components/organisms/Encabezado";
import Pie from "./components/organisms/Pie";
import RutaPrivada from "./components/RutaPrivada";

import Inicio from "./pages/Inicio";
import Productos from "./pages/Productos";
import Producto from "./pages/Producto";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import Carrito from "./pages/Carrito";
import Perfil from "./pages/Perfil";
import Panel from "./pages/Panel";
import Error404 from "./pages/Error404";

import ListaProductos from "./components/ProductosList";
import ProductoForm from "./components/ProductosForm";

function leerLista(clave, valorInicial) {
  var texto = localStorage.getItem(clave);
  if (!texto) {
    return valorInicial;
  }
  try {
    return JSON.parse(texto);
  } catch (error) {
    return valorInicial;
  }
}

function App() {
  const location = useLocation();
  const [productos, setProductos] = useState(productosIniciales);

  const [carrito, setCarrito] = useState(function () {
    return leerLista("carrito", []);
  });

  const [favoritos, setFavoritos] = useState(function () {
    return leerLista("favoritos", []);
  });

  const [temaOscuro, setTemaOscuro] = useState(function () {
    return localStorage.getItem("temaOscuro") === "si";
  });

  const [sesion, setSesion] = useState(function () {
    return !!localStorage.getItem("token");
  });

  const [esAdmin, setEsAdmin] = useState(function () {
    return rolDeToken(localStorage.getItem("token")) === "ADMIN";
  });

  // CARGAR PRODUCTOS DESDE EL BACKEND AL INICIAR
  useEffect(function () {
    renovarToken().finally(function () {
      var token = localStorage.getItem("token");
      setSesion(!!token);
      setEsAdmin(rolDeToken(token) === "ADMIN");
      cargarProductos();
    });
  }, []);

  function cargarProductos() {
    ProductoService.listar()
      .then(function (datos) {
        setProductos(datos);
        setCarrito(function (carritoActual) {
          return migrarCarritoAProductos(carritoActual, datos);
        });
      })
      .catch(function (error) {
        console.error("Error al obtener productos del backend:", error);
      });
  }

  useEffect(function () {
    localStorage.setItem("carrito", JSON.stringify(carrito));
  }, [carrito]);

  useEffect(function () {
    localStorage.setItem("favoritos", JSON.stringify(favoritos));
  }, [favoritos]);

  useEffect(function () {
    localStorage.setItem("temaOscuro", temaOscuro ? "si" : "no");
    if (temaOscuro) {
      document.body.classList.add("oscuro");
    } else {
      document.body.classList.remove("oscuro");
    }
  }, [temaOscuro]);

  useEffect(function () {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [location.pathname]);

  function agregarAlCarrito(producto, cantidad) {
    var enCarrito = 0;
    var nuevo = carrito.map(function (item) {
      return { ...item };
    });

    var existe = nuevo.find(function (item) {
      return item.codigo === producto.codigo;
    });

    if (existe) {
      enCarrito = Number(existe.cantidad);
    }

    if (enCarrito + cantidad > Number(producto.stock)) {
      alert("No hay suficiente stock. Quedan " + producto.stock + ".");
      return false;
    }

    if (existe) {
      existe.cantidad = Number(existe.cantidad) + Number(cantidad);
    } else {
      nuevo.push({
        codigo: producto.codigo,
        nombre: producto.nombre,
        precio: producto.precio,
        imagen: producto.imagen,
        cantidad: Number(cantidad)
      });
    }

    setCarrito(nuevo);
    return true;
  }

  function eliminarDelCarrito(codigo) {
    var nuevo = carrito.filter(function (item) {
      return item.codigo !== codigo;
    });
    setCarrito(nuevo);
  }

  function vaciarCarrito() {
    setCarrito([]);
  }

  function toggleFavorito(codigo) {
    var yaEsta = favoritos.indexOf(codigo) !== -1;
    if (yaEsta) {
      setFavoritos(favoritos.filter(function (item) {
        return item !== codigo;
      }));
    } else {
      setFavoritos(favoritos.concat(codigo));
    }
  }

  // AGREGAR PRODUCTO EN SPRING BOOT (POST)
  function agregarProducto(datos) {
    var nuevoProducto = {
      codigo: String(Date.now()),
      nombre: datos.nombre,
      resumen: datos.descripcion,
      descripcion: datos.descripcion,
      precio: Number(datos.precio),
      extra: "Peso: " + datos.kilos + " kg. Uso: " + datos.tipo + ". Despacho a domicilio en Chillán.",
      kilos: Number(datos.kilos),
      tipo: datos.tipo,
      stock: Number(datos.stock)
    };

    return ProductoService.crear(nuevoProducto).then(function () {
      return cargarProductos();
    });
  }

  // EDITAR PRODUCTO EN SPRING BOOT (PUT)
  function editarProducto(codigo, datos) {
    var productoActualizado = {
      codigo: codigo,
      nombre: datos.nombre,
      resumen: datos.descripcion,
      descripcion: datos.descripcion,
      precio: Number(datos.precio),
      extra: "Peso: " + datos.kilos + " kg. Uso: " + datos.tipo + ". Despacho a domicilio en Chillán.",
      kilos: Number(datos.kilos),
      tipo: datos.tipo,
      stock: Number(datos.stock)
    };

    return ProductoService.actualizar(codigo, productoActualizado).then(function () {
      return cargarProductos();
    });
  }

  // ELIMINAR PRODUCTO EN SPRING BOOT (DELETE)
  function eliminarProducto(codigo) {
    return ProductoService.eliminar(codigo).then(function () {
      setFavoritos(favoritos.filter(function (item) {
        return item !== codigo;
      }));
      return cargarProductos();
    });
  }

  function cerrarSesion() {
    cerrarSesionApi();
    setSesion(false);
    setEsAdmin(false);
  }

  var cantidadCarrito = 0;
  carrito.forEach(function (item) {
    cantidadCarrito += Number(item.cantidad);
  });

  return (
    <div>
      <Encabezado
        sesion={sesion}
        esAdmin={esAdmin}
        cantidad={cantidadCarrito}
        temaOscuro={temaOscuro}
        onTema={function () {
          setTemaOscuro(!temaOscuro);
        }}
        onCerrar={cerrarSesion}
      />

      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route
          path="/productos"
          element={
            <Productos
              productos={productos}
              favoritos={favoritos}
              onFavorito={toggleFavorito}
            />
          }
        />
        <Route
          path="/producto/:codigo"
          element={
            <Producto
              productos={productos}
              favoritos={favoritos}
              onFavorito={toggleFavorito}
              agregarAlCarrito={agregarAlCarrito}
            />
          }
        />
        <Route
          path="/login"
          element={<Login setSesion={setSesion} setEsAdmin={setEsAdmin} />}
        />
        <Route path="/registro" element={<Registro />} />
        <Route
          path="/carrito"
          element={
            <Carrito
              carrito={carrito}
              onEliminar={eliminarDelCarrito}
              onVaciar={vaciarCarrito}
              vaciarCarrito={vaciarCarrito}
              onPedido={cargarProductos}
            />
          }
        />
        <Route
          path="/perfil"
          element={
            <RutaPrivada>
              <Perfil />
            </RutaPrivada>
          }
        />
        <Route
          path="/panel"
          element={
            <RutaPrivada soloAdmin>
              <Panel
                productos={productos}
                agregarProducto={agregarProducto}
                editarProducto={editarProducto}
                eliminarProducto={eliminarProducto}
              />
            </RutaPrivada>
          }
        />
        <Route
          path="/lista-productos"
          element={
            <RutaPrivada soloAdmin>
              <ListaProductos
                productos={productos}
                eliminarProducto={eliminarProducto}
              />
            </RutaPrivada>
          }
        />
        <Route
          path="/productos-admin/nuevo"
          element={
            <RutaPrivada soloAdmin>
              <ProductoForm />
            </RutaPrivada>
          }
        />
        <Route
          path="/productos-admin/editar/:codigo"
          element={
            <RutaPrivada soloAdmin>
              <ProductoForm />
            </RutaPrivada>
          }
        />
        <Route path="*" element={<Error404 />} />
      </Routes>

      <Pie />
    </div>
  );
}

export default App;