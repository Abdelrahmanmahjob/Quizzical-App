import { useState} from 'react';
import { decode } from 'html-entities';
import { clsx } from 'clsx';

function App() {
  const [isQuizStarted, setIsQuizStarted] = useState(false)
  const [questions, setQuestions] = useState([])
  const [selectedAnswers, setSelectedAnswers] = useState([])
  const [shuffledAnswers , setShuffledAnswers] = useState([])
  const [isChecked , setIsChecked] = useState(false)
  const [score , setScore] = useState(0)

  // console.log("Component rendered");

  function shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  const startQuiz = async () => {
    setIsQuizStarted(true)
    const data = await getQuestions()
    setIsChecked(false)
    setShuffledAnswers([])
    setSelectedAnswers([])
    setScore(0)
    
    const allShuffled = data.map(question => {
      const allAnswers = [question.correct_answer, ...question.incorrect_answers];
      return shuffleArray(allAnswers);
    });
    setShuffledAnswers(allShuffled);
  
    // console.log(data);
    setQuestions(data);
  }

  const getQuestions = async () => {
    try {
      const response = await fetch('https://opentdb.com/api.php?amount=5&type=multiple');
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      return data.results; 
    } catch (error) {
      console.error('There has been a problem with your fetch operation:', error);
    }
  }
  
  const questionsEle = () => {
    if (questions.length === 0) {
      return (
        <div className="loading-container">
          <div className="spinner"></div>
          <p className="loading-text">Loading questions...</p>
        </div>
      );
    }

    return questions.map((question, index) => {

      const correct = question.correct_answer === selectedAnswers[index] ? true : false
      const incorrect = question.correct_answer !== selectedAnswers[index] ? true : false
      function addClassName() {  
          const labelClassName = clsx({
            "correct": correct,
            "incorrect": incorrect
          })
          return labelClassName
      }

        return (
          <div key={index} className="question">
            <h3>{decode(question.question)}</h3>
            <form className='answers-box'>
              {shuffledAnswers[index].map((answer, i) => (
                    <div key={i} className="answer">
                      <input
                        className={
                          isChecked ? selectedAnswers[index] === answer ? addClassName() :
                          selectedAnswers[index] &&
                          addClassName() === "incorrect" &&
                          answer === question.correct_answer ? "correct" : "not-selected" : null
                        }
                        id={answer}
                        type="radio"
                        checked={selectedAnswers[index] === answer}
                        onChange={() => {
                          const newAnswers = [...selectedAnswers];
                          newAnswers[index] = answer;
                          setSelectedAnswers(newAnswers);
                        }}
                        disabled={isChecked}
                        name={`question-${index}`}
                        value={answer}
                      />
                      <label htmlFor={answer}>{decode(answer)}</label>
                    </div>
                  ))}
              </form>
            </div>        
          );
    })
  }

  const handleAnswers = () => {
    if (selectedAnswers.length === questions.length) {
      setIsChecked(true)
      selectedAnswers.forEach((answer, index) => {
        if (answer === questions[index].correct_answer) {
          setScore(prevScore => prevScore + 1)
        }
      })
    }
  }

  return (
    <main>
      {!isQuizStarted && <section className="intro-page">
        <h1>Quizzical</h1>
        <p>Some description if needed</p>
        <button className="btn" onClick={startQuiz}>Start Quiz</button>
      </section>}
      {isQuizStarted && <section className="questions-page">
        {questionsEle()}
        {
          questions.length > 0 &&
          selectedAnswers.length === questions.length &&
          !selectedAnswers.includes(undefined) &&
          !isChecked &&
          <button className="btn" onClick={handleAnswers}>
            Check Answer
          </button>
        }
        {
          questions.length > 0 && isChecked &&
          <div className="play-again-box">
            <span>You scored {score}/{questions.length} correct answers</span>
            <button className="btn" onClick={() => startQuiz()}>Play again</button>
          </div>
        }
      </section>}
    </main>
  ) 
}

export default App
