# Meeting Time Finder

A client-side time zone conversion tool for scheduling meetings across different time zones.

## Features

- Convert a single date/time from one time zone to multiple target time zones
- Accurate DST (Daylight Saving Time) handling using Luxon library
- Modern, minimalist UI with gradient design
- No server required - runs entirely in the browser
- Supports 14 common time zones worldwide

## Usage

1. Open `index.html` in a web browser
2. The form will auto-populate with today's date and current time
3. Select your source time zone
4. Select one or more target time zones (hold Ctrl/Cmd to select multiple)
5. Click "Convert Times" to see the results

## Testing

To test the application:

1. **Basic conversion**: Select a date, time, source zone, and target zones, then submit
2. **DST handling**: Try dates around DST transitions (March and November for US zones)
3. **Validation**: Try submitting without filling all fields to see error messages
4. **Edge cases**: Try converting between zones with unusual offsets (e.g., India UTC+5:30)

## Technology Stack

- HTML5
- CSS3 (with modern gradients and flexbox)
- Vanilla JavaScript (ES6+)
- Luxon library (via CDN) for time zone conversions

## Browser Compatibility

Works in all modern browsers:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Files

- `index.html` - Main HTML structure
- `styles.css` - All styling
- `app.js` - Application logic with 5 modules:
  - TimeZoneData: Hardcoded time zone list
  - DOMController: UI interactions
  - Validator: Input validation
  - Converter: Luxon-based time zone conversion
  - ResultsRenderer: Display results table
