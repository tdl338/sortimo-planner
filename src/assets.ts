// Every runtime fetch goes through here so it works under the Pages base path.
export const assetUrl = (path: string): string =>
  new URL(import.meta.env.BASE_URL + path.replace(/^\//, ""), self.location.origin).href;
