import type { RouteObject } from "react-router";

import { AboutPage } from "@/pages/AboutPage";
import { LandingPage } from "@/pages/LandingPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { PlaceholderPage } from "@/pages/PlaceholderPage";
import { PortPage } from "@/pages/PortPage";
import { ReportsPage } from "@/pages/ReportsPage";
import { SubmitPage } from "@/pages/SubmitPage";

import { AppShell } from "./AppShell";
import { PLACEHOLDER_PAGES } from "./navigation";

export const routes: RouteObject[] = [
  {
    element: <AppShell />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: "reports", element: <ReportsPage /> },
      { path: "port/:id", element: <PortPage /> },
      { path: "about", element: <AboutPage /> },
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
