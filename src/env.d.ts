/// <reference path="../.astro/types.d.ts" />

declare namespace Astro {
  interface ClientDirectives {
    'client:load'?: boolean;
    'client:visible'?: boolean;
  }
}
