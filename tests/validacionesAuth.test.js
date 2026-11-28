import { describe, expect, it } from "vitest";
import {
  correoPermitidoRegistro,
  edadDesdeFechaNacimiento
} from "../src/util/validacionesAuth";

describe("validación de correo", function () {
  it("acepta direcciones de Gmail", function () {
    expect(correoPermitidoRegistro("persona@gmail.com")).toBe(true);
  });

  it("acepta direcciones de Hotmail sin distinguir mayúsculas", function () {
    expect(correoPermitidoRegistro("persona@HOTMAIL.COM")).toBe(true);
  });

  it("rechaza proveedores no permitidos", function () {
    expect(correoPermitidoRegistro("persona@empresa.cl")).toBe(false);
  });

  it("rechaza direcciones incompletas", function () {
    expect(correoPermitidoRegistro("persona@")).toBe(false);
  });
});

describe("edad desde fecha de nacimiento", function () {
  var hoy = new Date(2030, 0, 1);

  it("considera mayor de edad a quien cumple 18 años hoy", function () {
    expect(edadDesdeFechaNacimiento("2012-01-01", hoy)).toBe(18);
  });

  it("considera menor de edad a quien cumple 18 años mañana", function () {
    expect(edadDesdeFechaNacimiento("2012-01-02", hoy)).toBe(17);
  });

  it("rechaza una fecha inexistente del calendario", function () {
    expect(edadDesdeFechaNacimiento("2012-02-30", hoy)).toBeNull();
  });

  it("rechaza una fecha futura", function () {
    expect(edadDesdeFechaNacimiento("2030-01-02", hoy)).toBeNull();
  });
});
