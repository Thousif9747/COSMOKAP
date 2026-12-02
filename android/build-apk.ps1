param(
  [uri]$ServerUrl,
  [Parameter(Mandatory)][string]$SdkRoot,
  [Parameter(Mandatory)][string]$JavaHome
)

$ErrorActionPreference = 'Stop'
$project = Split-Path -Parent $PSScriptRoot
$tools = Join-Path $SdkRoot 'build-tools/35.0.0'
$api = Join-Path $SdkRoot 'platforms/android-35/android.jar'
$env:JAVA_HOME = $JavaHome
$env:Path = "$(Join-Path $JavaHome 'bin');$env:Path"
if ($ServerUrl -and (-not $ServerUrl.IsAbsoluteUri -or $ServerUrl.Scheme -notin 'http','https' -or $ServerUrl.UserInfo -or $ServerUrl.AbsolutePath -ne '/' -or $ServerUrl.Query -or $ServerUrl.Fragment)) {
  throw 'ServerUrl must be an HTTP or HTTPS origin.'
}
$serverHost = if ($ServerUrl) { $ServerUrl.DnsSafeHost }
$cleartext = $ServerUrl.Scheme -eq 'http'
if ($cleartext -and $serverHost -notmatch '^(localhost|127\.0\.0\.1|10(?:\.\d{1,3}){3}|192\.168(?:\.\d{1,3}){2}|172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2})$') {
  throw 'HTTP is supported only for local test endpoints. Use HTTPS for a hosted backend.'
}
$work = Join-Path $env:TEMP ('cosmokap-apk-' + [guid]::NewGuid().ToString('N'))
$out = Join-Path $project 'artifacts'
New-Item -ItemType Directory -Force -Path "$work/res/drawable-nodpi","$work/res/xml","$work/res/values","$work/classes","$work/dex",$out | Out-Null

function Invoke-BuildTool([string]$Tool, [string[]]$Arguments) {
  & $Tool @Arguments
  if ($LASTEXITCODE -ne 0) { throw "$Tool exited with code $LASTEXITCODE." }
}

Copy-Item -LiteralPath (Join-Path $project 'frontend/public/cosmokap-logo.png') -Destination "$work/res/drawable-nodpi/cosmokap_logo.png"
Copy-Item -LiteralPath (Join-Path $project 'frontend/public/cosmokap-mark.png') -Destination "$work/res/drawable-nodpi/cosmokap_mark.png"
$manifest = @"
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="com.cosmokap.skinthesis" android:versionCode="1" android:versionName="1.0.0">
  <uses-sdk android:minSdkVersion="23" android:targetSdkVersion="35" />
  <uses-permission android:name="android.permission.INTERNET" />
  <application android:label="COSMOKAP" android:icon="@drawable/cosmokap_mark" android:theme="@style/CosmokapTheme" android:networkSecurityConfig="@xml/network_security" android:allowBackup="false">
    <activity android:name=".MainActivity" android:exported="true">
      <intent-filter><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent-filter>
    </activity>
  </application>
</manifest>
"@
$manifest | Set-Content "$work/AndroidManifest.xml" -Encoding utf8NoBOM
$exception = if ($cleartext) { "<domain-config cleartextTrafficPermitted='true'><domain>$serverHost</domain></domain-config>" } else { '' }
"<network-security-config><base-config cleartextTrafficPermitted='false'/>$exception</network-security-config>" | Set-Content "$work/res/xml/network_security.xml" -Encoding utf8NoBOM
'<resources><style name="CosmokapTheme" parent="android:style/Theme.Material.Light.NoActionBar"><item name="android:windowBackground">#FFF6F1</item><item name="android:windowLightStatusBar">true</item><item name="android:statusBarColor">#FFF6F1</item><item name="android:windowOptOutEdgeToEdgeEnforcement">true</item></style></resources>' | Set-Content "$work/res/values/styles.xml" -Encoding utf8NoBOM
$origin = if ($ServerUrl) { $ServerUrl.GetLeftPart([UriPartial]::Authority) + '/' } else { '' }
"package com.cosmokap.skinthesis; final class ServerConfig { static final String URL = `"$origin`"; }" | Set-Content "$work/ServerConfig.java" -Encoding utf8NoBOM

Invoke-BuildTool "$tools/aapt2.exe" @('compile','--dir',"$work/res",'-o',"$work/res.zip")
Invoke-BuildTool "$tools/aapt2.exe" @('link','-o',"$work/base.apk",'-I',$api,'--manifest',"$work/AndroidManifest.xml","$work/res.zip")
Invoke-BuildTool "$JavaHome/bin/javac.exe" @('--release','8','-classpath',$api,'-d',"$work/classes",(Join-Path $PSScriptRoot 'MainActivity.java'),"$work/ServerConfig.java")
Invoke-BuildTool "$JavaHome/bin/jar.exe" @('cf',"$work/classes.jar",'-C',"$work/classes",'.')
Invoke-BuildTool "$tools/d8.bat" @('--lib',$api,'--min-api','23','--output',"$work/dex","$work/classes.jar")
Copy-Item "$work/base.apk" "$work/unsigned.apk"
Invoke-BuildTool "$JavaHome/bin/jar.exe" @('uf',"$work/unsigned.apk",'-C',"$work/dex",'classes.dex')
Invoke-BuildTool "$tools/zipalign.exe" @('-f','4',"$work/unsigned.apk","$work/aligned.apk")
$key = Join-Path $SdkRoot 'cosmokap-local-test.jks'
if (-not (Test-Path -LiteralPath $key)) {
  Invoke-BuildTool "$JavaHome/bin/keytool.exe" @('-genkeypair','-noprompt','-keystore',$key,'-storepass','android','-keypass','android','-alias','cosmokap','-dname','CN=Cosmokap Local Test','-keyalg','RSA','-keysize','2048','-validity','10000')
}
$apk = Join-Path $out 'Cosmokap-test.apk'
Invoke-BuildTool "$tools/apksigner.bat" @('sign','--ks',$key,'--ks-key-alias','cosmokap','--ks-pass','pass:android','--key-pass','pass:android','--v4-signing-enabled','false','--out',$apk,"$work/aligned.apk")
Invoke-BuildTool "$tools/apksigner.bat" @('verify','--verbose',$apk)
Get-Item -LiteralPath $apk | Select-Object FullName,Length

