import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// react query nos sirve el ciclo de vida de la api, (data, loading, error) + cache, y no race conditions.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      gcTime: 1000 * 60 * 10,
      staleTime: 1000 * 60 * 5,
    },
  },
});

// no usamos localstorage pues el limite es de 5mb y por la cantidad de datos que manejamos es pesado.
// ademas medio troll con las busquedas, por los precios, stock

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      {" "}
      {/* cualquiera pagina o componente dentro de APp comparta esa misma cache. */}
      <App />
      <SpeedInsights debug={false} />
    </QueryClientProvider>
  </StrictMode>,
);