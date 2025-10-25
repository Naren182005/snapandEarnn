// Global Variables
let currentUser = null;
let userLocation = null;
let nearestPoliceStation = null;
let uploadedFiles = [];
let map = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
});

function initializeApp() {
    // Check if user is already logged in
    const savedUser = localStorage.getItem('snapnearn_user');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showDashboard();
    } else {
        showLoginPage();
    }
}

function setupEventListeners() {
    // Login form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    
    // Register form
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    
    // File upload
    const fileInput = document.getElementById('fileInput');
    const uploadZone = document.getElementById('uploadZone');
    
    fileInput.addEventListener('change', handleFileSelect);
    
    // Drag and drop
    uploadZone.addEventListener('click', () => fileInput.click());
    uploadZone.addEventListener('dragover', handleDragOver);
    uploadZone.addEventListener('dragleave', handleDragLeave);
    uploadZone.addEventListener('drop', handleDrop);
}

// Authentication Functions
function showLoginForm() {
    document.getElementById('loginForm').classList.add('active');
    document.getElementById('registerForm').classList.remove('active');
    document.querySelectorAll('.tab-btn')[0].classList.add('active');
    document.querySelectorAll('.tab-btn')[1].classList.remove('active');
}

function showRegisterForm() {
    document.getElementById('registerForm').classList.add('active');
    document.getElementById('loginForm').classList.remove('active');
    document.querySelectorAll('.tab-btn')[1].classList.add('active');
    document.querySelectorAll('.tab-btn')[0].classList.remove('active');
}

function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const button = input.nextElementSibling;
    const icon = button.querySelector('i');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    // Show loading
    const submitBtn = e.target.querySelector('.auth-btn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
    submitBtn.disabled = true;
    
    try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Create user object
        currentUser = {
            id: Date.now(),
            name: email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1),
            email: email,
            joinDate: new Date().toISOString(),
            reports: 0,
            earnings: 0,
            rating: 0.0
        };
        
        // Save to localStorage if remember me is checked
        if (rememberMe) {
            localStorage.setItem('snapnearn_user', JSON.stringify(currentUser));
        }
        
        showSuccess('Login successful! Welcome to SnapNEarn.');
        setTimeout(() => {
            showDashboard();
        }, 1000);
        
    } catch (error) {
        showError('Login failed. Please try again.');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const phone = document.getElementById('registerPhone').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const agreeTerms = document.getElementById('agreeTerms').checked;
    
    // Validation
    if (password !== confirmPassword) {
        showError('Passwords do not match!');
        return;
    }
    
    if (!agreeTerms) {
        showError('Please agree to the terms and conditions.');
        return;
    }
    
    // Show loading
    const submitBtn = e.target.querySelector('.auth-btn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating Account...';
    submitBtn.disabled = true;
    
    try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Create user object
        currentUser = {
            id: Date.now(),
            name: name,
            email: email,
            phone: phone,
            joinDate: new Date().toISOString(),
            reports: 0,
            earnings: 0,
            rating: 0.0
        };
        
        localStorage.setItem('snapnearn_user', JSON.stringify(currentUser));
        
        showSuccess('Account created successfully! Welcome to SnapNEarn.');
        setTimeout(() => {
            showDashboard();
        }, 1000);
        
    } catch (error) {
        showError('Registration failed. Please try again.');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

function logout() {
    localStorage.removeItem('snapnearn_user');
    currentUser = null;
    userLocation = null;
    nearestPoliceStation = null;
    showLoginPage();
    showSuccess('Logged out successfully!');
}

// Page Navigation
function showLoginPage() {
    document.getElementById('loginPage').classList.add('active');
    document.getElementById('dashboardPage').classList.remove('active');
}

function showDashboard() {
    document.getElementById('loginPage').classList.remove('active');
    document.getElementById('dashboardPage').classList.add('active');

    // Update user info
    document.getElementById('userName').textContent = `Welcome, ${currentUser.name}!`;

    // Update reward amount in navbar
    updateNavbarRewards();

    // Load recent reports
    loadRecentReports();

    // Initialize GPS and find police station
    initializeGPS();
}

function updateNavbarRewards() {
    const navRewardAmount = document.getElementById('navRewardAmount');
    if (currentUser && navRewardAmount) {
        const petrolUnits = currentUser.reports || 0;
        navRewardAmount.innerHTML = `<i class="fas fa-gas-pump" style="font-size: 0.8rem; margin-right: 3px;"></i>${petrolUnits}/5`;
    }
}

// GPS and Location Functions
async function initializeGPS() {
    const gpsStatus = document.getElementById('gpsStatus');

    try {
        gpsStatus.innerHTML = `
            <div class="loading">
                <i class="fas fa-spinner fa-spin"></i>
                <span>Getting your location...</span>
            </div>
        `;

        try {
            // Try to get user's current position
            const position = await getCurrentPosition();
            userLocation = {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
                accuracy: position.coords.accuracy
            };

            gpsStatus.innerHTML = `
                <div class="gps-connected">
                    <i class="fas fa-satellite-dish" style="color: #28a745;"></i>
                    <span style="color: #28a745; font-weight: 600;">GPS Connected</span>
                    <div class="gps-details">
                        <small>Lat: ${userLocation.lat.toFixed(6)}, Lng: ${userLocation.lng.toFixed(6)}</small>
                        <br>
                        <small>Accuracy: ${Math.round(userLocation.accuracy)}m • <span style="color: #28a745;">High Precision</span></small>
                    </div>
                </div>
            `;

        } catch (gpsError) {
            // If GPS fails, use default location (Bangalore city center)
            userLocation = {
                lat: 12.9716,
                lng: 77.5946,
                accuracy: 100
            };

            gpsStatus.innerHTML = `
                <div class="gps-connected">
                    <i class="fas fa-map-marker-alt" style="color: #667eea;"></i>
                    <span style="color: #667eea; font-weight: 600;">Location Set (Default)</span>
                    <div class="gps-details">
                        <small>Using default location: Bangalore, India</small>
                        <br>
                        <small>System ready for violation detection</small>
                    </div>
                </div>
            `;

            showSuccess('Location set successfully! Ready to detect violations.');
        }

        // Always connect to police station (regardless of GPS status)
        await findNearestPoliceStation();

    } catch (error) {
        // Fallback: Set default location and connect to police station anyway
        userLocation = {
            lat: 12.9716,
            lng: 77.5946,
            accuracy: 100
        };

        gpsStatus.innerHTML = `
            <div class="gps-connected">
                <i class="fas fa-map-marker-alt" style="color: #667eea;"></i>
                <span style="color: #667eea; font-weight: 600;">Location Set (Default)</span>
                <div class="gps-details">
                    <small>Using default location: Bangalore, India</small>
                    <br>
                    <small>System ready for violation detection</small>
                </div>
            </div>
        `;

        // Still connect to police station
        await findNearestPoliceStation();
    }
}

function getCurrentPosition() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation is not supported by this browser'));
            return;
        }
        
        navigator.geolocation.getCurrentPosition(
            resolve,
            (error) => {
                switch(error.code) {
                    case error.PERMISSION_DENIED:
                        reject(new Error('Location access denied by user'));
                        break;
                    case error.POSITION_UNAVAILABLE:
                        reject(new Error('Location information unavailable'));
                        break;
                    case error.TIMEOUT:
                        reject(new Error('Location request timed out'));
                        break;
                    default:
                        reject(new Error('Unknown location error'));
                        break;
                }
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 60000
            }
        );
    });
}

async function findNearestPoliceStation() {
    const policeStationInfo = document.getElementById('policeStationInfo');

    try {
        policeStationInfo.innerHTML = `
            <div class="loading">
                <i class="fas fa-spinner fa-spin"></i>
                <span>Connecting to police station...</span>
            </div>
        `;

        // Simulate connection delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Set default police station (always connected)
        nearestPoliceStation = {
            name: "Musiri Police Station",
            vicinity: "K Ramakrishna Engineering College",
            rating: 4.2,
            geometry: {
                location: {
                    lat: () => userLocation ? userLocation.lat + 0.01 : 12.9716,
                    lng: () => userLocation ? userLocation.lng + 0.01 : 77.5946
                }
            },
            place_id: "default_police_station_001"
        };

        // Calculate distance from user location
        let distance = 2.3; // Default distance
        if (userLocation) {
            distance = calculateDistance(
                userLocation.lat, userLocation.lng,
                nearestPoliceStation.geometry.location.lat(),
                nearestPoliceStation.geometry.location.lng()
            );
        }

        policeStationInfo.innerHTML = `
            <div class="police-station-info">
                <div class="station-name">
                    <i class="fas fa-shield-alt" style="color: #28a745;"></i>
                    ${nearestPoliceStation.name}
                </div>
                <div class="station-details">
                    <p><strong>Address:</strong> ${nearestPoliceStation.vicinity}</p>
                    <p><strong>Distance:</strong> ${distance.toFixed(1)} km</p>
                    <p><strong>Rating:</strong> ${nearestPoliceStation.rating} ⭐</p>
                    <p><strong>Status:</strong> <span style="color: #28a745; font-weight: 600; display: flex; align-items: center; gap: 5px;">
                        <i class="fas fa-wifi"></i> Connected & Ready
                    </span></p>
                    <p><strong>Response Time:</strong> <span style="color: #667eea; font-weight: 600;">~5 minutes</span></p>
                </div>
                <div style="background: #e8f5e8; padding: 10px; border-radius: 8px; margin-top: 10px; border-left: 3px solid #28a745;">
                    <small style="color: #155724; font-weight: 600;">
                        <i class="fas fa-check-circle"></i>
                        Station connected successfully! Ready to process violations.
                    </small>
                </div>
            </div>
        `;

        showSuccess('Connected to Central Police Station successfully!');

    } catch (error) {
        policeStationInfo.innerHTML = `
            <div class="gps-error">
                <i class="fas fa-exclamation-triangle"></i>
                <span>Error connecting to police station: ${error.message}</span>
                <button onclick="findNearestPoliceStation()" style="margin-left: 10px; padding: 5px 10px; background: #dc3545; color: white; border: none; border-radius: 5px; cursor: pointer;">
                    Retry
                </button>
            </div>
        `;
    }
}

function calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// Upload Modal Functions
function openUploadModal(type) {
    if (!userLocation) {
        showError('Please wait for GPS to connect before uploading evidence.');
        return;
    }
    
    if (!nearestPoliceStation) {
        showError('Please wait for police station connection before uploading evidence.');
        return;
    }
    
    const modal = document.getElementById('uploadModal');
    const modalTitle = document.getElementById('modalTitle');
    const fileInput = document.getElementById('fileInput');
    
    modalTitle.textContent = type === 'photo' ? 'Upload Photo Evidence' : 'Upload Video Evidence';
    fileInput.accept = type === 'photo' ? 'image/*' : 'video/*';
    
    modal.classList.add('active');
    resetUploadModal();
}

function closeUploadModal() {
    document.getElementById('uploadModal').classList.remove('active');
    resetUploadModal();
}

function resetUploadModal() {
    uploadedFiles = [];
    document.getElementById('fileInput').value = '';
    document.getElementById('uploadPreview').style.display = 'none';
    document.getElementById('uploadPreview').innerHTML = '';
    document.getElementById('analysisResults').style.display = 'none';
    document.getElementById('analysisResults').innerHTML = '';
    document.getElementById('processBtn').disabled = true;
    
    const uploadZone = document.getElementById('uploadZone');
    uploadZone.style.display = 'block';
}

// File Upload Handlers
function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    processFiles(files);
}

function handleDragOver(e) {
    e.preventDefault();
    e.currentTarget.classList.add('dragover');
}

function handleDragLeave(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('dragover');
    
    const files = Array.from(e.dataTransfer.files);
    processFiles(files);
}

function processFiles(files) {
    uploadedFiles = files;
    
    if (files.length === 0) return;
    
    // Hide upload zone and show preview
    document.getElementById('uploadZone').style.display = 'none';
    const preview = document.getElementById('uploadPreview');
    preview.style.display = 'block';
    preview.innerHTML = '';
    
    files.forEach((file, index) => {
        const previewItem = document.createElement('div');
        previewItem.className = 'preview-item';
        
        // Create thumbnail
        const thumbnail = document.createElement('img');
        thumbnail.className = 'preview-thumbnail';
        
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                thumbnail.src = e.target.result;
            };
            reader.readAsDataURL(file);
        } else if (file.type.startsWith('video/')) {
            thumbnail.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiByeD0iOCIgZmlsbD0iIzY2N2VlYSIvPgo8cGF0aCBkPSJNMjQgMjBMMzYgMzBMMjQgNDBWMjBaIiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4K';
        }
        
        const info = document.createElement('div');
        info.className = 'preview-info';
        info.innerHTML = `
            <div class="preview-name">${file.name}</div>
            <div class="preview-size">${formatFileSize(file.size)} • ${file.type}</div>
        `;
        
        previewItem.appendChild(thumbnail);
        previewItem.appendChild(info);
        preview.appendChild(previewItem);
    });
    
    // Enable process button
    document.getElementById('processBtn').disabled = false;
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// AI Processing Functions
async function processUpload() {
    const processBtn = document.getElementById('processBtn');
    const originalText = processBtn.innerHTML;
    
    processBtn.innerHTML = '<i class="fas fa-cog fa-spin"></i> Processing...';
    processBtn.disabled = true;
    
    try {
        // Show analysis section
        const analysisResults = document.getElementById('analysisResults');
        analysisResults.style.display = 'block';
        analysisResults.innerHTML = `
            <div class="analysis-header">
                <i class="fas fa-brain"></i>
                <span>AI Analysis in Progress...</span>
            </div>
            <div class="loading" style="padding: 20px; text-align: center;">
                <i class="fas fa-spinner fa-spin" style="font-size: 2rem; color: #667eea;"></i>
                <p style="margin-top: 15px; color: #666;">Analyzing uploaded evidence...</p>
            </div>
        `;
        
        // Simulate AI processing
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        // Simulate AI results
        const results = await simulateAIAnalysis(uploadedFiles[0]);
        
        displayAnalysisResults(results);
        
        // Auto-generate challan after successful analysis
        setTimeout(() => {
            generateChallan(results);
        }, 2000);
        
    } catch (error) {
        showError('Analysis failed: ' + error.message);
        analysisResults.innerHTML = `
            <div class="analysis-header" style="color: #dc3545;">
                <i class="fas fa-exclamation-triangle"></i>
                <span>Analysis Failed</span>
            </div>
            <p style="color: #dc3545; padding: 20px; text-align: center;">${error.message}</p>
        `;
    } finally {
        processBtn.innerHTML = originalText;
        processBtn.disabled = false;
    }
}

async function simulateAIAnalysis(file) {
    // Simulate different analysis results
    const scenarios = [
        {
            helmetDetected: false,
            confidence: 0.92,
            numberPlate: 'KA-01-HH-1234',
            plateConfidence: 0.88,
            violationType: 'No Helmet',
            fineAmount: 1000,
            rewardAmount: 100
        },
        {
            helmetDetected: false,
            confidence: 0.87,
            numberPlate: 'TN-09-AB-5678',
            plateConfidence: 0.91,
            violationType: 'No Helmet',
            fineAmount: 1000,
            rewardAmount: 100
        },
        {
            helmetDetected: true,
            confidence: 0.95,
            numberPlate: 'MH-12-CD-9012',
            plateConfidence: 0.85,
            violationType: 'No Violation Detected',
            fineAmount: 0,
            rewardAmount: 0
        }
    ];
    
    // Randomly select a scenario (80% chance of violation)
    const hasViolation = Math.random() < 0.8;
    const scenario = hasViolation ? scenarios[Math.floor(Math.random() * 2)] : scenarios[2];
    
    return scenario;
}

function displayAnalysisResults(results) {
    const analysisResults = document.getElementById('analysisResults');
    
    const helmetStatus = results.helmetDetected ? 'Helmet Detected' : 'No Helmet Detected';
    const helmetColor = results.helmetDetected ? '#28a745' : '#dc3545';
    
    analysisResults.innerHTML = `
        <div class="analysis-header">
            <i class="fas fa-check-circle"></i>
            <span>AI Analysis Complete</span>
        </div>
        
        <div class="detection-result">
            <div class="detection-title">
                <i class="fas fa-hard-hat"></i>
                Helmet Detection
            </div>
            <div class="detection-details">
                <p><strong>Status:</strong> <span style="color: ${helmetColor}; font-weight: 600;">${helmetStatus}</span></p>
                <p><strong>Confidence:</strong> ${(results.confidence * 100).toFixed(1)}%</p>
                <div class="confidence-bar">
                    <div class="confidence-fill" style="width: ${results.confidence * 100}%; background: ${helmetColor};"></div>
                </div>
            </div>
        </div>
        
        <div class="detection-result">
            <div class="detection-title">
                <i class="fas fa-id-card"></i>
                Number Plate Recognition
            </div>
            <div class="detection-details">
                <p><strong>Detected Plate:</strong> <span style="color: #667eea; font-weight: 600; font-family: monospace; font-size: 1.1em;">${results.numberPlate}</span></p>
                <p><strong>Confidence:</strong> ${(results.plateConfidence * 100).toFixed(1)}%</p>
                <div class="confidence-bar">
                    <div class="confidence-fill" style="width: ${results.plateConfidence * 100}%;"></div>
                </div>
            </div>
        </div>
        
        <div class="detection-result" style="border-left-color: ${results.helmetDetected ? '#28a745' : '#dc3545'};">
            <div class="detection-title">
                <i class="fas fa-gavel"></i>
                Violation Assessment
            </div>
            <div class="detection-details">
                <p><strong>Violation Type:</strong> <span style="color: ${results.helmetDetected ? '#28a745' : '#dc3545'}; font-weight: 600;">${results.violationType}</span></p>
                ${!results.helmetDetected ? `
                    <p><strong>Fine Amount:</strong> ₹${results.fineAmount}</p>
                    <p><strong>Your Reward:</strong> ₹${results.rewardAmount}</p>
                ` : '<p><strong>Status:</strong> <span style="color: #28a745;">No violation found</span></p>'}
            </div>
        </div>
    `;
}

function generateChallan(results) {
    if (results.helmetDetected) {
        showSuccess('No violation detected. Thank you for helping keep roads safe!');
        closeUploadModal();
        return;
    }
    
    // Close upload modal
    closeUploadModal();
    
    // Show success modal with challan details
    const successModal = document.getElementById('successModal');
    document.getElementById('violationType').textContent = results.violationType;
    document.getElementById('vehicleNumber').textContent = results.numberPlate;
    document.getElementById('fineAmount').textContent = `₹${results.fineAmount}`;
    document.getElementById('rewardAmount').textContent = `₹${results.rewardAmount}`;
    
    successModal.classList.add('active');
    
    // Update user stats
    currentUser.reports = (currentUser.reports || 0) + 1;
    currentUser.earnings = (currentUser.earnings || 0) + results.rewardAmount;
    currentUser.rating = ((currentUser.rating || 0) + 0.1).toFixed(1);
    
    // Save updated user data
    localStorage.setItem('snapnearn_user', JSON.stringify(currentUser));

    // Update navbar rewards
    updateNavbarRewards();

    // Add to recent reports
    addToRecentReports({
        id: Date.now(),
        type: results.violationType,
        vehicleNumber: results.numberPlate,
        fine: results.fineAmount,
        reward: results.rewardAmount,
        timestamp: new Date().toLocaleString(),
        status: 'Processed'
    });

    // Add to rewards history
    addToRewardsHistory({
        id: Date.now(),
        type: results.violationType,
        amount: results.rewardAmount,
        vehicleNumber: results.numberPlate,
        timestamp: new Date().toLocaleString(),
        status: 'Credited'
    });
}

function closeSuccessModal() {
    document.getElementById('successModal').classList.remove('active');
}

function addToRecentReports(report) {
    const reportsContainer = document.getElementById('recentReports');

    // Remove "no reports" message if it exists
    const noReports = reportsContainer.querySelector('.no-reports');
    if (noReports) {
        noReports.remove();
    }

    // Save report to localStorage
    const savedReports = JSON.parse(localStorage.getItem('snapnearn_recent_reports') || '[]');
    savedReports.unshift(report); // Add to beginning

    // Keep only last 10 reports
    if (savedReports.length > 10) {
        savedReports.splice(10);
    }

    localStorage.setItem('snapnearn_recent_reports', JSON.stringify(savedReports));

    // Update display
    updateRecentReportsDisplay();
}

function updateRecentReportsDisplay() {
    const reportsContainer = document.getElementById('recentReports');
    const savedReports = JSON.parse(localStorage.getItem('snapnearn_recent_reports') || '[]');

    if (savedReports.length === 0) {
        reportsContainer.innerHTML = `
            <div class="no-reports">
                <i class="fas fa-clipboard-list"></i>
                <p>No reports yet. Start by uploading evidence!</p>
            </div>
        `;
        return;
    }

    reportsContainer.innerHTML = '';

    savedReports.forEach(report => {
        const reportItem = document.createElement('div');
        reportItem.className = 'report-item';
        reportItem.style.cssText = `
            background: white;
            border-radius: 10px;
            padding: 20px;
            margin-bottom: 15px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            border-left: 4px solid #667eea;
            animation: slideInLeft 0.3s ease;
        `;

        reportItem.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px;">
                <div>
                    <h4 style="color: #333; margin-bottom: 5px; display: flex; align-items: center; gap: 8px;">
                        <i class="fas fa-exclamation-triangle" style="color: #dc3545; font-size: 0.9rem;"></i>
                        ${report.type}
                    </h4>
                    <p style="color: #666; font-size: 0.9rem;">Vehicle: <strong>${report.vehicleNumber}</strong></p>
                </div>
                <div style="text-align: right;">
                    <div style="background: #28a745; color: white; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; margin-bottom: 5px;">
                        <i class="fas fa-check"></i> ${report.status}
                    </div>
                    <div style="color: #666; font-size: 0.8rem;">${report.timestamp}</div>
                </div>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 10px; border-top: 1px solid #eee;">
                <span style="color: #dc3545; font-weight: 600;">
                    <i class="fas fa-gavel"></i> Fine: ₹${report.fine}
                </span>
                <span style="color: #28a745; font-weight: 600;">
                    <i class="fas fa-gas-pump"></i> +1 Petrol Unit
                </span>
            </div>
        `;

        reportsContainer.appendChild(reportItem);
    });
}

// Load recent reports on dashboard load
function loadRecentReports() {
    updateRecentReportsDisplay();
}

// Utility Functions
function showSuccess(message) {
    showNotification(message, 'success');
}

function showError(message) {
    showNotification(message, 'error');
}

function showNotification(message, type) {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#28a745' : '#dc3545'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.2);
        z-index: 10000;
        font-weight: 600;
        max-width: 300px;
        animation: slideInRight 0.3s ease;
    `;
    
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle'}"></i>
        <span style="margin-left: 10px;">${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 4 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 4000);
}

// Rewards Modal Functions
function openRewardsModal() {
    const modal = document.getElementById('rewardsModal');
    modal.classList.add('active');

    // Update rewards data
    updateRewardsDisplay();
}

function closeRewardsModal() {
    document.getElementById('rewardsModal').classList.remove('active');
}

function updateRewardsDisplay() {
    if (!currentUser) return;

    // Calculate petrol rewards (each reward = 1 petrol unit)
    const petrolUnits = currentUser.reports || 0;
    const canRedeem = petrolUnits >= 5;

    // Update summary cards
    document.getElementById('totalEarnings').textContent = `${petrolUnits}/5`;
    document.getElementById('pendingRewards').textContent = `${Math.max(0, 5 - petrolUnits)} more`;
    document.getElementById('totalReports').textContent = currentUser.reports || 0;

    // Update new reward cards
    const petrolRedeemedElement = document.getElementById('petrolRedeemed');
    const nextRewardElement = document.getElementById('nextReward');

    if (petrolRedeemedElement) {
        petrolRedeemedElement.textContent = `${currentUser.petrolRedeemed || 0}L`;
    }

    if (nextRewardElement) {
        const nextMilestone = Math.ceil((petrolUnits + 1) / 5) * 5;
        nextRewardElement.textContent = nextMilestone;
    }

    // Update petrol tank display
    updatePetrolTank(petrolUnits);

    // Update redeem button
    const withdrawBtn = document.getElementById('withdrawBtn');
    if (canRedeem) {
        withdrawBtn.disabled = false;
        withdrawBtn.innerHTML = '<i class="fas fa-gas-pump"></i> Redeem Petrol';
        withdrawBtn.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
    } else {
        withdrawBtn.disabled = true;
        withdrawBtn.innerHTML = `<i class="fas fa-gas-pump"></i> Need ${5 - petrolUnits} more rewards`;
        withdrawBtn.style.background = '#6c757d';
    }

    // Load rewards history
    loadRewardsHistory();
}

function updatePetrolTank(petrolUnits) {
    const tankFillPercentage = Math.min((petrolUnits / 5) * 100, 100);

    // Create or update petrol tank visual
    const petrolTankContainer = document.querySelector('.petrol-tank-container');
    if (petrolTankContainer) {
        const fillElement = petrolTankContainer.querySelector('.petrol-fill');
        if (fillElement) {
            fillElement.style.height = `${tankFillPercentage}%`;

            // Change color based on fill level
            if (tankFillPercentage >= 100) {
                fillElement.style.background = 'linear-gradient(180deg, #28a745, #20c997)';
            } else if (tankFillPercentage >= 60) {
                fillElement.style.background = 'linear-gradient(180deg, #ffc107, #ffed4e)';
            } else {
                fillElement.style.background = 'linear-gradient(180deg, #dc3545, #c82333)';
            }
        }
    }
}

function loadRewardsHistory() {
    const rewardsList = document.getElementById('rewardsList');
    const savedRewards = JSON.parse(localStorage.getItem('snapnearn_rewards') || '[]');

    if (savedRewards.length === 0) {
        rewardsList.innerHTML = `
            <div class="no-rewards">
                <i class="fas fa-coins"></i>
                <p>No rewards yet. Start reporting violations to earn rewards!</p>
            </div>
        `;
        return;
    }

    rewardsList.innerHTML = '';
    savedRewards.reverse().forEach(reward => {
        const rewardItem = document.createElement('div');
        rewardItem.className = 'reward-item';
        rewardItem.innerHTML = `
            <div class="reward-details">
                <h4>${reward.type} - ${reward.vehicleNumber}</h4>
                <p>${reward.timestamp} • Status: ${reward.status}</p>
            </div>
            <div class="reward-amount-item">+₹${reward.amount}</div>
        `;
        rewardsList.appendChild(rewardItem);
    });
}

function addToRewardsHistory(reward) {
    const savedRewards = JSON.parse(localStorage.getItem('snapnearn_rewards') || '[]');
    savedRewards.push(reward);
    localStorage.setItem('snapnearn_rewards', JSON.stringify(savedRewards));
}

function initiateWithdrawal() {
    const petrolUnits = currentUser.reports || 0;

    if (petrolUnits < 5) {
        showError(`You need ${5 - petrolUnits} more rewards to redeem petrol!`);
        return;
    }

    // Calculate petrol amount (5 rewards = 2 liters of petrol)
    const petrolLiters = 2;
    const petrolValue = petrolLiters * 100; // ₹100 per liter

    showSuccess(`🛢️ Petrol Redeemed! ${petrolLiters} liters (worth ₹${petrolValue}) credited to your account!`);

    // Reset petrol counter (subtract 5 rewards used for redemption)
    currentUser.reports = Math.max(0, currentUser.reports - 5);
    currentUser.petrolRedeemed = (currentUser.petrolRedeemed || 0) + petrolLiters;

    localStorage.setItem('snapnearn_user', JSON.stringify(currentUser));
    updateNavbarRewards();
    updateRewardsDisplay();

    // Add redemption to history
    addToRewardsHistory({
        id: Date.now(),
        type: 'Petrol Redemption',
        amount: `${petrolLiters}L`,
        vehicleNumber: 'REDEEMED',
        timestamp: new Date().toLocaleString(),
        status: 'Completed'
    });

    setTimeout(() => {
        closeRewardsModal();
    }, 3000);
}

// Emergency Alert Functions
function triggerEmergencyAlert() {
    if (!userLocation) {
        showError('Location required for emergency alert. Please enable GPS.');
        return;
    }

    const modal = document.getElementById('alertModal');
    modal.classList.add('active');

    // Generate alert ID
    const alertId = 'ALERT-' + Date.now().toString().slice(-6);
    document.getElementById('alertId').textContent = alertId;

    // Set location
    const locationText = userLocation ?
        `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}` :
        'Location unavailable';
    document.getElementById('alertLocation').textContent = locationText;

    // Set time
    document.getElementById('alertTime').textContent = new Date().toLocaleString();

    // Show success notification
    showSuccess('🚨 Emergency alert sent! Police are on their way.');

    // Simulate police response
    simulatePoliceResponse();
}

function simulatePoliceResponse() {
    // Send alert to police station
    setTimeout(() => {
        showSuccess('📞 Police station notified - Unit dispatched');
    }, 2000);

    setTimeout(() => {
        showSuccess('🚔 Police unit en route - ETA 3 minutes');
    }, 4000);

    setTimeout(() => {
        showSuccess('📍 Police unit nearby - Stay safe!');
    }, 8000);
}

function cancelAlert() {
    document.getElementById('alertModal').classList.remove('active');
    showSuccess('Emergency alert cancelled.');
}

function escalateAlert() {
    showSuccess('🚨 Your alert has been reached to police. We will be soon to your location.');

    // Show escalated status
    const alertSteps = document.querySelectorAll('.alert-step');
    alertSteps.forEach(step => {
        step.style.color = '#dc3545';
        step.style.fontWeight = '700';
    });

    setTimeout(() => {
        showSuccess('📞 Additional backup units have been notified for your safety.');
    }, 3000);
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
