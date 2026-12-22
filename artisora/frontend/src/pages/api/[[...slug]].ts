import type { NextApiRequest, NextApiResponse } from "next";
import app from "../../../server-dist/app";

export const config = {
  api: {
    bodyParser: false,
    externalResolver: true,
  },
};

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const expressApp = (app as any)?.default || app;
  return expressApp(req, res);
}
