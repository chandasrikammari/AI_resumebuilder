import React from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from '/src/components/Navbar.jsx';



const Layout = () => {
  return (
    <div>
       
        <div className='min-h-screen bg-gray-50'> 
        <Navbar/>
          <Outlet/>
        </div>
    </div>
  )
}

export default Layout