# CSSR Monitoring Solution

A small real-time monitoring sample built with .NET and ASP.NET Core SignalR. The server keeps the latest reported state for each sensor in memory, provides it over HTTP, and broadcasts changes to connected SignalR clients. The client is a hosted worker that simulates a sensor and reports readings every five seconds.

## Solution layout

| Project | Purpose |
| --- | --- |
| `CSSRMonitoring.Server` | ASP.NET Core host, SignalR hub, HTTP API, and in-memory sensor-state repository. |
| `CSSRMonitoring.Client` | .NET Worker Service that connects to the hub, tracks received state, and periodically sends simulated readings. |
| `CSSMonitoring.Shared` | Shared `SensorState` model used by the server and client. |

## Requirements

- .NET SDK compatible with the projects' `net11.0` target framework.
- For local HTTPS development, a trusted ASP.NET Core development certificate. If needed, run `dotnet dev-certs https --trust`.

## Build

From the solution root:

```powershell
dotnet restore .\CSSRMonitoringSolution.slnx
dotnet build .\CSSRMonitoringSolution.slnx
```

## Run locally

Start the server in one terminal:

```powershell
dotnet run --project .\CSSRMonitoring.Server\CSSRMonitoring.Server.csproj --launch-profile https
```

The HTTPS launch profile uses `https://localhost:7050` (and HTTP `http://localhost:5129`). The SignalR hub is hosted at:

```text
https://localhost:7050/monitoringHub
```

In development, Swagger UI is available at `https://localhost:7050/swagger` and the OpenAPI document at `https://localhost:7050/openapi/v1.json`.

Start the client in another terminal:

```powershell
dotnet run --project .\CSSRMonitoring.Client\CSSRMonitoring.Client.csproj
```

The client currently connects to the hard-coded hub URL `https://localhost:7050/monitoringHub`. It generates a sensor ID when it starts and sends randomized temperature and humidity readings, with power set to `true`, every five seconds. The server sets `LastUpdateUtc` when it accepts a reading.

## Sensor state model

`CSSMonitoring.Shared.Models.SensorState` contains:

| Property | Type | Description |
| --- | --- | --- |
| `ClientId` | `string` | Identifier used by the server to associate successive readings with a sensor. |
| `Temperature` | `double` | Reported temperature. |
| `Humidity` | `double` | Reported humidity. |
| `HasPower` | `bool` | Whether the sensor reports power. |
| `LastUpdateUtc` | `DateTime` | UTC timestamp of the most recently accepted reading. The server overwrites this field on receipt. |

## SignalR protocol

The hub exposes the following server-to-client events and client-to-server method:

| Name | Direction | Payload / behavior |
| --- | --- | --- |
| `CurrentState` | Server to newly connected client | Collection of all sensor states currently held by the server. Sent when a client connects. |
| `SensorUpdated` | Server to other connected clients | The accepted `SensorState` reported by a client. The originating client does not receive this event. |
| `UpdateAccepted` | Server to reporting client | The accepted `SensorState` echoed to the sender. |
| `ReportSensorData` | Client to server | Accepts a `SensorState`, updates its timestamp, stores it, and sends the corresponding notifications. |

The client-side `MonitoringService` owns the SignalR connection, registers these event handlers, and tracks received states by `ClientId`. Its `CurrentState` property returns a snapshot of the states held by that service instance. Automatic reconnect is enabled; after reconnecting, the hub sends a fresh `CurrentState` snapshot.

## HTTP API

- `GET https://localhost:7050/api/Monitoring` — returns the current collection of sensor states as JSON.

## Current limitations and deployment notes

- Sensor states are kept in a process-local, in-memory collection. They are lost when the server restarts, and multiple server instances would not share state. Use a persistent/shared store for production or multi-instance deployments.
- The client uses generated sample readings and a fixed hub URL; it is not configured for real sensors or environment-specific endpoints.
- The server's `React` CORS policy currently permits any origin, method, and header while allowing credentials. Restrict allowed origins and review authentication/authorization before exposing the service outside a trusted development environment.
- No sensor validation, authentication, authorization, persistence, or automated test project is currently included.
