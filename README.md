# Goblin 0.1 📍

A lightweight, private, secure FOSS Android app for dropping pins on OpenStreetMap views. Featuring offline storage, notes, photos, and export capabilities. Perfect for field research, exploration, and documenting locations.

![Goblin](https://images.unsplash.com/photo-1569336415962-a4bd9f69cd83?w=800&auto=format&fit=crop&q=60)

## ✨ Features

- **Interactive Mapping**: Tap anywhere on OpenStreetMap to drop pins
- **Rich Pin Data**: Add notes, photos, and automatic timestamps to each pin
- **Offline Storage**: All pins stored locally on your device
- **Export/Import**: Share pin collections as JSON files
- **Age Filtering**: Filter pins by creation date (today, week, month, all time)
- **Search & Sort**: Find pins by title or notes, sort by date or title
- **Mobile Optimized**: Built specifically for Android with Capacitor
- **Beautiful Design**: Clean, exploration-themed interface

## 🚀 Building for Android

This app is built with Capacitor for native Android functionality. Follow these steps to build your APK:

### Prerequisites
- Node.js (v16 or higher)
- Android Studio
- Git

### Setup Steps

1. **Clone and Setup**
   ```bash
   git clone <your-repository-url>
   cd pinexplorer
   npm install
   ```

2. **Initialize Capacitor** (if not already done)
   ```bash
   npx cap init
   ```

3. **Add Android Platform**
   ```bash
   npx cap add android
   ```

4. **Build the Web Assets**
   ```bash
   npm run build
   ```

5. **Sync with Android**
   ```bash
   npx cap sync android
   ```

6. **Open in Android Studio**
   ```bash
   npx cap open android
   ```

7. **Build APK in Android Studio**
   - In Android Studio, go to Build → Build Bundle(s) / APK(s) → Build APK(s)
   - Find your APK in `android/app/build/outputs/apk/debug/`

### Alternative: Command Line Build
```bash
# Build debug APK
cd android
./gradlew assembleDebug

# Build release APK (requires signing)
./gradlew assembleRelease
```

## 📱 Mobile Features

- **Camera Integration**: Take photos directly in the app and attach to pins
- **GPS Location**: Automatic location detection
- **Offline Maps**: Works without internet after initial tile loading
- **File System Access**: Import/export pin data as JSON files
- **Native Android UI**: Optimized for mobile touch interfaces

## 🗺️ Usage

1. **Adding Pins**: Tap the floating + button, then tap anywhere on the map
2. **Editing Pins**: Tap any existing pin to open the detail sheet
3. **Taking Photos**: Use the camera button in the pin editor
4. **Viewing Pins**: Use the list button to see all pins with filtering options
5. **Exporting Data**: Tap the download icon in the header to export all pins
6. **Importing Data**: Tap the upload icon to import pins from a JSON file

## 🏗️ Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Mobile**: Capacitor
- **Maps**: Leaflet + OpenStreetMap
- **UI**: shadcn/ui + Tailwind CSS
- **Storage**: Local Storage + Capacitor Filesystem
- **Camera**: Capacitor Camera API

## 🎨 Design System

The app uses a nature-inspired design system with:
- Forest green primary colors
- Warm earth tone accents
- Exploration-themed gradients
- Mobile-first responsive design
- Smooth animations and transitions

## 📄 Data Format

Pins are stored and exported in this JSON format:

```json
{
  "version": "1.0",
  "exportedAt": "2024-01-01T00:00:00.000Z",
  "pins": [
    {
      "id": "pin_1704067200000_abc123",
      "lat": 40.7128,
      "lng": -74.0060,
      "title": "Central Park",
      "note": "Beautiful spot for morning walks",
      "photo": "data:image/jpeg;base64,...",
      "timestamp": 1704067200000,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

## 🔐 Permissions

The app requires these Android permissions:
- **Camera**: For taking photos
- **Storage**: For importing/exporting files
- **Location**: For GPS positioning (optional)

## 📋 Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Sync with mobile platforms
npx cap sync

# Run on Android
npx cap run android
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test on both web and Android
5. Submit a pull request

## 📧 Support

For issues or questions about building the Android APK, please refer to the [Capacitor documentation](https://capacitorjs.com/docs/android) or create an issue in this repository.

---

**Happy Exploring! 🗺️📍**
