import React from "react";
import "./Validation.css";
import { Button } from "@mui/material";
function Validation(props) {
  return (
    <div className="validation">
      <div className="validation-box">
        <div className="question">{props.question}</div>
        <div className="butttons-box">
          {props.children}
        </div>
      </div>
    </div>
  );
}

export default Validation;
