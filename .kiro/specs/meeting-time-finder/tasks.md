# Implementation Plan

- [x] 1. Set up project structure and HTML foundation


  - Create index.html with semantic form structure (date input, time input, source zone dropdown, target zones multi-select, submit button)
  - Create styles.css with modern minimalist styling and responsive layout
  - Create app.js with basic structure and Luxon CDN link in HTML
  - _Requirements: 1.1, 2.1, 5.1, 5.2, 5.3, 7.1, 7.2_



- [ ] 2. Implement TimeZoneData module
  - Define hardcoded TIME_ZONES array with common IANA zones and labels
  - Implement getTimeZones() function to return the array
  - Implement getTimeZoneById(id) function to find zone by IANA ID
  - _Requirements: 1.4, 2.1, 7.4_

- [ ]* 2.1 Write unit tests for TimeZoneData module
  - Test getTimeZones() returns expected array structure
  - Test getTimeZoneById() returns correct zone object
  - Test all zone IDs are valid IANA identifiers


  - _Requirements: 1.4, 2.1_

- [ ] 3. Implement DOMController module
  - Implement init() function to set up page on load
  - Implement populateDropdown() to fill source and target zone dropdowns with TIME_ZONES data
  - Implement getFormData() to extract user inputs (date, time, sourceZone, targetZones array)
  - Implement handleSubmit() event handler to process form submission
  - Implement displayError() and clearErrors() for validation feedback
  - _Requirements: 1.1, 1.4, 2.1, 2.2, 6.2, 6.3_

- [ ]* 3.1 Write unit tests for DOMController module
  - Test populateDropdown() creates correct option elements
  - Test getFormData() extracts form values correctly


  - Test displayError() shows error messages in DOM
  - Test clearErrors() removes error messages
  - _Requirements: 1.1, 2.2_

- [ ] 4. Implement Validator module
  - Implement validateForm(formData) function that checks all required fields
  - Implement isValidDate(dateString) helper function
  - Implement isValidTime(timeString) helper function
  - Return ValidationResult object with valid boolean and errors array
  - _Requirements: 1.2, 1.3, 1.5, 6.2, 6.3_

- [ ]* 4.1 Write unit tests for Validator module
  - Test validation with all valid inputs returns valid=true
  - Test validation with missing date returns appropriate error
  - Test validation with missing time returns appropriate error
  - Test validation with no source zone returns appropriate error
  - Test validation with empty target zones returns appropriate error
  - Test validation with invalid date format returns appropriate error
  - _Requirements: 1.5, 6.2, 6.3_

- [x]* 4.2 Write property test for input validation correctness


  - **Property 3: Input validation correctness**
  - **Validates: Requirements 1.5, 6.2, 6.3**
  - Generate random form data with various valid/invalid/missing field combinations
  - Verify validation result matches expected validity and error messages
  - _Requirements: 1.5, 6.2, 6.3_

- [ ] 5. Implement Converter module with Luxon integration
  - Implement convertTime(date, time, sourceZone, targetZones) function
  - Use luxon.DateTime.fromISO() to parse source date/time in source zone
  - For each target zone, use .setZone() to convert
  - Extract converted date (.toISODate()), time (.toFormat('HH:mm')), and offset (.toFormat('ZZ'))
  - Return array of ConversionResult objects with all required fields
  - Wrap Luxon operations in try-catch for error handling
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 8.1, 8.2, 8.3_

- [ ]* 5.1 Write unit tests for Converter module
  - Test conversion with known date/time from America/New_York to Europe/London
  - Test conversion with UTC as source and target
  - Test conversion during DST transition date (March 10, 2024)
  - Test offset formatting for positive and negative offsets
  - Test error handling when Luxon operations fail
  - _Requirements: 3.2, 3.3, 3.4_

- [ ]* 5.2 Write property test for round-trip conversion consistency
  - **Property 1: Round-trip conversion consistency**
  - **Validates: Requirements 8.1**
  - Generate random date, time, and pair of time zones
  - Convert from zone A to zone B, then back to zone A
  - Verify original date/time matches final result
  - _Requirements: 8.1_

- [x]* 5.3 Write property test for temporal consistency across conversions


  - **Property 2: Temporal consistency across conversions**
  - **Validates: Requirements 3.4, 8.3**
  - Generate random date, time, source zone, and 2-5 target zones
  - Perform conversions to all target zones
  - Extract Unix timestamp from each result
  - Verify all timestamps are identical
  - _Requirements: 3.4, 8.3_

- [ ] 6. Implement ResultsRenderer module
  - Implement renderResults(conversions) to build and insert results table HTML
  - Implement clearResults() to remove existing results from DOM
  - Implement formatOffset(offsetString) to convert to "UTC±HH:MM" format
  - Implement formatTime(timeString) for consistent time display
  - Handle empty results case with appropriate message
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [ ]* 6.1 Write unit tests for ResultsRenderer module
  - Test renderResults() creates table with correct structure
  - Test renderResults() with single conversion result
  - Test renderResults() with multiple conversion results
  - Test formatOffset() converts "-05:00" to "UTC-5:00"
  - Test formatTime() formats time correctly
  - Test empty results displays appropriate message


  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [ ]* 6.2 Write property test for complete result formatting
  - **Property 5: Complete result formatting**
  - **Validates: Requirements 4.2, 4.3, 4.4**
  - Generate random conversion results
  - Format each result
  - Verify output contains time zone label, date with year/month/day, time in HH:MM format, and offset in UTC±HH:MM format
  - _Requirements: 4.2, 4.3, 4.4_

- [ ] 7. Wire up complete user flow
  - Connect form submission to validation → conversion → rendering pipeline
  - Ensure error messages display for invalid inputs
  - Ensure results table displays for valid inputs
  - Ensure form values are preserved after conversion
  - Add event listener for DOMContentLoaded to initialize app
  - _Requirements: 1.5, 6.1, 6.2, 6.3, 6.4_

- [ ]* 7.1 Write property test for selection state consistency
  - **Property 4: Selection state consistency**
  - **Validates: Requirements 2.2, 2.3**
  - Generate random sequence of zone selections and deselections


  - Apply selections to UI state


  - Verify final stored zones match expected set
  - _Requirements: 2.2, 2.3_

- [ ]* 7.2 Write property test for form state preservation
  - **Property 6: Form state preservation**



  - **Validates: Requirements 6.4**
  - Generate random valid form inputs
  - Store original values, perform conversion
  - Verify form fields still contain original values
  - _Requirements: 6.4_

- [ ] 8. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Add final polish and error handling
  - Add loading states or feedback during conversion (if needed)
  - Ensure all error cases display user-friendly messages
  - Test edge cases: DST transitions, same source/target zone, unusual offsets
  - Verify accessibility: keyboard navigation, labels, ARIA attributes
  - _Requirements: 5.4, 5.5, 6.1_

- [ ] 10. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
