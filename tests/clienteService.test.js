import { afterEach, describe, expect, it, vi } from "vitest";
import api from "../src/services/api";
import ClienteService from "../src/services/ClienteService";

describe("guardado de clientes", function () {
  afterEach(function () {
    vi.restoreAllMocks();
    delete globalThis.localStorage;
  });

  it("crea un cliente nuevo cuando el ID guardado ya no existe", async function () {
    var valores = new Map([["clienteId", "88"], ["token", "token-de-prueba"]]);
    globalThis.localStorage = {
      getItem: function (clave) {
        return valores.get(clave) || null;
      },
      setItem: function (clave, valor) {
        valores.set(clave, String(valor));
      },
      removeItem: function (clave) {
        valores.delete(clave);
      }
    };

    vi.spyOn(api, "put").mockRejectedValue({ response: { status: 404 } });
    vi.spyOn(api, "post").mockResolvedValue({ data: { id: 12 } });

    var resultado = await ClienteService.guardar({
      nombre: "María",
      direccion: "Calle 1",
      telefono: "900000000",
      correo: "maria@gmail.com"
    });

    expect(api.put).toHaveBeenCalledWith("/v1/clientes/88", expect.any(Object));
    expect(api.post).toHaveBeenCalledWith("/v1/clientes", expect.any(Object));
    expect(resultado.id).toBe(12);
    expect(valores.get("clienteId")).toBe("12");
  });

  it("actualiza el perfil usando el ID del cliente autenticado", async function () {
    var valores = new Map([["clienteId", "88"], ["token", "token-de-prueba"]]);
    globalThis.localStorage = {
      getItem: function (clave) {
        return valores.get(clave) || null;
      },
      setItem: function (clave, valor) {
        valores.set(clave, String(valor));
      },
      removeItem: function (clave) {
        valores.delete(clave);
      }
    };

    vi.spyOn(api, "get").mockResolvedValue({ data: { id: 42 } });
    vi.spyOn(api, "put").mockResolvedValue({ data: { id: 42 } });
    vi.spyOn(api, "post");

    var resultado = await ClienteService.guardarPerfil({
      nombre: "María",
      direccion: "Calle 1",
      telefono: "900000000",
      correo: "maria@gmail.com"
    });

    expect(api.get).toHaveBeenCalledWith("/v1/clientes/actual");
    expect(api.put).toHaveBeenCalledWith("/v1/clientes/42", expect.any(Object));
    expect(api.post).not.toHaveBeenCalled();
    expect(resultado.id).toBe(42);
    expect(valores.get("clienteId")).toBe("42");
  });
});
