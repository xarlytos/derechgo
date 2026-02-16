import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LandingPage from './LandingPage'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Expedientes from './pages/Expedientes'
import Calendario from './pages/Calendario'
import Clientes from './pages/Clientes'
import Informes from './pages/Informes'
import Mensajes from './pages/Mensajes'
import Facturacion from './pages/Facturacion'
import Biblioteca from './pages/Biblioteca'
import Tareas from './pages/Tareas'
import PortalCliente from './pages/PortalCliente'
import Audiencias from './pages/Audiencias'
import Cobranza from './pages/Cobranza'
import Gastos from './pages/Gastos'
import Plantillas from './pages/Plantillas'
import Notificaciones from './pages/Notificaciones'
import Bitacora from './pages/Bitacora'
import Proveedores from './pages/Proveedores'
import Contabilidad from './pages/Contabilidad'
import Admin from './pages/Admin'
import Tiempo from './pages/Tiempo'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/expedientes" element={<Expedientes />} />
        <Route path="/calendario" element={<Calendario />} />
        <Route path="/clientes" element={<Clientes />} />
        <Route path="/informes" element={<Informes />} />
        <Route path="/mensajes" element={<Mensajes />} />
        <Route path="/facturacion" element={<Facturacion />} />
        <Route path="/biblioteca" element={<Biblioteca />} />
        <Route path="/tareas" element={<Tareas />} />
        <Route path="/portal-cliente" element={<PortalCliente />} />
        <Route path="/audiencias" element={<Audiencias />} />
        <Route path="/cobranza" element={<Cobranza />} />
        <Route path="/gastos" element={<Gastos />} />
        <Route path="/plantillas" element={<Plantillas />} />
        <Route path="/notificaciones" element={<Notificaciones />} />
        <Route path="/bitacora" element={<Bitacora />} />
        <Route path="/proveedores" element={<Proveedores />} />
        <Route path="/contabilidad" element={<Contabilidad />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/tiempo" element={<Tiempo />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
