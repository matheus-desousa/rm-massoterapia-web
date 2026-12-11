import { Route, Routes } from "react-router-dom";
import Booking from "../pages/Booking";

export default function AppRoutes(){
    return(
        <Routes>
            <Route path="/" element={<Booking/>} />
        </Routes>
    )
}