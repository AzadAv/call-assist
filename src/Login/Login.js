import React, { useState,useEffect,useRef } from "react";
import "./Login.css";
import Logo from "../callassist.jpg";
import { Button, MenuItem,TextField } from "@mui/material";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import Backdrop from "../UI/Backdrop";
import { db } from "../firebase";
import Cookies,{ useCookies } from 'react-cookie';
import emailjs from "emailjs-com";

import { PulseLoader } from "react-spinners";
function Login(props) {
  const navigate = useNavigate();
  const [cookies, setCookie, removeCookie] = useCookies(['user']);

  const [input, inputHandler] = useState("");
  const [agents,agentsHandler] = useState();
  const [message,messageHandler] = useState("אנא הזן את האימייל שלך על מנת להתחבר");

  const [switcher,switchHandler] = useState(false);

  const [email, setEmail] = useState("");
  const [agentName,agentNameHandler] = useState("");
  const [otp, setOtp] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [isVerified, setIsVerified] = useState(false);
  const [codeBox,codeBoxHandler] = useState(false);
  const [codeInput,codeInputHandler] = useState("");


  const input1Ref = useRef(null);
  const input2Ref = useRef(null);
  const input3Ref = useRef(null);
  const input4Ref = useRef(null);
  const input5Ref = useRef(null);
  const input6Ref = useRef(null);

  const handleChange = (e, nextInputRef) => {
    if (e.target.value.length === 1 && nextInputRef) {
      var tempInput = codeInput + e.target.value;
      codeInputHandler(tempInput);
      nextInputRef.current.focus();
    }
  };
  
 const agentsCollection = collection(db, "agents");
  const fetchAgents = async () => {
    const snapshot = await getDocs(agentsCollection);
    agentsHandler(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const sendOtp =async (e) => {
    // e.preventDefault();

    // Generate a 6-digit random OTP
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(newOtp);

    console.log(newOtp);
    try {
      const res = await fetch("https://hook.eu2.make.com/8od6349scuc84lhtvne9bybkswx224yy", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({email:input,otp:newOtp}),
      });

      const data = await res.json();
      console.log(data);
    }catch (err) {
      console.error("Error logging in", err);
    }
  };

  const verifyOtp = (e) => {
    e.preventDefault();
    console.log("Otp : "+codeInput);
    console.log("Generated Otp : "+generatedOtp);
    if (codeInput === generatedOtp) {
      setIsVerified(true);
      messageHandler("בהצלחה!");
      SignIn();
    } else {
      messageHandler("הקוד שגוי! אנא נסה שנית");
      codeInputHandler("");
      input1Ref.current.value="";
      input2Ref.current.value="";
      input3Ref.current.value="";
      input4Ref.current.value="";
      input5Ref.current.value="";
      input6Ref.current.value="";
    }
  };

  const SignIn = async () => {
    const exists =input && agents.some(agent => agent.email === input); // true
    if(input!=="" && exists){

      var tempAgent = agents.filter(agent => agent.email === input);
      console.log(tempAgent);
      props.setAgent(tempAgent[0].name);
      setCookie('user', tempAgent[0].name, { path: '/' });
      setCookie('status',tempAgent[0].status, { path: '/' });
      
        // props.setAgent("Azad");
        navigate("/projects");
    }
    else {

      //Register new user 
      AddAgent();
      props.setAgent(agentName);
      setCookie('user', agentName, { path: '/' });
      setCookie('status',"agent", { path: '/' });
      navigate("/projects");

    }
    
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    switchHandler(true);

    if(validateEmail(input)){

      try {
      const res = await fetch("https://hook.eu2.make.com/8z8b5fqgbuqcxm1xeqn2bcxnubv8y4gq", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({input}),
      });

      const data = await res.json();

      console.log(data);
      if(data!==false){

        messageHandler("ברוך הבא, "+data+"!\n"+"נא להכניס את הקוד הסודי שקיבלת במייל.");
        agentNameHandler(data);
        codeBoxHandler(true);
        sendOtp();

      } else {

        messageHandler("לא קיים משתמש כזה");

      }
      
    } catch (err) {
      console.error("Error logging in", err);
    }
    finally {

      switchHandler(false);
    }


    }else {


    }

    
  };

  const AddAgent = async () => {
      if (validateEmail(email)) {
        const NewAgent = {
          id: agents.length,
          name: agentName,
          email: email,
          status: "agent",
          askedQuestions: 0,
        };
        // agentsHandler([...agents, NewAgent]);
        // await addDoc(agentsCollection,NewAgent);
        try {
          await addDoc(agentsCollection, NewAgent);
        } catch (error) {
          console.error("Error writing to Firestore:", error);
        }
        fetchAgents();
        // console.log()
      } else {
        console.log("email is not valid");
      }
    };

     const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  // console.log("User " +cookies.user);
  // console.log("Status "+cookies.status);
  return (
    <div className="login">
      <img src={Logo} className="login-logo"></img>
      <div className="cntiner">
        <h2>העוזר האישי של נציג</h2>
        <p>{message}</p>
        {/* <p>כתובת אימייל</p> */}
        {codeBox?
       (<div className="digits-box"> 
        <input
        type="text"
        id="digit"
        maxLength={1}
        ref={input1Ref}
        onChange={(e) => handleChange(e, input2Ref)}
      />
      <input
        type="text"
        id="digit"
        maxLength={1}
        ref={input2Ref}
        onChange={(e) => handleChange(e, input3Ref)}
      />
      <input
        type="text"
        id="digit"
        maxLength={1}
        ref={input3Ref}
        onChange={(e) => handleChange(e, input4Ref)}
      />
      <input
        type="text"
        id="digit"
        maxLength={1}
        ref={input4Ref}
        onChange={(e) => handleChange(e, input5Ref)}
      />
      <input
        type="text"
        id="digit"
        maxLength={1}
        ref={input5Ref}
        onChange={(e) => handleChange(e, input6Ref)}
      />
      <input type="text" id="digit" maxLength={1} ref={input6Ref} onChange={(e) => handleChange(e, input6Ref)}/>
      
      </div>)
        :
        <input  placeholder="Support@calltalk.co.il"
          value={input}
          onChange={(e) => {inputHandler(e.target.value);setEmail(e.target.value)}}
        />}
        <Button disabled={input===""}variant="contained" style={{ width: "400px" }}
         onClick={codeBox?verifyOtp:handleLogin}
        // onClick={()=>SignIn()}
         >
          {codeBox?"הכנס":"התחבר"}
        </Button> 
        {otp}
      </div>


      <div className={switcher?"bkdrp":"none"}>
        <PulseLoader color="#22B2EE" size={15} />
      </div>
    </div>
  );
}

export default Login;
