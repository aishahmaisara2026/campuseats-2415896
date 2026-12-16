import { useState } from 'react'
import { useSubscription } from '../hooks/useSubscription.js'
import {
  subscribeToMenu,
  addMenuItem,
  setItemAvailable,
  deleteMenuItem,
  updateMenuItem,
} from '../services/vendors.js'
import {ALL_TAGS} from '../features.js'

const EMPTY = {
    name: '',
    description: '',
    price: '',
    category: '',
    photoUrl: '',
    tags: [],
}

function MenuManager({ vendorId}) {
    const {data: menu }= useSubscription(subscribeToMenu, [vendorId], [])
    const [values, setValues] = useState(EMPTY)
    const [error, setError] = useState('')

    const handleChange = (e) =>
        setValues((prev) => ({...prev, [e.target.name]: e.target.value }))

    function toggleTag(tag) {
        setValues((prev) => ({ ...prev,
            tags: prev.tags.includes(tag) 
            ? prev.tags.filter((t) => t!==tag)
            : [...prev.tags, tag],
        }))
    }

async function handleToggleExistingTag(item, tag) {
  const currentTags = Array.isArray(item.tags) ? item.tags : []
  const updatedTags = currentTags.includes(tag)
    ? currentTags.filter((t) => t !== tag)
    : [...currentTags, tag]

  try {
    await updateMenuItem(vendorId, item.id, { tags: updatedTags })
  } catch (err) {
    setError(err.message)
  }
}

async function handleAdd(e) {
    e.preventDefault()
    const price = Number(values.price)
    if(!values.name.trim() || !(price > 0)) {
        return setError('Name and a price above 0 are required.')
    }
    setError('')
    try {
        await addMenuItem(vendorId, {
            name: values.name.trim(),
            description: values.description.trim(),
            price,
            category: values.category.trim(),
            photoUrl: values.photoUrl.trim(),
            tags: values.tags,
        })
        setValues(EMPTY)
    } catch (err) {
        setError (err.message)
    }
}

return (
    <div className="dashboard-sections">
        <div className="card order-card">
            <h3>Menu ({menu.length})</h3>
            {menu.length === 0 ? (
                <p className="muted">No menu items added yet.</p>
            ) : (
                <ul className="dashboard-list">
                {menu.map((item) => (
                <li key={item.id} className="dashboard-order-row">
                    <div className="order-customer">
                        <strong>{item.name}</strong>
                        <div className="muted"> 
                            RM {Number(item.price).toFixed(2)}
                        </div>
                    </div>

                    {/* Edit dietary tags directly on already-listed items */}
                    <div className="order-dishes"
                        style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}
                    >
                        {ALL_TAGS.map((tag) => {
                            const checked =
                                Array.isArray(item.tags) && item.tags.includes(tag)
                            return (
                        <label
                            key={tag}
                            style={{ 
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.3rem',
                                fontSize: '0.88rem',
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                            }}
                        >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggleExistingTag(item, tag)}
                        />{' '}
                        {tag}
                        </label>
                        )
                    })}
                    </div>

                    <div className="order-dishes muted">
                        {item.tags?.length > 0 ? `Tags: ${item.tags.join(', ')}` : 'No tags'}
                    </div>

                    <div className="order-actions-group">
                    <label className="status-toggle" 
                    style={{ 
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        fontSize: '0.9rem',
                        cursor: 'pointer',
                    }}>
                        <input type="checkbox"
                        checked={item.available}
                        onChange={(e) => setItemAvailable(vendorId, item.id, e.target.checked)} />
                        <span>Available</span>
                    </label>
                    <button type="button"
                    className="danger"
                    onClick={() => deleteMenuItem(vendorId, item.id)}>Delete</button>
                    </div>
                </li>
            ))}
        </ul>
    )}
    </div>

{/*Add an Item form*/}
        <form className=" card form" onSubmit={handleAdd}>
            <h3> Add an Item </h3>
            {['name', 'description', 'price', 'category', 'photoUrl'].map((f) => (
                <input key={f}
                name={f}
                placeholder={f === 'photoUrl' ? 'Photo link (optional)' : f}
                type={f === 'price' ? 'number' : 'text'}
                step={f === 'price' ? '0.01' : undefined }
                value={values[f]}
                onChange={handleChange}
                />
            ))}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', margin: '0.5rem 0'}}>
                <strong>Dietary tags:</strong>
                {ALL_TAGS.map((tag) => (
                    <label key={tag} style={{cursor: 'pointer'}}>
                        <input type="checkbox"
                        checked={values.tags.includes(tag)}
                        onChange={() => toggleTag(tag)}/> {' '}
                        {tag}
                    </label>
                ))}
            </div>

            {error && <p className="field-error" role="alert">{error}</p>}
            <button type="submit" className="btn">Add item</button>
        </form>
    </div>
)
}

export default MenuManager