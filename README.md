# Fleet Monitor

A real-time multi-node Linux system metrics monitor: lightweight C++ agents stream `/proc` data to a central aggregator, which the React dashboard polls and displays live.

## Architecture

```
[Linux Node A] agent --> \
[Linux Node B] agent -->  --> [aggregator server :8080] --> [React dashboard :3000]
[Linux Node N] agent --> /
```

## Dependencies

| Component | Requirement | Version |
|-----------|-------------|---------|
| C++ agent & server | GCC or Clang | ≥ 10 |
| C++ agent & server | CMake | ≥ 3.16 |
| C++ agent & server | OpenSSL dev headers | any |
| Dashboard | Node.js | ≥ 18 |

## Step 1 — Download C++ headers

```bash
mkdir -p third_party
curl -L -o third_party/httplib.h \
  https://raw.githubusercontent.com/yhirose/cpp-httplib/v0.18.0/httplib.h
curl -L -o third_party/json.hpp \
  https://raw.githubusercontent.com/nlohmann/json/v3.11.3/single_include/nlohmann/json.hpp
```

## Step 2 — Build C++ binaries

```bash
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build -j$(nproc)
```

Produces `build/agent` and `build/server`.

## Step 3 — Run the aggregator server

```bash
./build/server
```

Listens on `0.0.0.0:8080`.

## Step 4 — Run an agent on each node

```bash
./build/agent http://<server-host>:8080 <node-id>
```

Example with a local server and node name `web-01`:

```bash
./build/agent http://127.0.0.1:8080 web-01
```

The agent posts metrics every 3 seconds. Run one agent process per monitored machine.

## Step 5 — Start the dashboard

```bash
cd dashboard
npm install
npm run dev
```

Open `http://localhost:3000` in a browser. The dashboard refreshes automatically every 3 seconds.
