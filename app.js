// EcoCarbon Reports Store
let reports = [];

// Seeded Data Constants
const DEFAULT_REPORTS = [
    {
        name: "Jane Green",
        age: 28,
        recycle: true,
        transport: "Walking",
        carbon: 32.96,
        score: "Excellent",
        status: "Eco Friendly",
        suggestions: ["Excellent! Keep following eco-friendly habits."],
        breakdown: {
            transport: 0,
            flights: 0,
            electricity: 16.4, // 20 units base * 0.82
            water: 0.3, // 150L * 0.002
            shopping: 16.26 // Clothing, meat meals, packaging
        }
    },
    {
        name: "Bob Vance",
        age: 46,
        recycle: true,
        transport: "Car",
        carbon: 247.20,
        score: "Average",
        status: "Needs Improvement",
        suggestions: ["Use public transport once or twice a week.", "Reduce appliance usage to save home energy.", "Reduce water consumption.", "Use reusable bottles and bags.", "Consider buying clothing/garments second-hand."],
        breakdown: {
            transport: 31.5, // 150 km * 0.21
            flights: 90.0, // 1 flight
            electricity: 65.6, // 80 units
            water: 0.8, // 400 L
            shopping: 59.3
        }
    },
    {
        name: "Sarah Benson",
        age: 31,
        recycle: true,
        transport: "Bus",
        carbon: 74.74,
        score: "Excellent",
        status: "Eco Friendly",
        suggestions: ["Excellent! Keep following eco-friendly habits."],
        breakdown: {
            transport: 7.2,
            flights: 0,
            electricity: 32.8,
            water: 0.44,
            shopping: 34.3
        }
    },
    {
        name: "Alan Miller",
        age: 52,
        recycle: false,
        transport: "Car",
        carbon: 484.75,
        score: "Poor",
        status: "High Carbon Impact",
        suggestions: ["Use public transport once or twice a week.", "Reduce appliance usage to save home energy.", "Reduce water consumption.", "Use reusable bottles and bags.", "Reduce unnecessary flights.", "Start recycling household waste.", "Consider buying clothing second-hand.", "Adopt a plant-based diet habit."],
        breakdown: {
            transport: 73.5,
            flights: 180,
            electricity: 106.6,
            water: 1.6,
            shopping: 123.05
        }
    }
];

// Active State Variables
let selectedTransportMode = 5; // Default: Car (data-mode="5")
let selectedFactor = 0.21; // Default Car emission factor

// DOM Elements cache
const userNameInput = document.getElementById("user-name");
const userAgeInput = document.getElementById("user-age");
const userRecycleInput = document.getElementById("user-recycle");

const inputDistance = document.getElementById("input-distance");
const inputFlights = document.getElementById("input-flights");
const inputWater = document.getElementById("input-water");

// Appliance DOM Elements
const toggleAC = document.getElementById("toggle-ac");
const toggleFridge = document.getElementById("toggle-fridge");
const toggleTV = document.getElementById("toggle-tv");
const inputACHours = document.getElementById("input-ac-hours");
const inputTVHours = document.getElementById("input-tv-hours");
const acSliderWrap = document.getElementById("ac-slider-wrap");
const tvSliderWrap = document.getElementById("tv-slider-wrap");
const acUnitEstimate = document.getElementById("ac-unit-estimate");
const tvUnitEstimate = document.getElementById("tv-unit-estimate");
const valACHours = document.getElementById("val-ac-hours");
const valTVHours = document.getElementById("val-tv-hours");
const calculatedTotalPower = document.getElementById("calculated-total-power");

// Shopping DOM Elements
const inputClothing = document.getElementById("input-clothing");
const inputElectronics = document.getElementById("input-electronics");
const inputMeat = document.getElementById("input-meat");
const inputPlastic = document.getElementById("input-plastic");

const valDistance = document.getElementById("val-distance");
const valFlights = document.getElementById("val-flights");
const valWater = document.getElementById("val-water");

const valClothing = document.getElementById("val-clothing");
const valElectronics = document.getElementById("val-electronics");
const valMeat = document.getElementById("val-meat");
const valPlastic = document.getElementById("val-plastic");

const gaugeFill = document.getElementById("gauge-fill");
const gaugeCo2Number = document.getElementById("gauge-co2-number");
const ecoScoreRating = document.getElementById("eco-score-rating");
const ecoStatusPill = document.getElementById("eco-status-pill");

const liveInitials = document.getElementById("live-initials");
const liveWeeklyEstimate = document.getElementById("live-weekly-estimate");
const liveTransportName = document.getElementById("live-transport-name");
const liveSuggestionsList = document.getElementById("live-suggestions-list");

// Initialize application on load
window.addEventListener("DOMContentLoaded", () => {
    // Load local storage if exists, else seed defaults
    const storedReports = localStorage.getItem("ecocarbon-reports");
    if (storedReports) {
        reports = JSON.parse(storedReports);
    } else {
        reports = [...DEFAULT_REPORTS];
        localStorage.setItem("ecocarbon-reports", JSON.stringify(reports));
    }

    // Set up standard listeners
    setupInputListeners();
    // Run initial real-time calculations
    updateLiveAssessment();
    // Render logs & charts
    renderReportsTable();
    updateStatistics();
});

// Setup dynamic form listeners
function setupInputListeners() {
    userNameInput.addEventListener("input", updateLiveAssessment);
    userAgeInput.addEventListener("input", updateLiveAssessment);
    userRecycleInput.addEventListener("change", updateLiveAssessment);

    // Range Sliders event handlers
    const inputsConfig = [
        { el: inputDistance, val: valDistance, unit: "km" },
        { el: inputFlights, val: valFlights, unit: (v) => v === 1 ? "flight" : "flights" },
        { el: inputWater, val: valWater, unit: "L" },
        { el: inputClothing, val: valClothing, unit: (v) => `${v} ${v === 1 ? 'item' : 'items'} / Mo` },
        { el: inputElectronics, val: valElectronics, unit: (v) => `${v} ${v === 1 ? 'item' : 'items'} / Mo` },
        { el: inputMeat, val: valMeat, unit: (v) => `${v} ${v === 1 ? 'meal' : 'meals'} / Mo` },
        { el: inputPlastic, val: valPlastic, unit: (v) => `${v} ${v === 1 ? 'bottle' : 'bottles'} / Mo` },
        { el: inputACHours, val: valACHours, unit: "hours" },
        { el: inputTVHours, val: valTVHours, unit: "hours" }
    ];

    inputsConfig.forEach(cfg => {
        cfg.el.addEventListener("input", (e) => {
            const value = parseFloat(e.target.value);
            if (typeof cfg.unit === "function") {
                cfg.val.innerText = cfg.unit(value);
            } else {
                cfg.val.innerText = `${value} ${cfg.unit}`;
            }
            updateLiveAssessment();
        });
    });
}

// Transport type active selections
function selectTransport(selectedElement) {
    document.querySelectorAll(".transport-grid .transport-card").forEach(card => {
        card.classList.remove("active");
    });
    
    selectedElement.classList.add("active");
    selectedTransportMode = parseInt(selectedElement.getAttribute("data-mode"));
    selectedFactor = parseFloat(selectedElement.getAttribute("data-factor"));
    
    updateLiveAssessment();
}

// Show/Hide slider parameters dynamically on toggles
function toggleApplianceState(deviceKey) {
    if (deviceKey === 'ac') {
        const checked = toggleAC.checked;
        acSliderWrap.style.display = checked ? "block" : "none";
    }
    if (deviceKey === 'tv') {
        const checked = toggleTV.checked;
        tvSliderWrap.style.display = checked ? "block" : "none";
    }
    updateLiveAssessment();
}

// Main logic - live calculations
function calculateVariables() {
    const distanceVal = parseFloat(inputDistance.value) || 0;
    const flightsVal = parseInt(inputFlights.value) || 0;
    const waterVal = parseFloat(inputWater.value) || 0;

    // Appliance calculations
    const baseEnergyUnits = 20; // Default baseline units (light bulbs, charger base load)
    const acYes = toggleAC.checked;
    const acHours = parseFloat(inputACHours.value) || 0;
    const tvYes = toggleTV.checked;
    const tvHours = parseFloat(inputTVHours.value) || 0;
    const fridgeYes = toggleFridge.checked;

    const acUnits = acYes ? acHours * 1.5 * 30 : 0;
    const tvUnits = tvYes ? tvHours * 0.1 * 30 : 0;
    const fridgeUnits = fridgeYes ? 45 : 0;
    
    const electricityUnits = baseEnergyUnits + acUnits + tvUnits + fridgeUnits;

    // Estimate previews in labels
    if (acUnitEstimate) acUnitEstimate.innerText = `Est. ${Math.round(acUnits)} Units`;
    if (tvUnitEstimate) tvUnitEstimate.innerText = `Est. ${Math.round(tvUnits)} Units`;
    if (calculatedTotalPower) calculatedTotalPower.innerText = `${Math.round(electricityUnits)} Units / Month`;

    // Consumption Calculations
    const clothingVal = parseInt(inputClothing.value) || 0;
    const electronicsVal = parseInt(inputElectronics.value) || 0;
    const meatVal = parseInt(inputMeat.value) || 0;
    const plasticVal = parseInt(inputPlastic.value) || 0;

    // Calculation formulas
    const transportCarbon = distanceVal * selectedFactor;
    const flightCarbon = flightsVal * 90;
    const electricityCarbon = electricityUnits * 0.82;
    const waterCarbon = waterVal * 0.002;
    
    // Purchases Formula (Clothing=5kg, Electronics=80kg, Meat=2.5kg, Plastic=0.05kg)
    const shoppingCarbon = (clothingVal * 5) + (electronicsVal * 80) + (meatVal * 2.5) + (plasticVal * 0.05);

    const total = transportCarbon + flightCarbon + electricityCarbon + waterCarbon + shoppingCarbon;

    // New Scaled Rating determination representing expanded content
    let score = "Poor";
    let status = "High Carbon Impact";
    let scoreClass = "red";
    let circleColor = "#ef4444";

    if (total < 80) {
        score = "Excellent";
        status = "Eco Friendly";
        scoreClass = "green";
        circleColor = "#34d399";
    } else if (total < 180) {
        score = "Good";
        status = "Sustainable";
        scoreClass = "blue";
        circleColor = "#3b82f6";
    } else if (total < 300) {
        score = "Average";
        status = "Needs Improvement";
        scoreClass = "yellow";
        circleColor = "#f59e0b";
    }

    // Dynamic suggestions logic
    const suggestions = [];
    const activeTransportCard = document.querySelector(".transport-grid .transport-card.active span");
    const transportName = activeTransportCard ? activeTransportCard.innerText : "Car";

    if (transportName === "Car") {
        suggestions.push("Use public transport once or twice a week.");
    }
    if (electricityUnits > 150) {
        suggestions.push("Reduce appliance usage to save home energy (turn off AC when not needed).");
    }
    if (waterVal > 300) {
        suggestions.push("Reduce water consumption (optimal target under 300L).");
    }
    if (plasticVal > 5) {
        suggestions.push("Use reusable bottles and bags instead of buying plastic.");
    }
    if (flightsVal > 2) {
        suggestions.push("Reduce unnecessary flights (planes contain highest carbon allocations).");
    }
    if (clothingVal > 5) {
        suggestions.push("Consider buying clothing/garments second-hand to reduce textile carbon footprint.");
    }
    if (electronicsVal > 1) {
        suggestions.push("Invest in energy-efficient electronic devices and recycle old devices.");
    }
    if (meatVal > 30) {
        suggestions.push("Adopt a plant-based diet habit (dietary meat contains high greenhouse variables).");
    }
    if (!userRecycleInput.checked) {
        suggestions.push("Start recycling household waste.");
    }
    if (suggestions.length === 0) {
        suggestions.push("Excellent! Keep following eco-friendly habits.");
    }

    return {
        total: Math.round(total * 100) / 100,
        score,
        status,
        scoreClass,
        circleColor,
        suggestions,
        transportName,
        breakdown: {
            transport: transportCarbon,
            flights: flightCarbon,
            electricity: electricityCarbon,
            water: waterCarbon,
            shopping: shoppingCarbon
        }
    };
}

// Live calculation triggers
function updateLiveAssessment() {
    const res = calculateVariables();

    gaugeCo2Number.innerText = res.total.toFixed(2);
    ecoScoreRating.innerText = res.score;
    
    ecoScoreRating.className = "rating-value";
    ecoScoreRating.classList.add(`text-${res.scoreClass === 'green' ? 'green' : (res.scoreClass === 'blue' ? 'emerald' : res.scoreClass === 'yellow' ? 'yellow' : 'red')}`);
    
    ecoStatusPill.className = "status-pill";
    ecoStatusPill.classList.add(res.scoreClass);
    ecoStatusPill.innerText = res.status;

    // Update Avatar Initials
    const rawName = userNameInput.value.trim() || "Guest";
    const initials = (rawName.substring(0, 3)).toUpperCase();
    liveInitials.innerText = initials;
    
    // Weekly Average estimate
    const weeklyAvg = res.total / 4;
    liveWeeklyEstimate.innerText = `${weeklyAvg.toFixed(2)} kg`;
    liveTransportName.innerText = res.transportName;

    // Update circular progress gauge fill (Max scale base = 350)
    const maxScaleValue = 350;
    const progressPercentage = Math.min((res.total / maxScaleValue) * 100, 100);
    const strokeDash = 440;
    const offset = strokeDash - (progressPercentage / 100) * strokeDash;
    
    gaugeFill.style.strokeDashoffset = offset;
    gaugeFill.style.stroke = res.circleColor;

    // Render suggestions
    liveSuggestionsList.innerHTML = "";
    res.suggestions.slice(0, 3).forEach(item => { // Limit layout clutter to max 3
        const div = document.createElement("div");
        div.className = "suggestion-item animate-in";
        div.innerHTML = `<i class="fa-solid fa-lightbulb text-yellow"></i> <span>${item}</span>`;
        liveSuggestionsList.appendChild(div);
    });
}

// Action Form buttons resets
function resetForm() {
    userNameInput.value = "Guest User";
    userAgeInput.value = "25";
    userRecycleInput.checked = true;

    // Reset range sliders
    inputDistance.value = 150;
    valDistance.innerText = "150 km";
    inputFlights.value = 1;
    valFlights.innerText = "1 flight";
    inputWater.value = 400;
    valWater.innerText = "400 L";

    // Reset Appliances
    toggleAC.checked = true;
    inputACHours.value = 4;
    valACHours.innerText = "4 hours";
    toggleTV.checked = true;
    inputTVHours.value = 3;
    valTVHours.innerText = "3 hours";
    toggleFridge.checked = true;
    
    acSliderWrap.style.display = "block";
    tvSliderWrap.style.display = "block";

    // Reset Purchases
    inputClothing.value = 2;
    valClothing.innerText = "2 items / Mo";
    inputElectronics.value = 0;
    valElectronics.innerText = "0 items";
    inputMeat.value = 15;
    valMeat.innerText = "15 meals / Mo";
    inputPlastic.value = 10;
    valPlastic.innerText = "10 bottles / Mo";

    // Set transport back to Car
    const carCard = document.querySelector(".transport-grid .transport-card[data-mode='5']");
    if(carCard) selectTransport(carCard);

    updateLiveAssessment();
}

// Save Assessment Reports
function saveCurrentReport() {
    const rawName = userNameInput.value.trim();
    if (!rawName) {
        alert("Please enter a name for the assessment report.");
        userNameInput.focus();
        return;
    }

    const age = parseInt(userAgeInput.value) || 0;
    if (age <= 0) {
        alert("Please enter a valid age.");
        userAgeInput.focus();
        return;
    }

    const res = calculateVariables();

    const reportObj = {
        name: rawName,
        age: age,
        recycle: userRecycleInput.checked,
        transport: res.transportName,
        carbon: res.total,
        score: res.score,
        status: res.status,
        suggestions: res.suggestions,
        breakdown: res.breakdown
    };

    reports.push(reportObj);
    localStorage.setItem("ecocarbon-reports", JSON.stringify(reports));

    renderReportsTable();
    updateStatistics();

    alert(`Eco assessment report for ${rawName} saved successfully!`);
}

// Render dynamic tables logs
function renderReportsTable() {
    const tableBody = document.getElementById("reports-table-body");
    tableBody.innerHTML = "";

    if (reports.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="8" class="empty-table-state"><i class="fa-regular fa-folder-open"></i> No reports saved yet. Create an assessment to log!</td></tr>`;
        return;
    }

    reports.forEach((report, index) => {
        const tr = document.createElement("tr");
        const initials = (report.name.substring(0, 3)).toUpperCase();
        
        let scoreColorClass = "green";
        if (report.score === "Good") scoreColorClass = "blue";
        if (report.score === "Average") scoreColorClass = "yellow";
        if (report.score === "Poor") scoreColorClass = "red";

        tr.innerHTML = `
            <td><strong class="badge-tag">${initials}</strong></td>
            <td><strong>${report.name}</strong></td>
            <td>${report.age}</td>
            <td><i class="fa-solid ${getTransportIconClass(report.transport)} text-muted"></i> ${report.transport}</td>
            <td><strong class="${scoreColorClass === 'yellow' ? 'text-yellow' : (scoreColorClass === 'red' ? 'text-red' : 'text-green')}">${report.carbon.toFixed(2)} kg</strong></td>
            <td><span class="text-${scoreColorClass === 'yellow' ? 'yellow' : (scoreColorClass === 'red' ? 'red' : 'green')} font-bold">${report.score}</span></td>
            <td><span class="status-pill ${scoreColorClass}">${report.status}</span></td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon view-btn" onclick="openDetailsDrawer(${index})" title="View Details"><i class="fa-solid fa-eye"></i></button>
                    <button class="btn-icon view-btn" onclick="downloadReportPDF(${index})" title="Download PDF Report" style="color: var(--accent); border-color: rgba(192, 132, 252, 0.4); background: rgba(192, 132, 252, 0.1);"><i class="fa-solid fa-file-pdf"></i></button>
                    <button class="btn-icon delete-btn" onclick="deleteReport(${index})" title="Delete Record"><i class="fa-solid fa-trash"></i></button>
                </div>
            </td>
        `;
        tableBody.appendChild(tr);
    });
}

function getTransportIconClass(modeName) {
    switch (modeName) {
        case "Walking": return "fa-person-walking";
        case "Cycle": return "fa-bicycle";
        case "Bus": return "fa-bus";
        case "Bike": return "fa-motorcycle";
        default: return "fa-car";
    }
}

// Delete Log assessment
function deleteReport(index) {
    if (confirm(`Are you sure you want to delete this report?`)) {
        reports.splice(index, 1);
        localStorage.setItem("ecocarbon-reports", JSON.stringify(reports));
        renderReportsTable();
        updateStatistics();
    }
}

// Search Filter
function filterReports() {
    const query = document.getElementById("report-search-input").value.toLowerCase();
    const rows = document.querySelectorAll("#reports-table-body tr");
    let visibleCount = 0;

    rows.forEach(row => {
        if (row.querySelector(".empty-table-state")) return;

        const nameCell = row.cells[1].innerText.toLowerCase();
        if (nameCell.includes(query)) {
            row.style.display = "";
            visibleCount++;
        } else {
            row.style.display = "none";
        }
    });

    const isTableEmpty = document.getElementById("reports-table-body");
    const emptyRow = document.getElementById("search-empty-row");
    
    if (visibleCount === 0 && reports.length > 0) {
        if (!emptyRow) {
            const tr = document.createElement("tr");
            tr.id = "search-empty-row";
            tr.innerHTML = `<td colspan="8" class="empty-table-state">No assessments match your search query.</td>`;
            isTableEmpty.appendChild(tr);
        }
    } else {
        if (emptyRow) {
            emptyRow.remove();
        }
    }
}

// Drawer Modals detail view handlers
function openDetailsDrawer(index) {
    const report = reports[index];
    if (!report) return;

    const drawer = document.getElementById("detail-drawer");
    
    const initials = (report.name.substring(0, 3)).toUpperCase();
    document.getElementById("drawer-avatar").innerText = initials;
    document.getElementById("drawer-user-name").innerText = report.name;
    
    let scoreColorClass = "green";
    if (report.score === "Good") scoreColorClass = "blue";
    if (report.score === "Average") scoreColorClass = "yellow";
    if (report.score === "Poor") scoreColorClass = "red";

    const statusPill = document.getElementById("drawer-status");
    statusPill.className = `status-pill status-pill-drawer ${scoreColorClass}`;
    statusPill.innerText = report.status;

    document.getElementById("drawer-age").innerText = report.age;
    document.getElementById("drawer-transport").innerText = report.transport;
    document.getElementById("drawer-carbon").innerText = `${report.carbon.toFixed(2)} kg CO₂`;
    document.getElementById("drawer-score").innerText = report.score;

    // Load Breakdown Allocation
    const bd = report.breakdown || { transport: 0, flights: 0, electricity: 0, water: 0, shopping: 0 };
    const breakdownBox = document.getElementById("drawer-breakdown-details");
    breakdownBox.innerHTML = `
        <div class="breakdown-row"><span>🚗 Mobility & Travel:</span> <strong>${bd.transport.toFixed(1)} kg</strong></div>
        <div class="breakdown-row"><span>✈️ Flight Emissions:</span> <strong>${bd.flights.toFixed(1)} kg</strong></div>
        <div class="breakdown-row"><span>⚡ Electricity Power:</span> <strong>${bd.electricity.toFixed(1)} kg</strong></div>
        <div class="breakdown-row"><span>💧 Water Usage:</span> <strong>${bd.water.toFixed(2)} kg</strong></div>
        <div class="breakdown-row"><span>🛍️ Shopping & Food:</span> <strong>${bd.shopping.toFixed(1)} kg</strong></div>
    `;

    // Display suggestions list
    const suggestionsUl = document.getElementById("drawer-suggestions-list");
    suggestionsUl.innerHTML = "";
    report.suggestions.forEach(item => {
        const li = document.createElement("li");
        li.innerText = item;
        suggestionsUl.appendChild(li);
    });

    // Dynamic drawer download button hookup
    const downloadPdfBtn = document.getElementById("drawer-download-pdf-btn");
    downloadPdfBtn.onclick = () => { downloadReportPDF(index); };

    drawer.classList.add("active");
}

function closeDetailsDrawer() {
    document.getElementById("detail-drawer").classList.remove("active");
}

// PDF Export Handler using jsPDF
function downloadReportPDF(index) {
    const report = reports[index];
    if (!report) return;

    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });

        // Set rich background borders and headers
        doc.setFillColor(6, 11, 8); // Same as web background body
        doc.rect(0, 0, 210, 297, 'F');
        
        // Border ring green decoration
        doc.setDrawColor(16, 185, 129); // emerald green brand
        doc.setLineWidth(1);
        doc.rect(8, 8, 194, 281);
        
        // Brand logo header
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(28);
        doc.text("EcoCarbon Report", 20, 28);
        
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(156, 163, 175);
        doc.text("PERSONAL SUSTAINABILITY & EMISSIONS CERTIFICATE", 20, 36);
        
        // Horizontal line
        doc.setDrawColor(255, 255, 255, 0.1);
        doc.line(20, 42, 190, 42);
        
        // Metadata Table
        doc.setFontSize(12);
        doc.setTextColor(243, 244, 246);
        doc.setFont("helvetica", "bold");
        doc.text(`User Name: ${report.name}`, 20, 52);
        doc.text(`Age Group: ${report.age} years old`, 120, 52);
        
        doc.setFont("helvetica", "normal");
        doc.setTextColor(156, 163, 175);
        doc.text(`Recycling Waste Habit: ${report.recycle ? 'Active (Recycle)' : 'Inactive (Do Not Recycle)'}`, 20, 60);
        doc.text(`Primary Mobility: ${report.transport}`, 120, 60);
        
        doc.line(20, 68, 190, 68);
        
        // Total box displaying carbon
        doc.setFillColor(13, 24, 19);
        doc.rect(20, 74, 170, 30, 'F');
        
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(52, 211, 153);
        doc.text("TOTAL MONTHLY CARBON EMISSIONS", 26, 82);
        
        doc.setFontSize(20);
        doc.setTextColor(255, 255, 255);
        doc.text(`${report.carbon.toFixed(2)} kg CO2 / Month`, 26, 94);
        
        // Rating
        doc.setFontSize(12);
        doc.setTextColor(243, 244, 246);
        doc.text(`Rating: ${report.score}`, 130, 82);
        doc.text(`Status: ${report.status}`, 130, 94);
        
        doc.line(20, 112, 190, 112);

        // Breakdown subtable details
        doc.setFont("helvetica", "bold");
        doc.setTextColor(52, 211, 153);
        doc.text("LIFESTYLE ELEM BREAKDOWN DETAILS", 20, 122);
        
        doc.setFont("helvetica", "normal");
        doc.setTextColor(243, 244, 246);
        doc.setFontSize(11);
        
        const bd = report.breakdown || { transport: 0, flights: 0, electricity: 0, water: 0, shopping: 0 };
        
        const metricsBreakdown = [
            { label: "1. Land Transport & Vehicle Miles", val: `${bd.transport.toFixed(2)} kg CO2` },
            { label: "2. Monthly Flights Carbon", val: `${bd.flights.toFixed(2)} kg CO2` },
            { label: "3. Home Appliances & Power Usage", val: `${bd.electricity.toFixed(2)} kg CO2` },
            { label: "4. Domestic Water Allocation", val: `${bd.water.toFixed(2)} kg CO2` },
            { label: "5. Consumer Purchases & Food Consumption", val: `${bd.shopping.toFixed(2)} kg CO2` }
        ];
        
        let yPosStart = 132;
        metricsBreakdown.forEach(item => {
            doc.text(item.label, 24, yPosStart);
            doc.text(item.val, 140, yPosStart);
            yPosStart += 8;
        });

        doc.line(20, 178, 190, 178);

        // Recommendations List
        doc.setFont("helvetica", "bold");
        doc.setTextColor(52, 211, 153);
        doc.text("PERSONAL ADVISORY OUTLINE & TIPS", 20, 188);
        
        doc.setFont("helvetica", "normal");
        doc.setTextColor(243, 244, 246);
        doc.setFontSize(10);
        
        let recY = 198;
        report.suggestions.forEach(tip => {
            if (recY < 265) {
                doc.text(`- ${tip}`, 24, recY);
                recY += 8;
            }
        });
        
        // Document Footer
        doc.setFontSize(9);
        doc.setTextColor(107, 114, 128);
        doc.text(`EcoCarbon Advisory Suite - Personal Sustainability Report - Generated ${new Date().toLocaleDateString()}`, 20, 276);
        
        doc.save(`EcoCarbon_Report_${report.name.replace(/\s+/g, '_')}.pdf`);
    } catch(err) {
        console.error("PDF Generate Error", err);
        alert("Failed to export PDF report. Check browser parameters.");
    }
}

// Statistics update logic
function updateStatistics() {
    const totalAssessmentsEl = document.getElementById("stat-total-assessments");
    const highestCarbonEl = document.getElementById("stat-highest-carbon");
    const lowestCarbonEl = document.getElementById("stat-lowest-carbon");
    const avgCarbonEl = document.getElementById("stat-avg-carbon");

    if (reports.length === 0) {
        totalAssessmentsEl.innerText = "0";
        highestCarbonEl.innerText = "0.00";
        lowestCarbonEl.innerText = "0.00";
        avgCarbonEl.innerText = "0.00";
        renderBarChart([]);
        return;
    }

    const carbons = reports.map(r => r.carbon);
    const totalCount = reports.length;
    const highestVal = Math.max(...carbons);
    const lowestVal = Math.min(...carbons);
    const avgVal = carbons.reduce((sum, c) => sum + c, 0) / totalCount;

    totalAssessmentsEl.innerText = totalCount;
    highestCarbonEl.innerText = highestVal.toFixed(2);
    lowestCarbonEl.innerText = lowestVal.toFixed(2);
    avgCarbonEl.innerText = avgVal.toFixed(2);

    renderBarChart(reports);
}

// Render dynamic HTML bars (Max baseline threshold = 400 CO2)
function renderBarChart(data) {
    const chartArea = document.getElementById("analytics-bar-chart");
    chartArea.innerHTML = "";

    if (data.length === 0) {
        chartArea.innerHTML = `<div class="chart-empty-message">No assessments logged yet. Insert records to visualize.</div>`;
        return;
    }

    const sliceData = data.slice(-10);

    sliceData.forEach(item => {
        const column = document.createElement("div");
        column.className = "chart-bar-column";

        const maxExpectedCO2 = 400; // Scaled ceiling limit
        const heightPercent = Math.min((item.carbon / maxExpectedCO2) * 100, 100);

        let colorClass = "bar-green";
        if (item.score === "Good") colorClass = "bar-blue";
        if (item.score === "Average") colorClass = "bar-yellow";
        if (item.score === "Poor") colorClass = "bar-red";

        column.innerHTML = `
            <div class="chart-bar-pill ${colorClass}" style="height: ${heightPercent}%;">
                <span class="chart-bar-value">${item.carbon.toFixed(1)}</span>
            </div>
            <span class="chart-bar-label" title="${item.name}">${item.name}</span>
        `;
        chartArea.appendChild(column);
    });
}

// Switch between navigation tabs
function switchTab(viewId) {
    document.querySelectorAll(".nav-tab").forEach(tab => {
        tab.classList.remove("active");
    });
    
    if (viewId === "calculator-view") {
        document.getElementById("tab-calculator").classList.add("active");
    } else if (viewId === "reports-view") {
        document.getElementById("tab-reports").classList.add("active");
    } else if (viewId === "stats-view") {
        document.getElementById("tab-stats").classList.add("active");
    }

    document.querySelectorAll(".tab-panel").forEach(panel => {
        panel.classList.remove("active");
    });

    const activePanel = document.getElementById(viewId);
    activePanel.classList.add("active");

    if (viewId === "stats-view") {
        updateStatistics();
    }
}
