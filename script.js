
import * as webllm from "https://esm.run/@mlc-ai/web-llm";

// 小型テストモデル
const MODEL = "SmolLM2-135M-Instruct-q0f32-MLC";

const chat = document.querySelector("#chat");
const form = document.querySelector("#chatForm");
const input = document.querySelector("#userInput");
const status = document.querySelector("#status");

let engine = null;
let loading = false;
let busy = false;
let history = [];

try {
  const saved = JSON.parse(
    localStorage.getItem("evolve_history") || "[]"
  );
  if (Array.isArray(saved)) history = saved;
} catch {
  history = [];
}

function saveHistory() {
  try {
    localStorage.setItem(
      "evolve_history",
      JSON.stringify(history)
    );
  } catch (error) {
    console.warn("履歴保存エラー:", error);
  }
}

function addMessage(role, content) {
  const div = document.createElement("div");
  div.className =
    "message " + (role === "user" ? "user" : "ai");
  div.textContent = content;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
}

function renderHistory() {
  chat.innerHTML = "";
  history.forEach(message => {
    addMessage(message.role, message.content);
  });

  if (history.length === 0) {
    addMessage(
      "assistant",
      "こんにちは！EVOLVEです。AIを起動して会話を始めよう！"
    );
  }
}

renderHistory();

// AI起動ボタン
const loadButton = document.createElement("button");
loadButton.type = "button";
loadButton.textContent = "AIモデルを読み込む";
loadButton.style.cssText =
  "margin:12px 15px;padding:13px;border-radius:12px;";

document.querySelector("header").after(loadButton);

loadButton.addEventListener("click", async () => {
  if (loading || engine) return;

  loading = true;
  loadButton.disabled = true;
  status.textContent = "AIライブラリを準備中...";

  try {
    if (!navigator.gpu) {
      throw new Error(
        "WebGPUが使えません。このブラウザでは起動できません。"
      );
    }

    status.textContent = "AIモデルをダウンロード中...";

    engine = await webllm.CreateMLCEngine(MODEL, {
      initProgressCallback: progress => {
        status.textContent =
          progress.text || "AIモデルを準備中...";
      }
    });

    status.textContent = "EVOLVE AI 起動完了！";
    loadButton.textContent = "AI起動済み";
    loading = false;

  } catch (error) {
    engine = null;
    loading = false;
    loadButton.disabled = false;

    const detail =
      error?.stack || error?.message || String(error);

    status.textContent =
      "起動エラー: " + (error?.message || String(error));

    console.error("EVOLVE起動エラー:", error);
    addMessage(
      "assistant",
      "AIの起動に失敗しました。\n詳しいエラーは開発者コンソールで確認できます。"
    );
  }
});

// メッセージ送信
form.addEventListener("submit", async event => {
  event.preventDefault();

  const text = input.value.trim();

  if (!text || busy) return;

  if (!engine) {
    status.textContent =
      "先にAIモデルを読み込んでね！";
    return;
  }

  busy = true;
  input.value = "";

  history.push({
    role: "user",
    content: text
  });

  addMessage("user", text);
  saveHistory();

  status.textContent = "EVOLVEが考えています...";

  try {
    const messages = [
      {
        role: "system",
        content:
          "あなたはEVOLVEという日本語AIアシスタントです。" +
          "自然で分かりやすく、役に立つ返答をしてください。"
      },
      ...history.slice(-12)
    ];

    const result =
      await engine.chat.completions.create({
        messages,
        temperature: 0.7,
        max_tokens: 400
      });

    const answer =
      result.choices?.[0]?.message?.content ||
      "うまく返答できませんでした。";

    history.push({
      role: "assistant",
      content: answer
    });

    addMessage("assistant", answer);
    saveHistory();

    status.textContent = "EVOLVE Ready";

  } catch (error) {
    console.error("会話エラー:", error);

    status.textContent =
      "会話エラー: " + error.message;

    addMessage(
      "assistant",
      "ごめん！返答中にエラーが発生したよ。"
    );
  } finally {
    busy = false;
  }
});
