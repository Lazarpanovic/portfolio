import "react";

// lets style={{ "--d": "80ms" }} type-check
declare module "react" {
  interface CSSProperties {
    [variable: `--${string}`]: string | number | undefined;
  }
}
