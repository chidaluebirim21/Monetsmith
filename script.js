// Minimal UI/UX teaching app logic
const lessons = [
  {
    id: 'principles',
    title: 'Core Design Principles',
    content: '<p>Learn hierarchy, alignment, contrast, and spacing. Use these to guide attention and make interfaces scannable.</p>',
    examples: ['Use bold weight for primary actions', 'Group related items with spacing', 'Use contrast for legibility']
  },
  {
    id: 'patterns',
    title: 'Common Patterns',
    content: '<p>Study navigation, cards, forms and feedback patterns. Patterns solve recurring problems — adapt them thoughtfully.</p>',
    examples: ['Top navigation', 'Card lists', 'Form validation feedback']
  },
  {
    id: 'accessibility',
    title: 'Accessibility Basics',
    content: '<p>Ensure sufficient contrast, keyboard focus, and meaningful alt text. Accessibility helps everyone.</p>',
    examples: ['Contrast ratio', 'Keyboard navigation', 'Aria labels']
  }
]

// Elements
const lessonList = document.getElementById('lesson-list')
const lessonView = document.getElementById('lesson-view')
const lessonTitle = document.getElementById('lesson-title')
const lessonContent = document.getElementById('lesson-content')
const lessonExamples = document.getElementById('lesson-examples')
const navLessons = document.getElementById('nav-lessons')
const navPractice = document.getElementById('nav-practice')
const navQuiz = document.getElementById('nav-quiz')
const lessonsSection = document.getElementById('lessons')
const practiceSection = document.getElementById('practice')
const quizSection = document.getElementById('quiz')
const startLessons = document.getElementById('start-lessons')
const startPractice = document.getElementById('start-practice')
const closeLesson = document.getElementById('close-lesson')

function renderLessons(){
  lessonList.innerHTML = ''
  lessons.forEach(ls=>{
    const card = document.createElement('div')
    card.className = 'card'
    card.tabIndex = 0
    card.innerHTML = `<h4>${ls.title}</h4><p class="muted">${ls.content.replace(/<[^>]+>/g,'').slice(0,80)}...</p>`
    card.addEventListener('click', ()=>openLesson(ls.id))
    card.addEventListener('keydown', (e)=>{ if(e.key==='Enter') openLesson(ls.id) })
    lessonList.appendChild(card)
  })
}

function openLesson(id){
  const ls = lessons.find(l=>l.id===id)
  if(!ls) return
  lessonView.classList.remove('hidden')
  lessonTitle.textContent = ls.title
  lessonContent.innerHTML = ls.content
  lessonExamples.innerHTML = '<h5>Examples</h5><ul>' + ls.examples.map(x=>`<li>${x}</li>`).join('') + '</ul>'
  saveProgress('lastLesson', id)
}
closeLesson.addEventListener('click', ()=> lessonView.classList.add('hidden'))

// Navigation
function showSection(sec){
  lessonsSection.classList.toggle('hidden', sec!=='lessons')
  practiceSection.classList.toggle('hidden', sec!=='practice')
  quizSection.classList.toggle('hidden', sec!=='quiz')
}
navLessons.addEventListener('click', ()=> showSection('lessons'))
navPractice.addEventListener('click', ()=> showSection('practice'))
navQuiz.addEventListener('click', ()=> showSection('quiz'))
startLessons.addEventListener('click', ()=> showSection('lessons'))
startPractice.addEventListener('click', ()=> showSection('practice'))

renderLessons()

// Practice: drag and drop simple components
const toolboxItems = document.querySelectorAll('.tool')
const canvas = document.getElementById('canvas')
let dragType = null

toolboxItems.forEach(t=>{
  t.addEventListener('dragstart', (e)=>{ dragType = t.dataset.type; e.dataTransfer.setData('text/plain', dragType)})
})

canvas.addEventListener('dragover', (e)=>{ e.preventDefault(); canvas.classList.add('drag-over') })
canvas.addEventListener('dragleave', ()=> canvas.classList.remove('drag-over'))

// --- Practice: make components editable and reorderable ---
function makeComponentEditable(comp) {
  const type = comp.dataset.type;
  if (type === 'header') {
    comp.innerHTML = '<strong contenteditable="true" spellcheck="false">Header</strong>' + getTipBtn(type);
  } else if (type === 'card') {
    comp.innerHTML = '<h4 contenteditable="true" spellcheck="false">Card Title</h4><p class="muted" contenteditable="true" spellcheck="false">Card description</p>' + getTipBtn(type);
  } else if (type === 'button') {
    comp.innerHTML = '<button contenteditable="true" spellcheck="false">Primary</button>' + getTipBtn(type);
  } else if (type === 'image') {
    comp.innerHTML = '<div style="height:80px;background:#eef;display:flex;align-items:center;justify-content:center" contenteditable="true" spellcheck="false">Image</div>' + getTipBtn(type);
  }
  comp.querySelectorAll('[contenteditable]').forEach(el => {
    el.addEventListener('input', saveCanvas);
    el.addEventListener('blur', saveCanvas);
  });
  const tipBtn = comp.querySelector('.tip-btn');
  if (tipBtn) tipBtn.addEventListener('click', showTip);
}

function getTipBtn(type) {
  return ` <button class="tip-btn small" data-tip="${type}" tabindex="0" title="Show accessibility tip">?</button>`;
}

function showTip(e) {
  e.stopPropagation();
  const type = e.target.dataset.tip;
  let msg = '';
  if (type === 'header') msg = 'Headers should be clear and describe the section. Use only one main header (h1) per page.';
  if (type === 'card') msg = 'Cards should group related info. Ensure text is readable and not too small.';
  if (type === 'button') msg = 'Buttons should have clear, action-oriented labels. Ensure good color contrast.';
  if (type === 'image') msg = 'Images should have alt text describing their purpose. Decorative images can have empty alt.';
  alert(msg);
}

// --- Reordering logic ---
let dragComp = null;
canvas.addEventListener('dragstart', (e) => {
  if (e.target.classList.contains('component')) {
    dragComp = e.target;
    setTimeout(() => dragComp.classList.add('dragging'), 0);
  }
});
canvas.addEventListener('dragend', (e) => {
  if (dragComp) dragComp.classList.remove('dragging');
  dragComp = null;
});
canvas.addEventListener('dragover', (e) => {
  e.preventDefault();
  const after = getDragAfterElement(canvas, e.clientY);
  if (dragComp && after) {
    canvas.insertBefore(dragComp, after);
  } else if (dragComp) {
    canvas.appendChild(dragComp);
  }
});
function getDragAfterElement(container, y) {
  const draggables = [...container.querySelectorAll('.component:not(.dragging)')];
  return draggables.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;
    if (offset < 0 && offset > closest.offset) {
      return { offset: offset, element: child };
    } else {
      return closest;
    }
  }, { offset: -Infinity }).element;
}

// Patch drop to use editable/reorderable
canvas.addEventListener('drop', (e) => {
  e.preventDefault(); canvas.classList.remove('drag-over');
  const type = e.dataTransfer.getData('text/plain') || dragType;
  if (!type) return;
  const comp = document.createElement('div');
  comp.className = 'component';
  comp.tabIndex = 0;
  comp.draggable = true;
  comp.dataset.type = type;
  makeComponentEditable(comp);
  // remove hint
  const hint = canvas.querySelector('.canvas-hint');
  if (hint) hint.remove();
  canvas.appendChild(comp);
  saveCanvas();
});

// Allow removal by double-click
canvas.addEventListener('dblclick', (e)=>{
  const comp = e.target.closest('.component')
  if(comp){ comp.remove(); saveCanvas() }
})

// Save/load canvas
const clearBtn = document.getElementById('clear-canvas')
const saveBtn = document.getElementById('save-canvas')
clearBtn.addEventListener('click', ()=>{ canvas.innerHTML = '<p class="canvas-hint">Drop components here</p>'; saveCanvas() })
saveBtn.addEventListener('click', ()=>{ saveCanvas(); alert('Design saved locally.') })

// Patch saveCanvas to save edited content
function saveCanvas(){
  const comps = Array.from(canvas.querySelectorAll('.component')).map(c=>({type:c.dataset.type, html:c.innerHTML}))
  saveProgress('canvas', comps)
}

// Patch loadCanvas to use editable
function loadCanvas(){
  const comps = loadProgress('canvas')
  if(!comps) return
  canvas.innerHTML = ''
  comps.forEach(c=>{
    const comp = document.createElement('div')
    comp.className='component'
    comp.dataset.type = c.type
    comp.innerHTML = c.html
    comp.draggable = true
    comp.tabIndex = 0
    makeComponentEditable(comp)
    canvas.appendChild(comp)
  })
}

// Quiz
const quizArea = document.getElementById('quiz-area')
const quizResult = document.getElementById('quiz-result')
const quizQuestions = [
  {
    q: 'Which principle helps guide user attention by using size, color, and placement?',
    options: ['Hierarchy','Consistency','Affordance','Discoverability'],
    answer: 0
  },
  {
    q: 'What improves accessibility for keyboard users?',
    options: ['High contrast only','Meaningful focus states','Removing alt text','Auto-playing audio'],
    answer: 1
  }
]
function renderQuiz(){
  quizArea.innerHTML = ''
  quizQuestions.forEach((qq, i)=>{
    const qdiv = document.createElement('div')
    qdiv.className = 'question'
    qdiv.innerHTML = `<strong>${i+1}. ${qq.q}</strong>`
    const opts = document.createElement('div')
    opts.className = 'options'
    qq.options.forEach((opt, oi)=>{
      const d = document.createElement('div')
      d.className = 'option'
      d.tabIndex=0
      d.textContent = opt
      d.addEventListener('click', ()=> selectOption(i, oi, d))
      d.addEventListener('keydown', (e)=>{ if(e.key==='Enter') selectOption(i, oi, d) })
      opts.appendChild(d)
    })
    qdiv.appendChild(opts)
    quizArea.appendChild(qdiv)
  })
  const submit = document.createElement('button')
  submit.textContent = 'Submit Quiz'
  submit.addEventListener('click', gradeQuiz)
  quizArea.appendChild(submit)
}

const answers = {}
function selectOption(qi, oi, el){
  answers[qi]=oi
  // deselect others
  const opts = el.parentElement.querySelectorAll('.option')
  opts.forEach(o=>o.classList.toggle('selected', o===el))
}

function gradeQuiz(){
  let score=0
  quizQuestions.forEach((qq, i)=>{ if(answers[i]===qq.answer) score++ })
  quizResult.classList.remove('hidden')
  quizResult.textContent = `Score: ${score}/${quizQuestions.length}`
  saveProgress('lastQuizScore', score)
}

renderQuiz()

// Progress helpers
function saveProgress(key, value){
  try{ localStorage.setItem('learn_uiux_'+key, JSON.stringify(value)) }catch(e){}
}
function loadProgress(key){
  try{ const v = localStorage.getItem('learn_uiux_'+key); return v? JSON.parse(v):null }catch(e){return null}
}

// Load persisted state
const lastLesson = loadProgress('lastLesson')
if(lastLesson) openLesson(lastLesson)
loadCanvas()

// Accessibility: keyboard navigation for canvas (add a component)
canvas.addEventListener('keydown', (e)=>{
  if(e.key==='Delete' || e.key==='Backspace'){
    const sel = document.activeElement
    if(sel && sel.classList.contains('component')){ sel.remove(); saveCanvas() }
  }
})

// Small helper to ensure, for older browsers
if(typeof window !== 'undefined'){
  window._learn_uiux = {lessons}
}

// --- UI/UX YouTube Videos Modal ---
const topVideos = [
  { title: 'UI/UX Design Tutorial – Everything You Need to Know', url: 'https://www.youtube.com/watch?v=3Y1j6QF2bUE' },
  { title: 'What is UI vs. UX Design? A Practical Example', url: 'https://www.youtube.com/watch?v=9B1d3Ry6krs' },
  { title: '10 UI/UX Design Tips', url: 'https://www.youtube.com/watch?v=9Xj5bGkQKjA' },
  { title: 'UX Design for Beginners', url: 'https://www.youtube.com/watch?v=9B1d3Ry6krs' },
  { title: 'UI/UX Design Process Explained', url: 'https://www.youtube.com/watch?v=9zT5gWk2p3c' }
];

// Create modal HTML
const videoModal = document.createElement('div');
videoModal.id = 'video-modal';
videoModal.style.display = 'none';
videoModal.style.position = 'fixed';
videoModal.style.top = '0';
videoModal.style.left = '0';
videoModal.style.width = '100vw';
videoModal.style.height = '100vh';
videoModal.style.background = 'rgba(0,0,0,0.5)';
videoModal.style.zIndex = '1000';
videoModal.innerHTML = `
  <div style="background:#fff;max-width:420px;margin:60px auto;padding:24px 18px;border-radius:12px;box-shadow:0 8px 32px #0002;position:relative">
    <button id="close-video-modal" style="position:absolute;top:10px;right:10px;font-size:18px;background:none;border:0;cursor:pointer">&times;</button>
    <h3 style="margin-top:0">Top UI/UX Design Videos</h3>
    <ul style="padding-left:18px">
      ${topVideos.map(v => `<li style='margin-bottom:10px'><a href="${v.url}" target="_blank" rel="noopener">${v.title}</a></li>`).join('')}
    </ul>
    <p style="font-size:13px;color:#888">Videos open in a new tab.</p>
  </div>
`;
document.body.appendChild(videoModal);

const closeVideoModal = videoModal.querySelector('#close-video-modal');
closeVideoModal.addEventListener('click', () => videoModal.style.display = 'none');

// Show modal on Start Lessons click
startLessons.addEventListener('click', (e) => {
  window.open('https://youtu.be/c9Wg6Cb_YlU?si=QFtpXj__GCPxTzA9', '_blank');
});

// --- UI/UX Getting Started Steps Modal ---
const startSteps = [
  '1. Learn the basics: What is UI? What is UX? Understand the difference.',
  '2. Study design principles: hierarchy, contrast, alignment, spacing, consistency.',
  '3. Analyze real apps: Look at navigation, cards, forms, and feedback patterns.',
  '4. Practice wireframing: Sketch simple layouts on paper or with digital tools.',
  '5. Try prototyping: Use Figma, Adobe XD, or similar tools to build interactive mockups.',
  '6. Test for usability: Get feedback from users and iterate your designs.',
  '7. Learn accessibility basics: color contrast, keyboard navigation, alt text.',
  '8. Build a portfolio: Document your process and finished designs.'
];

const stepsModal = document.createElement('div');
stepsModal.id = 'steps-modal';
stepsModal.style.display = 'none';
stepsModal.style.position = 'fixed';
stepsModal.style.top = '0';
stepsModal.style.left = '0';
stepsModal.style.width = '100vw';
stepsModal.style.height = '100vh';
stepsModal.style.background = 'rgba(0,0,0,0.5)';
stepsModal.style.zIndex = '1000';
stepsModal.innerHTML = `
  <div style="background:#fff;max-width:420px;margin:60px auto;padding:24px 18px;border-radius:12px;box-shadow:0 8px 32px #0002;position:relative">
    <button id="close-steps-modal" style="position:absolute;top:10px;right:10px;font-size:18px;background:none;border:0;cursor:pointer">&times;</button>
    <h3 style="margin-top:0">Steps to Start UI/UX Design</h3>
    <ol style="padding-left:18px">
      ${startSteps.map(s => `<li style='margin-bottom:10px'>${s}</li>`).join('')}
    </ol>
    <p style="font-size:13px;color:#888">Follow these steps to begin your UI/UX journey.</p>
  </div>
`;
document.body.appendChild(stepsModal);

const closeStepsModal = stepsModal.querySelector('#close-steps-modal');
closeStepsModal.addEventListener('click', () => stepsModal.style.display = 'none');

// Show modal on Start Practice click
startPractice.addEventListener('click', (e) => {
  stepsModal.style.display = 'block';
});