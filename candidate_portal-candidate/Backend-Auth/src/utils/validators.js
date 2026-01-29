/**
 * Validates if the given email is in a valid format.
 * @param {string} email - The email to validate.
 * @returns {boolean} - Returns true if valid, false otherwise.
 */
export const validateEmailStrict = (email) => {
    if (!email) return false;
    // Robust email regex
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
};

/**
 * Validates if the given phone number is a valid Indian mobile number.
 * @param {string} phoneNumber - The phone number to validate.
 * @returns {boolean} - Returns true if valid, false otherwise.
 */
export const validatePhoneNumberStrict = (phoneNumber) => {
    if (!phoneNumber) return false;
    // Validates Indian mobile numbers (10 digits starting with 6-9)
    const phoneRegex = /^[6-9]\d{9}$/;
    return phoneRegex.test(phoneNumber);
};
