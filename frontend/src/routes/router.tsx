import { createBrowserRouter, Navigate } from "react-router-dom";
import { PanelLayout } from "./PanelLayout";
import { LoginPage } from "@/features/auth/LoginPage";
import { ResumenPage } from "@/features/resumen/ResumenPage";
import { SeleccionesPage } from "@/features/selecciones/SeleccionesPage";
import { PartidosPage } from "@/features/partidos/PartidosPage";
import { PosicionesPage } from "@/features/posiciones/PosicionesPage";
import { NotFoundPage } from "./NotFoundPage";

export const router = createBrowserRouter([
  { path: "/", element: <Navigate to="/panel" replace /> },
  { path: "/login", element: <LoginPage /> },
  {
    path: "/panel",
    element: <PanelLayout />,
    children: [
      { index: true, element: <ResumenPage /> },
      { path: "selecciones", element: <SeleccionesPage /> },
      { path: "partidos", element: <PartidosPage /> },
      { path: "posiciones", element: <PosicionesPage /> },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
]);
