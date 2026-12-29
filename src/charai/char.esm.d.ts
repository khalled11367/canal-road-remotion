export type CharSkin = {
  readonly name: string;
  readonly [key: string]: unknown;
};

export type CharDiagnostic = {
  readonly level?: string;
  readonly line?: number;
  readonly msg?: string;
  readonly message?: string;
};

export type CharFilmInstance = {
  readonly duration: number;
  readonly frame: (t: number) => string;
  readonly diagnostics?: readonly CharDiagnostic[];
};

export type CharMountResult = {
  readonly duration: number;
  readonly diagnostics?: readonly CharDiagnostic[];
  readonly film: CharFilmInstance;
  readonly seek: (t: number) => void;
  readonly destroy: () => void;
};

export type CharMountTarget = {
  innerHTML: string;
  style: Record<string, string>;
};

export type CharAPI = {
  readonly mount: (
    el: CharMountTarget,
    options: {
      readonly script: string;
      readonly skins?: Readonly<Record<string, CharSkin>>;
      readonly width?: number | string;
      readonly height?: number | string;
    },
  ) => CharMountResult;
};

export const Char: CharAPI;
export default Char;
export const CharRig: unknown;
export const CharScript: {
  readonly parse: (src: string) => unknown;
};
export const CharStage: unknown;
