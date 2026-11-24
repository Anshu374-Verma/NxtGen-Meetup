import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

localStorage.removeItem("ng-theme");

document.documentElement.classList.remove("dark");
document.documentElement.removeAttribute("data-ng-theme");
document.documentElement.style.colorScheme = "light";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);