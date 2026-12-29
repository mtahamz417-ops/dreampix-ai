export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const token = process.env.REPLICATE_API_TOKEN;
  if (!token) return res.status(500).json({ error: "کلید Replicate روی سرور تنظیم نشده است." });
  const { prompt, style = "", aspect_ratio = "1:1" } = req.body || {};
  if (typeof prompt !== "string" || !prompt.trim()) return res.status(400).json({ error: "توضیح تصویر لازم است." });
  if (prompt.length > 1500) return res.status(400).json({ error: "توضیح تصویر خیلی طولانی است." });
  const allowed = ["1:1", "16:9", "9:16"];
  const ratio = allowed.includes(aspect_ratio) ? aspect_ratio : "1:1";
  const fullPrompt = style ? `${prompt.trim()}, ${style} style` : prompt.trim();

  try {
    const start = await fetch("https://api.replicate.com/v1/models/black-forest-labs/flux-schnell/predictions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json", "Prefer": "wait=60" },
      body: JSON.stringify({ input: { prompt: fullPrompt, aspect_ratio: ratio, output_format: "webp" } })
    });
    const prediction = await start.json();
    if (!start.ok) return res.status(start.status).json({ error: prediction.detail || prediction.title || "خطا از سرویس تولید تصویر" });

    let current = prediction;
    for (let i = 0; i < 12 && !["succeeded", "successful", "failed", "canceled"].includes(current.status); i++) {
      if (!current.urls?.get) break;
      await new Promise(r => setTimeout(r, 2500));
      const check = await fetch(current.urls.get, { headers: { "Authorization": `Bearer ${token}` } });
      current = await check.json();
      if (!check.ok) break;
    }
    if (["failed", "canceled"].includes(current.status)) return res.status(502).json({ error: current.error || "تولید تصویر ناموفق بود." });
    if (!current.output) return res.status(202).json({ error: "ساخت تصویر هنوز کامل نشده؛ چند لحظه بعد دوباره تلاش کن." });
    return res.status(200).json({ output: current.output });
  } catch (e) {
    return res.status(500).json({ error: "ارتباط با سرویس تصویرسازی برقرار نشد." });
  }
}
