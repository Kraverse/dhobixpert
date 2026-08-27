import { Component, type ErrorInfo, type PropsWithChildren, type ReactNode } from "react";
import { SceneFallback } from "@/components/3d/SceneFallback";

type SceneErrorBoundaryState = { hasError: boolean };
type SceneErrorBoundaryProps = PropsWithChildren<{ onSceneFailure?: () => void }>;

export class SceneErrorBoundary extends Component<SceneErrorBoundaryProps, SceneErrorBoundaryState> {
  state: SceneErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // The already-rendered hero image remains the complete visual fallback.
    this.props.onSceneFailure?.();
  }

  render(): ReactNode {
    return this.state.hasError ? <SceneFallback /> : this.props.children;
  }
}
