# Google Play listing

| Field | Value |
| --- | --- |
| App name | Industrial Calculation Hub |
| Default language | English (United States) |
| App category | Tools |
| Package name | `com.industrialcalculation.hub` |
| Version | 1.0 |
| Version code | 1 |
| Support email | contact@industrialcalculation.com |
| Website | https://industrialcalculation.com/ |
| Privacy policy | https://industrialcalculation.com/android-privacy.html |

## Short description

Calculate dry-air density from altitude and temperature, even offline.

## Full description

Industrial Calculation Hub includes an Air Density Calculator for preliminary HVAC, ventilation and engineering calculations.

Enter altitude in metres and air temperature in degrees Celsius. The calculator updates as you type and shows dry-air density in kg/m³ to three decimal places.

- Altitude from 0 to 11,000 m
- Air temperature from −50 °C to 60 °C
- International Standard Atmosphere (ISA) pressure estimate
- Offline calculations with no account required

The calculation assumes dry air and standard atmospheric pressure at the entered altitude. Use measured conditions and applicable project data for final engineering decisions.

## Release notes

First release with the offline Air Density Calculator. Enter altitude and temperature to calculate dry-air density as you type.

## Store assets

- App icon in `icon-512.png`
- Feature graphic in `feature-graphic.png`

## Upload checklist

- Deploy the Android privacy policy to the URL above and verify it opens publicly.
- In Play Console, create the app using the package name above and configure Play App Signing. Upload the signed version 1.0 bundle.
- Upload the icon, feature graphic and at least two screenshots of the Android app.
- Complete the content rating questionnaire, target audience and distribution settings. The app has no ads or restricted screens. Its calculation is local and the release contains no analytics or data transmission, so the app itself collects and shares no user data. Review each Data safety answer in Play Console against the final release.
- Use an internal or closed testing track to verify installation and behavior before submitting the production release.

The upload keystore and its Windows-user-encrypted password are stored under the ignored `android/.toolchain/release-signing/` directory. Preserve them and arrange a secure backup before relying on this workspace for future releases.

[Play Console listing requirements](https://support.google.com/googleplay/android-developer/answer/9859152) · [Play preview asset requirements](https://support.google.com/googleplay/android-developer/answer/9866151)
