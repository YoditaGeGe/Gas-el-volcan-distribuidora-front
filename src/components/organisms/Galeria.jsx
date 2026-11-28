import gas5kg from "../../../img/gas5kg.png";
import gas11kg from "../../../img/gas11kg.png";
import gas15kg from "../../../img/gas15kg.png";

function Galeria() {
  return (
    <section className="galeria">
      <img src={gas5kg} alt="Cilindro de gas de 5 kg" />
      <img src={gas11kg} alt="Cilindro de gas de 11 kg" />
      <img src={gas15kg} alt="Cilindro de gas de 15 kg" />
    </section>
  );
}

export default Galeria;
