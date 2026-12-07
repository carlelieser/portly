import type { RouteObject } from "react-router";

import { NotFoundPage } from "@/pages/NotFoundPage";
import { PlaceholderPage } from "@/pages/PlaceholderPage";
import { PortPage } from "@/pages/PortPage";
import { ReportsPage } from "@/pages/ReportsPage";
import { SubmitPage } from "@/pages/SubmitPage";

import { AppShell } from "./AppShell";
import { LANDING_PAGE, PLACEHOLDER_PAGES } from "./navigation";

export const routes: RouteObject[] = [
  {
    element: <AppShell />,
    children: [
      { index: true, element: <PlaceholderPage spec={LANDING_PAGE} /> },
      { path: "reports", element: <ReportsPage /> },
      { path: "port/:id", element: <PortPage /> },
      { path: "submit", element: <SubmitPage /> },
      ...PLACEHOLDER_PAGES.map((spec) => ({
        path: spec.path,
        element: <PlaceholderPage spec={spec} />,
      })),
      { path: "*", element: <NotFoundPage /> },
    ],
  },
  {
    path: "dev/gallery",
    lazy: async () => ({
      Component: (await import("@/dev/MagicUiGallery")).MagicUiGallery,
    }),
  },
];
