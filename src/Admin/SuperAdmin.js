import React, { useState } from "react";
import "./SuperAdmin.css";
import { Button } from "@mui/material";
import Navbar from "../Navbar/Navbar";
import Managers from "./Managers";
import SuperSettings from "./SuperSettings";
import Cookies,{ useCookies } from 'react-cookie';
import Login from "../Login/Login";
import LoginError from "../Login/LoginError";
import ChangeCircleIcon from "@mui/icons-material/ChangeCircle";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
function SuperAdmin() {
  const [buttonActive, buttonActiveHandler] = useState(true);
  const [description, descriptionHandler] = useState("הוראה קבוע שהוגדרה מראש");
  const [cookies, setCookie, removeCookie] = useCookies(['user']);
  

  console.log(cookies.status);
  return (
    cookies.status==='top-manager' ? 
   ( <div className="super-admin">
      <Navbar />
      <div className="buttons-box">
        <Button
          size="large"
          variant={buttonActive?"outlined":"contained"}
          color="success"
          onClick={() => buttonActiveHandler(false)}
        >
          שינוי הוראות
        </Button>
        <Button size="large" variant={buttonActive?"contained":"outlined"} color="primary"  onClick={() => buttonActiveHandler(true)}>
          ניהול מנהלים
        </Button>
      </div>
     {buttonActive? <Managers />:""}
      {buttonActive?"":<SuperSettings />}
    </div>) : <LoginError />
  );
}

export default SuperAdmin;
