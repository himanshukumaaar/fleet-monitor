#pragma once
#include <string>
#include "json.hpp"
class Collector {
public:
    Collector();
    nlohmann::json snapshot();
private:
    long prevActive_;
    long prevTotal_;
    double cpuUsage();
    nlohmann::json memoryInfo();
    long uptimeSeconds();
    std::string kernelVersion();
    std::string osName();
    nlohmann::json topProcesses();
};
