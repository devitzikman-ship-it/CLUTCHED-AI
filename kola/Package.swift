// swift-tools-version: 6.0

import PackageDescription

let package = Package(
    name: "Kola",
    platforms: [.macOS(.v14)],
    products: [
        .executable(name: "SystemUIHelper", targets: ["Kola"]),
    ],
    targets: [
        .executableTarget(
            name: "Kola",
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
