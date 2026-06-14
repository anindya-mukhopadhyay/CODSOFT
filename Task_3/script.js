const screen = document.getElementById('screen');

function appendValue(value) {
    if (screen.value === 'Error') {
        screen.value = '';
    }
    screen.value += value;
}

function clearScreen() {
    screen.value = '';
}

function deleteChar() {
    if (screen.value === 'Error') {
        screen.value = '';
    } else {
        screen.value = screen.value.slice(0, -1);
    }
}

function calculate() {
    try {
        if (screen.value.trim() === '') return;
        
        // Use Function constructor as a safer alternative to eval for math expressions
        let result = new Function('return ' + screen.value)();
        
        // Handle floating point precision issues
        if (Number.isFinite(result)) {
            result = Math.round(result * 100000000) / 100000000;
        }
        
        screen.value = result;
    } catch (error) {
        screen.value = 'Error';
    }
}

// Add keyboard support
document.addEventListener('keydown', (event) => {
    const key = event.key;
    
    if (/[0-9\+\-\*\/\.]/.test(key)) {
        appendValue(key);
    } else if (key === 'Enter' || key === '=') {
        event.preventDefault();
        calculate();
    } else if (key === 'Backspace') {
        deleteChar();
    } else if (key === 'Escape') {
        clearScreen();
    }
});
