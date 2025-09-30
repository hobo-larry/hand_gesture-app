
import * as faceDetection from 'https://cdn.jsdelivr.net/npm/@tensorflow-models/face-detection';
// ✅ Correct
import * as tf from 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs';

import 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs-backend-webgl';

let detector = null;
let video = null;
let output = null;
let canvas = null;
let ctx = null;

document.addEventListener('DOMContentLoaded', () => {
  video = document.getElementById('webcam');
  output = document.getElementById('output');
  canvas = document.getElementById('overlay');
  ctx = canvas.getContext('2d');

  document.getElementById('startBtn').addEventListener('click', startCamera);
  document.getElementById('detectBtn').addEventListener('click', detect);
  document.getElementById('stopBtn').addEventListener('click', stopCamera);

  setup();
});
document.getElementById('detectBtn').disabled = true;

async function setup() {
  await tf.setBackend('webgl');
  const model = faceDetection.SupportedModels.MediaPipeFaceDetector;
  detector = await faceDetection.createDetector(model, {
    runtime: 'tfjs',
    modelType: 'short',
  });
  console.log('Face detector ready');
}

async function startCamera() {
  try {
    document.getElementById('detectBtn').disabled = false;
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = stream;
    setTimeout(detect, 1000);
    
  } catch (err) {
    console.error('Camera access error:', err);
  }
}

function stopCamera() {
  if (video.srcObject) {
    video.srcObject.getTracks().forEach(track => track.stop());
    video.srcObject = null;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    output.textContent = "Stopped.";
  }
}


  

  async function detect() {
    const faces = await detector.estimateFaces(video);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (faces.length > 0) {
      output.textContent = `Detected ${faces.length} face(s)`;
      for (const face of faces) {
        const box = face.box;
        ctx.strokeStyle = 'lime';
        ctx.lineWidth = 2;
        ctx.strokeRect(box.xMin, box.yMin, box.width, box.height);
      }
    } else {
      output.textContent = 'No face detected.';
    }

    requestAnimationFrame(detect);
  }
 


