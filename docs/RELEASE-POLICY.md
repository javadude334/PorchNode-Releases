# Release policy

1. Build and test from an approved, immutable source revision in the private development repository.
2. Complete required security, protocol interoperability, installation, rollback and acceptance checks for each supported target.
3. Require explicit maintainer approval before publishing any artifact.
4. Publish only public-safe release notes, checksums, verified binaries/installers and support documentation.
5. Never publish credentials, environment files, internal infrastructure configuration, private source, test databases, or unapproved builds.
6. No automated publishing is enabled at initialization. Public releases will use GitHub Releases after approval.

The public repository does not grant permission to distribute unreviewed dependencies or third-party proprietary components.
