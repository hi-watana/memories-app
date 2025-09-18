# MemorySpring

[MemorySpring](https://memories-front.vercel.app) is a project that aims to create a shared stream of consciousness. It's like a digital river of thoughts, memories, and fleeting moments from anonymous minds. Anyone can contribute their own drop to the stream and watch it become part of a greater whole.

For a more detailed explanation of the project's concept, please read [CONCEPT.md](CONCEPT.md).

## Submodules

This repository is a monorepo that uses Git submodules to include the following projects:

*   `memories-front`: The frontend application.
*   `memories-api`: The backend API.

## Getting Started

To get started with MemorySpring, you need to clone this repository along with its submodules:

```bash
git clone --recurse-submodules https://github.com/hi-watana/memories-app.git
cd memories-app
```

### Prerequisites

A BFF (Backend for Frontend) is required to connect the `memories-front` and `memories-api`.

### Installation

For installation instructions for the frontend and backend, please refer to the `README.md` file in each submodule's directory:

*   [memories-front/README.md](memories-front/README.md)
*   [memories-api/README.md](memories-api/README.md)

An example implementation of a BFF using Vercel Serverless Functions is provided in the `examples` directory.
