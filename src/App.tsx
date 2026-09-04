"use client";

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import About from "@/views/About";
import Book from "@/views/Book";
import Contact from "@/views/Contact";
import Faq from "@/views/Faq";
import HowItWorks from "@/views/HowItWorks";
import { Legal } from "@/views/Legal";
import NotFound from "@/views/NotFound";
import Services from "@/views/Services";
import Tracking from "@/views/Tracking";
import Reviews from "@/views/Reviews";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./views/Home";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/services"} component={Services} />
      <Route path={"/how-it-works"} component={HowItWorks} />
      <Route path={"/about"} component={About} />
      <Route path={"/contact"} component={Contact} />
      <Route path={"/faq"} component={Faq} />
      <Route path={"/book"} component={Book} />
      <Route path={"/tracking"} component={Tracking} />
      <Route path={"/reviews"} component={Reviews} />
      <Route path={"/privacy"} component={() => <Legal type="privacy" />} />
      <Route path={"/terms"} component={() => <Legal type="terms" />} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
