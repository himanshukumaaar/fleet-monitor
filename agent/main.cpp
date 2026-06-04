#include <iostream>
#include <string>
#include <thread>
#include <chrono>
#include "collector.h"
#define CPPHTTPLIB_OPENSSL_SUPPORT
#include "httplib.h"
int main(int argc, char* argv[]) {
    if (argc != 3) {
        std::cerr << "Usage: " << argv[0] << " <server_url> <node_id>\n";
        return 1;
    }
    std::string serverUrl(argv[1]);
    std::string nodeId(argv[2]);
    Collector collector;
    std::this_thread::sleep_for(std::chrono::seconds(1));
    httplib::Client client(serverUrl);
    client.set_connection_timeout(3, 0);
    client.set_read_timeout(5, 0);
    while (true) {
        nlohmann::json payload = collector.snapshot();
        payload["node_id"] = nodeId;
        auto res = client.Post("/metrics", payload.dump(), "application/json");
        if (!res || res->status != 200) {
            std::cerr << "Failed to POST to " << serverUrl << "/metrics\n";
        }
        std::this_thread::sleep_for(std::chrono::seconds(3));
    }
    return 0;
}
