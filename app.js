// Meeting Time Finder - Main Application
// Uses Luxon library for time zone conversions

// ============================================================================
// TimeZoneData Module
// ============================================================================

const TIME_ZONES = [
    { id: 'America/New_York', label: 'Eastern Time (US)' },
    { id: 'America/Chicago', label: 'Central Time (US)' },
    { id: 'America/Denver', label: 'Mountain Time (US)' },
    { id: 'America/Los_Angeles', label: 'Pacific Time (US)' },
    { id: 'Europe/London', label: 'London' },
    { id: 'Europe/Paris', label: 'Paris' },
    { id: 'Europe/Berlin', label: 'Berlin' },
    { id: 'Asia/Tokyo', label: 'Tokyo' },
    { id: 'Asia/Shanghai', label: 'Shanghai' },
    { id: 'Asia/Dubai', label: 'Dubai' },
    { id: 'Asia/Kolkata', label: 'India' },
    { id: 'Australia/Sydney', label: 'Sydney' },
    { id: 'Pacific/Auckland', label: 'Auckland' },
    { id: 'UTC', label: 'UTC' }
];

function getTimeZones() {
    return TIME_ZONES;
}

function getTimeZoneById(id) {
    return TIME_ZONES.find(zone => zone.id === id);
}

// ============================================================================
// DOMController Module
// ============================================================================

function initDOM() {
    const sourceZoneSelect = document.getElementById('source-zone');
    const targetZonesSelect = document.getElementById('target-zones');
    
    populateDropdown(sourceZoneSelect, getTimeZones(), false);
    populateDropdown(targetZonesSelect, getTimeZones(), true);
    
    // Set default date to today
    const dateInput = document.getElementById('source-date');
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
    
    // Set default time to current time
    const timeInput = document.getElementById('source-time');
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    timeInput.value = `${hours}:${minutes}`;
    
    const form = document.getElementById('conversion-form');
    form.addEventListener('submit', handleSubmit);
}

function populateDropdown(selectElement, timeZones, isMultiple) {
    timeZones.forEach(zone => {
        const option = document.createElement('option');
        option.value = zone.id;
        option.textContent = zone.label;
        selectElement.appendChild(option);
    });
}

function getFormData() {
    const dateInput = document.getElementById('source-date');
    const timeInput = document.getElementById('source-time');
    const sourceZoneSelect = document.getElementById('source-zone');
    const targetZonesSelect = document.getElementById('target-zones');
    
    const selectedTargetZones = Array.from(targetZonesSelect.selectedOptions).map(opt => opt.value);
    
    return {
        date: dateInput.value,
        time: timeInput.value,
        sourceZone: sourceZoneSelect.value,
        targetZones: selectedTargetZones
    };
}

function handleSubmit(event) {
    event.preventDefault();
    clearErrors();
    
    const formData = getFormData();
    const validationResult = validateForm(formData);
    
    if (!validationResult.valid) {
        displayError(validationResult.errors);
        return;
    }
    
    try {
        const conversions = convertTime(formData.date, formData.time, formData.sourceZone, formData.targetZones);
        renderResults(conversions);
    } catch (error) {
        displayError(['An error occurred during conversion: ' + error.message]);
        console.error('Conversion error:', error);
    }
}

function displayError(errors) {
    const errorContainer = document.getElementById('error-container');
    errorContainer.classList.remove('hidden');
    
    const errorList = document.createElement('ul');
    errors.forEach(error => {
        const li = document.createElement('li');
        li.textContent = error;
        errorList.appendChild(li);
    });
    
    errorContainer.innerHTML = '';
    errorContainer.appendChild(errorList);
}

function clearErrors() {
    const errorContainer = document.getElementById('error-container');
    errorContainer.classList.add('hidden');
    errorContainer.innerHTML = '';
}

// ============================================================================
// Validator Module
// ============================================================================

function validateForm(formData) {
    const errors = [];
    
    if (!formData.date || formData.date.trim() === '') {
        errors.push('Please select a date');
    } else if (!isValidDate(formData.date)) {
        errors.push('Please enter a valid date');
    }
    
    if (!formData.time || formData.time.trim() === '') {
        errors.push('Please enter a time');
    } else if (!isValidTime(formData.time)) {
        errors.push('Please enter a valid time');
    }
    
    if (!formData.sourceZone || formData.sourceZone === '') {
        errors.push('Please select a source time zone');
    }
    
    if (!formData.targetZones || formData.targetZones.length === 0) {
        errors.push('Please select at least one target time zone');
    }
    
    return {
        valid: errors.length === 0,
        errors: errors
    };
}

function isValidDate(dateString) {
    if (!dateString) return false;
    
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
}

function isValidTime(timeString) {
    if (!timeString) return false;
    
    const timePattern = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    return timePattern.test(timeString);
}

// ============================================================================
// Converter Module
// ============================================================================

function convertTime(date, time, sourceZone, targetZones) {
    if (typeof luxon === 'undefined') {
        throw new Error('Time zone library failed to load. Please refresh the page.');
    }
    
    const DateTime = luxon.DateTime;
    
    // Parse the source date/time in the source time zone
    const isoString = `${date}T${time}`;
    const sourceDateTime = DateTime.fromISO(isoString, { zone: sourceZone });
    
    if (!sourceDateTime.isValid) {
        const reason = sourceDateTime.invalidReason || 'unknown error';
        throw new Error(`Unable to parse date/time: ${reason}. Please check your input.`);
    }
    
    // Convert to each target zone
    const conversions = targetZones.map(targetZone => {
        try {
            const converted = sourceDateTime.setZone(targetZone);
            
            if (!converted.isValid) {
                throw new Error(`Invalid time zone: ${targetZone}`);
            }
            
            const timeZoneInfo = getTimeZoneById(targetZone);
            
            return {
                timeZone: targetZone,
                timeZoneLabel: timeZoneInfo ? timeZoneInfo.label : targetZone,
                date: converted.toISODate(),
                time: converted.toFormat('HH:mm'),
                offset: converted.toFormat('ZZ'),
                dateTime: converted
            };
        } catch (error) {
            console.error(`Error converting to ${targetZone}:`, error);
            throw new Error(`Failed to convert to ${targetZone}: ${error.message}`);
        }
    });
    
    return conversions;
}

// ============================================================================
// ResultsRenderer Module
// ============================================================================

function renderResults(conversions) {
    const resultsContainer = document.getElementById('results-container');
    const tableWrapper = document.getElementById('results-table-wrapper');
    
    clearResults();
    
    if (!conversions || conversions.length === 0) {
        tableWrapper.innerHTML = '<p>No conversions to display. Please select target time zones.</p>';
        resultsContainer.classList.remove('hidden');
        return;
    }
    
    const table = document.createElement('table');
    table.id = 'results-table';
    
    // Create table header
    const thead = document.createElement('thead');
    thead.innerHTML = `
        <tr>
            <th>Time Zone</th>
            <th>Date</th>
            <th>Time</th>
            <th>UTC Offset</th>
        </tr>
    `;
    table.appendChild(thead);
    
    // Create table body
    const tbody = document.createElement('tbody');
    conversions.forEach(conversion => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${conversion.timeZoneLabel}</td>
            <td>${formatDate(conversion.date)}</td>
            <td>${formatTime(conversion.time)}</td>
            <td>${formatOffset(conversion.offset)}</td>
        `;
        tbody.appendChild(row);
    });
    table.appendChild(tbody);
    
    tableWrapper.appendChild(table);
    resultsContainer.classList.remove('hidden');
}

function clearResults() {
    const tableWrapper = document.getElementById('results-table-wrapper');
    tableWrapper.innerHTML = '';
}

function formatOffset(offsetString) {
    // Convert "-05:00" to "UTC-5:00" or "+05:30" to "UTC+5:30"
    if (!offsetString) return 'UTC';
    
    const sign = offsetString.startsWith('-') ? '-' : '+';
    const parts = offsetString.replace(/[+-]/, '').split(':');
    const hours = parseInt(parts[0], 10);
    const minutes = parts[1];
    
    if (minutes === '00') {
        return `UTC${sign}${hours}`;
    } else {
        return `UTC${sign}${hours}:${minutes}`;
    }
}

function formatTime(timeString) {
    // Time is already in HH:mm format from Luxon
    return timeString;
}

function formatDate(dateString) {
    // Convert ISO date to more readable format
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

// ============================================================================
// Application Initialization
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('Meeting Time Finder initialized');
    console.log('Luxon available:', typeof luxon !== 'undefined');
    initDOM();
});
