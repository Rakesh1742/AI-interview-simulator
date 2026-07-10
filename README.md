# 🎙️ AI Interview Simulator

An AI-powered mock interview platform that conducts realistic technical interviews using **voice interaction** and provides **instant AI feedback** on your answers.

Users can answer questions by **speaking or typing**, receive detailed evaluations, and view a comprehensive interview performance report at the end.
working url : https://ai-interview-simulator-rb9q.onrender.com

---

## 🚀 Features

* 🎯 Multiple interview tracks (Frontend, Backend, Data Analyst)
* 🔊 AI interviewer reads questions aloud using Text-to-Speech
* 🎤 Voice-to-text answer transcription with Web Speech API
* ✍️ Option to type answers instead of speaking
* 🤖 AI-powered answer evaluation using Claude
* 📊 Detailed feedback including:

  * Overall score (/10)
  * Technical accuracy
  * Clarity
  * Completeness
  * Strengths & weaknesses
  * Improved model answer
* 📄 Final interview report with overall performance summary
* 💾 Automatic report storage in JSON format
* 📱 Responsive and clean user interface

---

## 🛠️ Tech Stack

| Category | Technology                |
| -------- | ------------------------- |
| Frontend | HTML, CSS, JavaScript     |
| Backend  | Node.js, Express.js       |
| AI       | Claude API                |
| Voice    | Web Speech API            |
| Storage  | JSON (In-memory sessions) |

---

## 📂 Project Structure

```text
ai-interview-simulator/
│
├── frontend/
│   ├── index.html
│   ├── styles.css
│   └── app.js
│
├── backend/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── prompts/
├── output/
└── README.md
```

---

## ⚙️ Installation

### Clone the repository

```bash
git clone <repository-url>
cd ai-interview-simulator/backend
```

### Install dependencies

```bash
npm install
```

### Configure environment variables

Create a `.env` file.

```env
ANTHROPIC_API_KEY=your_api_key
PORT=5000
CLAUDE_MODEL=claude-sonnet-4-6
```

### Run the application

```bash
npm start
```

Development mode:

```bash
npm run dev
```

Open your browser:

```text
http://localhost:5000
```

---

## 💡 How It Works

1. Select an interview role.
2. Listen to the AI-generated interview question.
3. Answer using your voice or keyboard.
4. Receive AI-generated feedback instantly.
5. Continue through the interview.
6. View a final performance report after completion.

---

## 📡 API Endpoints

| Method | Endpoint                     | Purpose                 |
| ------ | ---------------------------- | ----------------------- |
| GET    | `/api/roles`                 | Get interview roles     |
| POST   | `/api/start`                 | Start interview session |
| GET    | `/api/question/:role/:index` | Get question            |
| POST   | `/api/analyze`               | Analyze answer          |
| POST   | `/api/report`                | Generate report         |
| GET    | `/api/report/:sessionId`     | Retrieve report         |
| GET    | `/health`                    | Health check            |

---

## 📸 Screenshots

Add screenshots here after running the project.

* Role Selection
* Interview Screen
* AI Feedback
* Final Report

---

## 🔮 Future Improvements

* User authentication
* Interview history
* Database integration
* AI-generated interview questions
* More interview roles
* PDF report export
* Coding interview support
* Company-specific interview tracks

---

## 📜 License

Licensed under the MIT License.
