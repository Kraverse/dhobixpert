/** Static fallback marker: the parent HeroVisual keeps the approved hero image visible at all times. */
export function SceneFallback() {
  return <span aria-hidden="true" data-scene-fallback className="absolute inset-0 pointer-events-none" />;
}
