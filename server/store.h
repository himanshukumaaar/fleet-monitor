#pragma once
#include <map>
#include <string>
#include <mutex>
#include "json.hpp"
class Store {
public:
    void upsert(const std::string& id, const nlohmann::json& data);
    nlohmann::json all();
private:
    std::map<std::string, nlohmann::json> data_;
    std::mutex mutex_;
};
