const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");
const amountInput = document.getElementById("amount");
const resultInput = document.getElementById("result");
const convertBtn = document.getElementById("convertBtn");
const timestamp = document.getElementById("timestamp");
const switchBtn = document.querySelector(".switch");
const historyTableBody = document.querySelector("#historyTable tbody");
const clearHistoryBtn = document.getElementById("clearHistory");

// List of currencies
const currencies = ["NGN", "USD", "EUR", "GBP", "CAD", "GHS", "KES"];

// Populate dropdowns
currencies.forEach((cur) => {
  const option1 = document.createElement("option");
  const option2 = document.createElement("option");
  option1.value = option2.value = cur;
  option1.text = option2.text = cur;
  fromCurrency.appendChild(option1);
  toCurrency.appendChild(option2);
});

fromCurrency.value = "NGN";
toCurrency.value = "USD";

// Load history from local storage
let history = JSON.parse(localStorage.getItem("conversionHistory")) || [];
renderHistory();

// Convert currency
convertBtn.addEventListener("click", async () => {
  const amount = parseFloat(amountInput.value);
  const from = fromCurrency.value;
  const to = toCurrency.value;

  if (!amount || amount <= 0) {
    alert("Please enter a valid amount");
    return;
  }

  try {
    const res = await fetch(`https://api.exchangerate.host/convert?from=${from}&to=${to}&amount=${amount}`);
    const data = await res.json();

    if (!data.result) {
      throw new Error("Invalid API response");
    }

    const result = parseFloat(data.result).toFixed(2);
    resultInput.value = result;

    const now = new Date().toLocaleString();
    timestamp.textContent = `Last updated: ${now}`;

    const record = { amount, from, to, result, time: now };
    history.push(record);
    localStorage.setItem("conversionHistory", JSON.stringify(history));
    renderHistory();
  } catch (error) {
    alert("Error converting currency. Please check your internet connection and try again.");
    console.error(error);
  }
});

// Switch currencies
switchBtn.addEventListener("click", () => {
  const temp = fromCurrency.value;
  fromCurrency.value = toCurrency.value;
  toCurrency.value = temp;
});

// Render history
function renderHistory() {
  historyTableBody.innerHTML = "";
  history.forEach((item, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${item.amount}</td>
      <td>${item.from} → ${item.to}</td>
      <td>${item.result}</td>
      <td>${item.time}</td>
      <td><button class="delete-btn" data-index="${index}">Delete</button></td>
    `;
    historyTableBody.appendChild(row);
  });

  // Add delete event listeners
  document.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const index = e.target.dataset.index;
      history.splice(index, 1);
      localStorage.setItem("conversionHistory", JSON.stringify(history));
      renderHistory();
    });
  });
}

// Clear all history
clearHistoryBtn.addEventListener("click", () => {
  if (confirm("Are you sure you want to clear all history?")) {
    history = [];
    localStorage.removeItem("conversionHistory");
    renderHistory();
  }
});
