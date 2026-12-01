import { routePaths } from "@/shared/routes/routePaths";
import { createBrowserRouter } from "react-router";

export const mainLayoutRoutes = createBrowserRouter([
  {
    path: routePaths.settings,
    lazy: () => import("../../pages/chat"),
  },
]);
