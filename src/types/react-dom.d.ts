// @types/react-dom is not installed; this is the only part the app uses
declare module "react-dom" {
  export function flushSync<T>(callback: () => T): T;
}
