/* ----------------------
  Element references
-------------------------*/
const apiSubjectsBox = document.getElementById('api-subjects');
const customSubjectsBox = document.getElementById('custom-subjects');
const selectedTitle = document.getElementById('selected-title');
const selectedType = document.getElementById('selected-type');
const modeSelect = document.getElementById('mode-select');
const apiOptions = document.getElementById('api-options');
const customInfo = document.getElementById('custom-info');
const startBtn = document.getElementById('start-btn');
const startCustomBtn = document.getElementById('start-custom-btn');
const amountInput = document.getElementById('amount');
const difficultySelect = document.getElementById('difficulty');

const quizPanel = document.getElementById('quiz-panel');
const controlPanel = document.getElementById('control-panel');
const resultPanel = document.getElementById('result-panel');

const questionText = document.getElementById('question-text');
const answersBox = document.getElementById('answers');
const metaProgress = document.getElementById('meta-progress');
const metaSub = document.getElementById('meta-sub');
const progressEl = document.getElementById('progress');
const scoreDisplay = document.getElementById('score-display');

const finalTitle = document.getElementById('final-title');
const finalMsg = document.getElementById('final-msg');

const newSubjectBtn = document.getElementById('new-subject-btn');
const createPanel = document.getElementById('create-panel');
const newSubjectName = document.getElementById('new-subject-name');
const newQ = document.getElementById('new-q');
const newA = document.getElementById('new-a');
const newB = document.getElementById('new-b');
const newC = document.getElementById('new-c');
const newD = document.getElementById('new-d');
const newCorrect = document.getElementById('new-correct');
const addQuestionBtn = document.getElementById('add-question');
const createSubjectBtn = document.getElementById('create-subject');
const manageCustomsBtn = document.getElementById('manage-customs');

/* ----------------------
  State
-------------------------*/
let apiCategories = [];
let selectedCategory = null; // API category
let selectedCustom = null;   // Custom subject
let quizQuestions = [];
let currentIndex = 0;
let score = 0;
let quizRunning = false;
let answering = false;

/* ----------------------
  LocalStorage helpers
-------------------------*/
const loadCustomSubjects = () => {
  try { return JSON.parse(localStorage.getItem('mySubjects') || '[]'); }
  catch(e){ return []; }
};
const saveCustomSubjects = (arr) => localStorage.setItem('mySubjects', JSON.stringify(arr));

/* ----------------------
  Fetch API categories
-------------------------*/
async function fetchApiCategories(){
  try {
    const res = await fetch('https://opentdb.com/api_category.php');
    const data = await res.json();
    apiCategories = data.trivia_categories || [];
  } catch(e){
    // fallback categories
    apiCategories = [
      {id:9, name:'General Knowledge'},
      {id:17, name:'Science & Nature'},
      {id:18, name:'Computers'},
      {id:23, name:'History'},
      {id:22, name:'Geography'}
    ];
  }
  renderApiSubjects();
}

/* ----------------------
  Render API subjects
-------------------------*/
function renderApiSubjects(){
  apiSubjectsBox.innerHTML = '';
  apiCategories.forEach(cat => {
    const el = document.createElement('div');
    el.className = 'card';
    el.tabIndex = 0;
    el.innerHTML = `<h4>${cat.name}</h4><p class="tiny">API Category ID: ${cat.id}</p>`;
    el.onclick = () => selectApiCategory(cat);
    el.onkeydown = e=>{ if(e.key==='Enter') selectApiCategory(cat); };
    apiSubjectsBox.appendChild(el);
  });
}

/* ----------------------
  Render custom subjects
-------------------------*/
function renderCustomSubjects(){
  const list = loadCustomSubjects();
  customSubjectsBox.innerHTML = '';
  if(list.length===0){
    const empty = document.createElement('div');
    empty.className='card';
    empty.innerHTML = `<h4>No custom subjects</h4><p class="tiny">Create your own subject using the form on the right.</p>`;
    customSubjectsBox.appendChild(empty);
    return;
  }
  list.forEach(s => {
    const el = document.createElement('div');
    el.className='card';
    el.innerHTML = `<h4>${s.name}</h4><p class="tiny">${s.questions?.length||0} question(s)</p>`;
    el.onclick = () => selectCustomSubject(s);
    customSubjectsBox.appendChild(el);
  });
}

/* ----------------------
  Selection handlers
-------------------------*/
function selectApiCategory(cat){
  selectedCategory = cat;
  selectedCustom = null;
  selectedTitle.textContent = cat.name;
  selectedType.textContent = 'API category';
  modeSelect.value = 'api';
  apiOptions.classList.remove('hidden');
  customInfo.classList.add('hidden');
  controlPanel.scrollIntoView({behavior:'smooth', block:'center'});
}

function selectCustomSubject(subj){
  selectedCustom = subj;
  selectedCategory = null;
  selectedTitle.textContent = subj.name;
  selectedType.textContent = 'Custom subject';
  modeSelect.value = 'custom';
  apiOptions.classList.add('hidden');
  customInfo.classList.remove('hidden');
  controlPanel.scrollIntoView({behavior:'smooth', block:'center'});
}

/* ----------------------
  Mode toggle
-------------------------*/
modeSelect.addEventListener('change', ()=>{
  if(modeSelect.value==='api'){
    apiOptions.classList.remove('hidden');
    customInfo.classList.add('hidden');
  } else {
    apiOptions.classList.add('hidden');
    customInfo.classList.remove('hidden');
  }
});

/* ----------------------
  Create subjects / add questions
-------------------------*/
newSubjectBtn.addEventListener('click', ()=>{
  createPanel.scrollIntoView({behavior:'smooth', block:'center'});
  newSubjectName.focus();
});

addQuestionBtn.addEventListener('click', ()=>{
  const subjName = newSubjectName.value.trim();
  const qText = newQ.value.trim();
  const opts = [newA.value.trim(), newB.value.trim(), newC.value.trim(), newD.value.trim()];
  const corr = newCorrect.value;
  if(!subjName || !qText || opts.some(o=>!o) || corr===''){
    alert('Fill all fields and select correct option.');
    return;
  }
  let subjects = loadCustomSubjects();
  let subj = subjects.find(s=>s.name===subjName);
  if(!subj){ subj={name:subjName, questions:[]}; subjects.push(subj); }
  subj.questions.push({question:qText, options:opts, correct:Number(corr)});
  saveCustomSubjects(subjects);
  renderCustomSubjects();
  newQ.value=''; newA.value=''; newB.value=''; newC.value=''; newD.value=''; newCorrect.value='';
  alert(`Question saved to subject: ${subjName}`);
});

createSubjectBtn.addEventListener('click', ()=>{
  const subjName = newSubjectName.value.trim();
  if(!subjName){ alert('Enter a subject name'); return; }
  let subjects = loadCustomSubjects();
  if(subjects.some(s=>s.name===subjName)){ alert('Subject exists'); return; }
  subjects.push({name:subjName, questions:[]});
  saveCustomSubjects(subjects);
  renderCustomSubjects();
  alert(`Subject created: ${subjName}`);
});

manageCustomsBtn.addEventListener('click', ()=>{
  const subjects = loadCustomSubjects();
  const w = window.open('', '_blank');
  w.document.write('<pre style="background:#0b1220;color:#e6eef8;padding:16px;">'+JSON.stringify(subjects,null,2)+'</pre>');
});

/* ----------------------
  Start quiz
-------------------------*/
startBtn.addEventListener('click', startApiQuiz);
startCustomBtn.addEventListener('click', startCustomQuiz);

async function startApiQuiz(){
  if(!selectedCategory){ alert('Select an API subject first'); return; }
  const amount = Number(amountInput.value)||5;
  const diff = difficultySelect.value;
  let url=`https://opentdb.com/api.php?amount=${amount}&category=${selectedCategory.id}&type=multiple`;
  if(diff) url+=`&difficulty=${diff}`;
  try{
    const res=await fetch(url);
    const data=await res.json();
    if(!data.results || data.results.length===0){ alert('No questions found'); return; }
    quizQuestions = data.results.map(r=>{
      const opts=[...r.incorrect_answers.map(decodeHtml), decodeHtml(r.correct_answer)];
      const shuffled=shuffleArray(opts);
      return {
        subject: selectedCategory.name,
        q: decodeHtml(r.question),
        opts: shuffled,
        correct: shuffled.findIndex(s=>s===decodeHtml(r.correct_answer))
      };
    });
    beginQuiz(selectedCategory.name);
  } catch(e){ alert('Failed to fetch questions'); }
}

function startCustomQuiz(){
  if(!selectedCustom){ alert('Select a custom subject first'); return; }
  const subj = loadCustomSubjects().find(s=>s.name===selectedCustom.name);
  if(!subj || !subj.questions || subj.questions.length===0){ alert('No questions in this subject'); return; }
  quizQuestions = shuffleArray(subj.questions.map(q=>({subject:subj.name,q:q.question,opts:q.options.slice(),correct:q.correct})));
  beginQuiz(subj.name);
}

/* ----------------------
  Quiz engine
-------------------------*/
function beginQuiz(name){
  quizRunning=true; currentIndex=0; score=0;
  quizPanel.classList.remove('hidden'); resultPanel.classList.add('hidden');
  metaSub.textContent=name;
  progressEl.textContent=`Question: 1 / ${quizQuestions.length}`;
  scoreDisplay.textContent=`Score: 0 / ${quizQuestions.length}`;
  showCurrentQuestion();
}

function showCurrentQuestion(){
  const item=quizQuestions[currentIndex];
  questionText.textContent=item.q;
  answersBox.innerHTML='';
  item.opts.forEach((opt,i)=>{
    const b=document.createElement('button');
    b.className='answer-btn'; b.textContent=opt;
    b.onclick=()=>selectAnswer(b,i);
    answersBox.appendChild(b);
  });
  metaProgress.textContent=`${currentIndex+1} / ${quizQuestions.length}`;
  progressEl.textContent=`Question: ${currentIndex+1} / ${quizQuestions.length}`;
}

function selectAnswer(btn,i){
  if(answering) return;
  answering=true;
  const item=quizQuestions[currentIndex];
  const buttons=[...answersBox.querySelectorAll('.answer-btn')];
  buttons.forEach(b=>b.disabled=true);
  if(i===item.correct){ btn.classList.add('correct'); score++; }
  else{ btn.classList.add('wrong'); buttons[item.correct]?.classList.add('correct'); }
  scoreDisplay.textContent=`Score: ${score} / ${quizQuestions.length}`;
  setTimeout(()=>{
    currentIndex++;
    if(currentIndex<quizQuestions.length) showCurrentQuestion();
    else finishQuiz();
    answering=false;
  },1200);
}

document.getElementById('next-btn').addEventListener('click', ()=>{
  if(!quizRunning) return;
  currentIndex++;
  if(currentIndex<quizQuestions.length) showCurrentQuestion();
  else finishQuiz();
});

document.getElementById('quit-btn').addEventListener('click', ()=>{
  if(confirm('Quit quiz?')) endQuizToMenu();
});

/* ----------------------
  Finish / results
-------------------------*/
function finishQuiz(){
  quizRunning=false;
  quizPanel.classList.add('hidden');
  resultPanel.classList.remove('hidden');
  finalTitle.textContent=`You scored ${score} / ${quizQuestions.length}`;
  const pct=score/quizQuestions.length;
  if(pct>=0.85) finalMsg.textContent='Outstanding performance! 🎉';
  else if(pct>=0.5) finalMsg.textContent='Well done — keep it up! 👍';
  else finalMsg.textContent='Keep practicing, you’ll get better! 💪';
}

document.getElementById('restart-btn').addEventListener('click', ()=>{
  if(selectedCategory) startApiQuiz();
  else if(selectedCustom) startCustomQuiz();
});

document.getElementById('back-menu-btn').addEventListener('click', endQuizToMenu);

function endQuizToMenu(){
  quizRunning=false;
  quizPanel.classList.add('hidden');
  resultPanel.classList.add('hidden');
  controlPanel.scrollIntoView({behavior:'smooth'});
}

/* ----------------------
  Utilities
-------------------------*/
function shuffleArray(arr){ for(let i=arr.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; } return arr; }
function decodeHtml(html){ const t=document.createElement('textarea'); t.innerHTML=html; return t.value; }

/* ----------------------
  Init
-------------------------*/
fetchApiCategories();
renderCustomSubjects();
modeSelect.dispatchEvent(new Event('change'));
