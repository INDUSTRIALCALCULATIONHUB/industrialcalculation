# Industrial Calculations Hub for Android

The Android app uses the Design Concept 1 dashboard and app theme from `app/src/main/assets`. The build bundles the Air Density Calculator and the six unit converter pages from the repository root, adding the app theme while keeping the website calculations, descriptions, and tool images. All seven tools update live and run offline. Links to other website pages open in the device's browser. Appearance, recent tools, and favorites are stored on the device.

Open this directory as a project in Android Studio with JDK 17, Gradle 8.13, and Android SDK Platform 36. Select an emulator or connected Android phone and run the `app` configuration.

With the same build tools installed, run `gradle :app:assembleDebug` from this directory. The installable debug APK is written to `app/build/outputs/apk/debug/app-debug.apk`.
