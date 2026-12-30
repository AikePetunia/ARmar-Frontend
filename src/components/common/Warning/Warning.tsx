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
              <br /> Cualquier error, sugerencia o quieras estar al tanto, tenes
              el <a href="https://discord.gg/6zfKgxE3Fr"> discord </a>
            </p>
            <button onClick={() => setIsVisible(false)}>Entiendo</button>
          </div>
        </div>
      )}
    </>
  );
}

export default Warning;
