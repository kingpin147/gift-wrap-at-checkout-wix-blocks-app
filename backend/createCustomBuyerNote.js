export const WRAP_AS_A_GIFT_MESSAGE = `Wrap as a gift.`;
export const GIFT_MESSAGE_PLACEHOLDER = 'The gift message:'

export const createCustomBuyerNote = (rawBuyerNote, options) => {
    const { giftMessage, checkedAsAGift } = options;
    const buyerNote = rawBuyerNote 
        ? rawBuyerNote.split(WRAP_AS_A_GIFT_MESSAGE)[0].trim()
        : '';

    if (!checkedAsAGift) {
        return buyerNote;
    }

    const customBuyerNote = `${buyerNote} ${WRAP_AS_A_GIFT_MESSAGE}`;

    if (!giftMessage) {
        return customBuyerNote;
    }

    const conditionalSpace = customBuyerNote ? ' ': '';

    return `${customBuyerNote}${conditionalSpace}${GIFT_MESSAGE_PLACEHOLDER} ${giftMessage}`;
}

export const isNoteIncludeGift = (buyerNote) => buyerNote?.includes(WRAP_AS_A_GIFT_MESSAGE);
export const getGiftMessageFromNote = (buyerNote) => buyerNote?.split(GIFT_MESSAGE_PLACEHOLDER)?.[1]?.trim();