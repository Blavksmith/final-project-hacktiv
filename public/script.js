document.addEventListener("DOMContentLoaded", () => {
  const chatForm = document.getElementById("chat-form");
  const userInput = document.getElementById("user-input");
  const chatBox = document.getElementById("chat-box");

  let conversationHistory = [];

  chatForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const userMessage = userInput.value.trim();
    if (!userMessage) return;

    // Tambahkan pesan user ke UI + history
    appendMessage("user", userMessage);
    conversationHistory.push({ role: "user", content: userMessage });
    userInput.value = "";

    // Tambahkan pesan "Thinking..."
    const thinkingMessage = appendMessage("model", "Thinking...");

    try {
      const response = await fetch("http://localhost:3000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: conversationHistory }),
      });

      // Kalau server gagal
      if (!response.ok) {
        const text = await response.text();
        console.error("Server error:", text);
        throw new Error("Server error: " + response.status);
      }

      // Coba parse JSON
      const data = await response.json().catch(() => {
        throw new Error("Respons bukan JSON valid.");
      });

      console.log("Server response:", data);

      const botResponse = data.response || "⚠️ Tidak ada jawaban.";
      thinkingMessage.textContent = botResponse;

      conversationHistory.push({ role: "model", content: botResponse });
    } catch (err) {
      console.error("Error:", err);
      thinkingMessage.textContent = "⚠️ Gagal mengambil respons dari server.";
    }
  });

  function appendMessage(role, content) {
    const el = document.createElement("div");
    el.classList.add("message", role);
    el.textContent = content;
    chatBox.appendChild(el);
    chatBox.scrollTop = chatBox.scrollHeight;
    return el;
  }
});
