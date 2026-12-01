import { createBrowserRouter } from "react-router";
import { QueryProvider } from "./providers/query-provider";
import { RouterProvider } from "react-router/dom";

export const App = () => {
  return (
    <QueryProvider>
      <RouterProvider router={createBrowserRouter([])}/>
    </QueryProvider>
  );
};
