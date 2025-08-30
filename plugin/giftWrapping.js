import { getCheckout, updateCheckout } from 'backend/checkout.jsw';
import {
    createCustomBuyerNote,
    isNoteIncludeGift,
    getGiftMessageFromNote,
} from 'public/createCustomBuyerNote.js';
import { debounce } from 'public/utils.js';

const debouncedUpdateCheckout = debounce(updateCheckout, 1000);

let CHECKOUT;
let MAX_MESSAGE_LENGTH = 0;

$w.onReady(() => {
    MAX_MESSAGE_LENGTH = $w("#giftMessageTextarea").maxLength;
});

/*
    INIT STAGE: 
    - getting checkout by id
    - setting initial state for checkbox and textarea
*/
$widget.onPropsChanged(async (_, newProps) => {
    if (!CHECKOUT && newProps.checkoutId) {
        CHECKOUT = await getCheckout(newProps.checkoutId);

        const isGift = isNoteIncludeGift(CHECKOUT.buyerNote);
        if (isGift) {
            $w("#wrapAsGiftCheckbox").checked = true;
        }

        const giftMessage = getGiftMessageFromNote(CHECKOUT.buyerNote);
        if (giftMessage) {
            $w('#giftMessageTextarea').value = giftMessage;
            $w('#lettersLimit').text = `${giftMessage.length} / ${MAX_MESSAGE_LENGTH}`;
        }
    }
});

/*
    CHECKBOX: 
    - removing gift message if checkbox is unchecked
    - updating buyer's note
*/
$w('#wrapAsGiftCheckbox').onChange(async () => {
    const shouldRemovetGiftMessage = !$w('#wrapAsGiftCheckbox').checked && $w('#giftMessageTextarea').value;

    if (shouldRemovetGiftMessage) {
        $w('#giftMessageTextarea').value = '';
        $w('#lettersLimit').text = `0 / ${MAX_MESSAGE_LENGTH}`;
    }

    const customBuyerNote = createCustomBuyerNote(CHECKOUT.buyerNote, {
        checkedAsAGift: $w('#wrapAsGiftCheckbox').checked,
    });

    await updateCheckout(CHECKOUT._id, customBuyerNote);
});

/*
    TEXTAREA
    - marking checkbox on text typing
    - updating buyer's note
*/
$w('#giftMessageTextarea').onKeyPress(async (event) => {
    const giftMessage = event.target.value;
    const shouldMarkChecked = !$w('#wrapAsGiftCheckbox').checked && giftMessage;

    if (shouldMarkChecked) {
        $w('#wrapAsGiftCheckbox').checked = true;
    }

    $w('#lettersLimit').text = `${giftMessage.length} / ${MAX_MESSAGE_LENGTH}`;

    const customBuyerNote = createCustomBuyerNote(CHECKOUT.buyerNote, {
        checkedAsAGift: Boolean(giftMessage),
        giftMessage,
    });

    await debouncedUpdateCheckout(CHECKOUT._id, customBuyerNote);
})