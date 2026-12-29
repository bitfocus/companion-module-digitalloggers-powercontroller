# Changelog

All notable changes to this module are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this module uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0]

Requires Companion 5.1 or later. Existing buttons keep working.

### Added

- Hostnames can be used as the address.

### Changed

- Moved to the current Companion module API.
- The password is kept with the other secrets in Companion.

### Fixed

- The module keeps polling after an error, so it recovers by itself when the power controller is back.
- The names of the outlets show in the lists and presets.
- The connection status shows when the username or password is wrong, or when the device has no REST API. A device that reports no outlets no longer stops the module.

## [1.0.2]

- Last release for Companion 2.
