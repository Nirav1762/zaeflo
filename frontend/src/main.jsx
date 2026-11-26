import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { router } from "./app/routes/Router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ToastContainer, cssTransition } from "react-toastify";
import { TooltipProvider } from "./components/shadcn/tooltip";

import "@xyflow/react/dist/style.css";
import "react-toastify/dist/ReactToastify.css";

import "./index.css";

const queryClient = new QueryClient();

const BottomToTop = cssTransition({
  enter: "toast-bottom-to-top-enter",
  exit: "toast-bottom-to-top-exit",
});

createRoot(document.getElementById("root")).render(
  <TooltipProvider>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router}></RouterProvider>
      <ToastContainer position="bottom-right" hideProgressBar toastClassName="!p-0 !bg-transparent !shadow-none" bodyClassName="!p-0" closeButton={false} transition={BottomToTop} />
    </QueryClientProvider>
  </TooltipProvider>
);
