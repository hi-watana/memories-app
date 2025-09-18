# Memories BFF

This project is a "Backend for Frontend" (BFF) for the Memories application. It acts as a proxy to a target endpoint, handling authentication and CORS.

## Getting Started

### Prerequisites

* Node.js
* npm
* Vercel CLI

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   ```
2. Install the dependencies:
   ```bash
   npm install
   ```

### Running Locally

To run the server locally, use the Vercel CLI:

```bash
vercel dev
```

## API Endpoints

The BFF proxies requests to the `TARGET_ENDPOINT`.

* `GET /api/notes`: Proxies requests to the target endpoint.
* `POST /api/notes`: Proxies requests to the target endpoint.
* `PUT /api/notes`: Proxies requests to the target endpoint.
* `DELETE /api/notes`: Proxies requests to the target endpoint.

## Deployment

This project is intended to be deployed to [Vercel](https://vercel.com/).

## Environment Variables

The following environment variables are required:

* `TARGET_ENDPOINT`: The target API that this BFF proxies to.
* `AUTH_USERNAME`: Username for the target service.
* `AUTH_PASSWORD`: Password for the target service.
