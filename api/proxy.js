export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // URL থেকে /api/ এর পরের অংশ বের করা (যেমন: v2/oauth/guest:register)
  const subPath = req.query.path || "";
  const targetBase = process.env.TARGET_GOP_URL || "https://ffmconnect.ppmainecoonghj.com";
  const targetUrl = `${targetBase.replace(/\/$/, "")}/api/${subPath}`;

  try {
    // অরিজিনাল বডি ও জরুরি হেডার (Signature ও User-Agent) অপরিবর্তিত রাখা
    const rawBody =
      typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});

    const upstream = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": req.headers["content-type"] || "application/json; charset=utf-8",
        "Accept": "application/json",
        "User-Agent": req.headers["user-agent"] || "",
        "Authorization": req.headers["authorization"] || "",
      },
      body: rawBody,
    });

    const text = await upstream.text();
    res.status(upstream.status);
    res.setHeader("Content-Type", upstream.headers.get("content-type") || "application/json");
    return res.send(text);
  } catch (err) {
    return res.status(502).json({ error: "Proxy request failed", detail: err.message });
  }
}
