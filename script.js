document.addEventListener("DOMContentLoaded", () => {
  const display = document.querySelector('input[name="display"]');
  const buttons = document.querySelectorAll(".buttons button");

  let currentExpression = "";

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      // Handle FontAwesome or Bootstrap Icon click target
      const target = button;
      const value = target.getAttribute("value");

      if (target.classList.contains("ac")) {
        // Clear all
        clearDisplay();
      } else if (target.classList.contains("delete")) {
        // Delete last character
        deleteLastChar();
      } else if (target.classList.contains("sign")) {
        // Toggle +/- sign of the current number segment
        toggleSign();
      } else if (target.classList.contains("=") || target.innerText === "=") {
        // Calculate result
        calculateResult();
      } else if (value !== null) {
        // Append clicked value (digits, operators, decimal)
        appendValue(value);
      }
    });
  });

  function appendValue(val) {
    // Prevent starting with multiple operator symbols incorrectly
    const operators = ["+", "-", "*", "/", "%"];
    const lastChar = currentExpression.slice(-1);

    // If last character and new value are both operators, replace the last operator
    if (operators.includes(lastChar) && operators.includes(val)) {
      currentExpression = currentExpression.slice(0, -1) + val;
    } else {
      currentExpression += val;
    }

    updateDisplay(currentExpression);
  }

  function clearDisplay() {
    currentExpression = "";
    updateDisplay("");
  }

  function deleteLastChar() {
    currentExpression = currentExpression.slice(0, -1);
    updateDisplay(currentExpression);
  }

  function toggleSign() {
    if (!currentExpression) return;

    // Split expression into tokens to modify only the current/last number
    const regex = /(-?\d+\.?\d*)$/;
    const match = currentExpression.match(regex);

    if (match) {
      const numberStr = match[0];
      let toggledStr = "";

      if (numberStr.startsWith("-")) {
        toggledStr = numberStr.slice(1);
      } else {
        toggledStr = `-${numberStr}`;
      }

      currentExpression = currentExpression.replace(regex, toggledStr);
      updateDisplay(currentExpression);
    }
  }

  function calculateResult() {
    if (!currentExpression) return;

    try {
      // Evaluate percentage operator before running evaluation
      let formattedExpr = currentExpression.replace(/%/g, "/100");

      // Calculate mathematically
      let result = Function(`'use strict'; return (${formattedExpr})`)();

      if (!isFinite(result)) {
        updateDisplay("Error");
        currentExpression = "";
        return;
      }

      // Round long floats to avoid JS accuracy artifacts (e.g., 0.1 + 0.2 = 0.30000000000000004)
      result = Math.round(result * 1e10) / 1e10;

      currentExpression = result.toString();
      updateDisplay(currentExpression);
    } catch (error) {
      updateDisplay("Error");
      currentExpression = "";
    }
  }

  function updateDisplay(value) {
    display.value = value;
  }

  // Keyboard support for standard typing
  document.addEventListener("keydown", (e) => {
    const key = e.key;

    if (!isNaN(key) || ["+", "-", "*", "/", ".", "%"].includes(key)) {
      appendValue(key);
    } else if (key === "Enter" || key === "=") {
      e.preventDefault();
      calculateResult();
    } else if (key === "Backspace") {
      deleteLastChar();
    } else if (key === "Escape") {
      clearDisplay();
    }
  });
});