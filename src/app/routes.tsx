import type { RouteObject } from "react-router";

import { AboutPage } from "@/pages/AboutPage";
import { LandingPage } from "@/pages/LandingPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { PortPage } from "@/pages/PortPage";
import { ReportsPage } from "@/pages/ReportsPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { SubmitPage } from "@/pages/SubmitPage";

import { AppShell } from "./AppShell";

export const routes: RouteObject[] = [
  {
    element: <AppShell />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: "reports", element: <ReportsPage /> },
      { path: "port/:id", element: <PortPage /> },
      { path: "about", element: <AboutPage /> },
      { path: "submit", element: <SubmitPage /> },
      { path: "settings", element: <SettingsPage /> },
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
