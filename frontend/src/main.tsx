import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, CartProvider, ThemeProvider } from "@/contexts";
import { I18nProvider } from "@/i18n";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import { BrowserRouter } from "react-router";
import { Toaster } from "sonner";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <HelmetProvider>
              <I18nProvider>
                <TooltipProvider>
                  <App />
                  <Toaster richColors position="top-right" />
                </TooltipProvider>
              </I18nProvider>
            </HelmetProvider>
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);
