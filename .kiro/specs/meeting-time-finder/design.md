# Design Document

## Overview

The Meeting Time Finder is a single-page web application that performs client-side time zone conversions using the Luxon library. The application consists of three main sections: an input form for specifying the source date/time and time zone, a multi-select interface for choosing target time zones, and a results table displaying converted times with UTC offsets. All logic executes in the browser with no backend dependencies.

The application prioritizes simplicity and accuracy, using Luxon's robust time zone handling to ensure correct DST calculations. The UI follows a minimalist design philosophy with clear visual hierarchy and immediate feedback.

## Architecture

### High-Level Structure

```
┌─────────────────────────────────────┐
│         HTML Document               │
│  ┌───────────────────────────────┐  │
│  │     Input Form Section        │  │
│  │  - Date Input                 │  │
│  │  - Time Input                 │  │
│  │  - Source TZ Dropdown         │  │
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │  Target TZ Selection Section  │  │
│  │  - Multi-select Dropdown      │  │
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │     Submit Button             │  │
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │     Results Table             │  │
│  │  - Time Zone Name             │  │
│  │  - Converted Date             │  │
│  │  - Converted Time             │  │
│  │  - UTC Offset                 │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘

JavaScript Modules (Conceptual):
┌──────────────────┐
│  TimeZoneData    │ → Hardcoded array of IANA zones
└──────────────────┘
┌──────────────────┐
│  DOMController   │ → Populates dropdowns, handles events
└──────────────────┘
┌──────────────────┐
│  Converter       │ → Uses Luxon for conversions
└──────────────────┘
┌──────────────────┐
│  Validator       │ → Validates form inputs
└──────────────────┘
┌──────────────────┐
│  ResultsRenderer │ → Builds and displays results table
└──────────────────┘
```

### Technology Stack

- **HTML5**: Semantic markup for form and table structure
- **CSS3**: Modern styling with flexbox/grid for layout
- **Vanilla JavaScript (ES6+)**: All application logic
- **Luxon (via CDN)**: Time zone conversion and DST handling
- **No build tools**: Direct browser execution

### External Dependencies

- Luxon library loaded from CDN (e.g., `https://cdn.jsdelivr.net/npm/luxon@3/build/global/luxon.min.js`)
- Accessed via global `luxon` object, specifically `luxon.DateTime`

## Components and Interfaces

### 1. TimeZoneData Module

**Purpose**: Provide hardcoded list of common IANA time zones

**Data Structure**:
```javascript
const TIME_ZONES = [
  { id: 'America/New_York', label: 'Eastern Time (US)' },
  { id: 'America/Chicago', label: 'Central Time (US)' },
  { id: 'America/Denver', label: 'Mountain Time (US)' },
  { id: 'America/Los_Angeles', label: 'Pacific Time (US)' },
  { id: 'Europe/London', label: 'London' },
  { id: 'Europe/Paris', label: 'Paris' },
  { id: 'Asia/Tokyo', label: 'Tokyo' },
  { id: 'Asia/Shanghai', label: 'Shanghai' },
  { id: 'Asia/Dubai', label: 'Dubai' },
  { id: 'Australia/Sydney', label: 'Sydney' },
  { id: 'Pacific/Auckland', label: 'Auckland' },
  { id: 'UTC', label: 'UTC' }
];
```

**Interface**:
- `getTimeZones()`: Returns array of time zone objects
- `getTimeZoneById(id)`: Returns time zone object by IANA ID

### 2. DOMController Module

**Purpose**: Handle DOM manipulation and user interactions

**Responsibilities**:
- Populate source and target time zone dropdowns on page load
- Attach event listeners to form elements
- Capture user input values
- Trigger validation and conversion
- Clear/reset form state

**Key Functions**:
- `init()`: Initialize dropdowns and event listeners
- `populateDropdown(selectElement, timeZones)`: Fill dropdown with options
- `getFormData()`: Extract and return form values as object
- `handleSubmit(event)`: Process form submission
- `displayError(message)`: Show validation errors
- `clearErrors()`: Remove error messages

### 3. Validator Module

**Purpose**: Validate user inputs before conversion

**Validation Rules**:
- Date field must not be empty and must be valid date
- Time field must not be empty and must be valid time
- Source time zone must be selected
- At least one target time zone must be selected

**Key Functions**:
- `validateForm(formData)`: Returns `{ valid: boolean, errors: string[] }`
- `isValidDate(dateString)`: Check date validity
- `isValidTime(timeString)`: Check time validity

### 4. Converter Module

**Purpose**: Perform time zone conversions using Luxon

**Key Functions**:
- `convertTime(sourceDateTime, sourceZone, targetZones)`: Main conversion function
  - Input: ISO date string, time string, source IANA zone, array of target IANA zones
  - Output: Array of conversion result objects
  - Process:
    1. Parse date and time in source time zone using `luxon.DateTime.fromISO()`
    2. For each target zone, convert using `.setZone()`
    3. Extract converted date, time, and offset
    4. Return results array

**Conversion Result Object**:
```javascript
{
  timeZone: 'America/New_York',
  timeZoneLabel: 'Eastern Time (US)',
  date: '2024-03-15',
  time: '14:30',
  offset: 'UTC-4:00',
  dateTime: luxonDateTimeObject
}
```

**Luxon Usage Pattern**:
```javascript
// Create DateTime in source zone
const dt = luxon.DateTime.fromISO(`${date}T${time}`, { zone: sourceZone });

// Convert to target zone
const converted = dt.setZone(targetZone);

// Extract components
const convertedDate = converted.toISODate();
const convertedTime = converted.toFormat('HH:mm');
const offset = converted.toFormat('ZZ'); // e.g., "-04:00"
```

### 5. ResultsRenderer Module

**Purpose**: Build and display results table in DOM

**Key Functions**:
- `renderResults(conversions)`: Create and insert table HTML
- `clearResults()`: Remove existing results
- `formatOffset(offsetString)`: Convert offset to "UTC±HH:MM" format
- `formatTime(timeString, use24Hour)`: Format time based on preference

**Table Structure**:
```html
<table id="results-table">
  <thead>
    <tr>
      <th>Time Zone</th>
      <th>Date</th>
      <th>Time</th>
      <th>UTC Offset</th>
    </tr>
  </thead>
  <tbody>
    <!-- Rows generated dynamically -->
  </tbody>
</table>
```

## Data Models

### FormData
```javascript
{
  date: string,        // ISO date format "YYYY-MM-DD"
  time: string,        // "HH:MM" format
  sourceZone: string,  // IANA time zone ID
  targetZones: string[] // Array of IANA time zone IDs
}
```

### ConversionResult
```javascript
{
  timeZone: string,      // IANA ID
  timeZoneLabel: string, // Human-readable label
  date: string,          // ISO date "YYYY-MM-DD"
  time: string,          // "HH:MM" format
  offset: string,        // "UTC±HH:MM" format
  dateTime: DateTime     // Luxon DateTime object (for testing)
}
```

### ValidationResult
```javascript
{
  valid: boolean,
  errors: string[]  // Array of error messages
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property Reflection

Before defining the final properties, let's identify and eliminate redundancy:

**Redundancy Analysis**:
- Properties 3.3 and 3.4 both test conversion accuracy relative to time zone rules. Property 3.4 is more comprehensive and subsumes 3.3.
- Properties 2.2 and 2.3 both test selection state management. These can be combined into a single property about selection state consistency.
- Properties 4.2, 4.3, and 4.4 all test formatting of output components. These can be combined into a single property about complete result formatting.
- Property 8.3 (temporal consistency) is the most fundamental correctness property and subsumes the need for separate DST validation since temporal consistency inherently requires correct DST handling.

**Final Property Set** (after removing redundancy):
1. Round-trip conversion consistency (8.1)
2. Temporal consistency across all conversions (8.3 - subsumes 3.3, 3.4)
3. Input validation correctness (1.5, 6.2, 6.3 combined)
4. Selection state management (2.2, 2.3 combined)
5. Complete result formatting (4.2, 4.3, 4.4 combined)
6. Form state preservation (6.4)

### Correctness Properties

**Property 1: Round-trip conversion consistency**

*For any* valid date, time, and pair of time zones (A and B), converting from zone A to zone B and then back to zone A should produce the original date and time.

**Validates: Requirements 8.1**

**Property 2: Temporal consistency across conversions**

*For any* valid source date/time in a source time zone, when converted to multiple target time zones, all resulting DateTime objects should represent the exact same moment in time (i.e., all should have identical Unix timestamps or UTC representations).

**Validates: Requirements 3.4, 8.3**

**Property 3: Input validation correctness**

*For any* form input, the validation function should return valid=true if and only if all required fields are present and contain valid data (non-empty date, non-empty time, selected source zone, at least one target zone), and should return appropriate error messages for each invalid field.

**Validates: Requirements 1.5, 6.2, 6.3**

**Property 4: Selection state consistency**

*For any* sequence of time zone selections and deselections, the final stored target zones should exactly match the set of zones that are currently selected in the UI, with no duplicates or missing entries.

**Validates: Requirements 2.2, 2.3**

**Property 5: Complete result formatting**

*For any* conversion result, the formatted output should contain all required components: a time zone label, a date string with year/month/day, a time string in valid format, and a UTC offset in "UTC±HH:MM" format.

**Validates: Requirements 4.2, 4.3, 4.4**

**Property 6: Form state preservation**

*For any* valid form input, after performing a conversion and displaying results, the form fields should retain their original values unchanged.

**Validates: Requirements 6.4**

## Error Handling

### Input Validation Errors

**Error Types**:
- Empty date field: "Please select a date"
- Empty time field: "Please enter a time"
- No source time zone selected: "Please select a source time zone"
- No target time zones selected: "Please select at least one target time zone"
- Invalid date format: "Please enter a valid date"
- Invalid time format: "Please enter a valid time"

**Error Display**:
- Errors displayed in a dedicated error message container above the form
- Each error shown as a separate line or list item
- Errors cleared when user corrects input or resubmits form
- Form submission prevented until all errors resolved

### Conversion Errors

**Error Types**:
- Luxon library not loaded: "Time zone library failed to load. Please refresh the page."
- Invalid time zone ID: "Invalid time zone selected. Please try again."
- Luxon parsing failure: "Unable to parse date/time. Please check your input."

**Error Handling Strategy**:
- Wrap Luxon operations in try-catch blocks
- Display user-friendly error messages
- Log technical details to console for debugging
- Gracefully degrade: show partial results if some conversions succeed

### Edge Cases

**DST Transitions**:
- Spring forward (non-existent times): Luxon automatically adjusts to next valid time
- Fall back (ambiguous times): Luxon uses standard time zone rules to disambiguate
- No special handling needed - rely on Luxon's built-in DST logic

**Invalid Combinations**:
- Same source and target zone: Allow (useful for verification)
- Duplicate target zones: Prevent in UI (multi-select handles this)
- Future dates: Allow (no restriction on date range)

## Testing Strategy

### Unit Testing

**Framework**: Use a lightweight testing framework like Jest or Mocha, or simple assertion-based tests

**Test Coverage**:

1. **TimeZoneData Module**:
   - Verify `getTimeZones()` returns expected array structure
   - Verify `getTimeZoneById()` returns correct zone object
   - Verify all zone IDs are valid IANA identifiers

2. **Validator Module**:
   - Test validation with all required fields present and valid
   - Test validation with each required field missing individually
   - Test validation with invalid date formats
   - Test validation with invalid time formats
   - Test validation with empty target zones array

3. **Converter Module**:
   - Test conversion with known date/time and zones (e.g., "2024-01-15T12:00" from "America/New_York" to "Europe/London")
   - Test conversion during DST transition dates (e.g., March 10, 2024 for US zones)
   - Test conversion with UTC as source and target
   - Test offset formatting for positive and negative offsets

4. **ResultsRenderer Module**:
   - Test table generation with single conversion result
   - Test table generation with multiple conversion results
   - Test offset formatting (e.g., "-05:00" → "UTC-5:00")
   - Test time formatting for 24-hour format
   - Test empty results message display

### Property-Based Testing

**Framework**: Use fast-check (JavaScript property-based testing library)

**Configuration**: Each property test should run a minimum of 100 iterations to ensure adequate coverage of the random input space.

**Test Tagging**: Each property-based test must include a comment with the format:
`// **Feature: meeting-time-finder, Property {number}: {property description}**`

**Property Test Implementations**:

1. **Property 1: Round-trip conversion consistency**
   - **Generator**: Random valid date (2020-2030), random time (00:00-23:59), random pair of time zones from TIME_ZONES array
   - **Test**: Convert from zone A to zone B, then convert result back to zone A, verify original date/time matches
   - **Tag**: `// **Feature: meeting-time-finder, Property 1: Round-trip conversion consistency**`

2. **Property 2: Temporal consistency across conversions**
   - **Generator**: Random valid date, random time, random source zone, random subset of target zones (2-5 zones)
   - **Test**: Perform conversions to all target zones, extract Unix timestamp from each result, verify all timestamps are identical
   - **Tag**: `// **Feature: meeting-time-finder, Property 2: Temporal consistency across conversions**`

3. **Property 3: Input validation correctness**
   - **Generator**: Random form data with various combinations of valid/invalid/missing fields
   - **Test**: Run validation, verify result.valid matches expected validity, verify error messages correspond to actual errors
   - **Tag**: `// **Feature: meeting-time-finder, Property 3: Input validation correctness**`

4. **Property 4: Selection state consistency**
   - **Generator**: Random sequence of zone selections and deselections
   - **Test**: Apply selections to UI state, verify final stored zones match expected set
   - **Tag**: `// **Feature: meeting-time-finder, Property 4: Selection state consistency**`

5. **Property 5: Complete result formatting**
   - **Generator**: Random conversion results with various time zones and dates
   - **Test**: Format each result, verify output contains time zone label, date with year/month/day, time in HH:MM format, and offset in UTC±HH:MM format
   - **Tag**: `// **Feature: meeting-time-finder, Property 5: Complete result formatting**`

6. **Property 6: Form state preservation**
   - **Generator**: Random valid form inputs
   - **Test**: Store original values, perform conversion, verify form fields still contain original values
   - **Tag**: `// **Feature: meeting-time-finder, Property 6: Form state preservation**`

**Edge Case Coverage**:
- Generators should include DST transition dates (March and November for US zones)
- Generators should include edge times (00:00, 23:59)
- Generators should include zones with unusual offsets (e.g., Asia/Kolkata UTC+5:30)
- Generators should include both positive and negative UTC offsets

### Integration Testing

**Manual Testing Checklist**:
- Load page in browser and verify all UI elements render correctly
- Test form submission with valid inputs
- Test form submission with various invalid inputs
- Test conversion with multiple target zones
- Test conversion on known DST transition dates
- Verify results table displays correctly
- Test in different browsers (Chrome, Firefox, Safari)

**Automated Integration Tests** (optional):
- Use Playwright or Puppeteer for browser automation
- Test complete user flow: fill form → submit → verify results table
- Test error display flow: submit invalid form → verify error messages

## Implementation Notes

### Luxon Best Practices

1. **Always specify time zone**: Use `{ zone: 'America/New_York' }` option when creating DateTime objects
2. **Use ISO format for parsing**: `DateTime.fromISO()` is most reliable for date/time strings
3. **Avoid local time zone**: Don't rely on system time zone; always be explicit
4. **Check validity**: Use `.isValid` property to verify DateTime object creation succeeded

### Performance Considerations

- Conversions are fast (< 1ms per zone with Luxon)
- No optimization needed for typical use (< 20 target zones)
- DOM manipulation is the bottleneck: batch table row creation
- Consider document fragment for building table if performance issues arise

### Browser Compatibility

- Target modern browsers (Chrome 90+, Firefox 88+, Safari 14+)
- Use ES6+ features (const, let, arrow functions, template literals)
- Luxon requires Intl API support (available in all modern browsers)
- No polyfills needed for target browsers

### Accessibility Considerations

- Use semantic HTML (form, label, table elements)
- Associate labels with inputs using `for` attribute
- Provide `aria-label` for multi-select if needed
- Ensure keyboard navigation works for all interactive elements
- Use sufficient color contrast (WCAG AA minimum)

## File Structure

```
meeting-time-finder/
├── index.html          # Main HTML document
├── styles.css          # All CSS styling
└── app.js              # All JavaScript logic
```

**Single-file approach**: Keep implementation simple with three files total. All JavaScript modules are conceptual sections within app.js, not separate files.
