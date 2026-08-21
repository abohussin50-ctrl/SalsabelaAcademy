import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./lib/i18n";

document.documentElement.classList.remove("dark");

createRoot(document.getElementById("root")!).render(<App />);
