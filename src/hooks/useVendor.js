import {useEffect, useState} from 'react'
import { subscribeToVendor, subscribeToFilteredMenu,  } from '../services/vendors.js'

/* One vendor plus its menu, both live. Two listeners, so two cleanups.*/
export function useVendor(vendorId, selectedTags = []) {
    const [vendor, setVendor] = useState(undefined) 
    /*undefined = loading, null = not found*/

    const [menu, setMenu]=useState([])
    const [error, setError] = useState(null)
    const tagsKey = selectedTags.join(',')

    useEffect(() => {
        const stopVendor = subscribeToVendor(vendorId, setVendor, (err) =>
        setError(err.message))
        const stopMenu = subscribeToFilteredMenu(vendorId, selectedTags, setMenu, (err) =>
        setError(err.message))

        // TODO 2: return ONE cleanup function that calls stopVendor() and stopMenu()
        // Hint: return () => { ... }
        return () => {
            stopVendor()
            stopMenu()
        }
    }, [vendorId, tagsKey])

    return {vendor, menu, loading: vendor === undefined && !error, error}
}