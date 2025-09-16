const validateRegister = (data) => {
    if (data['name'] && data['name'].trim().length === 0) {
        return {valid: false, message: 'name is required'};
    } else if (!data['email'] && !data['phone']) {
        return {valid: false, message: 'email or phone is required'};
    } else if (data['email'] && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data['email'])) {
        return {valid: false, message: 'valid email is required'};
    } else if (data['phone'] && typeof data['phone'] !== 'string') {
        return {valid: false, message: 'phone must be a string'};
    } else if (data['password'] && data['password'].length < 6) {
        return {valid: false, message: 'password min 6 chars'};
    } else {
        return {valid: true};
    }
};

const validateLogin = (data) => {
    if (!data['emailOrPhone'] || data['emailOrPhone'].trim().length === 0) {
        return {valid: false, message: 'emailOrPhone is required'};
    } else if (!data['password'] || data['password'].trim().length === 0) {
        return {valid: false, message: 'password is required'};
    } else if (data['deviceInfo'] && typeof data['deviceInfo'] !== 'string') {
        return {valid: false, message: 'deviceInfo must be a string'};
    } else {
        return {valid: true};
    }
};

const validateRefresh = (data) => {
    if (!data['refreshToken'] || data['refreshToken'].trim().length === 0) {
        return {valid: false, message: 'refreshToken is required'};
    } else if (data['deviceInfo'] && typeof data['deviceInfo'] !== 'string') {
        return {valid: false, message: 'deviceInfo must be a string'};
    } else {
        return {valid: true};
    }
};


const validateLogout = (data) => {
    if (!data['refreshToken'] || data['refreshToken'].trim().length === 0) {
        return {valid: false, message: 'refreshToken is required'};
    } else if (data['deviceInfo'] && typeof data['deviceInfo'] !== 'string') {
        return {valid: false, message: 'deviceInfo must be a string'};
    } else {
        return {valid: true};
    }
};


module.exports = {
    validateRegister,
    validateLogin,
    validateRefresh,
    validateLogout,
};