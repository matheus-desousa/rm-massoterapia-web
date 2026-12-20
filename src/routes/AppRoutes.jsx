import { Route, Routes } from "react-router-dom";
import Booking from "../pages/Booking";
import Login from "../pages/Login";
import Admin from "../pages/Admin/index"

export default function AppRoutes(){
    return(
        <Routes>
            <Route path="/" element={<Booking/>} />
            <Route path="/admin/login" element={<Login/>} />
            <Route path="/admin" element={<Admin/>} />
        </Routes>
    )
}