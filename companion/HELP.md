# Digital Loggers power controllers

Controls the outlets of Digital Loggers power controllers with a REST API, such as the Web Power Switch Pro and the Ethernet Power Controller. Older models without the REST API are not supported.

## Setup on the device

Turn on **Allow legacy plaintext login methods** in the settings of the device. If you are concerned about sending the password over the network, use the secure connection.

## Configuration

- **Address**: the IP address or hostname of the device.
- **Use a secure connection (HTTPS)**: the certificate of the device is not checked, as it is self-signed.
- **Username** and **Password**
- **Polling interval**: how often the states are read, in milliseconds. With 0, changes made outside Companion are not seen.

## Actions

- **Turn Outlet On**, **Turn Outlet Off** and **Cycle Outlet**
- **Turn All Outlets On** and **Turn All Outlets Off**

## Feedbacks

- **Outlet Status**: the outlet is on, or off

## Variables

- `outlet_1_name` and `outlet_1_state` (On or Off), and the same for the other outlets
