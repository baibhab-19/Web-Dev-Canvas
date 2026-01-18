const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const toolbar = document.getElementById("toolbar");
const sizeSlider = document.getElementById("brushSize");
const colorPicker = document.getElementById("colorPicker");
const erase = document.getElementById("eraser");
const rectBtn = document.getElementById("rectBtn");
const lineBtn = document.getElementById("lineBtn");
const circleBtn = document.getElementById("circleBtn");
const brushBtn = document.getElementById("brushBtn");
const undoBtn = document.getElementById("undoBtn");
const redoBtn = document.getElementById("redoBtn");
const saveBtn = document.getElementById("saveBtn");
const loadBtn = document.getElementById("loadBtn");
const clearBtn = document.getElementById("clearBtn");



function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight - toolbar.offsetHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();


let isDrawing = false;
let currentTool = "brush"; 

let brushSize = 5;
let eraserSize = 20;

let x, y;
let startX, startY;

let snapshot = null;

let undoStack = [];
let redoStack = [];

undoStack.push(canvas.toDataURL());


updateToolUI();



erase.addEventListener("click", () => {
    currentTool = currentTool === "eraser" ? "brush" : "eraser";
    erase.classList.toggle("tool-active");
    updateToolUI(); 
});

rectBtn.addEventListener("click", () => {
    currentTool = currentTool === "rect" ? "brush" : "rect";
    updateToolUI(); 
});

lineBtn.addEventListener("click", () => {
    currentTool = currentTool === "line" ? "brush" : "line";
    updateToolUI(); 
});

circleBtn.addEventListener("click", () => {
    currentTool = currentTool === "circle" ? "brush" : "circle";
    updateToolUI(); 
});


brushBtn.addEventListener("click", () => {
    currentTool = "brush";
    updateToolUI(); 
});



sizeSlider.addEventListener("input", () => {
    const val = Number(sizeSlider.value);
    if (currentTool === "brush") brushSize = val;
    else eraserSize = val;
});



canvas.addEventListener("mousedown", startDraw);
canvas.addEventListener("mousemove", draw);
canvas.addEventListener("mouseup", stopDraw);
canvas.addEventListener("mouseleave", stopDraw);

function startDraw(event) {
    isDrawing = true;

    startX = event.clientX;
    startY = event.clientY - toolbar.offsetHeight;

    x = startX;
    y = startY;

    ctx.beginPath();
    ctx.moveTo(x, y);

    snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
}

function draw(event) {
    if (!isDrawing) return;

    const newX = event.clientX;
    const newY = event.clientY - toolbar.offsetHeight;

    ctx.lineCap = "round";

    if (currentTool === "rect" || currentTool === "line" || currentTool === "circle") {
        ctx.putImageData(snapshot, 0, 0);

        ctx.globalCompositeOperation = "source-over";
        ctx.lineWidth = brushSize;
        ctx.strokeStyle = colorPicker.value;

        if (currentTool === "rect") {
            ctx.strokeRect(startX, startY, newX - startX, newY - startY);
        }
        else if (currentTool === "line") {
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.lineTo(newX, newY);
            ctx.stroke();
        }
        else if (currentTool === "circle") {
            const radius = Math.hypot(newX - startX, newY - startY);
            ctx.beginPath();
            ctx.arc(startX, startY, radius, 0, Math.PI * 2);
            ctx.stroke();
        }
        return;
    }

    if (currentTool === "eraser") {
        ctx.globalCompositeOperation = "destination-out";
        ctx.lineWidth = eraserSize;
    } else {
        ctx.globalCompositeOperation = "source-over";
        ctx.lineWidth = brushSize;
        ctx.strokeStyle = colorPicker.value;
    }

    ctx.lineTo(newX, newY);
    ctx.stroke();

    x = newX;
    y = newY;
}

function stopDraw() {
    if (!isDrawing) return;

    isDrawing = false;
    undoStack.push(canvas.toDataURL());
    redoStack = [];
    ctx.beginPath();
}



clearBtn.addEventListener("click", () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    undoStack.push(canvas.toDataURL());
    redoStack = [];
});



function restoreCanvas(imageData) {
    const img = new Image();
    img.src = imageData;
    img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
    };
}



undoBtn.addEventListener("click", () => {
    if (undoStack.length <= 1) return;
    redoStack.push(undoStack.pop());
    restoreCanvas(undoStack[undoStack.length - 1]);
});

redoBtn.addEventListener("click", () => {
    if (redoStack.length === 0) return;
    const nextState = redoStack.pop();
    undoStack.push(nextState);
    restoreCanvas(nextState);
});



saveBtn.addEventListener("click", () => {
    if (!confirm("Overwrite saved drawing?")) return;
    localStorage.setItem("savedCanvas", canvas.toDataURL());
});

loadBtn.addEventListener("click", () => {
    const savedData = localStorage.getItem("savedCanvas");
    if (!savedData) return;
    restoreCanvas(savedData);
    undoStack.push(savedData);
    redoStack = [];
});


function updateToolUI() {
    brushBtn.classList.toggle("tool-active", currentTool === "brush");
    erase.classList.toggle("tool-active", currentTool === "eraser");
    rectBtn.classList.toggle("tool-active", currentTool === "rect");
    lineBtn.classList.toggle("tool-active", currentTool === "line");
    circleBtn.classList.toggle("tool-active", currentTool === "circle");
}
