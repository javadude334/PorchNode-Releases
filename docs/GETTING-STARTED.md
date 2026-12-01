# Getting Started with PorchNode

PorchNode is a modular BBS platform. These instructions prepare your computer for installation. The current distribution is a development preview; the final installer and public application release are not yet available.

## 1. Choose your platform

| Platform | Required Node.js for planned installer | Intended components |
| --- | --- | --- |
| Windows x64 | 24 LTS | Full BBS |
| Windows x86 (32-bit) | 22 LTS x86 | Remote Door Agent only |
| Linux x64 / ARM64 (including 64-bit Raspberry Pi OS) | 24 LTS | Full BBS |
| macOS Intel / Apple Silicon | 24 LTS | Full BBS |

These are target configurations, not certified platform support. Node.js includes npm. Git is recommended but optional. No version manager, external database or TypeScript compiler is required for the planned installer.

## 2. Install Node.js

Visit [Node.js downloads](https://nodejs.org/en/download). Select the appropriate LTS major version and operating system/architecture, rather than blindly copying the latest-version commands.

### Windows

Check whether your Windows installation is 64-bit in Settings > System > About, or run this in PowerShell:

    [Environment]::Is64BitOperatingSystem

Download the appropriate official Windows installer. For 32-bit Windows use the x86 package from the [Node 22 release archive](https://nodejs.org/dist/latest-v22.x/). For 64-bit Windows use the [Node 24 release archive](https://nodejs.org/dist/latest-v24.x/). Choose the MSI for your architecture if available; the official ZIP is an alternative. Verify downloads against the official SHASUMS256.txt. Open a new terminal after installation.

    node --version
    npm.cmd --version
    node -p "process.platform + ' ' + process.arch"

If PowerShell blocks npm.ps1, use npm.cmd. Do not weaken execution policy just to run npm. If fnm or winget reports no applicable installer, use the official compatible Node download instead. An existing compatible private Node runtime may be used by adding its directory to PATH for the current session.

### Linux and Raspberry Pi

Use the official Node.js download instructions for your distribution and architecture. Ensure the installed major version is 24; distribution packages may provide older versions. Use a 64-bit OS on Raspberry Pi for the initial full BBS target.

    node --version
    npm --version
    node -p "process.platform + ' ' + process.arch"

### macOS

Use the official Node 24 macOS installer appropriate to Intel or Apple Silicon. Open a new terminal and run the same verification commands as Linux.

## 3. Install Git (recommended)

Windows: download a compatible installer from [Git for Windows](https://git-scm.com/download/win), or where supported run:

    winget install --id Git.Git -e

On 32-bit Windows, a compatible older Git release may be necessary. Review its support and security status. ZIP installation remains an alternative.

Ubuntu, Debian and Raspberry Pi OS:

    sudo apt update
    sudo apt install git

macOS: use the [Git download instructions](https://git-scm.com/download/mac).

Open a new terminal and verify:

    git --version

## 4. Obtain PorchNode

With Git:

    git clone https://github.com/javadude334/PorchNode-Releases.git
    cd PorchNode-Releases

Without Git: open the [release repository](https://github.com/javadude334/PorchNode-Releases), select Code > Download ZIP, extract it and open a terminal in the extracted PorchNode-Releases-main directory.

## 5. Installation

The planned installer entry points are:

Windows PowerShell:

    .\install.cmd

Linux/macOS:

    bash install.sh

**Do not run the current preview installer expecting a complete installation.** It still downloads its own Node 24 runtime and requires an approved local application archive and checksum. It does not support the Windows x86 agent yet. The planned installer will use your existing Node installation, download approved releases, and offer standard, custom and remote component selection. Remote installation will require the primary host URL and secure registration credentials.

No public application release has been approved yet. See the [release page](https://github.com/javadude334/PorchNode-Releases/releases) for availability and the [release policy](RELEASE-POLICY.md) for publication requirements.
