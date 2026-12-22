import type { NextApiRequest, NextApiResponse } from "next";
import path from "node:path";

export const config = {
  api: {
    bodyParser: false,
    externalResolver: true,
  },
};

let cachedApp: ((req: NextApiRequest, res: NextApiResponse) => unknown) | null = null;

function getExpressApp() {
  if (!cachedApp) {
    const appPath = path.join(process.cwd(), "server-dist", "app.js");
    // eslint-disable-next-line no-eval
    const runtimeRequire = eval("require");
    const mod = runtimeRequire(appPath);
    cachedApp = mod.default || mod;
  }
  return cachedApp!;
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const app = getExpressApp();
  return app(req, res);
}
