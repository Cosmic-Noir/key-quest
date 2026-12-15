import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "App";
import reportWebVitals from "reportWebVitals";
import { Space } from "components/space";
import watchedIndexHtml from "../../../../public/index.html";

import "index.css";

import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";

const queryClient = new QueryClient();

// Importing the served HTML makes its edits trigger esbuild's reload event too.
if (process.env.NODE_ENV === "development" && watchedIndexHtml) {
  new EventSource("/esbuild").addEventListener("change", () =>
    window.location.reload()
  );
}

document.addEventListener("DOMContentLoaded", () => {
  const rootElement = document.getElementById("root");

  if (rootElement) {
    const root = ReactDOM.createRoot(rootElement);
    root.render(
      <React.StrictMode>
        <QueryClientProvider client={queryClient}>
          <Space />
          <App />
        </QueryClientProvider>
      </React.StrictMode>
    );
  }
});
