#include "collector.h"
#include <fstream>
#include <sstream>
#include <string>
#include <vector>
#include <algorithm>
#include <filesystem>
#include <stdexcept>
namespace fs = std::filesystem;
static std::pair<long,long> readCpuTimes() {
    std::ifstream f("/proc/stat");
    std::string token;
    f >> token;
    long user, nice, system, idle, iowait, irq, softirq, steal;
    f >> user >> nice >> system >> idle >> iowait >> irq >> softirq >> steal;
    long active = user + nice + system + irq + softirq + steal;
    long total = active + idle + iowait;
    return {active, total};
}
Collector::Collector() {
    auto [a, t] = readCpuTimes();
    prevActive_ = a;
    prevTotal_ = t;
}
double Collector::cpuUsage() {
    auto [a, t] = readCpuTimes();
    long da = a - prevActive_;
    long dt = t - prevTotal_;
    prevActive_ = a;
    prevTotal_ = t;
    if (dt == 0) return 0.0;
    return 100.0 * da / dt;
}
nlohmann::json Collector::memoryInfo() {
    std::ifstream f("/proc/meminfo");
    std::string key;
    long value;
    std::string unit;
    long memTotal = 0, memAvailable = 0;
    int found = 0;
    while (f >> key >> value >> unit && found < 2) {
        if (key == "MemTotal:") { memTotal = value; found++; }
        else if (key == "MemAvailable:") { memAvailable = value; found++; }
    }
    long used = memTotal - memAvailable;
    double pct = memTotal ? 100.0 * used / memTotal : 0.0;
    return {{"total_kb", memTotal}, {"used_kb", used}, {"percent", pct}};
}
long Collector::uptimeSeconds() {
    std::ifstream f("/proc/uptime");
    double up;
    f >> up;
    return static_cast<long>(up);
}
std::string Collector::kernelVersion() {
    std::ifstream f("/proc/version");
    std::string line;
    std::getline(f, line);
    std::istringstream ss(line);
    std::string word, kernel;
    int idx = 0;
    while (ss >> word) {
        if (idx == 2) { kernel = word; break; }
        idx++;
    }
    return kernel;
}
std::string Collector::osName() {
    std::ifstream f("/proc/version");
    std::string line;
    std::getline(f, line);
    std::istringstream ss(line);
    std::string first;
    ss >> first;
    return first;
}
struct ProcStat {
    int pid;
    std::string comm;
    long utime;
    long stime;
    std::string user;
    long rss_kb;
    double cpu_pct;
    double mem_pct;
};
nlohmann::json Collector::topProcesses() {
    std::vector<ProcStat> procs;
    long hz = sysconf(_SC_CLK_TCK);
    double uptime = 0;
    {
        std::ifstream f("/proc/uptime");
        f >> uptime;
    }
    long memTotal = 0;
    {
        std::ifstream f("/proc/meminfo");
        std::string key; long val; std::string u;
        f >> key >> val >> u;
        memTotal = val;
    }
    for (auto& entry : fs::directory_iterator("/proc")) {
        std::string name = entry.path().filename().string();
        bool isNum = !name.empty() && std::all_of(name.begin(), name.end(), ::isdigit);
        if (!isNum) continue;
        int pid = std::stoi(name);
        std::string statPath = "/proc/" + name + "/stat";
        std::string statusPath = "/proc/" + name + "/status";
        std::ifstream sf(statPath);
        if (!sf) continue;
        std::string statLine;
        std::getline(sf, statLine);
        std::size_t lp = statLine.find('(');
        std::size_t rp = statLine.rfind(')');
        if (lp == std::string::npos || rp == std::string::npos) continue;
        std::string comm = statLine.substr(lp + 1, rp - lp - 1);
        std::istringstream ss(statLine.substr(rp + 2));
        std::string state;
        long ppid, pgrp, session, tty, tpgid;
        unsigned long flags;
        long minflt, cminflt, majflt, cmajflt;
        long utime, stime;
        ss >> state >> ppid >> pgrp >> session >> tty >> tpgid >> flags
           >> minflt >> cminflt >> majflt >> cmajflt >> utime >> stime;
        long starttime = 0;
        {
            std::istringstream ss2(statLine.substr(rp + 2));
            std::string tok;
            for (int i = 0; i < 20 && ss2 >> tok; i++) {
                if (i == 19) starttime = std::stol(tok);
            }
        }
        std::string user = "unknown";
        long rss = 0;
        std::ifstream stf(statusPath);
        if (stf) {
            std::string k;
            while (stf >> k) {
                if (k == "VmRSS:") {
                    stf >> rss;
                    std::string tmp; stf >> tmp;
                } else if (k == "Uid:") {
                    long uid; stf >> uid;
                    std::string pwPath = "/proc/" + name + "/status";
                    user = std::to_string(uid);
                }
                std::string rest; std::getline(stf, rest);
            }
        }
        double totalTime = (utime + stime) / (double)hz;
        double elapsed = uptime - starttime / (double)hz;
        double cpuPct = elapsed > 0 ? 100.0 * totalTime / elapsed : 0.0;
        double memPct = memTotal > 0 ? 100.0 * rss / memTotal : 0.0;
        procs.push_back({pid, comm, utime, stime, user, rss, cpuPct, memPct});
    }
    std::sort(procs.begin(), procs.end(), [](const ProcStat& a, const ProcStat& b){
        return (a.utime + a.stime) > (b.utime + b.stime);
    });
    nlohmann::json list = nlohmann::json::array();
    int count = 0;
    for (auto& p : procs) {
        if (count++ >= 5) break;
        list.push_back({
            {"pid", p.pid},
            {"command", p.comm},
            {"user", p.user},
            {"cpu_pct", p.cpu_pct},
            {"ram_kb", p.rss_kb}
        });
    }
    return list;
}
nlohmann::json Collector::snapshot() {
    int total = 0, running = 0;
    for (auto& e : fs::directory_iterator("/proc")) {
        std::string n = e.path().filename().string();
        if (n.empty() || !std::all_of(n.begin(), n.end(), ::isdigit)) continue;
        total++;
        std::ifstream sf("/proc/" + n + "/stat");
        if (!sf) continue;
        std::string line;
        std::getline(sf, line);
        std::size_t rp = line.rfind(')');
        if (rp == std::string::npos || rp + 2 >= line.size()) continue;
        if (line[rp + 2] == 'R') running++;
    }
    return {
        {"cpu_pct", cpuUsage()},
        {"memory", memoryInfo()},
        {"uptime_sec", uptimeSeconds()},
        {"kernel", kernelVersion()},
        {"os", osName()},
        {"total_processes", total},
        {"running_processes", running},
        {"top_processes", topProcesses()}
    };
}
