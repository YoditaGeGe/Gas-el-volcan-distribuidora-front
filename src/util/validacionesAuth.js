function correoValido(correo) {
  if (typeof correo !== "string") {
    return false;
  }

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim());
}

function correoPermitidoRegistro(correo) {
  if (!correoValido(correo)) {
    return false;
  }

  return /^[^\s@]+@(gmail\.com|hotmail\.com)$/i.test(correo.trim());
}

function edadDesdeFechaNacimiento(fecha, hoy) {
  if (typeof fecha !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return null;
  }

  var partes = fecha.split("-").map(Number);
  var anio = partes[0];
  var mes = partes[1];
  var dia = partes[2];
  var nacimiento = new Date(anio, mes - 1, dia);

  if (
    nacimiento.getFullYear() !== anio ||
    nacimiento.getMonth() !== mes - 1 ||
    nacimiento.getDate() !== dia
  ) {
    return null;
  }

  var fechaActual = hoy || new Date();
  if (nacimiento > fechaActual) {
    return null;
  }

  var edad = fechaActual.getFullYear() - anio;
  var aunNoCumple =
    fechaActual.getMonth() < mes - 1 ||
    (fechaActual.getMonth() === mes - 1 && fechaActual.getDate() < dia);

  if (aunNoCumple) {
    edad--;
  }

  return edad;
}

export { correoValido, correoPermitidoRegistro, edadDesdeFechaNacimiento };
