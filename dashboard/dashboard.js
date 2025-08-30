import { showToast, addSitePlugin } from 'wix-dashboard';
import { plugins } from 'wix-site-plugins.v1';
import wixWindowFrontend from "wix-window-frontend";
import { WIDGET_ID, APP_DEF_ID, SLOT_NAME, PLUGIN_STATE, ADD_BUTTON_STATE, PAGE_SATE } from 'public/constants.js';

let PLUGIN_ID = ''

const afterSaveColor = '#92bcff';
const beforeSaveColor = '#116dff';

$w.onReady(async function () {
    let viewMode = wixWindowFrontend.viewMode;
    if (viewMode === 'Preview') {
        onPopulationInit();
        return;
    }

    try {
        await setupPage();
    } catch (error) {
        showToast({
            message: 'Something went wrong. Please reload a page and try again.',
            type: 'error',
            timeout: 'none'
        });
        console.log('onReady error: ', error);
    }
});

/* 
    SETUP PAGE:
    - getting plugin placement status
    - handling plugin population response
*/

const setupPage = async () => {
    const { placementStatuses } = await plugins.getPlacementStatus();
    // this template is suitable for a single plugin in an application,
    // you could extend current implementation to choose one of the plugins in your application 
    const wrapGiftPlacementStatus = placementStatuses[0];

    PLUGIN_ID = wrapGiftPlacementStatus.pluginId;

    if (wrapGiftPlacementStatus.placedInSlot) {
        onPopulationSuccess();
        return;
    }

    onPopulationInit();
}

/* 
    ADD PLUGIN BUTTON:
    - changing addButton state to loading
    - populating widget plugin using `addSitePlugin`
    - handling population result via `modalClosed` state
*/
$w('#addPluginButton').onClick(async () => {
    $w('#multiStateBoxButton').changeState(ADD_BUTTON_STATE.LOADING);

    const modalClosed = addSitePlugin(PLUGIN_ID, {
        placement: {
            appDefinitionId: APP_DEF_ID,
            slotId: SLOT_NAME,
            widgetId: WIDGET_ID,
        }
    });

    modalClosed.then(() => {
            onPopulationSuccess();
        })
        .catch((error) => {
            onPopulationError(error);
        })
        .finally(() => {
            onModalClose();
        });
});

const onPopulationInit = () => {
    $w('#pageMultiStateBox').changeState(PAGE_SATE.LOADED);
    $w('#multiStateBoxNotification').changeState(PLUGIN_STATE.PENDING);
};

const onPopulationSuccess = () => {
    $w('#pageMultiStateBox').changeState(PAGE_SATE.LOADED);
    $w('#multiStateBoxNotification').changeState(PLUGIN_STATE.ADDED);
};

const onModalClose = () => {
    $w('#multiStateBoxButton').changeState(ADD_BUTTON_STATE.INITIAL);
}

const onPopulationError = (error) => {
    if (error?.message === "Aborted by user") {
        return;
    }

    showToast({
        message: 'Couldn’t add your plugin. Try again.',
        type: 'error',
        timeout: 'none'
    });

    console.log('onPopulationError: ', error);
};

$w("#giftWrapDataset").onError((operation, error) => {
    if (operation === 'save') {
        showToast({
            message: 'Couldn’t save new placeholder. Try again.',
            type: 'error',
            timeout: 'none'
        });
        console.log('onSave error: ', error.message);
    }
});

$w('#saveButton').onClick(() => {
    $w('#saveButton').style.backgroundColor = afterSaveColor;
});

$w('#configurationCardRadioButtons').onChange(() => {
    $w('#saveButton').style.backgroundColor = beforeSaveColor;
})