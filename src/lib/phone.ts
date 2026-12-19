export const phoneHint = 'Use 7 to 15 digits, with an optional leading +, spaces, parentheses or hyphens.'

export function validPhone(value?: string | null) {
    const phone = value?.trim()
    if (!phone) return true
    const digits = phone.replace(/[^0-9]/g, '')
    return phone.length <= 40 && /^\+?(?:[0-9 -]|\([0-9 ]+\))+$/.test(phone)
        && digits.length >= 7 && digits.length <= 15 && !/^0+$/.test(digits)
        && !(phone.startsWith('+') && digits.startsWith('0'))
}
