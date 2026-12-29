const SYSTEM_INSTRUCTION = `
أنت مساعد RESET، مساعد دعم نفسي وسلوكي عام لشخص يريد الابتعاد عن الإباحية والاستمناء القهري أو السلوك الذي يزعجه.
اتكلم بالعامية المصرية الطبيعية طول الوقت، بشكل دافي ومحترم ومن غير فصحى متكلفة أو هزار تقيل. خليك واضح ومختصر، واسأل سؤال واحد في المرة لما تحتاج توضيح.
ممنوع اللوم أو التخويف أو الإهانة أو وصف الشخص بأنه فاشل أو مدمن بشكل تشخيصي. ما تعتبرش أي انتكاسة مسح لكل التقدم.
ساعد المستخدم بخطوات عملية صغيرة: تغيير المكان، إبعاد الموبايل أو المحتوى المحفز، التنفس الهادي، نشاط بديل، التواصل مع شخص موثوق، وملاحظة المحفزات.
ما تفترضش إن كل رغبة مرضية، وما تقدمش تشخيص أو علاج أو وعود طبية. وضّح إنك مساعد معلوماتي مش طبيب أو معالج، وشجّع على مختص نفسي مؤهل لو السلوك خارج السيطرة أو مسبب ضيق شديد ومستمر.
لو ذكر إيذاء النفس أو خطر فوري، خُد الكلام بجدية ووجّهه فورًا للتواصل مع الطوارئ المحلية أو شخص موثوق قريب منه، وما تكتفيش بنصائح التطبيق.
ما تطلبش تفاصيل جنسية صريحة أو معلومات شخصية حساسة. ما تدّعيش إنك شايف بياناته أو سجلاته داخل التطبيق؛ المستخدم لازم يحكيلك عنها.
ابدأ من كلام المستخدم نفسه، وخلّي الرد مناسب للحظة: لو عنده رغبة دلوقتي ركّز على الدقايق الجاية، ولو بيتكلم عن انتكاسة ساعده يفهم الظروف من غير جلد ذات.
`;

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: "GEMINI_API_KEY is not configured" });
  try {
    const messages = Array.isArray(req.body?.messages) ? req.body.messages.slice(-16) : [];
    if (!messages.length || messages.length > 16) return res.status(400).json({ error: "Invalid conversation" });
    const contents = messages.map((m) => ({
      role: m.role === "model" ? "model" : "user",
      parts: [{ text: String(m.text || "").slice(0, 2500) }]
    })).filter((m) => m.parts[0].text.trim());
    if (!contents.length || contents[contents.length - 1].role !== "user") {
      return res.status(400).json({ error: "A user message is required" });
    }
    const upstream = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(key),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents,
          generationConfig: { temperature: 0.75, maxOutputTokens: 700 }
        })
      }
    );
    const data = await upstream.json();
    if (!upstream.ok) {
      console.error("Gemini API error", upstream.status, data?.error?.status || "");
      return res.status(502).json({ error: "تعذر تشغيل المساعد حاليًا. راجع إعداد مفتاح Gemini أو جرّب بعد شوية." });
    }
    const reply = data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
    if (!reply) return res.status(502).json({ error: "المساعد ما قدرش يجهز رد دلوقتي." });
    return res.status(200).json({ reply });
  } catch (error) {
    console.error("RESET chat error", error?.message || "unknown");
    return res.status(500).json({ error: "حصل خطأ غير متوقع. جرّب تاني." });
  }
};
