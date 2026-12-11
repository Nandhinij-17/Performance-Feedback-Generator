# AI Performance Feedback Generator

An AI-powered web application that generates personalized performance feedback for students and employees using Google Gemini AI.

## Features

- AI-generated performance feedback
- Student and Employee role selection
- Performance score, attendance, and completion tracking
- Key strengths and improvement suggestions
- Actionable recommendations
- Feedback history using browser local storage
- Performance analytics and charts
- Downloadable PDF performance reports

## Technologies Used

**Frontend:** HTML, CSS, JavaScript

**Backend:** Python, Flask, Flask-CORS

**AI Integration:** Google Gemini API

**Other Tools:** Chart.js, jsPDF, Local Storage

## Project Structure

```text
Performance-Feedback-Generator/
├── backend/
│   ├── app.py
│   └── requirements.txt
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── .gitignore
└── README.md
```

## How to Run

### 1. Clone the repository

```bash
git clone https://github.com/Nandhinij-17/Performance-Feedback-Generator.git
cd Performance-Feedback-Generator
```

### 2. Install backend dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 3. Configure the Gemini API key

Create a `.env` file inside the backend folder:

```text
GEMINI_API_KEY=your_api_key_here
```

Never upload your API key to GitHub.

### 4. Start the backend

```bash
python app.py
```

### 5. Run the frontend

Open `frontend/index.html` using VS Code Live Server.

## Project Outcome

The application generates personalized AI-based performance feedback and provides performance tracking, analytics, feedback history, and PDF report downloads.

## Author

Nandhini J.

GitHub: https://github.com/Nandhinij-17