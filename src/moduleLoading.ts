// Issues/Problems Found: The calculator engine was imported again on every tab change, and the import and failure handling lived inline in App.tsx where it could not be tested.
// Fix/Solution Applied: Small helpers decide when the engine still needs loading and run a lazy import with separate success and failure callbacks, so both paths can be tested without a browser. (Batboy_Supreme)

/** True when the calculator engine still needs to be loaded for the current screen. */
export function shouldLoadCalculatorEngine(activeTab: string, engineLoaded: boolean): boolean {
  return activeTab !== 'landing' && !engineLoaded;
}

/**
 * Runs a lazy import. onLoaded runs with the module; onError runs if the import
 * fails or if onLoaded throws. Neither runs once isCancelled() returns true.
 */
export function loadModule<T>(
  importer: () => Promise<T>,
  onLoaded: (mod: T) => void,
  onError: (error: unknown) => void,
  isCancelled: () => boolean = () => false
): Promise<void> {
  return importer()
    .then((mod) => {
      if (!isCancelled()) onLoaded(mod);
    })
    .catch((error) => {
      if (!isCancelled()) onError(error);
    });
}
