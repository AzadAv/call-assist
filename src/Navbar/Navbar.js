import React, { useState } from 'react'
import "./Navbar.css"
import { Button } from "@mui/material";
import { Link } from "react-router-dom";
import Logo from "../callassist.jpg";
import { useCookies,Cookies } from 'react-cookie';
function Navbar() {
  const [cookies, setCookie, removeCookie] = useCookies(['user']);

  function Logout(){

    setCookie('user', '', { path: '/' });
    setCookie('status','', { path: '/' });
  }
  return (
    <div className="head-admin-navbar">
        <Link to={"/projects"}>
          <Button variant="outlined" color="primary" id="btn">
            מסך הראשי
          </Button>
        </Link>
        
        <Link to={"/"}>
          <Button variant="outlined" color="error" id="btn"
          onClick={Logout}
          >
            יציאה{" "}
          </Button>
        </Link>
        {cookies.status==="top-manager"?<Link to={"/settings"}>
          <Button variant="outlined" color="error" id="btn">
         הגדרות
          </Button>
        </Link>:""}
        
         <img src={Logo} style={{ width: "100px", margin: "5px" }}></img>
        <Link to={"/manage-projects"}>
          <Button variant="outlined" color="success" id="btn">
            פרויקטים
          </Button>
        </Link>
        <Link to={"/questions"}>
          <Button variant="outlined" color="success" id="btn">
            שאלות
          </Button>
        </Link>
        <Link to={"/manage-agents"}>
          <Button variant="outlined" color="secondary" id="btn">
            נציגים
          </Button>
        </Link>
      </div>
  )
}

export default Navbar