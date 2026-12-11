
// ======================================
// PERFORMANCE FEEDBACK GENERATOR
// ======================================

// Load saved feedback history
let history = JSON.parse(
    localStorage.getItem("feedbackHistory") || "[]"
);

let roleChart = null;
let performanceChart = null;
let currentFeedbackRecord = null;


// ======================================
// DISPLAY FEEDBACK HISTORY
// ======================================

function displayHistory() {

    const tbody = document.getElementById("historyBody");

    tbody.innerHTML = "";

    if (history.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.textContent = "No feedback records available.";
        cell.className = "history-empty";

        row.appendChild(cell);
        tbody.appendChild(row);

        return;
    }

    history.forEach((item, index) => {

        const row = document.createElement("tr");

        const values = [
            item.name,
            item.role,
            item.score + "%",
            item.date
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const viewButton = document.createElement("button");

        viewButton.textContent = "View";

        viewButton.addEventListener("click", function() {

            currentFeedbackRecord = item;

            document.getElementById("feedbackText").textContent =
                item.feedback;

            document.getElementById("result").style.display = "block";

            document.getElementById("result").scrollIntoView({
                behavior: "smooth"
            });

        });

        actionCell.appendChild(viewButton);

        row.appendChild(actionCell);

        tbody.appendChild(row);

    });
}


// ======================================
// PERFORMANCE ANALYTICS
// ======================================

function updateAnalytics() {

    const total = history.length;

    const students = history.filter(
        item => item.role === "Student"
    ).length;

    const employees = history.filter(
        item => item.role === "Employee"
    ).length;

    let average = 0;

    if (total > 0) {

        average = history.reduce(
            (sum, item) => sum + Number(item.score),
            0
        ) / total;

    }

    document.getElementById("analyticsTotal").textContent =
        total;

    document.getElementById("averageScore").textContent =
        average.toFixed(1) + "%";


    // Destroy old charts before updating

    if (roleChart) {
        roleChart.destroy();
    }

    if (performanceChart) {
        performanceChart.destroy();
    }


    // Student and Employee Chart

    roleChart = new Chart(
        document.getElementById("roleChart"),
        {
            type: "doughnut",

            data: {
                labels: ["Students", "Employees"],

                datasets: [{
                    data: [students, employees],
                    backgroundColor: [
                        "#3979d5",
                        "#16a36a"
                    ]
                }]
            },

            options: {
                responsive: true
            }
        }
    );


    // Performance Comparison Chart

    performanceChart = new Chart(
        document.getElementById("performanceChart"),
        {
            type: "bar",

            data: {
                labels: history.map(item => item.name),

                datasets: [{
                    label: "Performance Score (%)",

                    data: history.map(
                        item => Number(item.score)
                    ),

                    backgroundColor: "#3979d5"
                }]
            },

            options: {
                responsive: true,

                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100
                    }
                }
            }
        }
    );

}


// ======================================
// GENERATE AI FEEDBACK
// ======================================

document.getElementById("feedbackForm")
.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();

    const role = document.getElementById("role").value;

    const score = Number(
        document.getElementById("score").value
    );

    const attendance = Number(
        document.getElementById("attendance").value
    );

    const completion = Number(
        document.getElementById("completion").value
    );

    const comments = document.getElementById("comments").value.trim();


    // Validate input

    if (
        !name ||
        !["Student", "Employee"].includes(role) ||
        !Number.isFinite(score) || score < 0 || score > 100 ||
        !Number.isFinite(attendance) || attendance < 0 || attendance > 100 ||
        !Number.isFinite(completion) || completion < 0 || completion > 100
    ) {

        alert("Please enter valid details. Scores must be between 0 and 100.");

        return;
    }


    const button = document.querySelector(
        "#feedbackForm button[type='submit']"
    );

    button.disabled = true;

    button.textContent = "Generating...";


    try {

        // Connect to Flask backend

        const response = await fetch(
            "http://127.0.0.1:5000/generate-feedback",

            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    name: name,
                    role: role,
                    score: score,
                    attendance: attendance,
                    completion: completion,
                    comments: comments

                })
            }
        );


        const data = await response.json();


        if (!response.ok) {

            throw new Error(
                data.error || "Feedback generation failed"
            );

        }


        // Display generated feedback

        document.getElementById("feedbackText").textContent =
            data.feedback;

        document.getElementById("result").style.display =
            "block";


        // Create feedback record

        const record = {

            name: name,
            role: role,
            score: score,
            attendance: attendance,
            completion: completion,
            feedback: data.feedback,
            date: new Date().toLocaleDateString()

        };


        currentFeedbackRecord = record;


        // Save history

        history.unshift(record);

        localStorage.setItem(
            "feedbackHistory",
            JSON.stringify(history)
        );


        // Update dashboard

        displayHistory();

        updateAnalytics();

        updateDashboard();


    } catch (error) {

        alert("Error: " + error.message);

    } finally {

        button.disabled = false;

        button.textContent = "Generate Feedback";

    }

});


// ======================================
// UPDATE DASHBOARD COUNTERS
// ======================================

function updateDashboard() {

    document.getElementById("total").textContent =
        history.length;

    document.getElementById("students").textContent =
        history.filter(
            item => item.role === "Student"
        ).length;

    document.getElementById("employees").textContent =
        history.filter(
            item => item.role === "Employee"
        ).length;

}


// ======================================
// CLEAR FEEDBACK HISTORY
// ======================================

document.getElementById("clearHistory")
.addEventListener("click", function() {

    const confirmClear = confirm(
        "Are you sure you want to clear all feedback history?"
    );

    if (confirmClear) {

        history = [];

        currentFeedbackRecord = null;

        localStorage.removeItem("feedbackHistory");

        document.getElementById("result").style.display =
            "none";

        displayHistory();

        updateAnalytics();

        updateDashboard();

    }

});


// ======================================
// DOWNLOAD PDF REPORT
// ======================================

document.getElementById("downloadPDF")
.addEventListener("click", function() {

    if (!currentFeedbackRecord) {

        alert("Please generate feedback or select a history record first.");

        return;
    }


    if (!window.jspdf) {

        alert("PDF library is not loaded. Please check your internet connection.");

        return;
    }


    const { jsPDF } = window.jspdf;

    const pdf = new jsPDF();

    const record = currentFeedbackRecord;


    // PDF Heading

    pdf.setFont("helvetica", "bold");

    pdf.setFontSize(20);

    pdf.text(
        "Performance Feedback Report",
        20,
        25
    );


    // Personal Details

    pdf.setFont("helvetica", "normal");

    pdf.setFontSize(12);

    pdf.text("Name: " + record.name, 20, 45);

    pdf.text("Role: " + record.role, 20, 55);

    pdf.text(
        "Performance Score: " + record.score + "%",
        20,
        65
    );

    pdf.text(
        "Attendance: " + record.attendance + "%",
        20,
        75
    );

    pdf.text(
        "Task Completion: " + record.completion + "%",
        20,
        85
    );

    pdf.text(
        "Date: " + record.date,
        20,
        95
    );


    // Feedback Content

    pdf.setFont("helvetica", "bold");

    pdf.setFontSize(15);

    pdf.text(
        "AI Generated Feedback",
        20,
        115
    );

    pdf.setFont("helvetica", "normal");

    pdf.setFontSize(11);


    const feedbackLines = pdf.splitTextToSize(
        record.feedback,
        170
    );


    let y = 127;

    feedbackLines.forEach(line => {

        if (y > 275) {

            pdf.addPage();

            y = 20;

        }

        pdf.text(line, 20, y);

        y += 7;

    });


    // Save PDF

    const filename = record.name.replace(
        /[^a-z0-9]/gi,
        "_"
    );

    pdf.save(
        filename + "_Performance_Report.pdf"
    );

});


// ======================================
// INITIALIZE APPLICATION
// ======================================

displayHistory();

updateAnalytics();

updateDashboard();
