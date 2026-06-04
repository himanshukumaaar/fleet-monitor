cmake_minimum_required(VERSION 3.16)
project(fleet_monitor CXX)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(THREADS_PREFER_PTHREAD_FLAG ON)
find_package(Threads REQUIRED)
find_package(OpenSSL REQUIRED)
add_executable(agent
    agent/main.cpp
    agent/collector.cpp
)
target_include_directories(agent PRIVATE third_party)
target_link_libraries(agent PRIVATE Threads::Threads OpenSSL::SSL OpenSSL::Crypto)
add_executable(server
    server/main.cpp
    server/store.cpp
)
target_include_directories(server PRIVATE third_party)
target_link_libraries(server PRIVATE Threads::Threads OpenSSL::SSL OpenSSL::Crypto)
