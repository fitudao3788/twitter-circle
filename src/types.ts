export type TwitterUser = {
  id: string;
  name: string;
  icon: string;
};

export type TwitterUsers = TwitterUser[];

export type TwitterCircleRendererHandle = {
  getCanvasBlob: () => Promise<Blob|null>;
  getCanvasDataURL: () => string | null;
};
