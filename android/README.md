# COSMOKAP Android test build

The APK runs the existing survey and doctor dashboard in an Android WebView. The native launch screen displays the COSMOKAP logo. Web visitors see the logo reveal in their browser.

Build the APK after the app is reachable at an HTTPS address. Supply the website and API origin, which is separate from the Supabase database connection.

```powershell
./android/build-apk.ps1 -ServerUrl 'https://your-cosmokap-host.example/' -SdkRoot 'C:/path/to/android-sdk' -JavaHome 'C:/path/to/jdk-17'
```

The build uses Android SDK Platform 35, Build Tools 35.0.0 and JDK 17. It verifies the signature and writes `artifacts/Cosmokap-test.apk`. This builds a sideloadable test APK for Android 6 or later with a test signing key. Use a dedicated release key for distribution.

For an emulator test on this computer, `http://10.0.2.2:4040/` reaches the loopback server. Start that server with `./backend/start-website.ps1` after building the frontend.

Omit ServerUrl to build a test APK that asks for the hosted HTTPS origin at first launch. The address is saved on the device.
