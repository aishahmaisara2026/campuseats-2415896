function parseTimeString(timeStr) {
    if (!timeStr) return ''
    const parts = timeStr.trim().split(' ')
    const time = parts[0]
    const modifier = parts[1] ? parts[1].toUpperCase() : ''
    const [hours, minutes] = time.split(':')

    let h = parseInt(hours, 10)
    if (modifier === 'PM' && h < 12) h += 12
    if (modifier === 'AM' && h === 12) h = 0

    return `${String(h).padStart(2, '0')}:${String(minutes || '00').padStart(2, '0')}`
}

export function validateCheckout(values, cart =[] ,vendors=[]) {
    const errors = {}
    if (!values.name || values.name.trim().length < 3) {
        errors.name = 'Enter your name (at least 3 characters).'
    }
    if (!values.mahallah) {
        errors.mahallah = 'Choose your mahallah.'
    }
    if (!values.pickupTime){
        errors.pickupTime = 'Choose your pickup time.'
    } else if (values.pickupTime < '07:00' || values.pickupTime > '22:00') {
    errors.pickupTime = 'Pickup must be between 7:00 am and 10:00 pm.'
    } else {
        // 1. Get unique vendor ID present in the current cart
        const vendorIdsInCart = [...new Set(cart.map((line) => line.vendorId || line.item?.vendorId)),   
        ]

        // 2. Validate against operating hours of every vendor in cart
        for (const vId of vendorIdsInCart) {
            const vendor = vendors.find((v) => v.id === vId)
            if (vendor && vendor.openHours) {
                const [startRaw, endRaw] = vendor.openHours.split('-').map((s) => s.trim())
                const openTime = parseTimeString(startRaw)
                const closeTime = parseTimeString(endRaw)

                if (values.pickupTime < openTime || values.pickupTime > closeTime) {
                    errors.pickupTime = `${vendor.name} is closed at ${values.pickupTime}. Operating hours: ${vendor.openHours}`
                    break // Stop on first failing vendor match
                }
            }
        }
    }
    return errors    

}