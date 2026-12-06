import { Outlet } from 'react-router'
import { Header } from './Header'
import { Footer } from './Footer'
import { Suspense } from 'react'
import { Loading } from './Status.jsx'

export function Layout() {
    return (
        <div className = "app-layout">
            <Header />
            <main className="container">
                <Suspense fallback={<Loading />}>
                <Outlet />
                </Suspense>
            </main>
            <Footer />
        </div>
    )
}