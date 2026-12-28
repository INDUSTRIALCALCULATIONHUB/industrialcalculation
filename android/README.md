# Industrial Calculations Hub for Android

The Android app uses the Design Concept 1 dashboard and green-and-mint theme from `app/src/main/assets`. The build bundles 11 Engineering Calculators, six Unit Converters, three Plate Development tools, and 23 Air Pollution Control calculators from the repository root. All 43 tools update live and run offline. Plate drawings can be saved as a DXF or printed through Android. Links to other website pages open in the device's browser. Appearance, recent tools, and favorites are stored on the device.

Open this directory as a project in Android Studio with JDK 17, Gradle 8.13, and Android SDK Platform 36. Select an emulator or connected Android phone and run the `app` configuration.

With the same build tools installed, run `gradle :app:assembleDebug` from this directory. The installable debug APK is written to `app/build/outputs/apk/debug/app-debug.apk`.
