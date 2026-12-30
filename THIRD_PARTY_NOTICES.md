# Third-party notices (SH-2 Binary Release)

This binary release is licensed under the terms in [LICENSE](LICENSE). The third-party components below keep their own permissive licenses.

## QR Code generator library (C)

- **Where:** compiled into lobby-enabled builds only (`CPS3_ENABLE_LOBBY=ON`).
- **What:** turns a room invite link into the QR code shown on the Room screen.
- **Source:** Project Nayuki, <https://www.nayuki.io/page/qr-code-generator-library>.
- **License:** MIT License.

```text
Copyright (c) Project Nayuki. (MIT License)
https://www.nayuki.io/page/qr-code-generator-library

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:
- The above copyright notice and this permission notice shall be included in
  all copies or substantial portions of the Software.
- The Software is provided "as is", without warranty of any kind, express or
  implied, including but not limited to the warranties of merchantability,
  fitness for a particular purpose and noninfringement. In no event shall the
  authors or copyright holders be liable for any claim, damages or other
  liability, whether in an action of contract, tort or otherwise, arising from,
  out of or in connection with the Software or the use or other dealings in the
  Software.
```

## Mbed TLS 4.1.2 and TF-PSA-Crypto

- **Where:** compiled into lobby-enabled builds only (`CPS3_ENABLE_LOBBY=ON`).
- **What:** TLS 1.3 client used to reach the matchmaking server.
- **Source:** <https://github.com/Mbed-TLS/mbedtls/releases/tag/mbedtls-4.1.2>.
- **License:** Apache License, Version 2.0 (<https://www.apache.org/licenses/LICENSE-2.0>).

## Spleen 8x16 font

- **What:** Bitmap ASCII font for the 1x CRT and small-window in-game UI menu and overlays.
- **Source:** Frederic Cambus, <https://github.com/fcambus/spleen>.
- **License:** BSD 2-Clause, below.
- **Changes:** Converted to C header array.

```text
Copyright (c) 2018-2026, Frederic Cambus
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

  * Redistributions of source code must retain the above copyright
    notice, this list of conditions and the following disclaimer.

  * Redistributions in binary form must reproduce the above copyright
    notice, this list of conditions and the following disclaimer in the
    documentation and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS
BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
POSSIBILITY OF SUCH DAMAGE.
```

## Saira UI font (HiDPI SDF headers & help text)

- **What:** Signed-distance-field ASCII glyph tables (`Saira` Bold Italic and SemiBold) for the HiDPI in-game menu and overlays.
- **Source:** Omnibus-Type, <https://github.com/Omnibus-Type/Saira>.
- **License:** SIL Open Font License 1.1 (OFL-1.1).
- **Changes:** Rasterized to 8-bit signed distance field C arrays for ASCII `0x20..0x7E`.

## Simple DirectMedia Layer (SDL3)

- **Where:** `SDL3.dll` bundled alongside `cps3_sdl.exe` on Windows x86_64; loaded dynamically from the host system on Linux and macOS.
- **What:** Cross-platform window, OpenGL context, audio stream, keyboard, and gamepad backend.
- **Source:** <https://www.libsdl.org/>.
- **License:** zlib License.
- **Changes:** None.

## Optional user-supplied shader runtime (`librashader`)

- **Where:** Not bundled in standard desktop release archives; loaded dynamically at runtime via `dlopen` / `LoadLibrary` only when you place `librashader.dll` / `liblibrashader.so` / `liblibrashader.dylib` beside the binary or pass `--librashader-lib`.
- **Source:** <https://github.com/SnowflakePowered/librashader>.
- **License:** Mozilla Public License 2.0 (MPL-2.0).
