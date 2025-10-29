import React from "react";
import "./Backdrop.css";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
function Backdrop(props) {
  return (
    <div className={props.switcher?"backdrop":"none"}>
      <div className="ui">
        <div className="close-btn-box">
          <HighlightOffIcon sx={{ cursor: "pointer" }} onClick={()=>props.switchHandler(false)}/>
        </div>
        <div className="main-box">
        {props.children}
        </div>
      </div>
    </div>
  );
}

export default Backdrop;
