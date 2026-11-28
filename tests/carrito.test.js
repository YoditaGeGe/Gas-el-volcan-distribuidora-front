import { describe, expect, it } from "vitest";
import { migrarCarritoAProductos } from "../src/util/carrito";

describe("migración de carritos guardados", function () {
  it("reemplaza el código antiguo del catálogo por el ID actual de la API", function () {
    var carritoAntiguo = [{
      codigo: "11",
      nombre: "Gas 11 kg",
      precio: 20000,
      imagen: "/img/gas11kg.png",
      cantidad: 2
    }];
    var productosActuales = [{
      codigo: "2",
      nombre: "Cilindro 11 kg",
      precio: 14990,
      imagen: "/img/gas11kg.png",
      kilos: 11,
      tipo: "Casa"
    }];

    var resultado = migrarCarritoAProductos(carritoAntiguo, productosActuales);

    expect(resultado[0]).toMatchObject({
      codigo: "2",
      nombre: "Cilindro 11 kg",
      precio: 14990,
      cantidad: 2
    });
  });

  it("no cambia los IDs de productos que ya vienen de la API", function () {
    var carritoActual = [{
      codigo: "5",
      nombre: "Cilindro 15 kg comercial",
      precio: 19490,
      cantidad: 1
    }];

    var resultado = migrarCarritoAProductos(carritoActual, []);

    expect(resultado).toEqual(carritoActual);
  });
});
