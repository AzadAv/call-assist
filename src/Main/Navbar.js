import React, { useState,useEffect } from 'react'
import "./Navbar.css"
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import { useCookies,Cookies } from 'react-cookie';

import Logo from "../callassist.jpg"
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
function Navbar(props) {

  const [questions,setQuestions] = useState([]);
  const [cookies, setCookie, removeCookie] = useCookies(['user']);

  const questionsCollection = collection(db, "questions");

  const fetchQuestions = async () => {

       const snapshot = await getDocs(questionsCollection);
        setQuestions(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
  }

  useEffect(() => { fetchQuestions();
    
  },[])


    // const questions = props.askedQuestions;
    // console.log(props.askedQuestions);
    console.log("status "+cookies.status);
  return (
    <div className='navbar'>
        <div className='buttons-box'>
            <img src={Logo} className='img'/>
        </div>
        <p>שאלות שכבר שאלת...</p>
        <div className='questions-div'>
            {questions.filter((item)=>{

              return item.project.match(props.project) && item.agent.match(cookies.user);
            }).map((item)=>(<div className='question-box'>
            <div className='question'>{item.question}</div>
            <div className='question'>{item.project}</div>
            <div className='question'>{item.agent}</div>
            <div className='dots-holder'>
              <MoreHorizIcon />
            </div>
        </div>))}
        </div>
        
    </div>
  )
}

export default Navbar