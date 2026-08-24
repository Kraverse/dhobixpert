"use client";

import { useEffect, useState, type ComponentType } from "react";

type AppComponent = ComponentType;

export function PreservedAppLoader() {
  const [App, setApp] = useState<AppComponent | null>(null);

  useEffect(() => {
    let active = true;

    import("@/App").then((module) => {
      if (active) setApp(() => module.default);
    });

    return () => {
      active = false;
    };
  }, []);

  return App ? <App /> : <div className="min-h-screen bg-[#FAFCFC]" aria-busy="true" />;
}
