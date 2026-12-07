import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createHashRouter, RouterProvider } from "react-router";

import { Providers } from "@/app/Providers";
import { routes } from "@/app/routes";

import "./index.css";

const root = document.getElementById("root");
if (!root)
  throw new Error("Mount Portly: #root element missing from index.html");

createRoot(root).render(
  <StrictMode>
    <Providers>
      <RouterProvider router={createHashRouter(routes)} />
    </Providers>
  </StrictMode>,
);
