/** Ambient types for Bun-only APIs used by the local video scripts. */
declare module "bun" {
  export type S3Options = Record<string, unknown>;
  export class S3Client {
    constructor(options: S3Options);
    put(key: string, body: unknown, options?: S3Options): Promise<unknown>;
    exists(key: string): Promise<boolean>;
    delete(key: string): Promise<void>;
  }
}
