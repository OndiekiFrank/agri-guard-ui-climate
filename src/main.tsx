import React from "react";
import ReactDOM from "react-dom/client";
import AgriguardPreview from "./App"; // <- remove leading slash and no .tsx needed

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AgriguardPreview />
  </React.StrictMode>
);
