#!/bin/bash
set -euo pipefail
root=build/metal
mkdir -p "$root"
if ! test -f "$root/Package.swift"; then
  curl -fsSL https://codeload.github.com/lostintangent/thrush/tar.gz/refs/tags/v0.16.2 | tar xzf - --strip-components=1 -C "$root"
fi
swift build --package-path "$root" --target Thrush
lib=$root/.build/out/Products/Debug
swiftc -package-name thrush -parse-as-library -I "$lib" "$lib"/Thrush*.o tests/metal.swift -o build/testMetal
build/testMetal
