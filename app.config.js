// app.config.js
export default {
    expo: {
        name: 'AprendeCLanguage',
        slug: 'aprendeclanguage',
        version: '1.0.0',
        orientation: 'portrait',
        icon: './assets/images/icon.png',
        splash: {
            image: './assets/images/splash-icon.png',
            resizeMode: 'contain',
            backgroundColor: '#ffffff',
        },
        assetBundlePatterns: ['**/*'],
        android: {
            package: 'com.cetipaonoemi.aprendeclanguage',
            versionCode: 1,
        },
        "ios": {
            "bundleIdentifier": "com.cetipaonoemi.aprendeclanguage"
        }
    },
};