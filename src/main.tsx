
  import { createRoot } from "react-dom/client";
  import App from "./app/App.tsx";
  import "./styles/index.css";

  createRoot(document.getElementById("root")!).render(
    <div className="flex-1 min-h-0 flex flex-col min-w-0">
      <App />
    </div>,
  );
  