# NoteDistill — AI Note Summarizer

A Flask web application that generates concise summaries using T5 and BART transformer models from HuggingFace.

## Features
- **Side-by-side comparison** of T5 (structured) vs BART (fluent) summaries
- **Adjustable length controls** (min/max token sliders)
- **Live word counter** and compression ratio display
- **Per-model inference timing**
- Clean, responsive dark UI

## Project Structure

```
ai-summarizer/
├── app.py               # Flask backend + HuggingFace pipelines
├── requirements.txt
├── templates/
│   └── index.html       # Jinja2 template
└── static/
    ├── style.css        # Dark editorial design
    └── script.js        # UI interactions + fetch API
```

## Setup

### 1. Create a virtual environment
```bash
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
```

### 2. Install dependencies
```bash
pip install -r requirements.txt
```

> **Note:** First run will auto-download T5-small (~240MB) and BART-large-cnn (~1.6GB) from HuggingFace Hub.

### 3. Run the app
```bash
python app.py
```

Visit **http://localhost:5000**

## Models Used

| Model | Type | Size | Style |
|-------|------|------|-------|
| `t5-small` | Seq2Seq | ~240MB | Structured, extractive-style |
| `facebook/bart-large-cnn` | Seq2Seq | ~1.6GB | Fluent, abstractive |

## API Endpoint

**POST** `/summarize`

```json
{
  "text": "Your long text here...",
  "model": "both",       // "t5" | "bart" | "both"
  "max_length": 150,
  "min_length": 40
}
```

**Response:**
```json
{
  "success": true,
  "input_word_count": 450,
  "results": {
    "t5": {
      "summary": "...",
      "time": 1.23,
      "word_count": 42
    },
    "bart": {
      "summary": "...",
      "time": 2.87,
      "word_count": 65
    }
  }
}
```

## Notes
- Minimum 30 words required for summarization
- Models load at startup — first request is instant after that
- GPU auto-detected via PyTorch if available
