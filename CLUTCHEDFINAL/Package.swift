// swift-tools-version: 6.0

import PackageDescription

let package = Package(
    name: "ClutchedAI",
    platforms: [.macOS(.v14)],
    products: [
        .executable(name: "ClutchedAI", targets: ["ClutchedAI"]),
    ],
    targets: [
        .executableTarget(
            name: "ClutchedAI",
            path: "Sources/Kola",
            resources: [
                .process("Resources"),
            ],
            linkerSettings: [
                .linkedFramework("AppKit"),
                .linkedFramework("Carbon"),
                .linkedFramework("Security"),
                .linkedFramework("ScreenCaptureKit"),
                .linkedFramework("Vision"),
                .linkedFramework("CoreGraphics"),
            ]
        ),
    ]
)
