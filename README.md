<p align="center">
  <img src="public/logo.png" alt="CRYPTSK Logo" width="120" height="120">
</p>

<h1 align="center">CRYPTSK LatencyWatch</h1>

<p align="center">
  <strong>Network Latency & Jitter Monitor</strong>
</p>

<p align="center">
  A production-ready, open-source tool for continuously monitoring latency, jitter, and packet loss to defined targets.
  <br />
  Features both CLI interface and real-time web dashboard.
</p>

<p align="center">
  <a href="https://cryptsk.com"><strong>Website</strong></a> •
  <a href="https://github.com/cryptsk/latencywatch"><strong>GitHub</strong></a> •
  <a href="https://github.com/cryptsk/latencywatch/issues"><strong>Report Bug</strong></a> •
  <a href="https://github.com/cryptsk/latencywatch/issues"><strong>Request Feature</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License">
  <img src="https://img.shields.io/badge/version-1.0.0-green.svg" alt="Version">
  <img src="https://img.shields.io/badge/status-production--ready-brightgreen.svg" alt="Status">
  <img src="https://img.shields.io/badge/company-CRYPTSK%20Pvt%20Ltd-red.svg" alt="Company">
</p>

---

## Features

- **Real-time Monitoring**: Continuous latency measurement with configurable intervals
- **Jitter Calculation**: RFC 3550 compliant jitter measurement
- **Packet Loss Detection**: Track packet loss percentage over time
- **Rolling Averages**: Configurable rolling window for trend analysis
- **Health Status**: Automatic health status determination (healthy/warning/critical)
- **CLI Interface**: Full command-line control and monitoring
- **Web Dashboard**: Real-time charts and metrics visualization
- **Dual Theme**: Light (white/red) and Dark mode support
- **Export**: JSON and CSV export capabilities
- **Read-only**: Safe monitoring without network modifications
- **Secure**: Localhost only binding, no external exposure

## Quick Start

### Prerequisites

- Node.js 18+ or Bun
- Linux/Unix system (uses TCP-based latency measurement)

### Installation

```bash
# Clone the repository
git clone https://github.com/cryptsk/latencywatch.git
cd latencywatch

# Install dependencies
bun install

# Start the WebSocket monitoring service
cd mini-services/latency-service && bun run dev &

# Start the web dashboard (in another terminal)
bun run dev
```

### Access the Dashboard

Open `http://localhost:3000` in your browser.

## Usage

### CLI Commands

```bash
# Add monitoring targets
bun cli/latencywatch.ts add 8.8.8.8 "Google DNS"
bun cli/latencywatch.ts add 1.1.1.1 "Cloudflare DNS"
bun cli/latencywatch.ts add google.com

# Start monitoring
bun cli/latencywatch.ts start

# Check status
bun cli/latencywatch.ts status

# List all targets
bun cli/latencywatch.ts list

# Export data
bun cli/latencywatch.ts export --json
bun cli/latencywatch.ts export --csv

# Remove targets
bun cli/latencywatch.ts remove 8.8.8.8

# Clear all targets
bun cli/latencywatch.ts clear
```

### Web Dashboard

The web dashboard provides:

- Real-time latency graphs with historical data
- Jitter visualization
- Packet loss indicators
- Health status monitoring
- Target management (add/remove/enable/disable)
- One-click export (JSON/CSV)
- Light/Dark theme toggle

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    CRYPTSK LatencyWatch                      │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   CLI       │  │   Web       │  │   REST API          │  │
│  │   Interface │  │   Dashboard │  │   (Next.js Routes)  │  │
│  └──────┬──────┘  └──────┬──────┘  └──────────┬──────────┘  │
│         │                │                     │             │
│         └────────────────┼─────────────────────┘             │
│                          │                                   │
│  ┌───────────────────────┴───────────────────────────────┐   │
│  │              WebSocket Service (Port 3003)             │   │
│  │              Real-time Metrics Streaming               │   │
│  └───────────────────────┬───────────────────────────────┘   │
│                          │                                   │
│  ┌───────────────────────┴───────────────────────────────┐   │
│  │                    Core Engine                         │   │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────────┐  │   │
│  │  │ Ping Engine │ │   Metrics   │ │ History Buffer  │  │   │
│  │  │ (TCP-based) │ │ Calculator  │ │ (In-Memory)     │  │   │
│  │  └─────────────┘ └─────────────┘ └─────────────────┘  │   │
│  └───────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Metrics Explained

### Latency
- **Average**: Mean latency across recent samples
- **Min/Max**: Range of observed latency values
- **Rolling Average**: Configurable moving average (default: 60 seconds)

### Jitter
Calculated per RFC 3550: average deviation of latency differences between consecutive packets.

```
Jitter = Σ|latency[n] - latency[n-1]| / (n-1)
```

### Packet Loss
Percentage of connection attempts that timed out or failed.

### Health Status

| Status | Latency | Packet Loss | Color |
|--------|---------|-------------|-------|
| Healthy | < 100ms | < 5% | Green |
| Warning | 100-300ms | 5-20% | Amber |
| Critical | > 300ms | > 20% | Red |

## Configuration

Default configuration (can be customized):

```typescript
const config = {
  pingInterval: 1000,    // 1 second between pings
  pingTimeout: 5000,     // 5 second timeout
  historySize: 3600,     // 1 hour of history (at 1s intervals)
  rollingWindowSize: 60, // 1 minute rolling average
  healthThresholds: {
    warning: 100,           // 100ms latency warning
    critical: 300,          // 300ms latency critical
    packetLossWarning: 5,   // 5% packet loss warning
    packetLossCritical: 20, // 20% packet loss critical
  },
};
```

## Security Features

- **No arbitrary command execution**: Fixed connection parameters
- **Localhost only**: WebSocket binds to localhost only
- **No external exposure**: All services run locally
- **No auto network changes**: Read-only monitoring
- **Input validation**: Host format validation for targets
- **No raw sockets**: Uses TCP-based latency measurement

## Project Structure

```
src/
├── app/
│   ├── api/                    # REST API routes
│   ├── page.tsx                # Main dashboard page
│   └── layout.tsx              # App layout
├── components/
│   └── latencywatch/           # Dashboard components
│       ├── latency-dashboard.tsx
│       ├── target-card.tsx
│       ├── latency-chart.tsx
│       ├── control-panel.tsx
│       ├── stats-overview.tsx
│       └── ...
├── hooks/
│   └── use-latency-socket.ts   # WebSocket hook
└── lib/
    └── latencywatch/
        ├── index.ts            # Main exports
        ├── types/index.ts      # Type definitions
        └── core/
            ├── ping-engine.ts
            ├── metrics-calculator.ts
            ├── history-buffer.ts
            ├── target-manager.ts
            └── monitor.ts

mini-services/
└── latency-service/
    └── index.ts                # WebSocket monitoring service

cli/
└── latencywatch.ts             # CLI tool
```

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | Next.js 16 |
| Language | TypeScript 5 |
| Runtime | Bun |
| Real-time | Socket.IO |
| Charts | Recharts |
| UI | shadcn/ui + Tailwind CSS |
| Theme | next-themes |

## Example Output

### CLI Status
```
System Status:
  Monitor State:  running
  Targets:        2
  History Entries: 120

Target Metrics:

  ● Google DNS         [HEALTHY]
    Host:          8.8.8.8
    Latency:       12.3ms (min: 8.2ms, max: 45.1ms)
    Jitter:        3.2ms
    Packet Loss:   0% (120/120 packets)
    Rolling Avg:   11.8ms (60s)

  ● Cloudflare DNS     [HEALTHY]
    Host:          1.1.1.1
    Latency:       8.7ms (min: 6.1ms, max: 22.3ms)
    Jitter:        2.1ms
    Packet Loss:   0% (120/120 packets)
    Rolling Avg:   8.2ms (60s)
```

### JSON Export
```json
{
  "exportedAt": "2025-01-27T00:00:00.000Z",
  "exportedBy": "CRYPTSK LatencyWatch",
  "version": "1.0.0",
  "company": "CRYPTSK Pvt Ltd",
  "website": "https://cryptsk.com",
  "targets": [...],
  "metrics": {...},
  "history": {...}
}
```

## Contributing

Contributions are welcome! Please read our contributing guidelines before submitting PRs.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

Distributed under the MIT License. See `LICENSE` for more information.

Copyright (c) 2025 CRYPTSK Pvt Ltd

---

## Support

- **Issues**: [GitHub Issues](https://github.com/cryptsk/latencywatch/issues)
- **Email**: [info@cryptsk.com](mailto:info@cryptsk.com)
- **Website**: [https://cryptsk.com](https://cryptsk.com)

## Author

**CRYPTSK Pvt Ltd**

Made with care for the Linux security community.

---

<p align="center">
  <a href="https://cryptsk.com">
    <img src="public/logo.png" alt="CRYPTSK" width="40" height="40">
  </a>
</p>

<p align="center">
  <sub>Built with ❤️ by <a href="https://cryptsk.com">CRYPTSK Pvt Ltd</a></sub>
</p>
