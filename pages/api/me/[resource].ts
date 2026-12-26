import type { NextApiRequest, NextApiResponse } from "next";
import { getResource, isResource, resourceNames } from "../../../src/data/api";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { resource } = req.query;

  if (!isResource(resource)) {
    res.status(404).json({ error: "Not found", available: resourceNames });
    return;
  }

  res.status(200).json(getResource(resource));
}
