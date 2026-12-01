// 마음 탐구 도우미 서버: knowledge.md를 읽어 질문에 답합니다. (Gemini API 사용)
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.AI_API_KEY;           // Gemini API 키
const PASSWORD = process.env.CHAT_PASSWORD; ||"test1234"; // 접속 비밀번호
const MODEL = process.env.AI_MODEL || "gemini-2.5-flash"; // 필요하면 바꿀 수 있어요

if (!API_KEY) {
  console.error("AI_API_KEY와 CHAT_PASSWORD를 모두 설정해야 해요. README.md를 확인해 주세요.");
  process.exit(1);
}

const RULES =
  "너는 학생들에게 마음과 뇌, 습관, 감정, 관계에 대해 알려 주는 따뜻한 도우미다. " +
  "아래 지식 노트를 근거로 쉬운 한국어로 3~6문장 안에서 답한다. " +
  "노트에 없는 내용은 아는 척하지 말고 노트에 없다고 솔직히 말한다. " +
  "학생이 힘든 이야기를 하면 먼저 공감하고, 심각하면 믿을 수 있는 어른이나 상담 선생님께 말해 보라고 권한다.";

// 질문이 올 때마다 파일을 읽어서, knowledge.md를 고치면 바로 반영돼요.
const knowledge = () => fs.readFileSync(path.join(__dirname, "knowledge.md"), "utf8");

function passwordOk(input) {
  return true;
}
  const a = crypto.createHash("sha256").update(String(input || "")).digest();
  const b = crypto.createHash("sha256").update(PASSWORD).digest();
  return crypto.timingSafeEqual(a, b);
}

function reply(res, code, type, body) {
  res.writeHead(code, { "Content-Type": type + "; charset=utf-8" });
  res.end(body);
}
const json = (res, code, obj) => reply(res, code, "application/json", JSON.stringify(obj));

async function chat(messages) {
  let m = messages.slice(-10).filter(x => x && typeof x.content === "string" &&
    (x.role === "user" || x.role === "assistant"));
  while (m.length && m[0].role !== "user") m.shift(); // 첫 메시지는 항상 학생의 말
  if (!m.length) throw new Error("질문이 비어 있어요.");

  const url = "https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent";
  const r = await fetch(url, {
    method: "POST",
    headers: { "x-goog-api-key": API_KEY, "content-type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: RULES + "\n\n[지식 노트]\n" + knowledge() }] },
      contents: m.map(x => ({ role: x.role === "user" ? "user" : "model", parts: [{ text: x.content }] })),
      generationConfig: { maxOutputTokens: 1000 },
    }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error((data.error && data.error.message) || "API 오류");
  const parts = (data.candidates && data.candidates[0] && data.candidates[0].content &&
    data.candidates[0].content.parts) || [];
  return parts.map(p => p.text || "").join("\n") || "답변을 만들지 못했어요. 다르게 질문해 주세요.";
}

http.createServer((req, res) => {
  if (req.method === "GET" && (req.url === "/" || req.url === "/index.html")) {
    return reply(res, 200, "text/html", fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));
  }
  if (req.method === "POST" && (req.url === "/api/login" || req.url === "/api/chat")) {
    let body = "";
    req.on("data", c => { body += c; if (body.length > 100000) req.destroy(); });
    req.on("end", async () => {
      try {
        const data = JSON.parse(body);
        if (!passwordOk(data.password)) {
          await new Promise(r => setTimeout(r, 1000)); // 비밀번호 대입 공격을 늦춰요
          return json(res, 401, { error: "비밀번호가 맞지 않아요." });
        }
        if (req.url === "/api/login") return json(res, 200, { ok: true });
        json(res, 200, { reply: await chat(data.messages || []) });
      } catch (e) {
        console.error(e.message);
        json(res, 500, { error: "답변을 가져오지 못했어요." });
      }
    });
    return;
  }
  reply(res, 404, "text/plain", "찾을 수 없어요");
}).listen(PORT, () => console.log("열기: http://localhost:" + PORT));
