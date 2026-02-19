import { RouterProvider } from "react-router-dom";
import { router } from "./router";
import { AuthProvider } from "./context/AuthProvider";
import PlayerProvider from "./context/PlayerProvider";

function App() {
  return (
    <PlayerProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </PlayerProvider>
  );
}

export default App;
