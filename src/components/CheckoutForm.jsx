import { useState } from 'react'
import {validateCheckout} from '../validation.js'

const MAHALLAHS = ['Ali', 'Aminah', 'Asma', 'Asiah', 'Bilal', 'Faruq', 'Hafsa', 'Halimah', 'Maryam', 'Nusaibah',
    'Salahuddin','Sumayyah','Safiyyah','Uthman','Zubair']

function CheckoutForm({ defaultName= '',onPlaceOrder, cart=[], vendors =[]}) {
    const [values, setValues] = useState({ name: defaultName, mahallah: '', pickupTime: '' })
    const [errors, setErrors] = useState({})

// One handler for every input: the input's name matches a key in values.
function handleChange(event) {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
}

function handleSubmit(event) {
    event.preventDefault() // stop the page reloading
    const found = validateCheckout(values, cart, vendors)
    setErrors(found)
    // TODO: if found has no keys, call onPlaceOrder(values)
    if (Object.keys(found).length === 0) {
      onPlaceOrder(values)
    }
}

return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
        <h3 style={{margin:'0 0 1rem', padding: '0rem'}}>Checkout</h3>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" value={values.name} onChange={handleChange} />
        {errors.name && <p className="field-error">{errors.name}</p>}
        
        <label htmlFor="mahallah">Mahallah</label>
        <select id="mahallah" name="mahallah" value={values.mahallah}
        onChange={handleChange}>
        <option value="">Select…</option>
        {MAHALLAHS.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
    {/* TODO: show errors.mahallah */}
        {errors.mahallah && <p className="field-error">{errors.mahallah}</p>}

    {/* TODO: label + <input type="time" name="pickupTime" ...> + its error */}
        <label htmlFor="pickupTime">Pickup time</label>
        <input type="time" id="pickupTime" name="pickupTime" value={values.pickupTime} onChange={handleChange} />
        {errors.pickupTime && <p className="field-error">{errors.pickupTime}</p>}
        <button type="submit" className="btn">Place order</button>
    </form>
    )
}

export default CheckoutForm