import api from "./api";

function armarCliente(datos) {
  var nombre = (datos.nombre || "").trim();
  if (datos.apellido) {
    nombre = nombre + " " + datos.apellido.trim();
  }

  var direccion = (datos.direccion || "").trim();
  if (datos.comuna) {
    direccion = direccion + ", " + datos.comuna;
  }
  if (datos.referencia) {
    direccion = direccion + ". " + datos.referencia.trim();
  }
  if (direccion.length > 200) {
    direccion = direccion.slice(0, 200);
  }

  var telefono = String(datos.telefono || "900000000").replace(/\D/g, "");
  if (telefono.length > 20) {
    telefono = telefono.slice(0, 20);
  }
  if (telefono.length < 8) {
    telefono = "900000000";
  }

  var cuerpo = {
    nombre: nombre.slice(0, 120),
    direccion: direccion,
    telefono: telefono,
    email: datos.correo || datos.email || null
  };
  if (datos.clave) {
    cuerpo.clave = datos.clave;
  }
  return cuerpo;
}

class ClienteService {
  crear(datos) {
    return api.post("/v1/clientes", armarCliente(datos)).then(function (res) {
      return res.data;
    });
  }

  actualizar(id, datos) {
    return api.put("/v1/clientes/" + id, armarCliente(datos)).then(function (res) {
      return res.data;
    });
  }

  guardarPerfil(datos) {
    if (!localStorage.getItem("token") || localStorage.getItem("esAdmin") === "si") {
      return this.guardar(datos);
    }

    var self = this;
    return api.get("/v1/clientes/actual").then(function (res) {
      var id = res.data && res.data.id;
      if (!id) {
        throw new Error("La respuesta del cliente actual no incluye un ID.");
      }

      localStorage.setItem("clienteId", id);
      return self.actualizar(id, datos);
    });
  }

  guardar(datos) {
    var id = localStorage.getItem("clienteId");
    var self = this;
    var peticion = this.crear(datos);

    if (id && !localStorage.getItem("token")) {
      return Promise.resolve({ id: Number(id) });
    }

    if (id) {
      peticion = this.actualizar(id, datos).catch(function (error) {
        if (!error.response || error.response.status !== 404) {
          throw error;
        }

        localStorage.removeItem("clienteId");
        return self.crear(datos);
      });
    }

    return peticion.then(function (guardado) {
      if (guardado && guardado.id) {
        localStorage.setItem("clienteId", guardado.id);
      }
      return guardado;
    });
  }

  guardarPedido(datos) {
    var self = this;
    var token = localStorage.getItem("token");

    if (token && localStorage.getItem("esAdmin") !== "si") {
      return api.get("/v1/clientes/actual").then(function (res) {
        localStorage.setItem("clienteId", res.data.id);
        return self.actualizar(res.data.id, datos);
      }).catch(function (error) {
        if (!error.response || error.response.status !== 404) {
          throw error;
        }
        return self.crear(datos);
      }).then(function (guardado) {
        if (guardado && guardado.id) {
          localStorage.setItem("clienteId", guardado.id);
        }
        return guardado;
      });
    }

    var invitado = Object.assign({}, datos);
    delete invitado.correo;
    delete invitado.email;
    return this.guardar(invitado);
  }
}

export default new ClienteService();
