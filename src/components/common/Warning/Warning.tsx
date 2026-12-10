import eye from "@assets/icons/eye.gif";
import "./Warning.css";
import { useState } from "react";
export function Warning() {
  const [isVisible, setIsVisible] = useState(true);
  return (
    <>
      {isVisible && (
        <div className="warning-container">
          <div className="doted-container warning">
            <img width="110" src={eye} alt="ojito" />
            <h4>¿hola? ¿como has llegado aquí?</h4>
            <p>
              Esta página simplemente está en un desarrollo *muy* maduro. El
              acceso en sí es limitado.
              <br />
                         <br />
              <strong style={{ fontSize: "16px", color: "white" }}>
                 Los productos pueden estar desactualizados, pues no se
                actualizan los datos 24/7 de momento.
              </strong>
              <br />
              <br /> Cualquier error, sugerencia o simplemente que tengas ganas
              de hablarme, te dejo mi Discord: aike.milanesa
            </p>
            <button onClick={() => setIsVisible(false)}>Entiendo</button>
          </div>
        </div>
      )}
    </>
  );
}

export default Warning;
