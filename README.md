# PorchNode Releases

**Your BBS. Your Community. Your Way.**

Public distribution repository. Development remains private.

## Getting started

Start with the [Getting Started Guide](docs/GETTING-STARTED.md) for Node.js, npm, optional Git, platform compatibility, ZIP downloads and troubleshooting. The planned installer requires Node.js and npm; Git is recommended but optional.

## Status

Development preview installer scripts are available for review. No approved application archive or official release has been published. Do not run these scripts against a production installation.

## Installation preview

Clone this repository (or download its ZIP).

Linux/macOS:

    git clone https://github.com/javadude334/PorchNode-Releases.git
    cd PorchNode-Releases
    bash install.sh

Windows:

    git clone https://github.com/javadude334/PorchNode-Releases.git
    cd PorchNode-Releases
    install.cmd

The bootstrap currently requires a locally supplied, maintainer-approved application archive and SHA-256 checksum. It downloads a private Node 24 runtime, checks its checksum, and creates a fresh isolated installation with loopback Web port 8081 and Telnet port 2324. It refuses existing installation directories. Use only trusted reviewed archives. Start manually using the generated start script.

Linux x64/ARM64, macOS Intel/ARM64 and Windows x64 are intended targets, not yet certified. Windows x86 remote Door Agent, component selection, embedded Door Coordinator setup, registration, automatic startup, upgrade and repair remain pending. The preview archive uses TypeScript runtime execution and requires no global npm on the destination.

See [Release policy](docs/RELEASE-POLICY.md).
