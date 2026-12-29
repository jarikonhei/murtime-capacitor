#!/usr/bin/env bash
# Check sideload compatibility with the 1.3.x Android distribution.
set -euo pipefail
tools="${ANDROID_HOME:?Set ANDROID_HOME}/build-tools/${BUILD_TOOLS:-35.0.0}"
apk=${1:?Usage: check-update.sh new.apk [old.apk]}
base=8
check(){
 local cert package code
 cert=$("$tools/apksigner" verify --print-certs "$1" | awk '/certificate SHA-256 digest:/ {print $NF}')
 [[ $cert == cfd5a79d5b696d165c3104f1e16ee10e3e659f8c47bc01bc16e6b105e81ec674 ]] || { echo 'Wrong signing certificate' >&2; return 1; }
 package=$("$tools/aapt" dump badging "$1" | sed -n '1p')
 [[ $package == "package: name='io.github.jarikonhei.murtime' "* ]] || return 1
 code=$(sed -n "s/.*versionCode='\([0-9]*\)'.*/\1/p" <<<"$package")
 [[ -n $code ]] || return 1
 echo "$code"
}
if [[ $# -ge 2 ]]; then base=$(check "$2"); fi
next=$(check "$apk")
(( next>base )) || { echo "versionCode must exceed $base" >&2; exit 1; }
echo "APK signature and package match; versionCode $base -> $next"
