import React, { useState,useEffect } from "react";
import "./Questions.css";
import { Button, Select, TextField, MenuItem } from "@mui/material";
import { Link } from "react-router-dom";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import Logo from "../calltalk-logo.png";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import * as XLSX from "xlsx";
import Navbar from "../Navbar/Navbar";
import Cookies,{ useCookies } from 'react-cookie';
import LoginError from "../Login/LoginError";
function Questions() {
  const [cookies, setCookie, removeCookie] = useCookies(['user']);
   const [loading, setLoading] = useState(true);
  const [QuestionSwitcher, QuestionSwitcherHandler] = useState(false);
  const [searchSwitcher, searchSwitcherHandler] = useState(true);
  const [showInputs,showInputsHandler] = useState(false);
  const [questionInput, questionInputHandler] = useState("");
  const [dateInput, dateInputHandler] = useState("");
  const [agentInput, agentInputHandler] = useState("");
  const [projectInput, projectInputHandler] = useState("");
  const [foundInput, foundInputHandler] = useState(null);
  const [fineInput, fineInputHandler] = useState(null);

  const [readyQuestions, ReadyQuestionsHandler] = useState([
    // {
    //   id: 0,
    //   question: "איך להטעין את הרכב?",
    //   date: "01/05/2025",
    //   agent: "יונתן אביסחרור",
    //   project: "זאן אנרגיה בע''מ",
    //   foundAnswer: false,
    //   answerFine: true,
    // },
    // {
    //   id: 1,
    //   question: "איך לשנות זרם באפליקציה?",
    //   date: "02/07/2025",
    //   agent: "גרייס ערנקי",
    //   project: "אופטי וואן בע''מ",
    //   foundAnswer: true,
    //   answerFine: false,
    // },
    // {
    //   id: 2,
    //   question: "למה עמדה לא מצליחה להתחבר לרכב?",
    //   date: "03/07/2025",
    //   agent: "ספי פינגרמן",
    //   project: "כפיר רכבת הקלה",
    //   foundAnswer: false,
    //   answerFine: true,
    // },
    // {
    //   id: 3,
    //   question: "אני לא מצליח/ה לחבר את הכבל. האם יש בעיה ברכב?",
    //   date: "04/07/2025",
    //   agent: "אחונדוב אזד",
    //   project: "פיתוח ותכנות",
    //   foundAnswer: true,
    //   answerFine: false,
    // },
  ]);

  const questionsCollection = collection(db,"questions");

  const fetchQuestions = async () => {
    const snapshot = await getDocs(questionsCollection);
    ReadyQuestionsHandler(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
    setLoading(false);
  }

  useEffect(() => {
      fetchQuestions();
    }, []);

  function searchByGivenValues() {
    ReadyQuestionsHandler(
      readyQuestions.filter((item) => {
        if (agentInput === "" && projectInput === "") {
          return item;
        } else if (agentInput !== "" && projectInput === "") {
          return item.agent.match(agentInput);
        } else if (agentInput === "" && projectInput !== "") {
          return item.project.match(projectInput);
        } else {
          return (
            item.agent.match(agentInput) && item.project.match(projectInput)
          );
        }
      })
    );

    // ReadyQuestionsHandler(tempArray);'
    
    searchSwitcherHandler(false);
  }

  const cleanInputs = async() => {
    const snapshot = await getDocs(questionsCollection);
    ReadyQuestionsHandler(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
    agentInputHandler("");
    projectInputHandler("");
    searchSwitcherHandler(true);
  }

  function expandData(id) {
    if (QuestionSwitcher === false) {
      QuestionSwitcherHandler(id);
    } else if (id != QuestionSwitcher) {
      QuestionSwitcherHandler(id);
    } else {
      QuestionSwitcherHandler(false);
    }
  }

  function generateExcel(items) {
    // const worksheet = XLSX.utils.aoa_to_sheet([sheet]);
    // const workbook = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(readyQuestions);
    const workbook = { Sheets: { data: ws }, SheetNames: ["data"] };
    // XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "output.xlsx";
    link.click();
  }

  // if (loading) {
  //   return (
  //     <div style={{ textAlign: "center", marginTop: "50px" }}>
  //       <div className="loader"></div>
  //       <p>Loading...</p>
  //     </div>
  //   );
  // }
  return (cookies.user !==''?
    <div className="questions">
      <Navbar />
      <h2>שאלות</h2>
      <TextField
        id="outlined-basic"
        placeholder="שאלה"
        variant="outlined"
        onChange={(e) => questionInputHandler(e.target.value)}
        sx={{ width: "80%", height: "30px", marginBottom: "20px" }}
      />
      <Button variant="outlined" color="primary" size="large" sx={{margin:'15px'}} onClick={()=>showInputsHandler(!showInputs)}>פילטרים נוספים</Button>
      <div className={showInputs?"search-inputs":"none"}>
        {/* <TextField
          id="outlined-basic"
          type="date"
          //   label="תאריך"
          variant="outlined"
          placeholder=""
          defaultValue={"11/12/2025"}
          onChange={(e) => dateInputHandler(e.target.value)}
        /> */}

        <TextField
          id="outlined-basic"
          label="נציג"
          variant="outlined"
          value={agentInput}
          onChange={(e) => agentInputHandler(e.target.value)}
        />
        <TextField
          id="outlined-basic"
          label="פרויקט"
          variant="outlined"
          value={projectInput}
          onChange={(e) => projectInputHandler(e.target.value)}
        />
        {/* <TextField
          id="outlined-basic"
          label="האם הייתה תשובה?"
          select
          placeholder=""
          variant="outlined"
          style={{ minWidth: "200px" }}
          onChange={(e) =>
            foundInputHandler(e.target.value === "כן" ? true : false)
          }
        >
          <MenuItem>כן</MenuItem>
          <MenuItem>לא</MenuItem>
        </TextField>
        <TextField
          id="outlined-basic"
          label=" התשובה הייתה מועילה?"
          select
          placeholder=""
          variant="outlined"
          style={{ minWidth: "200px" }}
          onChange={(e) =>
            fineInputHandler(e.target.value === "כן" ? true : false)
          }
        >
          <MenuItem>כן</MenuItem>
          <MenuItem>לא</MenuItem>
        </TextField> */}
      <Button
        disabled={agentInput==="" && projectInput===""}
        variant="contained"
        onClick={searchSwitcher ? searchByGivenValues : cleanInputs}
        color={searchSwitcher ? "primary" : "error"}
      >
        {searchSwitcher ? "סנן" : "נקה"}
      </Button>
      </div>
        <Button onClick={generateExcel} variant="outlined" color="success">Generate excel</Button>
        {loading ? <div style={{ textAlign: "center", marginTop: "50px" }}>
        <div className="loader"></div>
        <p>Loading...</p>
      </div> : 
      <div className="questions-list">
        <div className="questions-list-header">
          <span>dd/mm/yyyy</span>
          <span>נציג</span>
          <span>פרויקט</span>
          <span>האם הייתה תשובה?</span>
          <span style={{ border: "none",textAlign:'center' }}>התשובה הייתה מועילה?</span>
        </div>
        {readyQuestions
          .filter((item) => {
            if (questionInput !== "") {
              return item.question.match(questionInput);
            } else {
              return item;
            }
          })
          .map((item) => (
            <div className="questions-info">
              <div
                className="question-itself"
                onClick={() => {
                  expandData(item.id);
                }}
              >
                {item.question}
              </div>
              <div
                className={
                  QuestionSwitcher === item.id
                    ? "question-info-cntiner"
                    : "none"
                }
              >
                <span className="questions-info-box">{item.date}</span>
                <span className="questions-info-box">{item.agent}</span>
                <span className="questions-info-box">{item.project}</span>
                <span className="questions-info-box">
                  {item.foundAnswer}
                </span>
                <span className="questions-info-box">
                  {item.answerFine}
                </span>
              </div>
            </div>
          ))}
      </div>
    }
      <Link to={"/admin"}>
        <Button
          variant="outlined"
          color="primary"
          id="btn"
          sx={{ margin: "10px" }}
        >
          דאשבורד
        </Button>
      </Link>
    </div>:<LoginError/>
  );
}

export default Questions;
