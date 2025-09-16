const crypto = require('crypto');

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I

function randomFromAlphabet(len = 9) {
    let out = '';
    for (let i = 0; i < len; i++) {
        // randomInt avoids modulo bias
        out += ALPHABET[crypto.randomInt(0, ALPHABET.length)];
    }
    return out;
}

function generateBookingSerial() {
    return `BK-${randomFromAlphabet(9)}`; // e.g., BK-7F3X2H8K
}

module.exports = { generateBookingSerial };