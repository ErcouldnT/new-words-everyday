# New Words Everyday

A modern, cross-platform mobile application built with **React Native** and **Expo** to help you learn Russian words every day. The app features native iOS and Android widgets to keep your learning progress visible directly on your home screen.

## 🚀 Features

- **Daily Word**: A new Russian word every day with its pronunciation and Turkish translation.
- **Native Widgets**: Stay updated with the latest word via customizable widgets on both iOS and Android.
- **Dark Mode Support**: Seamless integration with system theme for a comfortable learning experience.
- **Modern UI**: Clean, minimal, and premium design inspired by modern mobile aesthetics.

## 🛠️ Tech Stack

- **Framework**: [Expo SDK 54](https://expo.dev/)
- **Core**: [React Native](https://reactnative.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: React Native StyleSheet & Expo Linear Gradient
- **Native Logic**: Custom Expo Config Plugins for cross-platform widget support.

## 📦 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS)
- [npm](https://www.npmjs.com/)
- [Expo Go](https://expo.dev/expo-go) app (for development) or local native build environment.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/ercode/new-words-everyday.git
   cd new-words-everyday
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npx expo start
   ```

### Building for Native

This project uses **Expo Prebuild** to manage native `ios` and `android` directories. These folders are generated via Expo's managed workflow and are ignored by Git.

To generate or update native folders:
```bash
npx expo prebuild
```

To run on a specific platform:
```bash
# For iOS
npx expo run:ios

# For Android
npx expo run:android
```

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---
Built with ❤️ by [Erkut](https://github.com/ercouldnt)
