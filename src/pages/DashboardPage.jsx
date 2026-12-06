import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { useSubscription } from '../hooks/useSubscription.js'
import { subscribeToMyVendor, setVendorOpen } from '../services/vendors.js'
import VendorOrders from '../components/VendorOrders.jsx'
import MenuManager from '../components/MenuManager.jsx'
import { Loading } from '../components/Status.jsx'

function DashboardPage() {
    const {user} = useAuth()
    const { data: vendor, loading} = useSubscription(subscribeToMyVendor, [user?.uid])

    if (loading) return <Loading />
    if(!vendor) {
        return (
            <p className="muted">
                You do not own a shop yet. <Link to ="/become-vendor">Apply</Link>
            </p>
        )
    }

    return ( <div className="dashboard-page">
        <div>
        <h2 className="section-title" style={{ margin: '1rem'}}>
            {vendor.name} Dashboard</h2>
        <label className="status-toggle" style={{
            display: 'flex',
            /*justifyContent: 'space-between',*/
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            margin: '0.5rem 0.1rem',
        }}>
            <input type="checkbox" checked={vendor.isOpen} onChange={(e) => 
                setVendorOpen(vendor.id, e.target.checked)} 
            />
            <span className={`status ${vendor.isOpen ? 'open' : 'closed'}`}>
                {vendor.isOpen ? '● Vendor Open' : '● Vendor Closed'}
            </span>
        </label>

        <div className="dashboard-sections">
        <VendorOrders ownerUid={user.uid}/>
        <MenuManager vendorId={vendor.id}/>
        </div>
    </div>
    </div>
    )
}

export default DashboardPage