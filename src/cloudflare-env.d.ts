// Ambient type declaration for the Cloudflare Workers module env import.
// Runtime value is provided by workerd; unknown-typed access keeps the
// fail-closed gate logic unchanged (property reads yield unknown).
declare module "cloudflare:workers" {
  export const env: Record<string, unknown>;
}
