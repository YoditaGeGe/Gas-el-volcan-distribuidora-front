import { Navigate } from "react-router-dom";
import { rolDeToken } from "../services/api";

function RutaPrivada(props) {
  var token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (props.soloAdmin && rolDeToken(token) !== "ADMIN") {
    return <Navigate to="/" replace />;
  }

  return props.children;
}

export default RutaPrivada;
