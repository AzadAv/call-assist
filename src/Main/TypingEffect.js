import React, { useState, useEffect,useRef } from 'react';

const TypingEffect = ({ text, speed = 30 }) => {
  const [displayedText, setDisplayedText] = useState('');
  const indexRef = useRef(0);


  useEffect(() => {
    indexRef.current = 0;
    setDisplayedText('');

    const interval = setInterval(() => {
      setDisplayedText((prev) => prev + text[indexRef.current]);
      indexRef.current += 1;
      if (indexRef.current >= text.length) {
        clearInterval(interval);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed]);

  return (
    <div>
      {displayedText}
      <span className="blinking-cursor">|</span>
    </div>
  );
};

export default TypingEffect;