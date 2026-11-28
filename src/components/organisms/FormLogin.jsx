import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Form } from "react-bootstrap";
import Campo from "../molecules/Campo";
import Mensaje from "../atoms/Mensaje";
import Boton from "../atoms/Boton";
import admin from "../../datos/admin";
import { correoValido } from "../../util/validacionesAuth";
import api, { aplicarSesion, rolDeToken } from "../../services/api";

function FormLogin(props) {
  const navigate = useNavigate();
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [tipo, setTipo] = useState("");

  function entrar(e) {
    e.preventDefault();

    var correoLimpio = correo.trim();

    setMensaje("");
    setTipo("");

    if (correoLimpio == "") {
      setMensaje("El correo es obligatorio.");
      setTipo("error");
      return;
    }

    if (!correoValido(correoLimpio)) {
      setMensaje("El correo no tiene un formato válido.");
      setTipo("error");
      return;
    }

    if (clave == "") {
      setMensaje("La contraseña es obligatoria.");
      setTipo("error");
      return;
    }

    if (clave.length < 6) {
      setMensaje("La contraseña debe tener al menos 6 caracteres.");
      setTipo("error");
      return;
    }

    var usuarioApi = correoLimpio;
    if (correoLimpio == admin.correo) {
      usuarioApi = "admin";
    }

    api.post("/v1/auth/login", {
      username: usuarioApi,
      password: clave
    }).then(function (res) {
      aplicarSesion(res.data);
      var entroComoAdmin = rolDeToken(res.data.token) === "ADMIN";

      if (entroComoAdmin) {
        localStorage.setItem("usuario", JSON.stringify({
          nombre: admin.nombre,
          apellido: admin.apellido,
          correo: admin.correo,
          telefono: admin.telefono,
          direccion: admin.direccion,
          comuna: admin.comuna,
          tipoCliente: admin.tipoCliente,
          referencia: admin.referencia,
          cambioCilindro: admin.cambioCilindro,
          fecha: admin.fecha
        }));
      } else {
        localStorage.removeItem("clave");
        localStorage.setItem("correo", correoLimpio);
        localStorage.setItem("usuario", JSON.stringify({
          nombre: localStorage.getItem("nombre") || "",
          apellido: localStorage.getItem("apellido") || "",
          correo: correoLimpio,
          telefono: localStorage.getItem("telefono") || "",
          direccion: localStorage.getItem("direccion") || "",
          comuna: localStorage.getItem("comuna") || "",
          tipoCliente: localStorage.getItem("tipoCliente") || "",
          referencia: localStorage.getItem("referencia") || "",
          cambioCilindro: localStorage.getItem("cambioCilindro") || "",
          fecha: localStorage.getItem("fecha") || ""
        }));
      }

      props.setEsAdmin(entroComoAdmin);
      props.setSesion(true);
      alert("Inicio de sesión correcto.");
      navigate("/");
    }).catch(function () {
      setMensaje("Correo o contraseña incorrectos. Si la cuenta es antigua, regístrate de nuevo.");
      setTipo("error");
    });
  }

  return (
    <Form className="formulario" onSubmit={entrar} noValidate>
      <Mensaje texto={mensaje} tipo={tipo} />

      <Campo
        id="correo"
        label="Correo"
        tipo="email"
        value={correo}
        onChange={function (e) { setCorreo(e.target.value); }}
      />
      <Campo
        id="clave"
        label="Contraseña"
        tipo="password"
        value={clave}
        onChange={function (e) { setClave(e.target.value); }}
      />

      <Boton type="submit">Entrar</Boton>

      <p className="enlace-form">
        ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
      </p>
      <p className="enlace-form">
        <Link to="/">Volver al inicio</Link>
      </p>
    </Form>
  );
}

export default FormLogin;
