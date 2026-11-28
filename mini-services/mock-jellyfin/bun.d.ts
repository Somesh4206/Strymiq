/** Ambient types for the Bun runtime APIs used by this mini-service. */
declare global {
  namespace Bun {
    interface BunFile extends Blob {
      readonly size: number;
      slice(start: number, end?: number): BunFile;
    }
    function file(path: string): BunFile;

    interface ServeOptions {
      port?: number;
      idleTimeout?: number;
      fetch: (req: Request) => Response | Promise<Response>;
    }
    interface Server {
      readonly port: number;
    }
    function serve(options: ServeOptions): Server;
  }
}

export {};
