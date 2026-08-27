import { lazy, Suspense, useCallback, useState } from "react";
import { SceneErrorBoundary } from "@/components/3d/SceneErrorBoundary";
import { SceneFallback } from "@/components/3d/SceneFallback";

const FabricScrollScene = lazy(() => import("@/components/3d/FabricScrollScene").then((module) => ({ default: module.FabricScrollScene })));

/** Desktop-only presentation layer. It owns no product state and cannot capture pointer input. */
export function ScrollSceneHost() {
  const [sceneFailed, setSceneFailed] = useState(false);
  const onSceneFailure = useCallback(() => setSceneFailed(true), []);

  if (sceneFailed) return <SceneFallback />;

  return (
    <div aria-hidden="true" className="absolute inset-0 z-10 pointer-events-none">
      <SceneErrorBoundary onSceneFailure={onSceneFailure}>
        <Suspense fallback={<SceneFallback />}>
          <FabricScrollScene onSceneFailure={onSceneFailure} />
        </Suspense>
      </SceneErrorBoundary>
    </div>
  );
}
