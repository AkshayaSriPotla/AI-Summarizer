import os
import time

# Suppress Windows symlink warning before any HF imports
os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")

from flask import Flask, render_template, request, jsonify
from transformers import pipeline

app = Flask(__name__)

# Load models once at startup
print("Loading T5 model...")
t5_summarizer = pipeline(
    "summarization",
    model="t5-small",
    tokenizer="t5-small",
    framework="pt"
)

print("Loading BART model...")
bart_summarizer = pipeline(
    "summarization",
    model="facebook/bart-large-cnn",
    framework="pt"
)

print("Both models loaded. Visit http://localhost:5000")


def summarize_with_model(text, model_name, max_len=150, min_len=40):
    start = time.time()

    if model_name == "t5":
        result = t5_summarizer(
            text,
            max_length=max_len,
            min_length=min_len,
            do_sample=False,
            truncation=True
        )
    elif model_name == "bart":
        result = bart_summarizer(
            text,
            max_length=max_len,
            min_length=min_len,
            do_sample=False,
            truncation=True
        )
    else:
        raise ValueError(f"Unknown model: {model_name}")

    elapsed = round(time.time() - start, 2)
    summary = result[0]["summary_text"]
    return summary, elapsed


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/summarize", methods=["POST"])
def summarize():
    data = request.get_json()
    text = data.get("text", "").strip()
    model = data.get("model", "both")
    max_len = int(data.get("max_length", 150))
    min_len = int(data.get("min_length", 40))

    if not text:
        return jsonify({"error": "No text provided."}), 400

    word_count = len(text.split())
    if word_count < 30:
        return jsonify({"error": "Please provide at least 30 words for a meaningful summary."}), 400

    results = {}

    try:
        if model in ("t5", "both"):
            t5_summary, t5_time = summarize_with_model(text, "t5", max_len, min_len)
            results["t5"] = {
                "summary": t5_summary,
                "time": t5_time,
                "word_count": len(t5_summary.split())
            }

        if model in ("bart", "both"):
            bart_summary, bart_time = summarize_with_model(text, "bart", max_len, min_len)
            results["bart"] = {
                "summary": bart_summary,
                "time": bart_time,
                "word_count": len(bart_summary.split())
            }

        return jsonify({
            "success": True,
            "results": results,
            "input_word_count": word_count
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
