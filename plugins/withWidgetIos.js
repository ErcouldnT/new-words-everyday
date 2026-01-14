const { withXcodeProject, withDangerousMod, withEntitlementsPlist, IOSConfig } = require('@expo/config-plugins');
const fs = require('fs-extra');
const path = require('path');
const xcode = require('xcode');

const WIDGET_NAME = 'NewWordsWidget';
const WIDGET_BUNDLE_ID = 'com.ercode.newwordseveryday.NewWordsWidget';
const APP_GROUP_ID = 'group.com.ercode.newwordseveryday';

const withWidgetIos = (config) => {

    // 1. Copy Files
    config = withDangerousMod(config, [
        'ios',
        async (config) => {
            const projectRoot = config.modRequest.projectRoot;
            const widgetSourceDir = path.join(projectRoot, 'widget', 'ios');
            const iosDir = path.join(projectRoot, 'ios');
            const widgetDestDir = path.join(iosDir, WIDGET_NAME);

            await fs.ensureDir(widgetDestDir);
            await fs.copy(widgetSourceDir, widgetDestDir);
            return config;
        },
    ]);

    // 2. Add Entitlements (App Group) to Main App
    config = withEntitlementsPlist(config, (config) => {
        config.modResults[APP_GROUP_ID] = true;
        config.modResults['com.apple.security.application-groups'] = [APP_GROUP_ID];
        return config;
    });

    // 3. Add Target to Xcode Project
    config = withXcodeProject(config, (config) => {
        const project = config.modResults;
        const targetName = WIDGET_NAME;

        // check if target already exists to avoid duplication
        const target = project.pbxTargetByName(targetName);
        if (target) {
            console.log('Widget target already exists, skipping creation.');
            return config;
        }

        console.log('Creating Widget Extension Target...');

        // 1. Create Group
        let groupUuid = project.findPBXGroupKey({ name: targetName });
        if (!groupUuid) {
            // Create group with name 'NewWordsWidget' AND path 'NewWordsWidget'
            // This sets the base path for files inside this group.
            groupUuid = project.pbxCreateGroup(targetName, targetName);

            // Add to Main Group
            const mainGroupUuid = project.getFirstProject().firstProject.mainGroup;
            project.addToPbxGroup(groupUuid, mainGroupUuid);
            console.log(`Created PBXGroup ${targetName} (${groupUuid})`);
        }

        // 2. Create Target
        const widgetTarget = project.addTarget(targetName, 'app_extension', targetName, WIDGET_BUNDLE_ID);

        // 3. Add Files
        // Note: addFile returns an object { fileRef: ..., uuid: ... }
        // Since group has path 'NewWordsWidget', we just add filenames here.
        // Widget.swift IS a source file, so we add it to the target (Sources Build Phase).
        const swiftFile = project.addFile(`${targetName}/Widget.swift`, groupUuid, { target: widgetTarget.uuid });
        const plistFile = project.addFile(`${targetName}/Info.plist`, groupUuid, { target: widgetTarget.uuid });
        const entitlementsFile = project.addFile(`${targetName}/NewWordsWidget.entitlements`, groupUuid, { target: widgetTarget.uuid });

        if (!swiftFile) {
            console.warn('Failed to add Widget.swift');
        }

        // 4. Ensure Build Phases exist and files are linked
        const targetUuid = widgetTarget.uuid;
        const nativeTarget = project.pbxNativeTargetSection()[targetUuid];

        if (!nativeTarget.buildPhases) {
            nativeTarget.buildPhases = [];
        }

        // Add Sources Build Phase
        const sourcesPhase = project.addBuildPhase([`${targetName}/Widget.swift`], 'PBXSourcesBuildPhase', targetName, targetUuid);
        console.log('Added PBXSourcesBuildPhase');

        // Add Frameworks Build Phase
        const frameworksPhase = project.addBuildPhase([], 'PBXFrameworksBuildPhase', targetName, targetUuid);
        console.log('Added PBXFrameworksBuildPhase');

        // 5. Add Build Configuration Settings
        const configurations = project.pbxXCBuildConfigurationSection();
        for (const key in configurations) {
            const config = configurations[key];
            if (typeof config === 'object' && (config.name === 'Debug' || config.name === 'Release')) {
                // Checking configs if needed
            }
        }

        // Manual Build Settings Configuration via Configuration List
        // 'widgetTarget' returned by addTarget is a wrapper { uuid: ... }. We need the actual PBXNativeTarget object.
        const nativeTargetObj = project.pbxNativeTargetSection()[targetUuid];
        const buildConfigListUuid = nativeTargetObj.buildConfigurationList;
        const buildConfigList = project.pbxXCConfigurationList()[buildConfigListUuid];

        buildConfigList.buildConfigurations.forEach(configRef => {
            const config = project.pbxXCBuildConfigurationSection()[configRef.value];
            config.buildSettings = {
                ...config.buildSettings,
                'PRODUCT_NAME': targetName,
                'PRODUCT_BUNDLE_IDENTIFIER': WIDGET_BUNDLE_ID,
                'INFOPLIST_FILE': `${targetName}/Info.plist`,
                'CODE_SIGN_ENTITLEMENTS': `${targetName}/NewWordsWidget.entitlements`,
                'IPHONEOS_DEPLOYMENT_TARGET': '16.0',
                'SWIFT_VERSION': '5.0',
                'TARGETED_DEVICE_FAMILY': "1", // iPhone
                'SKIP_INSTALL': 'YES',
                'MARKETING_VERSION': '1.0.0',
                'CURRENT_PROJECT_VERSION': '1',
            };
        });

        // 6. Link Widget to Main App
        const mainTargetUuid = project.getFirstTarget().uuid;

        // Add target dependency
        project.addTargetDependency(mainTargetUuid, [targetUuid]);

        // Find or create "Embed App Extensions" build phase
        let phaseUuid;
        const pbxCopyFilesBuildPhaseSection = project.hash.project.objects.PBXCopyFilesBuildPhase;

        for (const key in pbxCopyFilesBuildPhaseSection) {
            const phase = pbxCopyFilesBuildPhaseSection[key];
            if (typeof phase === 'object' && phase.dstSubfolderSpec === 13) {
                // Found an existing phase for PlugIns/Extensions
                phaseUuid = key;
                break;
            }
        }

        if (!phaseUuid) {
            const copyFilesPhase = project.addBuildPhase([], 'PBXCopyFilesBuildPhase', 'Embed App Extensions', mainTargetUuid, 'app_extension');
            phaseUuid = copyFilesPhase.uuid;
            if (pbxCopyFilesBuildPhaseSection[phaseUuid]) {
                pbxCopyFilesBuildPhaseSection[phaseUuid].dstSubfolderSpec = 13;
            }
            console.log('Created new Embed App Extensions phase');
        } else {
            console.log('Using existing Embed App Extensions phase');
        }

        // Add the widget product (appex) to the Copy Files phase
        const widgetTargetObject = project.pbxNativeTargetSection()[targetUuid];
        const productFileRef = widgetTargetObject.productReference;

        // Check if file is already in the phase to avoid "Unexpected duplicate tasks"
        const filesInPhase = pbxCopyFilesBuildPhaseSection[phaseUuid].files || [];
        const isAlreadyInPhase = filesInPhase.some(f => f.fileRef === productFileRef);

        if (!isAlreadyInPhase) {
            // 1. Create a PBXBuildFile entry for the product
            const buildFileUuid = project.generateUuid();
            const buildFile = {
                isa: 'PBXBuildFile',
                fileRef: productFileRef,
                settings: {
                    ATTRIBUTES: ['RemoveHeadersOnCopy']
                }
            };
            project.hash.project.objects.PBXBuildFile[buildFileUuid] = buildFile;
            project.hash.project.objects.PBXBuildFile[buildFileUuid + '_comment'] = `${targetName}.appex in Embed App Extensions`;

            // 2. Add the PBXBuildFile to the phase
            pbxCopyFilesBuildPhaseSection[phaseUuid].files.push({
                value: buildFileUuid,
                comment: `${targetName}.appex in Embed App Extensions`
            });
            console.log('Added widget product to Embed App Extensions phase');
        } else {
            console.log('Widget product already in phase, skipping');
        }

        return config;
    });

    return config;
};

module.exports = withWidgetIos;
