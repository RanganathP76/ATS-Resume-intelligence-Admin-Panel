import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthContext.jsx'
import Layout from './components/Layout.jsx'
import CaseDetail from './pages/CaseDetail.jsx'
import Cases from './pages/Cases.jsx'
import Checkouts from './pages/Checkouts.jsx'
import Customers from './pages/Customers.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Login from './pages/Login.jsx'
import NotFound from './pages/NotFound.jsx'
import OrderDetail from './pages/OrderDetail.jsx'
import Orders from './pages/Orders.jsx'
import Payments from './pages/Payments.jsx'
import SiteSettings from './pages/SiteSettings.jsx'
import SystemCheck from './pages/SystemCheck.jsx'
import Team from './pages/Team.jsx'

function RequireAuth({ children }) {
  const { admin } = useAuth()
  return admin ? children : <Navigate to="/login" replace />
}

// The server also refuses these. Hiding them here just avoids a dead end for support staff.
function SuperOnly({ children }) {
  const { isSuper } = useAuth()
  return isSuper ? children : <Navigate to="/orders" replace />
}

function ManagersOnly({ children }) {
  const { isManager } = useAuth()
  return isManager ? children : <Navigate to="/orders" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            element={
              <RequireAuth>
                <Layout />
              </RequireAuth>
            }
          >
            <Route index element={<ManagersOnly><Dashboard /></ManagersOnly>} />
            <Route path="orders" element={<Orders />} />
            <Route path="orders/:reference" element={<OrderDetail />} />
            <Route path="payments" element={<ManagersOnly><Payments /></ManagersOnly>} />
            <Route path="checkouts" element={<Checkouts />} />
            <Route path="cases" element={<Cases />} />
            <Route path="cases/:id" element={<CaseDetail />} />
            <Route path="customers" element={<Customers />} />
            <Route path="team" element={<Team />} />
            <Route path="settings" element={<SuperOnly><SiteSettings /></SuperOnly>} />
            <Route path="system" element={<SuperOnly><SystemCheck /></SuperOnly>} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
