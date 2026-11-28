import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json"
  }
});

var renovacionEnCurso = null;

api.interceptors.request.use(function (config) {
  var token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = "Bearer " + token;
  }
  return config;
});

export function rolDeToken(token) {
  if (!token) {
    return "";
  }
  try {
    var texto = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    while (texto.length % 4 !== 0) {
      texto += "=";
    }
    var datos = JSON.parse(atob(texto));
    return datos.role || "";
  } catch (error) {
    return "";
  }
}

function guardarTokens(data) {
  if (data && data.token) {
    localStorage.setItem("token", data.token);
  }
  if (data && data.refreshToken) {
    localStorage.setItem("refreshToken", data.refreshToken);
  }
}

export function aplicarSesion(data) {
  guardarTokens(data);
  localStorage.setItem("sesion", "si");
  if (rolDeToken(data && data.token) === "ADMIN") {
    localStorage.setItem("esAdmin", "si");
  } else {
    localStorage.removeItem("esAdmin");
  }
}

function limpiarSesionLocal() {
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("sesion");
  localStorage.removeItem("esAdmin");
}

export function renovarToken() {
  var refreshToken = localStorage.getItem("refreshToken");
  if (!refreshToken) {
    return Promise.resolve(false);
  }
  if (renovacionEnCurso) {
    return renovacionEnCurso;
  }

  renovacionEnCurso = api.post("/v1/auth/refresh", { refreshToken: refreshToken }).then(function (res) {
    aplicarSesion(res.data);
    return true;
  }).catch(function (error) {
    var status = error.response && error.response.status;
    if (status === 401 || status === 400) {
      limpiarSesionLocal();
    }
    return false;
  }).finally(function () {
    renovacionEnCurso = null;
  });

  return renovacionEnCurso;
}

api.interceptors.response.use(function (respuesta) {
  return respuesta;
}, function (error) {
  var config = error.config || {};
  var status = error.response && error.response.status;
  var esLogin = config.url && config.url.indexOf("/v1/auth/") !== -1;

  if (status !== 401 || esLogin || config.yaReintento) {
    return Promise.reject(error);
  }

  config.yaReintento = true;
  return renovarToken().then(function (ok) {
    if (!ok) {
      return Promise.reject(error);
    }
    config.headers.Authorization = "Bearer " + localStorage.getItem("token");
    return api(config);
  });
});

export function cerrarSesionApi() {
  var refreshToken = localStorage.getItem("refreshToken");
  limpiarSesionLocal();
  if (!refreshToken) {
    return Promise.resolve();
  }
  return api.post("/v1/auth/logout", { refreshToken: refreshToken }).catch(function () {});
}

export default api;
