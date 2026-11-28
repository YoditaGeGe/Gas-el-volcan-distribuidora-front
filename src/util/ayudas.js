import gas5kg from "../../img/gas5kg.png";
import gas11kg from "../../img/gas11kg.png";
import gas15kg from "../../img/gas15kg.png";

function formatoPrecio(precio) {
  return "$" + Number(precio).toLocaleString("es-CL");
}

function normalizarImagen(src) {
  if (!src) {
    return gas11kg;
  }

  var partes = src.split("img/");
  if (partes.length > 1) {
    var imagenes = {
      "gas5kg.png": gas5kg,
      "gas11kg.png": gas11kg,
      "gas15kg.png": gas15kg
    };
    if (imagenes[partes[1]]) {
      return imagenes[partes[1]];
    }
    return "/img/" + partes[1];
  }

  return src;
}

export { formatoPrecio, normalizarImagen };
