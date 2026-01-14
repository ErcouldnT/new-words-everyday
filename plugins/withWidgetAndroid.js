const { withAndroidManifest, withDangerousMod, AndroidConfig } = require('@expo/config-plugins');
const fs = require('fs-extra');
const path = require('path');

const withWidgetAndroid = (config) => {

    // 1. Copy Files
    config = withDangerousMod(config, [
        'android',
        async (config) => {
            const projectRoot = config.modRequest.projectRoot;
            const androidAppDir = path.join(projectRoot, 'android', 'app');

            // Determine package path
            const packageName = config.android.package || 'com.ercode.newwordseveryday';
            const packagePath = packageName.replace(/\./g, '/');

            const sourceDir = path.join(projectRoot, 'widget', 'android');
            const ktDestDir = path.join(androidAppDir, 'src', 'main', 'java', packagePath);
            const resDestDir = path.join(androidAppDir, 'src', 'main', 'res');

            // Copy Kotlin File
            await fs.ensureDir(ktDestDir);
            await fs.copy(
                path.join(sourceDir, 'NewWordsWidget.kt'),
                path.join(ktDestDir, 'NewWordsWidget.kt')
            );

            // Copy Resources
            await fs.copy(
                path.join(sourceDir, 'res'),
                resDestDir
            );

            return config;
        },
    ]);

    // 2. Update AndroidManifest.xml
    config = withAndroidManifest(config, async (config) => {
        const manifest = config.modResults;
        const mainApplication = AndroidConfig.Manifest.getMainApplicationOrThrow(manifest);

        // Add receiver
        const receiver = {
            $: {
                'android:name': '.NewWordsWidget',
                'android:exported': 'true',
                'android:label': '@string/app_name'
            },
            'intent-filter': [
                {
                    action: [
                        { $: { 'android:name': 'android.appwidget.action.APPWIDGET_UPDATE' } }
                    ]
                }
            ],
            'meta-data': [
                {
                    $: {
                        'android:name': 'android.appwidget.provider',
                        'android:resource': '@xml/new_words_widget_info'
                    }
                }
            ]
        };

        // Check if receiver already exists
        const receivers = mainApplication.receiver || [];
        const exists = receivers.some(r => r.$['android:name'] === '.NewWordsWidget');

        if (!exists) {
            if (!mainApplication.receiver) {
                mainApplication.receiver = [];
            }
            mainApplication.receiver.push(receiver);
        }

        return config;
    });

    return config;
};

module.exports = withWidgetAndroid;
