import { useAuth } from "../hooks/useAuth";
import { Navigate } from "react-router";
import React from 'react'
import AppNavbar from "./AppNavbar";

const Protected = ({children}) => {
    const { loading,user } = useAuth()


    if(loading){
        return (<main><h1>Loading...</h1></main>)
    }

    if(!user){
        return <Navigate to={'/login'} />
    }
    
    return (
        <div className="app-shell">
            <AppNavbar />
            <div className="app-shell__main">{children}</div>
        </div>
    )
}

export default Protected