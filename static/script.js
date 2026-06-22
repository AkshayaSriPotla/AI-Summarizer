// Word counter
const textarea = document.getElementById("text-input");
const wordCounter = document.getElementById("word-counter");

textarea.addEventListener("input", () => {
  const words = textarea.value.trim().split(/\s+/).filter(Boolean).length;
  wordCounter.textContent = `${words} word${words !== 1 ? "s" : ""}`;
  wordCounter.classList.toggle("active", words > 0);
});

// Toggle model selection
let selectedModel = "both";
document.querySelectorAll(".toggle").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".toggle").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    selectedModel = btn.dataset.value;
  });
});

// Range sliders
const maxSlider = document.getElementById("max-length");
const minSlider = document.getElementById("min-length");
const maxVal = document.getElementById("max-val");
const minVal = document.getElementById("min-val");

maxSlider.addEventListener("input", () => {
  maxVal.textContent = maxSlider.value;
  if (parseInt(minSlider.value) >= parseInt(maxSlider.value)) {
    minSlider.value = parseInt(maxSlider.value) - 10;
    minVal.textContent = minSlider.value;
  }
});

minSlider.addEventListener("input", () => {
  minVal.textContent = minSlider.value;
  if (parseInt(minSlider.value) >= parseInt(maxSlider.value)) {
    maxSlider.value = parseInt(minSlider.value) + 10;
    maxVal.textContent = maxSlider.value;
  }
});

// Summarize
const btn = document.getElementById("summarize-btn");
const btnText = btn.querySelector(".btn-text");
const btnLoading = btn.querySelector(".btn-loading");
const resultsSection = document.getElementById("results");
const cardsContainer = document.getElementById("cards-container");
const inputStats = document.getElementById("input-stats");
const errorBanner = document.getElementById("error-banner");
const errorText = document.getElementById("error-text");

btn.addEventListener("click", async () => {
  const text = textarea.value.trim();
  if (!text) return;

  // UI: loading state
  btn.disabled = true;
  btnText.hidden = true;
  btnLoading.hidden = false;
  errorBanner.hidden = true;
  resultsSection.hidden = true;

  try {
    const res = await fetch("/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        model: selectedModel,
        max_length: maxSlider.value,
        min_length: minSlider.value,
      }),
    });

    const data = await res.json();

    if (!res.ok || data.error) {
      showError(data.error || "Something went wrong.");
      return;
    }

    renderResults(data);
  } catch (err) {
    showError("Network error. Is the Flask server running?");
  } finally {
    btn.disabled = false;
    btnText.hidden = false;
    btnLoading.hidden = true;
  }
});

function showError(msg) {
  errorText.textContent = msg;
  errorBanner.hidden = false;
}

function renderResults(data) {
  cardsContainer.innerHTML = "";
  inputStats.textContent = `Input: ${data.input_word_count} words`;

  const models = Object.entries(data.results);
  models.forEach(([model, info], i) => {
    const card = document.createElement("div");
    card.className = `card ${model}`;
    card.style.animationDelay = `${i * 0.08}s`;

    const compression = Math.round((1 - info.word_count / data.input_word_count) * 100);
    const modelLabel = model === "t5" ? "T5-small" : "BART-large-cnn";
    const modelDesc = model === "t5" ? "Structured · Extractive-style" : "Fluent · Abstractive";

    card.innerHTML = `
      <div class="card-header">
        <span class="model-badge">${modelLabel}</span>
        <div class="card-meta">
          <span>${info.time}s</span>
          <span>${info.word_count} words</span>
        </div>
      </div>
      <p class="card-body">${escapeHtml(info.summary)}</p>
      <div class="card-footer">
        <span class="compression-ratio">−${compression}% compression · ${modelDesc}</span>
        <button class="copy-btn" onclick="copyText(this, \`${escapeTick(info.summary)}\`)">Copy</button>
      </div>
    `;

    cardsContainer.appendChild(card);
  });

  resultsSection.hidden = false;
  resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function copyText(btn, text) {
  navigator.clipboard.writeText(text).then(() => {
    btn.textContent = "Copied!";
    setTimeout(() => (btn.textContent = "Copy"), 1800);
  });
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeTick(str) {
  return str.replace(/`/g, "\\`").replace(/\$/g, "\\$");
}
