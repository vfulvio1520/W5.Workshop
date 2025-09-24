import Synth from "./Synth.js";

//---------------------- WORK HERE --------------------------




//-----------------------------------------------------------
// Create the AudioContext (the "world" where all audio lives)
const workCtx = new AudioContext();

// Master gain node acts like a volume fader for everything
const masterFader = new GainNode(workCtx);
masterFader.gain.value = 0.25; // set initial master volume (25%)

// Connect the master fader to the speakers
masterFader.connect(workCtx.destination);

// Grab all the <button> elements in the HTML (assume 4 buttons)
const buttons = document.querySelectorAll("button");

// Index keeps track of which note in the sequence we're on
let index = 0;

// Function to play a single note
const playANote = function() {
    //wrap around at end of array
    index = index % pitches.length
    // Pick pitch and velocity from arrays by index
    let p = pitches[index];
    let v = velocities[index];

    // Make a new Synth object (assumes Synth class is defined elsewhere)
    // Pass in the context, master fader, and MIDI pitch
    let note = new Synth(workCtx, masterFader, p);

    // Start the note with velocity v (0..1)
    note.start(v);

    // Advance index,
    index++;

    // Stop the note after 'dur' milliseconds
    setTimeout(() => {
        note.stop();
    }, dur);
}

// Variable to hold the looping interval ID
let looper;

// Button 0 (first button): start looping notes
buttons[0].addEventListener("click", () => {
    looper = setInterval(playANote, dur); // call playANote every dur ms
});

// Button 1 (second button): stop looping notes
buttons[1].addEventListener("click", () => {
    clearInterval(looper); // cancel the setInterval
});

// Button 2 (third button): add a random note to the arrays
buttons[2].addEventListener("click", () => {
    // Random pitch between 60–71 (MIDI note numbers)
    pitches.push(Math.floor(Math.random() * 12) + 60);
    // Random velocity between 0–1
    velocities.push(Math.random());
    console.log(pitches);
    console.log(velocities);
});

// Button 3 (fourth button): remove the last note from the arrays
buttons[3].addEventListener("click", () => {
    pitches.pop();
    velocities.pop();
    console.log(pitches);
    console.log(velocities);
});

// Button 4 (fitth button): add a random note to the arrays at the beginn
buttons[4].addEventListener("click", () => {
    // Random pitch between 60–71 (MIDI note numbers)
    pitches.unshift(Math.floor(Math.random() * 12) + 60);
    // Random velocity between 0–1
    velocities.unshift(Math.random());
    console.log(pitches);
    console.log(velocities);
});

// Button 5 (sixth button): remove the first note from the arrays
buttons[5].addEventListener("click", () => {
    pitches.shift();
    velocities.shift();
    console.log(pitches);
    console.log(velocities);
});




