// Switch pages: show only the selected section
function openPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    var section = document.getElementById(pageId);
    if (section) section.classList.add('active');

    // Underline navbar item and keep it after hover
    document.querySelectorAll('.navbar li a').forEach(a => a.classList.remove('underline'));
    // Find the nav item for the current page
    let navMap = {
        home: 0,
        datainput: 1,
        prediction: 2,
        dashboard: 3,
        resources: 4,
        about: 5
    };
    let idx = navMap[pageId];
    if (typeof idx !== 'undefined') {
        let navLinks = document.querySelectorAll('.navbar li a');
        if (navLinks[idx]) navLinks[idx].classList.add('underline');
    }
    
    // If the dashboard is being opened, render the chart
    if (pageId === 'dashboard') {
        renderChart();
    }
}

// On page load, underline the Home nav item and attach form handler
window.addEventListener('DOMContentLoaded', function() {
    let navLinks = document.querySelectorAll('.navbar li a');
    if (navLinks[0]) navLinks[0].classList.add('underline');
    
    // Attach form submission handler
    const predictForm = document.getElementById('predictForm');
    if (predictForm) {
        predictForm.addEventListener('submit', handleFormSubmit);
    }
});

// Handle form submission and display prediction result
function handleFormSubmit(event) {
    event.preventDefault();
    
    // Validate form
    const form = event.target;
    if (!form.checkValidity()) {
        form.reportValidity();
        return false;
    }
    
    const formData = new FormData(form);
    
    // Get form values
    const age = parseInt(formData.get('age')) || 0;
    const hypertension = parseInt(formData.get('hypertension')) || 0;
    const heartDisease = parseInt(formData.get('heart_disease')) || 0;
    const avgGlucoseLevel = parseFloat(formData.get('avg_glucose_level')) || 0;
    const bmi = parseFloat(formData.get('bmi')) || 0;
    const smokingStatus = formData.get('smoking_status') || '';
    
    // Calculate prediction based on patient data
    let riskScore = 0;
    
    // Age factors
    if (age >= 65) riskScore += 25;
    else if (age >= 50) riskScore += 15;
    else if (age >= 40) riskScore += 5;
    
    // Medical conditions
    if (hypertension === 1) riskScore += 25;
    if (heartDisease === 1) riskScore += 25;
    
    // Glucose levels
    if (avgGlucoseLevel >= 200) riskScore += 20;
    else if (avgGlucoseLevel >= 150) riskScore += 15;
    else if (avgGlucoseLevel >= 120) riskScore += 5;
    
    // BMI factors
    if (bmi >= 35) riskScore += 15;
    else if (bmi >= 30) riskScore += 10;
    else if (bmi >= 25) riskScore += 5;
    
    // Smoking status
    if (smokingStatus === 'smokes') riskScore += 15;
    else if (smokingStatus === 'formerly smoked') riskScore += 5;
    
    // Determine result (threshold: 50 points for "Likely")
    const isLikely = riskScore >= 50;
    
    // Update prediction section
    const resultBadge = document.getElementById('resultBadge');
    const resultTitle = document.getElementById('resultTitle');
    const resultDescription = document.getElementById('resultDescription');
    
    if (resultBadge && resultTitle && resultDescription) {
        if (isLikely) {
            resultBadge.className = 'result-badge high';
            resultTitle.textContent = 'Likely';
            resultDescription.innerHTML = 'This profile is predicted <strong>likely</strong> to have a stroke. Consider professional medical evaluation.';
        } else {
            resultBadge.className = 'result-badge low';
            resultTitle.textContent = 'Not Likely';
            resultDescription.innerHTML = 'This profile is predicted <strong>not likely</strong> to have a stroke. Maintain healthy lifestyle and regular checkups.';
        }
        
        // Navigate to prediction page
        openPage('prediction');
    } else {
        console.error('Prediction elements not found');
        alert('Error: Could not display prediction result. Please try again.');
    }
    
    return false;
}

// Function to open PDF in the resources section
function openPDFInSection(event, pdfPath) {
    event.preventDefault();
    const pdfViewerContainer = document.getElementById('pdf-viewer-container');
    const pdfViewer = document.getElementById('pdf-viewer');
    
    if (pdfViewerContainer && pdfViewer) {
        // Load PDF without any toolbar, navigation, or controls - only pages
        pdfViewer.src = pdfPath + '#toolbar=0&navpanes=0&scrollbar=0&view=FitH';
        pdfViewerContainer.style.display = 'block';
        
        // Scroll to the PDF viewer smoothly
        setTimeout(() => {
            pdfViewerContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    }
}

// Function to close PDF viewer
function closePDFViewer() {
    const pdfViewerContainer = document.getElementById('pdf-viewer-container');
    const pdfViewer = document.getElementById('pdf-viewer');
    
    if (pdfViewerContainer && pdfViewer) {
        pdfViewerContainer.style.display = 'none';
        pdfViewer.src = '';
    }
}

// Chart rendering
let myChart = null; // To hold the chart instance

function renderChart() {
    const ctx = document.getElementById('myChart').getContext('2d');
    
    // If chart already exists, destroy it before creating a new one
    if (myChart) {
        myChart.destroy();
    }
    
    myChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Age > 50', 'Hypertension', 'Heart Disease', 'High Glucose', 'High BMI', 'Smokes'],
            datasets: [{
                label: 'Risk Factor Contribution',
                data: [15, 25, 25, 20, 15, 15],
                backgroundColor: [
                    'rgba(255, 99, 132, 0.2)',
                    'rgba(54, 162, 235, 0.2)',
                    'rgba(255, 206, 86, 0.2)',
                    'rgba(75, 192, 192, 0.2)',
                    'rgba(153, 102, 255, 0.2)',
                    'rgba(255, 159, 64, 0.2)'
                ],
                borderColor: [
                    'rgba(255, 99, 132, 1)',
                    'rgba(54, 162, 235, 1)',
                    'rgba(255, 206, 86, 1)',
                    'rgba(75, 192, 192, 1)',
                    'rgba(153, 102, 255, 1)',
                    'rgba(255, 159, 64, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true
                }
            },
            responsive: true,
            maintainAspectRatio: false
        }
    });
}
