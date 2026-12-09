// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "QuranDaily",
    platforms: [
        .iOS(.v17),
        .macOS(.v14)
    ],
    products: [
        .library(name: "KhatamWirdCore", targets: ["KhatamWirdCore"])
    ],
    targets: [
        .target(
            name: "KhatamWirdCore",
            path: "Sources/KhatamWird",
            resources: [
                .copy("Resources/tilawa-bridge")
            ]
        )
    ]
)
