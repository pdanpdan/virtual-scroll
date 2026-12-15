interface BenchApi {
  ready: boolean;
  mountMs: number;
  jump: (index: number) => void;
  jumpSmooth: (index: number) => void;
}

declare global {
  interface Window {
    __bench?: BenchApi;
  }
}

export {};
