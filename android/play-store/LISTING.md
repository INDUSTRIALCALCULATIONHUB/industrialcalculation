# Google Play listing

| Field | Value |
| --- | --- |
| App name | Industrial Calculations Hub |
| Default language | English (United States) |
| App category | Tools |
| Package name | `com.industrialcalculation.hub` |
| Version | 1.2 |
| Version code | 3 |
| Support email | contact@industrialcalculation.com |
| Website | https://industrialcalculation.com/ |
| Privacy policy | https://industrialcalculation.com/android-privacy.html |

## Short description

Calculate dry-air density and convert area and length units offline.

## Full description

Industrial Calculations Hub includes an Air Density Calculator, Area Converter and Length Converter for preliminary engineering calculations. All tools work offline and update as you type.

Enter altitude in metres and air temperature in degrees Celsius. The calculator updates as you type and shows dry-air density in kg/m³ to three decimal places.

- Altitude from 0 to 11,000 m
- Air temperature from −50 °C to 60 °C
- International Standard Atmosphere (ISA) pressure estimate
- Offline calculations with no account required

The calculation assumes dry air and standard atmospheric pressure at the entered altitude. Use measured conditions and applicable project data for final engineering decisions.

Area Converter shows equivalent values in square metres, square feet, square inches, square yards, square centimetres, square millimetres, square kilometres, square miles, acres and hectares.

Length Converter shows equivalent values in micrometres, millimetres, centimetres, metres, kilometres, inches, feet, yards, miles and nautical miles.

## Release notes

Adds Length Converter with 10 units and updates the app to the website's green and mint colors.

## Store assets

- App icon in `icon-512.png`
- Feature graphic in `feature-graphic.png`
- Tool directory screenshot in `phone-tools.png`
- Air Density Calculator screenshot in `phone-air-density.png`
- Area Converter screenshot in `phone-area-converter.png`
- Length Converter screenshot in `phone-length-converter.png`

## Upload checklist

- Deploy the Android privacy policy to the URL above and verify it opens publicly.
- In Play Console, create the app using the package name above and configure Play App Signing. Upload the signed version 1.2 bundle.
- Upload the icon, feature graphic and at least two screenshots of the Android app.
- Complete the content rating questionnaire, target audience and distribution settings. The app has no ads or restricted screens. Its calculation is local and the release contains no analytics or data transmission, so the app itself collects and shares no user data. Review each Data safety answer in Play Console against the final release.
- Use an internal or closed testing track to verify installation and behavior before submitting the production release.

The upload keystore and its Windows-user-encrypted password are stored under the ignored `android/.toolchain/release-signing/` directory. Preserve them and arrange a secure backup before relying on this workspace for future releases.

[Play Console listing requirements](https://support.google.com/googleplay/android-developer/answer/9859152) · [Play preview asset requirements](https://support.google.com/googleplay/android-developer/answer/9866151)
