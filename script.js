const $ = (id) => document.getElementById(id);

// Mobile navigation
const menuToggle = $("menuToggle");
const mainNav = $("mainNav");
menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.textContent = isOpen ? "×" : "☰";
});
mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.textContent = "☰";
}));
$("year").textContent = new Date().getFullYear();

// Vocabulary cards
const vocab = [
  {word:"sunny",meaning:"Bright with sunlight.",emoji:"🌞"},
  {word:"curious",meaning:"Wanting to learn or know something.",emoji:"🔎"},
  {word:"brave",meaning:"Ready to face something difficult.",emoji:"🦁"},
  {word:"gentle",meaning:"Kind, soft, and careful.",emoji:"🕊️"},
  {word:"giggle",meaning:"To laugh in a light, happy way.",emoji:"😄"},
  {word:"discover",meaning:"To find or learn something new.",emoji:"🧭"},
  {word:"delicious",meaning:"Very good to eat.",emoji:"🍓"},
  {word:"bright",meaning:"Full of light; easy to see.",emoji:"💡"}
];
let vocabIndex = 0;
function showWord(){
  const item = vocab[vocabIndex];
  $("vocabEmoji").textContent = item.emoji;
  $("vocabWord").textContent = item.word;
  $("vocabMeaning").textContent = item.meaning;
  $("wordProgress").textContent = `Word ${vocabIndex + 1} of ${vocab.length}`;
}
$("nextWord").addEventListener("click",()=>{vocabIndex=(vocabIndex+1)%vocab.length;showWord();});
$("speakWord").addEventListener("click",()=>{
  if (!("speechSynthesis" in window)) { $("vocabMeaning").textContent = "Audio is not supported in this browser."; return; }
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(vocab[vocabIndex].word);
  utterance.lang = "en-US"; speechSynthesis.speak(utterance);
});
showWord();

// Phonics tabs
const phonics = {
  "short-a":{sound:"/ă/",title:"Short a sound",words:["cat","map","jam","bag","fan","hat","sad","van"]},
  "short-e":{sound:"/ĕ/",title:"Short e sound",words:["pen","bed","hen","jet","web","red","ten","leg"]},
  "sh":{sound:"/sh/",title:"The sh sound",words:["ship","shop","fish","dish","shell","brush","shut","wish"]},
  "ch":{sound:"/ch/",title:"The ch sound",words:["chip","chop","lunch","chair","chick","much","bench","chin"]}
};
function showPhonics(family){
  const data=phonics[family];
  $("soundBadge").textContent=data.sound;
  $("soundTitle").textContent=data.title;
  $("phonicsWords").innerHTML=data.words.map(word=>`<span class="word-chip">${word}</span>`).join("");
  document.querySelectorAll(".tab").forEach(tab=>tab.classList.toggle("active",tab.dataset.family===family));
}
document.querySelectorAll(".tab").forEach(tab=>tab.addEventListener("click",()=>showPhonics(tab.dataset.family)));
showPhonics("short-a");

// Grammar practice
const grammarQuestions=[
  {q:"She _____ to school every day.",options:["go","goes","going"],answer:"goes",why:"Use goes with he, she, or it in the simple present."},
  {q:"They _____ lunch at twelve.",options:["has","have","having"],answer:"have",why:"Use have with they."},
  {q:"_____ you like some noodles?",options:["Would","Does","Are"],answer:"Would",why:"Use Would you like...? to offer something politely."},
  {q:"The book is _____ the desk.",options:["on","at","to"],answer:"on",why:"Use on when something is resting on a surface."}
];
let grammarIndex=0;
function showGrammar(){
  const item=grammarQuestions[grammarIndex];
  $("grammarQuestion").textContent=item.q;
  $("grammarOptions").innerHTML=item.options.map(option=>`<button class="answer-option" data-answer="${option}">${option}</button>`).join("");
  $("grammarFeedback").textContent="Choose an answer to check your sentence.";
  $("grammarOptions").querySelectorAll("button").forEach(button=>button.addEventListener("click",()=>{
    $("grammarOptions").querySelectorAll("button").forEach(b=>{b.disabled=true;if(b.dataset.answer===item.answer)b.classList.add("correct");});
    if(button.dataset.answer===item.answer){$("grammarFeedback").textContent="Great job! "+item.why;}
    else{$("grammarFeedback").textContent="Good try! The correct answer is “"+item.answer+"”. "+item.why;button.classList.add("wrong");}
  }));
}
$("nextGrammar").addEventListener("click",()=>{grammarIndex=(grammarIndex+1)%grammarQuestions.length;showGrammar();});
showGrammar();

// Word scramble game
const scrambleItems=[
  {letters:"K A W E U P",answer:"wake up"},
  {letters:"H S U B R",answer:"brush"},
  {letters:"O H M E W O R K",answer:"homework"},
  {letters:"R I N D E N",answer:"dinner"},
  {letters:"O L O S C H",answer:"school"}
];
let scrambleIndex=0, score=0;
function showScramble(){
  $("scrambleWord").textContent=scrambleItems[scrambleIndex].letters;
  $("scrambleInput").value="";
  $("scrambleFeedback").textContent="You can do it!";
  $("scrambleInput").focus();
}
function checkScramble(){
  const guess=$("scrambleInput").value.trim().toLowerCase().replace(/\s+/g," ");
  const answer=scrambleItems[scrambleIndex].answer;
  if(!guess){$("scrambleFeedback").textContent="Type your answer first.";return;}
  if(guess===answer){
    score++;$("gameScore").textContent=score;
    $("scrambleFeedback").textContent="Excellent! That's correct. 🎉";
  }else{$("scrambleFeedback").textContent="Not quite. Try again!";}
}
$("checkScramble").addEventListener("click",checkScramble);
$("scrambleInput").addEventListener("keydown",event=>{if(event.key==="Enter")checkScramble();});
$("nextScramble").addEventListener("click",()=>{scrambleIndex=(scrambleIndex+1)%scrambleItems.length;showScramble();});
showScramble();

// Worksheet printing
$("printWorksheet").addEventListener("click",()=>window.print());

// Quiz center
const quiz=[
  {q:"Which word is a fruit?",options:["Carrot","Apple","Bread"],answer:"Apple",why:"An apple is a fruit."},
  {q:"Choose the correct sentence.",options:["He go to school.","He goes to school.","He going to school."],answer:"He goes to school.",why:"Use goes with he in the simple present."},
  {q:"Which word begins with the /sh/ sound?",options:["chair","ship","thin"],answer:"ship",why:"Ship begins with the /sh/ sound."}
];
let quizIndex=0,quizScore=0,quizLocked=false;
function renderQuiz(){
  const item=quiz[quizIndex];quizLocked=false;
  $("quizStep").textContent=`QUESTION ${quizIndex+1} OF ${quiz.length}`;
  $("progressFill").style.width=`${(quizIndex+1)/quiz.length*100}%`;
  $("quizQuestion").textContent=item.q;
  $("quizOptions").innerHTML=item.options.map(option=>`<button class="quiz-option" data-answer="${option}">${option}</button>`).join("");
  $("quizFeedback").textContent="Choose one answer.";
  $("quizNext").disabled=true;
  $("quizNext").textContent=quizIndex===quiz.length-1?"See my score →":"Next question →";
  $("quizOptions").querySelectorAll("button").forEach(button=>button.addEventListener("click",()=>{
    if(quizLocked)return;quizLocked=true;
    $("quizOptions").querySelectorAll("button").forEach(b=>{b.disabled=true;if(b.dataset.answer===item.answer)b.classList.add("correct");});
    if(button.dataset.answer===item.answer){quizScore++;$("quizFeedback").textContent="Correct! "+item.why;}
    else{$("quizFeedback").textContent="Good try! "+item.why;button.classList.add("wrong");}
    $("quizNext").disabled=false;
  }));
}
$("quizNext").addEventListener("click",()=>{
  if(!quizLocked)return;
  if(quizIndex<quiz.length-1){quizIndex++;renderQuiz();}
  else{
    $("quizStep").textContent="QUIZ COMPLETE";
    $("progressFill").style.width="100%";
    $("quizQuestion").textContent=`You scored ${quizScore} out of ${quiz.length}! ${quizScore===quiz.length?"Fantastic work!":"Keep practicing. You can do it!"}`;
    $("quizOptions").innerHTML="";
    $("quizFeedback").textContent="Would you like to try again?";
    $("quizNext").disabled=false;$("quizNext").textContent="Try again ↻";
    $("quizNext").onclick=()=>{quizIndex=0;quizScore=0;$("quizNext").onclick=null;renderQuiz();};
  }
});
renderQuiz();
