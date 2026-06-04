#include "store.h"
void Store::upsert(const std::string& id, const nlohmann::json& data) {
    std::lock_guard<std::mutex> lock(mutex_);
    data_[id] = data;
}
nlohmann::json Store::all() {
    std::lock_guard<std::mutex> lock(mutex_);
    nlohmann::json result = nlohmann::json::array();
    for (auto& [key, val] : data_) {
        result.push_back(val);
    }
    return result;
}
