import { RouterProvider } from "react-router";
import { useInitializeAuthentication } from "./hooks/useAuthentication";
import { router } from "./routes";

export default function App() {
  useInitializeAuthentication();
  return <RouterProvider router={router} />;
}
